import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import crypto from 'crypto';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { emailService } from '../services/emailService.js';
import { notificationService } from '../services/notificationService.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

// Multer Storage Configuration for Auth (KYC)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, 'kyc-' + uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Email Transporter (Lazy Load) - REMOVED, use utility instead

// Auth: Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const [users]: any = await pool.execute('SELECT id, nom FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return res.json({ message: 'Si un compte existe pour cet email, un lien de réinitialisation sera envoyé.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    
    await pool.execute('DELETE FROM password_reset_tokens WHERE email = ?', [email]);
    await pool.execute(
      'INSERT INTO password_reset_tokens (email, token, created_at) VALUES (?, ?, NOW())',
      [email, token]
    );

    // Send Email using utility
    const origin = req.headers.origin || `${req.protocol}://${req.get('host')}`;
    await emailService.sendPasswordResetEmail(email, users[0].nom, token, origin);

    res.json({ message: 'Si un compte existe avec cet email, un lien de réinitialisation sera envoyé.' });
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur forgot-password', error: err.message });
  }
});

// Auth: Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;
    
    // Verify token
    const [rows]: any = await pool.execute(
      'SELECT * FROM password_reset_tokens WHERE email = ? AND token = ?',
      [email, token]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: 'Lien invalide ou expiré' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update user
    await pool.execute('UPDATE users SET password = ? WHERE email = ?', [hashedPassword, email]);
    
    // Delete token
    await pool.execute('DELETE FROM password_reset_tokens WHERE email = ?', [email]);

    res.json({ message: 'Mot de passe réinitialisé avec succès' });
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur reset-password', error: err.message });
  }
});

// Auth: Register
router.post('/register', upload.fields([
  { name: 'kyc_doc_recto', maxCount: 1 },
  { name: 'kyc_doc_verso', maxCount: 1 }
]), async (req, res) => {
  try {
    const { nom, prenom, email, password, role, phone, ifu } = req.body;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    
    const kycDocRecto = files['kyc_doc_recto'] ? `/uploads/${files['kyc_doc_recto'][0].filename}` : null;
    const kycDocVerso = files['kyc_doc_verso'] ? `/uploads/${files['kyc_doc_verso'][0].filename}` : null;
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Gérants start as pending, others as verified (for simplicity)
    const verificationStatus = role === 'gerant' ? 'pending' : 'verified';

    const [result] = await pool.execute(
      'INSERT INTO users (nom, prenom, email, password, role, phone, ifu, kyc_doc_recto, kyc_doc_verso, verification_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [nom, prenom, email, hashedPassword, role || 'client', phone || null, ifu || null, kycDocRecto, kycDocVerso, verificationStatus]
    );

    const userId = (result as any).insertId;

    // Send welcome email
    try {
      if (role === 'gerant') {
        await emailService.sendManagerWelcomeEmail(email, `${prenom} ${nom}`);
        await pool.execute(
          "INSERT INTO notifications (user_id, title, message, type, created_at) VALUES (?, ?, ?, ?, NOW())",
          [userId, "Bienvenue Partenaire", "Votre inscription en tant que gérant est réussie. Vos documents sont en cours de vérification par notre équipe.", "info"]
        );
        
        // Notify Admins
        await notificationService.notifyAdmins(
          "Nouveau Gérant Inscrit",
          `Un nouveau gérant, ${prenom} ${nom}, vient de s'inscrire et attend la validation de son compte.`,
          "info"
        );
      } else {
        await emailService.sendWelcomeEmail(email, `${prenom} ${nom}`);
        await pool.execute(
          "INSERT INTO notifications (user_id, title, message, type, created_at) VALUES (?, ?, ?, ?, NOW())",
          [userId, "Bienvenue sur HôteEase", "Votre compte a été créé avec succès. Explorez nos offres et réservez votre séjour !", "success"]
        );
      }
    } catch (err) {
      console.error('Failed to send welcome email:', err);
    }
    
    res.status(201).json({ 
      message: 'Compte créé avec succès', 
      id: String((result as any).insertId) 
    });
  } catch (err: any) {
    console.error('Registration Error:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }
    res.status(500).json({ message: 'Erreur lors de l\'inscription', error: err.message });
  }
});

// Auth: Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows]: any = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);
    
    if (!valid) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign({ id: String(user.id), email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    const { password: _, ...userWithoutPassword } = user;
    
    // Ensure ID is string
    userWithoutPassword.id = String(userWithoutPassword.id);
    
    res.json({ user: userWithoutPassword, token });
  } catch (err: any) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Erreur lors de la connexion', error: err.message });
  }
});

// Get Profile
router.get('/profile', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Non autorisé' });

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const [rows]: any = await pool.execute('SELECT id, nom, prenom, email, role, phone, ifu, kyc_doc, kyc_doc_recto, kyc_doc_verso, verification_status FROM users WHERE id = ?', [decoded.id]);
    
    if (rows.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    const user = rows[0];
    user.id = String(user.id);
    res.json(user);
  } catch (err) {
    console.error('Profile Error:', err);
    res.status(401).json({ message: 'Token invalide' });
  }
});

// Update Profile
router.put('/profile', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Non autorisé' });

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const { nom, prenom, email, phone } = req.body;
    
    // Check if email is already taken by ANOTHER user
    const [existing]: any = await pool.execute('SELECT id FROM users WHERE email = ? AND id != ?', [email, decoded.id]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé par un autre compte.' });
    }

    await pool.execute(
      'UPDATE users SET nom = ?, prenom = ?, email = ?, phone = ? WHERE id = ?',
      [nom, prenom, email, phone || null, decoded.id]
    );
    
    res.json({ message: 'Profil mis à jour avec succès' });
  } catch (err: any) {
    console.error('Update Profile Error:', err);
    res.status(500).json({ 
      message: 'Erreur lors de la mise à jour du profil', 
      error: err.message 
    });
  }
});

// Update Password
router.put('/password', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Non autorisé' });

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const { currentPassword, newPassword } = req.body;
    
    // Check current password
    const [rows]: any = await pool.execute('SELECT password FROM users WHERE id = ?', [decoded.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    
    const valid = await bcrypt.compare(currentPassword, rows[0].password);
    if (!valid) return res.status(400).json({ message: 'Mot de passe actuel incorrect' });
    
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, decoded.id]);
    
    res.json({ message: 'Mot de passe mis à jour' });
  } catch (err: any) {
    console.error('Update Password Error:', err);
    res.status(500).json({ message: 'Erreur lors de la mise à jour du mot de passe' });
  }
});

// Auth: Resubmit KYC
router.put('/kyc-resubmit', upload.fields([
  { name: 'kyc_doc_recto', maxCount: 1 },
  { name: 'kyc_doc_verso', maxCount: 1 }
]), async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Non autorisé' });

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    
    // Check if user exists and is a gerant
    const [users]: any = await pool.execute('SELECT role FROM users WHERE id = ?', [decoded.id]);
    if (users.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    if (users[0].role !== 'gerant') return res.status(403).json({ message: 'Action réservée aux gérants' });

    const kycDocRecto = files['kyc_doc_recto'] ? `/uploads/${files['kyc_doc_recto'][0].filename}` : null;
    const kycDocVerso = files['kyc_doc_verso'] ? `/uploads/${files['kyc_doc_verso'][0].filename}` : null;
    
    if (!kycDocRecto && !kycDocVerso) {
      return res.status(400).json({ message: 'Veuillez fournir au moins un document' });
    }

    // Update query parts
    let query = 'UPDATE users SET verification_status = "pending"';
    const params: any[] = [];
    
    if (kycDocRecto) {
      query += ', kyc_doc_recto = ?';
      params.push(kycDocRecto);
    }
    if (kycDocVerso) {
      query += ', kyc_doc_verso = ?';
      params.push(kycDocVerso);
    }
    
    query += ' WHERE id = ?';
    params.push(decoded.id);

    await pool.execute(query, params);

    await pool.execute(
      "INSERT INTO notifications (user_id, title, message, type, created_at) VALUES (?, ?, ?, ?, NOW())",
      [decoded.id, "Documents KYC Renvoyés", "Vos nouveaux documents KYC ont été reçus et sont en attente de vérification.", "info"]
    );

    // Notify Admins
    try {
      const [userRow]: any = await pool.execute('SELECT nom, prenom FROM users WHERE id = ?', [decoded.id]);
      if (userRow.length > 0) {
        const u = userRow[0];
        await notificationService.notifyAdmins(
          "KYC Renvoyé",
          `Le gérant ${u.prenom} ${u.nom} a renvoyé ses documents KYC pour une nouvelle vérification.`,
          "warning"
        );
      }
    } catch (nErr) {
      console.error('Failed to notify admins of KYC resubmission:', nErr);
    }

    res.json({ message: 'Documents KYC renvoyés pour vérification' });
  } catch (err: any) {
    console.error('KYC Resubmit Error:', err);
    res.status(500).json({ message: 'Erreur lors du renvoi du KYC', error: err.message });
  }
});

export default router;

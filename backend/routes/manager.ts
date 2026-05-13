import express from 'express';
import pool from '../db.js';
import { generateSmartResponse } from '../services/geminiService.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

// Middleware to verify token
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Non autorisé' });

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token invalide' });
  }
};

// Check if user is owner of resource or admin
const isOwnerOrAdmin = (req: any, resourceUserId: string) => {
  return String(req.userId) === String(resourceUserId) || req.userRole === 'admin';
};

// Get manager's hotels
router.get('/:id/hotels', authenticate, async (req: any, res) => {
  try {
    const managerId = req.params.id;
    
    // Check permissions
    if (!isOwnerOrAdmin(req, managerId)) {
      return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez voir que vos propres hôtels.' });
    }

    const [rows]: any = await pool.execute(`
      SELECT h.*, h.statut as status,
             (SELECT COUNT(*) FROM chambres c WHERE c.hotel_id = h.id) as total_rooms,
             (SELECT MIN(c3.prix) FROM chambres c3 WHERE c3.hotel_id = h.id) as min_price,
             (SELECT AVG(a.note) FROM avis a JOIN chambres c2 ON a.chambre_id = c2.id WHERE c2.hotel_id = h.id) as avg_rating
      FROM hotels h 
      WHERE h.gerant_id = ?
    `, [managerId]);

    const hotels = rows.map((h: any) => ({ 
      ...h, 
      id: String(h.id), 
      gerant_id: String(h.gerant_id),
      total_rooms: Number(h.total_rooms || 0),
      min_price: h.min_price ? Number(h.min_price) : null,
      avg_rating: h.avg_rating ? Number(h.avg_rating) : null
    }));

    res.json(hotels);
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur récupération hôtels', error: err.message });
  }
});

// Update AI Config for a hotel
router.put('/hotels/:hotelId/ai-config', authenticate, async (req: any, res) => {
  try {
    const { instructions_ia } = req.body;
    await pool.execute('UPDATE hotels SET instructions_ia = ?, updated_at = NOW() WHERE id = ?', [instructions_ia, req.params.hotelId]);
    res.json({ message: 'Configuration IA mise à jour' });
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur mise à jour IA', error: err.message });
  }
});

// AI Smart Reply Generation
router.post('/messages/ai-reply', authenticate, async (req: any, res) => {
  try {
    const { guestMessage, hotelId } = req.body;
    
    // Fetch hotel context
    const [hotelRows]: any = await pool.execute('SELECT nom, description, adresse, ville, stars, instructions_ia FROM hotels WHERE id = ?', [hotelId]);
    if (hotelRows.length === 0) return res.status(404).json({ message: 'Hôtel non trouvé' });
    
    const hotel = hotelRows[0];
    const hotelContext = `Nom: ${hotel.nom}, Description: ${hotel.description}, Localisation: ${hotel.ville}, ${hotel.adresse}, Étoiles: ${hotel.stars}`;
    const managerInstructions = hotel.instructions_ia || "Réponds cordialement aux clients.";

    const aiResponse = await generateSmartResponse(guestMessage, hotelContext, managerInstructions);
    res.json({ aiResponse });
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur génération IA', error: err.message });
  }
});

// Get Messages for a hotel
router.get('/messages/:hotelId', authenticate, async (req: any, res) => {
  try {
    const [rows]: any = await pool.execute(`
      SELECT m.*, u.prenom, u.nom, u.email as sender_email
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.hotel_id = ?
      ORDER BY m.created_at DESC
    `, [req.params.hotelId]);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur messages', error: err.message });
  }
});

// Send Message
router.post('/messages', authenticate, async (req: any, res) => {
  try {
    const { receiver_id, hotel_id, content } = req.body;
    const sender_id = req.userId;

    if (!receiver_id || !hotel_id || !content) {
      console.warn('[BACKEND] Missing fields for message:', { receiver_id, hotel_id, content: !!content });
      return res.status(400).json({ message: 'Destinataire, hôtel et contenu sont requis' });
    }

    // Explicitly cast to Number for SQLite/MySQL safety
    const sId = Number(sender_id);
    const rId = Number(receiver_id);
    const hId = Number(hotel_id);

    if (isNaN(sId) || isNaN(rId) || isNaN(hId)) {
      console.warn('[BACKEND] Invalid IDs for message:', { sId, rId, hId, raw: { sender_id, receiver_id, hotel_id } });
      return res.status(400).json({ message: 'Identifiants invalides (doivent être des nombres)' });
    }

    console.log(`[BACKEND] Sending message from User ${sId} to User ${rId} for Hotel ${hId}`);

    // Verify receiver exists
    const [userCheck]: any = await pool.execute('SELECT id FROM users WHERE id = ?', [rId]);
    if (userCheck.length === 0) {
      console.warn(`[BACKEND] Receiver ${rId} not found in users table`);
      return res.status(404).json({ message: 'Le destinataire spécifié n\'existe pas' });
    }
    
    // Verify hotel exists
    const [hotelCheck]: any = await pool.execute('SELECT id FROM hotels WHERE id = ?', [hId]);
    if (hotelCheck.length === 0) {
      console.warn(`[BACKEND] Hotel ${hId} not found in hotels table`);
      return res.status(404).json({ message: 'L\'hôtel spécifié n\'existe pas' });
    }

    const sql = `
      INSERT INTO messages (sender_id, receiver_id, hotel_id, content, created_at)
      VALUES (?, ?, ?, ?, NOW())
    `;
    
    await pool.execute(sql, [sId, rId, hId, content]);
    
    // Also create a notification for the receiver
    try {
      await pool.execute(`
        INSERT INTO notifications (user_id, title, message, type, created_at)
        VALUES (?, 'Nouveau message', ?, 'info', NOW())
      `, [rId, `Vous avez reçu un nouveau message concernant l'hôtel ${hId}`]);
    } catch (notifErr) {
      console.error('[BACKEND] Failed to create notification for message:', notifErr);
    }

    res.json({ message: 'Message envoyé' });
  } catch (err: any) {
    console.error('[BACKEND] Error in POST /messages:', err);
    res.status(500).json({ 
      message: 'Erreur lors de l\'envoi du message', 
      error: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
});

// Advanced Analytics for a manager
router.get('/:id/analytics', authenticate, async (req: any, res) => {
  try {
    const managerId = req.params.id;
    const isMySQL = (pool as any).type === 'mysql';
    
    // 1. Occupancy Rate (by hotel)
    const [occupancyRows]: any = await pool.execute(`
      SELECT h.nom, 
             COUNT(DISTINCT c.id) as total_rooms,
             (SELECT COUNT(*) FROM reservations r 
              WHERE r.chambre_id IN (SELECT id FROM chambres WHERE hotel_id = h.id)
              AND r.statut = 'confirmee'
              AND r.date_arrivee <= CURRENT_DATE 
              AND r.date_depart >= CURRENT_DATE) as occupied_rooms
      FROM hotels h
      LEFT JOIN chambres c ON h.id = c.hotel_id
      WHERE h.gerant_id = ?
      GROUP BY h.id, h.nom
    `, [managerId]);

    // 2. Revenue by Month (last 6 months)
    const monthFunc = isMySQL 
      ? "DATE_FORMAT(r.date_arrivee, '%Y-%m')" 
      : "strftime('%Y-%m', r.date_arrivee)";

    const [revenueRows]: any = await pool.execute(`
      SELECT ${monthFunc} as month,
             SUM(p.montant) as revenue,
             COUNT(DISTINCT r.id) as booking_count
      FROM paiements p
      JOIN reservations r ON p.reservation_id = r.id
      JOIN chambres c ON r.chambre_id = c.id
      JOIN hotels h ON c.hotel_id = h.id
      WHERE h.gerant_id = ? AND p.statut = 'paye'
      GROUP BY month
      ORDER BY month DESC
      LIMIT 6
    `, [managerId]);

    // 3. Most booked room types
    const [typeRows]: any = await pool.execute(`
      SELECT c.type, COUNT(*) as count
      FROM reservations r
      JOIN chambres c ON r.chambre_id = c.id
      JOIN hotels h ON c.hotel_id = h.id
      WHERE h.gerant_id = ?
      GROUP BY c.type
      ORDER BY count DESC
    `, [managerId]);

    res.json({
      occupancy: occupancyRows,
      revenueHistory: revenueRows,
      topTypes: typeRows
    });
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur lors de la génération des analyses', error: err.message });
  }
});

// General Stats for Manager Dashboard
router.get('/:id/stats', authenticate, async (req: any, res) => {
  try {
    const managerId = req.params.id;

    // Check permissions
    if (!isOwnerOrAdmin(req, managerId)) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }
    
    // Total Hotels
    const [[hotelCount]]: any = await pool.execute('SELECT COUNT(*) as count FROM hotels WHERE gerant_id = ?', [managerId]);
    
    // Total Reservations
    const [resRows]: any = await pool.execute(`
      SELECT COUNT(r.id) as count,
             COUNT(CASE WHEN r.statut = 'en_attente' THEN 1 END) as pending
      FROM reservations r
      JOIN chambres c ON r.chambre_id = c.id
      JOIN hotels h ON c.hotel_id = h.id
      WHERE h.gerant_id = ?
    `, [managerId]);

    // Total Revenue (Gross confirmed by payments)
    const [[revRows]]: any = await pool.execute(`
      SELECT SUM(p.montant) as total
      FROM paiements p
      JOIN reservations r ON p.reservation_id = r.id
      JOIN chambres c ON r.chambre_id = c.id
      JOIN hotels h ON c.hotel_id = h.id
      WHERE h.gerant_id = ? AND p.statut = 'paye'
    `, [managerId]);

    // Average Rating
    const [[ratingRows]]: any = await pool.execute(`
      SELECT AVG(a.note) as avg
      FROM avis a
      JOIN chambres c ON a.chambre_id = c.id
      JOIN hotels h ON c.hotel_id = h.id
      WHERE h.gerant_id = ?
    `, [managerId]);

    // Occupancy Rate Overall (Using julianday for SQLite compatibility through pool wrapper)
    const [[occupancyRows]]: any = await pool.execute(`
      SELECT 
       (SELECT COUNT(*) FROM chambres c JOIN hotels h ON c.hotel_id = h.id WHERE h.gerant_id = ?) as total_rooms,
       (SELECT COUNT(*) FROM reservations r 
        JOIN chambres c2 ON r.chambre_id = c2.id 
        JOIN hotels h2 ON c2.hotel_id = h2.id 
        WHERE h2.gerant_id = ? AND r.statut = 'confirmee' 
        AND r.date_arrivee <= CURRENT_DATE AND r.date_depart >= CURRENT_DATE) as occupied_rooms
    `, [managerId, managerId]);

    const totalRooms = occupancyRows.total_rooms || 0;
    const occupiedRooms = occupancyRows.occupied_rooms || 0;
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    res.json({
      hotels: hotelCount.count,
      reservations: resRows[0].count,
      pending: resRows[0].pending,
      revenue: revRows.total || 0,
      avg_rating: ratingRows.avg || 0,
      occupancy_rate: occupancyRate
    });
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur stats manager', error: err.message });
  }
});

export default router;

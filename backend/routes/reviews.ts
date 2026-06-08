import express from 'express';
import pool from '../db.js';

const router = express.Router();

// Get reviews for a hotel
router.get('/hotel/:hotelId', async (req, res) => {
  try {
    const query = `
      SELECT r.*, u.nom, u.prenom 
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.hotel_id = ?
      ORDER BY r.created_at DESC
    `;
    
    const [rows]: any = await pool.execute(query, [req.params.hotelId]);
    const reviews = rows.map((r: any) => ({ 
      ...r, 
      id: String(r.id), 
      user_id: String(r.user_id), 
      hotel_id: String(r.hotel_id),
      reservation_id: String(r.reservation_id)
    }));
    res.json(reviews);
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Manager response to review
router.put('/:id/response', async (req, res) => {
  try {
    const { response } = req.body;
    await pool.execute('UPDATE reviews SET reponse_gerant = ?, updated_at = NOW() WHERE id = ?', [response, req.params.id]);
    
    // Notify client
    try {
      const [reviewData]: any = await pool.execute(`
        SELECT r.user_id, h.nom as hotel_nom
        FROM reviews r
        JOIN hotels h ON r.hotel_id = h.id
        WHERE r.id = ?
      `, [req.params.id]);

      if (reviewData.length > 0) {
        const rd = reviewData[0];
        await pool.execute(
          "INSERT INTO notifications (user_id, title, message, type, created_at) VALUES (?, ?, ?, ?, NOW())",
          [rd.user_id, "Réponse à votre avis", `Le gérant de l'établissement "${rd.hotel_nom}" a répondu à votre avis.`, "info"]
        );
      }
    } catch (nErr) {
      console.error('Failed to notify client of review response:', nErr);
    }

    res.json({ message: 'Réponse enregistrée' });
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

// Post a new review
router.post('/', async (req, res) => {
  try {
    const { chambre_id, user_id, hotel_id, reservation_id, note, commentaire } = req.body;
    
    // Safety check
    if (!hotel_id || !user_id || !note || !reservation_id) {
      return res.status(400).json({ message: "Données manquantes" });
    }

    const [result] = await pool.execute(
      'INSERT INTO reviews (reservation_id, user_id, hotel_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [reservation_id, user_id, hotel_id, note, commentaire || ""]
    );

    // Notify manager
    try {
      const [mgrRows]: any = await pool.execute(`
        SELECT h.gerant_id, h.nom as hotel_nom, u.prenom, u.nom
        FROM hotels h
        JOIN users u ON u.id = ?
        WHERE h.id = ?
      `, [user_id, hotel_id]);

      if (mgrRows.length > 0) {
        const mgr = mgrRows[0];
        await pool.execute(
          "INSERT INTO notifications (user_id, title, message, type, created_at) VALUES (?, ?, ?, ?, NOW())",
          [mgr.gerant_id, "Nouvel avis client", `${mgr.prenom} ${mgr.nom} a laissé une note de ${note}/5 pour l'établissement "${mgr.hotel_nom}".`, "info"]
        );
      }
    } catch (nErr) {
      console.error('Failed to notify manager of new review:', nErr);
    }
    
    res.status(201).json({ id: String((result as any).insertId) });
  } catch (err: any) {
    res.status(500).json({ message: 'Erreur', error: err.message });
  }
});

export default router;

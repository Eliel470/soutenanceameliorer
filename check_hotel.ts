
import pool from './backend/db.js';

async function checkHotel() {
  try {
    const [rows]: any = await pool.execute("SELECT id, nom, gerant_id FROM hotels WHERE id = 14");
    console.log('Hotel 14 check:', rows);
    
    const [allHotels]: any = await pool.execute("SELECT id, nom, gerant_id FROM hotels");
    console.log('All hotels gerant IDs:', allHotels);
  } catch (err) {
    console.error('Error checking hotel:', err);
  } finally {
    process.exit(0);
  }
}

checkHotel();

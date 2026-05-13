
import pool from './backend/db.js';

async function searchHotel() {
  try {
    const [rows]: any = await pool.execute("SELECT * FROM hotels");
    console.log('All hotels in DB:', rows);
  } catch (err) {
    console.error('Error checking hotel:', err);
  } finally {
    process.exit(0);
  }
}

searchHotel();

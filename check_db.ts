
import pool from './backend/db.ts';

async function checkTable() {
  try {
    const isMySQL = (pool as any).type === 'mysql';
    const sql = isMySQL ? "SHOW TABLES LIKE 'messages'" : "SELECT name FROM sqlite_master WHERE type='table' AND name='messages'";
    const [rows]: any = await pool.execute(sql);
    console.log('Messages table check:', rows);
    
    if (rows.length > 0) {
      const infoSql = isMySQL ? "DESCRIBE messages" : "PRAGMA table_info(messages)";
      const [cols]: any = await pool.execute(infoSql);
      console.log('Messages columns:', cols);
    } else {
      console.error('CRITICAL: Messages table MISSING');
    }
  } catch (err) {
    console.error('Error checking table:', err);
  } finally {
    process.exit(0);
  }
}

checkTable();

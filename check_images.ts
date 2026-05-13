import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'database.sqlite');

function check() {
  try {
    const db = new Database(dbPath);
    const hotels = db.prepare('SELECT id, nom, image, images FROM hotels').all();
    console.log('Hotels in DB:', JSON.stringify(hotels, null, 2));
  } catch (err) {
    console.error(err);
  }
}

check();

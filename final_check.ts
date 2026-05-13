import Database from 'better-sqlite3';
const db = new Database('database.sqlite');
const rows = db.prepare('SELECT id, nom, ville FROM hotels').all();
console.log(rows);

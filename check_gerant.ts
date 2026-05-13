import Database from 'better-sqlite3';
const db = new Database('database.sqlite');
const hotel = db.prepare('SELECT gerant_id FROM hotels WHERE id = 5').get();
console.log('Hotel 5 gerant_id:', hotel?.gerant_id);

if (hotel?.gerant_id) {
  const user = db.prepare('SELECT id, nom, prenom FROM users WHERE id = ?').get(hotel.gerant_id);
  console.log('User found:', user);
}

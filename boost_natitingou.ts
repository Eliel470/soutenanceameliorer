import Database from 'better-sqlite3';
const db = new Database('database.sqlite');

// Boost Natitingou hotel
db.prepare("UPDATE hotels SET stars = 4, statut = 'approuve' WHERE ville = 'Natitingou'").run();

// Add another room to be sure
const hotel = db.prepare("SELECT id FROM hotels WHERE ville = 'Natitingou'").get();
if (hotel) {
  db.prepare("INSERT OR IGNORE INTO chambres (hotel_id, numero, type, prix, capacite, statut, description) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(hotel.id, 'T02', 'Suite Panoramique', 55000, 2, 'libre', 'Le summum du confort avec vue sur la falaise.');
}

console.log('Natitingou hotel boosted and room added.');

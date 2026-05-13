import Database from 'better-sqlite3';
const db = new Database('database.sqlite');

// Normalize city names and update images for Natitingou
db.prepare("UPDATE hotels SET ville = 'Natitingou' WHERE ville LIKE '%Natitingou%'").run();

// Update images for Natitingou specifically to something more relevant if possible
// Since Unsplash doesn't have many Tata Somba photos, I'll use a high quality African mountain/village photo
db.prepare(`UPDATE hotels SET 
  image = 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200',
  description = 'Découvrez l''authenticité du Nord-Bénin à l''Hôtel Tata Somba, au cœur de Natitingou.'
  WHERE ville = 'Natitingou'`).run();

console.log('Natitingou normalized and updated.');

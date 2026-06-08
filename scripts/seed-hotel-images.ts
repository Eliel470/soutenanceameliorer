import 'dotenv/config';
import pool from '../backend/db';
import { imageSeederService } from '../backend/services/imageSeederService';

const HOTEL_GALLERY_SIZE = 4;
const ROOM_GALLERY_SIZE = 2;

async function run() {
  console.log("🖼️  Attribution d'images locales (dossier public/hotel-images) aux hôtels et chambres...\n");

  const pool_images = imageSeederService.scanImages();
  if (pool_images.length === 0) {
    console.error('❌ Aucune image trouvée dans public/hotel-images. Placez-y des fichiers .jpg, .jpeg, .png ou .webp puis relancez ce script.');
    process.exit(1);
  }
  console.log(`📂 ${pool_images.length} image(s) détectée(s) dans public/hotel-images/\n`);

  const [hotels]: any = await pool.execute('SELECT id, nom FROM hotels');
  for (const hotel of hotels) {
    const { cover, gallery } = imageSeederService.pickHotelImages(pool_images, HOTEL_GALLERY_SIZE);
    await pool.execute('UPDATE hotels SET image = ?, images = ? WHERE id = ?', [cover, JSON.stringify(gallery), hotel.id]);
    console.log(`🏨 "${hotel.nom}" (id ${hotel.id}) → couverture ${cover} + galerie de ${gallery.length} image(s)`);
  }

  const [rooms]: any = await pool.execute('SELECT id, hotel_id, numero, type FROM chambres');
  for (const room of rooms) {
    const { cover, gallery } = imageSeederService.pickRoomImages(pool_images, ROOM_GALLERY_SIZE);
    await pool.execute('UPDATE chambres SET image = ?, images = ? WHERE id = ?', [cover, JSON.stringify(gallery), room.id]);
  }
  console.log(`\n🛏️  ${rooms.length} chambre(s) mise(s) à jour avec des images locales`);

  console.log('\n✅ Attribution terminée avec succès — toutes les images proviennent du dossier local public/hotel-images (aucun accès réseau).');
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Erreur lors de l'attribution des images :", err);
    process.exit(1);
  });

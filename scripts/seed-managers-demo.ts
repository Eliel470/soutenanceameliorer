import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import pool from '../backend/db';
import { notificationService } from '../backend/services/notificationService';
import { emailService } from '../backend/services/emailService';
import { imageSeederService } from '../backend/services/imageSeederService';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, '../uploads');

const MANAGER_PASSWORD = 'BBradley13@';

// Image fictive (JPEG 1x1 placeholder) utilisée comme pièce KYC pour les comptes de démonstration
const PLACEHOLDER_KYC_BASE64 =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=';

interface ManagerSeed {
  nom: string;
  prenom: string;
  email: string;
  phone: string;
  ifu: string;
}

const MANAGERS: ManagerSeed[] = [
  { nom: 'OSSENI', prenom: 'Orisha', email: 'orisha@gmail.com', phone: '0141429219', ifu: '0123456789123' },
  { nom: 'AYIDOWIN', prenom: 'David', email: 'dav01@gmail.com', phone: '0156545624', ifu: '0123456789123' },
  { nom: 'ADELE', prenom: 'Vivien', email: 'vivien@gmail.com', phone: '0121230550', ifu: '0123456789' },
];

interface City {
  ville: string;
  latitude: number;
  longitude: number;
}

const CITIES: City[] = [
  { ville: 'Cotonou', latitude: 6.3654, longitude: 2.4183 },
  { ville: 'Ouidah', latitude: 6.3628, longitude: 2.0852 },
  { ville: 'Porto-Novo', latitude: 6.4969, longitude: 2.6289 },
  { ville: 'Grand-Popo', latitude: 6.2833, longitude: 1.8167 },
  { ville: 'Abomey', latitude: 7.1833, longitude: 1.9833 },
  { ville: 'Parakou', latitude: 9.34, longitude: 2.63 },
];

// "{ville}" est remplacé par la ville tirée au sort pour l'hôtel
const HOTEL_NAME_TEMPLATES = [
  'Hôtel Étoile du Bénin',
  'Résidence Atlantique',
  'Hôtel Royal {ville}',
  'Grand Hôtel de {ville}',
  'Hôtel Le Lagon Bleu',
  'Auberge du Patrimoine',
  'Hôtel Les Cocotiers',
  'Résidence Akwaba',
  'Hôtel Vue sur Mer {ville}',
  'Le Palais de {ville}',
  'Hôtel Bénin Excellence',
  'Résidence Les Jardins de {ville}',
];

const STREET_NAMES = [
  'Avenue de la Marina',
  'Rue des Cocotiers',
  'Boulevard de la Lagune',
  'Avenue Steinmetz',
  'Rue du Port',
  'Avenue Jean-Paul II',
  'Rue des Artisans',
  'Boulevard de la Liberté',
];

interface RoomTypeDef {
  type: string;
  min: number;
  max: number;
  capacite: number;
}

// Fourchettes de prix réalistes (FCFA) par type de chambre
const ROOM_TYPES: RoomTypeDef[] = [
  { type: 'Simple', min: 10000, max: 20000, capacite: 1 },
  { type: 'Double', min: 20000, max: 35000, capacite: 2 },
  { type: 'Twin', min: 25000, max: 40000, capacite: 2 },
  { type: 'Familiale', min: 35000, max: 60000, capacite: 4 },
  { type: 'Suite', min: 60000, max: 120000, capacite: 2 },
  { type: 'Deluxe', min: 80000, max: 200000, capacite: 2 },
];

const ROOM_AMENITIES = [
  'climatisation',
  'wifi gratuit',
  'télévision à écran plat',
  'salle de bain privée',
  'mini-bar',
  'balcon avec vue',
  'coffre-fort',
  'service en chambre',
  'eau chaude',
  'bureau de travail',
];

// Images locales (dossier public/hotel-images, scanné via imageSeederService — aucun accès réseau)
const IMAGE_POOL = imageSeederService.scanImages();
if (IMAGE_POOL.length === 0) {
  console.warn("⚠️  Aucune image trouvée dans public/hotel-images : les hôtels et chambres seront créés sans image.");
}

// ----------------------------------------------------------------------------
// Fonctions utilitaires
// ----------------------------------------------------------------------------

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Arrondit au millier le plus proche pour rester réaliste (ex: 23 460 -> 23 000 FCFA)
function realisticPrice(min: number, max: number): number {
  return Math.round(randomInt(min, max) / 1000) * 1000;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function ensurePlaceholderKycFile(filename: string): string {
  const filePath = path.join(UPLOADS_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, Buffer.from(PLACEHOLDER_KYC_BASE64, 'base64'));
  }
  return `/uploads/${filename}`;
}

function buildRoomDescription(type: string, hotelNom: string, ville: string): string {
  const amenities = shuffle(ROOM_AMENITIES).slice(0, 3).join(', ');
  const descByType: Record<string, string> = {
    Simple: `Chambre simple confortable, idéale pour un voyageur seul, équipée de ${amenities}.`,
    Double: `Chambre double spacieuse avec lit double, équipée de ${amenities}, parfaite pour un séjour à deux à ${ville}.`,
    Twin: `Chambre twin avec deux lits simples, équipée de ${amenities}, idéale pour des amis ou collègues en déplacement.`,
    Familiale: `Chambre familiale généreuse pouvant accueillir toute la famille, avec ${amenities}.`,
    Suite: `Suite élégante avec espace salon séparé, dotée de ${amenities}, pour un séjour haut de gamme à ${hotelNom}.`,
    Deluxe: `Chambre deluxe au design raffiné offrant tout le confort moderne : ${amenities}.`,
  };
  return descByType[type] || `Chambre confortable équipée de ${amenities}.`;
}

function buildHotelDescription(nom: string, ville: string, stars: number): string {
  return (
    `${nom} vous accueille au cœur de ${ville}, au Bénin. Cet établissement ${stars} étoiles propose un cadre chaleureux, ` +
    `un service attentionné et des chambres confortables, idéal pour un séjour d'affaires ou de découverte de la région.`
  );
}

// ----------------------------------------------------------------------------
// Notifications & emails du gérant
// ----------------------------------------------------------------------------

async function notifyAndEmailManager(userId: number, prenom: string, email: string) {
  await notificationService.createNotification(
    userId,
    'Bienvenue sur HôteEase',
    `Bonjour ${prenom}, bienvenue sur HôteEase ! Votre compte gérant a été créé avec succès. Vous pouvez dès à présent configurer vos établissements.`,
    'info'
  );
  await notificationService.createNotification(
    userId,
    'Vérification KYC validée',
    `Bonjour ${prenom}, vos documents KYC (IFU et pièces d'identité) ont été examinés et validés par notre équipe. Votre compte est désormais certifié et vos établissements peuvent être publiés.`,
    'success'
  );
  await notificationService.createNotification(
    userId,
    'Historique de vos notifications',
    `Bonjour ${prenom}, retrouvez à tout moment l'historique complet de vos notifications (bienvenue, validations, réservations...) depuis votre tableau de bord gérant.`,
    'info'
  );

  await emailService.sendManagerWelcomeEmail(email, prenom);
  await emailService.sendPartnerApproval(email, prenom);
}

// ----------------------------------------------------------------------------
// Création des données
// ----------------------------------------------------------------------------

async function createManager(seed: ManagerSeed): Promise<{ id: number; isNew: boolean }> {
  const [existing]: any = await pool.execute('SELECT id FROM users WHERE email = ?', [seed.email]);
  if (existing.length > 0) {
    console.log(`↪️  Gérant déjà existant, ignoré : ${seed.prenom} ${seed.nom} (${seed.email})`);
    return { id: existing[0].id, isNew: false };
  }

  const hashedPassword = await bcrypt.hash(MANAGER_PASSWORD, 10);
  const slug = slugify(`${seed.prenom}-${seed.nom}`);
  const kycRecto = ensurePlaceholderKycFile(`kyc-demo-${slug}-recto.jpg`);
  const kycVerso = ensurePlaceholderKycFile(`kyc-demo-${slug}-verso.jpg`);

  const [result]: any = await pool.execute(
    `INSERT INTO users (nom, prenom, email, phone, password, role, ifu, kyc_doc_recto, kyc_doc_verso, verification_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'gerant', ?, ?, ?, 'verified', NOW(), NOW())`,
    [seed.nom, seed.prenom, seed.email, seed.phone, hashedPassword, seed.ifu, kycRecto, kycVerso]
  );

  const userId = result.insertId;
  console.log(`✅ Gérant créé : ${seed.prenom} ${seed.nom} (${seed.email}) — id ${userId}`);

  await notifyAndEmailManager(userId, seed.prenom, seed.email);
  console.log(`   📨 Notifications + emails de bienvenue / validation KYC envoyés à ${seed.email}`);

  return { id: userId, isNew: true };
}

async function createRoomsForHotel(hotelId: number, hotelNom: string, ville: string) {
  const roomCount = randomInt(5, 15);
  let floor = 1;
  let roomOnFloor = 1;

  for (let i = 0; i < roomCount; i++) {
    const def = pickRandom(ROOM_TYPES);
    const numero = `${floor}0${roomOnFloor}`;
    const prix = realisticPrice(def.min, def.max);
    const description = buildRoomDescription(def.type, hotelNom, ville);
    const { cover, gallery } = imageSeederService.pickRoomImages(IMAGE_POOL, randomInt(2, 3));

    // Le statut "Disponible" demandé correspond à la valeur 'libre' utilisée par le schéma de la table chambres
    await pool.execute(
      `INSERT INTO chambres (hotel_id, numero, type, prix, capacite, statut, description, image, images, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'libre', ?, ?, ?, NOW(), NOW())`,
      [hotelId, numero, def.type, prix, def.capacite, description, cover, JSON.stringify(gallery)]
    );

    roomOnFloor++;
    if (roomOnFloor > 9) {
      roomOnFloor = 1;
      floor++;
    }
  }

  console.log(`   🛏️  ${roomCount} chambres créées pour "${hotelNom}"`);
}

async function createHotelsForManager(managerId: number, managerName: string, usedNames: Set<string>) {
  const hotelCount = randomInt(1, 3);

  for (let i = 0; i < hotelCount; i++) {
    const city = pickRandom(CITIES);

    let nom = '';
    let attempts = 0;
    do {
      nom = pickRandom(HOTEL_NAME_TEMPLATES).replace('{ville}', city.ville);
      attempts++;
    } while (usedNames.has(nom) && attempts < 30);
    usedNames.add(nom);

    const adresse = `${pickRandom(STREET_NAMES)}, ${city.ville}, Bénin`;
    const stars = randomInt(3, 5);
    const description = buildHotelDescription(nom, city.ville, stars);
    const { cover: facade, gallery } = imageSeederService.pickHotelImages(IMAGE_POOL, randomInt(4, 6));

    // Légère variation des coordonnées pour éviter les doublons exacts au sein d'une même ville
    const latitude = (city.latitude + (Math.random() - 0.5) * 0.04).toFixed(7);
    const longitude = (city.longitude + (Math.random() - 0.5) * 0.04).toFixed(7);

    const [result]: any = await pool.execute(
      `INSERT INTO hotels (nom, adresse, ville, latitude, longitude, description, stars, gerant_id, image, images, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [nom, adresse, city.ville, latitude, longitude, description, stars, managerId, facade, JSON.stringify(gallery)]
    );

    const hotelId = result.insertId;
    console.log(`🏨 Hôtel créé : "${nom}" à ${city.ville} (gérant : ${managerName}) — id ${hotelId}`);

    await createRoomsForHotel(hotelId, nom, city.ville);
  }
}

// ----------------------------------------------------------------------------
// Point d'entrée
// ----------------------------------------------------------------------------

async function run() {
  console.log('🌱 Génération du jeu de données démo (gérants, hôtels, chambres, notifications)...\n');

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const usedHotelNames = new Set<string>();

  for (const managerSeed of MANAGERS) {
    const { id: managerId, isNew } = await createManager(managerSeed);
    if (!isNew) {
      console.log('   (hôtels non régénérés pour ce gérant existant)\n');
      continue;
    }
    await createHotelsForManager(managerId, `${managerSeed.prenom} ${managerSeed.nom}`, usedHotelNames);
    console.log('');
  }

  console.log('✅ Jeu de données démo généré avec succès !');
  console.log(`   Mot de passe commun aux 3 comptes gérants : ${MANAGER_PASSWORD}`);
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Erreur lors de la génération des données démo :', err);
    process.exit(1);
  });

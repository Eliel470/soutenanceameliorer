import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Dossier local contenant les images d'hôtels/chambres (servi statiquement par Vite sous /hotel-images)
const IMAGES_DIR = path.join(__dirname, '../../public/hotel-images');
const PUBLIC_PREFIX = '/hotel-images';
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export interface ImageSelection {
  cover: string;
  gallery: string[];
}

export const imageSeederService = {
  /**
   * Scanne le dossier public/hotel-images et renvoie les chemins locaux (/hotel-images/xxx.jpg).
   * Aucune requête réseau n'est effectuée : uniquement une lecture du système de fichiers local.
   */
  scanImages(): string[] {
    if (!fs.existsSync(IMAGES_DIR)) {
      console.warn(`⚠️  Dossier d'images introuvable : ${IMAGES_DIR}`);
      return [];
    }

    return fs
      .readdirSync(IMAGES_DIR)
      .filter((file) => ALLOWED_EXTENSIONS.includes(path.extname(file).toLowerCase()))
      .sort()
      .map((file) => `${PUBLIC_PREFIX}/${file}`);
  },

  /**
   * Tire `count` images au hasard dans le pool fourni. Si le pool est plus petit que `count`,
   * les images sont réutilisées intelligemment (mélange + complément aléatoire) sans jamais échouer.
   */
  pickRandomImages(pool: string[], count: number): string[] {
    if (pool.length === 0 || count <= 0) return [];

    if (count <= pool.length) {
      return shuffle(pool).slice(0, count);
    }

    const result = shuffle(pool);
    while (result.length < count) {
      result.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return result;
  },

  /**
   * Choisit une image de couverture + une galerie pour un établissement (hôtel ou chambre).
   * La couverture fait toujours partie de la galerie ; les autres images sont distinctes
   * tant que le pool le permet, sinon réutilisées.
   */
  pickImageSet(pool: string[], galleryCount: number): ImageSelection {
    if (pool.length === 0) {
      return { cover: '', gallery: [] };
    }

    const cover = pool[Math.floor(Math.random() * pool.length)];
    const others = pool.filter((img) => img !== cover);
    const additional = this.pickRandomImages(others.length > 0 ? others : pool, Math.max(0, galleryCount - 1));

    return { cover, gallery: [cover, ...additional] };
  },

  /** Sélectionne les images d'un hôtel : 1 couverture + une galerie de `galleryCount` photos (par défaut 4). */
  pickHotelImages(pool: string[], galleryCount = 4): ImageSelection {
    return this.pickImageSet(pool, galleryCount);
  },

  /** Sélectionne les images d'une chambre : 1 couverture + une petite galerie (par défaut 2 photos). */
  pickRoomImages(pool: string[], galleryCount = 2): ImageSelection {
    return this.pickImageSet(pool, galleryCount);
  },
};

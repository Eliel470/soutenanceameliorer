import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = express.Router();

// Define storage for multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Seules les images sont autorisées (jpg, png, gif, webp)'));
  }
});

// Route for uploading multiple files
router.post('/', upload.array('images', 10), (req: any, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: 'Aucun fichier n\'a été téléchargé' });
  }
  
  const fileUrls = req.files.map((file: any) => `/uploads/${file.filename}`);
  res.json({ message: 'Téléchargement réussi', urls: fileUrls });
});

// Route for listing all uploaded files
router.get('/', (req, res) => {
  const uploadPath = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadPath)) {
    return res.json({ files: [] });
  }

  const files = fs.readdirSync(uploadPath)
    .filter(file => !file.startsWith('.')) // Filter out hidden files
    .map(file => ({
      name: file,
      url: `/uploads/${file}`,
      size: fs.statSync(path.join(uploadPath, file)).size,
      atime: fs.statSync(path.join(uploadPath, file)).atime
    }))
    .sort((a, b) => b.atime.getTime() - a.atime.getTime());

  res.json({ files });
});

// Route for deleting a file
router.delete('/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(process.cwd(), 'uploads', filename);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    res.json({ message: 'Fichier supprimé' });
  } else {
    res.status(404).json({ message: 'Fichier non trouvé' });
  }
});

export default router;

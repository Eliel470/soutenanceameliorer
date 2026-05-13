import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

import { createServer as createViteServer } from 'vite';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Import split routes
import authRoutes from './backend/routes/auth.js';
import hotelRoutes from './backend/routes/hotels.js';
import reservationRoutes from './backend/routes/reservations.js';
import reviewRoutes from './backend/routes/reviews.js';
import paymentRoutes from './backend/routes/payment.js';
import yieldRoutes from './backend/routes/yield.js';
import managerRoutes from './backend/routes/manager.js';
import adminRoutes from './backend/routes/admin.js';
import favoriteRoutes from './backend/routes/favorites.js';
import notificationRoutes from './backend/routes/notifications.js';
import pool from './backend/db.js';
import { initDatabase } from './backend/initDb.js';
import { emailService } from './backend/services/emailService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cors());
  app.use(cookieParser());

  // Serve uploaded files
  const uploadsPath = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
    console.log('Created uploads directory');
  }
  app.use('/uploads', express.static(uploadsPath));

  // Initialize Database
  await initDatabase();

  // Logging middleware for debugging API calls
  app.use('/api', (req, res, next) => {
    const originalJson = res.json;
    res.json = function(data) {
      if (res.statusCode === 401 || res.statusCode === 404) {
        console.warn(`[DEBUG API] ${req.method} ${req.url} returned ${res.statusCode}:`, data);
      }
      return originalJson.call(this, data);
    };
    console.log(`[API] ${req.method} ${req.url}`);
    next();
  });

  // --- API ROUTES ---
  app.get('/api/ping', (req, res) => {
    res.json({ message: 'pong', time: new Date().toISOString() });
  });

  if (!paymentRoutes) {
    console.error('FATAL: paymentRoutes is undefined! Check imports.');
  } else {
    console.log('paymentRoutes successfully loaded.');
  }

  app.use('/api/pay', paymentRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/hotels', hotelRoutes);
  app.use('/api/reservations', reservationRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/yield', yieldRoutes);
  app.use('/api/manager', managerRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/favorites', favoriteRoutes);
  app.use('/api/notifications', notificationRoutes);

  app.get('/api/debug-routes', (req, res) => {
    res.json({ 
      version: '1.4.0',
      message: 'Server is alive', 
      routes: ['auth', 'hotels', 'reservations', 'reviews', 'pay', 'admin', 'manager'] 
    });
  });

  // --- ERROR HANDLING & 404 FOR API ---
  
  // Global Error Handler for API
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('SERVER ERROR:', err);
    if (res.headersSent) return next(err);
    
    res.status(err.status || 500).json({
      message: err.message || 'Une erreur interne est survenue',
      error: process.env.NODE_ENV === 'development' ? err : {}
    });
  });

  // --- SPA & VITE MIDDLEWARE ---
  // In the AI Studio environment, using the Vite middleware is the most reliable way 
  // to ensure the application is reachable via the Shared App URL.
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Serveur HôteEase prêt sur le port ${PORT}`);
  });
}

startServer();

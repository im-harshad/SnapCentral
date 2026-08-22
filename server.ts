import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import session from 'express-session';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import { connectDB } from './server/config/db.js';
import { seedInitialData } from './server/utils/seedData.js';
import publicRoutes from './server/routes/publicRoutes.js';
import adminRoutes from './server/routes/adminRoutes.js';
import { errorHandler } from './server/middlewares/errorMiddleware.js';
import { getDb } from './server/services/dbStore.js';
import { getClientUrl } from './server/config/urls.js';

const app = express();
const PORT = process.env.PORT || 3030;

// Trust proxy for reverse proxy and Cloud Run environment
app.set('trust proxy', 1);

// Security & Parsing Middlewares
app.use(
  helmet({
    contentSecurityPolicy: false, // Allow external photography CDNs & Bootstrap Icons
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Session Setup
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'snapcentral_secret_session_key_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'lax',
    },
  })
);

// Static Asset Directories
const rootDir = process.cwd();
app.use('/css', express.static(path.join(rootDir, 'css')));
app.use('/js', express.static(path.join(rootDir, 'js')));
app.use('/admin-js', express.static(path.join(rootDir, 'admin-js')));
app.use('/uploads', express.static(path.join(rootDir, 'public', 'uploads')));
app.use('/admin', express.static(path.join(rootDir, 'admin')));
app.use(express.static(path.join(rootDir, 'public')));

// API Routes
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

// Dynamic Robots.txt
app.get('/robots.txt', (req: Request, res: Response) => {
  const db = getDb();
  const baseUrl = db.seoSettings?.canonicalUrl || getClientUrl(req);
  const robots =
    db.seoSettings?.robotsTxt ||
    `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${baseUrl}/sitemap.xml`;
  res.type('text/plain');
  res.send(robots);
});

// Dynamic Sitemap.xml
app.get('/sitemap.xml', (req: Request, res: Response) => {
  const db = getDb();
  const baseUrl = db.seoSettings?.canonicalUrl || getClientUrl(req);
  const lastMod = new Date().toISOString().split('T')[0];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}/</loc><lastmod>${lastMod}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${baseUrl}/gallery</loc><lastmod>${lastMod}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>${baseUrl}/booking</loc><lastmod>${lastMod}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>${baseUrl}/contact</loc><lastmod>${lastMod}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>${baseUrl}/booking-status</loc><lastmod>${lastMod}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>
  <url><loc>${baseUrl}/terms</loc><lastmod>${lastMod}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
  <url><loc>${baseUrl}/privacy</loc><lastmod>${lastMod}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
</urlset>`;

  res.type('application/xml');
  res.send(xml);
});

// Clean Public HTML Routes
app.get('/', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'public', 'index.html'));
});
app.get('/gallery', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'public', 'gallery.html'));
});
app.get('/booking', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'public', 'booking.html'));
});
app.get('/booking-status', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'public', 'booking-status.html'));
});
app.get('/contact', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'public', 'contact.html'));
});
app.get('/terms', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'public', 'terms.html'));
});
app.get('/privacy', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'public', 'privacy.html'));
});

// Admin Route Aliases
app.get('/admin/login', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'login.html'));
});
app.get('/admin', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'index.html'));
});
app.get('/admin/dashboard', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'index.html'));
});
app.get('/admin/bookings', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'bookings.html'));
});
app.get('/admin/booking-details', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'booking-details.html'));
});
app.get('/admin/calendar', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'calendar.html'));
});
app.get('/admin/services', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'services.html'));
});
app.get('/admin/portfolio', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'portfolio.html'));
});
app.get('/admin/offers', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'offers.html'));
});
app.get('/admin/content', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'content.html'));
});
app.get('/admin/testimonials', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'testimonials.html'));
});
app.get('/admin/messages', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'messages.html'));
});
app.get('/admin/seo', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'seo.html'));
});
app.get('/admin/settings', (req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, 'admin', 'settings.html'));
});

// Error handling middleware
app.use(errorHandler);

// Server startup
const startServer = async () => {
  await connectDB();
  await seedInitialData();

  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  SNAPCENTRAL — Cinematic Photography & Studio CRM `);
    console.log(`  Server running on http://localhost:${PORT}        `);
    console.log(`====================================================`);
  });
};

startServer().catch((err) => {
  console.error('Fatal Server Initialization Error:', err);
});

export default app;

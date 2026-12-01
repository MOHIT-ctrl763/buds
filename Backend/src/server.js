import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import connectDB from './config/db.js';
import SiteSettings from './models/SiteSettings.js';
import CarouselSlide from './models/CarouselSlide.js';
import Product from './models/Product.js';
import VideoClip from './models/VideoClip.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import promoRoutes from './routes/promoRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import authRoutes from './routes/authRoutes.js';
import otpRoutes from './routes/otpRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  'http://localhost:5173',
  'https://buds-green.vercel.app',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((u) => u.trim().replace(/\/$/, '')) : []),
];

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        return callback(null, true);
      }
      return callback(null, true); // fallback allow for preview deployments
    },
    credentials: true,
  })
);
app.use(express.json());
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'rocKo Atelier API' });
});

// Public Storefront Settings
app.get('/api/settings', async (_req, res, next) => {
  try {
    let settings = await SiteSettings.findOne({ key: 'global' }).lean();
    if (!settings) {
      settings = await SiteSettings.create({ key: 'global' });
    }
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
});

// Public Hero Carousel Slides
app.get('/api/carousel', async (_req, res, next) => {
  try {
    const slides = await CarouselSlide.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, count: slides.length, data: slides });
  } catch (err) {
    next(err);
  }
});

// Single-request Storefront Bootstrap (Products + Carousel + Videos + Settings)
app.get('/api/bootstrap', async (_req, res, next) => {
  try {
    const [products, carousel, videos, settingsDoc] = await Promise.all([
      Product.find({ isActive: true }).sort({ createdAt: 1 }).lean(),
      CarouselSlide.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
      VideoClip.find({ isActive: true }).sort({ order: 1 }).lean(),
      SiteSettings.findOne({ key: 'global' }).lean(),
    ]);
    const settings = settingsDoc || (await SiteSettings.create({ key: 'global' }));
    res.set('Cache-Control', 'no-cache');
    res.json({
      success: true,
      data: { products, carousel, videos, settings },
    });
  } catch (err) {
    next(err);
  }
});

// API Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/promos', promoRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/reviews', reviewRoutes);

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`rocKo Atelier Backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

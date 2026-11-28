import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import connectDB from './config/db.js';
import User from './models/User.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5001;

const allowedOrigins = [
  'http://localhost:5174',
  'https://buds-superadmin.vercel.app',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((u) => u.trim().replace(/\/$/, '')) : []),
];

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json());
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.get('/api/admin/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'rocKo Super Admin API' });
});

app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

async function ensureDefaultSuperAdmin() {
  const existing = await User.findOne({ role: 'superadmin' });
  if (!existing) {
    await User.create({
      name: 'Mohit Porwal',
      email: 'mohit@rocko-audio.com',
      password: process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123',
      role: 'superadmin',
      status: 'active',
      city: 'Mumbai',
    });
    console.log('Default Super Admin seeded: mohit@rocko-audio.com / Admin@123');
  }
}

const startServer = async () => {
  try {
    await connectDB();
    await ensureDefaultSuperAdmin();

    app.listen(PORT, () => {
      console.log(`rocKo Super Admin Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start Super Admin backend:', err);
    process.exit(1);
  }
};

startServer();

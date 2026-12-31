import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { config } from './config.js';
import { authRouter } from './auth.js';
import { publicRouter } from './public.js';
import { adminRouter, UPLOAD_DIR } from './admin.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: (origin, cb) => cb(null, !origin || config.clientUrls.includes(origin)) }));
  app.use(compression());
  if (config.env !== 'test') app.use(morgan(config.env === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '200kb' }));
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '365d', immutable: true }));
  app.use((req, res, next) => { res.set('X-Robots-Tag', 'noindex'); next(); }); // keep the API out of Google

  app.get('/health', (req, res) => {
    const ok = mongoose.connection.readyState === 1;
    res.status(ok ? 200 : 503).json({ ok });
  });
  app.use('/api', rateLimit({ windowMs: 60_000, limit: 600, skip: (r) => r.method === 'GET' && !r.path.startsWith('/admin') }));
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', publicRouter);

  app.use((req, res) => res.status(404).json({ message: 'Not found' }));
  app.use((err, req, res, _next) => {
    if (err instanceof ZodError) return res.status(422).json({ message: err.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join(', ') });
    if (err.code === 11000) return res.status(409).json({ message: 'That already exists.' });
    if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Image must be under 6 MB.' });
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status === 500 ? 'Something went wrong on our side.' : err.message });
  });
  return app;
}

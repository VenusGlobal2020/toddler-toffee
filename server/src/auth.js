import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { config } from './config.js';
import { Admin } from './models.js';
import { HttpError } from './utils.js';

const sign = (admin) => jwt.sign({ sub: admin.id, v: admin.tokenVersion }, config.jwtSecret, { expiresIn: '12h' });
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export async function requireAdmin(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer /, '');
  try {
    const data = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    const admin = await Admin.findById(data.sub);
    if (!admin || admin.tokenVersion !== data.v) throw new Error('revoked');
    req.admin = admin;
    next();
  } catch {
    throw new HttpError(401, 'Please sign in again.');
  }
}

export async function ensureAdmin() {
  if (await Admin.exists({})) return;
  if (!config.adminEmail || config.adminPassword.length < 10) {
    console.warn('No admin yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) and restart.');
    return;
  }
  await Admin.create({ email: config.adminEmail, passwordHash: await bcrypt.hash(config.adminPassword, 12) });
  console.log(`Admin created: ${config.adminEmail}`);
}

export const authRouter = Router();

authRouter.post('/login', rateLimit({ windowMs: 15 * 60_000, limit: 10, message: { message: 'Too many attempts. Wait 15 minutes.' } }), async (req, res) => {
  const { email, password } = z.object({ email: z.string().max(200), password: z.string().max(200) }).parse(req.body);
  const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
  if (admin?.lockedUntil > new Date()) throw new HttpError(429, 'Account locked. Try again in 15 minutes.');
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !ok) {
    if (admin) {
      admin.failedLogins += 1;
      if (admin.failedLogins >= 8) Object.assign(admin, { lockedUntil: new Date(Date.now() + 15 * 60_000), failedLogins: 0 });
      await admin.save();
    }
    throw new HttpError(401, 'Wrong email or password.');
  }
  Object.assign(admin, { failedLogins: 0, lockedUntil: undefined });
  await admin.save();
  res.json({ token: sign(admin), email: admin.email });
});

authRouter.get('/me', requireAdmin, (req, res) => res.json({ email: req.admin.email }));

authRouter.post('/password', requireAdmin, async (req, res) => {
  const { current, next } = z.object({ current: z.string().max(200), next: z.string().min(10, 'New password needs 10+ characters').max(200) }).parse(req.body);
  if (!(await bcrypt.compare(current, req.admin.passwordHash))) throw new HttpError(400, 'Current password is wrong.');
  req.admin.passwordHash = await bcrypt.hash(next, 12);
  req.admin.tokenVersion += 1; // signs out every other device
  await req.admin.save();
  res.json({ token: sign(req.admin) });
});

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { Post, ThemeSchedule, GameStat, Subscriber, CATEGORIES, POST_TYPES } from './models.js';
import { GAMES } from './catalog.js';
import { HttpError } from './utils.js';

export const publicRouter = Router();
const live = () => ({ status: 'published', publishedAt: { $lte: new Date() } });
const CARD = 'type category title slug excerpt image imageAlt youtubeId instagramUrl publishedAt featured';
const clampInt = (v, def, max) => Math.min(max, Math.max(1, Number.parseInt(v, 10) || def));

export async function activeTheme() {
  const now = new Date();
  // Overlaps: the schedule that started most recently wins.
  const s = await ThemeSchedule.findOne({ enabled: true, startAt: { $lte: now }, endAt: { $gt: now } }).sort({ startAt: -1, updatedAt: -1 });
  return s ? { theme: s.theme, message: s.message, endsAt: s.endAt } : { theme: 'default', message: '', endsAt: null };
}

publicRouter.get('/theme', async (req, res) => res.set('Cache-Control', 'public, max-age=60').json(await activeTheme()));

publicRouter.get('/posts', async (req, res) => {
  const { type, category, q, featured } = req.query;
  const filter = live();
  if (typeof type === 'string') {
    const types = type.split(',').filter((t) => POST_TYPES.includes(t));
    if (types.length) filter.type = { $in: types };
  }
  if (CATEGORIES.includes(category)) filter.category = category;
  if (featured === 'true') filter.featured = true;
  if (typeof q === 'string' && q.trim()) {
    const rx = new RegExp(q.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: rx }, { keywords: rx }, { excerpt: rx }];
  }
  const limit = clampInt(req.query.limit, 12, 48);
  const page = clampInt(req.query.page, 1, 1000);
  const [items, total] = await Promise.all([
    Post.find(filter).select(CARD).sort({ publishedAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Post.countDocuments(filter),
  ]);
  res.json({ items, page, pages: Math.max(1, Math.ceil(total / limit)), total });
});

publicRouter.get('/posts/:slug', async (req, res) => {
  const { slug } = req.params;
  const post = await Post.findOne({ ...live(), $or: [{ slug }, { oldSlugs: slug }] }).select('-oldSlugs -views -notify -notifiedAt -__v').lean();
  if (!post) throw new HttpError(404, 'That page is not here.');
  const related = await Post.find({ ...live(), _id: { $ne: post._id }, category: post.category }).select(CARD).sort({ publishedAt: -1 }).limit(3).lean();
  res.json({ post, related });
});

const counter = rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: false, legacyHeaders: false });

publicRouter.post('/posts/:slug/view', counter, async (req, res) => {
  await Post.updateOne({ slug: req.params.slug, ...live() }, { $inc: { views: 1 } }, { timestamps: false });
  res.status(204).end();
});

publicRouter.get('/games', async (req, res) => {
  const stats = await GameStat.find().lean();
  const by = Object.fromEntries(stats.map((s) => [s.slug, s]));
  res.json(GAMES.map((slug) => ({ slug, enabled: by[slug]?.enabled ?? true, featured: by[slug]?.featured ?? false })));
});

publicRouter.post('/games/:slug/play', counter, async (req, res) => {
  if (!GAMES.includes(req.params.slug)) throw new HttpError(404, 'Unknown game.');
  await GameStat.updateOne({ slug: req.params.slug }, { $inc: { plays: 1 } }, { upsert: true });
  res.status(204).end();
});

const pushToken = z.object({ token: z.string().min(20).max(4096).regex(/^[\w:.-]+$/, 'Invalid token') });
publicRouter.post('/push/subscribe', counter, async (req, res) => {
  const { token } = pushToken.parse(req.body);
  await Subscriber.updateOne({ token }, { token }, { upsert: true });
  res.status(204).end();
});
publicRouter.delete('/push/subscribe', counter, async (req, res) => {
  await Subscriber.deleteOne(pushToken.parse(req.body));
  res.status(204).end();
});

// Everything the website server needs for sitemap.xml and rss.xml
publicRouter.get('/sitemap', async (req, res) => {
  const posts = await Post.find(live()).select('slug title excerpt image youtubeId publishedAt updatedAt').sort({ publishedAt: -1 }).limit(5000).lean();
  res.json({ posts });
});
import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { config } from './config.js';
import { requireAdmin } from './auth.js';
import { Post, ThemeSchedule, GameStat, IgnoredVideo, Setting, Subscriber, Notification, POST_TYPES, CATEGORIES } from './models.js';
import { THEMES, GAMES } from './catalog.js';
import { HttpError, uniqueSlug, slugify, parseYouTubeId, parseInstagramUrl, fillSeo } from './utils.js';
import { videoInfo, syncYouTube, thumb } from './youtube.js';
import { rateLimit } from 'express-rate-limit';
import { sendPush, dispatchDue, pushReady } from './push.js';

export const UPLOAD_DIR = path.resolve('uploads');
export const adminRouter = Router();
adminRouter.use(requireAdmin);

const tags = z.array(z.string().trim().min(1).max(60)).max(20).default([]);
const isImageUrl = (v) => v === '' || /^https?:\/\/[^\s"'<>]+$/.test(v);

const postInput = z.object({
  type: z.enum(POST_TYPES),
  category: z.enum(CATEGORIES),
  title: z.string().trim().min(3, 'Title is too short').max(150),
  slug: z.string().max(100).optional().default(''),
  excerpt: z.string().trim().max(300).default(''),
  body: z.string().max(30000).default(''),
  youtubeUrl: z.string().max(300).default(''),
  instagramUrl: z.string().max(300).default(''),
  image: z.string().max(500).refine(isImageUrl, 'Image must be a web address').default(''),
  imageAlt: z.string().max(160).default(''),
  status: z.enum(['draft', 'published']),
  publishedAt: z.union([z.literal(''), z.coerce.date()]).optional(),
  featured: z.boolean().default(false),
  notify: z.boolean().default(false),
  seoTitle: z.string().trim().max(70).default(''),
  seoDescription: z.string().trim().max(170).default(''),
  keywords: tags,
  hashtags: tags,
});

async function applyPost(post, body) {
  const { youtubeUrl, instagramUrl, slug, publishedAt, ...data } = postInput.parse(body);
  const youtubeId = ['video', 'short'].includes(data.type) ? parseYouTubeId(youtubeUrl) : '';
  if (['video', 'short'].includes(data.type) && !youtubeId) throw new HttpError(422, 'Paste a valid YouTube link.');
  const igUrl = data.type === 'instagram' ? parseInstagramUrl(instagramUrl) : '';
  if (data.type === 'instagram' && !igUrl) throw new HttpError(422, 'Paste an Instagram post or reel link.');
  if (youtubeId && (await Post.exists({ youtubeId, _id: { $ne: post._id } }))) throw new HttpError(409, 'That video is already posted.');

  const wanted = slugify(slug || post.slug || data.title);
  if (wanted !== post.slug) {
    const next = await uniqueSlug(wanted, post._id);
    if (post.slug && post.status === 'published') post.oldSlugs.addToSet(post.slug);
    post.oldSlugs.pull(next);
    post.slug = next;
  }
  post.set({ ...data, youtubeId, instagramUrl: igUrl });
  if (!post.image && youtubeId) post.image = thumb(youtubeId);
  if (publishedAt) post.publishedAt = publishedAt;
  else if (data.status === 'published' && !post.publishedAt) post.publishedAt = new Date();
  post.hashtags = post.hashtags.map((h) => h.replace(/[#\s]/g, '')).filter(Boolean);
  fillSeo(post);
  await post.save();
  dispatchDue().catch((e) => console.warn(`Notification not sent: ${e.message}`));
  if (youtubeId) await IgnoredVideo.deleteOne({ youtubeId });
  return post;
}

const findPost = async (id) => {
  const post = /^[a-f\d]{24}$/i.test(id) && (await Post.findById(id));
  if (!post) throw new HttpError(404, 'Post not found.');
  return post;
};

adminRouter.get('/posts', async (req, res) => {
  const filter = {};
  if (POST_TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (['draft', 'published'].includes(req.query.status)) filter.status = req.query.status;
  if (typeof req.query.q === 'string' && req.query.q.trim()) filter.title = new RegExp(req.query.q.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const [items, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 15).limit(15).select('type title slug status publishedAt views image featured').lean(),
    Post.countDocuments(filter),
  ]);
  res.json({ items, page, pages: Math.max(1, Math.ceil(total / 15)), total });
});
adminRouter.get('/posts/:id', async (req, res) => res.json(await findPost(req.params.id)));
adminRouter.post('/posts', async (req, res) => res.status(201).json(await applyPost(new Post(), req.body)));
adminRouter.put('/posts/:id', async (req, res) => res.json(await applyPost(await findPost(req.params.id), req.body)));
adminRouter.delete('/posts/:id', async (req, res) => {
  const post = await findPost(req.params.id);
  if (post.youtubeId) await IgnoredVideo.updateOne({ youtubeId: post.youtubeId }, {}, { upsert: true });
  await post.deleteOne();
  res.status(204).end();
});

adminRouter.get('/youtube/lookup', async (req, res) => {
  const id = parseYouTubeId(req.query.url);
  if (!id) throw new HttpError(422, 'That is not a YouTube video link.');
  res.json(await videoInfo(id));
});
adminRouter.post('/youtube/sync', async (req, res) => res.json(await syncYouTube()));

adminRouter.get('/stats', async (req, res) => {
  const [posts, drafts, views, games, sync, subscribers, top] = await Promise.all([
    Post.countDocuments({ status: 'published' }),
    Post.countDocuments({ status: 'draft' }),
    Post.aggregate([{ $group: { _id: null, n: { $sum: '$views' } } }]),
    GameStat.find().sort({ plays: -1 }).lean(),
    Setting.findOne({ key: 'lastYoutubeSync' }).lean(),
    Subscriber.countDocuments(),
    Post.find({ status: 'published' }).sort({ views: -1, publishedAt: -1 }).limit(5).select('title views type image').lean(),
  ]);
  res.json({ posts, drafts, views: views[0]?.n ?? 0, plays: games.reduce((a, g) => a + g.plays, 0), games, subscribers, top, pushReady: pushReady(), lastSync: sync?.value ?? null });
});

const scheduleInput = z
  .object({
    theme: z.enum(THEMES),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
    message: z.string().trim().max(140).default(''),
    enabled: z.boolean().default(true),
  })
  .refine((v) => v.endAt > v.startAt, { message: 'End time must be after start time' });

const validId = (id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new HttpError(404, 'Not found.');
  return id;
};
adminRouter.get('/themes', async (req, res) => res.json(await ThemeSchedule.find().sort({ startAt: -1 }).lean()));
adminRouter.post('/themes', async (req, res) => res.status(201).json(await ThemeSchedule.create(scheduleInput.parse(req.body))));
adminRouter.put('/themes/:id', async (req, res) => {
  const doc = await ThemeSchedule.findByIdAndUpdate(validId(req.params.id), scheduleInput.parse(req.body), { returnDocument: 'after' });
  if (!doc) throw new HttpError(404, 'Schedule not found.');
  res.json(doc);
});
adminRouter.delete('/themes/:id', async (req, res) => {
  await ThemeSchedule.findByIdAndDelete(validId(req.params.id));
  res.status(204).end();
});

adminRouter.put('/games/:slug', async (req, res) => {
  if (!GAMES.includes(req.params.slug)) throw new HttpError(404, 'Unknown game.');
  const data = z.object({ enabled: z.boolean().optional(), featured: z.boolean().optional() }).parse(req.body);
  res.json(await GameStat.findOneAndUpdate({ slug: req.params.slug }, data, { upsert: true, returnDocument: 'after' }));
});

adminRouter.get('/notifications', async (req, res) => {
  const [subscribers, history] = await Promise.all([Subscriber.countDocuments(), Notification.find().sort({ createdAt: -1 }).limit(20).lean()]);
  res.json({ ready: pushReady(), subscribers, history });
});
adminRouter.post('/notifications', rateLimit({ windowMs: 3600_000, limit: 10, message: { message: 'Limit reached: 10 messages an hour.' } }), async (req, res) => {
  const data = z.object({
    title: z.string().trim().min(3, 'Title is too short').max(65),
    body: z.string().trim().min(3, 'Message is too short').max(160),
    url: z.string().max(200).regex(/^\/(?![\/\\])\S*$/, 'Link must be a page on your site, like /games').default('/'),
  }).parse(req.body);
  if (!pushReady()) throw new HttpError(503, 'Firebase is not set up on the server yet.');
  res.status(201).json(await sendPush({ ...data, kind: 'custom' }));
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 6 * 1024 * 1024, files: 1 } });

adminRouter.post('/upload', upload.single('image'), async (req, res) => {
  if (!req.file) throw new HttpError(422, 'Choose an image.');
  let buffer;
  try {
    const img = sharp(req.file.buffer, { limitInputPixels: 40_000_000 });
    const { format } = await img.metadata();
    if (!['jpeg', 'png', 'webp', 'gif', 'heif'].includes(format)) throw new Error('type');
    // Re-encoding strips EXIF (including location) and anything hidden in the file.
    buffer = await img.rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } catch {
    throw new HttpError(422, 'That file is not a usable JPG, PNG or WebP image.');
  }
  if (config.cloudinaryUrl) {
    const url = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream({ folder: 'toddler-toffee' }, (e, r) => (e ? reject(e) : resolve(r.secure_url))).end(buffer);
    });
    return res.status(201).json({ url });
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.webp`;
  await writeFile(path.join(UPLOAD_DIR, name), buffer);
  const base = config.publicApiUrl || `${req.protocol}://${req.get('host')}`;
  res.status(201).json({ url: `${base}/uploads/${name}` });
});
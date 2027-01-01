import mongoose from 'mongoose';

const { Schema, model } = mongoose;
mongoose.set('strictQuery', true);

const adminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    tokenVersion: { type: Number, default: 0 },
    failedLogins: { type: Number, default: 0 },
    lockedUntil: Date,
  },
  { timestamps: true },
);

export const POST_TYPES = ['video', 'short', 'instagram', 'article'];
export const CATEGORIES = ['rhymes', 'learning', 'stories', 'culture', 'devotional', 'activities', 'parents'];

const postSchema = new Schema(
  {
    type: { type: String, enum: POST_TYPES, required: true },
    category: { type: String, enum: CATEGORIES, default: 'learning' },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true },
    oldSlugs: { type: [String], index: true },
    excerpt: { type: String, default: '', maxlength: 300 },
    body: { type: String, default: '', maxlength: 30000 },
    youtubeId: { type: String, default: '' },
    instagramUrl: { type: String, default: '' },
    image: { type: String, default: '' },
    imageAlt: { type: String, default: '', maxlength: 160 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    publishedAt: Date,
    featured: { type: Boolean, default: false },
    seoTitle: { type: String, default: '', maxlength: 70 },
    seoDescription: { type: String, default: '', maxlength: 170 },
    keywords: [String],
    hashtags: [String],
    views: { type: Number, default: 0 },
    notify: { type: Boolean, default: false },
    notifiedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ youtubeId: 1 }, { unique: true, partialFilterExpression: { youtubeId: { $gt: '' } } });

const themeScheduleSchema = new Schema(
  {
    theme: { type: String, required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    message: { type: String, default: '', maxlength: 140 },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const gameStatSchema = new Schema({
  slug: { type: String, required: true, unique: true },
  enabled: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  plays: { type: Number, default: 0 },
});

// Remembers videos the admin deleted so auto-sync does not bring them back.
const ignoredVideoSchema = new Schema({ youtubeId: { type: String, required: true, unique: true } });

const settingSchema = new Schema({ key: { type: String, unique: true }, value: Schema.Types.Mixed });

const subscriberSchema = new Schema({ token: { type: String, required: true, unique: true } }, { timestamps: true });
const notificationSchema = new Schema(
  { kind: { type: String, enum: ['post', 'custom'] }, title: String, body: String, url: String, sent: Number, failed: Number },
  { timestamps: true },
);

export const Subscriber = model('Subscriber', subscriberSchema);
export const Notification = model('Notification', notificationSchema);
export const Admin = model('Admin', adminSchema);
export const Post = model('Post', postSchema);
export const ThemeSchedule = model('ThemeSchedule', themeScheduleSchema);
export const GameStat = model('GameStat', gameStatSchema);
export const IgnoredVideo = model('IgnoredVideo', ignoredVideoSchema);
export const Setting = model('Setting', settingSchema);
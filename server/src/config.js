import 'dotenv/config';

const list = (v = '') => v.split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/toddler-toffee',
  clientUrls: list(process.env.CLIENT_URL || 'http://localhost:5173'),
  publicApiUrl: (process.env.PUBLIC_API_URL || '').replace(/\/$/, ''),
  jwtSecret: process.env.JWT_SECRET || '',
  adminEmail: (process.env.ADMIN_EMAIL || '').toLowerCase().trim(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  youtubeChannelId: process.env.YOUTUBE_CHANNEL_ID || 'UCw7RAL0yFAA_XhEJ-wqIP4A',
  youtubeApiKey: process.env.YOUTUBE_API_KEY || '',
  youtubeAutoSyncHours: Number(process.env.YOUTUBE_AUTO_SYNC_HOURS ?? 0.25),
  cloudinaryUrl: process.env.CLOUDINARY_URL || '',
  timezone: 'Asia/Kolkata',
};

export function assertConfig() {
  const problems = [];
  if (config.jwtSecret.length < 32) problems.push('JWT_SECRET must be at least 32 characters');
  if (config.env === 'production') {
    if (!process.env.CLIENT_URL) problems.push('CLIENT_URL is required');
    if (!process.env.MONGODB_URI) problems.push('MONGODB_URI is required');
    if (!config.publicApiUrl) problems.push('PUBLIC_API_URL is required');
  }
  if (problems.length) throw new Error(`Configuration error:\n - ${problems.join('\n - ')}`);
}
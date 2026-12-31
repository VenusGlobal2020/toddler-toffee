import mongoose from 'mongoose';
import { config, assertConfig } from './config.js';
import { createApp } from './app.js';
import { ensureAdmin } from './auth.js';
import { seed } from './seed.js';
import { syncYouTube } from './youtube.js';

assertConfig();
await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
await ensureAdmin();
await seed();

const server = createApp().listen(config.port, () => console.log(`API on port ${config.port}`));

const sync = () =>
  syncYouTube()
    .then((r) => console.log(`YouTube sync: ${r.added} new of ${r.checked}`))
    .catch((e) => console.warn(`YouTube sync skipped: ${e.message}`));
if (config.youtubeAutoSyncHours > 0) {
  sync();
  setInterval(sync, config.youtubeAutoSyncHours * 3600_000).unref();
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => mongoose.disconnect().then(() => process.exit(0))));
}

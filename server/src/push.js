import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initializeApp, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { Post, Subscriber, Notification } from './models.js';

let messaging = null;
export const pushReady = () => Boolean(messaging);

// The key file downloaded from Firebase, kept in the server folder.
const DEFAULT_KEY_FILE = fileURLToPath(new URL('../firebase-service-account.json', import.meta.url));

export function initPush() {
  const file = process.env.FIREBASE_SERVICE_ACCOUNT_FILE || DEFAULT_KEY_FILE;
  if (!existsSync(file)) {
    console.warn(`Notifications are off: Firebase key file not found at ${file}`);
    return;
  }
  try {
    const account = JSON.parse(readFileSync(file, 'utf8'));
    messaging = getMessaging(initializeApp({ credential: cert(account) }));
    console.log(`Notifications are on (Firebase project ${account.project_id}).`);
  } catch {
    // The error text is not logged because it can quote the file, which holds the private key.
    console.error(`Notifications are off: ${file} is not a valid Firebase key file. Download a new one.`);
  }
}

// Used by tests to replace Firebase with a fake.
export const setMessaging = (fake) => { messaging = fake; };

const DEAD = new Set(['messaging/registration-token-not-registered', 'messaging/invalid-registration-token']);

export async function sendPush({ title, body, url = '/', image = '', kind }) {
  let sent = 0;
  let failed = 0;
  const dead = [];
  let batch = [];
  const flush = async () => {
    if (!batch.length) return;
    const res = await messaging.sendEachForMulticast({
      tokens: batch,
      data: { title, body, url, image },
      webpush: { headers: { TTL: '86400', Urgency: 'high' } },
    });
    sent += res.successCount;
    failed += res.failureCount;
    res.responses.forEach((r, i) => { if (!r.success && DEAD.has(r.error?.code)) dead.push(batch[i]); });
    batch = [];
  };
  for await (const s of Subscriber.find().select('token').lean().cursor()) {
    batch.push(s.token);
    if (batch.length === 500) await flush(); // FCM limit per request
  }
  await flush();
  if (dead.length) await Subscriber.deleteMany({ token: { $in: dead } });
  await Notification.create({ kind, title, body, url, sent, failed });
  return { sent, failed };
}

const TITLES = { video: 'New video from Toffee!', short: 'New Short from Toffee!', instagram: 'New on Instagram!', article: 'New idea from Toffee!' };
let running = false;

// Announces every published post that asked for it, exactly once.
export async function dispatchDue() {
  if (!messaging || running) return;
  running = true;
  try {
    const now = new Date();
    const claimed = [];
    while (claimed.length < 50) {
      const post = await Post.findOneAndUpdate(
        { notify: true, notifiedAt: null, status: 'published', publishedAt: { $lte: now } },
        { notifiedAt: now },
        { sort: { publishedAt: -1 }, timestamps: false },
      );
      if (!post) break;
      // Old uploads (for example on the first import) are not news.
      if (now - post.publishedAt < 48 * 3600_000) claimed.push(post);
    }
    if (!claimed.length) return;
    const release = () => Post.updateMany({ _id: { $in: claimed.map((p) => p._id) } }, { notifiedAt: null }, { timestamps: false });
    try {
      if (claimed.length > 3) {
        await sendPush({ kind: 'post', title: 'Toffee has been busy!', body: `${claimed.length} new things to enjoy.`, url: '/' });
        return;
      }
      for (const p of claimed) {
        await sendPush({ kind: 'post', title: TITLES[p.type], body: p.title, url: `/post/${p.slug}`, image: p.image });
      }
    } catch (e) {
      await release(); // try again on the next run
      throw e;
    }
  } finally {
    running = false;
  }
}
// Web push through Firebase Cloud Messaging. Firebase is only downloaded when a grown-up turns alerts on.
import { api } from './lib';

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};
const KEY = 'tt-push';
export const pushConfigured = Boolean(env.VITE_FIREBASE_VAPID_KEY && Object.values(config).every(Boolean));
export const pushToken = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };
const remember = (t) => { try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch { /* private mode */ } };

async function messaging() {
  const [{ initializeApp, getApps }, fcm] = await Promise.all([import('firebase/app'), import('firebase/messaging')]);
  if (!(await fcm.isSupported())) throw new Error('This browser cannot receive alerts.');
  return { fcm, instance: fcm.getMessaging(getApps()[0] || initializeApp(config)) };
}

async function register() {
  const { fcm, instance } = await messaging();
  await navigator.serviceWorker.register('/firebase-messaging-sw.js');
  const serviceWorkerRegistration = await navigator.serviceWorker.ready;
  const token = await fcm.getToken(instance, { vapidKey: env.VITE_FIREBASE_VAPID_KEY, serviceWorkerRegistration });
  await api('/push/subscribe', { method: 'POST', body: { token } });
  remember(token);
}

// Call directly from a click: Safari only shows the permission prompt for a user action.
export async function enablePush() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    throw new Error(ios ? 'On iPhone or iPad, first use Share, then "Add to Home Screen", and turn alerts on from there.' : 'This browser cannot receive alerts.');
  }
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Alerts are blocked. Allow notifications for this site in your browser settings.');
  await register();
}

export async function disablePush() {
  const token = pushToken();
  remember('');
  if (token) await api('/push/subscribe', { method: 'DELETE', body: { token } });
  const { fcm, instance } = await messaging();
  await fcm.deleteToken(instance).catch(() => {});
}

// Tokens can change, so re-send it once per visit.
export const refreshPush = () => {
  if (pushConfigured && pushToken() && window.Notification?.permission === 'granted') register().catch(() => {});
};
// Shows notifications sent through Firebase Cloud Messaging (data-only messages).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data.json().data || {}; } catch { return; }
  event.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = pages.find((c) => c.focused);
    if (open) return open.postMessage({ type: 'tt-push', data });
    return self.registration.showNotification(data.title || 'Toddler Toffee', {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      badge: '/favicon.png',
      image: data.image || undefined,
      tag: data.url || undefined,
      data: { url: data.url || '/' },
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/', self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const same = pages.find((c) => c.url === url.href);
    return same ? same.focus() : self.clients.openWindow(url.href);
  })());
});
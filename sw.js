const CACHE_NAME = 'piarapur-jubosomaj-v3';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// অ্যাপ খোলা থাকলে লোকাল নোটিফিকেশন দেখানোর জন্য
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_LOCAL_NOTICE') {
    self.registration.showNotification(event.data.title || 'পিয়ারাপুর যুবসমাজ', {
      body: event.data.body || 'নতুন নোটিশ এসেছে',
      icon: './icon-192.png',
      badge: './icon-192.png',
      data: { url: './' }
    });
  }
});

// ব্যাকগ্রাউন্ড/লক স্ক্রিনে পুশ নোটিফিকেশন দেখানোর জন্য
self.addEventListener('push', (event) => {
  let payload = {
    title: 'পিয়ারাপুর যুবসমাজ',
    body: 'নতুন নোটিশ বা তথ্য যুক্ত হয়েছে।',
    url: './'
  };

  try {
    if (event.data) payload = { ...payload, ...event.data.json() };
  } catch (err) {
    if (event.data) payload.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      data: { url: payload.url || './' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

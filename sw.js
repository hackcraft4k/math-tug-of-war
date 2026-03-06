const CACHE_NAME = 'math-tug-v1';
const ASSETS = [
  '/',
  'index.html',
  'style.css',
  'main.js',
  'photo_2026-03-06_11-03-29.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
});
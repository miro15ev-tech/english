// Работа без интернета: всё приложение лежит в кэше телефона.
// Версия меняется при каждой сборке — тогда телефон сам скачает обновление.
const CACHE = 'english-core-8068d13cd2';
const FONTS = 'fonts-v1';
const BOOKS = 'books-e9c71696a7';
const AUDIO = 'audio-15943faff0';
const PDFJS = 'pdfjs-9cb1a26045';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => (k.startsWith('english-core-') && k !== CACHE) || (k.startsWith('books-') && k !== BOOKS) || (k.startsWith('audio-') && k !== AUDIO) || (k.startsWith('pdfjs-') && k !== PDFJS)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.includes('/books/')) {
    // Книга скачивается один раз и потом читается без интернета.
    e.respondWith(caches.open(BOOKS).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) c.put(req, r.clone());
      return r;
    }))));
  } else if (url.origin === location.origin && url.pathname.includes('/pdfjs/')) {
    // Чтение PDF: первый раз из сети, потом с телефона.
    e.respondWith(caches.open(PDFJS).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
      if (r.ok) c.put(req, r.clone());
      return r;
    }))));
  } else if (url.origin === location.origin && url.pathname.includes('/audio/')) {
    // Записи голоса: первый раз из сети, потом с телефона — работают и без интернета.
    e.respondWith(caches.open(AUDIO).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
      if (r.ok) c.put(req, r.clone());
      return r;
    }))));
  } else if (url.origin === location.origin) {
    e.respondWith(caches.match(req, { ignoreSearch: true })
      .then(hit => hit || (req.mode === 'navigate' ? caches.match('./') : undefined))
      .then(hit => hit || fetch(req)));
  } else if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com')) {
    // Шрифты: первый раз из сети, потом из кэша.
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      c.put(req, r.clone());
      return r;
    }))));
  }
});

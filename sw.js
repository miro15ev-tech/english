// Работа без интернета: всё приложение лежит в кэше телефона.
// Версия меняется при каждой сборке — тогда телефон сам скачает обновление.
const CACHE = 'english-core-1052ae844c';
const FONTS = 'fonts-v1';
const BOOKS = 'books-c49c1e9abd';
const AUDIO = 'audio-6f9bffcf1f';
const PDFJS = 'pdfjs-9cb1a26045';
const PACKS = {"a00.bin": "67f63ec2693e5959", "a01.bin": "107903b662468ebe", "a02.bin": "6913c101cc1cb146", "a03.bin": "050379e360ab1abc", "a04.bin": "d6dfe75cda0b60df", "a05.bin": "64a3134c738456e8", "a06.bin": "5eafb228a28242f1", "a07.bin": "64897f72f0ec9ada", "a08.bin": "d5365c85c6528a4a", "a09.bin": "3d568ab70b5ef97a", "a10.bin": "a6e4bd0ad3a266af", "a11.bin": "4090ad3c2e285ad8", "a12.bin": "405976f93e591476", "a13.bin": "63b7c62a4db9153e", "a14.bin": "443c10fc5afd3dca", "a15.bin": "cfb468b828e79e7d", "a16.bin": "2d0a0f58b6ea9831", "a17.bin": "7d93e7550d36b841", "a18.bin": "9d593656680e1fa1", "a19.bin": "9053bb4edcdee076", "a20.bin": "45d10781445162bc", "a21.bin": "c454d58cef101fde", "a22.bin": "6519700f640612c2", "a23.bin": "4f4b01a0558bc523", "a24.bin": "48f75848efcd5d2f", "a25.bin": "9dd252540dbb4302", "a26.bin": "4f381043ef74f236", "a27.bin": "53cedddf124e5085", "a28.bin": "5836d6393a723412", "a29.bin": "f32fd47405f35bfb", "a30.bin": "58a1cabfa4575bb8", "a31.bin": "3055be9001452d4c", "a32.bin": "3adab27d6ed99011", "a33.bin": "fc6eac24e13b946f", "a34.bin": "6f72b3b88218726b", "a35.bin": "6a4bf4f3c2518415", "a36.bin": "eaa3fa474a36b7a4", "a37.bin": "517ae31753746e2b", "a38.bin": "0c54d590cdbd827b", "a39.bin": "f11b732476cb4459", "a40.bin": "9dcc9f337bf74503", "a41.bin": "3e1ab9763270480c", "a42.bin": "09fdf0b752d4c905", "a43.bin": "15c593ac077816ae", "a44.bin": "ad9196c1196fbf73", "a45.bin": "f74eb917ad7f3c5c", "a46.bin": "c70ec7031f98cfbf", "a47.bin": "eca08da45970ccc9", "a48.bin": "43b125b570731499", "a49.bin": "9f21634dad95d188", "a50.bin": "b2966292aeba30e2", "a51.bin": "dc12fb21b5e352b3", "a52.bin": "32cbeb8f20e296bb", "a53.bin": "02ad5657380ce879", "a54.bin": "76c92fcf7e765aea", "a55.bin": "f6b7f01a12d3c986", "a56.bin": "d3cec3271757ceb6", "a57.bin": "85439d4142d57ce9", "a58.bin": "8ff6dda586c7eba6", "a59.bin": "cd05d63f867ee697", "a60.bin": "047a8e8f7a005845", "a61.bin": "b598357643d3cdab", "a62.bin": "917cf9000f0a33d6", "a63.bin": "fb0472cd9f221a3d", "a64.bin": "5f0f2444f5e283d7", "a65.bin": "24e017b6129f321b", "a66.bin": "d38ddbbd439067a1", "a67.bin": "a7fd5fc551560412", "a68.bin": "dd8742faa1c3d7d9", "a69.bin": "9efdd3a3eb00ae6e", "a70.bin": "a46c4272a02d903c", "a71.bin": "821ddb72d4a8c825", "a72.bin": "b3b1ed006b8eadc4", "a73.bin": "669de429e0e8f30c", "a74.bin": "ad25322031556467", "a75.bin": "737ab44011764991", "a76.bin": "483ecf71907935e8", "a77.bin": "651500a8791cf4b4", "a78.bin": "b779cd5c66db9111", "a79.bin": "8fadb10828ec8717", "a80.bin": "0b32f028e28b19c0", "a81.bin": "0c4de3b0d439c519", "a82.bin": "879870f433ea2d2e", "a83.bin": "eadd36b1c3fd5246", "a84.bin": "e3e7a72bafbbb116", "a85.bin": "04f0936f5cd58e3d", "a86.bin": "51614a3a9ca16cc6", "a87.bin": "24696ceafc84a7ca"};
const FILES = ['./', 'index.html', 'words.json', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(audioIndex).then(() => self.skipWaiting()));
});

// Голос уже скачивали — новый список записей берём сразу: пригодится, если следующий запуск будет без интернета.
async function audioIndex() {
  try {
    const c = await caches.open(AUDIO), f = 'audio/index.json';
    if ((await caches.keys()).some(k => k.startsWith('audio-') && k !== AUDIO) && !await c.match(f)) await c.add(new Request(f, { cache: 'reload' }));
  } catch (e) {}
}

// Записи голоса, которые не изменились, переезжают в новый кэш — телефон докачает только новые.
async function keepAudio() {
  const old = (await caches.keys()).filter(k => k.startsWith('audio-') && k !== AUDIO);
  for (const k of old) {
    const from = await caches.open(k), to = await caches.open(AUDIO);
    for (const req of await from.keys()) {
      const name = new URL(req.url).pathname.split('/').pop();
      if (!PACKS[name] || await to.match(req)) continue;
      const r = await from.match(req), b = await r.clone().arrayBuffer();
      const sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
      if (sum === PACKS[name]) await to.put(req, r);
    }
  }
}

self.addEventListener('activate', e => {
  // Старая страница удаляется первой: даже если обновление прервётся, откроется уже новая.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('english-core-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => keepAudio().catch(() => {})).then(() => caches.keys())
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
    e.respondWith(caches.open(AUDIO).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req.url, { cache: 'no-cache' }).then(r => {
      if (r.ok) c.put(req, r.clone());
      return r;
    }))));
  } else if (url.origin === location.origin) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })
      .then(hit => hit || (req.mode === 'navigate' ? c.match('./') : undefined)))
      .then(hit => hit || fetch(req)));
  } else if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com')) {
    // Шрифты: первый раз из сети, потом из кэша.
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      c.put(req, r.clone());
      return r;
    }))));
  }
});

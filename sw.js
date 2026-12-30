// Робота без інтернету. Під час першого відкриття зберігає весь застосунок (близько 2,4 МБ).
importScripts('js/data.js');

const CACHE_PREFIX = 'abetka-';
const CACHE = `${CACHE_PREFIX}v1`;

const SHELL = [
  './', 'css/style.css', 'js/data.js', 'js/sound.js', 'js/game.js', 'js/app.js',
  'manifest.webmanifest', 'favicon.ico', 'icons/icon-192.png',
];
const FONTS = ['cyrillic', 'cyrillic-ext', 'latin', 'latin-ext'].map((n) => `assets/fonts/nunito-${n}.woff2`);
const LETTERS = [...ALPHABETS.uk, ...ALPHABETS.en];
const MEDIA = [...new Set([
  ...LETTERS.flatMap((l) => [l.picture, l.audio, l.promptAudio]),
  ...[...PRAISES.uk, ...PRAISES.en].map((p) => p.audio),
])];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(async (cache) => {
    await cache.addAll(SHELL);
    // Один відсутній файл не має ламати решту.
    await Promise.allSettled([...FONTS, ...MEDIA].map((url) => cache.add(url)));
  }));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // На genzhalo.github.io можуть жити й інші сайти, тому чистимо лише свої кеші.
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Safari просить аудіо частинами (заголовок Range) і не приймає повну відповідь.
async function partial(request, response) {
  const match = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!match) return response;
  const body = await response.arrayBuffer();
  const start = Number(match[1]);
  const end = Math.min(match[2] ? Number(match[2]) : Infinity, body.byteLength - 1);
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${body.byteLength}` } });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${body.byteLength}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

async function update(cache, key) {
  const response = await fetch(key);
  if (response.ok) await cache.put(key, response.clone());
  return response;
}

// Картинки, звуки, шрифти: одразу зі сховища, а свіжа версія підтягується на наступний раз.
async function mediaFirst(event) {
  const cache = await caches.open(CACHE);
  const key = event.request.url;
  const cached = await cache.match(key);
  if (!cached) return partial(event.request, await update(cache, key));
  event.waitUntil(update(cache, key).catch(() => {}));
  return partial(event.request, cached);
}

// Сторінка, стилі та код: спершу мережа, щоб зміни на GitHub було видно одразу.
async function networkFirst(event) {
  const cache = await caches.open(CACHE);
  const key = event.request.mode === 'navigate' ? self.registration.scope : event.request.url;
  try {
    const response = await fetch(event.request.url, { cache: 'no-cache' });
    if (response.ok) event.waitUntil(cache.put(key, response.clone()));
    return response;
  } catch (error) {
    const cached = await cache.match(key);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(request.url.includes('/assets/') ? mediaFirst(event) : networkFirst(event));
});

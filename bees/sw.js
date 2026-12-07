/* Пасічник — service worker: офлайн-кеш, cache-first з оновленням у фоні. */
// Підніми номер версії після кожної зміни файлів — так телефони отримають оновлення й побачать підказку.
var VERSION = 'bees-v5';
var ASSETS = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './data/start.js',
  './data/biology.js',
  './data/hives.js',
  './data/season.js',
  './data/swarm.js',
  './data/winter.js',
  './data/health.js',
  './data/honey.js',
  './data/plants.js',
  './data/calendar.js',
  './data/glossary.js',
  './data/faq.js',
  './img/buying-bees.webp',
 './img/cleansing-flight.webp',
 './img/comb-storage.webp',
 './img/foulbrood.webp',
 './img/honey-extraction.webp',
 './img/honey-types-region.webp',
 './img/inspection.webp',
 './img/laying-workers.webp',
 './img/plant-melilot.webp',
 './img/plant-phacelia.webp',
 './img/queen-cells-types.webp',
 './img/queenless-check.webp',
 './img/reading-brood-frame.webp',
 './img/smoker.webp',
 './img/sting-safety.webp',
 './img/swarming.webp',
 './img/varroa.webp',
 './img/winter-losses-analysis.webp'
];

self.addEventListener('install',
function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return Promise.all(ASSETS.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { /* файлу може не бути — пропускаємо */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate',
function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('bees-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch',
function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Ілюстрації (img/): cache-first. Не кешуємо наперед — файлів може ще не бути.
  if (url.pathname.indexOf('/img/') >= 0) {
    event.respondWith(
      caches.open(VERSION).then(function (cache) {
        return cache.match(req).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (res) {
            if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
            return res;
          }).catch(function () { return Response.error(); });
        });
      })
    );
    return;
  }

  var isNav = req.mode === 'navigate';
  var key = isNav ? './index.html' : req;

  event.respondWith(
    caches.open(VERSION).then(function (cache) {
      return cache.match(key, { ignoreSearch: isNav }).then(function (hit) {
        return hit || (isNav ? cache.match('./') : hit);
      }).then(function (cached) {
        var network = fetch(req).then(function (res) {
          if (res && res.ok && res.type === 'basic') cache.put(key, res.clone());
          return res;
        }).catch(function () { return null; });
        if (cached) {
          event.waitUntil(network);
          return cached;
        }
        return network.then(function (res) {
          return res || new Response('Немає з\'єднання, а цей файл ще не збережено офлайн.',
{ status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        });
      });
    })
  );
});

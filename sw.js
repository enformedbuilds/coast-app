/* Coast shell service worker: makes the shell installable and opens it even on a weak signal.
 * It only caches this site's own files. The app inside the frame always loads live from Google.
 * v2 (12/1/26): shows checkout reminders sent by the Coast app (standard web push). */
var CACHE = 'coast-shell-v8';
var FILES = ['/', '/index.html', '/team.html', '/shell.css', '/shell.js', '/manifest.webmanifest', '/team.webmanifest',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/icons/favicon-32.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // never touch Google traffic
  // Network first, so updates show right away; fall back to the saved copy when offline.
  // v4: always ask the server for a fresh copy (GitHub Pages lets phones keep files up to 10 min), so a refresh shows updates right away.
  e.respondWith(fetch(new Request(url.href, { cache: 'no-cache', credentials: 'same-origin' })).then(function (res) {
    var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    return res;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('/index.html'); });
  }));
});

/* ---------- checkout reminders ---------- */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Coast', {
    body: d.body || '', icon: '/icons/icon-192.png', tag: d.tag || 'coast', renotify: true, data: { url: d.url || '/', kind: d.kind || '' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    // v59: an open app gets the reminder kind as a message (it shows the close-out guide); otherwise open it with ?remind=.
    var kind = (e.notification.data && e.notification.data.kind) || '';
    for (var i = 0; i < list.length; i++) if (list[i].url.indexOf(self.location.origin) === 0 && 'focus' in list[i]) {
      if (kind) try { list[i].postMessage({ type: 'coast-remind', kind: kind }); } catch (x) {}
      return list[i].focus();
    }
    return self.clients.openWindow(url);
  }));
});

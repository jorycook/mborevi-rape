/* Mborevi Rape's service worker: the site's files kept on the phone, so that the app opens without a connection.
   - Every request for a file of the site goes to the network first, exactly as without this worker: a visit with a
     connection always gets what the site has now, and nobody is kept on an old version.
   - A copy of each good answer is kept in the phone's Cache Storage, one per file (a new answer replaces it, whatever
     its ?v=), and it answers only when the network does not answer at all: no connection.
   - A page that cannot be reached is answered with its copy; the start page ('./', which the home-screen icon opens,
     or index.html, which a shared link may open) with the copy of either.
   - The page hands over the files its first visit loaded before this worker was in charge (index.html does, once the
     app has started), so one visit is enough.
   index.html asks for it once the app has started. Never delete this file: a browser keeps a worker whose file has
   gone. To turn it off, publish the kill switch in its place (README, «Without a connection»). */
var CACHE = 'mborevi-rape-1';
var PREFIX = 'mborevi-rape-';

/* a new version takes over at once (it changes no answer the site gives), and old copies of an earlier scheme go */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).catch(function () {}).then(function () { return self.clients.claim(); }));
});

/* a file of this site, under this worker's folder (another project on the same host is none of its business) */
function ours(url) { return url.indexOf(self.registration.scope) === 0; }

/* an answer worth a copy: a whole answer from this site (not an error, and not one that came by a redirect, which a
   page may not be answered with) */
function good(res) { return !!res && res.status === 200 && res.type === 'basic' && !res.redirected; }

/* the copy of an answer, kept: it replaces the file's earlier copy, whatever its address's ?v= */
function keep(req, res) {
  return caches.open(CACHE).then(function (c) {
    return c.delete(req, { ignoreSearch: true, ignoreVary: true }).then(function () { return c.put(req, res); });
  }).catch(function () {});
}

/* the copy for a request the network did not answer: the same address, else the same file under another ?v=, else,
   for the start page, the copy of the other start address */
function copy(req) {
  return caches.open(CACHE).then(function (c) {
    var loose = { ignoreSearch: true, ignoreVary: true };
    return c.match(req, { ignoreVary: true }).then(function (hit) {
      return hit || c.match(req, loose);
    }).then(function (hit) {
      if (hit || req.mode !== 'navigate') return hit;
      var start = self.registration.scope, path = req.url.split('#')[0].split('?')[0];
      if (path !== start && path !== start + 'index.html') return hit;
      return c.match(start, loose).then(function (h) { return h || c.match(start + 'index.html', loose); });
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range') || !ours(req.url)) return;
  e.respondWith(fetch(req).then(function (res) {
    if (good(res)) e.waitUntil(keep(req, res.clone()));
    return res;
  }, function (err) {
    return copy(req).then(function (hit) {
      if (hit) return hit;
      throw err;
    });
  }));
});

/* the files the page loaded before this worker was in charge: kept too (from the browser's own cache while it still
   has them), each unless a copy is kept already */
self.addEventListener('message', function (e) {
  var urls = e.data && Array.isArray(e.data.keep) ? e.data.keep.slice(0, 500) : [];
  if (!urls.length) return;
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(urls.map(function (u) {
      var href;
      try { href = new URL(u, self.registration.scope).href.split('#')[0]; } catch (x) { return null; }
      if (!ours(href)) return null;
      var req = new Request(href);
      return c.match(req, { ignoreVary: true }).then(function (hit) {
        if (hit) return null;
        return fetch(req).then(function (res) { if (good(res)) return keep(req, res); });
      }).catch(function () {});
    }));
  }).catch(function () {}));
});

/* Mborevi Rape's service worker: the site's files kept on the phone, so that the app opens without a connection.
   - Every request for a file of the site goes to the network first, exactly as without this worker: a visit with a
     connection always gets what the site has now, and nobody is kept on an old version.
   - A copy of each good answer is kept in the phone's Cache Storage, one per file (a new answer replaces it, whatever
     its ?v=), and it answers only when the network does not answer at all: no connection, or a request dropped on a
     weak line. Such an answer says so (X-Mborevi-Copy: 1): a copy may be older than the site's other files (kept
     before a deploy), so the page asks the network again before it takes one (runtime/dc.js, index.html).
   - A page that cannot be reached is answered with its copy; the start page ('./', which the home-screen icon opens,
     or index.html, which a shared link may open) is kept under both addresses at once, so that offline either one
     opens the same version as the rest of the files.
   - The page hands over the files its first visit loaded before this worker was in charge (index.html does, once the
     app has started), so one visit is enough.
   index.html asks for it once the app has started, and hands the list over again to each new worker that takes
   charge. Never delete this file: a browser keeps a worker whose file has gone. To turn it off, publish the kill
   switch in its place (README, «Without a connection»). CACHE may be renamed: the copies kept under the earlier name
   come along to the new one before that name goes, so a phone is never left without them. */
var CACHE = 'mborevi-rape-1';
var PREFIX = 'mborevi-rape-';

/* a new version takes over at once (it changes no answer the site gives); the copies kept under an earlier name come
   along (each file this name has no copy of yet), then that name goes */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    var old = keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; });
    return caches.open(CACHE).then(function (mine) {
      return Promise.all(old.map(function (k) {
        return caches.open(k).then(function (c) {
          return c.keys().then(function (reqs) {
            return Promise.all(reqs.map(function (r) {
              return mine.match(r, { ignoreVary: true }).then(function (hit) {
                if (hit) return null;
                return c.match(r, { ignoreVary: true }).then(function (res) { if (res) return mine.put(r, res); });
              }).catch(function () {});
            }));
          });
        }).then(function () { return caches.delete(k); });
      }));
    });
  }).catch(function () {}).then(function () { return self.clients.claim(); }));
});

/* a file of this site, under this worker's folder (another project on the same host is none of its business) */
function ours(url) { return url.indexOf(self.registration.scope) === 0; }

/* an answer worth a copy: a whole answer from this site (not an error, and not one that came by a redirect, which a
   page may not be answered with) */
function good(res) { return !!res && res.status === 200 && res.type === 'basic' && !res.redirected; }

/* the start page, under either of its addresses ('./' or index.html, whatever their ?query): null for any other file */
function startOf(url) {
  var start = self.registration.scope, path = url.split('#')[0].split('?')[0];
  return path === start || path === start + 'index.html' ? [start, start + 'index.html'] : null;
}

/* the copy of an answer, kept: it replaces the file's earlier copy, whatever its address's ?v=; the start page's
   replaces the copies under both of its addresses */
function keep(req, res) {
  var both = startOf(req.url);
  return caches.open(CACHE).then(function (c) {
    if (both) {
      return Promise.all(both.map(function (u) {
        return c.delete(u, { ignoreSearch: true, ignoreVary: true }).then(function () { return c.put(u, res.clone()); });
      }));
    }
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
      var both = startOf(req.url);
      if (hit || req.mode !== 'navigate' || !both) return hit;
      return c.match(both[0], loose).then(function (h) { return h || c.match(both[1], loose); });
    });
  });
}

/* a copy as it answers: the same file and headers, marked as the copy (the network did not answer) */
function marked(hit) {
  var head = new Headers(hit.headers);
  head.set('X-Mborevi-Copy', '1');
  return new Response(hit.body, { status: hit.status, statusText: hit.statusText, headers: head });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range') || !ours(req.url)) return;
  e.respondWith(fetch(req).then(function (res) {
    if (good(res)) e.waitUntil(keep(req, res.clone()));
    return res;
  }, function (err) {
    return copy(req).then(function (hit) {
      if (hit) return marked(hit);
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

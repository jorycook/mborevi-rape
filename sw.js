/* Mborevi Rape's service worker: the site's files kept on the phone, so that the app opens without a connection.
   - Every request for a file of the site goes to the network first: a visit with a good connection gets what the site
     has now. On a line so slow that no answer begins within LIMIT ms, that visit may run the version before; what
     comes late is kept for the next one, so nobody stays on an old version.
   - A copy of each good answer is kept in the phone's Cache Storage, one per file (a new answer replaces it, whatever
     its ?v=, and only once it is written whole: a phone that is full, or a browser closed halfway, keeps the copy it
     had), and it answers only when the network does not: no connection, a request dropped on a weak line, or a line
     that is up and answers nothing for LIMIT ms (below). Such an answer says so (X-Mborevi-Copy: 1): a copy may be
     older than the site's other files (kept before a deploy), so the page asks the network again before it takes one
     (runtime/dc.js, index.html).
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

/* The copies kept under an earlier name come along (each file this name has no copy of yet), then that name goes: not
   while there is one that could not (a full phone), which the next visit tries again. And then a mark is left among the
   copies: the workers before this one let a file's copy go as the new one began to come, so while there is no mark the
   page sets the copies aside, under an earlier name, before it asks for anything (index.html, at its top). Never take
   the mark away: each visit would then copy everything again. */
var MARK = 'sw-2';
function bring() {
  return caches.keys().then(function (keys) {
    var old = keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; });
    return caches.open(CACHE).then(function (mine) {
      var left = 0;
      return Promise.all(old.map(function (k) {
        return caches.open(k).then(function (c) {
          return c.keys().then(function (reqs) {
            return Promise.all(reqs.map(function (r) {
              return mine.match(r, { ignoreSearch: true, ignoreVary: true }).then(function (hit) {
                if (hit) return null;
                return c.match(r, { ignoreVary: true }).then(function (res) { if (res) return mine.put(r, res); });
              }).catch(function () { left++; });
            }));
          });
        }).then(function () { return left ? null : caches.delete(k); });
      })).then(function () {
        if (left) return null;
        var mark = self.registration.scope + MARK;
        return mine.match(mark).then(function (hit) { return hit ? null : mine.put(mark, new Response('')); });
      });
    });
  }).catch(function () {});
}

/* a new version takes over at once (it changes no answer the site gives) */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(bring().then(function () { return self.clients.claim(); }));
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

/* The copy of an answer, kept: it replaces the file's earlier copy, whatever its address's ?v=; the start page's
   replaces the copies under both of its addresses. The new copy is written first, and only then do the ones the file
   had before it go: were they to go first, an answer that breaks off, a full phone or a browser closed in between would
   leave the file with none, and the app would not open without a connection. */
function keep(req, res) {
  var loose = { ignoreSearch: true, ignoreVary: true };
  return caches.open(CACHE).then(function (c) {
    return Promise.all((startOf(req.url) || [req.url]).map(function (u) {
      return c.keys(u, loose).then(function (had) {
        return c.put(u, res.clone()).then(function () {
          return Promise.all(had.map(function (r) { return r.url === u ? null : c.delete(r, { ignoreVary: true }); }));
        });
      });
    }));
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

/* A line that is up but answers nothing (a Wi-Fi with no internet behind it, a phone whose data has run out) fails no
   request: each would wait for minutes, the page white, with the whole app on the phone. So where there is a copy the
   network is waited for LIMIT ms at most (for its answer to begin: a big file that comes slowly is not cut), and then
   the copy answers, marked as any other. For the next QUIET ms every file that has a copy is answered with it at once,
   while its request still goes out: the first answer of the network, to any of them, ends that. An answer that comes
   after its copy has answered is kept all the same, for the next visit. */
var LIMIT = 6000, QUIET = 60000, dead = 0;

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range') || !ours(req.url)) return;
  var net = fetch(req);
  e.waitUntil(net.then(function (res) {
    dead = 0;
    if (good(res)) return keep(req, res.clone());
  }, function () {}));
  e.respondWith(copy(req).catch(function () {}).then(function (hit) {
    if (!hit) return net;
    return new Promise(function (answer) {
      /* (a copy is read once: when the network gives up after it has answered, nothing more is given) */
      var given = false, give = function () { if (!given) { given = true; answer(marked(hit)); } };
      var timer = setTimeout(function () { dead = Date.now() + QUIET; give(); }, Date.now() < dead ? 0 : LIMIT);
      net.then(function (res) { clearTimeout(timer); answer(res); }, function () { clearTimeout(timer); give(); });
    });
  }));
});

/* the files the page loaded before this worker was in charge: kept too (from the browser's own cache while it still
   has them), each unless a copy is kept already; and what a full phone left undone as this worker took charge (bring) */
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
  }).catch(function () {}).then(bring));
});

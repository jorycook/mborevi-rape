/* Mborevi Rape's service worker: the site's files kept on the phone, so that the app opens without a connection.
   - The start page is asked of the network first, and past the browser's own cache (today, below): it names the version
     of every file the app is made of (window.__tpFiles), and asks for each by it, so a visit with a good connection
     runs what the site has now.
   - A file whose address says which version of it is meant (?v= and the first ten signs of its SHA-1), and one that
     never changes under its name (React, the letters), is answered by its copy at once where the phone has that very
     file, and nothing is asked (atOnce, below).
   - Every other request for a file of the site goes to the network first, too. On a line so slow that no answer begins
     within LIMIT ms, or that the page has not all come by then, that visit may run the version before; what comes late
     is kept for the next one.
   - A copy of each good answer is kept in the phone's Cache Storage, one per file (a new answer replaces it, whatever
     its ?v=, and only once it is written whole: a phone that is full, or a browser closed halfway, keeps the copy it
     had; a file that has not changed is not written again), and it answers only when the network does not: no
     connection, a request dropped on a weak line, a line that is up and answers nothing for LIMIT ms (below), or a
     site in trouble (an answer of 500 or more). Such an answer says so (X-Mborevi-Copy: 1): a copy may be older than
     the site's other files (kept before a deploy), so the page asks the network again before it takes one
     (runtime/dc.js, index.html).
   - On a phone too full for every file, what the app does without best gives way to the rest (squeeze).
   - A page is given once it has come whole (whole, below): one that cannot be reached, or has not all come within
     LIMIT ms, is answered with its copy. The start page ('./', which the home-screen icon opens, or index.html, which
     a shared link may open) is kept under both addresses at once, so that offline either one opens the same version as
     the rest of the files.
   - The page hands over the files its first visit loaded before this worker was in charge (index.html does, once the
     app has started), so one visit is enough.
   index.html asks for it once the app has started, and hands the list over again to each new worker that takes
   charge. Never delete this file: a browser keeps a worker whose file has gone. To turn it off, publish the kill
   switch in its place (docs/offline.md). CACHE may be renamed: the copies kept under the earlier name
   come along to the new one before that name goes, so a phone is never left without them. */
var CACHE = 'mborevi-rape-1';
var PREFIX = 'mborevi-rape-';

/* The copies kept under an earlier name come along (each file this name has no copy of yet), then that name goes. A
   phone with little room left has none for everything twice: so what this name has is let go of there first, and the
   rest comes one file at a time, each let go of there once it is here. The name stays while there is one that could
   not come (a full phone); it answers from there meanwhile (copy, below), and the next visit tries again.
   The workers before this one let a file's copy go as the new one began to come. So while the copies have no mark that
   this one is in charge, the page sets them aside, under an earlier name, before it asks for anything (index.html, at
   its top). Never take the mark away: each visit would then copy everything again. (ROOM: written for a moment, to see
   whether there is room; left behind by a browser closed in between, it goes with the first of these) */
var MARK = 'sw-2', ROOM = 'sw-room';
var LOOSE = { ignoreSearch: true, ignoreVary: true }, EXACT = { ignoreVary: true };
function own(name) { return self.registration.scope + name; }
function others() {
  return caches.keys().then(function (keys) {
    return keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; });
  });
}
/* one after another: act(item) for each */
function each(items, act) {
  return items.reduce(function (before, x) { return before.then(function () { return act(x); }); }, Promise.resolve());
}
/* What is written is written one file at a time (two pages open at once, a copy that comes along): each finds what the
   one before it left, of the same file and of the phone's room (several at once would each count on all of it, and
   leave a phone with little so full that nothing more is written, not even once a voice is let go of: squeeze).
   What gave way meanwhile (gone) comes back once nothing more waits to be written. Sooner, it would find the older copy
   of the file it gave way to still there, or have to go again for the next file */
var turn = Promise.resolve(), waiting = 0, gone = [];
function inTurn(act) {
  waiting++;
  var mine = turn.then(act), done = function () { return --waiting ? null : back(gone.splice(0)); };
  turn = mine.then(done, done);
  return turn.then(function () { return mine; });
}
/* …as much of it as has room, and the last one first, which is worth the most */
function back(some) {
  return !some.length ? null : caches.open(CACHE).then(function (c) {
    return each(some.reverse(), function (x) {
      /* (not a voice's older version, once the new one has its place) */
      return c.keys(x.url, LOOSE).then(function (reqs) { return reqs.length ? null : c.put(x.url, x.res); }).catch(function () {});
    });
  }).catch(function () {});
}
function leaveMark(c) {
  return c.match(own(MARK)).then(function (hit) {
    return hit ? null : c.put(own(MARK), new Response(''));
  }).catch(function () {});
}
var bringing = Promise.resolve();
function bring() { return (bringing = bringing.then(bringAll)); }
function bringAll() {
  return Promise.all([caches.open(CACHE), others()]).then(function (got) {
    var mine = got[0];
    return Promise.all([leaveMark(mine), mine.delete(own(ROOM)), alone(mine)]).then(function () {
      return each(got[1], function (k) { return bringFrom(k, mine); });
    }).then(function () { return leaveMark(mine); });
  }).catch(function () {});
}
/* The older copy of a file that a browser closed halfway left beside the new one (write): it goes with the file's next
   answer, or here, for a file that is not asked for again (atOnce). The last one written is the new one */
function alone(c) {
  return inTurn(function () {
    return c.keys().then(function (reqs) {
      var last = {};
      reqs.forEach(function (r) { last[bare(r.url)] = r.url; });
      return each(reqs.filter(function (r) { return last[bare(r.url)] !== r.url; }), function (r) { return c.delete(r, EXACT); });
    });
  }).catch(function () {});
}
function bringFrom(k, mine) {
  var left = 0;
  return caches.open(k).then(function (c) {
    return c.keys().then(function (reqs) {
      return Promise.all(reqs.map(function (r) {
        return (r.url === own(ROOM) ? Promise.resolve(true) : mine.match(r, LOOSE)).then(function (hit) {
          drop(hit);
          return hit ? c.delete(r, EXACT).then(function () { return null; }) : r;
        });
      }));
    }).then(function (rest) {
      return each(rest.filter(Boolean), function (r) {
        return inTurn(function () {
          return mine.match(r, LOOSE).then(function (hit) {
            drop(hit);
            return hit ? null : c.match(r, EXACT).then(function (res) { return res ? mine.put(r, res) : null; });
          }).then(function () { return c.delete(r, EXACT); });
        }).catch(function () { left++; });
      });
    });
  }).then(function () { return left ? null : caches.delete(k); });
}

/* a new version takes over at once (it changes no answer the site gives), or as soon as the one before it has nothing
   to do: it asks for its turn again when the page says so (index.html, keepOffline) */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(bring().then(function () { return self.clients.claim(); }));
});

/* a file of this site, under this worker's folder (another project on the same host is none of its business) */
function ours(url) { return url.indexOf(self.registration.scope) === 0; }

/* an answer worth a copy: a whole answer from this site (not an error, and not one that came by a redirect, which a
   page may not be answered with) */
function good(res) { return !!res && res.status === 200 && res.type === 'basic' && !res.redirected; }

/* an answer that is none, where there is a copy: the site is in trouble, or has been asked too much. (A file it says it
   has not got, 404, is an answer: a deploy that took it out) */
function trouble(res) { return res.status >= 500 || res.status === 429; }

/* the start page, under either of its addresses ('./' or index.html, whatever their ?query): null for any other file */
function startOf(url) {
  var start = self.registration.scope, path = url.split('#')[0].split('?')[0];
  return path === start || path === start + 'index.html' ? [start, start + 'index.html'] : null;
}

/* a file's other address: its own with «next» in the query, which the look-ups that do not mind the query pass over */
function beside(url) { return url + (url.indexOf('?') < 0 ? '?' : '&') + 'next'; }
/* what the site says of a file's content: the same as long as neither the file nor the site changes, for GitHub Pages
   gives every file another at each deploy ('' when it says nothing) */
function tagOf(res) { return ((res && res.headers.get('etag')) || '').replace(/^W\//, ''); }

/* The copy of an answer, kept: it replaces the file's earlier copy, whatever its address's ?v=; the start page's
   replaces the copies under both of its addresses.
   - A file that has not changed since its copy is left alone: on most days a visit writes nothing.
   - The answer is read to its end before any copy is touched: one that breaks off changes nothing.
   - The new copy is written first, and only then do the ones the file had before it go: were they to go first, a full
     phone or a browser closed in between would leave the file with none, and the app would not open without a
     connection. And it is written where there is none: a browser asked to write over a copy lets go of it before the
     new one is there (Chromium does). So a file's copy is under its own address or, when that one was taken as it came,
     beside it. */
function keep(req, res) {
  var tag = tagOf(res), as = { status: res.status, statusText: res.statusText, headers: res.headers };
  if (startOf(req.url)) sent = res.headers.get('date'); /* (see today, below) */
  return caches.open(CACHE).then(function (c) {
    return Promise.all((startOf(req.url) || [req.url.split('#')[0]]).map(function (u) {
      return here(c, u).then(function (hit) {
        drop(hit);
        if (!hit || !tag || tagOf(hit) !== tag) return u;
        /* (a browser closed before the older copy had gone: it goes now) */
        return c.keys(u, LOOSE).then(function (reqs) { return reqs.length > 1 ? u : null; });
      });
    })).then(function (urls) {
      urls = urls.filter(Boolean);
      if (!urls.length) return drop(res);
      return res.arrayBuffer().then(function (body) {
        return Promise.all(urls.map(function (u) {
          return inTurn(function () {
            /* (a letters' file, or the listening page's, takes nobody's place: what gave way has its own first) */
            return Promise.resolve(FONT.test(u) || listening(u) ? back(gone.splice(0)) : null).then(function () {
              return write(c, u, tag, function () { return new Response(body, as); });
            });
          });
        }));
      });
    });
  }).catch(function () {});
}
function write(c, u, tag, make) {
  return c.keys(u, LOOSE).then(function (reqs) {
    return Promise.all(reqs.map(function (r) {
      return c.match(r, EXACT).then(function (res) { drop(res); return { url: r.url, tag: tagOf(res) }; });
    }));
  }).then(function (had) {
    var taken = function (a) { return had.some(function (h) { return h.url === a; }); };
    var same = had.filter(function (h) { return tag && h.tag === tag; })[0];
    var to = same ? same.url : taken(u) ? beside(u) : u;
    var put = function () { return c.put(to, make()); };
    /* (both taken: a browser closed before the older one had gone; the other one stays until the new one is there) */
    return (same ? Promise.resolve() : taken(to) ? c.delete(to, EXACT).then(put) : put()).catch(function (err) {
      return squeeze(c, u, put, err);
    }).then(function () {
      return Promise.all(had.map(function (h) { return h.url === to ? null : c.delete(h.url, EXACT); }));
    });
  });
}
/* An answer nobody reads: the browser need not hold on to it. A copy that was only looked at, for its tag, neither: for
   as long as such an answer is there, Chromium keeps the copy's room on the disk, also once the copy has gone, and a
   phone whose disk is nearly full would lose its voice for want of room that nothing uses */
function drop(res) {
  try { if (res.body && res.body.cancel) res.body.cancel().catch(function () {}); } catch (e) {}
}

/* A phone with no room for every file. What the app does without best gives way first, until the file is written:
   1. the listening page's files, on a phone where a grown-up has opened it;
   2. for a new version of a grade's voice, the version the phone has: it is written in its place;
   3. the letters' files (fonts), without which the app only looks different;
   4. the voices, the biggest first: the words are then written. To the app's own files, which are best all of one
      version; and to the voice of a grade that has none here, the one that is played now;
   5. to a file the app does not start without, and only where there is no copy of it at all, the others too.
   The listening page's files take nobody's place, and a letters' file no other's than theirs: what gave way has its own
   first (keep). What went is held, and comes back as soon as nothing waits to be written, if there is room for it
   (inTurn), or at once where the file found none even so; if there is none, when it is asked for again and there is:
   the letters at the next visit, the voice of another child's grade as that child next plays with a connection. (Held
   in this worker's memory alone: a browser closed just then loses it.)
   But all this only on a phone that still writes a little: one almost out of space lets a site keep what it has and
   write nothing more, whatever is let go of, and then all stays as it is; unless the file is one the app does not
   start without and the phone has no copy of it: the rest is no use there, and what looks like such a phone may be one
   filled to its brim (by the workers before this one, or by a first visit), where letting go does help. (So a deploy
   should bring no new file whose name fits NEEDED: such a phone would let all the rest go for it, and get nothing. New
   code has its place in the files there are.)
   Where it is the phone's disk that is full, the browser takes part of what is let go of for a cache of its own: some
   of it may then be missing until a visit finds room. */
var VOICE = /\/project\/tp-sound-(pre|g\d+)\.js$/, FONT = /\/runtime\/fonts\//;
var NEEDED = /\/(index\.html|runtime\/.+\.js|project\/((App|Main)\.dc\.html|tp-[a-z]+\.js))?$/;
function listening(url) { return url.indexOf(own('voces/')) === 0; }
function bare(url) { return url.split('?')[0]; }
/* whether what is kept at a gives way to the file u, and when (0: it does not); none: there is no copy of u */
function gives(a, u, none) {
  if (listening(a)) return 1;
  if (a === u) return VOICE.test(u) ? 2 : 0;
  if (FONT.test(u)) return 0;
  if (FONT.test(a)) return 3;
  if (VOICE.test(a)) return VOICE.test(u) && !none ? 0 : 4;
  return none && NEEDED.test(u) && !NEEDED.test(a) && a !== own(MARK) ? 5 : 0;
}
function squeeze(c, u, put, err) {
  u = bare(u);
  if (listening(u)) throw err;
  var over = false, none = false, went = [];
  return copy({ url: u, mode: 'navigate' }).then(function (hit) {
    none = !hit;
    drop(hit);
    if (none && NEEDED.test(u)) return null;
    return c.put(own(ROOM), new Response('')).then(function () { return c.delete(own(ROOM)); });
  }).then(function () {
    return c.keys();
  }).then(function (reqs) {
    return Promise.all(reqs.map(function (r) {
      return { url: r.url, when: gives(bare(r.url), u, none) };
    }).filter(function (x) { return x.when; }).map(function (x) {
      return c.match(x.url, EXACT).then(function (res) {
        x.size = Number(res && res.headers.get('content-length')) || 0;
        drop(res);
        return x;
      });
    }));
  }).then(function (some) {
    return each(some.sort(function (a, b) { return a.when - b.when || b.size - a.size; }), function (x) {
      return over ? null : c.match(x.url, EXACT).then(function (res) {
        return res.arrayBuffer().then(function (body) {
          went.push({ url: x.url, res: new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers }) });
          return c.delete(x.url, EXACT);
        });
      }).then(put).then(function () { over = true; }).catch(function () {});
    });
  }).then(function () {
    if (over) { gone = gone.concat(went); return; }
    /* it went for nothing: it is back at once, before another file takes its room, or a voice asked for twice finds
       none of its own and takes another child's */
    return Promise.resolve(back(went)).then(function () { throw err; });
  });
}

/* the copy for a request the network did not answer: the same address, or beside it, else the same file under another
   ?v=, else, for the start page, the copy of the other start address; and where this name has none, the one under an
   earlier name that had no room to come along (bring) */
function here(c, url) {
  return c.match(url, EXACT).then(function (hit) { return hit || c.match(beside(url), EXACT); });
}
function copy(req) {
  var both = req.mode === 'navigate' ? startOf(req.url) : null, url = req.url.split('#')[0];
  var look = function (c) {
    return here(c, url).then(function (hit) {
      return hit || c.match(url, LOOSE);
    }).then(function (hit) {
      if (hit || !both) return hit;
      return c.match(both[0], LOOSE).then(function (h) { return h || c.match(both[1], LOOSE); });
    });
  };
  return caches.open(CACHE).then(look).then(function (hit) {
    return hit || others().then(function (names) {
      var found;
      return each(names, function (k) {
        return found || caches.open(k).then(look).then(function (h) { found = h; });
      }).then(function () { return found; });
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
   network is waited for LIMIT ms at most (for its answer to begin: a big file that comes slowly is not cut; a page, for
   all of it), and then the copy answers, marked as any other. For the next QUIET ms every file that has a copy is
   answered with it at once, while its request still goes out: the first answer of the network, to any of them, ends
   that. (A page may ask for nothing more, once its copy has answered: the phone has the rest. So the site is then asked
   whether it is there, with a request that brings no file: were the line back, the next visit would otherwise get the
   copy all the same.) An answer that comes after its copy has answered is kept all the same, for the next visit. The
   network's answer waits for nothing the phone keeps: the copy is looked for meanwhile. */
var LIMIT = 6000, QUIET = 60000, dead = 0, more = [];
function alive() {
  return fetch(own(''), { method: 'HEAD', cache: 'no-store' }).then(function () { dead = 0; }, function () {});
}

/* A page, once all of it has come. Half a page (the line dropped in the middle of it, or went silent) would stay on the
   screen as it is, «cargando» for ever: the browser tells it nothing. And loaded again it may get the same half, while
   this worker still waits for the rest of it, to keep it */
function whole(res) {
  return !good(res) ? res : res.arrayBuffer().then(function (body) {
    return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
  });
}

/* What the copy answers at once, and the network is not asked: a deploy gives every file of the site a new mark, also
   those that are the same, and they would all come down again, the grade's voice (up to 1.3 MB) among them. The copy
   must be, beyond doubt, the file that is meant:
   - one whose address names its version (named: ?v= and the first ten signs of its SHA-1, as window.__tpFiles in
     index.html has the boards' and their scripts', and window.__tpSoundHashes in project/tp-sound.js the voices'), when
     it is that version. That is worked out each time from what is in the copy, not taken from the address it was kept
     under: a site caught between two versions, for the minutes a deploy takes to reach all of its servers, may give the
     one before under the new one's address. Such a copy serves, marked, where the network does not answer, but the next
     visit asks for the file again. A browser that cannot work it out asks for every one. So does this worker where the
     site gave the copy no mark (ETag): that is somebody's own computer (python3 -m http.server), where a board changes
     from one moment to the next and its version not. The answer says which version it is (X-Mborevi-Version), so that
     the page need not work it out again, nor take it for a word from the network;
   - React (runtime/vendor/) and the letters (runtime/fonts/), which never change under their names: a new version of
     one has a new name (tests/test-files.js sees to that).
   A copy is read to its end before it is given: one that has come to harm on a phone's worn disk would otherwise stand
   in the way of the site's own file for good. One that is in doubt (look, below) is not given. And a Cache Storage that
   answers nothing (no browser seen doing it) is waited for PATIENCE ms, and for a minute after that not at all. */
var SAME = /\/runtime\/(vendor\/[^\/?]+\.js|fonts\/[^\/?]+\.woff2)$/, PATIENCE = 3000, stuck = 0;
function named(url) { return (/[?&]v=([0-9a-f]{10})(?=&|$)/.exec(url) || [])[1]; }
function versionOf(body) {
  return self.crypto.subtle.digest('SHA-1', body).then(function (sum) {
    return Array.prototype.map.call(new Uint8Array(sum, 0, 5), function (n) { return (n < 16 ? '0' : '') + n.toString(16); }).join('');
  });
}
/* can a copy be known for the file this address means? */
function knowable(url) {
  return named(url) ? !!(self.crypto && self.crypto.subtle) : SAME.test(url);
}
/* that copy, under whatever address it was kept, as an answer; or nothing */
function meant(c, url, doubts) {
  var version = named(url), found = null;
  return each([[url, EXACT], [beside(url), EXACT], [url, LOOSE]], function (way) {
    return found || c.match(way[0], way[1]).then(function (hit) {
      if (hit && (version && !tagOf(hit) || tagOf(hit) && doubts[bare(url)] === tagOf(hit))) return drop(hit);
      return hit && hit.arrayBuffer().then(function (body) {
        return Promise.resolve(version && versionOf(body)).then(function (is) {
          if (is !== version) return;
          var head = new Headers(hit.headers);
          if (version) head.set('X-Mborevi-Version', version);
          found = new Response(body, { status: hit.status, statusText: hit.statusText, headers: head });
        });
      });
    }).catch(function () {});
  }).then(function () { return found; });
}
function atOnce(url) {
  return new Promise(function (ok) {
    var quick = Date.now() < stuck, timer = setTimeout(function () {
      if (!quick) stuck = Date.now() + QUIET;
      ok(null);
    }, quick ? 0 : PATIENCE);
    caches.open(CACHE).then(function (c) {
      return (looked = looked || lastLook(c)).then(function (last) { return meant(c, url, last.files); });
    }).catch(function () {}).then(function (res) { clearTimeout(timer); ok(res); });
  });
}

/* Is the site what its lists say? Somebody may change a board, on GitHub's own page say, and not renew the list
   (tools/files.js, or voiced.js for a voice): a phone whose copy is as the list says would show the board as it was for
   good. So once after each deploy, when the app has started, the site is asked for the size of each file whose copy is
   from before it, one after another: a request with no body to its answer (HEAD), where the file's mark ends with its
   size, as GitHub Pages writes them. A copy of another size is in doubt: from the next visit on it answers only when
   the network does not, until a new one takes its place. A site that writes its marks otherwise leaves nothing in
   doubt; and a change that leaves the file as long as it was is not seen: the phones that have the file wait for the
   list.
   - A deploy is known by the time in the start page's mark, give or take two minutes, and not by the whole mark: the
     site has several servers, each with a time of its own for the same deploy, some seconds from the others', and one
     answers today and another tomorrow. (Nor by what the page says: a board changed by hand leaves it as it was.)
   - A deploy takes some minutes to reach all of those servers, and one that is behind says the size that the file had.
     So a look taken within SETTLED ms of the deploy is taken again at the next visit, at every file that has a copy.
     (How long ago the deploy was, the start page's headers say: the date it was sent on, less that of its file, both by
     the site's own clock)
   What was found is kept beside the copies (LOOK: the start page's mark; that of each copy in doubt; for a look that is
   to be taken again, the date of the visit that took it; and the phone's clock: today, below), once every file has been
   looked at: a look that breaks off is taken again at the next visit. So is one at the copies in doubt. Where nothing
   is kept yet the same holds: what a first visit has just brought is of the start page's own deploy, and not asked for;
   what was left by one that was closed before its look may be from before the deploy there is now, and is. (The note is
   written before anything is asked for, too: a phone that writes nothing more could not keep what is found) */
var LOOK = 'sw-look', SETTLED = 900000, looked = null, looking = Promise.resolve();
function look() { return (looking = looking.then(lookAll)); }
function lastLook(c) {
  return c.match(own(LOOK)).then(function (hit) { return hit.json(); }).catch(function () { return { files: {} }; });
}
function sizeIn(tag) { return (/-([0-9a-f]+)"$/.exec(tag) || [])[1]; }
/* the seconds that a mark begins with (none where the site writes them otherwise), and whether two are of one deploy */
function timeIn(tag) { return parseInt((/^"([0-9a-f]{8})-/.exec(tag) || [])[1], 16); }
function oneDeploy(a, b) { return a === b || Math.abs(timeIn(a) - timeIn(b)) < 120; }
function lookAll() {
  return caches.open(CACHE).then(function (c) {
    var note = function (what) { return c.put(own(LOOK), new Response(JSON.stringify(what))); };
    return Promise.all([lastLook(c), c.match(own(''), LOOSE), c.keys()]).then(function (got) {
      var last = got[0], page = tagOf(got[1]), files = {}, due = [];
      if (!page) return drop(got[1]);
      var head = got[1].headers, date = sent || head.get('date');
      var young = Date.parse(date) - Date.parse(head.get('last-modified')) < SETTLED;
      drop(got[1]);
      var known = !!last.page && oneDeploy(last.page, page), again = known && !!last.young && last.young !== date;
      return each(got[2].filter(function (r) {
        return /\/(project|runtime)\//.test(r.url) && (!known || again || last.files[bare(r.url)]);
      }), function (r) {
        return c.match(r, EXACT).then(function (hit) {
          var tag = tagOf(hit), u = bare(r.url);
          drop(hit);
          if (sizeIn(tag) && (again || last.files[u] === tag || !oneDeploy(tag, page))) due.push({ url: u, tag: tag });
        });
      }).then(function () { return due.length ? note(last) : null; }).then(function () {
        return each(due, function (x) {
          return fetch(x.url, { method: 'HEAD', cache: 'no-store' }).then(function (res) {
            var now = res.ok && sizeIn(tagOf(res));
            if (now && now !== sizeIn(x.tag)) files[x.url] = x.tag;
          });
        });
      }).then(function () {
        var now = known && !again ? { page: last.page, files: files, young: last.young }
          : { page: page, files: files, young: young ? date : undefined };
        var off = ahead === null ? last.ahead : ahead; /* (null: this worker has seen no start page) */
        if (Math.abs(off) > NEAR) now.ahead = off;
        return JSON.stringify(now) === JSON.stringify(last) ? null : note(now);
      });
    });
  }).catch(function () {});
}

self.addEventListener('fetch', function (e) {
  var req = e.request, url = req.url.split('#')[0];
  if (req.method !== 'GET' || req.headers.has('range') || !ours(url)) return;
  e.respondWith(req.mode === 'navigate' || !knowable(url) ? fromSite(e, req) : atOnce(url).then(function (res) {
    return res || fromSite(e, req, !!named(url));
  }));
});
/* the worker is to live until that is done. (A browser from before 2017 takes no word of it once the event is over: it
   lets the worker live on for a while by itself) */
function until(e, done) { try { e.waitUntil(done); } catch (err) {} }
/* The start page as the site has it today. The browser may answer with one it keeps itself, for ten minutes as GitHub
   Pages lets it, and whatever its age where a tab is opened again or gone back to: it would name the files of the
   version before, and hold a deploy back. A page that is wanted so is asked for past that cache; and one that came from
   there, by the date the site sent it with (the last one's, or one some time ago), once more. (Not every page past that
   cache: where this worker starts with the request, the browser has sent it already, and it would come twice)
   How long ago that was, the phone's clock says, which may be minutes from the site's: such a phone would ask twice at
   every visit, or take an old page for today's. How far it is ahead of the site's (behind: less than nothing) is
   learned from the answers: at most as far as it is ahead of an answer's date when that one comes in; and at least as
   far as it was when it asked for one that surely came from the site itself (the second one, or one that looks older
   than the browser keeps any). More than NEAR ms of it goes into the note of the last look */
var sent = '', ahead = null, NEAR = 20000;
/* …as the note has it: once in this worker's life, and no longer than PATIENCE ms */
function clock() {
  return new Promise(function (ok) {
    var timer = setTimeout(ok, PATIENCE);
    caches.open(CACHE).then(lastLook).then(function (note) {
      if (ahead === null) ahead = note.ahead || 0;
    }).catch(function () {}).then(function () { clearTimeout(timer); ok(); });
  });
}
function today(req) {
  var last = sent, asked = Date.now();
  var past = function () { asked = Date.now(); return fetch(req.url, { cache: 'no-cache' }); };
  if (req.cache === 'force-cache') return past().then(function (res) { return good(res) ? res : fetch(req); });
  var noted = ahead === null && clock();
  var learn = function (date, sure) {
    if (!date) return;
    ahead = Math.min(ahead, Date.now() - Date.parse(date));
    if (sure) ahead = Math.max(ahead, asked - Date.parse(date));
  };
  return fetch(req).then(function (res) {
    var date = res.headers.get('date'), far = asked - Date.parse(date);
    if (!good(res)) return res;
    /* (a page whose date is about what the phone's clock says waits for no note) */
    return Promise.resolve(Math.abs(far) > NEAR && noted).then(function () {
      var age = far - ahead;
      if (!(date && date === last || age > NEAR && age < 660000)) {
        learn(date, age >= 660000);
        return res;
      }
      return past().then(function (now) {
        if (!good(now)) return res;
        learn(now.headers.get('date'), true);
        drop(res);
        return now;
      }, function () { return res; });
    });
  });
}
/* A file asked for by its version, past the browser's own cache too, which holds for ten minutes what an address
   brought: the wrong version, where the site was caught between two. But not a script that the page has just asked for
   past it (runtime/dc.js, which then runs it): what runs is what it read */
var read = {};
function byVersion(req) {
  var url = req.url, just = Date.now() - read[url] < QUIET;
  if (req.cache === 'no-cache') return fetch(req).then(function (res) { read[url] = Date.now(); return res; });
  return fetch(req, just || req.cache === 'force-cache' ? {} : { cache: 'no-cache' });
}
/* the network's answer, and where it gives none the copy's; what comes is kept (sure: asked for by its version) */
function fromSite(e, req, sure) {
  var start = req.mode === 'navigate' && startOf(req.url);
  if (start) looked = null; /* (a visit begins) */
  var asked = start ? today(req) : sure ? byVersion(req) : fetch(req);
  until(e, asked.then(function (res) {
    dead = 0;
    if (good(res)) return keep(req, res.clone());
  }, function () {}));
  /* (in this order: an answer is cloned before it is read) */
  var page = req.mode === 'navigate', net = page ? asked.then(whole) : asked, late = false;
  /* The request of a page asked for as this worker starts is the browser's own: Chromium lets go of it, and of all that
     has come of it, once the copy has answered. So such a page is asked for once more, to be kept for the next visit:
     on a line that is always so slow the phone would show the page it has for ever. (Such requests, one for each page
     open, are let go of when a page is asked for anew: of two requests for one address the browser makes the second
     wait for the first, up to twenty seconds, so on a line that answers again the child would have to wait all the
     same. The first request of a page asked for while this worker was running is not let go of: after that one the
     next visit may still wait its six seconds) */
  if (page) {
    more.splice(0).forEach(function (m) { m.abort(); });
    until(e, net.catch(function () {
      var again = late && new Request(req.url), stop = again && self.AbortController ? new AbortController() : null;
      if (stop) more.push(stop);
      return again && fetch(again, stop ? { signal: stop.signal } : {}).then(function (res) {
        dead = 0;
        if (good(res)) return keep(again, res);
      });
    }).catch(function () {}));
  }
  return new Promise(function (answer, fail) {
    /* (a copy is read once: when the network gives up after it has answered, nothing more is given) */
    var over = false, timer, looked = copy(req).catch(function () {});
    var give = function (hit) { if (!over) { over = true; answer(marked(hit)); } };
    looked.then(function (hit) {
      if (!hit || over) return;
      timer = setTimeout(function () {
        dead = Date.now() + QUIET;
        late = true;
        give(hit);
        if (page) until(e, alive());
      }, Date.now() < dead ? 0 : LIMIT);
    });
    net.then(function (res) {
      var take = function (hit) { clearTimeout(timer); if (hit) give(hit); else if (!over) { over = true; answer(res); looked.then(drop); } };
      if (trouble(res)) looked.then(take); else take();
    }, function (err) {
      looked.then(function (hit) { clearTimeout(timer); if (hit) give(hit); else fail(err); });
    });
  });
}

/* the files the page loaded before this worker was in charge: kept too (from the browser's own cache while it still
   has them), each unless a copy is kept already, under whatever address (a voice asked for twice, tp-sound.js, does not
   come down once more); then what a full phone left undone as this worker took charge (bring), and, with the room that
   makes, the files that still have no copy; and then the copies are looked at (look) */
self.addEventListener('message', function (e) {
  if (e.data && e.data.turn) { self.skipWaiting(); return; }
  var urls = e.data && Array.isArray(e.data.keep) ? e.data.keep.slice(0, 500) : [];
  if (!urls.length) return;
  e.waitUntil(keepAll(urls).then(bring).then(function () { return keepAll(urls); }).then(look));
});
function keepAll(urls) {
  return caches.open(CACHE).then(function (c) {
    return Promise.all(urls.map(function (u) {
      var href;
      try { href = new URL(u, self.registration.scope).href.split('#')[0]; } catch (x) { return null; }
      if (!ours(href)) return null;
      return here(c, href).then(function (hit) { return hit || c.match(href, LOOSE); }).then(function (hit) {
        if (hit) return drop(hit);
        var req = new Request(href);
        return fetch(req).then(function (res) { if (good(res)) return keep(req, res); });
      }).catch(function () {});
    }));
  }).catch(function () {});
}

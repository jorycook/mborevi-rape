/* The service worker (sw.js: the site's files kept on the phone) run in Node beside a network, a cache and a clock of
   the test's own:
   - a file whose address names its version (?v= and the first ten signs of its SHA-1), and React and the letters, are
     answered by the copy at once, unmarked, and nothing is asked or written, whatever mark a deploy gave them and
     however full the phone is; but only by a copy that is that very version, whatever address it came under, which the
     answer names. Where it is another, or cannot be read, or the browser cannot work out which it is, the file is asked
     for, past the browser's own cache: a site caught between two versions gives the one before, and the next visit is
     right;
   - the start page is the one the site has today: one that the browser's own cache gave, minutes old or, where a tab is
     opened again, of any age, is asked for once more past it, and serves only where nothing better comes. A page that
     the site has just sent is not, however far the phone's clock is from the site's, from the second visit on;
   - once after each deploy the site is asked for the size of each file whose copy is from before it, with no body: a
     copy of another size, though it is the version that the address names (somebody changed the file and not the list),
     is asked for from the next visit on, until the site's own has taken its place. On the days that follow nothing is
     asked for, though the site's servers give one deploy marks that are seconds apart; a look taken minutes after a
     deploy, which a server that is behind may have answered, is taken once more at the next visit; and one that a visit
     closed early never took is taken after the next deploy;
   - with a connection every other file comes from the network, whatever is kept (and also when the phone's Cache
     Storage answers nothing), and its copy is kept: one per file, whatever its ?v=, the start page's under both of its
     addresses; a file that has not changed is not written again, but a second copy that a browser closed halfway left
     goes;
   - with none, a request dropped, or a site in trouble (503, 429), the copy answers, marked; a file with no copy fails
     as without the worker, and one the site says it has not got (404) is not answered with a copy;
   - on a line that is up and answers nothing the copy answers after six seconds, the next files at once for a minute,
     and the first answer of the network ends that; a file with no copy goes on waiting, a big one that comes slowly is
     not cut, and an answer that comes late is kept for the next visit: a page whose request the browser lets go of is
     asked for once more for it, until it is asked for anew;
   - a page is given once all of it has come: its copy answers for one that breaks off halfway, at once, and for one
     that goes silent halfway, after the same six seconds;
   - whatever breaks a visit off (a full phone, a browser closed after any step of the writing, an answer that ends in
     the middle), every file keeps a copy, two pages open at once too: the app still opens without a connection. (The
     cache here lets go of the copy at an address before it writes another there, as Chromium's does);
   - on a phone too full for every file the listening page's files give way first, and take nobody's place; then the
     letters' files, which take only theirs; then the grades' voices, the biggest first, to the files of the app and to
     the voice of a grade that has none there, while a new version of a voice takes the place of the one before; and to
     a file the app does not start without, where there is none, a screen too (not the path). None of it when the line
     broke, nor where nothing at all can be written, unless the app would not start as it is; what went for nothing, or
     has room in the end, comes back, another child's voice too, once and not after each file; and the files are written
     one at a time, so that none counts on the room another is taking;
   - a copy that is only looked at is let go of, by the worker and by the page, so that its room is there once it goes;
   - the page (index.html, at its top), while the worker in charge is from before this one, sets the copies aside before
     it asks for anything: closed after any step of that, the next visit puts things right, and then, whatever that
     worker loses, every file has a copy; on a full phone none is lost for it, and a spare megabyte is never left there;
   - a start page of which only a part has come is loaded again ten seconds later, once a minute at most; one that came
     whole is let be;
   - a new version asks for its turn as it is installed, and again each time the page says so;
   - what is not a file of the site's own is left alone, and the copies kept under an earlier name come along, on a
     phone with room for one file more, a full one (which answers meanwhile from where they are) or in a browser closed
     halfway too; the worker's mark is there from the moment it begins (while it is not, the page sets them aside:
     tools/render/site-checks.js, 66 and 77).
   Fails (exit code 1) on any problem. Usage: node tests/test-sw.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createHash } = require('crypto');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
const SITE = 'https://site.test/app/';
const MARK = 'sw-2', LOOK = 'sw-look';
const problems = [];
const bad = (t) => problems.push(t);
let checks = 0;
const same = (what, got, want) => { checks++; if (JSON.stringify(got) !== JSON.stringify(want)) bad(what + ': ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };
const settle = async () => { for (let k = 0; k < 40; k++) await new Promise((r) => setImmediate(r)); };
const address = (r) => (typeof r === 'string' ? new URL(r, SITE).href : r.url).split('#')[0];
const bare = (u) => u.split('?')[0];

/* a phone: its caches (kept between visits), and how the next writes go: full (or with room for so many letters a file
   only), with room for so many letters in all (asked as a write begins, so that several at once each count on all of
   it), frozen (almost out of space: it keeps what it has and writes nothing, whatever is let go of), or killed after so
   many steps; and how many were made. An answer taken out of a cache and neither read nor cancelled (P.open) keeps the
   room of its copy, also once the copy is let go of, for as long as the page or the worker that took it is there
   (Chromium does so on the phone's disk). A copy that has come to harm (torn) breaks off as it is read */
const phone = () => {
  const store = {};
  const P = { store, full: false, room: Infinity, frozen: false, steps: Infinity, killed: false, writes: 0, meanwhile: null, open: new Set() };
  const size = (x) => (x.url === SITE + LOOK ? 0 : x.text.length); /* (some hundred bytes, beside files of a megabyte) */
  P.used = () => {
    const l = Object.values(store).flat(), gone = [...new Set([...P.open].map((a) => a.x))].filter((x) => !l.includes(x));
    return l.concat(gone).reduce((n, x) => n + size(x), 0);
  };
  const lend = (x) => {
    const mine = P.open, a = { x };
    if (x.text) mine.add(a);
    const body = new ReadableStream({ pull(c) { mine.delete(a); if (x.torn) return c.error(new TypeError('ERR_CACHE_READ_FAILURE')); if (x.text) c.enqueue(new TextEncoder().encode(x.text)); c.close(); }, cancel() { mine.delete(a); } }, { highWaterMark: 0 });
    return new Response(body, { status: 200, headers: x.headers });
  };
  const step = async () => { await null; if (P.killed) return new Promise(() => {}); if (P.steps-- <= 0) { P.killed = true; return new Promise(() => {}); } };
  const cache = (name) => {
    const list = () => store[name] || (store[name] = []);
    const find = (r, o) => list().filter((x) => (o && o.ignoreSearch ? bare(x.url) === bare(address(r)) : x.url === address(r)));
    return {
      async match(r, o) { await null; const x = find(r, o)[0]; return x ? lend(x) : undefined; },
      async keys(r, o) { await null; return (r === undefined ? list().slice() : find(r, o)).map((x) => ({ url: x.url })); },
      async put(r, res) {
        const text = await res.text(), url = address(r), more = size({ url, text });
        const none = P.frozen || P.full === true || (P.full && more > P.full) || P.used() + more > P.room;
        if (P.meanwhile) P.meanwhile(name, url);
        await step();
        if (none) throw new Error('QuotaExceededError');
        P.writes++;
        if (list().some((y) => y.url === url)) { store[name] = list().filter((y) => y.url !== url); await step(); }
        list().push({ url, text, headers: Object.fromEntries(res.headers) });
      },
      async delete(r, o) { await step(); const gone = find(r, o); store[name] = list().filter((x) => !gone.includes(x)); return gone.length > 0; }
    };
  };
  P.caches = {
    match: async (r, o) => { for (const n of Object.keys(store)) { const hit = await cache(n).match(r, o); if (hit) return hit; } return undefined; },
    has: async (n) => { await null; return n in store; },
    open: async (n) => { await null; if (!store[n]) store[n] = []; return cache(n); }, keys: async () => Object.keys(store), delete: async (n) => { await step(); const had = n in store; delete store[n]; return had; } };
  /* what is kept: each file's address (without the site's, nor the «next» of a copy beside it) and its text; and how
     many copies there are in all (the worker's own two notes, its mark and its last look at the copies, are none) */
  const files = () => Object.values(store).flat().filter((x) => x.url !== SITE + MARK && x.url !== SITE + LOOK);
  P.kept = () => Object.fromEntries(files().map((x) => [x.url.slice(SITE.length).replace(/[?&]next$/, ''), x.text]).sort());
  P.count = () => files().length;
  P.marked = () => (store['mborevi-rape-1'] || []).some((x) => x.url === SITE + MARK);
  /* whoever took copies out has done with every one of them */
  P.done = (who) => { checks++; if (!P.killed && P.open.size) bad(who + ' holds on to copies it only looked at: ' + [...new Set([...P.open].map((a) => a.x.url.slice(SITE.length)))].join(', ')); };
  return P;
};
/* (at once, so that no check hangs on how long the machine takes) */
const CRYPTO = { subtle: { digest: async (kind, body) => { if (kind !== 'SHA-1') throw new Error(kind); return new Uint8Array(createHash('sha1').update(new Uint8Array(body)).digest()).buffer; } } };
/* the worker on a phone, on a network: net(address) is an answer, or a promise of one; head(address), one to a request
   that brings no file (HEAD), which finds nobody unless a check says otherwise */
const worker = (P, net, head) => {
  const on = {}, clock = { now: 1e12, queue: [] }, waiting = new Set();
  P.open = new Set();
  const self = { AbortController, crypto: CRYPTO, addEventListener: (t, f) => { on[t] = f; }, skipWaiting() { W.turns++; }, clients: { claim: async () => {} }, registration: { scope: SITE } };
  const asked = [], past = [], heads = [];
  const gone = [];
  vm.runInNewContext(SRC, { self, caches: P.caches, Headers, Response, Request, URL, Promise, console,
    get AbortController() { if (!self.AbortController) throw new ReferenceError('AbortController is not defined'); return self.AbortController; },
    fetch: (r, o) => {
      if (o && o.method === 'HEAD') { heads.push(address(r).slice(SITE.length) + ' ' + o.cache); return Promise.resolve().then(() => (head || never)(address(r), o)).then((res) => new Response(null, { status: res.status, headers: res.headers })); }
      asked.push(address(r));
      if (o && o.cache) past.push(address(r).slice(SITE.length) + ' ' + o.cache);
      const sent = Promise.resolve().then(() => net(address(r), o)), stop = o && o.signal && new Promise((_, no) => o.signal.addEventListener('abort', () => { gone.push(address(r)); no(new DOMException('let go of', 'AbortError')); }));
      return Promise.race([sent, r.dropped, stop].filter(Boolean));
    },
    Date: { now: () => clock.now, parse: Date.parse },
    setTimeout: (f, ms) => { const t = { f, at: clock.now + ms }; clock.queue.push(t); return t; },
    clearTimeout: (t) => { clock.queue = clock.queue.filter((x) => x !== t); } });
  const W = { asked, past, heads, gone, self, P, clock, waits: [], turns: 0 };
  /* a request: what it was answered with, once it is (text, whether it is marked as the copy), and when (o.cold: for a
     page, as the worker starts; that request is the browser's own, and Chromium lets go of it once the page has its
     answer; o.early: in a browser from before 2017, which takes no word of what to wait for once the event is over;
     o.cache: how it is to use the browser's own cache) */
  W.ask = (url, o) => {
    const got = { at: null, text: null, mark: false, error: null, left: false }, t0 = clock.now;
    let taken = false;
    waiting.add(got);
    const headers = new Headers((o && o.headers) || {});
    let drop = () => {};
    const dropped = o && o.cold && new Promise((_, no) => { drop = () => no(new TypeError('Failed to fetch')); });
    if (dropped) dropped.catch(() => {});
    let over = false;
    on.fetch({ request: { url: new URL(url, SITE).href, method: (o && o.method) || 'GET', headers, mode: (o && o.mode) || 'no-cors', cache: (o && o.cache) || 'default', dropped }, waitUntil: (p) => { if (over && o && o.early) throw new Error('InvalidStateError'); W.waits.push(p); },
      respondWith: (p) => { taken = true; Promise.resolve(p).then(drop, drop); Promise.resolve(p).then(async (r) => { got.at = clock.now - t0; got.mark = r.headers.get('X-Mborevi-Copy') === '1'; got.is = r.headers.get('X-Mborevi-Version'); got.tag = r.headers.get('etag'); try { got.text = await r.text(); } catch (e) { got.error = String(e.message || e); } }, (e) => { got.at = clock.now - t0; got.error = String(e.message || e); }); } });
    got.left = !taken;
    over = true;
    return got;
  };
  const rest = () => { if ([...waiting].every((got) => got.left || got.at !== null)) P.done('the worker'); };
  W.pass = async (ms) => { await settle(); const until = clock.now + ms; for (;;) { const t = clock.queue.filter((x) => x.at <= until).sort((a, b) => a.at - b.at)[0]; if (!t) break; clock.queue = clock.queue.filter((x) => x !== t); clock.now = Math.max(clock.now, t.at); t.f(); await settle(); } clock.now = until; await settle(); rest(); };
  W.fire = async (type, more) => { const waits = []; on[type](Object.assign({ waitUntil: (p) => waits.push(p) }, more || {})); await settle(); await Promise.race([Promise.all(waits), settle()]); };
  return W;
};
/* an answer of the site: with its ETag and its length, as GitHub Pages gives them (o.bare: without; o.deploy: under a
   mark that is another at each deploy, also where the file is the same); and how many of them the worker has read to
   their end, to keep them */
let read = 0;
const answer = (text, o) => {
  const bare = typeof text !== 'string' || (o && o.bare);
  const r = new Response(text, { status: (o && o.status) || 200, headers: bare ? {} : { etag: 'W/"' + ((o && o.deploy) || text) + '"', 'content-length': String(text.length) } });
  Object.defineProperty(r, 'type', { value: 'basic' });
  Object.defineProperty(r, 'redirected', { value: !!(o && o.redirected) });
  const clone = r.clone.bind(r);
  r.clone = () => { const c = clone(), whole = c.arrayBuffer.bind(c); c.arrayBuffer = () => { read++; return whole(); }; return c; };
  return r;
};
const down = () => { throw new TypeError('Failed to fetch'); };
const never = () => new Promise(() => {});
const FILES = ['', 'index.html', 'runtime/dc.js', 'project/tp-course.js?v=1', 'project/tp-sound-g1.js'];
/* a phone that has made one good visit: every file kept at this version */
const visited = async (version) => {
  const P = phone(), W = worker(P, (u) => answer((bare(u).slice(SITE.length).replace(/^(index\.html)?$/, 'start')) + ' ' + version));
  FILES.forEach((f) => W.ask(f, f === '' ? { mode: 'navigate' } : null));
  await W.pass(10);
  return P;
};
const names = (P) => Object.keys(P.kept()).map((u) => bare(u)).filter((u, i, l) => l.indexOf(u) === i).sort();
const ALL = FILES.map(bare).sort();

(async () => {
  /* with a connection: the network's answer, and one copy per file */
  {
    const P = await visited('one');
    same('a first visit keeps', names(P), ALL);
    const W = worker(P, (u) => answer('two'));
    const a = W.ask('project/tp-course.js?v=2'), b = W.ask('', { mode: 'navigate' });
    await W.pass(10);
    same('with a connection the network answers, a page as it was sent, headers and all', [a.text, a.mark, a.at, b.text, b.mark, b.at, b.tag], ['two', false, 0, 'two', false, 0, 'W/"two"']);
    const k = P.kept();
    same('one copy per file, the new one, whatever its ?v=; the start page under both addresses', [Object.keys(k).filter((u) => /tp-course/.test(u)), k['project/tp-course.js?v=2'], k[''], k['index.html']], [['project/tp-course.js?v=2'], 'two', 'two', 'two']);
    const again = worker(P, (u) => answer('three')), c = again.ask('index.html?a=1', { mode: 'navigate' });
    await again.pass(10);
    same('a link with a ?query keeps the start page under its two addresses alone', [c.text, Object.keys(P.kept()).filter((u) => /^(index\.html)?(\?|$)/.test(u)), P.kept()['']], ['three', ['', 'index.html'], 'three']);
    const err = worker(P, () => answer('gone', { status: 404 })), d = err.ask('runtime/dc.js'), e = worker(P, () => answer('portal', { redirected: true })), f = e.ask('runtime/dc.js');
    await err.pass(10); await e.pass(10);
    same('an error, or an answer that came by a redirect, is answered as it is and not kept', [d.text, f.text, P.kept()['runtime/dc.js']], ['gone', 'portal', 'runtime/dc.js one']);
  }
  /* what the copy answers at once: a file whose address names its version, and those that never change under a name */
  {
    const sign = (text) => createHash('sha1').update(text).digest('hex').slice(0, 10), at = (file, text) => file + '?v=' + sign(text);
    const VOICE = 'project/tp-sound-g1.js', REACT = 'runtime/vendor/react.production.min.js', LETTERS = 'runtime/fonts/nunito-700-normal.woff2', RUNTIME = 'runtime/dc.js', FACES = 'runtime/fonts/fonts.css';
    /* the site after a deploy (its number): this voice, and every other file as it always was, each under a new mark */
    const site = (deploy, voice) => (u) => { const f = bare(u).slice(SITE.length), text = f === VOICE ? voice : f; return answer(text, { deploy: deploy + ' ' + text.length }); };
    /* a visit: what it asks for, then the files handed over, once the app has started */
    const open = async (P, net, asks, o) => { const W = worker(P, net); if (o) o(W); P.writes = 0; const got = asks.map((f) => (Array.isArray(f) ? W.ask(...f) : W.ask(f))); await W.pass(10); await W.fire('message', { data: { keep: asks.map((f) => [].concat(f)[0]) } }); await W.pass(10); return { W, got, texts: got.map((g) => g.text), marks: got.map((g) => g.mark), at: got.map((g) => g.at), asked: W.asked.map((u) => u.slice(SITE.length)).sort() }; };
    const ONE = [at(VOICE, 'voice one'), REACT, LETTERS, FACES, RUNTIME], SAID = ['voice one', REACT, LETTERS, FACES, RUNTIME], SURE = 3, no = ONE.map(() => false);
    const phoneOf = async () => { const P = phone(); await open(P, site(1, 'voice one'), ONE); return P; };
    let P = phone(), r = await open(P, site(1, 'voice one'), ONE);
    same('a file the phone has not got is asked for, whatever its address says; and kept', [r.texts, r.asked, Object.keys(P.kept()).sort()], [SAID, ONE.slice().sort(), ONE.slice().sort()]);
    r = await open(P, site(2, 'voice one'), ONE);
    same('after a deploy that changed nothing of it, the voice, React and the letters are answered by the copy at once, unmarked, and not asked for; the others are, and written again', [r.texts, r.marks, r.at, r.asked, P.writes, P.count()], [SAID, no, no.map(() => 0), ONE.slice(SURE).sort(), 2, ONE.length]);
    same('…and the answer says which version it is, where the address names one, and only then', r.got.map((g) => g.is), [sign('voice one'), null, null, null, null]);
    r = await open(P, never, ONE.slice(0, SURE));
    same('…on a line that answers nothing too', [r.texts, r.marks, r.at, r.asked], [SAID.slice(0, SURE), no.slice(0, SURE), [0, 0, 0], []]);
    r = await open(P, down, ONE);
    same('…and without a connection, where the others are marked', [r.texts, r.marks], [SAID, [false, false, false, true, true]]);
    r = await open(P, site(2, 'voice one'), [at(VOICE, 'voice one') + '&r=2', at(VOICE, 'voice one') + '#x']);
    same('…asked for a second time, at an address of its own, too', [r.texts, r.asked, P.writes, P.count()], [['voice one', 'voice one'], [], 0, ONE.length]);
    /* a new version */
    r = await open(P, site(3, 'voice two'), [at(VOICE, 'voice two')]);
    same('a new version is asked for, and takes the place of the one before', [r.texts, r.asked, P.kept()[at(VOICE, 'voice two')], P.count()], [['voice two'], [at(VOICE, 'voice two')], 'voice two', ONE.length]);
    r = await open(P, site(4, 'voice two'), [at(VOICE, 'voice two')]);
    same('…and is answered at once from the next visit on', [r.texts, r.asked], [['voice two'], []]);
    /* the site caught between two versions: the page says the new one, and its server still gives the one before. A
       phone that has that one, under its own address and with its mark; and a phone that has none */
    for (const [who, make] of [['a phone that has it', phoneOf], ['a phone that has none', async () => phone()]]) {
      P = await make();
      const NEW = at(VOICE, 'voice two');
      r = await open(P, site(1, 'voice one'), [NEW]);
      same('a site caught between two versions gives the voice before under the new address, ' + who + ': it is given, and kept', [r.texts, r.marks, Object.values(P.kept()).filter((t) => /^voice/.test(t))], [['voice one'], [false], ['voice one']]);
      r = await open(P, down, [NEW]);
      same('…without a connection that copy answers, marked, for it is not the one that was asked for', [r.texts, r.marks, r.got[0].is], [['voice one'], [true], null]);
      r = await open(P, site(2, 'voice two'), [NEW]);
      same('…and the next visit asks again, past the browser\'s own cache, and has the new one', [r.texts, r.W.past, P.kept()[NEW]], [['voice two'], [NEW + ' no-cache'], 'voice two']);
      r = await open(P, site(3, 'voice two'), [NEW]);
      same('…which is then answered at once', [r.texts, r.asked], [['voice two'], []]);
    }
    /* a script that the page has just had from the site, past the browser's own cache, and now runs: that cache may
       give it, so that what runs is what was read; a minute later no more. And what the page wants from that cache it
       has from there */
    P = await phoneOf(); P.frozen = true;
    { const W = worker(P, site(3, 'voice two')), NEW = at(VOICE, 'voice two'), want = async (o) => { const n = W.asked.length; W.past.length = 0; const g = W.ask(NEW, o); await W.pass(10); return [g.text, W.asked.length - n, W.past.length]; };
      same('a file that the page has just had, past the browser\'s own cache, may come from there for a minute', [await want(), await want({ cache: 'no-cache' }), await want(), (await W.pass(61000), await want()), await want({ cache: 'force-cache' })],
        [['voice two', 1, 1], ['voice two', 1, 0], ['voice two', 1, 0], ['voice two', 1, 1], ['voice two', 1, 0]]); }
    /* a full phone */
    P = await phoneOf(); P.full = true;
    r = await open(P, site(2, 'voice one'), ONE);
    same('on a full phone they are answered at once all the same, and nothing gives way', [r.texts, r.asked, P.writes, Object.values(P.kept()).sort()], [SAID, ONE.slice(SURE).sort(), 0, SAID.slice().sort()]);
    r = await open(P, site(3, 'voice two'), [at(VOICE, 'voice two'), REACT]);
    same('…a new version that finds no room is given, not kept, and the copy before stays', [r.texts, r.asked, P.kept()[ONE[0]]], [['voice two', REACT], [at(VOICE, 'voice two')], 'voice one']);
    r = await open(P, down, [at(VOICE, 'voice two')]);
    same('…to answer, marked, without a connection', [r.texts, r.marks], [['voice one'], [true]]);
    P = phone(); await open(P, site(1, 'voice one'), [at(VOICE, 'voice two'), REACT]); P.full = true;
    r = await open(P, site(1, 'voice one'), [at(VOICE, 'voice two')]);
    same('…and one the site was caught giving under the new address is asked for at each visit until the site has the new one', [r.texts, r.asked.length], [['voice one'], 1]);
    r = await open(P, site(2, 'voice two'), [at(VOICE, 'voice two')]);
    same('…which is then given, though there is no room to keep it', [r.texts, r.marks, r.asked.length], [['voice two'], [false], 1]);
    P.full = false;
    await open(P, site(2, 'voice two'), [at(VOICE, 'voice two')]); r = await open(P, site(3, 'voice two'), [at(VOICE, 'voice two')]);
    same('…and with room again it is kept, and answered at once', [r.texts, r.asked, P.count()], [['voice two'], [], 2]);
    /* a browser that cannot work out what a copy is; one that takes no word of what to wait for once the event is over;
       one that cannot let go of a request */
    P = await phoneOf();
    r = await open(P, site(2, 'voice one'), ONE, (W) => { delete W.self.crypto; });
    same('in a browser that cannot work out what a copy is, every file whose address names a version is asked for, as any other', [r.texts, r.asked, r.W.past], [SAID, [ONE[0]].concat(ONE.slice(SURE)).sort(), []]);
    r = await open(P, site(2, 'voice one'), ONE, (W) => { W.self.crypto = {}; });
    same('…nor one that says so', [r.texts, r.asked], [SAID, [ONE[0]].concat(ONE.slice(SURE)).sort()]);
    r = await open(P, site(3, 'voice two'), [[at(VOICE, 'voice two'), { early: true }], [REACT, { early: true }]], (W) => { delete W.self.AbortController; });
    same('a browser from before 2017 is given the answers too, and they are kept', [r.texts, P.kept()[at(VOICE, 'voice two')], r.W.waits], [['voice two', REACT], 'voice two', []]);
    /* a copy that has come to harm */
    P = await phoneOf();
    P.store['mborevi-rape-1'].forEach((x) => { x.torn = true; });
    r = await open(P, site(2, 'voice one'), ONE);
    same('a copy that cannot be read to its end is no answer: the file is asked for', [r.texts, r.marks, r.asked], [SAID, no, ONE.slice().sort()]);
    r = await open(P, site(3, 'voice one'), ONE);
    same('…and the site\'s own is kept in its place', [r.texts, r.asked, P.count()], [SAID, ONE.slice(SURE).sort(), ONE.length]);
    /* …or that says nothing, no browser seen doing it: three seconds, and then not at all for a minute */
    P = await phoneOf();
    P.caches = Object.assign({}, P.caches, { open: never });
    { const W = worker(P, site(2, 'voice one')), a = ONE.map((f) => W.ask(f));
      await W.pass(2900); const waited = a.map((g) => g.at);
      await W.pass(200); const b = W.ask(ONE[0]);
      await W.pass(10); const quick = b.at; await W.pass(61000); const c = W.ask(REACT);
      await W.pass(2900); const again = c.at; await W.pass(200);
      same('where the phone\'s Cache Storage answers nothing the network does, after three seconds; for the next minute at once', [waited, a.map((g) => [g.text, g.at]), quick, b.text, again, c.at, c.text],
        [[null, null, null, 0, 0], SAID.map((t, i) => [t, i < SURE ? 3000 : 0]), 0, 'voice one', null, 3000, REACT]); }
    /* what is not such an address: a version of another kind, a file opened as a page, the letters' licence */
    const LIKE = ['project/tp-sound-g1.js?v=4', 'project/tp-sound-g1.js?v=' + sign('voice one').toUpperCase().replace(/^./, 'A'), 'project/tp-sound-g1.js?v=' + sign('voice one') + '0', 'project/tp-sound-g1.js?rev=' + sign('voice one'), 'runtime/vendor/LICENSE-react.txt', 'runtime/fonts/OFL-nunito.txt', 'project/vendor/x.js'];
    P = phone(); await open(P, site(1, 'voice one'), LIKE);
    r = await open(P, site(2, 'voice one'), LIKE.concat([[at(VOICE, 'voice one'), { mode: 'navigate' }]]));
    same('any other address is asked for, and so is a file opened as a page', r.asked.length, LIKE.length + 1);
    /* the files handed over: one that is there under another address is not asked for once more */
    P = await phoneOf();
    { const W = worker(P, site(2, 'voice one')); await W.fire('message', { data: { keep: [at(VOICE, 'voice one') + '&r=2', at(VOICE, 'voice two'), '?from=here', LETTERS, 'project/tp-sound-g2.js?v=0123456789'] } }); await W.pass(10);
      same('of the files the page hands over only those with no copy at all, under whatever address, are asked for', W.asked.map((u) => u.slice(SITE.length)), ['?from=here', 'project/tp-sound-g2.js?v=0123456789']); }
    /* a deploy that brings a new version, the browser closed after any step of the writing: every file has a copy, the
       app opens without a connection, and the next visit has the new version */
    let shut = 0;
    for (let steps = 0, on = true; on && steps < 60; steps++) {
      P = await phoneOf(); P.steps = steps;
      const TWO = [at(VOICE, 'voice two')].concat(ONE.slice(1));
      await open(P, site(2, 'voice two'), TWO);
      on = P.killed; P.killed = false; P.steps = Infinity;
      if (on) shut++;
      const off = await open(P, down, TWO), next = await open(P, site(3, 'voice two'), TWO);
      same('closed after ' + steps + ' steps of a deploy that brings a new voice: without a connection every file answers, and the next visit has the new one', [/^voice (one|two)$/.test(off.texts[0]), off.texts.slice(1), next.texts, P.count()], [true, SAID.slice(1), ['voice two'].concat(SAID.slice(1)), ONE.length]);
    }
    if (shut < 4) bad('only ' + shut + ' steps of a deploy with a new voice were tried');
  }
  /* the start page as the site has it today: the browser's own cache may give one that is up to ten minutes old, or of
     any age where a tab is opened again or gone back to. (own: what that cache gives, sent so many seconds ago; now:
     what comes past it) */
  {
    const sent = (text, ago, o) => { const r = answer(text, o); r.headers.set('date', new Date(1e12 - 1000 * ago).toUTCString()); return r; };
    const visit = async (own, now, o, url) => { const P = await visited('one'), W = worker(P, (u, how) => (how && how.cache ? now() : own())), a = W.ask(url || '', Object.assign({ mode: 'navigate' }, o)); await W.pass(10); return [a.text, a.mark, W.asked.length, W.past.length, P.kept()[''], P.kept()['index.html']]; };
    const three = () => sent('three', 0), kept = (t) => [t, false, t, t].concat([]);
    const row = (text, asked, past, k) => [text, false, asked, past, k || text, k || text];
    same('a start page that the site has just sent is taken as it comes', await visit(() => sent('two', 1), three), row('two', 1, 0));
    for (const ago of [21, 180, 599]) same('one that is ' + ago + ' seconds old came from the browser\'s own cache: it is asked for past it', await visit(() => sent('two', ago), three), row('three', 2, 1));
    { const P = await visited('one'), ask = async (W) => { const a = W.ask('', { mode: 'navigate' }); await W.pass(10); return a.text; }, net = (u, how) => (how && how.cache ? three() : sent('two', 1)), W = worker(P, net);
      const first = await ask(W), again = await ask(W), other = worker(phone(), net);
      await other.fire('message', { data: { keep: [''] } }); await other.pass(10);
      same('…or that has come already, some seconds ago, to this worker or, on a first visit, before it was there', [first, again, W.past.length, await ask(other)], ['two', 'three', 1, 'three']); }
    same('…under its other address too', await visit(() => sent('two', 180), three, null, 'index.html?from=a'), row('three', 2, 1));
    same('…and serves where that does not come', await visit(() => sent('two', 180), down), row('two', 2, 1));
    for (const o of [{ status: 503 }, { status: 404 }, { redirected: true }]) same('…or is no page: ' + JSON.stringify(o), await visit(() => sent('two', 180), () => answer('no', o)), row('two', 2, 1));
    same('a phone whose clock is hours or days wrong, or a site that gives no date, asks once', [await visit(() => sent('two', 7200), three), await visit(() => sent('two', -7200), three), await visit(() => answer('two'), three)], [row('two', 1, 0), row('two', 1, 0), row('two', 1, 0)]);
    same('a tab that is opened again, or gone back to, has the page past that cache at once, whatever its age', await visit(() => sent('two', 864000), three, { cache: 'force-cache' }), row('three', 1, 1));
    same('…that cache\'s, where what comes is no page', await visit(() => sent('two', 864000), () => answer('no', { status: 404 }), { cache: 'force-cache' }), row('two', 2, 1));
    same('…and the phone\'s copy without a connection', await visit(down, down, { cache: 'force-cache' }), ['start one', true, 1, 1, 'start one', 'start one']);
    same('any other page is taken as it comes', (await visit(() => sent('two', 180), three, null, 'voces/voces.html')).slice(0, 4), ['two', false, 1, 0]);
    const P = await visited('one'), W = worker(P, (u, how) => (how && how.cache ? never() : sent('two', 180))), a = W.ask('', { mode: 'navigate' });
    await W.pass(5900); const six = a.at; await W.pass(200);
    same('on a line that answers nothing the copy answers after six seconds, as ever', [six, a.at, a.text, a.mark], [null, 6000, 'start one', true]);
  }
  /* the look at the copies, once after each deploy: somebody changed a file and did not renew the list (the page asks
     for the version it was). The marks are as GitHub Pages writes them: the time of the file on the server that answers,
     in seconds, and its size; and the start page says when it was sent, and of when its file is */
  {
    const sign = (text) => createHash('sha1').update(text).digest('hex').slice(0, 10);
    const [A, B, R, REACT, FACE] = ['project/Meet.dc.html', 'project/Pick.dc.html', 'runtime/dc.js', 'runtime/vendor/react.production.min.js', 'runtime/fonts/nunito-700-normal.woff2'], IN = [A, B, R, REACT, FACE];
    const DAY = 86400, time = (deploy, o) => 1e9 + deploy * 30 * DAY - ((o && o.server) || 0), mark = (deploy, text, o) => time(deploy, o).toString(16) + '-' + text.length.toString(16);
    /* the site after a deploy (its number, a month after the one before it), a day later unless o.ago says how many
       seconds, on the server whose clock is o.server seconds behind: each file is its name, but for those that are
       given; o.head: what it answers when it is asked for a size */
    const site = (deploy, is, o) => {
      const at = time(deploy) + ((o && o.ago) || DAY), date = (r) => { r.headers.set('date', new Date(1000 * at).toUTCString()); r.headers.set('last-modified', new Date(1000 * time(deploy, o)).toUTCString()); return r; };
      return Object.assign((u, how) => { const f = bare(u).slice(SITE.length), text = is && f in is ? is[f] : f || 'start'; return how && how.method === 'HEAD' && o && o.head ? o.head(f, text) : date(answer(text, { deploy: (o && o.mark) ? o.mark(text) : mark(deploy, text, o) })); }, { at });
    };
    /* a visit: the page, its files, and then those handed over, twice, as the page does (the second time what has come
       since the app is there). list: what the page takes for the files' versions */
    const visit = async (P, net, list) => {
      const W = worker(P, net, net), at = (f) => (f === REACT || f === FACE ? f : f + '?v=' + sign((list || {})[f] || f));
      if (net.at) W.clock.now = 1000 * net.at;
      P.writes = 0;
      const page = W.ask('', { mode: 'navigate' }); await W.pass(10);
      const got = IN.map((f) => W.ask(at(f), { cache: f === REACT || f === FACE ? 'default' : 'no-cache' })); await W.pass(10);
      const over = async (files) => { const n = W.heads.length; await W.fire('message', { data: { keep: files } }); await W.pass(10); return W.heads.slice(n).map((h) => h.split(' ')); };
      const heads = await over([''].concat(IN.map(at))), after = await over([at(B)]);
      return { said: got.map((g, i) => (g.text === IN[i] ? 'as it was' : g.text)).filter((t) => t !== 'as it was'), marked: got.filter((g) => g.mark).length, asked: W.asked.map((u) => bare(u).slice(SITE.length)).filter(Boolean), heads, after, page, writes: P.writes, note: (P.store['mborevi-rape-1'].find((x) => x.url === SITE + LOOK) || {}).text };
    };
    const row = (r) => [r.said, r.asked, r.heads.map((h) => h[0]).sort()], ALLIN = IN.slice().sort(), NEW = { [A]: 'the new Meet' };
    let P = phone(), r = await visit(P, site(1));
    same('a first visit asks for nothing more', row(r), [[], IN, []]);
    r = await visit(P, site(1));
    same('…nor does an ordinary day, which writes nothing', [row(r), r.writes], [[[], [], []], 0]);
    r = await visit(P, site(2));
    same('after a deploy the size of each file that has a copy is asked for, and no file comes', [row(r), r.heads.every((h) => h[1] === 'no-store')], [[[], [], ALLIN], true]);
    same('…once', r.after, []);
    { const note = r.note, asked = []; /* (…and is not again on any of the ten days after it, whichever of the site's servers answers) */
      for (const server of [0, 3, 3, 1, 0, 2, 0, 3, 1, 1]) { r = await visit(P, site(2, null, { server, ago: DAY * (2 + asked.length) })); asked.push(r.heads.length + r.after.length); if (r.note !== note || (server ? r.writes > 2 : r.writes > 2)) bad('an ordinary day writes more than the start page: ' + r.writes + ', ' + r.note); }
      same('…and on none of the days that follow, though the site\'s servers have times seconds apart for the same deploy', asked, asked.map(() => 0)); }
    r = await visit(P, site(3, NEW));
    same('a file that was changed and not the list is answered as it was, that visit', row(r), [[], [], ALLIN]);
    r = await visit(P, down);
    same('…without a connection too, marked, for it is in doubt', [row(r), r.marked], [[[], [A], [A]], 1]);
    r = await visit(P, site(3, NEW));
    same('…and the next visit has the new one, which has come since the deploy: no size is asked for', row(r), [['the new Meet'], [A], []]);
    r = await visit(P, site(3, NEW));
    same('…which is then asked for each time, for it is not the version the page names', row(r), [['the new Meet'], [A], []]);
    r = await visit(P, site(4, NEW), NEW);
    same('…until the list is renewed', row(r), [['the new Meet'], [], ALLIN]);
    r = await visit(P, site(5, { [A]: 'Meet once more', [B]: 'the new Pick' }), { [A]: 'Meet once more' });
    same('after a deploy that brings a file, the others alone are looked at', row(r), [['the new Meet', 'Meet once more'].slice(1), [A], ALLIN.filter((f) => f !== A)]);
    r = await visit(P, site(5, { [A]: 'Meet once more', [B]: 'the new Pick' }), { [A]: 'Meet once more' });
    same('…and one of them that has changed is there at the next visit', row(r), [['Meet once more', 'the new Pick'], [B], []]);
    /* a look that breaks off: at the third file the line does */
    P = phone(); await visit(P, site(1)); let n = 0;
    r = await visit(P, site(2, NEW, { head: (f, text) => (++n > 2 ? down() : answer(text, { deploy: mark(2, text) })) }));
    const short = r.heads.length; r = await visit(P, site(2, NEW));
    same('a look that breaks off is taken again at the next visit', [short, row(r)], [3, [[], [], ALLIN]]);
    r = await visit(P, site(2, NEW));
    same('…and holds from the one after it', row(r), [['the new Meet'], [A], []]);
    /* minutes after a deploy a server may still have the file of before, and say that one's size */
    P = phone(); await visit(P, site(1));
    r = await visit(P, site(2, NEW, { ago: 300, head: (f) => answer(f, { deploy: mark(1, f) }) }));
    same('a look minutes after the deploy finds a server that is behind: nothing is in doubt, and it is taken once that visit', [row(r), r.after], [[[], [], ALLIN], []]);
    r = await visit(P, site(2, NEW));
    same('…and again at the next', [row(r), r.after.map((h) => h[0])], [[[], [], ALLIN], [A]]);
    r = await visit(P, site(2, NEW));
    same('…so that the one after it has the new file', row(r), [['the new Meet'], [A], []]);
    r = await visit(P, site(2, NEW));
    same('…and no look is taken any more', row(r), [['the new Meet'], [A], []]);
    P = phone(); await visit(P, site(1)); await visit(P, site(2, NEW, { ago: 60 }), NEW);
    r = await visit(P, site(2, { [A]: 'Meet put right by hand' }, { server: -100 }), NEW);
    same('two deploys less than two minutes apart: a phone that was there between them looks at every file at its next visit', row(r), [['the new Meet'], [], ALLIN]);
    r = await visit(P, site(2, { [A]: 'Meet put right by hand' }, { server: -100 }), NEW);
    same('…and has the second one\'s at the one after', row(r), [['Meet put right by hand'], [A], []]);
    /* a visit that was closed before its look: nothing is noted down */
    const unseen = async () => { const P = phone(); await visit(P, site(1)); P.store['mborevi-rape-1'] = P.store['mborevi-rape-1'].filter((x) => x.url !== SITE + LOOK); return P; };
    P = await unseen(); r = await visit(P, site(1));
    same('a phone whose first visit was closed before any look asks for nothing on an ordinary day', row(r), [[], [], []]);
    P = await unseen(); r = await visit(P, site(2, NEW));
    same('…and after the next deploy looks at every file from before it', row(r), [[], [], ALLIN]);
    r = await visit(P, site(2, NEW));
    same('…so that the visit after that has what was changed', row(r), [['the new Meet'], [A], []]);
    /* a site whose marks do not end with a size, one whose marks do not begin with a time, one that gives none, and one
       that has not got the file any more */
    let deploys = 0;
    for (const [who, o] of [['whose marks do not end with a size', { mark: (text) => deploys + 'x' + text.length }], ['that gives no marks', { head: (f, text) => answer(text, { bare: true }) }], ['that has not got the file any more', { head: (f, text) => answer('gone', { status: 404 }) }]]) {
      P = phone(); await visit(P, site(1, null, o)); deploys++; await visit(P, site(2, NEW, o));
      same('a site ' + who + ' leaves nothing in doubt', row(await visit(P, site(2, NEW, o))), [[], [], []]);
    }
    { const o = { mark: (text) => sign(text + deploys) + 'abcdef-' + text.length.toString(16) };
      P = phone(); await visit(P, site(1, null, o)); r = await visit(P, site(1, null, o)); const day = r.heads.length;
      deploys++; r = await visit(P, site(2, NEW, o));
      same('one whose marks do not begin with a time is looked at when the start page has another', [day, row(r), row(await visit(P, site(2, NEW, o)))[0]], [0, [[], [], ALLIN], ['the new Meet']]); }
    /* …and with no mark on anything: on somebody's own computer a file changes, and nothing else */
    { const own = (is) => (u) => { const f = bare(u).slice(SITE.length); return answer((is && is[f]) || f || 'start', { bare: true }); };
      P = phone(); await visit(P, own()); r = await visit(P, own(NEW));
      same('a server that gives its files no mark is asked for each of them, but for those that never change', row(r), [['the new Meet'], [A, B, R], []]); }
    /* a phone with no room for the note asks for nothing, and goes on as it was */
    P = await unseen(); P.frozen = true;
    same('a phone that cannot write the note down asks for no sizes', row(await visit(P, site(2, NEW))), [[], [], []]);
    /* the note has the phone's clock, too, where that is not the site's (so many seconds ahead of it, or behind). How
       often each of some visits asks for the start page, a day after the one before it, or four minutes, for which the
       browser has the page it keeps: only that one is to be asked for once more */
    const AGO = 240, clocked = async (P, ahead, visits, o) => {
      const got = [];
      for (const ago of visits) {
        P.day = (P.day || 1e9) + (ago ? AGO : DAY);
        const from = (text, at) => { const r = answer(text, { deploy: mark(1, 'start') }); r.headers.set('date', new Date(1000 * at).toUTCString()); return r; };
        const W = worker(P, async (u, how) => { if (o && o.slow) { const t = W.clock.now; await new Promise((ok) => W.clock.queue.push({ f: ok, at: t + 1000 * o.slow })); } return how && how.cache ? from('now', P.day) : from(ago ? 'kept' : 'now', P.day - ago); }, never);
        W.clock.now = 1000 * (P.day + ahead);
        const page = W.ask('', { mode: 'navigate' }); await W.pass(10 + (o && o.slow ? 2000 * o.slow : 0));
        await W.fire('message', { data: { keep: [''] } }); await W.pass(10);
        got.push(page.text === 'now' ? W.asked.length : page.text);
      }
      return got;
    };
    for (const [who, ahead, first] of [['right', 0, 1], ['a minute ahead', 60, 2], ['nine minutes ahead', 540, 2], ['twelve minutes ahead', 720, 1], ['two hours ahead', 7200, 1], ['five minutes behind', -300, 1], ['a day behind', -DAY, 1]]) {
      P = phone();
      same('a phone whose clock is ' + who + ' asks for the start page once a visit, from the second one on', await clocked(P, ahead, [0, 0, 0, 0]), [first, 1, 1, 1]);
      same('…and knows the page that the browser kept', await clocked(P, ahead, [AGO, 0]), [2, 1]);
      const right = await clocked(P, 0, [0, 0, 0, AGO]);
      same('…also once the clock is put right', right.slice(1), [1, 1, 2]);
    }
    P = phone(); await clocked(P, 60, [0]); P.frozen = true; P.store['mborevi-rape-1'] = P.store['mborevi-rape-1'].filter((x) => x.url !== SITE + LOOK);
    same('…where the phone writes nothing it is asked for twice, and never one time too few', await clocked(P, 60, [0, 0, AGO]), [2, 2, 2]);
    same('an answer that is half a minute on its way is not taken for one that the browser kept', await clocked(phone(), 0, [0, 0], { slow: 30 }), [1, 1]);
  }
  /* no connection */
  {
    const W = worker(await visited('one'), down);
    const a = W.ask('project/tp-course.js?v=9'), b = W.ask('?utm=x', { mode: 'navigate' }), c = W.ask('project/new.js');
    await W.pass(10);
    same('with no connection the copy answers at once, marked, whatever the ?v=', [a.text, a.mark, a.at, b.text, b.mark], ['project/tp-course.js one', true, 0, 'start one', true]);
    same('a file with no copy fails as it would', [c.text, c.error], [null, 'Failed to fetch']);
  }
  /* a site in trouble */
  {
    for (const status of [500, 503, 429]) {
      const W = worker(await visited('one'), () => answer('trouble', { status }));
      const a = W.ask('project/tp-course.js?v=9'), b = W.ask('?utm=x', { mode: 'navigate' }), c = W.ask('project/new.js');
      await W.pass(10);
      same('where the site answers ' + status + ' the copy does, marked', [a.text, a.mark, b.text, b.mark], ['project/tp-course.js one', true, 'start one', true]);
      same('…and a file with no copy gets that answer', [c.text, c.mark, names(W.P)], ['trouble', false, ALL]);
    }
    const W = worker(await visited('one'), () => answer('trouble', { status: 503 })), a = W.ask('runtime/dc.js');
    await W.pass(20000);
    same('…once', [a.text, a.at], ['runtime/dc.js one', 0]);
  }
  /* a line that is up and answers nothing */
  {
    let net = never;
    const P = await visited('one'), W = worker(P, (u) => net(u));
    const a = W.ask('', { mode: 'navigate' }), x = W.ask('project/new.js');
    await W.pass(5900);
    same('for six seconds the network is waited for', a.at, null);
    await W.pass(200);
    same('then the copy answers, marked', [a.text, a.mark, a.at], ['start one', true, 6000]);
    const b = W.ask('runtime/dc.js'), c = W.ask('project/tp-course.js?v=1');
    await W.pass(5);
    same('the next files are answered at once', [b.text, b.mark, b.at, c.at], ['runtime/dc.js one', true, 0, 0]);
    same('each still asks the network', W.asked.length, 4);
    await W.pass(300000);
    same('a file with no copy goes on waiting', [x.at, x.error], [null, null]);
    /* a minute later the network is waited for again */
    const d = W.ask('runtime/dc.js');
    await W.pass(3000);
    same('a minute later the network is waited for again', d.at, null);
    await W.pass(4000);
    same('and then not', d.at, 6000);
    /* the network comes back: its first answer ends the minute */
    net = (u) => answer('two');
    const e = W.ask('project/tp-sound-g1.js');
    await W.pass(5);
    net = never;
    const f = W.ask('runtime/dc.js');
    await W.pass(100);
    same('the first answer of the network ends the minute', [P.kept()['project/tp-sound-g1.js'], f.at], ['two', null]);
  }
  /* …also where the page is all that is asked for (the phone has the rest): the site is asked whether it is there */
  {
    let head = never;
    const P = await visited('one'), W = worker(P, never, () => head()), nav = { mode: 'navigate' }, a = W.ask('', nav);
    await W.pass(6100);
    const b = W.ask('', nav); await W.pass(5);
    same('for the minute after that a page is answered at once too, and each time the site is asked whether it is there', [a.at, b.at, b.text, W.heads], [6000, 0, 'start one', [' no-store', ' no-store']]);
    head = () => answer('two');
    W.ask('', nav); await W.pass(5);
    const c = W.ask('', nav); await W.pass(5900);
    same('…and its answer ends the minute', c.at, null);
    await W.pass(200);
    same('…though the page still does not come', [c.at, c.text], [6000, 'start one']);
  }
  /* an answer that comes after its copy has answered; a request that fails after it */
  {
    let give, fail;
    const P = await visited('one'), W = worker(P, (u) => (/dc\.js/.test(u) ? new Promise((ok) => { give = ok; }) : new Promise((ok, no) => { fail = no; })));
    const a = W.ask('runtime/dc.js'), b = W.ask('project/tp-sound-g1.js');
    await W.pass(20000);
    same('the copies have answered', [a.text, b.text], ['runtime/dc.js one', 'project/tp-sound-g1.js one']);
    give(answer('two')); fail(new TypeError('Failed to fetch'));
    await W.pass(10);
    same('an answer that comes late is kept for the next visit, the copy given stays the answer', [P.kept()['runtime/dc.js'], a.text, P.kept()['project/tp-sound-g1.js']], ['two', 'runtime/dc.js one', 'project/tp-sound-g1.js one']);
    const waits = await Promise.race([Promise.all(W.waits).then(() => 'ended'), settle().then(() => 'waiting')]);
    same('and the worker is kept alive until then', [waits, W.waits.length], ['ended', 2]);
  }
  /* a big answer that comes slowly is not cut: the limit is for it to begin */
  {
    let more;
    const body = new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('half ')); more = () => { c.enqueue(new TextEncoder().encode('and half')); c.close(); }; } });
    const P = await visited('one'), W = worker(P, () => answer(body)), a = W.ask('project/tp-sound-g1.js');
    await W.pass(20000);
    more();
    await W.pass(10);
    same('a big file that comes slowly', [a.text, a.mark, P.kept()['project/tp-sound-g1.js']], ['half and half', false, 'half and half']);
  }
  /* a page is given once it has come whole */
  {
    const nav = { mode: 'navigate' }, sent = [];
    const half = () => {
      let c;
      const r = answer(new ReadableStream({ start(x) { c = x; c.enqueue(new TextEncoder().encode('half ')); } }));
      sent.push({ more: () => { c.enqueue(new TextEncoder().encode('and half')); c.close(); }, breaks: () => c.error(new TypeError('network error')) });
      return r;
    };
    const P = await visited('one'), W = worker(P, half), a = W.ask('', nav);
    await W.pass(3000);
    const early = a.at;
    sent[0].more();
    await W.pass(10);
    same('a page is given once all of it has come, and is kept', [early, a.at, a.text, a.mark, P.kept()[''], P.kept()['index.html']], [null, 3000, 'half and half', false, 'half and half', 'half and half']);
    const b = W.ask('index.html', nav);
    await W.pass(1000);
    sent[1].breaks();
    await W.pass(10);
    same('for one that breaks off halfway its copy answers, at once', [b.at, b.text, b.mark], [1000, 'half and half', true]);
    const c = W.ask('?utm=x', nav);
    await W.pass(5900);
    const six = c.at;
    await W.pass(200);
    same('for one that goes silent halfway, after six seconds', [six, c.at, c.text, c.mark], [null, 6000, 'half and half', true]);
    sent[2].more();
    await W.pass(10);
    /* one that has not come by then is kept as it does, for the next visit: the line may be as slow again */
    const late = async (cold) => {
      const S = await visited('one'), out = [], L = worker(S, () => new Promise((r) => out.push(r))), h = L.ask('', { mode: 'navigate', cold });
      await L.pass(8000);
      out.forEach((r) => r(answer('start two')));
      await L.pass(10);
      return [h.at, h.text, S.kept()[''], S.kept()['index.html'], out.length];
    };
    same('a page that comes late is kept for the next visit', await late(false), [6000, 'start one', 'start two', 'start two', 1]);
    same('…and where the browser let go of its request as the copy answered: it is asked for once more', await late(true), [6000, 'start one', 'start two', 'start two', 2]);
    /* …to which the site may answer that it is in trouble, or send the browser elsewhere: that is no page to keep */
    const poor = async (o) => { const S = await visited('one'), out = [], L = worker(S, () => (out.push(1), out.length > 1 ? answer('start two', o) : new Promise(() => {}))); L.ask('', { mode: 'navigate', cold: true }); await L.pass(8000); return [S.kept()[''], out.length]; };
    same('…and kept only if it is a good answer', [await poor(), await poor({ status: 503 })], [['start two', 2], ['start one', 2]]);
    const cold = { mode: 'navigate', cold: true };
    /* …also where a part of the page had come when the browser let go of it */
    { let part; const S = await visited('one'), L = worker(S, () => (part ? answer('start two') : answer(new ReadableStream({ start(c) { part = c; c.enqueue(new TextEncoder().encode('half ')); } })))), j = L.ask('', nav);
      await L.pass(6000); part.error(new TypeError('Failed to fetch')); await L.pass(10);
      same('…also where a part of it had come', [j.at, j.text, L.asked.length, S.kept()['']], [6000, 'start one', 2, 'start two']); }
    /* …the worker is kept alive until it has come and is written, and the answer ends the quiet minute, as any other
       does */
    { let come, held = []; const S = await visited('one'), L = worker(S, (u) => (/dc\.js/.test(u) || L.asked.length < 2 ? never() : new Promise((ok) => { come = () => ok(answer('start two')); })));
      const alive = () => Promise.race([Promise.all(L.waits).then(() => 'ended'), settle().then(() => 'waiting')]);
      L.ask('', cold); await L.pass(8000); const before = await alive(), quiet = L.ask('runtime/dc.js'); await L.pass(10);
      /* (from here on the phone writes only once it is let to) */
      const open = S.caches.open;
      S.caches.open = async (n) => { const c = await open(n), put = c.put; c.put = async (r, res) => { if (held) await new Promise((ok) => held.push(ok)); return put(r, res); }; return c; };
      come(); await L.pass(10); L.waits.length = 2; const writing = [await alive(), S.kept()['']], due = held; held = null; due.forEach((ok) => ok()); await L.pass(10);
      const after = await alive(), ended = L.ask('runtime/dc.js'); await L.pass(1000);
      same('…the worker is kept alive until it has come and is written', [before, writing, after, S.kept()['']], ['waiting', ['waiting', 'start one'], 'ended', 'start two']);
      same('…and it ends the quiet minute', [quiet.at, ended.at], [0, null]); }
    /* …and it is let go of when a page is asked for anew, not for another file (the browser has the second of two
       requests for one address wait for the first); a browser that cannot let go of a request asks for it all the same */
    { const S = await visited('one'), L = worker(S, never); L.ask('', cold); await L.pass(8000); L.ask('runtime/dc.js'); await L.pass(10); const before = L.gone.length; L.ask('', nav); await L.pass(10);
      same('…and is let go of when a page is asked for anew', [L.asked.map((u) => u.slice(SITE.length)), before, L.gone], [['', '', 'runtime/dc.js', ''], 0, [SITE]]);
      const O = await visited('one'), B = worker(O, never); B.ask('', cold); B.ask('', cold); await B.pass(8000); const two = B.asked.length; B.ask('', nav); await B.pass(10);
      same('…of two pages open, both', [two, B.asked.length, B.gone], [4, 5, [SITE, SITE]]);
      const T = await visited('one'), M = worker(T, () => (M.asked.length < 2 ? never() : answer('start two'))); delete M.self.AbortController; M.ask('', cold); await M.pass(8000);
      same('…with no AbortController too', [T.kept()[''], M.asked.length], ['start two', 2]); }
    /* …not where its copy answered because the request failed: there is no line to ask on */
    const N = worker(await visited('one'), down), i = N.ask('', nav);
    await N.pass(20000);
    same('without a connection a page is asked for once', [i.at, i.text, N.asked.length], [0, 'start one', 1]);
    /* with no copy there is only the network */
    const V = worker(phone(), half), d = V.ask('', nav), e = V.ask('index.html', nav);
    await V.pass(20000);
    const both = [d.at, e.at];
    sent[3].more(); sent[4].breaks();
    await V.pass(10);
    same('with no copy a page is waited for, and one that breaks off fails as it would', [both, d.text, e.text, e.error], [[null, null], 'half and half', null, 'network error']);
    /* (a page sent elsewhere: the browser is told so by an answer with nothing in it, not even a status) */
    const elsewhere = Object.defineProperty(Response.error(), 'type', { value: 'opaqueredirect' });
    const F = worker(await visited('one'), () => elsewhere), f = F.ask('', nav);
    const G = worker(await visited('one'), () => answer('gone', { status: 404 })), g = G.ask('voces/voces.html', nav);
    await F.pass(10); await G.pass(10);
    same('a page sent elsewhere, or that the site has not got, is given as it is', [f.text, f.mark, g.text, g.mark], ['', false, 'gone', false]);
  }
  /* a full phone; a browser closed after any step of the writing; an answer that ends in the middle */
  {
    const P = await visited('one'); P.full = true;
    const W = worker(P, () => answer('two')), got = FILES.map((f) => W.ask(f.replace('v=1', 'v=2')));
    await W.pass(10);
    same('on a full phone the network still answers', got.map((g) => g.text), FILES.map(() => 'two'));
    same('and every file keeps the copy it had', [names(P), Object.values(P.kept()).every((t) => / one$/.test(t))], [ALL, true]);
  }
  let kills = 0;
  for (let steps = 0; steps < 40; steps++) {
    const P = await visited('one'); P.steps = steps;
    const W = worker(P, () => answer('two'));
    FILES.forEach((f) => W.ask(f.replace('v=1', 'v=2')));
    await W.pass(10);
    if (!P.killed) break;
    kills++;
    same('closed after ' + steps + ' steps of the writing, every file has a copy', names(P), ALL);
    P.killed = false; P.steps = Infinity;
    const off = worker(P, down), a = off.ask('', { mode: 'navigate' }), b = off.ask('project/tp-course.js?v=2');
    await off.pass(10);
    same('and the app opens without a connection', [/^(start one|two)$/.test(a.text), /( one|^two)$/.test(b.text)], [true, true]);
  }
  if (kills < 6) bad('only ' + kills + ' steps of the writing were tried');
  {
    const P = await visited('one');
    const W = worker(P, () => {
      let k = 0;
      return answer(new ReadableStream({ pull(c) { if (k++) throw new TypeError('network error'); c.enqueue(new TextEncoder().encode('ha')); } }));
    });
    FILES.forEach((f) => W.ask(f.replace('v=1', 'v=2')));
    await W.pass(10);
    same('an answer that ends in the middle leaves the copy each file had', [names(P), Object.values(P.kept()).every((t) => / one$/.test(t))], [ALL, true]);
  }
  /* an ordinary day: nothing new on the site, then something new day after day (the addresses the same) */
  {
    const text = (u, v) => (bare(u).slice(SITE.length).replace(/^(index\.html)?$/, 'start')) + ' ' + v;
    const day = async (P, v, o) => { const W = worker(P, (u) => answer(text(u, v), o)); P.writes = 0; FILES.forEach((f) => W.ask(f, f === '' ? { mode: 'navigate' } : null)); await W.pass(10); return [P.writes, P.count(), Object.values(P.kept()).every((t) => t.endsWith(' ' + v))]; };
    const P = await visited('one'), n = P.count();
    read = 0;
    same('with nothing new on the site a visit writes nothing', await day(P, 'one'), [0, n, true]);
    same('…nor reads what has not changed', read, 0);
    const rows = []; for (const v of ['two', 'three', 'three', 'four']) rows.push(await day(P, v));
    same('each day that brings something new writes each file once and leaves one copy of it', rows, [[n, n, true], [n, n, true], [0, n, true], [n, n, true]]);
    /* (the start page, asked for under both of its addresses, twice) */
    same('where the site does not say what a file is, it is written each time', await day(P, 'four', { bare: true }), [n + 2, n, true]);
    /* the browser closed after each step of such a day, and of the one after it, with two pages open at once */
    for (const pages of [1, 2]) for (let steps = 0, on = true; on && steps < 400; steps++) {
      const Q = await visited('one'); await day(Q, 'two'); Q.steps = steps;
      const W = worker(Q, (u) => answer(text(u, W.asked.length > FILES.length ? 'four' : 'three')));
      for (let i = 0; i < pages; i++) FILES.forEach((f) => W.ask(f, f === '' ? { mode: 'navigate' } : null));
      await W.pass(10);
      on = Q.killed;
      if (on) kills++;
      same((pages > 1 ? 'two pages open at once, ' : '') + 'closed after ' + steps + ' steps of an ordinary day, every file has a copy', names(Q), ALL);
      if (!on) same('and in the end one', [Q.count(), Object.values(Q.kept()).every((t) => / (three|four)$/.test(t))], [n, true]);
      Q.killed = false; Q.steps = Infinity;
      if (on) same('which the next day finds, and leaves one', await day(Q, 'five'), [n, n, true]);
    }
  }
  /* a file under both of its addresses, closed before the older copy had gone: that one goes at the next visit, though
     the site has nothing new; whichever of them is the older */
  for (const first of [true, false]) {
    const P = await visited('one'), l = P.store['mborevi-rape-1'], c = l.find((x) => /tp-sound-g1/.test(x.url)), n = P.count();
    const other = { url: first ? c.url + '?next' : c.url, text: 'project/tp-sound-g1.js zero', headers: { etag: 'zero' } };
    if (!first) c.url += '?next';
    l.push(other);
    const W = worker(P, (u) => answer('project/tp-sound-g1.js one'));
    P.writes = 0;
    W.ask('project/tp-sound-g1.js'); await W.pass(10);
    same('a second copy of a file, older, goes at the next visit' + (first ? '' : ', under the file\'s own address too'), [P.count(), P.kept()['project/tp-sound-g1.js'], P.writes], [n, 'project/tp-sound-g1.js one', 0]);
  }
  /* a file under both of its addresses (closed before the older copy had gone), on a phone with no room to spare: the
     new version takes the place of the one, and then the other goes */
  {
    const P = await visited('one'), l = P.store['mborevi-rape-1'], c = l.find((x) => /tp-course/.test(x.url));
    l.push(Object.assign({}, c, { url: c.url + '&next', text: 'project/tp-course.js two', headers: { etag: 'two' } }));
    P.room = P.used();
    const W = worker(P, () => answer('project/tp-course.js six')), n = P.count();
    P.writes = 0;
    W.ask('project/tp-course.js?v=1'); await W.pass(10);
    same('a file under both of its addresses has one copy after the next visit, the new one, and nothing else gave way to it', [P.count(), P.kept()['project/tp-course.js?v=1'], P.writes], [n - 1, 'project/tp-course.js six', 1]);
  }
  /* a phone with no room for every file: a file with no copy (its answer comes, and finds no room), and a grade's
     voices */
  {
    const VOICES = ['project/tp-sound-pre.js', 'project/tp-sound-g1.js', 'project/tp-sound-g2.js'], big = { 'project/tp-sound-pre.js': 60, 'project/tp-sound-g1.js': 90, 'project/tp-sound-g2.js': 120 };
    const text = (u) => (bare(u).slice(SITE.length).replace(/^(index\.html)?$/, 'start') + ' ').padEnd(big[bare(u).slice(SITE.length)] || 50, 'x');
    const full = async (lost, room) => {
      const P = phone(), W = worker(P, (u) => answer(text(u)));
      await W.fire('activate');
      FILES.concat(VOICES).forEach((f) => W.ask(f));
      await W.pass(10);
      P.store['mborevi-rape-1'] = P.store['mborevi-rape-1'].filter((x) => !lost.some((f) => bare(x.url) === SITE + f));
      P.room = P.used() + room;
      return P;
    };
    const keeps = (P) => [VOICES.filter((f) => names(P).includes(f)).map((f) => /-(\w+)\.js/.exec(f)[1]).join(), P.marked()];
    const come = async (P, files, net) => { const W = worker(P, net || ((u) => answer(text(u)))); await W.fire('message', { data: { keep: files } }); await W.pass(10); return files.filter((f) => names(P).includes(f)); };
    const APP = ['runtime/dc.js', 'project/tp-course.js'];
    let P = await full(APP, 10);
    same('a file with no copy takes the place of the biggest voice kept, and the next one what that leaves', [await come(P, APP), keeps(P)], [APP, ['pre,g1', true]]);
    P = await full(APP, 0);
    const four = APP.concat('project/new.js', 'project/new2.js');
    same('…and then the next voice, when that was not enough', [await come(P, four), keeps(P)], [four, ['pre', true]]);
    /* the voice of a grade that has none there (a child who goes up a grade, or plays there now): in the place of the
       others, the biggest first; or, where even that is not enough, of none */
    P = await full(['project/tp-sound-g1.js'], 10);
    same('the voice of a grade that has none takes the place of the biggest of the others', [await come(P, ['project/tp-sound-g1.js']), keeps(P), P.count()], [['project/tp-sound-g1.js'], ['pre,g1', true], FILES.length + 1]);
    P = await full(['project/tp-sound-g2.js'], 0); let was = JSON.stringify(P.kept());
    big['project/tp-sound-g2.js'] = 160;
    same('…or of none, where all of them would not be enough', [await come(P, ['project/tp-sound-g2.js']), JSON.stringify(P.kept())], [[], was]);
    big['project/tp-sound-g2.js'] = 120;
    /* a new version of a voice, on a phone with no room for both: in the place of the one before, and no other's */
    const later = (more) => (u) => answer(text(u) + (VOICES.includes(bare(u).slice(SITE.length)) ? 'z'.repeat(more) : ''));
    const spoken = (P) => VOICES.filter((f) => /z$/.test(P.kept()[f] || '')).map((f) => /-(\w+)\.js/.exec(f)[1]).join();
    for (const next of [false, true]) {
      P = await full([], 10);
      if (next) P.store['mborevi-rape-1'].forEach((x) => { if (VOICES.includes(x.url.slice(SITE.length))) x.url += '?next'; });
      W = worker(P, later(5)); W.ask('project/tp-sound-g1.js?v=2'); await W.pass(10);
      P.store['mborevi-rape-1'].forEach((x) => { x.url = x.url.replace('?v=2', ''); });
      same('a new version of a voice is written in the place of the one before' + (next ? ', beside its own address too' : ''), [spoken(P), keeps(P), P.count()], ['g1', ['pre,g1,g2', true], FILES.length + 2]);
    }
    for (const pages of [1, 2]) {
      P = await full([], 10); was = JSON.stringify(P.kept());
      W = worker(P, later(11)); for (let i = 0; i < pages; i++) W.ask('project/tp-sound-g1.js');
      await W.pass(10);
      same('…or, where that place is too small for it, not at all: the one before comes back' + (pages > 1 ? ', and another child\'s voice is not taken for it either as a second page asks for it' : ''), JSON.stringify(P.kept()), was);
    }
    /* …the browser closed after any step of that: nothing but that voice may be missing, and the next visit brings
       it */
    let steps = 0, without = 0;
    for (let on = true; on && steps < 60; steps++) {
      P = await full([], 10); P.steps = steps;
      W = worker(P, later(5)); W.ask('project/tp-sound-g1.js'); await W.pass(10);
      on = P.killed; P.killed = false; P.steps = Infinity;
      if (!names(P).includes('project/tp-sound-g1.js')) without++;
      same('a new version of a voice, closed after ' + steps + ' steps: every other file has its copy', FILES.concat(VOICES).filter((f) => !names(P).includes(bare(f)) && !/g1/.test(f)), []);
      await come(P, ['project/tp-sound-g1.js'], later(5)); W = worker(P, later(5)); W.ask('project/tp-sound-g1.js'); await W.pass(10);
      same('…and the next visit has it', [spoken(P), keeps(P), P.count()], ['g1', ['pre,g1,g2', true], FILES.length + 2]);
    }
    if (steps < 5 || !without) bad('only ' + steps + ' steps of a voice\'s new version were tried, ' + without + ' of them without it');
    kills += steps;
    /* the letters' files: before any voice, and in nobody's place but the listening page's */
    big['runtime/fonts/a.woff2'] = 40; big['runtime/fonts/b.woff2'] = 15;
    const LETTERS = ['runtime/fonts/a.woff2', 'runtime/fonts/b.woff2'], drawn = (P) => LETTERS.filter((f) => names(P).includes(f)).map((f) => f.slice(14, 15)).join();
    const lettered = async (lost, room) => { const P = await full(lost, Infinity); await come(P, LETTERS); P.room = P.used() + room; return P; };
    P = await lettered([APP[0]], 10);
    P.writes = 0;
    same('the letters\' files give way before any voice, and no more of them than it takes', [await come(P, [APP[0]]), keeps(P), drawn(P), P.writes], [[APP[0]], ['pre,g1,g2', true], 'b', 1]);
    P = await lettered([APP[0]], 0);
    same('…all of them, when that is what it takes', [await come(P, [APP[0]]), keeps(P), drawn(P)], [[APP[0]], ['pre,g1,g2', true], '']);
    big['project/tp-pics.js'] = 100;
    P = await lettered([], 0);
    same('…then a voice, and those that have room after all come back', [await come(P, ['project/tp-pics.js']), keeps(P), drawn(P)], [['project/tp-pics.js'], ['pre,g1', true], 'a,b']);
    P = await full([], 5); was = JSON.stringify(P.kept());
    same('they take no voice\'s place', [await come(P, LETTERS), JSON.stringify(P.kept())], [[], was]);
    P = await lettered(['project/tp-sound-g1.js'], 40);
    same('…and give way to a voice', [await come(P, ['project/tp-sound-g1.js']), keeps(P), drawn(P)], [['project/tp-sound-g1.js'], ['pre,g1,g2', true], '']);
    P = await lettered([], 10);
    W = worker(P, later(60)); W.ask('project/tp-sound-g1.js'); await W.pass(10);
    same('…to a new version of one too, where the place of the one before is too small', [spoken(P), keeps(P), drawn(P)], ['g1', ['pre,g1,g2', true], '']);
    /* …a voice that has no room even so: what went for it is back before a letters' file the phone lacks, asked for in
       the same visit, is written where it was */
    P = await full(['project/tp-sound-g2.js'], Infinity); await come(P, [LETTERS[1]]); P.room = P.used() + 5; big['project/tp-sound-g2.js'] = 260;
    same('what went for nothing is back before a letters\' file takes its place', [await come(P, ['project/tp-sound-g2.js', LETTERS[0]]), keeps(P), drawn(P)], [[], ['pre,g1', true], 'b']);
    big['project/tp-sound-g2.js'] = 120;
    /* the listening page, which a grown-up may open with the child's phone: its files take nobody's place, and give way
       to a voice and to the app's files (its clips, the biggest there is, before any voice) */
    big['voces/clips.json'] = 200; big['voces/voces.html'] = 40;
    const PAGE = ['voces/voces.html', 'voces/clips.json'], heard = (P) => PAGE.filter((f) => names(P).includes(f)).length;
    P = await full([], 60);
    same('the listening page takes no voice\'s place', [await come(P, PAGE), keeps(P)], [[PAGE[0]], ['pre,g1,g2', true]]);
    const listened = async (lost, room) => { const P = await full(lost, Infinity); await come(P, PAGE); P.room = P.used() + room; return P; };
    P = await listened(['project/tp-sound-g1.js'], 10);
    same('…it gives way to a voice', [await come(P, ['project/tp-sound-g1.js']), keeps(P), heard(P)], [['project/tp-sound-g1.js'], ['pre,g1,g2', true], 1]);
    P = await listened(APP, 10);
    same('…and to the app\'s files, before any voice does', [await come(P, APP), keeps(P), heard(P)], [APP, ['pre,g1,g2', true], 1]);
    P = await listened(APP.concat('project/tp-sound-g2.js'), 0);
    same('…its last file too', [await come(P, APP.concat('project/tp-sound-g2.js')), keeps(P), heard(P)], [APP.concat('project/tp-sound-g2.js'), ['pre,g1,g2', true], 0]);
    /* a new version of the app's files, on a phone with room for one more of them: each is written beside the one it
       had, which makes room for the next, and nothing gives way; the page may have handed its list over to the same
       worker before */
    const OWN = FILES.filter((f) => !VOICES.includes(f)), newer = (u) => answer(text(u) + (VOICES.includes(bare(u).slice(SITE.length)) ? '' : 'y'));
    const old = () => Object.entries(P.kept()).filter(([u, t]) => !VOICES.includes(u) && !t.endsWith('y')).map(([u]) => u);
    for (const handed of [false, true]) {
      P = await full([], 55); W = worker(P, newer);
      if (handed) { await W.fire('message', { data: { keep: OWN.concat(VOICES) } }); await W.pass(10); }
      P.writes = 0;
      OWN.forEach((f) => W.ask(f)); await W.pass(10);
      same('with room for one file more the app\'s files are all renewed, and nothing else is touched' + (handed ? ', the list handed over before' : ''), [old(), P.count(), keeps(P), P.writes], [[], OWN.length + 3, ['pre,g1,g2', true], OWN.length]);
    }
    /* …with no room beside: in a voice's, which comes back once they are all written (another child's, whom the page
       does not ask for: nobody else would bring it), and is written once for it, not after each file */
    P = await full([], 10); P.writes = 0;
    W = worker(P, newer); OWN.concat('project/tp-sound-pre.js').forEach((f) => W.ask(f)); await W.pass(10);
    same('the app\'s files are all of one version, and the voice that gave way to them is back', [old(), P.count(), keeps(P)], [[], OWN.length + 3, ['pre,g1,g2', true]]);
    same('…written once, beside what tries the room', P.writes, OWN.length + 2);
    same('…with its tag and its length, as it was: at the next visit it is not written again, and its size tells which goes first', P.store['mborevi-rape-1'].filter((x) => /tp-sound/.test(x.url)).map((x) => [x.headers.etag === 'W/"' + x.text + '"', x.headers['content-length'] === String(x.text.length)]), [[true, true], [true, true], [true, true]]);
    P = await full([], 10);
    W = worker(P, newer); OWN.forEach((f) => W.ask(f)); await Promise.all(W.waits);
    same('…and the browser is asked to wait until it is', keeps(P), ['pre,g1,g2', true]);
    /* …and before the letters' files, which a deploy renews too, where the new versions are bigger */
    P = await lettered(['project/tp-sound-g2.js'], 10);
    W = worker(P, (u) => answer(text(u) + (VOICES.includes(bare(u).slice(SITE.length)) ? '' : 'y'.repeat(10)))); OWN.concat(LETTERS).forEach((f) => W.ask(f)); await W.pass(10);
    same('a deploy that needs more room than there is costs a letters\' file, not another child\'s voice', [old().filter((f) => !LETTERS.includes(f)), keeps(P), drawn(P)], [[], ['pre,g1', true], 'b']);
    /* …all that gave way is back before one of them is written, also where that is two voices */
    big['project/tp-pics.js'] = 190;
    P = await full([], Infinity); await come(P, ['project/tp-pics.js', LETTERS[1]]); P.room = P.used() + 10;
    W = worker(P, (u) => answer(text(u) + 'y'.repeat(LETTERS.includes(bare(u).slice(SITE.length)) ? 10 : 1))); ['project/tp-pics.js', LETTERS[1]].forEach((f) => W.ask(f)); await W.pass(10);
    same('two voices that gave way to one file are both back before a letters\' file is renewed', [/y$/.test(P.kept()['project/tp-pics.js']), keeps(P), drawn(P)], [true, ['pre,g1,g2', true], 'b']);
    big['project/tp-pics.js'] = 100;
    /* …nor before the listening page's, open beside the app as it renews itself */
    P = await full([], Infinity); await come(P, [PAGE[0]]); P.room = P.used() + 10;
    W = worker(P, (u) => answer(text(u) + (VOICES.includes(bare(u).slice(SITE.length)) ? '' : 'yyy'))); OWN.concat(PAGE[0]).forEach((f) => W.ask(f)); await W.pass(10);
    same('…or a file of the listening page', [old(), keeps(P), heard(P)], [[], ['pre,g1,g2', true], 0]);
    /* …and what gave way to one file, and then to the next, is all of it back */
    P = await lettered([], Infinity); await come(P, ['project/tp-pics.js']); P.room = P.used() + 10;
    W = worker(P, newer); ['runtime/dc.js', 'project/tp-pics.js'].forEach((f) => W.ask(f)); await W.pass(10);
    same('the letters gave way to one file and a voice to the next: both are back', [['runtime/dc.js', 'project/tp-pics.js'].filter((f) => old().includes(f)), keeps(P), drawn(P)], [[], ['pre,g1,g2', true], 'a,b']);
    /* (the voice in play, the biggest one there, went for the first of them; its own new version, a much smaller one,
       is written then: the older one does not come back over it, though there is room) */
    const renewed = (u) => answer(VOICES.includes(bare(u).slice(SITE.length)) ? 'short z' : text(u) + 'y');
    for (const next of ['', '?next']) {
      P = await full([], 20); P.store['mborevi-rape-1'].forEach((x) => { if (/sound-g2/.test(x.url)) x.url += next; });
      W = worker(P, renewed); OWN.concat('project/tp-sound-g2.js').forEach((f) => W.ask(f)); await W.pass(10);
      same('a voice that gave way and has its new version by then stays the new one' + (next && ', the older one beside its own address too'), [old(), P.count(), keeps(P), spoken(P)], [[], OWN.length + 3, ['pre,g1,g2', true], 'g2']);
    }
    /* …which it does not find where the new versions are bigger: then when it is asked for again and there is room */
    P = await full([], 10);
    const bigger = (u) => answer(text(u) + (VOICES.includes(bare(u).slice(SITE.length)) ? '' : 'y'.repeat(30)));
    W = worker(P, bigger); OWN.forEach((f) => W.ask(f)); await W.pass(10);
    same('a voice there is no room for in the end stays away', [old(), P.count(), keeps(P)], [[], OWN.length + 2, ['pre,g1', true]]);
    P.room += 120;
    W = worker(P, bigger); OWN.concat(VOICES).forEach((f) => W.ask(f)); await W.pass(10);
    same('…until it is asked for and there is', [old(), P.count(), keeps(P)], [[], OWN.length + 3, ['pre,g1,g2', true]]);
    P = await full([], 10);
    P.store['mborevi-rape-1'] = P.store['mborevi-rape-1'].filter((x) => !VOICES.includes(bare(x.url).slice(SITE.length)));
    P.room = P.used() + 10; was = JSON.stringify(P.kept());
    W = worker(P, newer); OWN.forEach((f) => W.ask(f)); await W.pass(10);
    same('…and with nothing left that gives way to it, a new version there is no room for leaves every copy where it was', JSON.stringify(P.kept()), was);
    P = await full(APP, 10);
    same('a line that is down is no lack of room', [await come(P, APP, down), keeps(P)], [[], ['pre,g1,g2', true]]);
    P = await full(APP, 10);
    let sent = 0;
    const broken = (u) => answer(new ReadableStream({ pull(c) { if (!sent++) { c.enqueue(new TextEncoder().encode('half')); return; } c.error(new TypeError('network error')); } }));
    same('nor is an answer that ends in the middle', [await come(P, [APP[0]], broken), keeps(P)], [[], ['pre,g1,g2', true]]);
    /* a phone where nothing at all is written: almost out of space, where letting go helps nothing, or filled to its
       brim by several writes at once, where it does (the one cannot be told from the other) */
    P = await full([], 10); P.frozen = true;
    was = JSON.stringify(P.kept());
    W = worker(P, newer); FILES.concat(VOICES, 'project/New.dc.html').forEach((f) => W.ask(f)); await W.pass(10);
    same('a phone where nothing is written keeps every copy it had when the site has something new, its voices too', JSON.stringify(P.kept()), was);
    for (const lost of [['project/Map.dc.html'], ['runtime/fonts/a.woff2']]) {
      P = await full(lost, -5); was = JSON.stringify(P.kept());
      same('…and for want of ' + lost + ' too', [await come(P, lost), JSON.stringify(P.kept())], [[], was]);
    }
    for (const lost of [['project/tp-course.js'], ['runtime/dc.js'], ['', 'index.html'], ['runtime/vendor/react.production.min.js'], ['project/App.dc.html'], ['project/Main.dc.html'], ['project/Map.dc.html', 'project/tp-sky.js']]) {
      P = await full(lost, -5);
      same('but a file the app does not start without takes a voice\'s place: ' + lost, [(await come(P, lost), await come(P, lost)), keeps(P)], [lost, ['pre,g1', true]]);
    }
    P = await full(['project/tp-course.js'], -5); await come(P, ['project/tp-course.js?v=7']);
    same('…whatever its ?v=', [names(P).includes('project/tp-course.js'), keeps(P)], [true, ['pre,g1', true]]);
    P = await full(['index.html'], -5); was = JSON.stringify(P.kept());
    same('(not the start page kept under its other address)', [await come(P, ['index.html']), JSON.stringify(P.kept())], [[], was]);
    P = await full(['runtime/dc.js'], -5); P.store['mborevi-rape-0'] = [{ url: SITE + 'runtime/dc.js', text: 'older', headers: {} }];
    same('(nor one kept under an earlier name)', [await come(P, ['runtime/dc.js']), keeps(P), Object.keys(P.store)], [['runtime/dc.js'], ['pre,g1,g2', true], ['mborevi-rape-1', 'mborevi-rape-0']]);
    /* …and, with no voice left, a screen's, the biggest first; not that of the path, nor the worker's mark */
    big['project/Say.dc.html'] = 70; big['project/Main.dc.html'] = 80; big['project/Pick.dc.html'] = 60;
    const SCREENS = ['project/Main.dc.html', 'project/Pick.dc.html', 'project/Map.dc.html', 'project/Say.dc.html'], shown = (P) => SCREENS.filter((f) => names(P).includes(f)).map((f) => /(\w+)\.dc/.exec(f)[1]).join();
    const screens = async (lost, room) => { const P = await full(lost.concat(VOICES), Infinity); await come(P, SCREENS); P.room = P.used() + room; return P; };
    for (const room of [10, -5]) {
      P = await screens([], room);
      same('a file the app does not start without takes a screen\'s place where no voice is left' + (room < 0 ? ', on a phone filled to its brim too' : ''), [await come(P, ['project/tp-pics.js']), shown(P), P.marked(), names(P).length], [['project/tp-pics.js'], 'Main,Map', true, 7]);
    }
    big['project/tp-sound-pre.js'] = 65; big['project/tp-pics.js'] = 110;
    P = await full(VOICES, Infinity); await come(P, SCREENS.concat('runtime/fonts/a.woff2', 'project/tp-sound-pre.js')); P.room = P.used();
    same('…and what comes back first is what is worth the most: a voice before the letters\' files', [await come(P, ['project/tp-pics.js']), shown(P), keeps(P), drawn(P)], [['project/tp-pics.js'], 'Main,Pick,Map', ['pre', true], '']);
    big['project/tp-sound-pre.js'] = 60; big['project/tp-pics.js'] = 100;
    P = await screens([], 10); was = JSON.stringify(P.kept());
    same('…a screen, or a voice, does not', [await come(P, ['project/Order.dc.html', 'project/tp-sound-g1.js']), JSON.stringify(P.kept())], [[], was]);
    W = worker(P, newer); OWN.forEach((f) => W.ask(f)); await W.pass(10);
    same('…nor does a new version of such a file', JSON.stringify(P.kept()), was);
    P = await full(APP, 10); P.frozen = true;
    same('on a phone almost out of space that costs its voices, no use to an app that does not start', [await come(P, APP), keeps(P), names(P).length], [[], ['', true], FILES.length - 3]);
    P.frozen = false; P.room = Infinity;
    same('…and with room again it gets what it lacks', [await come(P, APP.concat(VOICES)), keeps(P)], [APP.concat(VOICES), ['pre,g1,g2', true]]);
    /* a first visit there is no room for: the files handed over come all at once, in this order or the other */
    for (const turned of [false, true]) for (let less = 5; less < 200; less += 15) {
      P = phone(); W = worker(P, (u) => answer(text(u)));
      await W.fire('activate');
      const list = FILES.concat(VOICES, 'project/Map.dc.html', 'project/App.dc.html').filter((f, i, l) => l.indexOf(f) === i), sum = list.reduce((n, f) => n + text(SITE + f).length, 0);
      if (turned) list.reverse();
      P.room = sum - less;
      await W.fire('message', { data: { keep: list } }); await W.pass(10);
      const none = list.filter((f) => !names(P).includes(bare(f)) && !VOICES.includes(f));
      if (none.length || !P.marked() || P.used() > P.room || (less < 60 && keeps(P)[0].split(',').length < 2)) bad('a first visit with room for ' + less + ' letters less than it has' + (turned ? ', turned' : '') + ': without ' + JSON.stringify(none) + ', voices ' + keeps(P)[0] + ', ' + (P.room - P.used()) + ' left');
      checks++;
    }
  }
  /* a Cache Storage that answers nothing (no browser seen doing it): with a connection the site opens all the same */
  {
    const P = await visited('one');
    P.caches = Object.assign({}, P.caches, { open: never });
    const W = worker(P, () => answer('two')), got = FILES.map((f) => W.ask(f, f === '' ? { mode: 'navigate' } : null));
    await W.pass(10);
    same('when the phone\'s Cache Storage answers nothing, the network does', got.map((g) => [g.text, g.at]), FILES.map(() => ['two', 0]));
  }
  /* the same file asked for twice at once, under two ?v= */
  {
    const P = await visited('one'), W = worker(P, (u) => answer(u.split('v=')[1]));
    W.ask('project/tp-course.js?v=2'); W.ask('project/tp-course.js?v=3');
    await W.pass(10);
    const l = Object.keys(P.kept()).filter((u) => /tp-course/.test(u));
    checks++; if (!l.length || l.includes('project/tp-course.js?v=1')) bad('two requests for one file at once leave ' + JSON.stringify(l));
  }
  /* the page of which only a part has come: its first script and its last, and a clock */
  {
    const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    const first = /^[\s\S]*?<script\b[^>]*>([\s\S]*?)<\/script>/.exec(page)[1], last = /<script>([^<]*)<\/script>\s*<\/body>\s*<\/html>\s*$/.exec(page)[1];
    let now = 1e12;
    /* a page open for so many seconds: at which of them it asks to be loaded again (line: from which second on the
       phone says it has a connection) */
    const open = (whole, secs, kept, line) => {
      const all = new Map(), out = [], from = now;
      const ctx = { window: {}, navigator: { get onLine() { return now - from >= (line || 0) * 1000; } }, Date: { now: () => now }, sessionStorage: kept, location: { reload: () => out.push((now - from) / 1000) },
        setInterval: (f, ms) => { if (ms !== 1000) bad('the page looks every ' + ms + ' ms'); all.set(all.size + 1, f); return all.size; }, clearInterval: (id) => all.delete(id) };
      vm.runInNewContext(first, ctx);
      if (whole) vm.runInNewContext(last, ctx);
      for (let s = 0; s < secs; s++) { now += 1000; [...all.values()].forEach((f) => f()); }
      return out;
    };
    const store = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; };
    const tab = store();
    same('a start page that came whole is let be', open(true, 200, store()), []);
    same('one of which only a part came is loaded again ten seconds later, and then each minute', open(false, 135, store()), [10, 70, 130]);
    same('…once a minute at most, though it is another page each time', [open(false, 11, tab), open(false, 40, tab), open(false, 25, tab)], [[10], [], [19]]);
    same('…not while the phone says it has no connection, where the browser would put its own error page in its place: as soon as it has one', open(false, 60, store(), 41), [41]);
    const early = store(), first10 = open(false, 11, early);
    now -= 3.6e6;
    same('…and a clock put back an hour after that does not put the next off for an hour', [first10, open(false, 30, early)], [[10], [10]]);
    same('where the browser keeps nothing it is not loaded again: it could go on for ever', [
      open(false, 100, { getItem() { throw new Error('SecurityError'); }, setItem() {} }), open(false, 100, { getItem: () => null, setItem() { throw new Error('QuotaExceededError'); } })], [[], []]);
  }
  /* the page setting the copies aside, in the charge of a worker from before this one */
  {
    const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    const script = /\n  (window\.__tpAside = \(function \(\) \{[\s\S]*?\n  \}\)\(\);)\n/.exec(page)[1];
    const HELD = ['runtime/vendor/react.production.min.js', 'runtime/vendor/react-dom.production.min.js', 'runtime/dc.js'];
    const SITE_FILES = ['', 'index.html'].concat(HELD, 'project/App.dc.html', 'project/tp-course.js', 'project/tp-pics.js', 'project/tp-sound-g1.js');
    /* a phone with these copies, which that worker left (no mark) */
    const before = () => {
      const P = phone();
      P.store['mborevi-rape-1'] = SITE_FILES.map((f) => ({ url: SITE + f, text: f + ' one'.padEnd(60, '.'), headers: { etag: 'one' } }));
      return P;
    };
    /* a visit of the page: until that is done, or the browser is closed (P.steps) */
    const visit = async (P) => {
      const window = { caches: P.caches, Promise };
      P.open = new Set();
      vm.runInNewContext(script, { window, caches: P.caches, URL, Response, ArrayBuffer, Promise, setTimeout: () => 0,
        navigator: { serviceWorker: { controller: {} } }, location: { href: SITE + 'index.html' } });
      let done = false;
      window.__tpAside.then(() => { done = true; });
      for (let i = 0; i < 6; i++) await settle();
      if (done) P.done('the page');
      return done;
    };
    /* what that worker does with an answer: the file's copy goes, and, where it comes whole, the new one is written */
    const loses = (P, files) => { P.store['mborevi-rape-1'] = P.store['mborevi-rape-1'].filter((x) => !files.some((f) => bare(x.url) === SITE + f)); };
    const everywhere = (P) => [...new Set(Object.values(P.store).flat().map((x) => bare(x.url).slice(SITE.length)))].filter((f) => f !== 'sw-room').sort();
    const rooms = (P) => Object.values(P.store).flat().filter((x) => /sw-room/.test(x.url)).map((x) => x.text.length);
    const all = SITE_FILES.slice().sort();
    let P = before();
    same('the page sets every copy aside', [await visit(P), P.store['mborevi-rape-0'].map((x) => x.url.slice(SITE.length)).sort(), rooms(P)], [true, all, []]);
    loses(P, SITE_FILES);
    same('…and puts back what has gone since', [await visit(P), P.store['mborevi-rape-1'].map((x) => x.url.slice(SITE.length)).sort()], [true, all]);
    /* a file that came after that is set aside at the next visit */
    P.store['mborevi-rape-1'].push({ url: SITE + 'project/Map.dc.html', text: 'Map', headers: {} });
    await visit(P); loses(P, SITE_FILES.concat('project/Map.dc.html'));
    same('…and sets aside what has come since', everywhere(P), all.concat('project/Map.dc.html').sort());
    P = before(); P.store['mborevi-rape-1'].push({ url: SITE + 'voces/clips.json', text: 'clips', headers: {} });
    await visit(P);
    same('the listening page\'s files are not set aside', [everywhere(P).length, P.store['mborevi-rape-0'].some((x) => /voces/.test(x.url)), P.store['mborevi-rape-1'].some((x) => /voces/.test(x.url))], [all.length + 1, false, true]);
    P = before(); P.store['mborevi-rape-1'].push({ url: SITE + MARK, text: '', headers: {} });
    same('nothing is set aside once this worker is in charge', [await visit(P), Object.keys(P.store)], [true, ['mborevi-rape-1']]);
    /* closed after each step; the next visit goes on from there, and the worker of before loses everything it asks
       for */
    let shut = 0;
    for (let steps = 0, on = true; on && steps < 200; steps++) {
      const Q = before(); Q.steps = steps;
      await visit(Q);
      on = Q.killed; Q.killed = false; Q.steps = Infinity;
      if (!on) break;
      shut++;
      same('the page closed after ' + steps + ' steps of setting the copies aside: every file has a copy', everywhere(Q), all);
      const ended = await visit(Q);
      loses(Q, SITE_FILES);
      same('…and after the next visit, whatever that worker loses', [ended, everywhere(Q), rooms(Q)], [true, all, []]);
    }
    if (shut < SITE_FILES.length) bad('only ' + shut + ' steps of setting the copies aside were tried');
    kills += shut;
    /* little room: none is set aside unless a megabyte is left for what is new, and no copy is lost for it, closed
       after any step or not; and where nothing at all can be written, nothing is tried */
    const used = before().used();
    for (const room of [0, 100, used + 500, used + (1 << 20) - 1]) for (let steps = 0, on = true; on && steps < 200; steps++) {
      const Q = before(); Q.room = used + room; Q.steps = steps;
      await visit(Q);
      on = Q.killed; Q.killed = false; Q.steps = Infinity;
      if (on) await visit(Q);
      const lost = all.filter((f) => !everywhere(Q).includes(f));
      if (lost.length || rooms(Q).length || Q.store['mborevi-rape-0']) { bad('with room for ' + room + ' letters more, closed after ' + steps + ' steps: lost ' + JSON.stringify(lost) + ', left there ' + JSON.stringify(rooms(Q)) + ', set aside ' + (Q.store['mborevi-rape-0'] || []).length); break; }
      checks++;
    }
    P = before(); P.frozen = true;
    same('on a phone where nothing can be written nothing is tried', [await visit(P), Object.keys(P.store), P.writes], [true, ['mborevi-rape-1'], 0]);
    /* closed in two visits running, whatever the step */
    for (let i = 0, one = true; one && i < 200; i++) for (let j = 0, two = true; two && j < 200; j++) {
      const Q = before(); Q.steps = i; await visit(Q); one = Q.killed;
      Q.killed = false; Q.steps = j; await visit(Q); two = Q.killed;
      Q.killed = false; Q.steps = Infinity; await visit(Q);
      loses(Q, SITE_FILES);
      const lost = all.filter((f) => !everywhere(Q).includes(f));
      if (lost.length || rooms(Q).length) bad('closed after ' + i + ' steps, and the next visit after ' + j + ': lost ' + JSON.stringify(lost) + ', left there ' + JSON.stringify(rooms(Q)));
      checks++;
    }
    /* set aside whole while there was room; now there is none for more */
    P = before(); await visit(P); P.room = P.used(); await visit(P); loses(P, SITE_FILES);
    same('what was set aside whole stays when the phone fills up', everywhere(P), all);
    /* a file bigger than that spare megabyte (a grade's voice) that there is no room for, though there is for all the
       others and for the megabyte: then none is */
    const big = '3'.repeat((1 << 20) + 5000);
    P = before(); P.store['mborevi-rape-1'].push({ url: SITE + 'project/tp-sound-g3.js', text: big, headers: {} });
    P.room = P.used() + big.length;
    same('all are set aside or none, a voice bigger than the spare megabyte too', [await visit(P), Object.keys(P.store)], [true, ['mborevi-rape-1']]);
    /* the earlier worker at work meanwhile: as this page writes, at whatever moment, with room and without, it lets go
       of a file the browser itself asked for (a script of the page's head: this page has its text in hand), or of
       another that is set aside by then: that one stays there */
    let held = 0;
    for (const file of ['runtime/dc.js', 'project/App.dc.html']) for (const room of [Infinity, 0, 100, 2000]) for (let k = 0, on = true; on && k < 60; k++) {
      const Q = before(); let n = 0, there = file === 'runtime/dc.js';
      Q.room = Q.used() + room;
      Q.meanwhile = () => { if (n++ !== k) return; there = there || (Q.store['mborevi-rape-0'] || []).some((x) => x.url === SITE + file); loses(Q, [file]); };
      await visit(Q);
      on = n > k; Q.meanwhile = null;
      if (there) held++;
      if (there && !everywhere(Q).includes(file)) bad(file + ', let go of by the earlier worker as the page makes its write number ' + (k + 1) + ', with room for ' + room + ': no copy left');
      checks++;
    }
    if (held < 30) bad('only ' + held + ' moments of the earlier worker at work were tried');
    /* half of them set aside when the phone filled up: they cannot save the app, and go; but those that worker lost
       meanwhile stay, for there is no other copy */
    for (const lost of [[], ['runtime/dc.js']]) {
      P = before(); P.steps = 6; await visit(P); P.steps = Infinity; P.killed = false; P.frozen = true;
      const some = (P.store['mborevi-rape-0'] || []).map((x) => x.url.slice(SITE.length));
      loses(P, lost);
      await visit(P);
      same('half of them set aside, a phone that filled up meanwhile, and lost since: ' + lost, [some.includes('runtime/dc.js') && some.length < all.length, everywhere(P), !!P.store['mborevi-rape-0']], [true, all, lost.length > 0]);
    }
    /* and this worker, once in charge, brings along what is missing and lets the rest go, that megabyte too */
    P = before(); await visit(P); loses(P, SITE_FILES.slice(3)); P.store['mborevi-rape-0'].push({ url: SITE + 'sw-room', text: '0'.repeat(1 << 20), headers: {} });
    await worker(P, down).fire('activate');
    same('this worker then has them all, and nothing is left aside', [Object.keys(P.store), everywhere(P).filter((f) => f !== MARK), rooms(P), P.marked()], [['mborevi-rape-1'], all, [], true]);
  }
  /* what the worker leaves alone, the list the page hands over, and an earlier name's copies */
  {
    const P = await visited('one'), W = worker(P, () => answer('two'));
    const l = [W.ask('runtime/dc.js', { method: 'HEAD' }), W.ask('runtime/dc.js', { headers: { range: 'bytes=0-1' } }), W.ask('https://site.test/other/x.js'), W.ask('https://fonts.test/x.woff2')];
    await W.pass(10);
    same('a HEAD, a range, another project and another site are left alone', [l.map((x) => x.left), W.asked.length], [[true, true, true, true], 0]);
    await W.fire('message', { data: { keep: ['project/new.js', 'runtime/dc.js', 'https://other.test/x.js', 'http://['] } });
    await W.pass(10);
    same('the files the page hands over are kept, each unless it is already', [P.kept()['project/new.js'], P.kept()['runtime/dc.js'], W.asked.map((u) => u.slice(SITE.length))], ['two', 'runtime/dc.js one', ['project/new.js']]);
    const Q = phone(); Q.store['mborevi-rape-0'] = P.store['mborevi-rape-1'].slice(); Q.store.another = [{ url: 'https://site.test/z', text: 'z' }];
    const V = worker(Q, down);
    await V.fire('activate');
    same('the copies kept under an earlier name come along, and that name goes', [Object.keys(Q.store).sort(), Q.store['mborevi-rape-1'].length, Q.marked()], [['another', 'mborevi-rape-1'], P.store['mborevi-rape-1'].length, true]);
  }
  /* a new version takes its turn (the browser gives it only once the worker before has nothing to do) */
  {
    const P = await visited('one'), had = P.kept(), W = worker(P, () => answer('two'));
    await W.fire('install');
    const first = W.turns;
    await W.fire('message', { data: { turn: 1 } });
    await W.pass(10);
    same('a new version asks for its turn as it is installed, and again as the page says so, which changes nothing else', [first, W.turns, W.asked, P.kept()], [1, 2, [], had]);
  }
  /* copies set aside under an earlier name (index.html does, in the charge of a worker from before this one): what this
     name has stays as it is, whatever its ?v=, what it lacks comes along; what index.html wrote there to see whether
     there is room to spare goes */
  const aside = async () => {
    const P = await visited('one');
    P.store['mborevi-rape-0'] = P.store['mborevi-rape-1'];
    P.store['mborevi-rape-1'] = ['project/tp-course.js?v=2', 'runtime/dc.js'].map((u) => ({ url: SITE + u, text: u + ' two', headers: {} }));
    return P;
  };
  const WHOLE = [['mborevi-rape-1'], ['', 'index.html', 'project/tp-course.js?v=2', 'project/tp-sound-g1.js', 'runtime/dc.js'], ['start one', 'start one', 'project/tp-course.js?v=2 two', 'project/tp-sound-g1.js one', 'runtime/dc.js two'], true];
  const now = (P) => { const k = P.kept(); return [Object.keys(P.store).sort(), Object.keys(k), Object.values(k), P.marked()]; };
  {
    const P = await aside();
    same('a worker that has not been in charge has left no mark', P.marked(), false);
    P.store['mborevi-rape-0'] = P.store['mborevi-rape-0'].concat([{ url: SITE + 'sw-room', text: '0'.repeat(99), headers: {} }]);
    P.store['mborevi-rape-1'].push({ url: SITE + 'sw-room', text: '', headers: {} });
    await worker(P, down).fire('activate');
    same('what was set aside comes along, what is new stays, the mark is there, and nothing written to try the room', now(P), WHOLE);
    /* filled past its brim, so that not even the mark can be written at first */
    const O = await aside(); O.room = O.used() - 1;
    await worker(O, down).fire('activate');
    same('on a phone filled to its brim too, once what is there twice has gone', now(O), WHOLE);
    /* a file that comes from the network while the copies come along: at whatever moment, the new one stays */
    const late = [];
    for (let k = 0; k < 60; k++) {
      const O = await aside(), V = worker(O, () => answer('three'));
      const going = V.fire('activate');
      for (let i = 0; i < k; i++) await null;
      V.ask('project/tp-sound-g1.js');
      await going; await V.pass(10);
      if (O.kept()['project/tp-sound-g1.js'] !== 'three' || O.count() !== WHOLE[1].length) late.push(k);
    }
    same('a file that comes while the copies come along stays the new one', late, []);
    /* room for the longest of them, not for two, once what is there twice has gone: they come one at a time */
    const R = await aside(), mine = R.store['mborevi-rape-1'].map((x) => bare(x.url)), rest = R.store['mborevi-rape-0'].filter((x) => !mine.includes(bare(x.url)));
    R.room = R.store['mborevi-rape-1'].concat(rest).reduce((n, x) => n + x.text.length, 0) + Math.max(...rest.map((x) => x.text.length));
    await worker(R, down).fire('activate');
    same('on a phone with room for one file more, all that was set aside comes along', now(R), WHOLE);
    /* no room at all, not even once what this name has is let go of there: the rest stays, and without a connection
       each file is answered from where it is; the next visit of the page, with room again, does it (the mark is
       there: this worker is in charge, the page need not set anything aside) */
    const Q = await aside(), W = worker(Q, down);
    Q.full = 1;
    await W.fire('activate');
    same('on a full phone what could not come along stays where it was', [Object.keys(Q.store).sort(), (Q.store['mborevi-rape-0'] || []).map((x) => x.url.slice(SITE.length)).sort(), Q.marked()],
      [['mborevi-rape-0', 'mborevi-rape-1'], ['', 'index.html', 'project/tp-sound-g1.js'], true]);
    const got = ['', 'index.html?a=1', 'runtime/dc.js', 'project/tp-course.js?v=3', 'project/tp-sound-g1.js?v=2'].map((f, i) => W.ask(f, i < 2 ? { mode: 'navigate' } : null));
    await W.pass(10);
    same('and without a connection the app opens, each file from the name that has it', got.map((g) => [g.text, g.mark]),
      [['start one', true], ['start one', true], ['runtime/dc.js two', true], ['project/tp-course.js?v=2 two', true], ['project/tp-sound-g1.js one', true]]);
    Q.full = false;
    await W.fire('message', { data: { keep: ['runtime/dc.js'] } });
    await W.pass(10);
    same('and comes along at the next visit', now(Q), WHOLE);
    /* a letters' file the page hands over (nothing here gives way to it) that there is no room for until what is there
       twice has gone */
    const N = await visited('one'); N.store['mborevi-rape-0'] = N.store['mborevi-rape-1'].slice(); N.room = N.used();
    const V = worker(N, () => answer('letters'));
    await V.fire('message', { data: { keep: ['runtime/fonts/a.woff2'] } });
    await V.pass(10);
    same('the files handed over are kept with the room that makes', [N.kept()['runtime/fonts/a.woff2'], N.kept()['project/tp-sound-g1.js'], Object.keys(N.store)], ['letters', 'project/tp-sound-g1.js one', ['mborevi-rape-1']]);
  }
  let moves = 0;
  for (let steps = 0; steps < 40; steps++) {
    const P = await aside(); P.steps = steps;
    await worker(P, down).fire('activate');
    if (!P.killed) break;
    moves++;
    same('closed after ' + steps + ' steps of the copies coming along, every file has a copy, and once it has begun the mark is there', [names(P), P.marked() || steps < 2], [ALL, true]);
    P.killed = false; P.steps = Infinity;
    const W = worker(P, down);
    await W.fire('message', { data: { keep: ['runtime/dc.js'] } });
    await W.pass(10);
    same('and the next visit ends it', now(P), WHOLE);
  }
  if (moves < 4) bad('only ' + moves + ' steps of the copies coming along were tried');
  console.log(problems.length ? problems.join('\n') : 'The service worker: ' + checks + ' checks, a browser closed after each of ' + kills + ' steps of the writing, and of ' + moves + ' of the copies coming along, among them; no problems');
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

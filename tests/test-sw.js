/* The service worker (sw.js: the site's files kept on the phone) run in Node beside a network, a cache and a clock of
   the test's own:
   - with a connection every file comes from the network, whatever is kept, and its copy is kept: one per file, whatever
     its ?v=, the start page's under both of its addresses;
   - with none, or a request dropped, the copy answers, marked; a file with no copy fails as without the worker;
   - on a line that is up and answers nothing the copy answers after six seconds, the next files at once for a minute,
     and the first answer of the network ends that; a file with no copy goes on waiting, a big one that comes slowly is
     not cut, and an answer that comes late is kept for the next visit;
   - whatever breaks a visit off (a full phone, a browser closed after any step of the writing, an answer that ends in
     the middle), every file keeps a copy: the app still opens without a connection;
   - what is not a file of the site's own is left alone, and the copies kept under an earlier name come along, on a
     phone with room for one file more, a full one (which answers meanwhile from where they are) or in a browser closed
     halfway too; then the worker's mark is there, and not before (while it is not, the page sets the copies aside:
     tools/render/site-checks.js, 66 and 77).
   Fails (exit code 1) on any problem. Usage: node tests/test-sw.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
const SITE = 'https://site.test/app/';
const MARK = 'sw-2';
const problems = [];
const bad = (t) => problems.push(t);
let checks = 0;
const same = (what, got, want) => { checks++; if (JSON.stringify(got) !== JSON.stringify(want)) bad(what + ': ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };
const settle = async () => { for (let k = 0; k < 40; k++) await new Promise((r) => setImmediate(r)); };
const address = (r) => (typeof r === 'string' ? new URL(r, SITE).href : r.url).split('#')[0];
const bare = (u) => u.split('?')[0];

/* a phone: its caches (kept between visits), and how the next writes go: full (or with room for so many letters a file
   only), with room for so many letters in all, or killed after so many steps */
const phone = () => {
  const store = {};
  const P = { store, full: false, room: Infinity, steps: Infinity, killed: false };
  P.used = () => Object.values(store).flat().reduce((n, x) => n + x.text.length, 0);
  const step = async () => { await null; if (P.killed) return new Promise(() => {}); if (P.steps-- <= 0) { P.killed = true; return new Promise(() => {}); } };
  const cache = (name) => {
    const list = () => store[name] || (store[name] = []);
    const find = (r, o) => list().filter((x) => (o && o.ignoreSearch ? bare(x.url) === bare(address(r)) : x.url === address(r)));
    return {
      async match(r, o) { await null; const x = find(r, o)[0]; return x ? new Response(x.text, { status: 200, headers: x.headers }) : undefined; },
      async keys(r, o) { await null; return (r === undefined ? list().slice() : find(r, o)).map((x) => ({ url: x.url })); },
      async put(r, res) {
        const text = await res.text();
        await step();
        if (P.full === true || (P.full && text.length > P.full) || P.used() + text.length > P.room) throw new Error('QuotaExceededError');
        const url = address(r), x = { url, text, headers: { 'content-type': 'text/plain' } }, at = list().findIndex((y) => y.url === url);
        if (at >= 0) list()[at] = x; else list().push(x);
      },
      async delete(r, o) { await step(); const gone = find(r, o); store[name] = list().filter((x) => !gone.includes(x)); return gone.length > 0; }
    };
  };
  P.caches = { open: async (n) => { await null; if (!store[n]) store[n] = []; return cache(n); }, keys: async () => Object.keys(store), delete: async (n) => { await step(); const had = n in store; delete store[n]; return had; } };
  /* what is kept: each file's address (without the site's) and its text */
  P.kept = () => Object.fromEntries(Object.values(store).flat().filter((x) => x.url !== SITE + MARK).map((x) => [x.url.slice(SITE.length), x.text]).sort());
  P.marked = () => (store['mborevi-rape-1'] || []).some((x) => x.url === SITE + MARK);
  return P;
};
/* the worker on a phone, on a network: net(address) is an answer, or a promise of one */
const worker = (P, net) => {
  const on = {}, clock = { now: 1e12, queue: [] };
  const self = { addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {}, clients: { claim: async () => {} }, registration: { scope: SITE } };
  const asked = [];
  vm.runInNewContext(SRC, { self, caches: P.caches, Headers, Response, Request, URL, Promise, console,
    fetch: (r) => { asked.push(address(r)); return Promise.resolve().then(() => net(address(r))); },
    Date: { now: () => clock.now },
    setTimeout: (f, ms) => { const t = { f, at: clock.now + ms }; clock.queue.push(t); return t; },
    clearTimeout: (t) => { clock.queue = clock.queue.filter((x) => x !== t); } });
  const W = { asked, P, waits: [] };
  /* a request: what it was answered with, once it is (text, whether it is marked as the copy), and when */
  W.ask = (url, o) => {
    const got = { at: null, text: null, mark: false, error: null, left: false }, t0 = clock.now;
    let taken = false;
    const headers = new Headers((o && o.headers) || {});
    on.fetch({ request: { url: new URL(url, SITE).href, method: (o && o.method) || 'GET', headers, mode: (o && o.mode) || 'no-cors' }, waitUntil: (p) => W.waits.push(p),
      respondWith: (p) => { taken = true; Promise.resolve(p).then(async (r) => { got.at = clock.now - t0; got.mark = r.headers.get('X-Mborevi-Copy') === '1'; try { got.text = await r.text(); } catch (e) { got.error = String(e.message || e); } }, (e) => { got.at = clock.now - t0; got.error = String(e.message || e); }); } });
    got.left = !taken;
    return got;
  };
  W.pass = async (ms) => { await settle(); const until = clock.now + ms; for (;;) { const t = clock.queue.filter((x) => x.at <= until).sort((a, b) => a.at - b.at)[0]; if (!t) break; clock.queue = clock.queue.filter((x) => x !== t); clock.now = Math.max(clock.now, t.at); t.f(); await settle(); } clock.now = until; await settle(); };
  W.fire = async (type, more) => { const waits = []; on[type](Object.assign({ waitUntil: (p) => waits.push(p) }, more || {})); await settle(); await Promise.race([Promise.all(waits), settle()]); };
  return W;
};
const answer = (text, o) => { const r = new Response(text, { status: (o && o.status) || 200 }); Object.defineProperty(r, 'type', { value: 'basic' }); Object.defineProperty(r, 'redirected', { value: !!(o && o.redirected) }); return r; };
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
    same('with a connection the network answers', [a.text, a.mark, a.at, b.text, b.mark], ['two', false, 0, 'two', false]);
    const k = P.kept();
    same('one copy per file, the new one, whatever its ?v=; the start page under both addresses', [Object.keys(k).filter((u) => /tp-course/.test(u)), k['project/tp-course.js?v=2'], k[''], k['index.html']], [['project/tp-course.js?v=2'], 'two', 'two', 'two']);
    const again = worker(P, (u) => answer('three')), c = again.ask('index.html?a=1', { mode: 'navigate' });
    await again.pass(10);
    same('a link with a ?query keeps the start page under its two addresses alone', [c.text, Object.keys(P.kept()).filter((u) => /^(index\.html)?(\?|$)/.test(u)), P.kept()['']], ['three', ['', 'index.html'], 'three']);
    const err = worker(P, () => answer('gone', { status: 404 })), d = err.ask('runtime/dc.js'), e = worker(P, () => answer('portal', { redirected: true })), f = e.ask('runtime/dc.js');
    await err.pass(10); await e.pass(10);
    same('an error, or an answer that came by a redirect, is answered as it is and not kept', [d.text, f.text, P.kept()['runtime/dc.js']], ['gone', 'portal', 'runtime/dc.js one']);
  }
  /* no connection */
  {
    const W = worker(await visited('one'), down);
    const a = W.ask('project/tp-course.js?v=9'), b = W.ask('?utm=x', { mode: 'navigate' }), c = W.ask('project/new.js');
    await W.pass(10);
    same('with no connection the copy answers at once, marked, whatever the ?v=', [a.text, a.mark, a.at, b.text, b.mark], ['project/tp-course.js one', true, 0, 'start one', true]);
    same('a file with no copy fails as it would', [c.text, c.error], [null, 'Failed to fetch']);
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
  /* the same file asked for twice at once, under two ?v= */
  {
    const P = await visited('one'), W = worker(P, (u) => answer(u.split('v=')[1]));
    W.ask('project/tp-course.js?v=2'); W.ask('project/tp-course.js?v=3');
    await W.pass(10);
    const l = Object.keys(P.kept()).filter((u) => /tp-course/.test(u));
    checks++; if (!l.length || l.includes('project/tp-course.js?v=1')) bad('two requests for one file at once leave ' + JSON.stringify(l));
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
  /* copies set aside under an earlier name (index.html does, in the charge of a worker from before this one): what this
     name has stays as it is, whatever its ?v=, what it lacks comes along */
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
    await worker(P, down).fire('activate');
    same('what was set aside comes along, what is new stays, and the mark is there', now(P), WHOLE);
    /* room for the longest of them, not for two: they come one at a time */
    const R = await aside(), longest = Math.max(...R.store['mborevi-rape-0'].map((x) => x.text.length));
    R.room = R.used() + longest;
    await worker(R, down).fire('activate');
    same('on a phone with room for one file more, all that was set aside comes along', now(R), WHOLE);
    /* no room at all, not even once what this name has is let go of there: the rest stays, no mark, and without a
       connection each file is answered from where it is; the next visit of the page, with room again, does it */
    const Q = await aside(), W = worker(Q, down);
    Q.full = 1;
    await W.fire('activate');
    same('on a full phone what could not come along stays where it was, and there is no mark', [Object.keys(Q.store).sort(), (Q.store['mborevi-rape-0'] || []).map((x) => x.url.slice(SITE.length)).sort(), Q.marked()],
      [['mborevi-rape-0', 'mborevi-rape-1'], ['', 'index.html', 'project/tp-sound-g1.js'], false]);
    const got = ['', 'index.html?a=1', 'runtime/dc.js', 'project/tp-course.js?v=3', 'project/tp-sound-g1.js?v=2'].map((f, i) => W.ask(f, i < 2 ? { mode: 'navigate' } : null));
    await W.pass(10);
    same('and without a connection the app opens, each file from the name that has it', got.map((g) => [g.text, g.mark]),
      [['start one', true], ['start one', true], ['runtime/dc.js two', true], ['project/tp-course.js?v=2 two', true], ['project/tp-sound-g1.js one', true]]);
    Q.full = false;
    await W.fire('message', { data: { keep: ['runtime/dc.js'] } });
    await W.pass(10);
    same('and comes along at the next visit', now(Q), WHOLE);
  }
  let moves = 0;
  for (let steps = 0; steps < 40; steps++) {
    const P = await aside(); P.steps = steps;
    await worker(P, down).fire('activate');
    if (!P.killed) break;
    moves++;
    same('closed after ' + steps + ' steps of the copies coming along, every file has a copy', names(P), ALL);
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

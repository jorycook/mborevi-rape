// Old and new files mixed on a returning child's phone. The site's service worker (sw.js) answers a request the
// network does not answer with the copy it keeps, file by file: on the first visit after a deploy, one request dropped
// on a weak line puts the old version's copy of that file beside the new version's other files. This tool makes that
// happen for each file the site loads, and walks the app with it:
//   - the old version's files (OLD: main by default) and the new version's (the working tree, or NEW) are served one
//     after the other under /mborevi-rape/, on one port, as GitHub Pages serves them (but for the ten minutes it lets
//     a browser keep an answer: every request must reach the server, which is where it is made to fail);
//   - a phone visits the old version first (its start page, then each grade's path), so that it has the old version's
//     service worker and a copy of every file, as a returning child's phone has them;
//   - then, for each file F (every board, every engine script, each voice file, runtime/dc.js, index.html), a copy of
//     that phone makes its first visit to the new version with F's requests made to fail (the server lets each one's
//     connection go, as a weak line does; the worker then answers it with the old version's copy) and walks: the start
//     page (a 1.º grado child's path), tonight, its first game;
//     the first game of a night of Preescolar and of 2.º grado; every game of each of 2.º grado's unit 6 nights; unit
//     6's big star, played to its end, and Shine (when this version of the engine offers no unit 6, the big star
//     before it); the first game of 3.º grado's unit 1 (its cards have a row more), each game that unit brings (what a
//     task needs, the house at night, the recipe in order, a sentence in its words), each game its unit 2 brings (a
//     tale, its pages in order, who, where and when, a tale of one's own), its unit 3 (the fireflies, the missing
//     letter), its unit 4 (the day), its unit 5 (a legend, why somebody does something, the questions of a legend, the
//     rhea of stars) and its unit 6 (who lives at each window, the riddles, a riddle and a poem of one's own), and the
//     big star of each. A unit may be missing from a mix only when it is new in this version: one the old version offers
//     must be offered still. Each step is a page load with the child's progress for it kept on the device.
//     A board is walked through the steps that draw it, a script or a voice file through those that ask for it (the
//     control tells which), and every file through the first one: the others would be the control's again;
//   - also with tp-course.js and tp-grades.js failing together («pair»), tp-course.js and tp-pics.js («pair of
//     pictures»: a line that dies once the lessons have come), and a visit with no connection at all after one where
//     tp-course.js failed (the copies are then a mix);
//   - an engine script new in this version has no older copy on the phone: while its requests fail the page must say
//     that it could not open the app and offer to try again; the line is then given back, «Probar de nuevo» must open
//     the path, and the walk goes on (a new voice file is a case like the others: the app plays without it). A board
//     new in this version keeps nothing else from opening: the game that is that board says that it has not come to
//     this phone, and once the line is given back «Probar de nuevo» draws it there; a part of a screen (a tale's
//     picture) is left out. The same message is right where the phone's copy of a board, or of the scenes it draws,
//     lacks what the night asks of it (tpCourse.fits); and a scene that the copy does not know is wrong anywhere (it
//     would be another tale's picture);
//   - first a control: the same walk with nothing failing, which also tells which files the site loads.
// A case fails on «Algo no salió bien», «No se pudo abrir la app», an error the page throws, or a screen that does
// not become usable (one with a button to go on) within 25 s. It reports, for each case, how many requests for F
// were made and failed, and whether the first visit's version mark (DC.build) is the new version's (the copy was not
// taken, or is the same file) or not. Exit code 1 when a case fails. It needs no server: it runs its own.
//   OLD=main          the version the phone has before the deploy (a git ref, as origin/main where the branch of
//                     here is behind the one published; or a folder with the site's files)
//   NEW=<git ref>     the version deployed (default: the working tree; a folder works too)
//   WORKER=main|new   the service worker in charge at the visit: main (default), the old version's, as at the first
//                     visit after a deploy that brings a new sw.js (the new one comes after the page has loaded, and
//                     waits until the visit ends: a browser that a tool drives keeps the worker it has); new: the new
//                     version's, put in before the deploy (the visits after it, a later deploy)
//   DROP=all|<ms>     F's requests fail all through the visit (default), or only in the first <ms> of each page load
//                     (a line that drops for a moment; the page's asks after that get through)
//   ONLY=a,b          only these cases (a file's path, «pair», «pair of pictures», «offline»; the control always runs)
//   STEPS=all         every file through every step
//   JOBS=4            cases run at once (each in a browser of its own; most of a walk is waiting)
//   PORT=0            the port (default: any free one); OUT=render/mix: screenshots of the steps that fail
// Usage: node tools/render/mix-check.js
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const PREFIX = '/mborevi-rape/';
const KEY = 'mborevi-rape';
const OLD = process.env.OLD || 'main';
const NEW = process.env.NEW || '';
const WORKER = process.env.WORKER || 'main';
const DROP = process.env.DROP || 'all';
const DROP_MS = DROP === 'all' ? Infinity : parseInt(DROP, 10);
const ONLY = (process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);
const JOBS = Math.max(1, parseInt(process.env.JOBS || '4', 10) || 4);
const EVERY = process.env.STEPS === 'all';
const OUT = path.resolve(ROOT, process.env.OUT || 'render/mix');
const VIEW = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 };
if (!/^(main|new)$/.test(WORKER) || !(DROP_MS > 0)) { console.error('WORKER is main or new; DROP is all or a number of ms'); process.exit(2); }

/* a git ref's files, in a folder of their own (a folder is used as it is) */
function tree(ref, dir) {
  if (fs.existsSync(ref) && fs.statSync(ref).isDirectory()) return path.resolve(ref);
  const ok = spawnSync('git', ['rev-parse', '--verify', '--quiet', ref + '^{commit}'], { cwd: ROOT, encoding: 'utf8' });
  if (ok.status !== 0) throw new Error('no such commit: ' + ref);
  const tar = spawnSync('git', ['archive', '--format=tar', ok.stdout.trim()], { cwd: ROOT, maxBuffer: 1 << 30 });
  if (tar.status !== 0) throw new Error('git archive ' + ref + ' failed');
  fs.mkdirSync(dir, { recursive: true });
  const x = spawnSync('tar', ['-x', '-C', dir], { input: tar.stdout, maxBuffer: 1 << 30 });
  if (x.status !== 0) throw new Error('tar failed for ' + ref);
  return dir;
}

/* The site as GitHub Pages serves it, under /mborevi-rape/ (ETag, 304; not its max-age=600: a request the browser's own
   cache answers would never fail), from a folder that can be changed (a deploy) and single files put in its place.
   line(n, f): f is told each file that phone n asks for (its browser says which phone it is, visit() below), and where
   it answers true the request's connection is let go with no answer. (Not by Playwright's own way to make a request
   fail: with one worker in charge and the next one waiting, a page that asks through it now and then never opens, which
   a browser on its own does not do.) */
function pages(port) {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };
  const o = { root: null, files: {} }, lines = new Map();
  const srv = http.createServer((req, res) => {
    let u = '';
    try { u = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); res.end(); return; }
    if (!u.startsWith(PREFIX)) { res.writeHead(404); res.end(); return; }
    u = u.slice(PREFIX.length - 1);
    if (u.endsWith('/')) u += 'index.html';
    const phone = / phone\/(\d+)$/.exec(req.headers['user-agent'] || ''), lost = phone && lines.get(+phone[1]);
    if (lost && lost(u.slice(1))) { req.socket.destroy(); return; }
    const file = path.join(o.root, u);
    if (!file.startsWith(o.root + path.sep)) { res.writeHead(403); res.end(); return; }
    let body;
    try { body = o.files[u] != null ? Buffer.from(o.files[u]) : fs.readFileSync(file); } catch (e) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
    const etag = '"' + crypto.createHash('sha1').update(body).digest('hex').slice(0, 16) + '"';
    const head = { 'cache-control': 'no-cache', etag, 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, head); res.end(); return; }
    head['content-length'] = body.length;
    res.writeHead(200, head);
    res.end(body);
  });
  return new Promise((ok, no) => {
    srv.on('error', no);
    srv.listen(port, '127.0.0.1', () => ok({ base: 'http://127.0.0.1:' + srv.address().port + PREFIX, set: (x) => Object.assign(o, x),
      line: (n, f) => { if (f) lines.set(n, f); else lines.delete(n); },
      close: () => { srv.closeAllConnections(); return new Promise((k) => srv.close(k)); } }));
  });
}

/* the App board's state, read from React's tree under the page's frame; and what the screen shows */
const SCREEN = `(() => {
  const f = document.getElementById('frame'); if (!f) return { text: '', screen: null, actions: 0 };
  let st = null;
  const k = Object.keys(f).find((x) => x.startsWith('__reactContainer'));
  if (k) { const top = f[k]; const stack = [top && top.stateNode && top.stateNode.current || top]; const seen = new Set();
    while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n);
      const s = n.stateNode; if (s && s.state && typeof s.state.screen === 'string' && s.act) { st = s.state; break; }
      if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); } }
  const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const actions = [...f.querySelectorAll('a[href], button')].filter((el) => shown(el) && !el.disabled && el.getAttribute('aria-disabled') !== 'true').length;
  let next = null;
  try { const C = window.tpCourse; const nx = st && C && C.next(st, st.grade); next = nx ? nx.id : null; } catch (e) {}
  return { text: f.innerText.replace(/\\s+/g, ' ').slice(0, 300), screen: st && st.screen, game: st && st.game, cur: st && st.cur, grade: st && st.grade, next, actions,
    loading: !!document.getElementById('loading') && !!document.getElementById('loading').parentNode };
})()`;

/* the boards drawn on the screen now, by name */
const DRAWN = `(() => {
  const f = document.getElementById('frame'), k = f && Object.keys(f).find((x) => x.startsWith('__reactContainer')), out = new Set();
  const stack = k ? [f[k].stateNode && f[k].stateNode.current || f[k]] : [], seen = new Set();
  while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n);
    if (n.type && n.type.displayName) out.add(n.type.displayName);
    if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); }
  return [...out];
})()`;
/* the files the page has loaded, wherever they came from (what the phone has already never reaches the server) */
const LOADED = `performance.getEntriesByType('resource').map((r) => r.name.split('?')[0]).filter((u) => u.indexOf(location.origin + '${PREFIX}') === 0)
  .map((u) => decodeURIComponent(u.slice((location.origin + '${PREFIX}').length)))`;
/* a screen whose board is on its way, and one whose board has not come to the phone */
const COMING = /^Ya viene…/;
const GONE = /Esta pantalla todavía no llegó a este (aparato|teléfono)/;
/* whether what the screen's board, or the scenes' one, has here lacks something the night asks of it */
const UNFIT = `(() => { const C = window.tpCourse, x = ${SCREEN}; return !!(C && C.fits && x.cur && !C.fits(x.screen, { step: C.session(x.cur) })); })()`;
/* the scenes on the screen that the board of the scenes here does not know: it draws another tale's in their place */
const STRANGE = `(() => {
  const f = document.getElementById('frame'), k = f && Object.keys(f).find((x) => x.startsWith('__reactContainer')), out = new Set();
  const stack = k ? [f[k].stateNode && f[k].stateNode.current || f[k]] : [], seen = new Set();
  while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n);
    if (n.type && n.type.displayName === 'Scene' && n.memoizedProps && typeof n.memoizedProps.show === 'string') out.add(n.memoizedProps.show);
    if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); }
  const C = window.tpCourse, all = C && C.knows && C.knows.Scene;
  return [...out].filter((x) => (all ? all.indexOf(x) < 0 : !/^(race|cave):/.test(x)));
})()`;

/* the child's progress for each step of the walk, written by the new version's engine (each a page load with ?seed=n,
   which an init script puts on the device before the app starts) */
/* a page of the version now on the site, its engine and its lessons in (the lessons' file comes after the engine's) */
async function ready(ctx, base) {
  const p = await ctx.newPage();
  await p.goto(base, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__tpSite && window.tpCourse && window.tpCourse.sessions('g1').length, null, { timeout: 30000 });
  return p;
}
/* the nights and big stars that the version now on the site has written */
async function offers(b, base) {
  const ctx = await b.newContext({ ...VIEW, serviceWorkers: 'block' });
  const p = await ready(ctx, base);
  const ids = await p.evaluate(() => ['pre', 'g1', 'g2', 'g3'].reduce((l, g) => l.concat(window.tpCourse.sessions(g).filter((s) => s.ready).map((s) => s.id)), []));
  await ctx.close();
  return new Set(ids);
}

async function plan(b, base) {
  const ctx = await b.newContext({ ...VIEW, serviceWorkers: 'block' });
  const p = await ready(ctx, base);
  const out = await p.evaluate((key) => {
    const C = window.tpCourse;
    const seeds = [], steps = [];
    const put = (st) => { localStorage.removeItem(key); C.store(st); seeds.push(localStorage.getItem(key)); return seeds.length - 1; };
    const at = (g, id) => C.sessions(g).findIndex((s) => s.id === id);
    const night = (g, from) => { const list = C.sessions(g); for (let i = from; i < list.length; i++) if (list[i].kind === 'night' && list[i].ready !== false) return i; return -1; };
    const child = (g, i, extra) => Object.assign(C.sample(g, 'L2', i), { home: g }, extra || {});
    const first = (g, from, name) => { const i = night(g, from); steps.push({ name, kind: 'first', grade: g, id: C.sessions(g)[i].id, seed: put(child(g, i)) }); };
    first('g1', 4, '1.º grado: the path, tonight, its first game');
    first('pre', 2, 'Preescolar: a night\'s first game');
    first('g2', 1, '2.º grado: a night\'s first game');
    const six = C.sessions('g2').filter((s) => s.unit === 6);
    six.filter((s) => s.kind === 'night').forEach((s) => {
      const games = C.gamesFor(s, 'L2');
      games.forEach((game, j) => {
        const had = {}; games.slice(0, j).forEach((x) => { had[x] = 1; });
        const st = child('g2', at('g2', s.id));
        if (j) st.done[s.id] = had;
        steps.push({ name: 'unit 6, ' + s.id + ': ' + game, kind: 'game', grade: 'g2', id: s.id, game, seed: put(st) });
      });
    });
    const star = six.find((s) => s.kind === 'check');
    const before = C.sessions('g2').filter((s) => s.kind === 'check' && s.unit < 6).pop();
    steps.push({ name: 'unit 6\'s big star, played to its end, and Shine', kind: 'star', grade: 'g2', id: star.id, seed: put(child('g2', at('g2', star.id))),
      instead: { id: before.id, seed: put(child('g2', at('g2', before.id))) } });
    [['meet', 'use', 'house', 'steps', 'sentence'], ['tale', 'order', 'wh', 'make'], ['jars', 'letters'], ['day'], ['tale', 'why', 'wh', 'stars'], ['who', 'riddle', 'mine', 'verse']].forEach((brings, i) => {
      const unit = C.sessions('g3').filter((s) => s.unit === i + 1), asked = {};
      unit.filter((s) => s.kind === 'night' && s.ready !== false).forEach((s) => {
        const games = C.gamesFor(s, 'L2');
        games.forEach((game, j) => {
          if (asked[game] || brings.indexOf(game) < 0) return;
          asked[game] = 1;
          const had = {}; games.slice(0, j).forEach((x) => { had[x] = 1; });
          const st = child('g3', at('g3', s.id));
          if (j) st.done[s.id] = had;
          steps.push({ name: '3.º grado, ' + s.id + ': ' + game, kind: 'game', grade: 'g3', id: s.id, game, seed: put(st) });
        });
      });
      const last = unit.find((s) => s.kind === 'check');
      if (last && last.ready) steps.push({ name: '3.º grado\'s big star ' + (i + 1) + ', played to its end, and Shine', kind: 'star', grade: 'g3', id: last.id, seed: put(child('g3', at('g3', last.id))) });
    });
    return { seeds, steps };
  }, KEY);
  await ctx.close();
  return out;
}

/* A visit: a browser with a copy of the phone, F's requests made to fail as asked (all: the whole visit; a number: in
   the first ms of each page load), or nothing at all reaching the site (offline). Returns what the walk found. */
let phones = 0;
async function visit(profile, site, plan_, opts) {
  const base = site.base, phone = ++phones;
  const ctx = await chromium.launchPersistentContext(profile, { ...VIEW, args: [`--user-agent=${site.agent} phone/${phone}`] });
  const p = ctx.pages()[0] || await ctx.newPage();
  const r = { name: opts.name, fresh: !!opts.fresh, steps: [], asked: 0, failed: 0, errors: [], mark: '', gone: 0 };
  let now = null; /* the control's: what the step under way asks for, draws and opens */
  const fail = new Set(opts.fail || []);
  const line = { until: 0, offline: !!opts.offline };
  site.line(phone, (f) => {
    if (opts.seen) { opts.seen.add(f); if (now) now.files.add(f); }
    const mine = fail.has(f);
    if (mine) r.asked++;
    const lost = line.offline || (mine && Date.now() < line.until);
    if (mine && lost) r.failed++;
    return lost;
  });
  if (line.offline) await ctx.setOffline(true);
  await ctx.addInitScript(([seeds, key]) => {
    try {
      const m = /[?&]seed=(\d+)/.exec(location.search);
      if (m && location.pathname.indexOf('/mborevi-rape/') === 0) localStorage.setItem(key, seeds[+m[1]]);
    } catch (e) {}
  }, [plan_.seeds, KEY]);
  let errs = [];
  p.on('pageerror', (e) => errs.push('page error: ' + String(e && e.message || e).split('\n')[0].slice(0, 200)));
  p.on('console', (m) => { if (m.type() === 'error' && /dc runtime|TypeError|ReferenceError|is not a function|Cannot read/.test(m.text())) errs.push('console: ' + m.text().split('\n')[0].slice(0, 200)); });
  const wait = (ms) => p.waitForTimeout(ms);
  const look = async () => {
    const s = await p.evaluate(SCREEN).catch(() => ({ text: '', screen: null, actions: 0 }));
    if (now) {
      (await p.evaluate(DRAWN).catch(() => [])).forEach((x) => now.drawn.add(x));
      (await p.evaluate(LOADED).catch(() => [])).concat('index.html').forEach((f) => { opts.seen.add(f); now.files.add(f); });
      if (s.screen) now.screens.add(s.screen);
    }
    return s;
  };
  /* the screen once it is usable (want: what it must be), or why it is not */
  const usable = async (want, what) => {
    let s = null;
    for (let i = 0; i < 100; i++) {
      s = await look();
      if (/Algo no salió bien/.test(s.text)) throw new Error(what + ': «Algo no salió bien»');
      if (/No se pudo abrir la app/.test(s.text)) throw new Error(what + ': «' + s.text.slice(0, 70) + '»');
      if (GONE.test(s.text) && !opts.fresh && !(await p.evaluate(UNFIT).catch(() => false))) throw new Error(what + ': «' + s.text.slice(0, 70) + '»');
      if (!s.loading && s.screen && s.actions > 0 && !COMING.test(s.text) && (!want || want(s))) return s;
      await wait(250);
    }
    throw new Error(what + ': not usable after 25 s (' + (s.screen || 'no screen') + ': ' + s.text.slice(0, 70) + ')');
  };
  const load = async (seed) => {
    line.until = opts.fresh && !opts.board ? 0 : Date.now() + DROP_MS;
    try { await p.goto(base + '?seed=' + seed, { waitUntil: 'load', timeout: 30000 }); } catch (e) { throw new Error('the page did not open: ' + e.message.split('\n')[0]); }
    return usable((s) => s.screen === 'Main' || s.screen === 'Welcome', 'the start page');
  };
  const tap = async (role, name) => {
    const el = p.getByRole(role, { name }).first();
    if (!(await el.count())) return false;
    await el.click({ timeout: 5000 }).catch(() => {});
    await wait(700);
    return true;
  };
  /* one tap on the game's own button, to see it answer */
  const poke = async () => {
    for (const name of [/Upéi/, /^Dibujo:/, /Empezar a decirlo|micrófono/, /^(Luz|Televisor) de la /, /^(Palabra|Sílaba) /, /Ehendu/]) {
      const el = p.locator('#frame').getByRole('button', { name }).first();
      if (await el.count().catch(() => 0)) { await el.click({ timeout: 4000 }).catch(() => {}); await wait(1200); return; }
    }
  };
  /* a screen whose board the phone has no copy of, while its requests fail (it has just asked once more: «Buscando…»):
     the line is given back, and «Probar de nuevo» draws it in its place */
  const come = async (s) => {
    if (!GONE.test(s.text)) return s;
    r.gone++;
    const again = p.getByRole('button', { name: 'Probar de nuevo' });
    await again.waitFor({ timeout: 20000 });
    line.until = 0;
    await again.click({ timeout: 5000 });
    for (let i = 0; i < 60; i++) { await wait(250); s = await look(); if (!GONE.test(s.text) && s.actions > 0) return s; }
    throw new Error('the line back, «Probar de nuevo» does not bring the screen: ' + s.text.slice(0, 70));
  };
  const step = async (name, fn) => {
    errs = [];
    if (opts.seen) now = { files: new Set(), drawn: new Set(), screens: new Set() };
    let note = '', ok = true;
    try { note = (await fn()) || ''; } catch (e) { ok = false; note = e.message; }
    if (ok && errs.length) { ok = false; note = (note ? note + '; ' : '') + errs[0]; }
    else if (!ok && errs.length) note += ' (' + errs[0] + ')';
    r.errors.push(...errs);
    r.steps.push(Object.assign({ name, ok, note }, now));
    if (!ok) {
      fs.mkdirSync(OUT, { recursive: true });
      const file = path.join(OUT, (opts.name + ' ' + name).replace(/[^A-Za-z0-9._-]+/g, '-').slice(0, 120) + '.png');
      await p.screenshot({ path: file }).catch(() => {});
    }
    return ok;
  };
  /* a step this mix of versions does not offer: right for what is new in this one, a unit closed to a child who had it
     for the rest */
  const missing = (st, note) => { if (plan_.had.has(st.id)) throw new Error(note + ', and the old version offers it'); return note; };
  /* a night's game, from the path: «¡Vamos!», then tonight's «Jaha!» */
  const game = async (st) => {
    const s0 = await load(st.seed);
    if (s0.screen !== 'Main' || s0.next !== st.id) return missing(st, 'not offered by this version (the path\'s next step: ' + (s0.next || 'none') + '; ' + s0.text.slice(0, 60) + ')');
    if (!(await tap('link', /¡Vamos!/))) throw new Error('no «¡Vamos!» on the path');
    const t = await usable((s) => s.screen !== 'Main', 'tonight');
    if (t.screen !== 'Tonight' || t.cur !== st.id) throw new Error('«¡Vamos!» opened ' + t.screen + ' ' + (t.cur || ''));
    await tap('link', /^Jaha!/);
    const had = r.gone, g = await come(await usable((s) => s.screen !== 'Tonight', 'the game'));
    await poke();
    await usable(null, 'the game, after a tap');
    const strange = await p.evaluate(STRANGE).catch(() => []);
    if (strange.length) throw new Error('scenes that the board of the scenes here does not know: ' + strange.join(', '));
    return g.screen + (g.game ? ' (' + g.game + ')' : '') + (st.game && g.game !== st.game ? ', not ' + st.game : '') + (r.gone > had ? ', which had not come: the line back, «Probar de nuevo» drew it' : '');
  };
  /* a big star from the path, played to its end, then Shine */
  const bigStar = async (st) => {
    const s0 = await load(st.seed);
    if (s0.screen !== 'Main' || s0.next !== st.id) return null;
    if (!(await tap('link', /¡Vamos!/))) throw new Error('no «¡Vamos!» on the path');
    const c = await usable((s) => s.screen !== 'Main', 'the big star');
    if (c.screen !== 'Check' || c.cur !== st.id) throw new Error('«¡Vamos!» opened ' + c.screen + ' ' + (c.cur || ''));
    for (let i = 0; i < 80 && !(await p.getByRole('link', { name: /Encender la estrella/ }).count()); i++) {
      if (/Algo no salió bien/.test((await look()).text)) break;
      const opts2 = p.locator('#frame [role="button"], #frame button').filter({ hasNotText: /Ehendu|Cerrar/ });
      const n = await opts2.count();
      if (n) await opts2.nth(i % n).click({ timeout: 3000 }).catch(() => {});
      /* (a finger that never rests answers no question but the first: tpCourse.hasty) */
      await wait(750);
    }
    await usable(null, 'the big star');
    await wait(700); // its card takes no tap in its first moment, as a question does
    if (!(await tap('link', /Encender la estrella/))) throw new Error('the big star did not come to its end');
    const s = await usable((x) => x.screen !== 'Check', 'Shine');
    if (s.screen !== 'Shine') throw new Error('after the big star: ' + s.screen);
    return st.id + ' played, then Shine';
  };
  try {
    /* a script the phone has no copy of: the page says so; the line back, «Probar de nuevo» opens the path (the errors
       of the first load are the failure itself) */
    if (opts.fresh && !opts.board) await step('its first visit, with no copy of it: the page says it could not open; the line back, «Probar de nuevo» opens the path', async () => {
      line.until = Infinity;
      await p.goto(base + '?seed=' + plan_.steps[0].seed, { waitUntil: 'load', timeout: 30000 });
      const button = p.getByRole('button', { name: 'Probar de nuevo' });
      await p.getByText('No se pudo abrir la app. Revisá la conexión a internet.').waitFor({ timeout: 25000 }).catch(() => { throw new Error('the page does not say that it could not open'); });
      const failed = r.failed;
      line.until = 0;
      errs = [];
      await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 30000 }), button.click()]);
      const s = await usable((x) => x.screen === 'Main', 'the path, tried again');
      return failed + ' requests failed, then ' + s.screen + ' of ' + s.grade;
    });
    const steps = plan_.steps.filter((s) => (!opts.steps || opts.steps.includes(s.kind)) && (!opts.only || opts.only.has(s.name)));
    for (const st of steps) {
      await step(st.name, async () => {
        if (st.kind === 'first' && st.grade === 'g1') {
          const s0 = await load(st.seed);
          for (let i = 0; i < 40 && !r.mark; i++) { r.mark = await p.evaluate(() => (window.DC && window.DC.build()) || '').catch(() => ''); if (!r.mark) await wait(250); }
          if (s0.screen !== 'Main') throw new Error('the path did not open (' + s0.screen + ')');
          if (!(await tap('link', /¡Vamos!/))) throw new Error('no «¡Vamos!» on the path');
          const t = await usable((s) => s.screen !== 'Main', 'tonight');
          if (t.screen !== 'Tonight') throw new Error('«¡Vamos!» opened ' + t.screen);
          await tap('link', /^Jaha!/);
          const g = await usable((s) => s.screen !== 'Tonight', 'the game');
          await poke();
          await usable(null, 'the game, after a tap');
          return g.screen;
        }
        if (st.kind === 'first' || st.kind === 'game') return game(st);
        const done = await bigStar(st);
        if (done) return done;
        missing(st, 'not offered by this version');
        if (!st.instead) return 'not offered by this version';
        const other = await bigStar(st.instead);
        if (!other) throw new Error('neither big star was offered');
        return 'unit 6 not offered by this version: ' + other;
      });
    }
    if (opts.board && opts.whole !== r.gone > 0) r.steps.push({ name: 'a new board', ok: false, note: opts.whole ? 'no game said that it had not come' : 'a part of a screen, and a screen said that it had not come' });
  } finally {
    await ctx.close().catch(() => {});
    site.line(phone, null);
  }
  return r;
}

/* a copy of a phone (a browser profile), for one visit */
function copyOf(from, tmp, name) {
  const to = path.join(tmp, 'phone-' + name.replace(/[^A-Za-z0-9]+/g, '-') + '-' + crypto.randomBytes(3).toString('hex'));
  fs.cpSync(from, to, { recursive: true, filter: (src) => !/Singleton(Lock|Socket|Cookie)$/.test(src) });
  return to;
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-mix-'));
  let site = null;
  let code = 0;
  try {
    const oldDir = tree(OLD, path.join(tmp, 'old'));
    const newDir = NEW ? tree(NEW, path.join(tmp, 'new')) : ROOT;
    site = await pages(parseInt(process.env.PORT || '0', 10) || 0);
    const base = site.base;
    console.log(`old: ${OLD}, new: ${NEW || 'the working tree'}; the worker in charge: ${WORKER === 'main' ? 'the old version\'s' : 'the new version\'s'}; F's requests fail ${DROP === 'all' ? 'all through the visit' : 'in the first ' + DROP_MS + ' ms of each page load'}; ${base}`);

    /* the phone: visits to the old version, until its worker is in charge with a copy of every file it loaded, each
       grade's voice file too */
    site.set({ root: oldDir, files: {} });
    const phone = path.join(tmp, 'phone');
    {
      const ctx = await chromium.launchPersistentContext(phone, VIEW);
      const p = ctx.pages()[0] || await ctx.newPage();
      await p.goto(base, { waitUntil: 'load' });
      site.agent = await p.evaluate(() => navigator.userAgent);
      await p.waitForFunction(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller), null, { timeout: 30000 }).catch(() => {});
      for (const g of ['pre', 'g3', 'g2', 'g1']) {
        await p.evaluate(([g, key]) => { localStorage.removeItem(key); const C = window.tpCourse; const st = C.sample(g, 'L2', 3); st.home = g; C.store(st); }, [g, KEY]);
        await p.reload({ waitUntil: 'load' });
        await p.waitForFunction(() => window.tpSound && window.DC && window.DC.build(), null, { timeout: 30000 }).catch(() => {});
        await p.evaluate(() => ['ui', 'pre', 'g1', 'g2', 'g3'].forEach((x) => window.tpSound.need(x))).catch(() => {});
        await p.waitForFunction(() => !window.tpSound.pending(), null, { timeout: 60000 }).catch(() => {});
      }
      let kept = null;
      for (let i = 0; i < 60; i++) {
        kept = await p.evaluate(async () => {
          if (!navigator.serviceWorker.controller) return null;
          const names = (await caches.keys()).filter((n) => n.indexOf('mborevi-rape-') === 0);
          const have = []; for (const n of names) (await (await caches.open(n)).keys()).forEach((r) => have.push(r.url));
          const want = [location.href.split('#')[0]].concat(performance.getEntriesByType('resource').map((r) => r.name.split('#')[0]));
          return { have, missing: want.filter((u) => have.indexOf(u) < 0 && u.indexOf(location.origin) === 0) };
        }).catch(() => null);
        if (kept && !kept.missing.length && kept.have.some((u) => /tp-sound-g2\.js/.test(u)) && kept.have.some((u) => /tp-sound-pre\.js/.test(u))) break;
        await p.waitForTimeout(500);
      }
      await ctx.close();
      if (!kept) throw new Error('the old version\'s service worker never took charge');
      console.log(`the phone: the old version's worker in charge, ${kept.have.length} copies${kept.missing.length ? ' (not yet copied: ' + kept.missing.join(', ') + ')' : ''}`);
      if (WORKER === 'new') {
        /* the new version's sw.js alone, deployed and seen once: its worker takes charge, the copies stay the old
           version's */
        site.set({ files: { '/sw.js': fs.readFileSync(path.join(newDir, 'sw.js'), 'utf8') } });
        const n = ++phones;
        const ctx2 = await chromium.launchPersistentContext(phone, { ...VIEW, args: [`--user-agent=${site.agent} phone/${n}`] });
        const q = ctx2.pages()[0] || await ctx2.newPage();
        let marks = false;
        for (let i = 0; i < 6 && !marks; i++) {
          await q.goto(base, { waitUntil: 'load' });
          await q.waitForTimeout(3000);
          site.line(n, (f) => f === 'project/tp-sky.js');
          marks = await q.evaluate(() => fetch('project/tp-sky.js', { cache: 'no-cache' }).then((r) => !!r.headers.get('X-Mborevi-Copy'), () => false)).catch(() => false);
          site.line(n, null);
        }
        await ctx2.close();
        if (!marks) throw new Error('the new version\'s worker did not take charge (or does not mark its copies)');
        console.log('the phone: the new version\'s worker in charge, the copies still the old version\'s');
        site.set({ files: {} });
      }
    }

    /* what the old version offers; then the deploy */
    const b = await chromium.launch();
    const had = await offers(b, base);
    site.set({ root: newDir, files: {} });
    const plan_ = Object.assign(await plan(b, base), { had });
    await b.close();
    if (plan_.steps.filter((s) => had.has(s.id)).length < 10) throw new Error('the old version offers next to nothing of the walk: ' + [...had].join(' '));

    /* the control: nothing fails; it also tells which files the site loads */
    const seen = new Set();
    const control = await visit(copyOf(phone, tmp, 'control'), site, plan_, { name: 'control', seen });
    const files = [...seen].filter((f) => /^(project\/[^/]+\.(dc\.html|js)|runtime\/dc\.js|index\.html)$/.test(f)).sort();
    const never = fs.readdirSync(path.join(newDir, 'project')).filter((f) => /\.(dc\.html|js)$/.test(f) && !seen.has('project/' + f) && f !== 'support.js');
    const isNew = (f) => !fs.existsSync(path.join(oldDir, f)) && !/tp-sound-/.test(f);
    const board = (f) => (/^project\/(.+)\.dc\.html$/.exec(f) || [])[1];
    const uses = (f) => EVERY ? null : new Set(control.steps.filter((s, i) => !i || (board(f) ? s.drawn.has(board(f)) : s.files.has(f))).map((s) => s.name));
    const cases = files.map((f) => ({ name: f, fail: [f], only: uses(f), fresh: isNew(f), board: isNew(f) && !!board(f),
      whole: control.steps.some((s) => s.screens.has(board(f))) }))
      .concat([{ name: 'pair', fail: ['project/tp-course.js', 'project/tp-grades.js'] },
        { name: 'pair of pictures', fail: ['project/tp-course.js', 'project/tp-pics.js'] }, { name: 'offline', fail: ['project/tp-course.js'], offline: true }])
      .filter((c) => !ONLY.length || ONLY.includes(c.name));
    const results = [control];
    let next = 0;
    const worker = async () => {
      while (next < cases.length) {
        const c = cases[next++];
        const prof = copyOf(phone, tmp, c.name);
        try {
          if (c.offline) {
            /* a visit where tp-course.js fails (its copy stays the old version's, the other copies become the new
               version's), then one with no connection at all */
            const partial = await visit(prof, site, plan_, { name: 'offline (the visit before)', fail: c.fail, steps: ['first'] });
            const r = await visit(prof, site, plan_, { name: c.name, offline: true });
            r.before = partial;
            results.push(r);
          } else results.push(await visit(prof, site, plan_, c));
        } catch (e) {
          results.push({ name: c.name, steps: [{ name: 'the visit', ok: false, note: e.message.split('\n')[0] }], asked: 0, failed: 0, errors: [], mark: '' });
        } finally {
          fs.rmSync(prof, { recursive: true, force: true });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(JOBS, cases.length) }, worker));

    /* the report */
    const order = ['control'].concat(cases.map((c) => c.name));
    results.sort((x, y) => order.indexOf(x.name) - order.indexOf(y.name));
    for (const r of results) {
      const bad = r.steps.filter((s) => !s.ok);
      const markNote = r.name === 'control' ? 'version mark ' + (r.mark || '?')
        : r.mark ? (r.mark === control.mark ? 'first visit: the new version\'s mark' : 'first visit: another mark (' + r.mark + '): ' + (r.fresh ? 'without it' : 'a copy was taken')) : 'first visit: no mark';
      const asks = r.name === 'control' || r.name === 'offline' ? '' : `, ${r.asked} requests for it, ${r.failed} failed`;
      console.log(`${bad.length ? 'FAIL' : 'ok  '} ${r.name}: ${r.steps.length - bad.length}/${r.steps.length} steps usable${asks}; ${markNote}`);
      for (const s of r.steps) if (!s.ok || process.env.VERBOSE) console.log(`       ${s.ok ? 'ok  ' : 'FAIL'} ${s.name}: ${s.note}`);
      if (r.before) for (const s of r.before.steps) if (!s.ok || process.env.VERBOSE) console.log(`       (the visit before) ${s.ok ? 'ok  ' : 'FAIL'} ${s.name}: ${s.note}`);
      if (bad.length) code = 1;
    }
    console.log(`files the site loads: ${files.length}; not loaded by the site (no case): ${never.join(', ') || 'none'}`);
    const failed = results.filter((r) => r.steps.some((s) => !s.ok)).map((r) => r.name);
    console.log(failed.length ? `${failed.length} of ${results.length} cases failed: ${failed.join(', ')}` : `all ${results.length} cases passed`);
  } catch (e) {
    console.error('mix-check: ' + (e && e.stack || e));
    code = 1;
  } finally {
    if (site) await site.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  process.exit(code);
})();

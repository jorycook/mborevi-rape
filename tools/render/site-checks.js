// Checks what the public site (index.html) does beyond drawing the screens, which the walks and parity.js cover:
// progress kept on the device (and kept right when lessons are put in, taken out or renamed, or two copies of the app
// are open, or when the browser keeps nothing), «Empezar de cero», the phone's Back (also with the browser's own Back,
// which skips entries a page adds without a tap), windows too short for the app and phones held sideways, a board that
// fails to load or to draw, a file missing from the site, a slow connection (also over HTTP/2, the boards one after
// another), no connection at all (sw.js: a second visit, a reload, a deploy, the kill switch; «Probar de nuevo»
// offline), no JavaScript, the iPhone's silent switch (simulated; also for the beat of a tongue twister, with the voice
// off), the early sound file, a voice file late, stalled or with a damaged clip, the loading screen and its one wave of
// boards, the fonts a first visit loads, the share tags, a few runtime details; and the screens around the path: the
// grown-ups' press-and-hold, «Voz apagada», the child's own grade and the sky's pick, a grade still being written and a
// grade played through, a unit reopened, the home language and the grade changed from the grown-ups' screen, a unit
// opened from it, «Palabras para practicar», the iPhone advice and where the progress is kept, the windows of small
// phones; a tongue twister's run stopped by a page put aside; the words from before that a night opens on; a visit cut
// after a deploy, with the site's worker of today and of before (sw.js, runtime/dc.js, index.html); and the listening
// page (voces/voces.html), whose marks stay in the browser. A context whose requests page.route rewrites blocks the
// service worker, which would hide them.
// Needs a server on the repository (BASE=http://127.0.0.1:8766/ by default). Usage: node tools/render/site-checks.js
// ONLY=1-12,40 runs those checks alone (the numbers of the comments below), so that the whole can be split over several
// commands at once: about twenty minutes in one.
const { chromium } = require('playwright');
const upei = require('./upei.js');
const recall = require('./recall.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const http2 = require('http2');
const net = require('net');
const zlib = require('zlib');
const crypto = require('crypto');
const { execSync } = require('child_process');
const BASE = require('./url.js').BASE;
const { shareCheck } = require('./site-images.js');
const SITE = BASE + 'index.html';
const ROOT = path.resolve(__dirname, '..', '..');
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); };
const skip = (name, why) => console.log('skip ' + name + ' — ' + why);
/* which of the numbered checks below run: all, or those ONLY names («1-12,40»). None needs another's: a long run can be
   split over several commands at once */
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map((x) => x.split('-').map(Number)).map(([from, to]) => [from, to || from]);
const want = (n) => !ONLY.length || ONLY.some(([from, to]) => n >= from && n <= to);
const KEY = 'mborevi-rape';
const kept = (p, key) => p.evaluate((k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return 'unreadable'; } }, key || KEY);
/* what a kept record holds, whatever the grade and the lesson's name: each night's games, each big star's result */
const keptGames = (k) => (k && k.done ? Object.values(k.done).flatMap((g) => Object.values(g || {})) : []);
const keptStars = (k) => (k && k.checks ? Object.values(k.checks).flatMap((g) => Object.values(g || {})) : []);
/* tp-grades.js served with a change made to the lessons after it has run (js: a statement, window.__tpGrades in hand) */
const lessons = (js) => async (route) => {
  const r = await route.fetch();
  route.fulfill({ response: r, body: (await r.text()) + '\n;(function () {\n' + js + '\n})();\n' });
};

// the element that has the focus, by its tag
const focusedOn = (p) => p.evaluate(() => document.activeElement.tagName + (document.activeElement.id ? '#' + document.activeElement.id : ''));
// the App board's state, read from React's tree under the page's frame
const APPSTATE = `(() => { const el = document.getElementById('frame'); const k = Object.keys(el).find((x) => x.startsWith('__reactContainer'));
  if (!k) return null; const top = el[k]; const stack = [top && top.stateNode && top.stateNode.current || top]; const seen = new Set();
  while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n);
    const s = n.stateNode; if (s && s.state && typeof s.state.screen === 'string' && s.act) return s.state;
    if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); }
  return null; })()`;
/* how many steps of each unit of 1.º grado the App shows as done */
const UNITS = `(() => { const C = window.tpCourse; const st = ${APPSTATE};
  return C.units('g1').map((u) => u.gn + ' ' + C.sessions('g1').filter((s) => s.unit === u.n && (s.kind === 'night' ? (st.done[s.id] || {}).ok : st.checks[s.id])).length).join(' | '); })()`;
// a board served with its logic made to throw while drawing whenever the condition holds (a page expression)
const breaking = (cond) => async (route) => {
  const r = await route.fetch(); let body = await r.text();
  body = body.replace(/(<script type="text\/x-dc"[^>]*>)([\s\S]*?)(<\/script>)/, (m, a, src, c) => a + src +
    '\nComponent.prototype.__rv = Component.prototype.renderVals;\nComponent.prototype.renderVals = function () { if (' + cond + ') throw new Error("test: breaks"); return this.__rv(); };\n' + c);
  route.fulfill({ response: r, body });
};

async function clickName(p, role, name) { await p.getByRole(role, { name }).first().click(); await p.waitForTimeout(650); }
async function toPath(p) {
  await p.goto(SITE, { waitUntil: 'networkidle' });
  await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500);
  await clickName(p, 'link', /Jaha, vamos/);
  await clickName(p, 'button', /^1\.º grado/);
  await clickName(p, 'link', /Elegir 1\.º grado/); await clickName(p, 'button', /^Más castellano/);
  await clickName(p, 'link', /¡Vamos!/);
  await clickName(p, 'link', /A caminar/);
}
const screenText = (p) => p.evaluate(() => document.getElementById('frame').innerText.replace(/\s+/g, ' ').slice(0, 120));
/* unit 1's big star, its nights done, played to its end screen (from the path) */
async function playBigStar(p) {
  await p.evaluate(() => { const C = window.tpCourse; C.store(C.sample('g1', 'L2', 3)); });
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  await clickName(p, 'link', /¡Vamos!/);
  for (let i = 0; i < 40 && !(await p.getByText(/estrella grande brilla/).count()); i++) {
    const opts = p.locator('#frame [role="button"], #frame button').filter({ hasNotText: /Ehendu|Cerrar/ });
    const n = await opts.count();
    if (!n) break;
    await opts.nth(i % n).click().catch(() => {}); await p.waitForTimeout(500);
  }
}
/* tonight's first game (Meet), played to its end screen (the words from before first, where the night opens on them) */
async function playMeet(p) {
  await clickName(p, 'link', /^Jaha!/);
  await recall(p);
  for (let i = 0; i < 12 && !(await p.getByRole('link', { name: /Al juego que sigue/ }).count()); i++) await upei(p);
}
/* the grown-ups' icon on the path opens their screen only after a press-and-hold: its ring fills, and letting go once
   it is full opens it (ms: how long it is held; handle: the «Voz apagada» chip, the gate's other handle, instead) */
async function holdGrownups(p, ms, handle) {
  const r = await p.locator(handle || '#frame a[aria-label^="Para grandes"]').first().boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await p.mouse.down(); await p.waitForTimeout(ms || 1700); await p.mouse.up();
  await p.waitForTimeout(700);
}
const CHIP = '#frame a[aria-label^="Voz apagada"]';
/* the site opened again with progress kept: the state a function of tpCourse (C) makes */
async function seeded(p, src) {
  await p.goto(SITE, { waitUntil: 'networkidle' });
  await p.evaluate((src) => { localStorage.clear(); const C = window.tpCourse; C.store((new Function('C', src))(C)); }, src);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
}
const appState = (p) => p.evaluate(APPSTATE);
const frameText = (p) => p.evaluate(() => document.getElementById('frame').innerText.replace(/\s+/g, ' '));
/* A first visit over HTTP/2 on a slow line: our own server over TLS (gzip, ETag, max-age=600, as GitHub Pages serves),
   behind a relay below TLS that paces it at KBPS with 400 ms there and back, so the server's own HTTP/2 stack decides
   whose bytes go first. The certificate is made here (openssl) and trusted by its key alone. With pause = [from, to]
   (seconds into the visit), nothing crosses the line either way in between (a weak signal fading). */
async function slowH2(b0, pause) {
  const KBPS = 24, RATE = KBPS * 1000 / 8, HALF_RTT = 200, QUEUE = 32 * 1024;
  let dir;
  try {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-h2-'));
    execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 2 -subj /CN=127.0.0.1 -addext subjectAltName=IP:127.0.0.1`, { cwd: dir, stdio: 'ignore' });
  } catch (e) { if (dir) fs.rmSync(dir, { recursive: true, force: true }); skip('a slow line over HTTP/2', 'openssl could not make a certificate'); return; }
  const cert = fs.readFileSync(path.join(dir, 'cert.pem')), key = fs.readFileSync(path.join(dir, 'key.pem'));
  const spki = crypto.createHash('sha256').update(new crypto.X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' };
  const gz = {};
  const server = http2.createSecureServer({ key, cert, allowHTTP1: false });
  server.on('stream', (stream, headers) => {
    stream.on('error', () => {});
    let p = decodeURIComponent(String(headers[':path']).split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT + path.sep)) { stream.respond({ ':status': 403 }); stream.end(); return; }
    fs.stat(file, (err, st) => {
      try {
        if (err || !st.isFile()) { stream.respond({ ':status': 404 }); stream.end('not found'); return; }
        const etag = '"' + st.size.toString(16) + '-' + Math.floor(st.mtimeMs).toString(16) + '"';
        const type = TYPES[path.extname(file)] || 'application/octet-stream';
        if (headers['if-none-match'] === etag) { stream.respond({ ':status': 304, etag, 'cache-control': 'max-age=600' }); stream.end(); return; }
        const text = /^(text|application\/(javascript|json|manifest))/.test(type);
        let body = fs.readFileSync(file);
        if (text) body = gz[file] || (gz[file] = zlib.gzipSync(body, { level: 9 }));
        const h = { ':status': 200, 'content-type': type, 'cache-control': 'max-age=600', etag, 'content-length': body.length };
        if (text) h['content-encoding'] = 'gzip';
        stream.respond(h);
        stream.end(body);
      } catch (e) {}
    });
  });
  let startAt = 0;
  const paused = () => !!(pause && startAt && (Date.now() - startAt) / 1000 >= pause[0] && (Date.now() - startAt) / 1000 < pause[1]);
  const relay = net.createServer((phone) => {
    const up = net.connect(server.address().port, '127.0.0.1');
    phone.setNoDelay(true); up.setNoDelay(true);
    const ask = [];
    phone.on('data', (d) => ask.push(d));
    const q = []; let queued = 0, credit = 0, last = Date.now();
    up.on('data', (d) => { q.push(d); queued += d.length; if (queued > QUEUE) up.pause(); });
    const tick = setInterval(() => {
      const now = Date.now();
      if (paused()) { last = now; return; }
      while (ask.length) { const d = ask.shift(); setTimeout(() => { if (!up.destroyed) up.write(d); }, HALF_RTT); }
      credit = Math.min(credit + RATE * (now - last) / 1000, 4096); last = now;
      while (q.length && credit >= 1) {
        const d = q[0], n = Math.min(d.length, Math.floor(credit)), piece = d.subarray(0, n);
        if (n === d.length) q.shift(); else q[0] = d.subarray(n);
        credit -= n; queued -= n;
        setTimeout(() => { if (!phone.destroyed) phone.write(piece); }, HALF_RTT);
      }
      if (queued <= QUEUE / 2 && up.isPaused()) up.resume();
    }, 10);
    const end = () => { clearInterval(tick); phone.destroy(); up.destroy(); };
    phone.on('error', end); up.on('error', end); phone.on('close', end); up.on('close', end);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  await new Promise((ok) => relay.listen(0, '127.0.0.1', ok));
  let bh = null;
  try {
    bh = await chromium.launch({ args: ['--ignore-certificate-errors-spki-list=' + spki] });
    const ctx = await bh.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    let cut = 0;
    p.on('requestfailed', (r) => { if (/\.dc\.html/.test(r.url())) cut++; });
    const t0 = Date.now();
    startAt = t0;
    await p.goto('https://127.0.0.1:' + relay.address().port + '/index.html', { waitUntil: 'commit', timeout: 120000 });
    let t = '';
    for (let i = 0; i < 360 && !/Epáy|No se pudo/.test(t); i++) {
      await p.waitForTimeout(500);
      t = await p.evaluate(() => { const f = document.getElementById('frame'); return f ? f.innerText.replace(/\s+/g, ' ').slice(0, 110) : ''; }).catch(() => '');
    }
    const proto = await p.evaluate(() => (performance.getEntriesByType('navigation')[0] || {}).nextHopProtocol).catch(() => '?');
    check(`a slow line over HTTP/2 (${KBPS} kbit/s, the boards one after another${pause ? `, the line silent from ${pause[0]} to ${pause[1]} s` : ''}): the app starts`, /Epáy/.test(t) && proto === 'h2',
      `${Math.round((Date.now() - t0) / 1000)} s, ${proto}, ${cut} board downloads cut off: ${t.slice(0, 60)}`);
    await ctx.close();
  } finally {
    if (bh) await bh.close();
    server.close(); relay.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/* A server of the repository that behaves as GitHub Pages does for caching (max-age, a strong ETag, 304), for the
   checks without a connection: set({ maxAge }) changes the time the browser may keep a file, set({ down: true }) drops
   every connection (no network at all, whatever asks: the page, its service worker or the browser), and
   set({ files: { '/path': text } }) serves other text for a file (a deploy, the kill switch), set({ hang: '/path' })
   leaves the next ask for that file unanswered (a download that hangs, whoever asks), and asks() lists when each ask
   for the watched file came (set({ watch: '/path' }): its address with its query, and the time). set({ dead: true })
   takes every ask and answers none (a line that is up and goes nowhere); dead: 'after index' does so from the start
   page's answer on. set({ cut: true }) breaks every answer off in the middle, set({ tear: /re/ }) those of the paths it
   names, half a second after they began (so that the browser has begun to take them), and set({ lose: /re/ }) drops the
   asks for those it names; set({ stamp: text }) adds a text to the end of every page, script and board (a deploy that
   changed them all); set({ wait: ms }) answers each ask that much later (a phone's round trip). */
async function pagesLike() {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };
  const opts = { maxAge: 600, down: false, files: {}, hang: '', dead: false, cut: false, tear: null, stamp: '', wait: 0, lose: null };
  const asks = [];
  const srv = http.createServer((req, res) => { if (opts.wait) setTimeout(() => answer(req, res), opts.wait); else answer(req, res); });
  const answer = (req, res) => {
    if (opts.down) { req.socket.destroy(); return; }
    let u = decodeURIComponent(req.url.split('?')[0]);
    if (opts.watch && u === opts.watch) asks.push({ url: req.url, at: Date.now() });
    if (opts.hang && u === opts.hang) { opts.hang = ''; return; }
    if (opts.dead === true) return;
    if (opts.lose && opts.lose.test(u)) { req.socket.destroy(); return; }
    if (u.endsWith('/')) u += 'index.html';
    if (opts.dead && u === '/index.html') opts.dead = true;
    const file = path.join(ROOT, u);
    if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
    const own = opts.files[u];
    let body;
    try { body = own != null ? Buffer.from(own) : fs.readFileSync(file); } catch (e) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
    if (opts.stamp && /\.(html|js|css)$/.test(u)) body = Buffer.concat([body, Buffer.from(opts.stamp)]);
    const etag = '"' + crypto.createHash('sha1').update(body).digest('hex').slice(0, 16) + '"';
    const head = { 'cache-control': 'max-age=' + opts.maxAge, etag, 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, head); res.end(); return; }
    head['content-length'] = body.length;
    res.writeHead(200, head);
    if (opts.cut || (opts.tear && opts.tear.test(u))) { res.write(body.subarray(0, body.length >> 1)); setTimeout(() => res.socket && res.socket.destroy(), opts.cut ? 30 : 500); return; }
    res.end(body);
  };
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  return { url: 'http://127.0.0.1:' + srv.address().port + '/', set: (o) => Object.assign(opts, o), asks: () => asks.slice(),
    close: () => { srv.closeAllConnections(); return new Promise((ok) => srv.close(ok)); } };
}

/* a phone's visits to such a server: a new page on the site (`visit`: what its screen shows once the app is there), the
   first one with a connection (`firstVisit`: Preescolar, its third night), the copies the worker keeps (`copied`), the
   phone with no connection at all (`offline`), and how many words of the grade have their voice (`words`) */
function visits(site) {
  const START = site.url + 'index.html';
  /* (a page still waiting for its answer may not run anything: it is asked for four seconds at most) */
  const text = (p) => Promise.race([
    p.evaluate(() => { const f = document.getElementById('frame'); return f ? f.innerText.replace(/\s+/g, ' ').slice(0, 120) : ''; }).catch((e) => 'no page: ' + e.message.split('\n')[0]),
    p.waitForTimeout(4000).then(() => 'no page: it runs nothing', () => 'no page: closed')
  ]);
  /* the worker in charge of the page, with a copy of every file the page loaded */
  const copied = async (p) => {
    for (let i = 0; i < 40; i++) {
      const ok = await p.evaluate(async () => {
        if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return false;
        const names = (await caches.keys()).filter((n) => n.indexOf('mborevi-rape-') === 0);
        if (!names.length) return false;
        const have = new Set((await (await caches.open(names[0])).keys()).map((r) => r.url));
        const want = [location.href.split('#')[0]].concat(performance.getEntriesByType('resource').map((r) => r.name.split('#')[0]));
        return want.every((u) => have.has(u));
      }).catch(() => false);
      if (ok) return true;
      await p.waitForTimeout(500);
    }
    return false;
  };
  /* a new page on the site: what its screen shows once the app is there (or why there is no page) */
  const visit = async (ctx, at) => {
    const p = await ctx.newPage();
    try { await p.goto(at || START, { waitUntil: 'load', timeout: 20000 }); } catch (e) { return { p, t: 'no page: ' + e.message.split('\n')[0] }; }
    let t = '';
    for (let i = 0; i < 40 && !/NOCHE|Epáy|No se pudo/.test(t); i++) { await p.waitForTimeout(300); t = await text(p); }
    return { p, t };
  };
  const offline = async (ctx, on) => { site.set({ down: on }); await ctx.setOffline(on); };
  const words = async (p) => {
    let n = 0;
    for (let i = 0; i < 20 && !n; i++) {
      n = await Promise.race([p.evaluate(() => Object.keys(window.__tpClips || {}).filter((k) => /^w:/.test(k)).length).catch(() => 0), p.waitForTimeout(4000).then(() => -1, () => -1)]);
      if (!n) await p.waitForTimeout(250);
    }
    return n;
  };
  /* the first visit, with a connection: Preescolar, its third night */
  const firstVisit = async (ctx) => {
    const { p } = await visit(ctx);
    await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; C.store(C.sample('pre', 'L2', 2)); });
    await p.reload({ waitUntil: 'load' });
    await p.waitForSelector('text=NOCHE', { timeout: 20000 });
    const kept = await copied(p);
    return { p, kept };
  };
  return { START, text, copied, visit, offline, words, firstVisit };
}

(async () => {
  const b = await chromium.launch();
  const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true };
  /* a context whose requests page.route rewrites has no service worker: a worker in charge of the page hides its requests from page.route */
  const routed = { ...phone, serviceWorkers: 'block' };

  // 1. progress kept: on the path, a night's first game played, then the page is opened again
  if (want(1)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await toPath(p);
    await clickName(p, 'link', /¡Vamos!/);           // the path's card: tonight's games
    await clickName(p, 'link', /^Jaha!/);            // the first game
    for (let i = 0; i < 12 && !(await p.getByRole('link', { name: /Al juego que sigue/ }).count()); i++) await upei(p);
    await clickName(p, 'link', /Al juego que sigue/);
    const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('mborevi-rape') || 'null'));
    check('progress is written on the device, under the lesson\'s name', kept && kept.v === 2 && kept.grade === 'g1' && kept.track && keptGames(kept).length === 1 && kept.done.g1 && kept.done.g1['Maitei / Maitei'], JSON.stringify(kept).slice(0, 140));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const t = await screenText(p);
    check('opened again, the child is on the path of 1.º grado', /^1\.º grado/.test(t), t);
    const main = await p.evaluate(() => { const m = document.querySelectorAll('main, [role="main"]'); return { n: m.length, holds: !!m[0] && [...document.querySelectorAll('h1, button, a[href]')].filter((x) => x.getClientRects().length).every((x) => m[0].contains(x)) }; });
    check('the screen is the page\'s main area, which a screen reader can go to', main.n === 1 && main.holds, JSON.stringify(main));
    await clickName(p, 'link', /¡Vamos!/);
    const done = await p.getByRole('link', { name: /hecho|listo|✓|Ya jugaste/i }).count();
    const t2 = await screenText(p);
    check('tonight still shows the first game played', done > 0 || /1 de 3|1\/3/.test(t2), t2);
    // what is kept but broken, or from an old version, is not trusted
    await p.evaluate(() => localStorage.setItem('mborevi-rape', JSON.stringify({ v: 1, grade: 'g9x', track: 'XX', done: { nope: { meet: 1 }, g1u01n1: 'x' }, checks: { g1u01n1: { stars: 9 } } })));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    check('unusable saved progress starts afresh', /Epáy/.test(await screenText(p)), await screenText(p));
    await p.evaluate(() => localStorage.setItem('mborevi-rape', '{not json'));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    check('saved text that is not JSON starts afresh', /Epáy/.test(await screenText(p)));
    await ctx.close();
  }

  // 2. the phone's Back: one screen back, as the screen's own button; on the path it leaves the site
  if (want(2)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.goto('about:blank');
    await toPath(p);
    await clickName(p, 'link', /¡Vamos!/);                    // Tonight
    await clickName(p, 'link', /^Jaha!/);                     // Meet
    const before = await screenText(p);
    await p.goBack(); await p.waitForTimeout(700);
    const t1 = await screenText(p);
    check('Back from a game goes to tonight\'s games', /Jaha!|Esta noche|NOCHE/i.test(t1) && t1 !== before && p.url().startsWith(BASE), t1);
    await p.goBack(); await p.waitForTimeout(700);
    const t2 = await screenText(p);
    check('Back from tonight goes to the path', p.url().startsWith(BASE) && /^1\.º grado/.test(t2), t2);
    await p.goBack(); await p.waitForTimeout(900);
    check('Back on the path leaves the site', p.url() === 'about:blank', p.url());
    await p.goForward(); await p.waitForTimeout(1500);
    const t3 = await screenText(p);
    check('coming forward again lands on the path, progress kept', p.url().startsWith(BASE) && /1\.º grado/.test(t3), t3);
    // the in-app back buttons leave no stray history: path → tonight → in-app back → path → Back leaves
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /Volver al camino/);
    await p.waitForTimeout(500);
    await p.goBack(); await p.waitForTimeout(900);
    check('after the in-app back button, Back on the path still leaves', p.url() === 'about:blank', p.url());
    await ctx.close();
  }

  // 3. windows too short for the app: nothing is cut out of reach
  if (want(3)) for (const [w, h] of [[740, 280], [844, 390], [1366, 330]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const m = await p.evaluate(() => {
      const box = document.getElementById('box').getBoundingClientRect();
      const se = document.scrollingElement;
      return { top: box.top + se.scrollTop, height: box.height, scrollH: se.scrollHeight, clientH: se.clientHeight, transform: document.getElementById('frame').style.transform };
    });
    const btn = p.getByRole('link', { name: /Epáy/ }).first();
    await btn.scrollIntoViewIfNeeded();
    const r = await btn.boundingBox();
    check(`${w}x${h}: the page scrolls to the whole screen`, m.top >= -0.5 && m.scrollH >= m.top + m.height - 1 && r && r.y >= 0 && r.y + r.height <= h + 0.5, JSON.stringify(m));
    await ctx.close();
  }

  // 4. a board that cannot load: the page says so and offers to try again (it does not open with a hole)
  if (want(4)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    let tries = 0;
    await p.route('**/project/Meet.dc.html*', (route) => { tries++; route.abort(); });
    await p.goto(SITE); await p.waitForTimeout(4000);
    const t = await screenText(p);
    check('a board that fails to load: the page offers to try again, and says to check the connection', /No se pudo abrir la app/.test(t) && /conexión/.test(t) && (await p.getByRole('button', { name: 'Probar de nuevo' }).count()) === 1, `tries ${tries}: ${t}`);
    await ctx.close();
  }

  // 5. a board that throws while drawing: a message and a way back, progress kept
  if (want(5)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Meet.dc.html*', async (route) => {
      const r = await route.fetch(); let body = await r.text();
      body = body.replace(/(<script type="text\/x-dc"[^>]*>)([\s\S]*?)(<\/script>)/, (m, a, src, c) => a + src +
        '\nComponent.prototype.__rv = Component.prototype.renderVals;\nComponent.prototype.renderVals = function () { if (window.__boom) throw new Error("test: Meet breaks"); return this.__rv(); };\n' + c);
      route.fulfill({ response: r, body });
    });
    await toPath(p);
    await p.evaluate(() => { window.__boom = true; });
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /^Jaha!/);
    const t = await screenText(p);
    const restart = p.getByRole('button', { name: 'Volver a empezar' });
    check('a board that throws: «Algo no salió bien.» and a way out', /Algo no salió bien/.test(t) && (await restart.count()) === 1, t);
    await p.unroute('**/project/Meet.dc.html*');
    if (await restart.count()) { await restart.click(); await p.waitForLoadState('networkidle'); await p.waitForTimeout(900); }
    const t2 = await screenText(p);
    check('starting again goes back to the path, progress kept', /^1\.º grado/.test(t2), t2);
    await ctx.close();
  }

  // 6. a slow connection: after 25 s the page says it is still loading, and the app replaces that when it comes
  if (want(6)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    let release; const held = new Promise((ok) => { release = ok; });
    await p.route('**/project/App.dc.html*', async (route) => { await held; route.continue(); });
    await p.goto(SITE); await p.waitForTimeout(26000);
    const t = await screenText(p);
    check('slow: «sigue cargando», not a failure', /sigue cargando/.test(t) && !/No se pudo/.test(t), t);
    release(); await p.waitForTimeout(4000);
    check('slow: the app replaces the message when it comes', /Epáy/.test(await screenText(p)), await screenText(p));
    await ctx.close();
  }

  // 7. no JavaScript: the explanation is on screen, the loading line is not
  if (want(7)) {
    const ctx = await b.newContext({ ...phone, javaScriptEnabled: false }); const p = await ctx.newPage();
    await p.goto(SITE);
    const m = await p.evaluate(() => {
      const ns = [...document.querySelectorAll('.msg')].map((e) => { const r = e.getBoundingClientRect(); return { text: e.innerText.trim().slice(0, 40), x: r.x, w: r.width, shown: getComputedStyle(e).display !== 'none' }; });
      return ns;
    });
    const shown = m.filter((x) => x.shown);
    check('no JavaScript: only the explanation shows, inside the screen', shown.length === 1 && /JavaScript/.test(shown[0].text) && shown[0].x >= 0 && shown[0].x + shown[0].w <= 390.5, JSON.stringify(m));
    await ctx.close();
  }

  // 8. the iPhone's silent switch, simulated: newer iPhones get navigator.audioSession set to 'playback'; older ones
  //    a silent <audio> plays along; the first tap wakes the sound even before Mborevi'i's lines arrive
  if (want(8)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.addInitScript(() => { navigator.audioSession = { type: 'auto' }; });
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await clickName(p, 'link', /Epáy/);
    check('newer iPhone: the audio session says playback after the first tap', (await p.evaluate(() => navigator.audioSession.type)) === 'playback');
    await ctx.close();
  }
  if (want(8)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'iPhone', configurable: true });
      window.__plays = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { window.__plays.push({ src: String(this.src).slice(0, 40), len: String(this.src).length, loop: this.loop }); return play.call(this); };
      window.__contexts = 0;
      const AC = window.AudioContext;
      window.AudioContext = window.webkitAudioContext = class extends AC { constructor(o) { super(o); window.__contexts++; } };
    });
    let uiAt = 0, appAt = 0; const t0 = Date.now();
    p.on('request', (r) => { if (/tp-sound-ui\.js/.test(r.url()) && !uiAt) uiAt = Date.now() - t0; if (/App\.dc\.html/.test(r.url()) && !appAt) appAt = Date.now() - t0; });
    let release; const held = new Promise((ok) => { release = ok; });
    await p.route('**/project/tp-sound-ui.js*', async (route) => { await held; route.continue(); });
    await p.goto(SITE); await p.waitForSelector('text=Epáy'); await p.waitForTimeout(300);
    const welcomeAt = Date.now() - t0;
    await clickName(p, 'link', /Epáy/);
    const info = await p.evaluate(() => ({ plays: window.__plays, contexts: window.__contexts }));
    check('the first tap makes the audio output though the lines are not here yet', info.contexts >= 1, JSON.stringify(info));
    check('no clip can play yet: the phone is not switched to media playback (a parent\'s music goes on)', !info.plays.length, JSON.stringify(info));
    check('Mborevi\'i\'s lines are asked for before the first screen shows', uiAt > 0 && uiAt < welcomeAt, `ui file asked at ${uiAt} ms, App at ${appAt} ms, Welcome at ${welcomeAt} ms`);
    release(); await p.waitForTimeout(1500);
    /* the next tap that wants sound (every listen button calls unlock(); Playwright's evaluate counts as a tap) */
    await p.evaluate(() => window.tpSound.unlock());
    const info2 = await p.evaluate(() => ({ plays: window.__plays }));
    check('older iPhone (any iOS without audioSession): a looping silent <audio> starts with a tap once a clip can play', info2.plays.some((x) => x.loop && /^data:audio\/wav/.test(x.src)), JSON.stringify(info2.plays));
    check('the silent clip is a quarter of a second, not a few samples', info2.plays.some((x) => x.loop && x.len > 10000), info2.plays.map((x) => x.len).join(', ') + ' characters');
    await ctx.close();
  }

  // 9. the share tags and the files they point at; the share picture (site/og.png, which site-images.js draws) names
  //    what can be played as the lessons have it, as index.html's two descriptions do (test-boards.js): each grade
  //    written in full by name, a grade written in part as «Parte de» it. Its address has a version (?v=), changed with
  //    each new picture: a messaging app keeps a link's picture by its address. And site/og.png is the picture
  //    site-images.js draws now, pixel for pixel but for anti-aliasing (at most 100 of its 756,000 pixels with a
  //    channel more than 48 apart): a chip changed, or the Welcome screen, without the picture drawn again fails.
  //    That comparison is site-images.js's own (shareCheck, drawn as its LAUNCH pins it: no hinting, no colour
  //    fringes), which CI also runs on every push (site-images.js --check)
  if (want(9)) {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' });
    const tags = await p.evaluate(() => {
      const m = (s) => (document.querySelector(s) || {}).content || (document.querySelector(s) || {}).href || '';
      return { image: m('meta[property="og:image"]'), url: m('meta[property="og:url"]'), card: m('meta[name="twitter:card"]'), locale: m('meta[property="og:locale"]'),
        icons: [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map((l) => l.getAttribute('href')) };
    });
    const local = (u) => u.replace('https://jorycook.github.io/mborevi-rape/', BASE);
    const got = [];
    for (const u of [local(tags.image), ...tags.icons.map((h) => BASE + h)]) { const r = await p.request.get(u); got.push(r.status() + ' ' + u.replace(BASE, '')); }
    const man = await (await p.request.get(BASE + 'manifest.webmanifest')).json();
    for (const i of man.icons) { const r = await p.request.get(BASE + i.src); got.push(r.status() + ' ' + i.src); }
    check('share tags and icons: every file is there', got.every((g) => g.startsWith('200')) && tags.card === 'summary_large_image' && tags.locale === 'es_PY' && /^https:\/\//.test(tags.image), got.join(', '));
    const chips = (/<div class="chips">([\s\S]*?)<\/div>/.exec(fs.readFileSync(path.join(ROOT, 'tools', 'render', 'site-images.js'), 'utf8')) || [])[1] || '';
    const drawn = [...chips.matchAll(/<span>([^<]*)<\/span>/g)].map((m) => m[1]);
    const written = await p.evaluate(() => { const C = window.tpCourse; return C.ORDER().map((g) => { const w = C.writtenUnits(g), label = C.meta(g).label;
      return !w.now.length ? '' : w.soon.length ? 'Parte de ' + label : label; }).filter(Boolean); });
    const pic = await p.request.get(local(tags.image));
    const same = pic.ok() && Buffer.compare(await pic.body(), fs.readFileSync(path.join(ROOT, 'site', 'og.png'))) === 0;
    check('the share picture names what can be played, as the lessons have it, and its address (site/og.png) has a version', drawn.length > 0 && drawn.join(' · ') === written.join(' · ') && /^https:\/\/[^?#]*\/site\/og\.png\?(.*&)?v=[^&#]+/.test(tags.image) && same,
      `picture: ${drawn.join(' · ')} | lessons: ${written.join(' · ')} | ${tags.image.replace(/^.*\//, '')}`);
    await ctx.close();
    const share = await shareCheck(BASE);
    check('the share picture (site/og.png) is what tools/render/site-images.js draws now (else draw it again, with a new ?v=)', share.ok, share.detail);
  }

  // 10. loading: the runtime is revalidated before it runs; each engine script is revalidated once, however many
  //     boards list it
  if (want(10)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    const seen = [];
    p.on('request', (r) => { const u = r.url(); if (/runtime\/dc\.js|project\/tp-course\.js/.test(u)) seen.push(r.resourceType() + ' ' + u.replace(BASE, '')); });
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForSelector('text=Epáy');
    const dc = seen.filter((x) => /dc\.js/.test(x)), course = seen.filter((x) => /tp-course/.test(x) && /^fetch/.test(x));
    check('the runtime is revalidated, then run', dc.length === 2 && /^fetch/.test(dc[0]) && /^script/.test(dc[1]), dc.join(', '));
    check('the engine is revalidated once for all the boards that list it', course.length === 1, seen.join(', '));
    await ctx.close();
  }

  // 11. runtime details on a test board: inert follows its hole, an option keeps its value, a relative url() in a
  //     board's style points next to the board
  if (want(11)) {
    const ctx = await b.newContext({ serviceWorkers: 'block' }); const p = await ctx.newPage();
    const board = `<!doctype html><html><head><meta charset="utf-8"><style>.bg{background-image:url(pics/a.png)}</style></head><body><x-dc>
<div id="off" inert="{{ no }}"><button>a</button></div><div id="on" inert="{{ yes }}"><button>b</button></div><div id="bare" inert><button>c</button></div>
<select id="sel"><option value="1">one</option><option value="2" selected>two</option></select>
<div id="inl" style="background-image: url(pics/b.png); width: 4px; height: 4px"></div><div id="cls" class="bg"></div>
</x-dc><script type="text/x-dc" data-dc-script>class Component extends DCLogic { renderVals() { return { no: false, yes: true }; } }</script></body></html>`;
    await p.route('**/project/ZzTest.dc.html*', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: board }));
    await p.goto(BASE + 'runtime/board.html?b=ZzTest.dc.html'); await p.waitForSelector('body[data-ready], body[data-error]');
    const m = await p.evaluate(() => ({
      off: document.getElementById('off').hasAttribute('inert'), on: document.getElementById('on').hasAttribute('inert'), bare: document.getElementById('bare').hasAttribute('inert'),
      sel: document.getElementById('sel').value,
      inl: getComputedStyle(document.getElementById('inl')).backgroundImage, cls: getComputedStyle(document.getElementById('cls')).backgroundImage }));
    check('inert="{{ false }}" is not inert, "{{ true }}" and a bare inert are', !m.off && m.on && m.bare, JSON.stringify(m));
    check('an option keeps its value', m.sel === '2', m.sel);
    check('a relative url() in a board\'s style points next to the board', /\/project\/pics\/b\.png/.test(m.inl) && /\/project\/pics\/a\.png/.test(m.cls), m.inl + ' | ' + m.cls);
    await ctx.close();
  }

  // 12. the browser's own Back (the toolbar's and Android's, through a test extension): Chrome skips a history entry
  //     a page added without a tap, which Playwright's goBack does not; Backs in a row must still walk the screens
  if (want(12)) {
    const ext = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-ext-'));
    const run = async (label, setup, want) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-prof-'));
      let ctx = null;
      try {
        ctx = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, viewport: { width: 390, height: 844 },
          args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
        let [sw] = ctx.serviceWorkers();
        if (!sw) sw = await ctx.waitForEvent('serviceworker', { timeout: 15000 });
        const p = ctx.pages()[0] || await ctx.newPage();
        const cdp = await ctx.newCDPSession(p);
        /* read without a user gesture, so that nothing but the taps counts as one */
        const where = async () => {
          if (!p.url().startsWith(SITE)) return 'left';
          const r = await cdp.send('Runtime.evaluate', { expression: APPSTATE + '.screen', userGesture: false, returnByValue: true });
          return r.result.value;
        };
        await p.goto(BASE + 'README.md');
        await setup(p);
        const seen = [await where()];
        for (let i = 0; i < want.length - 1 && seen[seen.length - 1] !== 'left'; i++) {
          await sw.evaluate(() => self.uiBack()); await p.waitForTimeout(900);
          seen.push(await where());
        }
        check('the browser\'s own Back, ' + label, seen.join(' → ') === want.join(' → '), seen.join(' → '));
      } finally { if (ctx) await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); }
    };
    try {
      fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'site-checks back', version: '1', background: { service_worker: 'bg.js' }, permissions: ['tabs'] }));
      fs.writeFileSync(path.join(ext, 'bg.js'), "self.uiBack = async () => { const [t] = await chrome.tabs.query({ active: true }); try { await chrome.tabs.goBack(t.id); return 'ok'; } catch (e) { return 'refused: ' + e.message; } };");
      await run('from a game: tonight, the path, then out', async (p) => { await toPath(p); await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/); },
        ['Meet', 'Tonight', 'Main', 'left']);
      await run('from the start: each screen back to the Moon, then out', async (p) => {
        await p.goto(SITE, { waitUntil: 'networkidle' });
        await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500); await clickName(p, 'link', /Jaha, vamos/);
        await clickName(p, 'button', /^1\.º grado/); await clickName(p, 'link', /Elegir 1\.º grado/); await clickName(p, 'button', /^Más castellano/);
        await clickName(p, 'link', /¡Vamos!/);
      }, ['Ready', 'Home', 'Grade', 'Welcome', 'left']);
      await run('from the big star\'s end: Shine, the path, then out', async (p) => { await toPath(p); await playBigStar(p); },
        ['Check', 'Shine', 'Main', 'left']);
    } finally { fs.rmSync(ext, { recursive: true, force: true }); }
  }

  // 13. Back on a game's or the big star's end screen keeps the star, as the screen's own close button does
  if (want(13)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await toPath(p);
    await clickName(p, 'link', /¡Vamos!/);
    await playMeet(p);
    await p.goBack(); await p.waitForTimeout(800);
    const k1 = await kept(p);
    check('Back on a finished game: the star is kept', keptGames(k1).some((d) => d.meet), JSON.stringify(k1 && k1.done));
    /* the big star of unit 1, with its nights done */
    await playBigStar(p);
    await p.goBack(); await p.waitForTimeout(800);
    const k2 = await kept(p);
    const st = await p.evaluate(APPSTATE);
    check('Back on the finished big star: it lights, Shine shows it (as its close button does), and Mborevi\'i walks on', keptStars(k2).length === 1 && st && st.screen === 'Shine' && st.walk, JSON.stringify(k2 && k2.checks) + ' screen ' + (st && st.screen) + ' walk ' + JSON.stringify(st && st.walk));
    await p.goBack(); await p.waitForTimeout(800);
    const st2 = await p.evaluate(APPSTATE);
    check('…and Back on Shine goes to the path', st2 && st2.screen === 'Main', st2 && st2.screen);
    await ctx.close();
  }

  // 14. progress kept before a unit was put in the middle of a grade (and before the alphabet unit moved up to unit 2)
  //     keeps its stars on the same lessons
  if (want(14)) {
    let old = null;
    try { old = execSync('git show cd96199~1:project/tp-grades.js', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) {}
    if (!old) skip('progress across renumbered lessons', 'no git history here');
    else {
      const ctx = await b.newContext(routed); const p = await ctx.newPage();
      await p.route('**/project/tp-grades.js*', (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: old }));
      await p.goto(SITE, { waitUntil: 'networkidle' });
      await p.evaluate(() => { const C = window.tpCourse; C.store(C.sample('g1', 'L2', C.sessions('g1').findIndex((s) => s.unit === 7))); });
      await p.unroute('**/project/tp-grades.js*');
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
      const units = await p.evaluate((expr) => {
        const C = window.tpCourse; const st = eval(expr);
        return C.units('g1').map((u) => u.gn + ' ' + C.sessions('g1').filter((s) => s.unit === u.n && (s.kind === 'night' ? (st.done[s.id] || {}).ok : st.checks[s.id])).length);
      }, APPSTATE);
      check('lessons renumbered: the stars stay on their lessons (Papapy, Achegety), the new unit is not lit', units.join(' | ') === "Maitei 4 | Achegety 4 | Che rogaygua 4 | Che rete 4 | Che mbo'ehao 4 | Ikatúpa? 0 | Papapy 4 | Ñande yvága 0", units.join(' | '));
      await ctx.close();
    }
  }

  // 15. two copies of the app (an old tab, the home-screen app): one does not wipe what the other kept
  if (want(15)) {
    const ctx = await b.newContext(phone);
    const a = await ctx.newPage(); await toPath(a);
    const c = await ctx.newPage(); await c.goto(SITE, { waitUntil: 'networkidle' }); await c.waitForTimeout(600);
    await clickName(c, 'link', /¡Vamos!/); await playMeet(c); await clickName(c, 'link', /Al juego que sigue/);
    await a.waitForTimeout(500);
    const seen = await a.evaluate(APPSTATE);
    check('the other copy learns of the game at once', seen && Object.values(seen.done || {}).some((d) => d.meet), JSON.stringify(seen && seen.done));
    await holdGrownups(a); await clickName(a, 'button', /Voz sintética/);
    const k = await kept(a);
    check('a change in the other copy keeps the game played here', k && k.voice === false && keptGames(k).some((d) => d.meet), JSON.stringify(k));
    await ctx.close();
  }

  // 16. a star is kept even when the screen after it fails to draw
  if (want(16)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Tonight.dc.html*', breaking('window.__boom'));
    await toPath(p);
    await clickName(p, 'link', /¡Vamos!/); await playMeet(p);
    await p.evaluate(() => { window.__boom = true; });
    await clickName(p, 'link', /Al juego que sigue/);
    const k = await kept(p);
    check('the screen after a star breaks: the star is kept', /Algo no salió bien/.test(await screenText(p)) && keptGames(k).some((d) => d.meet), JSON.stringify(k && k.done));
    await ctx.close();
  }

  // 17. «Volver a empezar» draws the app again from what is loaded (offline too); Back after a failure leaves at once;
  //     a failure again while drawing anew offers to start from scratch, which sets what is kept aside (25 has more)
  if (want(17)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Meet.dc.html*', breaking('window.__boom'));
    await p.goto('about:blank');
    await toPath(p);
    await clickName(p, 'link', /¡Vamos!/);
    await ctx.setOffline(true);
    await p.evaluate(() => { window.__boom = true; });
    await clickName(p, 'link', /^Jaha!/);
    const url = p.url();
    await clickName(p, 'button', /Volver a empezar/);
    const t = await screenText(p);
    check('offline, «Volver a empezar» brings the path back without the network', p.url() === url && /^1\.º grado/.test(t), p.url() + ' | ' + t);
    await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/);
    check('a game that fails once more: no offer to wipe the progress (it was not the redraw that failed)', (await p.getByRole('button', { name: 'Empezar de cero' }).count()) === 0, await screenText(p));
    await ctx.setOffline(false);
    await p.goBack(); await p.waitForTimeout(900);
    check('Back on «Algo no salió bien» leaves at once', p.url() === 'about:blank', p.url());
    await ctx.close();
  }
  if (want(17)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Main.dc.html*', breaking("localStorage.getItem('zz-break-main') && this.props.app && this.props.app.gradeSet"));
    await toPath(p);
    await p.evaluate(() => localStorage.setItem('zz-break-main', '1'));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const first = await p.getByRole('button').allInnerTexts();
    await clickName(p, 'button', /Volver a empezar/);
    const again = await p.getByRole('button').allInnerTexts();
    check('the path breaks on what is kept: after one try, «Empezar de cero» is offered', first.join('|') === 'Volver a empezar' && again.includes('Empezar de cero'), first.join('|') + ' then ' + again.join('|'));
    const said = await screenText(p);
    await clickName(p, 'button', /Empezar de cero/);
    const k = await kept(p), aside = await kept(p, KEY + '-aside');
    check('the offer says the progress is set aside, not erased', /se guarda aparte/.test(said), said);
    check('«Empezar de cero» opens on the Moon, with the progress set aside', /Epáy/.test(await screenText(p)) && k && !k.grade && !keptGames(k).length && k.wipes === 1 && aside && aside.grade === 'g1', await screenText(p) + ' | kept ' + JSON.stringify(k) + ' | aside ' + JSON.stringify(aside).slice(0, 100));
    await ctx.close();
  }

  // 18. a board with a mistake in its code: the page does not send the visitor to check the connection
  if (want(18)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Letters.dc.html*', async (route) => {
      const r = await route.fetch(); const body = (await r.text()).replace(/(<script type="text\/x-dc"[^>]*>)/, '$1\nconst = ;\n');
      route.fulfill({ response: r, body });
    });
    await p.goto(SITE); await p.waitForTimeout(3000);
    const t = await screenText(p);
    check('a code error: «No se pudo abrir la app», not «Revisá la conexión»', /No se pudo abrir la app/.test(t) && !/conexión/.test(t), t);
    await ctx.close();
  }

  // 19. a phone held sideways in Chrome (its bars leave a window as short as 260 px) shows the whole screen: each button
  //     to go on is in the window without scrolling the page (a choice in a list that scrolls by itself, as the grades
  //     and the languages at home do there, once the list is scrolled to it), and a note beside the app says to turn
  //     the phone; a short window on a computer scrolls, and each new screen starts at its top
  if (want(19)) for (const [w, h, label] of [[800, 280, 'a 360-dp Android phone in Chrome'], [802, 293, 'Pixel 5'], [658, 320, 'Galaxy S9+']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const steps = [['link', /Epáy/], ['link', /Jaha, vamos/], ['button', /^1\.º grado/], ['link', /Elegir 1\.º grado/], ['button', /^Más castellano/], ['link', /¡Vamos!/],
      ['link', /A caminar/], ['link', /¡Vamos!/], ['link', /^Jaha!/], ['button', /Upéi/]];
    const cut = [];
    for (const [role, name] of steps) {
      const loc = p.getByRole(role, { name }).first();
      if (role === 'button') await loc.evaluate((el) => {
        for (let x = el.parentNode; x && x !== document.body; x = x.parentNode) {
          if (x.scrollHeight > x.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(x).overflowY)) { el.scrollIntoView({ block: 'nearest' }); return; }
        }
      });
      const r = await loc.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > h + 0.5 || r.x < 0 || r.x + r.width > w + 0.5 || await p.evaluate(() => window.scrollY > 0)) cut.push(String(name) + ' ' + JSON.stringify(r && { y: Math.round(r.y), h: Math.round(r.height) }));
      await loc.click(); await p.waitForTimeout(700);
    }
    const turn = await p.evaluate(() => {
      const t = document.getElementById('turn'), r = t.getBoundingClientRect(), box = document.getElementById('box').getBoundingClientRect();
      return { shown: !t.hidden && r.width > 0, apart: r.left >= box.right, inside: r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight, text: t.innerText };
    });
    check(`phone held sideways (${label}, ${w}x${h}): every button to go on is in the window`, !cut.length, cut.join(', '));
    check(`…and a note beside the app says to turn the phone`, turn.shown && turn.apart && turn.inside && /Girá el teléfono/.test(turn.text), JSON.stringify(turn));
    await ctx.close();
  }
  if (want(19)) {
    /* a phone in split screen: its window is short and wide while the phone is upright. It is not taken for a phone held
       sideways (it scrolls, with no note); a phone held sideways still is. The screen is set apart from the window */
    const ctx = await b.newContext({ viewport: { width: 412, height: 240 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const shape = async (w, h, sw, sh, type) => {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true, screenWidth: sw, screenHeight: sh,
        screenOrientation: { type, angle: type.indexOf('landscape') === 0 ? 90 : 0 } });
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
      return p.evaluate(() => ({ s: parseFloat(/scale\(([\d.]+)\)/.exec(document.getElementById('frame').style.transform)[1]), note: !document.getElementById('turn').hidden }));
    };
    const split = await shape(412, 240, 412, 915, 'portraitPrimary');
    const side = await shape(802, 293, 851, 393, 'landscapePrimary');
    check('a phone in split screen is not taken for one held sideways: the app scrolls, with no note to turn it', split.s >= 0.6 && !split.note, JSON.stringify(split));
    check('…while a phone held sideways still shows the whole screen, with the note', side.s < 0.4 && side.note, JSON.stringify(side));
    await ctx.close();
  }
  if (want(19)) {
    /* upright, and on a tablet held sideways, no note */
    const notes = [];
    for (const vp of [{ width: 390, height: 844 }, { width: 1024, height: 700 }]) {
      const ctx = await b.newContext({ viewport: vp, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
      notes.push(await p.evaluate(() => !document.getElementById('turn').hidden));
      await ctx.close();
    }
    check('no note to turn the phone upright, nor on a tablet held sideways', notes.every((x) => !x), JSON.stringify(notes));
  }
  if (want(19)) {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 } }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    await clickName(p, 'link', /Epáy/); await p.waitForTimeout(400);
    await clickName(p, 'link', /Jaha, vamos/);
    const m = await p.evaluate(() => ({ y: window.scrollY, h1: (document.querySelector('#frame h1') || {}).innerText }));
    check('short window: the next screen starts at its top', m.y === 0 && /grado/.test(m.h1 || ''), JSON.stringify(m));
    await ctx.close();
  }

  // 20. a long press on a button opens no link menu; the browser's zoom made during a visit enlarges the app
  if (want(20)) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 657 } }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const prevented = await p.evaluate(() => {
      const a = document.querySelector('#frame a[href]');
      const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      a.dispatchEvent(e);
      return e.defaultPrevented;
    });
    check('a long press on a button opens no link menu (Android)', prevented);
    const m = await p.evaluate(() => {
      const w0 = document.getElementById('box').getBoundingClientRect().width;
      /* Ctrl + to 150%: the window keeps its size, its CSS pixels shrink, the device pixel ratio grows */
      const z = 1.5, iw = window.innerWidth / z, ih = window.innerHeight / z, r = window.devicePixelRatio * z;
      Object.defineProperty(window, 'innerWidth', { get: () => iw, configurable: true });
      Object.defineProperty(window, 'innerHeight', { get: () => ih, configurable: true });
      Object.defineProperty(window, 'devicePixelRatio', { get: () => r, configurable: true });
      window.dispatchEvent(new Event('resize'));
      return { before: w0, after: document.getElementById('box').getBoundingClientRect().width };
    });
    check('the browser\'s zoom enlarges the app (the page scrolls)', Math.abs(m.after * 1.5 / m.before - 1.5) < 0.02, JSON.stringify(m));
    await ctx.close();
  }
  if (want(20)) {
    /* the window's outer size can read 0 while the page is still being read (about half of the loads, in Chromium): the
       first zoom made afterwards still enlarges the app */
    const ctx = await b.newContext({ viewport: { width: 1366, height: 657 } }); const p = await ctx.newPage();
    await p.addInitScript(() => {
      let reads = 0;
      Object.defineProperty(window, 'outerWidth', { get: () => (reads++ < 1 ? 0 : 1366), configurable: true });
      Object.defineProperty(window, 'outerHeight', { get: () => (reads < 2 ? 0 : 760), configurable: true });
    });
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const m = await p.evaluate(() => {
      const w0 = document.getElementById('box').getBoundingClientRect().width;
      const z = 1.5, iw = window.innerWidth / z, ih = window.innerHeight / z, r = window.devicePixelRatio * z;
      Object.defineProperty(window, 'innerWidth', { get: () => iw, configurable: true });
      Object.defineProperty(window, 'innerHeight', { get: () => ih, configurable: true });
      Object.defineProperty(window, 'devicePixelRatio', { get: () => r, configurable: true });
      window.dispatchEvent(new Event('resize'));
      return { before: w0, after: document.getElementById('box').getBoundingClientRect().width };
    });
    check('the zoom is kept even when the window\'s size read 0 at first', Math.abs(m.after * 1.5 / m.before - 1.5) < 0.02, JSON.stringify(m));
    await ctx.close();
  }

  // 21. sound: nothing starts while the page is put aside; with the voice off, the phone is not switched to media
  //     playback; an audio session the page may not set falls back to the silent <audio>; a board on its own is silent
  if (want(21)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.addInitScript(() => {
      window.__contexts = 0;
      const AC = window.AudioContext;
      window.AudioContext = class extends AC { constructor(o) { super(o); window.__contexts++; } };
    });
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    await clickName(p, 'link', /Epáy/);
    const n = await p.evaluate(() => {
      const before = window.__contexts;
      Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      window.tpCourse.say(window.tpCourse.VOICE.star);
      return { before, after: window.__contexts, any: window.tpSound.any() };
    });
    check('a line due after the page is put aside starts no sound', n.before >= 1 && n.after === n.before && n.any, JSON.stringify(n));
    await ctx.close();
  }
  if (want(21)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.addInitScript((k) => { navigator.audioSession = { type: 'auto' }; localStorage.setItem(k, JSON.stringify({ v: 1, voice: false, done: {}, checks: {} })); }, KEY);
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    await clickName(p, 'link', /Epáy/);
    check('voice off: a tap leaves the audio session as it was', (await p.evaluate(() => navigator.audioSession.type)) === 'auto');
    await ctx.close();
  }
  if (want(21)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'iPhone', configurable: true });
      navigator.audioSession = { get type() { return 'auto'; }, set type(v) {} };
      window.__plays = 0;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { if (this.loop) window.__plays++; return play.call(this); };
    });
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    await clickName(p, 'link', /Epáy/);
    check('an audio session the page may not set (a frame): the silent <audio> plays instead', (await p.evaluate(() => window.__plays)) >= 1);
    await ctx.close();
  }
  if (want(21)) {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    await p.addInitScript(() => { window.__contexts = 0; const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(o) { super(o); window.__contexts++; } }; });
    await p.goto(BASE + 'runtime/board.html?b=Shine.dc.html'); await p.waitForSelector('body[data-ready], body[data-error]'); await p.waitForTimeout(500);
    check('the big star\'s cheer on its own (the canvas) makes no sound', (await p.evaluate(() => window.__contexts)) === 0);
    await ctx.close();
  }
  if (want(21)) {
    /* Mborevi'i's lines are asked for when the engine runs, not when the whole app has loaded: with one board late, the
       request still goes out long before the first screen */
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    let uiAt = 0; const t0 = Date.now();
    p.on('request', (r) => { if (/tp-sound-ui\.js/.test(r.url()) && !uiAt) uiAt = Date.now() - t0; });
    await p.route('**/project/Sky.dc.html*', async (route) => { await new Promise((ok) => setTimeout(ok, 3000)); route.continue(); });
    await p.goto(SITE); await p.waitForSelector('text=Epáy', { timeout: 20000 });
    const shown = Date.now() - t0;
    check('the lines are asked for before the app has loaded (a late board does not hold them back)', uiAt > 0 && uiAt < 2500 && shown >= 3000, `asked at ${uiAt} ms, first screen at ${shown} ms`);
    await ctx.close();
  }

  // 22. a board that comes slowly but steadily (a throttled prepaid line) is waited for: only a stall gives up
  if (want(22)) {
    const srv = http.createServer(async (req, res) => {
      try {
        const r = await fetch(BASE + req.url.slice(1));
        const buf = Buffer.from(await r.arrayBuffer());
        res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'no-store' });
        if (/Story\.dc\.html/.test(req.url)) {
          const n = 10, size = Math.ceil(buf.length / n);
          for (let i = 0; i < n; i++) { res.write(buf.subarray(i * size, (i + 1) * size)); await new Promise((ok) => setTimeout(ok, 2000)); }
          res.end();
        } else res.end(buf);
      } catch (e) { res.writeHead(502); res.end(); }
    });
    await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    let t = '';
    for (let i = 0; i < 70 && !/Epáy|No se pudo/.test(t); i++) { await p.waitForTimeout(500); t = await screenText(p).catch(() => ''); }
    check('a board that takes 20 s to come, steadily, is waited for', /Epáy/.test(t), t);
    await ctx.close();
    srv.close();
  }

  // 22b. a first visit on a slow line over HTTP/2, as GitHub Pages serves: Chrome asks for the boards to come one after
  //      another, so the last ones get nothing for a long while though the line is busy; they are waited for, and the
  //      app starts (a server of our own, over TLS, behind a line paced at 24 kbit/s with 400 ms there and back)
  if (want(22)) await slowH2(b);
  if (want(22)) await slowH2(b, [30, 42]);

  // 23. lessons changed after progress was kept: a unit taken out does not light the one that takes its place; a unit
  //     renamed is dark until window.__tpRenamed says so, then lit (its stars were kept meanwhile); two copies with
  //     different lessons open at once (a deploy that put a unit in) light only what was played
  if (want(23)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await p.evaluate(() => { const C = window.tpCourse; C.store(C.sample('g1', 'L2', C.sessions('g1').findIndex((s) => s.unit === 6))); });
    await p.route('**/project/tp-grades.js*', lessons('var u = window.__tpGrades.g1.units; u.splice(4, 1); u.forEach(function (x, i) { x.n = i + 1; });'));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const out = await p.evaluate(UNITS);
    check('a unit taken out: the unit after it is not lit in its place', out === "Maitei 4 | Achegety 4 | Che rogaygua 4 | Che rete 4 | Ikatúpa? 0 | Papapy 0 | Ñande yvága 0", out);
    await p.unroute('**/project/tp-grades.js*');
    await p.route('**/project/tp-grades.js*', lessons("window.__tpGrades.g1.units[3].gn = 'Che retekuéra';"));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const dark = await p.evaluate(UNITS);
    await p.unroute('**/project/tp-grades.js*');
    await p.route('**/project/tp-grades.js*', lessons("window.__tpGrades.g1.units[3].gn = 'Che retekuéra'; window.__tpRenamed['g1:Che rete'] = 'g1:Che retekuéra';"));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const lit = await p.evaluate(UNITS);
    check('a unit renamed: dark until __tpRenamed says so, then lit again (and the unit taken out before is back too)', /Che retekuéra 0/.test(dark) && /Che retekuéra 4/.test(lit) && /Che mbo'ehao 4/.test(lit), dark + ' → ' + lit);
    await ctx.close();
  }
  if (want(23)) {
    const ctx = await b.newContext(routed);
    const insert = "var u = window.__tpGrades.g1.units; u.splice(2, 0, { n: 0, gn: 'Ñañembosarái', es: 'Jugamos', nights: [{ gn: 'Ñañembosarái 1', es: 'Jugamos 1', words: u[0].nights[0].words }] }); u.forEach(function (x, i) { x.n = i + 1; });";
    const old = await ctx.newPage(); await toPath(old); /* the copy left open from before the deploy */
    const neu = await ctx.newPage();
    await neu.route('**/project/tp-grades.js*', lessons(insert));
    await neu.goto(SITE, { waitUntil: 'networkidle' }); await neu.waitForTimeout(600);
    await neu.evaluate(() => { const C = window.tpCourse; const st = C.sample('g1', 'L2', 0); st.done = { g1u03n1: { meet: 1 } }; C.store(st); });
    await old.waitForTimeout(600);
    await holdGrownups(old); await clickName(old, 'button', /Voz sintética/); /* the old copy writes */
    const k = await kept(old);
    await neu.reload({ waitUntil: 'networkidle' }); await neu.waitForTimeout(800);
    const st = await neu.evaluate(APPSTATE);
    check('two copies with different lessons: each lights only what was played', st && st.done.g1u03n1 && !st.done.g1u04n1 && k && k.done.g1['Ñañembosarái / Ñañembosarái 1'] && !k.done.g1['Che rogaygua / Che sy ha che ru'], JSON.stringify(st && st.done) + ' | kept ' + JSON.stringify(k && k.done));
    await ctx.close();
  }

  // 24. a copy left open (an old tab on the Moon, next to the app on the home screen) does not put its own grade,
  //     language or voice back over the ones chosen in another copy
  if (want(24)) {
    const ctx = await b.newContext(phone);
    const idle = await ctx.newPage(); await idle.goto(SITE, { waitUntil: 'networkidle' }); await idle.waitForTimeout(600);
    const a = await ctx.newPage(); await toPath(a);
    await clickName(a, 'link', /¡Vamos!/); await playMeet(a); await clickName(a, 'link', /Al juego que sigue/);
    await idle.waitForTimeout(600);
    const seen = await idle.evaluate(APPSTATE);
    let k = await kept(a);
    check('a copy left open on the Moon learns of the game, and does not undo the grade chosen in the other', k && k.grade === 'g1' && k.track && seen && Object.keys(seen.done || {}).length === 1, JSON.stringify(k));
    await a.goBack(); await a.waitForTimeout(800);
    await holdGrownups(a); await clickName(a, 'button', /Voz sintética/);
    await idle.waitForTimeout(600);
    const third = await ctx.newPage(); await third.goto(SITE, { waitUntil: 'networkidle' }); await third.waitForTimeout(800);
    k = await kept(third);
    check('…and the next visit starts on the path, with the voice still off', /^1\.º grado/.test(await screenText(third)) && k && k.voice === false, (await screenText(third)) + ' | ' + JSON.stringify(k));
    await ctx.close();
  }

  // 25. «Empezar de cero»: a copy open at the time starts over too and puts nothing back; opened again with the same
  //     app, the progress stays aside; once the app has changed (a new version) it comes back
  if (want(25)) {
    const ctx = await b.newContext(routed);
    const other = await ctx.newPage(); await toPath(other);
    await clickName(other, 'link', /¡Vamos!/); await playMeet(other); await clickName(other, 'link', /Al juego que sigue/);
    /* the pages from here on are served the same files (the path made to break while 'zz-break-main' is set), so that
       they are the same version of the app; only the last one is served a new version */
    const broken = breaking("localStorage.getItem('zz-break-main') && this.props.app && this.props.app.gradeSet");
    const p = await ctx.newPage();
    await p.route('**/project/Main.dc.html*', broken);
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.setItem('zz-break-main', '1'));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    await clickName(p, 'button', /Volver a empezar/);
    await clickName(p, 'button', /Empezar de cero/);
    await other.waitForTimeout(800);
    const o = await other.evaluate(APPSTATE);
    check('a copy open at the time of «Empezar de cero» starts over too', o && o.screen === 'Welcome' && !Object.keys(o.done || {}).length, o && o.screen);
    await clickName(other, 'link', /Epáy/);
    const k = await kept(p), aside = await kept(p, KEY + '-aside');
    check('…and puts nothing of before back', k && !keptGames(k).length && !k.grade && keptGames(aside).some((d) => d.meet), JSON.stringify(k) + ' | aside ' + JSON.stringify(aside).slice(0, 120));
    await p.evaluate(() => localStorage.removeItem('zz-break-main'));
    const same = await ctx.newPage(); await same.route('**/project/Main.dc.html*', broken);
    await same.goto(SITE, { waitUntil: 'networkidle' }); await same.waitForTimeout(800);
    const s1 = await same.evaluate(APPSTATE);
    check('opened again with the same app: the progress stays aside', s1 && s1.screen === 'Welcome' && !Object.keys(s1.done || {}).length && (await kept(same, KEY + '-aside')), s1 && s1.screen);
    const flaky = await ctx.newPage(); await flaky.route('**/project/Main.dc.html*', broken);
    let dropped = 0;
    await flaky.route('**/project/tp-sky.js*', (route) => {
      if (route.request().resourceType() === 'fetch' && !dropped) { dropped++; return route.abort('connectionreset'); }
      return route.continue();
    });
    await flaky.goto(SITE, { waitUntil: 'networkidle' }); await flaky.waitForTimeout(800);
    const s3 = await flaky.evaluate(APPSTATE);
    check('…also on a visit whose download of a script broke off (the same files)', dropped === 1 && s3 && s3.screen === 'Welcome' && (await kept(flaky, KEY + '-aside')), `dropped ${dropped}, ${s3 && s3.screen}`);
    const next = await ctx.newPage(); await next.route('**/project/Main.dc.html*', broken);
    await next.route('**/project/tp-sky.js*', async (route) => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()) + '\n/* a new version */\n' }); });
    await next.goto(SITE, { waitUntil: 'networkidle' }); await next.waitForTimeout(800);
    const s2 = await next.evaluate(APPSTATE);
    check('once the app has changed, the progress comes back: on the path, the game played', s2 && s2.screen === 'Main' && Object.keys(s2.done || {}).length === 1 && !(await kept(next, KEY + '-aside')), (s2 && s2.screen) + ' ' + JSON.stringify(s2 && s2.done));
    await ctx.close();
  }

  // 26. history after a failure: reloaded in a game, a path that fails at start lets Back leave at once (the entries
  //     above the page's own are taken back before the app starts); a game that breaks, then «Volver a empezar» and
  //     «¡Vamos!» straight away: tonight still gets its own entry, so Back goes to the path
  if (want(26)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Main.dc.html*', breaking("localStorage.getItem('zz-break-main') && this.props.app && this.props.app.gradeSet"));
    await p.goto('about:blank');
    await toPath(p); await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/);
    const deep = await p.evaluate(() => history.state && history.state.tpDepth);
    await p.evaluate(() => localStorage.setItem('zz-break-main', '1'));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
    const t = await screenText(p);
    const d = await p.evaluate(() => history.state && history.state.tpDepth);
    await p.goBack(); await p.waitForTimeout(900);
    check('reloaded in a game, the path fails at start: Back leaves at once', deep === 2 && /Algo no salió bien/.test(t) && !d && p.url() === 'about:blank', `depth ${deep} → ${d}; ${t.slice(0, 30)}; then ${p.url()}`);
    await ctx.close();
  }
  if (want(26)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Meet.dc.html*', breaking('window.__boom'));
    await toPath(p); await clickName(p, 'link', /¡Vamos!/);
    await p.evaluate(() => { window.__boom = true; });
    await p.getByRole('link', { name: /^Jaha!/ }).first().click(); await p.waitForTimeout(250);
    await p.evaluate(() => { window.__boom = false; });
    await p.getByRole('button', { name: /Volver a empezar/ }).click(); await p.waitForTimeout(250);
    await p.getByRole('link', { name: /¡Vamos!/ }).first().click(); await p.waitForTimeout(900);
    const st = await p.evaluate('({ d: history.state && history.state.tpDepth, s: (' + APPSTATE + ' || {}).screen })');
    await p.goBack(); await p.waitForTimeout(900);
    const back = await p.evaluate(APPSTATE);
    check('a game breaks, then «Volver a empezar» and «¡Vamos!» at once: Back from tonight goes to the path', st.d === 1 && st.s === 'Tonight' && back && back.screen === 'Main', JSON.stringify(st) + ' then ' + (back && back.screen));
    await ctx.close();
  }

  // 27. a double tap on a game's last button: the second tap does not also answer the next screen's button, which sits
  //     in the same place
  if (want(27)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await toPath(p); await clickName(p, 'link', /¡Vamos!/); await playMeet(p);
    const r = await p.getByRole('link', { name: /Al juego que sigue/ }).first().boundingBox();
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    await p.touchscreen.tap(x, y); await p.waitForTimeout(120); await p.touchscreen.tap(x, y); await p.waitForTimeout(900);
    const st = await p.evaluate(APPSTATE);
    const under = await p.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); const a = el && el.closest('a'); return a ? a.innerText.replace(/\s+/g, ' ') : null; }, [x, y]);
    check('a double tap on «Al juego que sigue» stops on tonight\'s games (whose own button is under the same spot)', st && st.screen === 'Tonight' && !!under, (st && st.screen) + ' | under the tap: ' + under);
    await ctx.close();
  }

  // 28. a file the site does not have (a deploy that left it out) is the site's fault: «Probá de nuevo en un rato»,
  //     not «Revisá la conexión»
  if (want(28)) for (const f of ['project/tp-sky.js', 'runtime/dc.js']) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/' + f + '*', (r) => r.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' }));
    await p.goto(SITE);
    let t = '';
    for (let i = 0; i < 60 && !/No se pudo|Epáy/.test(t); i++) { await p.waitForTimeout(250); t = await screenText(p).catch(() => ''); }
    check(`${f} missing from the site: not sent to check the connection`, /No se pudo abrir la app/.test(t) && !/conexión/.test(t), t);
    await ctx.close();
  }

  // 29. a screen that breaks just after the app asked the history to go back: «Algo no salió bien» stays on the site
  //     (the page is not taken back past its own entry), with two pages before the site; the next Back leaves. With the
  //     browser's own Back (a test extension), as check 12
  if (want(29)) {
    const ext = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-ext-'));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-prof-'));
    let ctx = null;
    try {
      fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'site-checks back', version: '1', background: { service_worker: 'bg.js' }, permissions: ['tabs'] }));
      fs.writeFileSync(path.join(ext, 'bg.js'), "self.uiBack = async () => { const [t] = await chrome.tabs.query({ active: true }); try { await chrome.tabs.goBack(t.id); return 'ok'; } catch (e) { return 'refused: ' + e.message; } };");
      ctx = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, serviceWorkers: 'block', viewport: { width: 390, height: 844 },
        args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
      let [sw] = ctx.serviceWorkers();
      if (!sw) sw = await ctx.waitForEvent('serviceworker', { timeout: 15000 });
      const p = ctx.pages()[0] || await ctx.newPage();
      const back = async () => { await sw.evaluate(() => self.uiBack()); await p.waitForTimeout(1000); };
      const before = async () => { await p.goto(BASE + 'README.md'); await p.goto(BASE + 'MEC.md'); };
      /* Back on the big star, not finished, as the path breaks */
      await p.route('**/project/Main.dc.html*', breaking('window.__boom'));
      await before(); await toPath(p);
      await p.evaluate(() => { const C = window.tpCourse; C.store(C.sample('g1', 'L2', 3)); });
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
      await clickName(p, 'link', /¡Vamos!/);
      const open = await p.evaluate(APPSTATE);
      await p.evaluate(() => { window.__boom = true; });
      await back();
      const t1 = p.url().startsWith(SITE) ? await screenText(p) : 'left for ' + p.url();
      await back();
      check('Back on the big star as the path breaks: «Algo no salió bien» on the site, and the next Back leaves', open && open.screen === 'Check' && /Algo no salió bien/.test(t1) && p.url() === BASE + 'MEC.md', (open && open.screen) + ' | ' + t1.slice(0, 40) + ' | then ' + p.url());
      /* the night's last game ends and the path's walk breaks as it starts */
      await p.unroute('**/project/Main.dc.html*');
      await p.route('**/project/Main.dc.html*', breaking('window.__boom && (window.__n = (window.__n || 0) + 1) > 1'));
      await before(); await p.goto(SITE, { waitUntil: 'networkidle' });
      /* only the first night's last game left (what the first part kept is cleared: progress is only ever added) */
      await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g1', 'L2', 0); st.done = { g1u01n1: { pick: 1, say: 1 } }; C.store(st); });
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
      await clickName(p, 'link', /¡Vamos!/); await playMeet(p);
      await p.evaluate(() => { window.__boom = true; window.__n = 0; });
      await clickName(p, 'link', /Al juego que sigue/); await p.waitForTimeout(800);
      const t2 = p.url().startsWith(SITE) ? await screenText(p) : 'left for ' + p.url();
      check('the night\'s last game ends as the path\'s walk breaks: «Algo no salió bien» on the site', /Algo no salió bien/.test(t2), t2.slice(0, 60));
    } finally { if (ctx) await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(ext, { recursive: true, force: true }); }
  }

  // 30. a download of the page's own files that breaks off halfway (the runtime, React, an engine script): it is asked
  //     for again and the app starts, and the version mark is the same as on a visit where nothing broke off
  if (want(30)) {
    const cut = new Set();
    const srv = http.createServer(async (req, res) => {
      try {
        const r = await fetch(BASE + req.url.slice(1));
        const buf = Buffer.from(await r.arrayBuffer());
        res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'content-length': buf.length, 'cache-control': 'max-age=600' });
        const name = req.url.split('?')[0];
        if (srv.cutting && /(runtime\/dc\.js|react-dom\.production\.min\.js|tp-sky\.js)$/.test(name) && !cut.has(name)) {
          cut.add(name);
          res.write(buf.subarray(0, buf.length >> 1));
          setTimeout(() => res.socket.destroy(), 50);
        } else res.end(buf);
      } catch (e) { try { res.writeHead(502); res.end(); } catch (e2) {} }
    });
    await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
    const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
    const visit = async (cutting) => {
      srv.cutting = cutting;
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await p.goto(url);
      let t = '';
      for (let i = 0; i < 80 && !/Epáy|No se pudo/.test(t); i++) { await p.waitForTimeout(250); t = await screenText(p).catch(() => ''); }
      await p.waitForTimeout(1500);
      const mark = await p.evaluate(() => (window.DC && window.DC.build()) || '').catch(() => '');
      await ctx.close();
      return { t, mark };
    };
    const plain = await visit(false);
    const broken = await visit(true);
    check('downloads that break off halfway (runtime, React, a script) are asked for again: the app starts', /Epáy/.test(broken.t) && cut.size === 3, `${broken.t.slice(0, 40)} | broke off: ${[...cut].join(', ')}`);
    check('…and its version mark is the one of a visit where nothing broke off', !!plain.mark && broken.mark === plain.mark, `${plain.mark} / ${broken.mark}`);
    srv.close();
  }

  // 31. the games: a round's word plays by itself (no speaker tap); the new games (¿sí o no?, the catch, and the
  //     story's pictures put in order, whose question Mborevi'i asks as it opens) played to their end, where the
  //     phone's Back keeps their star; a night half played under the earlier rotation finishes with one more game
  if (want(31)) {
    /* progress with tonight's first game played on night `id`, the next one ready to open from tonight's list */
    const seed = async (p, grade, id, had) => {
      await p.goto(SITE, { waitUntil: 'networkidle' });
      await p.evaluate(([grade, id, had]) => {
        localStorage.clear();
        const C = window.tpCourse;
        const st = C.sample(grade, 'L2', C.sessions(grade).findIndex((s) => s.id === id));
        st.done[id] = had;
        C.store(st);
      }, [grade, id, had]);
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(700);
      await clickName(p, 'link', /¡Vamos!/);
    };
    /* every answer of each round, by its label, until the end card's «Jaha!» shows */
    const playToEnd = async (p, answers) => {
      for (let i = 0; i < 60 && !(await p.getByRole('link', { name: /Seguir/ }).count()); i++) {
        const n = await p.locator(answers).count();
        for (let k = 0; k < n; k++) await p.locator(answers).nth(k).dispatchEvent('click').catch(() => {});
        await p.waitForTimeout(500);
      }
      return (await p.getByRole('link', { name: /Seguir/ }).count()) > 0;
    };
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.addInitScript(() => {
      window.__played = [];
      const wrap = () => { const S = window.tpSound; if (!S || S.__wrapped) return; const play = S.play; S.play = function (k) { window.__played.push([k, Date.now()]); return play.apply(this, arguments); }; S.__wrapped = 1; };
      document.addEventListener('DOMContentLoaded', () => { const t = setInterval(wrap, 50); setTimeout(() => clearInterval(t), 20000); });
    });
    /* Pick, by ear: the word comes without a tap on the speaker */
    await seed(p, 'pre', 'preu01n1', { meet: 1 });
    await p.evaluate(() => { window.__played = []; });
    await clickName(p, 'link', /^Jaha!/);
    await p.waitForTimeout(1200);
    const st0 = await p.evaluate(APPSTATE);
    const heard = await p.evaluate(() => window.__played.map((x) => x[0]));
    check('a listening round plays its word by itself (Pick, by ear)', st0 && st0.screen === 'Pick' && heard.some((k) => /^w:/.test(k)), (st0 && st0.screen) + ' | played ' + heard.join(', '));
    /* «Ehendu porã» (¿sí o no?), then Back on its end: the star is kept */
    await seed(p, 'pre', 'preu01n3', { meet: 1 });
    await clickName(p, 'link', /^Jaha!/);
    const st1 = await p.evaluate(APPSTATE);
    const ended1 = await playToEnd(p, '#frame button[aria-label="Héẽ, sí"], #frame button[aria-label="Nahániri, no"]');
    await p.goBack(); await p.waitForTimeout(800);
    const k1 = await kept(p);
    check('«Ehendu porã» played to its end; Back there keeps its star', st1 && st1.screen === 'YesNo' && ended1 && k1 && k1.done.pre && Object.values(k1.done.pre).some((d) => d.yesno), (st1 && st1.screen) + ' ended ' + ended1 + ' | ' + JSON.stringify(k1 && k1.done.pre).slice(0, 120));
    /* «Ejapyhy mbyja» (atrapá la estrella), the same */
    await seed(p, 'pre', 'preu01n2', { meet: 1 });
    await clickName(p, 'link', /^Jaha!/);
    const st2 = await p.evaluate(APPSTATE);
    const ended2 = await playToEnd(p, '#frame button[aria-label^="Dibujo:"]');
    await p.goBack(); await p.waitForTimeout(800);
    const k2 = await kept(p);
    check('«Ejapyhy mbyja» played to its end; Back there keeps its star', st2 && st2.screen === 'Catch' && ended2 && k2 && k2.done.pre && Object.values(k2.done.pre).some((d) => d.catch), (st2 && st2.screen) + ' ended ' + ended2 + ' | ' + JSON.stringify(k2 && k2.done.pre).slice(0, 120));
    /* «Mba'épa ojehu raẽ?» (the story's pictures put in order), after the story: Mborevi'i asks it as it opens, and
       it is played to its end, where Back keeps its star */
    await seed(p, 'pre', 'preu06n3', { meet: 1, story: 1 });
    await p.evaluate(() => { window.__played = []; });
    await clickName(p, 'link', /^Jaha!/);
    await p.waitForTimeout(1500);
    const st4 = await p.evaluate(APPSTATE);
    const asked4 = await p.evaluate(() => window.__played.map((x) => x[0]));
    const ended4 = await playToEnd(p, '#frame button[aria-label^="Dibujo:"]');
    await p.goBack(); await p.waitForTimeout(800);
    const k4 = await kept(p);
    check('«Mba\'épa ojehu raẽ?» asked as it opens, played to its end; Back there keeps its star', st4 && st4.screen === 'Order' && asked4.includes("u:mba'épa ojehu raẽ") && ended4 && k4 && k4.done.pre && Object.values(k4.done.pre).some((d) => d.order), (st4 && st4.screen) + ' | played ' + asked4.join(', ') + ' | ended ' + ended4 + ' | ' + JSON.stringify(k4 && k4.done.pre).slice(0, 120));
    /* a night half played under the earlier rotation (meet and pick, where the rotation now gives the catch game):
       the game played keeps its place, and one game is left, the one still to play */
    await seed(p, 'pre', 'preu01n2', { meet: 1, pick: 1 });
    await clickName(p, 'link', /^Jaha!/);
    const st3 = await p.evaluate(APPSTATE);
    check('a night half played under the earlier rotation finishes with the one game left', st3 && st3.screen === 'Say', st3 && st3.screen);
    await ctx.close();
  }

  // 32. without a connection (sw.js): after one visit with a connection the app opens offline, on the path and with
  //     the voice of its grade: a new visit while the browser may still keep its files (A), one after they expired (B),
  //     a reload (C). A deploy is picked up at the next visit with a connection, and kept for the next one without.
  //     The kill switch shown in README takes the worker and its copies away. Our own server, as GitHub Pages serves;
  //     «without a connection» is the browser offline and the server dropping every connection
  if (want(32)) {
    const site = await pagesLike();
    const { START, text, copied, visit, offline, words, firstVisit } = visits(site);
    try {
      {
        const ctx = await b.newContext(phone);
        const { p, kept } = await firstVisit(ctx);
        check('one visit with a connection: the service worker is in charge, with a copy of every file the page loaded', kept);
        await p.close();
        await offline(ctx, true);
        const a = await visit(ctx);
        const voice = await words(a.p);
        check('without a connection, a new visit opens on the path (A: files the browser may still keep)', /NOCHE 3 DE 3/.test(a.t), a.t);
        check('…with the voice of its grade', voice > 0, voice + ' word clips');
        try { await a.p.reload({ waitUntil: 'load', timeout: 20000 }); } catch (e) {}
        let c = '';
        for (let i = 0; i < 30 && !/NOCHE|No se pudo/.test(c); i++) { await a.p.waitForTimeout(300); c = await text(a.p); }
        check('without a connection, a reload opens on the path (C)', /NOCHE 3 DE 3/.test(c), c);
        await offline(ctx, false);
        await ctx.close();
      }
      {
        site.set({ maxAge: 2 });
        const ctx = await b.newContext(phone);
        const { p } = await firstVisit(ctx);
        await p.close();
        await new Promise((ok) => setTimeout(ok, 3500));
        await offline(ctx, true);
        const v = await visit(ctx);
        check('without a connection, a visit after the browser\'s own copies expired opens on the path (B)', /NOCHE 3 DE 3/.test(v.t), v.t);
        await offline(ctx, false);
        site.set({ maxAge: 600 });
        await ctx.close();
      }
      {
        const ctx = await b.newContext(phone);
        const { p } = await firstVisit(ctx);
        await p.close();
        const sky = fs.readFileSync(path.join(ROOT, 'project', 'tp-sky.js'), 'utf8');
        site.set({ files: { '/project/tp-sky.js': sky + '\nwindow.__tpDeployed = "two";\n' } });
        const v1 = await visit(ctx);
        const d1 = await v1.p.evaluate(() => window.__tpDeployed || '').catch(() => '');
        check('a deploy is picked up at the next visit with a connection', d1 === 'two', d1 || 'the old file: ' + v1.t);
        await copied(v1.p);
        await v1.p.close();
        await offline(ctx, true);
        const v2 = await visit(ctx);
        const d2 = await v2.p.evaluate(() => window.__tpDeployed || '').catch(() => '');
        check('…and kept for the next visit without one', /NOCHE/.test(v2.t) && d2 === 'two', d2 + ' | ' + v2.t);
        await v2.p.close();
        await offline(ctx, false);
        /* the kill switch, as README shows it, published as sw.js */
        const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
        const kill = (/```js\n(\/\* Mborevi Rape's service worker, turned off[\s\S]*?)```/.exec(readme) || [])[1];
        if (!kill) check('README shows the kill switch', false);
        else {
          site.set({ files: { '/sw.js': kill } });
          const v3 = await visit(ctx);
          let left = null, calm = 0;
          for (let i = 0; i < 40 && calm < 2; i++) {
            await v3.p.waitForTimeout(500);
            left = await v3.p.evaluate(async () => {
              const regs = await navigator.serviceWorker.getRegistrations();
              regs.forEach((r) => r.update().catch(() => {}));
              return { workers: regs.length, copies: (await caches.keys()).filter((n) => n.indexOf('mborevi-rape-') === 0).length };
            }).catch(() => null);
            calm = left && !left.workers && !left.copies ? calm + 1 : 0;
          }
          check('the kill switch: at the next visit with a connection the app runs, and the worker and its copies go', /NOCHE/.test(v3.t) && calm >= 2, v3.t.slice(0, 40) + ' | ' + JSON.stringify(left));
          await v3.p.close();
          await offline(ctx, true);
          const v4 = await visit(ctx);
          check('…after which a visit without a connection no longer opens the app', !/NOCHE/.test(v4.t), v4.t.slice(0, 80));
          await offline(ctx, false);
        }
        await ctx.close();
      }
      {
        /* the start page deployed again and seen through './' (the home-screen icon): without a connection, index.html
           (a bookmark, a shared link) opens that same version too, not the one kept from the first visit. The browser's
           own copies last 2 s here (they last ten minutes on GitHub Pages), so offline only the worker answers */
        site.set({ files: {}, maxAge: 2 });
        const ctx = await b.newContext(phone);
        const { p } = await firstVisit(ctx);
        await p.close();
        const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('<title>', '<title data-deployed="two">');
        site.set({ files: { '/index.html': index } });
        await new Promise((ok) => setTimeout(ok, 3000));
        const mark = (q) => q.evaluate(() => document.querySelector('title').getAttribute('data-deployed') || 'old').catch(() => 'no page');
        const v5 = await visit(ctx, site.url);
        const online = await mark(v5.p);
        await copied(v5.p);
        await v5.p.close();
        await new Promise((ok) => setTimeout(ok, 3000));
        await offline(ctx, true);
        const marks = [];
        for (const at of [START, site.url]) {
          const v = await visit(ctx, at);
          marks.push((await mark(v.p)) + (/NOCHE/.test(v.t) ? '' : ' (' + v.t.slice(0, 30) + ')'));
          await v.p.close();
        }
        check('a start page deployed and seen online through \'./\' (the icon) is the one both addresses open without a connection', online === 'two' && marks.join(' ') === 'two two', 'online ' + online + ' | offline ' + marks.join(' | '));
        await offline(ctx, false);
        await ctx.close();
      }
      {
        /* a new sw.js whose copies go under another name: the copies kept under the old name come along before it goes,
           so the next visit without a connection still opens. The new worker is fetched from a page that is not the
           app (README.md, which loads none of its files: only what came along can fill the new copies), and the
           browser's own copies last 2 s here */
        site.set({ files: {}, maxAge: 2 });
        const ctx = await b.newContext(phone);
        const { p } = await firstVisit(ctx);
        await p.close();
        const renamed = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').replace(/var CACHE = 'mborevi-rape-1';/, "var CACHE = 'mborevi-rape-2';");
        site.set({ files: { '/sw.js': renamed } });
        const side = await ctx.newPage();
        await side.goto(site.url + 'README.md', { waitUntil: 'load' });
        let names = [];
        for (let i = 0; i < 40; i++) {
          names = await side.evaluate(async () => {
            const r = await navigator.serviceWorker.getRegistration();
            if (r) await r.update().catch(() => {});
            const out = []; for (const n of (await caches.keys()).filter((k) => k.indexOf('mborevi-rape-') === 0)) out.push(n + ':' + (await (await caches.open(n)).keys()).length); return out;
          }).catch(() => []);
          if (names.length === 1 && /^mborevi-rape-2:/.test(names[0])) break;
          await side.waitForTimeout(500);
        }
        await side.close();
        await new Promise((ok) => setTimeout(ok, 3000));
        await offline(ctx, true);
        const v7 = await visit(ctx);
        check('a new sw.js with its copies under another name: they come along to the new name, and the next visit without a connection still opens on the path',
          /NOCHE/.test(v7.t) && names.length === 1 && /^mborevi-rape-2:/.test(names[0]) && parseInt(names[0].split(':')[1], 10) >= 30, names.join(', ') + ' | ' + v7.t.slice(0, 60));
        await v7.p.close();
        await offline(ctx, false);
        await ctx.close();
        site.set({ files: {}, maxAge: 600 });
      }
      {
        /* the worker in charge, and the grade's voice file hangs at the server: back online, it is asked for again at
           once, at an address of its own (the worker may still hold the one that hangs) */
        site.set({ files: {}, maxAge: 2 });
        const ctx = await b.newContext(phone);
        const { p } = await firstVisit(ctx);
        await p.close();
        await new Promise((ok) => setTimeout(ok, 3000));
        site.set({ watch: '/project/tp-sound-pre.js', hang: '/project/tp-sound-pre.js' });
        const v = await visit(ctx);
        await v.p.waitForTimeout(2500);
        const stalled = await v.p.evaluate(() => Object.keys(window.__tpClips || {}).filter((k) => /^w:/.test(k)).length).catch(() => -1);
        await ctx.setOffline(true); await v.p.waitForTimeout(300);
        /* the clock starts before the phone is back online: the page's new request can reach the server before
           setOffline() has returned here */
        const back = Date.now();
        await ctx.setOffline(false);
        let got = 0;
        for (let i = 0; i < 40 && !got; i++) { await v.p.waitForTimeout(250); got = await v.p.evaluate(() => Object.keys(window.__tpClips || {}).filter((k) => /^w:/.test(k)).length).catch(() => 0); }
        const asks = site.asks();
        const again = asks.length >= 2 ? asks[1].at - back : -1;
        check('with the worker in charge, a voice file that hangs is asked for again as soon as the phone is back online (an address of its own)', !stalled && got > 0 && again >= 0 && again < 4000 && /r=2/.test(asks[1].url),
          `${stalled} clips while it hung, ${got} after; asks: ${asks.map((a) => a.url.split('/').pop()).join(', ')}; again ${again} ms after`);
        site.set({ watch: '', hang: '', maxAge: 600 });
        await ctx.close();
      }
      {
        /* With the worker in charge, a request the network does not answer is answered with the worker's copy, marked
           so (X-Mborevi-Copy), and the page asks the network again, 0.8 s and then 2 s later, before it takes the copy:
           after a deploy the copy may be of the earlier version. Here a deploy changes the engine; its requests are
           made to fail (the context's routes reach the worker's own requests). Dropped twice, the third ask gets the
           new engine, which runs, and the version mark is the one of a visit where nothing dropped; dropped every time,
           the copy is taken after three asks, and the mark counts the copy's text (the version before the deploy). With
           no connection at all, the copies are taken at once; with the phone online but no answer from the site (a line
           that is down), the runtime's own file waits for its asks and the boards and scripts then take their copies
           at once. What the page asks for is read from its own fetch() */
        site.set({ files: {}, maxAge: 2 });
        const ctx = await b.newContext(phone);
        await ctx.addInitScript(() => {
          const asks = window.__tpAsks = [], f = window.fetch;
          window.fetch = function (u) {
            const url = String(u && u.url || u), at = performance.now();
            return f.apply(this, arguments).then((r) => { asks.push({ url, copy: !!r.headers.get('X-Mborevi-Copy'), at: Math.round(at) }); return r; });
          };
        });
        const markOf = async (p) => { let m = ''; for (let i = 0; i < 40 && !m; i++) { m = await p.evaluate(() => (window.DC && window.DC.build()) || '').catch(() => ''); if (!m) await p.waitForTimeout(250); } return m; };
        const asked = (p, re) => p.evaluate((src) => window.__tpAsks.filter((a) => new RegExp(src).test(a.url)), re.source).catch(() => []);
        const { p } = await firstVisit(ctx);
        const before = await markOf(p);
        await p.close();
        const engine = fs.readFileSync(path.join(ROOT, 'project', 'tp-course.js'), 'utf8');
        site.set({ files: { '/project/tp-course.js': engine + '\nwindow.__tpDeployed = "two";\n' } });
        /* the deployed version's mark: a first visit elsewhere, nothing dropped */
        const plainCtx = await b.newContext({ ...phone, serviceWorkers: 'block' });
        const plain = await visit(plainCtx);
        const after = await markOf(plain.p);
        await plainCtx.close();
        let dropped = 0;
        await ctx.route('**/project/tp-course.js*', (route) => { if (dropped < 2) { dropped++; route.abort('internetdisconnected'); } else route.continue(); });
        const v1 = await visit(ctx);
        const twice = { d: await v1.p.evaluate(() => window.__tpDeployed || '').catch(() => ''), mark: await markOf(v1.p), asks: await asked(v1.p, /tp-course\.js/) };
        await v1.p.close();
        await ctx.unroute('**/project/tp-course.js*');
        check('with the worker in charge, the engine\'s request dropped twice after a deploy: the worker answers with its copy (marked), the page asks again, and the new engine runs, with the mark of a visit where nothing dropped',
          /NOCHE/.test(v1.t) && twice.d === 'two' && !!after && twice.mark === after && twice.mark !== before && twice.asks.map((a) => a.copy ? 'copy' : 'network').join(' ') === 'copy copy network',
          `${twice.asks.map((a) => (a.copy ? 'copy' : 'network') + ' at ' + a.at + ' ms').join(', ')}; ${twice.d || 'the old engine'}; mark ${twice.mark} (nothing dropped: ${after}, before the deploy: ${before})`);
        /* a phone whose copy is still of the earlier engine: a context of its own, its first visit before the deploy */
        site.set({ files: {} });
        const ctx2 = await b.newContext(phone);
        await ctx2.addInitScript(() => {
          const asks = window.__tpAsks = [], f = window.fetch;
          window.fetch = function (u) {
            const url = String(u && u.url || u), at = performance.now();
            return f.apply(this, arguments).then((r) => { asks.push({ url, copy: !!r.headers.get('X-Mborevi-Copy'), at: Math.round(at) }); return r; });
          };
        });
        const first2 = await firstVisit(ctx2);
        await first2.p.close();
        site.set({ files: { '/project/tp-course.js': engine + '\nwindow.__tpDeployed = "two";\n' } });
        await ctx2.route('**/project/tp-course.js*', (route) => route.abort('internetdisconnected'));
        const v2 = await visit(ctx2);
        const always = { d: await v2.p.evaluate(() => window.__tpDeployed || '').catch(() => ''), mark: await markOf(v2.p), asks: await asked(v2.p, /tp-course\.js/) };
        await v2.p.close();
        await ctx2.unroute('**/project/tp-course.js*');
        const gaps = always.asks.slice(1).map((a, i) => a.at - always.asks[i].at);
        check('…dropped every time: the copy is taken after three asks (0.8 s, then 2 s apart), and the version mark counts the copy\'s text',
          /NOCHE/.test(v2.t) && !always.d && always.mark === before && always.asks.length === 3 && always.asks.every((a) => a.copy) && gaps[0] >= 750 && gaps[1] >= 1900,
          `${always.asks.map((a) => (a.copy ? 'copy' : 'network') + ' at ' + a.at + ' ms').join(', ')}; ${always.d || 'the old engine'}; mark ${always.mark} (before the deploy: ${before})`);
        /* no connection: the copies are taken at once */
        await offline(ctx2, true);
        const t0 = Date.now();
        const v3 = await visit(ctx2);
        const secs3 = (Date.now() - t0) / 1000;
        const off = { dc: await asked(v3.p, /runtime\/dc\.js/), course: await asked(v3.p, /tp-course\.js/), boards: await asked(v3.p, /\.dc\.html/) };
        await v3.p.close();
        await offline(ctx2, false);
        check('…without a connection the copies are taken at once: one ask for each file, and the app opens on the path',
          /NOCHE/.test(v3.t) && off.dc.length === 1 && off.course.length === 1 && off.boards.length >= 20 && new Set(off.boards.map((a) => a.url)).size === off.boards.length && off.boards.every((a) => a.copy),
          `${secs3.toFixed(1)} s; asks: runtime ${off.dc.length}, engine ${off.course.length}, boards ${off.boards.length} (${new Set(off.boards.map((a) => a.url)).size} files)`);
        /* the phone online, the site not answering (every connection dropped): the runtime's own file is asked three
           times, then the line is down and the boards and scripts take their copies at once */
        site.set({ down: true });
        const t1 = Date.now();
        const v4 = await visit(ctx2);
        const secs4 = (Date.now() - t1) / 1000;
        const down = { dc: await asked(v4.p, /runtime\/dc\.js/), course: await asked(v4.p, /tp-course\.js/), boards: await asked(v4.p, /\.dc\.html/) };
        await v4.p.close();
        site.set({ down: false });
        check('…online with a line that is down: the runtime\'s file is asked three times, then the boards and scripts take their copies at once, and the app opens on the path',
          /NOCHE/.test(v4.t) && down.dc.length === 3 && down.dc.every((a) => a.copy) && down.course.length === 1 && down.boards.length >= 20 && new Set(down.boards.map((a) => a.url)).size === down.boards.length,
          `${secs4.toFixed(1)} s; asks: runtime ${down.dc.length}, engine ${down.course.length}, boards ${down.boards.length} (${new Set(down.boards.map((a) => a.url)).size} files)`);
        site.set({ files: {}, maxAge: 600 });
        await ctx2.close();
        await ctx.close();
      }
    } finally {
      await site.close();
    }
  }

  // 33. «Probar de nuevo» without a connection does not reload the page onto the browser's error page: it waits for
  //     the connection, then tries again in place
  if (want(33)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Meet.dc.html*', (route) => route.abort());
    await p.goto(SITE); await p.waitForTimeout(4000);
    const t0 = await screenText(p);
    await p.evaluate(() => { window.__samePage = 1; });
    await ctx.setOffline(true);
    await p.getByRole('button', { name: 'Probar de nuevo' }).click();
    await p.waitForTimeout(1500);
    const t1 = await screenText(p);
    check('offline, «Probar de nuevo» stays on the site and waits for the connection', /No se pudo abrir/.test(t0) && p.url().startsWith(BASE) && /No hay conexión/.test(t1), p.url() + ' | ' + t1);
    await p.unroute('**/project/Meet.dc.html*');
    await ctx.setOffline(false);
    let t2 = '';
    for (let i = 0; i < 30 && !/Epáy/.test(t2); i++) { await p.waitForTimeout(300); t2 = await screenText(p); }
    const same = await p.evaluate(() => window.__samePage === 1).catch(() => false);
    check('…and back online the app starts in place, without a reload', /Epáy/.test(t2) && same, t2.slice(0, 60) + ' | same page: ' + same);
    await ctx.close();
  }
  if (want(33)) {
    /* both buttons tapped while offline (the slow note's, then the failure's): one wait for the connection, and back
       online the app starts in place, not by a reload */
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    let hung = null;
    await p.route('**/project/Meet.dc.html*', (route) => { if (!hung) { hung = route; return; } route.abort().catch(() => {}); });
    await p.goto(SITE, { waitUntil: 'commit' });
    await p.waitForSelector('#loading', { timeout: 10000 }).catch(() => {});
    await p.evaluate(() => { window.__samePage = 1; });
    for (let i = 0; i < 40 && !/lenta/.test(await screenText(p)); i++) await p.waitForTimeout(1000);
    await ctx.setOffline(true);
    await p.getByRole('button', { name: 'Probar de nuevo' }).first().click(); await p.waitForTimeout(500);
    if (hung) await hung.abort().catch(() => {});
    for (let i = 0; i < 30 && !/No se pudo/.test(await screenText(p)); i++) await p.waitForTimeout(500);
    const t1 = await screenText(p);
    await p.getByRole('button', { name: 'Probar de nuevo' }).first().click(); await p.waitForTimeout(500);
    await p.unroute('**/project/Meet.dc.html*');
    await ctx.setOffline(false);
    let t2 = '';
    for (let i = 0; i < 30 && !/Epáy/.test(t2); i++) { await p.waitForTimeout(300); t2 = await screenText(p).catch(() => ''); }
    const same = await p.evaluate(() => window.__samePage === 1).catch(() => false);
    check('…also when both «Probar de nuevo» (the slow note\'s, then the failure\'s) were tapped offline', /No se pudo/.test(t1) && /Epáy/.test(t2) && same, t1.slice(0, 40) + ' → ' + t2.slice(0, 30) + ' | same page: ' + same);
    await ctx.close();
  }
  if (want(33)) {
    /* a line that answers nothing: the runtime's revalidation hangs; it is given up once nothing at all has come for
       45 s, and the runtime then runs from its own <script> (a copy the browser keeps may answer it), instead of the
       page staying on «cargando» */
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/runtime/dc.js*', (route) => { if (route.request().resourceType() === 'fetch') return; route.continue().catch(() => {}); });
    const t0 = Date.now();
    await p.goto(SITE, { waitUntil: 'commit' });
    let t = '';
    for (let i = 0; i < 80 && !/Epáy/.test(t); i++) { await p.waitForTimeout(1000); t = await screenText(p).catch(() => ''); }
    const secs = Math.round((Date.now() - t0) / 1000);
    check('a revalidation of the runtime that never answers is given up after 45 s with nothing coming, and the app starts', /Epáy/.test(t) && secs >= 44, `${secs} s: ${t.slice(0, 50)}`);
    await ctx.close();
  }

  // 34. the voice file late (a slow line): a word due before its grade's file has arrived plays when it comes, with
  //     no tap (with the voice off it shows at once); a stalled download is asked for again when the phone is back
  //     online, and after a minute with nothing
  if (want(34)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.addInitScript(() => {
      window.__played = [];
      const wrap = () => { const S = window.tpSound; if (!S || S.__wrapped) return; const play = S.play; S.play = function (k) { window.__played.push([k, Date.now()]); return play.apply(this, arguments); }; S.__wrapped = 1; };
      document.addEventListener('DOMContentLoaded', () => { const t = setInterval(wrap, 50); setTimeout(() => clearInterval(t), 30000); });
      document.addEventListener('tpsound', (e) => { if (/tp-sound-pre/.test(e.detail.file)) window.__fileAt = Date.now(); });
    });
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; C.store(C.sample('pre', 'L2', 0)); });
    let release; const held = new Promise((ok) => { release = ok; });
    let asked = 0;
    await p.route('**/project/tp-sound-pre.js*', async (route) => { asked++; await held; route.continue().catch(() => {}); });
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(800);
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /^Jaha!/);
    await p.waitForTimeout(3000);
    const before = await p.evaluate(() => window.__played.filter((x) => /^w:/.test(x[0])).length);
    release(); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => ({ at: window.__fileAt || 0, words: window.__played.filter((x) => /^w:/.test(x[0]) && x[1] >= (window.__fileAt || 0)).map((x) => x[0]) }));
    const st = await p.evaluate(APPSTATE);
    check('a word due before its voice file has arrived plays when the file comes, with no tap (Meet)', st && st.screen === 'Meet' && !before && r.at && r.words.length === 1, (st && st.screen) + ' | before the file: ' + before + ' | after: ' + r.words.join(', '));
    await p.unroute('**/project/tp-sound-pre.js*');
    /* a download that never answers (the page opens again on Preescolar's path, as kept): back online, it is asked
       for again at once */
    let hang = true; asked = 0;
    await p.route('**/project/tp-sound-pre.js*', async (route) => { asked++; if (hang) { hang = false; return; } route.continue().catch(() => {}); });
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(3000);
    const stalled = await p.evaluate(() => Object.keys(window.__tpClips).filter((k) => /^w:/.test(k)).length);
    await ctx.setOffline(true); await p.waitForTimeout(300); await ctx.setOffline(false);
    let got = 0;
    for (let i = 0; i < 20 && !got; i++) { await p.waitForTimeout(250); got = await p.evaluate(() => Object.keys(window.__tpClips).filter((k) => /^w:/.test(k)).length); }
    check('a voice file whose download hangs is asked for again as soon as the phone is back online', !stalled && got > 0 && asked === 2, `before ${stalled} clips, after ${got}; asked ${asked} times`);
    /* …and, with no change of connection, once a minute has gone by with nothing coming */
    await p.unroute('**/project/tp-sound-pre.js*');
    hang = true; asked = 0;
    await p.route('**/project/tp-sound-pre.js*', async (route) => { asked++; if (hang) { hang = false; return; } route.continue().catch(() => {}); });
    await p.reload({ waitUntil: 'load' });
    const t0 = Date.now();
    got = 0;
    for (let i = 0; i < 90 && !got; i++) { await p.waitForTimeout(1000); got = await p.evaluate(() => Object.keys(window.__tpClips).filter((k) => /^w:/.test(k)).length); }
    const secs = Math.round((Date.now() - t0) / 1000);
    check('a voice file whose download hangs is asked for again after a minute with nothing coming', got > 0 && asked === 2 && secs >= 55, `${got} clips after ${secs} s; asked ${asked} times`);
    await p.unroute('**/project/tp-sound-pre.js*');
    /* with the voice turned off (the grown-ups' switch, «Voz apagada» on the path) nothing waits for a voice file: a
       word due while its grade's file is still coming shows written at once */
    await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const s = C.sample('pre', 'L2', 0); s.voice = false; C.store(s); });
    let freeOff; const heldOff = new Promise((ok) => { freeOff = ok; });
    await p.route('**/project/tp-sound-pre.js*', async (route) => { await heldOff; route.continue().catch(() => {}); });
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(800);
    await p.evaluate(() => { window.__due = []; const C = window.tpCourse; const listen = C.listen; C.listen = function (board, key) { window.__due.push(key); return listen.apply(this, arguments); }; });
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /^Jaha!/);
    await p.waitForTimeout(2000);
    const off = await p.evaluate(() => ({ coming: window.tpSound.pending('pre'), words: window.__due.filter((k) => /^w:/.test(k)) }));
    freeOff();
    check('with the voice off, a word due while its grade\'s voice file is still coming shows at once, without waiting for it', off.coming && off.words.length >= 1, JSON.stringify(off));
    await p.unroute('**/project/tp-sound-pre.js*');
    /* Build and Letters too: a round's word whose grade's file comes after the 9 s the voice waits for it shows written
       meanwhile (Letters: no word, its letter is the question), and plays when the file comes. Build deals its words
       in a new order at every play, so it is opened on a 2.º grado night whose words to build all have a clip (a held
       one stays written and plays nothing; no word of 2.º grado has been held since the held clips round gave narã,
       on «Yva ha mbeju», its clip) */
    const buildNight = await p.evaluate(() => {
      const C = window.tpCourse;
      const s = C.sessions('g2').find((x) => { const ws = ((x.data || {}).words || []).filter((w) => w.syl && w.syl.length > 1); return x.kind === 'night' && x.ready && ws.length >= 2 && ws.every((w) => C.voiced(w)); });
      return s ? s.id : 'g2u01n1';
    });
    for (const [g, id, game] of [['g2', buildNight, 'build'], ['g1', 'g1u02n1', 'letters']]) {
      await p.evaluate(({ g, id }) => { localStorage.clear(); const C = window.tpCourse; const s = C.sample(g, 'L2', C.sessions(g).findIndex((x) => x.id === id)); s.home = g; C.store(s); }, { g, id });
      let free; const late = new Promise((ok) => { free = ok; });
      await p.route(`**/project/tp-sound-${g}.js*`, async (route) => { await late; route.continue().catch(() => {}); });
      await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(800);
      await p.evaluate(`(() => { const el = document.getElementById('frame'); const k = Object.keys(el).find((x) => x.startsWith('__reactContainer')); const stack = [el[k].stateNode.current]; const seen = new Set(); while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n); const s = n.stateNode; if (s && s.state && typeof s.state.screen === 'string' && s.act) { s.act.open(${JSON.stringify(id)}, ${JSON.stringify(game)}); return; } if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); } })()`);
      await p.waitForTimeout(12000);
      const before = await p.evaluate(() => window.__played.filter((x) => /^w:/.test(x[0])).length);
      const at = Date.now();
      free(); await p.waitForTimeout(3000);
      const after = await p.evaluate((at) => window.__played.filter((x) => /^w:/.test(x[0]) && x[1] >= at).map((x) => x[0]), at);
      const st = await p.evaluate(APPSTATE);
      check(`${game === 'build' ? 'Build' : 'Letters'}: a round\'s word whose voice file comes 12 s late (after the 9 s wait) plays when the file comes`, st && st.screen === (game === 'build' ? 'Build' : 'Letters') && !before && after.length >= 1, (st && st.screen) + ' | before the file: ' + before + ' | after: ' + after.join(', '));
      await p.unroute(`**/project/tp-sound-${g}.js*`);
    }
    await ctx.close();
  }

  // 35. one clip that does not decode silences only itself: the other words still play
  if (want(35)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/tp-sound-pre.js*', async (route) => {
      const r = await route.fetch(); const body = await r.text();
      route.fulfill({ response: r, body: body.replace(/(c\["w:aguyje"\] = \{ b: ")[^"]*/, (m, a) => a + Buffer.from('not an mp3 file at all '.repeat(40)).toString('base64')) });
    });
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; C.store(C.sample('pre', 'L2', 0)); });
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
    await p.evaluate(() => { const S = window.tpSound; S.unlock(); S.play('w:aguyje'); });
    await p.waitForTimeout(1500);
    const s = await p.evaluate(() => { const S = window.tpSound; return { bad: S.has('w:aguyje'), other: S.has("w:mba'éichapa"), plays: S.play("w:mba'éichapa") }; });
    check('a clip that does not decode silences only itself: the other words still play', !s.bad && s.other && s.plays, JSON.stringify(s));
    await ctx.close();
  }

  // 36. a browser that keeps nothing (site data blocked, a full phone): the app is played as usual, and the engine says
  //     the progress cannot be kept, so the grown-ups' screen (opened by holding its icon) does not promise that it is,
  //     and says what to do instead
  if (want(36)) for (const mode of ['blocked', 'full']) {
    const ctx = await b.newContext(phone);
    await ctx.addInitScript((mode) => {
      if (mode === 'blocked') Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Access is denied for this document.', 'SecurityError'); } });
      else Storage.prototype.setItem = function () { throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); };
    }, mode);
    const p = await ctx.newPage();
    await toPath(p);
    const t = await screenText(p);
    const said = await p.evaluate(() => ({ keeps: window.tpCourse.keeps(), cannot: window.tpCourse.cannotKeep() }));
    await holdGrownups(p);
    const st = await appState(p);
    const g = await p.evaluate(() => document.getElementById('frame').innerText);
    check('site data ' + (mode === 'blocked' ? 'blocked' : 'full') + ': the path opens, and the grown-ups\' screen says the progress cannot be kept here, not that it is', /^1\.º grado/.test(t) && !said.keeps && said.cannot && st && st.screen === 'Grownups' && /En este navegador no se puede guardar lo jugado/.test(g) && !/Se guarda solo en este aparato/.test(g), JSON.stringify(said) + ' | ' + t.slice(0, 30) + ' | ' + (st && st.screen));
    await ctx.close();
  }

  // 37. loading: every board is asked for at once, before App's own text has come; meanwhile the page shows Mborevi'i
  //     asleep on the moon and a bar that fills as the files come, one by one (here App and the engine's scripts, which
  //     every board needs, are held back, as on a slow line where they come last: the bar still moves with the boards);
  //     the first word card loads no latin-ext font (ĩ, ũ and ỹ come from the small Vietnamese file); the share text
  //     says the app is free and needs no account
  if (want(37)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    const asked = []; let appAt = 0; const t0 = Date.now();
    p.on('request', (r) => { const m = /project\/([A-Za-z]+)\.dc\.html/.exec(r.url()); if (m) asked.push([m[1], Date.now() - t0]); });
    await p.route('**/project/App.dc.html*', async (route) => { await new Promise((ok) => setTimeout(ok, 2500)); appAt = Date.now() - t0; route.continue(); });
    await p.route(/\/project\/tp-(course|grades|pics|sky)\.js/, async (route) => { await new Promise((ok) => setTimeout(ok, 2500)); route.continue(); });
    const fonts = [];
    p.on('request', (r) => { if (/\.woff2/.test(r.url())) fonts.push(r.url().split('/').pop()); });
    await p.goto(SITE, { waitUntil: 'commit' }); await p.waitForTimeout(1500);
    const shown = await p.evaluate(() => { const l = document.getElementById('loading'); const bar = document.getElementById('bar'); return { pic: !!(l && l.querySelector('svg')), bar: bar ? bar.style.width : '' }; });
    await p.waitForSelector('text=Epáy', { timeout: 30000 });
    await p.unroute(/\/project\/tp-(course|grades|pics|sky)\.js/);
    const early = asked.filter((x) => x[1] < appAt).map((x) => x[0]);
    const all = [...new Set(asked.map((x) => x[0]))];
    check('every board is asked for at once, before App\'s own text has come', all.length >= 21 && early.length === all.length, `${early.length} of ${all.length} before App came at ${appAt} ms`);
    check('while it loads: Mborevi\'i asleep on the moon, and a bar that fills as the files come (past half with the boards in, the engine still on its way)', shown.pic && /%$/.test(shown.bar) && parseInt(shown.bar, 10) >= 50 && parseInt(shown.bar, 10) < 100, JSON.stringify(shown));
    await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500);
    await clickName(p, 'link', /Jaha, vamos/);
    await clickName(p, 'button', /^1\.º grado/);
    await clickName(p, 'link', /Elegir 1\.º grado/); await clickName(p, 'button', /^Más castellano/);
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /A caminar/);
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /^Jaha!/);
    check('the first word card loads no latin-ext font file', fonts.length > 0 && !fonts.some((f) => /latin-ext/.test(f)), fonts.join(', '));
    const share = await p.evaluate(() => (document.querySelector('meta[property="og:description"]') || {}).content || '');
    check('the share text says the app is free and needs no account', /gratis, sin cuenta/i.test(share), share);
    await ctx.close();
  }

  // 38. the grown-ups' screen opens only after a press-and-hold on its icon: a tap says to hold it, a short press
  //     does not open it, a hold opens it once let go (also with reduced motion, and Enter held); a hold begun with the
  //     keyboard whose key is let go elsewhere ends unopened; held by touch on a page whose first touch it is, the
  //     screen still gets a history entry that the browser's own Back keeps (it returns to the path, then leaves)
  if (want(38)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await seeded(p, `const s = C.sample('g1', 'L2', 5); s.home = 'g1'; return s;`);
    await p.locator('#frame a[aria-label^="Para grandes"]').first().click(); await p.waitForTimeout(500);
    const st1 = await appState(p), t1 = await frameText(p);
    check('a tap on the grown-ups\' icon does not open their screen, and says to hold it', st1.screen === 'Main' && /Mantené apretado/.test(t1), st1.screen + ' | ' + (t1.match(/Mantené apretado|Para grandes/) || [''])[0]);
    await holdGrownups(p, 700);
    const st2 = await appState(p);
    await holdGrownups(p, 1700);
    const st3 = await appState(p);
    check('…a short press does not either; a hold of 1.5 s opens it', st2.screen === 'Main' && st3.screen === 'Grownups', st2.screen + ' then ' + st3.screen);
    /* with reduced motion the ring does not slide: it is empty when pressed, then fills a third at a time */
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await clickName(p, 'link', /Volver al camino/);
    const ring = () => p.evaluate(() => { const c = document.querySelector('#frame a[aria-label^="Para grandes"] svg[width="52"] circle'); return c ? Math.round(parseFloat(getComputedStyle(c).strokeDashoffset)) : null; });
    const r = await p.locator('#frame a[aria-label^="Para grandes"]').first().boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await p.mouse.down();
    await p.waitForTimeout(250); const o1 = await ring();
    await p.waitForTimeout(600); const o2 = await ring();
    await p.waitForTimeout(950); const o3 = await ring();
    await p.mouse.up(); await p.waitForTimeout(700);
    const st4 = await appState(p);
    check('…with reduced motion its ring is empty when pressed and fills a third at a time, and the hold still opens the screen', o1 === 151 && o2 > 0 && o2 < 151 && o3 === 0 && st4.screen === 'Grownups', [o1, o2, o3].join(' → ') + ' | ' + st4.screen);
    /* the keyboard: a hold begun with Space whose key is let go elsewhere (Tab first, so the keyup lands on the next
       control) ends there, unopened: it does not stay on, full, for the next tap to open the screen; Enter held on
       the icon opens it */
    await clickName(p, 'link', /Volver al camino/);
    const ICON = '#frame a[aria-label^="Para grandes"]';
    await p.locator(ICON).first().focus();
    await p.keyboard.down(' '); await p.waitForTimeout(200); await p.keyboard.press('Tab'); await p.keyboard.up(' ');
    await p.waitForTimeout(1700);
    const t5 = await frameText(p);
    await p.locator(ICON).first().click(); await p.waitForTimeout(600);
    const st5 = await appState(p);
    if (st5.screen !== 'Main') await clickName(p, 'link', /Volver al camino/);
    await p.locator(ICON).first().focus();
    await p.keyboard.down('Enter'); await p.waitForTimeout(1700); await p.keyboard.up('Enter'); await p.waitForTimeout(700);
    const st6 = await appState(p);
    check('…by the keyboard: a hold whose key is let go elsewhere (Tab first) ends unopened, and a tap after it does not open the screen; Enter held on the icon does', !/Soltá para abrir/.test(t5) && st5.screen === 'Main' && st6.screen === 'Grownups', (t5.match(/Soltá para abrir|Mantené apretado|Para grandes/) || [''])[0] + ', then a tap: ' + st5.screen + ' | Enter held: ' + st6.screen);
    await ctx.close();
    const ext = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-ext-'));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-prof-'));
    let pc = null;
    try {
      fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'site-checks back', version: '1', background: { service_worker: 'bg.js' }, permissions: ['tabs'] }));
      fs.writeFileSync(path.join(ext, 'bg.js'), "self.uiBack = async () => { const [t] = await chrome.tabs.query({ active: true }); try { await chrome.tabs.goBack(t.id); return 'ok'; } catch (e) { return 'refused: ' + e.message; } };");
      pc = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, viewport: { width: 390, height: 844 }, hasTouch: true,
        args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
      let [sw] = pc.serviceWorkers();
      if (!sw) sw = await pc.waitForEvent('serviceworker', { timeout: 15000 });
      const p2 = pc.pages()[0] || await pc.newPage();
      const cdp = await pc.newCDPSession(p2);
      /* everything but the touch runs without a user gesture, so that nothing else counts as one */
      const run = (expression) => cdp.send('Runtime.evaluate', { expression, userGesture: false, returnByValue: true }).then((r) => r.result.value);
      const where = async () => (p2.url().startsWith(SITE) ? run(APPSTATE + '.screen') : 'left');
      await p2.goto(BASE + 'README.md');
      await p2.goto(SITE, { waitUntil: 'networkidle' });
      await run(`(() => { localStorage.clear(); const C = window.tpCourse; C.store(C.sample('g1', 'L2', 5)); })()`);
      await p2.reload({ waitUntil: 'networkidle' }); await p2.waitForTimeout(900);
      const box = JSON.parse(await run(`JSON.stringify(document.querySelector('#frame a[aria-label^="Para grandes"]').getBoundingClientRect())`));
      const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] });
      await p2.waitForTimeout(1700);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p2.waitForTimeout(900);
      const seen = [await where()];
      for (let i = 0; i < 2 && seen[seen.length - 1] !== 'left'; i++) { await sw.evaluate(() => self.uiBack()); await p2.waitForTimeout(900); seen.push(await where()); }
      check('held by touch as the page\'s first touch, the grown-ups\' screen opens, and the browser\'s own Back returns to the path, then leaves', seen.join(' → ') === 'Grownups → Main → left', seen.join(' → '));
    } finally { if (pc) await pc.close(); fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(ext, { recursive: true, force: true }); }
  }

  // 39. the voice turned off: the path says so with a chip, a second handle of the grown-ups' gate: a tap does not open
  //     their screen (it says to hold), a hold does (on a grade, or in a unit, played by ear their screen says a
  //     grown-up must then say each word), filling the chip's own ring (a third at a time with reduced motion), Space
  //     held on it too, and a hold whose key is let go elsewhere ends unopened; tonight's words show no speaker
  if (want(39)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await seeded(p, `const s = C.sample('g1', 'L2', 5); s.voice = false; return s;`);
    const chip = await p.getByRole('link', { name: /Voz apagada/ }).count();
    await clickName(p, 'link', /¡Vamos!/);
    const speakers = await p.locator('#frame button[aria-label^="Ehendu:"]').count();
    check('voice off: the path shows «Voz apagada», and tonight\'s words no speaker', chip === 1 && speakers === 0, `chip ${chip}, word buttons ${speakers}`);
    /* in a game, the listen button's speaker is crossed out, and says so */
    await clickName(p, 'link', /^Jaha!/);
    const meet = await p.evaluate(() => { const b = [...document.querySelectorAll('#frame button')].find((x) => /Voz apagada/.test(x.getAttribute('aria-label') || '')); const x = b && b.querySelector('path[d^="M16 9l5 6"]'); return { aria: b ? b.getAttribute('aria-label') : '', cross: x ? getComputedStyle(x).opacity : '' }; });
    check('…and in a game the listen button\'s speaker is crossed out (Meet)', /^Voz apagada/.test(meet.aria) && meet.cross === '1', JSON.stringify(meet));
    await p.goBack(); await p.waitForTimeout(800);
    await clickName(p, 'link', /Volver al camino/);
    const aria = await p.locator(CHIP).first().getAttribute('aria-label');
    await p.locator(CHIP).first().click(); await p.waitForTimeout(500);
    const st0 = await appState(p), t0 = await frameText(p);
    check('…a tap on the chip does not open the grown-ups\' screen: it says to hold it, as their icon does', st0.screen === 'Main' && /Mantené apretado/.test(t0) && /mantené apretado para abrir Para grandes/.test(aria || ''), st0.screen + ' | ' + (t0.match(/Mantené apretado|Para grandes/) || [''])[0] + ' | ' + aria);
    if (st0.screen !== 'Main') await clickName(p, 'link', /Volver al camino/);
    await p.waitForTimeout(2800);
    await holdGrownups(p, 700, CHIP);
    const st1 = await appState(p);
    if (st1.screen !== 'Main') await clickName(p, 'link', /Volver al camino/);
    /* the two rings, the chip's (a path 324 long around it) and the icon's (a circle 151 long): how much of each is
       left to fill, and whether it shows */
    const rings = () => p.evaluate(() => {
      const at = (sel) => { const x = document.querySelector(sel); if (!x) return { off: null, o: null }; const cs = getComputedStyle(x); return { off: Math.round(parseFloat(cs.strokeDashoffset)), o: cs.opacity }; };
      return { chip: at('#frame a[aria-label^="Voz apagada"] svg[width="142"] path'), icon: at('#frame a[aria-label^="Para grandes"] svg[width="52"] circle') };
    });
    const holdChip = async (times) => {
      const r = await p.locator(CHIP).first().boundingBox();
      await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
      await p.mouse.down();
      const seen = [];
      for (const ms of times) { await p.waitForTimeout(ms); seen.push(Object.assign(await rings(), { text: await frameText(p) })); }
      await p.mouse.up(); await p.waitForTimeout(700);
      return seen;
    };
    const [h1, h2] = await holdChip([300, 1300]);
    const st = await appState(p), t = await frameText(p);
    check('…nor a short press; held, the chip\'s own ring fills (the icon\'s stays off) and says «Soltá para abrir» once full; let go, their screen opens, which says a grown-up must then say each word',
      st1.screen === 'Main' && h1.chip.o === '1' && h1.chip.off > 0 && h1.chip.off < 324 && h1.icon.o === '0' && h2.chip.off === 0 && /Soltá para abrir/.test(h2.text) &&
      st.screen === 'Grownups' && /un grande tiene que decir cada palabra en voz alta/.test(t),
      st1.screen + ' | chip ring ' + [h1.chip.off, h2.chip.off].join(' → ') + ' (shown ' + h1.chip.o + ', the icon\'s ' + h1.icon.o + ') | ' + st.screen);
    /* with reduced motion the chip's ring does not slide: it is empty when pressed, then fills a third at a time */
    await clickName(p, 'link', /Volver al camino/);
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const [q1, q2, q3] = await holdChip([250, 600, 750]);
    const st2 = await appState(p);
    check('…with reduced motion the chip\'s ring is empty when pressed and fills a third at a time, and the hold opens their screen',
      q1.chip.off === 324 && q1.chip.o === '1' && q2.chip.off > 0 && q2.chip.off < 324 && q3.chip.off === 0 && st2.screen === 'Grownups',
      [q1.chip.off, q2.chip.off, q3.chip.off].join(' → ') + ' | ' + st2.screen);
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    /* the keyboard: a hold begun with Space whose key is let go elsewhere (Tab first) ends there, unopened, and a tap
       after it does not open their screen; Space held on the chip does */
    if (st2.screen !== 'Main') await clickName(p, 'link', /Volver al camino/);
    await p.locator(CHIP).first().focus();
    await p.keyboard.down(' '); await p.waitForTimeout(200); await p.keyboard.press('Tab'); await p.keyboard.up(' ');
    await p.waitForTimeout(1700);
    const k1 = Object.assign(await rings(), { text: await frameText(p) });
    await p.locator(CHIP).first().click(); await p.waitForTimeout(600);
    const st3 = await appState(p);
    if (st3.screen !== 'Main') await clickName(p, 'link', /Volver al camino/);
    await p.locator(CHIP).first().focus();
    await p.keyboard.down(' '); await p.waitForTimeout(1700); await p.keyboard.up(' '); await p.waitForTimeout(700);
    const st4 = await appState(p);
    check('…by the keyboard: a hold whose key is let go elsewhere (Tab first) ends unopened, and a tap after it does not open their screen; Space held on the chip does',
      !/Soltá para abrir/.test(k1.text) && k1.chip.o === '0' && st3.screen === 'Main' && st4.screen === 'Grownups',
      (k1.text.match(/Soltá para abrir|Mantené apretado|Para grandes/) || [''])[0] + ' (ring shown ' + k1.chip.o + '), then a tap: ' + st3.screen + ' | Space held: ' + st4.screen);
    if (st4.screen !== 'Grownups') await holdGrownups(p, 1700, CHIP);
    await clickName(p, 'button', /Voz sintética/);
    await clickName(p, 'link', /Volver al camino/);
    const after = await p.getByRole('link', { name: /Voz apagada/ }).count();
    await clickName(p, 'link', /¡Vamos!/);
    const back = await p.locator('#frame button[aria-label^="Ehendu:"]').count();
    check('…with the voice on again, the chip goes and the speakers come back', after === 0 && back > 0, `chip ${after}, word buttons ${back}`);
    /* 1.º grado's first unit is played by ear on every track: with Guarani at home too, while tonight is in it, the
       grown-ups' screen says a grown-up must then say each word */
    await seeded(p, `const s = C.sample('g1', 'L1', 0); s.voice = false; return s;`);
    await holdGrownups(p, 1700, CHIP);
    const st5 = await appState(p), t5 = await frameText(p);
    check('…in 1.º grado\'s first unit, played by ear on every track, the same with Guarani at home («En esta unidad»)', st5.screen === 'Grownups' && /En esta unidad se juega de oído/.test(t5), st5.screen + ' | ' + (t5.match(/En est[ae] [a-z]+ se juega de oído/) || ['no note'])[0]);
    await ctx.close();
  }

  // 40. the child's own grade: chosen while starting and kept; in the sky a medallion tap only picks a grade (the card
  //     names it) and «Jaha!» goes there; a grade still being written sends the child back to their own grade, not to
  //     the nearest written one below (when their own grade is itself still being written: the nearest written grade
  //     below it, not the lowest)
  if (want(40)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500);
    await clickName(p, 'link', /Jaha, vamos/);
    await clickName(p, 'button', /^Preescolar/);
    await clickName(p, 'link', /Elegir Preescolar/);
    await clickName(p, 'button', /^Más castellano/);
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /A caminar/);
    const k0 = await kept(p);
    check('the grade chosen at the start is kept as the child\'s own', k0 && k0.home === 'pre' && k0.grade === 'pre', JSON.stringify(k0 && { grade: k0.grade, home: k0.home }));
    await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(800);
    const mine = await p.locator('#frame button[aria-label*="tu grado"]').getAttribute('aria-label');
    await p.locator('#frame button[aria-label^="9.º grado"]').click(); await p.waitForTimeout(1200);
    const st1 = await appState(p), k1 = await kept(p), t1 = await frameText(p);
    check('in the sky the child\'s own grade is marked, and a medallion tap only picks a grade: the card names it, nothing moves', /^Preescolar/.test(mine || '') && st1.screen === 'Sky' && k1.grade === 'pre' && /9\.º GRADO/.test(t1), (mine || '').slice(0, 30) + ' | ' + st1.screen + ' ' + k1.grade);
    await clickName(p, 'link', /Jaha! Ir al camino de 9\.º grado/); await p.waitForTimeout(900);
    const st2 = await appState(p), t2 = await frameText(p);
    check('…«Jaha!» goes there', st2.screen === 'Main' && st2.grade === 'g9', st2.screen + ' ' + st2.grade);
    check('a grade still being written offers the child\'s own grade meanwhile, not the nearest below', /Mientras tanto, jugá en Preescolar/.test(t2) && /Ir a Preescolar/.test(t2), (t2.match(/Mientras tanto[^.]*\./) || [''])[0]);
    await clickName(p, 'link', /Ir a Preescolar/); await p.waitForTimeout(700);
    const k2 = await kept(p);
    check('…and goes back there', k2.grade === 'pre' && k2.home === 'pre', JSON.stringify({ grade: k2.grade, home: k2.home }));
    await seeded(p, `const s = C.sample('g5', 'L2', 0); s.home = 'g5'; return s;`);
    const t3 = await frameText(p);
    check('…and for a child whose own grade is still being written (5.º grado), the nearest written grade below it', /Mientras tanto, jugá en 3\.º grado/.test(t3), (t3.match(/Mientras tanto[^.]*\./) || [''])[0]);
    /* a child whose own grade is still being written, with everything written of the two grades below it played: the
       nearest grade below with nights left, 1.º grado, closer to their age, before Preescolar. A 4.º grado child on
       4.º grado's path, with all of 2.º grado and of what 3.º grado has written played */
    await seeded(p, `const s = C.sample('g2', 'L1', C.sessions('g2').length); const t = C.sample('g3', 'L1', C.sessions('g3').map((x) => x.ready).lastIndexOf(true) + 1);
      Object.assign(s.done, t.done); Object.assign(s.checks, t.checks); s.grade = 'g4'; s.home = 'g4'; return s;`);
    const t4 = await frameText(p);
    check('…and a 4.º grado child (their grade still being written) with everything written of 2.º and 3.º grado played, the nearest grade below with nights left (1.º grado, not Preescolar)', /Mientras tanto, jugá en 1\.º grado/.test(t4), (t4.match(/Mientras tanto[^.]*\./) || [''])[0]);
    await ctx.close();
  }

  // 41. no circle between the path and the sky. A grade played through opens the sky, which picks the next grade
  //     while it has nights to play (2.º grado: 3.º grado, written in part); once what is written of it is played too,
  //     the path offers a grade with nights left (1.º grado not played: «Ir a 1.º grado», and the sky picks 1.º grado);
  //     with everything written played, it offers to play its nights again: the sky opened on the grade's sheet of
  //     units (2.º grado, then 1.º grado, never the sky's pick alone); a grade still being written with all its written
  //     nights played offers to play them again (2.º grado as it was before its unit 6, its lessons served so). A 2.º
  //     grado child playing 1.º grado while 2.º grado has nights to play is told so on the path, with a second button
  //     that goes there, and the sky picks 2.º grado
  if (want(41)) {
    /* every written step of every grade done, a 2.º grado child */
    const all = `const all = ['pre', 'g1', 'g2', 'g3'].map((g) => C.sample(g, 'BI', C.sessions(g).map((s) => s.ready).lastIndexOf(true) + 1));
      const s = all[2]; all.forEach((x) => { Object.assign(s.done, x.done); Object.assign(s.checks, x.checks); }); s.home = 'g2'; return s;`;
    /* the sheet of units the sky is open on, if any: its kicker */
    const sheetOf = (p) => p.evaluate(() => { const d = document.querySelector('#frame [role="dialog"]'); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 30) : ''; });
    {
      /* 2.º grado played through, 3.º grado not begun: the path opens the sky, whose pick is 3.º grado */
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await seeded(p, `const s = C.sample('g2', 'L2', C.sessions('g2').length); s.home = 'g2'; return s;`);
      const t0 = await frameText(p);
      await clickName(p, 'link', /Ver el cielo/); await p.waitForTimeout(600);
      const t1 = await frameText(p);
      /* (Mborevi'i walks over to it first) */
      await clickName(p, 'link', /^Jaha! Ir al camino de 3\.º grado/);
      for (let i = 0; i < 24 && (await appState(p)).screen !== 'Main'; i++) await p.waitForTimeout(250);
      await p.waitForTimeout(600);
      const st1 = await appState(p), t2 = await frameText(p);
      check('2.º grado played through: its path shines and opens the sky, which picks 3.º grado, and 3.º grado\'s first night can be played', /VY'APAVẼ/.test(t0) && /Mirá el cielo/.test(t0) && /3\.º GRADO · 1\.ER CICLO/.test(t1) && st1.screen === 'Main' && st1.grade === 'g3' && /NOCHE 1 DE 3/.test(t2),
        (t0.match(/Encendiste[^.]*\.[^.]*\./) || [t0.slice(0, 80)])[0] + ' | ' + st1.screen + ' ' + st1.grade + ' ' + (t2.match(/NOCHE \d DE \d/) || ['?'])[0]);
      await ctx.close();
    }
    {
      /* 2.º grado played through and what 3.º grado has written, 1.º grado not played: the path's button goes to 1.º
         grado, and so does the sky's */
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await seeded(p, `const s = C.sample('g2', 'L2', C.sessions('g2').length); const t = C.sample('g3', 'L2', C.sessions('g3').map((x) => x.ready).lastIndexOf(true) + 1);
        Object.assign(s.done, t.done); Object.assign(s.checks, t.checks); s.home = 'g2'; return s;`);
      const t0 = await frameText(p);
      check('2.º grado played through and what 3.º grado has written, 1.º grado not played: its path shines and offers 1.º grado meanwhile, not the sky', /VY'APAVẼ/.test(t0) && /Mientras tanto, jugá en 1\.º grado\./.test(t0) && /Ir a 1\.º grado/.test(t0) && !/Ver el cielo/.test(t0), (t0.match(/Encendiste[^.]*\.[^.]*\./) || [t0.slice(0, 80)])[0]);
      await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(900);
      const t1 = await frameText(p);
      await p.goBack(); await p.waitForTimeout(900);
      await clickName(p, 'link', /^Jaha! Ir a 1\.º grado/); await p.waitForTimeout(600);
      const st1 = await appState(p);
      check('…the sky picks 1.º grado too, and the path\'s button goes there', /1\.º GRADO · 1\.ER CICLO/.test(t1) && st1.screen === 'Main' && st1.grade === 'g1', (t1.match(/\d\.º GRADO · [^ ]+ CICLO/) || ['?'])[0] + ' | ' + st1.screen + ' ' + st1.grade);
      await ctx.close();
    }
    {
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await seeded(p, all);
      const t0 = await frameText(p);
      const full = await p.evaluate(() => window.tpCourse.writtenUnits('g2').soon.length === 0);
      check('everything written played, 2.º grado written in full: its path shines and its button offers to play its nights again (no grade to go to meanwhile), not the sky\'s pick', full && /VY'APAVẼ/.test(t0) && /Mientras tanto, jugá otra vez sus noches/.test(t0) && /Jugar otra vez/.test(t0) && !/Ver el cielo/.test(t0), (t0.match(/Encendiste[^.]*\.[^.]*\./) || [t0.slice(0, 80)])[0]);
      await clickName(p, 'link', /^Jaha! Jugar otra vez/); await p.waitForTimeout(600);
      const st0 = await appState(p), sh0 = await sheetOf(p);
      check('…which opens the sky on 2.º grado\'s sheet of units', st0.screen === 'Sky' && /JUGAR OTRA VEZ · 2\.º GRADO/.test(sh0), st0.screen + ' | ' + sh0);
      await p.evaluate(`(() => { const el = document.getElementById('frame'); const k = Object.keys(el).find((x) => x.startsWith('__reactContainer')); const stack = [el[k].stateNode.current]; const seen = new Set(); while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n); const s = n.stateNode; if (s && s.state && typeof s.state.screen === 'string' && s.act) { s.act.grade('g1'); return; } if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); } })()`);
      await p.waitForTimeout(800);
      const t2 = await frameText(p);
      await clickName(p, 'link', /^Jaha! Jugar otra vez/); await p.waitForTimeout(600);
      const sh1 = await sheetOf(p);
      await clickName(p, 'button', /^Cerrar/);
      const t3 = await frameText(p);
      check('…and from 1.º grado, all lit, the child\'s own grade again: its nights, its sheet of units, and the sky on it', /Mientras tanto, jugá otra vez las noches de 2\.º grado\. Jaha! Jugar otra vez/.test(t2) && !/Ver el cielo/.test(t2) && /JUGAR OTRA VEZ · 2\.º GRADO/.test(sh1) && /2\.º GRADO · 1\.ER CICLO/.test(t3), sh1 + ' | ' + (t3.match(/\d\.º GRADO · [^ ]+ CICLO/) || ['?'])[0] + ' | ' + t2.slice(-120));
      await ctx.close();
    }
    {
      /* a 2.º grado child on 1.º grado (as main's «Mientras tanto» left them), with 2.º grado's unit 6 to play */
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await seeded(p, `const s = C.sample('g2', 'L2', C.sessions('g2').findIndex((x) => x.unit === 6)); const g1 = C.sample('g1', 'L2', 2);
        Object.assign(s.done, g1.done); Object.assign(s.checks, g1.checks); s.home = 'g2'; s.grade = 'g1'; return s;`);
      const t0 = await frameText(p);
      const shown = /¡Hay noches nuevas en 2\.º grado!/.test(t0) && (await p.getByRole('link', { name: /^Jaha! ¡Vamos!/ }).count()) === 1 && (await p.getByRole('link', { name: /^Jaha! Ir a 2\.º grado/ }).count()) === 1;
      await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(900);
      const t1 = await frameText(p);
      await p.goBack(); await p.waitForTimeout(900);
      await clickName(p, 'link', /^Jaha! Ir a 2\.º grado/); await p.waitForTimeout(600);
      const st2 = await appState(p), t2 = await frameText(p);
      check('a 2.º grado child on 1.º grado while 2.º grado has nights to play: the path says so, beside tonight\'s button a second one goes there, and the sky picks 2.º grado', shown && /2\.º GRADO · 1\.ER CICLO/.test(t1) && st2.grade === 'g2' && st2.home === 'g2' && /Ype ha panambi/.test(t2), (t0.match(/¡Hay noches nuevas[^!]*!/) || ['no line'])[0] + ' | ' + (t1.match(/\d\.º GRADO · [^ ]+ CICLO/) || ['?'])[0] + ' | ' + st2.grade + ' ' + (t2.match(/NOCHE \d DE \d · 3 JUEGOS \S+ \S+ \S+/) || ['?'])[0]);
      await ctx.close();
    }
    {
      /* the lessons as they were while 2.º grado's unit 6 was being written (its three nights not written yet) */
      const ctx = await b.newContext(routed); const p = await ctx.newPage();
      await p.route('**/project/tp-grades.js*', lessons('window.__tpGrades.g2.units[5].nights = [{}, {}, {}];'));
      await seeded(p, all);
      const t1 = await frameText(p);
      /* the grade's last written unit, the one played last */
      const last = await p.evaluate(() => window.tpCourse.writtenUnits('g2').now.pop());
      await clickName(p, 'link', /^Jaha! Jugar otra vez/);
      const st1 = await appState(p), t2 = await frameText(p);
      check('…a grade still being written with every written night played (2.º grado before its unit 6): the card offers to play it again, and the path shows its last written unit', last === 5 && /Ya jugaste todo lo que está escrito/.test(t1) && st1.screen === 'Main' && st1.view === last && new RegExp('JUGAR OTRA VEZ · UNIDAD ' + last + '\\b').test(t2), (t1.match(/Ya jugaste[^.]*\./) || ['?'])[0] + ' | view ' + st1.view + ' (last written unit ' + last + ')');
      await ctx.close();
    }
  }

  // 42. a lit unit reopened from the sky («Jugar otra vez», then its star in the sheet of the grade's units): the path
  //     shows its nights to play again; Back from a night played again comes back to it, then to tonight's unit, then
  //     leaves; «A esta noche» puts it down too. A unit of another grade (Preescolar, from 1.º grado) shows in
  //     its grade, and «A esta noche», the phone's Back and a reload all lead back to 1.º grado's tonight. Each
  //     unit's star in the sheet is at least 64 px of the drawing
  if (want(42)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.goto('about:blank');
    await seeded(p, `const s = C.sample('g1', 'L2', 9); s.home = 'g1'; return s;`);
    await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(800);
    await clickName(p, 'button', /^Jugar otra vez/);
    const sizes = await p.evaluate(() => { const fr = document.getElementById('frame'); const s = +(/scale\(([0-9.]+)\)/.exec(fr.style.transform) || [0, 1])[1];
      return [...fr.querySelectorAll('[role="dialog"] button')].map((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) / s; }); });
    check('the sky\'s «Jugar otra vez» opens a sheet of the grade\'s units, each lit one a target of 64 px or more', sizes.length >= 2 && sizes.every((x) => x >= 63.5), sizes.map((x) => Math.round(x)).join(', '));
    await clickName(p, 'button', /^Unidad 1, [^:]*: jugar otra vez/);
    const st1 = await appState(p), t1 = await frameText(p);
    check('a lit unit\'s star in the sky\'s sheet reopens its nights on the path', st1.screen === 'Main' && st1.view === 1 && /JUGAR OTRA VEZ · UNIDAD 1/.test(t1) && /A esta noche/.test(t1), st1.screen + ' view ' + st1.view);
    await clickName(p, 'link', /Noche 1 de la unidad 1: hecha/);
    const st2 = await appState(p);
    await p.goBack(); await p.waitForTimeout(800);
    const st3 = await appState(p);
    await p.goBack(); await p.waitForTimeout(800);
    const st4 = await appState(p);
    await p.goBack(); await p.waitForTimeout(900);
    check('…Back from a night played again returns to it, then to tonight\'s unit, then leaves', st2.screen === 'Tonight' && st3.screen === 'Main' && st3.view === 1 && st4.screen === 'Main' && !st4.view && p.url() === 'about:blank',
      [st2.screen, st3.screen + ':' + st3.view, st4.screen + ':' + st4.view, p.url()].join(' → '));
    await p.goForward(); await p.waitForTimeout(1500);
    await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(800);
    await clickName(p, 'button', /^Jugar otra vez/);
    await clickName(p, 'button', /^Unidad 2, [^:]*: jugar otra vez/);
    await clickName(p, 'link', /A esta noche/);
    const st5 = await appState(p);
    await p.goBack(); await p.waitForTimeout(900);
    check('…«A esta noche» shows tonight\'s unit, and Back then leaves', st5.screen === 'Main' && !st5.view && p.url() === 'about:blank', st5.screen + ':' + st5.view + ' → ' + p.url());
    /* a unit of another grade: Preescolar's units 1 to 3 lit, tonight in 1.º grado's unit 3 */
    await p.goForward(); await p.waitForTimeout(1500);
    await seeded(p, `const P = C.sessions('pre'), G = C.sessions('g1'); const a = C.sample('pre', 'L2', P.findIndex((s) => s.unit === 4));
      const s = C.sample('g1', 'L2', G.findIndex((s) => s.unit === 3)); Object.assign(s.done, a.done); Object.assign(s.checks, a.checks); s.home = 'g1'; return s;`);
    const tonight = await p.evaluate(`(() => { const C = window.tpCourse; return C.next(${APPSTATE}, 'g1').id; })()`);
    const pre = async (n) => {
      await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(800);
      await clickName(p, 'button', /^Preescolar/);
      await clickName(p, 'button', /^Jugar otra vez/);
      await clickName(p, 'button', new RegExp('^Unidad ' + n + ', [^:]*: jugar otra vez'));
    };
    const at = (st) => st.screen + ' ' + st.grade + (st.view ? ' unit ' + st.view : '') + (st.viewFrom ? ' from ' + st.viewFrom : '');
    await pre(2);
    const v1 = await appState(p), t6 = await frameText(p), k6 = await kept(p);
    await clickName(p, 'link', /A esta noche/);
    const v2 = await appState(p);
    check('a Preescolar unit reopened from 1.º grado shows in Preescolar; «A esta noche» goes back to 1.º grado\'s tonight, and the grade kept stays 1.º grado',
      v1.grade === 'pre' && v1.view === 2 && /JUGAR OTRA VEZ · PREESCOLAR · UNIDAD 2/.test(t6) && k6.grade === 'g1' && v2.grade === 'g1' && !v2.view && (await p.evaluate(`window.tpCourse.next(${APPSTATE}, 'g1').id`)) === tonight,
      at(v1) + ' (kept ' + k6.grade + ') → ' + at(v2));
    await pre(1);
    await p.goBack(); await p.waitForTimeout(900);
    const v3 = await appState(p);
    await pre(3);
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(900);
    const v4 = await appState(p);
    check('…the phone\'s Back from it, and a reload, lead to 1.º grado\'s tonight too', v3.screen === 'Main' && v3.grade === 'g1' && !v3.view && v4.screen === 'Main' && v4.grade === 'g1' && !v4.view, at(v3) + ' | after a reload: ' + at(v4));
    await ctx.close();
  }

  // 43. the home language changed from the grown-ups' screen: its back arrow, the phone's Back and «Jaha!» (the language
  //     saved) all go back there, not into the setup
  if (want(43)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await seeded(p, `return C.sample('g1', 'L2', 5);`);
    await holdGrownups(p);
    await clickName(p, 'link', /Cambiar la lengua de casa/);
    await clickName(p, 'link', /Volver a Para grandes/);
    const st1 = await appState(p);
    await clickName(p, 'link', /Cambiar la lengua de casa/);
    await p.goBack(); await p.waitForTimeout(800);
    const st2 = await appState(p);
    await clickName(p, 'link', /Cambiar la lengua de casa/);
    await clickName(p, 'button', /Más guaraní/);
    await clickName(p, 'link', /¡Vamos!/);
    const st3 = await appState(p), k = await kept(p);
    await p.goBack(); await p.waitForTimeout(800);
    const st4 = await appState(p);
    check('the home language opened from Para grandes: back arrow, phone\'s Back and «Jaha!» return there; Back then goes to the path',
      st1.screen === 'Grownups' && st2.screen === 'Grownups' && st3.screen === 'Grownups' && k.track === 'L1' && st4.screen === 'Main',
      [st1.screen, st2.screen, st3.screen + ' ' + k.track, st4.screen].join(' → '));
    await ctx.close();
  }

  // 44. «Palabras para practicar», from the grown-ups' screen: the words of the nights played, latest unit first, and
  //     their dialogues, each line with whose it is; a word with a voice plays it, one still waiting for approval says
  //     «sin voz todavía»; with the voice off nothing plays and the screen says so; Back returns to the grown-ups'
  //     screen
  if (want(44)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.addInitScript(() => {
      window.__played = [];
      const wrap = () => { const S = window.tpSound; if (!S || S.__wrapped) return; const play = S.play; S.play = function (k) { window.__played.push(k); return play.apply(this, arguments); }; S.__wrapped = 1; };
      document.addEventListener('DOMContentLoaded', () => { const t = setInterval(wrap, 50); setTimeout(() => clearInterval(t), 20000); });
    });
    await seeded(p, `return C.sample('g1', 'L2', 9);`);
    await holdGrownups(p);
    await clickName(p, 'link', /Palabras para practicar/);
    const st = await appState(p), t = await frameText(p);
    const u3 = t.indexOf('UNIDAD 3'), u2 = t.indexOf('UNIDAD 2'), u1 = t.indexOf('UNIDAD 1');
    check('«Palabras para practicar» lists the words of the nights played, latest unit first', st.screen === 'Words' && u3 >= 0 && u3 < u2 && u2 < u1 && /Maitei/.test(t), st.screen + ' units at ' + [u3, u2, u1].join(', '));
    const talk = t.slice(t.lastIndexOf('ENTRE LOS DOS')).replace(/\s+/g, ' ');
    check('…and the nights\' dialogues, each line with whose it is', talk.indexOf("ENTRE LOS DOS Vos, de Mborevi'i Maitei! Mba'éichapa? ¡Hola! ¿Cómo estás? Tu hija o hijo Iporã, ha nde? Bien, ¿y vos?") === 0, talk.slice(0, 130));
    const held = await p.evaluate(`(() => { const C = window.tpCourse; const st = ${APPSTATE}; return C.sessions('g1').filter((s) => s.kind === 'night' && st.done[s.id]).flatMap((s) => s.data.words || []).filter((w) => !C.voiced(w)).map((w) => C.norm(w.gn)); })()`);
    const heldTags = await p.getByText('sin voz todavía').count();
    const heldButtons = held.length ? await p.locator(`#frame button[aria-label="Escuchar: ${held[0]}"]`).count() : 0;
    await p.evaluate(() => { window.__played = []; });
    await clickName(p, 'button', /^Escuchar: Maitei$/);
    await p.waitForTimeout(600);
    const played = await p.evaluate(() => window.__played.slice());
    check('…a word with a voice plays its clip; one waiting for approval says «sin voz todavía» and has no button', played.includes('w:maitei') && (!held.length || (heldTags >= 1 && heldButtons === 0)), 'played ' + played.join(', ') + ' | held ' + held.join(', ') + ': ' + heldTags + ' tags, ' + heldButtons + ' buttons');
    await p.goBack(); await p.waitForTimeout(800);
    const st2 = await appState(p);
    await clickName(p, 'button', /Voz sintética/);
    await clickName(p, 'link', /Palabras para practicar/);
    const buttons = await p.locator('#frame button[aria-label^="Escuchar:"]').count(), t2 = await frameText(p);
    check('…Back returns to the grown-ups\' screen; with the voice off no word has a button, and the screen says so', st2.screen === 'Grownups' && buttons === 0 && /La voz está apagada/.test(t2), st2.screen + ', ' + buttons + ' buttons');
    await ctx.close();
  }

  // 45. what the grown-ups read about where the progress is kept: Safari on an iPhone or iPad (not from the home-screen
  //     icon) gets the advice to add the app to the home screen on the first screen, before anything is chosen; other
  //     browsers do not; opened from the icon, the grown-ups' screen says its progress is kept there. With a browser
  //     that cannot keep it (the engine tells: tpCourse.cannotKeep), their screen says so and what to do
  if (want(45)) {
    const visit = async (init, then) => {
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      if (init) await p.addInitScript(init);
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
      const out = await then(p);
      await ctx.close();
      return out;
    };
    const safari = await visit(() => { Object.defineProperty(Navigator.prototype, 'standalone', { get: () => false, configurable: true }); }, frameText);
    const other = await visit(null, frameText);
    check('Safari on an iPhone: the first screen says to add the app to the home screen first; other browsers do not', /agregá la app a la pantalla de inicio/.test(safari) && !/pantalla de inicio/.test(other), (safari.match(/En iPhone[^.]*\./) || ['?'])[0]);
    /* the note fits between the title's line and the start button, asleep and awake, also on a small phone */
    const boxes = async (p) => p.evaluate(() => {
      const fr = document.getElementById('frame'), s = +(/scale\(([0-9.]+)\)/.exec(fr.style.transform) || [0, 1])[1], top = fr.getBoundingClientRect().top;
      const at = (el) => { const r = el.getBoundingClientRect(); return [Math.round((r.top - top) / s), Math.round((r.bottom - top) / s)]; };
      const note = fr.querySelector('[role="note"]'), sub = [...fr.querySelectorAll('div')].find((d) => !d.children.length && /^El camino del tapir/.test(d.textContent.trim()));
      const btn = [...fr.querySelectorAll('a')].find((a) => /Epáy|Jaha/.test(a.getAttribute('aria-label') || ''));
      return note && sub && btn ? { sub: at(sub), note: at(note), btn: at(btn) } : null;
    });
    const fits = (m) => !!m && m.note[0] >= m.sub[1] && m.note[1] <= m.btn[0];
    const placed = [];
    for (const [w, h] of [[390, 844], [360, 560]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
      await ctx.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'standalone', { get: () => false, configurable: true }); });
      const p = await ctx.newPage();
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
      const asleep = await boxes(p);
      await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500);
      const awake = await boxes(p);
      placed.push([w + 'x' + h, asleep, awake]);
      await ctx.close();
    }
    check('…and the note overlaps neither the line above it nor the button below, asleep and awake (390×844, 360×560)', placed.every((x) => fits(x[1]) && fits(x[2])), JSON.stringify(placed));
    const icon = await visit(() => { Object.defineProperty(Navigator.prototype, 'standalone', { get: () => true, configurable: true }); }, async (p) => {
      await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; C.store(C.sample('g1', 'L2', 5)); });
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
      await holdGrownups(p);
      return frameText(p);
    });
    check('…opened from the icon, the grown-ups\' screen says its progress is kept there', /Abriste la app desde el ícono/.test(icon) && !/Safari borra/.test(icon), (icon.match(/Abriste[^.]*\./) || ['?'])[0]);
    const blocked = await visit(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (String(k).indexOf('mborevi-rape') === 0) throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); };
    }, async (p) => {
      if (!(await p.evaluate(() => typeof window.tpCourse.cannotKeep === 'function'))) return null;
      await p.evaluate(`(() => { const el = document.getElementById('frame'); const k = Object.keys(el).find((x) => x.startsWith('__reactContainer')); const stack = [el[k].stateNode.current]; const seen = new Set(); while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n); const s = n.stateNode; if (s && s.state && typeof s.state.screen === 'string' && s.act) { s.act.save({ grade: 'g1', home: 'g1', track: 'L2', started: true }); s.act.go('Grownups'); return; } if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); } })()`);
      await p.waitForTimeout(800);
      return frameText(p);
    });
    check('a browser that cannot keep the progress: the grown-ups\' screen says so, and what to do', blocked !== null && /En este navegador no se puede guardar lo jugado/.test(blocked) && !/Se guarda solo en este aparato/.test(blocked), blocked === null ? 'the engine has no tpCourse.cannotKeep' : (blocked.match(/En este navegador[^.]*\./) || ['?'])[0]);
  }

  // 46. the beat of a tongue twister (2.º grado's unit 6): a run starts with a tap on the microphone, and with the voice
  //     off too its ticks sound as media, so the iPhone's silent switch does not mute them (a newer iPhone: the audio
  //     session says playback; an older one: the looping silent <audio> plays), where a tap that plays nothing leaves
  //     the phone as it was (21). A page put aside stops the run: its ticks (its handle stopped, since() -1) and its
  //     lights, which stay off when the page comes back
  if (want(46)) {
    /* the night of the tongue twister from the path, the voice off (2.º grado with units 1 to 5 and night 1 played),
       then its game from tonight's list; every run tpSound.tune starts is kept to look at */
    const twister = async (p) => {
      await seeded(p, `const s = C.sample('g2', 'L2', C.sessions('g2').findIndex((x) => x.id === 'g2u06n2')); s.home = 'g2'; s.voice = false; return s;`);
      await p.evaluate(() => { const S = window.tpSound, tune = S.tune; window.__runs = []; S.tune = function () { const h = tune.apply(this, arguments); window.__runs.push(h); return h; }; });
      await clickName(p, 'link', /¡Vamos!/);
      const name = await p.evaluate(() => window.tpCourse.GAMES.twister.es);
      await p.locator(`#frame a[aria-label*="${name}"]`).first().click(); await p.waitForTimeout(900);
      return appState(p);
    };
    const MIC = '#frame button[aria-label="Decilo con las luces"]';
    {
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await p.addInitScript(() => { navigator.audioSession = { type: 'auto' }; });
      const st = await twister(p);
      const before = await p.evaluate(() => navigator.audioSession.type);
      await p.locator(MIC).click(); await p.waitForTimeout(300);
      const after = await p.evaluate(() => navigator.audioSession.type);
      check('a tongue twister\'s run with the voice off: its tap sets the audio session to playback (a newer iPhone\'s silent switch does not mute its ticks)', st.screen === 'Say' && st.game === 'twister' && st.voice === false && before === 'auto' && after === 'playback', `${st.screen}/${st.game}, voice ${st.voice}: ${before} → ${after}`);
      await ctx.close();
    }
    {
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await p.addInitScript(() => {
        Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'iPhone', configurable: true });
        window.__plays = [];
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () { window.__plays.push({ src: String(this.src).slice(0, 40), loop: this.loop }); return play.call(this); };
      });
      await twister(p);
      const before = await p.evaluate(() => window.__plays.length);
      await p.locator(MIC).click(); await p.waitForTimeout(300);
      const plays = await p.evaluate(() => window.__plays);
      check('…and on an older iPhone (no audioSession) the looping silent <audio> starts with that tap', before === 0 && plays.some((x) => x.loop && /^data:audio\/wav/.test(x.src)), `before the tap ${before} plays; then ${JSON.stringify(plays)}`);
      await ctx.close();
    }
    {
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await twister(p);
      await p.locator(MIC).click();
      /* the lights: a chip lit yellow (said now) or mint (said in this run) */
      const LIT = `[...document.querySelectorAll('#frame [role=group] span')].filter((x) => /rgb\\(255, 211, 78\\)|rgb\\(184, 240, 224\\)/.test(getComputedStyle(x).backgroundColor)).length`;
      const lit = await p.waitForFunction(LIT + ' > 0', null, { timeout: 12000 }).then(() => true, () => false);
      const under = await p.evaluate(() => { const h = window.__runs[window.__runs.length - 1]; return h ? h.state : 'no run'; });
      await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      await p.waitForTimeout(300);
      const hid = await p.evaluate(`(() => { const S = window.tpSound, h = window.__runs[window.__runs.length - 1];
        return { state: h && h.state, since: h ? S.since(h) : null, lit: ${LIT}, mic: !!document.querySelector(${JSON.stringify(MIC)}) }; })()`);
      await p.waitForTimeout(1500);
      await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      await p.waitForTimeout(600);
      const later = await p.evaluate(LIT);
      check('a page put aside during a tongue twister\'s run stops it: its ticks (the handle stopped, since() -1) and its lights, still off when it comes back', lit && /^(running|silent)$/.test(under) && hid.state === 'stopped' && hid.since === -1 && hid.lit === 0 && hid.mic && later === 0,
        `lit during the run: ${lit}, the run ${under}; put aside: ${JSON.stringify(hid)}; back: ${later} lit`);
      await ctx.close();
    }
  }

  // 47. a grade put right from the grown-ups' screen («Cambiar de grado»: a wrong one picked at the start, a new school
  //     year): its back arrow and the phone's Back leave it as it was; «Jaha!» makes it the child's own and the one in
  //     play, keeps what was played, and goes back to the grown-ups' screen, not into the setup; Back then goes to the
  //     path, and leaves the site from there
  if (want(47)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.goto('about:blank');
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    await holdGrownups(p);
    await clickName(p, 'link', /^Cambiar de grado/);
    const st1 = await appState(p), t1 = await frameText(p);
    await clickName(p, 'button', /^3\.º grado/);
    await clickName(p, 'link', /Volver a Para grandes/);
    const st2 = await appState(p);
    await clickName(p, 'link', /^Cambiar de grado/);
    await clickName(p, 'button', /^3\.º grado/);
    await p.goBack(); await p.waitForTimeout(800);
    const st3 = await appState(p);
    check('«Cambiar de grado», from Para grandes, says that what was played is kept; its back arrow and the phone\'s Back change nothing',
      st1.screen === 'Grade' && /Lo jugado en cada grado queda guardado/.test(t1) && [st2, st3].every((x) => x.screen === 'Grownups' && x.grade === 'g1' && x.home === 'g1'),
      [st1, st2, st3].map((x) => x.screen + ' ' + x.grade + ' ' + x.home).join(' → '));
    const had = keptGames(await kept(p)).length;
    await clickName(p, 'link', /^Cambiar de grado/);
    await clickName(p, 'button', /^3\.º grado/);
    await clickName(p, 'link', /Elegir 3\.º grado/);
    const st4 = await appState(p), k = await kept(p), t4 = await frameText(p);
    await p.goBack(); await p.waitForTimeout(800);
    const st5 = await appState(p), t5 = await frameText(p);
    await p.goBack(); await p.waitForTimeout(900);
    check('…«Jaha!» makes it the child\'s own grade, keeps what was played and goes back to Para grandes; Back goes to its path, and then leaves',
      st4.screen === 'Grownups' && k.grade === 'g3' && k.home === 'g3' && had > 0 && keptGames(k).length === had && /3\.º grado · /.test(t4) && st5.screen === 'Main' && st5.grade === 'g3' && /^3\.º grado/.test(t5) && !p.url().startsWith(BASE),
      st4.screen + ' ' + k.grade + ' ' + k.home + ', ' + keptGames(k).length + ' of ' + had + ' nights kept, «' + t4.slice(0, 60) + '» → ' + st5.screen + ' ' + st5.grade + ' → ' + p.url());
    await ctx.close();
  }

  // 48. a unit opened from the grown-ups' screen (the one the class is on), its big star not lit nor its turn yet: the
  //     path shows every one of its nights open, in any order, stays on it once a night is played, and says how to put
  //     it down; Back does, once, and the path is tonight's again; what was played there is kept. Opened again and the
  //     page reloaded: tonight's path
  if (want(48)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    const night = async () => p.evaluate(`(() => { const C = window.tpCourse; const s = ${APPSTATE}; return { screen: s.screen, view: C.viewOf(s, s.grade), tonight: (C.tonight(s, s.grade) || {}).id }; })()`);
    const at0 = await night();
    await holdGrownups(p);
    await p.locator('#frame button[aria-label^="Unidad 4"]').click(); await p.waitForTimeout(800);
    const at1 = await night(), t1 = await frameText(p);
    const nights = await p.locator('#frame a[aria-label*="de la unidad 4"]').count();
    await p.locator('#frame a[aria-label^="Noche 3 de la unidad 4"]').click(); await p.waitForTimeout(700);
    const at2 = await night(), id = (await appState(p)).cur;
    /* its games ended through the app's own handlers, as the boards call them */
    await p.evaluate(`(() => { const find = () => { const el = document.getElementById('frame'); const k = Object.keys(el).find((x) => x.startsWith('__reactContainer'));
      const stack = [el[k].stateNode.current]; while (stack.length) { const n = stack.pop(); if (!n) continue; const s = n.stateNode; if (s && s.act && s.state && typeof s.state.screen === 'string') return s; if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); } return null; };
      window.__end = () => { const a = find(); a.act.finish(window.tpCourse.view(a.state).game); }; })()`);
    for (let i = 0; i < 4 && (await night()).screen !== 'Main'; i++) { await p.evaluate(() => window.__end()); await p.waitForTimeout(500); }
    await p.waitForTimeout(1200);
    const at3 = await night();
    check('a unit opened from Para grandes: all its nights open on the path, whatever its turn; a night played, the path stays on it',
      at0.view === 0 && at1.screen === 'Main' && at1.view === 4 && nights >= 3 && /Volver al camino/.test(t1) && at2.screen === 'Tonight' && id === 'g1u04n3' && at3.screen === 'Main' && at3.view === 4,
      [at0, at1, at2, at3].map((x) => x.screen + ' unit ' + x.view + ' ' + x.tonight).join(' → ') + '; ' + nights + ' steps, played ' + id);
    await p.goBack(); await p.waitForTimeout(900);
    const at4 = await night(), k = await kept(p);
    const played = Object.keys(k.done.g1).length;
    check('…Back puts it down, once: tonight\'s path again, the night played kept', at4.screen === 'Main' && at4.view === 0 && at4.tonight === at0.tonight && played === 5 && p.url().startsWith(BASE), at4.screen + ' unit ' + at4.view + ' ' + at4.tonight + ', ' + played + ' nights kept');
    await holdGrownups(p);
    await p.locator('#frame button[aria-label^="Unidad 6"]').click(); await p.waitForTimeout(800);
    const at5 = await night();
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const at6 = await night();
    check('…it is not kept: opened again after a reload, the path is tonight\'s', at5.view === 6 && at6.screen === 'Main' && at6.view === 0 && at6.tonight === at0.tonight, at5.view + ' → ' + at6.view + ' ' + at6.tonight);
    await ctx.close();
  }

  // 49. the app in the windows of small phones: the whole screen at once with nothing to scroll (a 360×740 phone's
  //     browser gives its window as 372×763 until the page is fitted); the grown-ups' lists as wide as the window lets
  //     them be, up to their own size, and as tall as it, their last line in reach; the path in its own size on return
  if (want(49)) for (const [w, h] of [[360, 740], [360, 560], [320, 568], [393, 600]]) {
    const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h }, screen: { width: w, height: Math.max(h, w * 2) } }); const p = await ctx.newPage();
    await seeded(p, `return C.sample('g1', 'L2', 9);`);
    const size = () => p.evaluate(() => {
      const r = document.getElementById('frame').getBoundingClientRect(), se = document.scrollingElement;
      return { w: r.width, h: r.height, scrolls: se.scrollHeight - window.innerHeight, wide: se.scrollWidth - window.innerWidth, win: [window.innerWidth, window.innerHeight] };
    });
    const path0 = await size();
    const own = Math.max(0.6, Math.min(w / 390, h / 844, 1.5));
    const near = (x, y) => Math.abs(x - y) < 1;
    /* where the drawing at its least size fits (three fifths of it), the window shows all of it */
    check(`${w}x${h}: the path fits the window whole`, near(path0.w, 390 * own) && near(path0.h, 844 * own) && path0.scrolls <= 0 && path0.wide <= 0 && path0.win.join() === [w, h].join(), JSON.stringify(path0));
    await holdGrownups(p);
    const lists = [], last = [];
    for (const [name, open] of [['Grownups', null], ['Words', /Palabras para practicar/]]) {
      if (open) await clickName(p, 'link', open);
      const st = await appState(p);
      lists.push(Object.assign({ screen: st.screen, want: name }, await size()));
      /* the list scrolled to its end: its last text is whole inside the window */
      last.push(await p.evaluate(() => {
        const box = [...document.querySelectorAll('#frame div')].filter((d) => /auto|scroll/.test(getComputedStyle(d).overflowY) && d.scrollHeight > d.clientHeight + 4)[0];
        if (!box) return null;
        box.scrollTop = box.scrollHeight;
        const texts = [...box.querySelectorAll('p, span, a, li, h2, div')].filter((x) => x.childElementCount === 0 && x.textContent.trim());
        const r = texts[texts.length - 1].getBoundingClientRect();
        return { bottom: Math.round(r.bottom * 10) / 10, right: Math.round(r.right * 10) / 10 };
      }));
    }
    const wide = Math.min(w / 390, Math.max(own, 1), h / 420);
    check(`${w}x${h}: the grown-ups' lists fill the window's width (${Math.round(wide * 100)} % of their own size, the path ${Math.round(own * 100)} %), as tall as it, and scroll to their last line`,
      lists.every((x) => x.screen === x.want && near(x.w, 390 * Math.max(own, wide)) && near(x.h, Math.min(844 * Math.max(own, wide), h)) && x.scrolls <= 0 && x.wide <= 0) && last.every((x) => x && x.bottom <= h + 0.5 && x.right <= w + 0.5),
      JSON.stringify(lists.map((x) => [x.screen, Math.round(x.w), Math.round(x.h), x.scrolls])) + ' ' + JSON.stringify(last));
    await p.goBack(); await p.waitForTimeout(700); await p.goBack(); await p.waitForTimeout(800);
    const back = await size(), st = await appState(p);
    check(`${w}x${h}: …and the path is its own size again on return`, st.screen === 'Main' && near(back.w, path0.w) && near(back.h, path0.h) && back.scrolls <= 0, st.screen + ' ' + JSON.stringify(back));
    await ctx.close();
  }

  // 50. a high-contrast theme of the system (forced colours) leaves the app its own colours, by which its keys, its
  //     crossed-out speaker and the option chosen are told apart
  if (want(50)) {
    const ctx = await b.newContext({ ...phone, forcedColors: 'active' }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const m = await p.evaluate(() => {
      const a = document.querySelector('#frame a[href]'), c = getComputedStyle(a);
      return { theme: matchMedia('(forced-colors: active)').matches, key: c.backgroundColor, ink: c.color, sky: getComputedStyle(a.parentElement).backgroundImage.slice(0, 15) };
    });
    check('with a high-contrast theme the app keeps its own colours', m.theme && m.key === 'rgb(255, 211, 78)' && m.ink === 'rgb(42, 27, 61)', JSON.stringify(m));
    await ctx.close();
  }

  // 51. the space bar presses the app's links, drawn as keys, as it does the buttons beside them: once however long
  //     it is held, the page not scrolling by a screen; let go on another link it presses neither; the grown-ups'
  //     gate, held with it, opens as it does with Enter
  if (want(51)) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 460 } }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const at = () => p.evaluate(`(() => { const s = ${APPSTATE}, h = document.querySelector('#frame a[href]'); return { screen: s && s.screen, key: h ? h.innerText.replace(/\\s+/g, ' ').trim() : '', y: Math.round(window.scrollY) }; })()`);
    const scrolls = await p.evaluate(() => document.scrollingElement.scrollHeight - window.innerHeight);
    await p.locator('#frame a[href]').first().focus();
    await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.up(' ');
    await p.waitForTimeout(900);
    const a1 = await at();
    await p.keyboard.press(' '); await p.waitForTimeout(900);
    const a2 = await at();
    check('the space bar presses a link drawn as a key, once however long it is held, and the page stays where it is',
      scrolls > 0 && a1.screen === 'Welcome' && /^Jaha!/.test(a1.key) && a1.y === 0 && a2.screen === 'Grade' && a2.y === 0, scrolls + ' px to scroll; ' + JSON.stringify([a1, a2]));
    await p.locator('#frame a[href]').last().focus();
    await p.keyboard.down(' '); await p.locator('#frame a[href]').first().focus(); await p.keyboard.up(' '); await p.waitForTimeout(700);
    const a3 = await at();
    check('…let go on another link, it presses neither', a3.screen === 'Grade', JSON.stringify(a3));
    await seeded(p, `return C.sample('g1', 'L2', 5);`);
    const gate = p.locator('#frame a[aria-label^="Para grandes"]');
    await gate.focus(); await p.keyboard.press(' '); await p.waitForTimeout(700);
    const a4 = await at();
    await gate.focus(); await p.keyboard.down(' '); await p.waitForTimeout(1700); await p.keyboard.up(' '); await p.waitForTimeout(700);
    const a5 = await at();
    check('…and the grown-ups\' gate still opens only when it is held', a4.screen === 'Main' && a5.screen === 'Grownups', a4.screen + ' → ' + a5.screen);
    await ctx.close();
  }

  // 52. the browser's zoom in force as the page opens (kept for the site from an earlier visit) enlarges the app too:
  //     at 150 % it is one and a half times as wide as the window's pixels alone would have it. Not a panel or tabs
  //     beside the page (they narrow it, and the pixel ratio stays the screen's), nor a phone, whose outer size says
  //     other things
  if (want(52)) {
    const open = async (view, inner, outer, ratio) => {
      const ctx = await b.newContext(view); const p = await ctx.newPage();
      await p.addInitScript(([iw, ih, ow, oh, r]) => {
        const put = (k, v) => Object.defineProperty(window, k, { get: () => v, configurable: true });
        put('innerWidth', iw); put('innerHeight', ih); put('outerWidth', ow); put('outerHeight', oh); put('devicePixelRatio', r);
      }, [...inner, ...outer, ratio]);
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
      const w = await p.evaluate(() => document.getElementById('box').getBoundingClientRect().width / 390);
      await ctx.close();
      return w;
    };
    const desk = { viewport: { width: 1366, height: 657 } }, near = (x, y) => Math.abs(x - y) < 0.01;
    const plain = await open(desk, [1366, 657], [1366, 768], 1);
    const zoomed = [];
    for (const z of [1.1, 1.25, 1.5, 2]) zoomed.push([z, await open(desk, [Math.round(1366 / z), Math.round(657 / z)], [1366, 768], z)]);
    check('the zoom in force as the page opens enlarges the app', near(plain, 657 / 844) && zoomed.every(([, s]) => near(s, plain)), plain.toFixed(3) + '; ' + zoomed.map(([z, s]) => z + ' → ' + s.toFixed(3)).join(', '));
    const panel = await open(desk, [911, 657], [1366, 768], 1);
    const tabs = await open(desk, [1240, 700], [1366, 768], 1);
    const sharp = await open(desk, [1093, 648], [1366, 768], 1.25);
    const touch = await open({ ...phone, viewport: { width: 360, height: 560 } }, [360, 560], [540, 940], 1.5);
    check('…a panel or tabs beside the page (also on a screen of finer pixels), or a phone, are not taken for a zoom',
      near(panel, 657 / 844) && near(tabs, 700 / 844) && near(sharp, 648 / 844) && near(touch, 560 / 844), [panel, tabs, sharp, touch].map((x) => x.toFixed(3)).join(', '));
  }

  // 53. the note beside the app on a phone held sideways can be tapped by whoever cannot turn it (a phone in a holder):
  //     the app is then drawn in its own size, the page scrolls, and the note goes
  if (want(53)) {
    const ctx = await b.newContext({ viewport: { width: 802, height: 293 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    await seeded(p, `return C.sample('g1', 'L2', 5);`);
    const look = () => p.evaluate(() => ({ s: +(document.getElementById('box').getBoundingClientRect().width / 390).toFixed(3), note: !document.getElementById('turn').hidden,
      name: document.getElementById('turn').innerText.replace(/\s+/g, ' ').trim(), scrolls: document.scrollingElement.scrollHeight - window.innerHeight }));
    const a = await look();
    await p.locator('#turn').tap(); await p.waitForTimeout(300);
    const c = await look();
    const go = p.getByRole('link', { name: /^Jaha!/ }).first();
    await go.tap(); await p.waitForTimeout(800);
    const st = await appState(p), d = await look();
    check('a phone held sideways that cannot be turned: a tap on the note draws the app in its own size, and the page scrolls',
      a.s < 0.4 && a.note && /o tocá acá/.test(a.name) && c.s === 1 && !c.note && c.scrolls > 500 && st.screen === 'Tonight' && d.s === 1, JSON.stringify([a, c, st.screen, d]));
    /* pressed with a keyboard: it goes, and the focus with it would be lost */
    const p2 = await ctx.newPage();
    await seeded(p2, `return C.sample('g1', 'L2', 5);`);
    await p2.locator('#turn').focus(); await p2.keyboard.press('Enter'); await p2.waitForTimeout(300);
    const on = await focusedOn(p2);
    check('…and pressed with a keyboard, it leaves the focus on the screen\'s title', on === 'H1', on);
    await ctx.close();
  }

  // 54. the three screens a grown-up reads before the first night (grade, language at home, the grade's sky): on a
  //     small phone their text is 12 px or more (it was 8 to 10), in a list that scrolls to its last line, with the
  //     yellow key in the window; on a phone as tall as the drawing nothing scrolls, in any grade
  if (want(54)) {
    const NODE = APPSTATE.replace('return s.state;', 'return s;');
    const ctx = await b.newContext({ ...phone, viewport: { width: 360, height: 640 } }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const show = async (screen, g) => { await p.evaluate(`(() => { const a = ${NODE}; a.setState({ screen: '${screen}', grade: '${g}', gradeSet: true, home: '${g}', track: 'L2', trackSet: true }); })()`); await p.waitForTimeout(160); };
    const read = () => p.evaluate(() => {
      const fr = document.getElementById('frame'), s = document.getElementById('box').getBoundingClientRect().width / 390;
      const list = [...fr.querySelectorAll('div')].find((e) => getComputedStyle(e).overflowY === 'auto');
      let least = 99, what = '';
      fr.querySelectorAll('*').forEach((e) => {
        if (e.closest('svg, [aria-hidden="true"]') || ![...e.childNodes].some((x) => x.nodeType === 3 && x.data.trim())) return;
        const px = parseFloat(getComputedStyle(e).fontSize) * s;
        if (px < least) { least = px; what = e.textContent.trim().slice(0, 24); }
      });
      const over = list ? list.scrollHeight - list.clientHeight : null;
      if (list) list.scrollTop = 9999;
      const texts = list ? [...list.querySelectorAll('div, span')].filter((x) => !x.childElementCount && x.textContent.trim()) : [];
      const end = texts.length ? texts[texts.length - 1].getBoundingClientRect().bottom : null, box = list ? list.getBoundingClientRect().bottom : null;
      if (list) list.scrollTop = 0;
      const keys = [...fr.querySelectorAll('a[href]')], key = keys[keys.length - 1].getBoundingClientRect();
      return { least: +least.toFixed(1), what, over, end: end !== null && end <= box + 0.5, key: key.top >= 0 && key.bottom <= window.innerHeight };
    });
    const small = [];
    for (const n of ['Grade', 'Home', 'Ready']) { await show(n, 'g1'); small.push([n, await read()]); }
    check('360x640: the grade, the language at home and the sky are read at 12 px or more, scroll to their last line, and keep their key in the window',
      small.every(([, r]) => r.least >= 12 && r.over > 0 && r.end && r.key), JSON.stringify(small));
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
    const cut = []; let seen = 0;
    const grades = await p.evaluate(() => window.tpCourse.grades().map((g) => g.code));
    for (const n of ['Grade', 'Home', 'Ready']) for (const g of grades) {
      await show('Welcome', g); await show(n, g);
      const r = await read(); seen++;
      if (r.over === null || r.over > 0 || !r.key) cut.push(n + ' ' + g + ' ' + JSON.stringify(r));
    }
    check('390x844: they show whole, nothing to scroll, in every grade', seen === 30 && !cut.length, seen + ' seen' + (cut.length ? ': ' + cut.join('; ') : ''));
    await ctx.close();
  }

  // 55. the grown-ups' gate by a click that no finger, mouse or key holds (a screen reader's double tap, a switch, the
  //     voice): the first says, and tells whoever does not see it, to tap again, and the second opens; so does the
  //     «Voz apagada» chip. A finger's two quick taps do not
  if (want(55)) {
    const ctx = await b.newContext({ ...phone }); const p = await ctx.newPage();
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    const ICON = '#frame a[aria-label^="Para grandes"]';
    const unheld = (sel) => p.evaluate((sel) => document.querySelector(sel).click(), sel);
    const told = () => p.evaluate(() => [...document.querySelectorAll('#frame [role="status"]')].map((e) => e.textContent).join('|'));
    const at = async () => (await appState(p)).screen;
    const r = await p.locator(ICON).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    await p.touchscreen.tap(x, y); await p.waitForTimeout(180); await p.touchscreen.tap(x, y); await p.waitForTimeout(500);
    const finger = [await at(), await told()];
    await p.waitForTimeout(2800);
    await unheld(ICON); await p.waitForTimeout(300);
    const one = [await at(), await told(), (await frameText(p)).match(/Tocá otra vez/) ? 'shown' : ''];
    await unheld(ICON); await p.waitForTimeout(700);
    const two = await at();
    check('the grown-ups\' gate, for whoever cannot hold it (a screen reader, a switch): a click says to tap again, a second one opens; two taps of a finger do not',
      finger[0] === 'Main' && /Mantené apretado para abrir/.test(finger[1]) && one[0] === 'Main' && /Para abrir Para grandes, tocá otra vez/.test(one[1]) && one[2] === 'shown' && two === 'Grownups', JSON.stringify([finger, one, two]));
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1', voice: false });`);
    await unheld(CHIP); await p.waitForTimeout(300);
    const c1 = [await at(), await told()];
    await unheld(CHIP); await p.waitForTimeout(700);
    check('…and so does the «Voz apagada» chip', c1[0] === 'Main' && /tocá otra vez/.test(c1[1]) && (await at()) === 'Grownups', JSON.stringify(c1));
    await ctx.close();
  }

  // 56. the sky's sheet of units: the keyboard stays in it (what is behind can neither be reached nor be read out),
  //     Escape closes it, and the focus goes back to the button that opened it
  if (want(56)) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 12), { home: 'g1' });`);
    await p.locator('#frame a[href="Sky.dc.html"], #frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(900);
    const open = p.getByRole('button', { name: /^Jugar otra vez/ }).first();
    await open.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    const where = () => p.evaluate(() => { const a = document.activeElement, d = document.querySelector('[role="dialog"]'); return a === document.body ? 'the page' : (d && d.contains(a) ? 'sheet: ' : '') + ((a.getAttribute && a.getAttribute('aria-label')) || a.textContent || a.tagName).replace(/\s+/g, ' ').trim().slice(0, 40); });
    const seen = [await where()];
    for (let i = 0; i < 9; i++) { await p.keyboard.press(i < 5 ? 'Shift+Tab' : 'Tab'); seen.push(await where()); }
    const modal = await p.evaluate(() => document.querySelector('[role="dialog"]').getAttribute('aria-modal'));
    const kept = seen.every((s) => /^sheet: /.test(s) || s === 'the page');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const after = [await p.locator('[role="dialog"]').count(), await where()];
    await p.keyboard.press('Shift+Tab'); const free = await where();
    check('the sky\'s sheet of units: the keyboard stays in it, Escape closes it, and the focus goes back to «Jugar otra vez»',
      modal === 'true' && kept && after[0] === 0 && /^Jugar otra vez/.test(after[1]) && /grado|Preescolar/.test(free), JSON.stringify([seen, after, free]));
    await ctx.close();
  }

  // 57. fingers, as a small child has them: a tap is heard while a thumb rests on the glass, and when the finger slides
  //     as it taps; two fingers that slide are no tap, a plain tap is one click, and a finger that scrolls a list
  //     presses nothing in it
  if (want(57)) {
    const ctx = await b.newContext({ ...phone, viewport: { width: 360, height: 640 } }); const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    await p.evaluate(() => { window.__clicks = []; document.addEventListener('click', (e) => { const t = e.target.closest('a, button'); window.__clicks.push((t ? t.getAttribute('aria-label') || t.textContent : '-').replace(/\s+/g, ' ').trim().slice(0, 24) + (window.tpCourse.unpointed(e) ? ' (no finger)' : '')); }); });
    const clicks = () => p.evaluate(() => { const x = window.__clicks; window.__clicks = []; return x; });
    const mid = async () => { const r = await p.locator('#frame a[aria-label^="Noche 3 de la unidad"]').first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    const T = { x: 14, y: 520, id: 1 }, m = await mid();
    await p.touchscreen.tap(m.x, m.y); await p.waitForTimeout(500);
    const plain = await clicks();
    await send('touchStart', [T]); await p.waitForTimeout(900);
    const rest = [];
    for (let i = 0; i < 3; i++) {
      await send('touchStart', [T, { ...m, id: 2 }]); await p.waitForTimeout(70);
      await send('touchEnd', [{ ...m, id: 2 }]); await p.waitForTimeout(500);
      rest.push((await clicks()).join('; '));
    }
    await send('touchEnd', []); await p.waitForTimeout(300);
    const lifted = await clicks();
    const slides = [];
    for (const d of [8, 20, 26]) {
      await send('touchStart', [{ x: m.x - d / 2, y: m.y, id: 1 }]);
      for (let k = 1; k <= 4; k++) { await p.waitForTimeout(25); await send('touchMove', [{ x: m.x - d / 2 + d * k / 4, y: m.y, id: 1 }]); }
      await send('touchEnd', []); await p.waitForTimeout(500);
      slides.push((await clicks()).join('; '));
    }
    const name = /^Noche 3 de la unidad \d(?!.*no finger)/, once = (s) => name.test(s) && !/;/.test(s);
    check('a tap while a thumb rests on the glass is heard, and one whose finger slides as it taps: each as one click of a finger\'s; a plain tap is still one',
      plain.length === 1 && once(plain[0]) && rest.every(once) && !lifted.length && slides.every(once), JSON.stringify([plain, rest, lifted, slides]));
    /* two fingers that slide apart on one card, and a finger resting where it went down for longer than a tap */
    const box = await p.locator('#frame a').filter({ hasText: '¡Vamos!' }).first().boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    await send('touchStart', [{ x: cx - 20, y: cy, id: 1 }, { x: cx + 20, y: cy, id: 2 }]);
    for (let k = 1; k <= 4; k++) { await p.waitForTimeout(25); await send('touchMove', [{ x: cx - 20 - 6 * k, y: cy, id: 1 }, { x: cx + 20 + 6 * k, y: cy, id: 2 }]); }
    await send('touchEnd', []); await p.waitForTimeout(500);
    const pinch = await clicks();
    const st = await appState(p);
    check('…two fingers that slide apart press nothing', !pinch.length && st.screen === 'Main', JSON.stringify([pinch, st.screen]));
    /* two that land together on one, and lift together or one after the other */
    const both = [];
    for (const late of [0, 60]) {
      await send('touchStart', [{ x: m.x - 9, y: m.y, id: 1 }, { x: m.x + 9, y: m.y, id: 2 }]); await p.waitForTimeout(70);
      if (late) { await send('touchEnd', [{ x: m.x - 9, y: m.y, id: 1 }]); await p.waitForTimeout(late); }
      await send('touchEnd', []); await p.waitForTimeout(500);
      both.push((await clicks()).join('; '));
    }
    check('…and two that land together on one button press it once', both.every(once), JSON.stringify(both));
    /* a finger that scrolls the grown-ups' list over a button of it */
    const p2 = await ctx.newPage(); const cdp2 = await ctx.newCDPSession(p2);
    await seeded(p2, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    await holdGrownups(p2);
    const over = await p2.evaluate(() => { const list = [...document.querySelectorAll('#frame div')].find((e) => getComputedStyle(e).overflowY === 'auto'); const t = [...list.querySelectorAll('button, a[href]')].map((e) => [e, e.getBoundingClientRect()]).find(([, r]) => r.top > 150 && r.bottom < window.innerHeight - 40 && r.height > 40); return t ? { x: t[1].left + 40, y: t[1].bottom - 6, h: t[1].height, name: (t[0].getAttribute('aria-label') || t[0].textContent).trim().slice(0, 30) } : null; });
    await p2.evaluate(() => { window.__clicks = []; document.addEventListener('click', (e) => window.__clicks.push(1)); });
    const s0 = await appState(p2);
    await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: over.x, y: over.y, id: 1 }] });
    for (let k = 1; k <= 5; k++) { await p2.waitForTimeout(20); await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: over.x, y: over.y - Math.min(over.h - 12, 40) * k / 5, id: 1 }] }); }
    await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p2.waitForTimeout(500);
    const moved = await p2.evaluate(() => window.__clicks.length);
    check('…and a finger that scrolls a list presses nothing in it', !!over && moved === 0 && (await appState(p2)).screen === s0.screen, over.name + ': ' + moved + ' clicks');
    await ctx.close();
  }

  // 58. a page two fingers enlarged: a round button, as big as ever, in the corner of the part in view shows the whole
  //     screen again, and the game goes on
  if (want(58)) {
    const ctx = await b.newContext({ ...phone, viewport: { width: 360, height: 640 } }); const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    const look = () => p.evaluate(() => { const v = window.visualViewport, w = document.getElementById('whole'), r = w && !w.hidden ? w.getBoundingClientRect() : null;
      return { scale: +v.scale.toFixed(2), button: r ? { size: Math.round(r.width * v.scale), inView: r.left >= v.offsetLeft - 0.5 && r.top >= v.offsetTop - 0.5 && r.right <= v.offsetLeft + v.width + 0.5 && r.bottom <= v.offsetTop + v.height + 0.5, x: (r.left + r.width / 2 - v.offsetLeft), y: (r.top + r.height / 2 - v.offsetTop) } : null, meta: document.querySelector('meta[name=viewport]').content }; });
    const first = await look(), seen = [];
    for (const far of [40, 60]) {
      const pts = (d) => [{ x: 130 - d, y: 250, id: 1 }, { x: 190 + d, y: 250, id: 2 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) });
      for (let d = 4; d <= far; d += 4) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(d) }); await p.waitForTimeout(25); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500);
      const big = await look();
      if (big.button) await p.touchscreen.tap(big.button.x, big.button.y);
      await p.waitForTimeout(1200);
      seen.push([big, await look()]);
    }
    await p.getByRole('link', { name: /¡Vamos!/ }).first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(650);
    const st = await appState(p);
    check('a page two fingers enlarged shows whole again at a tap on the round button, as big as ever, in the part in view; and the app goes on',
      first.scale === 1 && !first.button && seen.every(([x, y]) => x.scale > 1.05 && x.button && x.button.size === 64 && x.button.inView && y.scale === 1 && !y.button && y.meta === first.meta) && st.screen === 'Tonight',
      JSON.stringify(seen.map(([x, y]) => [x.scale, x.button, y.scale])) + ' ' + st.screen);
    /* pressed with a keyboard (or by a screen reader): the focus goes to the screen's title */
    const wide = (d) => [{ x: 130 - d, y: 250, id: 1 }, { x: 190 + d, y: 250, id: 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: wide(0) });
    for (let d = 4; d <= 40; d += 4) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: wide(d) }); await p.waitForTimeout(25); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500);
    const there = !!(await look()).button;
    if (there) { await p.locator('#whole').focus(); await p.keyboard.press('Enter'); }
    await p.waitForTimeout(1200);
    const on = await focusedOn(p);
    check('…and pressed with a keyboard, it leaves the focus on the screen\'s title', there && on === 'H1' && !(await look()).button, on);
    await ctx.close();
  }

  // 59. what a child touches answers: a star that does not open yet shakes, with the soft note, and Mborevi'i hops on
  //     the one that does (which opens at once after); on the first screen a touch on the sleeping Mborevi'i wakes him,
  //     and does not go on
  if (want(59)) {
    const ctx = await b.newContext({ ...phone }); const p = await ctx.newPage();
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    await p.evaluate(() => { window.__beeps = []; const S = window.tpSound, was = S.beep; S.beep = function (k) { window.__beeps.push(k); return was.apply(S, arguments); }; });
    const star = (re) => p.locator('#frame a').filter({ has: p.locator('svg') }).and(p.locator(`[aria-label*="${re}"]`)).first();
    const motion = (l) => l.evaluate((e) => getComputedStyle(e).animationName);
    const locked = star('todavía no');
    await locked.click({ force: true }); await p.waitForTimeout(60);
    const m1 = [await motion(locked), await p.evaluate(() => window.__beeps.splice(0).join())];
    const hop = await p.evaluate(() => [...document.querySelectorAll('#frame svg, #frame div')].some((e) => /tp-hop/.test(getComputedStyle(e).animationName)));
    await locked.click({ force: true }); await p.waitForTimeout(60);
    const m2 = await motion(locked);
    await star('es la de hoy').click(); await p.waitForTimeout(700);
    const st = await appState(p);
    check('a star that does not open yet shakes when it is tapped, each time, with the soft note, and Mborevi\'i hops on tonight\'s, which opens at once',
      /^tp-shake-/.test(m1[0]) && m1[1] === 'wrong' && hop && /^tp-shake-/.test(m2) && m2 !== m1[0] && st.screen === 'Tonight', JSON.stringify([m1, hop, m2, st.screen]));
    const p2 = await ctx.newPage();
    await p2.goto(SITE, { waitUntil: 'networkidle' }); await p2.evaluate(() => localStorage.clear()); await p2.reload({ waitUntil: 'networkidle' }); await p2.waitForTimeout(600);
    await p2.touchscreen.tap(245, 330); await p2.waitForTimeout(500);
    const w1 = [(await appState(p2)).screen, /Maitei! Che réra Mborevi'i/.test(await frameText(p2))];
    await p2.waitForTimeout(1300); await p2.touchscreen.tap(215, 390); await p2.waitForTimeout(500);
    const w2 = (await appState(p2)).screen;
    check('a touch on the sleeping Mborevi\'i wakes him, and never goes on by itself', w1[0] === 'Welcome' && w1[1] && w2 === 'Welcome', JSON.stringify([w1, w2]));
    await clickName(p2, 'link', /Jaha, vamos/);
    const key = () => p2.evaluate(() => { const k = [...document.querySelectorAll('#frame a[href]')].pop(); return [k.innerText.replace(/\s+/g, ' ').trim(), k.getAttribute('aria-disabled'), document.querySelectorAll('#frame button[aria-pressed="true"]').length]; });
    const g0 = await key();
    await p2.locator('#frame a[href]').last().click({ force: true }); await p2.waitForTimeout(500);
    const g1 = (await appState(p2)).screen;
    await clickName(p2, 'button', /^Preescolar/);
    const g2 = await key();
    await clickName(p2, 'link', /Elegir Preescolar/);
    check('on the first start no grade is chosen, and «Jaha!» waits until one is', g0[0] === 'Jaha! Elegí un grado' && g0[1] === 'true' && g0[2] === 0 && g1 === 'Grade' && g2[0] === 'Jaha! Elegir Preescolar' && g2[1] === 'false' && g2[2] === 1 && (await appState(p2)).screen === 'Home', JSON.stringify([g0, g1, g2]));
    await ctx.close();
  }

  // 60. the words from before: a night not begun opens on three words of the nights played («Nemandu'ápa?»), which give
  // no star and lead to its first game, and are kept as asked; closed, or left by the phone's Back, they do not come
  // again for that night, and the night's list shows its first game next; a grade's first night has none
  if (want(60)) {
    const ctx = await b.newContext({ ...phone }); const p = await ctx.newPage();
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    const h1 = () => p.evaluate(() => (document.querySelector('#frame h1') || {}).textContent);
    const at = async () => { const s = await appState(p); return [s.screen, s.game, Object.keys((s.done || {})[s.cur] || {}).join()].join(' '); };
    await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/);
    const open = [await h1(), await at(), await p.locator('#frame button[aria-disabled]').count()];
    const rounds = await recall(p);
    const asked = ((await kept(p)) || {}).asked || {};
    const then = [await h1(), await at()];
    await p.goBack(); await p.waitForTimeout(700);
    const back = await at();
    await clickName(p, 'link', /^Jaha!/);
    const second = await at();
    check("a night opens on words from the nights before («Nemandu'ápa?»), which give no star, are kept as asked and lead to its first game",
      open[0] === "Nemandu'ápa?" && open[1] === 'Pick recall ' && open[2] === 3 && rounds === 3 && Object.values(asked.g1 || {}).join() === '1,1,1' && then[1] === 'Meet meet ' && back === 'Tonight meet ' && second === 'Meet meet ',
      JSON.stringify([open, rounds, asked, then, back, second]));
    /* the next visit, closed at once: by its button, and by the phone's Back */
    const closed = [];
    for (const how of ['button', 'back']) {
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
      await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/);
      closed.push(await at());
      if (how === 'button') await clickName(p, 'link', /Cerrar el juego/); else { await p.goBack(); await p.waitForTimeout(700); }
      closed.push(await at(), await p.evaluate(() => [...document.querySelectorAll('#frame [aria-label*=": el que sigue"]')].map((x) => x.getAttribute('aria-label')).join()));
      await clickName(p, 'link', /^Jaha!/);
      closed.push(await at());
    }
    const one = ['Pick recall ', 'Tonight  ', 'Ehecha ha ehendu, Mirá y escuchá: el que sigue', 'Meet meet '];
    check('closed, or left by the phone\'s Back, they lead back to the night\'s games, the first one next, and do not come again',
      JSON.stringify(closed) === JSON.stringify(one.concat(one)), JSON.stringify(closed));
    await seeded(p, `return Object.assign(C.fresh(), { started: true, grade: 'g2', home: 'g2', track: 'L2' });`);
    await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/);
    check('a grade\'s first night opens on its first game', (await at()) === 'Meet meet ', await at());
    await ctx.close();
  }

  // 61. a line that is up and answers nothing (a Wi-Fi with no internet behind it, a phone whose data has run out): the
  // app opens from the phone's copies after six seconds, whether the line was dead from the start or died once the page
  // had come. And whatever breaks a visit off after a deploy (every answer cut in the middle, a full phone), the phone
  // keeps a copy of every file: the next visit without a connection opens
  if (want(61)) {
    const site = await pagesLike();
    const { START, text, visit, offline, words, firstVisit } = visits(site);
    /* how many files have a copy that ends as it should (a copy cut short would be another length) */
    const copies = (p) => p.evaluate(async () => {
      const n = (await caches.keys()).filter((x) => x.indexOf('mborevi-rape-') === 0)[0], c = await caches.open(n), out = {};
      for (const r of await c.keys()) out[r.url.split('?')[0]] = (await (await c.match(r)).text()).length;
      return out;
    });
    /* (the browser may keep a file for a second only: later every one is asked for again) */
    site.set({ maxAge: 1 });
    const first = async (ctx) => { const { p } = await firstVisit(ctx), had = await copies(p); await p.close(); await new Promise((ok) => setTimeout(ok, 1500)); return had; };
    try {
      for (const dead of [true, 'after index']) {
        const ctx = await b.newContext(phone);
        await first(ctx);
        site.set({ dead });
        const q = await ctx.newPage(), t0 = Date.now();
        await q.goto(START, { waitUntil: 'commit', timeout: 60000 }).catch(() => {});
        let t = '';
        while (Date.now() - t0 < 40000 && !/NOCHE|No se pudo/.test(t)) { await q.waitForTimeout(200); t = await text(q); }
        const secs = (Date.now() - t0) / 1000, voice = await words(q);
        check(`a line that answers nothing (${dead === true ? 'from the start' : 'once the page has come'}): the app opens from its copies, with its voice, in less than 20 s`,
          /NOCHE 3 DE 3/.test(t) && secs < 20 && voice > 0, `${secs.toFixed(1)} s, ${voice} word clips: ${t.slice(0, 60)}`);
        site.set({ dead: false });
        await ctx.close();
      }
      for (const how of ['cut', 'full']) {
        const ctx = await b.newContext(phone);
        const before = await first(ctx);
        /* a deploy: every script and board says something new, so no answer is «not modified» */
        const files = {};
        for (const u of Object.keys(before)) { const f = new URL(u).pathname; if (/\.(js|html)$/.test(f) && f !== '/sw.js') files[f] = fs.readFileSync(path.join(ROOT, f), 'utf8') + (/\.js$/.test(f) ? '\n/* two */\n' : '\n<!-- two -->\n'); }
        site.set({ files, cut: how === 'cut' });
        const q = await ctx.newPage();
        if (how === 'full') { const cdp = await ctx.newCDPSession(q); await cdp.send('Storage.overrideQuotaForOrigin', { origin: new URL(START).origin, quotaSize: 1 }); }
        await q.goto(START, { waitUntil: 'commit', timeout: 20000 }).catch(() => {});
        await q.waitForTimeout(how === 'cut' ? 6000 : 3500);
        site.set({ files: {}, cut: false });
        await offline(ctx, true);
        const v = await visit(ctx), after = await copies(v.p), short = Object.keys(before).filter((u) => !after[u] || after[u] < before[u]);
        check(`${how === 'cut' ? 'after a visit whose every answer broke off in the middle' : 'after a visit on a full phone'}, following a deploy, every file still has a whole copy and the app opens without a connection`,
          /NOCHE 3 DE 3/.test(v.t) && !short.length && Object.keys(before).length > 30, `${Object.keys(before).length} files, ${short.length} lost or cut ${short.slice(0, 3).join(' ')} | ${v.t.slice(0, 60)}`);
        await offline(ctx, false);
        await ctx.close();
      }
    } finally { await site.close(); }
  }

  // 64. the listening page as whoever opens it on the site gets it (voces/voces.html, with no database behind it): it
  // counts the clips, lists first those held back and says that the marks stay in this browser; a mark and a note are
  // there after a reload; the foot of the page copies them all, each with its clip's id, as tools/audio/marks.py reads
  // them; no other server is asked
  if (want(64)) {
    const ctx = await b.newContext({ ...phone, permissions: ['clipboard-read', 'clipboard-write'] }); const p = await ctx.newPage();
    const others = [], errors = [];
    p.on('request', (r) => { if (!r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url())) others.push(r.url()); });
    p.on('pageerror', (e) => errors.push(String(e).split('\n')[0]));
    const here = async (go) => {
      await go();
      await p.waitForSelector('.row', { timeout: 60000 });
      await p.waitForFunction(() => /quedan en este navegador/.test(document.getElementById('store-line').textContent), null, { timeout: 20000 }).catch(() => {});
    };
    await here(() => p.goto(BASE + 'voces/voces.html'));
    const clips = JSON.parse(fs.readFileSync(path.join(ROOT, 'voces', 'clips.json'), 'utf8')), held = clips.filter((c) => c.status === 'held').length;
    const line = await p.textContent('#store-line'), rows = await p.locator('.row').count(), tally = await p.textContent('#tally'), over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check('the listening page counts the clips, lists those held back and says where the marks stay, on a phone', rows === (held || clips.length) && tally.startsWith(clips.length + 'audios') && over <= 0 && /quedan en este navegador/.test(line),
      `${rows} listed, «${tally}», ${over} px too wide, «${line.slice(0, 60)}»`);
    const note = 'pytã, con el aire por la nariz';
    await p.locator('.mark[data-v="bad"]').nth(0).tap();
    await p.locator('.note').nth(0).fill(note); await p.locator('.note').nth(0).blur();
    await p.locator('.mark[data-v="ok"]').nth(1).tap(); await p.waitForTimeout(300);
    await here(() => p.reload());
    const pressed = await p.locator('.mark[aria-pressed="true"]').evaluateAll((all) => all.map((x) => x.dataset.v)), back = await p.locator('.note').nth(0).inputValue();
    check('…a mark and a note are there after a reload', pressed.join() === 'bad,ok' && back === note, `${pressed.join()} | «${back}»`);
    await p.locator('#store-line a').tap(); await p.waitForTimeout(400);
    await p.locator('#export-copy').tap(); await p.waitForTimeout(300);
    const said = await p.textContent('#export-said'), text = await p.evaluate(() => navigator.clipboard.readText()).catch((e) => String(e));
    let sent = []; try { sent = JSON.parse(text); } catch (e) { sent = []; }
    const ids = new Set(clips.map((c) => c.id));
    check('…the foot of the page copies them all, each with its clip\'s id', /Copiado/.test(said) && sent.length === 2 && sent.every((m) => ids.has(m.id) && m.data.key) && sent[0].data.verdict === 'bad' && sent[0].data.note === note && sent[1].data.verdict === 'ok', text.slice(0, 150));
    check('…and nothing is asked of another server, nor goes wrong', !others.length && !errors.length, others.concat(errors).slice(0, 3).join(' | ') || 'none');
    await ctx.close();
  }

  // 65. a deploy adds boards, and the visit that was to bring them is cut before they come: the phone has the new App
  // and no copy of them. The app still opens without a connection; the night whose game needs one says so, with a way
  // back; the rest plays; and once the line is back the game comes by itself, in its place. On a visit with a line, a
  // board that drops does not keep the app from opening either, and is asked for again
  if (want(65)) {
    const site = await pagesLike();
    const { visit, offline, copied } = visits(site);
    const text = (p) => p.evaluate(() => document.getElementById('frame').innerText.replace(/\s+/g, ' ').slice(0, 400)).catch((e) => 'no page: ' + e.message.split('\n')[0]);
    const NEW = /\/project\/(Map|Make|Scene)\.dc\.html/;
    try {
      const ctx = await b.newContext(phone);
      const first = await visit(ctx);
      await copied(first.p);
      const state = () => { const C = window.tpCourse; C.store(Object.assign(C.sample('g3', 'L2', 5), { started: true })); };
      const take = async (re) => { let n = 0; for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) if (new RegExp(re).test(r.url)) { await c.delete(r); n++; } } return n; };
      await first.p.evaluate(state);
      /* (the browser's own cache has them too, after a whole visit: emptied, as it would be) */
      const forget = async (page) => { const n = await page.evaluate(take, NEW.source); await (await ctx.newCDPSession(page)).send('Network.clearBrowserCache'); return n; };
      const gone = await forget(first.p);
      await first.p.close();
      await offline(ctx, true);
      const v = await visit(ctx), p = v.p, t0 = await text(p);
      const tap = async (name) => { await p.getByRole('link', { name }).or(p.getByRole('button', { name })).first().click({ timeout: 6000 }).catch(() => {}); await p.waitForTimeout(1500); return text(p); };
      const on = () => p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + ' ' + a.textContent.trim().slice(0, 48) : ''; });
      check('with no copy of three boards that a deploy added, the app opens without a connection', gone === 3 && /NOCHE 2 DE 3/.test(t0), `${gone} copies taken away: ${t0.slice(0, 160)}`);
      await tap(/¡Vamos!/);
      const t1 = await tap(/Mávapa, moõpa/), f1 = await on();
      check('…the game that needs one says that it has not come to this phone, and the focus is on that title', /Esta pantalla todavía no llegó a este teléfono/.test(t1) && /^H1 Esta pantalla/.test(f1), `${t1.slice(0, 90)} | focus: ${f1}`);
      const t2 = await tap(/Probar de nuevo/), t3 = await tap(/^Volver$/);
      check('…«Probar de nuevo» without a connection changes nothing, «Volver» leads to the path', /Esta pantalla todavía no llegó/.test(t2) && /NOCHE 2 DE 3/.test(t3), `${t2.slice(0, 50)} → ${t3.slice(0, 60)}`);
      await tap(/¡Vamos!/);
      const t4 = await tap(/^Mombe'u/);
      check('…the tale is told without its pictures', /Ñaimo'ãvo|Página|Ka'i|jaguarete/i.test(t4) && !/no salió bien|todavía no llegó/.test(t4), t4.slice(0, 90));
      await tap(/Cerrar|Volver/); await tap(/Mávapa, moõpa/);
      await offline(ctx, false);
      let t5 = '';
      for (let i = 0; i < 40 && !/itakuápe/.test(t5); i++) { await p.waitForTimeout(300); t5 = await text(p); }
      const f5 = await on();
      await p.evaluate(() => { window.__title = document.querySelector('#frame h1'); });
      await tap(/karumbe|la tortuga/);
      const kept = await p.evaluate(() => window.__title === document.querySelector('#frame h1') && window.__title.isConnected);
      check('…the line back, the game comes in its place, the focus on its title, and stays the same while it is played', /itakuápe/.test(t5) && /^H1 Mávapa/.test(f5) && kept, `${t5.slice(0, 60)} | focus: ${f5} | same: ${kept}`);
      await copied(p);
      await forget(p);
      await p.close();
      /* the same with a line that brings the rest: a board lost twice */
      site.set({ lose: /\/Map\.dc\.html/, maxAge: 1 });
      const w = await visit(ctx), t6 = await text(w.p);
      site.set({ lose: null });
      const here = () => w.p.evaluate(async () => { const k = (await caches.keys())[0]; return !!(k && (await (await caches.open(k)).keys()).some((r) => /\/Map\.dc\.html/.test(r.url))); });
      let came = false;
      for (let i = 0; i < 60 && !came; i++) { await w.p.waitForTimeout(500); came = await here(); }
      check('with a line, a board that drops twice does not keep a phone that has the rest from opening the app, and is asked for again', /NOCHE 2 DE 3/.test(t6) && came, `${t6.slice(0, 160)} | came later: ${came}`);
      await ctx.close();
    } finally { await site.close(); }
  }

  // 66. a deploy reaches a phone in the charge of the site's earlier worker, which lets a file's copy go as the new one
  // begins to come, and the visit breaks off: first at the runtime's files, the next time at the boards and their
  // scripts (and today's worker, which the browser may ask for at any moment of a visit, does not come). The copies
  // were set aside before anything was asked for (index.html, at its top): the app opens without a connection after
  // each. The first whole visit brings today's worker, which takes in what is missing, lets the copies set aside go and
  // leaves its mark: from then on nothing is set aside
  if (want(66)) {
    const site = await pagesLike();
    const { visit, offline, firstVisit } = visits(site);
    const today = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const earlier = today.replace(/function keep\(req, res\) \{[\s\S]*?\n\}\n/, `function keep(req, res) {
  return caches.open(CACHE).then(function (c) {
    return Promise.all((startOf(req.url) || [req.url]).map(function (u) {
      return c.delete(u, { ignoreSearch: true, ignoreVary: true }).then(function () { return c.put(u, res.clone()); });
    }));
  }).catch(function () {});
}
`).replace(/function bring\(\) \{[\s\S]*?\n\}\n/, 'function bring() { return Promise.resolve(); }\n');
    try {
      site.set({ files: { '/sw.js': earlier }, maxAge: 0 });
      const ctx = await b.newContext(phone);
      const first = await firstVisit(ctx);
      /* the copies under each name, the mark apart */
      const kept = (p) => p.evaluate(async () => {
        const out = {};
        for (const n of (await caches.keys()).filter((k) => k.indexOf('mborevi-rape-') === 0)) out[n] = (await (await caches.open(n)).keys()).map((r) => new URL(r.url).pathname);
        return out;
      }).catch(() => ({}));
      const had = (await kept(first.p))['mborevi-rape-1'] || [];
      await first.p.close();
      check('a phone in the charge of the site\'s earlier worker, with a copy of every file', first.kept && had.length >= 30 && !had.includes('/sw-2') && earlier.split('mark').length < today.split('mark').length, had.length + ' copies');
      let n = 0;
      for (const [what, tear] of [['the runtime\'s files', /\/runtime\//], ['the boards and their scripts', /\/project\//]]) {
        site.set({ files: {}, stamp: '\n'.repeat(++n), tear, wait: 200, lose: /\/sw\.js$/ });
        const v = await visit(ctx), after = (await kept(v.p))['mborevi-rape-1'] || [];
        const lost = had.filter((u) => !after.includes(u));
        await v.p.close();
        await offline(ctx, true);
        const w = await visit(ctx);
        check('a visit after a deploy that breaks off at ' + what + ' (' + (n < 2 ? 'two or more' : 'twenty or more') + ' copies lost): the app opens without a connection',
          /NOCHE 3 DE 3/.test(w.t) && lost.length >= (n < 2 ? 2 : 20), lost.length + ' lost, «' + v.t.slice(0, 40) + '» | ' + w.t.slice(0, 80));
        await w.p.close();
        await offline(ctx, false);
      }
      site.set({ tear: null, wait: 0, lose: null });
      const v = await visit(ctx);
      let now = {};
      for (let i = 0; i < 60 && !(Object.keys(now).length === 1 && now['mborevi-rape-1'].includes('/sw-2')); i++) { await v.p.waitForTimeout(500); now = await kept(v.p); }
      const all = now['mborevi-rape-1'] || [], missing = had.filter((u) => !all.includes(u));
      check('a whole visit brings today\'s worker: the copies set aside are gone, its mark is there, and no file is without a copy', /NOCHE 3 DE 3/.test(v.t) && Object.keys(now).join() === 'mborevi-rape-1' && all.includes('/sw-2') && !missing.length,
        Object.keys(now).join(', ') + ' | missing: ' + (missing.join(', ') || 'none'));
      await v.p.close();
      /* from then on a visit sets nothing aside, and one that breaks off loses nothing */
      site.set({ stamp: '\n\n\n', tear: /\/(runtime|project)\// });
      const x = await visit(ctx), left = await kept(x.p);
      await x.p.close();
      await offline(ctx, true);
      const y = await visit(ctx);
      check('and a visit that breaks off after that sets nothing aside, loses nothing, and leaves an app that opens', /NOCHE 3 DE 3/.test(y.t) && Object.keys(left).join() === 'mborevi-rape-1' && !had.some((u) => !left['mborevi-rape-1'].includes(u)), Object.keys(left).join(', ') + ' | ' + y.t.slice(0, 60));
      await ctx.close();
    } finally { await site.close(); }
  }

  await b.close();
  const bad = results.filter((r) => !r.ok);
  console.log(`\n${results.length - bad.length} of ${results.length} checks passed`);
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

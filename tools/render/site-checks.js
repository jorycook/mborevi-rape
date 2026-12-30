// Checks what the public site (index.html) does beyond drawing the screens, which the walks and parity.js cover:
// progress kept on the device (and kept right when lessons are put in, taken out or renamed, or two copies of the app
// are open, or when the browser keeps nothing), «Abrir sin lo jugado», the phone's Back (also with the browser's own
// Back, which skips entries a page adds without a tap), windows too short for the app and phones held sideways, a board
// that fails to load or to draw, a file missing from the site, a slow connection (also over HTTP/2, the boards one
// after another), what a phone that has the site asks for, on an ordinary day and after a deploy (sw.js, and the list
// of the files in index.html, tools/files.js), no connection at all (a second visit, a reload, a deploy, the kill
// switch; «Probar de nuevo» offline), no JavaScript, the iPhone's silent switch (simulated; also for the beat of a
// tongue twister, with the voice off), the early sound file, a voice file late, stalled, failed or with a damaged clip,
// the loading screen and the boards it waits for, the boards that come after it (a game opened before its own says «Ya
// viene…» and then opens by itself) and after them the voice of the grade, the fonts a first visit loads, the share
// tags, a few runtime details; and the screens around the path: the grown-ups' press-and-hold, «Voz apagada», the
// child's own grade and the sky's pick, a grade still being written and a grade played through, a unit reopened, the
// home language and the grade changed from the grown-ups' screen, a unit opened from it (and kept open), «Palabras para
// practicar», the iPhone advice and where the progress is kept, the windows of small phones (what is cut of a drawing,
// and how large a game is), the note beside a phone held sideways, the grown-ups' screen on paper and its button for
// the home screen; a tongue twister's run stopped by a page put aside; the words from before that a night opens on;
// several children on one phone, each with a path of their own;
// larger letters on the screens a family reads; the path where all of these meet; the grown-ups' screen of such a phone
// (away and back, its questions, an opened unit put away) and its board that asks who plays, held sideways too; a visit
// cut after a deploy, with the site's worker of today and of before (sw.js, runtime/dc.js, index.html); and the
// listening page (voces/voces.html), whose marks stay in the browser. A context whose requests page.route rewrites
// blocks the service worker, which would hide them.
// Needs a server on the repository (BASE=http://127.0.0.1:8766/ by default). Usage: node tools/render/site-checks.js
// ONLY=1-12,40 runs those checks alone (the numbers of the comments below), so that the whole can be split over several
// commands at once: about 50 minutes in one, much of it checks 21 to 34 (lines that are slow, or answer nothing).
// HINTING=full draws the letters as GitHub's runner does, a hair wider (overflow.js tells more).
const { chromium } = require('playwright');
const upei = require('./upei.js');
const recall = require('./recall.js');
const LIST = require('../files.js');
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
/* the boards that the site asks for only once the app is on the page (LATER, index.html) */
const GAMES = (() => {
  const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const all = /var BOARDS = \[([^\]]*)\];/.exec(page)[1].match(/\w+/g), first = +/LATER = BOARDS\.slice\((\d+)\)/.exec(page)[1];
  return new RegExp('/project/(' + all.slice(first).join('|') + ')\\.dc\\.html');
})(), GAME_NAMES = GAMES.source.match(/\b[A-Z]\w+/g);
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
// …and by what it says
const focusedText = (p) => p.evaluate(() => document.activeElement.tagName + ' ' + document.activeElement.textContent.trim().slice(0, 48));
// the App board's state, read from React's tree under the page's frame
const APPSTATE = `(() => { const el = document.getElementById('frame'); const k = Object.keys(el).find((x) => x.startsWith('__reactContainer'));
  if (!k) return null; const top = el[k]; const stack = [top && top.stateNode && top.stateNode.current || top]; const seen = new Set();
  while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n);
    const s = n.stateNode; if (s && s.state && typeof s.state.screen === 'string' && s.act) return s.state;
    if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); }
  return null; })()`;
/* the App itself */
const APP = APPSTATE.replace('return s.state', 'return s');
/* the board on screen that has a method of this name (Check's questions) */
const BOARD = (method) => APPSTATE.replace("typeof s.state.screen === 'string' && s.act) return s.state", 'typeof s[' + JSON.stringify(method) + "] === 'function') return s");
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
    /* (a finger that goes on from one question into the next is no answer: tpCourse.hasty) */
    await opts.nth(i % n).click().catch(() => {}); await p.waitForTimeout(750);
  }
}
/* tonight's first game (Meet), played to its end screen (the words from before first, where the night opens on them) */
async function playMeet(p) {
  await clickName(p, 'link', /^Jaha!/);
  await recall(p);
  for (let i = 0; i < 12 && !(await p.getByRole('link', { name: /¡Vamos!/ }).count()); i++) await upei(p);
}
/* the grown-ups' icon on the path opens their screen only after a press-and-hold: its ring fills, and letting go once
   it is full opens it (ms: how long it is held; handle: the «Voz apagada» chip, the gate's other handle, instead) */
async function holdGrownups(p, ms, handle) {
  const r = await p.locator(handle || '#frame a[aria-label^="Para grandes"]').first().boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await p.mouse.down(); await p.waitForTimeout(ms || 1700); await p.mouse.up();
  await p.waitForTimeout(700);
}
/* the grown-ups' screen as it opens: is the title of one of its parts in sight, what has the focus, and is that in
   sight */
const opensAt = (p, title) => p.evaluate((title) => {
  const seen = (e) => { const r = e && e.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; };
  const h = [...document.querySelectorAll('#frame h2')].find((x) => x.textContent === title), a = document.activeElement;
  return { part: seen(h), on: a.textContent.replace(/\s+/g, ' ').trim().slice(0, 40), seen: seen(a) };
}, title);
/* a phone whose owner asks for larger letters: all the text of the page, so many times its size */
const larger = (p, by) => p.evaluate((by) => {
  (window.__was || []).forEach(([e, size]) => { e.style.fontSize = size; });
  const all = [...document.querySelectorAll('#frame *')].filter((e) => !(e instanceof SVGElement)), size = all.map((e) => parseFloat(getComputedStyle(e).fontSize));
  window.__was = all.map((e) => [e, e.style.fontSize]);
  /* (a browser that makes the text alone larger leaves a length in em as it was) */
  all.forEach((e, i) => { const css = e.getAttribute('style') || ''; if (/\dem\b/.test(css)) e.setAttribute('style', css.replace(/(-?[\d.]+)em\b/g, (x, n) => n * size[i] + 'px')); });
  all.forEach((e, i) => { e.style.fontSize = size[i] * by + 'px'; });
}, by);
/* and as the browser of a phone does it (its text size, or Safari's «aA»): to the letters alone, and it tells the page
   nothing */
const aA = (p, by) => p.evaluate((by) => {
  const e = document.getElementById('aA') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'aA' }));
  e.textContent = by === 1 ? '' : 'html, body, body * { -webkit-text-size-adjust: ' + by * 100 + '% !important; text-size-adjust: ' + by * 100 + '% !important; }';
}, by);
/* what a page measures with, in the drawing's px: the lines a thing's words are written in (as high as its font asks,
   blank and all), its own box, and the last (innermost) box whose words start so */
const RULER = `const fr = document.getElementById('frame'), o = fr.getBoundingClientRect(), s = o.width / 390, px = (r) => ({ l: (r.left - o.left) / s, t: (r.top - o.top) / s, r: (r.right - o.left) / s, b: (r.bottom - o.top) / s });
  const lines = (e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].filter((r) => r.width > 1).map(px); }, box = (e) => px(e.getBoundingClientRect()), leaf = (re) => [...fr.querySelectorAll('div')].filter((d) => re.test(d.textContent.trim())).pop();
  const inside = (a, b, x, y) => a.l >= b.l + x && a.r <= b.r - x && a.t >= b.t + y && a.b <= b.b - y;`;
const CHIP = '#frame a[aria-label^="Voz apagada"]';
/* the arrow of the grown-ups' screen; and the second button of the path's card on a unit a grown-up opened, held as
   their icon is */
const LEAVE = /^Salir de Para grandes$/, AWAY = '#frame a[aria-label^="Volver al camino: mantené apretado"]';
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
    /* (what a first visit asks for takes about three minutes at this speed: four are waited) */
    for (let i = 0; i < 480 && !/Epáy|No se pudo/.test(t); i++) {
      await p.waitForTimeout(500);
      t = await p.evaluate(() => { const f = document.getElementById('frame'); return f ? f.innerText.replace(/\s+/g, ' ').slice(0, 110) : ''; }).catch(() => '');
    }
    const secs = Math.round((Date.now() - t0) / 1000);
    const came = () => p.evaluate(() => { const has = new Set(performance.getEntriesByType('resource').filter((r) => r.responseEnd > 0).map((r) => r.name.split('?')[0]));
      const all = Object.keys(window.__tpFiles).filter((f) => /\.dc\.html$/.test(f)); return [all.filter((f) => has.has(new URL(f, location.href).href)).length, all.length]; }).catch(() => [0, 1]);
    const first = await came();
    let all = first;
    for (let i = 0; i < 360 && all[0] < all[1]; i++) { await p.waitForTimeout(500); all = await came(); }
    const proto = await p.evaluate(() => (performance.getEntriesByType('navigation')[0] || {}).nextHopProtocol).catch(() => '?');
    check(`a slow line over HTTP/2 (${KBPS} kbit/s, the boards one after another${pause ? `, the line silent from ${pause[0]} to ${pause[1]} s` : ''}): the app starts, and the boards of the games come after it`,
      /Epáy/.test(t) && proto === 'h2' && first[0] < all[1] && all[0] === all[1] && !cut,
      `${secs} s with ${first[0]} boards, all ${all[1]} after ${Math.round((Date.now() - t0) / 1000)} s, ${proto}, ${cut} board downloads cut off: ${t.slice(0, 60)}`);
    await ctx.close();
  } finally {
    if (bh) await bh.close();
    server.close(); relay.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/* A server of the repository that behaves as GitHub Pages does: the site lies one folder down and there is nothing
   outside it, so that an address from the root of the server, or from one folder up, finds nothing here either (every
   path below is from the site's folder); and for caching (max-age, a strong ETag that ends with the file's size, 304),
   for the checks without a connection: set({ maxAge }) changes the time the browser may keep a file,
   set({ down: true }) drops every connection (no network at all, whatever asks: the page, its service worker or the
   browser), and set({ files: { '/path': text } }) serves other text for a file (a deploy, the kill switch), set({ hang:
   '/path' }) leaves the next ask for that file unanswered (a download that hangs, whoever asks), and asks() lists the
   asks for the watched files (set({ watch: '/path' or /re/ })): the address with its query, when it came, and when it
   was answered (at).
   The start page's list of the files' versions (tools/files.js) is always that of the files as they are served, as a
   deploy's is; unless set({ listed: { '/path': text } }) says how the list has one: a list that nobody renewed, or a
   deploy whose files have not all reached the server. Asks for a file's size alone (HEAD) are not among asks(): heads()
   has their paths. set({ ago: seconds }) dates every answer so long before (to a phone whose clock is ahead by as much).
   set({ deploy: text }) makes another ETag of every file, also of those that are the same, as each deploy on GitHub
   Pages does (without it, a file that has not changed is answered with a 304); set({ deploy: 3 }), a number, writes them
   as GitHub Pages itself does: the time of the deploy (so many hours after the first) on the server that answers, which
   is one of three with times some seconds apart, another at each ask for the start page; and the size of the file. set({
   dead: true }) takes every ask and answers none (a line that is up and goes nowhere); dead: 'after index' does so from
   the start page's answer on. set({ cut: true }) breaks every answer off in the middle, set({ tear: /re/ }) those of the
   paths it names, half a second after they began (so that the browser has begun to take them), set({ stall: /re/ })
   sends half of the next one of them and then nothing more, and set({ lose: /re/ }) drops the asks for those it names;
   set({ stamp: text }) adds a text to the end of every page, script and board (a deploy that changed them all); set({
   wait: ms }) answers each ask that much later (a phone's round trip), set({ slow: [/re/, ms] }) those for the paths it
   names. */
const FOLDER = '/mborevi-rape';
async function pagesLike() {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };
  const opts = { maxAge: 600, down: false, files: {}, hang: '', dead: false, cut: false, tear: null, stall: null, stamp: '', wait: 0, slow: null, lose: null, sent: null, deploy: '', listed: {}, ago: 0 };
  const asks = [], heads = [], born = Math.floor(Date.now() / 1000) - 40 * 86400;
  let turn = 0;
  /* a file as it is served (its path) */
  const served = (u) => {
    const body = opts.files[u] != null ? Buffer.from(opts.files[u]) : fs.readFileSync(path.join(ROOT, u));
    return opts.stamp && /\.(html|js|css)$/.test(u) ? Buffer.concat([body, Buffer.from(opts.stamp)]) : body;
  };
  const listed = (f) => (opts.listed['/' + f] != null ? Buffer.from(opts.listed['/' + f]) : served('/' + f));
  const srv = http.createServer((req, res) => {
    const wait = opts.slow && opts.slow[0].test(req.url.split('?')[0]) ? opts.slow[1] : opts.wait, came = Date.now();
    if (wait) setTimeout(() => answer(req, res, came), wait); else answer(req, res, came);
  });
  const answer = (req, res, came) => {
    if (opts.down) { req.socket.destroy(); return; }
    let u = decodeURIComponent(req.url.split('?')[0]);
    u = u.indexOf(FOLDER + '/') ? '/outside the site' : u.slice(FOLDER.length);
    const size = req.method === 'HEAD';
    if (!size && opts.watch && (opts.watch.test ? opts.watch.test(u) : u === opts.watch)) {
      asks.push({ url: req.url.slice(FOLDER.length), came, at: Date.now() });
    }
    if (!size && opts.hang && u === opts.hang) { opts.hang = ''; return; }
    if (opts.dead === true) return;
    if (opts.lose && opts.lose.test(u)) { req.socket.destroy(); return; }
    if (u.endsWith('/')) u += 'index.html';
    if (opts.dead && u === '/index.html') opts.dead = true;
    const file = path.join(ROOT, u);
    if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
    let body;
    try { body = served(u); } catch (e) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
    if (u === '/index.html' && Object.keys(LIST.listed(String(body))).length) body = Buffer.from(LIST.renewed(String(body), listed));
    if (u === '/index.html' && !size) turn++;
    const at = typeof opts.deploy === 'number' ? born + 3600 * opts.deploy - [0, 1, 3][turn % 3] : 0;
    const etag = '"' + (at ? at.toString(16) : crypto.createHash('sha1').update(body).update(opts.deploy).digest('hex').slice(0, 16)) + '-' + body.length.toString(16) + '"';
    const head = { 'cache-control': 'max-age=' + opts.maxAge, etag, 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' };
    if (at) head['last-modified'] = new Date(1000 * at).toUTCString();
    if (opts.ago) head.date = new Date(Date.now() - 1000 * opts.ago).toUTCString();
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, head); res.end(); return; }
    head['content-length'] = body.length;
    if (size) { heads.push(u); res.writeHead(200, head); res.end(); return; }
    if (opts.sent) opts.sent(u, body);
    res.writeHead(200, head);
    if (opts.stall && opts.stall.test(u)) { opts.stall = null; res.write(body.subarray(0, body.length >> 1)); return; }
    if (opts.cut || (opts.tear && opts.tear.test(u))) { res.write(body.subarray(0, body.length >> 1)); setTimeout(() => res.socket && res.socket.destroy(), opts.cut ? 30 : 500); return; }
    res.end(body);
  };
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  return { url: 'http://127.0.0.1:' + srv.address().port + FOLDER + '/', set: (o) => Object.assign(opts, o),
    asks: () => asks.slice(), heads: () => heads.slice(), cut: () => srv.closeAllConnections(),
    close: () => { srv.closeAllConnections(); return new Promise((ok) => srv.close(ok)); } };
}

/* a phone's visits to such a server: a new page on the site (`visit`: what its screen shows once the app is there), the
   first one with a connection (`firstVisit`: Preescolar, its third night), the copies the worker keeps (`copied`), the
   phone with no connection at all (`offline`), and how many words of the grade have their voice (`words`) */
function visits(site) {
  const START = site.url + 'index.html';
  /* (a page still waiting for its answer may not run anything: it is asked for four seconds at most) */
  const text = (p) => Promise.race([
    p.evaluate(() => { const f = document.getElementById('frame'); return f ? f.innerText.replace(/\s+/g, ' ').slice(0, 400) : ''; }).catch((e) => 'no page: ' + e.message.split('\n')[0]),
    p.waitForTimeout(4000).then(() => 'no page: it runs nothing', () => 'no page: closed')
  ]);
  /* the worker in charge of the page, with a copy of every file the page loaded, and of every board and the voice of
     the grade (which come once the app is there) */
  const copied = async (p) => {
    for (let i = 0; i < 40; i++) {
      const ok = await p.evaluate(async () => {
        if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return false;
        if (window.tpSound && window.tpSound.pending && window.tpSound.pending()) return false;
        const names = (await caches.keys()).filter((n) => n.indexOf('mborevi-rape-') === 0);
        if (!names.length) return false;
        /* (a copy may be kept beside its address: sw.js, keep) */
        const have = new Set((await (await caches.open(names[0])).keys()).map((r) => r.url.replace(/[?&]next$/, '')));
        const want = [location.href.split('#')[0]].concat(performance.getEntriesByType('resource').map((r) => r.name.split('#')[0]));
        const bare = new Set([...have].map((u) => u.split('?')[0])), boards = Object.keys(window.__tpFiles || {}).filter((f) => /\.dc\.html$/.test(f));
        return want.every((u) => have.has(u)) && boards.every((f) => bare.has(new URL(f, location.href).href));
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
    for (let i = 0; i < 40 && !/NOCHE|Epáy|No se pudo|La voz de/.test(t); i++) { await p.waitForTimeout(300); t = await text(p); }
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
  /* the worker that a visit brings (the page asks for it once the app has started) in charge: the browser lets the one
     before it finish first, which, on a busy machine, can be half a minute with nothing to do */
  const changed = async (p) => {
    for (let i = 0, calm = 0; i < 240 && calm < 4; i++) {
      await p.waitForTimeout(500);
      calm = (await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => !!r && !r.installing && !r.waiting && !!r.active && r.active.state === 'activated')).catch(() => false)) ? calm + 1 : 0;
    }
  };
  /* the first visit, with a connection: Preescolar, its third night (opened again once every file has its copy: with
     an earlier worker the start page then sets them all aside) */
  const firstVisit = async (ctx) => {
    const { p } = await visit(ctx);
    await copied(p);
    await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; C.store(C.sample('pre', 'L2', 2)); });
    await p.reload({ waitUntil: 'load' });
    await p.waitForSelector('text=NOCHE', { timeout: 20000 });
    const kept = await copied(p);
    return { p, kept };
  };
  return { START, text, copied, visit, offline, words, changed, firstVisit };
}

/* a deploy that brings a new version of a grade's voice (more: text at its end): the file, and the loader, which names
   its version in the file's address (tools/audio/voiced.js) */
function newVoice(grade, more) {
  const name = 'tp-sound-' + grade + '.js', text = fs.readFileSync(path.join(ROOT, 'project', name), 'utf8') + more;
  const loader = fs.readFileSync(path.join(ROOT, 'project', 'tp-sound.js'), 'utf8'), sign = crypto.createHash('sha1').update(text).digest('hex').slice(0, 10);
  const says = loader.replace(new RegExp('("' + name + '":")[0-9a-f]{10}"'), (m, a) => a + sign + '"');
  if (says === loader) throw new Error('project/tp-sound.js names no version of ' + name);
  return { ['/project/' + name]: text, '/project/tp-sound.js': says };
}

/* the site's worker as it was before today's: it lets a file's copy go as the new one begins to come, leaves the copies
   under an earlier name where they are, and looks for none there; and it asks the site for every file */
function earlierWorker() {
  const today = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const was = {
    keep: `function keep(req, res) {
  return caches.open(CACHE).then(function (c) {
    return Promise.all((startOf(req.url) || [req.url]).map(function (u) {
      return c.delete(u, { ignoreSearch: true, ignoreVary: true }).then(function () { return c.put(u, res.clone()); });
    }));
  }).catch(function () {});
}
`,
    bring: 'function bring() { return Promise.resolve(); }\n',
    others: 'function others() { return Promise.resolve([]); }\n',
    knowable: 'function knowable() { return false; }\n'
  };
  return Object.keys(was).reduce((src, name) => {
    const now = new RegExp('function ' + name + '\\([^)]*\\) \\{[\\s\\S]*?\\n\\}\\n').exec(src);
    if (!now) throw new Error('sw.js has no function ' + name + '(): the earlier worker cannot be made of it');
    return src.replace(now[0], () => was[name]);
  }, today).replace('looking.then(lookAll)', 'looking'); /* (nor does it look at its copies: it leaves no note of that) */
}
/* the copies the phone keeps, by name, each told by its path from the site's folder */
const copiesOf = (p) => p.evaluate(async (folder) => {
  const out = {};
  for (const n of (await caches.keys()).filter((k) => k.indexOf('mborevi-rape-') === 0)) {
    out[n] = (await (await caches.open(n)).keys()).map((r) => new URL(r.url).pathname.replace(folder, ''));
  }
  return out;
}, FOLDER).catch(() => ({}));

(async () => {
  const b = await chromium.launch(process.env.HINTING ? { args: ['--font-render-hinting=' + process.env.HINTING] } : {});
  const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true };
  /* a context whose requests page.route rewrites has no service worker: a worker in charge of the page hides its requests from page.route */
  const routed = { ...phone, serviceWorkers: 'block' };

  // 1. progress kept: on the path, a night's first game played, then the page is opened again
  if (want(1)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await toPath(p);
    await clickName(p, 'link', /¡Vamos!/);           // the path's card: tonight's games
    await clickName(p, 'link', /^Jaha!/);            // the first game
    for (let i = 0; i < 12 && !(await p.getByRole('link', { name: /¡Vamos!/ }).count()); i++) await upei(p);
    await clickName(p, 'link', /¡Vamos!/);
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

  // 4. a board that cannot load: one that the start waits for, and the page says so and offers to try again (it does
  //     not open with a hole); one of a game, and the app opens: the game's screen says so in its place, with a way
  //     back and one to try again, which then opens it there
  if (want(4)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    let tries = 0;
    await p.route('**/project/Tonight.dc.html*', (route) => { tries++; route.abort(); });
    await p.goto(SITE); await p.waitForTimeout(4000);
    const t = await screenText(p);
    check('a board of the first screens that fails to load: the page offers to try again, and says to check the connection', /No se pudo abrir la app/.test(t) && /conexión/.test(t) && (await p.getByRole('button', { name: 'Probar de nuevo' }).count()) === 1, `tries ${tries}: ${t}`);
    await ctx.close();
  }
  if (want(4)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    let tries = 0;
    await p.route('**/project/Meet.dc.html*', (route) => { tries++; route.abort(); });
    await toPath(p);
    await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/); await p.waitForTimeout(1500);
    const t = await screenText(p), f = await focusedText(p), had = tries;
    await clickName(p, 'button', /^Volver$/);
    const t1 = await screenText(p);
    await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/); await p.waitForTimeout(1500);
    await p.unroute('**/project/Meet.dc.html*');
    await clickName(p, 'button', /^Probar de nuevo$/); await p.waitForTimeout(800);
    const t2 = await screenText(p), f2 = await focusedText(p);
    check('a game\'s board that fails to load: the app opens, and the game says that it has not come, with the focus on that title and a way back; «Probar de nuevo» opens it there',
      had >= 2 && /Esta pantalla todavía no llegó a este aparato.*Hace falta internet/.test(t) && /^H1 Esta pantalla/.test(f) && /^1\.º grado/.test(t1) && /Ehecha ha ehendu.*Upéi/.test(t2) && /^H1 Ehecha/.test(f2),
      `tries ${had}: ${t.slice(0, 70)} | ${f} | ${t1.slice(0, 20)} | ${t2.slice(0, 40)} | ${f2}`);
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
    const restart = p.getByRole('button', { name: 'Abrir otra vez' });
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
    await clickName(c, 'link', /¡Vamos!/); await playMeet(c); await clickName(c, 'link', /¡Vamos!/);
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
    await clickName(p, 'link', /¡Vamos!/);
    const k = await kept(p);
    check('the screen after a star breaks: the star is kept', /Algo no salió bien/.test(await screenText(p)) && keptGames(k).some((d) => d.meet), JSON.stringify(k && k.done));
    await ctx.close();
  }

  // 17. «Abrir otra vez» draws the app again from what is loaded (offline too); Back after a failure leaves at once;
  //     a failure again while drawing anew offers to open it without what was played, which is set aside (25 has more)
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
    await clickName(p, 'button', /Abrir otra vez/);
    const t = await screenText(p);
    check('offline, «Abrir otra vez» brings the path back without the network', p.url() === url && /^1\.º grado/.test(t), p.url() + ' | ' + t);
    await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/);
    check('a game that fails once more: no offer to wipe the progress (it was not the redraw that failed)', (await p.getByRole('button', { name: 'Abrir sin lo jugado' }).count()) === 0, await screenText(p));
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
    await clickName(p, 'button', /Abrir otra vez/);
    const again = await p.getByRole('button').allInnerTexts();
    check('the path breaks on what is kept: after one try, «Abrir sin lo jugado» is offered', first.join('|') === 'Abrir otra vez' && again.includes('Abrir sin lo jugado'), first.join('|') + ' then ' + again.join('|'));
    const said = await screenText(p);
    await clickName(p, 'button', /Abrir sin lo jugado/);
    const k = await kept(p), aside = await kept(p, KEY + '-aside');
    check('the offer says the progress is set aside, not erased', /queda guardado aparte/.test(said), said);
    check('«Abrir sin lo jugado» opens on the Moon, with the progress set aside', /Epáy/.test(await screenText(p)) && k && !k.grade && !keptGames(k).length && k.wipes === 1 && aside && aside.grade === 'g1', await screenText(p) + ' | kept ' + JSON.stringify(k) + ' | aside ' + JSON.stringify(aside).slice(0, 100));
    await ctx.close();
  }

  // 18. a board with a mistake in its code: nobody is sent to check the connection, neither by the page, for a board
  //     that the start waits for, nor by the screen of a game, for that game's (nor for one that the site has not got)
  if (want(18)) {
    const mistake = async (route) => {
      const r = await route.fetch(); const body = (await r.text()).replace(/(<script type="text\/x-dc"[^>]*>)/, '$1\nconst = ;\n');
      route.fulfill({ response: r, body });
    };
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.route('**/project/Grade.dc.html*', mistake);
    await p.goto(SITE); await p.waitForTimeout(3000);
    const t = await screenText(p);
    check('a code error: «No se pudo abrir la app», not «Revisá la conexión»', /No se pudo abrir la app/.test(t) && !/conexión/.test(t), t);
    await p.unroute('**/project/Grade.dc.html*');
    const said = [];
    for (const act of [mistake, (route) => route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' })]) {
      const q = await ctx.newPage(), errors = [];
      q.on('console', (m) => { if (m.type() === 'error' && /Meet\.dc\.html/.test(m.text())) errors.push(m.text()); });
      await q.route('**/project/Meet.dc.html*', act);
      await seeded(q, `const s = C.sample('g1', 'L2', 0); s.home = 'g1'; return s;`);
      await clickName(q, 'link', /¡Vamos!/); await clickName(q, 'link', /^Jaha!/); await q.waitForTimeout(1200);
      said.push([await screenText(q), errors.length]);
      await q.close();
    }
    check('…a game\'s board with one, or that the site has not got: the app opens, and the game says that it could not be opened, not that the connection is at fault',
      said.length === 2 && said.every(([x, n]) => /Esta pantalla no se pudo abrir\. Probá de nuevo en un rato/.test(x) && !/conexión|internet/.test(x) && n > 0), said.map(([x, n]) => x.slice(0, 80) + ' (' + n + ' said in the console)').join(' | '));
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
    check(`…and a note beside the app says to turn the phone`, turn.shown && turn.apart && turn.inside && /Girá el aparato/.test(turn.text), JSON.stringify(turn));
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
    /* Mborevi'i's lines are asked for when the engine runs, not when the first screens have all come: with one of their
       boards late, the request still goes out long before the first screen */
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    let uiAt = 0; const t0 = Date.now();
    p.on('request', (r) => { if (/tp-sound-ui\.js/.test(r.url()) && !uiAt) uiAt = Date.now() - t0; });
    await p.route('**/project/Home.dc.html*', async (route) => { await new Promise((ok) => setTimeout(ok, 3000)); route.continue(); });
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
        if (/Tonight\.dc\.html/.test(req.url)) {
          const n = 10, size = Math.ceil(buf.length / n);
          for (let i = 0; i < n; i++) { res.write(buf.subarray(i * size, (i + 1) * size)); await new Promise((ok) => setTimeout(ok, 2000)); }
          res.end();
        } else res.end(buf);
      } catch (e) { res.writeHead(502); res.end(); }
    });
    await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
    const ctx = await b.newContext(phone); const p = await ctx.newPage(); const t0 = Date.now();
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    let t = '';
    for (let i = 0; i < 70 && !/Epáy|No se pudo/.test(t); i++) { await p.waitForTimeout(500); t = await screenText(p).catch(() => ''); }
    const secs = Math.round((Date.now() - t0) / 1000);
    check('a board of the first screens that takes 20 s to come, steadily, is waited for', /Epáy/.test(t) && secs >= 19, `${secs} s: ${t}`);
    await ctx.close();
    srv.close();
  }

  // 22b. a first visit on a slow line over HTTP/2, as GitHub Pages serves: Chrome asks for the boards to come one after
  //      another, so the last ones get nothing for a long while though the line is busy; they are waited for, the app
  //      starts, and the boards of the games come after it, not one given up (a server of our own, over TLS, behind a
  //      line paced at 24 kbit/s with 400 ms there and back)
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
    await clickName(a, 'link', /¡Vamos!/); await playMeet(a); await clickName(a, 'link', /¡Vamos!/);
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

  // 25. «Abrir sin lo jugado»: a copy open at the time starts over too and puts nothing back; opened again with the
  //     same app, the progress stays aside; once the app has changed (a new version) it comes back
  if (want(25)) {
    const ctx = await b.newContext(routed);
    const other = await ctx.newPage(); await toPath(other);
    await clickName(other, 'link', /¡Vamos!/); await playMeet(other); await clickName(other, 'link', /¡Vamos!/);
    /* the pages from here on are served the same files (the path made to break while 'zz-break-main' is set), so that
       they are the same version of the app; only the last one is served a new version */
    const broken = breaking("localStorage.getItem('zz-break-main') && this.props.app && this.props.app.gradeSet");
    const p = await ctx.newPage();
    await p.route('**/project/Main.dc.html*', broken);
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.setItem('zz-break-main', '1'));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    await clickName(p, 'button', /Abrir otra vez/);
    await clickName(p, 'button', /Abrir sin lo jugado/);
    await other.waitForTimeout(800);
    const o = await other.evaluate(APPSTATE);
    check('a copy open at the time of «Abrir sin lo jugado» starts over too', o && o.screen === 'Welcome' && !Object.keys(o.done || {}).length, o && o.screen);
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
  //     above the page's own are taken back before the app starts); a game that breaks, then «Abrir otra vez» and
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
    await p.getByRole('button', { name: /Abrir otra vez/ }).click(); await p.waitForTimeout(250);
    await p.getByRole('link', { name: /¡Vamos!/ }).first().click(); await p.waitForTimeout(900);
    const st = await p.evaluate('({ d: history.state && history.state.tpDepth, s: (' + APPSTATE + ' || {}).screen })');
    await p.goBack(); await p.waitForTimeout(900);
    const back = await p.evaluate(APPSTATE);
    check('a game breaks, then «Abrir otra vez» and «¡Vamos!» at once: Back from tonight goes to the path', st.d === 1 && st.s === 'Tonight' && back && back.screen === 'Main', JSON.stringify(st) + ' then ' + (back && back.screen));
    await ctx.close();
  }

  // 27. a double tap on a game's last button: the second tap does not also answer the next screen's button, which sits
  //     in the same place
  if (want(27)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await toPath(p); await clickName(p, 'link', /¡Vamos!/); await playMeet(p);
    const r = await p.getByRole('link', { name: /¡Vamos!/ }).first().boundingBox();
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    await p.touchscreen.tap(x, y); await p.waitForTimeout(120); await p.touchscreen.tap(x, y); await p.waitForTimeout(900);
    const st = await p.evaluate(APPSTATE);
    const under = await p.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); const a = el && el.closest('a'); return a ? a.innerText.replace(/\s+/g, ' ') : null; }, [x, y]);
    check('a double tap on «¡Vamos!» stops on tonight\'s games (whose own button is under the same spot)', st && st.screen === 'Tonight' && !!under, (st && st.screen) + ' | under the tap: ' + under);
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
      await clickName(p, 'link', /¡Vamos!/); await p.waitForTimeout(800);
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
      for (let i = 0; i < 60 && !(await p.getByRole('link', { name: /¡Vamos!/ }).count()); i++) {
        const n = await p.locator(answers).count();
        for (let k = 0; k < n; k++) await p.locator(answers).nth(k).dispatchEvent('click').catch(() => {});
        await p.waitForTimeout(750);
      }
      return (await p.getByRole('link', { name: /¡Vamos!/ }).count()) > 0;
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
  //     The kill switch shown in docs/offline.md takes the worker and its copies away. Our own server, as GitHub Pages serves;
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
        /* the kill switch, as docs/offline.md shows it, published as sw.js */
        const page = fs.readFileSync(path.join(ROOT, 'docs/offline.md'), 'utf8');
        const kill = (/```js\n(\/\* Mborevi Rape's service worker, turned off[\s\S]*?)```/.exec(page) || [])[1];
        if (!kill) check('docs/offline.md shows the kill switch', false);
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
        /* the worker in charge, and a new version of the grade's voice, which the phone has not got, hangs at the
           server: back online, it is asked for again at once, at an address of its own (the worker may still hold the
           one that hangs) */
        site.set({ files: {}, maxAge: 2 });
        const ctx = await b.newContext(phone);
        const { p } = await firstVisit(ctx);
        await p.close();
        await new Promise((ok) => setTimeout(ok, 3000));
        site.set({ files: newVoice('pre', '\n/* newer */\n'), watch: '/project/tp-sound-pre.js', hang: '/project/tp-sound-pre.js' });
        const v = await visit(ctx);
        await v.p.waitForTimeout(2500);
        const stalled = await v.p.evaluate(() => Object.keys(window.__tpClips || {}).filter((k) => /^w:/.test(k)).length).catch(() => -1);
        await ctx.setOffline(true); await v.p.waitForTimeout(300);
        /* what the page asks for is read from the page, and so is the moment it is told that the phone is back online:
           on a busy machine the worker is told a moment later, answers the new request with its copy, and the server
           never sees it */
        await v.p.evaluate(() => window.addEventListener('online', () => { window.__back = performance.now(); }));
        await ctx.setOffline(false);
        let got = 0;
        for (let i = 0; i < 40 && !got; i++) { await v.p.waitForTimeout(250); got = await v.p.evaluate(() => Object.keys(window.__tpClips || {}).filter((k) => /^w:/.test(k)).length).catch(() => 0); }
        const asks = await v.p.evaluate(() => performance.getEntriesByType('resource').filter((r) => /tp-sound-pre\.js/.test(r.name))
          .map((r) => ({ url: r.name, ms: Math.round(r.startTime - window.__back) }))).catch(() => []);
        const again = asks.find((a) => /&r=2$/.test(a.url));
        check('with the worker in charge, a voice file that hangs is asked for again as soon as the phone is back online (an address of its own)', !stalled && got > 0 && again && again.ms > -100 && again.ms < 4000,
          `${stalled} clips while it hung, ${got} after; asks (ms after): ${asks.map((a) => a.url.split('/').pop() + ' ' + a.ms).join(', ')}; the server saw ${site.asks().length}`);
        site.set({ files: {}, watch: '', hang: '', maxAge: 600 });
        await ctx.close();
      }
      {
        /* With the worker in charge, a request the network does not answer is answered with the worker's copy, marked
           so (X-Mborevi-Copy), and the page asks the network again, 0.8 s and then 2 s later, before it takes the copy:
           after a deploy the copy may be of the earlier version. Here a deploy changes the engine; its requests are
           made to fail (the context's routes reach the worker's own requests). Dropped twice, the third ask gets the
           new engine, which runs, and the version mark is the one of a visit where nothing dropped; dropped every time,
           the copy is taken after three asks, and the mark counts the copy's text (the version before the deploy). With
           no connection at all, the copies are taken at once. So they are with the phone online but no answer from the
           site (a line that is down), where they are the very versions that the page names; where they are not (the
           start page of a deploy has come, and none of its files), the runtime's own file waits for its asks and the
           boards and scripts then take their copies at once: all the boards, before the app opens, though it starts
           without those of the games on any other visit. What the page asks for is read from its own fetch(): copy, an
           answer the worker marks so; sure, one it says to be the version asked for */
        site.set({ files: {}, maxAge: 2 });
        const ctx = await b.newContext(phone);
        await ctx.addInitScript(() => {
          const asks = window.__tpAsks = [], f = window.fetch;
          window.fetch = function (u) {
            const url = String(u && u.url || u), at = performance.now();
            return f.apply(this, arguments).then((r) => { asks.push({ url, copy: !!r.headers.get('X-Mborevi-Copy'), sure: !!r.headers.get('X-Mborevi-Version'), at: Math.round(at) }); return r; });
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
            return f.apply(this, arguments).then((r) => { asks.push({ url, copy: !!r.headers.get('X-Mborevi-Copy'), sure: !!r.headers.get('X-Mborevi-Version'), at: Math.round(at) }); return r; });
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
        const askedAll = async (v) => ({ dc: await asked(v.p, /runtime\/dc\.js/), course: await asked(v.p, /tp-course\.js/), boards: await asked(v.p, /\.dc\.html/) });
        /* (the same, once the boards of the games have been asked for too) */
        const askedLater = async (v) => { for (let i = 0; i < 40 && (await asked(v.p, GAMES)).length < GAMES.source.split('|').length; i++) await v.p.waitForTimeout(250); return askedAll(v); };
        const once = (l) => l.length >= 20 && new Set(l.map((a) => a.url)).size === l.length;
        const told = (secs, a) => `${secs.toFixed(1)} s; asks: runtime ${a.dc.length}, engine ${a.course.length}, boards ${a.boards.length} (${new Set(a.boards.map((x) => x.url)).size} files; ${a.boards.filter((x) => x.copy).length} marked copies, ${a.boards.filter((x) => x.sure).length} the version asked for)`;
        const off = await askedLater(v3);
        await v3.p.close();
        await offline(ctx2, false);
        check('…without a connection the copies are taken at once: one ask for each file, and the app opens on the path',
          /NOCHE/.test(v3.t) && off.dc.length === 1 && off.course.length === 1 && off.course[0].copy && once(off.boards) && off.boards.concat(off.dc).every((a) => a.sure), told(secs3, off));
        /* the phone online, the site not answering (every connection dropped): what the phone has of the version that
           the page names waits for nothing; then a deploy that changed every file, of which only the start page has
           come: the runtime's own file is asked three times, then the line is down and the boards and scripts take
           their copies at once */
        site.set({ files: {}, down: false });
        const whole = await visit(ctx2); await copied(whole.p); await whole.p.close();
        site.set({ down: true });
        const t1 = Date.now();
        const v4 = await visit(ctx2);
        const secs4 = (Date.now() - t1) / 1000, down = await askedLater(v4);
        await v4.p.close();
        check('…online with a line that is down, the files that the phone has as the page names them are asked for once, and wait for nothing',
          /NOCHE/.test(v4.t) && down.dc.length === 1 && down.course.length === 1 && once(down.boards) && down.boards.concat(down.dc, down.course).every((a) => a.sure), told(secs4, down));
        site.set({ down: false, stamp: '\n', lose: /^\/(project|runtime)\// });
        const v5 = await visit(ctx2), marks = [await markOf(v5.p)], came = await askedAll(v5);
        await v5.p.close();
        site.set({ down: true, stamp: '', lose: null });
        const t2 = Date.now();
        const v6 = await visit(ctx2);
        const secs6 = (Date.now() - t2) / 1000, stale = await askedAll(v6);
        marks.push(await markOf(v6.p));
        await v6.p.close();
        site.set({ down: false });
        const thrice = (a) => a.dc.length === 3 && a.course.length === 1 && once(a.boards) && a.boards.concat(a.dc, a.course).every((x) => x.copy);
        check('…where the start page of a deploy has come and none of its files, the runtime\'s file is asked three times, then the boards and scripts take their copies at once, and the app opens on the path; so it does with the whole line down',
          /NOCHE/.test(v5.t) && thrice(came) && /NOCHE/.test(v6.t) && thrice(stale), told(0, came) + ' | ' + told(secs6, stale));
        check('…and the version mark is that of the files that run, the ones before the deploy', marks.every((m) => m && m === marks[0]) && marks[0] === before, marks.join(', ') + '; before: ' + before);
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
    await p.route('**/project/Tonight.dc.html*', (route) => route.abort());
    await p.goto(SITE); await p.waitForTimeout(4000);
    const t0 = await screenText(p);
    await p.evaluate(() => { window.__samePage = 1; });
    await ctx.setOffline(true);
    await p.getByRole('button', { name: 'Probar de nuevo' }).click();
    await p.waitForTimeout(1500);
    const t1 = await screenText(p);
    check('offline, «Probar de nuevo» stays on the site and waits for the connection', /No se pudo abrir/.test(t0) && p.url().startsWith(BASE) && /No hay conexión/.test(t1), p.url() + ' | ' + t1);
    await p.unroute('**/project/Tonight.dc.html*');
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
    await p.route('**/project/Tonight.dc.html*', (route) => { if (!hung) { hung = route; return; } route.abort().catch(() => {}); });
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
    await p.unroute('**/project/Tonight.dc.html*');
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
    await p.waitForFunction(() => window.tpCourse && window.tpSound, null, { timeout: 30000 }); /* a busy machine */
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

  // 37. loading: the boards that the start waits for are asked for at once, before App's own text has come, and those
  //     of the games, the sky and the grown-ups by themselves once the app is there; meanwhile the page shows Mborevi'i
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
    const early = asked.filter((x) => x[1] < appAt).map((x) => x[0]), FIRST = ['App', 'Welcome', 'Grade', 'Home', 'Ready', 'Players', 'Main', 'Tonight', 'Mborevi'];
    check('the boards of the first screens are asked for at once, before App\'s own text has come, and no other', early.sort().join() === FIRST.slice().sort().join(), `${early.join(', ')} before App came at ${appAt} ms`);
    const every = Object.keys(LIST.listed(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))).filter((f) => /\.dc\.html$/.test(f)).length;
    const names = () => new Set(asked.map((x) => x[0]));
    for (let i = 0; i < 40 && names().size < every; i++) await p.waitForTimeout(250);
    check('…the others come by themselves once the app is there, each asked for once', names().size === every && every >= 21 && asked.length === every, `${names().size} of ${every} boards, ${asked.length} asks`);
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
    const lists = await p.evaluate(() => [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href.split('/').pop())), faces = await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => [f.family, f.weight, f.style, f.unicodeRange].join(' ')));
    check('…and each letter once: their list is in the page once, whatever each board asks for', lists.length === 1 && /^fonts\.css/.test(lists[0]) && faces.length > 1 && new Set(faces).size === faces.length, `${lists.join(', ')}: ${faces.length} files in use, ${new Set(faces).size} of them different`);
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
    await clickName(p, 'link', LEAVE);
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
    await clickName(p, 'link', LEAVE);
    const ICON = '#frame a[aria-label^="Para grandes"]';
    await p.locator(ICON).first().focus();
    await p.keyboard.down(' '); await p.waitForTimeout(200); await p.keyboard.press('Tab'); await p.keyboard.up(' ');
    await p.waitForTimeout(1700);
    const t5 = await frameText(p);
    await p.locator(ICON).first().click(); await p.waitForTimeout(600);
    const st5 = await appState(p);
    if (st5.screen !== 'Main') await clickName(p, 'link', LEAVE);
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
  //     held on it too, and a hold whose key is let go elsewhere ends unopened; tonight's words show no speaker. From
  //     the chip their screen opens at the voice's switch, from their icon at its top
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
    if (st0.screen !== 'Main') await clickName(p, 'link', LEAVE);
    await p.waitForTimeout(2800);
    await holdGrownups(p, 700, CHIP);
    const st1 = await appState(p);
    if (st1.screen !== 'Main') await clickName(p, 'link', LEAVE);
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
    const from1 = await opensAt(p, 'LA VOZ');
    await clickName(p, 'link', LEAVE);
    await holdGrownups(p);
    const from2 = await opensAt(p, 'LA VOZ');
    check('…at the voice\'s switch, in sight and with the focus; from their icon it opens at its top',
      from1.part && from1.seen && from1.on === 'Voz sintética: no' && !from2.part && from2.on === 'Para grandes', JSON.stringify([from1, from2]));
    /* with reduced motion the chip's ring does not slide: it is empty when pressed, then fills a third at a time */
    await clickName(p, 'link', LEAVE);
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const [q1, q2, q3] = await holdChip([250, 600, 750]);
    const st2 = await appState(p);
    check('…with reduced motion the chip\'s ring is empty when pressed and fills a third at a time, and the hold opens their screen',
      q1.chip.off === 324 && q1.chip.o === '1' && q2.chip.off > 0 && q2.chip.off < 324 && q3.chip.off === 0 && st2.screen === 'Grownups',
      [q1.chip.off, q2.chip.off, q3.chip.off].join(' → ') + ' | ' + st2.screen);
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    /* the keyboard: a hold begun with Space whose key is let go elsewhere (Tab first) ends there, unopened, and a tap
       after it does not open their screen; Space held on the chip does */
    if (st2.screen !== 'Main') await clickName(p, 'link', LEAVE);
    await p.locator(CHIP).first().focus();
    await p.keyboard.down(' '); await p.waitForTimeout(200); await p.keyboard.press('Tab'); await p.keyboard.up(' ');
    await p.waitForTimeout(1700);
    const k1 = Object.assign(await rings(), { text: await frameText(p) });
    await p.locator(CHIP).first().click(); await p.waitForTimeout(600);
    const st3 = await appState(p);
    if (st3.screen !== 'Main') await clickName(p, 'link', LEAVE);
    await p.locator(CHIP).first().focus();
    await p.keyboard.down(' '); await p.waitForTimeout(1700); await p.keyboard.up(' '); await p.waitForTimeout(700);
    const st4 = await appState(p);
    check('…by the keyboard: a hold whose key is let go elsewhere (Tab first) ends unopened, and a tap after it does not open their screen; Space held on the chip does',
      !/Soltá para abrir/.test(k1.text) && k1.chip.o === '0' && st3.screen === 'Main' && st4.screen === 'Grownups',
      (k1.text.match(/Soltá para abrir|Mantené apretado|Para grandes/) || [''])[0] + ' (ring shown ' + k1.chip.o + '), then a tap: ' + st3.screen + ' | Space held: ' + st4.screen);
    if (st4.screen !== 'Grownups') await holdGrownups(p, 1700, CHIP);
    await clickName(p, 'button', /Voz sintética/);
    await clickName(p, 'link', LEAVE);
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
  //     below it, not the lowest). A child who starts in Preescolar is not asked for the language of home: the first
  //     later grade picked asks for it, and until it is chosen Back, or the page opened again, finds Preescolar's path
  if (want(40)) {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500);
    await clickName(p, 'link', /Jaha, vamos/);
    await clickName(p, 'button', /^Preescolar/);
    await clickName(p, 'link', /Elegir Preescolar/);
    const st0 = await appState(p);
    await clickName(p, 'link', /A caminar/);
    const k0 = await kept(p);
    check('the grade chosen at the start is kept as the child\'s own', k0 && k0.home === 'pre' && k0.grade === 'pre', JSON.stringify(k0 && { grade: k0.grade, home: k0.home }));
    check('Preescolar, played the same in every house, goes from its grade to its figure, with no question on the language of home', st0.screen === 'Ready' && !st0.track && k0 && !k0.track, JSON.stringify([st0.screen, st0.track, k0 && k0.track]));
    await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(800);
    const mine = await p.locator('#frame button[aria-label*="tu grado"]').getAttribute('aria-label');
    await p.locator('#frame button[aria-label^="9.º grado"]').click(); await p.waitForTimeout(1200);
    const st1 = await appState(p), k1 = await kept(p), t1 = await frameText(p);
    check('in the sky the child\'s own grade is marked, and a medallion tap only picks a grade: the card names it, nothing moves', /^Preescolar/.test(mine || '') && st1.screen === 'Sky' && k1.grade === 'pre' && /9\.º GRADO/.test(t1), (mine || '').slice(0, 30) + ' | ' + st1.screen + ' ' + k1.grade);
    /* the first later grade picked: the language of home, which nothing said yet. The phone's Back goes back to the
       sky; the page opened again there, to Preescolar's path */
    const to9 = async () => {
      await p.locator('#frame button[aria-label^="9.º grado"]').click(); await p.waitForTimeout(1200);
      await clickName(p, 'link', /Jaha! Ir al camino de 9\.º grado/); await p.waitForTimeout(900);
      const s = await appState(p), k = await kept(p);
      return [s.screen, s.grade, k.grade, k.track || 'none'].join(' ');
    };
    const ask = await to9();
    await p.goBack(); await p.waitForTimeout(800);
    const backTo = (await appState(p)).screen;
    await to9();
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const again = await appState(p);
    check('…«Jaha!» asks for the language of home first, over Preescolar\'s path as it was: Back goes to the sky, and the page opened again, to that path', ask === 'Home pre pre none' && backTo === 'Sky' && again.screen === 'Main' && again.grade === 'pre', [ask, backTo, again.screen, again.grade].join(' | '));
    await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(800);
    await to9();
    await clickName(p, 'button', /^Más castellano/); await clickName(p, 'link', /¡Vamos a 9\.º grado!/); await p.waitForTimeout(300);
    const st2 = await appState(p), t2 = await frameText(p);
    check('…and goes there once it is chosen', st2.screen === 'Main' && st2.grade === 'g9' && st2.track === 'L2', [st2.screen, st2.grade, st2.track].join(' '));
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
  //     while it has nights to play (2.º grado: 3.º grado); once those are played too, the path asks the words of the
  //     grade again («Nemandu'ápa?», which opens on its first word, and Back is the path), and its second button leads
  //     to a grade with nights left (1.º grado not played: «Ir a 1.º grado»; the sky stays on the child's grade); with
  //     everything written played, that button offers to play its nights again: the sky opened on the grade's sheet of
  //     units (2.º grado, then 1.º grado, never the sky's pick alone); a grade still being written with all its written
  //     nights played offers to play them again (2.º grado as it was before its unit 6, its lessons served so). A 2.º
  //     grado child whom the app sent to 1.º grado is told on the path when 2.º grado has nights to play, with a second
  //     button that goes there, and the sky picks 2.º grado; one who went to 1.º grado by themselves is told of nothing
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
      /* 2.º grado played through and what 3.º grado has written, 1.º grado not played: the path asks its words again,
         its second button goes to 1.º grado, and the sky stays on 2.º grado */
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await seeded(p, `const s = C.sample('g2', 'L2', C.sessions('g2').length); const t = C.sample('g3', 'L2', C.sessions('g3').map((x) => x.ready).lastIndexOf(true) + 1);
        Object.assign(s.done, t.done); Object.assign(s.checks, t.checks); s.home = 'g2'; return s;`);
      const t0 = await frameText(p);
      check('2.º grado played through and what 3.º grado has written, 1.º grado not played: its path shines, asks its words again and offers 1.º grado, not the sky', /VY'APAVẼ/.test(t0) && /¿Te acordás de sus palabras\? Nemandu'ápa\? ¡Vamos! Jaha! Ir a 1\.º grado/.test(t0) && !/Ver el cielo/.test(t0), (t0.match(/Encendiste.*/) || [t0.slice(0, 80)])[0].slice(0, 160));
      await clickName(p, 'link', /^Nemandu'ápa/); await p.waitForTimeout(700);
      const asked = await appState(p), t9 = await frameText(p);
      await p.goBack(); await p.waitForTimeout(700);
      const back = await appState(p);
      check('…its words are asked in the picking game, and Back leads to the path', asked.screen === 'Pick' && /Nemandu'ápa\?/.test(t9) && back.screen === 'Main' && back.grade === 'g2', asked.screen + ' | ' + t9.slice(0, 60) + ' | ' + back.screen + ' ' + back.grade);
      await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(900);
      const t1 = await frameText(p);
      await p.goBack(); await p.waitForTimeout(900);
      await clickName(p, 'link', /^Jaha! Ir a 1\.º grado/); await p.waitForTimeout(600);
      const st1 = await appState(p);
      check('…the sky stays on 2.º grado, and the path\'s second button goes to 1.º grado', /2\.º GRADO · 1\.ER CICLO/.test(t1) && st1.screen === 'Main' && st1.grade === 'g1', (t1.match(/\d\.º GRADO · [^ ]+ CICLO/) || ['?'])[0] + ' | ' + st1.screen + ' ' + st1.grade);
      await ctx.close();
    }
    {
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await seeded(p, all);
      const t0 = await frameText(p);
      const full = await p.evaluate(() => window.tpCourse.writtenUnits('g2').soon.length === 0);
      check('everything written played, 2.º grado written in full: its path shines, asks its words again and offers to play its nights again (no grade to go to), not the sky\'s pick', full && /VY'APAVẼ/.test(t0) && /¿Te acordás de sus palabras\? Nemandu'ápa\? ¡Vamos! Jaha! Jugar otra vez/.test(t0) && !/Ver el cielo/.test(t0), (t0.match(/Encendiste[^.]*\.[^.]*\./) || [t0.slice(0, 80)])[0]);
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
      check('…and from 1.º grado, all lit, the child\'s own grade again: its nights, its sheet of units, and the sky on it', /¿Te acordás de sus palabras\? Nemandu'ápa\? ¡Vamos! Jaha! Jugar otra vez/.test(t2) && !/Ver el cielo/.test(t2) && /JUGAR OTRA VEZ · 2\.º GRADO/.test(sh1) && /2\.º GRADO · 1\.ER CICLO/.test(t3), sh1 + ' | ' + (t3.match(/\d\.º GRADO · [^ ]+ CICLO/) || ['?'])[0] + ' | ' + t2.slice(-120));
      await ctx.close();
    }
    {
      /* a 2.º grado child on 1.º grado, all of 2.º grado played but its unit 6, which has come since: sent there by the
         path's «Mientras tanto», as a record from before that was kept tells (tpCourse: sentAs) */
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
      check('a 2.º grado child sent to 1.º grado, once 2.º grado has nights to play: the path says so, beside tonight\'s button a second one goes there, and the sky picks 2.º grado', shown && /2\.º GRADO · 1\.ER CICLO/.test(t1) && st2.grade === 'g2' && st2.home === 'g2' && /Ype ha panambi/.test(t2), (t0.match(/¡Hay noches nuevas[^!]*!/) || ['no line'])[0] + ' | ' + (t1.match(/\d\.º GRADO · [^ ]+ CICLO/) || ['?'])[0] + ' | ' + st2.grade + ' ' + (t2.match(/NOCHE \d DE \d · 3 JUEGOS \S+ \S+ \S+/) || ['?'])[0]);
      await ctx.close();
    }
    {
      /* a 2.º grado child in the middle of a unit goes to 1.º grado by the sky: nothing new waits in 2.º grado */
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      await seeded(p, `return Object.assign(C.sample('g2', 'L2', 5), { home: 'g2' });`);
      await p.locator('#frame a[aria-label*="Abrí el cielo"]').first().click(); await p.waitForTimeout(900);
      await p.locator('#frame button[aria-label^="1.º grado"]').click(); await p.waitForTimeout(500);
      await clickName(p, 'link', /^Jaha! Ir al camino de 1\.º grado/);
      for (let i = 0; i < 24 && (await appState(p)).screen !== 'Main'; i++) await p.waitForTimeout(250);
      await p.waitForTimeout(600);
      const t = [await frameText(p)], k = await kept(p);
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
      t.push(await frameText(p));
      check('a 2.º grado child who goes to 1.º grado by themselves is told of no new nights there, nor after a reload', t.every((x) => /^1\.º grado/.test(x) && /NOCHE 1 DE 3/.test(x) && !/noches nuevas/.test(x)) && k.sent === false && k.home === 'g2',
        t.map((x) => (x.match(/¡Hay noches nuevas[^!]*!/) || ['no line'])[0]).join(' | ') + ', kept: sent ' + k.sent);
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
  //     leaves; «A la noche de hoy» puts it down too. A unit of another grade (Preescolar, from 1.º grado) shows in
  //     its grade, and «A la noche de hoy», the phone's Back and a reload all lead back to 1.º grado's tonight. Each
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
    check('a lit unit\'s star in the sky\'s sheet reopens its nights on the path', st1.screen === 'Main' && st1.view === 1 && /JUGAR OTRA VEZ · UNIDAD 1/.test(t1) && /A la noche de hoy/.test(t1), st1.screen + ' view ' + st1.view);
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
    await clickName(p, 'link', /A la noche de hoy/);
    const st5 = await appState(p);
    await p.goBack(); await p.waitForTimeout(900);
    check('…«A la noche de hoy» shows tonight\'s unit, and Back then leaves', st5.screen === 'Main' && !st5.view && p.url() === 'about:blank', st5.screen + ':' + st5.view + ' → ' + p.url());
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
    await clickName(p, 'link', /A la noche de hoy/);
    const v2 = await appState(p);
    check('a Preescolar unit reopened from 1.º grado shows in Preescolar; «A la noche de hoy» goes back to 1.º grado\'s tonight, and the grade kept stays 1.º grado',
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
    check('…and the nights\' dialogues, each line with whose it is', talk.indexOf("ENTRE LOS DOS Vos, de Mborevi'i Maitei! Mba'éichapa? ¡Hola! ¿Cómo estás? La niña o el niño Iporã, ha nde? Bien, ¿y vos?") === 0, talk.slice(0, 130));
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
  //     icon) gets the steps that put the app on the home screen on the first screen, before anything is chosen; other
  //     browsers do not, and read what the first visit downloads in their place (part 72 measures it). These lines are
  //     drawn large enough to read in the smallest windows, and meet nothing. Opened from the icon, the grown-ups'
  //     screen says its progress is kept there. With a browser that cannot keep it (the engine tells:
  //     tpCourse.cannotKeep), their screen says so and what to do
  if (want(45)) {
    const visit = async (init, then) => {
      const ctx = await b.newContext(phone); const p = await ctx.newPage();
      if (init) await p.addInitScript(init);
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
      const out = await then(p);
      await ctx.close();
      return out;
    };
    const inSafari = () => { Object.defineProperty(Navigator.prototype, 'standalone', { get: () => false, configurable: true }); };
    const safari = await visit(inSafari, frameText);
    const other = await visit(null, frameText);
    check('Safari on an iPhone: the first screen gives the two steps to the home screen first; other browsers do not',
      /antes de empezar: tocá «Compartir» \(si no se ve, en «•••»\) y «Agregar a inicio» \(o «Agregar a pantalla de inicio»\)\. Abrí la app desde ahí: así no se borra lo jugado\./.test(safari) && !/iPhone|a inicio|de inicio/.test(other), (safari.match(/En iPhone.*/) || ['?'])[0]);
    /* from top to bottom, in the window's px: the Moon and Mborevi'i, the title and its line, the button (with its
       shadow), and what stands under it (the steps, or the line on the connection and the grades): each clear of the
       one before, the first under the button with its words within its sides, the last within the window; and the size
       of that first one's letters as drawn */
    const stack = (p) => p.evaluate(() => {
      const fr = document.getElementById('frame'), all = document.getElementById('box').getBoundingClientRect(), s = all.width / 390, leaf = (re) => [...fr.querySelectorAll('div')].filter((d) => re.test(d.textContent.trim())).pop();
      const words = (el) => { const g = document.createRange(); g.selectNodeContents(el); const r = [...g.getClientRects()]; return { top: Math.min(...r.map((x) => x.top)), bottom: Math.max(...r.map((x) => x.bottom)), left: Math.min(...r.map((x) => x.left)), right: Math.max(...r.map((x) => x.right)) }; };
      const moon = fr.querySelector('svg path[stroke="#3B2418"][fill="#FFE7A3"]').getBoundingClientRect(), him = fr.querySelector('svg[aria-label^="Mborevi"]').getBoundingClientRect(), key = [...fr.querySelectorAll('a')].find((a) => /Epáy|Jaha/.test(a.getAttribute('aria-label') || '')).getBoundingClientRect();
      const steps = fr.querySelector('[role="note"]'), under = steps ? [steps] : [leaf(/^La primera vez baja/), leaf(/^Sigue los grados/)], line = under[0];
      if (!under.every(Boolean)) return null;
      const w = words(line), side = line.getBoundingClientRect(), rows = [[moon.top, Math.max(moon.bottom, him.bottom)], fr.querySelector('h1').getBoundingClientRect(), words(leaf(/^(El camino del tapir|¿No lo escuchaste)/)), [key.top, key.bottom + 5 * s], ...under.map((e) => e.getBoundingClientRect())].map((r) => (Array.isArray(r) ? r : [r.top, r.bottom]));
      const free = rows.every((r, i) => !i || r[0] >= rows[i - 1][1] - 0.5) && w.left >= side.left && w.right <= side.right && side.left >= all.left && side.right <= all.right && rows[rows.length - 1][1] <= innerHeight - 4;
      return { free, px: +(parseFloat(getComputedStyle(line).fontSize) * s).toFixed(1), rows: rows.map((r) => r.map((x) => Math.round(x))) };
    });
    const placed = [];
    for (const [w, h] of [[390, 844], [390, 664], [375, 553], [360, 560], [320, 640]]) for (const init of [inSafari, null]) {
      const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h } });
      if (init) await ctx.addInitScript(init);
      const p = await ctx.newPage();
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
      const asleep = await stack(p);
      await clickName(p, 'link', /Epáy/); await p.waitForTimeout(900);
      placed.push([w + 'x' + h + (init ? ' Safari' : ''), asleep, await stack(p)]);
      await ctx.close();
    }
    const cramped = placed.filter((x) => x.slice(1).some((m) => !m || !m.free || m.px < 12));
    check('…and the lines under its button, those steps or the one on the connection, meet nothing, asleep and awake, 12 px or more as drawn', !cramped.length, JSON.stringify(cramped.length ? cramped : placed.map((x) => [x[0], x[1].px])));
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

  // 48. a unit opened from the grown-ups' screen (the one the class is on), its big star not lit nor its turn yet:
  //     the path shows every one of its nights open, in any order, and stays on it once a night is played, and after
  //     a reload; Back leaves there, as on any path, and does not put it away, nor does a tap on «Volver al camino»,
  //     which says to hold it; held, it does: tonight's path again, and after a reload too, with what was played
  //     there kept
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
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const at4 = await night(), t4 = await frameText(p);
    check('…it stays open: after a reload the path is on it, and says how to put it away', at4.screen === 'Main' && at4.view === 4 && /Esta unidad la abrió un grande/.test(t4) && /Volver al camino/.test(t4), at4.screen + ' unit ' + at4.view);
    /* (it leaves the site: the page is then asked for again) */
    await p.goBack(); await p.waitForTimeout(900);
    const left = p.url();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const at5 = await night();
    check('…Back leaves there, as on any path, and does not put it away', !left.startsWith(BASE) && at5.screen === 'Main' && at5.view === 4, left + ', then ' + at5.screen + ' unit ' + at5.view);
    await p.locator(AWAY).click(); await p.waitForTimeout(500);
    const tap = await night(), told = await frameText(p);
    check('…nor does a tap on «Volver al camino»: it says to hold it', tap.screen === 'Main' && tap.view === 4 && /Mantené apretado/.test(told) && !/Volver al camino/.test(told), tap.screen + ' unit ' + tap.view + ' | ' + (told.match(/Mantené apretado|Volver al camino/) || [''])[0]);
    await holdGrownups(p, 1700, AWAY);
    const at6 = await night(), k = await kept(p);
    const played = Object.keys(k.done.g1).length;
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const at7 = await night();
    check('…«Volver al camino» held puts it away: tonight\'s path again, after a reload too, the night played kept',
      [at6, at7].every((x) => x.screen === 'Main' && x.view === 0 && x.tonight === at0.tonight) && played === 5 && !('held' in k), [at6, at7].map((x) => x.screen + ' unit ' + x.view + ' ' + x.tonight).join(' → ') + ', ' + played + ' nights kept');
    await ctx.close();
  }

  // 49. the app in the windows of small phones and of a long one (the app on its home screen): the whole screen at once
  //     with nothing to scroll (a 360×800 phone's browser gives its window as 390×867 until the page is fitted), the
  //     empty room it keeps for a phone's own bars (36 px above, 20 below) given up first where the window is short;
  //     the grown-ups' lists as wide as the window lets them be, up to their own size, and as tall as it, their last
  //     line in reach; the path in its own size on return
  if (want(49)) for (const [w, h] of [[360, 800], [360, 740], [360, 560], [320, 568], [393, 600]]) {
    const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h }, screen: { width: w, height: Math.max(h, w * 2) } }); const p = await ctx.newPage();
    await seeded(p, `return C.sample('g1', 'L2', 9);`);
    const size = () => p.evaluate(() => {
      const r = document.getElementById('frame').getBoundingClientRect(), q = document.getElementById('box').getBoundingClientRect(), se = document.scrollingElement;
      return { w: r.width, h: q.height, above: q.top - r.top, below: r.bottom - q.bottom, scrolls: se.scrollHeight - window.innerHeight, wide: se.scrollWidth - window.innerWidth, win: [window.innerWidth, window.innerHeight] };
    });
    const path0 = await size();
    const own = Math.max(0.6, Math.min(w / 390, h / 788, 1.5));
    const near = (x, y) => Math.abs(x - y) < 1;
    /* how much of the empty room is given up at a scale: as much as the window lacks */
    const cut = (s) => Math.min(56, Math.max(0, 844 - h / s));
    /* where the drawing at its least size fits (three fifths of it), the window shows all of it */
    check(`${w}x${h}: the path fits the window whole`, near(path0.w, 390 * own) && near(path0.h, (844 - cut(own)) * own) && near(path0.above, cut(own) * own * 36 / 56) && near(path0.below, cut(own) * own * 20 / 56) && path0.scrolls <= 0 && path0.wide <= 0 && path0.win.join() === [w, h].join(), JSON.stringify(path0));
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
      lists.every((x) => x.screen === x.want && near(x.w, 390 * Math.max(own, wide)) && near(x.h, Math.min((844 - cut(Math.max(own, wide))) * Math.max(own, wide), h)) && x.scrolls <= 0 && x.wide <= 0) && last.every((x) => x && x.bottom <= h + 0.5 && x.right <= w + 0.5),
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
    check('the zoom in force as the page opens enlarges the app', near(plain, 657 / 788) && zoomed.every(([, s]) => near(s, plain)), plain.toFixed(3) + '; ' + zoomed.map(([z, s]) => z + ' → ' + s.toFixed(3)).join(', '));
    const panel = await open(desk, [911, 657], [1366, 768], 1);
    const tabs = await open(desk, [1240, 700], [1366, 768], 1);
    const sharp = await open(desk, [1093, 648], [1366, 768], 1.25);
    const touch = await open({ ...phone, viewport: { width: 360, height: 560 } }, [360, 560], [540, 940], 1.5);
    check('…a panel or tabs beside the page (also on a screen of finer pixels), or a phone, are not taken for a zoom',
      near(panel, 657 / 788) && near(tabs, 700 / 788) && near(sharp, 648 / 788) && near(touch, 560 / 788), [panel, tabs, sharp, touch].map((x) => x.toFixed(3)).join(', '));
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
      a.s < 0.4 && a.note && /o tocá acá/.test(a.name) && c.s === 1 && !c.note && c.scrolls > 400 && st.screen === 'Tonight' && d.s === 1, JSON.stringify([a, c, st.screen, d]));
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
  //     yellow key in the window, and the three languages to choose from show whole; on a phone as tall as the drawing
  //     nothing scrolls, in any grade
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
    check('360x640: the grade, the language at home and the sky are read at 12 px or more, scroll to their last line (the language shows whole), and keep their key in the window',
      small.every(([n, r]) => r.least >= 12 && (n === 'Home' ? r.over === 0 : r.over > 0) && r.end && r.key), JSON.stringify(small));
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
    const c2 = await opensAt(p, 'LA VOZ');
    check('…and so does the «Voz apagada» chip, at the voice\'s switch', c1[0] === 'Main' && /tocá otra vez/.test(c1[1]) && (await at()) === 'Grownups' && c2.part && c2.on === 'Voz sintética: no', JSON.stringify([c1, c2]));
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
  //     as it taps, also on what is no button (a grade's name in the sky, the picture of a new word); a finger that
  //     lands on that picture as another taps a button takes nothing from it, and a swipe across the picture is no
  //     tap; two fingers that slide are no tap, a plain tap is one click, and a finger that scrolls a list presses
  //     nothing in it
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
    /* one that slides far, but on one wide button */
    await send('touchStart', [{ x: cx + 60, y: cy, id: 1 }]);
    for (let k = 1; k <= 5; k++) { await p.waitForTimeout(25); await send('touchMove', [{ x: cx + 60 - 24 * k, y: cy, id: 1 }]); }
    await send('touchEnd', []); await p.waitForTimeout(500);
    const wide = await clicks();
    check('…and one that slides far on a wide button, and lifts on it, presses it', wide.length === 1 && /¡Vamos!/.test(wide[0]) && !/no finger/.test(wide[0]), JSON.stringify(wide));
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
    /* what is no button and answers a tap: a grade's name in the sky, the picture of a new word */
    const p3 = await ctx.newPage(), cdp3 = await ctx.newCDPSession(p3), touch = (type, ...pts) => cdp3.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const act = async (code) => { await p3.evaluate(`((app) => { app.act.${code}; })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p3.waitForTimeout(900); };
    await seeded(p3, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    const slid = async ({ x, y }) => { await touch('touchStart', { x: x - 10, y, id: 1 }); for (let k = 1; k <= 4; k++) { await p3.waitForTimeout(25); await touch('touchMove', { x: x - 10 + 5 * k, y, id: 1 }); } await touch('touchEnd'); await p3.waitForTimeout(700); };
    const thumbed = async ({ x, y }) => { const thumb = { x: 14, y: 400, id: 1 }; await touch('touchStart', thumb); await p3.waitForTimeout(900); await touch('touchStart', thumb, { x, y, id: 2 }); await p3.waitForTimeout(70); await touch('touchEnd', { x, y, id: 2 }); await p3.waitForTimeout(700); await touch('touchEnd'); };
    const middle = (sel, text) => p3.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find((x) => !text || x.textContent.startsWith(text)), r = e && e.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, [sel, text]);
    const picked = () => p3.evaluate(() => (document.querySelector('#frame [aria-pressed="true"]') || document.body).getAttribute('aria-label'));
    await act("go('Sky')");
    const names = [];
    for (const [g, how] of [['5.º grado', slid], ['3.º grado', thumbed]]) { await how(await middle('#frame [data-tap]', g)); names.push(await picked()); }
    await act("open('g1u02n1', 'meet')");
    await p3.evaluate(() => { const was = window.tpSound.play; window.__said = 0; window.tpSound.play = function () { window.__said++; return was.apply(this, arguments); }; });
    const said = [];
    for (const how of [slid, thumbed]) { await p3.waitForTimeout(1500); const at = await middle('#frame svg[data-tap]'); await p3.evaluate(() => { window.__said = 0; }); await how(at); said.push(await p3.evaluate(() => window.__said)); }
    check('…and both are heard on what is no button: a grade\'s name in the sky picks it, the picture of a new word says it again', /^5\.º/.test(names[0]) && /^3\.º/.test(names[1]) && said.every((n) => n === 1), JSON.stringify([names, said]));
    /* a swipe across the picture, as to turn a page */
    const pic = await middle('#frame svg[data-tap]');
    await p3.waitForTimeout(1500); await p3.evaluate(() => { window.__said = 0; });
    await touch('touchStart', { x: pic.x + 70, y: pic.y, id: 1 }); for (let k = 1; k <= 7; k++) { await p3.waitForTimeout(25); await touch('touchMove', { x: pic.x + 70 - 20 * k, y: pic.y, id: 1 }); } await touch('touchEnd'); await p3.waitForTimeout(700);
    const swipe = await p3.evaluate(() => window.__said);
    check('…but a swipe across that picture says nothing', swipe === 0, String(swipe));
    /* two at once, one on the picture and one on the button that says the word: whichever lands first */
    await p3.evaluate(() => { window.__hit = []; document.addEventListener('click', (e) => { const t = e.target.closest('a, button'); window.__hit.push(t ? t.getAttribute('aria-label') || t.textContent.trim() : 'the picture'); }); });
    const beside = [];
    for (const gap of [0, 60, -60]) {
      await p3.waitForTimeout(1500);
      const pic = { ...(await middle('#frame svg[data-tap]')), id: 1 }, key = { ...(await middle('#frame button[aria-label^="Ehendu"]')), id: 2 }, [a, z] = gap < 0 ? [key, pic] : [pic, key];
      if (gap) { await touch('touchStart', a); await p3.waitForTimeout(Math.abs(gap)); }
      await touch('touchStart', a, z); await p3.waitForTimeout(70); await touch('touchEnd'); await p3.waitForTimeout(500);
      beside.push((await p3.evaluate(() => window.__hit.splice(0))).join('; '));
    }
    check('…and a finger on that picture as another taps a button takes nothing from it: the button is pressed, once', beside.every((s) => /^Ehendu[^;]*$/.test(s)), JSON.stringify(beside));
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
    check('on the first start no grade is chosen, and «Jaha!» waits until one is', g0[0] === 'Jaha! Elegí un grado' && g0[1] === 'true' && g0[2] === 0 && g1 === 'Grade' && g2[0] === 'Jaha! Elegir Preescolar' && g2[1] === 'false' && g2[2] === 1 && (await appState(p2)).screen === 'Ready', JSON.stringify([g0, g1, g2]));
    await ctx.close();
  }

  // 60. the words from before: a night not begun opens on words of the nights played («Nemandu'ápa?»; three, five from
  // 3.º grado on), which give no star and lead to its first game, and are kept as asked; closed, or left by the phone's
  // Back, they do not come again for that night, and the night's list shows its first game next; a grade's first night
  // has none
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
    /* how many files have a copy that ends as it should (a copy cut short would be another length; the worker's own
       mark among them, sw-2, is empty) */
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
        for (const u of Object.keys(before)) {
          const f = new URL(u).pathname.replace(FOLDER, '');
          if (!/\.(js|html)$/.test(f) || f === '/sw.js') continue;
          const two = /\.js$/.test(f) ? '\n/* two */\n' : '\n<!-- two -->\n';
          files[f] = fs.readFileSync(path.join(ROOT, f), 'utf8') + two;
        }
        site.set({ files, cut: how === 'cut' });
        const q = await ctx.newPage();
        if (how === 'full') { const cdp = await ctx.newCDPSession(q); await cdp.send('Storage.overrideQuotaForOrigin', { origin: new URL(START).origin, quotaSize: 1 }); }
        await q.goto(START, { waitUntil: 'commit', timeout: 20000 }).catch(() => {});
        await q.waitForTimeout(how === 'cut' ? 6000 : 3500);
        site.set({ files: {}, cut: false });
        await offline(ctx, true);
        const v = await visit(ctx), after = await copies(v.p), short = Object.keys(before).filter((u) => !(u in after) || after[u] < before[u]);
        check(`${how === 'cut' ? 'after a visit whose every answer broke off in the middle' : 'after a visit on a full phone'}, following a deploy, every file still has a whole copy and the app opens without a connection`,
          /NOCHE 3 DE 3/.test(v.t) && !short.length && Object.keys(before).length > 30, `${Object.keys(before).length} files, ${short.length} lost or cut ${short.slice(0, 3).join(' ')} | ${v.t.slice(0, 60)}`);
        await offline(ctx, false);
        await ctx.close();
      }
    } finally { await site.close(); }
  }

  // 62. two children on one phone (a small one, 360×640): with one there is no chip and no board; the second is added
  //     from «Para grandes» by the animals, the first child's asked for first, with Back at each step; each plays a
  //     path of their own, changed from the chip on it, which opens on who plays, asked aloud; the page opens there
  //     too, after a reload and without a connection too, and Back leaves there and on the path; «Quitar» and
  //     «Empezar de cero» ask once more, no answer lies where the finger was, and the second tap of a double tap
  //     answers nothing; two taps half a second apart on what brings the animals (the button that adds a child, a
  //     child's picture, an animal) pick none that nobody chose; the first child taken away, the other is whole and the
  //     only one, also in a second page left open on the child who is gone. On a phone with no room for a second child,
  //     adding says so, and can be tried again
  if (want(62)) {
    const site = await pagesLike();
    const { START, copied, offline } = visits(site);
    const ctx = await b.newContext({ ...phone, viewport: { width: 360, height: 640 } });
    try {
      const p = await ctx.newPage();
      await p.emulateMedia({ reducedMotion: 'reduce' });
      const until = async (q, re) => { let t = ''; for (let i = 0; i < 60 && !re.test(t); i++) { await q.waitForTimeout(250); t = await frameText(q).catch(() => ''); } await q.waitForTimeout(500); return t; };
      const goTo = async (q, re) => { await q.goto(START, { waitUntil: 'load' }); return until(q, re); };
      const keys = () => p.evaluate(() => Object.keys(localStorage).sort().map((k) => k.replace('mborevi-rape', '')).join());
      const text = (k) => p.evaluate((x) => localStorage.getItem(x), k);
      /* (an animal is picked a second after its question came, not before) */
      const tap = async (q, role, name, ms) => { await q.getByRole(role, { name }).first().tap(); await q.waitForTimeout(ms || 700); };
      const back = async (q) => { await q.goBack(); await q.waitForTimeout(900); };
      /* two taps on a button, half a second apart: what lay under the second one */
      const twice = async (q, name) => {
        const l = q.getByRole('button', { name }).first();
        await l.evaluate((e) => e.scrollIntoView({ block: 'center' })); await q.waitForTimeout(200);
        const r = await l.boundingBox(), at = [r.x + r.width / 2, r.y + r.height / 2];
        await q.touchscreen.tap(...at); await q.waitForTimeout(450);
        const under = await q.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), t = e && e.closest('button'); return t ? t.getAttribute('aria-label') : ''; }, at);
        await q.touchscreen.tap(...at); await q.waitForTimeout(1100);
        return under;
      };
      const h1 = (q) => q.evaluate(() => [...document.querySelectorAll('#frame h1')].map((x) => x.textContent).join(' + '));
      const chip = (q) => q.evaluate(() => { const c = document.querySelector('#frame button[aria-label^="Juega "]'); return c ? c.getAttribute('aria-label') : 'no chip'; });
      const who = (q) => q.evaluate(() => [...document.querySelectorAll('#frame button')].map((x) => x.getAttribute('aria-label')).join(' | '));
      /* whether the board's question sounds (it does within three seconds of what sets it off), and how many looks it
         took */
      const asked = async (q, looks) => { for (let i = 1; i <= (looks || 12); i++) { if (await q.evaluate(() => !!window.tpSound && window.tpSound.at() >= 0)) return i; await q.waitForTimeout(250); } return 0; };
      /* what a finger is given to touch, in the drawing's own size */
      const least = (q) => q.evaluate(() => { const k = document.getElementById('frame').getBoundingClientRect().width / document.getElementById('frame').offsetWidth || 1; return Math.floor(Math.min(...[...document.querySelectorAll('#frame button, #frame a[href]')].map((x) => { const r = x.getBoundingClientRect(); return Math.min(r.width, r.height) / k; })) + 0.01); });
      const PATH = /NOCHE \d DE 3|EL CAMINO|JUGAR OTRA VEZ/;

      await goTo(p, /Epáy/);
      await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; C.store(Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' })); });
      await goTo(p, PATH);
      const kept1 = await copied(p), first = await text(KEY), one = [await chip(p), await keys()];
      await holdGrownups(p);
      await tap(p, 'button', /^Agregar otra niña u otro niño/);
      const seen = [[await h1(p), (await who(p)).split(' | ').length, await least(p)]];
      const whose = (await frameText(p)).match(/Está en 1\.º grado y tiene \d+ estrellas/);
      await back(p); seen.push([(await appState(p)).screen]);
      const slow = [[await twice(p, /^Agregar otra niña u otro niño/), await h1(p)]];
      slow.push([await twice(p, 'El perro'), await h1(p)]);
      seen.push([await h1(p), (await who(p)).split(' | ').length]);
      await back(p); seen.push([await h1(p)]);
      const early = await keys(); await p.waitForTimeout(400);
      await tap(p, 'button', 'El perro', 1100); await tap(p, 'button', 'El pájaro');
      seen.push([(await appState(p)).screen]);
      check('a second child is added by the animals: first the one of the child who plays, said by grade and stars, then the new one\'s; Back goes one step back each time, with nothing written',
        one.join() === 'no chip,' && whose && early === '' && JSON.stringify(seen) === JSON.stringify([['Primero, el animal de quien ya juega', 9, 64], ['Grownups'], ['Ahora, el animal de quien empieza', 8], ['Primero, el animal de quien ya juega'], ['Grade']]),
        JSON.stringify([one, whose && whose[0], early, seen]));
      check('two taps half a second apart on what brings the animals pick none: the second falls on an animal and is not taken for the answer',
        slow.every((x) => /^(El|La) /.test(x[0])) && slow.map((x) => x[1]).join() === 'Primero, el animal de quien ya juega,Ahora, el animal de quien empieza', JSON.stringify(slow));

      await tap(p, 'button', /^Preescolar/); await tap(p, 'link', /Elegir Preescolar/);
      const ready = (await appState(p)).screen;
      await tap(p, 'link', /A caminar/);
      const t1 = await frameText(p), c1 = await chip(p);
      await clickName(p, 'link', /¡Vamos!/); await playMeet(p);
      await clickName(p, 'link', /¡Vamos!/); await back(p);
      const mine = await kept(p, KEY + '-2');
      check('the new child picks a grade, is not asked the language of home again, and plays a path of their own; the first child\'s record is as it was',
        ready === 'Ready' && /^Preescolar/.test(t1) && /^Juega el pájaro\. Tocá para cambiar/.test(c1) && keptGames(mine).length === 1 && mine.track === 'L2' && (await text(KEY)) === first && (await keys()) === ',-2,-players',
        [ready, t1.slice(0, 30), c1, keptGames(mine).length + ' night begun', await keys()].join(' | '));

      await tap(p, 'button', /^Juega el pájaro/);
      const b1 = [await h1(p), await who(p), await least(p)], aloud1 = await asked(p);
      await tap(p, 'button', /^El perro: 1\.º grado/);
      const hushed = await p.evaluate(() => window.tpSound.at() < 0 || window.tpSound.over() >= 0);
      const t2 = await frameText(p), c2 = await chip(p);
      await back(p); const left = p.url();
      check('the chip on the path leads to who plays, a card for each with their grade and stars; a tap opens that child\'s path; Back leaves there',
        b1[0] === 'Mávapa oñembosaráita?' && /^Mborevi'i pregunta: escuchar la pregunta \| El perro: 1\.º grado, \d+ estrellas \| El pájaro: Preescolar, 1 estrella$/.test(b1[1]) && b1[2] >= 64 && /^1\.º grado/.test(t2) && /^Juega el perro/.test(c2) && left === 'about:blank',
        [...b1, t2.slice(0, 30), c2, left].join(' | '));

      const t3 = await goTo(p, /Mávapa oñembosaráita/);
      const alone = await asked(p, 4);
      await tap(p, 'button', /^Mborevi'i pregunta/); const aloud2 = await asked(p);
      check('Mborevi\'i asks who plays aloud as the board opens from the path, and is quiet once a child is chosen; where the page opens on it he waits to be tapped',
        aloud1 > 0 && hushed && alone === 0 && aloud2 > 0, JSON.stringify({ fromThePath: aloud1, hushed, asThePageOpens: alone, tapped: aloud2 }));
      await goTo(p, /Mávapa oñembosaráita/);
      await back(p); const left2 = p.url();
      await offline(ctx, true);
      const t4 = await goTo(p, /Mávapa oñembosaráita/);
      await tap(p, 'button', /^El pájaro/);
      const t5 = await frameText(p), c5 = await chip(p);
      await offline(ctx, false);
      check('the page opens on who plays, where Back leaves; without a connection too, and the child\'s path is there',
        kept1 && /¿Quién va a jugar\?/.test(t3) && left2 === 'about:blank' && /Mávapa oñembosaráita/.test(t4) && /^Preescolar/.test(t5) && /^Juega el pájaro/.test(c5), [t3.slice(0, 50), left2, t4.slice(0, 50), t5.slice(0, 30), c5].join(' | '));

      /* a second page, open on the child who is about to go */
      const q = await ctx.newPage();
      await goTo(q, /Mávapa oñembosaráita/); await tap(q, 'button', /^El perro/);
      const open = await chip(q);
      await p.bringToFront();
      await holdGrownups(p);
      const box = async (l) => { const r = await l.boundingBox(); return { x: r.x, y: r.y, x2: r.x + r.width, y2: r.y + r.height }; };
      const over = (r, s) => r.x < s.x2 && s.x < r.x2 && r.y < s.y2 && s.y < r.y2;
      const asks = [];
      for (const name of [/^Quitar el camino del perro/, /^Quitar el camino del pájaro/, /^Empezar de cero el camino del pájaro/]) {
        const press = p.getByRole('button', { name });
        await press.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
        const at = await box(press), mid = [(at.x + at.x2) / 2, (at.y + at.y2) / 2];
        await p.touchscreen.tap(...mid); await p.waitForTimeout(90); await p.touchscreen.tap(...mid); await p.waitForTimeout(700);
        const no = p.getByRole('button', { name: 'No, dejarlo como está' }), yes = p.getByRole('button', { name: /^Sí, / });
        if (!(await yes.count())) { asks.push('no question'); continue; }
        const y = await box(yes), n = await box(no);
        asks.push([(await yes.innerText()), over(at, y) ? 'YES UNDER THE FINGER' : 'clear', n.x < y.x || n.y < y.y ? 'no first' : 'yes first', y.y2 <= 640 && n.y >= 0 ? 'in view' : 'cut'].join(' '));
        await no.tap(); await p.waitForTimeout(700);
        asks.push(await p.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.tagName)));
      }
      const all = await keys();
      check('«Quitar» and «Empezar de cero» ask once more: the safe answer first, none where the finger was, and a double tap answers nothing; «No, dejarlo como está» gives the place back',
        all === ',-2,-players' && JSON.stringify(asks) === JSON.stringify(['Sí, quitar clear no first in view', 'Quitar el camino del perro', 'Sí, quitar clear no first in view', 'Quitar el camino del pájaro', 'Sí, empezar de cero clear no first in view', 'Empezar de cero el camino del pájaro']), JSON.stringify(asks));

      const list = await text(KEY + '-players'), pic = [await twice(p, /^Cambiar el dibujo del perro/), await h1(p), (await appState(p)).screen];
      await back(p);
      check('…nor do they give a child another animal', /^(El|La) /.test(pic[0]) && pic[2] === 'Players' && (await text(KEY + '-players')) === list, JSON.stringify(pic));

      const birds = await kept(p, KEY + '-2');
      await tap(p, 'button', /^Quitar el camino del perro/); await tap(p, 'button', 'Sí, quitar');
      const st = await appState(p), k = await kept(p), t6 = await frameText(p);
      await back(p); const c6 = await chip(p), t7 = await frameText(p);
      await q.waitForTimeout(500);
      const t8 = await frameText(q), c8 = await chip(q);
      /* (its next game ended through the app's own handlers, as its board calls them) */
      await q.evaluate(`(() => { const a = ${APPSTATE.replace('return s.state;', 'return s;')}; a.act.finish(window.tpCourse.view(a.state).game); })()`);
      await q.waitForTimeout(500);
      const k2 = await kept(p);
      await goTo(p, PATH); const t9 = await frameText(p);
      check('the first child taken away: the other is whole, and the only one; nothing of the child who is gone comes back from a page left open on them',
        /^Juega el perro/.test(open) && st.screen === 'Grownups' && /Si en este aparato juega más de una niña o un niño/.test(t6) && (await keys()) === '' && JSON.stringify(k.done) === JSON.stringify(birds.done) && k.grade === 'pre' && c6 === 'no chip' && /^Preescolar/.test(t7)
          && /^Preescolar/.test(t8) && c8 === 'no chip' && Object.keys(k2.done).join() === 'pre' && JSON.stringify(k2.done) !== JSON.stringify(k.done) && /^Preescolar/.test(t9), [open, st.screen, await keys(), k.grade, c6, t7.slice(0, 20), t8.slice(0, 20), c8, Object.keys(k2.done).join(), t9.slice(0, 20)].join(' | '));
    } finally { await ctx.close(); await site.close(); }
    {
      const ctx = await b.newContext({ ...phone, viewport: { width: 360, height: 640 } }); const p = await ctx.newPage();
      await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
      /* all the room there is for this site taken, down to a few letters */
      const keys = () => p.evaluate(() => Object.keys(localStorage).filter((k) => !/^fill/.test(k)).sort().map((k) => k.replace('mborevi-rape', '')).join());
      await p.evaluate(() => { let n = 0; for (let size = 1 << 20; size >= 1; size >>= 1) { try { for (;;) localStorage.setItem('fill' + n++, 'x'.repeat(size)); } catch (e) {} } });
      const had = await kept(p);
      await holdGrownups(p);
      /* (an animal is picked a second after its question came, not before) */
      await clickName(p, 'button', /^Agregar otra niña u otro niño/); await p.waitForTimeout(1100);
      await clickName(p, 'button', 'El perro'); await p.waitForTimeout(1100); await clickName(p, 'button', 'El pájaro');
      const said = await p.evaluate(() => (document.querySelector('#frame [role="alert"]') || { textContent: 'nothing' }).textContent), none = await keys(), s0 = await appState(p);
      const same = JSON.stringify(await kept(p)) === JSON.stringify(had);
      await p.evaluate(() => Object.keys(localStorage).filter((k) => /^fill/.test(k)).forEach((k) => localStorage.removeItem(k)));
      await clickName(p, 'button', 'El pájaro');
      const s1 = await appState(p);
      check('on a phone with no room left, adding a child says that it cannot, with everything as it was; once there is room it can', /^No se pudo agregar: /.test(said) && none === '' && same && s0.screen === 'Players' && s1.screen === 'Grade' && (await keys()) === ',-2,-players',
        [said, 'keys «' + none + '»', s0.screen, s1.screen, await keys()].join(' | '));
      await ctx.close();
    }
  }

  // 63. a child who listens, taps ahead or does nothing: «Upéi» waits for the word to be heard to its end (a tap on it
  // before changes nothing), each new card is said to a screen reader, and a question nobody answers is asked again
  // after eight seconds, twice, its speaker bouncing and then its pictures too; after that the phone stays quiet
  if (want(63)) {
    const ctx = await b.newContext({ ...phone }); const p = await ctx.newPage();
    await seeded(p, `return Object.assign(C.fresh(), { started: true, grade: 'g1', home: 'g1', track: 'L2' });`);
    await p.evaluate(() => { window.__heard = []; const S = window.tpSound, play = S.play; S.play = function (k) { const r = play.apply(S, arguments); if (r !== false) window.__heard.push([k, Date.now()]); return r; }; });
    const card = () => p.evaluate(() => {
      const up = [...document.querySelectorAll('#frame a, #frame button')].filter((x) => /Upéi/.test(x.textContent))[0];
      return { at: ([...document.querySelectorAll('#frame [role="img"][aria-label]')].map((x) => x.getAttribute('aria-label')).filter((x) => /\d+ de \d+/.test(x))[0] || ''), waits: !!up && up.getAttribute('aria-disabled') === 'true',
        said: [...document.querySelectorAll('[role="status"]')].map((x) => x.textContent.trim()).filter(Boolean).join(' '), playing: window.tpSound.at() >= 0 && window.tpSound.over() < 0 };
    });
    await clickName(p, 'link', /¡Vamos!/);
    await p.getByRole('link', { name: /^Jaha!/ }).first().click();
    await p.waitForFunction(() => window.__heard.length > 0 && window.tpSound.at() >= 0, null, { timeout: 8000 });
    const c1 = await card();
    await p.locator('#frame a, #frame button').filter({ hasText: 'Upéi' }).first().click({ force: true }); await p.waitForTimeout(120);
    const c2 = await card();
    await p.waitForFunction(() => [...document.querySelectorAll('#frame a, #frame button')].some((x) => /Upéi/.test(x.textContent) && x.getAttribute('aria-disabled') !== 'true'), null, { timeout: 8000 });
    const c3 = await card();
    await p.waitForTimeout(500);
    await p.locator('#frame a, #frame button').filter({ hasText: 'Upéi' }).first().click(); await p.waitForTimeout(900);
    const c4 = await card();
    check('«Upéi» waits until the word has been heard to its end; a tap on it before changes nothing, one after it goes on',
      /1 de/.test(c1.at) && c1.waits && c1.playing && c2.at === c1.at && c2.waits && c3.at === c1.at && !c3.waits && !c3.playing && /2 de/.test(c4.at), JSON.stringify([c1, c2, c3, c4]));
    check('…and the next card is said to a screen reader', c4.said !== c1.said && /2 de/.test(c4.said) && /\. /.test(c4.said), JSON.stringify([c1.said, c4.said]));
    /* the night's second game, a question by ear, and nobody touches anything */
    for (let i = 0; i < 12 && !(await p.getByRole('link', { name: /¡Vamos!/ }).count()); i++) await upei(p);
    await clickName(p, 'link', /¡Vamos!/);
    await p.evaluate(() => { window.__heard = []; });
    await p.getByRole('link', { name: /^Jaha!/ }).first().click();
    await p.waitForFunction(() => window.__heard.length > 0, null, { timeout: 8000 });
    const bounce = () => p.evaluate(() => { const on = (x) => [x, ...x.querySelectorAll('*')].some((y) => /tp-nudge/.test(getComputedStyle(y).animationName));
      return [[...document.querySelectorAll('#frame button[aria-label^="Ehendu"], #frame button[aria-label^="Escuch"]')].some(on), [...document.querySelectorAll('#frame button[aria-label^="Dibujo:"]')].filter(on).length]; });
    const t0 = Date.now(), seen = [];
    for (let n = 1; n < 4; n++) {
      await p.waitForFunction((n) => window.__heard.length > n, n, { timeout: 11500 }).catch(() => {});
      await p.waitForTimeout(150);
      seen.push([await p.evaluate(() => window.__heard.length), Math.round((Date.now() - t0) / 100) / 10].concat(await bounce()));
    }
    const heard = await p.evaluate(() => window.__heard);
    const gaps = heard.slice(1).map((x, k) => (x[1] - heard[k][1]) / 1000);
    check('a question nobody answers is asked again twice, eight seconds after it was last heard, its speaker bouncing, then its pictures too; then the phone stays quiet',
      heard.length === 3 && heard.every((x) => x[0] === heard[0][0]) && gaps.every((x) => x >= 8 && x < 11) && seen[0][2] === true && seen[0][3] === 0 && seen[1][2] === true && seen[1][3] >= 2,
      JSON.stringify([heard.map((x) => x[0]), gaps, seen]));
    await ctx.close();
  }

  // 64. the listening page as whoever opens it on the site gets it (voces/voces.html, with no database behind it): its
  // link in «Para grandes» opens it beside the app; it counts the clips, lists those the app says, with a line that
  // leads to the ones that wait for a person (the focus goes with it), and says that the marks stay in this browser;
  // a mark and a note are there after a reload; the foot of the page copies them all, each with its clip's id, as
  // tools/audio/marks.py reads them; no other server is asked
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
    {
      const a = await ctx.newPage();
      await toPath(a); await holdGrownups(a, 1900); await a.waitForTimeout(700);
      const link = a.locator('#frame a', { hasText: 'Escuchá las voces' });
      await link.scrollIntoViewIfNeeded();
      const [q] = await Promise.all([ctx.waitForEvent('page', { timeout: 15000 }).catch(() => null), link.tap()]);
      const rows = q ? await q.waitForSelector('.row', { timeout: 20000 }).then(() => q.locator('.row').count(), () => 0) : 0;
      check('the link to the listening page in «Para grandes» opens it, in a page of its own, with its clips', !!q && q.url() === BASE + 'voces/voces.html' && rows > 100 && /Para grandes/.test(await a.textContent('#frame h1')), (q ? q.url().replace(BASE, '') : 'no page') + ', ' + rows + ' clips');
      if (q) await q.close();
      await a.close();
    }
    await here(() => p.goto(BASE + 'voces/voces.html'));
    const clips = JSON.parse(fs.readFileSync(path.join(ROOT, 'voces', 'clips.json'), 'utf8')), held = clips.filter((c) => c.status === 'held').length;
    /* of those held, the ones no listener has marked «Suena mal» wait for a person */
    const waits = clips.filter((c) => c.status === 'held' && !(c.why || []).includes('marked_bad')).length;
    const line = await p.textContent('#store-line'), rows = await p.locator('.row').count(), tally = await p.textContent('#tally'), over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const inApp = clips.filter((c) => c.status === 'app').length;
    check('the listening page counts the clips, lists those the app says and tells where the marks stay, on a phone', rows === inApp && tally.startsWith(clips.length + 'audios') && over <= 0 && /quedan en este navegador/.test(line),
      `${rows} listed, «${tally}», ${over} px too wide, «${line.slice(0, 60)}»`);
    const wait0 = await p.locator('#waiting').innerText();
    if (waits) await p.locator('#waiting-go').tap();
    const rows1 = await p.locator('.row').count(), wait1 = waits ? await p.locator('#waiting').innerText() : '', at = await p.evaluate(() => document.activeElement.id);
    check('…a line over the list leads to those that wait for a person', !waits || (wait0.includes(waits === 1 ? 'un audio' : String(waits)) && /Escuchar/.test(wait0) && rows1 === held && at === 'f-held' && !/Escuchar/.test(wait1) && await p.getAttribute('#f-held', 'aria-pressed') === 'true' && await p.getAttribute('#f-app', 'aria-pressed') === 'false'),
      `«${wait0.replace(/\s+/g, ' ')}», then ${rows1} listed, «${wait1.replace(/\s+/g, ' ')}», the focus on ${at}`);
    const note = 'pytã, con el aire por la nariz';
    await p.locator('.mark[data-v="bad"]').nth(0).tap();
    await p.locator('.note').nth(0).fill(note); await p.locator('.note').nth(0).blur();
    await p.locator('.mark[data-v="ok"]').nth(1).tap(); await p.waitForTimeout(300);
    await here(() => p.reload());
    if (waits) await p.locator('#waiting-go').tap();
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
  // board that drops does not keep the app from opening either, and is asked for again; nor do they where the line
  // answers nothing once the start page of the deploy has come, and the app starts on the copies it has
  if (want(65)) {
    const site = await pagesLike();
    const { visit, offline, copied } = visits(site);
    const text = (p) => p.evaluate(() => document.getElementById('frame').innerText.replace(/\s+/g, ' ').slice(0, 400)).catch((e) => 'no page: ' + e.message.split('\n')[0]);
    const NEW = /\/project\/(Map|Make|Scene)\.dc\.html/;
    /* the path on the unit's second night, by its title: offline the card's first line says that this grade's voice is
       not on the phone yet, in the place of «NOCHE 2 DE 3» */
    const PATH = /^3\.º grado .*UNIDAD 2 DE 6 .*Ka'i ha jaguarete/;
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
      check('with no copy of three boards that a deploy added, the app opens without a connection', gone === 3 && PATH.test(t0), `${gone} copies taken away: ${t0.slice(0, 160)}`);
      await tap(/¡Vamos!/);
      const t1 = await tap(/Mávapa, moõpa/), f1 = await on();
      check('…the game that needs one says that it has not come to this phone, and the focus is on that title', /Esta pantalla todavía no llegó a este aparato/.test(t1) && /^H1 Esta pantalla/.test(f1), `${t1.slice(0, 90)} | focus: ${f1}`);
      const t2 = await tap(/Probar de nuevo/), f2 = await on(), told = await p.evaluate(() => [...document.querySelectorAll('#frame [role="status"]')].map((e) => e.textContent).join(' ')), t3 = await tap(/^Volver$/), f3 = await on();
      check('…«Probar de nuevo» without a connection changes nothing, says so to a screen reader and keeps the focus; «Volver» leads to the path, to its title', /Esta pantalla todavía no llegó/.test(t2) && /^BUTTON Probar de nuevo/.test(f2) && told === 'Todavía no llegó.' && PATH.test(t3) && /^H1 ./.test(f3), `${t2.slice(0, 50)} | focus: ${f2} | told: ${told} → ${t3.slice(0, 60)} | focus: ${f3}`);
      await tap(/¡Vamos!/);
      const t4 = await tap(/^Mombe'u/);
      check('…the tale is told without its pictures', /Ñaimo'ãvo|Página|Ka'i|jaguarete/i.test(t4) && !/no salió bien|todavía no llegó/.test(t4), t4.slice(0, 90));
      await tap(/Cerrar|Volver/); await tap(/Mávapa, moõpa/);
      await offline(ctx, false);
      const back = Date.now(); let t5 = '';
      for (let i = 0; i < 80 && !/itakuápe/.test(t5); i++) { await p.waitForTimeout(150); t5 = await text(p); }
      const soon = Date.now() - back, f5 = await on();
      await p.evaluate(() => { window.__title = document.querySelector('#frame h1'); });
      await tap(/karumbe|la tortuga/);
      const kept = await p.evaluate(() => window.__title === document.querySelector('#frame h1') && window.__title.isConnected);
      check('…the line back, the game comes in its place at once, the focus on its title, and stays the same while it is played', /itakuápe/.test(t5) && soon < 6000 && /^H1 Mávapa/.test(f5) && kept, `after ${soon} ms: ${t5.slice(0, 60)} | focus: ${f5} | same: ${kept}`);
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
      check('with a line, a board that drops twice does not keep a phone that has the rest from opening the app, and is asked for again', PATH.test(t6) && came, `${t6.slice(0, 160)} | came later: ${came}`);
      await copied(w.p); await forget(w.p); await w.p.close();
      site.set({ stamp: '\n', dead: 'after index' });
      const t7 = Date.now(), q = await ctx.newPage();
      await q.goto(site.url + 'index.html', { waitUntil: 'commit', timeout: 60000 }).catch(() => {});
      let t8 = '';
      while (Date.now() - t7 < 60000 && !PATH.test(t8)) { await q.waitForTimeout(250); t8 = await text(q); }
      const secs = (Date.now() - t7) / 1000;
      check('…nor three boards with no copy, on a line that answers nothing once the start page of that deploy has come', PATH.test(t8) && secs < 40, `${secs.toFixed(1)} s: ${t8.slice(0, 80)}`);
      await ctx.close();
    } finally { await site.close(); }
  }

  // 66. a deploy reaches a phone in the charge of the site's earlier worker, which lets a file's copy go as the new one
  // begins to come, and the visit breaks off: first at the runtime's files, the next time at the first boards, then,
  // the app open, at those of the games (and today's worker, which the browser may ask for at any moment of a visit,
  // does not come). The copies were set aside before anything was asked for (index.html, at its top): the app opens
  // without a connection after each, also when the visit before that one was closed while it was setting them aside,
  // and by the button of the page that could not open it. The first whole visit brings today's worker, which takes in
  // what is missing, lets the copies set aside go and leaves its mark: from then on nothing is set aside
  if (want(66)) {
    const site = await pagesLike();
    const { text, visit, offline, changed, firstVisit } = visits(site);
    const earlier = earlierWorker(), kept = copiesOf;
    try {
      /* a visit closed while the copies were being set aside (in its page the sixth writing never ends), then one that
         breaks off at the boards: that one has set aside the rest first */
      {
        const before = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/window\.__tpAside = \(function \(\) \{[\s\S]*?\n  \}\)\(\);/, 'window.__tpAside = null;');
        site.set({ files: { '/sw.js': earlier, '/index.html': before }, maxAge: 0 });
        const ctx = await b.newContext(phone), first = await firstVisit(ctx), had = (await kept(first.p))['mborevi-rape-1'] || [];
        await first.p.close();
        site.set({ files: {}, stamp: '\n', wait: 200, lose: /\/sw\.js$/ });
        const p = await ctx.newPage();
        await p.addInitScript(() => {
          const put = Cache.prototype.put; let n = 0;
          Cache.prototype.put = function (r, res) { return ++n > 5 ? new Promise(() => {}) : put.call(this, r, res); };
        });
        await p.goto(site.url + 'index.html', { waitUntil: 'commit' });
        let half = {};
        for (let i = 0; i < 40 && (half['mborevi-rape-0'] || []).length < 5; i++) { await p.waitForTimeout(100); half = await kept(p); }
        await p.close();
        site.set({ stamp: '\n\n', tear: /\/project\// });
        const v = await visit(ctx), after = (await kept(v.p))['mborevi-rape-1'] || [], lost = had.filter((u) => !after.includes(u));
        await v.p.close();
        await offline(ctx, true);
        const w = await visit(ctx);
        check('a visit closed while the copies are being set aside, and one that breaks off after it: the app opens without a connection',
          (half['mborevi-rape-0'] || []).length === 5 && lost.length >= 9 && /NOCHE 3 DE 3/.test(w.t), JSON.stringify([had.length, (half['mborevi-rape-0'] || []).length, lost.length]) + ' «' + w.t.slice(0, 80) + '»');
        await offline(ctx, false);
        await ctx.close();
        site.set({ tear: null, wait: 0, lose: null });
      }
      site.set({ files: { '/sw.js': earlier }, stamp: '', maxAge: 0 });
      const ctx = await b.newContext(phone);
      const first = await firstVisit(ctx);
      const had = (await kept(first.p))['mborevi-rape-1'] || [];
      await first.p.close();
      check('a phone in the charge of the site\'s earlier worker, with a copy of every file', first.kept && had.length >= 30 && !had.includes('/sw-2'), had.length + ' copies');
      let n = 0;
      for (const [what, tear, least] of [['the runtime\'s files', /\/runtime\//, 2], ['the first boards', /\/project\//, 9], ['the boards of the games, the app open', GAMES, 15]]) {
        site.set({ files: {}, stamp: '\n'.repeat(++n), tear, wait: 200, lose: /\/sw\.js$/ });
        const v = await visit(ctx);
        let lost = [];
        for (let i = 0; i < 60 && lost.length < least; i++) {
          if (i) await v.p.waitForTimeout(500);
          const after = (await kept(v.p))['mborevi-rape-1'] || [];
          lost = had.filter((u) => !after.includes(u));
        }
        await offline(ctx, true);
        if (n < 2) {
          /* the page of that visit could not open the app: its button loads it again from the copies, with no
             connection at all; and a minute goes by before it does so again */
          const button = v.p.getByRole('button', { name: 'Probar de nuevo' });
          const t0 = await text(v.p);
          await button.click({ timeout: 5000 }).catch(() => {});
          let t1 = '';
          for (let i = 0; i < 40 && !/NOCHE|No hay conexión/.test(t1); i++) { await v.p.waitForTimeout(500); t1 = await text(v.p); }
          for (let i = 0; i < 40 && !/NOCHE/.test(t1); i++) { await v.p.waitForTimeout(500); t1 = await text(v.p); }
          check('in that visit «Probar de nuevo» opens the app without a connection: what broke off is put back as the page loads', /No se pudo abrir la app/.test(t0) && /NOCHE 3 DE 3/.test(t1), t0.slice(0, 60) + ' → ' + t1.slice(0, 80));
        }
        await v.p.close();
        const w = await visit(ctx), whole = await w.p.evaluate(() => Promise.all(Object.keys(window.__tpFiles).map((f) => fetch(f).then((r) => r.ok, () => false)))
          .then((all) => all.filter(Boolean).length + ' of ' + all.length)).catch((e) => String(e).slice(0, 60));
        check('a visit after a deploy that breaks off at ' + what + ' (' + least + ' copies lost, or more): the app opens without a connection, and has every file',
          /NOCHE 3 DE 3/.test(w.t) && lost.length >= least && /^(\d+) of \1$/.test(whole) && (n < 3 || /NOCHE 3 DE 3/.test(v.t)), lost.length + ' lost, «' + v.t.slice(0, 40) + '» | ' + w.t.slice(0, 60) + ' | ' + whole + ' files');
        await w.p.close();
        await offline(ctx, false);
      }
      site.set({ tear: null, wait: 0, lose: null });
      const v = await visit(ctx);
      await changed(v.p);
      let now = {};
      for (let i = 0; i < 60 && !(Object.keys(now).length === 1 && now['mborevi-rape-1'].includes('/sw-2')); i++) { await v.p.waitForTimeout(500); now = await kept(v.p); }
      const all = now['mborevi-rape-1'] || [], missing = had.filter((u) => !all.includes(u));
      check('a whole visit brings today\'s worker: the copies set aside are gone, its mark is there, and no file is without a copy', /NOCHE 3 DE 3/.test(v.t) && Object.keys(now).join() === 'mborevi-rape-1' && all.includes('/sw-2') && !missing.length,
        Object.keys(now).join(', ') + ' | missing: ' + (missing.join(', ') || 'none'));
      await v.p.close();
      /* from then on a visit sets nothing aside, and one that breaks off loses nothing */
      site.set({ stamp: '\n'.repeat(++n), tear: /\/(runtime|project)\// });
      const x = await visit(ctx), left = await kept(x.p);
      await x.p.close();
      await offline(ctx, true);
      const y = await visit(ctx);
      check('and a visit that breaks off after that sets nothing aside, loses nothing, and leaves an app that opens', /NOCHE 3 DE 3/.test(y.t) && Object.keys(left).join() === 'mborevi-rape-1' && !had.some((u) => !left['mborevi-rape-1'].includes(u)), Object.keys(left).join(', ') + ' | ' + y.t.slice(0, 60));
      await ctx.close();
    } finally { await site.close(); }
  }

  // 67. a window shorter than the drawing: its empty edges are cut (36 px at the top, 20 at the bottom), and what is
  // cut never scrolls, whatever the browser brings into sight by itself (a focus, its own search, scrollIntoView): the
  // screen would stay pushed up, and no finger could bring it back. In a browser that cannot say so (before 2022:
  // overflow: clip) the page puts it back at once. On a phone whose owner asks for larger letters a game's title is
  // whole there, and a game that needs more than the drawing's height (the four lines of a song on their card, a tongue
  // twister) is drawn as tall as its lowest button asks, so that a child can go on. And a game that says how short it
  // can be (data-need) is drawn so, larger than the path in the same window, which has its own size again once the game
  // is left (87 and 88 look at the letters made larger with a game open, and beside the drawing)
  if (want(67)) {
    for (const clip of [true, false]) {
      const ctx = await b.newContext({ ...phone, viewport: { width: 360, height: 560 }, serviceWorkers: clip ? 'allow' : 'block' }), p = await ctx.newPage(), moved = [];
      if (!clip) {
        await p.addInitScript(() => { const was = CSS.supports.bind(CSS); CSS.supports = (...a) => (/clip/.test(a.join(' ')) ? false : was(...a)); });
        await p.route(/\/(index\.html)?(\?.*)?$/, async (route) => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()).replace(/overflow: clip( !important)?;/g, '') }); });
      }
      await seeded(p, `return Object.assign(C.sample('g3', 'L2', 9), { home: 'g3' });`);
      const go = async (js) => { await p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(500); };
      /* everything that can be cut asked into sight, one thing after another, and the box itself moved */
      const push = async (where) => {
        const at = await p.evaluate(async () => {
          const box = document.getElementById('box'), fr = document.getElementById('frame'), root = fr.querySelector('[data-need]') || fr.firstElementChild;
          for (const e of [...fr.querySelectorAll('a, button, h1, div[role="status"]')]) e.scrollIntoView({ block: 'nearest' });
          box.scrollTop = 30; root.scrollTop = 60;
          await new Promise((ok) => setTimeout(ok, 120));
          return [box.scrollTop, root.scrollTop, getComputedStyle(root).overflowY];
        });
        if (at[0] || at[1] || at[2] !== (clip ? 'clip' : 'hidden')) moved.push(where + ' ' + at.join(', '));
      };
      await push('the path');
      await go("app.act.open('g3u01n1', 'pick');"); await push('a game');
      await go("app.act.go('Grownups');"); await p.evaluate(() => { [...document.querySelectorAll('#frame button')].pop().focus(); }); await go("app.act.go('Main');"); await push('the path, from the grown-ups\' screen');
      check(clip ? 'in a short window what is cut of the drawing never scrolls, whatever is brought into sight' : '…in a browser that cannot say so, it is put back at once', !moved.length, moved.join(' | '));
      if (clip) {
        /* the drawing's top and foot against the window's, with the phone's letters as they are and 1.3 times larger */
        const cut = () => p.evaluate(() => { const f = document.getElementById('frame').getBoundingClientRect(), x = document.getElementById('box').getBoundingClientRect(), s = f.width / 390, h1 = document.querySelector('#frame h1'), g = document.createRange(); g.selectNodeContents(h1);
          return { top: Math.round((x.top - f.top) / s), foot: Math.round((f.bottom - x.bottom) / s), title: Math.round((g.getBoundingClientRect().top - x.top) / s), high: Math.round(x.height), window: innerHeight }; });
        /* the size of each screen against its own need: the path, the fireflies, the path again, a talk */
        const size = () => p.evaluate(() => { const e = document.querySelector('#frame [data-need]'); return [Math.round(document.getElementById('frame').getBoundingClientRect().width / 390 * 1000) / 1000, e ? +e.getAttribute('data-need') : 844, innerHeight]; });
        const sizes = [await size()];
        for (const js of ["app.act.open('g3u03n1', 'jars');", "app.act.go('Main');", "app.act.open('g3u01n1', 'pick');"]) { await go(js); sizes.push(await size()); }
        check('…a game is drawn as large as its board can be, the path at its own size before and after', sizes[1][1] < 844 && sizes[3][1] < 844 && sizes[2][1] === 844 && sizes.every(([s, need, h]) => Math.abs(s - h / (need - 56)) < 0.003), JSON.stringify(sizes));
        await go("app.act.open('g3u02n1', 'tale');"); const plain = await cut();
        await p.evaluate(() => { document.getElementById('letter').style.fontSize = '130px'; window.dispatchEvent(new Event('resize')); }); await larger(p, 1.3); await p.waitForTimeout(150);
        const large = await cut();
        check('…its empty edges are cut, with larger letters too, and the title is whole', [plain, large].every((x) => x.top === 36 && x.foot === 20 && x.title >= 0 && x.high <= x.window), JSON.stringify([plain, large]));
        /* the button that goes on, each time something new is on the board, until the last thing, in a small phone's
           window; in one shorter still, where the drawing would be under its smallest size, the page scrolls to it.
           And the path after it */
        const button = () => p.evaluate(() => { const e = [...document.querySelectorAll('#frame a, #frame button')].find((x) => /Upéi/.test(x.textContent)), r = e && e.getBoundingClientRect(); return !!r && r.height > 20 && r.top >= 0 && r.bottom <= innerHeight; });
        const lost = []; let tallest = 0, seen = 0;
        await p.setViewportSize({ width: 360, height: 640 });
        for (const [id, game, steps] of [['g2u06n3', 'meet', 5], ['g2u06n2', 'twister', 1]]) {
          await go(`app.act.go('Tonight'); setTimeout(() => app.act.open('${id}', '${game}'), 450);`); await p.waitForTimeout(700);
          for (let k = 0; k < steps; k++) {
            await larger(p, 1.3); await p.evaluate(() => { document.querySelector('#frame h1').appendChild(document.createTextNode('')); }); await p.waitForTimeout(150);
            tallest = Math.max(tallest, await p.evaluate(() => document.querySelector('#frame [data-need]').offsetHeight)); seen++;
            if (!(await button())) lost.push(game + ' ' + (k + 1));
            if (k === 4) {
              await p.setViewportSize({ width: 360, height: 560 }); await p.waitForTimeout(150);
              await p.evaluate(() => window.scrollTo(0, 9999)); if (!(await button())) lost.push(game + ' ' + (k + 1) + ', the page scrolled');
              await p.evaluate(() => window.scrollTo(0, 0)); await p.setViewportSize({ width: 360, height: 640 });
            }
            if (k < steps - 1) await upei(p);
          }
        }
        await go("app.act.go('Main');"); const after = await p.evaluate(() => document.getElementById('frame').offsetHeight);
        check('…a game whose lines need more than the drawing\'s height is drawn so tall that the button to go on is always there', !lost.length && seen === 6 && tallest > 900 && after === 844, JSON.stringify([lost, seen, tallest, after]));
      }
      await ctx.close();
    }
  }

  // 68. the note beside the app on a phone held sideways stands beside the games too, which are drawn a little larger
  // than the path (each says how short it can be): at half their size nobody reads them. So on the largest phones,
  // where some games are drawn at more than six tenths: it does not come and go from one to the next. And it can be
  // read beside every kind of screen: a tale's and the grown-ups' are cream, as the note is beside the others
  if (want(68)) {
    const seen = [];
    for (const [w, h] of [[844, 390], [932, 380], [800, 360], [956, 440]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }), p = await ctx.newPage();
      await seeded(p, `return Object.assign(C.sample('g3', 'L1', 9), { home: 'g3' });`);
      const look = (at) => p.evaluate((at) => ({ at, s: +(document.getElementById('box').getBoundingClientRect().width / 390).toFixed(2), note: !document.getElementById('turn').hidden }), at);
      seen.push(await look(w + 'x' + h + ' the path'));
      for (const [id, game] of [['g3u01n1', 'read'], ['g3u02n1', 'tale'], ['g3u02n1', 'order'], ['g3u01n1', 'say'], ['g1u01n1', 'yesno']]) {
        await p.evaluate(`((app) => { app.setState({ cur: '${id}', game: '${game}', screen: window.tpCourse.screenOf('${game}', window.tpCourse.session('${id}')), walk: null, warmed: '${id}' }); })(${APPSTATE.replace('return s.state;', 'return s;')})`);
        await p.waitForTimeout(250); seen.push(await look(w + 'x' + h + ' ' + game));
      }
      await ctx.close();
    }
    {
      const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }), p = await ctx.newPage(), ink = [];
      await seeded(p, `return Object.assign(C.sample('g3', 'L1', 9), { home: 'g3' });`);
      for (const [name, js] of [['the path', ''], ['a game', "app.setState({ cur: 'g3u01n1', game: 'pick', screen: 'Pick', walk: null, warmed: 'g3u01n1' });"], ['a tale', "app.setState({ cur: 'g3u02n1', game: 'tale', screen: 'Story', walk: null, warmed: 'g3u02n1' });"],
        ['a story to make', "app.setState({ cur: 'g3u02n3', game: 'make', screen: 'Make', walk: null, warmed: 'g3u02n3' });"], ['the grown-ups', "app.act.go('Grownups');"], ['the words', "app.act.go('Words');"], ['the path again', "app.act.go('Main');"]]) {
        if (js) { await p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(400); }
        /* the note's words, the part that says «tocá acá» and the lines of its drawing, against the ground they are on
           */
        const least = await p.evaluate(async (png) => {
          const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode();
          const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0);
          const t = document.getElementById('turn'), r = t.getBoundingClientRect(), of = (x) => x.match(/[\d.]+/g).slice(0, 3).map(Number);
          const light = (x) => { const [a, b, d] = x.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a + 0.7152 * b + 0.0722 * d; };
          const at = light([...g.getImageData(Math.round(r.left) - 3, Math.round((r.top + r.bottom) / 2), 1, 1).data]), inks = [getComputedStyle(t).color, getComputedStyle(t.querySelector('b')).color, ...[...t.querySelectorAll('rect, path')].map((x) => getComputedStyle(x).stroke)];
          return Math.min(...inks.map((x) => { const l = light(of(x)); return (Math.max(l, at) + 0.05) / (Math.min(l, at) + 0.05); }));
        }, (await p.screenshot()).toString('base64'));
        ink.push([name, Math.round(least * 10) / 10]);
      }
      check('…and it can be read there, beside a cream screen too', ink.length === 7 && ink.every((x) => x[1] >= 4.5), ink.map((x) => x.join(' ')).join(', '));
      await ctx.close();
    }
    check('a phone held sideways: the note stands beside the path and beside every game', seen.length === 24 && seen.every((x) => x.note && x.s < 0.7), seen.map((x) => x.at + ' ' + x.s + (x.note ? '' : ' without it')).join(', '));
  }

  // 69. the grown-ups' screen on paper: every unit, to play or in preparation, and all in dark ink; no button but those.
  // Its button for the home screen: once the browser has put the app there the line says so, and the focus is on it. And
  // on the first screen Mborevi'i, awake, is a button that a keyboard reaches: he says hello again
  if (want(69)) {
    const ctx = await b.newContext({ ...phone, userAgent: 'Mozilla/5.0 (Linux; Android 12; moto e20) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36' }), p = await ctx.newPage();
    await seeded(p, `return Object.assign(C.sample('g3', 'L2', 12), { home: 'g3' });`);
    const go = async (js) => { await p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(500); };
    await go("app.act.go('Grownups');");
    await p.emulateMedia({ media: 'print' });
    const paper = await p.evaluate(() => {
      const fr = document.getElementById('frame'), C = window.tpCourse, on = (e) => e.getClientRects().length > 0;
      const part = [...fr.querySelectorAll('section')].find((x) => /LAS UNIDADES/.test(x.textContent)), text = part.innerText.replace(/\s+/g, ' '), pale = [], w = document.createTreeWalker(fr, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const e = w.currentNode.parentElement; if (w.currentNode.data.trim() && !e.closest('svg') && on(e)) { const c = getComputedStyle(e).color.match(/\d+/g).map(Number); if (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] > 130) pale.push(w.currentNode.data.trim().slice(0, 30)); } }
      return { units: C.units('g3').length, there: C.units('g3').filter((u) => text.indexOf(C.norm(u.gn)) >= 0).length, others: [...fr.querySelectorAll('button')].filter((e) => on(e) && !e.hasAttribute('data-print')).map((e) => e.textContent.trim().slice(0, 30)), pale };
    });
    /* and nothing of a list is left out: no part keeps the window's height, and the page goes on to its last line */
    const whole = () => p.evaluate(() => { const fr = document.getElementById('frame'), end = [...fr.querySelectorAll('section')].pop().getBoundingClientRect().bottom + scrollY, page = document.documentElement.scrollHeight;
      return { page, end: Math.round(end), window: innerHeight, cut: [...fr.querySelectorAll('*')].filter((e) => !(e instanceof SVGElement) && getComputedStyle(e).overflowY !== 'visible' && e.clientHeight && e.scrollHeight > e.clientHeight + 2).map((e) => e.clientHeight + ' of ' + e.scrollHeight) }; });
    const long = [await whole()];
    await go("app.act.go('Words');"); long.push(await whole());
    await go("app.act.go('Grownups');");
    await p.emulateMedia({ media: null });
    check('…and so has «Palabras para practicar» all its words: neither is cut at the height of the window', long.every((x) => x.end > x.window && x.page >= x.end - 1 && !x.cut.length), JSON.stringify(long));
    check('the grown-ups\' screen on paper has every unit, in dark ink, and no other button', paper.units === 6 && paper.there === 6 && !paper.others.length && !paper.pale.length, JSON.stringify(paper));
    /* the browser's offer, and what it does once they have said yes (stand-ins) */
    const part = () => p.evaluate(() => { const x = [...document.querySelectorAll('#frame section')].find((e) => /PARA TENERLA A MANO/.test(e.textContent)), a = document.activeElement; return { says: x.innerText.replace(/\s+/g, ' ').replace('PARA TENERLA A MANO ', ''), button: !!x.querySelector('button'), on: x.contains(a) && a.getAttribute('role') === 'status' }; });
    await p.evaluate(() => { window.__asked = 0; window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt: () => { window.__asked++; return Promise.resolve(); } })); });
    await go("app.act.go('Main');"); await go("app.act.go('Grownups');");
    const offered = await part();
    if (offered.button) { await p.getByRole('button', { name: 'Ponerla en la pantalla de inicio' }).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300); }
    const asked = await part();
    await p.evaluate(() => window.dispatchEvent(new Event('appinstalled'))); await p.waitForTimeout(300);
    const there = await part();
    check('the button that puts the app on the home screen: asked once, the focus stays in its part, and once it is there the line says so',
      offered.button && !asked.button && asked.on && /menú/.test(asked.says) && (await p.evaluate(() => window.__asked)) === 1 && there.on && !there.button && there.says === 'Listo: ya está en la pantalla de inicio. Abrila desde su ícono.', JSON.stringify([offered, asked, there]));
    const p2 = await ctx.newPage();
    await p2.goto(SITE, { waitUntil: 'networkidle' }); await p2.evaluate(() => localStorage.clear()); await p2.reload({ waitUntil: 'networkidle' }); await p2.waitForTimeout(600);
    await p2.evaluate(() => { const S = window.tpSound, was = S.play; window.__said = []; S.play = function (k) { window.__said.push(k); return was.apply(S, arguments); }; });
    const names = () => p2.evaluate(() => [...document.querySelectorAll('#frame a, #frame button')].map((e) => e.getAttribute('aria-label') || e.textContent.trim()));
    const asleep = await names();
    await p2.getByRole('link', { name: /Epáy/ }).focus(); await p2.keyboard.press('Enter'); await p2.waitForTimeout(1500);
    const him = p2.getByRole('button', { name: "Mborevi'i: que salude otra vez" });
    let steps = 0; for (; steps < 6 && !(await him.evaluate((e) => document.activeElement === e)); steps++) await p2.keyboard.press(steps < 3 ? 'Tab' : 'Shift+Tab');
    await p2.keyboard.press('Enter'); await p2.waitForTimeout(400);
    const said = await p2.evaluate(() => window.__said);
    check('on the first screen Mborevi\'i, once awake, is a button that the keyboard reaches and that says hello again', !asleep.some((x) => /otra vez/.test(x)) && steps < 6 && said.length === 2 && said[0] === said[1], JSON.stringify([asleep, steps, said]));
    await ctx.close();
  }

  // 70. a grade whose voice file fails (no connection, on a grade never loaded): the word is written and its speaker
  //     crossed out, as with the voice off, and the path tells the grown-ups why; none of it while the file is only
  //     slow, and all of it goes by itself once the phone is online and the file comes: then the word plays
  if (want(70)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    const FILE = '**/project/tp-sound-pre.js*', SAYS = 'Falta la voz de Preescolar: abrilo una vez con internet.';
    const open = (code) => p.evaluate(`((app) => { app.act.${code}; })(${APPSTATE.replace('return s.state;', 'return s;')})`);
    /* the listening game's speaker: its name, whether it is crossed out, and the word written in the bubble */
    const speaker = () => p.evaluate(() => {
      const e = [...document.querySelectorAll('#frame button')].find((x) => /^(Escuchar la palabra|Sin voz todavía)/.test(x.getAttribute('aria-label') || ''));
      if (!e) return null;
      const said = [...document.querySelectorAll('#frame [lang="gn"]')].filter((x) => window.tpCourse.unitWords('pre', 1).some((w) => window.tpCourse.norm(w.gn) === x.textContent.trim()) && x.getClientRects().length);
      return { name: e.getAttribute('aria-label'), crossed: [...e.querySelectorAll('path')].pop().getAttribute('opacity') === '1', word: said.map((x) => x.textContent.trim()).join() };
    });
    let asks = 0, slow = [], fails = false;
    await seeded(p, `return Object.assign(C.sample('pre', 'L2', 3), { home: 'pre' });`);
    await p.route(FILE, (route) => { asks++; if (fails) route.abort(); else slow.push(route); });
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(2500);
    const path0 = await frameText(p);
    await open("open('preu01n1', 'pick')"); await p.waitForTimeout(2000);
    const game0 = await speaker();
    check('a voice file that is only slow: the path says nothing of it, and the speaker is not crossed out',
      asks >= 1 && !/la voz de/i.test(path0) && /NOCHE|ESTRELLA GRANDE/.test(path0) && game0 && /^Escuchar/.test(game0.name) && !game0.crossed, JSON.stringify([asks, game0]));
    fails = true; slow.splice(0).forEach((r) => r.abort().catch(() => {}));
    await p.waitForTimeout(1200);
    const game1 = await speaker(); await p.waitForTimeout(5000);
    const game2 = await speaker(), n = asks;
    await open("go('Main')"); await p.waitForTimeout(600);
    const path1 = await frameText(p);
    await open('save({ voice: false })'); await p.waitForTimeout(300);
    const mute = await frameText(p); await open('save({ voice: true })'); await p.waitForTimeout(300);
    check('a voice file that failed: the speaker is crossed out, the word stays written, and the path tells the grown-ups why (not with the voice off, which it says)',
      game1 && /^Sin voz todavía/.test(game1.name) && game1.crossed && !!game1.word && game2.word === game1.word && path1.includes(SAYS) && !/la voz de/i.test(mute) && /Voz apagada/.test(mute), JSON.stringify([game1, game2, path1.includes(SAYS), mute.slice(0, 60)]));
    check('and the file is not asked for over and over', n <= asks && n - 1 <= 4, `${n} asks in the 6 s after the failure`);
    fails = false; await p.unroute(FILE);
    await ctx.setOffline(true); await p.waitForTimeout(300); await ctx.setOffline(false);
    let path2 = SAYS;
    for (let i = 0; i < 40 && path2.includes(SAYS); i++) { await p.waitForTimeout(250); path2 = await frameText(p); }
    await p.evaluate(() => { window.__played = []; const S = window.tpSound, was = S.play; S.play = function (k) { const ok = was.apply(S, arguments); window.__played.push([k, ok]); return ok; }; });
    await open("open('preu01n1', 'pick')"); await p.waitForTimeout(1500);
    const game3 = await speaker(), heard = await p.evaluate(() => window.__played.filter((x) => x[1] && /^w:/.test(x[0])).length);
    check('once the phone is online the file comes by itself: the line goes, the speaker is whole again and the word plays',
      !path2.includes(SAYS) && /NOCHE|ESTRELLA GRANDE/.test(path2) && game3 && /^Escuchar/.test(game3.name) && !game3.crossed && heard >= 1, JSON.stringify([game3, heard]));
    await ctx.close();
  }

  // 71. where nothing can be kept (site data blocked) the family is told before the first night, by a line over the
  //     last start screen's key, and on the path by a chip under the grown-ups' icon, a second handle of their gate as
  //     «Voz apagada» is: a tap says to hold it, a hold fills the chip's own ring and opens their screen. With the
  //     voice off too, one chip says both. Its words stand inside it and it covers nothing, on small phones too; where
  //     the progress is kept, neither shows
  if (want(71)) {
    const SIZES = [[320, 640], [360, 560], [360, 640], [390, 844]], LINE = /^Lo que se juegue acá no se guarda: al cerrar la app, se pierde\. En el camino, «Para.grandes» dice qué hacer\.$/;
    const start = async (blocked, w, h) => {
      const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h } });
      if (blocked) await ctx.addInitScript(() => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Access is denied for this document.', 'SecurityError'); } }));
      const p = await ctx.newPage();
      await p.goto(SITE, { waitUntil: 'networkidle' });
      await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500);
      await clickName(p, 'link', /Jaha, vamos/); await clickName(p, 'button', /^1\.º grado/); await clickName(p, 'link', /Elegir 1\.º grado/);
      await clickName(p, 'button', /^Más castellano/); await clickName(p, 'link', /¡Vamos!/);
      return [ctx, p];
    };
    const line = (p) => p.evaluate((re) => {
      const e = [...document.querySelectorAll('#frame div')].find((d) => !d.childElementCount && new RegExp(re).test(d.textContent.trim()));
      if (!e) return null;
      const r = e.getBoundingClientRect(), k = [...document.querySelectorAll('#frame a[href]')].pop().getBoundingClientRect();
      return { seen: r.top >= 0 && r.bottom <= k.top && k.bottom <= innerHeight && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === e, px: +(parseFloat(getComputedStyle(e).fontSize) * document.getElementById('box').getBoundingClientRect().width / 390).toFixed(1) };
    }, LINE.source);
    /* the chip as drawn, in the drawing's px: its tap area, its words inside its pill, and what else its pill meets */
    const chip = (p) => p.evaluate(() => {
      const a = [...document.querySelectorAll('#frame a[data-ring="chip"]')];
      if (!a.length) return null;
      const s = document.getElementById('box').getBoundingClientRect().width / 390, pill = a[0].lastElementChild, q = pill.getBoundingClientRect(), t = a[0].getBoundingClientRect();
      const boxes = (root) => {
        const out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), rg = document.createRange(); let n;
        while ((n = w.nextNode())) if (n.data.trim()) { rg.selectNodeContents(n); [...rg.getClientRects()].filter((r) => r.width > 1).forEach((r) => out.push([n.data.trim(), r])); }
        return out;
      };
      const meets = (r) => Math.min(r.right, q.right) - Math.max(r.left, q.left) > 0.5 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 0.5;
      const words = boxes(pill), others = boxes(document.getElementById('frame')).filter(([x, r]) => !pill.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) || meets(r)).filter(([x]) => !words.some((w) => w[0] === x));
      const near = [...document.querySelectorAll('#frame a, #frame button')].filter((e) => e !== a[0]).map((e) => [e.getAttribute('aria-label') || e.textContent.trim(), e.getBoundingClientRect()]);
      return { n: a.length, name: a[0].getAttribute('aria-label'), says: pill.innerText.replace(/\s+/g, ' ').trim(), tap: [t.width, t.height].map((x) => Math.round(x / s)),
        out: words.filter(([, r]) => r.left < q.left + 2 || r.right > q.right - 2 || r.top < q.top - 0.5 || r.bottom > q.bottom + 0.5).map((x) => x[0]),
        meets: others.concat(near).filter(([, r]) => meets(r)).map(([x]) => x.slice(0, 30)), front: pill.contains(document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)) };
    });
    const good = (c, says, name) => !!c && c.n === 1 && c.says === says && name.test(c.name) && c.tap[0] >= 64 && c.tap[1] >= 64 && !c.out.length && !c.meets.length && c.front;
    const NAME = /^No se guarda lo jugado: mantené apretado para abrir Para grandes y ver qué hacer$/, BOTH = /^Voz apagada, y no se guarda lo jugado: mantené apretado para abrir Para grandes$/;
    const voice = async (p, on) => { await p.evaluate(`((app) => { app.act.save({ voice: ${on} }); })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(300); };
    const lines = [], drawn = [];
    let ctx = null, p = null;
    for (const [w, h] of SIZES) {
      if (ctx) await ctx.close();
      [ctx, p] = await start(true, w, h);
      lines.push([w + 'x' + h, await line(p)]);
      await clickName(p, 'link', /A caminar/);
      for (const on of [false, true]) {
        await voice(p, on);
        const c = await chip(p);
        if (!good(c, on ? 'No se guarda lo jugado' : 'Voz apagada No se guarda', on ? NAME : BOTH)) drawn.push([w + 'x' + h, on, c]);
      }
    }
    check('nothing can be kept: the last start screen says so over its key, in the window on small phones too', lines.every(([, l]) => l && l.seen && l.px >= 11), JSON.stringify(lines));
    check('…and so does the path\'s chip, with «Voz apagada» in it when the voice is off: its words inside it, 64 px to hold, over nothing else', !drawn.length, drawn.length ? JSON.stringify(drawn) : lines.map((x) => x[0]).join(', '));
    const HANDLE = '#frame a[aria-label^="No se guarda"]', at = () => p.evaluate(() => { const x = document.querySelector('#frame a[data-ring="chip"] svg[width="142"] path'), cs = getComputedStyle(x); return [Math.round(parseFloat(cs.strokeDashoffset)), cs.opacity]; });
    await p.locator(HANDLE).click(); await p.waitForTimeout(400);
    const tap = [(await appState(p)).screen, /Mantené apretado/.test(await frameText(p))];
    await p.waitForTimeout(2800);
    const idle = await at();
    const r = await p.locator(HANDLE).boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(350);
    const part = await at(); await p.waitForTimeout(1300);
    const full = await at(); await p.mouse.up(); await p.waitForTimeout(700);
    const st = await appState(p), t = await frameText(p), says = await opensAt(p, 'LO JUGADO');
    check('…a tap on it says to hold it, and a hold fills its ring and opens the grown-ups\' screen where it says what to do', tap[0] === 'Main' && tap[1] && idle[1] === '0' && part[1] === '1' && part[0] > 0 && part[0] < idle[0] && full[0] === 0 && st.screen === 'Grownups' && /En este navegador no se puede guardar lo jugado: al cerrar la app, se pierde\. Para que se guarde/.test(t) && says.part && says.on === 'LO JUGADO',
      JSON.stringify([tap, idle, part, full, st.screen, says]));
    await ctx.close();
    const [ctx2, p2] = await start(false, 390, 844);
    const kept0 = await line(p2);
    await clickName(p2, 'link', /A caminar/);
    check('where the progress is kept neither shows', kept0 === null && (await chip(p2)) === null && (await appState(p2)).screen === 'Main', JSON.stringify([kept0, await chip(p2)]));
    await ctx2.close();
  }

  // 72. what the first screen and «Para grandes» say of the connection is measured: «La primera vez baja de 1 a 3
  //     megas. Después anda sin internet; cada grado pide internet una vez, para su voz.» A first visit in each grade
  //     that can be played, its voice and the worker's copies in it, downloads that (to the nearest megabyte, the text
  //     files compressed as the public site sends them), no file twice and no other grade's voice; with no connection
  //     from then on, the app opens with that grade's voice. When new clips take a visit past it, both sentences
  //     change, and this check with them
  if (want(72)) {
    const site = await pagesLike(), { START, copied, visit, offline, words } = visits(site), APP = APPSTATE.replace('return s.state;', 'return s;');
    const TEXT = /\.(html|js|css|json|webmanifest)$/, WHERE = [/La primera vez baja de.1.a.3.megas\. Después anda sin internet; cada grado pide internet una vez, para su voz\./, /Después de abrirla una vez con internet, la app anda sin internet, si en el teléfono queda lugar\. Cada grado pide internet una vez, para su voz\. La primera vez baja de.1.a.3.megas\./];
    const rows = [], said = [];
    let grades = [['pre', 'Preescolar']];
    try {
      for (let i = 0; i < grades.length; i++) {
        const sent = {};
        site.set({ sent: (u, body) => { (sent[u] = sent[u] || []).push(TEXT.test(u) ? zlib.gzipSync(body, { level: 6 }).length : body.length); } });
        const ctx = await b.newContext(phone), { p } = await visit(ctx);
        if (!i) { grades = await p.evaluate(() => window.tpCourse.grades().filter((g) => g.ready).map((g) => [g.code, g.label])); said.push(WHERE[0].test(await frameText(p))); }
        await p.evaluate(`((app) => { app.act.save({ grade: '${grades[i][0]}', home: '${grades[i][0]}', track: 'L2', started: true }); app.act.go('Main'); })(${APP})`);
        const voice = await words(p), all = await copied(p);
        if (!i) { await holdGrownups(p); said.push(WHERE[1].test(await frameText(p))); }
        site.set({ sent: null });
        await offline(ctx, true);
        const again = await visit(ctx), still = await words(again.p);
        await offline(ctx, false);
        const mb = Object.values(sent).flat().reduce((a, x) => a + x, 0) / 1048576;
        const files = Object.keys(sent), other = files.filter((u) => /tp-sound-(?!ui)/.test(u) && !u.endsWith('-' + grades[i][0] + '.js'));
        rows.push({ name: grades[i][1], mb: +mb.toFixed(2), files: files.length, extra: files.filter((u) => sent[u].length > 1).concat(other), voice, still, opens: all && again.t.indexOf(grades[i][1]) === 0 });
        await ctx.close();
      }
    } finally { await site.close(); }
    check('«de 1 a 3 megas» is what a first visit downloads, in every grade, no file twice and no other grade\'s voice', rows.length > 3 && rows.every((r) => [1, 2, 3].includes(Math.round(r.mb)) && !r.extra.length), rows.map((r) => `${r.name} ${r.mb} MB in ${r.files} files${r.extra.length ? ', twice or not its own: ' + r.extra.join(' ') : ''}`).join('; '));
    check('…after which the app opens in that grade, with its voice, without a connection', rows.every((r) => r.voice > 0 && r.still === r.voice && r.opens), rows.map((r) => `${r.name} ${r.voice} words with voice, then ${r.still}${r.opens ? '' : ', not open'}`).join('; '));
    check('…and the first screen and «Para grandes» say both', said.length === 2 && said.every(Boolean), JSON.stringify(said));
  }

  // 73. the browser asked to keep the site's data when the phone runs short of space (navigator.storage.persist): in a
  //     tab from the first star on, once a visit, and only in a browser made on Chromium, which answers by itself:
  //     another one might put a question to the child. Opened from the home screen, any browser is asked as the app
  //     starts. (The answer is simulated: a phone's own depends on how much the site is used)
  if (want(73)) {
    const seen = {};
    for (const [name, o] of [['Chromium', {}], ['Chromium, kept already', { yes: true }], ['another browser', { other: true }], ['another, from the icon', { other: true, icon: true }]]) {
      const ctx = await b.newContext(phone);
      await ctx.addInitScript((o) => {
        window.__asked = 0;
        navigator.storage.persisted = () => Promise.resolve(!!o.yes);
        navigator.storage.persist = () => { window.__asked++; return Promise.resolve(false); };
        if (o.other) Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => undefined, configurable: true });
        if (o.icon) Object.defineProperty(Navigator.prototype, 'standalone', { get: () => true, configurable: true });
      }, o);
      const p = await ctx.newPage(), n = async () => { await p.waitForTimeout(700); return p.evaluate(() => window.__asked); };
      const app = (js) => p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`);
      /* back on the path, then tonight's next game played: a star, on another screen */
      const star = async () => { await app("app.act.go('Main')"); await p.waitForTimeout(300); await app("const C = window.tpCourse, s = C.tonight(app.state, 'g1'); app.act.finish(C.gamesFor(s, 'L2').filter((k) => !(app.state.done[s.id] || {})[k])[0]);"); };
      await p.goto(SITE, { waitUntil: 'networkidle' });
      const first = await n();
      await p.evaluate(() => { const C = window.tpCourse; C.store(C.sample('g1', 'L2', 0)); });
      await p.reload({ waitUntil: 'networkidle' });
      const none = await n();
      await star(); const one = await n();
      await star(); const two = await n(), stars = await p.evaluate(`window.tpCourse.stars(${APPSTATE})`);
      await p.reload({ waitUntil: 'networkidle' });
      seen[name] = [first, none, one, two, await n(), stars].join(' ');
      await ctx.close();
    }
    check('the browser is asked to keep the progress from the first star on, once a visit, and only where it answers by itself', seen.Chromium === '0 0 1 1 1 2' && seen['Chromium, kept already'] === '0 0 0 0 0 2' && seen['another browser'] === '0 0 0 0 0 2', JSON.stringify(seen) + ' (asks: the first screen, the path with no star, one star, two, the next visit; stars)');
    check('…opened from the home screen, whatever the browser, as the app starts', seen['another, from the icon'] === '1 1 1 1 1 2', seen['another, from the icon']);
  }

  // 74. a phone whose owner asks for larger letters: with all the text 1.3 times larger, what the family reads has its
  //     place. On the first screen, asleep and awake, the title, the button and its lines stand one under the other
  //     below Mborevi'i, each line whole or not shown at all (at 1.15 times too, which leaves room for a part of the
  //     last one); the path's chip has its words inside it, clear of the grown-ups' name over it; the last start
  //     screen's line, where nothing can be kept, stands over its key and covers nothing; and a title longer than the
  //     screen takes a second line
  if (want(74)) {
    /* the first screen: what is wrong, and which of its lines it shows */
    const first = (p) => p.evaluate(`(() => { ${RULER}
      const bad = [], him = box(fr.querySelector('svg[aria-label^="Mborevi"]')), a = [...fr.querySelectorAll('a')].find((x) => /Epáy|Jaha/.test(x.getAttribute('aria-label') || '')), key = box(a), hello = fr.querySelector('[role="status"]');
      /* a line that gives its room up is alone in a box that hides what goes past it */
      const line = (name, re) => { const e = leaf(re), r = box(e), c = getComputedStyle(e.parentElement).overflowX === 'hidden' ? box(e.parentElement) : { l: 0, t: 0, r: 390, b: 844 }, whole = inside(r, c, -0.5, -0.5); if (!whole && r.l < c.r - 0.5 && r.t < c.b - 0.5) bad.push(name + ' cut'); return whole ? [name, r] : null; };
      const rows = [['him', him], ['title', box(fr.querySelector('h1'))], line('way', /^(El camino del tapir|¿No lo escuchaste)/), ['key', { t: key.t, b: key.b + 5 }], line('megas', /^La primera vez baja/), line('grades', /^Sigue los grados/)].filter(Boolean);
      rows.slice(1).forEach(([name, r], i) => { if (r.t < rows[i][1].b - 0.5) bad.push(name + ' over ' + rows[i][0]); });
      if (rows[rows.length - 1][1].b > 844) bad.push('past the end');
      if (lines(a).some((r) => !inside(r, key, 8, -5))) bad.push('words out of the key');
      if (hello && (lines(hello).some((r) => !inside(r, box(hello), 0, 0)) || !inside(box(hello), { l: 0, t: 0, r: 390, b: 844 }, 8, 8))) bad.push('words out of the bubble');
      return { bad, shown: rows.map((r) => r[0]).join(' ') }; })()`);
    /* the chip: its words inside its pill, a picture whole or not shown, and the pill, with the ring that a hold fills
       round it, under the grown-ups' name */
    const chip = (p) => p.evaluate(`(() => { ${RULER}
      const a = fr.querySelector('a[data-ring="chip"]'); if (!a) return { bad: ['no chip'] };
      const pill = a.lastElementChild, q = box(pill), bad = [], name = [...fr.querySelectorAll('div, span')].filter((e) => !e.childElementCount && e.textContent.trim() === 'Para grandes').pop();
      const words = [...pill.querySelectorAll('div')].filter((e) => !e.childElementCount && e.textContent.trim());
      if (words.some((e) => lines(e).some((r) => !inside(r, q, 4, -0.5)))) bad.push('words out of the pill');
      if (words.some((e) => { const c = box(e.parentElement), r = box(e); return !inside(r, { l: -1e3, r: 1e3, t: c.t, b: c.b }, 0, -0.5); })) bad.push('words cut');
      [...pill.querySelectorAll('svg')].filter((e) => getComputedStyle(e).position !== 'absolute').forEach((e) => { const r = box(e), c = box(e.parentElement.parentElement); if (r.t < c.b - 0.5 && !inside(r, c, -0.5, -0.5)) bad.push('a picture cut'); });
      if (Math.max(...lines(name).map((r) => r.b)) > Math.min(q.t, box([...pill.children].pop().querySelector('path')).t) + 0.5) bad.push('over «Para grandes»');
      return { bad, says: pill.innerText.replace(/\\s+/g, ' ').trim() }; })()`);
    /* the last start screen: the line between the figure's list, which scrolls, and the key, all in the window */
    const start = (p) => p.evaluate(`(() => { ${RULER}
      const e = leaf(/^Lo que se juegue acá no se guarda/), bad = []; if (!e) return { bad: ['no line'] };
      const list = [...fr.querySelectorAll('div')].find((x) => /auto|scroll/.test(getComputedStyle(x).overflowY)), key = [...fr.querySelectorAll('a[href]')].pop(), note = box(e.parentElement);
      if (note.t < box(list).b - 0.5) bad.push('over the list');
      if (note.b > box(key).t + 0.5) bad.push('over the key');
      if (lines(e).some((r) => !inside(r, note, 0, 0))) bad.push('words out of the note');
      if (key.getBoundingClientRect().bottom > innerHeight + 0.5) bad.push('the key past the window');
      return { bad, says: e.textContent.trim().slice(0, 40) }; })()`);
    /* a title: its words inside the screen, and what follows it under it */
    const title = (p) => p.evaluate(`(() => { ${RULER}
      const h = fr.querySelector('h1'), n = lines(h), next = box(h.parentElement.nextElementSibling), bad = [];
      if (n.some((r) => r.r > 390 - 8)) bad.push('past the screen');
      if (box(h).b > next.t + 0.5) bad.push('over what follows');
      return { bad, says: h.textContent.trim(), lines: new Set(n.map((r) => Math.round(r.t))).size }; })()`);
    const seen = { first: [], chip: [], start: [], title: [] };
    for (const [w, h] of [[320, 640], [360, 640], [390, 844]]) {
      const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h } }), p = await ctx.newPage();
      const app = (js) => p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`);
      const look = async (kind, read, by) => { await larger(p, by || 1.3); await p.waitForTimeout(100); seen[kind].push(Object.assign({ at: w + 'x' + h }, await read(p))); };
      await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
      await look('first', first, 1.15); await look('first', first);
      if (!await clickName(p, 'link', /Epáy/).then(() => true, () => false)) seen.first.push({ bad: ['its button is covered'] });
      await p.waitForTimeout(1000);
      await look('first', first, 1.15); await look('first', first);
      await p.evaluate(() => { const C = window.tpCourse, s = C.sample('g1', 'L2', 5); s.home = 'g1'; C.store(s); });
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(600);
      for (const [off, lost] of [[true, false], [false, true], [true, true]]) {
        await p.evaluate((no) => { window.tpCourse.cannotKeep = () => no; }, lost);
        await app(`app.act.save({ screen: 'Main', voice: ${!off} });`); await p.waitForTimeout(400);
        await look('chip', chip);
      }
      await app("app.act.save({ screen: 'Ready', started: false });"); await p.waitForTimeout(400);
      await look('start', start);
      await p.evaluate(() => { window.tpCourse.cannotKeep = () => false; });
      for (const js of ["app.act.save({ screen: 'Home', track: null });", "app.act.save({ screen: 'Words', track: 'L2', started: true });"]) { await app(js); await p.waitForTimeout(400); await look('title', title); }
      await ctx.close();
    }
    const wrong = (kind) => JSON.stringify(seen[kind].filter((x) => x.bad.length).length ? seen[kind].filter((x) => x.bad.length) : seen[kind].slice(0, 3).map((x) => x.shown || x.says));
    const right = (kind, n) => seen[kind].length === n && seen[kind].every((x) => !x.bad.length);
    check('with larger letters the first screen keeps its title, its button and its lines one under the other, each whole or not shown', right('first', 12), wrong('first'));
    check('…the path\'s chip has its words inside it, clear of the grown-ups\' name, whatever it says', right('chip', 9) && new Set(seen.chip.map((x) => x.says)).size === 3, wrong('chip'));
    check('…the last start screen\'s line, where nothing can be kept, stands over its key and covers nothing', right('start', 3), wrong('start'));
    check('…and the long titles of the two family screens take a second line, inside the screen', right('title', 6) && seen.title.every((x) => x.lines === 2), wrong('title'));
  }

  // 75. where what the families are told meets several children on one phone and a unit that stays open. The top of the
  //     path has room for all of it, the child's animal, the grown-ups' name and the signs («Voz apagada», «No se
  //     guarda…», one or both): nothing covers anything, in a small window and with letters 1.3 times larger. The words
  //     of the card's two buttons stay inside them then, in a unit a grown-up opened and on the path of a child sent to
  //     a lower grade. A first child in Preescolar is not asked the language of home, and no more is the second; that
  //     one's grown-up opens a unit, then looks at the words of another: Back leads to their screen and to the unit,
  //     open still, whose card says that the grade's voice could not come, and keeps the way back beside it
  if (want(75)) {
    /* where the words of a thing are: its lines from side to side, and as high as they are set */
    const TEXT = `${RULER} const text = (e) => { const n = lines(e), r = box(e); return { l: Math.min(...n.map((x) => x.l)), t: r.t, r: Math.max(...n.map((x) => x.r)), b: r.b }; };`;
    /* the top of the path as it is drawn: what covers what, or goes past the screen */
    const top = (p) => p.evaluate(`(() => { ${TEXT}
      const one = (q) => fr.querySelector(q), round = (e) => box(e.querySelector('div')), sign = one('a[data-ring="chip"]'), bad = [];
      const things = [['the grade', round(one('a[aria-label*="Abrí el cielo"]'))], ['the animal', round(one('button[aria-label^="Juega "]'))], ['the stars', box(one('[role="img"][aria-label*="strella"]'))], ['the icon', round(one('a[aria-label^="Para grandes"]'))],
        ['its name', text([...fr.querySelectorAll('div')].filter((e) => e.textContent.trim() === 'Para grandes').pop())]].concat([...one('[data-ring="head"]').children].map((e) => ['«' + e.textContent.trim() + '»', text(e)]), sign ? [['the sign', box(sign.lastElementChild)]] : []);
      things.forEach(([a, r], i) => {
        if (!inside(r, { l: 0, t: 0, r: 390, b: 844 }, 8, 8)) bad.push(a + ' past the screen');
        things.slice(0, i).forEach(([b, q]) => { if (r.l < q.r - 0.5 && q.l < r.r - 0.5 && r.t < q.b - 0.5 && q.t < r.b - 0.5) bad.push(a + ' over ' + b); });
      });
      return { bad, says: sign ? sign.innerText.replace(/\\s+/g, ' ').trim() : 'no sign' }; })()`);
    /* the card's buttons: the words of each inside it (its ends are round), and none over another */
    const buttons = (p) => p.evaluate(`(() => { ${TEXT}
      const all = [...fr.querySelectorAll('a[href]')].filter((e) => /^(Jaha!|Volver al camino)/.test(e.innerText.replace(/\\s+/g, ' ').trim())), bad = [], says = (e) => e.innerText.replace(/\\s+/g, ' ').trim();
      all.forEach((e, i) => {
        if ([...e.querySelectorAll('span, div')].some((x) => getComputedStyle(x).visibility !== 'hidden' && !inside(text(x), box(e), 8, 3))) bad.push('«' + says(e) + '» out of its button');
        if (i && box(all[i - 1]).r > box(e).l) bad.push('«' + says(e) + '» over the other');
      });
      return { bad, says: all.map(says).join(' + ') }; })()`);
    const seen = { top: [], buttons: [] };
    for (const [w, h] of [[320, 640], [360, 640], [390, 844]]) {
      const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h } }), p = await ctx.newPage();
      const act = async (...codes) => { for (const c of codes) { await p.evaluate(`((app) => { app.act.${c}; })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(400); } };
      const look = async (kind, read) => { for (const by of [1, 1.3]) { await larger(p, by); await p.waitForTimeout(100); seen[kind].push(Object.assign({ at: w + 'x' + h + ' x' + by }, await read(p))); } };
      await seeded(p, `return Object.assign(C.sample('g1', 'L2', 9), { home: 'g1' });`);
      await act("go('Grownups')", 'add()', "pick('mbarakaja', true)", "pick('jagua', false)", "startGrade('g1')", "go('Main')", "go('Players')", "play('mbarakaja')");
      for (const [voice, unkept] of [[true, false], [false, false], [true, true], [false, true]]) {
        await p.evaluate((no) => { window.tpCourse.cannotKeep = () => no; }, unkept);
        await act(`save({ voice: ${voice} })`); await look('top', top);
      }
      await p.evaluate(() => { window.tpCourse.cannotKeep = () => false; });
      await act('save({ voice: true })', "go('Grownups')", 'openUnit(5)'); await look('buttons', buttons);
      await act("save({ opened: null, home: 'g2', sent: 'g1' })"); await look('buttons', buttons);
      await ctx.close();
    }
    const wrong = (kind) => { const bad = seen[kind].filter((x) => x.bad.length); return JSON.stringify(bad.length ? bad.slice(0, 6) : [...new Set(seen[kind].map((x) => x.says))]); };
    const right = (kind, n, says) => seen[kind].length === n && seen[kind].every((x) => !x.bad.length) && new Set(seen[kind].map((x) => x.says)).size === says;
    check('on a phone that two children share, the top of the path has room for the animal and the signs, one or both, with larger letters too', right('top', 24, 4), wrong('top'));
    check('…and the card\'s two buttons keep their words inside them: a unit a grown-up opened, a child sent to a lower grade', right('buttons', 12, 2), wrong('buttons'));

    const ctx = await b.newContext({ ...routed, viewport: { width: 360, height: 640 } }), p = await ctx.newPage();
    p.setDefaultTimeout(8000);
    await p.route('**/project/tp-sound-pre.js*', (r) => r.abort());
    const asked = [], went = []; let langs = '', words = '', card = '', pet = '';
    const place = async () => { const st = await appState(p); return st.screen + ' ' + await p.evaluate(() => document.querySelector('#frame h1').textContent.trim()); };
    const begin = async () => { await clickName(p, 'button', /^Preescolar/); await clickName(p, 'link', /Elegir Preescolar/); asked.push((await appState(p)).screen); await clickName(p, 'link', /A caminar/); };
    /* (a step that finds nothing to tap ends the walk there, and the checks say how far it went) */
    try {
      await p.goto(SITE, { waitUntil: 'networkidle' });
      await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500); await clickName(p, 'link', /Jaha, vamos/);
      await begin();
      /* (an animal is picked a second after its question came, not before) */
      await holdGrownups(p);
      for (const name of [/^Agregar otra niña u otro niño/, 'El perro', 'El pájaro']) { await clickName(p, 'button', name); await p.waitForTimeout(1100); }
      await begin();
      langs = [await kept(p, KEY), await kept(p, KEY + '-2')].map((k) => k.grade + ' ' + (k.track || 'not asked')).join(', ');
      await holdGrownups(p); await clickName(p, 'button', /^Unidad 5, .*Abrir en el camino$/); went.push(await place());
      await holdGrownups(p); await clickName(p, 'button', /^Ver sus palabras: unidad 2/); went.push(await place());
      words = await frameText(p);
      await p.goBack(); await p.waitForTimeout(700); went.push(await place());
      await p.goBack(); await p.waitForTimeout(700); went.push(await place());
      card = await frameText(p);
      pet = await p.evaluate(() => (document.querySelector('#frame button[aria-label^="Juega "]') || { getAttribute: () => 'no chip' }).getAttribute('aria-label'));
      await holdGrownups(p, 1700, AWAY); went.push(await place());
    } catch (e) { went.push('stopped: ' + String(e).split('\n')[0].slice(0, 80)); }
    check('a first child in Preescolar is not asked the language of home, nor is the second, and none is written down for them', asked.join() === 'Ready,Ready' && langs === 'pre not asked, pre not asked', asked.join() + ' | ' + langs);
    check('the second child\'s grown-up looks at the words of a unit while another is open on the path: Back leads to their screen and to that unit, open still; the words and its card say that the voice could not come (not that the words have none), and the card keeps the way back',
      JSON.stringify(went) === JSON.stringify(['Main Papapy', 'Words Palabras de la unidad 2', 'Grownups Para grandes', 'Main Papapy', 'Main Maitei']) && /La voz de Preescolar todavía no está en este aparato/.test(words) && /Falta la voz de Preescolar: abrilo una vez con internet/.test(card) && !/no tienen? voz/.test(words) && /Volver al camino/.test(card) && /^Juega el pájaro/.test(pet),
      [JSON.stringify(went)].concat([words, card].map((x) => (x.match(/la voz de Preescolar.*/i) || [x])[0].slice(0, 160)), (words.match(/.{0,12}no tienen? voz.{0,20}/) || ['no word said to have none'])[0], pet).join(' | '));
    await ctx.close();
  }

  // 76. on a short phone the grades are more than the list's window holds, and the card that tells what a grade has is
  //     the last thing in it: a grade picked brings the card into view, whole, above the big button (with the grade
  //     still in sight, but where the window is shorter than 640: the card names it); and the second tap of a double
  //     tap, under which the list has moved, picks no other grade
  if (want(76)) {
    const seen = [], wrong = [];
    for (const [w, h] of [[360, 560], [360, 600], [360, 640], [360, 740], [390, 844]]) {
      const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h } }), p = await ctx.newPage();
      await p.goto(SITE, { waitUntil: 'networkidle' });
      const pass = (js) => p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`);
      await pass("app.act.go('Grade')"); await p.waitForTimeout(700);
      const place = (name) => p.getByRole('button', { name }).boundingBox();
      /* the share of a box in view: in the list's window, and above the button */
      const look = () => p.evaluate(() => {
        const on = [...document.querySelectorAll('#frame button[aria-pressed="true"]')], list = document.querySelector('#frame button[aria-pressed]').closest('[role="group"]').parentElement.parentElement;
        const next = [...document.querySelectorAll('#frame a')].find((a) => /^Jaha!/.test(a.innerText)), win = list.getBoundingClientRect(), top = Math.max(win.top, 0), end = Math.min(win.bottom, next.getBoundingClientRect().top, innerHeight);
        const share = (el) => { const r = el.getBoundingClientRect(); return Math.round(100 * Math.max(0, Math.min(r.bottom, end) - Math.max(r.top, top)) / r.height); };
        return { picked: on.map((x) => x.getAttribute('aria-label').split(',')[0]).join(), grade: on.length ? share(on[0]) : 0, card: share(list.lastElementChild) };
      });
      const row = [w + 'x' + h];
      for (const name of [/^3\.º grado/, /^4\.º grado/, /^9\.º grado/, /^1\.º grado/]) {
        const r = await place(name), x = r.x + r.width / 2, y = r.y + r.height / 2;
        await p.touchscreen.tap(x, y); await p.waitForTimeout(80); await p.touchscreen.tap(x, y); await p.waitForTimeout(700);
        const at = await look();
        row.push(`${at.picked} ${at.card}/${at.grade} %`);
        if (!name.test(at.picked) || at.card < 100 || (h >= 640 && at.grade < 100)) wrong.push(w + 'x' + h + ' ' + JSON.stringify(at));
      }
      seen.push(row.join(', '));
      await ctx.close();
    }
    check('a grade picked shows its card whole above the big button, on short phones too, and a double tap picks one', !wrong.length, (wrong.length ? wrong : seen).join(' | '));
  }

  // 77. the deploy of part 66 on a phone with little room left, the site's version before this one on it (its page sets
  //     nothing aside, its worker lets each file's copy go first), on a disk, as a phone's (in a browser that keeps
  //     everything in memory what is let go of makes no room while the page is open). First the start page's part:
  //     today's worker does not come, and the app must open without a connection all the same (the copies set aside,
  //     with a megabyte to spare, or none of them; there is room for less than that at 900 and 1600 KB). Then a
  //     deploy a third of a megabyte bigger than the version before, with today's worker: the app opens after that
  //     visit and after the next with whatever room, also with none at all, where a file has to go without a copy (the
  //     voice, or a screen when the earlier worker filled the phone to its brim: tests/test-sw.js has the rule); with a
  //     megabyte none has to; and with room again everything is there, and nothing is left aside
  if (want(77)) {
    const before = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/window\.__tpAside = \(function \(\) \{[\s\S]*?\n  \}\)\(\);/, 'window.__tpAside = null;');
    const wrong = [], rows = [], MORE = 7500;
    if (/ASIDE/.test(before)) wrong.push('the page of before still sets the copies aside');
    const count = (k) => Object.keys(k).sort().map((n) => n.slice(-1) + ':' + k[n].length).join(' ');
    /* the path (where the voice is not kept its note takes the place of «NOCHE 3 DE 3») */
    const MUTE = /Falta la voz de Preescolar/, opens = (t) => /(NOCHE 3 DE 3|Falta la voz de Preescolar).*¡Vamos!/.test(t);
    const one = async (room, whole) => {
      const site = await pagesLike(), { START, visit, offline, changed, firstVisit } = visits(site);
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-room-'));
      let ctx = null;
      try {
        site.set({ files: { '/sw.js': earlierWorker(), '/index.html': before }, stamp: '', maxAge: 0 });
        ctx = await chromium.launchPersistentContext(dir, phone);
        const first = await firstVisit(ctx), had = await copiesOf(first.p);
        const used = await first.p.evaluate(() => navigator.storage.estimate().then((e) => e.usage));
        await first.p.close();
        /* (the limit holds while the page that sets it is there) */
        const keep = await ctx.newPage(), keeper = await ctx.newCDPSession(keep);
        const limit = (kb) => keeper.send('Storage.overrideQuotaForOrigin', Object.assign({ origin: new URL(START).origin }, kb === null ? {} : { quotaSize: used + kb * 1024 }));
        await limit(room);
        /* (and it is felt: a file bigger than the room is refused) */
        await keep.goto(site.url + 'tests/bigstar.json');
        const felt = await keep.evaluate((n) => caches.open('room').then((c) => c.put('room', new Response(new ArrayBuffer(n)))).then(() => 'written', (e) => e.name).then((r) => caches.delete('room').then(() => r)), (room + 200) * 1024);
        if (felt !== 'QuotaExceededError') wrong.push(room + ' KB: a bigger file is ' + felt);
        await keep.goto('about:blank');
        site.set({ files: {}, stamp: '\n'.repeat(whole ? MORE : 1), lose: whole ? null : /\/sw\.js$/ });
        const row = [room + ' KB' + (whole ? '' : ', the earlier worker still') + ': ' + count(had)];
        /* a visit with a connection, until the copies have stayed as they are for two seconds */
        const online = async () => {
          const v = await visit(ctx);
          if (whole) await changed(v.p); else await v.p.waitForTimeout(1500);
          let last = '', same = 0, k = {};
          for (let i = 0; i < 60 && same < 4; i++) { await v.p.waitForTimeout(500); k = await copiesOf(v.p); const now = count(k); same = now === last ? same + 1 : 0; last = now; }
          await v.p.close();
          return { t: v.t, k };
        };
        for (const nth of whole ? ['first', 'second'] : ['first']) {
          const v = await online();
          await offline(ctx, true);
          const w = await visit(ctx);
          await w.p.close();
          await offline(ctx, false);
          row.push(count(v.k) + (opens(w.t) ? MUTE.test(w.t) ? ' opens without its voice' : ' opens' : ' «' + w.t.slice(0, 80) + '»'));
          if (!opens(v.t) || !opens(w.t)) wrong.push(row[0] + ', after the ' + nth + ' visit');
          if (whole && room > 300 && MUTE.test(w.t)) wrong.push(row[0] + ': the voice has gone');
        }
        if (whole) {
          await limit(null);
          const z = await online(), all = z.k['mborevi-rape-1'] || [], none = had['mborevi-rape-1'].filter((u) => !all.includes(u));
          row.push(count(z.k));
          if (Object.keys(z.k).join() !== 'mborevi-rape-1' || !all.includes('/sw-2') || none.length) wrong.push(row[0] + ', with room again: ' + count(z.k) + ', without ' + none.join(' '));
        }
        rows.push(row.join(', '));
      } catch (e) { wrong.push(room + ' KB: ' + e.message.split('\n')[0]); } finally {
        if (ctx) await ctx.close();
        await site.close();
        fs.rmSync(dir, { recursive: true, force: true });
      }
    };
    const cases = [[100, false], [900, false], [1600, false], [2600, false], [0, true], [300, true], [1000, true], [3000, true]];
    await Promise.all([0, 1, 2].map(async () => { while (cases.length) await one(...cases.shift()); }));
    check('a deploy on a phone with little room left, or none: the app opens without a connection after the first visit and the next, and with room again everything is there and nothing is left aside', !wrong.length && rows.length === 8, wrong.concat(rows).join(' | '));
  }

  // 78. a finger that goes on tapping, with real touches: each right card of a big star tapped five times, 300 ms
  // apart, so that the last ones fall on the next question. None of them answers it: every question is right at the
  // first try. The same with each right card tapped once while a second finger goes on tapping a corner of the screen,
  // and with a palm laid on two cards at once before it, which chooses neither. Then a child who waits: one tap on a
  // wrong card, a second after the question came, is an answer
  if (want(78)) {
    const ctx = await b.newContext(Object.assign({}, phone, { viewport: { width: 360, height: 640 } }));
    const p = await ctx.newPage(), line = await ctx.newCDPSession(p);
    const tap = async (...at) => {
      await line.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at.map(({ x, y }, id) => ({ x, y, id })) });
      await line.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    /* the question on screen, how many were right at the first try, and where the right card (of a word's pictures, or of
       a letter's keys) and a wrong one are */
    const look = () => p.evaluate(`(() => { const b = ${BOARD('questions')}; if (!b) return null;
      const v = b.renderVals(), q = (b.qList || [])[b.state.r], c = [...document.querySelectorAll('#frame button[aria-disabled]')];
      const at = q ? v.options.findIndex((o) => (q.kind === 'letter' ? o.text === q.letter.right : o.key === q.picKey)) : -1, mid = (e) => { const r = e && e.getBoundingClientRect(); return e ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
      return { r: b.state.r, first: b.state.first, over: !!v.finished, wrong: (b.state.wrong || []).length, right: mid(c[at]), other: mid(c[at ? 0 : 1]) }; })()`);
    const play = async (how) => {
      const drum = how === 'drum';
      await seeded(p, "return Object.assign(C.sample('g1', 'L2', C.sessions('g1').findIndex((s) => s.id === 'g1u02c')), { home: 'g1' });");
      await clickName(p, 'link', /¡Vamos!/);
      const seen = [];
      for (let k = 0; k < 7; k++) {
        const q = await look();
        if (!q || q.over || !q.right) break;
        seen.push(q.r + 1);
        const corner = async (n) => { for (let i = 0; i < n; i++) { await tap({ x: 12, y: 628 }); await p.waitForTimeout(300); } };
        if (how === 'corner') await corner(4); else await p.waitForTimeout(1000);
        if (how === 'wait') { await tap(q.other); await p.waitForTimeout(700); }
        if (how === 'palm') {
          await tap(q.other, q.right); await p.waitForTimeout(700);
          const now = await look();
          if (now.r !== q.r || now.wrong || (await p.evaluate(`${BOARD('questions')}.renderVals().say.gn`)) === 'Iporãite!') seen.push('the palm chose a card');
        }
        const wrong = (await look()).wrong;
        for (let i = 0; i < (drum ? 5 : 1); i++) { await tap(q.right); if (drum) await p.waitForTimeout(300); }
        if (how === 'wait' && !wrong) seen.push('a wrong card not taken');
        const next = p.waitForFunction(`(() => { const b = ${BOARD('questions')}; return !b || b.state.r !== ${q.r} || b.renderVals().finished; })()`, null, { timeout: 15000 }).then(() => true, () => seen.push('stays on it'));
        if (how === 'corner') { let on = true; next.then(() => { on = false; }); while (on) await corner(1); }
        await next;
      }
      const end = await look();
      return { seen: seen.join(', '), first: end && end.first, over: !!(end && end.over), text: (await frameText(p)).match(/\d de \d a la primera/) };
    };
    const glad = await play('drum'), two = await play('corner'), palm = await play('palm'), slow = await play('wait');
    check('a finger that drums on each right card of a big star answers no other question: all right at the first try', glad.over && glad.first === 5 && glad.seen === '1, 2, 3, 4, 5', JSON.stringify(glad));
    check('…a right card tapped once counts, though a second finger goes on tapping a corner of the screen', two.over && two.first === 5 && two.seen === '1, 2, 3, 4, 5', JSON.stringify(two));
    check('…and a palm laid on two cards at once chooses neither', palm.over && palm.first === 5 && palm.seen === '1, 2, 3, 4, 5', JSON.stringify(palm));
    check('…and a wrong card tapped once the question has been there a while counts as a first try', slow.over && slow.first === 0 && slow.seen === '1, 2, 3, 4, 5', JSON.stringify(slow));
    await ctx.close();
  }

  // 79. the grown-ups' screen of a phone that several children share, in three windows. Away through one of its
  //     buttons (the words of a unit, the language of home, the picture of a child's animal) and back, by the arrow
  //     or by the phone's Back: the list is as far down as it was, and the focus is on that button. «Quitar» and
  //     «Empezar de cero» ask in the child's own row, which is named by the animal alone, and the question by its
  //     first sentence; Escape is «No», the focus back on the button that asked. Asked at the lower end of the window,
  //     the question comes up into sight, but never with its «Sí» under the finger that asked; asked below what the
  //     last question came to, which is gone then, its row stays where it was; on a phone held sideways it comes up no
  //     more than it has to, so that what it asks can be read. What came of it is said where the question was: nothing
  //     that can be tapped comes under a finger that taps once more, wherever it was on the button
  if (want(79)) {
    const seen = { back: [], under: [], ask: [], yes: [], stopped: [] };
    /* the list of the screen: how far down it is; and what has the focus */
    const place = (p) => p.evaluate(() => {
      const box = [...document.querySelectorAll('#frame div')].find((d) => /auto|scroll/.test(getComputedStyle(d).overflowY)), e = document.activeElement;
      return { top: box ? Math.round(box.scrollTop) : -1, on: (e.getAttribute('aria-label') || e.innerText || e.tagName).replace(/\s+/g, ' ').trim() };
    });
    /* what a finger would tap at each of five places of a box: its middle, and near its corners */
    const under = (p, r) => p.evaluate(({ x, y, width: w, height: h }) => [[0.5, 0.5], [0.08, 0.12], [0.92, 0.12], [0.08, 0.88], [0.92, 0.88]].map(([a, b]) => { const e = document.elementFromPoint(x + w * a, y + h * b), t = e && e.closest('a, button'); return t ? (t.getAttribute('aria-label') || t.innerText).replace(/\s+/g, ' ').trim() : ''; }).filter(Boolean), r);
    for (const [w, h] of [[320, 640], [360, 640], [390, 844], [740, 360]]) {
      const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h } }), p = await ctx.newPage(), at = w + 'x' + h + ' ';
      p.setDefaultTimeout(8000);
      const act = async (...codes) => { for (const c of codes) { await p.evaluate(`((app) => { app.act.${c}; })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(450); } };
      /* (a step that finds nothing to tap ends the walk in that window, and the checks say how far it went) */
      try {
        await seeded(p, `return Object.assign(C.sample('g1', 'L2', 9), { home: 'g1' });`);
        await act("go('Grownups')", 'add()', "pick('mbarakaja', true)", "pick('guyra', false)", "startGrade('pre')");
        await act("go('Grownups')", 'add()', "pick('kururu', false)", "startGrade('g1')", "go('Players')", "play('mbarakaja')", "go('Grownups')");
        /* (held sideways: the button a little below the middle of the list's window) */
        if (h < w) {
          const quit = p.getByRole('button', { name: 'Quitar el camino del gato' });
          const list = await quit.evaluate((e) => {
            let l = e; while (!/auto|scroll/.test(getComputedStyle(l).overflowY)) l = l.parentElement;
            const r = l.getBoundingClientRect(), q = e.getBoundingClientRect();
            l.scrollTop += (q.top - r.top - 0.6 * (r.height - q.height)) * l.offsetHeight / r.height;
            return { top: Math.round(r.top), bottom: Math.round(r.bottom) };
          });
          const low = await quit.boundingBox();
          await quit.click(); await p.waitForTimeout(700);
          const q = await p.getByRole('group', { name: '¿Quitar el camino del gato?' }).boundingBox(), yes = await p.getByRole('button', { name: /^Sí, / }).boundingBox();
          seen.yes.push({ at, ok: q.y >= list.top - 1 && yes.y >= low.y + low.height && yes.y + yes.height <= list.bottom + 1, from: Math.round(low.y), q: Math.round(q.y), yes: Math.round(yes.y), list });
          continue;
        }
        for (const [name, how] of [[/^Ver sus palabras: unidad 6/, 'arrow'], [/^Cambiar la lengua de casa/, 'Back'], [/^Cambiar el dibujo del sapo/, 'arrow'], [/^Ver sus palabras: unidad 3/, 'Back']]) {
          const e = p.locator('#frame a, #frame button'), n = await e.evaluateAll((all, re) => all.findIndex((x) => new RegExp(re).test((x.getAttribute('aria-label') || x.innerText).replace(/\s+/g, ' ').trim())), name.source);
          if (n < 0) { seen.back.push({ at, ok: false, missing: name.source }); continue; }
          await e.nth(n).evaluate((x) => x.scrollIntoView({ block: 'center' }));
          const was = await place(p);
          await e.nth(n).click(); await p.waitForTimeout(700);
          const there = (await appState(p)).screen;
          if (how === 'Back') await p.goBack(); else await p.locator('#frame a[aria-label^="Volver"]').first().click();
          await p.waitForTimeout(800);
          const now = await place(p), st = await appState(p);
          seen.back.push({ at: at + how, ok: there !== 'Grownups' && st.screen === 'Grownups' && Math.abs(now.top - was.top) <= 1 && was.top > 0 && name.test(now.on), was: was.top, now: now.top, on: now.on.slice(0, 40) });
        }
        /* the question, by the keyboard: its names, Escape, the focus */
        const row = p.getByRole('group', { name: 'El pájaro', exact: true }), quit = row.getByRole('button', { name: 'Quitar el camino del pájaro', exact: true });
        await quit.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(600);
        const q = row.getByRole('group', { name: '¿Quitar el camino del pájaro?', exact: true });
        const asked = await q.count() === 1 && await q.evaluate((e) => e === document.activeElement && e.getAttribute('aria-describedby').split(' ').map((id) => document.getElementById(id).textContent).join(' '));
        await p.keyboard.press('Escape'); await p.waitForTimeout(600);
        const shut = await q.count() === 0, on = (await place(p)).on, said = await p.locator('#frame [role="status"]').allInnerTexts();
        seen.ask.push({ at, ok: /^Se borra todo lo que jugó \(Preescolar, .*\) y no se puede recuperar\.$/.test(asked) && shut && on === 'Quitar el camino del pájaro' && said.includes('Quedó como estaba.'), asked, shut, on, said });
        /* the finger: where the button was that asked (at the lower end of the window, or in the middle of it), and
           then the one that answered, once the answer is drawn and a second tap counts */
        const answer = async (which, name, middle) => {
          const from = p.getByRole('button', { name: which }), own = p.getByRole('group', { name: 'El ' + which.split(' del ')[1], exact: true });
          await from.evaluate((e, block) => e.scrollIntoView({ block }), middle ? 'center' : 'end');
          const low = await from.boundingBox(), top = (await own.boundingBox()).y;
          await from.click(); await p.waitForTimeout(700);
          const yes = await p.getByRole('button', { name: /^Sí, / }).boundingBox(), moved = Math.round((await own.boundingBox()).y - top);
          const clear = !!yes && (yes.y >= low.y + low.height || yes.y + yes.height <= low.y);
          seen.yes.push({ at: at + which, ok: clear && yes.y >= 0 && yes.y + yes.height <= h && (!middle || Math.abs(moved) <= 1), from: Math.round(low.y), yes: yes && Math.round(yes.y), moved });
          const b = p.getByRole('button', { name, exact: true }), r = await b.boundingBox();
          await b.click(); await p.waitForTimeout(600);
          const told = (await p.locator('#frame [role="status"]').allInnerTexts()).filter(Boolean).join(' '), hits = await under(p, r);
          seen.under.push({ at: at + name, ok: !hits.length && !!told, told, hits });
        };
        await answer('Quitar el camino del sapo', 'No, dejarlo como está');
        await answer('Empezar de cero el camino del gato', 'No, dejarlo como está');
        await answer('Quitar el camino del pájaro', 'No, dejarlo como está', true);
        await answer('Quitar el camino del sapo', 'Sí, quitar');
        await answer('Quitar el camino del gato', 'No, dejarlo como está');
        await answer('Quitar el camino del gato', 'Sí, quitar');
      } catch (e) { seen.stopped.push(at + String(e).split('\n')[0].slice(0, 90)); } finally { await ctx.close(); }
    }
    const wrong = (kind) => JSON.stringify(seen[kind].filter((x) => !x.ok).slice(0, 4).concat(seen.stopped)), right = (kind, n) => seen[kind].length === n && seen[kind].every((x) => x.ok);
    check('«Para grandes», away through one of its buttons and back, by the arrow or the phone\'s Back: as far down as it was, the focus on that button', right('back', 12), right('back', 12) ? seen.back.map((x) => x.at + ' ' + x.was).join(', ') : wrong('back'));
    check('…a question about a child is in the row named by the animal, and is told by its first sentence, what is lost after it; Escape is «No», with the focus back on the button', right('ask', 3), right('ask', 3) ? seen.ask[0].asked : wrong('ask'));
    check('…asked at the lower end of the window, the question comes into sight with its «Sí» out from under the finger; asked below what the last one came to, its row stays where it was; on a phone held sideways too', right('yes', 19), right('yes', 19) ? seen.yes.slice(0, 5).map((x) => x.from + ' > ' + x.yes).join(', ') : wrong('yes'));
    check('…what came of a question is said in its place: nothing to tap comes under a finger that taps there once more', right('under', 18), right('under', 18) ? [...new Set(seen.under.map((x) => x.told))].join(' | ') : wrong('under'));
  }

  // 80. a unit a grown-up opened is put away from the path's card as their screen is opened: held. By the keyboard
  //     and by a screen reader's click, which is no finger's: a key pressed or one click only says what to do, and
  //     fills the button's own ring alone; held, or clicked again, the child's own path comes back, with the focus on
  //     its title. The two buttons of that card stand 10 px apart
  if (want(80)) {
    const ctx = await b.newContext(phone), p = await ctx.newPage();
    p.setDefaultTimeout(8000);
    const act = async (...codes) => { for (const c of codes) { await p.evaluate(`((app) => { app.act.${c}; })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(450); } };
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' });`);
    /* the unit on the path, what the button says, its ring and the icon's (what is left to fill, and whether it shows),
       and what has the focus */
    const look = () => p.evaluate(`(() => { const s = ${APPSTATE}, h1 = document.querySelector('#frame h1'), e = document.activeElement, link = document.querySelector('#frame a[aria-label^="Volver al camino: mantené"]');
      const ring = (x) => { if (!x) return null; const cs = getComputedStyle(x); return Math.round(parseFloat(cs.strokeDashoffset)) + '/' + cs.opacity; };
      return { screen: s.screen, unit: window.tpCourse.viewOf(s, s.grade), title: h1.textContent.trim(), says: link ? link.innerText.replace(/\\s+/g, ' ').trim() : '', status: [...document.querySelectorAll('#frame [role=status]')].map((x) => x.textContent.trim()).join(''),
        mine: ring(link && link.querySelector('svg[width="130"] path')), icon: ring(document.querySelector('#frame a[aria-label^="Para grandes"] svg[width="52"] circle')), on: e === h1 ? 'the title' : e === link ? 'the button' : e.tagName }; })()`);
    /* (a step that finds nothing to tap ends the walk there, and says so) */
    try {
      const own = await look();
      const open = async () => { await act("go('Grownups')", 'openUnit(5)'); await p.waitForTimeout(3000); return look(); };
      const at0 = await open();
      await p.locator(AWAY).focus();
      await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      const at1 = await look();
      await p.keyboard.down('Enter'); await p.waitForTimeout(900); const at2 = await look();
      await p.waitForTimeout(900); const at3 = await look();
      await p.keyboard.up('Enter'); await p.waitForTimeout(700);
      const at4 = await look();
      check('a unit a grown-up opened, by the keyboard: a key pressed only says to hold «Volver al camino»', at0.unit === 5 && at0.says === 'Volver al camino' && at1.unit === 5 && at1.says === 'Mantené apretado' && at1.status === 'Mantené apretado para volver al camino.', JSON.stringify([at0, at1]));
      check('…held, its own ring fills, the icon\'s stays off, and it says to let go; let go, the child\'s own path is there, the focus on its title',
        /\/1$/.test(at2.mine) && parseInt(at2.mine, 10) > 0 && /\/0$/.test(at2.icon) && at3.mine === '0/1' && at3.says === 'Soltá ahora' && at4.screen === 'Main' && at4.unit === 0 && at4.title === own.title && at4.on === 'the title', JSON.stringify([at2, at3, at4]));
      await open();
      const click = async (sel) => { await p.evaluate((sel) => document.querySelector(sel).click(), sel); await p.waitForTimeout(500); };
      await click(AWAY); const c1 = await look();
      await click(AWAY); const c2 = await look();
      check('…a click with no finger behind it says to tap again, and the second leads back', c1.unit === 5 && c1.says === 'Tocá otra vez' && c1.status === 'Para volver al camino, tocá otra vez.' && c2.unit === 0 && c2.title === own.title, JSON.stringify([c1, c2]));
      await open();
      const gap = await p.evaluate(`(() => { ${RULER} const [a, z] = [/^Jaha!/, /^Volver al camino/].map((re) => box([...fr.querySelectorAll('a')].find((e) => re.test(e.innerText.replace(/\\s+/g, ' ').trim())))); return { gap: Math.round(z.l - a.r), high: [a.b - a.t, z.b - z.t].map(Math.round) }; })()`);
      check('…its card\'s two buttons are 64 px high or more, 10 px apart', gap.gap >= 10 && gap.high.every((x) => x >= 64), JSON.stringify(gap));
    } catch (e) { check('…its button is held, by the keyboard and by a reader\'s click', false, 'stopped: ' + String(e).split('\n')[0].slice(0, 90)); }
    await ctx.close();
  }

  // 81. the board that asks who plays. Sideways the rows of its cards do not all fit: part of the one that is cut
  //     shows, the animals' third row too, in the windows of eight phones, for each question it asks. In a short
  //     window it is as wide as the window, as the other lists are. As a child is added the question changes: the
  //     focus goes to the new one, and a reader says it
  if (want(81)) {
    const rows = [], cards = [], bad = [];
    const app = (p) => async (...codes) => { for (const c of codes) { await p.evaluate(`((app) => { app.act.${c}; })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(450); } };
    /* the rows of cards on the screen: how many are whole, and how much of the next one shows (px of the drawing) */
    const seen = (p) => p.evaluate(`(() => { ${RULER} const all = [...fr.querySelectorAll('button')].filter((e) => !/^Mborevi/.test(e.getAttribute('aria-label') || ''));
      let list = all[0].parentElement; while (list && !/auto|scroll/.test(getComputedStyle(list).overflowY)) list = list.parentElement;
      const end = Math.min(box(list).b, (innerHeight - o.top) / s), tops = [...new Set(all.map((e) => Math.round(box(e).t)))], each = tops.map((t) => { const q = box(all.find((e) => Math.round(box(e).t) === t)); return { high: q.b - q.t, seen: Math.max(0, Math.min(q.b, end) - q.t) }; });
      const whole = each.filter((r) => r.seen >= r.high - 1).length, next = each[whole];
      return { rows: each.length, whole, next: next ? Math.round(next.seen) : null, share: next ? Math.round(100 * next.seen / next.high) : null }; })()`);
    for (const [w, h] of [[568, 320], [640, 320], [667, 375], [740, 360], [780, 360], [800, 360], [844, 390], [915, 412]]) {
      const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h } }), p = await ctx.newPage(), act = app(p);
      await seeded(p, `return Object.assign(C.sample('g1', 'L2', 9), { home: 'g1' });`);
      await act("go('Grownups')", 'add()'); await p.waitForTimeout(300); const mine = await seen(p);
      await act("pick('mbarakaja', true)"); await p.waitForTimeout(300); const other = await seen(p);
      await act("pick('jagua', false)", "startGrade('g1')", "go('Grownups')", 'add()', "pick('guyra', false)", "startGrade('g1')", "go('Grownups')", 'add()', "pick('vaka', false)", "startGrade('g1')", "go('Players')"); await p.waitForTimeout(300);
      const who = await seen(p);
      rows.push([w + 'x' + h, mine, other, who]);
      [mine, other, who].forEach((x, i) => { if (x.next !== null && (x.next < 14 || x.share > 95)) bad.push(w + 'x' + h + ' ' + ['the first animal', 'the new one', 'who plays'][i] + ' ' + JSON.stringify(x)); });
      await ctx.close();
    }
    check('sideways, where the cards of «¿Quién va a jugar?» do not all fit, part of the row that is cut shows, for each question', !bad.length && rows.length === 8 && rows.every((r) => r[1].rows === 3 && r[1].next !== null), (bad.length ? bad : rows.map((r) => r[0] + ' ' + r.slice(1).map((x) => x.whole + ' rows and ' + x.next + ' px').join('; '))).join(' | '));
    for (const [w, h] of [[360, 480], [320, 568]]) {
      const ctx = await b.newContext({ ...phone, viewport: { width: w, height: h } }), p = await ctx.newPage(), act = app(p);
      await seeded(p, `return Object.assign(C.sample('g1', 'L2', 9), { home: 'g1' });`);
      await act("go('Grownups')", 'add()');
      const title = () => p.evaluate(() => { const h1 = document.querySelector('#frame h1'); return (document.activeElement === h1 ? 'on ' : 'not on ') + h1.textContent.trim(); });
      const first = await title();
      /* (tapped, once a tap counts: the focus is then on a picture that is there no more) */
      await p.waitForTimeout(700); await p.getByRole('button', { name: 'El gato', exact: true }).click(); await p.waitForTimeout(450); const second = await title();
      await act("pick('jagua', false)", "startGrade('g1')", "go('Players')"); await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const f = document.getElementById('frame').getBoundingClientRect(), c = document.querySelector('#frame button[aria-label^="El gato"]').getBoundingClientRect(); return { frame: Math.round(f.width), card: [Math.round(c.width), Math.round(c.height)] }; });
      cards.push(Object.assign({ at: w + 'x' + h, wide: Math.abs(r.frame - w) <= 1, first, second }, r));
      await ctx.close();
    }
    check('…in a short window the board is as wide as the window, as the lists are: a card is most of half of it', cards.every((x) => x.wide && x.card[0] >= 0.42 * x.frame), JSON.stringify(cards.map((x) => [x.at, x.frame, x.card])));
    check('…as a child is added the focus goes to each new question', cards.every((x) => /^on Primero, el animal de quien ya juega/.test(x.first) && /^on (Ahora, e|E)l animal de quien empieza/.test(x.second)), JSON.stringify(cards.map((x) => [x.first, x.second])));
  }

  // 82. a new version of sw.js gets its turn only once the worker before it has nothing to do, and the browser may look
  // again only half a minute later: while it waits the page tells it, each second, to ask for its turn, and nothing
  // before or after (a stand-in plays the browser's part)
  if (want(82)) {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    await p.addInitScript(() => {
      const told = window.__told = [], reg = window.__reg = { waiting: null };
      window.__next = { postMessage: (m) => told.push(JSON.stringify(m)) };
      Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { controller: null, register: () => Promise.resolve(reg), addEventListener() {} } });
    });
    await p.goto(SITE, { waitUntil: 'networkidle' });
    const told = async (waits, ms) => {
      await p.evaluate((waits) => { window.__told.length = 0; window.__reg.waiting = waits ? window.__next : null; }, waits);
      await p.waitForTimeout(ms);
      return p.evaluate(() => window.__told.slice());
    };
    const before = await told(false, 2500), during = await told(true, 3500), after = await told(false, 2500);
    check('while a new version of sw.js waits, the page tells it each second to ask for its turn, and nothing before or after',
      !before.length && during.length >= 2 && during.length <= 5 && during.every((m) => m === '{"turn":1}') && !after.length, [before, during, after].map((l) => l.join(' ') || 'nothing').join(' | '));
    await ctx.close();
  }

  // 83. a start page of which only a part comes: the line drops in the middle of it, or goes silent. The browser tells
  // the page nothing, and it would say «cargando» for ever. With the worker in charge half of it never reaches the
  // screen: the phone's copies open the app, at once, or after the six seconds a silent line is waited for; and in a
  // browser just opened (its worker is not running: the page's request is then the browser's own, which lets go of it
  // as the copy answers) the page is asked for once more, so that the next visit has the new one; and if that is not
  // answered either, it does not keep the next visit waiting. A first visit has no copies: the page loads itself again
  // ten seconds later, and opens if the line is back. One that came whole is let be
  if (want(83)) {
    const stopped = async (ctx, p) => { const s = await ctx.newCDPSession(p); await s.send('ServiceWorker.enable'); await s.send('ServiceWorker.stopAllWorkers'); await s.detach(); };
    const one = async (known, how, opened) => {
      const site = await pagesLike(), { START, text, firstVisit } = visits(site), ctx = await b.newContext(phone);
      try {
        /* (the browser does not answer by itself from what it has) */
        site.set({ maxAge: 0 });
        if (known) await (await firstVisit(ctx)).p.close();
        const PAGE = /^\/index\.html$/;
        site.set({ stamp: '\n', tear: how === 'breaks off' ? PAGE : null, stall: how === 'goes silent' ? PAGE : null, lose: known ? /^\/(runtime|project)\// : null });
        const p = await ctx.newPage();
        if (opened) await stopped(ctx, p);
        const t0 = Date.now();
        /* (the load of a page that never comes whole never ends) */
        p.goto(START).catch(() => {});
        let t = '';
        while (Date.now() - t0 < 25000 && !/NOCHE 3 DE 3|Epáy/.test(t)) {
          await p.waitForTimeout(250);
          t = await text(p);
          if (!known && Date.now() - t0 > 2000) site.set({ tear: null });
        }
        const at = Date.now() - t0;
        if (!how) await p.waitForTimeout(12000);
        /* (the copies of the start page: each is a character longer once it is the new one) */
        const copies = () => p.evaluate(async () => { const out = []; for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) if (/\/(index\.html)?(\?next)?$/.test(r.url)) out.push((await (await c.match(r)).arrayBuffer()).byteLength); } return out; }).catch(() => []);
        const now = fs.statSync(path.join(ROOT, 'index.html')).size + 1;
        let kept = [];
        for (let i = 0; opened && i < 20 && !(kept.length && kept.every((n) => n === now)); i++) { await p.waitForTimeout(500); kept = await copies(); }
        return { kept: kept.map((n) => (n === now ? 'new' : 'the one before')).join(), how, t, at, open: /NOCHE 3 DE 3|Epáy/.test(t), again: await p.evaluate(() => !!sessionStorage.getItem('mborevi-rape-again')).catch(() => null) };
      } finally { await ctx.close(); await site.close(); }
    };
    /* a new start page, two requests for it that are never answered, and then the next visit */
    const anew = async () => {
      const site = await pagesLike(), { START, firstVisit } = visits(site), ctx = await b.newContext(phone), PAGE = '/index.html';
      try {
        site.set({ maxAge: 0 });
        await (await firstVisit(ctx)).p.close();
        site.set({ files: { [PAGE]: fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('<title>', '<meta name="tp-new"><title>') }, watch: PAGE, hang: PAGE });
        const p = await ctx.newPage(), asked = async (n) => { for (let i = 0; i < 100 && site.asks().length < n; i++) await p.waitForTimeout(100); return site.asks().length; };
        await stopped(ctx, p);
        const fresh = () => p.evaluate(() => !!document.querySelector('meta[name="tp-new"]')).catch((e) => e.message), open = p.goto(START, { waitUntil: 'commit' });
        await asked(1); site.set({ hang: PAGE });
        await open; const before = await fresh(), twice = await asked(2);
        await p.waitForTimeout(1500);
        const t0 = Date.now(); await p.goto(START, { waitUntil: 'commit' }); const at = Date.now() - t0;
        await p.waitForTimeout(500);
        return { before, twice, at, after: await fresh() };
      } finally { await ctx.close(); await site.close(); }
    };
    const [cut, silent, first, whole, late, next] = await Promise.all([one(true, 'breaks off'), one(true, 'goes silent'), one(false, 'breaks off'), one(false, ''), one(true, 'goes silent', true), anew()]);
    const said = (r) => (r.how || 'whole') + ': «' + r.t.slice(-60) + '» after ' + r.at + ' ms' + (r.again ? ', loaded again' : '');
    check('a start page that breaks off halfway, or goes silent, with the worker in charge: the phone\'s copies open the app, at once, or after six seconds', cut.open && silent.open && silent.at > 6000 && cut.at < silent.at - 2000 && cut.again === false && silent.again === false, said(cut) + ' | ' + said(silent));
    check('…and in a browser just opened the page that did not come in time is kept even so, for the next visit', late.open && late.at > 6000 && late.kept === 'new,new', said(late) + ', its copies: ' + late.kept);
    check('…and where that request is not answered either, the next visit does not wait for it: the new page comes at once', next.before === false && next.twice === 2 && next.after === true && next.at < 4000, JSON.stringify(next));
    check('…on a first visit it loads itself again ten seconds later; one that came whole is let be', first.open && first.again === true && first.at > 9500 && whole.open && whole.again === false, said(first) + ' | ' + said(whole));
  }

  // 84. a deploy on GitHub Pages gives every file another ETag, also those that are the same, so a browser brings them
  //     all down again. What the phone is sure to have is answered by its copy, and the site is not asked for it: the
  //     voice of the grade, whose address names its version, React and the letters, which never change under their
  //     names. A new version of the voice comes and is heard at that visit, and later without a connection. Where the
  //     site is caught between two versions (for the minutes a deploy takes to reach all of its servers) and gives the
  //     voice before under the new one's address, that one is heard, and the next visit has the new one, though the
  //     browser itself would keep what the address brought for ten minutes
  if (want(84)) {
    const site = await pagesLike(), { visit, offline, words, copied, firstVisit } = visits(site);
    const SURE = /\/project\/tp-sound-(pre|g\d)\.js$|\/runtime\/vendor\/|\.woff2$/, said = (n) => `\nwindow.__tpVoice = ${n};\n`;
    try {
      site.set({ deploy: 'one', maxAge: 0, watch: SURE });
      const ctx = await b.newContext(phone), first = await firstVisit(ctx);
      const had = new Set(site.asks().map((a) => a.url.split('?')[0]));
      await first.p.close();
      /* a visit: what it asks for of all that, which voice it has, and how many of the letters' files it is
         written in */
      const next = async (o) => {
        const n = site.asks().length;
        site.set(o || {});
        const v = await visit(ctx), clips = await words(v.p);
        await copied(v.p);
        const voice = await v.p.evaluate(() => window.__tpVoice || 1).catch(() => 0);
        const letters = await v.p.evaluate(() => document.fonts.ready.then(() => [...document.fonts].filter((f) => f.status === 'loaded').length)).catch(() => 0);
        await v.p.close();
        return { opens: /NOCHE 3 DE 3/.test(v.t), clips, voice, letters, asks: site.asks().slice(n).map((a) => a.url.split('/').pop()) };
      };
      const same = await next({ deploy: 'two' });
      check('after a deploy that changed none of it, the grade\'s voice, React and the letters are not asked for again: the phone has them',
        had.size >= 5 && same.opens && same.clips > 0 && same.letters > 1 && !same.asks.length, had.size + ' files at the first visit; ' + JSON.stringify(same));
      const two = await next({ deploy: 'three', files: newVoice('pre', said(2)) }), then = await next({ deploy: 'four' });
      await offline(ctx, true);
      const off = await next();
      await offline(ctx, false);
      check('a new version of the voice comes at the first visit after its deploy, alone, and is heard; the visits after it have it from the phone, without a connection too',
        two.voice === 2 && two.asks.length === 1 && /^tp-sound-pre\.js\?v=/.test(two.asks[0]) && [then, off].every((r) => r.opens && r.voice === 2 && r.clips > 0 && r.letters > 1 && !r.asks.length), JSON.stringify([two, then, off]));
      const three = newVoice('pre', said(3)), before = newVoice('pre', said(2))['/project/tp-sound-pre.js'];
      const half = await next({ deploy: 'five', maxAge: 600, files: { ...three, '/project/tp-sound-pre.js': before } }), whole = await next({ files: three }), last = await next({ deploy: 'six' });
      check('a site caught between two versions gives the voice before under the new one\'s address: that one is heard, and the next visit asks again and has the new one',
        half.voice === 2 && half.clips > 0 && half.asks.length === 1 && whole.voice === 3 && whole.asks.length === 1 && last.voice === 3 && !last.asks.length, JSON.stringify([half, whole, last]));
      await ctx.close();
    } finally { await site.close(); }
  }

  // 85. the list of the files the app is made of, each with its version (window.__tpFiles, index.html: every board, its
  //     scripts and the runtime; tools/files.js writes it). On an ordinary day a visit asks for the start page and for
  //     none of them, nor for their sizes, though another of the site's servers answers, whose ETags are not the same;
  //     and after a deploy for the ones that have changed, though every file has another ETag: a board
  //     that changed is on the screen at that visit, and later without a connection. The deploy is there too for a
  //     visit within ten minutes of the last one, for which the browser has a start page of its own, and in a tab that
  //     is gone back to. Where the site is caught halfway through a deploy (the start page of the new version, a board
  //     of the one before), that visit runs what came, and the next one has it all. Where somebody changed a board and
  //     did not renew the list, a phone that has the board shows it as it was, finds out from the file's size, which it
  //     asks for once the app has started, and has the new one from the next visit on; a phone that has it not shows
  //     the new one at once. The version mark is the same at each visit of one version, however its files came
  if (want(85)) {
    const site = await pagesLike(), { START, visit, offline, copied, firstVisit } = visits(site);
    const MAIN = '/project/Main.dc.html', was = fs.readFileSync(path.join(ROOT, MAIN), 'utf8');
    const main = (n) => { const text = was.replace("|| 'Para grandes'", "|| 'Para grandes " + n + "'"); if (text === was) throw new Error('Main.dc.html has no button for the grown-ups'); return { [MAIN]: text }; };
    const markOf = async (p) => { let m = ''; for (let i = 0; i < 40 && !m; i++) { m = await p.evaluate(() => (window.DC && window.DC.build()) || '').catch(() => ''); if (!m) await p.waitForTimeout(250); } return m; };
    /* the worker has looked at its copies: it has noted the start page's deploy (its ETag begins with the time) */
    const noted = async (p) => {
      for (let i = 0; i < 60; i++) {
        const ok = await p.evaluate(async () => {
          const c = await caches.open('mborevi-rape-1'), page = await c.match('./', { ignoreSearch: true }), note = await c.match('sw-look');
          const time = (etag) => parseInt(etag.slice(1), 16);
          return !!page && !!note && Math.abs(time((await note.json()).page) - time(page.headers.get('etag'))) < 120;
        }).catch(() => false);
        if (ok) return true;
        await p.waitForTimeout(250);
      }
      return false;
    };
    const ctx = await b.newContext(phone);
    /* a visit: which button for the grown-ups the path has, what was asked for (the start page, and the app's own
       files), how many sizes, how much came down (KB, as the files are), and the version mark */
    const next = async (o, how) => {
      /* (a start page with the date of the last one, to the second, is taken for that one: sw.js, today) */
      await new Promise((ok) => setTimeout(ok, 1100));
      const n = site.asks().length, h = site.heads().length;
      let bytes = 0;
      site.set({ files: {}, listed: {}, sent: (u, body) => { bytes += body.length; }, ...o });
      const v = how ? { p: how, t: await how.goBack({ waitUntil: 'load' }).then(() => how.waitForSelector('text=NOCHE 3 DE 3', { timeout: 20000 })).then(() => frameText(how)) } : await visit(ctx);
      const mark = await markOf(v.p), kept = await copied(v.p), look = await noted(v.p);
      const asks = site.asks().slice(n).map((a) => a.url.slice(1));
      if (!how) await v.p.close();
      return { opens: /NOCHE 3 DE 3/.test(v.t), says: (/Para grandes( \w+)?(?= UNIDAD)/.exec(v.t) || ['?'])[0], page: asks.filter((u) => !u || /^index\.html/.test(u)).length, app: asks.filter((u) => /^(project|runtime)\//.test(u)), others: asks.filter((u) => u && !/^(index\.html|project\/|runtime\/)/.test(u)), sizes: site.heads().length - h, kb: Math.round(bytes / 1024), mark, kept: kept && look };
    };
    const said = (r) => JSON.stringify(r), only = (r, re) => r.app.length === 1 && re.test(r.app[0]), MARKED = /^project\/Main\.dc\.html\?v=[0-9a-f]{10}$/;
    try {
      site.set({ deploy: 1, maxAge: 0, watch: /./ });
      const first = await firstVisit(ctx), mark = await markOf(first.p);
      await noted(first.p); await first.p.close();
      const day = await next();
      check('an ordinary day: a visit asks for the start page, and for none of the files the app is made of, though another of the site\'s servers answers', day.opens && day.kept && day.page === 1 && !day.app.length && !day.sizes && day.others.length <= 3 && day.says === 'Para grandes', said(day));
      const same = await next({ deploy: 2 });
      check('…and so does the first one after a deploy that changed none of them, which gives every file another ETag; it asks for their sizes, once', same.opens && same.page === 1 && !same.app.length && same.sizes > 30 && same.kb < 150, said(same));
      const two = await next({ deploy: 3, files: main('dos') });
      await offline(ctx, true);
      const off = await next({ files: main('dos') });
      await offline(ctx, false);
      const then = await next({ files: main('dos') });
      check('a deploy that changes one board brings that board and the start page alone, and it is on the screen at that visit', two.opens && two.says === 'Para grandes dos' && only(two, MARKED) && two.page === 1 && two.kb < 400, said(two));
      check('…and later, without a connection and with one, and nothing more is asked for', [off, then].every((r) => r.opens && r.says === 'Para grandes dos' && !r.app.length && !r.sizes), said([off, then]));
      check('the version mark is the same at each visit of one version, also without a connection, and another once a board has changed', !!mark && day.mark === mark && same.mark === mark && !!two.mark && two.mark !== mark && off.mark === two.mark && then.mark === two.mark, [mark, day.mark, same.mark, two.mark, off.mark, then.mark].join(' '));
      /* within ten minutes of the last visit */
      await next({ files: main('dos'), maxAge: 600 });
      const soon = await next({ files: main('tres'), deploy: 4 });
      /* …and longer after it than the twenty seconds for which a page passes for one just sent (sw.js, today), the
         worker started anew */
      await next({ files: main('tres'), deploy: 5 });
      const side = await ctx.newPage(), cdp = await ctx.newCDPSession(side);
      await cdp.send('ServiceWorker.enable'); await cdp.send('ServiceWorker.stopAllWorkers'); await cdp.detach(); await side.close();
      await new Promise((ok) => setTimeout(ok, 21000));
      const later = await next({ files: main('cuatro'), deploy: 6 });
      check('a deploy is there at the next visit too where the browser would answer with the start page it keeps for ten minutes: seconds after the last visit, or half a minute, with the worker started anew',
        soon.says === 'Para grandes tres' && only(soon, MARKED) && later.says === 'Para grandes cuatro' && only(later, MARKED), said([soon, later]));
      /* a phone whose clock is minutes ahead of the site's: every page would look like one that the browser has kept */
      const fast = await b.newContext(phone), pages = [];
      site.set({ files: {}, listed: {}, deploy: 7, maxAge: 0, ago: 200 });
      const one = await firstVisit(fast); await noted(one.p); await one.p.close();
      for (let i = 0; i < 3; i++) {
        await new Promise((ok) => setTimeout(ok, 1100));
        const n = site.asks().length, v = await visit(fast);
        await copied(v.p); await noted(v.p); await v.p.close();
        pages.push(site.asks().slice(n).filter((a) => /^\/index\.html/.test(a.url)).length);
      }
      await fast.close(); site.set({ ago: 0 });
      check('a phone whose clock is minutes ahead of the site\'s asks for the start page once a visit, as any other, from its third visit on', pages.length === 3 && pages.slice(1).every((n) => n === 1), pages.join(', ') + ' asks');
      /* a tab gone back to: the browser would show it the page as it was, whatever its age */
      const tab = await ctx.newPage();
      await tab.goto(START, { waitUntil: 'load' }); await tab.waitForSelector('text=NOCHE 3 DE 3', { timeout: 20000 });
      await tab.goto(site.url + 'README.md', { waitUntil: 'load' });
      const back = await next({ files: main('cinco'), deploy: 7 }, tab);
      await tab.close();
      check('…and in a tab that is gone back to', back.says === 'Para grandes cinco' && only(back, MARKED), said(back));
      /* the site caught halfway: the new start page, whose list has the new board, and the board as it was */
      site.set({ maxAge: 0 });
      const half = await next({ files: main('cinco'), listed: main('seis'), deploy: 8 }), whole = await next({ files: main('seis') }), last = await next({ files: main('seis') });
      check('a site caught halfway through a deploy gives the board before under the new one\'s address: that visit runs it, the next one asks again and has the new one, and the one after that asks for nothing',
        half.opens && half.says === 'Para grandes cinco' && only(half, MARKED) && whole.says === 'Para grandes seis' && only(whole, MARKED) && last.says === 'Para grandes seis' && !last.app.length, said([half, whole, last]));
      check('…and the version mark is that of the files that run: at that visit, the version before', !!half.mark && half.mark === back.mark && !!whole.mark && whole.mark !== half.mark && last.mark === whole.mark, [back.mark, half.mark, whole.mark, last.mark].join(' '));
      /* a board changed, and nobody renewed the list */
      const wrong = { files: main('siete'), listed: main('seis'), deploy: 9 };
      const old = await next(wrong), found = await next(wrong);
      await offline(ctx, true);
      const kept = await next(wrong);
      await offline(ctx, false);
      const other = await b.newContext(phone), fresh = await firstVisit(other), shows = await frameText(fresh.p);
      await other.close();
      check('a board changed without renewing the list: a phone that has it shows it as it was, and asks for the files\' sizes', old.opens && old.says === 'Para grandes seis' && !old.app.length && old.sizes > 30, said(old));
      check('…from the next visit on it has the new one, without a connection too; a phone that has it not shows it at once', found.says === 'Para grandes siete' && only(found, MARKED) && kept.opens && kept.says === found.says && /Para grandes siete/.test(shows), said([found, kept]) + ' | ' + shows.slice(0, 40));
      await ctx.close();
      /* a browser that cannot work out a file's version, nor let go of a request, in a window that has no worker */
      site.set({ files: main('nueve'), listed: {}, deploy: 10 });
      const poor = await b.newContext({ ...phone, serviceWorkers: 'block' }), good = await b.newContext({ ...phone, serviceWorkers: 'block' });
      await poor.addInitScript(() => { Object.defineProperty(Crypto.prototype, 'subtle', { value: undefined }); window.AbortController = undefined; });
      const marks = [];
      for (const c of [poor, good, poor]) { const v = await visit(c); marks.push([/Epáy/.test(v.t), await markOf(v.p)]); await v.p.close(); }
      await poor.close(); await good.close();
      check('a browser with no crypto.subtle, no AbortController and no worker opens the app, with the same version mark', marks.every(([opens, m]) => opens && m && m === marks[1][1]), said(marks));
    } finally { await site.close(); }
  }

  // 86. the first screens first: the first screen shows while the boards of the games are still on their way (held back
  //     here, as on a slow line), a few of them asked for. The voice of the grade, which would hold them up, is asked
  //     for after the last of them. A game opened before its board says «Ya viene…» in its place (nothing the eye can
  //     see in the first half second), with the focus on that title, and its board goes ahead of the others; where it
  //     takes long there is a way back, and the phone's own Back leads there too. Once it comes it opens there by
  //     itself, the focus on its title, drawn as large as a small phone's window lets it; and a finger that went on
  //     tapping meanwhile chooses nothing on it. A tale waits for the board of its scenes. What stands in the place of
  //     a board that does not come can be read on every screen, on the paper of the tales as on the night, and gives
  //     way to the screen once the phone is back online. A night still opens on the words from before, also for a child
  //     who is quicker than their board. The version mark is that of the files the app started with; so a record set
  //     aside before those boards have come («Abrir sin lo jugado») stays aside when the same app opens again
  if (want(86)) {
    /* a page whose requests for those boards wait until go() */
    const holding = async (ctx) => {
      const p = await ctx.newPage(), asked = []; let go;
      const held = new Promise((ok) => { go = ok; });
      await p.route(GAMES, async (route) => { asked.push(GAMES.exec(route.request().url())[1]); await held; route.continue().catch(() => {}); });
      const until = async (re) => { let t = ''; for (let i = 0; i < 60 && !re.test(t); i++) { await p.waitForTimeout(250); t = await screenText(p).catch(() => ''); } return t; };
      const store = (n) => p.evaluate((n) => { const C = window.tpCourse; C.store(C.sample('g1', 'L2', n)); }, n);
      return { p, asked, go, until, store };
    };
    const came = (p) => p.evaluate(() => performance.getEntriesByType('resource').filter((r) => /\.dc\.html/.test(r.name)).length);
    {
      const ctx = await b.newContext({ ...routed, viewport: { width: 360, height: 640 } });
      const { p, asked, go, until, store } = await holding(ctx);
      await p.goto(SITE);
      const t = await until(/Epáy/); await p.waitForTimeout(500);
      check('a first visit: the first screen shows while the boards of the games are on their way, a few of them asked for', /Epáy/.test(t) && asked.length > 0 && asked.length < 8, `${asked.join(', ')} asked for: ${t.slice(0, 40)}`);
      /* the big star, whose board is far down the list */
      const order = [];
      p.on('request', (r) => { const m = /\/project\/([\w-]+)\.(dc\.html|js)/.exec(r.url()); if (m) order.push(m[1]); });
      await store(3); asked.length = 0;
      await p.reload(); await until(/^1\.º grado/); await p.waitForTimeout(500);
      const before = asked.slice();
      /* (how much of the message can be seen the moment it is on the page) */
      await p.evaluate(() => {
        const at = document.getElementById('frame'), seen = () => { let o = 1; for (let e = document.querySelector('#frame h1'); e && e !== at; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
        new MutationObserver((l, self) => { if (/^Ya viene/.test((document.querySelector('#frame h1') || {}).textContent)) { window.__atFirst = seen(); self.disconnect(); } }).observe(at, { childList: true, subtree: true });
      });
      await p.getByRole('link', { name: /¡Vamos!/ }).first().click(); await p.waitForTimeout(200);
      const t1 = await screenText(p), f1 = await focusedText(p);
      await p.waitForTimeout(1300);
      const shown = await p.evaluate(() => { const h = document.querySelector('#frame h1'); let o = 1; for (let e = h; e && e.id !== 'frame'; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; }), atFirst = await p.evaluate(() => window.__atFirst);
      check('a tap that reaches a game before its board: «Ya viene…» in its place, not seen at first, the focus on it, and the board asked for ahead of the others', /^Ya viene…$/.test(t1) && f1 === 'H1 Ya viene…' && atFirst === 0 && shown === 1 && !before.includes('Check') && asked.includes('Check'),
        `«${t1}», focus: ${f1}, seen at first: ${atFirst}, after a moment: ${shown}; asked for before it: ${before.join(', ')}, then ${asked.slice(before.length).join(', ')}`);
      const early = await p.getByRole('button', { name: /^Volver$/ }).count();
      await p.waitForTimeout(6000);
      await clickName(p, 'button', /^Volver$/);
      const t2 = await screenText(p), f2 = await focusedText(p);
      await clickName(p, 'link', /¡Vamos!/); const t3 = await screenText(p);
      await p.goBack(); await p.waitForTimeout(700);
      const t4 = await screenText(p), f4 = await focusedText(p);
      check('…while it takes long, a way back: «Volver», after some seconds, and the phone\'s own; both leave the focus on the path\'s title', !early && [t2, t4].every((x) => /^1\.º grado/.test(x)) && /^Ya viene/.test(t3) && /^H1 ./.test(f2) && f2 === f4, [t2, t3, t4].map((x) => x.slice(0, 24)).join(' | ') + ` | focus: ${f2}, ${f4}`);
      await clickName(p, 'link', /¡Vamos!/);
      const wide = () => p.evaluate(() => Math.round(document.getElementById('box').getBoundingClientRect().width));
      const w1 = await wide();
      go();
      const t5 = await until(/Mbyja guasu|Pregunta|de 5/i), f5 = await focusedText(p), st = await p.evaluate(APPSTATE);
      await p.waitForTimeout(300);
      const w2 = await wide();
      /* (and opened again, with its board there) */
      await p.goBack(); await p.waitForTimeout(700); await clickName(p, 'link', /¡Vamos!/);
      const w3 = await wide(), again = await screenText(p);
      check('…once the board comes the game opens by itself, the focus on its title, drawn as large as with its board there from the start', st && st.screen === 'Check' && !/Ya viene/.test(t5) && /^H1 /.test(f5) && !/Ya viene/.test(f5) && w1 < w2 && w2 === w3 && /Mbyja guasu/i.test(again),
        `${t5.slice(0, 50)} | ${f5} | ${w1}, then ${w2} px wide; opened again ${w3}: ${again.slice(0, 24)}`);
      for (let i = 0; i < 40 && !order.includes('tp-sound-g1'); i++) await p.waitForTimeout(250);
      const last = order.indexOf('tp-sound-g1');
      check('the voice of the grade is asked for once all of those have been', last > 0 && asked.length >= 19 && asked.every((n) => order.indexOf(n) < last), order.slice(order.lastIndexOf('App')).join(', '));
      await ctx.close();
    }
    {
      const ctx = await b.newContext(routed), { p, go, until, store } = await holding(ctx);
      await p.goto(SITE); await until(/Epáy/);
      await store(5); await p.reload(); await until(/^1\.º grado/);
      await clickName(p, 'link', /¡Vamos!/);
      const says = await p.getByRole('link', { name: /^Jaha!/ }).first().innerText();
      await clickName(p, 'link', /^Jaha!/);
      const t = await screenText(p);
      go();
      const t1 = await until(/Nemandu/), f1 = await focusedText(p);
      check('a night opens on the words from before, also with a tap that comes before their board', /Te acordás/.test(says) && /^Ya viene…$/.test(t) && /Nemandu'ápa/.test(t1) && /^H1 Nemandu/.test(f1), `the button: ${says.replace(/\s+/g, ' ')} | ${t} | ${t1.slice(0, 40)} | ${f1}`);
      await ctx.close();
    }
    {
      /* the message in the place of every one of those screens, whose boards do not come */
      const ctx = await b.newContext(routed), p = await ctx.newPage(), inks = [];
      await p.goto(SITE); await p.waitForSelector('text=Epáy');
      await p.evaluate(() => { const C = window.tpCourse; C.store(Object.assign(C.sample('g3', 'L2', 5), { started: true })); });
      await p.route(GAMES, (r) => r.abort());
      await p.reload(); await p.waitForSelector('text=UNIDAD');
      const open = async (name) => { await p.evaluate(`void ${APP}.setState({ screen: '${name}' })`); await p.waitForFunction(() => /^(Ya viene|Esta pantalla)/.test((document.querySelector('#frame h1') || {}).textContent)); await p.waitForTimeout(100); };
      for (const name of GAME_NAMES.filter((n) => n !== 'Scene')) {
        await open(name);
        /* the contrast between the title and what is beside it, from a photograph (the sky's ground goes from the
           dawn's orange to the night) */
        await p.waitForTimeout(500);
        inks.push([name, await p.evaluate(async (png) => {
          const light = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
          const title = document.querySelector('#frame h1'), at = title.getBoundingClientRect(), ink = light(getComputedStyle(title).color);
          const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode();
          const c = document.createElement('canvas'), g = c.getContext('2d'), k = im.width / innerWidth; c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0);
          const beside = light([...g.getImageData(Math.round((at.left + 3) * k), Math.round((at.top + at.height / 2) * k), 1, 1).data].slice(0, 3).join(', '));
          return (Math.max(ink, beside) + 0.05) / (Math.min(ink, beside) + 0.05);
        }, (await p.screenshot()).toString('base64'))]);
      }
      check('the message in the place of a screen whose board has not come can be read on every one of them', inks.length === GAME_NAMES.length - 1 && inks.every(([, ratio]) => ratio >= 4.5), inks.map(([name, ratio]) => name + ' ' + ratio.toFixed(1)).join(', '));
      /* …and the screen comes by itself, whoever asked for its board */
      await open('Sky'); await p.waitForFunction(() => /^Esta pantalla/.test(document.querySelector('#frame h1').textContent));
      const t = await screenText(p);
      /* (the app asks for all of them by itself now and then, dc.js askLate: once it has, the next time is 20 s off) */
      const asked = new Set(); let last = Date.now();
      p.on('request', (r) => { const m = GAMES.exec(r.url()); if (m) { asked.add(m[1]); last = Date.now(); } });
      for (let i = 0; i < 450 && (asked.size < 20 || Date.now() - last < 1500); i++) await p.waitForTimeout(100);
      await p.unroute(GAMES); await p.waitForTimeout(500);
      const still = await screenText(p), since = Date.now();
      await p.evaluate(() => window.dispatchEvent(new Event('online')));
      let sky = '';
      for (let i = 0; i < 60 && !/^El cielo/.test(sky); i++) { await p.waitForTimeout(100); sky = await p.evaluate(() => (document.querySelector('#frame h1') || {}).textContent); }
      const soon = Date.now() - since;
      check('…and once the phone is back online the screen comes in its place, with no tap', /todavía no llegó/.test(t) && /todavía no llegó/.test(still) && /^El cielo/.test(sky) && soon < 3000, `${t.slice(0, 40)} → ${sky} after ${soon} ms`);
      await ctx.close();
    }
    {
      /* a tale, whose scenes are a board of their own */
      const ctx = await b.newContext(routed), p = await ctx.newPage(); let go; const held = new Promise((ok) => { go = ok; });
      await p.goto(SITE); await p.waitForSelector('text=Epáy');
      await p.evaluate(() => { const C = window.tpCourse; C.store(Object.assign(C.sample('g3', 'L2', 5), { started: true })); });
      await p.route('**/project/Scene.dc.html*', async (r) => { await held; r.continue().catch(() => {}); });
      await p.reload(); await p.waitForSelector('text=UNIDAD');
      await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Mombe'u/);
      await p.waitForFunction(() => performance.getEntriesByType('resource').some((r) => /Story\.dc\.html/.test(r.name) && r.responseEnd)); await p.waitForTimeout(1000);
      const t = await screenText(p), few = await p.evaluate(() => document.querySelectorAll('#frame svg').length);
      go(); await p.waitForFunction(() => !/^Ya viene/.test((document.querySelector('#frame h1') || {}).textContent), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
      const t1 = await screenText(p), more = await p.evaluate(() => document.querySelectorAll('#frame svg').length);
      check('a tale is not told while the board of its scenes is on its way', /^Ya viene…$/.test(t) && !/Ya viene|Esta pantalla/.test(t1) && more > few, `${t}, ${few} drawings | then ${t1.slice(0, 60)}, ${more} drawings`);
      await ctx.close();
    }
    {
      /* the version mark on a page with no list of the files, where it is made from their texts */
      const ctx = await b.newContext(routed), { p, go, until } = await holding(ctx), own = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), bare = own.replace(/window\.__tpFiles = \{[^}]*\};/, 'window.__tpFiles = {};');
      await p.route(SITE, (r) => r.fulfill({ contentType: 'text/html', body: bare }));
      await p.goto(SITE); await until(/Epáy/);
      const mark = await p.evaluate(() => window.DC.build()), n = await came(p);
      go();
      await p.waitForFunction((names) => names.every((x) => !window.__tpSite.coming(x)), GAME_NAMES, { timeout: 30000 }).catch(() => {});
      const mark2 = await p.evaluate(() => window.DC.build()), n2 = await came(p);
      check('the version mark is that of what the app started with, also on a page with no list of its files: the boards that come later leave it as it is', bare !== own && !!mark && mark === mark2 && n < n2 && n2 >= 28, `${n} boards there, version ${mark}; ${n2}, version ${mark2}`);
      await ctx.close();
    }
    {
      /* a finger that goes on tapping the sky's sign, where the sky has its way back */
      const ctx = await b.newContext(routed), { p, go, until, store } = await holding(ctx);
      await p.goto(SITE); await until(/Epáy/);
      await store(5); await p.reload(); await until(/^1\.º grado/); await p.waitForTimeout(700);
      const sign = await p.getByRole('link', { name: /Abrí el cielo/ }).first().boundingBox(), seen = [];
      const tapping = async (ms) => {
        for (const end = Date.now() + ms; Date.now() < end;) {
          await p.touchscreen.tap(sign.x + 6, sign.y + sign.height / 2); await p.waitForTimeout(250);
          const t = await p.evaluate(() => document.querySelector('#frame h1').textContent);
          if (t !== seen[seen.length - 1]) seen.push(t);
        }
      };
      await tapping(1800); go(); await tapping(2500);
      const way = await p.getByRole('link', { name: 'Volver al camino' }).boundingBox();
      await p.waitForTimeout(1300);
      await p.touchscreen.tap(sign.x + 6, sign.y + sign.height / 2); await p.waitForTimeout(700);
      const t = await screenText(p);
      check('a finger that goes on tapping while the sky is on its way does not leave it as it comes; once it has rested, a tap in that same place does',
        seen.join() === 'Ya viene…,El cielo de los grados' && !!way && way.x <= sign.x + 6 && way.x + way.width >= sign.x + 6 && /^1\.º grado/.test(t), `${seen.join(' → ')}; then ${t.slice(0, 24)}`);
      await ctx.close();
    }
    {
      const ctx = await b.newContext(routed), broken = breaking("localStorage.getItem('zz-break-main') && this.props.app && this.props.app.gradeSet");
      const { p, go, until, store } = await holding(ctx);
      await p.route('**/project/Main.dc.html*', broken);
      await p.goto(SITE); await until(/Epáy/);
      await store(1); await p.evaluate(() => localStorage.setItem('zz-break-main', '1'));
      await p.reload(); await until(/Algo no salió bien/);
      await clickName(p, 'button', /Abrir otra vez/);
      await clickName(p, 'button', /Abrir sin lo jugado/);
      const t = await until(/Epáy/), n = await came(p), mark = await p.evaluate(() => window.DC.build()), aside = await kept(p, KEY + '-aside');
      go();
      for (let i = 0; i < 60 && (await came(p)) < 28; i++) await p.waitForTimeout(250);
      const mark2 = await p.evaluate(() => window.DC.build());
      await p.evaluate(() => localStorage.removeItem('zz-break-main'));
      const q = await ctx.newPage(); await q.route('**/project/Main.dc.html*', broken);
      await q.goto(SITE, { waitUntil: 'networkidle' }); await q.waitForTimeout(600);
      const s = await q.evaluate(APPSTATE), still = await kept(q, KEY + '-aside');
      check('a record set aside before the boards of the games have come stays aside when the same app opens again', /Epáy/.test(t) && n < 28 && aside && !!mark && mark === mark2 && s && s.screen === 'Welcome' && !!still,
        `${n} boards there, version ${mark}, then ${mark2}; ${s && s.screen}, ${still ? 'set aside still' : 'given back'}`);
      await ctx.close();
    }
  }

  // 87. letters made larger with a game open, in the phone's own settings: the board is measured again though nothing
  // tells the page, all of it is there, the last line and the tale's page included, and its words are larger on the
  // glass too; a game whose lines have the room is drawn no smaller than its whole height asks. And a card that gets
  // its words, after a miss or as the right one, keeps a picture to see, and the drawing its size; a long word keeps
  // inside its box, each row of words within the border of its card, a sentence put together on its card, and what is
  // written in Mborevi'i's bubble on the screen and over no picture; and of what is spoken at home all three answers
  // show
  if (want(87)) {
    /* how large the largest word in Guarani is on the glass, and what of the screen is not whole: a line of text
       outside the window or cut by its card, a button */
    const ctx = await b.newContext({ ...phone, viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' }), p = await ctx.newPage(), cut = [], less = [];
    const go = async (js) => { await p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(350); };
    const look = () => p.evaluate(() => {
      const f = document.getElementById('frame'), s = f.getBoundingClientRect().width / 390, out = []; let word = 0;
      const name = (e) => (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 30);
      const hidden = (e) => { for (; e && e !== f; e = e.parentElement) { const c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity < 0.05 || /rect\(0/.test(c.clip)) return true; } return false; };
      /* what of the window, and of what cuts it, is there for it */
      const room = (e) => { let top = 0, foot = innerHeight; for (let a = e.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowY !== 'visible') { const r = a.getBoundingClientRect(); top = Math.max(top, r.top); foot = Math.min(foot, r.bottom); } return [top, foot]; };
      const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const e = w.currentNode.parentElement; if (!w.currentNode.data.trim() || e.closest('style, script, svg') || hidden(e)) continue;
        const g = document.createRange(); g.selectNodeContents(w.currentNode); const [top, foot] = room(e), high = parseFloat(getComputedStyle(e).fontSize) * s;
        for (const r of g.getClientRects()) { const blank = Math.max(0, (r.height - high) / 2); if (r.width > 1 && (r.top + blank < top - 1 || r.bottom - blank > foot + 1)) { out.push(name(e)); break; } if (e.closest('[lang="gn"]')) word = Math.max(word, r.height); }
      }
      f.querySelectorAll('a[href], button').forEach((e) => { const r = e.getBoundingClientRect(), [top, foot] = room(e); if (r.height > 2 && !hidden(e) && (r.top < top - 1 || r.bottom > foot + 1)) out.push('the button ' + name(e)); });
      return { word, s, out: [...new Set(out)] };
    });
    await seeded(p, `return Object.assign(C.sample('g3', 'L2', 9), { home: 'g3' });`);
    /* (of each question map, the page with the most to read) */
    for (const [id, game, state] of [['g1u02n1', 'letters'], ['g1u05n1', 'pick'], ['g2u06n3', 'song'], ['g3u01n1', 'meet'], ['g3u02n1', 'tale'], ['g3u02n2', 'wh', { t: 1, q: 1, open: true }], ['g3u05n2', 'wh', { t: 1, q: 2, open: true }], ['g3u04n1', 'steps'], ['g3u05n1', 'why'], ['g3u05n3', 'stars'],
      ['g3u06n1', 'who'], ['g3u06n2', 'riddle'], ['g3u06n2', 'mine', { part: 'tell', who: 'karumbe' }], ['g3u06n3', 'verse'], ['g3u06n3', 'verse', { part: 'mine', pick: { who: 'mborevii', a: 'rhea', b: 'stone' } }]]) {
      await aA(p, 1); await go("app.act.go('Main');");
      await go(`const C = window.tpCourse; app.setState({ cur: '${id}', game: '${game}', screen: C.screenOf('${game}', C.session('${id}')), walk: null, warmed: '${id}' });`);
      if (state) { await p.evaluate(`((b) => { b.setState(${JSON.stringify(state)}); })(${BOARD('onBack')})`); await p.waitForTimeout(500); }
      const was = await look(); was.out.forEach((x) => cut.push(game + ': ' + x));
      for (const by of [1.15, 1.3]) {
        await aA(p, by); await p.waitForTimeout(200); const now = await look();
        now.out.forEach((x) => cut.push(game + ', letters ' + by + ' times larger: ' + x)); if (now.word < (1 + (by - 1) / 8) * was.word) less.push(game + ' ' + by + ': ' + Math.round(was.word) + ' px, then ' + Math.round(now.word));
        if (game === 'pick' && now.s < 0.995 * 664 / (844 - 56)) less.push('pick, whose lines have the room, is drawn smaller: ' + [was.s, now.s].map((x) => x.toFixed(3)).join(', '));
      }
    }
    check('letters made larger with a game open: all of it is still there', !cut.length, cut.slice(0, 6).join(' | '));
    check('…and its words are larger on the glass', !less.length, less.join(' | '));
    /* (always the same questions: the last two big stars have the longest tasks there are, and one of them is the answer) */
    const small = [], jumps = []; let seen = 0;
    for (const [id, game, method, salt] of [['g1u01n1', 'pick', 'roundsOf', 'fit1'], ['g2u03n2', 'read', 'roundsOf', 'fit1'], ['g3u01c', '', 'questions', 'fit7'], ['g3u02c', '', 'questions', 'fit12']]) for (const by of [1.15, 1.3]) {
      const board = (js) => p.evaluate(`((b) => { ${js} })(${BOARD(method)})`), name = `${id} ${game || 'the big star'}, letters ${by} times larger`;
      await aA(p, by); await go(`window.__tpSalt = '${salt}'; app.act.go('Main');`);
      await go(`const C = window.tpCourse; app.setState({ cur: '${id}', game: '${game}' || null, screen: '${game}' ? C.screenOf('${game}', C.session('${id}')) : 'Check', walk: null, warmed: '${id}' });`);
      const rounds = await board('return b.renderVals().dots.length;'); let was = 0;
      for (let r = 0; r < rounds; r++) for (const [what, state] of [['opens', { wrong: [], right: false }], ['after two misses', { wrong: [0, 1] }], ['answered', { right: true }]]) {
        await board(`b.setState(${JSON.stringify(Object.assign({ r }, state))});`); await p.waitForTimeout(60);
        const now = await p.evaluate(() => ({ s: document.getElementById('frame').getBoundingClientRect().width / 390,
          pics: [...document.querySelectorAll('#frame [data-need] button > svg[viewBox="0 0 100 100"]')].map((e) => { const c = e.getBoundingClientRect(); return Math.round(Math.min(c.width, c.height)); }) }));
        seen += now.pics.length; was = was || now.s;
        if (Math.min(...now.pics) < 40) small.push(`${name}, question ${r + 1} ${what}: pictures of ${now.pics} px`);
        if (Math.abs(now.s / was - 1) > 0.06) jumps.push(`${name}, question ${r + 1} ${what}: ${was.toFixed(3)}, then ${now.s.toFixed(3)}`);
      }
    }
    /* (and the cards of a night whose words are whole sentences, of up to four lines, and the answers of a tale's questions) */
    for (const by of [1.15, 1.3]) for (const [id, screen, game, least] of [['g3u01n3', 'Tonight', null, 24], ['g3u02n2', 'Map', 'wh', 40], ['g3u05n2', 'Map', 'wh', 40]]) {
      await aA(p, by); await go("window.__tpSalt = 'fit1'; app.act.go('Main');");
      await go(`app.setState({ cur: '${id}', game: ${JSON.stringify(game)}, screen: '${screen}', walk: null, warmed: '${id}' });`);
      const asks = game ? await p.evaluate(`((C) => C.talesOf(C.session('${id}')).slice(0, 2).flatMap((tale, t) => C.kindsOf(tale).map((_, q) => ({ t, q, right: false, wrong: [] }))))(window.tpCourse)`) : [null];
      for (let k = 0; k < asks.length; k++) {
        if (asks[k]) { await p.evaluate(`((b) => { b.setState(${JSON.stringify(asks[k])}); })(${BOARD('onBack')})`); await p.waitForTimeout(60); }
        const pics = await p.evaluate(() => [...document.querySelectorAll('#frame [data-need] button > svg[viewBox="0 0 100 100"]')].map((e) => { const c = e.getBoundingClientRect(); return Math.round(Math.min(c.width, c.height)); }));
        seen += pics.length; if (!pics.length || Math.min(...pics) < least) small.push(`${id} ${screen}, letters ${by} times larger${game ? ', question ' + (k + 1) : ''}: pictures of ${pics} px`);
      }
    }
    check('…and a card that gets its words keeps a picture to see', seen > 500 && !small.length, small.slice(0, 4).join(' | ') || seen + ' pictures');
    check('…the drawing as large as the first question was', !jumps.length, jumps.slice(0, 4).join(' | '));
    /* a long word in its box, a sentence written in Mborevi'i's bubble (the voice off) on the screen, over no title and
       over no picture there is to choose, a sentence put together on its card, the word of a star beside it
       (the deal is always the same here too: with this one the day game asks for its three longest sentences) */
    const out = []; let long = 0;
    const SOME = [['g1u05n3', ''], ['g1u01n1', ''], ['g3u02n3', 'make'], ['g3u02n2', 'wh'], ['g3u05n2', 'wh'], ...[0, 1, 2, 3, 4, 5].map((r) => ['g1u05n3', 'read', { r }]),
      ['g1u06n3', 'meet', { i: 1, said: true, voiced: false }], ['g1u06n1', 'pick', { r: 1, said: true, voiced: false }], ['g2u05c', 'check', { r: 3, said: true, voiced: false }],
      ['g2u06n2', 'twister', { r: 1, stars: { 0: 1 } }], ...[0, 1, 2, 3, 4, 5].map((q) => ['g3u04n2', 'day', { q, right: true, said: true, voiced: true }]), ...[0, 1, 2].map((r) => ['g3u04n2', 'sentence', { r, done: true }]),
      ...[0, 1, 2, 3, 4, 5].map((q) => ['g3u05n1', 'why', { q, right: true, said: true, voiced: true }]), ['g3u05n1', 'why', { q: 0, wrong: [0], oops: true }], ['g3u05n1', 'why', { q: 5, finished: true, home: 3, bye: true }],
      ...[3, 4, 5].map((page) => ['g3u05n2', 'tale', { p: page }]),
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((q) => ['g3u05n3', 'stars', { q, right: true, said: true, voiced: true, awake: q > 4 }]), ['g3u05n3', 'stars', { q: 5, awake: true, said: true }], ...[1, 2].map((bye) => ['g3u05n3', 'stars', { q: 8, awake: true, finished: true, bow: true, bye }]),
      ...[0, 1, 2].map((q) => ['g3u06n1', 'who', { q, k: 1, right: true, clear: true, put: true, sign: true }]), ['g3u06n1', 'who', { q: 2, finished: true, bye: true }],
      ...[0, 1, 2, 3, 4].map((q) => ['g3u06n2', 'riddle', { q, when: 'told', up: true, given: 1, light: 0, named: true }]), ['g3u06n2', 'riddle', { q: 4, when: 'told', finished: true, chosen: 4, light: -2, named: true }],
      ...['karumbe', 'ñandu guasu', "guyra'i"].map((who) => ['g3u06n2', 'mine', { part: 'tell', who }]), ['g3u06n2', 'mine', { part: 'lost', who: 'mbói', given: [], lost: true }],
      ...[['karumbe', 'wind', 'star'], ['anguja', 'rhea', 'toad'], ['mborevii', 'monkey', 'stone']].flatMap(([who, a, b]) => ['told', 'mine', 'end'].map((part) => ['g3u06n3', 'verse', { part, p: part === 'told' ? 3 : -1, pick: { who, a, b }, star: part === 'end' }]))];
    const LARGE = [['g2u03n1', 'pick', { r: 0, wrong: [0, 1, 2] }], ['g1u06c', 'check', { r: 1, wrong: [0, 1, 2] }], ['g2u03n1', 'pick', { r: 0, said: true, voiced: false }], ['g2u05n2', 'place', { r: 0, said: true, voiced: false }]];
    for (const [size, by, list] of [[[390, 664], 1.15, SOME], [[390, 664], 1.3, SOME], [[360, 640], 1.5, LARGE], [[360, 640], 1.8, [['g2u06n2', 'twister', { r: 1, stars: { 0: 1 } }]]]]) for (const [id, game, state] of list) {
      await p.setViewportSize({ width: size[0], height: size[1] }); await aA(p, by); await go("window.__tpSalt = 'fit1'; app.act.go('Main');");
      await go(`const C = window.tpCourse, k = '${game}'; app.setState({ grade: '${id.slice(0, 2)}', voice: false, cur: '${id}', game: k && k !== 'check' ? k : null, screen: !k ? 'Tonight' : k === 'check' ? 'Check' : C.screenOf(k, C.session('${id}')), walk: null, warmed: '${id}' });`);
      if (state) { await p.evaluate(`((b) => { const s = ${JSON.stringify(state)}; if ('${game}' === 'sentence') { const w = b.wordsList[s.r]; s.got = w.parts.slice(); s.used = w.parts.map((_, k) => k); } b.setState(s); })(${BOARD('onBack')})`); await p.waitForTimeout(150); }
      const [n, bad] = await p.evaluate(([slack, tale, found]) => {
        const f = document.getElementById('frame'), x = f.getBoundingClientRect(), s = x.width / 390, bad = []; let n = 0;
        for (const e of f.querySelectorAll('div, h1, span')) {
          if (e.firstElementChild || !e.textContent.trim() || getComputedStyle(e).display === 'inline') continue;
          n++; const r = e.getBoundingClientRect(), what = '«' + e.textContent.trim().slice(0, 30) + '»';
          if (e.scrollWidth > e.clientWidth + 8 && !/rect\(0/.test(getComputedStyle(e).clip)) bad.push(what + ' ' + (e.scrollWidth - e.clientWidth) + ' px out of its box');
          else if (r.right > x.right + 1 || r.left < x.left - 1) bad.push(what + ' off the screen');
        }
        /* (a line for a screen reader alone is clipped away) */
        const quiet = (e) => { for (; e && e !== f; e = e.parentElement) if (/rect\(0/.test(getComputedStyle(e).clip)) return true; return false; };
        /* and each row of words on its own card or button, within its border */
        const boxed = (e) => { for (; e && e.offsetWidth < 380; e = e.parentElement) { const c = getComputedStyle(e); if (c.display !== 'inline' && (parseFloat(c.borderTopWidth) || !/, 0\)$/.test(c.backgroundColor))) return e; } return null; };
        const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          const e = w.currentNode.parentElement, seen = w.currentNode.data.trim() && !e.closest('style, script, svg') && !quiet(e), box = seen && boxed(e), g = document.createRange();
          g.selectNodeContents(w.currentNode);
          if (seen && [...g.getClientRects()].some((r) => r.right > x.right + 1 || r.left < x.left - 1)) bad.push('«' + w.currentNode.data.trim().slice(0, 30) + '» off the screen');
          if (!box) continue;
          const q = box.getBoundingClientRect(), edge = parseFloat(getComputedStyle(box).borderTopWidth) * s;
          for (const r of g.getClientRects()) {
            const blank = Math.max(0, (r.height - parseFloat(getComputedStyle(e).fontSize) * s) / 2), over = Math.max(q.left - r.left, r.right - q.right, q.top + edge - r.top - blank, r.bottom - blank - q.bottom + edge);
            if (r.width > 1 && over > slack) { bad.push('«' + w.currentNode.data.trim().slice(0, 30) + '» ' + over.toFixed(1) + ' px over the edge of its card'); break; }
          }
          /* (and a tile that lies on a card, within that) */
          const card = getComputedStyle(box).position !== 'absolute' && boxed(box.parentElement), c = card && card.getBoundingClientRect();
          if (c && Math.max(c.left - q.left, q.right - c.right) > 1) bad.push('the tile «' + box.textContent.trim().slice(0, 30) + '» ' + Math.max(c.left - q.left, q.right - c.right).toFixed(1) + ' px past its card');
        }
        const bubble = f.querySelector('[role="status"] > div'), title = bubble && bubble.closest('[data-need] > div').querySelector('div[lang="gn"]:not([role])');
        if (title) { const a = bubble.getBoundingClientRect(), b = title.getBoundingClientRect(); if (a.right > b.left && a.bottom > b.top + 9 * s) bad.push('the bubble over «' + title.textContent + '», ' + Math.round((a.bottom - b.top) / s) + ' px'); }
        if (bubble) for (const e of f.querySelectorAll('[data-need] button > svg[viewBox="0 0 100 100"]')) {
          const a = bubble.getBoundingClientRect(), b = e.getBoundingClientRect(), high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (a.right > b.left && a.left < b.right && high > 3 * s) bad.push('the bubble over a picture, ' + Math.round(high / s) + ' of its ' + Math.round(b.height / s) + ' px');
        }
        /* (what the stars say in a tale's scene is part of the picture: in its row of the bubble, however large the
           letters) */
        const words = tale ? [...f.querySelectorAll('[aria-hidden="true"] div[style*="height: 29px"] > span')] : [];
        if (tale && !words.length) bad.push('nobody says anything in the scene');
        for (const e of words) {
          const r = e.getBoundingClientRect(), q = e.parentElement.getBoundingClientRect(), blank = (r.height - parseFloat(getComputedStyle(e).fontSize) * s) / 2, over = Math.max(q.top - r.top - blank, r.bottom - blank - q.bottom);
          if (over > 1) bad.push('«' + e.textContent + '» in the bubble of the scene, ' + over.toFixed(1) + ' px over its row');
        }
        /* (the word of a star just found is written beside it, not over it) */
        if (found) {
          const tag = f.querySelector('[aria-hidden="true"][style*="width: 140px"] > [lang="gn"]'), word = tag ? tag.textContent : '?';
          const star = [...f.querySelectorAll('button[aria-label^="Estrella"]')].filter((e) => e.getAttribute('aria-label').indexOf(', ' + word) > 0)[0];
          if (!star) bad.push('the star found has no word beside it');
          else {
            const t = tag.getBoundingClientRect(), r = star.getBoundingClientRect(), a = r.left + r.width / 2, b = r.top + r.height / 2;
            if (a > t.left && a < t.right && b > t.top - 6 * s && b < t.bottom + 6 * s) bad.push('«' + word + '» lies over its star');
          }
        }
        return [n, bad];
      }, [by > 1.5 ? 4 : 1.5, game === 'tale', game === 'stars' && !!state.right]);
      long += n; for (const x of bad) out.push(`${id} ${game || 'tonight'}, letters ${by} times larger: ${x}`);
    }
    check('…a long word keeps inside its box, a sentence on its card, and one in his bubble on the screen, over no title or picture', long > 150 && !out.length, out.slice(0, 5).join(' | ') || long + ' lines');
    /* what is spoken at home has three answers, and the last is seen to be there */
    const third = [];
    for (const [w, h] of [[390, 664], [360, 640]]) {
      await p.setViewportSize({ width: w, height: h }); await aA(p, 1.3); await go("app.act.go('Main');"); await go("app.setState({ screen: 'Home', walk: null });");
      const [low, foot] = await p.evaluate(() => {
        const f = document.getElementById('frame'), e = [...f.querySelectorAll('button *, a *')].find((x) => !x.firstElementChild && x.textContent.trim() === 'Las dos por igual');
        let foot = innerHeight; for (let a = e; a; a = a.parentElement) if (getComputedStyle(a).overflowY !== 'visible') foot = Math.min(foot, a.getBoundingClientRect().bottom);
        return [e.getBoundingClientRect().bottom, foot].map(Math.round);
      });
      third.push(`${w}x${h}: ends at ${low}, of ${foot} in sight`); if (low > foot) third.bad = true;
    }
    check('…and of what is spoken at home all three answers show', !third.bad, third.join('; '));
    /* (the empty top of the page is cut for that, as in any short window, but not where a phone's status bar lies over it) */
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, bottom: 34, left: 0, right: 0 } });
    await p.setViewportSize({ width: 390, height: 664 }); await p.waitForTimeout(350);
    const [head, foot] = await p.evaluate(() => { const f = document.getElementById('frame'); return [f.querySelector('h1').getBoundingClientRect().top, [...f.querySelectorAll('button, a')].find((e) => /Jaha/.test(e.textContent)).getBoundingClientRect().bottom].map(Math.round); });
    check('…its title clear of a status bar that lies over the page', head >= 47 && foot <= 664 - 20, `from ${head} px, under a bar of 47; its button ends at ${foot} of 664`);
    await ctx.close();
  }

  // 88. beside a drawing narrower than its window (a tablet's, a phone's with its browser's bars) the band of the
  // path's sky fades away at its sides, and the house's; on a phone it goes on to the edge. The page's own ground goes
  // on there with the screen's: no straight edge beside a big star, the star that lights up after it, the grades' sky,
  // the strip of the vowels or the fireflies' hills
  if (want(88)) {
    /* (from a photograph: the rows where the colour 3 px inside a side of the drawing is not the one 2 px outside it. A
       star that the side cuts is a few of them; the band was a third) */
    const sides = [], edges = [];
    for (const [w, h] of [[768, 1024], [390, 664], [390, 844]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' }), p = await ctx.newPage();
      await seeded(p, `return Object.assign(C.sample('g3', 'L1', 6), { home: 'g3' });`); await p.waitForTimeout(400);
      const seam = async () => p.evaluate(async (png) => {
        const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode();
        const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0);
        const r = document.getElementById('box').getBoundingClientRect(), at = (x) => g.getImageData(Math.round(x), 0, 1, im.height).data;
        if (r.left < 4) return null;
        return [[r.left, -1], [r.right, 1]].map(([x, d]) => { const out = at(x + 2 * d), inn = at(x - 3 * d); let n = 0; for (let y = 0; y < im.height; y++) if ([0, 1, 2].some((k) => Math.abs(out[4 * y + k] - inn[4 * y + k]) > 6)) n++; return n; });
      }, (await p.screenshot()).toString('base64'));
      const main = await seam();
      const ends = () => p.evaluate(() => [...document.querySelectorAll('#frame linearGradient[gradientUnits="userSpaceOnUse"]')].map((e) => [e.firstElementChild, e.lastElementChild].map((x) => getComputedStyle(x).stopOpacity).join()));
      const path = await ends();
      await p.evaluate(`((app) => { app.act.open('g3u01n2', 'house'); })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(600);
      sides.push({ seam: main, path, house: await ends() });
      for (const [name, js] of [['a big star', "app.setState({ cur: 'g1u03c', game: null, screen: 'Check', walk: null, earned: null });"], ['the sky', "app.act.go('Sky');"],
        ['a new star', "app.setState({ cur: 'g3u01c', game: null, screen: 'Shine', walk: null, earned: null });"], ['the fireflies', "app.setState({ cur: 'g3u03n3', game: 'jars', screen: 'Jars', walk: null, warmed: 'g3u03n3' });"],
        ['the vowels', "app.setState({ cur: 'g1u02n1', game: 'letters', screen: 'Letters', walk: null, warmed: 'g1u02n1' });"]]) {
        await p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(900);
        const rows = await seam(); if (h === 844 ? rows && !/vowels|fireflies/.test(name) : !rows || Math.max(...rows) > 24) edges.push(w + 'x' + h + ' ' + name + ': ' + JSON.stringify(rows));
      }
      await ctx.close();
    }
    const all = (list, is) => list.length > 1 && list.every((x) => x === is);
    check('beside a drawing narrower than its window the band of the sky fades away, on the path and at the house; on a phone it goes on to the edge',
      sides.slice(0, 2).every((x) => x.seam && Math.max(...x.seam) < 60 && all(x.path, '0,0') && all(x.house, '0,0')) && !sides[2].seam && all(sides[2].path, '1,1') && all(sides[2].house, '1,1'), JSON.stringify(sides));
    check('…and there is no straight edge beside a big star, a new one, the sky of the grades, the strip of the vowels and the fireflies\' hills', !edges.length, edges.join(' | '));
  }

  // 89. who goes first. On a first visit the voice of the grade, by far the largest file, waits for the boards of the
  //     games and for the site's worker: on most lines whatever is asked for after it comes after it, and a connection
  //     that broke meanwhile would leave nothing on the phone. (It does not wait for ever: a board that hangs holds it
  //     up for half a minute.) A worker whose file the line dropped is asked for again, some seconds later and as soon
  //     as the phone is back online, and that visit too leaves the whole app on the phone. After a deploy that changed
  //     the games, a phone that has the voice does not wait for them to be heard. And the boards of the games, which a
  //     phone that has them all gets at once, are read once the first screen has been painted, when nobody has touched
  //     it for a moment; the one whose screen is opened, at once
  if (want(89)) {
    /* what a child who has played so many nights keeps */
    const nights = await (async () => {
      const ctx = await b.newContext(routed), p = await ctx.newPage();
      await p.goto(SITE); await p.waitForSelector('text=Epáy');
      const was = await p.evaluate((key) => [0, 1, 2, 3].map((n) => { const C = window.tpCourse; C.store(C.sample('g1', 'L2', n)); return localStorage.getItem(key); }), KEY);
      await ctx.close();
      return was;
    })();
    /* a phone that has that, and nothing of the site */
    const played = async (n, o) => { const ctx = await b.newContext(o); await ctx.addInitScript(([key, was]) => { try { if (!localStorage.getItem(key)) localStorage.setItem(key, was); } catch (e) {} }, [KEY, nights[n]]); return ctx; };
    const VOICE = /tp-sound-g1\.js/, WORKER = /\/sw\.js$/;
    {
      const site = await pagesLike(), { visit, words, copied, offline } = visits(site);
      try {
        /* the worker's file comes two seconds late */
        site.set({ watch: /./, slow: [WORKER, 2000] });
        const ctx = await played(2, phone), v = await visit(ctx), said = await words(v.p), asks = site.asks();
        const at = (re) => asks.find((a) => re.test(a.url)), voice = at(VOICE), games = asks.filter((a) => GAMES.test(a.url));
        check('a first visit asks for the voice of the grade once the boards of the games have come and the site\'s worker is there', /^1\.º grado/.test(v.t) && said > 0 && games.length >= 19 && !!voice && [at(WORKER), ...games].every((a) => a && a.at <= voice.came),
          `${games.length} boards, the last ${Math.max(...games.map((a) => a.at)) - asks[0].came} ms after the page; the worker ${at(WORKER) && at(WORKER).at - asks[0].came}; the voice ${voice && voice.came - asks[0].came}`);
        await copied(v.p); await v.p.close();
        /* a deploy that changed the boards of the games, and a line that takes long over them */
        const files = {};
        for (const f of Object.keys(LIST.listed(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')))) if (GAMES.test('/' + f)) files['/' + f] = fs.readFileSync(path.join(ROOT, f), 'utf8') + '\n';
        const n = site.asks().length;
        site.set({ files, slow: [GAMES, 6000], deploy: 'games' });
        const w = await visit(ctx), heard = await words(w.p), came = await w.p.evaluate((re) => performance.getEntriesByType('resource').filter((r) => new RegExp(re).test(r.name)).length, GAMES.source);
        check('after a deploy that changed those boards, a phone that has the voice need not wait for them to be heard', /^1\.º grado/.test(w.t) && heard > 0 && !came && !site.asks().slice(n).some((a) => VOICE.test(a.url)), `${heard} words with their voice, ${came} of the boards there`);
        /* …under whatever address the phone has it: beside its own (where a deploy brought it down again, as each did
           before the list of the files: sw.js, beside), or with the number of the ask that it came at (tp-sound.js) */
        /* (the boards of a visit are let come before the next one: a browser asks a server of this kind for six files at a
           time, and those still on their way would keep the next visit's waiting) */
        const over = async (p) => {
          site.set({ slow: null });
          await p.waitForFunction(([re, all]) => performance.getEntriesByType('resource').filter((r) => new RegExp(re).test(r.name)).length >= all, [GAMES.source, Object.keys(files).length], { timeout: 30000 }).catch(() => {});
          await p.close();
        };
        await over(w.p);
        for (const more of ['&next', '&r=2']) {
          const q = await ctx.newPage(); await q.goto(site.url + 'manifest.webmanifest');
          const moved = await q.evaluate(async (more) => {
            const c = await caches.open('mborevi-rape-1'), r = (await c.keys()).filter((x) => /tp-sound-g1/.test(x.url))[0], hit = await c.match(r), body = await hit.arrayBuffer();
            await c.delete(r); await c.put(r.url.replace(/&.*/, '') + more, new Response(body, { headers: hit.headers }));
            return (await c.keys()).map((x) => x.url).filter((u) => /tp-sound-g1/.test(u)).join(' ');
          }, more);
          await q.close();
          for (const f of Object.keys(files)) files[f] += '\n';
          const n = site.asks().length;
          site.set({ files, slow: [GAMES, 6000], deploy: 'games' + more });
          const x = await visit(ctx), heard = await words(x.p), came = await x.p.evaluate((re) => performance.getEntriesByType('resource').filter((r) => new RegExp(re).test(r.name)).length, GAMES.source);
          check('…also where its copy lies under ' + more, /^1\.º grado/.test(x.t) && heard > 0 && came < 5 && !site.asks().slice(n).some((a) => VOICE.test(a.url)), `${moved.split('/').pop()}: ${heard} words with their voice, ${came} of the boards there`);
          await over(x.p);
        }
        await ctx.close();
        /* a phone in the charge of a worker from before the list, which asks the site for every file: the voice it has
           does not come down again with the visit that brings today's worker */
        {
          site.set({ files: { '/sw.js': earlierWorker() }, slow: null, deploy: 'before', maxAge: 0 });
          const ctx = await played(2, phone), v = await visit(ctx), said = await words(v.p); await copied(v.p); await v.p.close();
          const n = site.asks().length; site.set({ files: {}, deploy: 'now' });
          const x = await visit(ctx), heard = await words(x.p), again = site.asks().slice(n).filter((a) => VOICE.test(a.url));
          check('the visit that brings this worker to a phone that has the voice does not bring the voice again', said > 0 && heard === said && !again.length, `${heard} words with their voice, asked for ${again.length} times`);
          await ctx.close(); site.set({ maxAge: 600 });
        }
        /* a phone whose copies never answer the page: thirty seconds, here three, and the voice is asked for */
        {
          site.set({ deploy: '' });
          const ctx = await played(2, phone), v = await visit(ctx), said = await words(v.p); await copied(v.p); await v.p.close();
          await ctx.addInitScript(() => {
            const never = () => new Promise(() => {}), after = window.setTimeout;
            CacheStorage.prototype.keys = never; CacheStorage.prototype.match = never;
            window.setTimeout = (f, ms, ...more) => after(f, ms === 30000 ? 3000 : ms, ...more);
          });
          const x = await visit(ctx), heard = await words(x.p);
          check('and where the copies never answer the page, the voice comes all the same', said > 0 && heard === said, `${heard} words with their voice of ${said}`);
          await ctx.close();
        }
        /* the worker's file is dropped, twice; then the phone loses the connection, and has it again */
        site.set({ files: {}, slow: null, deploy: '', lose: WORKER });
        const other = await played(2, phone), from = site.asks().length, x = await visit(other);
        /* (Chromium itself asks twice, at once, where a connection is dropped) */
        const tries = () => site.asks().slice(from).filter((a) => WORKER.test(a.url)).map((a) => a.came).filter((at, i, all) => !i || at - all[i - 1] > 300);
        for (let i = 0; i < 80 && tries().length < 2; i++) await x.p.waitForTimeout(250);
        await offline(other, true); site.set({ lose: null }); await x.p.waitForTimeout(500);
        const back = Date.now();
        await offline(other, false);
        const kept = await copied(x.p), [one, two, three] = tries();
        await x.p.close(); await offline(other, true);
        const off = await visit(other), spoken = await words(off.p);
        check('a first visit whose line dropped the worker\'s file asks for it again, some seconds later and as soon as the phone is back online; the app then opens without a connection, with its voice',
          two - one > 3000 && two - one < 15000 && three - back < 3000 && kept && /^1\.º grado/.test(off.t) && spoken > 0, `asked again after ${two - one} ms, and ${three - back} ms after the line was back; then offline: ${off.t.slice(0, 40)}, ${spoken} words`);
        await other.close();
      } finally { await site.close(); }
    }
    {
      /* one of the boards never comes: the voice, thirty seconds later (by the page's own clock, which is put forward)
         */
      const ctx = await played(2, routed), p = await ctx.newPage(), asked = [];
      p.on('request', (r) => { if (VOICE.test(r.url())) asked.push(1); });
      await p.clock.install();
      await p.route('**/project/Sky.dc.html*', () => {});
      await p.goto(SITE); await p.waitForSelector('text=UNIDAD'); await p.waitForTimeout(3000);
      const early = asked.length;
      await p.clock.fastForward(30000); await p.waitForTimeout(1000);
      check('a board that hangs holds the voice up for half a minute, no longer', !early && asked.length === 1, `asked for ${early} times before, ${asked.length} after`);
      await ctx.close();
    }
    {
      /* a finger that never rests, from the first moment on; when each board of the games has been read (it no longer
         counts as on its way) */
      const ctx = await played(3, routed), p = await ctx.newPage(), names = GAME_NAMES;
      await p.addInitScript((names) => {
        const log = window.__log = { touches: [], read: {}, still: false };
        const finger = setInterval(() => { if (log.still) return clearInterval(finger); log.touches.push(performance.now()); window.dispatchEvent(new Event('pointerdown')); }, 100);
        setInterval(() => { const s = window.__tpSite; if (s && s.coming) names.forEach((n) => { if (!log.read[n] && !s.coming(n)) log.read[n] = performance.now(); }); }, 20);
      }, names);
      await p.goto(SITE); await p.waitForSelector('text=UNIDAD');
      await p.waitForFunction((n) => performance.getEntriesByType('resource').filter((r) => /\.dc\.html/.test(r.name)).length >= n, names.length + 9, { timeout: 20000 });
      await p.waitForTimeout(400);
      const texts = await p.evaluate(() => [performance.now(), Object.keys(window.__log.read).length]);
      await p.getByRole('link', { name: /¡Vamos!/ }).first().click();
      let t = '';
      for (let i = 0; i < 40 && !/Mbyja guasu/i.test(t); i++) { await p.waitForTimeout(100); t = await screenText(p); }
      await p.evaluate(() => { window.__log.still = true; });
      for (let i = 0; i < 80 && (await p.evaluate(() => Object.keys(window.__log.read).length)) < names.length; i++) await p.waitForTimeout(250);
      const log = await p.evaluate(() => window.__log), rest = names.filter((n) => n !== 'Check' && log.read[n]).map((n) => log.read[n]);
      /* (a board is read all the same once it has waited eight seconds) */
      const calm = rest.every((at) => at - Math.max(...log.touches.filter((x) => x < at)) > 500 || at > texts[0] + 6000);
      check('the boards of the games come all the same while a finger goes on tapping, and are read once it rests; the one whose screen it opens, at once', names.length >= 19 && texts[1] === 0 && /Mbyja guasu/i.test(t) && log.read.Check < Math.min(...rest) && calm && rest.length === names.length - 1,
        `all there ${Math.round(texts[0])} ms after the page began, ${texts[1]} read; the big star's at ${Math.round(log.read.Check)}, the finger rests at ${Math.round(Math.max(...log.touches))}, the others from ${Math.round(Math.min(...rest))} to ${Math.round(Math.max(...rest))}`);
      await ctx.close();
    }
    {
      /* a page that is never painted, as a hidden one: the first of them is read a second after the path is there */
      const ctx = await played(3, routed), p = await ctx.newPage();
      await p.addInitScript((names) => {
        window.requestAnimationFrame = () => 0;
        const log = window.__log = { path: 0, read: {} };
        new MutationObserver((l, self) => { if (document.querySelector('#frame h1')) { log.path = performance.now(); self.disconnect(); } }).observe(document, { childList: true, subtree: true });
        setInterval(() => { const s = window.__tpSite; if (s && s.coming) names.forEach((n) => { if (!log.read[n] && !s.coming(n)) log.read[n] = performance.now(); }); }, 20);
      }, GAME_NAMES);
      await p.goto(SITE); await p.waitForSelector('text=UNIDAD');
      for (let i = 0; i < 80 && (await p.evaluate(() => Object.keys(window.__log.read).length)) < GAME_NAMES.length; i++) await p.waitForTimeout(250);
      const log = await p.evaluate(() => window.__log), read = Object.values(log.read), came = await p.evaluate((re) => Math.min(...performance.getEntriesByType('resource').filter((r) => new RegExp(re).test(r.name)).map((r) => r.responseEnd)), GAMES.source);
      check('the boards of the games are read only once the first screen has been painted (a hidden page paints nothing: after a second)', log.path > 0 && read.length === GAME_NAMES.length && Math.min(...read) - log.path > 900,
        `the path there at ${Math.round(log.path)} ms, the first board's text at ${Math.round(came)}, the first one read at ${Math.round(Math.min(...read))}`);
      await ctx.close();
    }
  }

  // 90. a screen whose board is still on its way, «Ya viene…» in its place: it stands on that screen's own ground,
  // which goes from side to side of the window, and is read there, on the dark sky and on a tale's cream paper; and its
  // way back, which comes after some seconds, is whole, on a phone held sideways too
  if (want(90)) {
    const amiss = [], seen = await Promise.all([[390, 664], [768, 1024], [844, 390]].map(async ([w, h]) => {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await ctx.newPage(), said = [];
      await seeded(p, `return Object.assign(C.sample('g3', 'L1', 6), { home: 'g3' });`);
      await p.route(/\/project\/(Sky|Story|Grownups)\.dc\.html/, () => {}); /* (from here on never answered) */
      await p.goto(BASE, { waitUntil: 'commit' }); await p.waitForFunction(() => !!document.querySelector('#frame h1')); await p.waitForTimeout(400);
      const go = async (js, ms) => { await p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(ms); };
      for (const [name, js] of [['the sky', "app.act.go('Sky');"], ['a tale', "app.setState({ cur: 'g3u02n1', game: 'tale', screen: 'Story', walk: null, warmed: 'g3u02n1' });"], ['the grown-ups', "app.act.go('Grownups');"]]) {
        await go(js, 7300);
        const r = await p.evaluate(async (png) => {
          const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode();
          const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0);
          const dot = (x, y) => [...g.getImageData(Math.round(x), Math.round(y), 1, 1).data].slice(0, 3), far = (a, b) => Math.max(...a.map((v, k) => Math.abs(v - b[k])));
          const light = (rgb) => { const [r, v, a] = rgb.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * v + 0.0722 * a; };
          const box = document.getElementById('box').getBoundingClientRect(), h1 = document.querySelector('#frame h1'), t = h1.getBoundingClientRect(), way = [...document.querySelectorAll('#frame button')].find((e) => /Volver/.test(e.textContent)), v = way && way.getBoundingClientRect();
          const ink = light(getComputedStyle(h1).color.match(/[\d.]+/g).slice(0, 3).map(Number)), paper = light(dot(box.left + 8, t.top + t.height / 2));
          let steps = 0; if (box.left > 4) for (let y = 0; y < im.height; y++) if (far(dot(box.left - 2, y), dot(box.left + 3, y)) > 6 || far(dot(box.right + 2, y), dot(box.right - 3, y)) > 6) steps++;
          return { says: h1.textContent, contrast: Math.round(10 * (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05)) / 10, steps, way: !!v && v.top >= 0 && v.bottom <= innerHeight };
        }, (await p.screenshot()).toString('base64'));
        said.push(name + ' ' + r.contrast + (r.steps ? ', ' + r.steps + ' rows' : ''));
        if (r.says !== 'Ya viene…' || r.contrast < 4.5 || r.steps > 24 || !r.way) amiss.push(w + 'x' + h + ' ' + name + ': ' + JSON.stringify(r));
        await go("app.act.go('Main');", 500);
      }
      await ctx.close();
      return w + 'x' + h + ': ' + said.join('; ');
    }));
    check('a screen that is still on its way stands on its own ground from side to side, is read there, and its way back is whole', !amiss.length, amiss.join(' | ') || seen.join(' | '));
  }

  // 91. letters made much larger, up to twice. What is written on a star or on a disc stays at its middle: the
  // syllables of the building game, the numbers of the units (of a figure to come, in the sheet of a grade's stars and
  // on the grown-ups' screen). The button after a big star, the titles of the lists and what a grade's own button says
  // are whole; in the grades' sky no name lies over another, nor the header over one, and the card says which grade is
  // picked and leaves every grade's figure to be tapped; the word of each window of the question map stays inside it;
  // the path's header, at its longest, stays off the big star under it; and with several children on the phone too all
  // three answers to what is spoken at home show
  if (want(91)) {
    const ctx = await b.newContext({ ...phone, reducedMotion: 'reduce' }), p = await ctx.newPage(), sunk = [], cut = [], third = []; let marks = 0;
    const go = async (js) => { await p.evaluate(`((app) => { ${js} })(${APPSTATE.replace('return s.state;', 'return s;')})`); await p.waitForTimeout(350); };
    await seeded(p, `return Object.assign(C.sample('g1', 'L2', 9), { home: 'g1' });`);
    /* how far the middle of what is written on each star or disc lies from the middle of that (px of the drawing) */
    const middles = () => p.evaluate(`(() => { ${RULER}
      return [...fr.querySelectorAll('div, button[aria-label^="Sílaba "] span')].filter((e) => !e.firstElementChild && e.offsetWidth && (e.tagName === 'SPAN' || /^\\d+$/.test(e.textContent.trim()))).map((e) => {
        const g = document.createRange(); g.selectNodeContents(e); const r = px(g.getBoundingClientRect()), q = box((!parseFloat(getComputedStyle(e).borderTopWidth) && e.parentElement.querySelector(':scope > svg')) || e);
        return [e.textContent.trim(), Math.round(5 * (r.t + r.b - q.t - q.b)) / 10]; }); })()`);
    const night = "app.setState({ cur: 'g1u07n1', game: 'build', screen: 'Build', walk: null, warmed: 'g1u07n1' });";
    for (const [name, js, least] of [['the syllables of the building game', "window.__tpSalt = 'fit1'; " + night, 3], ['the figure to come', "app.setState({ screen: 'Ready', walk: null });", 16], ["the sheet of a grade's stars", "app.setState({ screen: 'Sky', sheet: 'g1', walk: null });", 8], ["the grown-ups' screen", "app.setState({ screen: 'Grownups', walk: null });", 8]]) {
      await go("app.setState({ sheet: null }); app.act.go('Main');"); await aA(p, 1); await go(js); const was = await middles(); marks += was.length;
      if (was.length < least) sunk.push(name + ': only ' + was.length + ' found');
      for (const by of [1.5, 2]) {
        await aA(p, by); await p.waitForTimeout(250); const now = await middles(), off = now.filter((x, k) => !was[k] || x[0] !== was[k][0] || Math.abs(x[1] - was[k][1]) > 1.6);
        if (off.length || now.length !== was.length) sunk.push(`${name}, letters ${by} times larger: ${off.slice(0, 3).map((x) => '«' + x[0] + '» ' + x[1] + ' px under the middle').join(', ') || now.length + ' of ' + was.length}`);
      }
    }
    check('with much larger letters what is written on a star or a disc stays at its middle', !sunk.length, sunk.slice(0, 5).join(' | ') || marks + ' marks');
    for (const by of [1.4, 1.6, 2]) {
      await aA(p, by);
      for (const [name, js] of [...['Grade', 'Players', 'Home', 'Sky'].map((x) => [x, `app.setState({ screen: '${x}', sheet: null, walk: null });`]), ['after a star', "app.setState({ cur: 'g1u02c', game: null, screen: 'Shine', walk: null, earned: null });"]]) {
        await go("app.act.go('Main');"); await go(js);
        const r = await p.evaluate(`(() => { ${RULER}
          const h1 = fr.querySelector('h1'), star = ${JSON.stringify(name)} === 'after a star', button = [...fr.querySelectorAll('a[href]')].pop(), out = [], end = (e) => Math.max(...lines(e).map((x) => x.r));
          if (star) { const q = box(button), far = Math.max(end(button), q.r); if (far > 374.5) out.push('its button ends at ' + Math.round(far)); if (q.b - q.t < 64) out.push('its button is ' + Math.round(q.b - q.t) + ' px high'); }
          else if (end(h1) > 390 - 4) out.push('its title ends at ' + Math.round(end(h1)));
          const nine = [...fr.querySelectorAll('*')].find((e) => !e.firstElementChild && e.offsetWidth && /^9\\.º grado$/.test(e.textContent.trim()));
          if (nine) { const foot = Math.max(...lines(h1.parentElement).map((x) => x.b)), top = Math.min(...lines(nine).map((x) => x.t)); if (foot > top + 4) out.push('its header ends at ' + Math.round(foot) + ', and 9.º grado begins at ' + Math.round(top)); }
          const names = [...fr.querySelectorAll('[data-tap]')].map(box).sort((a, b) => a.t - b.t); if (nine && names.some((q, k) => k && q.t < names[k - 1].b - 1)) out.push('the name of a grade lies over the next');
          /* (a line is as high as its font asks, blank and all) */
          const whole = (e, q, edge) => { const f = parseFloat(getComputedStyle(e).fontSize); return lines(e).every((x) => x.t + (x.b - x.t - f) / 2 > q.t + edge - 1.5 && x.b - (x.b - x.t - f) / 2 < q.b - edge + 1.5); };
          fr.querySelectorAll('button[aria-pressed] > div').forEach((e) => { if (!e.firstElementChild && e.textContent.trim() && !whole(e, box(e.parentElement), 3)) out.push('«' + e.textContent.trim() + '» runs out of its button'); });
          if (nine) { const e = [...fr.querySelectorAll('div')].filter((d) => /^1\.º GRADO$/i.test(d.textContent.trim()) && !d.firstElementChild).pop(); let a = e; while (a && getComputedStyle(a).overflow !== 'hidden') a = a.parentElement; if (!a || !whole(e, box(a), 0)) out.push('the card does not say which grade is picked'); }
          return { out, title: h1 ? h1.textContent : '', nine: !!nine }; })()`);
        r.out.forEach((x) => cut.push(`${name}, letters ${by} times larger: ${x} of 390`)); if (name === 'Sky' && !r.nine) cut.push('the name of 9.º grado is not found');
        if (name !== 'Sky') continue;
        /* (the card of a grade with no star yet is the highest) */
        const under = await p.evaluate(async () => {
          const all = [...document.querySelectorAll('#frame button[aria-pressed]')], say = (e) => e.getAttribute('aria-label').split(',')[0], q = (e) => e.getBoundingClientRect();
          all.find((e) => say(e) === '3.º grado').click(); await new Promise((ok) => setTimeout(ok, 500));
          return all.filter((e) => !e.contains(document.elementFromPoint(q(e).left + q(e).width / 2, q(e).top + q(e).height / 2))).map(say);
        });
        if (under.length) cut.push(`Sky, letters ${by} times larger: the card lies over ${under.join(', ')}`);
      }
    }
    check('…the button after a big star, the titles of the lists and the grades\' buttons are whole, and in the grades\' sky nothing lies over a name', !cut.length, cut.slice(0, 5).join(' | '));
    /* the question map: four windows in the first unit of tales, three in the legends', one with a word of two rows */
    const past = []; let words = 0, least = 99;
    for (const id of ['g3u02n2', 'g3u05n2']) {
      await aA(p, 1); await go("app.act.go('Main');"); await go(`app.setState({ cur: '${id}', game: 'wh', screen: 'Map', walk: null, warmed: '${id}' });`); await p.waitForTimeout(600);
      for (const by of [1, 1.15, 1.5, 2]) {
        await aA(p, by); await p.waitForTimeout(250);
        /* (how far each row's ink is from the window's edge, below and at its sides) */
        const near = await p.evaluate(`(() => { ${RULER}
          const pen = document.createElement('canvas').getContext('2d');
          return [...fr.querySelectorAll('[role="img"] > [lang="gn"]')].map((e) => { const q = box(e.parentElement), edge = parseFloat(getComputedStyle(e.parentElement).borderTopWidth), rows = e.textContent.split(' ');
            pen.font = getComputedStyle(e).font; const foot = (x, i) => { const m = pen.measureText(rows[i] || e.textContent); return x.t + m.fontBoundingBoxAscent + m.actualBoundingBoxDescent; };
            return [e.textContent, Math.round(10 * (Math.min(...lines(e).map((x, i) => Math.min(q.b - foot(x, i), x.l - q.l, q.r - x.r))) - edge)) / 10]; }); })()`);
        words += near.length; near.forEach(([gn, left]) => { least = Math.min(least, left); if (left < 1.2) past.push(`${id}, letters ${by} times larger: «${gn}» is ${left} px from the edge of its window`); });
      }
    }
    check('…and the word of each window of the question map stays inside it', words === 28 && !past.length, past.slice(0, 5).join(' | ') || words + ' words, ' + least + ' px from it at the least');
    /* the path once all that is written of a grade is played: its header names the unit to come, with the longest title
       and Spanish there are, over that unit's big star */
    const over = [], ends = [];
    await aA(p, 1); await go("app.setState(Object.assign(window.tpCourse.sample('g3', 'L2', 99), { screen: 'Main', walk: null }));"); await p.waitForTimeout(600);
    for (const by of [1, 1.3, 1.5, 2]) {
      await aA(p, by); await p.waitForTimeout(400);
      const r = await p.evaluate(`(() => { ${RULER}
        const star = [...fr.querySelectorAll('a[aria-label^="Estrella grande de la unidad"] svg > path:first-of-type')].sort((a, b) => box(a).t - box(b).t)[0], q = box(star), m = { x: (q.l + q.r) / 2, y: box(star.ownerSVGElement).t + 32 };
        /* (how many points of its lines, one every two px, fall on the star itself) */
        const ls = [...fr.querySelector('[data-ring="head"]').children].flatMap((e) => lines(e)), on = (x, y) => star.isPointInFill(new DOMPoint(x - m.x, y - m.y)); let hits = 0;
        ls.forEach((x) => { for (let i = x.l; i <= x.r; i += 2) for (let j = x.t; j <= x.b; j += 2) if (on(i, j)) hits++; });
        return { says: fr.querySelector('[data-ring="head"]').textContent, low: Math.round(Math.max(...ls.map((x) => x.b))), top: Math.round(q.t), on: hits }; })()`);
      ends.push(`${by}: ends at ${r.low}`); if (r.on || !/^UNIDAD 6 DE 6/.test(r.says)) over.push(`letters ${by} times larger: «${r.says}» ends at ${r.low}, on the big star, which begins at ${r.top}`);
    }
    check('…and the path\'s header, at its longest, stays off the big star that stands under it', !over.length, over.join(' | ') || ends.join('; '));
    /* a second child, and what is spoken at home asked from the child's grade */
    await aA(p, 1); await go("app.setState(Object.assign(window.tpCourse.sample('g1', 'L2', 9), { screen: 'Main', walk: null }));"); for (const code of ["go('Grownups')", 'add()', "pick('jagua', true)", "pick('guyra', false)", "startGrade('g1')"]) { await go('app.act.' + code + ';'); await p.waitForTimeout(150); }
    const kids = await p.evaluate(() => JSON.parse(localStorage.getItem('mborevi-rape-players') || '{"list":[]}').list.length);
    for (const [w, h] of [[390, 664], [360, 640]]) {
      await p.setViewportSize({ width: w, height: h }); await aA(p, 1.3); await go("app.act.go('Main');"); await go("app.setState({ screen: 'Home', walk: null });");
      const [low, foot] = await p.evaluate(() => {
        const f = document.getElementById('frame'), e = [...f.querySelectorAll('button *, a *')].find((x) => !x.firstElementChild && x.textContent.trim() === 'Las dos por igual');
        let foot = innerHeight; for (let a = e; a; a = a.parentElement) if (getComputedStyle(a).overflowY !== 'visible') foot = Math.min(foot, a.getBoundingClientRect().bottom);
        return [e.getBoundingClientRect().bottom, foot].map(Math.round);
      });
      third.push(`${w}x${h}: ends at ${low}, of ${foot} in sight`); if (low > foot) third.bad = true;
    }
    check('…and with two children on the phone all three answers to what is spoken at home show', kids === 2 && !third.bad, kids + ' children; ' + third.join('; '));
    await ctx.close();
  }

  // 92. a deploy brings a unit whose tales need scenes, and questions, that the version before does not know, and the
  // visit is cut once the app is there: the phone has the new lessons and engine, and of the boards of the games its
  // copies of the version before. A new legend is not told over the pictures of another tale: its screen says that it
  // has not come to this phone, while a tale those copies know is told as ever, also while the right boards are on their
  // way; and the line back, those come in their place by themselves
  // 93. …and the voice of the grade, and Mborevi'i, are the version before's
  if (want(92) || want(93)) {
    const site = await pagesLike();
    const { visit, offline, copied } = visits(site);
    const read = (f) => fs.readFileSync(path.join(ROOT, 'project', f + '.dc.html'), 'utf8');
    const older = (f, mark, by) => { const t = read(f); if (t.split(mark).length !== 2) throw new Error(f + ' does not say what it knows'); return t.replace(mark, by); };
    /* the two boards as they were: they say nothing of what they know, and the scenes have only the first two tales' */
    const WAS = {
      '/project/Scene.dc.html': older('Scene', 'if (window.tpCourse && window.tpCourse.knows) window.tpCourse.knows.Scene = Object.keys(SCENES);', "Object.keys(SCENES).forEach((k) => { if (!/^(race|cave):/.test(k)) delete SCENES[k]; });"),
      '/project/Map.dc.html': older('Map', 'if (window.tpCourse && window.tpCourse.knows) window.tpCourse.knows.Map = Object.keys(OTHER);', '')
    };
    const screen = (p) => p.evaluate(() => document.getElementById('frame').innerText.replace(/\s+/g, ' ').slice(0, 300)).catch((e) => 'no page: ' + e.message.split('\n')[0]);
    /* the child's record at a night of 3.º grado with some of its games won (it goes on from there, never back), and a
       game opened from that night's list */
    const at = (p, id, won) => p.evaluate(([id, won]) => { const C = window.tpCourse, st = Object.assign(C.sample('g3', 'L2', C.sessions('g3').findIndex((x) => x.id === id)), { home: 'g3', started: true }); st.done[id] = won; C.store(st); }, [id, won]);
    const open = async (p, id, won, game) => {
      await at(p, id, won); await p.reload(); await p.waitForFunction(() => /UNIDAD/.test(document.getElementById('frame').innerText), null, { timeout: 15000 }).catch(() => {});
      await tap(p, /¡Vamos!/); await tap(p, game);
    };
    const tap = async (p, name) => { await p.getByRole('link', { name }).or(p.getByRole('button', { name })).first().click({ timeout: 6000 }).catch(() => {}); await p.waitForTimeout(900); };
    /* what the screen says once it says something of that kind (or after twelve seconds) */
    const until = async (p, re) => { let t = ''; for (let i = 0; i < 80 && !re.test(t); i++) { if (i) await p.waitForTimeout(150); t = await screen(p); } return t; };
    const LACKS = /Esta pantalla todavía no llegó a este aparato/;
    /* whose pictures are drawn: the race's (its tortoise), the Moon's */
    const drawn = (p) => p.evaluate(() => {
      const P = window.__tpPics, d = [...document.querySelectorAll('#frame svg path')].map((e) => e.getAttribute('d')), of = (k) => (P[k] ? P[k].f.map((x) => x.d) : []).filter((x) => x && x.length > 40);
      const n = (re) => Object.keys(P).filter((k) => re.test(k) && of(k).length && of(k).every((x) => d.indexOf(x) >= 0)).join(' ');
      return { race: n(/^karumbe/), moon: n(/^(jasy|mbyja)/) };
    });
    const LOST = /^\/project\/(Scene|Map)\.dc\.html$/;
    if (want(92)) {
      const ctx = await b.newContext(phone);
      site.set({ files: WAS });
      const first = await visit(ctx), kept = await copied(first.p);
      await first.p.close();
      /* the deploy; nothing of the two boards comes through any more */
      site.set({ files: {}, lose: LOST });
      const { p } = await visit(ctx);
      await open(p, 'g3u02n1', { meet: 1 }, /^Mombe'u/);
      const t1 = await until(p, /karumbe|jaguarete/i); await p.waitForTimeout(600); const d1 = await drawn(p);
      check('beside copies of the scenes and of the map from the version before, a tale that they know is told with its pictures', kept && !LACKS.test(t1) && !!d1.race, `${kept ? '' : 'the first visit kept no copies; '}${t1.slice(0, 80)} | drawn: ${JSON.stringify(d1)}`);
      await open(p, 'g3u05n1', { meet: 1, why: 1 }, /^Mombe'u/);
      const t2 = await until(p, LACKS), d2 = await drawn(p);
      check('…a new legend is not told over the pictures of another tale: its screen says that it has not come', LACKS.test(t2) && !d2.race, `${t2.slice(0, 90)} | drawn: ${JSON.stringify(d2)}`);
      await open(p, 'g3u05n2', { meet: 1, tale: 1 }, /^Mávapa, mba'érepa/);
      const t3 = await until(p, LACKS);
      /* the line back, on that screen */
      site.set({ lose: null });
      const back = Date.now(); await p.evaluate(() => window.dispatchEvent(new Event('online')));
      const t4 = await until(p, /^Mávapa/), soon = Date.now() - back, f4 = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + ' ' + a.textContent.trim().slice(0, 20) : ''; });
      check('…nor is «why» asked by a map from before it; the line back, the right one comes in its place, with no tap, the focus on its title', LACKS.test(t3) && /^Mávapa, mba'érepa/.test(t4) && soon < 6000 && /^H1 Mávapa/.test(f4), `${t3.slice(0, 60)} | after ${soon} ms: ${t4.slice(0, 80)} | focus: ${f4}`);
      /* (a tap in the moment a screen takes the message's place was meant for the message: it is none) */
      await p.waitForTimeout(1200); await tap(p, /Cerrar/); await tap(p, /^Mombe'u/);
      const t5 = await until(p, /Jasy ndaje/); await p.waitForTimeout(600); const d5 = await drawn(p);
      check('…and then the legend is told with its own pictures', /Jasy ndaje/.test(t5) && !!d5.moon && !d5.race, `${t5.slice(0, 80)} | drawn: ${JSON.stringify(d5)}`);
      await ctx.close();
    }
    if (want(92)) {
      /* no line at all: the same message, and a way back */
      const ctx = await b.newContext(phone);
      site.set({ files: WAS });
      const one = await visit(ctx); await copied(one.p); await at(one.p, 'g3u05n1', { meet: 1 }); await one.p.close();
      site.set({ files: {}, lose: LOST });
      const two = await visit(ctx); await two.p.waitForFunction(() => !window.__tpSite.coming('Why'), null, { timeout: 20000 }).catch(() => {}); await two.p.waitForTimeout(1500); await two.p.close();
      await offline(ctx, true);
      const { p } = await visit(ctx);
      await tap(p, /¡Vamos!/); await tap(p, /^Mba'érepa/);
      const t6 = await until(p, LACKS); await tap(p, /Probar de nuevo/); const t7 = await until(p, LACKS); await tap(p, /^Volver$/); const t8 = await until(p, /UNIDAD 5/);
      check('…with no line the game that asks why says the same, «Probar de nuevo» changes nothing, and «Volver» leads back to the path', LACKS.test(t6) && LACKS.test(t7) && /UNIDAD 5/.test(t8), `${t6.slice(0, 60)} | ${t7.slice(0, 60)} | ${t8.slice(0, 60)}`);
      /* a line that is up and answers nothing: each ask waits for the copy, until none waits any more */
      await offline(ctx, false); site.set({ lose: null, dead: true });
      await p.waitForTimeout(1200); await tap(p, /¡Vamos!/); await tap(p, /^Mba'érepa/); const t9 = await until(p, LACKS), t10 = LACKS.test(t9) ? t9 : await until(p, LACKS);
      /* (another network: the browser lets go of what still waits on the one before) */
      site.set({ dead: false, wait: 300 }); site.cut();
      const back = Date.now(); await p.evaluate(() => window.dispatchEvent(new Event('online')));
      const t11 = await until(p, /^Mba'érepa/), soon = Date.now() - back;
      check('…and where the line was up and answered nothing, a new connection brings it, with no tap', LACKS.test(t10) && /^Mba'érepa/.test(t11) && soon < 8000, `${t10.slice(0, 60)} | ${t11.slice(0, 60)}, ${soon} ms after`);
      site.set({ wait: 0 });
      await ctx.close();
    }
    if (want(92)) {
      /* a slow line: the right boards are asked for as the new legend is opened, and take five seconds. The race, which
         the older copies know, is told meanwhile at once, and goes on where the child is when they come */
      const ctx = await b.newContext(phone), GAMES = /\/project\/(Story|Scene|Map)\.dc\.html$/;
      site.set({ files: Object.assign({ '/project/Story.dc.html': read('Story') + '\n' }, WAS) });
      const one = await visit(ctx), kept = await copied(one.p); await at(one.p, 'g3u05n2', { meet: 1 }); await one.p.close();
      site.set({ files: {}, lose: GAMES });
      const { p } = await visit(ctx), go = (id) => p.evaluate(`(${APP}).act.open('${id}', 'tale')`);
      await p.waitForFunction(() => !window.__tpSite.coming('Story'), null, { timeout: 20000 }).catch(() => {});
      site.set({ lose: null, slow: [GAMES, 5000] });
      await tap(p, /¡Vamos!/); await go('g3u05n2'); await p.waitForTimeout(800); const s1 = await screen(p); await p.goBack(); await p.waitForTimeout(500);
      const since = Date.now(); await go('g3u02n1'); const s2 = await until(p, /karumbe|jaguarete/i), ms = Date.now() - since; await p.waitForTimeout(600); const d2 = await drawn(p), early = await p.evaluate(() => !window.tpCourse.knows.Scene);
      await tap(p, /^Upéi/); const s3 = await screen(p);
      await p.waitForFunction(() => window.tpCourse.knows.Scene && !window.__tpSite.coming('Story'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500); const s4 = await screen(p);
      check('…while the right boards are on their way a tale that the older ones know is told at once, and goes on where the child is when they come', kept && /^Ya viene/.test(s1) && ms < 1500 && !!d2.race && early && s3.slice(0, 120) !== s2.slice(0, 120) && s4 === s3,
        `${kept ? '' : 'the first visit kept no copies; '}${s1.slice(0, 40)} | after ${ms} ms: ${s2.slice(0, 60)} | drawn: ${JSON.stringify(d2)}, the right scenes ${early ? 'not here yet' : 'here already'} | the next page: ${s3.slice(0, 90)} | and then: ${s4.slice(0, 90)}`);
      await p.goBack(); await p.waitForTimeout(500); await go('g3u05n2');
      const s5 = await until(p, /Jasy ndaje/); await p.waitForTimeout(600); const d5 = await drawn(p);
      check('…and the next one is told by the right ones', /Jasy ndaje/.test(s5) && !!d5.moon && !d5.race, `${s5.slice(0, 80)} | drawn: ${JSON.stringify(d5)}`);
      site.set({ slow: null });
      await ctx.close();
    }
    if (want(93)) {
      /* the voice of the grade, and Mborevi'i, are the version before's too, which had no game that asks why: the words
         of the units that the voice knows play, and the path says that it is missing only of a night whose words it
         lacks */
      const other = await b.newContext(phone), voice = fs.readFileSync(path.join(ROOT, 'project/tp-sound-g3.js'), 'utf8').split('\n');
      const NEWS = await (await visit(other)).p.evaluate(() => window.tpCourse.unitWords('g3', 5).map((w) => 'w:' + window.tpCourse.fold(w.gn))); await other.close();
      const ctx = await b.newContext(phone), early = voice.filter((l) => !NEWS.some((k) => l.indexOf('  c[' + JSON.stringify(k) + ']') === 0)).join('\n');
      const sound = fs.readFileSync(path.join(ROOT, 'project/tp-sound.js'), 'utf8').replace(/("tp-sound-g3\.js": ?")\w+/, (m, x) => x + crypto.createHash('sha1').update(early).digest('hex').slice(0, 10));
      site.set({ files: Object.assign({ '/project/tp-sound-g3.js': early, '/project/tp-sound.js': sound, '/project/Mborevi.dc.html': read('Mborevi') + '\n' }, WAS), lose: /Why/ });
      const one = await visit(ctx); await at(one.p, 'g3u02n1', {}); await one.p.reload();
      let kept = false;
      for (let i = 0; i < 120 && !kept; i++) {
        await one.p.waitForTimeout(500);
        kept = await one.p.evaluate(async () => !!navigator.serviceWorker.controller && (await Promise.all(['tp-sound-g3.js', 'Scene.dc.html', 'Map.dc.html', 'Mborevi.dc.html', 'Story.dc.html', 'Meet.dc.html'].map((f) => caches.match(new URL('project/' + f, location.href).href, { ignoreSearch: true })))).every(Boolean)).catch(() => false);
      }
      await one.p.close();
      site.set({ files: {}, lose: /^\/project\/(Scene|Map|Why|Mborevi)\.dc\.html$|tp-sound-g3/ });
      const { p } = await visit(ctx), MUTE = /Falta la voz de 3\.º grado/;
      /* (the voice is asked for after the boards, which do not come) */
      await p.waitForFunction(() => window.tpSound.lost('g3'), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(500);
      const v1 = await p.evaluate(() => ({ known: window.tpSound.has('w:karumbe'), night: window.tpCourse.lost({ step: window.tpCourse.session('g3u02n1') }) })), s1 = await screen(p);
      await at(p, 'g3u05n1', { meet: 1 }); await p.reload(); await until(p, /UNIDAD 5/);
      /* (on a new connection each file is asked for three times: he is on his way for some three seconds) */
      const tapir = () => p.evaluate(() => document.querySelectorAll('#frame svg[viewBox="0 0 210 170"]').length);
      await p.evaluate(() => window.dispatchEvent(new Event('online')));
      await tap(p, /¡Vamos!/); const before = await tapir();
      await tap(p, /^Mombe'u/); const s3 = await screen(p); await p.goBack(); await p.waitForTimeout(500);
      const s4 = await screen(p), there = await tapir();
      check('…while an older Mborevi\'i is asked for again he stays on the screen', before > 0 && /^Ya viene/.test(s3) && !LACKS.test(s4) && there === before, `${s3.slice(0, 60)} | ${s4.slice(0, 60)} | ${there} of him, ${before} before`);
      /* a weak line is good again, and nothing says so: the game is asked for now and then (dc.js, askLate) */
      await p.waitForTimeout(3000); await tap(p, /^Mba'érepa/);
      const s5 = await until(p, LACKS);
      site.set({ lose: /tp-sound-g3/ });
      const good = Date.now(); let s6 = '';
      while (!/^Mba'érepa/.test(s6) && Date.now() - good < 45000) { await p.waitForTimeout(300); s6 = await screen(p); }
      check('…a game that comes at last, beside an older copy of its scenes, has those asked for too, with no tap', LACKS.test(s5) && /^Mba'érepa/.test(s6), `${s5.slice(0, 60)} | ${s6.slice(0, 60)}, ${Date.now() - good} ms after`);
      await p.waitForTimeout(1200); await tap(p, /Cerrar/); await tap(p, /Volver|Atrás|Camino/i); await p.waitForFunction(() => window.tpSound.lost('g3'), null, { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(500);
      const s2 = await until(p, MUTE);
      check('…an older copy of the voice plays the words it knows, and the path says that the voice is missing only on a night whose words it lacks', kept && NEWS.length > 5 && v1.known && !v1.night && !MUTE.test(s1) && MUTE.test(s2), `${kept ? '' : 'the first visit kept no copies; '}${JSON.stringify(v1)} | ${s1.slice(0, 70)} | ${s2.slice(0, 90)}`);
      /* (a line so slow that the older copy answers once more; the worker goes on bringing the voice, and the page, which
         a child who plays has drawn now and then, finds it on the phone) */
      site.set({ lose: null, slow: [/tp-sound-g3/, 8000], watch: /tp-sound-g3/ }); const asks = site.asks().length;
      await p.evaluate(() => window.dispatchEvent(new Event('online')));
      for (let i = 0; i < 60 && await p.evaluate(() => window.tpSound.lost('g3') || window.tpSound.pending('g3')); i++) { await p.waitForTimeout(500); await p.evaluate(`(${APP}).setState({})`); }
      const v2 = await p.evaluate((k) => ({ lost: window.tpSound.lost('g3'), all: k.every((x) => window.tpSound.has(x)) }), NEWS), once = site.asks().length - asks;
      check('…and the line back brings the voice itself, asked of the site only once also where that is slow to answer', !v2.lost && v2.all && once === 1, `${JSON.stringify(v2)}, asked ${once} times`);
      site.set({ slow: null, watch: null });
      await ctx.close();
    }
    await site.close();
  }

  await b.close();
  const bad = results.filter((r) => !r.ok);
  console.log(`\n${results.length - bad.length} of ${results.length} checks passed`);
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

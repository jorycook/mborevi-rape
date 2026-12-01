// Checks what the public site (index.html) does beyond drawing the screens, which the walks and parity.js cover:
// progress kept on the device (and kept right when lessons are put in, taken out or renamed, or two copies of the app
// are open, or when the browser keeps nothing), «Empezar de cero», the phone's Back (also with the browser's own Back,
// which skips entries a page adds without a tap), windows too short for the app and phones held sideways, a board that
// fails to load or to draw, a file missing from the site, a slow connection (also over HTTP/2, the boards one after
// another), no connection at all (sw.js: a second visit, a reload, a deploy, the kill switch; «Probar de nuevo»
// offline), no JavaScript, the iPhone's silent switch (simulated), the early sound file, a voice file late, stalled or
// with a damaged clip, the loading screen and its one wave of boards, the fonts a first visit loads, the share tags,
// a few runtime details. A context whose requests page.route rewrites blocks the service worker, which would hide them.
// Needs a server on the repository (BASE=http://127.0.0.1:8766/ by default). Usage: node tools/render/site-checks.js
const { chromium } = require('playwright');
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
const SITE = BASE + 'index.html';
const ROOT = path.resolve(__dirname, '..', '..');
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); };
const skip = (name, why) => console.log('skip ' + name + ' — ' + why);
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
  await clickName(p, 'link', /Elegir 1\.º grado/);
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
/* tonight's first game (Meet), played to its end screen */
async function playMeet(p) {
  await clickName(p, 'link', /^Jaha!/);
  for (let i = 0; i < 12 && !(await p.getByRole('link', { name: /Al juego que sigue/ }).count()); i++) await clickName(p, 'button', /Upéi/);
}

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
  } catch (e) { skip('a slow line over HTTP/2', 'openssl could not make a certificate'); return; }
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
  const bh = await chromium.launch({ args: ['--ignore-certificate-errors-spki-list=' + spki] });
  try {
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
    await bh.close();
    server.close(); relay.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/* A server of the repository that behaves as GitHub Pages does for caching (max-age, a strong ETag, 304), for the
   checks without a connection: set({ maxAge }) changes the time the browser may keep a file, set({ down: true }) drops
   every connection (no network at all, whatever asks: the page, its service worker or the browser), and
   set({ files: { '/path': text } }) serves other text for a file (a deploy, the kill switch). */
async function pagesLike() {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };
  const opts = { maxAge: 600, down: false, files: {} };
  const srv = http.createServer((req, res) => {
    if (opts.down) { req.socket.destroy(); return; }
    let u = decodeURIComponent(req.url.split('?')[0]);
    if (u.endsWith('/')) u += 'index.html';
    const file = path.join(ROOT, u);
    if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
    const own = opts.files[u];
    let body;
    try { body = own != null ? Buffer.from(own) : fs.readFileSync(file); } catch (e) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
    const etag = '"' + crypto.createHash('sha1').update(body).digest('hex').slice(0, 16) + '"';
    const head = { 'cache-control': 'max-age=' + opts.maxAge, etag, 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, head); res.end(); return; }
    head['content-length'] = body.length;
    res.writeHead(200, head);
    res.end(body);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  return { url: 'http://127.0.0.1:' + srv.address().port + '/', set: (o) => Object.assign(opts, o),
    close: () => { srv.closeAllConnections(); return new Promise((ok) => srv.close(ok)); } };
}

(async () => {
  const b = await chromium.launch();
  const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true };
  /* a context whose requests page.route rewrites has no service worker: a worker in charge of the page hides its requests from page.route */
  const routed = { ...phone, serviceWorkers: 'block' };

  // 1. progress kept: on the path, a night's first game played, then the page is opened again
  {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await toPath(p);
    await clickName(p, 'link', /¡Vamos!/);           // the path's card: tonight's games
    await clickName(p, 'link', /^Jaha!/);            // the first game
    for (let i = 0; i < 12 && !(await p.getByRole('link', { name: /Al juego que sigue/ }).count()); i++) await clickName(p, 'button', /Upéi/);
    await clickName(p, 'link', /Al juego que sigue/);
    const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('mborevi-rape') || 'null'));
    check('progress is written on the device, under the lesson\'s name', kept && kept.v === 2 && kept.grade === 'g1' && kept.track && keptGames(kept).length === 1 && kept.done.g1 && kept.done.g1['Maitei / Maitei'], JSON.stringify(kept).slice(0, 140));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const t = await screenText(p);
    check('opened again, the child is on the path of 1.º grado', /^1\.º grado/.test(t), t);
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
  {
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
  for (const [w, h] of [[740, 280], [844, 390], [1366, 330]]) {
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
  {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    let tries = 0;
    await p.route('**/project/Meet.dc.html*', (route) => { tries++; route.abort(); });
    await p.goto(SITE); await p.waitForTimeout(4000);
    const t = await screenText(p);
    check('a board that fails to load: the page offers to try again, and says to check the connection', /No se pudo abrir la app/.test(t) && /conexión/.test(t) && (await p.getByRole('button', { name: 'Probar de nuevo' }).count()) === 1, `tries ${tries}: ${t}`);
    await ctx.close();
  }

  // 5. a board that throws while drawing: a message and a way back, progress kept
  {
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
  {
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
  {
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
  {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.addInitScript(() => { navigator.audioSession = { type: 'auto' }; });
    await p.goto(SITE, { waitUntil: 'networkidle' });
    await clickName(p, 'link', /Epáy/);
    check('newer iPhone: the audio session says playback after the first tap', (await p.evaluate(() => navigator.audioSession.type)) === 'playback');
    await ctx.close();
  }
  {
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

  // 9. the share tags and the files they point at
  {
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
    await ctx.close();
  }

  // 10. loading: the runtime is revalidated before it runs; each engine script is revalidated once, however many
  //     boards list it
  {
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
  {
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
  {
    const ext = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-ext-'));
    fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'site-checks back', version: '1', background: { service_worker: 'bg.js' }, permissions: ['tabs'] }));
    fs.writeFileSync(path.join(ext, 'bg.js'), "self.uiBack = async () => { const [t] = await chrome.tabs.query({ active: true }); try { await chrome.tabs.goBack(t.id); return 'ok'; } catch (e) { return 'refused: ' + e.message; } };");
    const run = async (label, setup, want) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-prof-'));
      const ctx = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, viewport: { width: 390, height: 844 },
        args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
      try {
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
      } finally { await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); }
    };
    await run('from a game: tonight, the path, then out', async (p) => { await toPath(p); await clickName(p, 'link', /¡Vamos!/); await clickName(p, 'link', /^Jaha!/); },
      ['Meet', 'Tonight', 'Main', 'left']);
    await run('from the start: each screen back to the Moon, then out', async (p) => {
      await p.goto(SITE, { waitUntil: 'networkidle' });
      await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500); await clickName(p, 'link', /Jaha, vamos/);
      await clickName(p, 'button', /^1\.º grado/); await clickName(p, 'link', /Elegir 1\.º grado/);
      await clickName(p, 'link', /¡Vamos!/);
    }, ['Ready', 'Home', 'Grade', 'Welcome', 'left']);
    await run('from the big star\'s end: Shine, the path, then out', async (p) => { await toPath(p); await playBigStar(p); },
      ['Check', 'Shine', 'Main', 'left']);
    fs.rmSync(ext, { recursive: true, force: true });
  }

  // 13. Back on a game's or the big star's end screen keeps the star, as the screen's own close button does
  {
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
  {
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
  {
    const ctx = await b.newContext(phone);
    const a = await ctx.newPage(); await toPath(a);
    const c = await ctx.newPage(); await c.goto(SITE, { waitUntil: 'networkidle' }); await c.waitForTimeout(600);
    await clickName(c, 'link', /¡Vamos!/); await playMeet(c); await clickName(c, 'link', /Al juego que sigue/);
    await a.waitForTimeout(500);
    const seen = await a.evaluate(APPSTATE);
    check('the other copy learns of the game at once', seen && Object.values(seen.done || {}).some((d) => d.meet), JSON.stringify(seen && seen.done));
    await clickName(a, 'link', /Para grandes/); await clickName(a, 'button', /Voz sintética/);
    const k = await kept(a);
    check('a change in the other copy keeps the game played here', k && k.voice === false && keptGames(k).some((d) => d.meet), JSON.stringify(k));
    await ctx.close();
  }

  // 16. a star is kept even when the screen after it fails to draw
  {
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
  {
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
  {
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
  {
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
  //     to go on is in the window without scrolling, and a note beside the app says to turn the phone; a short window
  //     on a computer scrolls, and each new screen starts at its top
  for (const [w, h, label] of [[800, 280, 'a 360-dp Android phone in Chrome'], [802, 293, 'Pixel 5'], [658, 320, 'Galaxy S9+']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    const steps = [['link', /Epáy/], ['link', /Jaha, vamos/], ['button', /^1\.º grado/], ['link', /Elegir 1\.º grado/], ['link', /¡Vamos!/],
      ['link', /A caminar/], ['link', /¡Vamos!/], ['link', /^Jaha!/], ['button', /Upéi/]];
    const cut = [];
    for (const [role, name] of steps) {
      const loc = p.getByRole(role, { name }).first();
      const r = await loc.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > h + 0.5 || r.x < 0 || r.x + r.width > w + 0.5) cut.push(String(name) + ' ' + JSON.stringify(r && { y: Math.round(r.y), h: Math.round(r.height) }));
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
  {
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
  {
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
  {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 } }); const p = await ctx.newPage();
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    await clickName(p, 'link', /Epáy/); await p.waitForTimeout(400);
    await clickName(p, 'link', /Jaha, vamos/);
    const m = await p.evaluate(() => ({ y: window.scrollY, h1: (document.querySelector('#frame h1') || {}).innerText }));
    check('short window: the next screen starts at its top', m.y === 0 && /grado/.test(m.h1 || ''), JSON.stringify(m));
    await ctx.close();
  }

  // 20. a long press on a button opens no link menu; the browser's zoom made during a visit enlarges the app
  {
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
  {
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
  {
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
  {
    const ctx = await b.newContext(phone); const p = await ctx.newPage();
    await p.addInitScript((k) => { navigator.audioSession = { type: 'auto' }; localStorage.setItem(k, JSON.stringify({ v: 1, voice: false, done: {}, checks: {} })); }, KEY);
    await p.goto(SITE, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    await clickName(p, 'link', /Epáy/);
    check('voice off: a tap leaves the audio session as it was', (await p.evaluate(() => navigator.audioSession.type)) === 'auto');
    await ctx.close();
  }
  {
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
  {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    await p.addInitScript(() => { window.__contexts = 0; const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(o) { super(o); window.__contexts++; } }; });
    await p.goto(BASE + 'runtime/board.html?b=Shine.dc.html'); await p.waitForSelector('body[data-ready], body[data-error]'); await p.waitForTimeout(500);
    check('the big star\'s cheer on its own (the canvas) makes no sound', (await p.evaluate(() => window.__contexts)) === 0);
    await ctx.close();
  }
  {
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
  {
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
  await slowH2(b);
  await slowH2(b, [30, 42]);

  // 23. lessons changed after progress was kept: a unit taken out does not light the one that takes its place; a unit
  //     renamed is dark until window.__tpRenamed says so, then lit (its stars were kept meanwhile); two copies with
  //     different lessons open at once (a deploy that put a unit in) light only what was played
  {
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
  {
    const ctx = await b.newContext(routed);
    const insert = "var u = window.__tpGrades.g1.units; u.splice(2, 0, { n: 0, gn: 'Ñañembosarái', es: 'Jugamos', nights: [{ gn: 'Ñañembosarái 1', es: 'Jugamos 1', words: u[0].nights[0].words }] }); u.forEach(function (x, i) { x.n = i + 1; });";
    const old = await ctx.newPage(); await toPath(old); /* the copy left open from before the deploy */
    const neu = await ctx.newPage();
    await neu.route('**/project/tp-grades.js*', lessons(insert));
    await neu.goto(SITE, { waitUntil: 'networkidle' }); await neu.waitForTimeout(600);
    await neu.evaluate(() => { const C = window.tpCourse; const st = C.sample('g1', 'L2', 0); st.done = { g1u03n1: { meet: 1 } }; C.store(st); });
    await old.waitForTimeout(600);
    await clickName(old, 'link', /Para grandes/); await clickName(old, 'button', /Voz sintética/); /* the old copy writes */
    const k = await kept(old);
    await neu.reload({ waitUntil: 'networkidle' }); await neu.waitForTimeout(800);
    const st = await neu.evaluate(APPSTATE);
    check('two copies with different lessons: each lights only what was played', st && st.done.g1u03n1 && !st.done.g1u04n1 && k && k.done.g1['Ñañembosarái / Ñañembosarái 1'] && !k.done.g1['Che rogaygua / Che sy ha che ru'], JSON.stringify(st && st.done) + ' | kept ' + JSON.stringify(k && k.done));
    await ctx.close();
  }

  // 24. a copy left open (an old tab on the Moon, next to the app on the home screen) does not put its own grade,
  //     language or voice back over the ones chosen in another copy
  {
    const ctx = await b.newContext(phone);
    const idle = await ctx.newPage(); await idle.goto(SITE, { waitUntil: 'networkidle' }); await idle.waitForTimeout(600);
    const a = await ctx.newPage(); await toPath(a);
    await clickName(a, 'link', /¡Vamos!/); await playMeet(a); await clickName(a, 'link', /Al juego que sigue/);
    await idle.waitForTimeout(600);
    const seen = await idle.evaluate(APPSTATE);
    let k = await kept(a);
    check('a copy left open on the Moon learns of the game, and does not undo the grade chosen in the other', k && k.grade === 'g1' && k.track && seen && Object.keys(seen.done || {}).length === 1, JSON.stringify(k));
    await a.goBack(); await a.waitForTimeout(800);
    await clickName(a, 'link', /Para grandes/); await clickName(a, 'button', /Voz sintética/);
    await idle.waitForTimeout(600);
    const third = await ctx.newPage(); await third.goto(SITE, { waitUntil: 'networkidle' }); await third.waitForTimeout(800);
    k = await kept(third);
    check('…and the next visit starts on the path, with the voice still off', /^1\.º grado/.test(await screenText(third)) && k && k.voice === false, (await screenText(third)) + ' | ' + JSON.stringify(k));
    await ctx.close();
  }

  // 25. «Empezar de cero»: a copy open at the time starts over too and puts nothing back; opened again with the same
  //     app, the progress stays aside; once the app has changed (a new version) it comes back
  {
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
  {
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
  {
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
  {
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
  for (const f of ['project/tp-sky.js', 'runtime/dc.js']) {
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
  {
    const ext = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-ext-'));
    fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'site-checks back', version: '1', background: { service_worker: 'bg.js' }, permissions: ['tabs'] }));
    fs.writeFileSync(path.join(ext, 'bg.js'), "self.uiBack = async () => { const [t] = await chrome.tabs.query({ active: true }); try { await chrome.tabs.goBack(t.id); return 'ok'; } catch (e) { return 'refused: ' + e.message; } };");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-back-prof-'));
    const ctx = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, serviceWorkers: 'block', viewport: { width: 390, height: 844 },
      args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
    try {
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
    } finally { await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(ext, { recursive: true, force: true }); }
  }

  // 30. a download of the page's own files that breaks off halfway (the runtime, React, an engine script): it is asked
  //     for again and the app starts, and the version mark is the same as on a visit where nothing broke off
  {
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

  // 31. the games: a round's word plays by itself (no speaker tap); the two new games played to their end, where the
  //     phone's Back keeps their star; a night half played under the earlier rotation finishes with one more game
  {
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
  {
    const site = await pagesLike();
    const START = site.url + 'index.html';
    const text = (p) => p.evaluate(() => { const f = document.getElementById('frame'); return f ? f.innerText.replace(/\s+/g, ' ').slice(0, 120) : ''; }).catch((e) => 'no page: ' + e.message.split('\n')[0]);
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
    const visit = async (ctx) => {
      const p = await ctx.newPage();
      try { await p.goto(START, { waitUntil: 'load', timeout: 20000 }); } catch (e) { return { p, t: 'no page: ' + e.message.split('\n')[0] }; }
      let t = '';
      for (let i = 0; i < 40 && !/NOCHE|Epáy|No se pudo/.test(t); i++) { await p.waitForTimeout(300); t = await text(p); }
      return { p, t };
    };
    const offline = async (ctx, on) => { site.set({ down: on }); await ctx.setOffline(on); };
    const words = async (p) => {
      let n = 0;
      for (let i = 0; i < 20 && !n; i++) { n = await p.evaluate(() => Object.keys(window.__tpClips || {}).filter((k) => /^w:/.test(k)).length).catch(() => 0); if (!n) await p.waitForTimeout(250); }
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
    } finally {
      await site.close();
    }
  }

  // 33. «Probar de nuevo» without a connection does not reload the page onto the browser's error page: it waits for
  //     the connection, then tries again in place
  {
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

  // 34. the voice file late (a slow line): a word due before its grade's file has arrived plays when it comes, with
  //     no tap; a stalled download is asked for again when the phone is back online, and after a minute with nothing
  {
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
    await ctx.close();
  }

  // 35. one clip that does not decode silences only itself: the other words still play
  {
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
  //     the progress cannot be kept, so the grown-ups' screen does not promise that it is
  for (const mode of ['blocked', 'full']) {
    const ctx = await b.newContext(phone);
    await ctx.addInitScript((mode) => {
      if (mode === 'blocked') Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Access is denied for this document.', 'SecurityError'); } });
      else Storage.prototype.setItem = function () { throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); };
    }, mode);
    const p = await ctx.newPage();
    await toPath(p);
    const t = await screenText(p);
    const said = await p.evaluate(() => ({ keeps: window.tpCourse.keeps(), cannot: window.tpCourse.cannotKeep() }));
    await clickName(p, 'link', /Para grandes/);
    const g = await p.evaluate(() => document.getElementById('frame').innerText);
    check('site data ' + (mode === 'blocked' ? 'blocked' : 'full') + ': the path opens, and nobody is told the progress is kept', /^1\.º grado/.test(t) && !said.keeps && said.cannot && !/Se guarda solo en este aparato/.test(g), JSON.stringify(said) + ' | ' + t.slice(0, 30));
    await ctx.close();
  }

  // 37. loading: every board is asked for at once, before App's own text has come; meanwhile the page shows Mborevi'i
  //     asleep on the moon and a bar that fills; the first word card loads no latin-ext font (ĩ, ũ and ỹ come from the
  //     small Vietnamese file); the share text says the app is free and needs no account
  {
    const ctx = await b.newContext(routed); const p = await ctx.newPage();
    const asked = []; let appAt = 0; const t0 = Date.now();
    p.on('request', (r) => { const m = /project\/([A-Za-z]+)\.dc\.html/.exec(r.url()); if (m) asked.push([m[1], Date.now() - t0]); });
    await p.route('**/project/App.dc.html*', async (route) => { await new Promise((ok) => setTimeout(ok, 1500)); appAt = Date.now() - t0; route.continue(); });
    const fonts = [];
    p.on('request', (r) => { if (/\.woff2/.test(r.url())) fonts.push(r.url().split('/').pop()); });
    await p.goto(SITE, { waitUntil: 'commit' }); await p.waitForTimeout(900);
    const shown = await p.evaluate(() => { const l = document.getElementById('loading'); const bar = document.getElementById('bar'); return { pic: !!(l && l.querySelector('svg')), bar: bar ? bar.style.width : '' }; });
    await p.waitForSelector('text=Epáy', { timeout: 30000 });
    const early = asked.filter((x) => x[1] < appAt).map((x) => x[0]);
    const all = [...new Set(asked.map((x) => x[0]))];
    check('every board is asked for at once, before App\'s own text has come', all.length >= 21 && early.length === all.length, `${early.length} of ${all.length} before App came at ${appAt} ms`);
    check('while it loads: Mborevi\'i asleep on the moon, and a bar that fills', shown.pic && /%$/.test(shown.bar) && parseInt(shown.bar, 10) > 0, JSON.stringify(shown));
    await clickName(p, 'link', /Epáy/); await p.waitForTimeout(500);
    await clickName(p, 'link', /Jaha, vamos/);
    await clickName(p, 'button', /^1\.º grado/);
    await clickName(p, 'link', /Elegir 1\.º grado/);
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /A caminar/);
    await clickName(p, 'link', /¡Vamos!/);
    await clickName(p, 'link', /^Jaha!/);
    check('the first word card loads no latin-ext font file', fonts.length > 0 && !fonts.some((f) => /latin-ext/.test(f)), fonts.join(', '));
    const share = await p.evaluate(() => (document.querySelector('meta[property="og:description"]') || {}).content || '');
    check('the share text says the app is free and needs no account', /gratis, sin cuenta/i.test(share), share);
    await ctx.close();
  }

  await b.close();
  const bad = results.filter((r) => !r.ok);
  console.log(`\n${results.length - bad.length} of ${results.length} checks passed`);
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

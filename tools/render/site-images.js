// Makes the public site's icons and share image from the boards, so they follow the drawings: the icons are the Icon
// board's drawing (site/icon-*.png), the share image is the Welcome screen beside the app's name (site/og.png).
// Needs a server on the repository, as the other render tools do; BASE=http://127.0.0.1:8766/ by default.
// Usage: node tools/render/site-images.js     (then: python3 tools/render/site_icons.py, which rounds and sizes the icons)
//        node tools/render/site-images.js --check     (draws the share image and holds site/og.png to it, writing
//        nothing; exits with code 1 when they are apart: CI runs it on every push, and site-checks.js too)
// Chromium draws them with its font hinting off and its text's edges in greys, with no colour fringes (LAUNCH):
// today's site/og.png is that drawing, byte for byte once site_icons.py has saved it, here and on GitHub's runner.
// Unless told otherwise, Playwright's headless shell hints in full (15,566 pixels more than 48 apart, where --check
// allows 100; slight or medium hinting, thousands), and it draws colour fringes where the system's fonts are set up for
// them, as Ubuntu's own are on GitHub's runner (fontconfig's 10-sub-pixel-rgb.conf: 4,676 apart with the hinting off).
// LAUNCH passes the three switches that the launcher script of the Playwright browser here passes (Playwright passes
// --force-color-profile=srgb itself too), so that browser draws the same with LAUNCH or without it. The full Chromium
// (channel 'chromium') ignores --font-render-hinting and hints as fontconfig says (4,398 apart with Ubuntu's slight
// hinting): draw with the headless shell, as chromium.launch(LAUNCH) does.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const BASE = process.env.BASE || 'http://127.0.0.1:8766/';
const OUT = path.join(ROOT, 'render', 'site');
const LAUNCH = { args: ['--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb'] };

const OG = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="../runtime/fonts/fonts.css">
<style>
  html, body { margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #FFF7EC;
    background: linear-gradient(160deg, #2A1B7A 0%, #1B1255 55%, #110A38 100%); font-family: 'Nunito', sans-serif; }
  .dot { position: absolute; border-radius: 50%; background: #FFF6DD; }
  .text { position: absolute; left: 72px; top: 92px; width: 700px; }
  h1 { margin: 0; font: 800 112px/1 'Baloo 2', 'Nunito', sans-serif; letter-spacing: -1px; }
  .sub { margin: 14px 0 0; font: 800 44px/1.1 'Nunito', sans-serif; color: #FFD34E; }
  .lead { margin: 30px 0 0; font: 700 27px/1.4 'Nunito', sans-serif; color: #E6DEFF; max-width: 640px; }
  .chips { margin: 30px 0 0; display: flex; gap: 12px; white-space: nowrap; }
  .chips span { padding: 8px 16px; border-radius: 999px; background: #FFF7EC; color: #2A1B3D; border: 3px solid #3B2418;
    font: 800 22px/1.2 'Nunito', sans-serif; }
  .phone { position: absolute; right: 80px; top: 26px; width: 266px; height: 576px; border-radius: 40px; overflow: hidden;
    border: 6px solid #3B2418; box-shadow: 0 10px 0 #3B2418; background: #110A38; }
  #welcome { width: 390px; height: 844px; transform: scale(0.682); transform-origin: 0 0; }
</style>
<script src="../runtime/vendor/react.production.min.js"></script>
<script src="../runtime/vendor/react-dom.production.min.js"></script>
<script src="../runtime/dc.js"></script>
</head>
<body>
<div class="text">
<h1>Mborevi Rape</h1>
<p class="sub">guaraní para chicos</p>
<p class="lead">Mborevi'i, un tapir bebé, camina por la Vía Láctea de lección en lección, con los grados del MEC del Paraguay.</p>
<div class="chips"><span>Preescolar</span><span>1.º grado</span><span>2.º grado</span><span>Parte de 3.º grado</span></div>
</div>
<div class="phone"><div id="welcome"></div></div>
<script>
  [[40, 40, 3], [210, 24, 2], [380, 60, 3], [560, 30, 2], [700, 70, 3], [820, 36, 2], [130, 560, 2], [330, 590, 3],
   [520, 570, 2], [690, 600, 3], [40, 330, 2], [760, 300, 2], [600, 470, 2]].forEach(function (d) {
    var el = document.createElement('div');
    el.className = 'dot';
    el.style.cssText = 'left:' + d[0] + 'px;top:' + d[1] + 'px;width:' + d[2] * 2 + 'px;height:' + d[2] * 2 + 'px;opacity:' + (d[2] > 2 ? 0.9 : 0.6);
    document.body.insertBefore(el, document.body.firstChild);
  });
  DC.configure({ fonts: { 'https://fonts.googleapis.com/css2': '../runtime/fonts/fonts.css' } });
  DC.mount('../project/Welcome.dc.html', document.getElementById('welcome')).then(function () {
    document.body.setAttribute('data-ready', '1');
  }, function (e) { document.body.setAttribute('data-error', String(e && e.message || e)); });
</script>
</body>
</html>
`;

/* a page drawn: its board mounted (or failed), its fonts in, a moment more */
const settle = async (p) => {
  await p.waitForSelector('body[data-ready], body[data-error]');
  const err = await p.getAttribute('body', 'data-error');
  if (err) throw new Error(err);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
};
/* the share image (a PNG), 1200 × 630 as link previews ask for: the page above, served from here as render/og.html on
   the server at base (its files are the repository's), shot once the Welcome board and the fonts are in */
async function drawShare(b, base) {
  const ctx = await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' });
  try {
    const q = await ctx.newPage();
    await q.route(base + 'render/og.html', (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: OG }));
    await q.goto(base + 'render/og.html');
    await settle(q);
    return await q.screenshot();
  } finally { await ctx.close(); }
}
/* how far two pictures (PNG Buffers) are apart, decoded on a canvas in a page of their own: { w, h, off: the pixels
   with a channel more than 48 apart, max: the widest gap }, or { size } when their sizes differ */
async function pixelsApart(b, one, two) {
  const ctx = await b.newContext(); const p = await ctx.newPage();
  try {
    return await p.evaluate(async ([x, y]) => {
      const load = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('not a picture')); i.src = s; });
      const [a, c] = await Promise.all([load(x), load(y)]);
      if (a.width !== c.width || a.height !== c.height) return { size: a.width + '×' + a.height + ' and ' + c.width + '×' + c.height };
      const px = (img) => { const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, cv.width, cv.height).data; };
      const d1 = px(a), d2 = px(c);
      let off = 0, max = 0;
      for (let i = 0; i < d1.length; i += 4) {
        const d = Math.max(Math.abs(d1[i] - d2[i]), Math.abs(d1[i + 1] - d2[i + 1]), Math.abs(d1[i + 2] - d2[i + 2]));
        if (d > max) max = d;
        if (d > 48) off++;
      }
      return { w: a.width, h: a.height, off, max };
    }, ['data:image/png;base64,' + one.toString('base64'), 'data:image/png;base64,' + two.toString('base64')]);
  } finally { await ctx.close(); }
}
/* site/og.png against the share image drawn now (base: the server, as drawShare's), in a Chromium of its own launched
   as the pictures are drawn (LAUNCH): { ok, detail }. It holds when at most 100 of its 756,000 pixels have a channel
   more than 48 apart (anti-aliasing); a picture of another size, or one that cannot be drawn, fails */
async function shareCheck(base, file) {
  let apart;
  const b = await chromium.launch(LAUNCH);
  try { apart = await pixelsApart(b, await drawShare(b, base), fs.readFileSync(file || path.join(ROOT, 'site', 'og.png'))); }
  catch (e) { apart = { error: String(e && e.message || e).slice(0, 160) }; }
  finally { await b.close(); }
  return { ok: !apart.error && !apart.size && apart.off <= 100,
    detail: apart.error ? 'not drawn: ' + apart.error : apart.size ? 'sizes ' + apart.size : `${apart.off} of ${apart.w * apart.h} pixels more than 48 apart (the widest gap ${apart.max})` };
}
module.exports = { OG, LAUNCH, drawShare, pixelsApart, shareCheck };
if (require.main === module && process.argv.includes('--check')) (async () => {
  const r = await shareCheck(BASE);
  console.log((r.ok ? 'ok   ' : 'FAIL ') + 'site/og.png is the share image site-images.js draws now (else draw it again: site-images.js, then site_icons.py, and give og:image a new ?v=) — ' + r.detail);
  process.exitCode = r.ok ? 0 : 1;
})().catch((e) => { console.error(e); process.exit(1); });
else if (require.main === module) (async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(LAUNCH);
  // the icon: the biggest one on the Icon board, drawn square at 400 px and shot at 512 px
  const p = await b.newPage({ viewport: { width: 1120, height: 640 }, deviceScaleFactor: 512 / 400, reducedMotion: 'reduce' });
  await p.goto(BASE + 'runtime/board.html?b=Icon.dc.html');
  await settle(p);
  await p.evaluate(() => {
    const box = document.querySelector('[role="img"][aria-label="Ícono de Mborevi Rape"]');
    Object.assign(box.style, { position: 'fixed', left: '0', top: '0', zIndex: '9', width: '400px', height: '400px',
      borderRadius: '0', boxShadow: 'none' });
    box.firstElementChild.style.transform = 'none';
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, 'icon-square-512.png'), clip: { x: 0, y: 0, width: 400, height: 400 } });
  // the same drawing for Android's "maskable" icon: a launcher crops it to its own shape and only the middle circle
  // (80% across) is sure to show, so the big star and Mborevi'i are drawn at 80% towards the middle, over the same
  // sky (the Milky Way and the dust stay as they are: they run off the edges anyway)
  await p.evaluate(() => {
    const sky = document.querySelector('[role="img"][aria-label="Ícono de Mborevi Rape"]').firstElementChild;
    const svg = sky.querySelector('svg');
    const star = svg.cloneNode(true);
    Array.prototype.forEach.call(star.querySelectorAll('path'), (el) => { if (el.getAttribute('fill') !== '#FFD34E') el.remove(); });
    Array.prototype.forEach.call(svg.querySelectorAll('path'), (el) => { if (el.getAttribute('fill') === '#FFD34E') el.remove(); });
    svg.parentNode.insertBefore(star, svg.nextSibling);
    const tapir = Array.prototype.filter.call(sky.children, (el) => el.localName === 'div')[0];
    [star, tapir].forEach((el) => {
      const left = parseFloat(el.style.left) || 0, top = parseFloat(el.style.top) || 0;
      el.style.transformOrigin = (200 - left) + 'px ' + (200 - top) + 'px';
      el.style.transform = 'scale(0.8)';
    });
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, 'icon-maskable-512.png'), clip: { x: 0, y: 0, width: 400, height: 400 } });
  // the share image
  fs.writeFileSync(path.join(OUT, 'og.png'), await drawShare(b, BASE));
  await b.close();
  console.log('wrote', path.join(OUT, 'icon-square-512.png'), path.join(OUT, 'icon-maskable-512.png'), 'and', path.join(OUT, 'og.png'));
})().catch((e) => { console.error(e); process.exit(1); });

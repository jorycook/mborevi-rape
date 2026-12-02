// For each phone board: how far anything visible reaches past the root's padded content box (bottom/right), and the
// biggest offenders. A clipped CTA or card shows up here even though the root hides its overflow.
// Then the site in two phone windows smaller than the drawing (360×560: a 360×640 Android phone with Chrome's bars;
// 390×664: an iPhone in Safari), where the whole screen is drawn smaller: for each screen, the scale, its smallest text
// (in the drawing's px and on the screen) and the controls whose tap area is under 64 px of the drawing.
// On every board on its own and every screen visited, two more checks: no star of the sky on a line of text (a dot by a
// letter reads as one more mark; the path and the sky of grades, whose Milky Way carries its dust under their labels by
// design, are left out), and no line Mborevi'i says covered by something drawn over it (his bubble).
// Exits with code 1 when it finds any of these: something clipped, a tap area under 64 px, a star on a line, a line
// covered.
// Usage: node tools/render/overflow.js [Board.dc.html ...] (boards only when some are named)
const { chromium } = require('playwright');
const fs = require('fs');
const S = require('path').resolve(__dirname, '..', '..');
const canvas = JSON.parse(fs.readFileSync(S + '/project/canvas.json', 'utf8'));
const only = process.argv.slice(2);
const SIZES = [[360, 560], [390, 664]];
/* the screens visited in each window, through the App's own handlers (as a tap would), from 1.º grado with unit 1
   lit; 'Sky+units' is the sky with its sheet of units open («Jugar otra vez»), whose stars a child taps; a game is
   opened on its night (GAMES), as from tonight's list: the order game, and the games with a listen button under the
   picture, each on a round whose word has a clip (the same game at every run) */
const SCREENS = ['Welcome', 'Grade', 'Home', 'Ready', 'Main', 'Sky', 'Sky+units', 'Tonight', 'Grownups', 'Words', 'Order', 'Meet', 'Letters', 'Build', 'Say', 'Story', 'Catch', 'Catch+off'];
/* the catch game, where Mborevi'i's bubble stands over the line: on a night to read (the word written in it from the
   start), and by ear with the voice off (the word written in it, for a grown-up to say) */
const GAMES = { Order: ['g1u08n3', 'order'], Meet: ['g1u06n1', 'meet'], Letters: ['g1u02n1', 'letters'], Build: ['g1u05n2', 'build'], Say: ['g1u06n3', 'say'], Story: ['g1u08n3', 'story'], Catch: ['g2u03n2', 'catch'], 'Catch+off': ['preu01n2', 'catch'] };
/* the boards whose sky is the Milky Way, its dust under their labels by design (and the canvas's cover) */
const DUSTY = ['Main', 'Sky', 'Cielo'];
const APP = `(() => { const el = document.getElementById('frame'); const k = Object.keys(el).find((x) => x.startsWith('__reactContainer'));
  if (!k) return null; const stack = [el[k].stateNode.current]; const seen = new Set();
  while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n);
    const s = n.stateNode; if (s && s.state && typeof s.state.screen === 'string' && s.act) return s;
    if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); }
  return null; })()`;
const MEASURE = `(() => {
  const fr = document.getElementById('frame');
  const m = /scale\\(([0-9.]+)\\)/.exec(fr.style.transform); const s = m ? +m[1] : 1;
  const texts = []; const w = document.createTreeWalker(fr, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const t = n.textContent.trim(); if (!t) continue;
    const el = n.parentElement; const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || +cs.opacity === 0 || el.closest('[aria-hidden="true"]') && el.closest('svg')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    texts.push([parseFloat(cs.fontSize), t.slice(0, 30)]);
  }
  texts.sort((a, b) => a[0] - b[0]);
  const small = [...fr.querySelectorAll('a, button')].map((e) => { const r = e.getBoundingClientRect(); return { w: r.width / s, h: r.height / s, name: (e.getAttribute('aria-label') || e.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 28) }; })
    .filter((x) => x.w > 0 && Math.min(x.w, x.h) < 63.5).map((x) => Math.round(x.w) + 'x' + Math.round(x.h) + ' «' + x.name + '»');
  return { s, text: texts.slice(0, 2).map((x) => x[0] + ' px (' + (x[0] * s).toFixed(1) + ' on screen) «' + x[1] + '»'), small };
})()`;
const alpha = `const alpha = (c) => { const a = /rgba?\\(([^)]*)\\)/.exec(c || ''); if (!a) return 0; const p = a[1].split(','); return p.length > 3 ? +p[3] : 1; };
  /* drawn over this point so that what is under it does not show: a box with a background, a filled shape, a picture */
  const opaque = (e) => { const cs = getComputedStyle(e); if (e.closest('svg') && e.tagName !== 'svg') return cs.fill !== 'none' && +cs.fillOpacity * +cs.opacity > 0.5; return alpha(cs.backgroundColor) > 0.5 || cs.backgroundImage !== 'none' || e.tagName === 'IMG'; };
  /* a text node's lines, in the drawing's px, as much of them as shows (inside every box around them that clips) */
  const lines = (n, fr, rb, s) => { const el = n.parentElement; let c = { l: -1e9, t: -1e9, r: 1e9, b: 1e9 };
    for (let e = el; e && e !== fr.parentElement; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) return []; if (cs.overflow !== 'visible') { const q = e.getBoundingClientRect(); c = { l: Math.max(c.l, q.left), t: Math.max(c.t, q.top), r: Math.min(c.r, q.right), b: Math.min(c.b, q.bottom) }; } }
    const rg = document.createRange(); rg.selectNodeContents(n);
    return [...rg.getClientRects()].map((q) => ({ left: Math.max(q.left, c.l), top: Math.max(q.top, c.t), right: Math.min(q.right, c.r), bottom: Math.min(q.bottom, c.b) }))
      .filter((r) => r.right - r.left > 2 && r.bottom - r.top > 2)
      .map((r) => ({ r, x0: (r.left - rb.left) / s, y0: (r.top - rb.top) / s, x1: (r.right - rb.left) / s, y1: (r.bottom - rb.top) / s })); };
  const frame = () => { const fr = document.getElementById('frame') || document.body; const m = /scale\\(([0-9.]+)\\)/.exec(fr.style && fr.style.transform || ''); return { fr, rb: fr.getBoundingClientRect(), s: m ? +m[1] : 1 }; };`;
/* the stars of the sky (C.starfield's small circles, in an svg over the whole screen) that show on a line of text:
   the dot seen (nothing opaque drawn over it), its centre on the line or within 6 px of either end */
const STARS = `(() => { ${alpha}
  const { fr, rb, s } = frame();
  const dots = [];
  [...fr.querySelectorAll('svg')].filter((v) => getComputedStyle(v).position === 'absolute' && v.getBoundingClientRect().width >= rb.width - 2).forEach((v) => v.querySelectorAll('path').forEach((p) => {
    const d = p.getAttribute('d') || ''; if (!/a[0-9.]+ [0-9.]+ 0 1 0/.test(d) || +getComputedStyle(p).opacity < 0.3) return;
    const re = /M(-?[0-9.]+) (-?[0-9.]+)a([0-9.]+) /g; let q;
    while ((q = re.exec(d))) dots.push({ x: +q[1] + +q[3], y: +q[2], el: p });
  }));
  const seen = (D) => { const cx = rb.left + D.x * s, cy = rb.top + D.y * s; if (cx < 0 || cy < 0 || cx >= innerWidth || cy >= innerHeight) return false;
    for (const e of document.elementsFromPoint(cx, cy)) { if (e === D.el) return true; if (opaque(e)) return false; } return false; };
  const all = []; const w = document.createTreeWalker(fr, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const t = n.textContent.trim(); if (!t || n.parentElement.closest('svg')) continue; lines(n, fr, rb, s).forEach((L) => all.push(Object.assign(L, { t }))); }
  const hits = [];
  dots.forEach((D) => { const on = all.filter((L) => D.x > L.x0 - 6 && D.x < L.x1 + 6 && D.y > L.y0 && D.y < L.y1); if (on.length && seen(D)) hits.push('«' + on[0].t.slice(0, 28) + '» (' + Math.round(D.x) + ', ' + Math.round(D.y) + ')'); });
  return hits;
})()`;
/* the lines Mborevi'i says (role=status) that something opaque is drawn over, looked at along their top (where the
   marks over the letters are) and their middle */
const COVERED = `(() => { ${alpha}
  const { fr, rb, s } = frame();
  const out = new Set();
  fr.querySelectorAll('[role=status]').forEach((st) => {
    const w = document.createTreeWalker(st, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      const t = n.textContent.trim(); const el = n.parentElement; if (!t || el.closest('svg')) continue;
      lines(n, fr, rb, s).forEach(({ r }) => { for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const fy of [0.2, 0.5]) {
        for (const e of document.elementsFromPoint(r.left + (r.right - r.left) * fx, r.top + (r.bottom - r.top) * fy)) {
          if (e === el || e.contains(el)) break;
          if (opaque(e)) { out.add('«' + t.slice(0, 28) + '» under «' + ((e.innerText || e.getAttribute('aria-label') || e.tagName) + '').replace(/\\s+/g, ' ').trim().slice(0, 28) + '»'); break; }
        }
      } });
    }
  });
  return [...out];
})()`;
let problems = 0;
(async () => {
  const b = await chromium.launch();
  for (const name of canvas.order) {
    if (only.length && !only.includes(name)) continue;
    const fr = canvas.boards[name];
    const p = await b.newPage({ viewport: { width: fr.w, height: fr.h }, deviceScaleFactor: 1 });
    await p.goto(require('./url.js')(name), { waitUntil: 'networkidle' });
    await p.waitForTimeout(1000);
    const r = await p.evaluate(() => {
      let root = null;
      for (const el of document.body.querySelectorAll('div')) { const cs = getComputedStyle(el); if (el.getBoundingClientRect().width >= 380 && (cs.overflow === 'hidden' || cs.overflowY === 'hidden')) { root = el; break; } }
      if (!root) return { note: 'no clipped root' };
      const rr = root.getBoundingClientRect(); const cs = getComputedStyle(root);
      const bottom = rr.bottom - parseFloat(cs.paddingBottom), right = rr.right;
      const offenders = [];
      /* what a list inside the screen scrolls to is not cut off (the list itself is still measured) */
      const scrolls = [...root.querySelectorAll('*')].filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowY));
      root.querySelectorAll('*').forEach((el) => {
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) return;
        const st = getComputedStyle(el);
        if (st.visibility === 'hidden' || st.position === 'absolute' && st.pointerEvents === 'none') return;
        if (el.closest('svg') && el.tagName !== 'svg') return;
        if (scrolls.some((sc) => sc !== el && sc.contains(el))) return;
        /* a background drawn over the whole board (the starfield) */
        if (st.position === 'absolute' && b.width >= rr.width - 1 && b.height >= rr.height - 1) return;
        const over = Math.max(b.bottom - bottom, b.right - right);
        if (over > 1) offenders.push({ over: Math.round(over), tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40) });
      });
      offenders.sort((a, b) => b.over - a.over);
      return { pad: cs.paddingBottom, offenders: offenders.slice(0, 4) };
    });
    const stars = DUSTY.includes(name.replace('.dc.html', '')) ? [] : await p.evaluate(STARS);
    const covered = await p.evaluate(COVERED);
    problems += (r.offenders || []).length + stars.length + covered.length;
    console.log(name, JSON.stringify(r) + (stars.length ? ' | stars on text: ' + stars.join(', ') : '') + (covered.length ? ' | covered: ' + covered.join(', ') : ''));
    await p.close();
  }
  if (!only.length) {
    for (const [w, h] of SIZES) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
      const p = await ctx.newPage();
      await p.goto(require('./url.js').BASE + 'index.html', { waitUntil: 'networkidle' });
      await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g1', 'L2', 5); st.home = 'g1'; C.store(st); });
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(900);
      await p.evaluate(() => { window.__tpSalt = ''; });
      for (const screen of SCREENS) {
        /* the voice off for the screen that asks for it, on again after it */
        const off = /\+off$/.test(screen);
        if (off) await p.evaluate(`(() => { const a = ${APP}; if (a) a.act.save({ voice: false }); })()`);
        if (GAMES[screen]) await p.evaluate(`(() => { const a = ${APP}; if (a) a.act.open(${JSON.stringify(GAMES[screen][0])}, ${JSON.stringify(GAMES[screen][1])}); })()`);
        else await p.evaluate(`(() => { const a = ${APP}; if (a) a.act.go(${JSON.stringify(screen.split('+')[0])}); })()`);
        /* the catch game writes the word in the bubble once the round has opened (by ear, when it cannot play) */
        await p.waitForTimeout(/^Catch/.test(screen) ? 1600 : 700);
        if (screen === 'Sky+units') { await p.locator('#frame button[aria-label^="Jugar otra vez"]').first().click(); await p.waitForTimeout(500); }
        const m = await p.evaluate(MEASURE);
        const stars = DUSTY.includes(screen.split('+')[0]) ? [] : await p.evaluate(STARS);
        const covered = await p.evaluate(COVERED);
        problems += m.small.length + stars.length + covered.length;
        console.log(`${w}x${h} ${screen.padEnd(9)} scale ${m.s.toFixed(3)} | smallest text ${m.text.join(', ')} | tap areas under 64 drawn px: ${m.small.length ? m.small.join('; ') : 'none'}` +
          (stars.length ? ' | stars on text: ' + stars.join(', ') : '') + (covered.length ? ' | covered: ' + covered.join(', ') : ''));
        if (off) await p.evaluate(`(() => { const a = ${APP}; if (a) a.act.save({ voice: true }); })()`);
      }
      await ctx.close();
    }
  }
  await b.close();
  console.log(problems ? problems + ' problems' : 'no problems');
  process.exitCode = problems ? 1 : 0;
})();

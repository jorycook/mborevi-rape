// For each phone board: how far anything visible reaches past the root's padded content box (bottom/right), and the
// biggest offenders. A clipped CTA or card shows up here even though the root hides its overflow.
// Then the site in two phone windows smaller than the drawing (360×560: a 360×640 Android phone with Chrome's bars;
// 390×664: an iPhone in Safari), where the whole screen is drawn smaller: for each screen, the scale, its smallest text
// (in the drawing's px and on the screen) and the controls whose tap area is under 64 px of the drawing.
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
const SCREENS = ['Welcome', 'Grade', 'Home', 'Ready', 'Main', 'Sky', 'Sky+units', 'Tonight', 'Grownups', 'Words', 'Order', 'Meet', 'Letters', 'Build', 'Say', 'Story'];
const GAMES = { Order: ['g1u08n3', 'order'], Meet: ['g1u06n1', 'meet'], Letters: ['g1u02n1', 'letters'], Build: ['g1u05n2', 'build'], Say: ['g1u06n3', 'say'], Story: ['g1u08n3', 'story'] };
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
    console.log(name, JSON.stringify(r));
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
        if (GAMES[screen]) await p.evaluate(`(() => { const a = ${APP}; if (a) a.act.open(${JSON.stringify(GAMES[screen][0])}, ${JSON.stringify(GAMES[screen][1])}); })()`);
        else await p.evaluate(`(() => { const a = ${APP}; if (a) a.act.go(${JSON.stringify(screen.split('+')[0])}); })()`);
        await p.waitForTimeout(700);
        if (screen === 'Sky+units') { await p.locator('#frame button[aria-label^="Jugar otra vez"]').first().click(); await p.waitForTimeout(500); }
        const m = await p.evaluate(MEASURE);
        console.log(`${w}x${h} ${screen.padEnd(9)} scale ${m.s.toFixed(3)} | smallest text ${m.text.join(', ')} | tap areas under 64 drawn px: ${m.small.length ? m.small.join('; ') : 'none'}`);
      }
      await ctx.close();
    }
  }
  await b.close();
})();

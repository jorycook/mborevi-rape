// For each phone board: how far anything visible reaches past the root's padded content box (bottom/right), and the
// biggest offenders. A clipped CTA or card shows up here even though the root hides its overflow.
// Then the site in two phone windows smaller than the drawing (360×560: a 360×640 Android phone with Chrome's bars;
// 390×664: an iPhone in Safari), where the whole screen is drawn smaller: for each screen, the scale, its smallest text
// (in the drawing's px and on the screen) and the controls whose tap area is under 64 px of the drawing.
// On every board on its own and every screen visited, two more checks: no star of the sky on a line of text (a dot by a
// letter reads as one more mark; the path and the sky of grades, whose Milky Way carries its dust under their labels by
// design, are left out), and no line Mborevi'i says covered by something drawn over it (his bubble).
// Then 2.º grado's unit 6 (its poem, tongue twister and song), screen by screen as a child gets through them, in those
// two windows and in one of the drawing's own size, with the voice on and off (each screen kept in render/overflow/);
// besides the checks above, there: anything the screen clips, text under 12 px, a line of syllable chips on more than
// two rows, a row of the text card whose Guarani takes more than two lines.
// Then every unit's big star played to its end in those two phone windows: no star of the sky on its end card's lines.
// Then the path's header (the unit's place in its grade, its title, its Spanish) with each unit of every grade, those
// still being written too, in the three windows of the unit 6 pass: Mborevi'i by the unit's big star, where he stands
// closest to it, and no line of the header on what is drawn of him, on a star of the path or on another control.
// Then the sky's sheet of units of every grade with nights, in those three windows: no unit's name broken, each at 12 px
// or more. On every board and screen any pass visits, no word broken inside a line (a run of letters, with ' or ’
// inside it, whose boxes lie on two lines: «Mymbakué / ra»). On unit 6's tongue twister and song, «Ehendu raẽ» rests
// (aria-disabled, dimmed) while a round is under way, and is live again once it is over.
// Exits with code 1 when it finds any of these: something clipped, a tap area under 64 px, a star on a line, a line
// covered, a word broken, and on unit 6's screens text under 12 px or a line on more rows than it may take (or a screen
// not reached, or «Ehendu raẽ» live during a round), a line of the path's header on Mborevi'i, a star or a control.
// Usage: node tools/render/overflow.js [Board.dc.html ...] (boards only when some are named); --unit6, --ends, --heads
// or --words runs only that pass: unit 6's screens, the big stars' end cards, the path's headers, the sky's sheets of
// units (several may be named)
const { chromium } = require('playwright');
const fs = require('fs');
const S = require('path').resolve(__dirname, '..', '..');
const canvas = JSON.parse(fs.readFileSync(S + '/project/canvas.json', 'utf8'));
const only = process.argv.slice(2).filter((a) => !/^--/.test(a));
/* only the passes named: --unit6 (unit 6's screens), --ends (the big stars' end cards), --heads (the path's headers) */
const pass = process.argv.slice(2).filter((a) => /^--/.test(a)).map((a) => a.slice(2));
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
  return { s, text: texts.slice(0, 2).map((x) => x[0] + ' px (' + (x[0] * s).toFixed(1) + ' on screen) «' + x[1] + '»'), small, min: texts.length ? texts[0][0] : 0 };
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
/* the words broken inside a line, on every screen visited: a word (a run of letters, with ' or ’ inside it, also across
   the text nodes of one box: «y» + «pe») of text that shows (in no svg, not hidden, not a screen reader's clipped box)
   whose boxes, as a Range gives them, lie on more than one line (boxes whose middles are a quarter of their height
   apart or more: a text's boxes are taller than its line, so the boxes of two lines overlap). Each is given as it
   breaks: «Mymbakué / ra» */
const WORDS = `(() => {
  const fr = document.getElementById('frame') || document.body;
  const shown = (el) => { for (let e = el; e && e !== fr.parentElement; e = e.parentElement) { const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility !== 'visible' || +cs.opacity === 0 || /^rect\\(0px,? 0px,? 0px,? 0px\\)$/.test(cs.clip)) return false; } return true; };
  const blockOf = (el) => { for (let e = el; e; e = e.parentElement) { const d = getComputedStyle(e).display; if (d !== 'inline' && d !== 'contents') return e; } return null; };
  const LETTER = /[\\p{L}\\p{M}]/u, APOS = /['\\u2019]/;
  const linesOf = (rg) => { const L = [];
    [...rg.getClientRects()].filter((q) => q.width > 0.5 && q.height > 0.5).forEach((q) => { const m = (q.top + q.bottom) / 2;
      const l = L.find((x) => Math.abs(x.m - m) < 0.25 * Math.max(x.h, q.height)); if (!l) L.push({ m, h: q.height }); });
    return L.sort((a, b) => a.m - b.m); };
  const out = [];
  let word = null;
  const flush = () => {
    if (!word) return;
    const parts = word.parts; word = null;
    while (parts.length) { const p = parts[parts.length - 1]; if (!APOS.test(p.n.data[p.e - 1])) break; p.e--; if (p.e <= p.s) parts.pop(); }
    if ([...parts.map((p) => p.n.data.slice(p.s, p.e)).join('')].filter((c) => LETTER.test(c)).length < 2) return;
    const rg = document.createRange(); rg.setStart(parts[0].n, parts[0].s); const z = parts[parts.length - 1]; rg.setEnd(z.n, z.e);
    const L = linesOf(rg);
    if (L.length < 2) return;
    const per = L.map(() => '');
    parts.forEach((p) => { for (let i = p.s; i < p.e; i++) { const r1 = document.createRange(); r1.setStart(p.n, i); r1.setEnd(p.n, i + 1);
      const q = r1.getClientRects()[0]; const m = q ? (q.top + q.bottom) / 2 : 0; let k = 0; L.forEach((l, j) => { if (Math.abs(l.m - m) < Math.abs(L[k].m - m)) k = j; }); per[k] += p.n.data[i]; } });
    out.push('«' + per.filter(Boolean).join(' / ') + '»');
  };
  const w = document.createTreeWalker(fr, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n, last = null;
  while ((n = w.nextNode())) {
    /* a line break ends a word */
    if (n.nodeType !== 3) { if (n.tagName === 'BR') flush(); continue; }
    const el = n.parentElement;
    if (!el || el.closest('svg') || !n.data.trim() || !shown(el)) { flush(); last = null; continue; }
    const b = blockOf(el);
    if (b !== last) flush();
    last = b;
    for (let i = 0; i < n.data.length; i++) {
      const c = n.data[i];
      if (LETTER.test(c) || (word && APOS.test(c))) {
        if (!word) word = { parts: [] };
        const p = word.parts[word.parts.length - 1];
        if (p && p.n === n && p.e === i) p.e = i + 1; else word.parts.push({ n, s: i, e: i + 1 });
      } else flush();
    }
  }
  flush();
  return out;
})()`;
/* «Ehendu raẽ» where it shows: resting (aria-disabled) or not, and its opacity; null where it is not on the screen */
const EAR = `(() => { const b = [...document.querySelectorAll('#frame button[aria-label^="Ehendu raẽ"]')].find((x) => getComputedStyle(x).visibility === 'visible');
  return b ? { off: b.getAttribute('aria-disabled'), o: +getComputedStyle(b).opacity } : null; })()`;
/* 2.º grado's unit 6: its new screens, from 2.º grado with units 1 to 5 lit (so that 2.º grado's voice file is the one
   loaded), in each window and in one of the drawing's own size, as the boards are drawn on their own; each with the
   voice on and off (+off). What a child gets through on each, by the screen's own buttons (the rhyme game's rounds,
   the poem's hidden word then written in, a run of the tongue twister, Mborevi'i's turn in the song and the child's
   greetings in its third round, each game's end card, the first game's text card after the words, every question of
   the big star, the grade's last star on Shine) */
const U6SIZES = [[360, 560], [390, 664], [390, 844]];
/* where each of those screens is kept as it was measured, to be looked at */
const SHOTS = S + '/render/overflow/';
/* the logic of the board on screen, found in React's tree by a method of its own (Check's questions, Pick's roundsOf) */
const BOARD = (method) => `(() => { const el = document.getElementById('frame'); const k = Object.keys(el).find((x) => x.startsWith('__reactContainer'));
  if (!k) return null; const stack = [el[k].stateNode.current]; const seen = new Set();
  while (stack.length) { const n = stack.pop(); if (!n || seen.has(n)) continue; seen.add(n);
    const s = n.stateNode; if (s && s.state && typeof s[${JSON.stringify(method)}] === 'function') return s;
    if (n.child) stack.push(n.child); if (n.sibling) stack.push(n.sibling); }
  return null; })()`;
/* where the big star or the rhyme game is (its question or round, 'end' once over), and which of its cards is right */
const ROUND = `(() => { const b = ${BOARD('questions')} || ${BOARD('roundsOf')}; return !b ? null : b.state.finished ? 'end' : b.state.r; })()`;
const RIGHT = `(() => { const b = ${BOARD('questions')};
  if (b) { const q = b.qList[Math.min(b.state.r, b.qList.length - 1)]; const right = q.kind === 'rhyme' ? q.rhyme.right : q.kind === 'line' ? q.line.right : q;
    return { at: (q.cards || []).findIndex((c) => c.picKey === right.picKey), kind: q.kind || (q.review ? 'review word' : 'word') }; }
  const p = ${BOARD('roundsOf')}; const R = p && (p.roundsList || [])[p.state.r];
  return R ? { at: R.options.findIndex((o) => o.right), kind: R.options.length + ' cards' } : { at: -1, kind: '' }; })()`;
/* the big star's cards in the order to try them: the right one first (its Spanish begins its label: «Dibujo: pato» or
   «Dibujo: pato, ype»), then the others (on any unit's big star, whose questions on words keep no cards of their own) */
const PICK = `(() => { const b = ${BOARD('questions')}; const labels = [...document.querySelectorAll('#frame button[aria-label^="Dibujo:"]')].map((e) => e.getAttribute('aria-label'));
  const all = labels.map((l, k) => k); if (!b || b.state.finished) return all;
  const q = b.qList[Math.min(b.state.r, b.qList.length - 1)]; const right = q.kind === 'rhyme' ? q.rhyme.right : q.kind === 'line' ? q.line.right : q;
  const k = labels.findIndex((l) => l === 'Dibujo: ' + right.es || l.indexOf('Dibujo: ' + right.es + ', ') === 0);
  return k < 0 ? all : [k].concat(all.filter((x) => x !== k)); })()`;
/* what the screen clips: anything visible past the padded content box of the screen's own root (the innermost box of
   the drawing's whole size that hides what overflows it), in the drawing's px, as the boards on their own are measured */
const CLIPPED = `(() => {
  const fr = document.getElementById('frame'); const m = /scale\\(([0-9.]+)\\)/.exec(fr.style.transform); const s = m ? +m[1] : 1;
  const fb = fr.getBoundingClientRect();
  let root = null;
  for (const el of fr.querySelectorAll('div')) { const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (Math.abs(r.width - fb.width) < 2 && Math.abs(r.height - fb.height) < 2 && (cs.overflow === 'hidden' || cs.overflowY === 'hidden')) root = el; }
  if (!root) return ['no screen found'];
  const rr = root.getBoundingClientRect(); const bottom = rr.bottom - parseFloat(getComputedStyle(root).paddingBottom) * s, right = rr.right;
  const scrolls = [...root.querySelectorAll('*')].filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowY));
  const out = [];
  root.querySelectorAll('*').forEach((el) => {
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) return;
    const st = getComputedStyle(el);
    if (st.visibility === 'hidden' || st.position === 'absolute' && st.pointerEvents === 'none') return;
    if (el.closest('svg') && el.tagName !== 'svg') return;
    if (scrolls.some((sc) => sc !== el && sc.contains(el))) return;
    if (st.position === 'absolute' && b.width >= rr.width - 1 && b.height >= rr.height - 1) return;
    const over = Math.max(b.bottom - bottom, b.right - right) / s;
    if (over > 1) out.push(Math.round(over) + ' px past it: ' + el.tagName + ' «' + (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ').slice(0, 30) + '»');
  });
  return out.slice(0, 4);
})()`;
/* the rows a line takes: a line of syllable chips (the tongue twister's, the song's: two at most, as its card was
   measured) and a row of the text card (the lámina: its Guarani on two lines at most) */
const ROWS = `(() => {
  const fr = document.getElementById('frame'); const m = /scale\\(([0-9.]+)\\)/.exec(fr.style.transform); const s = m ? +m[1] : 1;
  const count = (tops) => { tops.sort((a, b) => a - b); let n = 0, last = -1e9; tops.forEach((t) => { if (t - last > 8 * s) { n++; last = t; } }); return n; };
  const out = [];
  fr.querySelectorAll('[role=group] > [aria-hidden=true]').forEach((g) => {
    const chips = [...g.querySelectorAll('span')].filter((x) => { const cs = getComputedStyle(x); return cs.position === 'relative' && cs.height === '32px'; });
    const n = count(chips.map((x) => x.getBoundingClientRect().top));
    if (n > 2) out.push('chips on ' + n + ' rows: «' + chips.map((x) => x.textContent).join('').slice(0, 30) + '»');
  });
  fr.querySelectorAll('button[aria-labelledby] span[lang=gn][id]').forEach((el) => {
    const rg = document.createRange(); rg.selectNodeContents(el);
    const n = count([...rg.getClientRects()].filter((q) => q.width > 1).map((q) => q.top));
    if (n > 2) out.push('a row of the text card on ' + n + ' lines: «' + el.textContent.slice(0, 30) + '»');
  });
  return out;
})()`;
/* each new screen: its name, the step and the game it is opened on, and what a child does there (u: the helpers below) */
const U6 = [
  /* the rhyme game: its first round (two cards), a round answered (both words' last syllables marked alike), the next
     round (three cards), its end */
  ['Rhyme', 'g2u06n1', 'rhyme', async (u) => {
    await u.look('round 1');
    await u.answer(); await u.look('answered');
    await u.round(); await u.look('round 2');
    for (let k = 0; k < 4 && (await u.where()) !== 'end'; k++) { await u.answer(); await u.round(); }
    await u.look('end');
  }],
  /* the poem in the speaking game: Mborevi'i's line, the child's line with its last word hidden (its picture and a
     blank), the word written in once the microphone ends, the end card */
  ['Say+cloze', 'g2u06n1', 'say', async (u) => {
    await u.look('his line');
    await u.next(); await u.look('hidden word');
    await u.mic('Empezar a decirlo'); await u.mic('Terminé de decirlo'); await u.look('written in');
    for (let k = 0; k < 4 && !(await u.finished()); k++) { await u.next(); if (await u.has('Empezar a decirlo')) { await u.mic('Empezar a decirlo'); await u.mic('Terminé de decirlo'); } }
    await u.look('end');
  }],
  /* the tongue twister: its first round, a run under way (the count-in, then the groups lit), its end card. With the
     voice on, the first round's model plays by itself and «Upéi» waits for it (a run stopped half way does not count
     for it): the run starts once the model has played, as a child who listens first */
  ['Twister', 'g2u06n2', 'twister', async (u) => {
    await u.look('round 1');
    await u.heard();
    await u.ear('round 1', false);
    await u.mic('Decilo con las luces', 1600); await u.ear('a run', true); await u.look('a run');
    await u.mic('Parar');
    await u.ear('the run stopped', false);
    for (let k = 0; k < 4 && !(await u.finished()); k++) await u.next();
    await u.look('end');
  }],
  /* the song: the refrain's round, the call and response (Mborevi'i's turn: his line in his bubble while it has no clip
     or the voice is off, the microphone resting under it, dimmed, with its hint to listen), the swapped round (the
     child's greeting, his answer, the child's next greeting waiting for a tap under the round's hint), its end card.
     A tap on the microphone during his turn does nothing: «Upéi» moves on */
  ['Song', 'g2u06n3', 'song', async (u) => {
    await u.look('round 1');
    await u.next(); await u.mic('Decí tu parte con las luces', 700); await u.ear('his turn', true); await u.look('his turn');
    await u.next(); await u.ear('round 3', false); await u.look('round 3');
    await u.mic('Decí tu parte', 600); await u.ear('a greeting', true); await u.look('a greeting');
    await u.mic('Terminé de decirlo', 500); await u.ear('his answer', true); await u.look('his answer');
    await u.ready('Decí tu parte', 9000); await u.ear('the next greeting waits', true); await u.look('the next greeting waits');
    for (let k = 0; k < 4 && !(await u.finished()); k++) await u.next();
    await u.look('end');
  }],
  /* the night's first game: its text card (the lámina) after the words, then its end card */
  ...[['Meet+poem', 'g2u06n1'], ['Meet+twister', 'g2u06n2'], ['Meet+song', 'g2u06n3']].map(([name, id]) => [name, id, 'meet', async (u) => {
    for (let k = 0; k < 9 && !(await u.lamina()); k++) await u.next(500);
    await u.look('text card');
    await u.next(); await u.look('end');
  }]),
  /* the big star: each of its questions (the rhyme, a line of each other night's text, the words), then its end card */
  ['Check', 'g2u06c', null, async (u) => {
    for (let k = 0; k < 6 && (await u.where()) !== 'end'; k++) { const kind = (await u.right()).kind; await u.look('question ' + (k + 1) + ', ' + kind); await u.answer(); await u.round(); }
    await u.look('end');
  }],
  /* the grade's last star: every step of 2.º grado done, Shine's button opens the sky, and says why under it */
  ['Shine+all', null, null, async (u) => { await u.allDone(); await u.look('the last star'); }]
];
/* the unit 6 pass (U6): in each window, from 2.º grado with units 1 to 5 lit, every screen with the voice on, then off */
async function unit6(b) {
  fs.mkdirSync(SHOTS, { recursive: true });
  for (const [w, h] of U6SIZES) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    const wait = (ms) => p.waitForTimeout(ms);
    const app = (js) => p.evaluate(`(() => { const a = ${APP}; if (a) { ${js} } })()`);
    const before = `const C = window.tpCourse; const st = C.sample('g2', 'L2', C.sessions('g2').findIndex((s) => s.unit === 6));`;
    await p.goto(require('./url.js').BASE + 'index.html', { waitUntil: 'networkidle' });
    await p.evaluate(`(() => { localStorage.clear(); ${before} st.home = 'g2'; C.store(st); })()`);
    await p.reload({ waitUntil: 'networkidle' }); await wait(900);
    await p.evaluate(() => { window.__tpSalt = ''; });
    for (const off of [false, true]) {
      await app(`a.act.save({ voice: ${!off} });`);
      for (const [name, id, game, visit] of U6) {
        const screen = name + (off ? '+off' : '');
        let was = null;
        const button = (label) => p.locator(`#frame button[aria-label="${label}"]`);
        const u = {
          look: async (what) => {
            const m = await p.evaluate(MEASURE);
            const stars = await p.evaluate(STARS);
            const covered = await p.evaluate(COVERED);
            const clipped = await p.evaluate(CLIPPED);
            const rows = await p.evaluate(ROWS);
            const broken = await p.evaluate(WORDS);
            const tiny = m.min && m.min < 12 ? 1 : 0;
            await p.screenshot({ path: SHOTS + `${w}x${h}-${screen}-${what}.png`.replace(/[^\w.+-]+/g, '-') });
            problems += m.small.length + stars.length + covered.length + clipped.length + rows.length + tiny + broken.length;
            console.log(`${w}x${h} ${(screen + ' · ' + what).padEnd(34)} scale ${m.s.toFixed(3)} | smallest text ${m.text.join(', ')} | tap areas under 64 drawn px: ${m.small.length ? m.small.join('; ') : 'none'}` +
              (tiny ? ' | text under 12 px' : '') + (clipped.length ? ' | clipped: ' + clipped.join(', ') : '') + (rows.length ? ' | ' + rows.join(', ') : '') +
              (stars.length ? ' | stars on text: ' + stars.join(', ') : '') + (covered.length ? ' | covered: ' + covered.join(', ') : '') + (broken.length ? ' | words broken: ' + broken.join(', ') : ''));
          },
          /* «Ehendu raẽ» on a beat (the tongue twister, the song), where it is on the screen (the voice on): resting while a
             round is under way (aria-disabled, dimmed to 0.4, as the resting microphone), live once it is over */
          ear: async (what, resting) => {
            const e = await p.evaluate(EAR);
            if (!e) return;
            const ok = resting ? e.off === 'true' && Math.abs(e.o - 0.4) < 0.01 : e.off !== 'true' && e.o === 1;
            if (!ok) problems++;
            console.log(`${w}x${h} ${(screen + ' · ' + what).padEnd(34)} «Ehendu raẽ» ${resting ? 'resting, as a round is under way' : 'live, no round under way'}: ` +
              (ok ? 'yes' : `no (aria-disabled ${e.off}, opacity ${e.o})`));
          },
          /* «Upéi» (a link in the games, a button in the first game) */
          next: async (ms) => { await p.locator('#frame a:has-text("Upéi"), #frame button:has-text("Upéi")').first().click(); await wait(ms || 700); },
          /* «Upéi» on: at once, or once what it waits for has played (a first round's model, with the voice on) */
          heard: () => p.waitForSelector('#frame a:has-text("Upéi"):not([aria-disabled="true"]), #frame button:has-text("Upéi"):not([aria-disabled="true"])', { timeout: 20000 }),
          mic: async (label, ms) => { await button(label).first().click(); await wait(ms || 500); },
          /* a button there and not resting (aria-disabled): the microphone once Mborevi'i's turn is over */
          ready: async (label, ms) => { await p.waitForSelector(`#frame button[aria-label="${label}"]:not([aria-disabled="true"])`, { timeout: ms || 9000 }); await wait(300); },
          has: async (label) => (await button(label).count()) > 0,
          finished: async () => (await p.locator('#frame a:has-text("Jaha!"), #frame button:has-text("Jaha!")').count()) > 0,
          lamina: async () => (await p.locator('#frame button[aria-labelledby]').count()) > 0,
          where: () => p.evaluate(ROUND),
          right: () => p.evaluate(RIGHT),
          /* the right card tapped, then the next question or round waited for (the right answer's words first) */
          answer: async () => {
            const r = await p.evaluate(RIGHT);
            if (r.at < 0) throw new Error('no right card found');
            was = await p.evaluate(ROUND);
            await p.locator('#frame button[aria-label^="Dibujo:"]').nth(r.at).click(); await wait(450);
          },
          round: async () => { await p.waitForFunction(`(${ROUND}) !== ${JSON.stringify(was)}`, null, { timeout: 9000 }); await wait(800); },
          allDone: async () => {
            await app(`const C = window.tpCourse; const all = C.sample('g2', 'L2', C.sessions('g2').length); a.act.save({ done: all.done, checks: all.checks }); a.act.go('Shine');`);
            await wait(1500);
          }
        };
        if (id) { await app(`a.act.open(${JSON.stringify(id)}, ${JSON.stringify(game)});`); await wait(900); }
        try { await visit(u); } catch (e) { problems++; console.log(`${w}x${h} ${screen}: stopped: ${String(e).split('\n')[0].slice(0, 160)}`); }
        /* back on the path, with units 1 to 5 lit again (the last star lit them all) */
        await app(`${before} a.act.save({ done: st.done, checks: st.checks }); a.act.go('Main');`); await wait(600);
      }
    }
    if (errors.length) { problems += errors.length; console.log(`${w}x${h} page errors: ${errors.join(' | ')}`); }
    await ctx.close();
  }
}
/* every unit's big star (Preescolar, 1.º and 2.º grado), with the units before it lit, played to its end card (each
   question answered by its right card, PICK), the voice off, in the two phone windows: the stars of the sky on the
   card's lines («Mbyja guasu omimbi!», «¡La estrella grande brilla!» and how it went), a line Mborevi'i says covered,
   anything the screen clips */
async function ends(b) {
  for (const [w, h] of SIZES) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    const app = (js) => p.evaluate(`(() => { const a = ${APP}; if (a) { ${js} } })()`);
    await p.goto(require('./url.js').BASE + 'index.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g1', 'L2', 0); st.home = 'g1'; C.store(st); });
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(900);
    await p.evaluate(() => { window.__tpSalt = ''; });
    const checks = await p.evaluate(() => { const C = window.tpCourse; return [].concat(...['pre', 'g1', 'g2'].map((g) => C.sessions(g).filter((s) => s.kind === 'check').map((s) => [g, s.id]))); });
    for (const [g, id] of checks) {
      await app(`const C = window.tpCourse; const st = C.sample(${JSON.stringify(g)}, 'L2', C.sessions(${JSON.stringify(g)}).findIndex((s) => s.id === ${JSON.stringify(id)}));
        a.act.save({ grade: ${JSON.stringify(g)}, home: ${JSON.stringify(g)}, done: st.done, checks: st.checks, voice: false, view: null, viewFrom: null, walk: null, cur: null, game: null, screen: 'Main' }); a.act.open(${JSON.stringify(id)});`);
      await p.waitForTimeout(700);
      let ok = true;
      for (let k = 0; k < 8 && ok && (await p.evaluate(ROUND)) !== 'end'; k++) {
        /* the right card first (its Spanish in its label), then, should the question stay, each card left in turn */
        const was = await p.evaluate(ROUND);
        const order = await p.evaluate(PICK);
        ok = false;
        for (const at of order) {
          const card = p.locator('#frame button[aria-label^="Dibujo:"]').nth(at);
          if ((await card.getAttribute('aria-disabled')) === 'true') continue;
          await card.click();
          if (await p.waitForFunction(`(${ROUND}) !== ${JSON.stringify(was)}`, null, { timeout: 4000 }).then(() => true, () => false)) { ok = true; break; }
        }
      }
      await p.waitForTimeout(700);
      const end = ok && (await p.evaluate(ROUND)) === 'end';
      const stars = end ? await p.evaluate(STARS) : [];
      const covered = end ? await p.evaluate(COVERED) : [];
      const clipped = end ? await p.evaluate(CLIPPED) : [];
      const broken = end ? await p.evaluate(WORDS) : [];
      const line = end ? await p.evaluate(() => { const t = [...document.querySelectorAll('#frame div')].find((d) => /^¡La estrella grande brilla!/.test(d.textContent)); return t ? t.textContent.trim() : ''; }) : '';
      problems += (end ? 0 : 1) + stars.length + covered.length + clipped.length + broken.length;
      console.log(`${w}x${h} ${id.padEnd(8)} end card` + (end ? ` «${line}»` : ': not reached') + (stars.length ? ' | stars on text: ' + stars.join(', ') : '') +
        (covered.length ? ' | covered: ' + covered.join(', ') : '') + (clipped.length ? ' | clipped: ' + clipped.join(', ') : '') + (broken.length ? ' | words broken: ' + broken.join(', ') : ''));
      /* back on the path, long enough for the next big star to open (a tap within a moment of a screen change is taken
         for the same tap) */
      await app(`a.act.go('Main');`); await p.waitForTimeout(700);
    }
    if (errors.length) { problems += errors.length; console.log(`${w}x${h} page errors: ${errors.join(' | ')}`); }
    await ctx.close();
  }
}
/* The path's header: the unit's place in its grade and the grade's figure, the unit's title (its Guarani, where it has
   one) and its Spanish, for each unit of every grade, those still being written too, in the windows of the unit 6
   pass (U6SIZES). Each unit is shown as one reopened to play again, with every unit up to it lit: Mborevi'i then waits
   by its big star, as on its big star's night and on a grade finished, where he stands closest to the header; the
   voice is off, so that the «Voz apagada» chip is there too. A line of the header (as the browser lays it out: its
   text's boxes) may not reach what is drawn of him (the box of his shapes, raised by the 4 px of his bob or by his
   hop, whichever is more: HOP, the most Main's tp-hop keyframes raise the box his pose moves, in % of its height, as
   he hops when tapped or when he lands on the star), a star of the path (its 64 px tap area) or any other control (his own tap area, the
   box his drawing sits in, is left to the box of his shapes). The title is on one line, at 18 px or more (a long one is
   drawn smaller to fit its line, never on two). Only the units that do not are listed; HEADS_ALL=1 lists every one. */
const HOP = Math.max(0, ...[...fs.readFileSync(S + '/project/Main.dc.html', 'utf8').matchAll(/@keyframes tp-hop[\w-]*\{((?:[^{}]*\{[^{}]*\})*)\}/g)]
  .flatMap((m) => [...m[1].matchAll(/translateY\((-?[\d.]+)%\)/g)].map((t) => -parseFloat(t[1]))));
const HEAD = `(() => {
  const fr = document.getElementById('frame'); const m = /scale\\(([0-9.]+)\\)/.exec(fr.style.transform); const s = m ? +m[1] : 1;
  const rb = fr.getBoundingClientRect();
  const box = (q) => ({ x0: (q.left - rb.left) / s, y0: (q.top - rb.top) / s, x1: (q.right - rb.left) / s, y1: (q.bottom - rb.top) / s });
  const kick = [...fr.querySelectorAll('div')].find((d) => /^UNIDAD \\d+ DE \\d+ · /.test(d.textContent) && d.querySelector(':scope > span[lang="gn"]'));
  if (!kick) return { err: 'no header on the path' };
  const head = kick.parentElement;
  const lines = []; const w = document.createTreeWalker(head, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const rg = document.createRange(); rg.selectNodeContents(n);
    [...rg.getClientRects()].forEach((q) => { if (q.width > 1) lines.push(Object.assign(box(q), { t })); }); }
  const svg = fr.querySelector('svg[role=img][aria-label^="Mborevi"]');
  if (!svg) return { err: 'no Mborevi\\'i on the path' };
  let him = null;
  svg.querySelectorAll('path, rect, ellipse, circle, line, polygon, polyline').forEach((e) => {
    if (e.closest('defs, clipPath')) return;
    for (let a = e; a && a !== svg; a = a.parentElement) if (+getComputedStyle(a).opacity === 0) return;
    const q = box(e.getBoundingClientRect()); if (q.x1 - q.x0 <= 0 || q.y1 - q.y0 <= 0) return;
    him = him ? { x0: Math.min(him.x0, q.x0), y0: Math.min(him.y0, q.y0), x1: Math.max(him.x1, q.x1), y1: Math.max(him.y1, q.y1) } : q;
  });
  /* his bob (4 px, while he stands) or his hop, never both (he hops in another pose, which stops the bob) */
  const hop = ${HOP} / 100 * svg.parentElement.getBoundingClientRect().height / s;
  him.y0 -= Math.max(4, hop);
  const things = [Object.assign(him, { t: 'Mborevi\\'i' })].concat([...fr.querySelectorAll('a, button')].filter((e) => !/^Mborevi'i/.test(e.getAttribute('aria-label') || ''))
    .map((e) => Object.assign(box(e.getBoundingClientRect()), { t: (e.getAttribute('aria-label') || e.textContent || e.tagName).replace(/\\s+/g, ' ').trim().slice(0, 26) })).filter((q) => q.x1 > q.x0));
  const hits = [];
  lines.forEach((L) => things.forEach((T) => { const ox = Math.min(L.x1, T.x1) - Math.max(L.x0, T.x0), oy = Math.min(L.y1, T.y1) - Math.max(L.y0, T.y0);
    if (ox > 0.5 && oy > 0.5) hits.push('«' + L.t.slice(0, 26) + '» on ' + (T === things[0] ? 'Mborevi\\'i' : '«' + T.t + '»') + ' (' + Math.round(ox) + '×' + Math.round(oy) + ')'); }));
  const h1 = head.querySelector('h1');
  /* the title: its line boxes (its text's boxes by their tops) and its size */
  if (h1) {
    const rg = document.createRange(); rg.selectNodeContents(h1);
    const rows = new Set([...rg.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / s)));
    const px = parseFloat(getComputedStyle(h1).fontSize), t = h1.textContent.trim().slice(0, 26);
    if (rows.size > 1) hits.push('the title «' + t + '» on ' + rows.size + ' lines');
    if (px < 18) hits.push('the title «' + t + '» at ' + px + ' px, under 18');
  }
  return { kick: kick.textContent.trim(), title: h1 ? h1.textContent.trim() : '', size: h1 ? getComputedStyle(h1).fontSize : '', es: head.lastElementChild.textContent.trim(),
    bottom: Math.round(Math.max(...lines.map((L) => L.y1)) * 10) / 10, him: [him.x0, him.y0 + Math.max(4, hop), him.x1, him.y1].map(Math.round), hop: Math.round(hop * 10) / 10, hits };
})()`;
async function heads(b) {
  for (const [w, h] of U6SIZES) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const app = (js) => p.evaluate(`(() => { const a = ${APP}; if (a) { ${js} } })()`);
    await p.goto(require('./url.js').BASE + 'index.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g1', 'L2', 0); st.home = 'g1'; C.store(st); });
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(900);
    const units = await p.evaluate(() => { const C = window.tpCourse; return [].concat(...C.ORDER().map((g) => C.units(g).map((u) => [g, u.n]))); });
    let bad = 0;
    for (const [g, n] of units) {
      await app(`const C = window.tpCourse; const list = C.sessions(${JSON.stringify(g)}); const st = C.sample(${JSON.stringify(g)}, 'L2', list.findIndex((s) => s.unit === ${n} && s.kind === 'check') + 1);
        a.act.save({ grade: ${JSON.stringify(g)}, done: st.done, checks: st.checks, view: ${n}, viewFrom: null, voice: false, walk: null, cur: null, game: null, screen: 'Main' });`);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(350);
      const r = await p.evaluate(HEAD);
      const hits = r.err ? [r.err] : r.hits;
      if (hits.length) bad++;
      problems += hits.length;
      if (hits.length || process.env.HEADS_ALL) console.log(`${w}x${h} ${(g + ' unit ' + n).padEnd(11)} «${r.title || r.es}»` + (r.title ? ` ${r.size}` : '') + (r.err ? '' : ` | header to y ${r.bottom}, Mborevi'i [${r.him.join(', ')}]`) +
        (hits.length ? ' | ' + hits.join(', ') : ''));
      /* no word broken on the path with this unit's header */
      const broken = await p.evaluate(WORDS);
      problems += broken.length;
      if (broken.length) console.log(`${w}x${h} ${(g + ' unit ' + n).padEnd(11)} the path: words broken: ${broken.join(', ')}`);
    }
    console.log(`${w}x${h} the path's header with ${units.length} units (Mborevi'i's hop ${HOP} % of his box): ` + (bad ? bad + ' reach Mborevi\'i, a star or a control, or draw the title on two lines or under 18 px' : 'none reaches Mborevi\'i, a star or a control; every title on one line, at 18 px or more'));
    if (errors.length) { problems += errors.length; console.log(`${w}x${h} page errors: ${errors.join(' | ')}`); }
    await ctx.close();
  }
}
/* The sky's sheet of units («Jugar otra vez») of every grade with nights, every unit lit, opened as the path's «Jugar
   otra vez» opens it, in the windows of the unit 6 pass (U6SIZES): no unit's name broken inside a word (WORDS), each
   drawn at 12 px or more, and nothing clipped; each sheet kept in render/overflow/ */
async function sheets(b) {
  fs.mkdirSync(SHOTS, { recursive: true });
  for (const [w, h] of U6SIZES) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    const app = (js) => p.evaluate(`(() => { const a = ${APP}; if (a) { ${js} } })()`);
    await p.goto(require('./url.js').BASE + 'index.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); const C = window.tpCourse; const st = C.sample('g1', 'L2', 0); st.home = 'g1'; C.store(st); });
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(900);
    const grades = await p.evaluate(() => window.tpCourse.grades().filter((g) => g.ready).map((g) => g.code));
    for (const g of grades) {
      await app(`a.act.go('Main');`); await p.waitForTimeout(700);
      await app(`const C = window.tpCourse; const st = C.sample(${JSON.stringify(g)}, 'L2', C.sessions(${JSON.stringify(g)}).length);
        a.act.save({ grade: ${JSON.stringify(g)}, home: ${JSON.stringify(g)}, done: st.done, checks: st.checks, view: null, viewFrom: null, walk: null, cur: null, game: null });
        a.act.go('Sky', null, { sheet: ${JSON.stringify(g)} });`);
      await p.waitForTimeout(900);
      await p.evaluate(() => document.fonts.ready);
      const names = await p.evaluate(() => [...document.querySelectorAll('#frame [role=dialog] [role=group] div[lang=gn]')].map((d) => ({ t: d.textContent.trim(), px: parseFloat(getComputedStyle(d).fontSize) })));
      const broken = names.length ? await p.evaluate(WORDS) : [];
      const clipped = names.length ? await p.evaluate(CLIPPED) : [];
      const small = names.filter((x) => x.px < 12);
      await p.screenshot({ path: SHOTS + `${w}x${h}-Sky+units-${g}.png` });
      problems += (names.length ? 0 : 1) + broken.length + clipped.length + small.length;
      console.log(`${w}x${h} the sky's sheet of ${g}: ` + (names.length ? names.map((x) => x.t + ' ' + x.px).join(', ') : 'not open') +
        (broken.length ? ' | words broken: ' + broken.join(', ') : '') + (small.length ? ' | under 12 px: ' + small.map((x) => x.t).join(', ') : '') + (clipped.length ? ' | clipped: ' + clipped.join(', ') : ''));
    }
    if (errors.length) { problems += errors.length; console.log(`${w}x${h} page errors: ${errors.join(' | ')}`); }
    await ctx.close();
  }
}
let problems = 0;
(async () => {
  const b = await chromium.launch();
  for (const name of canvas.order) {
    if (pass.length || only.length && !only.includes(name)) continue;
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
    const broken = await p.evaluate(WORDS);
    problems += (r.offenders || []).length + stars.length + covered.length + broken.length;
    console.log(name, JSON.stringify(r) + (stars.length ? ' | stars on text: ' + stars.join(', ') : '') + (covered.length ? ' | covered: ' + covered.join(', ') : '') + (broken.length ? ' | words broken: ' + broken.join(', ') : ''));
    await p.close();
  }
  if (!only.length && !pass.length) {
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
        const broken = await p.evaluate(WORDS);
        problems += m.small.length + stars.length + covered.length + broken.length;
        console.log(`${w}x${h} ${screen.padEnd(9)} scale ${m.s.toFixed(3)} | smallest text ${m.text.join(', ')} | tap areas under 64 drawn px: ${m.small.length ? m.small.join('; ') : 'none'}` +
          (stars.length ? ' | stars on text: ' + stars.join(', ') : '') + (covered.length ? ' | covered: ' + covered.join(', ') : '') + (broken.length ? ' | words broken: ' + broken.join(', ') : ''));
        if (off) await p.evaluate(`(() => { const a = ${APP}; if (a) a.act.save({ voice: true }); })()`);
      }
      await ctx.close();
    }
  }
  if (!only.length && (!pass.length || pass.includes('unit6'))) await unit6(b);
  if (!only.length && (!pass.length || pass.includes('ends'))) await ends(b);
  if (!only.length && (!pass.length || pass.includes('heads'))) await heads(b);
  if (!only.length && (!pass.length || pass.includes('words'))) await sheets(b);
  await b.close();
  console.log(problems ? problems + ' problems' : 'no problems');
  process.exitCode = problems ? 1 : 0;
})();

// Every game in a short window. A board says on its root how short it can be drawn (data-need, in the drawing's px),
// and the site draws it so where the window is short, which makes it wider (index.html, fit). Here each night's games
// are opened that short, in each round as it opens, after a miss and answered, in the moments only some boards have
// (MORE, below), and at their end, and what each board holds is measured against its own floor: a screen whose content
// goes past it fails. A board that says nothing is measured at the whole drawing's height, 844. And what is cut off
// does not scroll (a drawing that does loses its title as soon as a screen reader looks for a place in it). Nor does
// anything lie over another thing (COVER): a tap in the middle of a button reaches it, no text is covered, and none
// goes past the side of the drawing. At its end, for each game: the least room that was left under its content, where,
// and the smallest picture shown there.
// So are the night's list of games («tonight»: nothing played yet, and all of it) and the star's own screen («shine»).
// Not opened here: the path, and what only a person does (the microphone while it listens).
// Needs a server on the repository (BASE=http://127.0.0.1:8766/ by default). Usage: node tools/render/fits.js
// [grade:track,…] [game,…]: every written night of Preescolar and 1.º grado by ear, of 1.º grado and 3.º grado read at
// home and of 2.º grado, and all of them once more with the voice off (grade:track:off), when a hint or a line that is
// written needs more room; four at once, about six minutes; HEIGHT=780 measures every board at that height instead.
// Letters are a hair wider on one computer than on another, and a line that just fits on this one may take two rows
// there: HINTING=full measures them as GitHub's runner draws them (overflow.js tells more).
// What a game asks changes at every play, and one of its questions may take a row more than the others: each game is
// opened with three deals, always the same (DEALS=30 for thirty: to run once when a game's lessons or its board
// change). It exits with code 1 when a screen goes past its floor or its sides, when something lies over another, when
// the end of a game was not looked at, or the page throws an error.
const { chromium } = require('playwright');
const { BASE, boards } = require('./url.js');
const PARTS = (process.argv[2] || 'g1:L2,g2:L2,g1:L1,g3:L1,pre:L2,g1:L2:off,g2:L2:off,g1:L1:off,g3:L1:off,pre:L2:off').split(',').filter(Boolean);
const ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const HEIGHT = +process.env.HEIGHT || 0, HINTING = process.env.HINTING || '', DEALS = +process.env.DEALS || 3;
/* the first component of React's tree under the page's frame for which test, a function's text, gives something */
const walk = (test) => `(() => { const el = document.getElementById('frame'), k = Object.keys(el).find((x) => x.startsWith('__reactContainer'));
  if (!k) return null;
  const stack = [el[k].stateNode.current], seen = new Set();
  while (stack.length) {
    const n = stack.pop();
    if (!n || seen.has(n)) continue;
    seen.add(n);
    const s = n.stateNode, hit = s && typeof s === 'object' ? (${test})(s) : null;
    if (hit) return hit;
    if (n.child) stack.push(n.child);
    if (n.sibling) stack.push(n.sibling);
  }
  return null; })()`;
const APP = walk('(s) => (s.state && typeof s.state.screen === "string" && s.act ? s : null)');
const BOARD = walk('(s) => [s, s.logic, s.inst, s.comp].find((x) => x && typeof x.renderVals === "function" && !x.act && x.props && x.props.act) || null');
/* the board made as tall as it says it needs (or HEIGHT); then the room left under what stands in its column, the
   spacers' own height counted as room, the smallest picture shown, the board's height, and whether it can be scrolled */
const ROOM = `(() => { const f = document.getElementById('frame'), said = f.querySelector('[data-need]'), H = ${HEIGHT} || (said && +said.getAttribute('data-need')) || 844;
  f.style.setProperty('--list-h', H + 'px'); f.style.height = H + 'px';
  const root = [...f.querySelectorAll('div')].find((e) => { const c = getComputedStyle(e); return e.style.width === '390px' && e.style.position === 'relative' && c.paddingBottom === '34px' && c.display === 'flex'; });
  if (!root) return null;
  const flow = [...root.children].filter((e) => { const c = getComputedStyle(e); return !/absolute|fixed/.test(c.position) && !(e instanceof SVGElement) && c.display !== 'none'; });
  const end = Math.max(...flow.map((e) => e.offsetTop + e.offsetHeight));
  const spare = flow.filter((e) => !e.children.length && !e.textContent && +getComputedStyle(e).flexGrow >= 1).reduce((a, e) => a + e.offsetHeight, 0);
  const pics = [...root.querySelectorAll('svg[viewBox="0 0 100 100"]')].map((e) => { const c = getComputedStyle(e); return Math.min(parseFloat(c.width) || 999, parseFloat(c.height) || 999); }).filter((x) => x > 40);
  const slides = [document.getElementById('box')].concat([...f.querySelectorAll('div')].filter((e) => e.style.width === '390px')).some((e) => { e.scrollTop = 40; const is = e.scrollTop > 0; e.scrollTop = 0; return is; });
  return { left: Math.round(root.clientHeight - 34 - end + spare), pic: pics.length ? Math.round(Math.min(...pics)) : 0, height: root.clientHeight, slides }; })()`;
/* what lies over what, as the board then stands: a button that a tap in its middle (or half way to a corner) would not
   reach, for something else is there; and a text under something painted over it, or under another text's letters (what
   lets taps through, a bubble or a hint, is seen too: for this one all of the board takes them). A text that what lies
   on it says again is not lost: the number of a place, when the picture put there bears it. Nor is a button that takes
   no tap any more, where the word it helped to build is written over it (spent). And a text that goes past the side of
   the drawing, where it would be cut */
const COVER = (spent) => `(() => { const f = document.getElementById('frame'), off = (e) => ${!!spent} && !!e.closest('[aria-disabled="true"]'), side = document.getElementById('box').getBoundingClientRect(), out = [], known = new Map();
  if (!document.getElementById('all-taps')) { const s = document.createElement('style'); s.id = 'all-taps'; s.textContent = '#frame.taps * { pointer-events: auto !important }'; document.head.appendChild(s); }
  const solid = (e) => { if (!e || e === f) return 1; if (known.has(e)) return known.get(e); const c = getComputedStyle(e), o = c.visibility === 'hidden' || c.display === 'none' || /^rect\\(0/.test(c.clip) ? 0 : +c.opacity * solid(e.parentElement); known.set(e, o); return o; };
  const name = (e) => ((e && (e.getAttribute('aria-label') || e.textContent)) || '').trim().replace(/\\s+/g, ' ').slice(0, 36) || (e ? e.tagName.toLowerCase() : 'nothing');
  const inside = (x, y) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight;
  f.querySelectorAll('button, a[href]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || solid(e) < 0.2 || off(e) || getComputedStyle(e).pointerEvents === 'none') return;
    for (const [a, b] of [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const x = r.left + r.width * a, y = r.top + r.height * b, h = inside(x, y) ? document.elementFromPoint(x, y) : e;
      if (h && h !== e && !e.contains(h) && !h.contains(e)) { out.push(['a tap on «' + name(e) + '» falls on something else', name(h)]); break; } } });
  const letters = (h, x, y) => [...h.childNodes].some((n) => { if (n.nodeType !== 3 || !n.data.trim()) return false; const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()].some((b) => x > b.left && x < b.right && y > b.top + b.height * 0.25 && y < b.bottom - b.height * 0.25); });
  const again = (h, said) => { const own = h.closest('button, a[href]') || h.parentElement; return ((own.getAttribute('aria-label') || '') + ' ' + own.textContent).includes(said); };
  const paints = (h, x, y) => { if (solid(h) < 0.35) return false; const c = getComputedStyle(h); if (h.ownerSVGElement) return c.fill !== 'none' && +c.fillOpacity > 0.35 && +c.opacity > 0.35; const m = /rgba\\(.*,\\s*([\\d.]+)\\)/.exec(c.backgroundColor), n = m ? +m[1] : 1; return n > 0.35 || /url|gradient/.test(c.backgroundImage) || letters(h, x, y); };
  f.classList.add('taps');
  const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (!n.data.trim() || solid(e) < 0.2 || off(e)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for (const b of range.getClientRects()) { if (b.width < 4) continue; let under = 0, by = null;
      if (b.left < side.left - 1 || b.right > side.right + 1) { out.push(['«' + n.data.trim().slice(0, 36) + '» goes past the side of the drawing', Math.round(Math.max(side.left - b.left, b.right - side.right)) + ' px']); break; }
      for (let k = 1; k < 8; k++) for (const q of [0.36, 0.64]) { const x = b.left + b.width * k / 8, y = b.top + b.height * q, h = inside(x, y) ? document.elementFromPoint(x, y) : e; if (h && h !== e && !e.contains(h) && !h.contains(e) && paints(h, x, y) && !again(h, n.data.trim())) { under++; by = h; } }
      if (under > 1) { out.push(['«' + n.data.trim().slice(0, 36) + '» is under something', name(by)]); break; } } }
  f.classList.remove('taps');
  return out; })()`;
/* the moments that only some boards have, as [what, state] (c the board, st its state, v what it shows): a picture just
   put in its place, its page written below, each page that may come there (order, steps); a question's page open (wh); a tale made of the longest
   choices, told page by page, then to be told by the child, without its words and with them, and its end (make); each
   clue of who it is, as it is heard and after two misses, and whoever is found (who); each riddle at each clue, with
   each help there is, missed, given up, told and named (riddle); each thing that is said and shown while a child makes
   a riddle of each of the six (mine); the poem a child makes, of whatever there is to choose (verse); and a
   round of the tongue twister or the song under way, in each turn of his and of the child's (each line that is said is
   written larger than the rest, and may then take two rows), and once it has been praised */
const MORE = `const l = [];
  if ('matched' in st && c.deckVal) {
    const D = c.deckVal.cards, on = { matched: [], last: null, apart: [], busy: false, over: false, said: false, voiced: false };
    D.forEach((a, i) => {
      const says = a.kind === 'sound' ? { heard: i, said: true } : {};
      l.push(['card ' + (i + 1) + ' up', Object.assign({}, on, { open: [i] }, says)]);
      D.forEach((b, j) => { if (j > i && a.i !== b.i) l.push(['cards ' + (i + 1) + ' and ' + (j + 1) + ', no pair', Object.assign({}, on, { open: [i, j] })]); });
    });
    c.deckVal.words.forEach((w, i) => l.push(['the pair of «' + w.gn + '» found', Object.assign({}, on, { open: [], matched: [0, 1, 2, 3, 4, 5].filter((k) => D[k] && D[k].i === i), last: w })]));
  }
  if ('placed' in st && c.plan) {
    const P = c.plan();
    (P.rounds || []).forEach((list, r) => list.forEach((p, j) => P.pages.forEach((page, on) => {
      if (on < j || on > P.pages.length - list.length + j) return;
      l.push(['round ' + (r + 1) + ', picture ' + (j + 1) + ' in, page ' + (on + 1),
        { r, placed: list.slice(0, j + 1).map((x) => P.decks[r].indexOf(x)), done: false, miss: 0, on, said: true, voiced: false, oops: false, yay: 0, finished: false }]);
    })));
  }
  if ('open' in st && 't' in st) for (let t = 0; t < 2; t++) for (let q = 0; q < 4; q++) l.push(['tale ' + (t + 1) + ', question ' + (q + 1) + ', its page', { t, q, wrong: [], right: false, open: true, finished: false }]);
  if ('part' in st && C.makeOf) {
    const make = C.makeOf(c.view().step), pick = {}, on = { said: true, voiced: false, act: '', peek: false, nudge: '' };
    if (make) {
      C.MAKE.forEach((k) => { pick[k] = make[k].slice().sort((x, y) => (y.line ? y.line.gn : y.gn).length - (x.line ? x.line.gn : x.gn).length)[0].id; });
      C.MAKE.forEach((k, i) => l.push(['question ' + (i + 1), Object.assign({}, on, { part: 'make', i, pick: {} })]));
      C.madeTale(make, pick).forEach((x, p) => { l.push(['told, page ' + (p + 1), Object.assign({}, on, { part: 'told', p, pick })]);
        [false, true].forEach((peek) => l.push(['to tell, page ' + (p + 1) + (peek ? ', its words' : ''), Object.assign({}, on, { part: 'mine', p, pick, peek })])); });
      l.push(['at its end', Object.assign({}, on, { part: 'end', star: true, pick })]);
    }
  }
  if ('dark' in st && c.plan) c.plan().asks.forEach((a, q) => {
    const on = { q, miss: 0, rings: '', es: false, frame: '', tries: '', right: false, slip: false, put: true, sign: true, clear: false }, at = 'animal ' + (q + 1);
    let dark = [], notes = {};
    a.clues.forEach((x, k) => {
      const was = { dark, notes };
      l.push([at + ', clue ' + (k + 1), Object.assign({}, on, was, { k })], [at + ', clue ' + (k + 1) + ', two misses', Object.assign({}, on, was, { k, es: true, rings: 'all', miss: 2, slip: true })]);
      dark = dark.concat(x.out); notes = Object.assign({}, notes); x.out.forEach((y) => { notes[y] = k; });
    });
    l.push([at + ', found', Object.assign({}, on, { k: a.clues.length - 1, dark, notes, right: true, clear: true })]);
  });
  if ('given' in st && 'light' in st && c.plan) c.plan().asks.forEach((r, q) => {
    const on = { q, when: 'ask', up: true, asked: false, hearing: 0, may: '', down: [], misses: 0, level: 0, aid: [], lost: 0, note: '', out: 0, named: false, said: false, voiced: false, help: 0, finished: false, chosen: -1 };
    const out = r.cards.filter((x) => x.out).map((x) => x.name), at = 'riddle ' + (q + 1);
    r.lines.forEach((x, k) => [0, 1, 2].forEach((aid) => l.push([at + ', clue ' + (k + 1) + ', help ' + aid, Object.assign({}, on, { given: k + 1, show: k, level: aid })])));
    r.lines.forEach((x, k) => l.push([at + ', missed three times at clue ' + (k + 1), Object.assign({}, on, { given: r.lines.length, show: k, level: 3, misses: 3, down: out.slice(0, 3), note: 'miss', out: k + 1 })]));
    [1, 2, 3].forEach((lost) => l.push([at + ', «Ndaikuaái» ' + lost, Object.assign({}, on, { given: r.lines.length, show: r.lines.length - 1, level: lost > 2 ? 3 : 2, lost, note: 'lost', down: lost > 1 ? out.slice(0, 2) : [] })]));
    r.lines.forEach((x, k) => l.push([at + ', told, line ' + (k + 1), Object.assign({}, on, { when: 'told', given: r.lines.length, light: k, moment: Math.min(2, k) })]));
    l.push([at + ', its name', Object.assign({}, on, { when: 'told', given: r.lines.length, light: 0, moment: 2, named: true })]);
    l.push(['the end, riddle ' + (q + 1) + ' told', Object.assign({}, on, { when: 'told', finished: true, chosen: q, light: -2, moment: 2, named: true })]);
  });
  if ('given' in st && 'struck' in st && c.plan().w) {
    const P = c.plan(), names = Object.keys(P.who), on = (x) => Object.assign(c.anew(0, []), x), long = (x) => P.by[x].gn.length + P.by[x].es.length;
    names.forEach((who, i) => {
      const yes = P.w.says.filter((x) => x.yes.includes(who)).map((x) => x.key).sort((x, y) => long(y) - long(x)), other = names[(i + 1) % 6], was = c.state;
      c.state = on({ part: 'tell', who }); const no = c.rows().filter((x) => !x.ok)[0].say.key; c.state = was;
      l.push([who + ' runs', on({ part: 'run', who })], [who + ', what to tell', on({ part: 'tell', who })], [who + ', a false one given', on({ part: 'tell', who, struck: [no], refused: [no], miss: no, up: true })]);
      l.push([who + ', a clue heard', on({ part: 'think', who, given: yes.slice(0, 1) })], [who + ', is it?', on({ part: 'guess', who, given: yes.slice(0, 2), ask: other })], [who + ', no', on({ part: 'said', who, given: yes.slice(0, 2), ask: other })]);
      l.push([who + ', the animal says no', on({ part: 'no', who, given: yes.slice(0, 2), ask: other })], [who + ', he gives up', on({ part: 'lost', who, given: yes.slice(0, 3), lost: true })], [who + ', he lies there', on({ part: 'out', who, given: yes.slice(0, 3), lost: true, fell: true })]);
      l.push([who + ' comes out', on({ part: 'out', who, given: yes.slice(0, 2) })], [who + ', one thing more', on({ part: 'out', who, given: yes.slice(1, 4), more: yes.slice(0, 1) })]);
      const told = [{ who, says: yes.slice(0, 4) }, { who: other, says: P.w.says.filter((x) => x.yes.includes(other)).map((x) => x.key).slice(0, 4) }];
      [[], [0, 1]].forEach((open) => l.push([who + ' on its paper' + (open.length ? ', the flap up' : ''), on({ part: 'card', who, open, told: told.slice(0, 1) })], [who + ', both papers' + (open.length ? ', the flaps up' : ''), Object.assign(c.anew(1, told), { who: other, finished: true, open })]));
      l.push([who + ' has its place, the second time', c.anew(1, told.slice(0, 1))]);
    });
  }
  if ('part' in st && 'alike' in st && C.verseOf && C.verseOf(c.view().step)) {
    const P = C.verseOf(c.view().step), on = { i: 0, pick: {}, p: -1, telling: false, said: false, voiced: false, act: '', alike: false, nudge: '', star: false, help: 0, helped: '' };
    ['who', 'a', 'b'].forEach((k, i) => l.push(['question ' + (i + 1), Object.assign({}, on, { part: 'make', i, pick: Object.assign({}, i ? { who: P.who[0].id } : {}, i > 1 ? { a: P.a[0].id } : {}) })]));
    P.who.forEach((who, k) => P.a.forEach((a, j) => { const b = P.b[(k + j) % 3], pick = { who: who.id, a: a.id, b: b.id }, of = who.id + ' ' + a.id + ' ' + b.id;
      l.push([of + ', chosen', Object.assign({}, on, { part: 'make', i: 2, pick, act: 'b', said: true, voiced: true })], [of + ', alike', Object.assign({}, on, { part: 'make', i: 2, pick, act: 'b', alike: true })]);
      [0, 1, 2, 3].forEach((p) => l.push([of + ', told, line ' + (p + 1), Object.assign({}, on, { part: 'told', pick, i: 2, p, telling: true, said: true, voiced: true })]));
      [-1, 0, 3].forEach((p) => l.push([of + ', to say, ' + p, Object.assign({}, on, { part: 'mine', pick, i: 2, p, said: p >= 0, voiced: p >= 0 })])); }));
    l.push(['at its end', Object.assign({}, on, { part: 'end', pick: { who: P.who[0].id, a: P.a[0].id, b: P.b[0].id }, i: 2, star: true })]);
  }
  if (v.beat && v.beat.on) {
    const s = c.view().step, lines = C.textLines(s), song = v.mode === 'song', on = { count: 0, stars: {}, praised: '', finished: false };
    [0, 1, 2].forEach((r) => {
      (song ? lines.map((x, k) => k) : [-1]).forEach((row) => {
        const mine = !song || (lines[row].who === 'nde') !== (r === 2);
        if (song && !r && !mine) return;
        (!mine ? ['his'] : song && r === 2 ? ['mine', 'wait'] : ['count', 'run']).forEach((phase) =>
          l.push(['round ' + (r + 1) + (song ? ', line ' + (row + 1) : '') + ', ' + phase, Object.assign({}, on, { r, row, phase, count: phase === 'count' ? 3 : 0 })]));
      });
      l.push(['round ' + (r + 1) + ', praised', Object.assign({}, on, { r, row: -1, phase: 'idle', stars: { [r]: 1 }, praised: s.id + ':' + v.mode + ':' + r })]);
    });
  }
  return l;`;
(async () => {
  const b = await chromium.launch(HINTING ? { args: ['--font-render-hinting=' + HINTING] } : {});
  const least = {}, over = [], slid = [], errors = [], covered = {};
  /* (told once for each game and thing covered, with the first place it was seen at, and by what) */
  const cover = async (p, at, spent) => { for (const [x, by] of await p.evaluate(COVER(spent))) { const k = at.split(' ')[0] + ': ' + x; if (!covered[k]) covered[k] = { at, by, n: 0 }; covered[k].n++; } };
  let seen = 0;
  const part = async (gt) => {
    const [g, lang, off] = gt.split(':'), t = off ? lang + ', the voice off' : lang;
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(gt + ': ' + String(e).slice(0, 300)));
    const app = (js) => p.evaluate(`(() => { const a = ${APP}, C = window.tpCourse; ${js} })()`);
    const board = (js) => p.evaluate(`(() => { const c = ${BOARD}, C = window.tpCourse; if (!c) return null; const v = c.renderVals(), st = c.state; ${js} })()`);
    const open = async () => { await p.waitForFunction(() => !!document.querySelector('#frame h1')); await boards(p); await p.waitForTimeout(300); };
    await p.goto(BASE + 'index.html', { waitUntil: 'load' });
    await open();
    /* the whole grade played, so that every night can be opened */
    await app(`const st = C.sample('${g}', '${lang}', 99); st.home = '${g}'; C.store(st);`);
    await p.reload({ waitUntil: 'load' });
    await open();
    const nights = await app(`return C.sessions('${g}').filter((s) => s.ready).map((s) => [s.id, s.kind === 'check' ? ['check', 'shine'] : ['tonight'].concat(C.gamesFor(s, '${lang}'))]);`);
    if (off) { await app('a.act.save({ voice: false });'); await p.waitForTimeout(200); }
    for (const [id, games] of nights) for (const game of games) for (let deal = 1; deal <= DEALS; deal++) {
      if (ONLY.length && !ONLY.includes(game)) continue;
      const dealt = deal > 1 ? `, deal ${deal}` : '';
      await p.evaluate((x) => { window.__tpSalt = x; }, 'fit' + deal);
      if (game === 'tonight' || game === 'shine') {
        for (const all of [true, false]) {
          await app(`const done = Object.assign({}, a.state.done), was = done['${id}']; if (!${all}) delete done['${id}']; a.kept = a.kept || {}; a.kept['${id}'] = a.kept['${id}'] || was;
            a.setState({ cur: '${id}', game: null, screen: '${game === 'shine' ? 'Shine' : 'Tonight'}', walk: null, earned: null, done });`);
          await p.waitForTimeout(60);
          const r = await p.evaluate(ROOM), at = `${game} ${id} ${t}, ${all ? 'all played' : 'nothing played yet'}`;
          seen++;
          if (!r) { errors.push('no board found: ' + at); continue; }
          if (r.left < 0) over.push(`${at}: ${-r.left} px past its floor at ${r.height}`);
          if (r.slides) slid.push(`${at}: the drawing scrolls`);
          await cover(p, at);
          if (!least[game] || r.left < least[game].left) least[game] = Object.assign({ at }, r);
        }
        await app(`a.setState({ screen: 'Main', cur: null, game: null, done: Object.assign({}, a.state.done, { '${id}': a.kept['${id}'] }) });`);
        await p.waitForTimeout(30);
        break;
      }
      await app(`const s = C.session('${id}'), big = '${game}' === 'check'; a.setState({ cur: '${id}', game: big ? null : '${game}', screen: big ? 'Check' : C.screenOf('${game}', s), walk: null, earned: null, warmed: '${id}' });`);
      await p.waitForTimeout(60);
      const note = async (what, spent) => {
        await p.waitForTimeout(25);
        const r = await p.evaluate(ROOM), at = `${game} ${id} ${t}, ${what}${dealt}`;
        seen++;
        if (!r) { errors.push('no board found: ' + at); return; }
        if (r.left < 0) over.push(`${at}: ${-r.left} px past its floor at ${r.height}`);
        if (r.slides) slid.push(`${at}: the drawing scrolls`);
        await cover(p, at, spent);
        if (!least[game] || r.left < least[game].left) least[game] = Object.assign({ at }, r);
      };
      const written = async (when, spent) => {
        if (!off || !(await board(`const o = {}; if (!('said' in st)) return false; ['said', 'quiet', 'heard'].forEach((x) => { if (x in st) o[x] = true; }); o.voiced = false; c.setState(o); return true;`))) return;
        await note(when + ', what he says is written', spent);
        await board(`const o = {}; ['said', 'quiet', 'heard'].forEach((x) => { if (x in st) o[x] = false; }); c.setState(o);`);
      };
      const rounds = Math.min((await board('return (v.dots || []).length;')) || 1, 12);
      for (let k = 0; k < rounds; k++) {
        await board(`const o = {}; ['r', 'i', 'q', 'p'].forEach((x) => { if (x in st) o[x] = ${k}; }); ['wrong', 'tried', 'got', 'used', 'placed'].forEach((x) => { if (x in st) o[x] = []; }); ['right', 'done'].forEach((x) => { if (x in st) o[x] = false; }); if ('written' in st) o.written = []; c.setState(o);`);
        await note(`round ${k + 1}`);
        /* with the voice off, what he would say is written: in his bubble, or on the board */
        await written(`round ${k + 1}`);
        await board(`const o = {}; if (Array.isArray(st.wrong)) o.wrong = [0, 1]; ['fix', 'oops'].forEach((x) => { if (x in st) o[x] = true; }); if ('miss' in st) o.miss = 1; if ('step' in st) o.step = 'heard'; c.setState(o);`);
        await note(`round ${k + 1} missed`);
        await board(`const o = {}; ['right', 'done', 'joy'].forEach((x) => { if (x in st) o[x] = true; }); if ('written' in st) o.written = [0, 1, 2, 3]; if ('oops' in st) o.oops = false; if ('step' in st) o.step = 'ready'; c.setState(o);`);
        await note(`round ${k + 1} answered`);
        await written(`round ${k + 1} answered`, true);
      }
      let ended = false;
      for (const [what, state] of (await board(MORE)) || []) { await board(`c.setState(${JSON.stringify(state)});`); await note(what); ended = ended || what === 'at its end'; }
      /* (the pairs game's end is called over, and all its cards are found by then) */
      if (await board(`return 'finished' in st || 'over' in st;`)) {
        await board(`c.setState('over' in st ? { over: true, open: [], matched: c.deckVal.cards.map((x, k) => k) } : { finished: true });`);
        await note('at its end');
      } else if (!ended) errors.push(`the end of ${game} was not looked at (${id} ${t}): its board calls it by a name that is not known here`);
      await app(`a.setState({ screen: 'Main', cur: null, game: null });`);
      await p.waitForTimeout(30);
    }
    await ctx.close();
  };
  const queue = PARTS.slice();
  await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await part(queue.shift()); }));
  Object.keys(least).sort().forEach((k) => console.log(k.padEnd(9), `${least[k].left} px left of ${least[k].height}, pictures of ${least[k].pic} px or more: ${least[k].at}`));
  console.log(`${seen} screens of ${Object.keys(least).length} games drawn as short as each says it can be: ${over.length} past their floor, ${slid.length} that scroll`);
  const under = Object.keys(covered).sort().map((k) => `${k}: «${covered[k].by}» (${covered[k].n} times, first at ${covered[k].at})`);
  console.log(`${under.length} things lie over others`);
  over.concat(slid, errors, under).slice(0, 60).forEach((x) => console.log('  ' + x));
  await b.close();
  process.exitCode = over.length || slid.length || errors.length || under.length || !seen ? 1 : 0;
})().catch((e) => { console.error(String(e).slice(0, 400)); process.exitCode = 1; });

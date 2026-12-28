/* A grade's voice file that fails (a phone with no connection, on a grade it never loaded), or that is slow to come:
   node tests/test-lost.js [late], from the project's root (about 30 seconds; late: part 6 alone). No browser, no
   network.

   1. The loader (project/tp-sound.js) on a page of its own, with a network and a clock made here:
   - tpSound.lost says yes once a download failed (no connection, an error for an answer, one cut short, one that
     brought nothing for a minute), never while the file is only slow, and no again as soon as a later download is
     answered; the 'tplost' event comes once each time that changes, and 'tpsound' only as a file is in;
   - the open screen, told of a failure, is drawn at once, and every drawing asks for the file: it is not fetched again
     for 3 seconds, then once at the next drawing, and at once when the phone is back online, or its clock was put back
     since;
   - a download given up because the phone came back online has not failed: it is asked for anew;
   - an older copy that answers in the network's place (sw.js marks it) is played, and the file is lost all the same,
     until the site's own is in. It is asked for again as the phone is back online, or two minutes later; but ten
     minutes later where the line had been silent, or after a second such answer, for the worker may still be bringing
     it. Meanwhile the phone is looked through for it, every ten seconds at most, and once it is there it is asked for;
   - where the file is asked for: on the site beside this file, with its version; on the design canvas, whose boards get
     copies of their scripts, in the canvas's own folder and from the browser's copy; elsewhere beside this file. A
     grade's is asked for as what can wait (the boards go first), Mborevi'i's own lines are not.
   2. Every game of every night and every big star, on every track, with the file failed and with the voice off, the
      same cards dealt: opened, left until the first help, then played with every card tapped in turn. Both draw the
      same all the way (but for the words that tell why there is no voice), and the same first tries are counted: a word
      nobody said counts against the child no more than it does with the voice off.
   3. tpCourse.lost on its own: only a word with a clip, only the grade whose file failed, never with the voice off; of
      an older copy only the words, and the nights, that it does not know. And a word that plays by itself
      (tpCourse.shown) waits for a file that is only slow, 9 seconds at most, and not at all for one that has failed,
      though it is being asked for again.
   4. The path of every grade, on the site: its card opens on the line that says so, with the grade's own name, in the
      place of its kicker and of the line that offers another grade, or says who opened the unit (their buttons stay);
      not with the voice off, nor while no file has failed, nor on the canvas.
   5. The words screen, of every written unit and of what was played: over the words, the same line (or, of several
      grades, one that names those whose file failed); none of theirs plays, and only the words with no clip are counted
      as words that have no voice yet.
   6. Every game that asks by ear, and every big star, with the file still on its way: a tap that comes before the word
      is no answer yet, neither right nor wrong. The word is put then, written, and said once the file is in; and the
      right tap after it is a first try. A question that is there to be read, or to be seen, is answered at once.
      The letters' game is one of those. After a wrong answer the word is said once, whenever the file comes, and not
      over «Eha'ã jey». A new word, and a page of a story, are not passed by unheard: «Upéi» waits for the file, nine
      seconds at most, and at the next card no more, a poem, a twister or a song neither. With the phone put away the
      word waits for the child; and the order game's question, which is on the phone already, waits for nothing. */
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const same = (where, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad(where, 'is ' + JSON.stringify(a) + ', not ' + JSON.stringify(b)); };

/* ---------- 1. the loader ---------- */
const SOUND = fs.readFileSync(path.join(__dirname, '..', 'project', 'tp-sound.js'), 'utf8');
const realTick = setImmediate;
const settled = () => new Promise((ok) => realTick(() => realTick(() => realTick(ok))));
/* a page with the sound engine: site (the public page, which fetches) or a board opened by itself (which adds a
   <script>); srcs: the addresses its <script> tags give, the sound engine's own unless told */
function page(site, srcs) {
  /* (brought: has the site's worker brought the file since? looks: each time the page wants to know) */
  const P = { now: 1e12, asks: [], events: [], tags: [], on: {}, brought: false, looks: [] };
  let timers = [], id = 0;
  const listen = (t, f) => { (P.on[t] = P.on[t] || []).push(f); };
  const ctx = {
    console, TextDecoder, AbortController, CustomEvent: class { constructor(type, o) { this.type = type; this.detail = o.detail; } },
    Date: { now: () => P.now }, navigator: {}, addEventListener: listen, AudioContext: class {},
    setTimeout: (f, ms) => { timers.push({ f, at: P.now + (ms || 0), n: ++id }); return id; }, clearTimeout: (n) => { timers = timers.filter((t) => t.n !== n); },
    setInterval: (f, ms) => { timers.push({ f, at: P.now + ms, n: ++id, every: ms }); return id; }, clearInterval: (n) => { timers = timers.filter((t) => t.n !== n); },
    fetch: (url, o) => new Promise((ok, no) => {
      const ask = { url, cache: o && o.cache, priority: o && o.priority, ok: (r) => ok(r), no: () => no(new TypeError('Failed to fetch')), given: false };
      if (o && o.signal) o.signal.addEventListener('abort', () => { ask.given = true; no(new Error('aborted')); });
      P.asks.push(ask);
    })
  };
  ctx.window = ctx;
  if (site) P.site = ctx.__tpSite = { kept: (url) => { P.looks.push(url); return Promise.resolve(P.brought); } };
  const run = (el) => { if (el.text) vm.runInContext(el.text, ctx); P.tags.push(el); };
  ctx.document = {
    addEventListener: listen, visibilityState: 'visible', head: { appendChild: run }, createElement: () => ({}),
    getElementsByTagName: () => (srcs || ['project/tp-sound.js']).map((src) => ({ getAttribute: () => src })),
    dispatchEvent: (e) => { P.events.push(e.type + ' ' + e.detail.file); (P.on[e.type] || []).forEach((f) => f(e)); }
  };
  vm.createContext(ctx);
  vm.runInContext(SOUND, ctx);
  P.S = ctx.tpSound;
  P.navigator = ctx.navigator;
  P.fire = (t) => (P.on[t] || []).forEach((f) => f({ type: t }));
  P.pass = (ms) => {
    const until = P.now + ms;
    for (;;) {
      const next = timers.filter((t) => t.at <= until).sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      P.now = Math.max(P.now, next.at);
      if (next.every) next.at += next.every; else timers = timers.filter((t) => t !== next);
      next.f();
    }
    P.now = until;
  };
  P.said = () => P.events.splice(0);
  return P;
}
const FILE = 'tp-sound-pre.js';
const CLIPS = 'window.__tpClips["w:maitei"] = { kind: "synthetic", ms: 500, mp3: "" };';
/* a body that comes in pieces: more() sends one, end() is its end, cut() the line cut */
function body() {
  let wait = null, queue = [];
  const give = (x) => { if (wait) { const w = wait; wait = null; w(x); } else queue.push(x); };
  const reader = { read: () => new Promise((ok, no) => { const take = (x) => (x.cut ? no(new TypeError('network error')) : ok(x)); if (queue.length) take(queue.shift()); else wait = take; }) };
  return { answer: { ok: true, status: 200, body: { getReader: () => reader } }, more: (t) => give({ done: false, value: new TextEncoder().encode(t) }), end: () => give({ done: true }), cut: () => give({ cut: true }) };
}
async function loader() {
  let P = page(true);
  const S = () => [P.S.lost('pre'), P.S.pending('pre'), P.S.has('w:maitei')];
  same('the loader, before it is asked', S(), [false, false, false]);
  P.S.need('pre'); await settled();
  same('the loader, a file asked for', [S(), P.asks.length, P.said()], [[false, true, false], 1, []]);
  const at = (Q) => Q.asks.map((a) => [a.url, a.cache]), version = 'project/' + FILE + '?v=' + JSON.parse(/^window\.__tpSoundHashes = .*?(\{.*\});$/m.exec(SOUND)[1])[FILE];
  same('the loader, where the site asks', at(P), [[version, undefined]]);
  const Q = page(true);
  Q.S.need('pre'); Q.S.need('ui');
  same('the loader, how urgent a grade\'s file is, and Mborevi\'i\'s lines', Q.asks.map((a) => a.priority), ['low', undefined]);
  P.pass(50000); await settled();
  same('the loader, 50 seconds without a byte: only slow', [S(), P.said()], [[false, true, false], []]);
  P.asks[0].no(); await settled();
  same('the loader, no connection', [S(), P.said()], [[true, false, false], ['tplost ' + FILE]]);
  /* what the open screen does when it is told: it is drawn, and asks again */
  for (let k = 0; k < 5; k++) { P.S.need('pre'); await settled(); P.pass(400); }
  same('the loader, drawn 5 times in the 2 seconds after a failure', [P.asks.length, S()], [1, [true, false, false]]);
  P.pass(1200); P.S.need('pre'); P.S.need('pre'); await settled();
  same('the loader, drawn after 3 seconds', [P.asks.length, S(), P.said()], [2, [true, true, false], []]);
  P.asks[1].no(); await settled();
  same('the loader, failed once more', [S(), P.said()], [[true, false, false], []]);
  P.fire('online'); await settled();
  same('the loader, back online at once', [P.asks.length, S()], [3, [true, true, false]]);
  let b = body();
  P.asks[2].ok(b.answer); await settled();
  same('the loader, the file answered: on its way', [S(), P.said()], [[false, true, false], ['tplost ' + FILE]]);
  b.more(CLIPS.slice(0, 20)); await settled(); P.pass(40000); b.more(CLIPS.slice(20)); await settled(); P.pass(40000);
  same('the loader, a slow line', [S(), P.said()], [[false, true, false], []]);
  b.end(); await settled();
  same('the loader, the file in', [S(), P.said()], [[false, false, true], ['tpsound ' + FILE]]);
  P.fire('online'); P.S.need('pre'); await settled();
  same('the loader, asked again once in', P.asks.length, 3);

  P = page(true);
  P.S.need('pre'); await settled(); P.asks[0].no(); await settled();
  P.now -= 3600000; P.S.need('pre'); await settled();
  same('the loader, drawn after a failure and with the clock put back an hour: asked for again, not an hour later', [P.asks.length, S()], [2, [true, true, false]]);

  P = page(true);
  P.S.need('pre'); P.asks[0].ok({ ok: false, status: 404 }); await settled();
  same('the loader, an error for an answer', [S(), P.said()], [[true, false, false], ['tplost ' + FILE]]);
  P = page(true);
  P.S.need('pre'); b = body(); P.asks[0].ok(b.answer); await settled(); b.more(CLIPS.slice(0, 9)); b.cut(); await settled();
  same('the loader, a download cut short', [S(), P.said()], [[true, false, false], ['tplost ' + FILE]]);
  P = page(true);
  P.S.need('pre'); await settled(); P.pass(66000); await settled();
  same('the loader, a minute without a byte: given up, and asked for again at once', [P.asks.length, P.asks[0].given, S(), P.said()], [2, true, [true, true, false], ['tplost ' + FILE]]);
  P = page(true);
  P.S.need('pre'); await settled(); P.fire('offline'); P.pass(3000); P.fire('online'); await settled();
  same('the loader, back online with a download hanging', [P.asks.length, P.asks[0].given, S(), P.said()], [2, true, [false, true, false], []]);
  same('the loader, another grade', P.S.lost('g1'), false);

  /* the line falls, and the site's worker answers with the copy the phone has (sw.js), from before a word was new */
  P = page(true);
  const COPIED = { get: (h) => (/^X-Mborevi-Copy$/i.test(h) ? '1' : null) }, SITE = { get: () => null };
  const answer = async (Q, n, headers, text) => { const x = body(); x.answer.headers = headers; Q.asks[n].ok(x.answer); await settled(); const mid = [S(), Q.said()]; x.more(text); x.end(); await settled(); return [mid, [S(), Q.said()]]; };
  const NEW = CLIPS + CLIPS.replace('w:maitei', 'w:jasy');
  P.S.need('pre'); await settled();
  same('the loader, an older copy for an answer: what it has plays, the rest is lost', await answer(P, 0, COPIED, CLIPS), [[[false, true, false], []], [[true, false, true], ['tplost ' + FILE, 'tpsound ' + FILE]]]);
  P.pass(4000); P.S.need('pre'); P.pass(110000); P.S.need('pre'); P.S.need('pre'); await settled();
  same('the loader, drawn for two minutes beside an older copy: not asked for again, and looked for on the phone, not twice in ten seconds', [P.asks.length, P.looks], [1, [version]]);
  P.navigator.onLine = false; P.pass(6000); P.S.need('pre'); await settled();
  same('…nor after that by a phone that says it has no connection', P.asks.length, 1);
  P.navigator.onLine = true; P.S.need('pre'); P.S.need('pre'); await settled();
  same('…and after that once, what it had still there', [P.asks.length, S(), P.said()], [2, [true, true, true], []]);
  same('the loader, the older copy once more', await answer(P, 1, COPIED, CLIPS), [[[true, true, true], []], [[true, false, true], ['tpsound ' + FILE]]]);
  P.pass(4000); P.S.need('pre'); P.pass(590000); P.S.need('pre'); await settled();
  same('…and then not for ten minutes', P.asks.length, 2);
  P.pass(4000); P.fire('online'); await settled();
  same('the loader, back online beside an older copy: asked for at once', [P.asks.length, S()], [3, [true, true, true]]);
  same('the loader, the site\'s own at last: what the copy has waits for nothing while it comes', [await answer(P, 2, SITE, NEW), P.S.has('w:jasy')], [[[[true, true, true], []], [[false, false, true], ['tplost ' + FILE, 'tpsound ' + FILE]]], true]);
  const looks = P.looks.length;
  P.pass(700000); P.S.need('pre'); P.fire('online'); await settled();
  same('…and asked for no more, nor looked for', [P.asks.length, P.looks.length], [3, looks]);

  /* a line that is only slow: the worker gives the copy it has after six silent seconds, and goes on bringing the file */
  P = page(true);
  P.S.need('pre'); await settled(); P.pass(6000); await answer(P, 0, COPIED, CLIPS);
  P.pass(130000); P.S.need('pre'); await settled(); P.brought = true; P.pass(9000); P.S.need('pre'); await settled();
  same('the loader, an older copy after six silent seconds: two minutes later the site is not asked again', [P.asks.length, P.looks, S()], [1, [version], [true, false, true]]);
  P.pass(1000); P.S.need('pre'); await settled();
  same('…but as soon as the file is found on the phone it is asked for', [at(P), P.looks, S()], [[[version, undefined], [version + '&r=2', undefined]], [version, version], [true, true, true]]);
  same('…and in', [(await answer(P, 1, SITE, NEW))[1], P.S.has('w:jasy')], [[[false, false, true], ['tplost ' + FILE, 'tpsound ' + FILE]], true]);
  P = page(true); P.brought = true;
  P.S.need('pre'); await settled(); P.pass(6000); await answer(P, 0, COPIED, CLIPS); P.pass(10000); P.S.need('pre'); await settled(); await answer(P, 1, COPIED, CLIPS);
  for (let k = 0; k < 20; k++) { P.pass(20000); P.S.need('pre'); await settled(); }
  same('the loader, a file that is there by its name, and answers as an older copy even so: found once, not for ever', [P.asks.length, P.looks.length], [2, 1]);
  P.pass(200000); P.S.need('pre'); await settled();
  same('…and asked of the site after ten minutes', P.asks.length, 3);
  P = page(true); delete P.site.kept;
  P.S.need('pre'); await settled(); await answer(P, 0, COPIED, CLIPS); P.pass(60000); P.S.need('pre'); P.pass(60000); P.S.need('pre'); await settled();
  same('the loader, beside an index.html that does not say what the phone has: as before, two minutes', P.asks.length, 2);

  P = page(false);
  P.S.need('pre'); same('a board by itself, a file asked for', [P.tags.map((t) => t.src), P.asks.length, S(), P.said()], [['project/' + FILE], 0, [false, true, false], []]);
  P.tags[0].onerror(); same('a board by itself, a file that is not there', [S(), P.said()], [[true, false, false], ['tplost ' + FILE]]);
  P.pass(3000); P.S.need('pre'); P.tags[1].onload(); same('a board by itself, the file in', [P.tags.length, S(), P.said()], [2, [false, false, false], ['tplost ' + FILE, 'tpsound ' + FILE]]);

  /* the design canvas: every script a board lists is a copy (blob:…), and only its runtime's tag has an address */
  const COPY = 'blob:https://canvas.example/1b2c', RUN = '/_f/v7/artifact-type/dc-runtime.js';
  P = page(false, [null, COPY, RUN, COPY]);
  P.S.need('pre'); await settled();
  same('the canvas, a file asked for', [at(P), P.tags.length, S(), P.said()], [[['/_f/v7/project/' + FILE, 'force-cache']], 0, [false, true, false], []]);
  b = body(); P.asks[0].ok(b.answer); await settled(); b.more(CLIPS); b.end(); await settled();
  same('the canvas, the file in', [S(), P.said()], [[false, false, true], ['tpsound ' + FILE]]);
  P = page(false, [RUN + '?k=3', COPY]);
  P.S.need('pre'); await settled(); P.asks[0].no(); await settled();
  same('the canvas, an address with a key, and no answer', [at(P)[0][0], S(), P.said()], ['/_f/v7/project/' + FILE + '?k=3', [true, false, false], ['tplost ' + FILE]]);
  P = page(false, [RUN, 'project/tp-sound.js']);
  P.S.need('pre'); same('a board whose own tag says its folder: from there', [P.asks.length, P.tags.map((t) => t.src)], [0, ['project/' + FILE]]);
  P = page(true, [RUN, 'project/tp-sound.js']);
  P.S.need('pre'); same('the site, always beside this file', at(P), [[version, undefined]]);
  P = page(false, [COPY]);
  P.S.need('pre'); same('copies and no runtime: by its name', [P.asks.length, P.tags.map((t) => t.src)], [0, [FILE]]);
}

/* ---------- 2. the games ---------- */
function games() {
  const K = require('./child.js');
  const { C, S, TRACKS, open, pass, run: later, now, hand, steps, E } = K;
  /* what a board draws, without its handlers, and without what tells the two apart: the reason written where there is
     no voice, and Mborevi'i's mouth (his own lines are in another file: they still sound). Nor what it does not
     draw: a text card's own values on a card that is none, the speaker of a star to read, or under the end card */
  const hidden = (k, on) => k === 'talk' || (k === 'text' && on.textCard === false) || (/^(ear|askAria)$/.test(k) && on.canAsk === false) || (/^(wave|listenAria)$/.test(k) && on.finished === true);
  const draws = (v) => {
    const above = [];
    return JSON.stringify(v, function (k, x) {
      if (typeof x === 'function' || hidden(k, this)) return undefined;
      while (above.length && above[above.length - 1] !== this) above.pop();
      if (x && typeof x === 'object') { if (above.indexOf(x) >= 0) return '(again)'; above.push(x); }
      return x;
    }).replace(/(Con la voz apagada|Sin voz todavía|Voz apagada)[,.:]( .)?/g, (m, a, b) => 'Sin voz:' + (b || '').toLowerCase());
  };
  const differ = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return '…' + a.slice(Math.max(0, i - 60), i + 60) + '…, not …' + b.slice(Math.max(0, i - 60), i + 60) + '…'; };
  /* what there is to tap, by board: the cards of a round, the keys, the page's own way on */
  const TAPS = {
    options: (v) => v.options.map((o) => o.pick), stars: (v) => v.stars.map((o) => o.pick), answers: (v) => v.answers.map((o) => o.pick),
    cards: (v) => v.cards.map((o) => o.flip || o.pick), keys: (v) => v.keys.map((o) => o.tap), windows: (v) => v.windows.map((o) => o.pick),
    parts: (v) => v.parts.map((o) => o.pick), rooms: (v) => [].concat(...v.rooms.map((r) => [r.lamp.pick, r.tv.pick]))
  };
  const taps = (v) => { const k = Object.keys(TAPS).find((x) => Array.isArray(v[x]) && v[x].length); return (k ? TAPS[k](v) : []).filter((f) => typeof f === 'function'); };
  let played = 0, tries = 0, crossed = 0;
  steps().forEach((s) => TRACKS.forEach((track) => (s.kind === 'night' ? C.gamesFor(s, track) : ['check']).forEach((game) => {
    const where = s.id + ' ' + track + ' ' + game;
    const screen = game === 'check' ? 'Check' : C.GAMES[game].screen;
    const run = (o) => {
      hand(0);
      const b = open(screen, s, track, Object.assign({ game: game === 'check' ? null : game, salt: where }, o));
      const shows = [], counted = [], act = b.c.props.act;
      act.tried = (gn, ok) => counted.push(gn + (ok ? ' +' : ' -'));
      let v = pass(b, 700);
      shows.push(draws(v));
      v = pass(b, 9000);
      shows.push(draws(v));
      /* every card of the round in turn, a second and a half after all that the last one brings (with the file failed
         Mborevi'i's own lines are still heard, and what follows one waits for it), until the end card */
      for (let k = 0; k < 60 && !v.finished; k++) {
        const list = taps(v);
        hand(1500);
        if (list.length) list[k % list.length](E); else if (v.next || v.forward) (v.next || v.forward)(E); else break;
        v = pass(b, 3300);
        shows.push(draws(v));
      }
      b.close();
      return { shows, counted };
    };
    const lost = run({ lost: true }), off = run({ voice: false });
    played++;
    tries += lost.counted.length;
    if (lost.shows.length !== off.shows.length) bad(where, lost.shows.length + ' screens with the file failed, ' + off.shows.length + ' with the voice off');
    const i = lost.shows.findIndex((x, k) => x !== off.shows[k]);
    if (i >= 0) bad(where, 'the file failed, screen ' + (i + 1) + ' is not as with the voice off: ' + differ(lost.shows[i], off.shows[i] || ''));
    same(where + ', the first tries counted with the file failed', lost.counted, off.counted);
    if (lost.shows.some((x) => /Sin voz:/.test(x))) crossed++;
  })));
  if (!crossed) bad('the games', 'none says that there is no voice: the check is not reached');

  /* ---------- 3. the engine's answer ---------- */
  const [key, other] = C.unitWords('pre', 1).map((w) => 'w:' + C.fold(w.gn)), app = (g, voice) => ({ step: { grade: g }, voice });
  const was = { has: S.has, lost: S.lost, pending: S.pending }, index = window.__tpVoiced;
  let here = false, gone = 'pre';
  S.has = () => here; S.lost = (g) => g === gone; window.__tpVoiced = { [key]: 1 };
  same('tpCourse.lost, a word of a file that failed', C.lost(app('pre'), key), true);
  same('tpCourse.lost, the grade', [C.lost(app('pre')), C.lost({ grade: 'pre' }), C.lost({ grade: 'g1' }), C.lost({}), C.lost(null)], [true, true, false, false, false]);
  same('tpCourse.lost, another grade', C.lost(app('g1'), key), false);
  same('tpCourse.lost, a word with no clip at all', C.lost(app('pre'), 'w:ñasaindy'), false);
  same('tpCourse.lost, with the voice off', [C.lost(app('pre', false), key), C.lost(app('pre', false))], [false, false]);
  S.has = (k) => k === key; window.__tpVoiced[other] = 1;
  same('tpCourse.lost, a word another file brought', [C.lost(app('pre'), key), C.lost(app('pre'))], [false, true]);
  /* an older copy of the file (it is lost, and what it has plays): a night that lacks no word of its own is as ever */
  {
    const all = C.sessions('g3'), of = (u, kind) => all.filter((x) => x.unit === u && x.kind === kind)[0], news = C.unitWords('g3', 5).map((w) => 'w:' + C.fold(w.gn));
    gone = 'g3'; window.__tpVoiced = index; S.has = (k) => news.indexOf(k) < 0;
    same('tpCourse.lost, an older copy of the voice: a night, and a big star, that it knows; of a unit from after it; the whole grade',
      [of(2, 'night'), of(2, 'check'), of(5, 'night'), of(5, 'check')].map((s) => C.lost({ step: s })).concat(C.lost({ grade: 'g3' }), C.lost({ step: of(5, 'night'), voice: false })), [false, false, true, true, true, false]);
    const [one, two] = all.filter((x) => x.unit === 5 && x.kind === 'night'), odd = 'w:' + C.fold(two.data.words[0].gn);
    S.has = (k) => k !== odd;
    same('tpCourse.lost, a copy without one word of a unit\'s second night: its first night, the second, its big star', [one, two, of(5, 'check')].map((x) => C.lost({ step: x })), [false, true, true]);
    gone = 'pre'; window.__tpVoiced = { [key]: 1 }; S.has = () => here;
  }
  here = true;
  gone = '';
  same('tpCourse.lost, no file failed', [C.lost(app('pre'), key), C.lost(app('pre'))], [false, false]);
  /* how long after its round opens a word plays by itself, with its file asked for and not in */
  const waits = (failed) => {
    let at = null;
    const from = now(), b = { props: { app: app('pre') }, state: {} };
    hand(0);
    S.synthetic(true); S.pending = () => true; S.lost = () => failed;
    C.shown(b, () => { at = now() - from; });
    later(20000);
    return at;
  };
  same('a word that plays by itself, its file failed and asked for again, then only slow', [waits(true), waits(false)], [0, 9000]);
  delete S.lost;
  same('tpCourse.lost, a sound engine that cannot tell', [C.lost(app('pre'), key), C.lost(app('pre'))], [false, false]);
  Object.assign(S, was); window.__tpVoiced = index;

  /* ---------- 4. the path ---------- */
  const card = (s, more, site) => { if (site) window.__tpSite = {}; const b = open('Main', s, 'L2', more), v = b.draw().card; b.close(); delete window.__tpSite; return v; };
  let paths = 0;
  ['pre', 'g1', 'g2', 'g3'].forEach((g) => {
    const label = C.meta(g).label, line = 'Falta la voz de ' + label + ': abrilo una vez con internet.';
    const s = C.sessions(g)[1];
    [[{ lost: true }, true, line], [{}, true, ''], [{ lost: true, voice: false }, true, ''], [{ lost: true }, false, '']].forEach(([more, site, want]) => {
      const v = card(s, more, site), where = 'the path of ' + label + (site ? '' : ' on the canvas') + ' (' + JSON.stringify(more) + ')';
      same(where, [v.silent.line, v.silent.on, v.silent.off], [want, !!want, !want]);
      /* …and «Para grandes», where a grown-up goes to see why nothing sounds, says the same under «La voz» */
      if (site) window.__tpSite = {};
      const b = open('Grownups', s, 'L2', more), u = b.draw(); b.close(); delete window.__tpSite;
      same(where + ', «La voz»', [u.voice.lost, u.gradeName], [!!want, label]);
      paths++;
    });
    if (g === 'g3') return;
    /* a child of the next grade, playing here: the button to its own grade stays, its line gives way */
    const own = C.nextGrade(g), v = card(s, { home: own, lost: true }, true), w = card(s, { home: own }, true);
    same('the path of ' + label + ', a child of ' + own, [v.home.on, v.home.other, v.home.btnEs, w.home.on], [false, true, w.home.btnEs, true]);
    /* a unit a grown-up opened: its line gives way too, and «Volver al camino», which puts it away, stays */
    const by = { view: C.writtenUnits(g).now.pop(), opened: true }, o = card(s, Object.assign({ lost: true }, by), true), p = card(s, by, true);
    same('the path of ' + label + ', on a unit a grown-up opened', [o.silent.on, o.home.on, o.home.back, o.home.btnEs, p.home.on, p.home.line], [true, false, true, 'Volver al camino', true, 'Esta unidad la abrió un grande.']);
  });

  /* ---------- 5. the words ---------- */
  /* the screen drawn: which files failed (fail), and a word that has no clip at all (dumb); beside an older copy of the
     file, the words that this one lacks (lacks) */
  const listed = (s, more, o) => {
    if (o.site !== false) window.__tpSite = {};
    const b = open('Words', s, 'L2', more);
    const theirs = [].concat(...(o.fail || []).map((g) => [].concat(...C.units(g).map((u) => C.unitWords(g, u.n))))).map((w) => 'w:' + C.fold(w.gn));
    S.lost = (g) => (o.fail || []).indexOf(g) >= 0; S.has = (k) => (!S.lost(s.grade) && theirs.indexOf(k) < 0) || /^u:/.test(k);
    if (o.lacks) S.has = (k) => o.lacks.indexOf(k) < 0;
    window.__tpVoiced = new Proxy({}, { get: (x, k) => (k === o.dumb ? undefined : 1) });
    const v = b.draw();
    b.close(); delete window.__tpSite; Object.assign(S, was); window.__tpVoiced = index;
    return { note: v.mute && v.mute.on ? v.mute.text : '', empty: v.empty, sub: v.sub, rows: [].concat(...v.groups.map((x) => x.items)) };
  };
  const off = 'La voz está apagada, así que las palabras no suenan: se prende en Para grandes, en «La voz».';
  let units = 0, spoken = 0;
  C.ORDER().forEach((g) => C.writtenUnits(g).now.forEach((n) => {
    const s = C.sessions(g)[1], dumb = 'w:' + C.fold(C.unitWords(g, n)[0].gn), where = 'the words of unit ' + n + ' of ' + C.meta(g).label;
    const line = 'La voz de ' + C.meta(g).label + ' todavía no está en este aparato: abrí este grado una vez con internet.';
    const there = listed(s, { words: n }, { dumb }), gone = listed(s, { words: n }, { dumb, fail: [g] });
    same(where + ', the note: its file there, failed, another grade\'s, on the canvas, with the voice off',
      [there.note, gone.note, listed(s, { words: n }, { dumb, fail: ['pre', 'g1', 'g2', 'g3'].filter((x) => x !== g) }).note, listed(s, { words: n }, { dumb, fail: [g], site: false }).note, listed(s, { words: n, voice: false }, { dumb, fail: [g] }).note],
      ['', line, '', '', off]);
    same(where + ', its file failed: none of them plays', [there.rows.some((r) => r.can), gone.rows.some((r) => r.can), gone.rows.every((r) => r.held)], [true, false, true]);
    /* the talks between two are promised where the list has one */
    const talks = there.rows.some((r) => r.role);
    if (talks) spoken++;
    same(where + ', talks said to be there', / y sus conversaciones para decir entre los dos\./.test(there.sub), talks);
    /* …and the words to practise too, where this unit alone was played */
    const nights = {}, all = C.sample(g, 'L2', C.sessions(g).length).done;
    C.sessions(g).filter((x) => x.unit === n && x.kind === 'night').forEach((x) => { nights[x.id] = all[x.id]; });
    const mine = listed(s, { done: nights, checks: {} }, { dumb });
    same(where + ', played: talks said to be among the words to practise', [/ y conversaciones para decir entre los dos\./.test(mine.sub), mine.rows.some((r) => r.role), mine.rows.length > 0], [talks, talks, true]);
    same(where + ', how many have no voice yet, its file there and failed', [/ Una todavía no tiene voz: la dice un grande\./.test(there.sub), gone.sub], [true, there.sub]);
    units++;
  }));
  /* nothing played yet: that is said first, over how the letters are said */
  const none = listed(C.sessions('pre')[0], { done: {}, checks: {} }, {}), page = fs.readFileSync('project/Words.dc.html', 'utf8');
  same('the words to practise with no night played: none, said over the tips', [none.rows.length, none.empty, page.indexOf('value="{{ empty }}"') > 0 && page.indexOf('value="{{ empty }}"') < page.indexOf('list="{{ parts }}"')], [0, true, true]);
  if (!spoken || spoken === units) problems.push('the units with a talk to say are ' + spoken + ' of ' + units + ': the two ways to say it are not both tried');
  const some = (n) => { const x = listed(C.sessions('pre')[n], { done: Object.assign({}, C.sample('pre', 'L2', n).done) }, {}); return [/ y conversaciones para decir entre los dos\./.test(x.sub), x.rows.some((r) => r.role)]; };
  same('the words of what was played in Preescolar, its first unit alone, and with the second', [some(3), some(7)], [[some(3)[1], some(3)[1]], [some(7)[1], some(7)[1]]]);
  /* what was played, of two grades: the ones whose file failed are named, in the order of the school */
  const both = { done: Object.assign({}, C.sample('pre', 'L2', 4).done, C.sample('g1', 'L2', 4).done) }, s = C.sessions('g1')[3];
  same('the words of what was played in two grades: which file failed', [['g1'], ['pre'], ['g1', 'pre'], ['g2']].map((fail) => listed(s, both, { fail }).note),
    ['La voz de 1.º grado todavía no está en este aparato: abrí este grado una vez con internet.', 'La voz de Preescolar todavía no está en este aparato: abrí este grado una vez con internet.',
      'La voz de Preescolar y 1.º grado todavía no está en este aparato: abrí cada grado una vez con internet.', '']);
  /* an older copy of 3.º grado's file, from before its last unit: said over the lists with a word of that, and no other */
  {
    const n = C.writtenUnits('g3').now.pop(), keys = (u) => C.unitWords('g3', u).map((w) => 'w:' + C.fold(w.gn)), old = [];
    for (let u = 1; u < n; u++) old.push(...keys(u));
    const lacks = keys(n).filter((k) => old.indexOf(k) < 0), upto = (u) => ({ done: C.sample('g3', 'L2', 4 * u).done, checks: {} });
    const [two, last, before, after] = [{ words: 2 }, { words: n }, upto(n - 1), upto(n)].map((more) => listed(C.sessions('g3')[1], more, { fail: ['g3'], lacks }));
    const line = 'La voz de 3.º grado todavía no está en este aparato: abrí este grado una vez con internet.';
    same('the words beside an older copy of their voice: of unit 2, of the newest, of all before that, of all', [two, last, before, after].map((x) => x.note), ['', line, '', line]);
    same('…and which of them play', [two, last, before, after].map((x) => [x.rows.some((r) => r.can), x.rows.every((r) => r.can)]), [[true, true], [last.rows.some((r) => r.can), false], [true, true], [true, false]]);
  }
  slow();
  console.log(played + ' games and big stars played with the voice file failed as with the voice off, ' + crossed + ' of them saying that there is no voice yet; ' + tries + ' first tries counted the same; ' + paths + ' paths; the words of ' + units + ' units, ' + spoken + ' of them with a talk to say');
}

/* ---------- 6. a file still on its way ---------- */
function slow() {
  const K = require('./child.js'), { C, TRACKS, open, pass, hand } = K, { PLAYERS, SCREEN } = require('./answers.js');
  const count = { ear: 0, read: 0 }, first = {};
  /* what was said, but for Mborevi'i's own lines */
  const words = () => K.said.filter((k) => !/^u:/.test(k)).length;
  const all = (v) => (v.options || v.stars || v.answers || v.jars || v.times || v.whys || (v.rooms ? v.rooms.flatMap((r) => [r.lamp, r.tv]) : null) || []).map((o) => o.pick).filter((f) => typeof f === 'function');
  K.steps().forEach((s) => TRACKS.forEach((t) => (s.kind === 'check' ? ['check'] : K.games(s, t)).forEach((g) => {
    if (g !== 'check' && !/^(pick|place|use|catch|yesno|house|day|stars|why|read|rhyme|letters|jars)$/.test(g)) return;
    const where = s.id + ' ' + t + ' ' + g + ', the voice slow to come', o = { game: g === 'check' ? null : g, salt: where };
    const P = g === 'check' ? null : PLAYERS[g](s), screen = P ? SCREEN(g) : 'Check';
    /* what is asked by ear: with its file there, a word is said, and the board neither writes it nor shows its picture */
    let b = open(screen, s, t, o), v = pass(b, 2500);
    const many = all(v).length;
    const ear = g === 'catch' ? v.canAsk : g === 'check' ? words() > 0 && !v.options[0].textOn && b.c.roundHeard : !/^(read|rhyme|letters|jars)$/.test(g) && !(g === 'use' && v.readMode);
    b.close();
    for (let k = 0; k < many; k++) {
      b = open(screen, s, t, Object.assign({ late: true }, o));
      const told = [];
      b.c.props.act.tried = (gn, ok) => told.push(ok);
      v = pass(b, 2500);
      same(where + ': nothing said before it is in', words(), 0);
      hand(700); all(v)[k](K.E); v = b.draw();
      if (!ear) { same(where + ', to read or to see: the tap answers', K.beeps.length > 0, true); count.read++; b.close(); continue; }
      const st = b.c.state;
      same(where + ': a tap before the word is no answer', [K.beeps.length, told.length, st.first || 0, (st.wrong || []).length, !!(st.right || st.caught)], [0, 0, 0, 0, false]);
      /* it is put now: written (in his bubble, or a line on its card) */
      same(where + ': the word is put, written until it can be said', !!(st.said || st.quiet || st.lineOut), true);
      pass(b, 100); K.comes(); v = pass(b, 700);
      same(where + ': the word is said once its file is in, and once only', words(), 1);
      v = pass(b, 4000);
      if (P) {
        const r = P.right(v, b)[0];
        if (!r) { bad(where, 'the word heard does not tell the right card'); b.close(); continue; }
        hand(700); r(K.E); v = pass(b, 200);
        same(where + ': the right tap after it is a first try', [K.beeps[0], told.filter((x) => !x).length, b.c.state.first], [g === 'yesno' && K.beeps[0] === 'pair' ? 'pair' : 'right', 0, 1]);
      }
      count.ear++; first[g] = (first[g] || 0) + 1;
      b.close();
    }
  })));
  /* the letters' game is answered in the spelling, its word heard or not: the word comes after a wrong key, once,
     whenever its file comes */
  let keys = 0;
  K.steps().filter((s) => s.kind !== 'check').forEach((s) => TRACKS.forEach((t) => {
    if (K.games(s, t).indexOf('letters') < 0) return;
    const P = PLAYERS.letters(s);
    for (let late = 100; late < 2000; late += 200) {
      const where = s.id + ' ' + t + ' letters, the voice in ' + late + ' ms after a wrong key', b = open('Letters', s, t, { late: true, game: 'letters', salt: where });
      let v = pass(b, 1500); hand(700); P.wrong(v, b)(K.E); pass(b, late); K.comes(); pass(b, 4000);
      same(where + ': the word is said, once only, and over nothing else', [words(), K.cuts.slice()], [1, []]);
      keys++; b.close();
    }
  }));
  if (keys < 60) bad('the letters with a slow voice', 'only ' + keys + ' were tried');
  /* the words and the story's pages are heard, not leafed through, also while the voice is still on its way: «Upéi»
     waits for it, nine seconds at most, and once: at the next card no more */
  let cards = 0, texts = 0;
  /* how long the lines of a text stay marked, one after another, with no voice (tpCourse.listenSeq) */
  const reads = (lines) => lines.reduce((ms, l) => ms + Math.max(1200, 70 * C.chars(C.norm(l.gn)).length) + 250, 0);
  K.steps().filter((s) => s.kind !== 'check').forEach((s) => TRACKS.forEach((t) => K.games(s, t).forEach((g) => {
    if (!/^(meet|story|tale)$/.test(g)) return;
    const o = { late: true, game: g }, meet = g === 'meet', at = (b) => (meet ? b.c.state.i : b.c.state.p) || 0, where = s.id + ' ' + t + ' ' + g + ', the voice on its way';
    const off = (v) => (meet ? v.nextOff : v.waits) === 'true', turn = (b, v) => { hand(700); (meet ? v.next : v.forward)(K.E); return b.draw(); };
    let b = open(SCREEN(g), s, t, o), v = pass(b, 600);
    if (v.wave.mute) { same(where + ': the first has no voice, and keeps nobody waiting', off(v), false); b.close(); return; }
    same(where + ': «Upéi» waits for it', off(v), true);
    v = turn(b, v);
    same(where + ': a tap meanwhile turns nothing, «Ehendu» bounces and he cups his ear', [at(b), words(), /tp-nudge/.test(meet ? v.card.earAnim : v.bumpAnim), meet ? v.pose : g === 'tale' ? v.teller : v.tap.pose], [0, 0, true, 'listen']);
    pass(b, 1500); K.comes(); v = pass(b, 700);
    same(where + ': the first is said once its file is in', [words(), off(v)], [1, true]);
    for (let k = 0; k < 120 && off(v); k++) v = pass(b, 200);
    v = turn(b, v); same(where + ': heard to its end, a tap turns to the next', at(b), 1);
    b.close();
    b = open(SCREEN(g), s, t, o); v = pass(b, 7000); const early = off(v); v = pass(b, 3500);
    same(where + ', and never in: «Upéi» waits, then works', [early, off(v)], [true, false]);
    v = turn(b, v); v = pass(b, 700); same(where + ', and never in: at the second it does not wait again', [at(b), off(v)], [1, false]);
    b.close(); K.comes(); b = open(SCREEN(g), s, t, { game: g }); pass(b, 700); b.close();
    /* …nor for a calm child, who touches nothing until «Upéi» lights up and taps it then: the help that comes by itself
       lights it a second before the wait is over */
    b = open(SCREEN(g), s, t, o); v = pass(b, 100); const held = [];
    /* (as far as a tale's guess, which waits for the child's answer) */
    for (let card = 0; card < (g === 'tale' ? 3 : 12) && v && !v.finished; card++) {
      const most = card && v.textCard ? reads(C.textLines(s)) + 1000 : 1500;
      let ms = 0; while (off(v) && ms < 60000) { v = pass(b, 100); ms += 100; }
      held.push(card && ms > most ? ms + ', not ' + most : card ? 0 : ms > 7000 && ms < 10000); v = pass(b, 400); v = turn(b, v);
    }
    same(where + ', and never in, with a child who waits for «Upéi»: the first holds nine seconds or so, the next hardly', held, [true].concat(held.slice(1).map(() => 0)));
    if (meet) K.games(s, t).filter((x) => /^(twister|song)$/.test(x)).forEach((x) => {
      const c = open(SCREEN(x), s, t, { late: true, game: x }), lines = C.textLines(s); let u = pass(c, 100), ms = 100;
      while (u.fwdOff === 'true' && ms < 60000) { u = pass(c, 100); ms += 100; }
      same(s.id + ' ' + t + ' ' + x + ', the voice never in, its nine seconds over: «Upéi» is grey no longer than it takes to read', ms <= reads(x === 'song' ? lines.filter((l) => l.who === 'nde').slice(0, 1) : lines) + 1500 ? '' : ms, '');
      c.close(); texts++;
    });
    b.close(); K.comes(); b = open(SCREEN(g), s, t, { game: g }); pass(b, 700); b.close();
    cards++;
  })));
  if (cards < 60 || texts < 4) bad('the words and the pages with a slow voice', 'only ' + cards + ' were tried, and ' + texts + ' texts');
  /* a game that opens with a list (C.listenSeq: a card and its use, a rhyme, the lines of a text), its nine seconds
     over, and the voice comes while the first of it stands written: it is said then, from its start, and the rest after
     it, as if the voice had been there all along */
  let lists = 0; const opened = {};
  K.steps().forEach((s) => TRACKS.forEach((t) => (s.kind === 'check' ? ['check'] : K.games(s, t)).forEach((g) => {
    if (!/^(meet|rhyme|make|twister|song|check)$/.test(g)) return;
    const where = s.id + ' ' + t + ' ' + g, screen = g === 'check' ? 'Check' : SCREEN(g), o = { game: g === 'check' ? null : g, salt: where };
    const toEnd = (b) => { for (let k = 0; k < 400 && b.c.seq; k++) pass(b, 100); return K.said.slice(); };
    K.comes(); let b = open(screen, s, t, o); pass(b, 600); if (!b.c.seq) { b.close(); return; }
    const all = toEnd(b); b.close();
    [200, 600, 1000].forEach((ms) => {
      b = open(screen, s, t, Object.assign({ late: true }, o)); pass(b, 9500); b.close();
      b = open(screen, s, t, Object.assign({ late: true }, o)); pass(b, 600 + ms); const before = K.said.length; K.comes(); pass(b, 250);
      const at = K.said.slice(); toEnd(b);
      same(where + ', its nine seconds over, and the voice in ' + ms + ' ms after the first is written: it is said, and the others after it', [before, at, K.said.slice(0, all.length)], [0, all.slice(0, 1), all]);
      b.close(); K.comes(); b = open(screen, s, t, o); pass(b, 700); b.close(); lists++;
    });
    opened[g] = 1;
  })));
  if (lists < 60 || Object.keys(opened).length < 5) bad('a list with a slow voice', 'only ' + lists + ' were tried: ' + Object.keys(opened).join(', '));
  /* and so each question asked by ear: a child who answers once its word has been put (written, by the help that comes
     by itself) has the next one put as soon as any */
  let calm = 0;
  ['pick', 'place', 'use', 'catch', 'yesno', 'house', 'day', 'stars', 'why'].forEach((g) => TRACKS.forEach((t) => {
    const s = K.steps().find((x) => x.kind !== 'check' && K.games(x, t).indexOf(g) >= 0); if (!s) return;
    const where = s.id + ' ' + t + ' ' + g + ', the voice never in, with a calm child', b = open(SCREEN(g), s, t, { late: true, game: g, salt: where });
    let v = pass(b, 100);
    const put = () => !!(b.c.state.said || b.c.state.quiet || b.c.seq), round = () => b.c.state.r || b.c.state.q || 0, held = [];
    for (let q = 0; q < 2; q++) {
      let ms = 0; while (!put() && ms < 20000) { v = pass(b, 100); ms += 100; }
      held.push(ms);
      /* (the word is written: which card is right this child finds by trying) */
      for (let k = 0; k < 8 && round() === q; k++) { const tap = all(v)[k % all(v).length]; hand(700); if (tap) tap(K.E); v = pass(b, 100); if (b.c.state.right || b.c.state.caught) for (let n = 0; n < 80 && round() === q; n++) v = pass(b, 100); }
    }
    same(where + ': the first word is put after nine seconds or so, the next at once', [held[0] > 7000 && held[0] < 10000, round(), held[1] < 1500], [true, 2, true]);
    b.close(); K.comes(); const c = open(SCREEN(g), s, t, { game: g }); pass(c, 700); c.close(); calm++;
  }));
  if (calm < 14) bad('the calm child', 'only ' + calm + ' games were tried');
  /* a night, or a big star, with each game: on every track (some are given on one alone) */
  const each = (games, f) => games.forEach((g) => TRACKS.forEach((t) => {
    const s = K.steps().find((x) => (g === 'check' ? x.kind === 'check' : x.kind !== 'check' && K.games(x, t).indexOf(g) >= 0));
    if (s) f(s, t, g, g === 'check' ? 'Check' : SCREEN(g), { late: true, game: g === 'check' ? null : g, salt: s.id + t + g + ' late' }, s.id + ' ' + t + ' ' + g);
  }));
  const EAR = ['pick', 'place', 'use', 'catch', 'yesno', 'house', 'day', 'stars', 'why', 'jars', 'check'];
  /* the word stands written, the phone is put away, and the voice comes: it is said to nobody then, and once the child
     is back */
  let away = 0;
  each(EAR.concat('meet', 'story'), (s, t, g, screen, o, where) => {
    const b = open(screen, s, t, o); pass(b, 10000);
    if (b.c.dueWord) {
      K.page.put('hidden'); pass(b, 3000); K.comes(); pass(b, 5000);
      const gone = words(); K.page.put('visible'); pass(b, 1000);
      same(where + ', the voice comes while the phone is put away: said to nobody, and once the child is back', [gone, words()], [0, 1]);
      away++;
    }
    b.close();
  });
  if (away < 24) bad('the phone put away', 'only ' + away + ' games were tried');
  /* a wrong answer, and the voice comes so many ms later: the word is said once, after «Eha'ã jey». The word stands
     written by then: put by itself, the nine seconds being over (spent), or, before they are, by a first tap, which is no
     answer (in the building games the first tap is one, and comes before the word) */
  let after = 0;
  const taps = (v) => all(v).concat((v.keys || []).map((k) => k.tap).filter((f) => typeof f === 'function'));
  const missed = (st) => !!((st.wrong && st.wrong.length) || st.miss), found = (st) => !!(st.right || st.caught || (st.got && st.got.length));
  each(EAR.concat('build', 'sentence'), (s, t, g, screen, o, where) => {
    for (let ms = 100; ms < 2000; ms += 200) [true, false].forEach((spent) => {
      for (let k = 0; k < 6; k++) {
        K.comes(); let b = open(screen, s, t, Object.assign({}, o, { late: false })); pass(b, 700); b.close();
        if (spent) { b = open(screen, s, t, o); pass(b, 9500); b.close(); }
        b = open(screen, s, t, o); let v = pass(b, 2000);
        const tap = () => { hand(700); taps(v)[k](K.E); v = b.draw(); };
        if (!taps(v)[k]) { b.close(); break; }
        tap();
        if (!missed(b.c.state) && !found(b.c.state)) { v = pass(b, 900); tap(); }
        if (found(b.c.state) || !missed(b.c.state)) { b.close(); continue; }
        pass(b, ms); K.comes(); pass(b, 4500);
        same(where + ', a wrong answer to a word ' + (spent ? 'put by itself' : 'put by a tap') + ', and the voice ' + ms + ' ms later: it is said once, over nothing else', [words(), K.cuts.slice()], [1, []]);
        after++; b.close(); break;
      }
    });
  });
  if (after < 500) bad('a wrong answer before the voice', 'only ' + after + ' were tried');
  /* a right answer, and the voice comes before the next question: the one answered is not put again over the answer (in
     the games that ask with a whole line; elsewhere the word asked is the one said after an answer) */
  let over = 0;
  each(['why', 'stars'], (s, t, g, screen, o, where) => {
    for (let ms = 100; ms < 2900; ms += 200) for (let k = 0; k < 6; k++) {
      K.comes(); let b = open(screen, s, t, Object.assign({}, o, { late: false })); pass(b, 700); b.close();
      b = open(screen, s, t, o); const v = pass(b, 10000);
      if (!taps(v)[k]) { b.close(); break; }
      hand(700); taps(v)[k](K.E); b.draw();
      if (!b.c.state.right) { b.close(); continue; }
      const at = K.said.length; pass(b, ms);
      if (!b.c.state.right) { b.close(); break; }
      K.comes(); for (let n = 0; n < 60 && b.c.state.right; n++) pass(b, 100);
      same(where + ', a right answer to a question written, and the voice ' + ms + ' ms later: it is not asked again', K.said.slice(at).filter((x) => !/^u:/.test(x)), []);
      over++; b.close(); break;
    }
  });
  if (over < 30) bad('a right answer before the voice', 'only ' + over + ' were tried');
  /* the order game asks at once: its question is one of Mborevi'i's own lines */
  let asked = 0;
  K.steps().filter((s) => s.kind !== 'check').forEach((s) => TRACKS.forEach((t) => K.games(s, t).filter((g) => g === 'order' || g === 'steps').forEach((g) => {
    K.comes(); let b = open('Order', s, t, { game: g }); pass(b, 700); b.close();
    b = open('Order', s, t, { late: true, game: g }); pass(b, 800);
    const q = K.said.slice(); pass(b, 6500);
    same(s.id + ' ' + t + ' ' + g + ', the voice on its way: his question is put at once, and once', [q.length, q.every((k) => /^u:/.test(k)), K.said.length], [1, true, 1]);
    asked++; b.close();
  })));
  if (asked < 10) bad('the order game with a slow voice', 'only ' + asked + ' were tried');
  if (Object.keys(first).length < 8 || count.ear < 400 || count.read < 100) bad('the slow voice', 'only ' + JSON.stringify([first, count]) + ' were tried');
  console.log(count.ear + ' taps before the voice had come, in ' + Object.keys(first).length + ' games asked by ear, were no answers; ' + count.read + ' on questions to read or to see were');
}

(process.argv[2] === 'late' ? Promise.resolve().then(slow) : loader().then(() => { games(); })).catch((e) => { problems.push(String((e && e.stack) || e)); }).then(() => {
  if (problems.length) { console.log('PROBLEMS:\n  ' + problems.slice(0, 40).join('\n  ')); process.exit(1); }
  console.log('no problems');
});

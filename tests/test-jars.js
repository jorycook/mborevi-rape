/* 3.º grado's third unit, its letters of two and the g̃ («Pundiekõi ha g̃»): the lessons' rules, and its games played
   as the boards deal them, on every track, over many plays (salts), on a sound that plays every clip 600 ms to its end;
   with the voice off (the clips are there, the speaker is crossed out and what it would say is written); and with no
   clip at all.
   - The lessons: a night of fireflies has two or three jars, each of a letter of two (or g̃), and six words or more to
     put in them, three or more for each jar where there are two and two where there are three; each word has one of the
     jars' letters, once, a picture of its own, and is asked once. Of a night that asks for the missing letter, every
     word that has one is asked, and the keys are those of the jars at least.
   - The fireflies (Jars): a round for each word, in a new order at every play (test-guess.js: what a rule finds
     without the ear). Its word is said as its picture comes, and is not written: it is once it is found (its letter
     marked), and with a space for that letter after two misses, or from the start where it cannot be heard. A tap on
     another jar is one miss (a double tap too), says so, moves the firefly to that lid and back, and lights nothing;
     two misses ring the right jar alone. The right one opens its lid and keeps the light: at every moment each jar has
     as many lights as words found for it. At the end every lid is open and every light is in the sky, inside the screen
     and clear of the end card; «Jaha!» gives the star. To a screen reader a jar has its letter's name (the g̃ is «g
     nasal»: its sign alone is hardly said), and the word is in Guarani only once it is whole.
   - «¿Qué letra falta?» (Letters, 'double'): the space is where the letter was, as wide in every word; the word's own
     letter is among the keys, and it alone is right; a screen reader is told of a space, never of the letter; and the
     night's rule stands under its letters.
   Usage: node tests/test-jars.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse, S = window.tpSound;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const load = (name) => new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(fs.readFileSync('project/' + name + '.dc.html', 'utf8'))[1] + '\nreturn Component;')();
const B = { Jars: load('Jars'), Letters: load('Letters') };
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const W = (gn) => 'w:' + C.fold(gn);
const TRACKS = ['L1', 'L2', 'BI'];
const PLAYS = 40;

/* ---------- a clock of its own, and a sound on it: every clip lasts 600 ms and plays to its end ---------- */
let now = 1e12, queue = [], seq = 0, cur = null, said = [];
Date.now = () => now;
global.setTimeout = (fn, ms) => { queue.push({ fn, at: now + (ms || 0), n: ++seq }); return seq; };
global.clearTimeout = (id) => { queue = queue.filter((t) => t.n !== id); };
const run = (ms) => {
  const until = now + ms;
  for (let k = 0; k < 20000 && queue.length; k++) {
    queue.sort((a, b) => a.at - b.at || a.n - b.n);
    if (queue[0].at > until) break;
    const t = queue.shift();
    now = Math.max(now, t.at);
    t.fn();
  }
  now = Math.max(now, until);
};
let voice = true, clips = true;
S.has = () => clips; S.coming = () => false; S.ms = () => 600; S.unlock = () => true; S.halt = () => {}; S.beep = () => {};
S.play = (k) => { if (!voice) return false; said.push(k); cur = { k, t: now }; return true; };
S.at = () => (cur ? Math.min(now - cur.t, 600) : -1);
S.over = () => (cur && now - cur.t >= 600 ? now - cur.t - 600 : -1);
S.stop = () => { cur = null; };
const shipped = window.__tpVoiced;
/* every clip there, whichever are held today, or none */
const all = new Proxy({}, { get: () => 1, has: () => true });
const MODES = [{ voice: true, clips: true, tag: '' }, { voice: false, clips: true, tag: ', voice off' }, { voice: true, clips: false, tag: ', no clips' }];
const E = { preventDefault() {} };
let ended = [];
/* a board in the app, on a step, mounted; draw() draws it again after a change, as the App would */
const open = (name, id, track, more) => {
  queue = []; cur = null; said = []; ended = [];
  clips = !(more && more.clips === false);
  voice = clips && !(more && more.voice === false);
  window.__tpVoiced = clips ? all : {};
  const at = C.sessions('g3').findIndex((x) => x.id === id);
  const st = Object.assign(C.sample('g3', track, at), { home: 'g3', cur: id }, more || {});
  const act = Object.assign({}, C.handlers(() => st, () => {}), { finish: (k) => ended.push(k), checked: () => ended.push('check'), go: (to) => ended.push('go ' + to) });
  const c = new B[name]({ app: C.view(st), act });
  const draw = () => { const v = c.renderVals(); if (c.componentDidUpdate) c.componentDidUpdate(); return c.renderVals(); };
  c.renderVals();
  if (c.componentDidMount) c.componentDidMount();
  return { c, draw, close: () => { if (c.componentWillUnmount) c.componentWillUnmount(); queue = []; } };
};
const list = (xs) => xs.join(', ') || 'nothing';
const TWO = ['ch', 'mb', 'nd', 'ng', 'nt', 'rr', 'g\u0303'];

/* ---------- the lessons ---------- */
const nights = C.sessions('g3').filter((s) => s.kind === 'night' && s.ready && s.data);
const jarNights = nights.filter((s) => s.data.jars), gapNights = nights.filter((s) => s.data.letters === 'double');
if (!jarNights.length) { console.log('PROBLEMS:\n  no night of 3.º grado has jars'); process.exit(1); }
/* what comes back (more) was a word of an earlier night: met before it is asked here */
const known = (s, more) => {
  const before = new Set(), all = [].concat(...C.grades().filter((g) => g.ready).map((g) => C.sessions(g.code))).filter((x) => x.kind === 'night' && x.data);
  all.slice(0, all.indexOf(s)).forEach((x) => (x.data.words || []).forEach((w) => before.add(C.fold(w.gn))));
  (more || []).forEach((w) => { if (!before.has(C.fold(w.gn))) bad(s.id, '«' + w.gn + '» comes back, and no night before this one has it'); });
};
jarNights.forEach((s) => {
  const keys = s.data.jars.keys, P = C.jarsPlan(s, 'x');
  if (keys.length < 2 || keys.length > 3 || new Set(keys).size !== keys.length || keys.some((k) => TWO.indexOf(k) < 0)) bad(s.id, 'its jars are ' + list(keys));
  if (P.asks.length < 6 || P.asks.length > 10) bad(s.id, P.asks.length + ' fireflies');
  keys.forEach((k, j) => { const n = P.asks.filter((a) => a.jar === j).length; if (n < (keys.length > 2 ? 2 : 3)) bad(s.id, 'only ' + n + ' words for «' + k + '»'); });
  const words = P.asks.map((a) => C.fold(a.word.gn)), pics = P.asks.map((a) => a.word.picKey);
  if (new Set(words).size !== words.length || new Set(pics).size !== pics.length) bad(s.id, 'a word, or a picture, twice: ' + list(words));
  P.asks.forEach((a) => {
    if (a.a + a.b + a.c !== C.norm(a.word.gn) || a.b.toLowerCase() !== keys[a.jar]) bad(s.id, '«' + a.word.gn + '» is cut as ' + [a.a, a.b, a.c].join('|'));
    if (!window.__tpPics[a.word.picKey]) bad(s.id, '«' + a.word.gn + '» has no picture');
    if (/\s/.test(C.norm(a.word.gn)) && a.word.gn.length > 14) bad(s.id, '«' + a.word.gn + '» is a phrase, not a word');
  });
  known(s, s.data.jars.more);
  TRACKS.forEach((t) => { if (C.gamesFor(s, t).indexOf('jars') < 0) bad(s.id + ' ' + t, 'plays ' + list(C.gamesFor(s, t)) + ', no fireflies'); });
});
gapNights.forEach((s) => {
  const all = (s.data.words || []).concat(s.data.more || []);
  const asked = C.letterWords(s, false).map((w) => w.gn), can = all.filter((w) => C.jarOf(w, s.data.keys)).map((w) => C.norm(w.gn));
  if (asked.join() !== can.join() || asked.length < all.length || new Set(asked).size !== asked.length) bad(s.id, 'the missing letter is asked of ' + list(asked));
  s.data.keys.forEach((k, i) => { if (!all.some((w) => (C.jarOf(w, s.data.keys) || {}).jar === i)) bad(s.id, 'the key «' + k + '» is right for no word'); });
  known(s, s.data.more);
  if (s.data.jars && s.data.jars.keys.some((k) => s.data.keys.indexOf(k) < 0)) bad(s.id, 'its keys ' + list(s.data.keys) + ' lack a jar\'s');
  if (!s.data.ask || !s.data.rule || !s.data.rule.a) bad(s.id, 'the missing letter has no question, or no rule');
  /* the rule's example is not a word the night asks */
  if (s.data.rule && s.data.rule.gn && asked.some((w) => C.fold(s.data.rule.gn).split(/[\s,]+/).indexOf(C.fold(w)) >= 0)) bad(s.id, 'its rule shows a word that it asks: ' + s.data.rule.gn);
});

/* ---------- the fireflies ---------- */
/* a word said whole («arro» is in the Spanish «arroz», which a screen reader may hear) */
const whole = (w, t) => (' ' + t.toLowerCase().replace(/[^\p{L}\p{M}']+/gu, ' ') + ' ').indexOf(' ' + w.toLowerCase() + ' ') >= 0;
let caughtAll = 0;
const orders = {};
jarNights.forEach((s) => TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'jars' + k;
    const where = s.id + ' ' + t + m.tag + ' ' + k, b = open('Jars', s.id, t, { game: 'jars', voice: m.voice, clips: m.clips });
    const P = b.c.plan(), J = P.keys.length, n = P.asks.length;
    if (on) orders[s.id + P.asks.map((a) => a.word.gn).join()] = 1;
    const NAMES = P.keys.map((x) => (x === 'g\u0303' ? 'g nasal' : x.split('').join(' ')));
    const count = P.keys.map(() => 0);
    P.asks.forEach((a, i) => {
      said = [];
      let v = b.draw();
      run(900); v = b.draw();
      const lit = () => P.keys.map((x, j) => v.jars[j]).map((j) => +(/con (\d+)/.exec(j.aria) || [0, 0])[1]).join();
      if (v.jars.map((x) => x.t).join() !== P.keys.join() || lit() !== count.join() || v.lights.length !== i) bad(where, 'round ' + (i + 1) + ' has jars ' + v.jars.map((x) => x.aria).join('; ') + ', ' + v.lights.length + ' lights');
      if (v.pic.f0.d !== C.pic(a.word.picKey).f0.d) bad(where, '«' + a.word.gn + '»: another picture');
      v.jars.forEach((x, j) => { if (x.aria.split(', ')[1] !== NAMES[j]) bad(where, 'the jar of «' + P.keys[j] + '» is named «' + x.aria + '»'); });
      if (v.word.on && v.word.lang !== 'es') bad(where, '«' + a.word.gn + '», with its space, is read out («' + v.word.aria + '») as ' + v.word.lang);
      if (on && (said.join() !== W(a.word.gn) || v.word.on || v.wave.mute)) bad(where, '«' + a.word.gn + '» comes saying ' + list(said) + (v.word.on ? ', written' : ''));
      if (!on && (said.length || !v.word.on || v.word.a !== a.a || v.word.c !== a.c || v.word.b.trim() || !v.wave.mute)) bad(where, '«' + a.word.gn + '» is written «' + v.word.a + '_' + v.word.c + '», saying ' + list(said));
      if (!on && (v.word.aria.indexOf('espacio vacío') < 0 || v.word.aria.split(/[:,] /).filter((x) => /^(ch|mb|nd|ng|nt|rr|g\u0303)$/i.test(x) && x.toLowerCase() === P.keys[a.jar]).length)) bad(where, 'a screen reader is told «' + v.word.aria + '»');
      if (whole(a.word.gn, [v.listenAria, v.announce, v.readGn].concat(v.jars.map((x) => x.aria)).join(' '))) bad(where, 'a screen reader is told «' + a.word.gn + '» before it is found');
      if (v.fly.x !== 'translateX(0px)' || v.fly.y !== 'none' || v.fly.seen !== 1 || v.jars.some((x) => x.lid !== 'none' || x.hint || x.off !== 'false')) bad(where, '«' + a.word.gn + '»: the firefly is away, or a lid is open, as it is asked');
      if (i < 3 || k < 4) {
        /* another jar, tapped twice: one miss; the firefly goes to its lid, and back; nothing lit */
        const other = (a.jar + 1) % J;
        now += 1000; v.jars[other].pick(); now += 90; v.jars[other].pick(); v = b.draw();
        if (b.c.state.wrong.length !== 1) bad(where, 'a double tap counts ' + b.c.state.wrong.length + ' misses');
        const dx = parseInt(/-?\d+/.exec(v.fly.x)[0], 10), mid = parseInt(v.jars[other].x, 10) + v.jars[other].wide / 2 - 195;
        if (Math.abs(dx - mid) > 1 || v.fly.y === 'none' || v.fly.seen !== 1) bad(where, 'after a miss the firefly goes to ' + v.fly.x + ', not to its lid at ' + mid);
        if (v.say.gn !== C.VOICE.again || v.say.es.indexOf('«' + P.keys[other] + '»') < 0 || lit() !== count.join() || v.jars.some((x) => x.lid !== 'none' || x.hint)) bad(where, 'a miss: «' + v.say.gn + '» «' + v.say.es + '», ' + lit());
        if (on && v.word.on) bad(where, 'the word is written after one miss');
        if (v.announce.indexOf('Ese frasco es de ' + NAMES[other] + '.') !== 0) bad(where, 'after a miss a screen reader is told «' + v.announce + '»');
        said = []; run(2600); v = b.draw();
        if (v.fly.x !== 'translateX(0px)' || v.fly.y !== 'none') bad(where, 'the firefly does not come back: ' + v.fly.x);
        if (on && said[said.length - 1] !== W(a.word.gn)) bad(where, 'after a miss it says ' + list(said));
        now += 1000; v.jars[other].pick(); v = b.draw();
        if (v.jars.filter((x) => x.hint).map((x) => x.t).join() !== P.keys[a.jar]) bad(where, 'after two misses rings ' + list(v.jars.filter((x) => x.hint).map((x) => x.t)));
        if (!v.word.on || v.word.a !== a.a || v.word.c !== a.c || v.word.b.trim()) bad(where, 'after two misses it writes «' + v.word.a + '_' + v.word.b.trim() + '_' + v.word.c + '»');
        run(2600); v = b.draw();
      }
      /* its own jar: the lid lets it in, and the light stays there */
      said = []; now += 1000; v.jars[a.jar].pick(); count[a.jar]++; v = b.draw();
      if (lit() !== count.join() || v.lights.length !== i + 1 || v.fly.seen !== 0) bad(where, '«' + a.word.gn + '» found: ' + lit() + ', not ' + count.join());
      if (v.jars.map((x) => (x.lets === 'none' ? '' : x.t)).join('') !== P.keys[a.jar]) bad(where, '«' + a.word.gn + '» found: the lids that open are ' + list(v.jars.filter((x) => x.lets !== 'none').map((x) => x.t)));
      if (!v.word.on || v.word.a + v.word.b + v.word.c !== C.norm(a.word.gn) || v.say.gn !== C.VOICE.good || v.say.es.indexOf('«' + a.word.es + '»') < 0) bad(where, '«' + a.word.gn + '» found, it writes «' + v.word.a + v.word.b + v.word.c + '», «' + v.say.es + '»');
      if (v.word.bg !== v.jars[a.jar].tint) bad(where, 'its letter is marked in another colour than its jar\'s lid');
      if (on && said.join() !== W(a.word.gn)) bad(where, 'found, it says ' + list(said));
      if (v.announce.indexOf('¡Muy bien!') !== 0 || v.readGn !== ' ' + C.norm(a.word.gn) + '.' || v.word.aria !== a.word.gn || v.word.lang !== 'gn') bad(where, 'found, a screen reader is told «' + v.announce + v.readGn + '», «' + v.word.aria + '»');
      /* the light is in its jar (the last one): inside the glass */
      const p = /translate\((-?\d+)px,(-?\d+)px\)/.exec(v.lights[i].at), x0 = parseInt(v.jars[a.jar].x, 10);
      if (+p[1] < x0 + 14 || +p[1] > x0 + v.jars[a.jar].wide - 14 || +p[2] < 408 + 66 || +p[2] > 408 + 226) bad(where, 'its light is at ' + p[1] + ',' + p[2] + ', out of its jar');
      /* a tap more, on any jar, does nothing */
      v.jars[(a.jar + 1) % J].pick(); if (b.c.state.wrong.length > 2 || !b.c.state.right) bad(where, 'a tap after the answer counts');
      caughtAll++;
      run(2400);
    });
    said = [];
    run(3000);
    const v = b.draw(), END = C.GAME_END.jars;
    if (!v.finished || v.lights.length !== n || v.jars.some((x) => x.lid === 'none')) bad(where, 'the end: finished ' + v.finished + ', ' + v.lights.length + ' lights, lids ' + v.jars.map((x) => x.lid).join('; '));
    v.lights.forEach((l) => { const p = /translate\((-?\d+)px,(-?\d+)px\)/.exec(l.at); if (+p[1] < 16 || +p[1] > 374 || +p[2] < 240 || +p[2] > 400) bad(where, 'a light rises to ' + p[1] + ',' + p[2]); });
    if (k < 4 ? v.doneLine.indexOf('Te salieron las ' + n + '. ') !== 0 : v.doneLine.indexOf(n - 3 + ' de ' + n + ' a la primera.') !== 0) bad(where, 'its end card says «' + v.doneLine + '»');
    /* and what the sky looks like now: written, read, and said once the star's own line is over */
    if (!v.fin.on || v.fin.gn !== END.gn || v.fin.es !== END.es || v.readGn !== ' ' + END.gn || v.readEs !== ' ' + END.es) bad(where, 'at the end it writes «' + v.fin.gn + '» «' + v.fin.es + '», and a screen reader reads «' + v.readGn + '»');
    run(4000);
    if (said.filter((x) => x === W(END.gn)).length !== (on ? 1 : 0)) bad(where, 'at the end it plays ' + list(said));
    v.done(E);
    if (ended.join() !== 'jars') bad(where, '«Jaha!» ends ' + list(ended));
    b.close();
  }
})));
jarNights.forEach((s) => { const n = Object.keys(orders).filter((x) => x.indexOf(s.id) === 0).length; if (n < 20) bad(s.id, 'only ' + n + ' orders over ' + PLAYS + ' plays'); });
/* tapped before it was heard, the word is said once it is found; and Back once the last answer is in keeps the star */
{
  window.__tpSalt = '';
  const s = jarNights[0], b = open('Jars', s.id, 'L2', { game: 'jars' });
  let v = b.draw(); const P = b.c.plan();
  v.jars[P.asks[0].jar].pick(); run(100);
  if (said.join() !== W(P.asks[0].word.gn)) bad('jars', 'a quick right tap says ' + list(said) + ', not the word');
  b.c.leave(); if (ended.join() !== 'go Tonight') bad('jars', 'Back in the middle ends ' + list(ended));
  b.c.state = Object.assign({}, b.c.state, { q: P.asks.length - 1, right: true }); b.draw(); ended = []; b.c.leave();
  if (ended.join() !== 'jars') bad('jars', 'Back once the last answer is in ends ' + list(ended));
  b.close();
}
/* beside an engine from before the game, the board opens empty and does not break */
{
  const b = open('Jars', jarNights[0].id, 'L2', { game: 'jars' }), plan = C.jarsPlan;
  C.jarsPlan = undefined; b.c.made = null;
  try { if (!b.c.renderVals().finished) bad('jars', 'beside an older engine it asks something'); } catch (e) { bad('jars', 'beside an older engine: ' + e.message); }
  C.jarsPlan = plan; b.close();
}

/* ---------- «¿Qué letra falta?» ---------- */
let gaps = 0;
gapNights.forEach((s) => TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips, words = C.letterWords(s, false).map((w) => w.gn);
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'gap' + k;
    const where = s.id + ' ' + t + m.tag + ' missing letter ' + k, b = open('Letters', s.id, t, { game: 'letters', voice: m.voice, clips: m.clips });
    const seen = [];
    for (let r = 0; r < words.length; r++) {
      let v = b.draw(); run(700); v = b.draw();
      const w = v.word, cut = C.jarOf(w, s.data.keys);
      seen.push(w.gn);
      if (!cut) { bad(where, '«' + w.gn + '» has no letter of the night\'s keys, or two'); break; }
      const hole = v.tiles.findIndex((x) => !x.t), rest = v.tiles.map((x) => x.t);
      if (v.tiles.filter((x) => !x.t).length !== 1 || rest.slice(0, hole).join('') !== cut.a || rest.slice(hole + 1).join('') !== cut.c) bad(where, '«' + w.gn + '» is shown «' + rest.map((x) => x || '_').join('') + '»');
      if (v.keys.map((x) => x.t).join() !== s.data.keys.join()) bad(where, 'its keys are ' + list(v.keys.map((x) => x.t)));
      if (v.tilesAria.indexOf('espacio vacío') < 0 || (v.tilesAria + v.listenAria + v.announce).indexOf(w.gn) >= 0) bad(where, 'a screen reader is told «' + v.tilesAria + '»');
      if (v.glossVis !== 'visible') bad(where, 'the word\'s meaning is hidden');
      const R = s.data.rule, parts = (x) => [x.a, x.gn, x.b].join('|');
      if (parts(v.rule) !== parts(R) || !!v.rule2.on !== !!R.two) bad(where, 'its rule reads «' + parts(v.rule) + '»' + (v.rule2.on ? ', and half of another' : ''));
      const wrongKey = v.keys.findIndex((x) => x.t !== cut.b.toLowerCase());
      now += 1000; v.keys[wrongKey].tap(); v = b.draw();
      if (b.c.state.right || v.say.gn !== C.VOICE.again) bad(where, '«' + v.keys[wrongKey].t + '» is taken in «' + w.gn + '»');
      run(2500); v = b.draw();
      now += 1000; v.keys[v.keys.findIndex((x) => x.t === cut.b.toLowerCase())].tap(); v = b.draw();
      if (!b.c.state.right || v.tiles.map((x) => x.t).join('') !== C.norm(w.gn)) bad(where, '«' + w.gn + '»: its own letter gives «' + v.tiles.map((x) => x.t).join('') + '»');
      gaps++;
      run(2500);
    }
    const v = b.draw();
    if (!v.finished || seen.slice().sort().join() !== words.slice().sort().join()) bad(where, 'finished ' + v.finished + ' after ' + list(seen));
    b.close();
  }
})));

window.__tpVoiced = shipped;
console.log(jarNights.length + ' nights of fireflies (' + jarNights.map((s) => s.data.jars.keys.join('/')).join(', ') + '): ' + caughtAll + ' caught; ' + gapNights.length + ' nights of missing letters, ' + gaps + ' put back');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

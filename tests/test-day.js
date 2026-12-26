/* 3.º grado's fourth unit, the day (Ára ha ára): the lessons' rules, and its game as the board deals it, on every
   track, over many plays (salts), on a sound that plays every clip 600 ms to its end; with the voice off (the clips are
   there, the speaker is crossed out and the sentence is written); and with no clip at all.
   - The lessons: a night with a day tells what is done in the morning, in the afternoon and at night (data.day), in the
     order of a day: each sentence says its hour, in words, once; three or more for each part, two of them at least with
     pictures of their own; the last is of the night, and ends the day. The night's further sentences to build
     (data.sentences) have three words or more, and none is a card's.
   - The day (Day): six sentences, two for each part, never two with one picture, the last of the day always among them,
     in a new order at every play, never more than two running of one part. A sentence is said as it is asked, and is
     not written: it is after a miss, or from the start where it cannot be heard, and whole once it is found, the word
     that tells the hour marked. A tap on another part is one miss (a double tap too), says which part that was, and
     moves nothing in the sky; two misses ring the right part alone. The right one brings its hour, the wheel always
     going on, and keeps the picture: at every moment each part has as many as were found for it. At the end the day
     goes by, its pictures in the order of the day; «Jaha!» gives the star.
   - The big star's question on the day: a sentence, «Araka'épa?», and the three parts to choose among.
   Usage: node tests/test-day.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse, S = window.tpSound;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const load = (name) => new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(fs.readFileSync('project/' + name + '.dc.html', 'utf8'))[1] + '\nreturn Component;')();
const Day = load('Day');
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
/* the board in the app, on a step, mounted; draw() draws it again after a change, as the App would */
const open = (id, track, more) => {
  queue = []; cur = null; said = []; ended = [];
  clips = !(more && more.clips === false);
  voice = clips && !(more && more.voice === false);
  window.__tpVoiced = clips ? all : {};
  const at = C.sessions('g3').findIndex((x) => x.id === id);
  const st = Object.assign(C.sample('g3', track, at), { home: 'g3', cur: id, game: 'day' }, more || {});
  const act = Object.assign({}, C.handlers(() => st, () => {}), { finish: (k) => ended.push(k), checked: () => ended.push('check'), go: (to) => ended.push('go ' + to) });
  const c = new Day({ app: C.view(st), act });
  const draw = () => { c.renderVals(); if (c.componentDidUpdate) c.componentDidUpdate(); return c.renderVals(); };
  c.renderVals();
  if (c.componentDidMount) c.componentDidMount();
  return { c, draw, close: () => { if (c.componentWillUnmount) c.componentWillUnmount(); queue = []; } };
};
const list = (xs) => xs.join(', ') || 'nothing';
const TIMES = ['pyhareve', "ka'aru", 'pyhare'];
const hoursIn = (gn) => C.norm(gn).toLowerCase().match(/pyhareve|ka'aru|pyhare/g) || [];
const stop = (t) => (/[.!?…]$/.test(t) ? t : t + '.');

/* ---------- the lessons ---------- */
const nights = C.sessions('g3').filter((s) => s.kind === 'night' && s.ready && s.data);
const dayNights = nights.filter((s) => s.data.day);
if (!dayNights.length) { console.log('PROBLEMS:\n  no night of 3.º grado has a day'); process.exit(1); }
if (C.DAY.join() !== TIMES.join()) bad('engine', 'the parts of the day are ' + list(C.DAY));
dayNights.forEach((s) => {
  const day = s.data.day, at = day.map((x) => TIMES.indexOf(x.when));
  if (at.some((k, i) => k < 0 || (i && k < at[i - 1]))) bad(s.id, 'its day is not in the order of a day: ' + list(day.map((x) => x.when)));
  if (at[at.length - 1] !== 2) bad(s.id, 'its day does not end at night');
  if (new Set(day.map((x) => C.fold(x.gn))).size !== day.length) bad(s.id, 'a sentence twice');
  TIMES.forEach((t) => {
    const own = day.filter((x) => x.when === t);
    if (own.length < 3 || new Set(own.map((x) => x.pic)).size < 2) bad(s.id, 'only ' + own.length + ' sentences for «' + t + '»');
  });
  day.forEach((x) => {
    if (hoursIn(x.gn).join() !== x.when) bad(s.id, '«' + x.gn + '» is said to be of «' + x.when + '», and names ' + list(hoursIn(x.gn)));
    if (!window.__tpPics[C.word(x).picKey]) bad(s.id, '«' + x.gn + '» has no picture');
    if (!x.es) bad(s.id, '«' + x.gn + '» has no Spanish');
    if (C.norm(x.gn).split(/\s+/).length > 6) bad(s.id, '«' + x.gn + '» is long to be heard at once');
  });
  TRACKS.forEach((t) => { if (C.gamesFor(s, t).indexOf('day') < 0) bad(s.id + ' ' + t, 'plays ' + list(C.gamesFor(s, t)) + ', no day'); });
  /* what the big star asks about it */
  const q = C.asksOf(s);
  if (!q || q.asks.length !== day.length) bad(s.id, 'the big star can ask ' + (q ? q.asks.length : 0) + ' of its ' + day.length + ' sentences');
  else q.asks.forEach((a, i) => {
    if (a.gn !== "Araka'épa?" || a.right.gn !== day[i].when || a.foils.map((o) => o.gn).concat([a.right.gn]).sort().join() !== TIMES.slice().sort().join()) bad(s.id, 'of «' + day[i].gn + '» the big star asks «' + a.gn + '»: ' + a.right.gn + ', not ' + list(a.foils.map((o) => o.gn)));
    [a.right].concat(a.foils).forEach((o) => { if (!window.__tpPics[o.picKey]) bad(s.id, 'the big star has no picture of «' + o.gn + '»'); });
  });
});
/* the further sentences a night gives to build */
const more = nights.filter((s) => s.data.sentences);
more.forEach((s) => {
  const cards = s.data.words.map((w) => C.fold(w.gn));
  s.data.sentences.forEach((x) => {
    const t = C.sentencesOf(s).find((y) => C.fold(y.gn) === C.fold(x.gn));
    if (!t) bad(s.id, '«' + x.gn + '» is too short to build');
    else if (!/^[A-ZÁÉÍÓÚÃẼĨÕŨỸÑ]/.test(t.tiles[0]) || !/[.!?]$/.test(t.tiles[t.tiles.length - 1])) bad(s.id, '«' + x.gn + '» has no capital, or no full stop');
    if (cards.indexOf(C.fold(x.gn.replace(/[.!?]$/, ''))) >= 0) bad(s.id, '«' + x.gn + '» is one of its cards');
    if (!window.__tpPics[C.word(x).picKey]) bad(s.id, '«' + x.gn + '» has no picture');
  });
  if (!TRACKS.every((t) => C.gamesFor(s, t).indexOf('sentence') >= 0)) bad(s.id, 'has sentences to build, and does not play them');
});

/* ---------- the day ---------- */
let done = 0;
const orders = {}, asked = {};
dayNights.forEach((s) => TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'day' + k;
    const where = s.id + ' ' + t + m.tag + ' ' + k, b = open(s.id, t, { voice: m.voice, clips: m.clips });
    const P = b.c.plan(), n = P.asks.length, gn = P.asks.map((a) => C.norm(a.word.gn));
    if (on) orders[s.id + gn.join()] = 1;
    gn.forEach((x) => { asked[s.id + x] = 1; });
    if (n !== 6 || TIMES.some((x) => P.asks.filter((a) => a.when === x).length !== 2)) bad(where, 'asks ' + list(P.asks.map((a) => a.when)));
    if (new Set(P.asks.map((a) => a.word.picKey)).size !== n) bad(where, 'a picture twice: ' + list(gn));
    if (gn.indexOf(C.norm(s.data.day[s.data.day.length - 1].gn)) < 0) bad(where, 'the last thing of the day is not among ' + list(gn));
    P.asks.forEach((a, i) => { if (i > 1 && a.when === P.asks[i - 1].when && a.when === P.asks[i - 2].when) bad(where, 'three running of «' + a.when + '»'); });
    let turn = 0;
    P.asks.forEach((a, i) => {
      const full = stop(C.norm(a.word.gn)), other = P.times.find((x) => x !== a.when);
      const by = (v, x) => v.times.find((o) => o.gn === x);
      const count = (v) => v.times.map((o) => o.kept.filter((z) => z.edge.indexOf('solid') >= 0).length).join();
      const want = (upTo) => TIMES.map((x) => P.asks.slice(0, upTo).filter((z) => z.when === x).length).join();
      const wheel = (v) => parseInt(/-?\d+/.exec(v.scene.wheel)[0], 10);
      said = [];
      let v = b.draw();
      run(900); v = b.draw();
      if (v.times.map((x) => x.gn).join() !== TIMES.join() || count(v) !== want(i)) bad(where, 'round ' + (i + 1) + ' shows ' + count(v) + ' pictures kept, not ' + want(i));
      if (v.shown.on) bad(where, '«' + full + '»: its picture is there before it is answered');
      if (on && (said.join() !== W(a.word.gn) || v.order.a !== 'Ehendu' || v.wave.mute)) bad(where, '«' + full + '» comes saying ' + list(said) + ', written «' + v.order.a + '»');
      if (!on && (said.length || v.order.a !== full || !v.wave.mute || (v.announce + v.readGn).indexOf(full) < 0)) bad(where, '«' + full + '» is written «' + v.order.a + '», saying ' + list(said) + ', and a screen reader is told «' + v.announce + v.readGn + '»');
      if (on && (v.listenAria + v.announce + v.readGn + v.times.map((x) => x.aria).join()).indexOf(full) >= 0) bad(where, 'a screen reader is told «' + full + '» before it is found');
      if (v.times.some((x) => x.hint || x.off !== 'false')) bad(where, 'a part of the day rings, or is off, as «' + full + '» is asked');
      if (i < 3 || k < 4) {
        /* another part of the day, tapped twice: one miss, and the sky stays as it is */
        now += 1000; by(v, other).pick(); now += 90; by(v, other).pick(); v = b.draw();
        if (b.c.state.wrong.length !== 1) bad(where, 'a double tap counts ' + b.c.state.wrong.length + ' misses');
        if (v.say.gn !== C.VOICE.again || !/^Esa es la (mañana|tarde|noche)\./.test(v.say.es) || wheel(v) !== turn || count(v) !== want(i) || v.times.some((x) => x.hint)) bad(where, 'a miss: «' + v.say.gn + '» «' + v.say.es + '», the wheel at ' + wheel(v));
        if (v.order.a !== full) bad(where, 'after a miss it writes «' + v.order.a + '»');
        said = []; run(2600); v = b.draw();
        if (on && said[said.length - 1] !== W(a.word.gn)) bad(where, 'after a miss it says ' + list(said));
        now += 1000; by(v, other).pick(); v = b.draw();
        if (v.times.filter((x) => x.hint).map((x) => x.gn).join() !== a.when) bad(where, 'after two misses rings ' + list(v.times.filter((x) => x.hint).map((x) => x.gn)));
        run(2600); v = b.draw();
      }
      /* its own part: the sky goes on to that hour, and the picture stays there */
      said = []; now += 1000; by(v, a.when).pick(); v = b.draw();
      if (!v.shown.on || v.shown.pic.f0.d !== C.pic(a.word.picKey).f0.d || count(v) !== want(i + 1)) bad(where, '«' + full + '» found: ' + count(v) + ' kept, not ' + want(i + 1) + ', or another picture');
      if (wheel(v) < turn || (wheel(v) === turn && i > 0 && P.asks[i - 1].when !== a.when)) bad(where, 'the sky goes from ' + turn + ' to ' + wheel(v) + ' for «' + a.when + '»');
      if ([v.scene.dawn, v.scene.dusk, v.scene.night].join() !== TIMES.map((x) => (x === a.when ? 1 : 0)).join()) bad(where, '«' + full + '»: the sky is ' + [v.scene.dawn, v.scene.dusk, v.scene.night].join());
      turn = wheel(v);
      if (v.order.a + v.order.b + v.order.c !== full || v.order.b.toLowerCase() !== a.when || v.order.es !== stop(a.word.es) || v.say.gn !== C.VOICE.good) bad(where, '«' + full + '» found, it writes «' + v.order.a + '|' + v.order.b + '|' + v.order.c + '», «' + v.order.es + '»');
      if (on && said.join() !== W(a.word.gn)) bad(where, 'found, it says ' + list(said));
      if (v.announce.indexOf('¡Muy bien!') !== 0) bad(where, 'found, a screen reader is told «' + v.announce + '»');
      if (by(v, a.when).aria.indexOf(stop(a.word.es).slice(0, -1)) < 0) bad(where, 'the part of the day does not say that it holds «' + a.word.es + '»');
      /* a tap more, on any part, does nothing */
      by(v, other).pick(); if (b.c.state.wrong.length > 2 || !b.c.state.right) bad(where, 'a tap after the answer counts');
      done++;
      run(3000);
    });
    /* the end: the star's own line, the day goes by, in its order, and the night brings a good night */
    let v = b.draw();
    if (!v.finished) bad(where, 'it does not end');
    if (k < 4 ? v.doneLine.indexOf('Te salieron las ' + n + '. ') !== 0 : v.doneLine.indexOf(n - 3 + ' de ' + n + ' a la primera.') !== 0) bad(where, 'its end card says «' + v.doneLine + '»');
    if (v.bye.on || v.announce.indexOf('Iporãite! ') !== 0) bad(where, 'as it ends, it says «' + v.bye.gn + '» already, or a screen reader is told «' + v.announce + '»');
    said = [];
    const seen = [], END = C.GAME_END.day;
    for (let z = 0; z < n; z++) { seen.push(v.scene.aria.split(': ').pop()); run(1500); v = b.draw(); }
    const real = P.asks.slice().sort((x, y) => s.data.day.findIndex((d) => C.norm(d.gn) === C.norm(x.word.gn)) - s.data.day.findIndex((d) => C.norm(d.gn) === C.norm(y.word.gn))).map((x) => stop(x.word.es));
    if (seen.join() !== real.join()) bad(where, 'the day goes by as ' + list(seen) + ', not ' + list(real));
    if (!v.scene.night || v.times.some((x) => x.kept.some((z) => z.edge.indexOf('solid') < 0))) bad(where, 'the end is not at night, or a place is empty');
    if (!v.bye.on || v.bye.gn !== END.gn || v.doneLine !== END.es || v.readGn !== END.gn || v.announce) bad(where, 'the day over, it says «' + v.bye.gn + '» «' + v.doneLine + '», and a screen reader is told «' + v.announce + v.readGn + '»');
    if (said.filter((x) => x === W(END.gn)).length !== (on ? 1 : 0)) bad(where, 'the day over, it plays ' + list(said));
    v.done(E);
    if (ended.join() !== 'day') bad(where, '«Jaha!» ends ' + list(ended));
    b.close();
  }
})));
dayNights.forEach((s) => {
  const n = Object.keys(orders).filter((x) => x.indexOf(s.id) === 0).length;
  if (n < 30) bad(s.id, 'only ' + n + ' orders over ' + PLAYS + ' plays');
  s.data.day.forEach((x) => { if (!asked[s.id + C.norm(x.gn)]) bad(s.id, '«' + x.gn + '» was never asked'); });
});
/* tapped before it was heard, the sentence is said once found; and Back once the last answer is in keeps the star */
{
  window.__tpSalt = '';
  const s = dayNights[0], b = open(s.id, 'L2');
  const v = b.draw(), P = b.c.plan();
  v.times.find((x) => x.gn === P.asks[0].when).pick(); run(100);
  if (said.join() !== W(P.asks[0].word.gn)) bad('day', 'a quick right tap says ' + list(said) + ', not the sentence');
  b.c.leave(); if (ended.join() !== 'go Tonight') bad('day', 'Back in the middle ends ' + list(ended));
  b.c.state = Object.assign({}, b.c.state, { q: P.asks.length - 1, right: true }); b.draw(); ended = []; b.c.leave();
  if (ended.join() !== 'day') bad('day', 'Back once the last answer is in ends ' + list(ended));
  b.close();
}
/* beside an engine from before the game, the board opens empty and does not break */
{
  const b = open(dayNights[0].id, 'L2'), plan = C.dayPlan;
  C.dayPlan = undefined; b.c.made = null;
  try { if (!b.c.renderVals().finished) bad('day', 'beside an older engine it asks something'); } catch (e) { bad('day', 'beside an older engine: ' + e.message); }
  C.dayPlan = plan; b.close();
}

window.__tpVoiced = shipped;
console.log(dayNights.length + ' day of ' + dayNights.map((s) => s.data.day.length).join(', ') + ' sentences: ' + done + ' put in their hour; ' + more.length + ' nights with further sentences to build');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

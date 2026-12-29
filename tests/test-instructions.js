/* 3.º grado's first unit, its instructions (Mba'éichapa ojeporu?): the lessons' rules, and its games and its big star
   played as the boards deal them, on every track, over many plays (salts), on a sound that plays every clip 600 ms to
   its end; with the voice off (the clips are there, the speaker is crossed out and what it would say is written); and
   with no clip at all (what would be heard is written to be read).
   - The lessons: a thing's use, whole (use.full), is its task (use.gn) with the thing after it, the ending that joins
     it to the task (-pe, or -me after a nasal) its last two letters, which the screens mark (C.endingOf); each thing
     that turns on and off has both its cards, with both its pictures; the recipe's steps have a picture each.
   - The first game (Meet): a thing's card says its word and then its whole task, and its row says the task again.
   - «Mba'épa reikotevẽ?» (a mode of Pick): a round for each thing with a use, and two of them again before the last
     one's, never the same twice in a row, its task heard and not written until a miss (read, with the voice off, its
     Spanish comes with a miss), the thing among two others of the night, those not needed yet first; once found, the
     whole task is said and written.
   - «Mborevi'i he'i» (House): three houses of two rooms, one instruction for each thing in each. In every one, one
     thing only does what is said, and the same thing in the other room is so already: the words of what to do are
     needed; in the first two houses what to do alone is never enough either. A wrong tap changes nothing in the house
     and says why; a double tap is one miss; two misses ring the right thing alone; the last house ends dark.
   - «Mba'épa jajapo raẽ?» (a mode of Order): the recipe, three steps, its first and its last among them, and then
     four, never dealt in order, no three in a row, and each of its six steps in one round or the other; each step says
     itself as it goes in; put together, the round tells the recipe.
   - «Ejapo ñe'ẽjoaju» (a mode of Build): three sentences of the night, as they are written (capital and full stop),
     and one word more that ends another; one order only is right.
   - The big star (Check): one question on what a task needs, one on the step that comes next, three on words, no
     answer twice nor both cards of one thing; beside the step that comes next is always one already done, and another
     or a thing no recipe needs (never one still to come, nor the hands to wash, of which «¿Y después?» would be true
     too); a thing turned on or off is asked for as it ends up, not as the house game has it tapped; with the voice off
     what is asked stays written until it is answered; once answered, the whole task, or the step found, is said.
   Usage: node tests/test-instructions.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse, S = window.tpSound;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const load = (name) => new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(fs.readFileSync('project/' + name + '.dc.html', 'utf8'))[1] + '\nreturn Component;')();
const B = { Meet: load('Meet'), Pick: load('Pick'), House: load('House'), Order: load('Order'), Build: load('Build'), Check: load('Check') };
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

/* ---------- the lessons ---------- */
const N = ['g3u01n1', 'g3u01n2', 'g3u01n3'].map((id) => C.session(id));
if (N.some((s) => !s || !s.ready)) { console.log('PROBLEMS:\n  3.º grado unit 1 is not written'); process.exit(1); }
const uses = C.usesOf(N[0]), turns = C.turnsOf(N[1]), steps = C.stepsOf(N[2]), sentences = C.sentencesOf(N[2]);
uses.forEach((w) => {
  const u = w.use, end = C.endingOf(u.full), letters = (t) => C.fold(t).normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC');
  if (u.full.indexOf(u.gn + ' ') !== 0) bad(w.gn, 'its whole task «' + u.full + '» does not begin with «' + u.gn + '»');
  if (end.head + end.tail !== C.norm(u.full)) bad(w.gn, 'C.endingOf cuts «' + u.full + '» as «' + end.head + '|' + end.tail + '»');
  /* the thing with its ending: jetapa, jetapápe; havõ, havõme (the stress mark the ending brings aside) */
  const nasal = /[ãẽĩõũỹ]$/.test(C.fold(w.gn));
  if (end.tail !== (nasal ? 'me' : 'pe')) bad(w.gn, 'its ending is «' + end.tail + '», not «' + (nasal ? 'me' : 'pe') + '»');
  if (letters(u.full.split(' ').pop()) !== letters(w.gn) + end.tail) bad(w.gn, '«' + u.full + '» does not end with it and its ending');
  if (!u.es || !u.fullEs || u.fullEs.indexOf(u.es) !== 0) bad(w.gn, 'its task in Spanish «' + u.es + '», whole «' + u.fullEs + '»');
});
if (uses.length !== 4) bad('g3u01n1', uses.length + ' things with a use, not 4');
if (turns.length !== 2) bad('g3u01n2', turns.length + ' things that turn on and off, not 2');
turns.forEach((x) => [['on', 'Emyendy '], ['off', 'Embogue ']].forEach(([k, verb]) => {
  if (x[k].picKey !== x.thing + '-' + k || !window.__tpPics[x[k].picKey]) bad(x.thing, 'its picture ' + k + ' is ' + x[k].picKey);
  if (x[k].gn !== verb + x.thing) bad(x.thing, 'turned ' + k + ' it says «' + x[k].gn + '»');
  if (C.CONTRAST[x[k].picKey] !== x.thing + (k === 'on' ? '-off' : '-on')) bad(x.thing, 'the picture beside ' + k + ' is ' + C.CONTRAST[x[k].picKey]);
}));
if (steps.length !== 6 || new Set(steps.map((w) => w.picKey)).size !== 6 || steps.some((w) => !window.__tpPics[w.picKey])) bad('g3u01n3', 'its steps: ' + steps.map((w) => w.picKey).join(', '));
sentences.forEach((x) => { if (x.tiles.length < 3 || x.tiles.join(' ') !== C.norm(x.gn) + '.' || x.tiles[0][0] !== x.tiles[0][0].toUpperCase()) bad('g3u01n3', 'a sentence in words: ' + x.tiles.join(' | ')); });
/* on every track the same games (none of them needs a child who reads, or one who does not) */
TRACKS.forEach((t) => [['meet', 'use', 'build'], ['meet', 'house', 'say'], ['meet', 'steps', 'sentence']].forEach((want, i) => {
  const got = C.gamesFor(N[i], t);
  if (got.join() !== want.join()) bad(N[i].id + ' ' + t, 'plays ' + got.join(', ') + ', not ' + want.join(', '));
}));

/* ---------- the first game: a thing's word, then its whole task, in a row of its own ---------- */
TRACKS.forEach((t) => {
  const where = 'Meet ' + t, b = open('Meet', N[0].id, t);
  uses.forEach((w, i) => {
    said = [];
    let v = b.draw();
    if (!v.use.on || v.use.head + v.use.tail !== w.use.full || v.use.es !== w.use.fullEs || v.use.mute !== 0) bad(where, '«' + w.gn + '»: its row shows «' + v.use.head + v.use.tail + '» · «' + v.use.es + '»');
    run(1200); v = b.draw();
    if (said.join() !== W(w.gn)) bad(where, '«' + w.gn + '» opens saying ' + list(said));
    run(500); v = b.draw();
    if (said.join() !== [W(w.gn), W(w.use.full)].join() || v.use.current !== 'true' || !v.talk) bad(where, '«' + w.gn + '»: after its word, ' + list(said) + ', its row ' + v.use.current);
    if (b.c.state.nudge === N[0].id + ':' + i) bad(where, '«' + w.gn + '»: «Upéi» bounces before its task is over');
    run(1500); v = b.draw();
    if (v.use.current !== 'false' || b.c.state.nudge !== N[0].id + ':' + i) bad(where, '«' + w.gn + '»: once its task is over the row is ' + v.use.current + ', «Upéi» ' + (b.c.state.nudge ? 'bounced' : 'still'));
    /* the row alone; then «Ehendu» while it plays: the word alone, and nothing after it */
    said = []; v.use.play(); run(300); v = b.draw();
    if (said.join() !== W(w.use.full) || v.use.current !== 'true') bad(where, '«' + w.gn + '»: a tap on its row says ' + list(said));
    v.listen(); run(2500); v = b.draw();
    if (said.join() !== [W(w.use.full), W(w.gn)].join() || v.use.current !== 'false' || v.talk) bad(where, '«' + w.gn + '»: «Ehendu» while its task plays says ' + list(said));
    now += 1000; v.next();
  });
  if (!b.draw().finished) bad(where, 'not finished after its cards');
  b.close();
  /* the voice off: the word in his bubble, then the row marked while a grown-up reads it, its speaker crossed out */
  const q = open('Meet', N[0].id, t, { voice: false });
  let v = q.draw();
  if (v.use.mute !== 1 || !/^Voz apagada: /.test(v.use.aria)) bad(where + ', voice off', 'the row\'s speaker is not crossed out (' + v.use.aria + ')');
  run(600); v = q.draw();
  if (!v.bubble.on || v.bubble.text !== uses[0].gn) bad(where + ', voice off', 'the bubble says «' + v.bubble.text + '»');
  run(1500); v = q.draw();
  if (v.use.current !== 'true' || v.bubble.on || said.length) bad(where + ', voice off', 'the row is ' + v.use.current + ', the bubble ' + v.bubble.on + ', said ' + list(said));
  q.close();
});
/* a night with no uses: no row */
{ const b = open('Meet', N[2].id, 'L2'); if (b.draw().use.on) bad('Meet', 'a row for a use on a night that has none'); b.close(); }

/* ---------- «Mba'épa reikotevẽ?» ---------- */
let used = 0;
const orders = {};
TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'use' + k;
    const where = 'use ' + t + m.tag + ' ' + k, b = open('Pick', N[0].id, t, { game: 'use', voice: m.voice, clips: m.clips });
    const left = new Set(uses.map((w) => w.gn)), order = [];
    for (let r = 0; r < 6; r++) {
      said = [];
      let v = b.draw();
      run(700); v = b.draw();
      const w = b.c.wordsList[b.c.state.r];
      /* each of the four, two of them again before the last one, never the one just asked; beside it, those that no task
         has needed yet, as long as there are any */
      if (order.length && order[r - 1] === w.gn) bad(where, '«' + w.gn + '» asked twice in a row');
      if (order.indexOf(w.gn) >= 0 && r !== 3 && r !== 4) bad(where, '«' + w.gn + '» asked again in round ' + (r + 1));
      const yet = v.options.filter((o) => o.key !== w.picKey && !uses.some((x) => x.picKey === o.key && order.indexOf(x.gn) >= 0)).length, could = uses.filter((x) => x !== w && x.gn !== w.gn && order.indexOf(x.gn) < 0).length;
      if (yet !== Math.min(2, could)) bad(where, 'round ' + (r + 1) + ': ' + yet + ' wrong cards not needed yet, of ' + could + ' there are');
      order.push(w.gn);
      left.delete(w.gn);
      if (v.options.length !== 3 || v.options.filter((o) => o.key === w.picKey).length !== 1 || v.options.some((o) => !uses.some((x) => x.picKey === o.key))) bad(where, 'the cards of «' + w.use.gn + '»: ' + v.options.map((o) => o.key).join(', '));
      if (v.ask.gn !== C.GAMES.use.gn) bad(where, 'asks «' + v.ask.gn + '»');
      if (on && (said.join() !== W(w.use.gn) || v.taskOn || !v.listenMode)) bad(where, 'opens saying ' + list(said) + (v.taskOn ? ', its task written' : ''));
      /* the voice off: his bubble writes the task by the crossed speaker; no clip: the task is there to read */
      if (!m.voice && (said.length || !v.listenMode || v.wave.mute !== 1 || !v.bubble.on || v.bubble.text !== w.use.gn)) bad(where, 'his bubble writes «' + (v.bubble.on ? v.bubble.text : '') + '»');
      if (!m.voice) { run(20000); v = b.draw(); if (!v.bubble.on || v.bubble.text !== w.use.gn) bad(where, 'the voice off, «' + w.use.gn + '» is gone from his bubble before it is answered'); }
      if (!m.clips && (said.length || !v.readMode || v.target.gn !== w.use.gn)) bad(where, 'read, it shows «' + v.target.gn + '»');
      /* a miss: the task is written, and heard again */
      const miss = v.options.findIndex((o) => o.key !== w.picKey);
      said = []; now += 1000; v.options[miss].pick(); v = b.draw();
      if (!v.taskOn || v.readMode || v.task.head !== w.use.gn || v.task.tail || v.task.es.indexOf(w.use.es) !== 0) bad(where, 'after a miss it writes «' + v.task.head + v.task.tail + '» · «' + v.task.es + '»');
      run(2500); v = b.draw();
      if (on && said[said.length - 1] !== W(w.use.gn)) bad(where, 'after a miss it says ' + list(said));
      /* the thing found: the whole task, said and written, its ending marked */
      said = []; now += 1000; v.options.filter((o) => o.key === w.picKey)[0].pick(); v = b.draw();
      if (!v.taskOn || v.readMode || v.task.head + v.task.tail !== w.use.full || v.task.tailBg === 'transparent' || v.task.es.indexOf(w.use.fullEs) !== 0) bad(where, 'found, it writes «' + v.task.head + '|' + v.task.tail + '» · «' + v.task.es + '»');
      if (on && said.join() !== W(w.use.full)) bad(where, 'found, it says ' + list(said));
      if (v.say.gn !== C.VOICE.good) bad(where, 'found, Mborevi\'i says «' + v.say.gn + '»');
      run(on ? 1200 : 1500); if (b.c.state.r !== r) bad(where, 'goes on before the whole task is over');
      run(2000);
      used++;
    }
    const v = b.draw();
    if (!v.finished) bad(where, 'not finished after its six rounds');
    if (left.size) bad(where, 'never asks ' + [...left].join(', '));
    v.done(E);
    if (ended.join() !== 'use') bad(where, '«Jaha!» ends ' + list(ended));
    orders[order.join()] = 1;
    b.close();
  }
}));
if (Object.keys(orders).length < 6) bad('use', 'only ' + Object.keys(orders).length + ' orders over ' + PLAYS + ' plays');

/* ---------- «Mborevi'i he'i»: the house at night ---------- */
let told = 0;
const plans = {};
TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'house' + k;
    const where = 'house ' + t + m.tag + ' ' + k, b = open('House', N[1].id, t, { game: 'house', voice: m.voice, clips: m.clips });
    const P = b.c.plan(), things = turns.map((x) => x.thing);
    plans[JSON.stringify(P.houses.map((h) => h.asks.map((a) => a.word.gn + a.room)))] = 1;
    if (P.houses.length !== 3 || P.asks.length !== 6 || P.houses.some((h) => h.asks.map((a) => a.thing).sort().join() !== things.slice().sort().join())) bad(where, 'its houses ask ' + P.asks.map((a) => a.word.gn).join(', '));
    const asked = P.asks.slice(0, 4).map((a) => a.word.gn).sort().join();
    if (asked !== turns.map((x) => [x.on.gn, x.off.gn]).reduce((a, x) => a.concat(x), []).sort().join()) bad(where, 'its first two houses ask ' + asked + ', not each card once');
    if (P.asks.slice(4).some((a) => a.on)) bad(where, 'its last house turns something on');
    /* the house as the test knows it: what it was dealt, and what was done in it */
    let rooms = null;
    P.asks.forEach((a, i) => {
      if (!i || P.asks[i - 1].h !== a.h) rooms = P.houses[a.h].rooms.map((x) => Object.assign({}, x));
      const right = [], doable = [];
      rooms.forEach((x, r) => things.forEach((th) => { if (x[th] !== a.on) { doable.push(th + r); if (th === a.thing) right.push(r); } }));
      if (right.length !== 1 || right[0] !== a.room) bad(where, '«' + a.word.gn + '»: ' + right.length + ' things do it');
      if (a.h < 2 && doable.length < 2) bad(where, '«' + a.word.gn + '»: what to do is enough alone');
      said = [];
      let v = b.draw();
      run(700); v = b.draw();
      const btn = (r, th) => v.rooms[r][th === 'tesape' ? 'lamp' : 'tv'];
      const names = () => v.rooms.map((m) => [m.lamp, m.tv].map((x) => x.aria.replace(/, brilla$/, '')).join('; ')).join(' | ');
      const want = () => rooms.map((x, r) => 'Luz ' + ['de la izquierda', 'de la derecha'][r] + ', ' + (x.tesape ? 'prendida' : 'apagada') + '; Televisor ' + ['de la izquierda', 'de la derecha'][r] + ', ' + (x["ta'ãngambyry"] ? 'prendido' : 'apagado')).join(' | ');
      if (names() !== want()) bad(where, 'the house shows ' + names() + ', not ' + want());
      if (on && (said.join() !== W(a.word.gn) || v.order.gn !== 'Ehendu')) bad(where, '«' + a.word.gn + '» opens saying ' + list(said) + ', written «' + v.order.gn + '»');
      if (!on && (said.length || v.order.gn !== a.word.gn + '.' || v.wave.mute !== 1)) bad(where, 'with the voice off it writes «' + v.order.gn + '»');
      /* the same thing in the other room: it is so already; nothing changes; a double tap is one miss */
      now += 1000; btn(1 - a.room, a.thing).pick(); now += 80; btn(1 - a.room, a.thing).pick(); v = b.draw();
      if (b.c.state.wrong.length !== 1) bad(where, 'a double tap counts ' + b.c.state.wrong.length + ' misses');
      if (names() !== want() || !/ ya está /.test(v.say.es) || v.say.gn !== C.VOICE.again) bad(where, 'the same thing, so already: «' + v.say.gn + '» «' + v.say.es + '», the house ' + names());
      if (v.order.gn !== a.word.gn + '.' || v.rooms.some((m) => m.lamp.hint || m.tv.hint)) bad(where, 'after a miss it writes «' + v.order.gn + '», or rings');
      said = []; run(2500);
      if (on && said[said.length - 1] !== W(a.word.gn)) bad(where, 'after a miss it says ' + list(said));
      /* another thing: it is the other one; the right thing rings, alone */
      v = b.draw(); now += 1000;
      const other = things.filter((x) => x !== a.thing)[0];
      btn(a.room, other).pick(); v = b.draw();
      if (names() !== want() || !/^Eso es /.test(v.say.es)) bad(where, 'another thing: «' + v.say.es + '», the house ' + names());
      const rung = []; v.rooms.forEach((m, r) => things.forEach((th) => { if (btn(r, th).hint) rung.push(th + r); }));
      if (rung.join() !== a.thing + a.room) bad(where, 'after two misses rings ' + list(rung));
      const read = []; v.rooms.forEach((m, r) => things.forEach((th) => { if (/, brilla$/.test(btn(r, th).aria)) read.push(th + r); }));
      if (read.join() !== rung.join()) bad(where, 'after two misses a screen reader is told that ' + list(read) + ' glows');
      /* the right one: it lights or goes out at once */
      said = []; now += 1000; btn(a.room, a.thing).pick(); rooms[a.room][a.thing] = a.on; v = b.draw();
      if (names() !== want() || v.say.gn !== C.VOICE.good || v.order.gn !== a.word.gn + '.' || v.order.es.indexOf(a.word.es) !== 0) bad(where, 'done, it shows ' + names() + ' and «' + v.order.gn + '» «' + v.order.es + '»');
      if (on && said.length !== 1) bad(where, 'done, it says ' + list(said));
      told++;
      run(2600);
    });
    const v = b.draw();
    if (!v.finished || v.rooms.some((m) => !/apagada$/.test(m.lamp.aria) || !/apagado$/.test(m.tv.aria)) || v.sky.way !== 1) bad(where, 'the end: finished ' + v.finished + ', the Milky Way ' + v.sky.way + ', ' + v.rooms.map((m) => m.lamp.aria + '; ' + m.tv.aria).join(' | '));
    if (v.doneLine.indexOf('Te salieron las 6. ') !== 0) bad(where, 'its end card says «' + v.doneLine + '»');
    v.done(E);
    if (ended.join() !== 'house') bad(where, '«Jaha!» ends ' + list(ended));
    b.close();
  }
}));
if (Object.keys(plans).length < 10) bad('house', 'only ' + Object.keys(plans).length + ' plans over ' + PLAYS + ' plays');
/* tapped before it was heard, the instruction is said once done; and Back once the last answer is in keeps the star */
{
  window.__tpSalt = '';
  const b = open('House', N[1].id, 'L2', { game: 'house' });
  let v = b.draw(); const a = b.c.plan().asks[0];
  v.rooms[a.room][a.thing === 'tesape' ? 'lamp' : 'tv'].pick(); run(100);
  if (said.join() !== W(a.word.gn)) bad('house', 'a quick right tap says ' + list(said) + ', not the instruction');
  b.c.leave(); if (ended.join() !== 'go Tonight') bad('house', 'Back in the middle ends ' + list(ended));
  b.c.state = Object.assign({}, b.c.state, { q: 5, right: true }); b.draw(); ended = []; b.c.leave();
  if (ended.join() !== 'house') bad('house', 'Back once the last answer is in ends ' + list(ended));
  b.close();
}

/* ---------- the cards' end: a recipe's are its steps, the house's are whole orders, the others are words ---------- */
TRACKS.forEach((t) => [['las 4 palabras', 0], ['las 4 frases', 1], ['los 6 pasos', 2]].forEach(([want, k]) => {
  const b = open('Meet', N[k].id, t, { voice: false }), where = 'Meet ' + t + ', ' + N[k].id;
  for (let i = 0; i < 40 && !b.draw().finished; i++) { now += 1000; run(2500); b.draw().next(); }
  const v = b.draw();
  if (!v.finished || v.known !== want || v.announce.indexOf(' Ya conocés ' + want + ' de esta noche.') < 0) bad(where, 'its end card counts «' + v.known + '», not «' + want + '»: ' + v.announce);
  b.close();
}));

/* ---------- «Mba'épa jajapo raẽ?»: the recipe in order ---------- */
let put = 0;
const decks = {};
TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'steps' + k;
    const where = 'steps ' + t + m.tag + ' ' + k, b = open('Order', N[2].id, t, { game: 'steps', voice: m.voice, clips: m.clips });
    const P = b.c.plan();
    decks[JSON.stringify(P.decks)] = 1;
    if (P.rounds.map((x) => x.length).join() !== '3,4') bad(where, 'rounds of ' + P.rounds.map((x) => x.length).join(', '));
    if (new Set([].concat(...P.rounds)).size !== steps.length || P.rounds.map((x) => x.length).join() !== '3,4') bad(where, 'its rounds have the steps ' + P.rounds.map((x) => x.map((i) => i + 1).join(', ')).join(' and ') + ', not each of the ' + steps.length);
    if (P.rounds.some((x) => x.some((i, k) => k > 1 && i === x[k - 2] + 2))) bad(where, 'three steps in a row in a round: ' + P.rounds.map((x) => x.map((i) => i + 1).join(', ')).join(' and '));
    if (P.rounds[0][0] !== 0 || P.rounds[0][2] !== steps.length - 1) bad(where, 'its first round has steps ' + P.rounds[0].map((x) => x + 1).join(', '));
    run(700);
    if (on && said.join() !== 'u:' + C.fold(C.VOICE.steps)) bad(where, 'it opens saying ' + list(said));
    P.rounds.forEach((want, r) => {
      if (want.some((p, i) => i && p <= want[i - 1])) bad(where, 'round ' + (r + 1) + ' is not in the recipe\'s order: ' + want.join());
      if (P.decks[r].join() === want.join() || P.decks[r].slice().sort().join() !== want.join()) bad(where, 'round ' + (r + 1) + ' is dealt ' + P.decks[r].join());
      let v = b.draw();
      if (v.cards.some((x, i) => !x.step || x.scene || x.pic.f0.d !== C.pic(steps[P.decks[r][i]].picKey).f0.d)) bad(where, 'round ' + (r + 1) + ': a card does not show its step');
      said = []; now += 1000; v.cards[P.decks[r].indexOf(want[1])].pick(); v = b.draw();
      if (v.badges.length || v.line.gn !== C.VOICE.again) bad(where, 'the second step first: ' + v.badges.length + ' in, «' + v.line.gn + '»');
      run(2500);
      want.forEach((p) => {
        said = []; now += 1000; b.draw().cards[P.decks[r].indexOf(p)].pick(); run(on ? 200 : 0);
        if (on && said.indexOf(W(steps[p].gn)) < 0) bad(where, 'step ' + (p + 1) + ' goes in saying ' + list(said));
        if (!on && b.draw().line.gn.indexOf(steps[p].gn) < 0 && b.draw().line.gn !== C.VOICE.good) bad(where, 'step ' + (p + 1) + ' goes in, written «' + b.draw().line.gn + '»');
        put++;
      });
      if (b.draw().badges.length !== want.length) bad(where, 'round ' + (r + 1) + ': ' + b.draw().badges.length + ' of ' + want.length + ' in');
      run(6000);
    });
    const v = b.draw();
    if (!v.finished) bad(where, 'not finished after its rounds');
    if (!/persona grande/.test(v.doneLine) || v.announce.indexOf(v.doneLine) < 0) bad(where, 'its end card does not say to cook with a grown-up: «' + v.doneLine + '»');
    v.done(E);
    if (ended.join() !== 'steps') bad(where, '«Jaha!» ends ' + list(ended));
    b.close();
  }
}));
if (Object.keys(decks).length < 10) bad('steps', 'only ' + Object.keys(decks).length + ' deals over ' + PLAYS + ' plays');
/* …and the other nights that are put in order (a morning): each ends with its own words, and none speaks of cooking */
C.sessions('g3').filter((s) => s.kind === 'night' && s.ready && s.data.steps && s.id !== N[2].id).forEach((s) => {
  const b = open('Order', s.id, 'L2', { game: 'steps' });
  b.c.setState({ finished: true });
  const v = b.draw();
  if (!s.data.ordered || v.doneLine !== s.data.ordered || /cocinar|persona grande/.test(v.doneLine) || v.announce.indexOf(v.doneLine) < 0) bad('steps ' + s.id, 'its end card says «' + v.doneLine + '»');
  b.close();
});

/* ---------- «Ejapo ñe'ẽjoaju» ---------- */
let built = 0;
const extras = {};
TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'sentence' + k;
    const where = 'sentence ' + t + m.tag + ' ' + k, b = open('Build', N[2].id, t, { game: 'sentence', voice: m.voice, clips: m.clips });
    const seen = new Set(); let size = 0;
    for (let r = 0; r < 3; r++) {
      let v = b.draw(); run(700); v = b.draw();
      const x = sentences.filter((y) => y.gn === v.word.gn)[0];
      if (!x || seen.has(x.gn)) { bad(where, '«' + v.word.gn + '» is no sentence of the night, or is asked twice'); break; }
      seen.add(x.gn);
      if (x.tiles.length < size) bad(where, 'a sentence of ' + x.tiles.length + ' words after one of ' + size);
      size = x.tiles.length;
      const keys = v.keys.map((y) => y.t), more = keys.filter((y) => x.tiles.indexOf(y) < 0);
      extras[more.join()] = 1;
      if (!v.wordKeys || v.starKeys || keys.length !== x.tiles.length + 1 || more.length !== 1 || new Set(keys).size !== keys.length || !/\.$/.test(more[0])) bad(where, '«' + x.gn + '» has the words ' + keys.join(' | '));
      if (keys.filter((y) => x.tiles.indexOf(y) >= 0).join() === x.tiles.join()) bad(where, '«' + x.gn + '»: its words are dealt in order');
      /* one order only: at each box, one word alone is taken */
      x.tiles.forEach((tile, i) => {
        if (!i) keys.forEach((y, j) => {
          if (y === tile) return;
          now += 1000; b.draw().keys[j].tap(); v = b.draw();
          if (b.c.state.got.length || v.say.gn !== C.VOICE.again || v.say.es !== 'Probá otra vez: esa palabra no va ahí.') bad(where, '«' + y + '» first: «' + v.say.gn + '» «' + v.say.es + '»');
        });
        said = []; now += 1000; b.draw().keys[keys.indexOf(tile)].tap(); run(50);
        if (b.draw().slots[i].t !== tile) bad(where, 'box ' + (i + 1) + ' has «' + b.draw().slots[i].t + '», not «' + tile + '»');
      });
      v = b.draw();
      if (!b.c.state.done || v.say.gn !== C.VOICE.good || v.say.es !== '¡Muy bien! «' + x.es + '».' || !/^Armaste: .*Oración completa$/.test(v.slotsAria)) bad(where, 'built, «' + v.say.gn + '» «' + v.say.es + '» · ' + v.slotsAria);
      run(1600); if (on && said[said.length - 1] !== W(x.gn)) bad(where, 'built, it says ' + list(said));
      if (r < 2 && b.c.state.r !== r + 1) run(1500);
      built++;
    }
    run(3000);
    const v = b.draw();
    if (!v.finished || v.builtLine !== 'Armaste 3 oraciones en guaraní.') bad(where, 'the end: finished ' + v.finished + ', «' + v.builtLine + '»');
    v.done(E);
    if (ended.join() !== 'sentence') bad(where, '«Jaha!» ends ' + list(ended));
    b.close();
  }
}));

/* ---------- the big star ---------- */
let asked = 0, turned = 0;
const kinds = {};
TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'star' + k;
    const where = 'big star ' + t + m.tag + ' ' + k, b = open('Check', 'g3u01c', t, { game: null, voice: m.voice, clips: m.clips });
    b.draw();
    const qs = b.c.qList, lines = qs.filter((q) => q.kind === 'line'), pics = qs.map((q) => q.picKey);
    if (qs.length !== 5 || lines.length !== 2 || lines.map((q) => q.night).sort().join() !== '1,3') bad(where, 'asks ' + qs.map((q) => (q.kind || 'word') + ' ' + q.gn).join(', '));
    if (new Set(pics).size !== 5) bad(where, 'an answer twice: ' + pics.join(', '));
    const things = qs.filter((q) => q.turn).map((q) => q.turn.thing);
    if (new Set(things).size !== things.length) bad(where, 'both cards of a thing: ' + pics.join(', '));
    for (let r = 0; r < qs.length; r++) {
      said = []; let v = b.draw(); run(700); v = b.draw();
      const q = qs[r], ln = q.line;
      /* (a word among four pictures, a text among three) */
      if (v.options.length !== (ln ? 3 : 4) || new Set(v.options.map((o) => o.key)).size !== v.options.length || v.options.filter((o) => o.key === q.picKey).length !== 1) bad(where, 'question ' + (r + 1) + ' has the cards ' + v.options.map((o) => o.key).join(', '));
      if (ln) {
        const night1 = q.night === 1, w = night1 ? uses.filter((x) => x.use.gn === ln.gn)[0] : null, at = night1 ? -1 : steps.findIndex((x) => x.gn === ln.gn);
        if (night1 ? !w || w.gn !== q.gn || ln.ask.gn !== C.ASK_UI.need.gn : at < 0 || steps[at + 1].gn !== q.gn || ln.ask.gn !== C.ASK_UI.next.gn) bad(where, '«' + ln.gn + '» «' + ln.ask.gn + '» is answered «' + q.gn + '»');
        /* asked by ear in its turn, the line and then its question; else, or with no clip, the line is there to read */
        const hear = on && t !== 'L1' && r % 2 === 0;
        if (hear) { run(1500); v = b.draw(); }
        if (hear ? !v.listenMode || v.lineRead || said.join() !== [ln.key, ln.ask.key].join() : v.listenMode || !v.lineRead || said.length || v.line.gn !== C.norm(ln.gn)) bad(where, '«' + ln.gn + '» is asked ' + (v.listenMode ? 'by ear' : 'to be read') + ', saying ' + list(said));
        if (!night1) {
          /* the other cards: a step already done, and another one or a thing no recipe needs; never one that comes
             after too: a step whose own words begin with «Upéi», or the hands to wash */
          const others = v.options.filter((o) => o.key !== q.picKey), done = others.map((o) => steps.findIndex((x) => x.picKey === o.key)).filter((k) => k >= 0);
          const idle = others.filter((o) => ['typycha', 'jetapa'].indexOf(o.key) >= 0).length;
          if (!done.length || done.length + idle !== 2 || done.some((k) => k >= at || /^upéi/i.test(steps[k].gn) || steps[k].picKey === 'jepohei')) bad(where, '«' + ln.gn + '» «' + ln.ask.gn + '» is asked beside ' + others.map((o) => o.key).join(' and '));
        }
        kinds[ln.gn] = 1;
      } else {
        /* what is asked, by ear or written: with the voice off it stays in his bubble until it is answered */
        const by = v.listenMode, ask = q.turn ? { gn: "Mba'éichapa opyta?", es: '¿Cómo queda?' } : by ? { gn: 'Ehendu ha eiporavo', es: 'Escuchá y elegí' } : { gn: "Emoñe'ẽ ha eiporavo", es: 'Leé y elegí' };
        if (v.two.gn !== ask.gn || v.two.es !== ask.es) bad(where, '«' + q.gn + '» is asked «' + v.two.gn + '» · «' + v.two.es + '», not «' + ask.gn + '»');
        if (q.turn) turned++;
        if (!m.voice && by) { run(20000); v = b.draw(); if (!v.bubble.on || v.bubble.text !== q.gn) bad(where, 'the voice off, «' + q.gn + '» is gone from his bubble before it is answered'); }
      }
      said = []; now += 1000; v.options.filter((o) => o.key === q.picKey)[0].pick(); run(50); v = b.draw();
      if (ln && on && said.join() !== ln.said.key) bad(where, '«' + ln.gn + '» answered, it says ' + list(said) + ', not «' + ln.said.gn + '»');
      if (ln && v.say.es.indexOf('«' + ln.said.gn.replace(/[.!?]$/, '') + '»: ') !== 0) bad(where, '«' + ln.gn + '» answered, it writes «' + v.say.es + '»');
      asked++;
      run(3500);
    }
    if (!b.draw().finished || b.c.state.first !== 5) bad(where, 'the end: finished ' + b.draw().finished + ', ' + b.c.state.first + ' of 5 at the first try');
    b.close();
  }
}));
/* a step is asked about once one before it can stand beside its answer: the last three that have a next one */
if (Object.keys(kinds).length !== uses.length + 3) bad('big star', 'asks about ' + Object.keys(kinds).length + ' of the ' + uses.length + ' tasks and the 3 steps that have one done before them');
if (!turned) bad('big star', 'never asks about a thing turned on or off');

console.log(used + ' tasks, ' + told + ' instructions in the house, ' + put + ' steps put in order, ' + built + ' sentences and ' + asked + ' questions played; ' +
  Object.keys(plans).length + ' houses, ' + Object.keys(decks).length + ' recipes, ' + Object.keys(orders).length + ' orders of tasks dealt');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.slice(0, 40).join('\n  ') + (problems.length > 40 ? '\n  … ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

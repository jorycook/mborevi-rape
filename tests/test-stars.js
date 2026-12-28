/* 3.º grado's star game (Stars, unit 5): the lessons' rules, and the game as the board deals it, on every track, over
   many plays (salts), on a sound that plays every clip 600 ms to its end; with the voice off (the clips are there, the
   speaker is crossed out and the question is written); and with no clip at all.
   - The lessons: a night with stars (data.stars) names the six parts of the rhea, each with one of the night's words
     (its own word: iñakã is the head) and a question that has that word in it.
   - The sky: the six stars are those of the grade's figure (tp-sky.js), each on the part it is called by and on no
     other, all of them inside the sky and far enough from each other for a button of 64 px each; and the dotted bird is
     that figure's own outline.
   - The finger: each star and each drawn part answers for itself, and nothing else that is drawn for one of them. A tap
     that lands beside a star is for it, unless another part is drawn there; the belly far from every star is none; a
     finger that trembles from one part to another misses once.
   - The game: nine questions, in a new order at every play: five parts, no two alike; then the sixth star lights by
     itself and the bird wakes; then four more, the part not asked yet among them, never one twice running
     (test-guess.js: what a rule finds without the ear). A question is said as it is asked, and is not written: it is
     after a miss, or from the start where it cannot be heard, with the part's word marked once it was missed. Another
     star is one miss (a double tap too), says which part that is, and lights nothing; two misses ring the right one
     alone. The right one lights that part, joins it to its neighbours that are lit, says and writes its word; and once
     the bird is awake it moves that part, and no other, each in its own way, and lights one more star of the Southern
     Cross, whose four are faint until then; the line below says how many of them are missing, and the sky's name for a
     screen reader how many stars shine. The body, which is none of the words, stays dotted until the bird wakes. A tap on the drawn part is a tap on its star. A star is called by the part one sees there; the
     word asked for is in its name only once it is found or was touched, for whoever plays by ear with a screen reader.
   - The end: the star's own line, then the legend's two, said and written, once each, one after the other. The rhea's
     head is at the water as long as the first stands (five seconds at least where it is only written), and up again,
     held by the four stars of the Cross, with the second, which says who tells it, and when the rhea can be seen, in
     the words the grade's sky has for it. No star is left to be reached then; «Jaha!» gives the star.
   Usage: node tests/test-stars.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse, S = window.tpSound;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const board = fs.readFileSync('project/Stars.dc.html', 'utf8');
const [Stars, AT, PART, K, OFF, GHOST, ON, NEAR] = new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(board)[1] + '\nreturn [Component, AT, PART, K, OFF, GHOST, ON, NEAR];')();
const PATH = require('../tools/art/paths.js');
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const W = (gn) => 'w:' + C.fold(gn);
const list = (xs) => xs.join(', ') || 'nothing';
const TRACKS = ['L1', 'L2', 'BI'], PARTS = ['head', 'neck', 'wing', 'tail', 'leg', 'foot'];
const PLAYS = 40;
/* which word is which part */
const WORD = { head: 'iñakã', neck: 'ijajúra', wing: 'ipepo', tail: 'huguái', leg: 'hetyma', foot: 'ipy' };
/* how each part moves once the bird is awake: a wing lifts, a tail wags */
const MOVES = { head: 'tp-nod', neck: 'tp-stretch', wing: 'tp-lift', tail: 'tp-wag', leg: 'tp-kick', foot: 'tp-paw' };
/* what a screen reader hears of the sky, with so many of the rhea's stars and of the Cross's alight */
const skyOf = (lit, awake, cross) => 'El ñandú de estrellas en el cielo' + (awake ? ', despierto' : lit ? ', con ' + lit + ' de sus seis estrellas encendidas' : '')
  + (cross ? ', y ' + (cross < 4 ? cross + ' de ' : '') + 'las cuatro de la Cruz del Sur' : '');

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
  const st = Object.assign(C.sample('g3', track, at), { home: 'g3', cur: id, game: 'stars' }, more || {});
  const act = Object.assign({}, C.handlers(() => st, () => {}), { finish: (k) => ended.push(k), checked: () => ended.push('check'), go: (to) => ended.push('go ' + to) });
  const c = new Stars({ app: C.view(st), act });
  const draw = () => { c.renderVals(); if (c.componentDidUpdate) c.componentDidUpdate(); return c.renderVals(); };
  c.renderVals();
  if (c.componentDidMount) c.componentDidMount();
  return { c, draw, close: () => { if (c.componentWillUnmount) c.componentWillUnmount(); queue = []; } };
};
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/* ---------- the lessons ---------- */
const nights = C.sessions('g3').filter((s) => s.kind === 'night' && s.ready && s.data && s.data.stars);
if (!nights.length) { console.log('PROBLEMS:\n  no night of 3.º grado has stars'); process.exit(1); }
nights.forEach((s) => {
  const st = s.data.stars, own = s.data.words.map((w) => w.gn);
  if (st.map((x) => x.part).slice().sort().join() !== PARTS.slice().sort().join()) bad(s.id, 'its stars are ' + list(st.map((x) => x.part)));
  if (new Set(st.map((x) => x.word)).size !== st.length) bad(s.id, 'a word for two parts: ' + list(st.map((x) => x.word)));
  st.forEach((x) => {
    if (x.word !== WORD[x.part]) bad(s.id, 'the ' + x.part + ' is called «' + x.word + '»');
    if (own.indexOf(x.word) < 0) bad(s.id, '«' + x.word + '» is none of the night\'s words');
    if (C.fold(C.norm(x.gn)).split(/[^a-zñãẽĩõũỹáéíóúýüg̃' ]+| /).indexOf(C.fold(x.word)) < 0) bad(s.id, '«' + x.gn + '» does not ask for «' + x.word + '»');
    if (!/\?$/.test(x.gn) || !/^¿.*\?$/.test(x.es)) bad(s.id, '«' + x.gn + '» «' + x.es + '» is no question');
  });
  TRACKS.forEach((t) => { if (C.gamesFor(s, t).indexOf('stars') < 0) bad(s.id + ' ' + t, 'plays ' + list(C.gamesFor(s, t)) + ', no stars'); });
  /* (with fewer than the six, the night plays another game) */
  const few = Object.assign({}, s, { data: Object.assign({}, s.data, { stars: st.slice(0, 5) }) });
  TRACKS.forEach((t) => { if (C.gamesFor(few, t).indexOf('stars') >= 0) bad(s.id + ' ' + t, 'plays the stars with five of them'); });
});

/* ---------- the sky ---------- */
const fig = window.__tpSky.nanduguasu;
{
  const px = (k) => [OFF[0] + AT[k][0] * K, OFF[1] + AT[k][1] * K];
  if (PARTS.map((k) => AT[k].join(' ')).sort().join() !== fig.stars.map((p) => p.join(' ')).sort().join()) bad('sky', 'its stars are not those of the grade\'s figure');
  PARTS.forEach((k, i) => {
    const [x, y] = px(k);
    if (x < 32 || x > 320 || y < 32 || y > 300) bad('sky', 'the star of the ' + k + ' is at ' + Math.round(x) + ', ' + Math.round(y) + ': its button leaves the sky');
    PARTS.slice(i + 1).forEach((j) => { const q = px(j), d = Math.hypot(q[0] - x, q[1] - y); if (d < 64) bad('sky', 'the stars of the ' + k + ' and the ' + j + ' are ' + Math.round(d) + ' px apart'); });
  });
  /* each star lies on the part it is called by, and on no other (the wing lies on the body) */
  const SHAPES = { head: ['head', 'beak'], neck: ['neck'], wing: ['wing'], tail: ['tail'], leg: ['legF', 'legB'], foot: ['footB', 'footF'] };
  const ring = (d) => PATH.parse(d).map((x) => PATH.points(x, 0.3)), polys = {}, belly = ring(PART.body.d);
  PARTS.forEach((k) => { polys[k] = SHAPES[k].map((x) => ring(PART[x].d)); });
  const drawnAt = (x, y) => ['wing', 'head', 'neck', 'foot', 'leg', 'tail'].filter((k) => polys[k].some((q) => PATH.inside(q, x, y)));
  PARTS.forEach((k) => { if (drawnAt(...AT[k]).join() !== k) bad('sky', 'the star of the ' + k + ' (' + AT[k].join(', ') + ') stands on ' + list(drawnAt(...AT[k]))); });
  /* the dotted outline is the figure's, which goes round everything the bird is drawn with */
  if (fig.figure.indexOf(GHOST) !== 0) bad('sky', 'the dotted bird is not that of the grade\'s figure');
  const f = PATH.box(PATH.parse(GHOST)), p = Object.keys(PART).map((k) => PATH.box(PATH.parse(PART[k].d)));
  const round = [Math.min(...p.map((b) => b[0])), Math.min(...p.map((b) => b[1])), Math.max(...p.map((b) => b[2])), Math.max(...p.map((b) => b[3]))];
  if (f.some((v, i) => Math.abs(v - round[i]) > 0.5)) bad('sky', 'the figure of the grade is ' + f.map(Math.round) + ', the bird of the game ' + round.map(Math.round));

  /* the wires, as the board is written: each star's button is its own, each drawn piece answers for the part it is,
     and says so; the belly, and the sky about the stars, for none */
  const wires = [...board.matchAll(/<(g|path) data-tap=""(?: data-part="(\w+)")? onClick="\{\{ tap\.(\w+) \}\}"[^>]*>\s*(?:<path d="\{\{ part\.(\w+)\.d \}\}")?/g)].map((m) => [m[2] || 'sky', m[3], m[4] || (/ d="\{\{ (?:part\.)?([\w.]+?)(?:\.d)? \}\}"/.exec(m[0]) || [])[1]]);
  const meant = Object.keys(SHAPES).reduce((r, k) => r.concat(SHAPES[k].filter((x) => x !== 'head').map((x) => [k, k, x])), [['sky', 'sky', 'body'], ['sky', 'sky', 'bird.near']]);
  const row = (x) => x.map((w) => w.join(' ')).sort().join('; ');
  if (row(wires) !== row(meant)) bad('wires', 'the pieces answer for ' + row(wires) + '\n    and should for ' + row(meant));
  if ((board.match(/<button [^>]*onClick="\{\{ t\.pick \}\}"/g) || []).length !== 1 || !/<sc-for list="\{\{ stars \}\}" as="t"[^>]*>\s*<button type="button" onClick="\{\{ t\.pick \}\}"/.test(board)) bad('wires', 'a star\'s button does not answer for its own star');

  /* the finger, at a point of the bird's box, on what is drawn there */
  const c = new Stars({}), here = { closest: () => ({ getBoundingClientRect: () => ({ left: 10, top: 20, width: 176 }) }) };
  const touch = (x, y, own) => {
    document.elementsFromPoint = () => drawnAt(x, y).map((k) => ({ closest: () => ({ getAttribute: () => k }) }));
    return c.meant(own || '', { detail: 1, currentTarget: here, clientX: 10 + (OFF[0] + x * K) / 2, clientY: 20 + (OFF[1] + y * K) / 2 });
  };
  const beside = (k, dx, dy) => [AT[k][0] + dx / K, AT[k][1] + dy / K];
  PARTS.forEach((k) => [[0, 0], [ON - 1, 0], [0, 1 - ON], [1 - ON, 0], [0, ON - 1]].forEach(([dx, dy]) => { if (touch(...beside(k, dx, dy)) !== k) bad('finger', dx + ', ' + dy + ' px from the star of the ' + k + ' is ' + (touch(...beside(k, dx, dy)) || 'nothing')); }));
  /* a pixel in every 1.5 of the sky: on a star or its light the star; else the piece that is drawn; else the nearest
     star, if it is near; else nothing */
  let none = 0;
  for (let x = 2; x < 100; x += 0.4) for (let y = 4; y < 94; y += 0.4) {
    const far = (k) => Math.hypot(AT[k][0] - x, AT[k][1] - y) * K, near = PARTS.slice().sort((a, b) => far(a) - far(b))[0], on = drawnAt(x, y);
    const right = far(near) <= ON ? near : on.length ? on[0] : far(near) <= NEAR ? near : '', got = touch(x, y, 'tail');
    if (got !== right) bad('finger', 'at ' + x.toFixed(1) + ', ' + y.toFixed(1) + ' it is the ' + (got || 'nothing') + ', not the ' + (right || 'nothing'));
    if (!got && PATH.inside(belly, x, y)) none++;
  }
  if (!none) bad('finger', 'no place on the belly is none of the six');
  if (touch(...beside('leg', -36, 0)) !== 'leg' || touch(...beside('leg', 0, -36)) !== 'leg') bad('finger', '36 px beside the star of the leg is not the leg');
  if (touch(57, 84) !== 'foot' || touch(39, 68.4) !== 'leg') bad('finger', 'the foot in front, or the leg behind, is another part: ' + touch(57, 84) + ', ' + touch(39, 68.4));
  if (c.meant('wing', { detail: 0, currentTarget: here, clientX: 0, clientY: 0 }) !== 'wing' || c.meant('wing') !== 'wing') bad('finger', 'a key on a star is not that star');
  delete document.elementsFromPoint;
}

/* ---------- the game ---------- */
let done = 0;
const orders = {}, lastOnes = {};
const LINES = [['head', 'neck'], ['neck', 'wing'], ['wing', 'tail'], ['wing', 'foot'], ['neck', 'leg']];
nights.forEach((s) => TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'stars' + k;
    const where = s.id + ' ' + t + m.tag + ' ' + k, b = open(s.id, t, { voice: m.voice, clips: m.clips });
    const P = b.c.plan(), n = P.asks.length, row = P.asks.map((a) => a.part);
    if (on) { orders[s.id + row.join()] = 1; lastOnes[s.id + P.last] = 1; }
    if (n !== 9 || P.wake !== 5) { bad(where, 'asks ' + n + ', and wakes after ' + P.wake); b.close(); continue; }
    if (new Set(row.slice(0, 5)).size !== 5 || row.slice(0, 5).indexOf(P.last) >= 0) bad(where, 'its first five are ' + list(row.slice(0, 5)) + ', the last ' + P.last);
    if (row.slice(5).indexOf(P.last) < 0) bad(where, 'the ' + P.last + ' is never asked');
    if (row.some((x, i) => i && x === row[i - 1])) bad(where, 'one twice running: ' + list(row));
    const by = (v, part) => v.stars.find((o) => o.x === OFF[0] + AT[part][0] * K - 32 + 'px' && o.y === OFF[1] + AT[part][1] * K - 32 + 'px');
    const litOf = (v) => PARTS.filter((x) => v.lit[x].edge === 1).join();
    const linesOf = (lit) => LINES.filter(([a, c]) => lit.indexOf(a) >= 0 && lit.indexOf(c) >= 0).length;
    const moving = (v) => Object.keys(v.move).filter((x) => v.move[x] !== 'none').join();
    /* the Cross: how many of its stars are bright; the first ones always, and its arms join bright ones only */
    const crossOf = (v) => { const o = [0, 1, 2, 3].map((x) => v.cross['s' + x].o), at = o.filter((x) => x === 1).length; return o.slice(0, at).every((x) => x === 1) && o.slice(at).every((x) => x < 0.6) && v.cross.arm === (at > 2 ? 1 : 0) && v.cross.post === (at > 3 ? 1 : 0) ? at : -1; };
    P.asks.forEach((a, i) => {
      const full = C.norm(a.ask.gn), other = PARTS.find((x) => x !== a.part && (i < 5 || x !== row[i - 1])), word = s.data.stars.find((x) => x.part === a.part).word;
      const had = i < 5 ? PARTS.filter((x) => row.slice(0, i).indexOf(x) >= 0) : PARTS;
      said = [];
      let v = b.draw();
      run(900); v = b.draw();
      if (v.bird.quill === undefined || v.stars.length !== 6) bad(where, 'question ' + (i + 1) + ' shows ' + v.stars.length + ' stars');
      if (a.word.gn !== word) bad(where, 'the ' + a.part + ' is called «' + a.word.gn + '»');
      if (litOf(v) !== had.join()) bad(where, '«' + full + '» comes with ' + litOf(v) + ' alight, not ' + had.join());
      if ((v.bird.linesOn.match(/M/g) || []).length !== Math.max(1, linesOf(had))) bad(where, '«' + full + '»: ' + v.bird.linesOn + ' joins what is not alight');
      if (crossOf(v) !== Math.max(0, i - 5)) bad(where, '«' + full + '» comes with ' + crossOf(v) + ' stars of the Cross alight, not ' + Math.max(0, i - 5));
      if (v.tag.on || moving(v)) bad(where, '«' + full + '»: a word stands in the sky, or ' + moving(v) + ' moves, before it is answered');
      if (Object.keys(PART).some((x) => v.part[x] !== PART[x]) || v.lit.body.edge !== (i < 5 ? 0 : 1)) bad(where, '«' + full + '»: the bird is drawn with ' + list(Object.keys(PART).filter((x) => v.part[x] !== PART[x])) + ' wrong, its body alight: ' + v.lit.body.edge);
      const popping = (y) => PARTS.filter((x) => by(y, x).pop !== 'none').join(), miss = ['una', 'dos', 'tres', 'cuatro'][8 - i];
      if (popping(v)) bad(where, '«' + full + '» comes with the star of the ' + popping(v) + ' jumping');
      if (v.scene.aria !== skyOf(i, i > 4, Math.max(0, i - 5))) bad(where, '«' + full + '» comes, and a screen reader is told «' + v.scene.aria + '»');
      if (v.say.gn !== 'Moõpa oĩ?' || v.say.es !== (i < 5 ? '¿Dónde está? Cada estrella es una parte de su cuerpo.' : 'Encendé la Cruz del Sur: ' + (miss === 'una' ? 'falta una estrella.' : 'faltan ' + miss + ' estrellas.'))) bad(where, 'question ' + (i + 1) + ' comes with «' + v.say.gn + '» «' + v.say.es + '»');
      if (on && (said.join() !== a.ask.key || v.ask.a !== 'Ehendu' || v.wave.mute)) bad(where, '«' + full + '» comes saying ' + list(said) + ', written «' + v.ask.a + v.ask.b + v.ask.c + '»');
      if (!on && (said.length || v.ask.a + v.ask.b + v.ask.c !== full || !v.wave.mute || (v.announce + v.readGn).indexOf(full) < 0)) bad(where, '«' + full + '» is written «' + v.ask.a + v.ask.b + v.ask.c + '», saying ' + list(said) + ', and a screen reader is told «' + v.announce + v.readGn + '»');
      if (on && (v.listenAria + v.announce + v.readGn).indexOf(a.word.gn) >= 0) bad(where, 'a screen reader is told «' + a.word.gn + '» before it is found');
      if (v.stars.some((x) => x.hint || x.off !== 'false')) bad(where, 'a star rings, or is off, as «' + full + '» is asked');
      if (!by(v, a.part) || by(v, a.part).aria !== 'Estrella: ' + a.word.es) bad(where, 'the star of the ' + a.part + ' is called «' + (by(v, a.part) || {}).aria + '»');
      if (i % 3 === k % 3 || k < 2) {
        /* another star, and in the same moment a third: one miss, and nothing lights */
        const called = s.data.words.find((w) => w.gn === s.data.stars.find((x) => x.part === other).word).es;
        now += 1000; by(v, other).pick(); now += 90; v.tap[i % 2 ? other : PARTS.find((x) => x !== a.part && x !== other)](); v = b.draw();
        if (b.c.state.wrong.join() !== other) bad(where, 'a double tap counts as ' + list(b.c.state.wrong));
        if (by(v, other).aria.indexOf('Estrella: ' + called + ', ' + C.norm(WORD[other])) !== 0) bad(where, 'the star that was touched is called «' + by(v, other).aria + '»');
        if (v.say.gn !== C.VOICE.again || v.say.es.indexOf('Ahí está ' + called + '. ') !== 0 || litOf(v) !== had.join() || v.stars.some((x) => x.hint)) bad(where, 'a miss: «' + v.say.gn + '» «' + v.say.es + '», alight ' + litOf(v));
        if (v.ask.a + v.ask.b + v.ask.c !== full || C.fold(v.ask.b) !== C.fold(word) || v.ask.es !== a.ask.es) bad(where, 'after a miss it writes «' + v.ask.a + '|' + v.ask.b + '|' + v.ask.c + '» «' + v.ask.es + '»');
        said = []; run(2600); v = b.draw();
        if (on && said[said.length - 1] !== a.ask.key) bad(where, 'after a miss it says ' + list(said));
        now += 1000; by(v, other).pick(); v = b.draw();
        if (v.stars.filter((x) => x.hint).length !== 1 || !by(v, a.part).hint) bad(where, 'after two misses rings ' + list(v.stars.filter((x) => x.hint).map((x) => x.aria)));
        run(2600); v = b.draw();
      }
      /* its own star, or the part drawn there */
      said = []; now += 1000; if (i % 2) by(v, a.part).pick(); else v.tap[a.part](); v = b.draw();
      const have = i < 5 ? PARTS.filter((x) => row.slice(0, i + 1).indexOf(x) >= 0) : PARTS;
      if (!b.c.state.right || litOf(v) !== have.join()) bad(where, '«' + full + '» found: ' + litOf(v) + ' alight, not ' + have.join());
      if (!v.tag.on || v.tag.gn !== word || v.ask.a !== word || v.ask.es !== a.word.es || v.say.gn !== C.VOICE.good) bad(where, '«' + full + '» found, it writes «' + v.tag.gn + '», «' + v.ask.a + '» «' + v.ask.es + '»');
      /* …beside its star, over it or under it (one alight reaches 18 px over its middle, and 15 under it) */
      const mid = OFF[1] + AT[a.part][1] * K, edge = parseFloat(v.tag.y);
      if (v.tag.up === 'none' ? edge < mid + 15 : v.tag.up !== 'translateY(-100%)' || edge > mid - 18) bad(where, '«' + word + '» lies over its star');
      if (on && said.join() !== W(word)) bad(where, 'found, it says ' + list(said));
      if (crossOf(v) !== Math.max(0, i - 4)) bad(where, '«' + full + '» found, the Cross has ' + crossOf(v) + ' alight, not ' + Math.max(0, i - 4));
      if (popping(v) !== a.part || v.scene.aria !== skyOf(i + 1, i > 4, Math.max(0, i - 4))) bad(where, '«' + full + '» found, the star of the ' + (popping(v) || 'nothing') + ' jumps, and a screen reader is told «' + v.scene.aria + '»');
      if (v.announce !== '¡Muy bien! ' + cap(a.word.es) + '.' + (i > 4 ? ' Se enciende una estrella de la Cruz del Sur.' : '')) bad(where, 'found, a screen reader is told «' + v.announce + '»');
      if (by(v, a.part).aria.indexOf('Estrella: ' + a.word.es + ', ' + C.norm(word)) !== 0) bad(where, 'the star that was found is called «' + by(v, a.part).aria + '»');
      if (moving(v) !== (i < 5 ? '' : a.part) || (i > 4 && v.move[a.part].indexOf(MOVES[a.part] + ' ') !== 0)) bad(where, '«' + full + '» found, ' + (moving(v) || 'nothing') + ' moves');
      /* a tap more, on any star, does nothing */
      by(v, other).pick(); if (b.c.state.wrong.length > 2 || !b.c.state.right) bad(where, 'a tap after the answer counts');
      done++;
      if (i !== 4) { run(3000); return; }
      /* the fifth found: the sixth lights by itself, and the bird wakes */
      said = []; run(2100); v = b.draw();
      if (!v.playing || !by(v, P.last) || litOf(v) !== PARTS.join() || v.bird.edge !== '#FFE7A3' || !v.tag.on || v.tag.gn !== s.data.stars.find((x) => x.part === P.last).word) bad(where, 'five found, the sky has ' + litOf(v) + ' alight, and «' + v.tag.gn + '»');
      if (popping(v) !== P.last || v.scene.aria !== skyOf(6, false, 0) || v.say.es !== '¡Ya están todas sus estrellas!') bad(where, 'the last star lights with the ' + (popping(v) || 'nothing') + ' jumping, «' + v.say.es + '», and a screen reader is told «' + v.scene.aria + '»');
      by(v, P.last).pick(); if (b.c.state.q !== 4 || b.c.state.wrong.length) bad(where, 'a tap as the bird wakes counts');
      run(1400); v = b.draw();
      if (v.bird.all === 'none' || v.bird.edge !== '#2A1B3D' || v.bird.ghostO !== 0) bad(where, 'five found, the bird does not wake');
      if (said.length) bad(where, 'as the bird wakes it says ' + list(said));
      run(1700);
    });
    /* the end */
    let v = b.draw();
    const END = C.GAME_END.stars, LOOK = 'Se ve entero ' + window.__tpSky.nanduguasu.when.split(':')[0] + '.';
    if (!v.finished || v.stars.length !== 6 || v.starsO !== 0 || v.starsV !== 'hidden' || crossOf(v) !== 4) bad(where, 'it does not end, or its Cross has ' + crossOf(v) + ' stars alight');
    if (v.doneLine.indexOf(' de ' + n + ' a la primera.') < 0 && v.doneLine.indexOf('Te salieron las ' + n + '. ') !== 0) bad(where, 'its end card says «' + v.doneLine + '»');
    if (v.scene.aria !== skyOf(6, true, 4)) bad(where, 'at the end a screen reader is told «' + v.scene.aria + '»');
    if (!v.well || v.bye.on || v.bird.hold !== 'none' || v.praise.indexOf('Iporãite! ') !== 0 || v.announce !== v.doneLine) bad(where, 'as it ends, it says «' + v.bye.gn + '» already, or a screen reader is told «' + v.praise + '|' + v.announce + '»');
    said = []; run(1500); v = b.draw();
    const down = (x) => /^rotate\(1\d\ddeg\)$/.test(x.bird.dip) && x.water.h > 0 && /^scaleY/.test(x.water.low), up = (x) => x.bird.dip === 'none' && x.water.low === 'none';
    if (!down(v) || v.bird.hold !== 'none') bad(where, 'the rhea does not bend to the water: ' + v.bird.dip + ', ' + v.bird.hold);
    if (v.bye.on) bad(where, 'the legend is told before the rhea has bent down');
    /* the first line as long as its beak is in the water, the second as the Cross pulls its head up */
    run(1300); v = b.draw();
    if (!down(v)) bad(where, 'the first line comes with its head up');
    if (!v.bye.on || v.bye.gn !== END.first.gn || v.doneLine !== END.first.es || v.readGn !== END.first.gn || v.readEs !== ' ' + END.first.es || v.bye.credit || v.look.on || v.well || v.announce || v.praise) bad(where, 'as the rhea drinks it says «' + v.bye.gn + '» «' + v.doneLine + '», and a screen reader is told «' + v.announce + v.readGn + v.readEs + '»');
    if (said.filter((x) => x === W(END.first.gn)).length !== (on ? 1 : 0)) bad(where, 'as the rhea drinks it plays ' + list(said));
    if (!on) { run(4800); v = b.draw(); if (v.bye.gn !== END.first.gn || !down(v)) bad(where, 'the first line, only written, is gone within five seconds'); }
    run(4000); v = b.draw();
    if (!up(v) || v.bird.hold.indexOf('tp-hold ') !== 0) bad(where, 'the Cross does not hold its head: ' + v.bird.dip + ', ' + v.bird.hold);
    if (!v.bye.on || v.bye.gn !== END.gn || v.doneLine !== END.es || v.readGn !== END.gn || v.announce || v.praise) bad(where, 'at the end it says «' + v.bye.gn + '» «' + v.doneLine + '», and a screen reader is told «' + v.announce + v.readGn + '»');
    if (v.well || !s.data.credit || v.bye.credit !== s.data.credit || v.readEs !== ' ' + END.es + ' ' + s.data.credit + ' ' + LOOK) bad(where, 'the end does not say who tells the legend: «' + v.bye.credit + '», a screen reader «' + v.readEs + '»');
    if (!v.look.on || v.look.es !== LOOK) bad(where, 'the end does not say when the rhea can be seen: «' + v.look.es + '»');
    if (said.filter((x) => x === W(END.gn)).length !== (on ? 1 : 0)) bad(where, 'at the end it plays ' + list(said));
    v.done(E);
    if (ended.join() !== 'stars') bad(where, '«Jaha!» ends ' + list(ended));
    b.close();
  }
})));
nights.forEach((s) => {
  const many = Object.keys(orders).filter((x) => x.indexOf(s.id) === 0).length;
  if (many < 30) bad(s.id, 'only ' + many + ' orders over ' + PLAYS + ' plays');
  if (Object.keys(lastOnes).filter((x) => x.indexOf(s.id) === 0).length !== 6) bad(s.id, 'the star that lights by itself was, over ' + PLAYS + ' plays, only ' + list(Object.keys(lastOnes)));
});
/* tapped before it was heard, the question is said, and nothing is answered; Back in the middle, and once the last
   answer is in, which keeps the star */
{
  window.__tpSalt = '';
  const b = open(nights[0].id, 'L2'), v = b.draw(), P = b.c.plan();
  run(100); now += 700; v.tap[P.asks[1].part](); run(50);
  if (said.join() !== P.asks[0].ask.key || b.c.state.wrong.length) bad('stars', 'a tap before the question says ' + list(said) + ', and counts ' + b.c.state.wrong.length + ' misses');
  b.c.leave(); if (ended.join() !== 'go Tonight') bad('stars', 'Back in the middle ends ' + list(ended));
  b.c.state = Object.assign({}, b.c.state, { q: P.asks.length - 1, right: true, awake: true }); b.draw(); ended = []; b.c.leave();
  if (ended.join() !== 'stars') bad('stars', 'Back once the last answer is in ends ' + list(ended));
  b.close();
}
/* beside an engine from before the game, the board opens empty and does not break */
{
  const b = open(nights[0].id, 'L2'), plan = C.starsPlan;
  C.starsPlan = undefined; b.c.made = null;
  try { if (!b.c.renderVals().finished) bad('stars', 'beside an older engine it asks something'); } catch (e) { bad('stars', 'beside an older engine: ' + e.message); }
  C.starsPlan = plan; b.close();
}

window.__tpVoiced = shipped;
console.log(nights.length + ' night of stars: ' + done + ' parts found on ' + TRACKS.length + ' tracks');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

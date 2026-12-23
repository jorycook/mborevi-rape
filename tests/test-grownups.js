/* «Para grandes» and what it opens: any written unit on the path, the child's grade changed, and how the child is
   doing. On the engine's own handlers and on the boards' values, for every grade, on every track.
   - A unit opened by a grown-up (openUnit), lit or not: the path shows it with each of its nights and its big star
     open, in any order; the tapir walks to its first step not done and the unit stays on the path night after night;
     its big star goes to Shine and back to the unit, lit; «Volver al camino» and Back go to the child's own night,
     where it was; the steps back (C.depth) do not change while he walks. A unit not written yet does not open. It is
     not kept on the device: the app opens on the child's own night again.
   - A unit's big star lit before its nights: with every star of the grade lit its figure shines, but the grade is not
     over until those nights are played: Shine says how many are left and leads to them, the sky stays on the grade,
     and the unit's line on the grown-ups' screen counts them.
   - The grade changed («Cambiar de grado»): the child's own grade and the one in play, back on the grown-ups' screen,
     with everything played kept; the grade picked at first is the child's own, not one played meanwhile; the grade's
     and the language's screens have their back button go there too.
   - The report: an ability's bar counts the games the grade has on this track, all its written nights, never more
     played than there are; an ability with no game there has no bar and is named; each unit says how far it is, and
     what in it is to be done with a grown-up (3.º grado's unit 1: the scissors and the fire). Beside an engine that
     cannot open a unit (one kept from before), the units are a list to read: no button, and no line to tap one.
   - «Palabras para practicar»: the latest unit first and in it its latest night; each word of the nights played once,
     and what each thing is used for; the lines said between two whole and in their order, each with whose it is (the
     grown-up's, with the part to play, or the child's), a talk once; the speaker of a line lights that line alone.
   - «LO JUGADO»: kept on this device; or that this browser cannot; or, over a record that a newer version of the app
     wrote, that it is left alone and nothing is kept.
   - The words to go over (missed at the first try, and not right since): counted on the grown-ups' screen, with the
     latest three, and before all others on «Palabras para practicar», the grade in play first; none, no line
     and no list; beside an engine that keeps none, neither.
   Usage: node tests/test-grownups.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const STORE = {};
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} }; global.navigator = {};
window.localStorage = { getItem: (k) => (k in STORE ? STORE[k] : null), setItem: (k, v) => { STORE[k] = String(v); }, removeItem: (k) => { delete STORE[k]; } };
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const load = (name) => new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(fs.readFileSync('project/' + name + '.dc.html', 'utf8'))[1] + '\nreturn Component;')();
const Board = { Main: load('Main'), Shine: load('Shine'), Sky: load('Sky'), Grade: load('Grade'), Home: load('Home'), Grownups: load('Grownups'), Words: load('Words') };
const problems = [];
const check = (what, ok, got) => { if (!ok && problems.length < 100) problems.push(what + (got === undefined ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)))); };
let now = 1e12, checked = 0;
Date.now = () => now;
global.setTimeout = () => 0; global.clearTimeout = () => {};
const E = { preventDefault() {} };
const TRACKS = ['L1', 'L2', 'BI'];
/* the app's memory and its handlers, as App.dc.html has them; each act is a tap of its own (a second apart) */
const appOf = (st) => {
  const a = { state: Object.assign(C.fresh(), { started: true, screen: 'Main' }, st) };
  const h = C.handlers(() => a.state, (fn) => { a.state = Object.assign({}, a.state, fn(a.state) || {}); });
  a.act = new Proxy(h, { get: (o, k) => (typeof o[k] === 'function' ? (...x) => { now += 1000; checked++; return o[k](...x); } : o[k]), set: (o, k, v) => { o[k] = v; return true; } });
  a.board = (name) => new Board[name]({ app: C.view(a.state), act: a.act }).renderVals();
  a.path = () => C.path(a.state, a.state.grade);
  a.play = () => { for (let i = 0; i < 9 && a.state.screen === 'Tonight'; i++) a.act.finish(C.view(a.state).game); };
  return a;
};
const nightsOf = (g, n) => C.sessions(g).filter((s) => s.unit === n);
const unitLit = (st, g, n) => { const b = nightsOf(g, n).find((s) => s.kind === 'check'); return !!(b && (st.checks || {})[b.id]); };
const written = (g) => C.units(g).map((u) => u.n).filter((n) => { const all = nightsOf(g, n); return all.length && all.every((s) => s.ready); });

/* ---------- a unit opened, played in any order ---------- */
for (const g of C.ORDER()) {
  const units = written(g);
  if (!units.length) continue;
  for (const track of TRACKS) {
    const n = units[units.length - 1];
    const steps = nightsOf(g, n), nights = steps.filter((s) => s.kind === 'night'), big = steps.find((s) => s.kind === 'check');
    const where = g + ' ' + track + ' unit ' + n;
    const a = appOf({ grade: g, home: g, track });
    const mine = C.next(a.state, g).id;
    a.act.go('Grownups');
    a.act.openUnit(n);
    check(where + ': opens on the path', a.state.screen === 'Main' && a.path().unit.n === n && (units.length < 2 || a.path().opened), { screen: a.state.screen, unit: a.path().unit.n });
    if (units.length < 2) continue; // the grade's only unit is tonight's own
    check(where + ': tonight\'s step is its first', C.view(a.state).step.id === steps[0].id, C.view(a.state).step.id);
    check(where + ': one step back from the path', C.depth(a.state) === 1 && C.up(a.state) === 'Main', C.depth(a.state));
    let m = a.board('Main');
    const stops = () => m.stops.filter((s) => s.open && s.off === 'false').map((s) => s.aria);
    check(where + ': each of its nights and its big star can be played', stops().length >= steps.length && steps.every((s, k) => m.stops.some((x) => x.off === 'false' && (s.kind === 'check' ? /grande/i.test(x.aria) : x.aria.indexOf('Noche ' + (k + 1)) === 0))), stops());
    check(where + ': its card leads back to the child\'s own path', m.card.home.on && m.card.home.btnEs === 'Volver al camino', m.card.home);
    /* the last night first, then the others, then the big star */
    const order = nights.slice().reverse();
    order.forEach((s, k) => {
      a.act.open(s.id);
      check(where + ': ' + s.id + ' opens, and the unit stays open', a.state.screen === 'Tonight' && a.state.cur === s.id && a.state.opened === true && a.state.view === n, a.state.screen);
      a.play();
      const left = steps.find((x) => !C.complete(a.state, x));
      check(where + ': after ' + s.id + ' he walks to the unit\'s first step not done', a.state.screen === 'Main' && a.state.walk && a.state.walk.from === s.id && a.state.walk.to === left.id && a.path().unit.n === n, a.state.walk);
      const deep = C.depth(a.state);
      a.act.walked();
      check(where + ': the steps back do not change while he walks', deep === 1 && C.depth(a.state) === 1, [deep, C.depth(a.state)]);
      check(where + ': the unit is still open after ' + (k + 1) + ' of ' + nights.length + ' nights', a.path().opened && C.view(a.state).step.id === left.id, C.view(a.state).step.id);
    });
    a.act.open(big.id);
    a.act.checked(5, 5);
    check(where + ': its big star goes to Shine, with nowhere to walk', a.state.screen === 'Shine' && !a.state.walk && a.state.view === n, a.state.walk);
    a.act.go('Main');
    m = a.board('Main');
    check(where + ': done, the path shows it lit and leads back', a.path().unit.n === n && !a.path().opened && unitLit(a.state, g, n) && m.card.go, { opened: a.path().opened });
    check(where + ': the child\'s own night is where it was', C.next(a.state, g).id === mine, C.next(a.state, g).id);
    a.act.view(null);
    check(where + ': back on the child\'s own path', !a.state.view && !a.state.opened && C.view(a.state).step.id === mine && C.depth(a.state) === 0, C.view(a.state).step.id);
  }
}

/* ---------- the last unit's big star lit before its nights ---------- */
let early = 0;
for (const g of C.ORDER()) {
  const units = written(g), all = C.sessions(g);
  if (units.length < 2 || !all.every((s) => s.ready)) continue;
  for (const track of TRACKS) for (const lone of [false, true]) {
    /* everything else played (lone: and all but one of its nights), then its big star */
    const n = units[units.length - 1], mine = nightsOf(g, n), nights = mine.filter((s) => s.kind === 'night'), big = mine.find((s) => s.kind === 'check');
    const at = all.findIndex((s) => s.id === mine[0].id), where = g + ' ' + track + ', unit ' + n + '\'s big star first' + (lone ? ', one night left' : '');
    const a = appOf(Object.assign(C.sample(g, track, at + (lone ? nights.length - 1 : 0)), { home: g }));
    const left = nights.filter((s) => !C.complete(a.state, s)).length;
    early++;
    a.act.openUnit(n); a.act.open(big.id); a.act.checked(5, 5);
    let v = a.board('Shine');
    check(where + ': the figure shines, and Shine says what is left', v.fig.all && left === (lone ? 1 : nights.length) && v.sub.indexOf('Encendiste todas') > 0 && v.sub.indexOf('Terminaste') < 0
      && v.sub.indexOf(lone ? 'Te queda una noche por jugar.' : 'Te quedan ' + left + ' noches por jugar.') > 0, v.sub);
    check(where + ': its button goes on along the path', v.cta.href === 'Main.dc.html' && v.cta.gn === 'Jaguata!' && !v.soon.on, v.cta.gn + ' ' + v.cta.es);
    v.cta.go(E);
    check(where + ': where its first night left is tonight\'s', a.state.screen === 'Main' && C.view(a.state).step.id === nights[nights.length - left].id, C.view(a.state).step.id);
    a.act.view(null); a.act.go('Sky');
    const sky = a.board('Sky').sel;
    check(where + ': the sky stays on the grade', sky.goAria === 'Jaha! Ir al camino de ' + C.meta(g).label, sky.goAria);
    a.act.go('Grownups');
    const u = a.board('Grownups').units.find((x) => Number(x.n) === n);
    check(where + ': the grown-ups\' screen counts its nights', u.state.replace(/\u00a0/g, ' ') === 'Estrella grande: 3 de 3 · ' + (nights.length - left) + ' de ' + nights.length + ' noches', u.state);
    a.act.go('Main');
    nights.filter((s) => !C.complete(a.state, s)).forEach((s) => { a.act.open(s.id); a.play(); a.act.walked(); });
    const card = a.board('Main').card;
    check(where + ': with them played the path says the grade shines', /omimbi!$/.test(card.title) && !C.next(a.state, g), card.title);
    /* in the grade's own order the last big star ends it */
    const b = appOf(Object.assign(C.sample(g, track, all.length - 1), { home: g }));
    b.act.open(big.id); b.act.checked(5, 5);
    v = b.board('Shine');
    check(where + ': last of all, it ends the grade', v.sub.indexOf('Terminaste ' + C.meta(g).label + '.') > 0 && v.cta.href === 'Sky.dc.html', v.sub);
  }
}
check('a grade with its last star lit early was played', early > 0, early);

/* ---------- put down before it is done; not written; not kept; a language or grade changed meanwhile ---------- */
{
  const a = appOf({ grade: 'g1', home: 'g1', track: 'L2' });
  a.act.openUnit(5); a.act.open('g1u05n2'); a.play(); a.act.walked();
  a.act.back();
  check('Back on an opened unit: tonight\'s own', !a.state.view && !a.state.opened && C.view(a.state).step.id === 'g1u01n1', C.view(a.state).step.id);
  check('…with what was played there kept', C.complete(a.state, C.session('g1u05n2')));
  a.act.openUnit(5);
  check('opened again: on its first night not done', C.view(a.state).step.id === 'g1u05n1' && a.path().opened);
  a.act.open('g1u05n2');
  check('a night done there is played again, and Back comes back to the unit', a.state.screen === 'Tonight' && a.state.opened === true);
  a.act.back();
  check('…on the path of that unit', a.state.screen === 'Main' && a.path().unit.n === 5 && a.path().opened);
  a.act.view(null);
  a.act.openUnit(5); a.act.open('g1u05c'); a.act.checked(1, 5); a.act.go('Main');
  check('its big star first: lit, and its nights still open', unitLit(a.state, 'g1', 5) && a.path().opened && C.view(a.state).step.id === 'g1u05n1', C.view(a.state).step.id);
  /* never kept on the device */
  window.__tpSite = { key: 'test' };
  C.restore(); C.store(a.state);
  check('the device keeps what was played, not the unit a grown-up opened', !/opened|"view"/.test(STORE.test || '') && /mbo'ehao/.test(STORE.test || ''), String(STORE.test).slice(0, 200));
  const again = C.restore();
  check('…and the app opens on the child\'s own night', again && !again.view && !again.opened && C.view(again).step.id === 'g1u01n1', again && again.view);
  /* what a newer version of the app kept there: left as it is, and the grown-ups' screen says so, and nothing else */
  const lines = () => { const k = a.board('Grownups').kept; return ['can', 'cannot', 'newer'].filter((x) => k[x]).join(); };
  check('LO JUGADO says that it is kept here', lines() === 'can' && C.keeps(), lines());
  STORE.test = JSON.stringify({ v: 99, started: true, players: [1, 2] });
  const newer = STORE.test;
  check('over a newer version\'s record it says that nothing is kept', lines() === 'newer' && !C.keeps(), lines());
  C.store(a.state);
  check('…and that record is left as it is', STORE.test === newer, STORE.test);
  check('…and the app opens on nothing it could read', !C.restore());
  delete STORE.test;
  C.restore(); C.store(a.state);
  check('…once it is gone the progress is kept again', lines() === 'can' && C.keeps() && /mbo'ehao/.test(STORE.test || ''), lines());
  delete window.__tpSite;
  /* another grade, another language: put down */
  const b = appOf({ grade: 'g1', home: 'g1', track: 'L2' });
  b.act.openUnit(4); b.act.go('Sky'); b.act.grade('pre');
  check('a grade picked on the sky puts it down', !b.state.opened && !b.state.view && b.state.grade === 'pre' && b.state.home === 'g1');
  b.act.openUnit(2);
  check('a unit of a grade visited opens in that grade', b.state.grade === 'pre' && b.path().unit.n === 2 && b.path().opened);
  for (const n of [0, 9, 99, null, undefined]) {
    const c = appOf({ grade: 'pre', home: 'pre', track: 'L2' }), was = JSON.stringify(c.state);
    c.act.openUnit(n);
    check('unit ' + n + ' of Preescolar does not open', JSON.stringify(c.state) === was);
  }
  for (const g of C.ORDER()) C.units(g).filter((u) => written(g).indexOf(u.n) < 0).forEach((u) => {
    const c = appOf({ grade: g, home: g, track: 'L2' }), was = JSON.stringify(c.state);
    c.act.openUnit(u.n);
    check(g + ' unit ' + u.n + ', not written yet, does not open', JSON.stringify(c.state) === was);
  });
}

/* ---------- the grade changed ---------- */
{
  const a = appOf(Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' }));
  const had = JSON.stringify(a.state.done);
  a.act.go('Grownups');
  a.board('Grownups').toGrade(E);
  check('«Cambiar de grado» opens the grades', a.state.screen === 'Grade' && a.state.from === 'Grownups' && C.up(a.state) === 'Grownups' && C.depth(a.state) === 2, { up: C.up(a.state), depth: C.depth(a.state) });
  let v = a.board('Grade');
  check('…whose back button goes back there', v.back.href === 'Grownups.dc.html' && /queda guardado/.test(v.note), v.note);
  v.back.go(E);
  check('…', a.state.screen === 'Grownups' && a.state.grade === 'g1' && !a.state.from, a.state.screen);
  a.act.go('Grade', 'Grownups');
  a.act.startGrade('g2');
  check('a grade picked there: the child\'s own, back on the grown-ups\' screen', a.state.screen === 'Grownups' && a.state.grade === 'g2' && a.state.home === 'g2' && a.state.track === 'L2' && !a.state.from, a.state.screen);
  check('…with everything played kept', JSON.stringify(a.state.done) === had);
  a.act.go('Main');
  check('…and the path is the new grade\'s', C.view(a.state).step.id === 'g2u01n1', C.view(a.state).step.id);
  a.act.go('Grownups'); a.act.go('Grade', 'Grownups'); a.act.startGrade('g1'); a.act.go('Main');
  check('back to the first grade: where it was', C.view(a.state).step.id === 'g1u02n2', C.view(a.state).step.id);
  /* the child's own grade is the one picked at first, whatever grade is in play: a grade played meanwhile, or a unit of
     another one reopened */
  const picked = (x) => [].concat(...x.board('Grade').groups.map((y) => y.items)).filter((i) => i.pressed === 'true').map((i) => i.code).join();
  const up = appOf({ grade: 'g3', home: 'g3', track: 'L2' });
  up.act.grade('g2'); up.act.go('Grownups'); up.board('Grownups').toGrade(E);
  check('a 3.º grado child playing 2.º: «Cambiar de grado» has 3.º grado picked', up.state.grade === 'g2' && picked(up) === 'g3', picked(up));
  up.board('Grade').next(E);
  check('…and «Jaha!» as it is leaves the child\'s own grade', up.state.home === 'g3' && up.state.grade === 'g3', up.state.home);
  check('a 1.º grado child in 1.º: 1.º grado', (() => { a.act.go('Grade', 'Grownups'); const p = picked(a); a.act.back(); a.act.go('Main'); return p; })() === 'g1');
  /* while starting, the same screen goes on to the language */
  const b = appOf(Object.assign(C.fresh(), { screen: 'Welcome', started: false }));
  b.act.go('Grade');
  v = b.board('Grade');
  check('while starting, the grades go back to the Moon', v.back.href === 'Welcome.dc.html' && !/guardado/.test(v.note), v.back);
  b.act.startGrade('g1');
  check('…and on to the language', b.state.screen === 'Home' && b.state.home === 'g1');
  /* the language: nothing picked the first time, and «Jaha!» waits */
  let h = new Board.Home({ app: C.view(b.state), act: b.act });
  v = h.renderVals();
  check('no language is picked for the family', v.options.every((o) => o.checked === 'false') && v.nextOff === 'true' && /Elegí/.test(v.nextEs), v.nextEs);
  v.next(E);
  check('…and «Jaha!» waits for one', b.state.screen === 'Home' && !b.state.track, b.state.screen);
  v.options[0].pick(); v = h.renderVals();
  check('…then goes on', v.nextOff === 'false' && v.options[0].checked === 'true' && v.options.filter((o) => o.checked === 'true').length === 1);
  v.next(E);
  check('…with the one picked', b.state.track === 'L1' && b.state.screen === 'Ready', b.state.track);
  h = new Board.Home({ app: C.view(Object.assign({}, b.state, { screen: 'Home', from: 'Grownups' })), act: b.act });
  check('from the grown-ups\' screen the family\'s own is picked', h.renderVals().options[0].checked === 'true' && h.renderVals().nextOff === 'false');
  check('on its own the board has «Más castellano» picked', new Board.Home({}).renderVals().options[1].checked === 'true');
}

/* ---------- the report ---------- */
for (const g of C.ORDER()) {
  for (const track of TRACKS) {
    const all = C.sessions(g).filter((s) => s.ready);
    for (const upto of [0, 1, 5, all.length]) {
      const st = Object.assign(C.sample(g, track, Math.min(upto, all.length)), { home: g });
      const opened = [];
      const v = new Board.Grownups({ app: C.view(st), act: { openUnit: (n) => opened.push(n), go() {}, save() {} } }).renderVals();
      const where = g + ' ' + track + ' after ' + upto + ' steps';
      checked++;
      const nights = C.sessions(g).filter((s) => s.kind === 'night' && s.ready);
      const has = {};
      nights.forEach((s) => C.gamesFor(s, track, (st.done || {})[s.id] || {}).forEach((k) => { const a = C.skillOf(k, s, track, (st.done || {})[s.id] || {}); has[a] = (has[a] || 0) + 1; }));
      const ABLE = ['ahendu', "añe'ẽ", "amoñe'ẽ", 'ahai'];
      check(where + ': a bar for each ability the grade plays, over all its games', v.skills.map((x) => x.gn + ' ' + x.n.split(' de ')[1]).join() === ABLE.filter((k) => has[k]).map((k) => C.SKILLS[k].gn + ' ' + has[k]).join(), v.skills.map((x) => x.gn + ' ' + x.n));
      check(where + ': no ability with more played than there are', v.skills.every((x) => { const [n, of] = x.n.split(' de ').map(Number); return n <= of && of > 0 && x.w === Math.round(n / of * 100) + '%'; }), v.skills.map((x) => x.n));
      if (upto === all.length && all.length) check(where + ': all played, every bar is full', v.skills.every((x) => x.w === '100%'), v.skills.map((x) => x.n));
      const names = { ahendu: 'escuchar', "añe'ẽ": 'hablar', "amoñe'ẽ": 'leer', ahai: 'escribir' };
      const lacks = nights.length ? ABLE.filter((k) => !has[k]) : [];
      check(where + ': the abilities with no game there are named', v.hasOff === !!lacks.length && lacks.every((k) => v.off.toLowerCase().indexOf(names[k]) >= 0) && ABLE.filter((k) => has[k]).every((k) => v.off.toLowerCase().indexOf(names[k]) < 0), v.off);
      check(where + ': every unit of the grade is listed', v.units.length === C.units(g).length && v.units.every((u) => u.can === (written(g).indexOf(Number(u.n)) >= 0) && u.soon === !u.can));
      v.units.forEach((u) => {
        const lit = unitLit(st, g, Number(u.n)), mine = nightsOf(g, Number(u.n));
        const got = ((st.checks || {})[(mine.find((s) => s.kind === 'check') || {}).id] || {}).stars;
        const done = mine.filter((s) => s.kind === 'night' && C.complete(st, s)).length;
        const next = C.next(st, g);
        const want = lit ? 'Estrella grande: ' + got + ' de 3' : next && next.unit === Number(u.n) && u.can ? (done ? 'Va por acá: ' + done + ' de ' : 'Le toca esta') : done ? done + ' de ' : 'Sin jugar todavía';
        if (u.can) check(where + ': unit ' + u.n + ' says how far it is', u.state.indexOf(want) === 0 && u.aria.indexOf(u.state) > 0, u.state + ', not ' + want);
        const care = (u.can && C.unit(g, Number(u.n)).care) || '';
        check(where + ': unit ' + u.n + ' says what is done with a grown-up', u.care === care && u.hasCare === !!care && (!care || u.aria.indexOf(care) > 0), u.care + ', not ' + care);
      });
      v.units.filter((u) => u.can).forEach((u) => u.open());
      check(where + ': each written unit opens', opened.join() === written(g).join(), opened.join());
    }
  }
}
/* the unit with scissors and a fire in it says so, and the one whose tale is won by a trick asks to talk about it */
const units3 = new Board.Grownups({ app: C.view(Object.assign(C.fresh(), { grade: 'g3', home: 'g3' })), act: {} }).renderVals().units;
check('3.º grado\'s unit 1 says who is there for its scissors and its fire, unit 2 asks to talk about the race\'s trick, and no other unit says anything',
  /tijera.*fuego.*persona grande/.test(units3[0].care) && /carrera.*trampa.*conversen/.test(units3[1].care) && units3.slice(2).every((u) => !u.hasCare), units3.map((u) => u.care));
/* an engine from before a unit could be opened: the units to read */
{
  const app = C.view(Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' }));
  const old = new Board.Grownups({ app, act: { go() {}, save() {} } }).renderVals(), now2 = new Board.Grownups({ app, act: { openUnit() {}, go() {}, save() {} } }).renderVals();
  check('beside an engine that cannot open a unit, no unit is a button and no line says to tap one', !old.canOpen && old.units.every((u) => u.off === 'true' && u.arrow === 0 && !/Abrir/.test(u.aria)), old.units[0].aria);
  check('…and beside this one each written unit is', now2.canOpen && now2.units.every((u) => u.off === 'false' && u.arrow === 1 && (!u.can || /Abrir en el camino$/.test(u.aria))), now2.units[0].aria);
}
check('Preescolar says it is all by ear', /es todo oral/.test(new Board.Grownups({ app: C.view(C.sample('pre', 'L1', 2)), act: {} }).renderVals().off));

/* ---------- «Palabras para practicar» ---------- */
{
  const WHOSE = { mborevi: /^Vos, de Mborevi'i$/, "mbo'ehára": /^Vos, de maestra$/, 'irũ': /^Vos, de amiga$/ };
  let talks = 0;
  const ready = (g) => C.sessions(g).filter((s) => s.ready);
  /* the steps played in each grade, the one in play first and then the others from the highest */
  const PLAYED = [].concat(...C.ORDER().filter((g) => written(g).length).map((g) => [0, 1, 6, ready(g).length].map((n) => [[g, Math.min(n, ready(g).length)]])));
  PLAYED.push([['g2', ready('g2').length], ['g3', ready('g3').length], ['g1', 9], ['pre', ready('pre').length]]);
  for (const grades of PLAYED) {
    const g = grades[0][0];
    const st = Object.assign(C.sample(g, 'L2', grades[0][1]), { home: g });
    grades.slice(1).forEach(([x, n]) => Object.assign(st.done, C.sample(x, 'L2', n).done));
    const v = new Board.Words({ app: C.view(st), act: { go() {} } }).renderVals();
    const where = 'the words after ' + grades.map(([x, n]) => n + ' steps of ' + x).join(', ');
    const nights = [].concat(...grades.map(([x, n]) => ready(x).slice(0, n).filter((s) => s.kind === 'night').reverse()));
    const rows = [].concat(...v.groups.map((x) => x.items));
    checked++;
    check(where + ': «empty» only when nothing is played', v.empty === !nights.length && (nights.length > 0) === (rows.length > 0));
    const units = [...new Set(nights.map((s) => (C.meta(s.grade).label + ' · unidad ' + s.unit).toUpperCase()))];
    check(where + ': the latest unit first', v.groups.map((x) => x.kicker).join() === units.join(), v.groups.map((x) => x.kicker));
    /* what the nights hold, in the order the list must have: each word once, each talk once */
    const words = new Set(), told = new Set(), want = [];
    const word = (gn, es) => { if (!words.has(C.fold(gn))) { words.add(C.fold(gn)); want.push([C.norm(gn), es, '', false]); } };
    nights.forEach((s) => {
      (s.data.words || []).forEach((w) => { word(w.gn, w.es); if (w.use) word(w.use.full, w.use.fullEs); });
      const say = s.data.say || [];
      if (!say.some((l) => l.who) || !say.some((l) => !l.who)) { say.forEach((l) => word(l.gn, l.es)); return; }
      const text = say.map((l) => C.fold(l.gn)).join('|');
      if (told.has(text)) return;
      told.add(text); talks++;
      say.forEach((l, i) => want.push([C.norm(l.gn), l.es, l.who || 'child', i === 0]));
    });
    const got = rows.map((r) => [r.gn, r.es, r.role, r.head]);
    const same = got.length === want.length && want.every((w, i) => got[i][0] === w[0] && got[i][1] === w[1] && got[i][3] === w[3]
      && (w[2] === '' ? got[i][2] === '' : w[2] === 'child' ? got[i][2] === 'Tu hija o hijo' : !!WHOSE[w[2]] && WHOSE[w[2]].test(got[i][2])));
    const at = same ? 0 : want.findIndex((w, i) => !got[i] || got[i][0] !== w[0] || got[i][3] !== w[3] || (w[2] === '') !== (got[i][2] === ''));
    check(where + ': every word once, the latest night first, and each talk whole, with whose each line is', same, { at, got: got[at], want: want[at], rows: got.length, of: want.length });
  }
  check('the talks of the nights are listed', talks > 20, talks);
  /* a line said twice in a song: its speaker lights its own row, not the other */
  const st = Object.assign(C.sample('g2', 'L2', C.sessions('g2').length), { home: 'g2' });
  const c = new Board.Words({ app: C.view(st), act: { go() {} } });
  const lines = () => c.renderVals().groups[0].items.filter((i) => i.gn === 'Mbyja, mbyja, emimbi!');
  check('the song\'s refrain is there twice', lines().length === 2, lines().length);
  if (lines().length > 1) lines()[1].listen();
  c.setState({ said: true });
  check('a line playing lights its own row alone', lines().map((i) => i.bg).join() === '#FFFFFF,#CFE6FF', lines().map((i) => i.bg));
}

/* ---------- the words to go over ---------- */
{
  const a = appOf(Object.assign(C.sample('g1', 'L2', C.sessions('g1').findIndex((s) => s.id === 'g1u05n1')), { home: 'g1', cur: 'g1u04n1' }));
  const see = () => ({ g: a.board('Grownups').again, w: a.board('Words') });
  let v = see();
  check('no word missed: no line and no list of them', !v.g.on && !v.w.again && v.w.parts[0].tips && v.w.parts.length === v.w.groups.length + 1, v.g);
  const words = C.unitWords('g1', 4).concat(C.unitWords('g1', 3)).filter((w, i, all) => all.findIndex((x) => C.fold(x.gn) === C.fold(w.gn)) === i).slice(0, 5);
  words.forEach((w) => a.act.tried(w.gn, false));
  v = see();
  const late = words.map((w) => C.norm(w.gn)).reverse();
  check('the grown-ups\' screen counts the words missed and names the latest three', v.g.on && v.g.n === '5' && v.g.words === late.slice(0, 3).join(', ') && v.g.more === '…', v.g);
  check('«Palabras para practicar» has them all first, the latest first, then the tips and the units', v.w.parts[0] === v.w.again && v.w.again.kicker === 'PARA REPASAR' && v.w.parts[1].tips && v.w.parts.slice(2).every((x, i) => x === v.w.groups[i])
    && v.w.again.items.map((i) => i.gn).join() === late.join() && v.w.again.items.every((i) => i.es && i.hasPic), v.w.again && v.w.again.items.map((i) => i.gn));
  /* one word lights its row there alone, not the one in its unit */
  const c = new Board.Words({ app: C.view(a.state), act: a.act });
  c.renderVals().again.items[0].listen(); c.setState({ said: true });
  const lit = c.renderVals();
  check('a word playing there lights its own row alone', lit.again.items.filter((i) => i.bg === '#CFE6FF').length === 1 && !lit.groups.some((x) => x.items.some((i) => i.bg === '#CFE6FF')));
  words.slice(0, 4).forEach((w) => a.act.tried(w.gn, true));
  v = see();
  check('picked right at the first try, a word goes', v.g.n === '1' && v.g.words === late[0] && v.g.more === '' && v.w.again.items.length === 1 && /^La que/.test(v.w.again.es), v.g);
  /* another grade's come after the grade in play's; and the grown-ups' screen speaks of the grade in play */
  a.act.save({ cur: 'preu01n1' }); a.act.tried(C.sessions('pre')[0].data.words[0].gn, false);
  v = see();
  check('another grade\'s words to go over come after', v.w.again.items.map((i) => i.gn).join() === [late[0], C.norm(C.sessions('pre')[0].data.words[0].gn)].join() && v.g.words === late[0], v.w.again.items.map((i) => i.gn));
  /* a word the lessons no longer have is left out; an engine from before keeps none */
  a.act.save({ missed: { g1: ['ndaipóri ko ñe\'ẽ'] } });
  v = see();
  check('a word no lesson has is not listed', !v.g.on && !v.w.again, v.g);
  a.act.save({ missed: { g1: words.map((w) => C.fold(w.gn)) } });
  const keep = C.missedWords;
  C.missedWords = undefined;
  v = see();
  check('beside an engine that keeps none, neither screen speaks of them', !v.g.on && !v.w.again && v.w.parts[0].tips, v.g);
  C.missedWords = keep;
}

console.log(checked + ' taps and reports checked');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

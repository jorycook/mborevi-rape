/* «Para grandes» and what it opens: any written unit on the path, the child's grade changed, and how the child is
   doing. On the engine's own handlers and on the boards' values, for every grade, on every track.
   - A unit opened by a grown-up (openUnit), lit or not: the path shows it with each of its nights and its big star
     open, in any order; the tapir walks to its first step not done and the unit stays on the path night after night;
     its big star goes to Shine and back to the unit, lit; «Volver al camino» goes to the child's own night, where it
     was, and Back leaves the app there, as on any path (C.depth), while he walks too. A unit not written yet does not
     open. It is kept on the device, and the app opens on it again, until «Volver al camino», or all of it is done, or
     another one with something left to play is opened (one all played is gone over, and leads back to it); the units'
     list says so, and which one is open.
   - A unit's big star lit before its nights: with every star of the grade lit its figure shines, but the grade is not
     over until those nights are played: Shine says how many are left and leads to them, the sky stays on the grade,
     and the unit's line on the grown-ups' screen counts them.
   - The grade changed («Cambiar de grado»): the child's own grade and the one in play, back on the grown-ups' screen,
     with everything played kept; the grade picked at first is the child's own, not one played meanwhile; the grade's
     and the language's screens have their back button go there too.
   - The language of home, not asked in Preescolar: its path opens with none, a later grade asks for it before it is put
     in play (from the sky, the path's card or «Cambiar de grado»), and until it is chosen nothing changes: Back, or the
     app opened again, finds the path as it was. Its screen says in one line what each choice does, as the games do it,
     with the abilities played in the grade picked lit, and leaves the MEC's models and the law to the grown-ups'
     screen.
   - The report: the stars, the nights and the big stars there are, never «pasos»; an ability's bar counts the games the
     grade has on this track, all its written nights, never more played than there are; an ability with no game there
     has no bar and is named; a grade with none has no heading for them; the speaking games are said to be counted, not
     heard; each unit says how far it is, and what in it is to be done with a grown-up (3.º grado's unit 1: the scissors
     and the fire). Beside an engine that cannot open a unit (one kept from before), the units are a list to read: no
     button, and no line to tap one. The note of each language says where reading and writing begin, as the games do.
   - «Palabras para practicar»: the unit last played first and in it the night last played, whatever their places in the
     grade, and one played before that was kept, by place, after them; each word of the nights played once, and what
     each thing is used for; the lines said between two whole and in their order, each with whose it is (the grown-up's,
     with the part to play, or the child's), a talk once; the speaker of a line lights that line alone; the tips on
     saying them at the end.
   - «Ver sus palabras»: each written unit's words, all its nights from the first, whether played or not, and how many
     have no voice; none beside an engine that cannot show them.
   - «LO JUGADO»: kept on this device; or that this browser cannot; or, over a record that a newer version of the app
     wrote, that it is left alone and nothing is kept; in a browser's tab on Android, what keeps it there. Where nothing
     is kept, the path has a chip that says so (one with «Voz apagada», when that is so too) and the last start screen a
     line; on the canvas, or beside an engine that cannot tell, neither.
   - Only on the site: that the app works with no connection, where the browser can keep it, here and on the first
     screen (in Safari on an iPhone, its two steps to the home screen in that line's place); and a text about a mistake
     to copy, with the grade, the unit and the version, which says so when the browser does not take it.
   - With another grade in play, the child's own is named on the grown-ups' screen, with its nights and big stars, and on
     the path a second button leads to it while it has nights to play (whoever was sent away while it had none is told
     of the new nights; whoever came through the sky, that it is their grade), not once they are all played.
   - On Android, in a tab: how to have the app on the home screen, and a button that asks the browser for it when the
     browser offers; in a class's window, with a mouse: how to have it large, and a unit's words to print. A unit's
     words name the points of the MEC's program it covers, where MEC.md has them, and the practice list does not.
   - The words to go over (missed at the first try, and not right since): counted on the grown-ups' screen, with the
     latest three, and before all others on «Palabras para practicar», the grade in play first; none, no line
     and no list; beside an engine that keeps none, neither.
   Usage: node tests/test-grownups.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const STORE = {};
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} };
/* (Node has a navigator of its own, which a plain assignment does not replace) */
Object.defineProperty(global, 'navigator', { value: {}, writable: true, configurable: true });
window.localStorage = { getItem: (k) => (k in STORE ? STORE[k] : null), setItem: (k, v) => { STORE[k] = String(v); }, removeItem: (k) => { delete STORE[k]; } };
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const load = (name) => new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(fs.readFileSync('project/' + name + '.dc.html', 'utf8'))[1] + '\nreturn Component;')();
const Board = { Main: load('Main'), Shine: load('Shine'), Sky: load('Sky'), Grade: load('Grade'), Home: load('Home'), Ready: load('Ready'), Welcome: load('Welcome'), Grownups: load('Grownups'), Words: load('Words') };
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
  /* a board as it stands: Shine's star in its place, which its button waits for */
  a.board = (name) => { const b = new Board[name]({ app: C.view(a.state), act: a.act }); if (name === 'Shine') b.setState({ flown: true, landed: true }); return b.renderVals(); };
  a.path = () => C.path(a.state, a.state.grade);
  a.play = () => { for (let i = 0; i < 9 && a.state.screen === 'Tonight'; i++) a.act.finish(C.view(a.state).game); };
  return a;
};
const nightsOf = (g, n) => C.sessions(g).filter((s) => s.unit === n);
const unitLit = (st, g, n) => { const b = nightsOf(g, n).find((s) => s.kind === 'check'); return !!(b && (st.checks || {})[b.id]); };
const written = (g) => C.units(g).map((u) => u.n).filter((n) => { const all = nightsOf(g, n); return all.length && all.every((s) => s.ready); });
/* the conditions of a board's template that a piece of its text stands in, the outermost first */
const within = (name, text) => {
  const html = fs.readFileSync('project/' + name + '.dc.html', 'utf8'), open = [];
  if (html.split(text).length !== 2) return ['«' + text + '» is not there once'];
  html.slice(0, html.indexOf(text)).replace(/<sc-if value="\{\{ ([^}]+) \}\}"|<\/sc-if>/g, (m, v) => { if (v) open.push(v); else open.pop(); });
  return open;
};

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
    check(where + ': Back leaves there, as on any path', C.depth(a.state) === 0 && C.up(a.state) === null, C.depth(a.state));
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
      check(where + ': the steps back do not change while he walks', deep === 0 && C.depth(a.state) === 0, [deep, C.depth(a.state)]);
      check(where + ': the unit is still open after ' + (k + 1) + ' of ' + nights.length + ' nights', a.path().opened && C.view(a.state).step.id === left.id, C.view(a.state).step.id);
    });
    a.act.open(big.id);
    a.act.checked(5, 5);
    check(where + ': its big star goes to Shine, with nowhere to walk', a.state.screen === 'Shine' && !a.state.walk && a.state.view === n, a.state.walk);
    a.act.go('Main');
    m = a.board('Main');
    check(where + ': done, the path shows it lit and leads back', a.path().unit.n === n && !a.path().opened && unitLit(a.state, g, n) && m.card.go, { opened: a.path().opened });
    check(where + ': the child\'s own night is where it was', C.next(a.state, g).id === mine, C.next(a.state, g).id);
    check(where + ': done, Back puts it down, as a unit played again', C.depth(a.state) === 1 && C.up(a.state) === 'Main', C.depth(a.state));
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
    check(where + ': the figure shines, and Shine says what is left', v.fig.all && left === (lone ? 1 : nights.length) && v.sub.indexOf('Encendiste todas') > 0 && v.sub.indexOf('Jugaste todas') < 0
      && v.sub.indexOf(lone ? 'Te queda una noche por jugar.' : 'Te quedan ' + left + ' noches por jugar.') > 0, v.sub);
    check(where + ': its button goes on along the path', v.cta.href === 'Main.dc.html' && v.cta.gn === 'Jaguata!' && !(v.soon.on && /se están escribiendo/.test(v.soon.text)), v.cta.gn + ' ' + v.cta.es);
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
    check(where + ': last of all, it ends the grade', v.sub.indexOf('Jugaste todas sus noches.') > 0 && v.cta.href === 'Sky.dc.html', v.sub);
  }
}
check('a grade with its last star lit early was played', early > 0, early);

/* ---------- put down before it is done; not written; kept; a language or grade changed meanwhile ---------- */
{
  const a = appOf({ grade: 'g1', home: 'g1', track: 'L2' });
  a.act.openUnit(5); a.act.open('g1u05n2'); a.play(); a.act.walked();
  a.act.back();
  check('Back on an opened unit leaves it open (it leaves the app)', a.state.view === 5 && a.path().opened && a.state.held === "g1:Che mbo'ehao", a.state.held);
  a.act.view(null);
  check('«Volver al camino»: tonight\'s own', !a.state.view && !a.state.opened && !a.state.held && C.view(a.state).step.id === 'g1u01n1', C.view(a.state).step.id);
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
  /* kept on the device, by the unit's name, until it is put away (what keeps it, and what an older copy does with it:
     tests/test-players.js) */
  window.__tpSite = { key: 'test' };
  C.restore(); C.store(a.state);
  check('the device keeps what was played, and which unit a grown-up opened', (JSON.parse(STORE.test || '{}')).held === "g1:Che mbo'ehao" && !/"opened"|"view"/.test(STORE.test || '') && /Che mbo'ehao \/ /.test(STORE.test || ''), String(STORE.test).slice(0, 200));
  const again = C.restore();
  check('…and the app opens on it again', again && again.view === 5 && again.opened === true && C.view(again).step.id === 'g1u05n1' && C.depth(again) === 0, again && again.view);
  a.act.view(null);
  C.store(a.state);
  const own = C.restore();
  check('…and on the child\'s own night once it is put away', !/"held"/.test(STORE.test || '') && own && !own.view && !own.opened && C.view(own).step.id === 'g1u01n1', own && own.view);
  /* what a newer version of the app kept there: left as it is, and the grown-ups' screen says so, and nothing else */
  const lines = () => { const k = a.board('Grownups').kept; return ['can', 'cannot', 'newer'].filter((x) => k[x]).join(); };
  check('LO JUGADO says that it is kept here', lines() === 'can' && C.keeps(), lines());
  /* the path's chip (what it says, with the voice as it is or off) and the last start screen's line */
  const chip = (voice) => {
    a.state = Object.assign({}, a.state, { voice: voice !== false });
    const v = a.board('Main'), s = v.sign, k = /^M71 2H([\d.]+)A([\d.]+) \2 0 0 1 \1 ([\d.]+)H([\d.]+)A\2 \2 0 0 1 \4 2Z$/.exec(s.ring);
    a.state = Object.assign({}, a.state, { voice: true });
    /* its ring, as long as the path it is drawn along (138 wide round the pill's 128, and as much higher than it) */
    const r = k ? +k[2] : 0, len = k ? 2 * (k[1] - k[4]) + 2 * Math.PI * r : 0;
    if (s.on) check('the ring of «' + s.aria + '» goes round it', !!k && k[1] - k[4] + 2 * r === 138 && k[3] - 2 === parseFloat(s.h) + 10 && 2 * r === k[3] - 2 && s.len >= len && s.len < len + 1 && v.gate.chip.off === s.len, [s.ring, s.len, s.h]);
    return s.on ? s.rows.map((x) => x.text.replace(/\n/g, ' ')).join(' | ') + ' ## ' + s.aria.split(':')[0] : '';
  };
  const told = () => a.board('Ready').unkept;
  const MUTE = 'Voz apagada ## Voz apagada', LOST = 'No se guarda lo jugado ## No se guarda lo jugado', BOTH = 'Voz apagada | No se guarda ## Voz apagada, y no se guarda lo jugado';
  check('while it is kept, the path has no chip but the voice\'s, and the last start screen no line', chip() === '' && chip(false) === MUTE && !told(), [chip(), chip(false), told()]);
  check('…that line stands where nothing is kept only', within('Ready', 'Lo que se juegue acá no se guarda').join() === 'unkept', within('Ready', 'Lo que se juegue acá no se guarda'));
  /* what keeps it on Android: said in a browser's tab there, not to what the icon opens, nor on another phone */
  const android = () => a.board('Grownups').kept.android;
  const UA = 'Mozilla/5.0 (Linux; Android 12; moto e20) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36';
  check('LO JUGADO says nothing of the icon where nobody said it is Android', !android());
  navigator.userAgent = UA;
  check('in a tab on Android it says that the icon keeps it', android());
  window.matchMedia = (q) => ({ matches: q === '(display-mode: standalone)' });
  check('…and not to who opened it from the icon', !android());
  delete window.matchMedia;
  navigator.userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1';
  check('…nor on an iPhone, which has its own line', !android());
  navigator.userAgent = UA;
  /* with no connection: where the browser has workers, on the site, and only while it can keep something */
  const offline = () => a.board('Grownups').offline;
  /* the first screen: which of its lines show under the key, and how its column (title, key, lines) stands for them */
  const first = () => { const v = a.board('Welcome'); return [v.others && 'grades', v.offline && 'offline', v.ios && 'steps', v.stand.low, v.stand.off, v.stand.air].filter(Boolean).join(' '); };
  const PLAIN = 'grades 40px 15.5px 50.8px', LINE = 'grades offline 30px 23px 0px', STEPS = 'steps 30px 23px 0px';
  check('a browser with no workers is not told that the app works with no connection', !offline() && first() === PLAIN, first());
  navigator.serviceWorker = {};
  check('…and one that has them is', offline() && within('Grownups', 'Después de abrirla una vez con internet').join() === 'offline', within('Grownups', 'Después de abrirla una vez con internet'));
  check('…on the first screen too', first() === LINE && within('Welcome', 'La primera vez baja de&nbsp;1&nbsp;a&nbsp;3&nbsp;megas.').join() === 'offline' && within('Welcome', 'Sigue los grados de la escuela paraguaya.').join() === 'others', first());
  navigator.standalone = false;
  check('in Safari on an iPhone the first screen has the two steps to the home screen in their place', first() === STEPS && within('Welcome', 'y «Agregar a inicio» (o «Agregar a pantalla de inicio»)').join() === 'ios' && offline(), first());
  navigator.standalone = true;
  check('…and not once it is opened from there', first() === LINE, first());
  delete navigator.standalone;
  delete window.__tpSite;
  check('off the site nothing is said of the connection, nor of the icon', !offline() && !android() && first() === PLAIN, first());
  check('…nor that nothing is kept', chip() === '' && chip(false) === MUTE && !told(), [chip(), told()]);
  window.__tpSite = { key: 'test' };
  STORE.test = JSON.stringify({ v: 99, started: true, players: [1, 2] });
  const newer = STORE.test;
  check('over a newer version\'s record it says that nothing is kept', lines() === 'newer' && !C.keeps() && !android(), lines());
  check('…and so do the path and the last start screen', chip() === LOST && chip(false) === BOTH && told(), [chip(), chip(false), told()]);
  check('…and the app opens with no connection all the same', first() === LINE && offline(), first());
  C.store(a.state);
  check('…and that record is left as it is', STORE.test === newer, STORE.test);
  check('…and the app opens on nothing it could read', !C.restore());
  delete STORE.test;
  C.restore(); C.store(a.state);
  check('…once it is gone the progress is kept again', lines() === 'can' && C.keeps() && /mbo'ehao/.test(STORE.test || ''), lines());
  /* a full phone: the first thing that could not be kept is told, and it goes once there is room again */
  const set = window.localStorage.setItem, more = (id) => { a.state = Object.assign({}, a.state, { done: Object.assign({}, a.state.done, { [id]: { meet: 1, ok: 1 } }) }); C.store(a.state); };
  window.localStorage.setItem = () => { throw new Error('full'); };
  check('before anything fails to be kept nothing is said', chip() === '' && !told(), chip());
  more('g1u01n1');
  check('a full phone: the path\'s chip and the last start screen say that nothing is kept', lines() === 'cannot' && chip() === LOST && chip(false) === BOTH && told(), [lines(), chip(), chip(false), told()]);
  check('…and nothing promises that it opens with no connection', first() === PLAIN && !offline(), first());
  window.localStorage.setItem = set;
  more('g1u01n2');
  check('…until there is room again', lines() === 'can' && chip() === '' && !told(), [lines(), chip()]);
  /* an engine from before that cannot tell: the screens are as they were */
  { const was = [C.cannotKeep, C.newerKept]; delete C.cannotKeep; delete C.newerKept;
    check('beside an engine that cannot tell whether it is kept, nothing is said', chip() === '' && chip(false) === MUTE && !told());
    C.cannotKeep = was[0]; C.newerKept = was[1]; }
  delete window.__tpSite; delete navigator.userAgent; delete navigator.serviceWorker;
  /* another grade, another language: put down */
  const b = appOf({ grade: 'g1', home: 'g1', track: 'L2' });
  b.act.openUnit(4); b.act.go('Sky'); b.act.grade('pre');
  check('a grade picked on the sky puts it down', !b.state.opened && !b.state.view && b.state.grade === 'pre' && b.state.home === 'g1');
  b.act.openUnit(2);
  check('a unit of a grade visited opens in that grade', b.state.grade === 'pre' && b.path().unit.n === 2 && b.path().opened);
  for (const n of [0, 9, 99, null, undefined]) {
    const c = appOf({ grade: 'pre', home: 'pre', track: 'L2' }), was = JSON.stringify(c.state);
    c.act.openUnit(n); c.act.words(n);
    check('unit ' + n + ' of Preescolar does not open, nor do its words', JSON.stringify(c.state) === was);
  }
  for (const g of C.ORDER()) C.units(g).filter((u) => written(g).indexOf(u.n) < 0).forEach((u) => {
    const c = appOf({ grade: g, home: g, track: 'L2' }), was = JSON.stringify(c.state);
    c.act.openUnit(u.n); c.act.words(u.n);
    check(g + ' unit ' + u.n + ', not written yet, does not open, nor do its words', JSON.stringify(c.state) === was);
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

/* ---------- Preescolar, and the language of home a later grade asks for ---------- */
{
  /* started today: Preescolar goes from its grade straight to its figure, then to its path */
  const a = appOf(Object.assign(C.fresh(), { screen: 'Welcome', started: false }));
  a.act.go('Grade'); a.act.startGrade('pre');
  check('Preescolar is not asked for the language of home', a.state.screen === 'Ready' && a.state.home === 'pre' && !a.state.track, a.state.screen);
  check('…and its figure goes back to the grades', C.up(a.state) === 'Grade' && C.depth(a.state) === 2, { up: C.up(a.state), depth: C.depth(a.state) });
  for (const g of C.ORDER().filter((x) => x !== 'pre')) {
    const b = appOf(Object.assign(C.fresh(), { screen: 'Grade', started: true }));
    b.act.startGrade(g);
    check(g + ' is, and its figure goes back there', b.state.screen === 'Home' && (b.act.track('BI'), b.state.screen === 'Ready' && C.up(b.state) === 'Home' && C.depth(b.state) === 3), b.state.screen);
  }
  a.act.go('Main');
  check('its path opens with none', C.view(a.state).step.id === 'preu01n1' && !a.state.track, C.view(a.state).step.id);
  a.act.open('preu01n1'); a.act.go('Tonight'); a.play();
  check('…and its night is played', C.view(a.state).step.id === 'preu01n2', [a.state.screen, C.view(a.state).step.id]);
  /* its report: not chosen yet, with the way to choose it; the law and the MEC's models where a grade depends on it */
  let v = a.board('Grownups').speech;
  check('its report says that the language is not chosen yet', !v.on && !v.law && v.title === 'Todavía sin elegir' && /^Preescolar se juega igual/.test(v.note) && v.link === 'Elegir la lengua de casa', v);
  a.act.go('Grownups'); a.act.go('Home', 'Grownups'); a.act.track('L1');
  v = a.board('Grownups').speech;
  check('…and, once chosen there, which', a.state.screen === 'Grownups' && a.state.track === 'L1' && a.state.grade === 'pre' && v.on && !v.law && v.title === 'Más guaraní' && v.link === 'Cambiar la lengua de casa', v);
  /* a later grade, from the sky, from the path's card, and from «Cambiar de grado»: the language first. Back, and the
     app closed there and opened again, leave the path as it was */
  const kid = () => appOf({ grade: 'pre', home: 'pre', track: null, done: C.sample('pre', 'L2', 5).done, checks: C.sample('pre', 'L2', 5).checks });
  for (const from of ['Sky', 'Main', 'Grownups']) {
    const b = kid();
    if (from !== 'Main') b.act.go(from);
    if (from === 'Grownups') b.act.go('Grade', 'Grownups');
    const was = JSON.stringify([b.state.grade, b.state.home, b.state.track, b.state.done, b.state.checks]);
    const same = () => JSON.stringify([b.state.grade, b.state.home, b.state.track, b.state.done, b.state.checks]) === was;
    const pick = () => (from === 'Grownups' ? b.act.startGrade('g1') : b.act.grade('g1'));
    pick();
    check('a later grade picked from ' + from + ' asks for the language first, and nothing has changed yet', b.state.screen === 'Home' && same() && C.up(b.state) === from, { screen: b.state.screen, up: C.up(b.state) });
    /* its screen: none chosen yet, the way back where it was picked, and the grade it goes on to */
    const h = new Board.Home({ app: C.view(b.state), act: b.act });
    let on = h.renderVals();
    check('…its screen waits for a choice, and goes back to ' + from, on.nextOff === 'true' && on.options.every((o) => o.checked === 'false') && on.back.href === from + '.dc.html' && (from === 'Grownups' ? /^Preescolar se juega igual/ : /^Que elija un grande/).test(on.intro) === (from !== 'Grownups'), [on.back.href, on.intro]);
    on.options[2].pick(); on = h.renderVals();
    check('…then says where it goes', on.nextOff === 'false' && on.nextEs === (from === 'Grownups' ? '¡Vamos!' : '¡Vamos a 1.º grado!'), on.nextEs);
    window.__tpSite = { key: 'test' };
    C.restore(); C.store(b.state);
    const again = C.restore();
    check('…closed there, the app opens on the path it had', again && again.screen === 'Main' && again.grade === 'pre' && !again.track && !again.wants && C.view(again).step.id === 'preu02n2', again && [again.screen, again.grade, again.track, C.view(again).step.id]);
    delete STORE.test; delete window.__tpSite;
    b.act.back();
    check('…and Back goes back to ' + from, b.state.screen === from && same() && !b.state.wants, b.state.screen);
    if (from === 'Grownups') b.act.go('Grade', 'Grownups');
    pick(); b.act.track('BI');
    check('…once it is chosen the grade is put in play', b.state.grade === 'g1' && b.state.track === 'BI' && b.state.screen === (from === 'Grownups' ? 'Grownups' : 'Main') && b.state.home === (from === 'Grownups' ? 'g1' : 'pre') && !b.state.wants && !b.state.from, [b.state.screen, b.state.grade, b.state.home]);
    b.act.grade('pre');
    check('…and Preescolar, visited again, is where it was', C.view(b.state).step.id === 'preu02n2' && b.state.track === 'BI', C.view(b.state).step.id);
    b.act.go('Sky'); b.act.grade('g2');
    check('…and no other grade asks again', b.state.screen === 'Main' && b.state.grade === 'g2', b.state.screen);
  }
}

/* the grades: a tap picks one, and its card, which on a short phone is under the big button, comes into view then
   (tools/render/site-checks.js, part 76, measures it). The second tap of a double tap, which may land on another
   grade as the list moves, picks nothing; an engine from before act.tap leaves it to the finger */
{
  let free = true, seen = 0;
  const grades = (v) => [].concat(...v.groups.map((y) => y.items)), on = (x) => grades(x.renderVals()).filter((i) => i.pressed === 'true').map((i) => i.code).join();
  const board = (act) => { const b = new Board.Grade({ app: C.view(C.fresh()), act }); b.setState = (p) => { Object.assign(b.state, p); b.componentDidUpdate(); }; b.renderVals().cardRef({ scrollIntoView: (o) => { if (o && o.block === 'nearest') seen++; } }); return b; };
  const b = board({ tap: () => free }), tap = (x, g) => grades(x.renderVals()).find((i) => i.code === g).pick();
  check('no grade is picked on the first start', on(b) === '' && seen === 0, on(b));
  tap(b, 'g1');
  check('a tap picks one, and its card comes into view', on(b) === 'g1' && seen === 1, on(b) + ' ' + seen);
  free = false; tap(b, 'g4');
  check('…the second tap of a double tap picks no other', on(b) === 'g1' && seen === 1, on(b) + ' ' + seen);
  const old = board({}); tap(old, 'g4');
  check('…and beside an engine without act.tap a tap still picks', on(old) === 'g4', on(old));
}

/* its screen, in every grade: one line for each choice, the abilities the games of the grade train lit, the others not;
   from Preescolar's «Para grandes», 1.º grado's */
{
  const TEXT = { L1: 'Lee y escribe en guaraní desde 1.º grado.', L2: 'En 1.º grado escucha y habla, y empieza a escribir las vocales. Lee desde 2.º.', BI: 'Escucha, habla, lee y escribe desde 1.º grado.' };
  for (const g of C.ORDER().filter((x) => x === 'pre' || written(x).length)) {
    const at = g === 'pre' ? 'g1' : g, a = appOf({ grade: g, home: g, track: 'L2' });
    a.act.go('Grownups'); a.act.go('Home', 'Grownups');
    const v = a.board('Home');
    check(g + ': the way back from the language is the grown-ups\' screen, and what was played stays', v.back.href === 'Grownups.dc.html' && (g === 'pre' ? /^Preescolar se juega igual en todas las casas\./ : /Lo jugado queda guardado\.$/).test(v.intro), v.intro);
    v.options.forEach((o, i) => {
      const t = TRACKS[i], has = new Set();
      C.sessions(at).filter((s) => s.kind === 'night' && s.ready).forEach((s) => C.gamesFor(s, t, {}).forEach((k) => has.add(C.skillOf(k, s, t, {}))));
      const lit = o.skills.filter((x) => /solid/.test(x.border)).map((x) => x.gn).sort().join(), want = [...has].map((k) => C.SKILLS[k].gn).sort().join();
      check(g + ' ' + t + ': the abilities lit are the ones its games train', lit === want && o.skills.length === 4, lit + ', not ' + want);
      check(g + ' ' + t + ': one line says what it does', o.es === C.TRACKS[t].es && o.note === TEXT[t] && !o.model && !o.short, o.note);
    });
  }
  /* what the lines say, as the games have it: the vowels' letter game and no other to write in 1.º grado with Spanish
     at home (where reading and writing begin on each track is held below) */
  const writes = new Set();
  C.sessions('g1').filter((s) => s.kind === 'night' && s.ready).forEach((s) => C.gamesFor(s, 'L2', {}).filter((k) => C.skillOf(k, s, 'L2', {}) === 'ahai').forEach((k) => writes.add(k + ' of unit ' + s.unit)));
  check('with Spanish at home 1.º grado writes the vowels only', [...writes].join() === 'letters of unit 2', [...writes].join());
  const html = fs.readFileSync('project/Home.dc.html', 'utf8').split('<script type="text/x-dc"')[0];
  check('the MEC\'s models and the law are on the grown-ups\' screen, not on this one', !/Propuesta|ley 1264|modelo|op\.model/i.test(html) && within('Grownups', 'La ley 1264/98 (art. 31)').join() === 'speech.law' && within('Grownups', 'uno de los tres modelos bilingües del MEC').join() === 'speech.on');
}

/* ---------- the report ---------- */
/* where a language's note says that reading and writing begin: where its first game of each is */
for (const track of TRACKS) {
  const first = (k) => C.ORDER().find((g) => C.sessions(g).some((s) => s.kind === 'night' && s.ready && C.gamesFor(s, track, {}).some((x) => C.skillOf(x, s, track, {}) === k)));
  const says = track === 'L2' ? /En la app, escribir se empieza en 1\.º, con las vocales, y leer, en 2\.º\./ : /lee y escribe en guaraní desde 1\.º grado/;
  check(track + ': its note says where reading and writing begin', says.test(C.TRACKS[track].note) && first('ahai') === 'g1' && first("amoñe'ẽ") === (track === 'L2' ? 'g2' : 'g1'), [first('ahai'), first("amoñe'ẽ"), C.TRACKS[track].note]);
}
/* what nobody has checked yet is said, and whoever speaks the language finds the page to judge the clips on (beside the
   site's page: the canvas has none) */
{
  check('it says how the Guarani was made, and that no teacher has gone over it', within('Grownups', 'Todavía no lo revisó ningún docente de guaraní').join() === '' && within('Grownups', 'lo armó una inteligencia artificial a partir de textos escritos').length === 0);
  check('the listening page is one tap away, on the site alone', within('Grownups', '¿Hablás guaraní? Escuchá las voces').join() === 'about.voices', within('Grownups', '¿Hablás guaraní? Escuchá las voces'));
  const at = (site) => { const was = window.__tpSite; window.__tpSite = site; const v = new Board.Grownups({ app: C.view(C.sample('g1', 'L2', 2)), act: {} }).renderVals().about.voices; window.__tpSite = was; return v; };
  const href = (/<a href="([^"]*)"[^>]*><span[^>]*>¿Hablás guaraní\?/.exec(fs.readFileSync('project/Grownups.dc.html', 'utf8')) || [])[1];
  /* (a board's links are read from its own folder) */
  check('…and it is there', at({}) === true && at(undefined) === false && !!href && fs.existsSync('project/' + href), [at({}), at(undefined), href]);
}
check('the MEC\'s test of the language is told as what it proposes to the schools', within('Grownups', 'El MEC propone que la escuela identifique').join() === 'speech.on', within('Grownups', 'El MEC propone que la escuela identifique'));
for (const g of C.ORDER()) {
  for (const track of TRACKS) {
    const all = C.sessions(g).filter((s) => s.ready);
    for (const upto of [0, 1, 5, all.length]) {
      const st = Object.assign(C.sample(g, track, Math.min(upto, all.length)), { home: g });
      const opened = [];
      const listed = [];
      const v = new Board.Grownups({ app: C.view(st), act: { openUnit: (n) => opened.push(n), words: (n) => listed.push(n), go() {}, save() {} } }).renderVals();
      const where = g + ' ' + track + ' after ' + upto + ' steps';
      checked++;
      const nights = C.sessions(g).filter((s) => s.kind === 'night' && s.ready);
      const has = {};
      nights.forEach((s) => C.gamesFor(s, track, (st.done || {})[s.id] || {}).forEach((k) => { const a = C.skillOf(k, s, track, (st.done || {})[s.id] || {}); has[a] = (has[a] || 0) + 1; }));
      const ABLE = ['ahendu', "añe'ẽ", "amoñe'ẽ", 'ahai'];
      /* the grade's card: the child's stars, then the nights and the big stars, one said as one */
      const some = (n, one, more) => n + ' ' + (n === 1 ? one : more);
      const steps = C.sessions(g).filter((s) => s.kind === 'night'), big = C.progress(st, g);
      const line = [some(C.stars(st), 'estrella', 'estrellas') + ' en total', steps.filter((s) => C.complete(st, s)).length + ' de ' + steps.length + ' noches', big.lit + ' de ' + big.total + ' estrellas grandes', some(C.learned(st, g).length, 'palabra', 'palabras')].join(' · ');
      check(where + ': its card says the stars, the nights and the big stars', v.progressLine.replace(/\u00a0/g, ' ') === line, v.progressLine + ', not ' + line);
      check(where + ': the language of home, and the law where it counts', v.speech.on && v.speech.title === C.TRACKS[track].es && v.speech.note === C.TRACKS[track].note && v.speech.law === (g !== 'pre'), v.speech);
      check(where + ': the abilities are there when it has any, and that the app does not hear the child', v.hasSkills === nights.length > 0 && v.speaks === !!has["añe'ẽ"], [v.hasSkills, v.speaks]);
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
      v.units.filter((u) => u.can).forEach((u) => { u.open(); u.words(); });
      check(where + ': each written unit opens, and its words', opened.join() === written(g).join() && listed.join() === opened.join() && v.canList, [opened, listed]);
    }
  }
}
/* nights of two grades played: the card counts the words of the grade in play, not the other's too */
const twoGrades = () => {
  const st = Object.assign(C.sample('g1', 'L2', 2), { home: 'g1' });
  Object.assign(st.done, C.sample('g2', 'L2', 1).done);
  return st;
};
{
  const line = new Board.Grownups({ app: C.view(twoGrades()), act: {} }).renderVals().progressLine;
  const own = new Set([].concat(...C.sessions('g1').slice(0, 2).map((s) => s.data.words.map((w) => w.gn)))).size;
  check('nights of two grades played: the card counts the words learnt in the grade in play, ' + own,
    line.replace(/\u00a0/g, ' ').endsWith(' · ' + own + ' palabras'), line);
}
for (const text of ['LAS CUATRO CAPACIDADES', 'Los juegos que ya hizo, de los que hay en']) check('a grade with no game yet has no «' + text + '»', within('Grownups', text).join() === 'hasSkills', within('Grownups', text));
check('the app says that it does not hear the child speak', within('Grownups', 'Al hablar, la app no escucha ni graba').join() === 'hasSkills,speaks', within('Grownups', 'Al hablar, la app no escucha ni graba'));
/* the unit with scissors and a fire in it says so, the one whose tale is won by a trick asks to talk about it, the one
   of the letters sends the child to look for them in print, the one of the day gives the words people use too, the one
   of the legends, where a stranger claps at a gate, says who opens, and the one of the riddles asks for the
   grandparents' own */
const units3 = new Board.Grownups({ app: C.view(Object.assign(C.fresh(), { grade: 'g3', home: 'g3' })), act: {} }).renderVals().units;
const CARE3 = [/tijera.*fuego.*persona grande/, /carrera.*trampa.*conversen/, /busquen palabras.*mb, nd, ng, nt, rr o g̃/, /ahuga \(añembosarái\).*asena \(akaru pyhare\)/, /golpea las manos.*persona grande.*leyenda.*por qué/, /adivinanza.*abuelos/];
check('3.º grado\'s units 1 to 6 each say their own line for a grown-up, and no other unit says anything',
  CARE3.every((re, i) => re.test(units3[i].care)) && units3.slice(CARE3.length).every((u) => !u.hasCare), units3.map((u) => u.care));
/* an engine from before a unit could be opened: the units to read */
{
  const app = C.view(Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' }));
  const old = new Board.Grownups({ app, act: { go() {}, save() {} } }).renderVals(), now2 = new Board.Grownups({ app, act: { openUnit() {}, go() {}, save() {} } }).renderVals();
  check('beside an engine that cannot open a unit, no unit is a button and no line says to tap one', !old.canOpen && old.units.every((u) => u.off === 'true' && u.arrow === 0 && !/Abrir/.test(u.aria)), old.units[0].aria);
  check('…nor is there one to see its words', !old.canList && within('Grownups', '>Ver sus palabras<').join() === 'u.can,canList', within('Grownups', '>Ver sus palabras<'));
  check('…and beside this one each written unit is', now2.canOpen && now2.units.every((u) => u.off === 'false' && u.arrow === 1 && (!u.can || /Abrir en el camino$/.test(u.aria))), now2.units[0].aria);
}
/* what a night and a big star are is said over the units, where the grade has some written: three nights of three games
   in every unit, on every track, and then the big star */
{
  for (const g of C.ORDER()) {
    const v = new Board.Grownups({ app: C.view(Object.assign(C.fresh(), { grade: g, home: g })), act: {} }).renderVals();
    check(g + ': what a unit is made of is said where one is written', v.hasNights === written(g).length > 0, v.hasNights);
    for (const n of written(g)) {
      const mine = nightsOf(g, n), nights = mine.filter((s) => s.kind === 'night');
      check(g + ' unit ' + n + ': three nights of three games, then its big star', nights.length === 3 && mine.length === 4 && mine[3].kind === 'check' && TRACKS.every((t) => nights.every((s) => C.gamesFor(s, t, {}).length === 3)), mine.map((s) => s.id));
    }
  }
  check('…in those words', within('Grownups', 'Cada unidad tiene tres noches, de tres juegos cada una, y al final su estrella grande: preguntas de toda la unidad. Cada juego da una estrella; la estrella grande, hasta tres.').join() === 'hasNights');
}
/* a unit opened stays open until it is put away, or all played: the list says so, and which one is */
{
  const a = appOf(Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' }));
  const open = () => { const v = a.board('Grownups'); return { stays: v.stays, on: v.units.filter((u) => /^Abierta en el camino\. /.test(u.state) && u.aria.indexOf(u.state) > 0).map((u) => u.n).join() }; };
  check('the units say that one opened stays open, until when', open().stays === ' Queda abierta hasta que esté toda jugada, hasta que abras otra, o hasta que mantengas apretado «Volver al camino» en su tarjeta. Una que ya está toda jugada se muestra solo hasta que se cierre la app.' && open().on === '', open());
  a.act.openUnit(5);
  check('…and the one that is, is marked', open().on === '5', open());
  a.act.view(null);
  check('…until it is put away', open().on === '', open());
  /* …or all played: one that already is shows its nights, but is not kept open */
  a.act.openUnit(1);
  check('…and one all played is not one that stays', open().on === '' && a.state.view === 1 && C.openedStep(a.state, 'g1') === null, open());
  a.act.view(null);
  /* …and, while another one stays open, is gone over as from the sky: that one is still the one open, and the path
     leads back to it (its card, Back), as it does the next time the app opens */
  a.act.openUnit(5); a.act.openUnit(1);
  check('a unit all played opened from the list does not put away the one open', a.state.screen === 'Main' && a.path().unit.n === 1 && !a.path().opened && open().on === '5', [a.path().unit.n, open()]);
  check('…its card leads back there, and so does Back', !a.board('Main').card.home.on && C.depth(a.state) === 1 && C.up(a.state) === 'Main', [a.board('Main').card.home, C.depth(a.state)]);
  a.act.view(null);
  check('…where it is as it was', a.path().unit.n === 5 && a.path().opened && open().on === '5', [a.path().unit.n, open()]);
  a.act.openUnit(1); a.act.openUnit(4);
  check('…while one with something left to play takes its place', a.path().unit.n === 4 && a.path().opened && open().on === '4', [a.path().unit.n, open()]);
  a.act.view(null);
  /* …and once all of it is played it is a lit unit like any other: the list says no more that it is open */
  {
    const d = appOf(Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' })), seen = [];
    const marked = () => seen.push(d.board('Grownups').units.filter((u) => /^Abierta en el camino\. /.test(u.state)).map((u) => u.n).join());
    d.act.openUnit(5);
    C.sessions('g1').filter((s) => s.unit === 5).forEach((s) => {
      marked();
      d.act.open(s.id);
      if (s.kind === 'check') d.act.checked(5, 5); else d.play();
    });
    marked();
    check('…and one played whole is marked open no more', seen.join() === '5,5,5,5,', seen);
  }
  const app = C.view(a.state);
  delete app.held; // an engine that does not keep it
  check('beside an engine that forgets it, nothing is promised', new Board.Grownups({ app, act: a.act }).renderVals().stays === '');
}
check('Preescolar says it is all by ear', /es todo oral/.test(new Board.Grownups({ app: C.view(C.sample('pre', 'L1', 2)), act: {} }).renderVals().off));

/* ---------- «Palabras para practicar» ---------- */
/* each row's speaker (C.listen, here only written down) says the words beside it: of a riddle, every line once, in their
   order (C.listenSeq: a clip may say two of them) */
const speaks = (rows, where) => {
  const listen = C.listen, listenSeq = C.listenSeq, keys = [], bare = (x) => C.fold(x).replace(/[.,;:!?\s]+/g, ' ').trim();
  C.listen = (board, key) => { keys.push(key); };
  C.listenSeq = (board, items) => { keys.push(items.map((x) => x.key).join(' ')); };
  rows.forEach((r) => r.listen());
  C.listen = listen; C.listenSeq = listenSeq;
  const other = rows.findIndex((r, i) => (/\n/.test(r.gn) ? bare(String(keys[i]).replace(/w:/g, '')) !== bare(r.gn) : keys[i] !== 'w:' + C.fold(r.gn))), its = (rows[other] || {}).gn;
  check(where + ': each speaker says the words beside it', other < 0, '«' + its + '» plays ' + keys[other]);
};
{
  const WHOSE = { mborevi: /^Vos, de Mborevi'i$/, "mbo'ehára": /^Vos, de maestra o maestro$/, 'irũ': /^Vos, de amiga o amigo$/ };
  let talks = 0, riddles = 0, olds = 0;
  const ready = (g) => C.sessions(g).filter((s) => s.ready);
  /* what the list must have for these nights, in this order: each word once, each talk once */
  const holds = (nights) => {
    const words = new Set(), told = new Set(), want = [];
    const word = (gn, es) => { if (!words.has(C.fold(gn))) { words.add(C.fold(gn)); want.push([C.norm(gn), es, '', false]); } };
    let answers = [];
    nights.forEach((s, at) => {
      /* (the answers of a unit's riddles stand after all it has) */
      if (at && (nights[at - 1].unit !== s.unit || nights[at - 1].grade !== s.grade)) { want.push(...answers); answers = []; }
      (s.data.words || []).forEach((w) => { word(w.gn, w.es); if (w.use) word(w.use.full, w.use.fullEs); });
      const own = s.data.riddles || [];
      if (own.length) want.push([C.LINES.riddle.open.gn, C.LINES.riddle.open.es, '', true, 'ADIVINANZAS, PARA DECIR EN CASA']);
      own.forEach((r, i) => {
        riddles++;
        want.push([r.lines.map((l) => C.norm(l.gn)).join('\n'), r.lines.map((l) => l.es).join('\n'), '', false]);
        answers.push([C.norm(r.word.gn), r.word.es, String(i + 1), i === 0, 'LAS RESPUESTAS']);
      });
      const say = s.data.say || [];
      if (!say.some((l) => l.who) || !say.some((l) => !l.who)) { say.forEach((l) => word(l.gn, l.es)); return; }
      const text = say.map((l) => C.fold(l.gn)).join('|');
      if (told.has(text)) return;
      told.add(text); talks++;
      say.forEach((l, i) => want.push([C.norm(l.gn), l.es, l.who || 'child', i === 0]));
      const him = (s.data.text || {}).who;
      if (him) want.push([C.norm(him.gn), him.es, 'mborevi', false], [C.norm(him.name), him.nameEs, 'child', false]);
    });
    return want.concat(answers);
  };
  const kickers = (nights) => [...new Set(nights.map((s) => (C.meta(s.grade).label + ' · unidad ' + s.unit).toUpperCase()))];
  /* the list a board shows, held to those nights: the units in their order, then every line of each, whose speaker
     says that line and no other */
  const holdTo = (v, nights, where) => {
    speaks([].concat(...v.groups.map((x) => x.items)), where);
    check(where + ': the units, the one last played first', v.groups.map((x) => x.kicker).join() === kickers(nights).join(), v.groups.map((x) => x.kicker));
    const want = holds(nights), got = [].concat(...v.groups.map((x) => x.items)).map((r) => [r.gn, r.es, r.role, r.head, r.headText]);
    const same = got.length === want.length && want.every((w, i) => got[i][0] === w[0] && got[i][1] === w[1] && got[i][3] === w[3] && (!w[3] || got[i][4] === (w[4] || 'ENTRE LOS DOS'))
      && (w[2] === '' || /^\d$/.test(w[2]) ? got[i][2] === w[2] : w[2] === 'child' ? got[i][2] === 'La niña o el niño' : !!WHOSE[w[2]] && WHOSE[w[2]].test(got[i][2])));
    const at = same ? 0 : want.findIndex((w, i) => !got[i] || got[i][0] !== w[0] || got[i][3] !== w[3] || (w[2] === '') !== (got[i][2] === ''));
    check(where + ': every word once, night by night, and each talk whole, with whose each line is', same, { at, got: got[at], want: want[at], rows: got.length, of: want.length });
    check(where + ': the tips on saying them come after them all', v.parts[v.parts.length - 1].tips && v.parts.slice(0, -1).filter((x) => x.list).every((x, i) => x === v.groups[i]) && v.parts.filter((x) => x.list).length === v.groups.length && /Al final, cómo se dicen la y, .*la j y la h\.$/.test(v.sub), v.sub);
  };
  /* the old poem of a unit, in a card right after its list: every line with its Spanish, whose it is and of what year */
  const oldOf = (v, nights, where) => {
    const units = nights.filter((s, i) => !i || nights[i - 1].unit !== s.unit || nights[i - 1].grade !== s.grade).map((s) => C.unit(s.grade, s.unit));
    const want = units.filter((u) => u.old), cards = v.parts.filter((x) => x.old && x.old.on);
    olds += want.length;
    check(where + ': the old poems, each after its unit', cards.length === want.length && want.every((u, i) => {
      const o = cards[i].old, at = v.parts.indexOf(cards[i]);
      return v.parts[at - 1] === v.groups[units.indexOf(u)] && !cards[i].list && !cards[i].tips && o.gn === u.old.gn && o.by === u.old.by && o.kicker.indexOf(String(u.old.year)) > 0
        && o.lines.map((l) => l.gn + '|' + l.es).join() === u.old.lines.map((l) => l.gn + '|' + l.es).join();
    }), cards.map((x) => x.old));
  };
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
    checked++;
    check(where + ': «empty» only when nothing is played', v.empty === !nights.length && (nights.length > 0) === v.groups.some((x) => x.items.length > 0));
    /* (the order the words were asked in is not kept in these: by place, the last first) */
    holdTo(v, nights, where);
    oldOf(v, nights, where);
  }
  check('the talks of the nights are listed', talks > 20, talks);
  check('…and the riddles, and the old poem', riddles >= 8 && olds > 0, [riddles, olds]);
  /* as it opens it asks for the voice of every grade it lists, not only of the one in play */
  {
    const sound = window.tpSound, asked = [];
    window.tpSound = Object.assign({}, sound, { need: (g) => { asked.push(g); } });
    new Board.Words({ app: C.view(twoGrades()), act: { go() {} } }).componentDidMount();
    window.tpSound = sound;
    check('with nights of 1.º and 2.º grado played, the voice of each is asked for',
      asked.includes('g1') && asked.includes('g2'), asked.join() || 'none is');
  }
  /* played on the engine, in an order that is not the grade's: a unit a grown-up opened, a night played again */
  {
    const ids = (list) => list.map((id) => C.session(id));
    const a = appOf({ grade: 'g1', home: 'g1', track: 'L2' });
    const play = (id) => { if (C.view(a.state).step.id !== id) a.act.openUnit(C.session(id).unit); a.act.open(id); a.play(); a.act.walked(); };
    ['g1u01n1', 'g1u01n2', 'g1u01n3', 'g1u04n3', 'g1u04n1', 'g1u02n1'].forEach(play);
    holdTo(a.board('Words'), ids(['g1u02n1', 'g1u04n1', 'g1u04n3', 'g1u01n3', 'g1u01n2', 'g1u01n1']), 'nights played out of their order');
    play('g1u01n2');
    holdTo(a.board('Words'), ids(['g1u01n2', 'g1u01n3', 'g1u01n1', 'g1u02n1', 'g1u04n1', 'g1u04n3']), '…and one of them again');
    /* a word of an old night that comes back at the start of another does not bring its night along; tonight's begun,
       with no word asked yet, is the latest */
    a.act.tried(C.session('g1u01n1').data.words[0].gn, true);
    a.act.openUnit(5); a.act.open('g1u05n2'); a.act.finish(C.view(a.state).game);
    holdTo(a.board('Words'), ids(['g1u05n2', 'g1u01n2', 'g1u01n3', 'g1u01n1', 'g1u02n1', 'g1u04n1', 'g1u04n3']), '…and a night begun');
    /* the app closed and opened again: the same order. A record from before it was kept, with one night played since */
    window.__tpSite = { key: 'test' };
    C.restore(); C.store(a.state);
    const again = C.restore();
    holdTo(new Board.Words({ app: C.view(Object.assign(again, { cur: 'g1u05n2' })), act: a.act }).renderVals(), ids(['g1u05n2', 'g1u01n2', 'g1u01n3', 'g1u01n1', 'g1u02n1', 'g1u04n1', 'g1u04n3']), '…and the app opened again');
    delete STORE.test; delete window.__tpSite;
    const old = appOf(Object.assign(C.sample('g1', 'L2', 9), { home: 'g1', asked: {} }));
    old.act.openUnit(1); old.act.open('g1u01n2'); old.play();
    holdTo(old.board('Words'), ids(['g1u01n2', 'g1u01n3', 'g1u01n1', 'g1u03n1', 'g1u02n3', 'g1u02n2', 'g1u02n1']), 'nights from before the order was kept, by place, after the one played since');
  }
  /* «Ver sus palabras»: each written unit's, whole, from its first night, whatever was played */
  for (const g of C.ORDER()) for (const n of written(g)) for (const upto of [0, ready(g).length]) {
    const a = appOf(Object.assign(C.sample(g, 'L2', upto), { home: g, missed: { [g]: [C.fold(C.unitWords(g, n)[0].gn)] } }));
    const where = g + ' unit ' + n + '\'s words, with ' + upto + ' steps played', was = JSON.stringify([a.state.done, a.state.checks, a.state.view, a.state.opened]);
    checked++;
    a.act.go('Grownups');
    a.board('Grownups').units.find((u) => Number(u.n) === n).words();
    const v = a.board('Words');
    check(where + ': its button opens them, over nothing else changed', a.state.screen === 'Words' && v.title === 'Palabras de la unidad ' + n && JSON.stringify([a.state.done, a.state.checks, a.state.view, a.state.opened]) === was, a.state.screen);
    holdTo(v, nightsOf(g, n).filter((s) => s.kind === 'night'), where);
    oldOf(v, nightsOf(g, n).filter((s) => s.kind === 'night'), where);
    /* those with no voice yet: said in the line above them, as many as the rows that say it («Maitei» and «¡Maitei!»
       are one: one clip says both) */
    const dumb = [...new Set([].concat(...v.groups.map((x) => x.items)).filter((i) => i.held).map((i) => C.fold(i.gn)))].length;
    check(where + ': how many have no voice', dumb === 0 ? !/voz/.test(v.sub) : v.sub.indexOf(dumb === 1 ? 'Una todavía no tiene voz: la dice un grande.' : dumb + ' todavía no tienen voz: las dice un grande.') > 0, dumb + ': ' + v.sub);
    a.act.back();
    check(where + ': Back goes back to the grown-ups\' screen, and «Palabras para practicar» is what was played', a.state.screen === 'Grownups' && !a.state.words && (a.act.go('Words'), a.board('Words').title === 'Palabras para practicar' && a.board('Words').empty === !upto), a.state.screen);
  }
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
  check('no word missed: no line and no list of them', !v.g.on && !v.w.again && v.w.parts[0] === v.w.groups[0] && v.w.parts.length === v.w.groups.length + 1, v.g);
  const words = C.unitWords('g1', 4).concat(C.unitWords('g1', 3)).filter((w, i, all) => all.findIndex((x) => C.fold(x.gn) === C.fold(w.gn)) === i).slice(0, 5);
  words.forEach((w) => a.act.tried(w.gn, false));
  v = see();
  const late = words.map((w) => C.norm(w.gn)).reverse();
  check('the grown-ups\' screen counts the words missed and names the latest three', v.g.on && v.g.n === '5' && v.g.words === late.slice(0, 3).join(', ') && v.g.more === '…', v.g);
  check('«Palabras para practicar» has them all first, the latest first, then the units and the tips', v.w.parts[0] === v.w.again && v.w.again.kicker === 'PARA REPASAR' && v.w.again.gn === 'Jahecha jey' && v.w.parts[v.w.parts.length - 1].tips && v.w.parts.slice(1, -1).every((x, i) => x === v.w.groups[i])
    && v.w.again.items.map((i) => i.gn).join() === late.join() && v.w.again.items.every((i) => i.es && i.hasPic), v.w.again && v.w.again.items.map((i) => i.gn));
  speaks(v.w.again.items, 'the words to go over');
  /* one word lights its row there alone, not the one in its unit */
  const c = new Board.Words({ app: C.view(a.state), act: a.act });
  c.renderVals().again.items[0].listen(); c.setState({ said: true });
  const lit = c.renderVals();
  check('a word playing there lights its own row alone', lit.again.items.filter((i) => i.bg === '#CFE6FF').length === 1 && !lit.groups.some((x) => x.items.some((i) => i.bg === '#CFE6FF')));
  /* (in another play: one missed and then right in the same one is still to go over, test-recall.js) */
  a.act.open('g1u04n1', 'pick'); words.slice(0, 4).forEach((w) => a.act.tried(w.gn, true)); a.act.go('Main');
  v = see();
  check('picked right at the first try, a word goes', v.g.n === '1' && v.g.words === late[0] && v.g.more === '' && v.w.again.items.length === 1 && /^ · La que/.test(v.w.again.es), v.g);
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
  check('beside an engine that keeps none, neither screen speaks of them', !v.g.on && !v.w.again && v.w.parts[0] === v.w.groups[0], v.g);
  C.missedWords = keep;
}

/* ---------- another grade in play: the child's own is named, and is one tap away ---------- */
{
  const all = (g) => C.sessions(g).filter((s) => s.kind === 'night');
  for (const own of ['pre', 'g1', 'g2', 'g3']) for (const g of ['pre', 'g1', 'g2', 'g3']) for (const upto of [0, 6]) {
    const st = Object.assign(C.sample(own, 'L2', upto), { home: own, grade: g, cur: null });
    const a = appOf(st), v = a.board('Grownups').own, m = a.board('Main').card.home;
    const where = 'a child of ' + own + ', ' + upto + ' steps played, on the path of ' + g;
    const did = all(own).filter((s) => C.complete(a.state, s)).length, prog = C.progress(a.state, own);
    const says = 'Su grado es ' + C.meta(own).label + ': ' + did + ' de ' + all(own).length + ' noches, ' + prog.lit + ' de ' + prog.total + ' estrellas grandes. Ahora mira ' + C.meta(g).label + '.';
    check(where + ': the grown-ups\' screen names their own grade, and only then', v.on === (own !== g) && v.line === (own !== g ? says : ''), v);
    check(where + ': the path has a way to it, and only then', m.on === (own !== g) && (own === g || (m.line === 'Tu grado es ' + C.meta(own).label + '.' && m.btn === 'Jaha!' && m.btnEs === 'Ir a ' + C.meta(own).label)), m);
    if (own !== g) { m.go(E); check(where + ': …which leads there', a.state.grade === own && a.state.screen === 'Main', [a.state.grade, a.state.screen]); }
  }
  /* all of theirs played: nothing to go back to, and the grown-ups' screen still says how it went */
  const b = appOf(Object.assign(C.sample('pre', 'L2', C.sessions('pre').length), { home: 'pre', grade: 'g1', cur: null }));
  check('their own grade all played: the path does not call them back', !b.board('Main').card.home.on, b.board('Main').card.home);
  check('…and the grown-ups\' screen says it is all played', b.board('Grownups').own.line === 'Su grado es Preescolar: 18 de 18 noches, 6 de 6 estrellas grandes. Ahora mira 1.º grado.', b.board('Grownups').own);
  const none = appOf(Object.assign(C.sample('g3', 'L2', 6), { home: 'g4', grade: 'g3', cur: null }));
  check('their own grade has no nights yet: it says so, and counts none', none.board('Grownups').own.line === 'Su grado es 4.º grado, que todavía no tiene noches. Ahora mira 3.º grado.', none.board('Grownups').own);
  const c = appOf(Object.assign(C.sample('g1', 'L2', 3), { home: '', grade: 'g1' }));
  check('a record that says no grade of their own: no line', !c.board('Grownups').own.on);
}

/* ---------- the app at hand, a class's screen, a unit's words on paper ---------- */
{
  const a = appOf(Object.assign(C.sample('g3', 'L2', 5), { home: 'g3' }));
  const was = global.navigator, UA = 'Mozilla/5.0 (Linux; Android 12; moto e20) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36';
  const media = (...on) => { window.matchMedia = (q) => ({ matches: q.split(' and ').every((x) => on.indexOf(x) >= 0) }); };
  const MOUSE = ['(hover: hover)', '(pointer: fine)'], see = () => new Board.Grownups({ app: C.view(a.state), act: a.act }).renderVals();
  media(); global.navigator = { userAgent: UA };
  check('off the site it says nothing of the home screen', !see().handy.on);
  let asked = 0, offers = false;
  const site = { key: 'test', build: () => '' };
  window.__tpSite = site;
  let v = see().handy;
  check('on Android, in a tab: how to put it there', v.on && v.how && !v.can, v);
  site.install = (ask) => { if (!offers) return false; if (ask) { asked++; offers = false; } return true; };
  check('…and so with a page that has no offer yet', see().handy.how && !see().handy.can);
  offers = true;
  const heard = {}, b = new Board.Grownups({ app: C.view(a.state), act: a.act });
  window.addEventListener = (n, fn) => { (heard[n] = heard[n] || []).push(fn); };
  window.removeEventListener = (n, fn) => { heard[n] = (heard[n] || []).filter((x) => x !== fn); };
  v = b.renderVals().handy; b.componentDidMount();
  check('the browser offers it: a button, in the place of where it is in the menu', v.on && v.can && v.asks && !v.how && !v.there && !asked, v);
  /* the button goes with the tap: the focus stays in its part, on the line that says where it is in the menu */
  const line = { focus() { line.on = (line.on || 0) + 1; } };
  v.lineRef(line); v.put(); v = b.renderVals().handy; b.componentDidUpdate();
  check('…which asks for it once, and then says where it is', asked === 1 && !v.can && v.how && v.asks, [asked, v]);
  check('…with the focus on that line, once', line.on === 1 && (b.componentDidUpdate(), line.on === 1), line);
  check('…which a screen reader is told too', /<div ref="\{\{ handy\.lineRef \}\}" tabindex="-1" role="status"/.test(fs.readFileSync('project/Grownups.dc.html', 'utf8')));
  b.renderVals().handy.put();
  check('…and asks for nothing more', asked === 1, asked);
  /* they said yes: the page knows when it is there (appinstalled), and the line says so, asking for nothing any more */
  let there = false, drawn = b.state;
  site.installed = () => there;
  check('not there yet, it goes on saying where it is, and why, beside what was played', b.renderVals().handy.how && !b.renderVals().handy.there && b.renderVals().kept.android);
  there = true; (heard.appinstalled || []).forEach((fn) => fn());
  v = b.renderVals().handy;
  check('once there, the screen is drawn again and says so', b.state !== drawn && v.on && v.there && !v.asks && !v.how && !v.can && !b.renderVals().kept.android, v);
  b.componentWillUnmount();
  check('…and listens no more once it is left', !(heard.appinstalled || []).length);
  delete site.installed; delete window.addEventListener; delete window.removeEventListener;
  media('(display-mode: standalone)');
  check('opened from its icon, it says nothing of it', !see().handy.on);
  global.navigator = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }; media();
  check('…nor on a computer', !see().handy.on);
  /* a class's screen */
  check('a window that is not wide has no word on a class\'s', !see().wide);
  media(...MOUSE); check('…nor a small one with a mouse', !see().wide);
  media('(min-width: 1000px)'); check('…nor a wide one to touch', !see().wide);
  media('(min-width: 1000px)', ...MOUSE); check('a wide one with a mouse says how to have the app large', see().wide);
  check('…in the units\' part', within('Grownups', 'apretá Ctrl y + para agrandar la app').join() === 'wide', within('Grownups', 'apretá Ctrl y + para agrandar la app'));
  /* paper */
  let printed = 0;
  window.print = () => { printed++; };
  a.act.words(2);
  let w = a.board('Words');
  check('with a mouse, a unit\'s words have a button to print them', w.print.on && (w.print.go(), printed === 1), printed);
  media(); check('…with a finger, none', !a.board('Words').print.on);
  media(...MOUSE); delete window.__tpSite;
  check('…nor off the site', !a.board('Words').print.on);
  delete window.print; delete window.matchMedia; global.navigator = was;
  /* the volume: said while there is a voice to hear */
  check('the voice\'s card says to turn the volume up', within('Grownups', '¿No se escucha? Subí el volumen del aparato.').join() === 'voice.on' && see().voice.on === true);
  a.act.save({ voice: false });
  check('…not with the voice off', see().voice.on === false);
  /* the card's switch: from off to on, and off again, in what the app keeps */
  see().voice.toggle();
  check('the switch of the voice turns it on', a.state.voice && see().voice.on, 'it stays off');
  see().voice.toggle();
  check('the switch of the voice turns it off again', a.state.voice === false && !see().voice.on, 'it stays on');
}
/* the points of the program under a unit's words: only there, for the units that have them, each page as MEC.md has it */
{
  const MEC = fs.readFileSync('MEC.md', 'utf8');
  let told = 0;
  for (const g of C.ORDER()) for (const u of C.units(g)) {
    if (written(g).indexOf(u.n) < 0) { check(g + ' unit ' + u.n + ': not written, and has no points', !u.mec, u.mec); continue; }
    const a = appOf(Object.assign(C.sample(g, 'L2', C.sessions(g).length), { home: g })), where = g + ' unit ' + u.n;
    a.act.go('Grownups'); a.act.words(u.n);
    const x = a.board('Words').groups[0];
    check(where + ': its words name its points when it has them', x.hasMec === !!u.mec && x.mec === (u.mec || ''), [x.hasMec, x.mec]);
    a.act.back(); a.act.go('Words');
    check(where + ': the practice list does not', a.board('Words').groups.every((y) => !y.hasMec));
    if (!u.mec) continue;
    told++;
    check(where + ': its points have the document, its year or grade, and pages, and no full stop of their own', /(Priorización 2021|[Gg]uía de planificación|programa de \d\.º grado)/.test(u.mec) && /\((p\. \d+|pp\. \d+)/.test(u.mec) && !/\.$/.test(u.mec), u.mec);
    (u.mec.match(/\(pp?\. [^)]*\)/g) || []).forEach((p) => (p.match(/\d+/g) || []).forEach((n) => check(where + ': page ' + n + ' is in MEC.md', new RegExp('pp?\\.[^)|]*\\b' + n + '\\b').test(MEC), p)));
  }
  check('some units have their points on record', told >= 8, told);
}

/* ---------- a text about a mistake, to copy ---------- */
{
  const a = appOf(Object.assign(C.sample('g1', 'L2', 5), { home: 'g1' }));
  check('off the site there is no text to copy', !a.board('Grownups').note.on);
  window.__tpSite = { key: 'test', build: () => 'c0ffee12' };
  global.location = { href: 'https://example.org/app/index.html?desde=icono#x' };
  const b = new Board.Grownups({ app: C.view(a.state), act: a.act });
  let v = b.renderVals().note;
  check('on the site there is, with the grade, the unit, the version and where the app is', v.on && !v.shown && v.said === ''
    && v.text === 'Mborevi Rape, la app para aprender guaraní. Encontré algo para corregir.\nGrado: 1.º grado. En el camino: unidad 2 (Achegety).\nLa palabra o la frase: \nCómo se dice bien: \nVersión de la app: c0ffee12.\nhttps://example.org/app/', v.text);
  check('the link says what the page behind it asks for', within('Grownups', 'La página está en inglés y pide una cuenta.').length === 0, within('Grownups', 'La página está en inglés y pide una cuenta.'));
  /* the clipboard takes it, or not (then the text is there to copy by hand); nothing else is done with it */
  let had = '';
  navigator.clipboard = { writeText: (t) => { had = t; return { then: (yes) => yes() }; } };
  v.copy(); v = b.renderVals().note;
  check('copied: the clipboard has it, and the screen says so', had === v.text && v.shown && /^Copiado\./.test(v.said), v.said);
  navigator.clipboard = { writeText: () => ({ then: (yes, no) => no() }) };
  v.copy(); v = b.renderVals().note;
  check('not taken: the screen says so, and shows the text', v.shown && /^No se pudo copiar/.test(v.said), v.said);
  delete navigator.clipboard;
  b.setState({ copied: '' });
  b.renderVals().note.copy(); v = b.renderVals().note;
  check('…and so in a browser with no clipboard', v.shown && /^No se pudo copiar/.test(v.said), v.said);
  /* the unit is the one the path shows: one a grown-up opened, or lit, reopened there */
  const unitIn = () => /unidad [^.]*/.exec(a.board('Grownups').note.text)[0];
  a.act.openUnit(5); a.act.go('Grownups');
  check('with a unit open on the path the text names that one', unitIn() === "unidad 5 (Che mbo'ehao)", unitIn());
  a.act.go('Main'); a.act.view(null); a.act.view(1); a.act.go('Grownups');
  check('…a lit one reopened to play again too', unitIn() === 'unidad 1 (Maitei)', unitIn());
  a.act.go('Main'); a.act.view(null); a.act.go('Grownups');
  check('…and the child\'s own once it is put away', unitIn() === 'unidad 2 (Achegety)', unitIn());
  /* a grade all played has no unit to name */
  const all = new Board.Grownups({ app: C.view(Object.assign(C.sample('pre', 'L2', C.sessions('pre').length), { home: 'pre' })), act: {} }).renderVals().note.text;
  check('a grade all played is named alone', /\nGrado: Preescolar\.\n/.test(all), all);
  delete window.__tpSite; delete global.location;
}

console.log(checked + ' taps and reports checked');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

/* The child's path (Main) and what a big star leaves on it.
   - A lit big star shows, under it, the small stars it has kept (one to three, its best result), on every unit and
     track, and says how many in its spoken name; one not lit yet shows none.
   - A big star played again says on its end card that the stars it had are still there when it went worse this time,
     how many there are now when it went better, and nothing when it is the same; its key leads back to the path. The
     first time its key lights the star, and the card says nothing of what was kept.
   - With everything written played, the card asks for the grade's words again («Nemandu'ápa?», with its line), and its
     second button, «Jugar otra vez», opens the child's own grade once it has a lit unit, not the last grade the path
     came to; a child in their own grade gets that one. And each of a grade's units is reopened there, its last one too
     (tonight's while it has nights left).
   - The path has a title on every unit of every grade: the unit's in Guarani, its Spanish under it, or, on one that has
     none in Guarani yet (7.º to 9.º grado), its Spanish, marked as such.
   Usage: node tests/test-path.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
global.setTimeout = () => 0; global.clearTimeout = () => {};
const load = (name) => new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(fs.readFileSync('project/' + name + '.dc.html', 'utf8'))[1] + '\nreturn Component;')();
const Main = load('Main'), Check = load('Check');
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const TRACKS = ['L1', 'L2', 'BI'];
const E = { preventDefault() {} };
let went = [];
const act = Object.assign({}, C.handlers(() => ({}), () => {}), { go: (to, id, more) => went.push([to, more]), checked: (n, of) => went.push(['checked', n, of]), grade: (g) => went.push(['grade', g]), view: (u) => went.push(['view', u]), repaso: (g) => went.push(['repaso', g]), open: (id) => went.push(['open', id]), walked() {} });
const path = (st) => new Main({ app: C.view(st), act }).renderVals();
/* the stars drawn in a path of puffyD stars: each begins with its own M */
const drawn = (d) => (d === 'M0 0' ? 0 : (d.match(/M/g) || []).length);

/* ---------- the small stars a big star keeps ---------- */
let stars = 0;
C.ORDER().forEach((g) => C.sessions(g).filter((s) => s.kind === 'check' && s.ready).forEach((s) => TRACKS.forEach((t) => {
  const at = C.sessions(g).findIndex((x) => x.id === s.id);
  [0, 1, 2, 3].forEach((n) => {
    const where = s.id + ' ' + t + ', ' + (n ? n + ' kept' : 'not lit');
    const st = Object.assign(C.sample(g, t, n ? at + 1 : at), { home: g, cur: null, view: n ? s.unit : null });
    if (n) st.checks = Object.assign({}, st.checks, { [s.id]: { score: n === 3 ? 5 : n === 2 ? 3 : 1, of: 5, stars: n } });
    const v = path(st), stop = v.stops[C.path(C.view(st), g).stops.findIndex((x) => x.s && x.s.id === s.id)];
    if (!stop) { bad(where, 'its big star is not on the path'); return; }
    if (stop.keptO !== (n ? 1 : 0) || drawn(stop.kept) !== n || drawn(stop.unkept) !== (n ? 3 - n : 0)) bad(where, 'the path draws ' + drawn(stop.kept) + ' small stars and ' + drawn(stop.unkept) + ' empty ones' + (stop.keptO ? '' : ', hidden'));
    if ((stop.aria.indexOf(n + ' de 3 estrellas') >= 0) !== !!n) bad(where, 'it is read «' + stop.aria + '»');
    stars++;
  });
})));
if (!stars) bad('the path', 'no big star is written');

/* ---------- the big star played again ---------- */
let ends = 0;
const s1 = C.session('g1u01c'), i1 = C.sessions('g1').findIndex((x) => x.id === s1.id);
TRACKS.forEach((t) => [0, 1, 2, 3].forEach((had) => [1, 3, 5].forEach((first) => {
  const where = 'the end of ' + s1.id + ' ' + t + ', ' + had + ' kept, ' + first + ' of 5 now';
  const st = Object.assign(C.sample('g1', t, i1 + (had ? 3 : 0)), { cur: s1.id, game: null });
  st.checks = had ? { [s1.id]: { score: had, of: 5, stars: had } } : {};
  const c = new Check({ app: C.view(st), act });
  c.renderVals();
  c.state = Object.assign({}, c.state, { finished: true, first });
  const v = c.renderVals(), now = first === 5 ? 3 : first === 3 ? 2 : 1;
  const want = !had || had === now ? '' : had > now ? 'Tus ' + had + ' estrellas siguen encendidas.' : '¡Ahora tenés ' + now + ' estrellas!';
  if (v.earnedAria !== now + ' de 3 estrellas') bad(where, 'counts ' + v.earnedAria);
  if (v.hasKept !== !!want || v.keptLine !== want) bad(where, 'says «' + (v.hasKept ? v.keptLine : '') + '», not «' + want + '»');
  if (want && v.announce.indexOf(want) < 0) bad(where, 'a screen reader is not told «' + want + '»');
  if (v.doneEs !== (had ? '¡Vamos! Al camino' : 'Encender la estrella')) bad(where, 'its key says «' + v.doneEs + '»');
  went = []; v.done(E);
  if (went.join() !== 'checked,' + first + ',5') bad(where, 'its key does ' + JSON.stringify(went));
  ends++;
})));

/* ---------- everything played ---------- */
const all = (grade, home) => {
  const st = Object.assign(C.sample(grade, 'L2', 0), { home, cur: null, done: {}, checks: {} });
  C.ORDER().forEach((g) => C.sessions(g).forEach((s) => {
    if (!s.ready) return;
    if (s.kind === 'check') st.checks[s.id] = { score: 5, of: 5, stars: 3 };
    else st.done[s.id] = C.sample(g, 'L2', C.sessions(g).length).done[s.id] || { meet: 1, pick: 1, say: 1, read: 1, write: 1 };
  }));
  return st;
};
const homes = C.ORDER().filter((g) => C.sessions(g).some((s) => s.kind === 'check' && s.ready));
homes.forEach((home) => homes.forEach((g) => {
  const st = all(g, home), app = C.view(st);
  if (C.meanwhile(app, g) || C.next(app, g)) return;
  const where = 'everything played, in ' + g + ', own grade ' + home, v = path(st);
  went = []; v.card.go(E);
  const lit = C.progress(app, g).shines;
  /* a grade whose sky shines asks for its words, and offers a sheet of units; one still being written, its own last
     unit */
  let to = went[0] || [];
  if (lit) {
    if (to[0] !== 'repaso' || to[1] !== g || v.card.btn !== C.RECALL.gn || v.card.home.line !== '¿Te acordás de sus palabras?') bad(where, '«' + v.card.btn + '» opens ' + JSON.stringify(went) + ', under «' + v.card.home.line + '»');
    went = []; v.card.home.go(E); to = went[0] || [];
    if (to[0] !== 'Sky' || !to[1] || to[1].sheet !== home || v.card.home.btnEs !== 'Jugar otra vez') bad(where, '«Jaha!» · «' + v.card.home.btnEs + '» opens ' + JSON.stringify(went) + ', not the units of ' + home);
  } else if (to[0] !== 'view') bad(where, '«Jaha!» opens ' + JSON.stringify(went));
}));

/* ---------- a unit of the grade in play reopened (from the sheet) ---------- */
let again = 0, now = 1e12;
Date.now = () => now;
homes.forEach((g) => {
  const list = C.sessions(g), units = [...new Set(list.filter((s) => s.ready).map((s) => s.unit))], last = units[units.length - 1];
  const reopened = (st, n) => {
    let kept = st;
    now += 5000;
    C.handlers(() => kept, (fn) => { const x = fn(kept); if (x) kept = Object.assign({}, kept, x); }).view(n);
    return kept.view === n ? C.path(C.view(kept), g).unit.n + ' ' + path(kept).card.kicker : 'none';
  };
  const st = all(g, g);
  units.forEach((n) => {
    const got = reopened(st, n), want = n + ' JUGAR OTRA VEZ · UNIDAD ' + n;
    if (!C.next(st, g) && got !== want) bad('unit ' + n + ' of ' + g + ', all played', 'reopened, the path shows ' + got);
    again++;
  });
  /* one night left in its last unit: that one is tonight's, and is not reopened */
  const left = list.filter((s) => s.unit === last && s.kind === 'night').pop();
  const early = Object.assign({}, st, { done: Object.assign({}, st.done, { [left.id]: {} }) });
  if (reopened(early, last) !== 'none') bad('unit ' + last + ' of ' + g + ', a night left', 'tonight\'s unit is reopened: ' + reopened(early, last));
});

/* ---------- the path's title ---------- */
let titles = 0, spanish = 0;
const MAIN = fs.readFileSync('project/Main.dc.html', 'utf8');
if (!/<h1 lang="\{\{ title\.lang \}\}"[^>]*>\{\{ title\.text \}\}<\/h1>/.test(MAIN)) bad('the path', 'its h1 is not the title the board gives');
C.ORDER().forEach((g) => C.units(g).forEach((u) => {
  const where = 'the path of ' + g + ', unit ' + u.n, st = Object.assign(C.sample(g, 'L2', 0), { home: g, cur: null });
  C.sessions(g).filter((s) => s.unit < u.n).forEach((s) => { if (s.kind === 'check') st.checks[s.id] = { score: 5, of: 5, stars: 3 }; else st.done[s.id] = { meet: 1, pick: 1, say: 1, ear: 1, catch: 1, pairs: 1, story: 1, order: 1, read: 1, write: 1, build: 1, letters: 1, yesno: 1 }; });
  const app = C.view(st), at = C.path(app, g).unit, v = path(st), want = at.gn ? ['gn', C.norm(at.gn), at.es] : ['es', at.es, ''];
  const got = [v.title.lang, v.title.text, v.hasUnitGn ? v.unitEs : ''];
  if (!want[1] || got.join('|') !== want.join('|')) bad(where, 'its title is «' + got.join('|') + '», not «' + want.join('|') + '»');
  titles++; if (!at.gn) spanish++;
}));
if (!spanish || spanish === titles) bad('the path', 'its titles are all in one language: the other is not tried');

console.log(titles + ' units titled on the path, ' + spanish + ' of them in Spanish');
console.log(stars + ' big stars on the path, ' + ends + ' ends of a big star, ' + homes.length + ' grades with everything played, ' + again + ' units reopened');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.slice(0, 40).join('\n  ') + (problems.length > 40 ? '\n  … ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

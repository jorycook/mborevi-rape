process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
/* Two versions of the site mixed on a phone. The service worker (sw.js) answers a request the line drops with the copy
   it kept of that one file, so the first visit after a deploy can run one file of the version before beside the others
   of this one. This plays the app's screens as the App board draws them (each board's logic given the app and its
   handlers, drawn, mounted, its timers run) with such mixes, and fails on any screen that throws:
   - main's engine (ed00032's project/tp-course.js) beside this version's boards and lessons: every board draws as
     main's did, asking the engine for what it may lack; and 2.º grado's unit 6, whose games and texts that engine
     cannot play, shows as being written («Noches en preparación» after unit 5, its title and Spanish as they are), as
     it did on main;
   - the same with the lessons run before main's engine (no engine to ask yet, so unit 6 stays written): the boards'
     own checks alone, Meet on a unit 6 night among them, and Tonight leaves out a game the engine does not know;
   - this version's engine beside main's lessons (ed00032's project/tp-grades.js): unit 6 being written, as on main;
   - this version as it is.
   Every step that can be played in Preescolar, 1.º and 2.º grado, on every track: the path (Main) on it; on a night,
   tonight's list (Tonight) and each of its games' screens (Meet, Pick, Say…); on a big star, the big star (Check) and
   the star it lights (Shine); each grade played through: the path, the sky, Shine, the grown-ups' screen and their
   words. Each mix runs in a process of its own (a fresh window). Main's files come from git; without the history (a
   copy of the files alone) those mixes are skipped. */
const fs = require('fs');
const vm = require('vm');
const { execFileSync, spawnSync } = require('child_process');
const MAIN = 'ed00032';
const MIXES = {
  this: { what: 'this version', files: [['tp-sound.js'], ['tp-course.js'], ['tp-grades.js'], ['tp-pics.js'], ['tp-sky.js']], unit6: true },
  'main-engine': { what: "main's engine (" + MAIN + ') beside these boards and lessons', files: [['tp-sound.js'], ['tp-course.js', MAIN], ['tp-grades.js'], ['tp-pics.js'], ['tp-sky.js']], unit6: false },
  'lessons-first': { what: "main's engine (" + MAIN + '), the lessons run before it', files: [['tp-sound.js'], ['tp-grades.js'], ['tp-course.js', MAIN], ['tp-pics.js'], ['tp-sky.js']], unit6: true },
  'main-lessons': { what: "this engine beside main's lessons (" + MAIN + ')', files: [['tp-sound.js'], ['tp-course.js'], ['tp-grades.js', MAIN], ['tp-pics.js'], ['tp-sky.js']], unit6: false }
};
const source = (f, rev) => (rev ? execFileSync('git', ['show', rev + ':project/' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64e6 }) : fs.readFileSync('project/' + f, 'utf8'));

if (!process.env.TP_MIX) {
  /* the parent: each mix in a process of its own */
  let history = true;
  try { execFileSync('git', ['cat-file', '-e', MAIN + ':project/tp-course.js'], { stdio: 'ignore' }); } catch (e) { history = false; }
  if (!history) console.log('(the git history is not here: the mixes with ' + MAIN + ' are skipped)');
  const problems = [];
  Object.keys(MIXES).filter((m) => history || m === 'this').forEach((m) => {
    const r = spawnSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { TP_MIX: m }), encoding: 'utf8', maxBuffer: 64e6 });
    const out = String(r.stdout || '').trim().split('\n');
    let got = null;
    try { got = JSON.parse(out[out.length - 1]); } catch (e) { got = null; }
    if (!got) { problems.push(MIXES[m].what + ': the run did not end (' + String(r.stderr || '').trim().split('\n').slice(-3).join(' | ') + ')'); return; }
    console.log(MIXES[m].what + ': ' + got.drawn + ' screens drawn, ' + got.problems.length + ' problems' + (got.notes.length ? ' (' + got.notes.join('; ') + ')' : ''));
    got.problems.forEach((p) => problems.push(MIXES[m].what + ': ' + p));
  });
  console.log(problems.length ? 'PROBLEMS:\n  ' + problems.slice(0, 40).join('\n  ') + (problems.length > 40 ? '\n  … ' + (problems.length - 40) + ' more' : '') : 'no problems');
  process.exitCode = problems.length ? 1 : 0;
  return;
}

/* ---------- a child: one mix ---------- */
const MIX = MIXES[process.env.TP_MIX];
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
window.__tpSalt = '';
MIX.files.forEach(([f, rev]) => vm.runInThisContext(source(f, rev), { filename: (rev ? rev + ':' : '') + 'project/' + f }));
const C = window.tpCourse;
let now = 1e12; Date.now = () => now;
const timers = [];
global.setTimeout = (fn) => { timers.push(fn); return timers.length; }; global.clearTimeout = () => {};
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const classes = {};
const board = (name) => {
  if (!classes[name]) {
    const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8');
    classes[name] = new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1] + '\nreturn Component;')();
  }
  return classes[name];
};
const problems = [], notes = [];
const seen = new Set();
let drawn = 0;
const said = (e) => String((e && e.stack) || e).split('\n').slice(0, 2).map((x) => x.trim()).join(' ');
/* a screen as the App draws it: the board given the app (tpCourse.view) and its handlers, drawn, mounted (what it
   plays by itself is scheduled), its timers run, drawn again; whatever it throws is a problem (once per board and
   message) */
const draw = (name, state, where) => {
  let st = Object.assign({}, state, { screen: name });
  const act = C.handlers(() => st, (fn) => { st = Object.assign({}, st, fn(st)); });
  let v = null;
  try {
    const c = new (board(name))({ app: C.view(st), act });
    c.renderVals();
    if (c.componentDidMount) c.componentDidMount();
    v = c.renderVals();
    for (let i = 0; i < 400 && timers.length; i++) { now += 100; timers.shift()(); }
    timers.length = 0;
    c.renderVals();
    if (c.componentWillUnmount) c.componentWillUnmount();
    drawn++;
  } catch (e) {
    timers.length = 0;
    const k = name + '|' + String(e && e.message);
    if (!seen.has(k)) { seen.add(k); problems.push(name + ' throws at ' + where + ': ' + said(e)); }
    return null;
  }
  return v;
};
const RESULT = { score: 5, of: 5, stars: 3 };
['L1', 'L2', 'BI'].forEach((track) => {
  ['pre', 'g1', 'g2'].forEach((g) => {
    const list = C.sessions(g);
    list.forEach((s, i) => {
      /* every step that can be played (a step being written is never opened: unit 6, beside main's engine) */
      if (!s.ready) return;
      const st = Object.assign(C.sample(g, track, i), { home: g, cur: s.id });
      const where = s.id + ' ' + track;
      draw('Main', st, where);
      if (s.kind === 'night') {
        const tonight = draw('Tonight', st, where);
        const keys = C.gamesFor(s, track);
        /* a game the engine does not know cannot be opened; Tonight leaves it out */
        if (tonight && tonight.games && tonight.games.length !== keys.filter((k) => C.GAMES[k]).length) problems.push('Tonight at ' + where + ' lists ' + tonight.games.length + ' games, of ' + keys.join(', '));
        keys.forEach((k) => { if (C.GAMES[k]) draw(C.GAMES[k].screen, Object.assign({}, st, { game: k }), where + ' ' + k); });
      } else {
        draw('Check', st, where);
        draw('Shine', Object.assign({}, st, { cur: null, checks: Object.assign({}, st.checks, { [s.id]: RESULT }) }), where + ' lit');
      }
    });
    /* the grade played through: the path, the sky, the last star; the grown-ups' screen and their words */
    const all = Object.assign(C.sample(g, track, list.length), { home: g });
    ['Main', 'Sky', 'Shine', 'Grownups', 'Words'].forEach((n) => draw(n, all, g + ' played through ' + track));
  });
});

/* 2.º grado's unit 6: written where the engine can play it; else being written, as on main (its title and Spanish as
   they are, no night written), and a child with units 1 to 5 done finds «Noches en preparación» on the path */
{
  const u = C.units('g2').filter((x) => x.n === 6)[0];
  const written = !!u && (u.nights || []).some((n) => n.words && n.words.length);
  if (!u || C.norm(u.gn) !== 'Purahéi ha kũjererã' || u.es !== 'Canciones, rimas y trabalenguas') problems.push('unit 6 is «' + (u && u.gn) + '», «' + (u && u.es) + '»');
  if (written !== MIX.unit6) problems.push('unit 6 is ' + (written ? 'written' : 'being written') + ', not ' + (MIX.unit6 ? 'written' : 'being written'));
  const at = C.sessions('g2').findIndex((x) => x.unit === 6);
  const card = draw('Main', Object.assign(C.sample('g2', 'L2', at), { home: 'g2' }), 'g2 units 1 to 5 done');
  const title = card && card.card ? card.card.title : '?';
  if (!MIX.unit6 && title !== 'Noches en preparación') problems.push('with units 1 to 5 done, the path shows «' + title + '», not «Noches en preparación»');
  notes.push('unit 6 ' + (written ? 'written' : 'being written') + ', the path after unit 5: ' + title);
}
console.log(JSON.stringify({ drawn, problems, notes }));

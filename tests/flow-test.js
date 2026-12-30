process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
// Plays the App board's logic end to end in Node (no rendering): onboarding, then every step of a grade, game by game,
// on one track. Usage: node flow-test.js [track] [grade]. Also checks replays (and a unit reopened on the path) and a
// change of home language. Preescolar is played with no language of home, which it does not ask for: the track is the
// one chosen at its end, when 1.º grado is picked on the sky.
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
/* the same game at every play, so that a run can be compared with the last (the site gives each play its own salt) */
window.__tpSalt = '';
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse;
let now = 1e12; Date.now = () => now; const tick = (ms) => { now += ms || 1000; };
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const timers = [];
global.setTimeout = (fn) => { timers.push(fn); return timers.length; }; global.clearTimeout = () => {};
const flush = () => { while (timers.length) { tick(100); timers.shift()(); } };
const load = (name) => { const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8'); const js = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1]; return { Cls: new Function(js + '\nreturn Component;')(), src: s }; };
const holes = (src, v) => {
  const hs = [...src.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/\{\{\s*([\w.$]+)\s*\}\}/g)].map((m) => m[1]);
  const loops = {}; for (const m of src.matchAll(/<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"/g)) loops[m[2]] = m[1];
  const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  /* the first element of a loop's list, the list followed through the loops it sits in (an inner loop over grp.items:
     the items of the outer list's first grp); undefined for an empty list */
  const first = (name, inside = []) => {
    const path = loops[name], head = path.split('.')[0];
    let scope = v;
    if (loops[head] && head !== name && !inside.includes(head)) { const outer = first(head, inside.concat([name])); if (outer === undefined) return undefined; scope = { [head]: outer }; }
    const arr = get(scope, path);
    return Array.isArray(arr) ? arr[0] : undefined;
  };
  const miss = [];
  for (const h of hs) { if (/^(true|false|\d+)$/.test(h) || h === '$index') continue; const head = h.split('.')[0]; let val; if (loops[head]) { const it = first(head); if (it === undefined) continue; val = get({ [head]: it }, h); } else val = get(v, h); if (val === undefined) miss.push(h); }
  return miss;
};
const E = { preventDefault() {} };
const TRACK = process.argv[2] || 'L2';
const GRADE = process.argv[3] || 'g1';
const quiet = !!process.env.QUIET;
const problems = [];
const App = load('App');
const app = new App.Cls({});
for (const k of Object.keys(app.act)) { const f = app.act[k]; app.act[k] = (...a) => { tick(); return f(...a); }; }
const render = (name) => {
  const { Cls, src } = load(name);
  const c = new Cls({ app: C.view(app.state), act: app.act });
  /* as React does: drawn first, then mounted (a board schedules what plays by itself from what it drew) */
  let v = c.renderVals();
  if (c.componentDidMount) c.componentDidMount();
  v = c.renderVals();
  const miss = holes(src, v);
  if (miss.length) problems.push(name + ' missing ' + miss.join(','));
  if (name !== app.state.screen) problems.push('rendered ' + name + ' while screen is ' + app.state.screen);
  return { c, v };
};
const log = (label) => { if (!quiet) console.log(label + ' -> ' + app.state.screen + (app.state.cur ? ' cur=' + app.state.cur : '') + (app.state.game ? ' game=' + app.state.game : '')); };
/* Shine's button after the last star of a grade promises the next grade («El cielo: hacia 2.º grado») only when that
   grade can be played (some of its nights are written: written here from the lessons, not taken from the engine);
   else it reads «Ver el cielo», with the line that the next grade's nights are being written under it (none after the
   last grade); after any other star, «¡A caminar!» */
const writtenGrade = (g) => C.units(g).some((u) => (u.nights || []).some((n) => n.words && n.words.length));
const shineLabel = (state, g, v, where) => {
  const all = C.progress(state, g).shines;
  const next = C.ORDER()[C.ORDER().indexOf(g) + 1] || null;
  const label = next ? C.meta(next).label : '';
  const want = !all ? ['¡A caminar!', false, ''] : next && writtenGrade(next) ? ['El cielo: hacia ' + label, false, ''] : next ? ['Ver el cielo', true, 'Las noches de ' + label + ' se están escribiendo.'] : ['Ver el cielo', false, ''];
  const soon = v.soon || {};
  const got = [v.cta.es, !!soon.on, soon.on ? soon.text : ''];
  if (got.join(' | ') !== want.join(' | ')) problems.push(where + ': Shine shows «' + got[0] + '»' + (got[1] ? ' and «' + got[2] + '»' : '') + ', not «' + want[0] + '»' + (want[1] ? ' and «' + want[2] + '»' : ''));
};
/* a game to its end card, which a child looks at before going on: its button, and that of the star just lit, take no
   tap in their first moment (tpCourse.hasty) */
const look = () => { flush(); tick(1300); };
function playGame(scr) {
  let r = render(scr);
  for (let guard = 0; guard < 80; guard++) {
    r.v = r.c.renderVals();
    if (r.v.finished) break;
    /* the story: page by page, to its end card; a tale asks what will happen, and waits for a picture */
    if (scr === 'Story') { tick(); if (r.v.guessing && !r.v.guessed) r.v.guesses[0].pick(); else r.v.forward(E); flush(); continue; }
    if (scr === 'Meet') { tick(); r.v.next(); }
    else if (scr === 'Pick' || scr === 'Check') { r.v.options.forEach((o) => o.pick()); flush(); }
    else if (scr === 'Pairs') { const n = r.v.cards.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { r.v = r.c.renderVals(); r.v.cards[a].flip(); r.v = r.c.renderVals(); r.v.cards[b].flip(); flush(); } }
    else if (scr === 'Build' || scr === 'Letters') { for (let t = 0; t < 12; t++) { r.v = r.c.renderVals(); r.v.keys.forEach((k) => k.tap()); flush(); } }
    /* Say: the model plays by itself and «Upéi» works once it has; while «Upéi» still waits, the microphone is used.
       On a beat (the tongue twister, the song) every round is played: a tap on the microphone, and the round (its run,
       its turns) to its end, with its star; in the song's third round the child's next greeting waits for a tap too */
    else if (scr === 'Say') {
      flush(); r.v = r.c.renderVals();
      if (r.v.beat && r.v.beat.on) {
        const round = r.c.state.r;
        r.v.beat.tap(); flush(); r.v = r.c.renderVals();
        for (let k = 0; k < 4 && r.c.state.phase === 'wait'; k++) { tick(500); r.v.beat.tap(); flush(); r.v = r.c.renderVals(); }
        if (!(r.c.state.stars || {})[round]) problems.push(r.v.mode + ': round ' + (round + 1) + ' did not end at ' + app.state.cur);
      } else if (r.v.fwdOff === 'true' && r.v.mic && r.v.mic.tap) { r.v.mic.tap(); r.v = r.c.renderVals(); if (r.v.mic && r.v.mic.tap) r.v.mic.tap(); flush(); r.v = r.c.renderVals(); }
      r.v.forward(E);
    }
    /* the new games, as Pick: every answer of the round is tapped, then the round's timers run (a tap reads the
       board's state when it comes, so the taps after the right one are ignored) */
    else if (scr === 'YesNo') { (r.v.answers || []).forEach((o) => o.pick()); flush(); }
    else if (scr === 'Catch') { (r.v.stars || []).forEach((o) => o.pick()); flush(); }
    /* the order game: every card of the round tapped (the one that comes next goes into its slot, the others shake),
       then the round's timers run */
    else if (scr === 'Order') { (r.v.cards || []).forEach((o) => o.pick()); flush(); }
    /* the house: every thing of its rooms tapped (the one the instruction names obeys, the others say no) */
    else if (scr === 'House') { (r.v.rooms || []).forEach((m) => { m.lamp.pick(); m.tv.pick(); }); flush(); }
    /* the fireflies: every jar tapped (the word's own takes it in, the others say no) */
    else if (scr === 'Jars') { (r.v.jars || []).forEach((o) => { tick(); o.pick(); }); flush(); }
    /* the day: every part of it tapped */
    else if (scr === 'Day') { (r.v.times || []).forEach((o) => { tick(); o.pick(); }); flush(); }
    /* the rhea in the sky: every one of its stars tapped */
    else if (scr === 'Stars') { (r.v.stars || []).forEach((o) => { tick(); o.pick(); }); flush(); }
    /* why: every reason tapped */
    else if (scr === 'Why') { (r.v.whys || []).forEach((o) => { tick(); o.pick(); }); flush(); }
    /* the tales' map: every answer of the question tapped (a miss sends to the page that tells it) */
    else if (scr === 'Map') { (r.v.options || []).forEach((o) => { tick(); o.pick(); }); flush(); }
    /* who it is: every window tapped, then on to the next animal */
    else if (scr === 'Who') { (r.v.options || []).forEach((o) => { tick(); o.pick(); }); flush(); r.v.next(); }
    /* the riddles: every picture tapped (the first tap turns them up), then «Upéi» */
    else if (scr === 'Riddle') { if (r.v.guessing) (r.v.options || []).forEach((o) => { tick(); o.pick(); }); else { tick(); r.v.next.tap(); } flush(); }
    /* the child's own riddle: who hides, a clue, yes or no, whichever is there to be touched (a false clue is refused,
       and the next one tried), and on from the riddle's paper */
    else if (scr === 'Mine') { tick(); if (r.v.paper.on) r.v.next.go(); else if (r.v.options.length) r.v.options[guard % r.v.options.length].pick(); flush(); }
    /* the story to make: a card for each of its four choices, then each page told, by Mborevi'i and by the child; and
       the poem: three choices, told, and said by the child */
    else if (scr === 'Make' || scr === 'Verse') { tick(); if (r.v.making) r.v.options[0].pick(); else r.v.forward(E); flush(); }
  }
  r.v = r.c.renderVals();
  if (!r.v.finished) problems.push('did not finish ' + scr + ' at ' + app.state.cur);
  if (r.c.componentDidUpdate) r.c.componentDidUpdate();
  look();
  return r;
}
let r;
r = render('Welcome'); r.v.main(E); r.v = r.c.renderVals(); r.v.main(E); log('wake, then too fast');
if (app.state.screen !== 'Welcome') problems.push('a double tap on Welcome skipped ahead');
tick(); r.v.main(E); log('wake + go');
r = render('Grade'); const gi = r.v.groups.flatMap((g) => g.items).find((it) => it.code === GRADE); gi.pick(); r.v = r.c.renderVals(); r.v.next(E); log('pick ' + GRADE);
const home = () => { r = render('Home'); r.v.options[['L1', 'L2', 'BI'].indexOf(TRACK)].pick(); r.v = r.c.renderVals(); r.v.next(E); log('track ' + TRACK); };
if (GRADE !== 'pre') home();
r = render('Ready'); if (r.v.back.href !== (GRADE === 'pre' ? 'Grade' : 'Home') + '.dc.html') problems.push('the figure of ' + GRADE + ' goes back to ' + r.v.back.href);
r.v.next(E); log('ready');
if (app.state.track !== (GRADE === 'pre' ? null : TRACK)) problems.push(GRADE + ' starts on the track ' + app.state.track);
const total = C.sessions(GRADE).filter((s) => s.ready).length;
let opened = 0, shines = 0, recalls = 0;
for (let k = 0; k < 200 && opened < total; k++) {
  if (app.state.screen !== 'Main') { problems.push('expected Main, got ' + app.state.screen); break; }
  r = render('Main');
  if (!r.v.card || !r.v.card.go) break;
  r.v.card.go(E); opened++; log('open step');
  if (app.state.screen === 'Check') {
    r = playGame('Check'); r.v.done(E); log('checked');
    if (app.state.screen === 'Shine') { shines++; r = render('Shine'); look(); shineLabel(app.state, app.state.grade, r.v, 'after ' + C.progress(app.state, app.state.grade).lit + ' stars of ' + app.state.grade); r.v.cta.go(E); log('shine ->'); }
    if (app.state.screen === 'Sky') break;
    if (app.state.walk) { r = render('Main'); app.act.walked(); }
    continue;
  }
  for (let g = 0; g < 4; g++) {
    if (app.state.screen !== 'Tonight') break;
    r = render('Tonight'); r.v.cta.go(E); log('  game');
    let scr = app.state.screen;
    /* a night after the first opens on the words from before (tpCourse.RECALL), which lead to its first game */
    if (app.state.game === 'recall') {
      recalls++;
      r = playGame(scr); r.v.done(E); log('  the words from before');
      scr = app.state.screen;
      if (scr !== 'Meet' || Object.keys((app.state.done || {})[app.state.cur] || {}).length) problems.push('after the words from before: ' + scr + ', at ' + app.state.cur + ' with ' + JSON.stringify((app.state.done || {})[app.state.cur]));
    }
    r = playGame(scr);
    (r.v.done || r.v.forward)(E); log('  finished ' + scr);
    if (app.state.screen === 'Main') break;
  }
  if (app.state.walk) { r = render('Main'); app.act.walked(); }
}
const pg = C.progress(app.state, GRADE);
const nights = C.sessions(GRADE).filter((s) => s.ready && s.kind === 'night').length;
if (recalls !== nights - 1) problems.push('the words from before opened ' + recalls + ' of ' + nights + ' nights, not every one but the first');
console.log(TRACK, GRADE, 'steps opened', opened, 'of', total, '| lit', pg.lit + '/' + pg.total, '| shines', pg.shines, '| Shine screens', shines, '| stars', C.stars(app.state), '| now on', app.state.screen);
// a replay of a finished night: back to its games, no walk, nothing lost
const doneNight = C.sessions(GRADE).find((s) => s.kind === 'night' && C.complete(app.state, s));
if (doneNight) {
  const before = C.stars(app.state);
  app.act.go('Main'); app.act.open(doneNight.id, C.gamesFor(doneNight, TRACK)[0]);
  r = playGame(app.state.screen); (r.v.done || r.v.forward)(E);
  if (app.state.walk) problems.push('a replay started a walk');
  if (app.state.screen !== 'Tonight') problems.push('a replay went to ' + app.state.screen);
  if (C.stars(app.state) !== before) problems.push('a replay changed the stars');
  // a lit big star played again: back to the path, no Shine
  const lit = C.sessions(GRADE).find((s) => s.kind === 'check' && C.complete(app.state, s));
  if (lit) {
    app.act.go('Main'); app.act.open(lit.id);
    r = playGame('Check'); r.v.done(E);
    if (app.state.screen !== 'Main' || app.state.walk) problems.push('a replayed big star went to ' + app.state.screen + (app.state.walk ? ' with a walk' : ''));
  }
  /* a lit unit reopened on the path (the sky's card): its big star played again brings back words of the lit units
     before it only, and ends on that unit again, not on tonight's */
  const unitsOf = {};
  C.units(GRADE).forEach((u) => (u.nights || []).forEach((n) => (n.words || []).forEach((w) => { (unitsOf[C.fold(w.gn)] = unitsOf[C.fold(w.gn)] || []).push(u.n); })));
  const reopen = C.units(GRADE).filter((u) => u.n > 1 && C.complete(app.state, C.sessions(GRADE).find((s) => s.unit === u.n && s.kind === 'check')));
  const re = reopen[Math.floor(reopen.length / 2)];
  if (re) {
    app.act.go('Main'); app.act.view(re.n, GRADE);
    if (app.state.view !== re.n) problems.push('unit ' + re.n + ' was not reopened: view ' + app.state.view);
    else {
      app.act.open(C.checkId(GRADE, re.n));
      r = playGame('Check');
      const back = (r.c.qList || []).filter((w) => w.review);
      const from = (w) => (unitsOf[C.fold(w.gn)] || []).filter((n) => n < re.n && app.state.checks[C.checkId(GRADE, n)]);
      if (!back.length || back.length > C.REVIEW(re.n) || back.some((w) => !from(w).length)) problems.push('the big star of reopened unit ' + re.n + ' brought back ' + back.map((w) => w.gn + ' (units ' + (unitsOf[C.fold(w.gn)] || []).join(', ') + ')').join('; '));
      r.v.done(E);
      if (app.state.screen !== 'Main' || app.state.view !== re.n || app.state.walk) problems.push('the big star of reopened unit ' + re.n + ' played again ended on ' + app.state.screen + ', unit shown ' + C.view(app.state).path.unit.n);
      app.act.view(null);
    }
  }
  // the home language changes: nothing played is undone
  const lit0 = C.progress(app.state, GRADE).lit, done0 = C.progress(app.state, GRADE).done;
  ['L1', 'L2', 'BI'].filter((t) => t !== TRACK).forEach((t) => {
    const p = C.progress(Object.assign({}, app.state, { track: t }), GRADE);
    if (p.lit !== lit0 || p.done !== done0) problems.push('switching to ' + t + ' changed progress ' + done0 + '->' + p.done);
  });
  /* ...nor how what was played counts: the grown-ups' bars of the four abilities, and the ability tonight's list gives a
     game played, go by how each night was played (its record: by ear or reading), not by the language of home now */
  const asIf = (name, t, more) => { const { Cls } = load(name); return new Cls({ app: C.view(Object.assign({}, app.state, { track: t }, more || {})), act: app.act }).renderVals(); };
  const bars = (t) => asIf('Grownups', t).skills.map((x) => x.gn + ' ' + x.n).join(' | ');
  /* a night played whose catch, pairs or story would count otherwise on another track (heard on one, read on another) */
  const heardOrRead = C.sessions(GRADE).find((s) => s.kind === 'night' && C.complete(app.state, s) && ['catch', 'pairs', 'story'].some((k) => (app.state.done[s.id] || {})[k])
    && ['L1', 'L2', 'BI'].some((t) => C.isOral(s, t) !== C.isOral(s, TRACK)));
  const chips = (t) => (heardOrRead ? asIf('Tonight', t, { cur: heardOrRead.id }).games.filter((x) => /hecho/.test(x.aria)).map((x) => x.gn + ': ' + x.skillGn).join(' | ') : '');
  const bars0 = bars(TRACK), chips0 = chips(TRACK);
  ['L1', 'L2', 'BI'].filter((t) => t !== TRACK).forEach((t) => {
    if (bars(t) !== bars0) problems.push('switching to ' + t + ' changed the grown-ups\' count of the abilities: ' + bars0 + ' -> ' + bars(t));
    if (chips(t) !== chips0) problems.push('switching to ' + t + ' changed the abilities of the games played on ' + heardOrRead.id + ': ' + chips0 + ' -> ' + chips(t));
  });
  app.act.go('Main');
  if (app.state.cur) problems.push('back on the path the replayed step stayed open');
}
['Main', 'Sky', 'Grownups', 'Tonight'].forEach((n) => { app.act.go(n); render(n); });
/* Preescolar played through, 1.º grado picked on the sky: the language of home is asked for, then its path opens; it is
   the child's own grade from then on, as Preescolar shines */
if (GRADE === 'pre') {
  app.act.go('Sky'); app.act.grade('g1'); log('1.º grado picked on the sky');
  home();
  render('Main');
  if (app.state.screen !== 'Main' || app.state.grade !== 'g1' || app.state.home !== 'g1' || app.state.track !== TRACK) problems.push('1.º grado after Preescolar: ' + [app.state.screen, app.state.grade, app.state.home, app.state.track].join(', '));
  if (C.progress(app.state, 'pre').done !== total) problems.push('with 1.º grado in play Preescolar has ' + C.progress(app.state, 'pre').done + ' steps done, not ' + total);
}
/* every grade's last star (its every step done, as the walk ends a grade): Shine's button by the rule above */
{
  const { Cls } = load('Shine');
  C.ORDER().forEach((g) => {
    const st = Object.assign(C.sample(g, TRACK, C.sessions(g).length), { screen: 'Shine', home: g });
    shineLabel(st, g, new Cls({ app: C.view(st), act: app.act }).renderVals(), 'the last star of ' + g);
  });
}
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
/* a run that found problems fails (exit code 1), so that a script or a CI can tell */
process.exitCode = problems.length ? 1 : 0;

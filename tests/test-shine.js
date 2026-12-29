/* A big star's celebration (Shine), and what the app says once a grade is played through.
   - On every big star that can be played: the star is on its way, then lands, and what is lit is lit; the title, the
     line and the count are of that grade; the button waits until the star is there; with reduced motion the star is there,
     and the button answers, from the start.
   - The last star of a grade makes its figure shine. The great rhea of 3.º grado wakes: never before its last star has
     landed, on no other grade and no other star; the shapes are the star game's own (Stars: PART, the eye, the feathers),
     its five other stars are on it, and the Cross's three by its head; the ring and the glow rest, the new star keeps its
     face; and the line under the button says when the sky has the whole rhea at nightfall, never that it is there tonight.
   - No screen promises a grade whose nights are not written yet: the button says «El cielo: hacia» only of one that can
     be played.
   - The grown-ups' screen has a card for a grade played through, and for no other (nor with every star lit and a night
     left): with the next grade's name, that its nights are not written yet or where the path leads, how many words the
     path asks again, and the way to the last unit's words; the figure's outline is whole then.
   Usage: node tests/test-shine.js */
const child = require('./child.js');
const { C, load, E, TRACKS, run } = child;
const fs = require('fs'), path = require('path');
const problems = [];
const bad = (where, what) => { if (problems.length < 60) problems.push(where + ': ' + what); };
const Shine = load('Shine'), Grownups = load('Grownups');
const calm = (yes) => { window.matchMedia = () => ({ matches: yes }); };
const file = (name) => fs.readFileSync(path.join(__dirname, '..', 'project', name + '.dc.html'), 'utf8');

/* a grade written to its end, or as far as it is: the state right after one of its big stars (at: its place) */
const lit = (g, track, at) => Object.assign(C.sample(g, track, at + 1), { home: g, cur: null, screen: 'Shine' });
let stars = 0, woke = 0;
C.ORDER().forEach((g) => C.sessions(g).forEach((s, at) => {
  if (s.kind !== 'check' || !s.ready) return;
  TRACKS.forEach((track) => [false, true].forEach((still) => {
    const where = s.id + ' ' + track + (still ? ', reduced motion' : ''), st = lit(g, track, at), app = C.view(st), prog = C.progress(app, g), meta = C.meta(g);
    calm(still);
    const went = [], act = Object.assign({}, C.handlers(() => st, () => {}), { go: (to) => went.push(to) });
    const c = new Shine({ app, act });
    let v = c.renderVals();
    const whole = prog.lit === prog.total, wakes = whole && meta.sky === 'nanduguasu';
    if (!still && (v.bird.on || v.bird.starsO !== 1 || v.ring.o || v.outlineO !== v.fig.outlineO)) bad(where, 'before the star has landed: the bird ' + v.bird.on + ', its stars ' + v.bird.starsO + ', the ring ' + v.ring.o);
    c.componentDidMount();
    v = c.renderVals();
    if (!still) v.cta.go(E);
    if (went.length) bad(where, 'its button answers before the star is there');
    run(4000);
    v = c.renderVals();
    stars++;
    if (v.bird.on !== wakes) bad(where, 'the rhea ' + (v.bird.on ? 'wakes' : 'sleeps on') + ', ' + prog.lit + ' of ' + prog.total + ' stars lit');
    if (v.title !== (whole ? C.figure(meta.sky, prog.lit).gn + ' omimbi!' : "Vy'apavẽ!")) bad(where, 'its title is «' + v.title + '»');
    if (whole && v.sub.indexOf('Jugaste todas sus noches.') < 0) bad(where, 'the last star of a grade played through says «' + v.sub + '»');
    if (wakes) {
      woke++;
      const sky = C.sky(meta.sky).stars, count = (d) => (d.match(/M/g) || []).length;
      if (count(v.bird.small) !== sky.length - 1 || count(v.bird.cross) !== 3) bad(where, 'the bird has ' + count(v.bird.small) + ' stars on it and ' + count(v.bird.cross) + ' of the Cross');
      if (v.bird.starsO !== 0 || v.ring.o || v.outlineAnim !== 'none' || !(v.outlineO < v.fig.outlineO) || v.fresh.t !== 'scale(.8)') bad(where, 'with the bird awake: ' + JSON.stringify([v.bird.starsO, v.ring.o, v.outlineAnim, v.outlineO, v.fresh.t]));
      if (!v.soon.on || !/junio y julio/.test(v.soon.text) || !/anochecer/.test(v.soon.text) || /esta noche|hoy/i.test(v.soon.text)) bad(where, 'of when to look for it, it says «' + v.soon.text + '»');
    } else if (v.bird.small !== 'M0 0' || v.bird.cross !== 'M0 0' || v.bird.starsO !== 1 || !v.ring.o) bad(where, 'with no bird: ' + JSON.stringify([v.bird, v.ring.o]));
    const next = C.nextGrade(g), can = !!next && C.gradeReady(next);
    if (/hacia/.test(v.cta.es) && !(whole && can)) bad(where, 'its button promises «' + v.cta.es + '»');
    if (whole && !can && !wakes && !(v.soon.on && v.soon.text === 'Las noches de ' + C.meta(next).label + ' se están escribiendo.')) bad(where, 'under its button: «' + (v.soon.on ? v.soon.text : '') + '»');
    v.cta.go(E);
    if (went.join() !== (whole ? 'Sky' : 'Main')) bad(where, 'its button leads to ' + went.join());
    c.componentWillUnmount();
  }));
}));
calm(false);
if (stars < 60) bad('Shine', 'only ' + stars + ' celebrations were looked at');
const nan = C.ORDER().find((g) => C.meta(g).sky === 'nanduguasu'), over = C.sessions(nan).every((s) => s.ready);
if (over !== !!woke) bad('Shine', 'the rhea woke ' + woke + ' times, its grade ' + (over ? '' : 'not ') + 'written to its end');
if (!over) {
  /* its grade written in part: as if the last units were (all their steps done) */
  const st = Object.assign(C.sample(nan, 'L2', 0), { home: nan, cur: null, screen: 'Shine' }), list = C.sessions(nan);
  list.forEach((s) => { if (s.kind === 'check') st.checks[s.id] = { score: 5, of: 5, stars: 3 }; else st.done[s.id] = { meet: 1, pick: 1, say: 1 }; });
  const c = new Shine({ app: C.view(st) });
  if (c.renderVals().bird.on) bad(nan, 'the rhea is awake before the star has landed');
  c.state = { flown: true, landed: true };
  if (C.progress(C.view(st), nan).lit === C.progress(C.view(st), nan).total && !c.renderVals().bird.on) bad(nan, 'its figure whole, the rhea sleeps on');
  const es = c.renderVals().cta.es;
  if (/hacia/.test(es) && !C.gradeReady(C.nextGrade(nan))) bad(nan, 'its button promises «' + es + '»');
}

/* the bird's shapes are the star game's */
{
  const S = file('Stars'), H = file('Shine'), bird = (/<g data-bird=""[^>]*>([\s\S]*?)<path d="\{\{ bird\.small \}\}"/.exec(H) || [])[1] || '';
  const PART = {};
  S.replace(/^(\w+): \{ d: '([^']+)', c: '(#\w+)' \}/gm, (x, k, d, c) => { PART[k] = [d, c]; });
  const drawn = {};
  bird.replace(/<path d="([^"]+)" fill="(#\w+)"\/>/g, (x, d, c) => { drawn[d] = c; });
  if (Object.keys(PART).length !== 10) bad('Stars', 'has ' + Object.keys(PART).length + ' parts of the bird, not ten');
  Object.keys(PART).forEach((k) => { if (drawn[PART[k][0]] !== PART[k][1]) bad('the rhea on Shine', 'its ' + k + ' is not the star game\'s'); });
  const face = (/<g opacity="\{\{ bird\.face \}\}"[^>]*>(.*?)<\/g>/.exec(S) || [])[1], quill = (/<path d="(M35 49[^"]+)"/.exec(S) || [])[1];
  if (!face || bird.indexOf(face) < 0) bad('the rhea on Shine', 'its eye is not the star game\'s');
  if (!quill || bird.indexOf(quill) < 0) bad('the rhea on Shine', 'its feathers are not the star game\'s');
  const CROSS = (/^const CROSS = (\[.*?\]);/m.exec(S) || [])[1] || '[]', three = (/cross: wake \? (\[\[.*?\]\])\.map/.exec(H) || [])[1] || '[]';
  if (JSON.stringify(JSON.parse(CROSS).slice(0, 3)) !== JSON.stringify(JSON.parse(three))) bad('the rhea on Shine', 'the Cross is ' + three + ', in the star game ' + CROSS);
}

/* the grown-ups' card for a grade played through */
let cards = 0;
C.ORDER().filter((g) => C.gradeReady(g)).forEach((g) => TRACKS.forEach((track) => {
  const list = C.sessions(g), full = list.every((s) => s.ready), next = C.nextGrade(g);
  const see = (st) => new Grownups({ app: C.view(Object.assign(st, { home: g, cur: null, screen: 'Grownups' })), act }).renderVals();
  const went = [], act = Object.assign({}, C.handlers(() => ({}), () => {}), { words: (n) => went.push(n) });
  for (let n = 0; n < list.length && list[n].ready; n++) {
    const v = see(C.sample(g, track, n));
    if (v.over.on || v.rim.dash === 'none') bad(g + ' ' + track + ', ' + n + ' steps played', 'says «' + v.over.title + '», its outline ' + v.rim.dash);
  }
  const where = g + ' ' + track + ' played through', st = C.sample(g, track, list.filter((s) => s.ready).length);
  if (!full) { if (see(st).over.on) bad(where, 'written in part, it says it is all played'); return; }
  cards++;
  /* every star lit, and a night passed over on the way (a grown-up opened its unit): not all played */
  const by = list.filter((s) => s.kind === 'night').pop(), left = C.sample(g, track, list.length);
  delete left.done[by.id];
  if (!C.progress(C.view(Object.assign({}, left, { home: g })), g).shines || see(left).over.on) bad(where, 'with ' + by.id + ' left to play it says «' + see(left).over.title + '»');
  const v = see(st), label = C.meta(next).label, can = C.gradeReady(next);
  if (!v.over.on || v.over.title !== 'Ya jugó todo ' + C.meta(g).label || v.rim.dash !== 'none') bad(where, 'its card says «' + v.over.title + '», its outline ' + v.rim.dash);
  if ((v.over.line.indexOf(label + ' todavía no tiene noches.') >= 0) === can || (v.over.line.indexOf('de ahí a ' + label) >= 0) !== can) bad(where, 'of ' + label + ' it says «' + v.over.line + '»');
  const asks = /de a (tres|cinco)\./.exec(v.over.line);
  if (!!asks === can || (asks && asks[1] !== (C.recallMost(g) === 5 ? 'cinco' : 'tres'))) bad(where, 'of the words asked again it says «' + v.over.line + '»');
  const last = C.units(g).filter((u) => (u.nights || []).some((x) => (x.words || []).length)).pop().n;
  v.over.go(E);
  if (went.join() !== String(last) || v.over.link.indexOf('unidad ' + last) < 0) bad(where, '«' + v.over.link + '» leads to the words of unit ' + went.join());
}));
if (cards < 9) bad('the grown-ups\' card', 'only ' + cards + ' grades played through were looked at');

console.log(stars + ' celebrations of a big star, the rhea awake on ' + woke + ' of them; ' + cards + ' cards of a grade played through');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

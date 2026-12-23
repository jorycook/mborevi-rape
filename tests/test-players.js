/* Several children on one phone («¿Quién va a jugar?»: Players), and the unit a grown-up opened: what is kept of each
   child, and that nothing of it is ever lost or mixed. The real App (project/App.dc.html) on the real engine, each copy
   of the app that is open in a window of its own (vm), all of them over one phone's storage: what one keeps the others
   are told only when the phone tells them (tell), as with a tab that sleeps.
   - One child: the record is, letter for letter, what it was before the players; no other key is written, no board
     asks who plays, the path has no chip.
   - A child added: the animal of the one who was alone, then the new one's (none that is taken), the grades, not the
     language of home; Back at each step; six at most; the first child's record not touched. On a phone with no room,
     or that keeps nothing: it says so, and the phone is as it was.
   - Two and more: the app opens on who plays; each child's path, nights and stars their own; the language of home and
     the voice the phone's, also for a child added, or started over, in a copy that was not told of a change.
   - Children in Preescolar, who are not asked the language of home: the first and the second, their first steps and a
     later grade, which asks for it (once for all of them); started over, and taken away.
   - Two copies open at once: on two children, on the same one; a child taken away, or started over, in one of them is
     not written back by the other, told or not, also when another child has taken that place since.
   - A child taken away, the first one too: the others whole, the first of them under the page's own key; down to one,
     the app as it was with one.
   - «Empezar de cero» for the child who plays alone; what the error screen sets aside comes back to its own child.
   - A full phone: what cannot be written stays with its child while the page is open.
   - A list, or a child's record, that a newer version wrote is left as it is; a version from before the players reads
     and writes the first child's record, and leaves the others and the list alone; beside an App that has no board to
     choose on, the first child plays; on the canvas (no key) there is nothing of all this.
   - The unit a grown-up opened: the app opens on it again, each child's own, in its grade, until it is put away or
     all done; a unit renamed is still found, one this copy does not have stays in the record. Another unit's words read
     meanwhile, or a later grade that waits for the language of home, leave it where it is.
   - A child whom the app sent to a lower grade is told of new nights in their own; one who went there by themselves is
     not; a record from before says it by what was played.
   - The boards: Players on its own; its animals; «QUIÉN JUEGA» on the grown-ups' screen, what it says and asks.
   Without the git history (a copy of the files alone) the version from before is not played.
   Usage: node tests/test-players.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const vm = require('vm');
const { execFileSync } = require('child_process');
const KEY = 'mborevi-rape', LIST = KEY + '-players', at = (n) => (n > 1 ? KEY + '-' + n : KEY);
/* the last version on the site before the players */
const LAST = '25adc67';
const problems = [];
let checked = 0;
const check = (what, ok, got) => { checked++; if (!ok && problems.length < 60) problems.push(what + (got === undefined ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)).slice(0, 400))); };
const same = (what, got, want) => check(what, got === want, got === want ? '' : 'got ' + String(got).slice(0, 300) + ' | want ' + String(want).slice(0, 300));
let now = 1790000000000; // each tap is a second after the one before

/* ---------- a phone, and the copies of the app open on it ---------- */
const source = (f, rev) => (rev ? execFileSync('git', ['show', rev + ':project/' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64e6 }) : fs.readFileSync('project/' + f, 'utf8'));
const scripts = {};
const script = (f, rev) => {
  const k = (rev || '') + ':' + f;
  if (!scripts[k]) {
    const s = source(f, rev);
    scripts[k] = new vm.Script(/\.html$/.test(f) ? '(function () {' + /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1] + '\nreturn Component; }())' : s, { filename: k });
  }
  return scripts[k];
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/* what its browser keeps. room: how many characters fit (a full phone has none to spare); shut: nothing is written;
   blind: nothing can be read either; build: the version of the app that the site gives it */
const phoneOf = (kept) => {
  const ph = { kept: Object.assign({}, kept), room: Infinity, shut: false, blind: false, open: [], build: 'one', wrote: [] };
  ph.size = () => Object.keys(ph.kept).reduce((n, k) => n + k.length + ph.kept[k].length, 0);
  ph.text = () => JSON.stringify(Object.keys(ph.kept).sort().map((k) => [k, ph.kept[k]]));
  ph.keys = () => Object.keys(ph.kept).sort().map((k) => k.replace(KEY, '')).join();
  ph.rec = (n) => JSON.parse(ph.kept[at(n)] || 'null');
  ph.list = () => (JSON.parse(ph.kept[LIST] || '{}').list || []).map((p) => p.n + ' ' + p.pic).join();
  /* every other copy is told of what changed, as a browser does */
  ph.tell = () => ph.open.forEach((p) => { const mail = p.mail.splice(0); mail.forEach((key) => { if (p.on.storage) p.on.storage({ key }); p.settle(); }); });
  return ph;
};
const storageOf = (ph, page) => {
  const changed = (k) => { ph.wrote.push(k); ph.open.forEach((p) => { if (p !== page) p.mail.push(k); }); };
  return {
    getItem(k) { if (ph.blind) throw new Error('SecurityError'); return own(ph.kept, k) ? ph.kept[k] : null; },
    setItem(k, v) {
      const text = String(v), had = own(ph.kept, k) ? k.length + ph.kept[k].length : 0;
      if (ph.shut || ph.blind || ph.size() - had + k.length + text.length > ph.room) throw new Error('QuotaExceededError');
      if (own(ph.kept, k) && ph.kept[k] === text) return;
      ph.kept[k] = text;
      changed(k);
    },
    removeItem(k) { if (ph.blind) throw new Error('SecurityError'); if (own(ph.kept, k)) { delete ph.kept[k]; changed(k); } }
  };
};
/* a copy of the app opened there. rev: a version from before, whole; screens: the App's, as this engine is told them;
   renamed: names of lessons that have changed since; canvas: no page to keep anything */
const open = (ph, opt) => {
  const o = opt || {}, on = {};
  const page = { mail: [], on, ph };
  const w = { console, setTimeout: () => 0, clearTimeout() {}, navigator: {}, document: { addEventListener() {}, removeEventListener() {} }, now: () => now };
  w.window = w;
  w.addEventListener = (t, f) => { on[t] = f; };
  w.removeEventListener = (t) => { delete on[t]; };
  w.localStorage = storageOf(ph, page);
  if (!o.canvas) w.__tpSite = { key: KEY, build: () => ph.build, shows() {} };
  let dirty = false;
  w.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); dirty = true; } };
  vm.createContext(w);
  vm.runInContext('Date.now = function () { return window.now(); };', w);
  ['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => script(f, o.rev).runInContext(w));
  if (o.renamed) w.__tpRenamed = Object.assign({}, w.__tpRenamed, o.renamed);
  if (o.lessons) o.lessons(w);
  const C = page.C = w.tpCourse;
  page.w = w;
  ph.open.push(page);
  const App = script('App.dc.html', o.rev).runInContext(w);
  if (o.screens) Object.defineProperty(C, 'screens', { get: () => o.screens, set() {} });
  page.app = new App({});
  /* drawn again after each change, as the runtime does */
  page.settle = () => { for (let k = 0; k < 9 && dirty; k++) { dirty = false; page.app.renderVals(); page.app.componentDidUpdate(); } if (dirty) problems.push('the app never settles'); };
  page.app.renderVals();
  page.app.componentDidMount();
  page.settle();
  page.st = () => page.app.state;
  page.view = () => C.view(page.app.state);
  page.act = new Proxy(page.app.act, { get: (a, k) => (typeof a[k] === 'function' ? (...x) => { now += 1000; const r = a[k](...x); page.settle(); return r; } : a[k]) });
  const boards = {};
  /* a board as the App draws it: kept while it shows (its own state), or drawn once */
  page.mount = (name) => { const c = new (boards[name] = boards[name] || script(name + '.dc.html', o.rev).runInContext(w))({ app: page.view(), act: page.act }); return { c, v: () => { c.props = { app: page.view(), act: page.act }; return c.renderVals(); } }; };
  page.board = (name) => page.mount(name).v();
  page.alone = (name) => new (script(name + '.dc.html', o.rev).runInContext(w))({}).renderVals();
  /* tonight's step played: its id */
  page.night = (id) => {
    const s = id ? C.session(id) : page.view().step;
    page.act.open(s.id);
    if (page.st().cur !== s.id) return s.id; // (its child is gone: the copy has gone on to who plays now)
    if (s.kind === 'check') { page.act.checked(5, 5); if (page.st().screen === 'Shine') page.act.go('Main'); return s.id; }
    for (let k = 0; k < 9 && page.st().screen === 'Tonight'; k++) page.act.finish(page.view().game);
    page.act.walked();
    return s.id;
  };
  page.close = () => { ph.open.splice(ph.open.indexOf(page), 1); };
  page.again = (more) => { page.close(); return open(ph, more); };
  return page;
};
/* the first steps of a child: the grade, the language of home, the figure of the grade */
const start = (pg, g, track) => { if (pg.st().screen === 'Welcome') pg.act.go('Grade'); pg.act.startGrade(g); if (track) pg.act.track(track); pg.act.go('Main'); };
/* a child added from the grown-ups' screen (mine: the animal of the one who was alone) */
const add = (pg, pic, mine) => { pg.act.go('Grownups'); pg.act.add(); if (mine) pg.act.pick(mine, true); pg.act.pick(pic, false); };
const nights = (ph, n) => { const r = ph.rec(n) || {}; return Object.keys(r.done || {}).sort().map((g) => g + ' ' + Object.keys(r.done[g]).filter((x) => r.done[g][x].ok).length).join(); };
const where = (pg) => { const s = pg.st(); return s.screen + (s.who === undefined ? '' : ' ' + s.who) + (s.grade ? ' ' + s.grade : '') + (s.view ? ' unit ' + s.view : ''); };
/* a phone with children who have each played some nights: pics, grades and nights */
const family = (list) => {
  const ph = phoneOf();
  let pg = open(ph);
  list.forEach(([pic, g, n], i) => {
    if (i === 1) add(pg, pic, list[0][0]); else if (i) add(pg, pic);
    if (g) { start(pg, g, i ? null : 'L2'); for (let k = 0; k < n; k++) pg.night(); }
  });
  if (list.length > 1 && !list[list.length - 1][1]) pg.act.back();
  pg.close();
  return ph;
};

/* ---------- one child: as before the players ---------- */
/* a first visit on: the text kept after each step, and what it is to be, letter for letter */
const alone = (pg, told) => {
  const ph = pg.ph, C = pg.C, s = C.sessions('g1'), games = C.gamesFor(s[0], 'L2');
  const done = '"' + C.keptName(s[0]).slice(3) + '":{' + [games[0], C.isOral(s[0], 'L2') ? 'ear' : 'eye'].concat(games.slice(1), 'ok').map((g) => '"' + g + '":1').join() + '}';
  const said = s[0].data.words.map((w) => C.fold(w.gn)), words = (list) => list.map((w) => '"' + w + '":0').join();
  const step = (what, want) => told(what, ph.kept[KEY], want);
  step('nothing yet', undefined);
  pg.act.go('Grade');
  step('the start left', '{"v":2,"started":true,"done":{},"checks":{}}');
  pg.act.startGrade('g1');
  step('a grade', '{"v":2,"started":true,"grade":"g1","home":"g1","done":{},"checks":{}}');
  pg.act.track('L2');
  pg.act.go('Main');
  const head = '{"v":2,"started":true,"grade":"g1","home":"g1","track":"L2",';
  step('the language of home', head + '"done":{},"checks":{}}');
  pg.night();
  step('a night', head + '"asked":{"g1":{' + words(said) + '}},"done":{"g1":{' + done + '}},"checks":{}}');
  pg.act.go('Grownups');
  pg.act.save({ voice: false });
  step('the voice off', head + '"voice":false,"asked":{"g1":{' + words(said) + '}},"done":{"g1":{' + done + '}},"checks":{}}');
  pg.act.save({ voice: true });
  pg.act.go('Main');
  pg.act.open(s[3].id);
  pg.act.tried(s[0].data.words[0].gn, false);
  pg.act.checked(3, 5);
  step('a big star, a word missed', head + '"missed":{"g1":["' + said[0] + '"]},"asked":{"g1":{' + words(said.slice(1)) + ',"' + said[0] + '":1}},"done":{"g1":{' + done + '}},"checks":{"g1":{"' + C.keptName(s[3]).slice(3) + '":{"score":3,"of":5,"stars":2}}}}');
};
{
  const ph = phoneOf(), pg = open(ph);
  alone(pg, (what, got, want) => same('with one child the record is what it was before the players, after ' + what, got, want));
  check('…and no other key is written', ph.keys() === '' && ph.wrote.every((k) => k === KEY || k === KEY + '-probe'), [...new Set(ph.wrote)]);
  pg.act.go('Main');
  const none = (p, what) => {
    const v = p.view(), who = p.board('Main').who;
    check('with one child ' + what, v.players.list.length === 0 && !who.on && who.gap === '8px' && who.pad === '16px' && who.padStars === '12px', { list: v.players.list, who });
  };
  none(pg, 'the path has no chip, and stands as it did');
  const text = ph.text(), two = pg.again();
  check('…the app opens on the path again, and asks nobody who plays', where(two) === 'Main 1 g1' && two.C.depth(two.st()) === 0, where(two));
  none(two, 'the path has no chip after a reload');
  same('…and nothing is written by opening it', ph.text(), text);
}

/* ---------- a child added ---------- */
const asks = (pg) => { const a = pg.view().asking; return pg.st().screen !== 'Players' ? pg.st().screen : !a ? 'who' : (a.mine ? 'mine ' : 'new ') + a.pics.length + (a.cannot ? ', cannot' : ''); };
const cards = (pg) => pg.board('Players').kids.map((k) => k.aria + (k.start ? ' +' : '')).join(' | ');
{
  const ph = phoneOf();
  let pg = open(ph);
  start(pg, 'g1', 'L2'); pg.night(); pg.night();
  const before = ph.text(), first = ph.kept[KEY];
  pg.act.go('Grownups');
  let who = pg.board('Grownups').who;
  check('with one child «QUIÉN JUEGA» says why, and offers to add', who.on && who.canAdd && !who.hasNo && who.rows.length === 0 && /cada quien puede tener su propio camino/.test(who.note), who.note);
  who.add();
  let b = pg.board('Players');
  check('first, which animal is the one of the child who plays: whose path it is, by its grade and stars', asks(pg) === 'mine 9' && b.head.title === 'Primero, el animal de quien ya juega'
    && b.head.line.indexOf('Está en 1.º grado y tiene 6 estrellas. ') === 0 && b.animals.list.length === 9 && b.kids.length === 0, asks(pg) + ' «' + b.head.line + '»');
  check('…Back from it goes to the grown-ups\' screen', pg.C.depth(pg.st()) === 2 && pg.C.up(pg.st()) === 'Grownups' && b.back.aria === 'Volver a Para grandes', b.back.aria);
  b.animals.list.filter((a) => a.aria === 'El gato')[0].pick();
  b = pg.board('Players');
  check('then the new child\'s: the one taken is not offered', asks(pg) === 'new 8' && b.head.title === 'Ahora, el animal de quien empieza' && !b.animals.list.some((a) => a.aria === 'El gato'), asks(pg));
  check('…Back goes one animal back', pg.C.depth(pg.st()) === 3 && b.back.aria === 'Volver al animal de quien ya juega', b.back.aria);
  pg.act.back();
  check('…and then to the grown-ups\' screen', asks(pg) === 'mine 9', asks(pg));
  pg.act.back();
  check('…with nothing written', asks(pg) === 'Grownups' && ph.text() === before && where(pg) === 'Grownups 1 g1', where(pg));
  add(pg, 'jagua', 'mbarakaja');
  same('added: the list', ph.kept[LIST], '{"v":1,"list":[{"n":1,"pic":"mbarakaja"},{"n":2,"pic":"jagua"}]}');
  same('…the first child\'s record is not touched', ph.kept[KEY], first);
  check('…the new one\'s has the phone\'s language of home, and nothing else', JSON.stringify(Object.keys(ph.rec(2))) === '["v","track","wipes","done","checks"]' && ph.rec(2).track === 'L2' && ph.keys() === ',-2,-players', ph.kept[at(2)]);
  check('…and starts on the grades, whose way back asks who plays', where(pg) === 'Grade 2' && pg.st().from === 'Players' && pg.C.depth(pg.st()) === 1 && pg.C.up(pg.st()) === 'Players', where(pg));
  pg.act.startGrade('pre');
  check('the language of home is not asked again', where(pg) === 'Ready 2 pre' && pg.st().track === 'L2' && pg.C.depth(pg.st()) === 2, where(pg));
  pg.act.back();
  check('…Back goes to the grades', where(pg) === 'Grade 2 pre' && pg.st().from === 'Players', where(pg));
  pg.act.back();
  check('…and to who plays, where Back leaves', where(pg) === 'Players 0' && asks(pg) === 'who' && pg.C.depth(pg.st()) === 0 && pg.C.up(pg.st()) === null, where(pg));
  check('…on a card for each', cards(pg) === 'El gato: 1.º grado, 6 estrellas | El perro: Preescolar, 0 estrellas', cards(pg));
  pg.act.play('jagua');
  check('a grade picked and left is theirs: their path', where(pg) === 'Main 2 pre', where(pg));
  pg.night();
  check('what they play is kept under their own number', nights(ph, 2) === 'pre 1' && ph.kept[KEY] === first, ph.keys());
  const main = pg.board('Main').who;
  check('the path has the animal of the one who plays', main.on && main.aria === 'Juega el perro. Tocá para cambiar quién juega' && main.gap === '6px', main.aria);
  main.go();
  check('…and a tap on it asks who plays', where(pg) === 'Players 0' && cards(pg) === 'El gato: 1.º grado, 6 estrellas | El perro: Preescolar, 3 estrellas', cards(pg));
  pg = pg.again();
  const text = ph.text();
  check('the app opens on who plays', where(pg) === 'Players 0' && !pg.board('Players').adding && ph.text() === text, where(pg));
  pg.act.play('mbarakaja');
  check('…and a tap opens that child\'s path, on their own night', where(pg) === 'Main 1 g1' && pg.view().stars === 6 && pg.view().step.id === pg.C.sessions('g1')[2].id, where(pg));
  /* a third, a child who has not started; and as many as a phone can have */
  pg.act.go('Grownups'); pg.act.add();
  check('a third child\'s animal is asked for with no «Ahora»: no other question came before it', asks(pg) === 'new 7' && pg.board('Players').head.title === 'El animal de quien empieza', [asks(pg), pg.board('Players').head.title]);
  pg.act.pick('guyra', false);
  pg.act.back();
  check('a third child is asked for only their own animal; not started, their card says «Empezar»', ph.list() === '1 mbarakaja,2 jagua,3 guyra' && / \| El pájaro: empezar \+$/.test(cards(pg)), cards(pg));
  pg.act.play('guyra');
  check('…and opens on the grades', where(pg) === 'Grade 3' && pg.st().from === 'Players', where(pg));
  pg.act.startGrade('g1'); pg.act.go('Main');
  ['pira', 'vaka', 'kururu'].forEach((pic) => { add(pg, pic); pg.act.back(); pg.act.play('mbarakaja'); });
  pg.act.go('Grownups');
  who = pg.board('Grownups').who;
  check('six children, and no more', ph.list().split(',').length === 6 && who.rows.length === 6 && !who.canAdd && who.no === 'En un aparato pueden jugar hasta seis.', ph.list());
  const six = ph.text();
  pg.act.add(); pg.act.pick('ryguasu', false);
  check('…asked for all the same (the sixth added meanwhile, in another copy), the grown-ups\' screen says so again', asks(pg) === 'Grownups' && ph.text() === six, asks(pg));
}
/* the new child's first steps: each screen's own back button goes where the phone's Back does, one screen back each
   time, also where the language of home is asked for in between (nobody on this phone has one) */
[true, false].forEach((known) => {
  const ph = family([['jagua', 'g1', 1], ['guyra', null]]), E = { preventDefault() {} }, went = [];
  if (!known) [1, 2].forEach((n) => { const r = ph.rec(n); delete r.track; ph.kept[at(n)] = JSON.stringify(r); });
  const pg = open(ph), to = (fn) => { fn(); went.push(where(pg)); }, own = () => pg.board(pg.st().screen).back.go(E);
  to(() => pg.act.play('guyra'));
  to(() => pg.act.startGrade('g1'));
  if (!known) { to(own); to(() => pg.act.startGrade('g2')); to(() => pg.act.track('BI')); to(own); }
  to(own); to(own);
  const g = known ? 'g1' : 'g2';
  same('the first steps of a child added, ' + (known ? 'the language of home known' : 'no language of home on the phone') + ', by the screens\' own back buttons', went.join(', '),
    ['Grade 2'].concat(known ? [] : ['Home 2 g1', 'Grade 2 g1', 'Home 2 g2'], 'Ready 2 ' + g, known ? [] : 'Home 2 g2', 'Grade 2 ' + g, 'Players 0').join(', '));
});
/* two copies add at once: an animal taken in the other is asked for again, and each child added is there */
{
  const ph = family([['jagua', 'g1', 1]]), a = open(ph), b = open(ph);
  [a, b].forEach((p) => { p.act.go('Grownups'); p.act.add(); });
  a.act.pick('jagua', true); a.act.pick('guyra', false);
  b.act.pick('mbarakaja', true);
  check('the child alone until now gets an animal in one copy: the other asks for the new one\'s', asks(b) === 'new 7' && ph.list() === '1 jagua,2 guyra', asks(b) + ' ' + ph.list());
  b.act.pick('guyra', false);
  check('…an animal taken meanwhile is asked for again', asks(b) === 'new 7' && ph.list() === '1 jagua,2 guyra', asks(b));
  b.act.pick('vaka', false);
  check('…and the two added are both there', ph.list() === '1 jagua,2 guyra,3 vaka' && where(b) === 'Grade 3' && where(a) === 'Grade 2', ph.list());
}
/* a phone with no room: for the record; for the list, once the record is in; and one that keeps nothing */
[['the record', 20], ['the list', 120]].forEach(([what, room]) => {
  const ph = family([['jagua', 'g1', 2]]), pg = open(ph), before = ph.text();
  pg.act.go('Grownups'); pg.act.add(); pg.act.pick('jagua', true);
  ph.room = ph.size() + room;
  pg.act.pick('guyra', false);
  const b = pg.board('Players');
  check('no room for ' + what + ': it says so', asks(pg) === 'new 8, cannot' && b.cannot, asks(pg));
  same('…and the phone is as it was', ph.text(), before);
  check('…as is the child who plays, who is still kept', where(pg) === 'Players 1 g1' && pg.view().stars === 6 && pg.C.keeps() && !pg.C.cannotKeep(), where(pg));
  ph.room = Infinity;
  pg.act.pick('guyra', false);
  check('…with room again it can be done', ph.list() === '1 jagua,2 guyra' && where(pg) === 'Grade 2', where(pg));
});
{
  const ph = phoneOf();
  ph.shut = true;
  const pg = open(ph);
  start(pg, 'g1', 'L2');
  pg.act.go('Grownups');
  const who = pg.board('Grownups').who;
  check('a browser that keeps nothing: the section says that it cannot', who.on && !who.canAdd && /^Este navegador no puede guardar otro camino/.test(who.no), who.no);
  pg.act.add(); pg.act.pick('jagua', true); pg.act.pick('guyra', false);
  check('…and nobody is added', asks(pg) === 'new 8, cannot' && ph.keys() === '', asks(pg));
  ph.blind = true;
  const dark = pg.again();
  start(dark, 'g1', 'L2'); dark.night(); dark.act.go('Grownups'); dark.act.add(); dark.act.pick('jagua', true); dark.act.pick('guyra', false);
  check('…nor where nothing can be read', asks(dark) === 'new 8, cannot' && dark.view().stars === 3, asks(dark));
}

/* ---------- what is the phone's: the language of home and the voice ---------- */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1], ["ka'i", 'g2', 1]]), a = open(ph), b = open(ph);
  const had = [1, 2, 3].map((n) => nights(ph, n)).join(' ');
  a.act.play('jagua'); b.act.play('guyra');
  a.act.go('Grownups'); a.act.save({ voice: false }); a.act.go('Home', 'Grownups'); a.act.track('L1');
  const phones = () => [1, 2, 3].map((n) => ph.rec(n).track + (ph.rec(n).voice === false ? ' off' : '')).join();
  check('a change of either is written for every child', phones() === 'L1 off,L1 off,L1 off' && [1, 2, 3].map((n) => nights(ph, n)).join(' ') === had, phones());
  b.night();
  check('…and a copy opened before it does not put its own back', phones() === 'L1 off,L1 off,L1 off' && nights(ph, 2) === 'pre 2', phones());
  a.act.go('Main');
  add(a, 'vaka');
  check('a new child gets the ones in use', ph.rec(4).track === 'L1' && ph.rec(4).voice === false && a.st().voice === false && a.st().track === 'L1', ph.kept[at(4)]);
  a.act.back(); a.act.play("ka'i"); a.act.go('Grownups'); a.act.save({ voice: true }); a.act.go('Players'); a.act.play('jagua');
  check('the voice follows whoever plays next', a.st().voice === true && a.st().who === 1 && [1, 2, 3, 4].every((n) => ph.rec(n).voice === undefined), where(a));
}
/* …also for what starts in a copy that was open before a change, and was told nothing of it: a child added there, and
   one who starts over */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph), c = open(ph), own = (n) => ph.rec(n).track + ' ' + (ph.rec(n).voice !== false);
  a.act.play('jagua'); b.act.play('jagua'); c.act.play('guyra');
  a.act.go('Grownups'); a.act.save({ voice: false }); a.act.go('Home', 'Grownups'); a.act.track('L1');
  check('(a copy left open goes on with the ones it has)', [b, c].every((p) => p.st().track === 'L2' && p.st().voice === true), b.st().track + ' ' + c.st().track);
  add(b, 'vaka');
  check('a child added in it gets the phone\'s, not its own', where(b) === 'Grade 3' && own(3) === 'L1 false' && b.st().track === 'L1' && b.st().voice === false, own(3) + ', ' + b.st().track + ' ' + b.st().voice);
  c.act.go('Grownups');
  check('…and one who starts over there too', c.act.startOver() === true && where(c) === 'Grade 2' && own(2) === 'L1 false' && own(1) === 'L1 false', own(2));
}
/* …and a change that a full phone did not keep is the last one all the same, once a child starts over, which leaves
   room for it: every child's */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('jagua');
  ph.room = ph.size();
  pg.night(); pg.act.go('Grownups'); pg.act.save({ voice: false });
  check('(the voice switched off on a full phone is not kept)', pg.st().voice === false && ph.rec(1).voice === undefined && nights(ph, 1) === 'g1 1', ph.kept[KEY].slice(0, 60));
  check('…it is once a child starts over, and the other child\'s is off too', pg.act.startOver() === true && where(pg) === 'Grade 1' && [1, 2].every((n) => ph.rec(n).voice === false && ph.rec(n).track === 'L2') && pg.st().voice === false, [1, 2].map((n) => ph.kept[at(n)].slice(0, 60)).join(' | '));
}

/* ---------- children in Preescolar: no language of home yet ---------- */
const spoken = (ph) => Object.keys(ph.kept).filter((k) => /^mborevi-rape(-\d+)?$/.test(k)).sort().map((k) => JSON.parse(ph.kept[k]).track || 'none').join();
/* a child in Preescolar, never asked, with a night played; and a second one, as far as their grade (g), or not even
   that far */
const little = (g) => { const ph = phoneOf(), pg = open(ph); start(pg, 'pre', null); pg.night(); add(pg, 'guyra', 'jagua'); if (g) pg.act.startGrade(g); return [ph, pg]; };
{
  const went = [], [ph, pg] = little('pre'), to = (fn) => { fn(); went.push(where(pg)); }, own = () => pg.board(pg.st().screen).back.go({ preventDefault() {} });
  went.push(where(pg));
  to(own); to(own);
  same('two in Preescolar: the second is asked nothing either, and their first steps go back one by one', went.join(', '), 'Ready 2 pre, Grade 2 pre, Players 0');
  pg.act.play('guyra'); pg.night(); pg.night();
  const p2 = pg.again(), seen = ['jagua', 'guyra'].map((pic) => { p2.act.play(pic); const x = where(p2) + ' ' + p2.st().track + ' ' + p2.view().stars; p2.act.go('Players'); return x; });
  same('…each opens on their own path, with no language', seen.join(' | ') + ' | ' + spoken(ph), 'Main 1 pre null 3 | Main 2 pre null 6 | none,none');
}
{
  const [ph, pg] = little('g1');
  check('the second, in 1.º grado, is asked for it: nobody was', where(pg) === 'Home 2 g1' && pg.C.up(pg.st()) === 'Grade' && pg.C.depth(pg.st()) === 2 && spoken(ph) === 'none,none', where(pg) + ' ' + spoken(ph));
  /* the app closed at the question: the grade is there, to be picked again, and the question comes again */
  const p2 = pg.again();
  p2.act.play('guyra');
  check('…again when the app was closed there: from the grade, which is theirs', where(p2) === 'Grade 2 g1' && p2.st().from === 'Players', where(p2));
  p2.act.startGrade('g1');
  p2.act.track('L1');
  check('chosen, it is every child\'s', where(p2) === 'Ready 2 g1' && spoken(ph) === 'L1,L1' && nights(ph, 1) === 'pre 1', where(p2) + ' ' + spoken(ph));
  p2.board('Ready').back.go({ preventDefault() {} });
  check('…and Back is that question again, with the answer in it, to be put right', where(p2) === 'Home 2 g1' && p2.st().track === 'L1' && p2.C.depth(p2.st()) === 2, where(p2) + ' ' + p2.st().track);
  p2.act.track('BI'); p2.act.go('Main'); p2.night();
  check('…for all of them', where(p2) === 'Main 2 g1' && spoken(ph) === 'BI,BI', spoken(ph));
  p2.act.go('Players'); p2.act.play('jagua');
  const was = where(p2);
  p2.act.go('Sky'); p2.act.grade('g1');
  check('the first is not asked any more: a later grade opens at once', was === 'Main 1 pre' && where(p2) === 'Main 1 g1' && p2.st().track === 'BI', was + ', ' + where(p2));
}
/* a later grade picked by the second child: asked for it first, and nothing changes until it is chosen */
{
  const [ph, pg] = little('pre');
  pg.act.go('Main'); pg.night();
  pg.act.go('Sky');
  const before = ph.text();
  pg.act.grade('g2');
  check('a later grade picked in the sky by the second child asks for the language first', where(pg) === 'Home 2 pre' && pg.C.up(pg.st()) === 'Sky' && pg.C.depth(pg.st()) === 2, where(pg));
  pg.act.back();
  check('…Back is the sky, and nothing has changed', where(pg) === 'Sky 2 pre' && !pg.st().wants && ph.text() === before, where(pg));
  pg.act.grade('g2');
  const p2 = pg.again();
  check('…nor when the app is closed there', where(p2) === 'Players 0' && cards(p2) === 'El perro: Preescolar, 3 estrellas | El pájaro: Preescolar, 3 estrellas' && ph.text() === before, cards(p2));
  p2.act.play('guyra');
  p2.act.go('Sky'); p2.act.grade('g2'); p2.act.track('L2');
  check('…chosen, their path in that grade opens, and the answer is every child\'s', where(p2) === 'Main 2 g2' && p2.st().home === 'pre' && spoken(ph) === 'L2,L2' && ph.rec(1).grade === 'pre', where(p2) + ' ' + spoken(ph));
  /* from the grown-ups' screen it is the child's own grade, and goes back there */
  const [ph3, p3] = little('pre');
  p3.act.go('Main'); p3.act.go('Grownups'); p3.act.go('Grade', 'Grownups'); p3.act.startGrade('g1');
  check('«Cambiar de grado» to a later one asks for it too', where(p3) === 'Home 2 pre' && p3.C.up(p3.st()) === 'Grownups' && ph3.rec(2).grade === 'pre', where(p3));
  p3.act.track('L1');
  check('…and goes back there, on the new grade', where(p3) === 'Grownups 2 g1' && ph3.rec(2).home === 'g1' && ph3.rec(1).home === 'pre' && spoken(ph3) === 'L1,L1', where(p3) + ' ' + spoken(ph3));
}
/* started over, and taken away: as with any other child */
{
  const [ph, pg] = little('pre');
  pg.act.go('Main'); pg.night(); pg.act.go('Grownups'); pg.act.startOver();
  check('«Empezar de cero» in Preescolar: from the grades, and still not asked', where(pg) === 'Grade 2' && (pg.act.startGrade('pre'), where(pg)) === 'Ready 2 pre' && spoken(ph) === 'none,none', where(pg) + ' ' + spoken(ph));
  pg.act.go('Main'); pg.night(); pg.night();
  pg.act.go('Grownups'); pg.act.remove('jagua');
  check('the second comes to the first place with no language, and the app is as it was with one', where(pg) === 'Grownups 1 pre' && ph.keys() === '' && spoken(ph) === 'none' && nights(ph, 1) === 'pre 2', where(pg) + ' ' + ph.keys());
  const p2 = pg.again();
  check('…it opens on their path', where(p2) === 'Main 1 pre' && p2.view().stars === 6 && p2.C.depth(p2.st()) === 0, where(p2));
}
/* a copy left open on a child with no language, once another has chosen it for a second one: on a full phone, the voice
   it switches off goes with whoever plays next here, not its own want of a language */
{
  const [ph, pg] = little(), a = open(ph);
  a.act.play('jagua');
  pg.act.startGrade('g1'); pg.act.track('L1'); pg.act.go('Main'); pg.night();
  check('(one copy has no language, the phone has)', a.st().track === null && spoken(ph) === 'L1,L1', spoken(ph));
  ph.room = ph.size();
  a.act.save({ voice: false });
  a.act.go('Players'); a.act.play('guyra');
  check('…the next child keeps theirs, and their path', where(a) === 'Main 2 g1' && a.st().track === 'L1' && a.st().voice === false, where(a) + ' ' + a.st().track + ' ' + a.st().voice);
  ph.room = Infinity;
  a.night();
  check('…in the record too', spoken(ph) === 'L1,L1' && ph.rec(2).voice === false && nights(ph, 2) === 'g1 2', ph.kept[at(2)].slice(0, 90));
}
/* …and a third child, added in a copy that knows of no language yet, is not asked for one: the phone has it */
{
  const [ph, pg] = little(), a = open(ph);
  a.act.play('jagua');
  pg.act.startGrade('g1'); pg.act.track('L1');
  add(a, 'vaka');
  a.act.startGrade('g2');
  check('a third child added where none is known yet is asked for no language, once the phone has one', where(a) === 'Ready 3 g2' && a.st().track === 'L1' && spoken(ph) === 'L1,L1,L1', where(a) + ' ' + spoken(ph));
}

/* ---------- two copies open at once ---------- */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua'); b.act.play('guyra');
  const all = [[], []];
  for (let k = 0; k < 3; k++) { all[0].push(a.night()); all[1].push(b.night()); }
  check('each on another child: two paths, night by night', nights(ph, 1) === 'g1 3' && nights(ph, 2) === 'pre 3' && Object.keys(ph.rec(1).checks.g1).length === 1 && Object.keys(ph.rec(2).checks.pre).length === 1, nights(ph, 1) + ' ' + nights(ph, 2));
  a.act.go('Players');
  check('…and who plays, asked in one, shows what the other has just kept', cards(a) === 'El perro: 1.º grado, 12 estrellas | El pájaro: Preescolar, 12 estrellas', cards(a));
  a.act.play('guyra');
  const both = [a.night(), b.night()];
  a.night();
  const c = ph.rec(2);
  check('both on one child: what either plays is there', both[0] === both[1] && nights(ph, 2) === 'pre 5' && Object.keys(c.done.pre).length === 5, nights(ph, 2));
  ph.tell();
  check('…and the other copy adds it, once told', b.view().stars === a.view().stars && where(b) === 'Main 2 pre', b.view().stars + ', ' + a.view().stars);
}
/* …and both on one night, neither told of the other: each wins a game of it, and the phone has both */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua'); b.act.play('jagua');
  const s = a.C.next(a.st(), 'g1'), g = a.C.gamesFor(s, a.st().track);
  const one = (pg, game) => { pg.act.open(s.id); pg.act.open(s.id, game); if (pg.st().game === 'recall') pg.act.finish('recall'); pg.act.finish(game); };
  one(a, g[0]); one(b, g[1]);
  const has = () => Object.keys(ph.rec(1).done.g1[a.C.keptName(s).slice(3)] || {}).filter((k) => g.indexOf(k) >= 0).sort().join(' ');
  check('two copies on one night, each with a game of it: the phone has both stars', has() === [g[0], g[1]].sort().join(' '), [has(), g]);
  ph.tell();
  check('…and each copy has both, once told', [a, b].every((pg) => { const d = pg.st().done[s.id] || {}; return d[g[0]] && d[g[1]]; }), [a.st().done[s.id], b.st().done[s.id]]);
}
/* a copy left open on the only child when another adds one: it goes on with the first, whose animal it learns */
{
  const ph = family([['jagua', 'g1', 1]]), a = open(ph), b = open(ph);
  add(a, 'guyra', 'jagua');
  b.night();
  check('a copy open on the only child goes on with them', where(b) === 'Main 1 g1' && nights(ph, 1) === 'g1 2' && ph.rec(2).done.g1 === undefined && b.board('Main').who.aria.indexOf('Juega el perro') === 0, where(b));
}

/* ---------- a child taken away ---------- */
const three = () => family([['jagua', 'g1', 3], ['guyra', 'pre', 2], ["ka'i", 'g2', 1]]);
{
  const ph = three(), a = open(ph), had = [1, 2, 3].map((n) => ph.kept[at(n)]);
  a.act.play('jagua'); a.act.go('Grownups');
  check('a child who does not play is taken away: the grown-ups\' screen stays', a.act.remove('guyra') === true && where(a) === 'Grownups 1 g1' && ph.list() === "1 jagua,3 ka'i", where(a) + ' ' + ph.list());
  check('…the others\' records are not touched, and theirs is gone', ph.kept[KEY] === had[0] && ph.kept[at(3)] === had[2] && ph.keys() === ',-3,-players', ph.keys());
  check('…nor taken away twice', a.act.remove('guyra') === false && ph.list() === "1 jagua,3 ka'i", ph.list());
  a.act.remove('jagua');
  check('the first one, who plays: who plays now is asked', where(a) === 'Players 0' || where(a).indexOf('Grownups 1 g2') === 0, where(a));
  check('…with one left, the list is gone and that one is under the page\'s key', ph.keys() === '' && nights(ph, 1) === 'g2 1', ph.keys() + ' ' + nights(ph, 1));
  const one = a.again();
  check('…and the app is as it was with one', where(one) === 'Main 1 g2' && one.view().players.list.length === 0 && !one.board('Main').who.on && one.view().stars === 3, where(one));
  one.night();
  check('…who plays on', nights(ph, 1) === 'g2 2' && ph.keys() === '', nights(ph, 1));
}
{
  const ph = three(), a = open(ph), third = ph.kept[at(3)], second = ph.rec(2);
  a.act.play('jagua'); a.act.go('Grownups');
  a.act.remove('jagua');
  check('the first child, taken away while playing: who plays is asked', where(a) === 'Players 0' && cards(a) === "El pájaro: Preescolar, 6 estrellas | El mono: 2.º grado, 3 estrellas", where(a) + ' ' + cards(a));
  const first = ph.rec(1), rest = (r) => JSON.stringify(Object.assign({}, r, { wipes: 0 }));
  check('…the next one comes to the first place, whole', ph.list() === "1 guyra,3 ka'i" && ph.keys() === ',-3,-players' && rest(first) === rest(second), ph.list());
  check('…with a count of wipes past the one it had', first.wipes > second.wipes, first.wipes + ' ' + second.wipes);
  same('…and the others are not touched', ph.kept[at(3)], third);
  a.act.play('guyra'); a.night();
  check('…and plays on there', nights(ph, 1) === 'pre 3' && where(a) === 'Main 1 pre', nights(ph, 1));
  add(a, 'jagua');
  check('a child added takes the first number nobody has', ph.list() === "1 guyra,3 ka'i,2 jagua" && nights(ph, 2) === '', ph.list());
}
/* …in one copy, while another is open on a child */
[['told', true], ['not told', false]].forEach(([what, told]) => {
  const pair = (playing, gone, then) => {
    const ph = three(), a = open(ph), b = open(ph);
    b.act.play(playing); a.act.play(playing === "ka'i" ? 'jagua' : "ka'i"); a.act.go('Grownups');
    check('(taken away)', a.act.remove(gone) === true);
    if (then) then(a);
    const text = ph.text();
    if (told) ph.tell();
    const at0 = where(b);
    if (at0 !== 'Players 0') b.night();
    return { ph, a, b, text };
  };
  let t = pair('guyra', 'guyra');
  check('the other copy, open on the child taken away (' + what + '), asks who plays', where(t.b) === 'Players 0' && cards(t.b) === "El perro: 1.º grado, 9 estrellas | El mono: 2.º grado, 3 estrellas", where(t.b));
  same('…and writes nothing back', t.ph.text(), t.text);
  t.b.act.finish('meet'); t.b.act.checked(5, 5); t.b.act.go('Main'); t.b.act.save({ voice: false });
  check('…and what the screen that was open still calls for goes nowhere (' + what + ')', where(t.b) === 'Players 0' && t.ph.text() === t.text && t.b.st().voice !== false, where(t.b));
  t = pair('guyra', 'guyra', (a) => { add(a, 'guyra'); a.act.startGrade('g1'); });
  check('…also when the same animal is another child\'s since (' + what + ')', where(t.b) === 'Players 0' && t.ph.text() === t.text && nights(t.ph, 2) === '', where(t.b) + ' ' + nights(t.ph, 2));
  t = pair('jagua', 'jagua');
  check('…also when it was the first, and the next one is in that place (' + what + ')', where(t.b) === 'Players 0' && t.ph.text() === t.text && nights(t.ph, 1) === 'pre 2', where(t.b) + ' ' + nights(t.ph, 1));
  t = pair('guyra', 'jagua');
  check('…and open on the one who came to the first place (' + what + '), where nothing of theirs is lost', where(t.b) === 'Players 0' && t.ph.text() === t.text && nights(t.ph, 1) === 'pre 2', where(t.b) + ' ' + nights(t.ph, 1));
  t = pair("ka'i", 'guyra');
  check('…and on another child it plays on (' + what + ')', where(t.b) === "Main 3 g2" && nights(t.ph, 3) === 'g2 2', where(t.b) + ' ' + nights(t.ph, 3));
});
/* …and the animal is another child's right away, on a phone whose clock is put back in between */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 2]]), a = open(ph), b = open(ph);
  b.act.play('guyra'); a.act.play('jagua'); a.act.go('Grownups'); a.act.remove('guyra');
  now -= 3600000;
  add(a, 'guyra', 'jagua');
  const text = ph.text();
  b.night();
  check('a child taken away gives nothing to one with the same animal and number, whatever the clock says', where(b) === 'Players 0' && ph.text() === text && nights(ph, 2) === '', where(b) + ' ' + nights(ph, 2));
}
/* …and what a copy that was not told does when it has nothing of its child's to write: another child taken away or
   added there, «Empezar de cero», the error screen's too. The child it holds is gone, or started over: it goes on with
   nobody, writes nothing of them to whoever has that place since, and wipes nothing there */
{
  let ph = three(), a = open(ph), b = open(ph);
  a.act.play('guyra'); b.act.play('guyra'); a.act.go('Grownups'); b.act.go('Grownups');
  a.act.startOver(); a.act.startGrade('pre'); a.act.go('Main'); a.night();
  check('a copy not told that its child started over takes another one away', b.act.remove('jagua') === true && ph.list() === "1 guyra,3 ka'i" && nights(ph, 1) === 'pre 1', ph.list() + ' ' + nights(ph, 1));
  check('…and then asks who plays', where(b) === 'Players 0' && cards(b) === 'El pájaro: Preescolar, 3 estrellas | El mono: 2.º grado, 3 estrellas', where(b) + ' ' + cards(b));
  b.act.play('guyra'); b.night();
  check('…so that nothing from before comes back', nights(ph, 1) === 'pre 2', nights(ph, 1));

  const two = (n) => family([['jagua', 'g1', n], ['guyra', 'pre', 2]]);
  ph = two(1); a = open(ph); b = open(ph);
  a.act.play('jagua'); b.act.play('guyra'); a.act.go('Grownups'); b.act.go('Grownups');
  a.act.remove('guyra'); add(a, 'kururu', 'jagua'); a.act.startGrade('g2'); a.act.go('Main'); a.night();
  check('…another child has that number since: with one left, it is on that one', b.act.remove('jagua') === true && where(b) === 'Grownups 1 g2' && ph.keys() === '', where(b) + ' ' + ph.keys());
  b.act.go('Main'); b.night();
  check('…who plays on, with nothing of the one who is gone', nights(ph, 1) === 'g2 2', nights(ph, 1));

  ph = two(3); a = open(ph); b = open(ph);
  a.act.play('guyra'); b.act.play('jagua'); a.act.go('Grownups'); b.act.go('Grownups');
  a.act.remove('jagua');
  let text = ph.text();
  b.act.startOver();
  check('«Empezar de cero» for a child who is gone wipes nothing of the one in that place', ph.text() === text && where(b) === 'Main 1 pre' && b.view().stars === 6, where(b) + ' ' + nights(ph, 1));
  ph = three(); a = open(ph); b = open(ph);
  a.act.play('guyra'); b.act.play('guyra'); a.act.go('Grownups'); b.act.go('Grownups');
  a.act.startOver(); a.act.startGrade('g1'); a.act.go('Main'); a.night();
  text = ph.text();
  b.act.startOver();
  check('…nor what a child who started over there has played since', ph.text() === text && where(b) === 'Players 0', where(b) + ' ' + nights(ph, 2));

  ph = family([['jagua', 'g1', 2]]); a = open(ph); b = open(ph);
  b.act.go('Grownups'); b.act.add(); b.act.pick('jagua', true);
  add(a, 'guyra', 'mbarakaja'); a.act.startGrade('pre'); a.act.go('Main'); a.night(); a.act.go('Grownups'); a.act.remove('mbarakaja');
  text = ph.text();
  b.act.pick('pira', false);
  check('a child added beside one who is gone: nobody is, and the one in that place gets no animal', ph.text() === text && where(b) === 'Main 1 pre', where(b) + ' ' + ph.keys());

  [['jagua', "ka'i", 'Players 0'], ['guyra', 'guyra', 'Main 2']].forEach(([mine, by, want]) => {
    ph = three(); a = open(ph); b = open(ph);
    b.act.play(mine); a.act.play(by); a.act.go('Grownups');
    if (mine === by) { a.act.startOver(); a.act.startGrade('pre'); a.act.go('Main'); a.night(); } else a.act.remove(mine);
    text = ph.text();
    b.C.forget();
    const st = b.C.restore();
    check('the error screen\'s, in a copy whose child ' + (mine === by ? 'started over' : 'is gone') + ': nothing is set aside of who is there now', ph.text() === text && st.screen + ' ' + st.who === want, st.screen + ' ' + st.who + ' ' + ph.keys());
  });
  ph = three(); a = open(ph);
  text = ph.text();
  a.C.forget();
  check('…nor, on the board that asks who plays, of anybody', where(a) === 'Players 0' && ph.text() === text, ph.keys());
  ph = family([['jagua', 'g1', 2]]); a = open(ph); b = open(ph);
  a.C.forget(); a = a.again(); start(a, 'g1', 'L2'); a.night();
  text = ph.text();
  b.C.forget();
  check('…nor, with one child, what was played since it was used in another copy', ph.text() === text && b.C.restore().screen === 'Main', ph.keys());
}
/* …and a question answered once another child has that animal: the «Sí» was not for them. The screen asks again, of who
   is there now */
{
  const rowsOf = (b) => b.v().who.rows, ask = (b, pic, zero) => rowsOf(b).filter((k) => k.aria.indexOf(pic) === 0)[0][zero ? 'zero' : 'quit']({});
  /* the bird taken away in a, and another child given the bird, who plays a night in 2.º grado */
  const again = (a) => { a.act.go('Grownups'); a.act.remove('guyra'); add(a, 'guyra'); a.act.startGrade('g2'); a.act.go('Main'); a.night(); };
  const ph = three(), a = open(ph), b = open(ph);
  a.act.play("ka'i"); b.act.play('jagua'); b.act.go('Grownups');
  const g = b.mount('Grownups');
  ask(g, 'El pájaro');
  b.settle();
  const said = g.v().who.ask.text;
  again(a);
  const text = ph.text(), draw = b.app.renderVals;
  let drawn = 0;
  b.app.renderVals = function () { drawn++; return draw.call(this); };
  g.c.answer(true);
  check('«Sí, quitar» after another child came to have that animal takes nobody away', said.indexOf('Preescolar, 6 estrellas') > 0 && ph.text() === text, said + ' ' + ph.list());
  check('…the App draws who is there now', drawn > 0);
  check('…it asks again, saying what that one would lose', g.v().who.ask.text === '¿Quitar el camino del pájaro? Se borra todo lo que jugó (2.º grado, 3 estrellas) y no se puede recuperar.' && !g.v().who.failed, g.v().who.ask.text);
  g.c.answer(true);
  check('…and a second «Sí» does it', ph.list() === "1 jagua,3 ka'i", ph.list());

  /* …also when the list reads the same: the last one taken away, and another in the same place with the same animal */
  {
    const ph = three(), a = open(ph), b = open(ph), list = ph.kept[LIST];
    a.act.play('guyra'); b.act.play('jagua'); b.act.go('Grownups');
    const g = b.mount('Grownups');
    ask(g, 'El mono');
    a.act.go('Grownups'); a.act.remove("ka'i"); add(a, "ka'i"); a.act.startGrade('pre'); a.act.go('Main'); a.night();
    g.c.answer(true);
    check('…also when the list reads as before', ph.kept[LIST] === list && nights(ph, 3) === 'pre 1' && g.v().who.ask.text.indexOf('(Preescolar, 3 estrellas)') > 0, ph.list() + ' ' + nights(ph, 3) + ' ' + g.v().who.ask.text);
  }

  /* of the child who plays here: gone, or started over there */
  [['quit', (a) => again(a)], ['quit', (a) => { a.act.play('guyra'); a.act.go('Grownups'); a.act.startOver(); a.act.startGrade('g2'); a.act.go('Main'); a.night(); }], ['zero', (a) => again(a)]].forEach(([what, then], i) => {
    const ph = three(), a = open(ph), b = open(ph);
    if (i !== 1) a.act.play("ka'i");
    b.act.play('guyra'); b.act.go('Grownups');
    const g = b.mount('Grownups');
    ask(g, 'El pájaro', what === 'zero');
    then(a);
    const text = ph.text();
    g.c.answer(true);
    check('…also of the child who plays there (' + what + ', ' + (i === 1 ? 'started over' : 'gone') + '): who plays is asked', ph.text() === text && where(b) === 'Players 0' && nights(ph, 2) === 'g2 1', where(b) + ' ' + nights(ph, 2));
  });
}
/* …but no tap is lost for less: what this copy changes itself for every child, or a night another child plays */
{
  const ph = three(), a = open(ph), b = open(ph);
  a.act.play('guyra'); b.act.play('jagua'); b.act.go('Grownups');
  const g = b.mount('Grownups'), rows = g.v().who.rows;
  b.act.save({ voice: false });
  rows[1].quit({});
  check('the voice switched off, the next tap is answered', g.v().who.ask.text.indexOf('¿Quitar el camino del pájaro?') === 0, g.v().who.ask.text);
  a.night();
  g.c.answer(true);
  check('…and one of a child who has played another night since', ph.list() === "1 jagua,3 ka'i", ph.list());
}
/* …and the one asked about is not there any more: the other child taken away while an animal is asked for */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua'); b.act.play('jagua'); a.act.go('Grownups'); b.act.go('Grownups'); b.act.add();
  check('(the new child\'s is asked for)', asks(b) === 'new 7', asks(b));
  a.act.remove('guyra');
  const text = ph.text();
  b.act.pick('pira', false);
  check('…with one child again, theirs is asked for first: that tap was not for them', asks(b) === 'mine 9' && ph.text() === text, asks(b));
  b.act.pick('mbarakaja', true); b.act.pick('pira', false);
  check('…and then the new one\'s', ph.list() === '1 mbarakaja,2 pira' && where(b) === 'Grade 2', ph.list());
  a.act.go('Main'); a.night();
  check('…and the copy that was down to one goes on with that child, whatever animal is theirs now', where(a) === 'Main 1 g1' && nights(ph, 1) === 'g1 2' && a.board('Main').who.aria.indexOf('Juega el gato') === 0, where(a) + ' ' + nights(ph, 1));
}
/* the only one left, given another animal as somebody is added again: a copy open on them all the while goes on */
[true, false].forEach((told) => {
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua'); b.act.play('jagua'); b.night();
  a.act.go('Grownups'); a.act.remove('guyra'); add(a, 'jagua', 'mbarakaja');
  if (told) ph.tell();
  b.night();
  const st = b.C.restore();
  check('the child who has another animal now plays on in a copy ' + (told ? 'told' : 'not told') + ' of it', ph.list() === '1 mbarakaja,2 jagua' && where(b) === 'Main 1 g1' && nights(ph, 1) === 'g1 3' && nights(ph, 2) === '' && b.board('Main').who.aria.indexOf('Juega el gato') === 0, where(b) + ' ' + nights(ph, 1) + ' ' + nights(ph, 2));
  check('…also when a screen breaks there', st.screen + ' ' + st.who === 'Main 1', st.screen + ' ' + st.who);
});
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua'); b.act.play('jagua');
  ph.room = ph.size();
  const night = b.night();
  ph.room = Infinity;
  a.act.go('Grownups'); a.act.remove('guyra'); add(a, 'jagua', 'mbarakaja');
  const st = b.C.restore();
  check('…and with a night a full phone did not keep', st.who === 1 && !!st.done[night] && nights(ph, 1) === 'g1 1', st.who + ' ' + Object.keys(st.done || {}).join());
}
/* down to one, in one copy, while another is open on the one who is left, or on the one who goes */
{
  const two = () => family([['jagua', 'g1', 3], ['guyra', 'pre', 2]]);
  let ph = two(), a = open(ph), b = open(ph);
  a.act.play('jagua'); b.act.play('guyra'); a.act.go('Grownups');
  a.act.remove('guyra');
  const text = ph.text();
  b.night();
  check('down to one, the copy open on the child who went is on the one who is left, with nothing written', where(b) === 'Main 1 g1' && ph.text() === text && b.view().stars === 9 && !b.board('Main').who.on, where(b));
  ph = two(); a = open(ph); b = open(ph);
  a.act.play('guyra'); b.act.play('jagua'); a.act.go('Grownups'); a.act.remove('guyra');
  check('the child who plays is taken away, one is left: the grown-ups\' screen stays, on that one', where(a) === 'Grownups 1 g1' && a.view().players.list.length === 0, where(a));
  b.night();
  check('…and a copy open on that one plays on, with no chip', where(b) === 'Main 1 g1' && ph.keys() === '' && Object.keys(ph.rec(1).checks.g1).length === 1 && !b.board('Main').who.on, where(b));
  ph = two(); a = open(ph); b = open(ph);
  a.act.play('guyra'); b.act.play('jagua'); a.act.go('Grownups'); a.act.remove('jagua');
  const left = ph.text();
  b.night();
  check('the first of two is taken away: the copy open on them is on the other, whose record is whole', where(b) === 'Main 1 pre' && ph.text() === left && nights(ph, 1) === 'pre 2' && where(a) === 'Grownups 1 pre', where(b) + ' ' + where(a));
}
/* the first child's place can be taken on a phone with no room to spare, or not at all: then nothing has changed */
{
  let ph = family([['jagua', 'g1', 4], ['guyra', 'pre', 2]]), a = open(ph);
  a.act.play('guyra'); a.act.go('Grownups');
  ph.room = ph.size();
  check('a full phone can take the first child away, for one who has played less', a.act.remove('jagua') === true && ph.keys() === '' && nights(ph, 1) === 'pre 2', ph.keys());
  ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 4]]); a = open(ph);
  a.act.play('guyra'); a.act.go('Grownups');
  ph.room = ph.size();
  const before = ph.text();
  check('…and says so when it cannot, with everything as it was', a.act.remove('jagua') === false && ph.text() === before && where(a) === 'Grownups 2 pre' && a.view().stars === 12, where(a));
  const g = a.mount('Grownups');
  g.v().who.rows[0].quit({}); g.v().who.ask.yes({});
  check('…on the screen', g.v().who.failed && !g.v().who.rows.some((r) => r.asked) && ph.text() === before, g.v().who.failed);
}

/* a browser that has come to write nothing: what it could not write back is not taken away either */
{
  const ph = three(), a = open(ph), before = ph.text();
  a.act.play('guyra'); a.act.go('Grownups');
  ph.shut = true;
  check('nothing can be written: the first child stays, and says so', a.act.remove('jagua') === false && ph.text() === before && where(a) === 'Grownups 2 pre', ph.keys());
  check('…nor does the one who plays start over', a.act.startOver() === false && ph.text() === before && a.view().stars === 6, a.view().stars);
  ph.shut = false;
  check('…and once it can, both can be done', a.act.remove('jagua') === true && a.act.startOver() === true && ph.list() === "1 guyra,3 ka'i" && nights(ph, 1) === '' && nights(ph, 3) === 'g2 1', ph.list());
}

/* ---------- a child started over ---------- */
{
  const ph = three(), a = open(ph), b = open(ph), had = [1, 3].map((n) => ph.kept[at(n)]);
  a.act.play('guyra'); b.act.play('guyra');
  a.act.save({ voice: false });
  const voiceOff = [1, 3].map((n) => ph.kept[at(n)]);
  a.act.go('Grownups');
  check('«Empezar de cero»: the child who plays starts again, from the grades', a.act.startOver() === true && where(a) === 'Grade 2' && a.st().from === 'Players' && a.view().stars === 0, where(a));
  const r = ph.rec(2);
  check('…with the phone\'s language of home and voice, and no more', JSON.stringify(Object.keys(r)) === '["v","track","voice","wipes","done","checks"]' && r.voice === false && r.track === 'L2' && nights(ph, 2) === '', ph.kept[at(2)]);
  check('…the others whole, nothing set aside', JSON.stringify([1, 3].map((n) => ph.kept[at(n)])) === JSON.stringify(voiceOff) && had[0] !== voiceOff[0] && ph.keys() === ',-2,-3,-players', ph.keys());
  const text = ph.text();
  b.night();
  check('…and the other copy, open on that child, writes nothing back: it asks who plays', where(b) === 'Players 0' && ph.text() === text && /El pájaro: empezar \+/.test(cards(b)), where(b) + ' ' + cards(b));
  a.act.startGrade('pre'); a.act.go('Main'); a.night();
  check('…who starts again', nights(ph, 2) === 'pre 1', nights(ph, 2));
}
/* a path that keeps breaking (the error screen's «Empezar de cero», C.forget): that child's record is set aside, and
   comes back to that child when the app has changed */
{
  const ph = three(), pg = open(ph), others = [1, 3].map((n) => ph.kept[at(n)]);
  pg.act.play('guyra');
  const again = pg.C.restore();
  check('the app drawn anew in the same page goes on with the child who was playing', again && again.screen === 'Main' && again.who === 2 && again.grade === 'pre', again && again.screen + ' ' + again.who);
  pg.C.forget();
  const after = pg.C.restore();
  check('…started over there, who plays is asked', after && after.screen === 'Players' && nights(ph, 2) === '' && ph.keys() === ',-2,-2-aside,-3,-players', ph.keys());
  let two = pg.again();
  two.act.play('guyra');
  check('…that child starts over, with the phone\'s language of home; the others are whole', where(two) === 'Grade 2' && ph.rec(2).track === 'L2' && JSON.stringify([1, 3].map((n) => ph.kept[at(n)])) === JSON.stringify(others), where(two));
  two.act.startGrade('pre'); two.act.go('Main'); two.night();
  const mine = Object.keys(ph.rec(2).done.pre).join();
  ph.build = 'two';
  two = two.again();
  two.act.play('guyra');
  check('a new version brings it back to that child', nights(ph, 2) === 'pre 2' && ph.keys() === ',-2,-3,-players' && Object.keys(ph.rec(2).done.pre).indexOf(mine) >= 0 && two.view().stars === 6, nights(ph, 2) + ' ' + ph.keys());
  /* what is set aside of a child goes with them: to the first place, or away */
  two.C.forget();
  const kid = two.again();
  kid.act.play("ka'i"); kid.act.go('Grownups'); kid.act.remove('jagua');
  check('the first child taken away: what was set aside of the next one comes along', ph.list() === "1 guyra,3 ka'i" && ph.keys() === ',-3,-aside,-players', ph.keys());
  ph.build = 'three';
  const back = kid.again();
  check('…and comes back to them', nights(ph, 1) === 'pre 2' && ph.keys() === ',-3,-players' && where(back) === 'Players 0', nights(ph, 1));
  back.act.play('guyra'); back.C.forget();
  const last = back.again();
  last.act.play("ka'i"); last.act.go('Grownups'); last.act.remove('guyra');
  check('…or goes with a child taken away', ph.keys() === '' && nights(ph, 1) === 'g2 1', ph.keys());
  ph.build = 'four';
  check('…for good', where(last.again()) === 'Main 1 g2' && nights(ph, 1) === 'g2 1', nights(ph, 1));
}

/* ---------- a full phone, with several children ---------- */
{
  const ph = family([['jagua', 'g1', 2], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('jagua');
  ph.room = ph.size();
  const before = ph.text();
  const night = pg.night();
  check('a full phone: the child plays on, unkept', ph.text() === before && pg.view().stars === 9 && where(pg) === 'Main 1 g1', pg.view().stars);
  pg.act.go('Players');
  check('…who plays shows it all the same', cards(pg) === 'El perro: 1.º grado, 9 estrellas | El pájaro: Preescolar, 3 estrellas', cards(pg));
  pg.act.play('guyra');
  check('…another child has only their own', pg.view().stars === 3 && !pg.st().done[night], pg.view().stars);
  pg.night();
  pg.act.go('Players'); pg.act.play('jagua');
  check('…and it is there when the first one plays again', pg.view().stars === 9 && !!pg.st().done[night] && ph.text() === before, pg.view().stars);
  ph.room = Infinity;
  pg.night();
  check('with room again, the next thing played keeps all of it', nights(ph, 1) === 'g1 3' && Object.keys(ph.rec(1).checks.g1).length === 1, nights(ph, 1));
  pg.act.go('Players'); pg.act.play('guyra');
  check('…and the other child\'s is kept as soon as they play', pg.view().stars === 6 && nights(ph, 2) === 'pre 2', nights(ph, 2));
}
/* …what could not be kept is nobody else's: not of a child added since under that number, with that animal */
{
  const ph = family([['jagua', 'g1', 2], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('guyra'); b.act.play('jagua');
  ph.room = ph.size();
  a.night();
  a.act.go('Players');
  ph.room = Infinity;
  b.act.go('Grownups'); b.act.remove('guyra');
  add(b, 'guyra', 'jagua');
  check('(another bird)', ph.list() === '1 jagua,2 guyra' && ph.rec(2).done.pre === undefined, ph.list());
  a.act.go('Players');
  check('what a full phone did not keep of a child who is gone is not another\'s', /El pájaro: empezar \+$/.test(cards(a)), cards(a));
  a.act.play('guyra');
  check('…on their path either', where(a) === 'Grade 2' && a.view().stars === 0, where(a) + ' ' + a.view().stars);
}
/* …nor is a change of the phone's voice lost for whoever plays next here, when it cannot be written for every child */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('jagua');
  ph.room = ph.size();
  pg.act.save({ voice: false });
  pg.act.go('Players'); pg.act.play('guyra');
  check('the voice switched off on a full phone is off for the next child', pg.st().voice === false && pg.st().who === 2, pg.st().voice);
  ph.room = Infinity;
  pg.night();
  check('…and is written once there is room', ph.rec(2).voice === false && nights(ph, 2) === 'pre 2', ph.kept[at(2)]);
}
/* …and what was changed back while nothing could be written is not owed to anybody: the voice off, and on again */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('jagua'); pg.act.go('Grownups');
  ph.room = ph.size();
  pg.act.save({ voice: false }); pg.act.save({ voice: true });
  check('a full phone says that nobody can be added', !pg.board('Grownups').who.canAdd && !pg.C.keeps());
  pg.act.go('Main'); pg.act.go('Players'); pg.act.play('guyra');
  check('the voice off and on again on a full phone is on for the next child', pg.st().voice === true, pg.st().voice);
  pg.act.go('Players'); pg.act.play('jagua');
  check('…and for the first one', pg.st().voice === true, pg.st().voice);
  ph.room = Infinity;
  pg.act.go('Grownups');
  check('…and with room again somebody can be added, though nothing has been written since', pg.board('Grownups').who.canAdd && pg.C.keeps());
  /* nor to the child who changed it back: a unit opened, and put away */
  ph.room = ph.size();
  pg.act.openUnit(5);
  check('(a unit opened on a full phone)', where(pg) === 'Main 1 g1 unit 5' && !('held' in ph.rec(1)), where(pg));
  pg.act.view(null);
  pg.act.go('Players'); pg.act.play('guyra'); pg.act.go('Players'); pg.act.play('jagua');
  check('a unit opened and put away on a full phone stays put away after another child has played', where(pg) === 'Main 1 g1' && !pg.st().held, where(pg));
}
/* …with a night won in between too, which the full phone keeps no more than the rest: the voice and the language of
   home are then not what they were kept as when they are put back */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('jagua');
  const home = pg.st().track, away = home === 'L1' ? 'L2' : 'L1';
  ph.room = ph.size();
  pg.act.save({ voice: false, track: away });
  pg.night();
  pg.act.save({ voice: true, track: home });
  pg.act.go('Players'); pg.act.play('guyra');
  check('the voice and the language of home put back after a night won on a full phone are so for the next child', pg.st().voice === true && pg.st().track === home, [pg.st().voice, pg.st().track, home]);
  ph.room = Infinity;
  pg.night();
  check('…and are kept so for each', [1, 2].every((n) => ph.rec(n).voice !== false && ph.rec(n).track === home), [1, 2].map((n) => [ph.rec(n).voice, ph.rec(n).track]));
}
/* …and with one child: refused once, put back and kept, it is not the voice of a sister added since */
{
  const ph = family([['jagua', 'g1', 1]]), pg = open(ph);
  ph.room = ph.size();
  pg.act.save({ voice: false });
  ph.room = Infinity;
  pg.night();
  pg.act.save({ voice: true });
  add(pg, 'guyra', 'jagua');
  check('a voice switched on again and kept is on for a sister added in the same visit', pg.st().voice === true && ph.rec(1).voice !== false, [pg.st().voice, ph.rec(1).voice]);
}
/* …nor is a phone said to be full once the same has been kept by another copy, in the room there is again */
{
  const ph = family([['jagua', 'g1', 1]]), a = open(ph), b = open(ph);
  ph.room = ph.size();
  const night = a.night();
  check('(a night that a full phone does not keep)', nights(ph, 1) === 'g1 1' && !a.C.keeps());
  ph.room = Infinity;
  check('(…played in another copy too, once there is room)', b.night() === night && nights(ph, 1) === 'g1 2');
  const text = ph.text();
  a.C.store(a.st());
  check('the copy that could not write finds it kept, and says at once that this browser keeps', ph.text() === text && a.C.keeps());
  a.act.go('Grownups');
  check('…and that somebody can be added', a.board('Grownups').who.canAdd);
}
/* …what could not be kept of a child goes with them to the first place */
{
  const ph = three(), pg = open(ph);
  pg.act.play('guyra');
  ph.room = ph.size();
  const night = pg.night();
  pg.act.go('Players'); pg.act.play("ka'i"); pg.act.go('Grownups');
  check('(the first child taken away on a full phone)', pg.act.remove('jagua') === true && nights(ph, 1) === 'pre 2', nights(ph, 1));
  pg.act.go('Players'); pg.act.play('guyra');
  check('a night a full phone did not keep is still there when that child comes to the first place', !!pg.st().done[night] && pg.view().stars === 9, pg.view().stars);
  ph.room = Infinity;
  pg.night();
  check('…and is kept once there is room', nights(ph, 1) === 'pre 3' && pg.view().stars === 12 && Object.keys(ph.rec(1).checks.pre || {}).length === 1, nights(ph, 1) + ', ' + pg.view().stars);
}
/* …also when they are the only one left */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('guyra');
  ph.room = ph.size();
  const night = pg.night();
  pg.act.go('Players'); pg.act.play('jagua'); pg.act.go('Grownups');
  ph.room = Infinity;
  pg.act.remove('jagua');
  check('…also when that child is the only one left', where(pg) === 'Grownups 1 pre' && !!pg.st().done[night] && pg.view().stars === 6, where(pg) + ' ' + pg.view().stars);
  pg.act.go('Main'); pg.night();
  check('…and is kept', nights(ph, 1) === 'pre 3' && ph.keys() === '', nights(ph, 1) + ' ' + ph.keys());
}
/* …nor is it dropped when another child's path breaks and is started over from the error screen */
{
  const ph = three(), pg = open(ph);
  pg.act.play('guyra');
  ph.room = ph.size();
  const night = pg.night();
  pg.act.go('Players');
  ph.room = Infinity;
  pg.act.play('jagua');
  pg.C.forget();
  pg.app.state = pg.C.restore();
  check('(the first child\'s path set aside)', where(pg) === 'Players 0' && ph.keys() === ',-2,-3,-aside,-players' && nights(ph, 2) === 'pre 2', where(pg) + ' ' + ph.keys() + ' ' + nights(ph, 2));
  pg.act.play('guyra');
  check('a night a full phone did not keep is still there after another child was started over from the error screen', !!pg.st().done[night] && nights(ph, 2) === 'pre 3', nights(ph, 2));
}

/* ---------- versions ---------- */
/* a list a newer version of the app wrote */
{
  const ph = three(), list = '{"v":2,"list":[{"n":1,"pic":"jagua","name":"x"},{"n":2,"pic":"guyra"},{"n":7,"pic":"nuevo"}]}';
  ph.kept[LIST] = list;
  const had = [2, 3].map((n) => ph.kept[at(n)]), pg = open(ph);
  check('a newer version\'s list: the first child plays, with no chip', where(pg) === 'Main 1 g1' && !pg.board('Main').who.on, where(pg));
  pg.night();
  pg.act.go('Grownups');
  const g = pg.board('Grownups').who;
  check('…«Para grandes» says that nobody can be added here', g.on && !g.canAdd && /es de una versión más nueva de la app: acá no se puede agregar a nadie/.test(g.no), g.no);
  pg.act.add(); pg.act.pick('vaka', false);
  check('…and adds nobody', asks(pg).indexOf('cannot') > 0, asks(pg));
  pg.act.remove('jagua'); pg.act.save({ voice: false });
  check('…the list and the other children are left as they are', ph.kept[LIST] === list && JSON.stringify([2, 3].map((n) => ph.kept[at(n)])) === JSON.stringify(had) && Object.keys(ph.rec(1).checks.g1).length === 1 && ph.rec(1).voice === false, ph.kept[LIST]);
}
/* a list with things in it that this version cannot use, or none it can */
[['not a list at all', 'nonsense', 'Main 1 g1'], ['of one', '{"v":1,"list":[{"n":1,"pic":"jagua"}]}', 'Main 1 g1'],
  ['with a line of nothing', '{"v":1,"list":[{"n":1,"pic":"jagua"},{"n":0,"pic":"guyra"},{"n":2,"pic":"guyra"},{"n":2,"pic":"pira"},7]}', 'Players 0']].forEach(([what, list, want]) => {
  const ph = three();
  ph.kept[LIST] = list;
  const pg = open(ph);
  check('a list ' + what + ' breaks nothing', where(pg) === want && (want !== 'Players 0' || cards(pg) === 'El perro: 1.º grado, 9 estrellas | El pájaro: Preescolar, 6 estrellas'), where(pg));
});
/* one child's record is a newer version's */
{
  const ph = three(), newer = '{"v":3,"done":["?"]}';
  ph.kept[at(2)] = newer;
  const pg = open(ph);
  check('a child whom a newer version keeps has a card, with nothing said of them', cards(pg) === "El perro: 1.º grado, 9 estrellas | El pájaro | El mono: 2.º grado, 3 estrellas", cards(pg));
  /* (that nothing is kept is said of them alone: on the last start screen and on their path) */
  const sign = () => { const s = pg.board('Main').sign; return s.on ? s.rows.map((r) => r.text.replace('\n', ' ')).join() : 'no sign'; };
  pg.act.play('guyra');
  pg.act.startGrade('g1');
  const said = [pg.board('Ready').unkept];
  pg.act.go('Main'); said.push(sign());
  pg.act.go('Players'); pg.act.play('jagua'); said.push(sign());
  check('…and it is said, on their path and not on another\'s, that nothing is kept', said.join() === 'true,No se guarda lo jugado,no sign', said.join());
  pg.act.go('Players'); pg.act.play('guyra'); pg.act.startGrade('g1'); pg.act.go('Main'); pg.night();
  pg.act.go('Grownups');
  const g = pg.board('Grownups').who, row = g.rows[1];
  check('…what is played as them is not kept over it', ph.kept[at(2)] === newer, ph.kept[at(2)]);
  check('…nor can they be taken away or started over here', row.title === 'De una versión más nueva' && !row.canQuit && !row.canZero && pg.act.remove('guyra') === false && pg.act.startOver() === false && ph.kept[at(2)] === newer && !g.canAdd, row.title);
  pg.act.go('Players'); pg.act.play('jagua'); pg.act.go('Grownups');
  check('…nor the first one, whose place they would take', pg.act.remove('jagua') === false && nights(ph, 1) === 'g1 3' && ph.list() === "1 jagua,2 guyra,3 ka'i" && ph.kept[at(2)] === newer, ph.list());
  add(pg, 'vaka');
  check('…a child is added beside them', ph.list() === "1 jagua,2 guyra,3 ka'i,4 vaka" && ph.kept[at(2)] === newer, ph.list());
}
/* a number under which something is kept already: a newer version's record; the other children's, their list lost (or
   not one this version can use), and what the error screen set aside of one */
[['a newer version\'s record', { 2: '{"v":3}' }, 3], ['the records of children whose list is gone', null, 4], ['one that was set aside', { '2-aside': '{"v":2,"done":{"g1":{"x":{"ok":1}}}}' }, 3]].forEach(([what, more, n]) => {
  const ph = more ? family([['jagua', 'g1', 1]]) : three();
  if (more) Object.keys(more).forEach((k) => { ph.kept[KEY + '-' + k] = more[k]; }); else delete ph.kept[LIST];
  const had = Object.assign({}, ph.kept), pg = open(ph);
  add(pg, 'pira', 'vaka');
  same('a child added takes no number under which there is ' + what, ph.list(), '1 vaka,' + n + ' pira');
  check('…and what is there stays', Object.keys(had).every((k) => ph.kept[k] === had[k]), Object.keys(ph.kept));
});
/* the version on the site before the players, on a phone that has them (a tab left open; a phone's copy of the site) */
let had = true;
try { source('tp-course.js', LAST); } catch (e) { had = false; console.log('(no git history here: the version before the players is not played)'); }
if (had) {
  const ph = three(), keep = [2, 3].map((n) => ph.kept[at(n)]).concat(ph.kept[LIST]);
  const old = open(ph, { rev: LAST }), a = open(ph);
  check('the version before plays the first child', where(old) === 'Main g1' && old.view().stars === 9, where(old));
  old.night(); old.night();
  check('…and keeps what they play; the others and the list it leaves alone', nights(ph, 1) === 'g1 4' && JSON.stringify([2, 3].map((n) => ph.kept[at(n)]).concat(ph.kept[LIST])) === JSON.stringify(keep), nights(ph, 1));
  a.act.play('jagua');
  check('…which this one has', a.view().stars === old.view().stars, a.view().stars + ' ' + old.view().stars);
  a.night(); old.night();
  check('…and the two play on beside each other', nights(ph, 1) === 'g1 5', nights(ph, 1));
  a.act.go('Players'); a.act.play('guyra'); a.night(); a.night();
  check('…on two children too', nights(ph, 2) === 'pre 3' && nights(ph, 1) === 'g1 5', nights(ph, 2));
  a.act.go('Grownups'); a.act.go('Players'); a.act.play('jagua'); a.act.go('Grownups'); a.act.startOver();
  const text = ph.text();
  old.night();
  check('a child started over is not written back by it', ph.text() === text, nights(ph, 1));
  ph.tell();
  check('…and, once told, it starts over too', ph.text() === text && where(old) === 'Welcome', where(old));
}
/* beside an App with no board to ask who plays (a phone's copy of that one file from before): the first child */
{
  const ph = three(), keep = [2, 3].map((n) => ph.kept[at(n)]).concat(ph.kept[LIST]);
  const pg = open(ph, { screens: ['Welcome', 'Grade', 'Home', 'Ready', 'Main', 'Sky', 'Tonight', 'Grownups', 'Words', 'Meet', 'Pick', 'Pairs', 'Build', 'Say', 'Letters', 'Story', 'Order', 'YesNo', 'Catch', 'House', 'Map', 'Make', 'Check', 'Shine'] });
  check('an App without the board: the first child plays, as with one', where(pg) === 'Main 1 g1' && pg.view().players === null && !pg.board('Main').who.on && !pg.board('Grownups').who.on, where(pg));
  pg.night(); pg.act.save({ voice: false });
  check('…and nothing else is written', JSON.stringify([2, 3].map((n) => ph.kept[at(n)]).concat(ph.kept[LIST])) === JSON.stringify(keep) && Object.keys(ph.rec(1).checks.g1).length === 1, ph.keys());
}
/* the canvas: nothing is kept, so there is no second child */
{
  const ph = phoneOf(), pg = open(ph, { canvas: true });
  start(pg, 'g1', 'L2'); pg.night();
  const m = pg.board('Main').who, g = pg.board('Grownups').who;
  check('on the canvas: no chip, no section, nothing kept', !m.on && !g.on && pg.view().players === null && ph.keys() === '' && ph.wrote.length === 0 && pg.view().stars === 3, ph.keys());
}
/* the phone's other keys: which are a child's, so that another copy's change of them is heard */
{
  const C = open(phoneOf()).C;
  const heard = [KEY, KEY + '-2', KEY + '-12', LIST, KEY + '-probe', KEY + '-aside', KEY + '-2-aside', KEY + '-0', KEY + '2', 'other', null].filter((k) => C.hears(k));
  check('the App hears a change of any child\'s record, and of the list', heard.map((k) => k.replace(KEY, '')).join() === ',-2,-12,-players', heard);
}

/* ---------- the unit a grown-up opened ---------- */
const SCHOOL = "g1:Che mbo'ehao"; // (1.º grado's unit 5)
const cardOf = (pg) => { const c = pg.board('Main').card; return { title: c.title, line: c.home.line, go: () => c.go({ preventDefault() {} }), home: () => c.home.go({ preventDefault() {} }), on: c.home.on, back: c.home.back }; };
/* a child of 1.º grado with a night played; the unit opened from «Para grandes» */
const opened = (more) => { const ph = phoneOf(), pg = open(ph); start(pg, 'g1', 'L2'); pg.night(); if (more) more(pg); pg.act.go('Grownups'); pg.act.openUnit(5); return [ph, pg]; };
{
  let [ph, pg] = opened();
  check('a unit opened is kept, by its name', ph.rec(1).held === SCHOOL && ph.rec(1).grade === 'g1' && where(pg) === 'Main 1 g1 unit 5', ph.kept[KEY]);
  pg.night('g1u05n1');
  pg = pg.again();
  check('the app opens on it the next time', where(pg) === 'Main 1 g1 unit 5' && !!cardOf(pg).back && pg.C.openedStep(pg.st(), 'g1').id === 'g1u05n2', where(pg));
  check('…that is the path: Back leaves there', pg.C.depth(pg.st()) === 0 && pg.C.up(pg.st()) === null, pg.C.depth(pg.st()));
  pg.act.back();
  check('…and does not put it away', where(pg) === 'Main 1 g1 unit 5' && ph.rec(1).held === SCHOOL, where(pg));
  /* another unit seen from the sky, and back: it is still the path */
  pg.night('g1u05n2'); pg.act.open('g1u05n1'); pg.act.back();
  check('…nor does a night of it played again', where(pg) === 'Main 1 g1 unit 5', where(pg));
  cardOf(pg).home();
  check('«Volver al camino» puts it away: the child\'s own path', where(pg) === 'Main 1 g1' && !('held' in ph.rec(1)) && pg.view().step.id === 'g1u01n2', where(pg) + ' ' + ph.kept[KEY]);
  pg = pg.again();
  check('…the next time too, with what was played there', where(pg) === 'Main 1 g1' && nights(ph, 1) === 'g1 3', where(pg));
  /* all of it done: the path is the child's own again, with a night to play; the next unit is not opened by itself */
  pg.act.go('Grownups'); pg.act.openUnit(5); pg.night('g1u05n3');
  pg.act.open('g1u05c'); pg.act.checked(5, 5); pg.act.go('Main');
  check('all done, it is lit, and no more kept as opened', where(pg) === 'Main 1 g1 unit 5' && !('held' in ph.rec(1)) && pg.C.openedStep(pg.st(), 'g1') === null, where(pg) + ' ' + ph.kept[KEY].slice(0, 120));
  check('…Back from it goes to the child\'s own path', pg.C.depth(pg.st()) === 1 && pg.C.up(pg.st()) === 'Main', pg.C.depth(pg.st()));
  cardOf(pg).go();
  check('…and so does the card\'s big button: a night to play', where(pg) === 'Main 1 g1' && pg.view().step.id === 'g1u01n2', where(pg));
  pg = pg.again();
  check('…where the app opens the next time', where(pg) === 'Main 1 g1' && pg.view().step.id === 'g1u01n2' && !cardOf(pg).on, where(pg));
}
/* opened, its nights played from another copy: all done there, it is not opened here the next time */
{
  const [ph, pg] = opened(), b = open(ph);
  ['g1u05n1', 'g1u05n2', 'g1u05n3', 'g1u05c'].forEach((id) => b.night(id));
  check('the unit played to its end in one copy is no more opened in the record, whatever the other holds', !('held' in ph.rec(1)), ph.rec(1).held);
  pg.night('g1u05n1');
  check('…nor when the other plays on', !('held' in ph.rec(1)) && where(pg.again()) === 'Main 1 g1', ph.rec(1).held);
}
/* put away in one copy, it is not put back by one left open on it; opened in one, the other's next visit has it */
{
  const [ph, pg] = opened(), b = open(ph);
  cardOf(b).home();
  pg.night('g1u05n1');
  check('put away in one copy, it is not put back by the other', !('held' in ph.rec(1)) && nights(ph, 1) === 'g1 2' && where(open(ph)) === 'Main 1 g1', ph.rec(1).held);
}
/* in a grade other than the one in play: the record keeps the grade in play, and the path comes back to it */
{
  let [ph, pg] = opened((p) => { p.act.grade('g2'); p.act.grade('g1'); });
  pg.act.grade('pre');
  check('another grade picked shows its own path', where(pg) === 'Main 1 pre' && ph.rec(1).held === SCHOOL, where(pg));
  pg = pg.again();
  check('…and the app opens on the unit, in its grade', where(pg) === 'Main 1 g1 unit 5' && ph.rec(1).grade === 'pre' && ph.rec(1).home === 'g1', where(pg) + ' ' + ph.rec(1).grade);
  cardOf(pg).home();
  check('…«Volver al camino» goes back to the grade in play', where(pg) === 'Main 1 pre' && !('held' in ph.rec(1)), where(pg));
}
/* each child's own */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'g1', 1]]);
  let pg = open(ph);
  pg.act.play('guyra'); pg.act.go('Grownups'); pg.act.openUnit(5);
  pg.act.go('Players'); pg.act.play('jagua');
  check('with several children it is the child\'s it was opened for', where(pg) === 'Main 1 g1' && !('held' in ph.rec(1)) && ph.rec(2).held === SCHOOL, where(pg));
  pg = pg.again();
  pg.act.play('guyra');
  check('…whose path opens on it', where(pg) === 'Main 2 g1 unit 5', where(pg));
  pg.act.go('Grownups'); pg.act.remove('jagua');
  check('…also once they are the first', ph.rec(1).held === SCHOOL && where(pg.again()) === 'Main 1 g1 unit 5', where(pg));
}
/* the words of a unit («Ver sus palabras»), another than the one open, for a child who is not the first: the path stays
   where it was, and nothing of it is kept; who plays next does not find them */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'g1', 2], ["ka'i", 'pre', 1]]);
  let pg = open(ph);
  const listed = () => { const v = pg.board('Words'); return v.title + ': ' + v.groups.map((x) => x.kicker.split(' · ').pop() + ' ' + x.items.length).join(', '); };
  pg.act.play('guyra'); pg.act.go('Grownups'); pg.act.openUnit(5); pg.night('g1u05n1'); pg.act.go('Grownups');
  const text = ph.text(), all = listed();
  pg.board('Grownups').units[2].words();
  const its = listed(), n = pg.C.unitWords('g1', 3).length;
  check('a unit\'s words, for the second child: that unit alone, whole', where(pg) === 'Words 2 g1 unit 5' && /^Palabras de la unidad 3: UNIDAD 3 \d+$/.test(its) && Number(its.split(' ').pop()) >= n, where(pg) + ' ' + its + ', ' + n);
  pg.act.back();
  const back = where(pg);
  pg.act.go('Words');
  check('…Back is the grown-ups\' screen, and «Palabras para practicar» what that child has played', back === 'Grownups 2 g1 unit 5' && listed() === all && /^Palabras para practicar: UNIDAD 5 \d+, UNIDAD 1 \d+$/.test(all), back + ' ' + listed());
  pg.act.back(); pg.act.back();
  check('…the path is still on the unit that is open, and the record as it was', where(pg) === 'Main 2 g1 unit 5' && ph.text() === text, where(pg));
  /* the child taken away in another copy while they are read: who plays is asked, and the next one's words are their
     own */
  pg.act.go('Grownups'); pg.act.words(3);
  const b = open(ph);
  b.act.play('jagua'); b.act.go('Grownups'); b.act.remove('guyra');
  ph.tell();
  const asked = where(pg);
  pg.act.play('jagua'); pg.act.go('Grownups'); pg.act.go('Words');
  check('…and nobody else\'s', asked === 'Players 0' && where(pg) === 'Words 1 g1' && /^Palabras para practicar: UNIDAD 1 \d+$/.test(listed()), asked + ' ' + where(pg) + ' ' + listed());
}
/* with no language of home yet (Preescolar), a later grade that waits for it leaves the unit where it is */
{
  let ph = phoneOf(), pg = open(ph);
  const little = () => { ph = phoneOf(); pg = open(ph); start(pg, 'pre', null); pg.night(); pg.act.go('Grownups'); pg.act.openUnit(3); return ph.rec(1).held; };
  const held = little();
  pg.act.go('Sky'); pg.act.grade('g1');
  const asked = where(pg);
  pg.act.back(); pg.act.back();
  check('a later grade picked while a unit is open waits for the language of home; Back, and the path is on that unit', asked === 'Home 1 pre unit 3' && where(pg) === 'Main 1 pre unit 3' && ph.rec(1).held === held, asked + ', ' + where(pg));
  pg.act.go('Sky'); pg.act.grade('g1'); pg.act.track('L1');
  check('…chosen, the path of that grade, with the unit kept', where(pg) === 'Main 1 g1' && ph.rec(1).held === held, where(pg) + ' ' + ph.rec(1).held);
  pg.act.go('Sky'); pg.act.grade('pre');
  check('…which is open again in its own', where(pg) === 'Main 1 pre unit 3', where(pg));
  /* «Cambiar de grado» puts it away, once the language is chosen and not before */
  little();
  pg.act.go('Grownups'); pg.act.go('Grade', 'Grownups'); pg.act.startGrade('g1');
  const before = ph.rec(1).held;
  pg.act.track('L2'); pg.act.go('Main');
  check('…and put away by «Cambiar de grado», once it is chosen', before === held && where(pg) === 'Main 1 g1' && !('held' in ph.rec(1)), before + ' ' + where(pg) + ' ' + ph.rec(1).held);
}
/* the lessons changed since: the unit moved, renamed, taken out on purpose, or not one this copy has */
{
  const moved = (w) => { const u = w.__tpGrades.g1.units, x = u.splice(4, 1)[0]; u.unshift(x); u.forEach((y, i) => { y.n = i + 1; }); };
  const named = (gn) => (w) => { w.__tpGrades.g1.units[4].gn = gn; };
  let [ph, pg] = opened();
  pg.close();
  check('the unit moved to another number is still the one', where(open(ph, { lessons: moved })) === 'Main 1 g1 unit 1', where(open(ph, { lessons: moved })));
  pg = open(ph, { lessons: named('Mbo\'ehao'), renamed: { [SCHOOL]: "g1:Mbo'ehao" } });
  check('…so is one renamed since', where(pg) === 'Main 1 g1 unit 5', where(pg));
  pg.night('g1u05n1');
  check('…which is then kept by its new name', ph.rec(1).held === "g1:Mbo'ehao", ph.rec(1).held);
  /* …which the copy from before does not know: its own path, and the name stays */
  const old = open(ph);
  check('a unit this copy does not have: the child\'s own path', where(old) === 'Main 1 g1' && old.view().step.id === 'g1u01n2', where(old));
  old.night();
  check('…with its name left in the record for the copy that has it', ph.rec(1).held === "g1:Mbo'ehao" && where(pg.again({ lessons: named('Mbo\'ehao'), renamed: { [SCHOOL]: "g1:Mbo'ehao" } })) === 'Main 1 g1 unit 5', ph.rec(1).held);
  [ph, pg] = opened();
  pg = pg.again({ lessons: named('Mbo\'ehao'), renamed: { [SCHOOL]: null } });
  pg.night();
  check('…and one taken out on purpose goes', where(pg) === 'Main 1 g1' && !('held' in ph.rec(1)), where(pg) + ' ' + ph.rec(1).held);
}
if (had) {
  const [ph, pg] = opened();
  pg.close();
  const old = open(ph, { rev: LAST });
  check('the version before the players opens on the child\'s own path', where(old) === 'Main g1' && old.view().step.id === 'g1u01n2', where(old));
  old.night();
  check('…and leaves the unit out of the record, with nothing else lost', !('held' in ph.rec(1)) && nights(ph, 1) === 'g1 2' && where(open(ph)) === 'Main 1 g1', ph.kept[KEY]);
}

/* ---------- a child in a grade below their own: sent there, or by themselves ---------- */
{
  /* 3.º grado as it was with one unit written: a child who has played it is sent to another grade meanwhile */
  const one = (w) => { w.__tpGrades.g3.units.slice(1).forEach((u) => (u.nights || []).forEach((n) => { n.words = []; })); };
  const first = (after) => {
    const ph = phoneOf(), pg = open(ph, { lessons: one });
    start(pg, 'g3', 'L1');
    for (let k = 0; k < 4; k++) pg.night();
    after(pg);
    return [ph, pg];
  };
  const news = (pg) => { const c = cardOf(pg); return c.on && !c.back ? c.line : ''; };
  let [ph, pg] = first((p) => cardOf(p).go());
  check('with all their grade had played, the card sends the child to another', where(pg) === 'Main 1 g2' && ph.rec(1).sent === 'g2' && ph.rec(1).home === 'g3', where(pg) + ' ' + ph.rec(1).sent);
  check('…with nothing new in their own, nothing is said', news(pg) === '', news(pg));
  pg.close();
  pg = open(ph);
  check('new nights in their own grade: the path says so', where(pg) === 'Main 1 g2' && news(pg) === '¡Hay noches nuevas en 3.º grado!', where(pg) + ' ' + news(pg));
  pg.night();
  check('…while they have not gone there', news(pg) === '¡Hay noches nuevas en 3.º grado!', news(pg));
  cardOf(pg).home();
  check('…and its button goes there, where they are at home again', where(pg) === 'Main 1 g3' && !('sent' in ph.rec(1)), where(pg) + ' ' + ph.rec(1).sent);
  pg.act.grade('g1');
  check('one who goes to a lower grade by themselves is told of nothing', news(pg) === '' && ph.rec(1).sent === false, news(pg));
  pg = pg.again();
  check('…the next time either', where(pg) === 'Main 1 g1' && news(pg) === '', news(pg));
  /* a record from before that was kept: by what was played */
  const strip = (h) => { const r = h.rec(1); delete r.sent; h.kept[KEY] = JSON.stringify(r); };
  [ph, pg] = first((p) => cardOf(p).go());
  pg.close(); strip(ph);
  pg = open(ph);
  check('a record from before that was kept: sent there, since all their grade had was played', news(pg) === '¡Hay noches nuevas en 3.º grado!', news(pg));
  const ph2 = phoneOf(), two = open(ph2);
  start(two, 'g3', 'L1'); two.night(); two.act.grade('g1'); two.close(); strip(ph2);
  check('…or by themselves, since there was more of it to play', news(open(ph2)) === '' && ph2.rec(1).grade === 'g1', news(open(ph2)));
}

/* ---------- the boards ---------- */
{
  const pg = open(phoneOf()), C = pg.C, P = C.PLAYERS, pics = P.pics.map((p) => p[0]), drawn = Object.keys(pg.C.pic('jagua')).length;
  check('at least eight animals, more than children can be, each once, each drawn and named', pics.length >= 8 && P.most === 6 && new Set(pics).size === pics.length && drawn > 0
    && P.pics.every((p) => /^(el|la) [a-záéíóúñ]+$/.test(p[1]) && C.pic(p[0]).f0.d && JSON.stringify(C.pic(p[0])) !== JSON.stringify(C.pic(''))), P.pics.map((p) => p.join()).join(' '));
  check('…and none that the app says is taken for another', !C.LOOKALIKE.some((l) => l.filter((k) => pics.indexOf(k) >= 0).length > 1), pics);
  /* the board on its own, as the canvas shows it */
  const P0 = pg.alone('Players');
  check('on its own the board shows a sample', P0.choosing && !P0.adding && P0.kids.length === 3 && P0.head.title === P.gn && P0.head.line === P.es && P0.head.lang === 'gn' && P0.kids[2].start && P0.kids[0].stars === '24' && P0.kids[0].label === '1.º grado', P0.kids.map((k) => k.aria));
  P0.kids[0].play();
}
/* Mborevi'i asks it aloud as the board opens, once the sound runs, and again when he is tapped; the board ends it */
{
  const talks = (runs, voice) => {
    const ph = three(), pg = open(ph), w = pg.w, said = [], later = [], S = w.tpSound;
    if (voice === false) { pg.act.play('jagua'); pg.act.go('Grownups'); pg.act.save({ voice: false }); pg.act.go('Players'); }
    let looks = 0, stops = 0;
    Object.assign(S, { on: () => ++looks > 1 && runs, unlock() {}, has: (k) => voice !== false && k === 'u:mávapa oñembosaráita', play: (k) => { said.push(k); return true; }, stop: () => { stops++; }, over: () => -1 });
    w.setTimeout = (f) => later.push(f);
    const b = pg.mount('Players');
    b.v(); b.c.componentDidMount();
    for (let k = 0; k < 9 && later.length; k++) later.shift()();
    return { pg, b, said, later, looks: () => looks, stops: () => stops };
  };
  let t = talks(true);
  check('who plays is asked aloud as the board opens, once the sound is seen to run', t.said.join() === 'u:mávapa oñembosaráita' && t.looks() === 2, t.said);
  t.b.v().him.ask({});
  check('…and again when he is tapped, who hops', t.said.length === 2 && t.b.v().him.pose === 'happy', t.said);
  t.b.v().him.ask({});
  check('…one hop at a time', t.said.length === 2, t.said);
  t.b.c.componentWillUnmount();
  check('…and the question ends with the board', t.stops() === 1, t.stops());
  t = talks(false);
  check('before the first tap on the page he waits for it, and does not ask over the child\'s answer', t.said.length === 0 && t.looks() === 3 && !t.later.length, [t.said, t.looks()]);
  t.b.c.componentWillUnmount();
  check('…nor does the board end what another screen says', t.stops() === 0, t.stops());
  t.b.v().him.ask({});
  check('…a tap on him is one', t.said.length === 1, t.said);
  t = talks(true, false);
  check('with the voice off he says nothing, and does not offer it', t.said.length === 0 && !/escuchar/.test(t.b.v().him.aria) && /escuchar la pregunta/.test(talks(true).b.v().him.aria), t.b.v().him.aria);
}
{
  const ph = three(), pg = open(ph);
  pg.act.play('guyra'); pg.act.go('Grownups');
  const g = pg.mount('Grownups'), who = () => g.v().who;
  let w = who();
  check('«QUIÉN JUEGA» has a row for each child', w.rows.map((r) => r.aria).join(' | ') === "El perro: 1.º grado, 9 estrellas | El pájaro: Preescolar, 6 estrellas. Juega ahora | El mono: 2.º grado, 3 estrellas"
    && w.rows.every((r) => r.canQuit) && w.canAdd && /La lengua de casa y la voz son las mismas en todos los caminos/.test(w.note), w.rows.map((r) => r.aria));
  check('…«Empezar de cero» only for the one who plays', w.rows.map((r) => r.canZero).join() === 'false,true,false', w.rows.map((r) => r.canZero));
  const text = ph.text();
  w.rows[0].quit({});
  w = who();
  check('«Quitar» asks once more, and says what is lost', w.rows[0].asked && w.ask.text === '¿Quitar el camino del perro? Se borra todo lo que jugó (1.º grado, 9 estrellas) y no se puede recuperar.' && w.ask.yesEs === 'Sí, quitar' && ph.text() === text, w.ask.text);
  w.ask.no();
  check('…«No, dejarlo como está» changes nothing', !who().rows.some((r) => r.asked) && ph.text() === text && ph.list().split(',').length === 3, ph.list());
  who().rows[1].zero({});
  w = who();
  check('«Empezar de cero» asks too', w.ask.text === '¿Empezar de cero el camino del pájaro? Se borra todo lo que jugó (Preescolar, 6 estrellas) y no se puede recuperar.' && w.ask.yesEs === 'Sí, empezar de cero', w.ask.text);
  w.ask.no();
  /* the second tap of a double tap is no answer, and does not open the question again either */
  g.c.props = { app: pg.view(), act: pg.app.act };
  now += 5000;
  g.c.renderVals().who.rows[2].quit({}); pg.settle();
  g.c.renderVals().who.ask.yes(); pg.settle();
  check('a double tap on «Quitar» does not answer the question', ph.list().split(',').length === 3 && ph.text() === text && g.c.renderVals().who.rows[2].asked, ph.list());
  now += 1000;
  g.c.renderVals().who.ask.yes(); pg.settle();
  check('…a tap after it does', ph.list() === '1 jagua,2 guyra', ph.list());
  g.v().who.rows[1].zero({}); g.v().who.ask.yes();
  check('…and «Sí, empezar de cero» starts the child over', where(pg) === 'Grade 2' && nights(ph, 2) === '', where(pg));
  pg.act.go('Players'); pg.act.play('jagua');
  add(pg, 'vaka');
  pg.act.back(); pg.act.play('jagua'); pg.act.go('Grownups');
  const rows = pg.board('Grownups').who.rows;
  check('a child who has not started: said so, and taken away with nothing lost', rows[2].title === 'Todavía no empezó' && !rows[2].canZero && rows[2].canQuit && rows[2].aria === 'La vaca: todavía no empezó', rows[2].aria);
  const h = pg.mount('Grownups');
  h.v().who.rows[2].quit({});
  check('…as the question says', h.v().who.ask.text === '¿Quitar el camino de la vaca? Todavía no jugó nada.', h.v().who.ask.text);
}
/* the text about a mistake that can be copied names the grade and the unit of the child who plays: once that child is
   taken away and the screen stays, on the one who is left, it is another text, and nothing says that it was copied */
{
  const pg = open(family([['jagua', 'g1', 3], ['guyra', 'pre', 2]]));
  pg.act.play('guyra'); pg.act.go('Grownups');
  const g = pg.mount('Grownups'), note = () => g.v().note, grade = (n) => (/Grado: [^,]*/.exec(n.text) || [''])[0];
  note().copy();
  const had = note();
  check('what became of the copy is said under the text copied', had.shown && had.said && grade(had) === 'Grado: Preescolar', [had.shown, had.said, grade(had)]);
  g.v().who.rows[1].quit({}); g.v().who.ask.yes();
  const left = note();
  check('…and not under another child\'s, once that one is taken away', where(pg) === 'Grownups 1 g1' && grade(left) === 'Grado: 1.º grado' && !left.shown && left.said === '', [where(pg), grade(left), left.shown, left.said]);
  note().copy();
  check('…until it is copied too', note().shown && !!note().said, note().said);
}

console.log(checked + ' things checked with several children on a phone and with the unit opened');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

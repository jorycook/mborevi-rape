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
     the voice the phone's, also for a child added, or started over, in a copy that was not told of a change; the last
     ones chosen, in whichever copy, also when there was no room to write them for all, or for any.
   - Children in Preescolar, who are not asked the language of home: the first and the second, their first steps and a
     later grade, which asks for it (once for all of them); started over, and taken away.
   - Two copies open at once: on two children, on the same one; a child taken away, or started over, in one of them is
     not written back by the other, told or not, also when another child has taken that place since; an answer given to
     a screen from before that does nothing but draw it again.
   - A child taken away, the first one too: the others whole, the first of them under the page's own key; down to one,
     the app as it was with one. It is done whole or not at all when one of its writes is refused, or all of them;
     closed in the middle of it, the others have lost nothing. A copy open on the one who has come to the first place
     goes on with them there. No two children have the same count of wipes, whatever the phone's clock says.
   - Another animal for a child: their path the same, here and in every copy.
   - «Empezar de cero» for the child who plays alone; what the error screen sets aside («Abrir sin lo jugado») comes
     back to its own child, once there is room for it. Where it cannot be set aside, the page goes on without it, and it
     stays where it is, with what had not been kept of it. The page closed in the middle of either: nothing that was
     played is lost, nor comes back to a child who started over. The board that asks who plays may be what breaks: the
     page goes on with a child.
   - A full phone: what cannot be written stays with its child while the page is open, and is written once there is
     room, whoever plays then; what another copy has changed since stays.
   - Storage that cannot be read for a moment, a list or a record that is damaged or missing, all of it erased while the
     app is open: nobody is left out, a child whose line of the list is whole keeps their animal, and what this copy
     holds of its child is kept again.
   - A list, or a child's record, or what is set aside of one, that a newer version wrote is left as it is, and what
     cannot be done with it is not offered; a version from before the players reads and writes the first child's record,
     and leaves the others and the list alone; beside an App that has no board to choose on, the first child plays; on
     the canvas (no key) there is nothing of all this.
   - The unit a grown-up opened: the app opens on it again, each child's own, in its grade, until it is put away or
     all done; a unit renamed is still found, one this copy does not have stays in the record. Another unit's words read
     meanwhile, or a later grade that waits for the language of home, leave it where it is. The path's button that puts
     it away is held, or tapped twice by what holds nothing.
   - A child whom the app sent to a lower grade is told of new nights in their own; one who went there by themselves,
     only whose grade it is; a record from before says it by what was played.
   - The boards: Players on its own; its question read aloud, its animals, the rows that the window cuts; «QUIÉN JUEGA»
     on the grown-ups' screen, what it says, asks and answers, each in the child's own row; that screen left through one
     of its buttons and come back to; whose the screens that a grown-up reads are.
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
/* chance, the same at every run (luck: a number it gives each time, while there is one) */
let dice = 1, luck = null;
const chance = () => { if (luck !== null) return luck; dice = (dice * 16807) % 2147483647; return dice / 2147483647; };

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
   blind: nothing can be read either, or not the entries a function says; refuse: is the write of this number refused
   (tries: those asked for so far; last: the entry it is for)?; left: how many more changes are made before the page
   that makes them is closed; build: the version of the app that the site gives it */
const phoneOf = (kept) => {
  const ph = { kept: Object.assign({}, kept), room: Infinity, shut: false, blind: false, tries: 0, refuse: null, left: Infinity, open: [], build: 'one', wrote: [] };
  ph.size = () => Object.keys(ph.kept).reduce((n, k) => n + k.length + ph.kept[k].length, 0);
  ph.text = () => JSON.stringify(Object.keys(ph.kept).sort().map((k) => [k, ph.kept[k]]));
  ph.keys = () => Object.keys(ph.kept).sort().map((k) => k.replace(KEY, '')).join();
  ph.rec = (n) => JSON.parse(ph.kept[at(n)] || 'null');
  ph.list = () => {
    let o = null;
    try { o = JSON.parse(ph.kept[LIST] || '{}'); } catch (e) {}
    return ((o && o.list) || []).map((p) => (p && p.n) + ' ' + (p && p.pic)).join();
  };
  /* every other copy is told of what changed, as a browser does */
  ph.tell = () => ph.open.forEach((p) => { const mail = p.mail.splice(0); mail.forEach((key) => { if (p.on.storage) p.on.storage({ key }); p.settle(); }); });
  return ph;
};
const storageOf = (ph, page) => {
  const changed = (k) => { ph.wrote.push(k); ph.open.forEach((p) => { if (p !== page) p.mail.push(k); }); };
  const closed = () => { if (ph.left <= 0) throw new Error('(the page is closed)'); ph.left--; };
  return {
    getItem(k) { if (typeof ph.blind === 'function' ? ph.blind(k) : ph.blind) throw new Error('SecurityError'); return own(ph.kept, k) ? ph.kept[k] : null; },
    setItem(k, v) {
      const text = String(v), had = own(ph.kept, k) ? k.length + ph.kept[k].length : 0;
      ph.last = k;
      if (ph.shut || ph.blind || (ph.tries++, ph.refuse && ph.refuse(ph.tries)) || ph.size() - had + k.length + text.length > ph.room) throw new Error('QuotaExceededError');
      if (own(ph.kept, k) && ph.kept[k] === text) return;
      closed();
      ph.kept[k] = text;
      changed(k);
    },
    removeItem(k) { if (ph.blind) throw new Error('SecurityError'); if (own(ph.kept, k)) { closed(); delete ph.kept[k]; changed(k); } }
  };
};
/* a copy of the app opened there. rev: a version from before, whole; screens: the App's, as this engine is told them;
   renamed: names of lessons that have changed since; canvas: no page to keep anything */
const open = (ph, opt) => {
  const o = opt || {}, on = {};
  const page = { mail: [], on, ph };
  const w = { console, setTimeout: () => 0, clearTimeout() {}, navigator: {}, document: { addEventListener: (t, f) => { on[t] = f; }, removeEventListener: (t) => { delete on[t]; } }, now: () => now, chance };
  w.window = w;
  w.addEventListener = (t, f) => { on[t] = f; };
  w.removeEventListener = (t) => { delete on[t]; };
  w.localStorage = storageOf(ph, page);
  if (!o.canvas) w.__tpSite = { key: KEY, build: () => ph.build, shows() {} };
  let dirty = false;
  w.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); dirty = true; } };
  vm.createContext(w);
  vm.runInContext('Date.now = function () { return window.now(); }; Math.random = function () { return window.chance(); };', w);
  ['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => script(f, o.rev).runInContext(w));
  if (o.renamed) w.__tpRenamed = Object.assign({}, w.__tpRenamed, o.renamed);
  if (o.lessons) o.lessons(w);
  const C = page.C = w.tpCourse;
  page.w = w;
  ph.open.push(page);
  const App = script('App.dc.html', o.rev).runInContext(w);
  if (o.screens) Object.defineProperty(C, 'screens', { get: () => o.screens, set() {} });
  /* drawn again after each change, as the runtime does */
  page.settle = () => { for (let k = 0; k < 9 && dirty; k++) { dirty = false; page.app.renderVals(); page.app.componentDidUpdate(); } if (dirty) problems.push('the app never settles'); };
  const begin = () => { page.app = new App({}); page.app.renderVals(); page.app.componentDidMount(); page.settle(); };
  begin();
  /* a screen broke, and the app is drawn anew over the same engine, as the error screen's buttons do (runtime/dc.js):
     «Abrir otra vez», or (over) «Abrir sin lo jugado» */
  page.crash = (over) => { page.app.componentWillUnmount(); if (over) C.forget(); dirty = false; begin(); };
  page.st = () => page.app.state;
  /* how many times the App is drawn while something is done */
  page.drawn = (fn) => { const draw = page.app.renderVals; let n = 0; page.app.renderVals = function () { n++; return draw.call(this); }; fn(); page.settle(); page.app.renderVals = draw; return n; };
  page.view = () => C.view(page.app.state);
  page.act = new Proxy({}, { get: (_, k) => { const a = page.app.act; return typeof a[k] === 'function' ? (...x) => { now += 1000; const r = a[k](...x); page.settle(); return r; } : a[k]; } });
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
/* the language of home as each child's record has it */
const spoken = (ph) => Object.keys(ph.kept).filter((k) => /^mborevi-rape(-\d+)?$/.test(k)).sort().map((k) => JSON.parse(ph.kept[k]).track || 'none').join();
/* the first steps of a child: the grade, the language of home, the figure of the grade */
const start = (pg, g, track) => { if (pg.st().screen === 'Welcome') pg.act.go('Grade'); pg.act.startGrade(g); if (track) pg.act.track(track); pg.act.go('Main'); };
/* a child added from the grown-ups' screen (mine: the animal of the one who was alone) */
const add = (pg, pic, mine) => { pg.act.go('Grownups'); pg.act.add(); if (mine) pg.act.pick(mine, true); pg.act.pick(pic, false); };
/* the grown-ups' section on who plays: the question asked there, whole; what is said of the last one's answer */
const question = (who) => (who.rows.some((r) => r.asked) ? who.ask.text + ' ' + who.ask.lost : '');
const told = (who) => who.rows.map((r, i) => (r.told ? i + ' ' + r.role + ': ' + r.text : '')).filter(Boolean).join();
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
  check('with one child «QUIÉN JUEGA» says why, and offers to add', who.on && who.canAdd && !who.hasNo && !who.rows.some((r) => r.drawn || r.canQuit) && /cada quien puede tener su propio camino/.test(who.note), who.note);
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

/* …nor is anybody added while there is no room for what the child who plays has played, though there is for one who
   starts: it would be there only while the page is open */
{
  const ph = family([['jagua', 'g1', 1]]), pg = open(ph);
  ph.shut = true;
  for (let k = 0; k < 3; k++) pg.night();
  ph.shut = false;
  ph.room = ph.size() + 180;
  add(pg, 'guyra', 'jagua');
  check('nobody is added while there is no room for what the child who plays has played', asks(pg) === 'new 8, cannot' && ph.keys() === '' && nights(ph, 1) === 'g1 1', asks(pg) + ' ' + ph.keys() + ' ' + nights(ph, 1));
  ph.room = Infinity;
  pg.act.pick('guyra', false);
  check('…and once there is, both are kept', nights(ph, 1) === 'g1 3' && Object.keys(ph.rec(1).checks.g1).length === 1 && ph.list() === '1 jagua,2 guyra', nights(ph, 1) + ' ' + ph.list());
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
/* …and for the board that asks who plays, where nobody does: with the voice off its question is not said, also when the
   first child's record is one this version cannot read */
[false, true].forEach((newer) => {
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph), quiet = "Mborevi'i, el tapir";
  const board = (p) => { let on = null; const S = p.w.tpSound, was = S.synthetic; S.synthetic = (x) => { on = x; }; const him = p.board('Players').him.aria; S.synthetic = was; return where(p) + ', ' + him + ', ' + on; };
  check('(the voice on: he asks aloud)', board(pg) === "Players 0, Mborevi'i pregunta: escuchar la pregunta, true", board(pg));
  pg.act.play('guyra'); pg.act.go('Grownups'); pg.act.save({ voice: false });
  if (newer) ph.kept[KEY] = '{"v":3,"done":["?"]}';
  const p2 = open(ph);
  check('the voice switched off is off where the app opens on who plays' + (newer ? ', beside a newer version\'s record' : ''), board(p2) === 'Players 0, ' + quiet + ', false', board(p2));
  pg.act.go('Main'); pg.act.go('Players');
  check('…and where the path leads back to it', board(pg) === 'Players 0, ' + quiet + ', false', board(pg));
  p2.act.play('guyra'); p2.act.go('Grownups'); p2.act.save({ voice: true });
  ph.tell();
  check('…and on again there once another copy switches it on', board(pg).slice(-4) === 'true', board(pg));
});
/* …and for a child whose record tells of no language: a newer version's, which is not read, or one from before the
   phone's record came back to it (set aside with the error screen, before a second child was there) */
{
  let ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg;
  ph.kept[at(2)] = '{"v":3,"done":["?"]}';
  pg = open(ph);
  pg.act.play('guyra'); pg.act.startGrade('g1');
  check('a child whose record is a newer version\'s is asked for no language: the phone has one', where(pg) === 'Ready 2 g1' && pg.st().track === 'L2', where(pg) + ' ' + pg.st().track);
  ph = phoneOf();
  pg = open(ph);
  start(pg, 'g1', 'BI'); pg.night(); pg.crash(true);
  start(pg, 'pre'); add(pg, 'guyra', 'jagua'); pg.act.startGrade('pre'); pg.act.go('Main');
  check('(two with no language, and one set aside)', spoken(ph) === 'none,none' && ph.keys() === ',-2,-aside,-players', spoken(ph) + ' ' + ph.keys());
  ph.build = 'two';
  pg = pg.again();
  pg.act.play('guyra');
  check('the language of home that comes back with the first child\'s record is every child\'s', pg.st().track === 'BI' && spoken(ph) === 'BI,BI', pg.st().track + ' ' + spoken(ph));
  pg.act.go('Sky'); pg.act.grade('g1');
  check('…so that a later grade opens at once', where(pg) === 'Main 2 g1', where(pg));
}
/* …and one that a full phone did not keep does not come back over a later one, chosen here for another child, or in
   another copy */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua');
  ph.room = ph.size();
  a.act.openUnit(5);
  a.act.save({ track: 'BI' });
  a.act.go('Players');
  ph.room = Infinity;
  a.act.play('guyra');
  check('(chosen on a full phone, it is every child\'s once there is room)', spoken(ph) === 'BI,BI', spoken(ph));
  a.act.save({ track: 'L1' });
  a.act.go('Players'); a.act.play('jagua');
  check('a language of home that a full phone did not keep does not come back over a later choice', a.st().track === 'L1' && spoken(ph) === 'L1,L1', a.st().track + ' ' + spoken(ph));
  check('…while the unit opened then does: it is that child\'s', where(a) === 'Main 1 g1 unit 5' && !!ph.rec(1).held, where(a));
  ph.room = ph.size();
  a.night();
  a.act.save({ track: 'BI' });
  check('(another one chosen on a full phone)', spoken(ph) === 'L1,L1' && a.st().track === 'BI', spoken(ph));
  ph.room = Infinity;
  b.act.play('guyra'); b.act.save({ track: 'L2' });
  a.act.go('Players'); a.act.play('guyra');
  check('…nor over one made in another copy since', a.st().track === 'L2' && spoken(ph) === 'L2,L2', a.st().track + ' ' + spoken(ph));
  /* …also when there was room for it in one record alone */
  a.act.go('Players'); a.act.play('jagua');
  ph.tries = 0; ph.refuse = (n) => n > 1;
  a.act.save({ track: 'BI' });
  ph.refuse = null;
  const one = spoken(ph);
  b.act.save({ track: 'L1' });
  a.act.go('Players'); a.act.play('guyra');
  check('…nor when it was kept for one child alone', one === 'BI,L2' && a.st().track === 'L1' && spoken(ph) === 'L1,L1', one + ', ' + a.st().track + ' ' + spoken(ph));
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
/* …while Preescolar picked again asks for none: in the sky, and by «Cambiar de grado» */
{
  const pg = open(phoneOf());
  start(pg, 'pre', null);
  pg.act.go('Sky'); pg.act.grade('pre');
  const sky = where(pg);
  pg.act.go('Grownups'); pg.act.go('Grade', 'Grownups'); pg.act.startGrade('pre');
  check('Preescolar picked again asks for no language of home', sky + ', ' + where(pg) === 'Main 1 pre, Grownups 1 pre' && pg.st().track === null, sky + ', ' + where(pg));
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

/* the children of the phone are drawn as they are now in a copy that is told of another's changes: on the board that
   asks who plays, and on the path (its chip); with one child again, and nothing new, nothing is drawn for nothing */
{
  const ph = family([['jagua', 'g1', 1], ['mbarakaja', 'g2', 2]]), a = open(ph), b = open(ph), c = open(ph);
  b.act.play('jagua'); c.act.play('jagua');
  add(b, 'guyra');
  check('a child added in another copy is on the board that asks who plays, once told', a.drawn(ph.tell) > 0 && cards(a) === 'El perro: 1.º grado, 3 estrellas | El gato: 2.º grado, 6 estrellas | El pájaro: empezar +', cards(a));
  b.act.go('Players'); b.act.play('jagua'); b.act.go('Grownups'); b.act.remove('mbarakaja'); b.act.remove('guyra');
  let n = 0;
  check('…and down to one the path is drawn again, with no chip', (n = c.drawn(ph.tell)) > 0 && where(c) === 'Main 1 g1' && !c.board('Main').who.on, n + ' ' + where(c));
  check('…the board that asks gives way to the path of the one who is left', where(a) === 'Main 1 g1', where(a));
  check('…and where nothing is new, nothing is drawn', [a, c].every((p) => p.C.withKept(p.st()) === null), [a, c].map((p) => p.C.withKept(p.st())));
}
/* the state of a child this copy plays no more is written nowhere */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('jagua');
  const st = pg.st();
  pg.act.go('Players'); pg.act.play('guyra');
  const text = ph.text();
  pg.C.store(Object.assign({}, st, { grade: 'g3', voice: false }));
  check('what is held of another child than the one who plays is not written as theirs', ph.text() === text, ph.kept[at(2)]);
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
  const first = ph.rec(1), rest = (r) => { const x = Object.assign({}, r); delete x.wipes; delete x.was; return JSON.stringify(x); };
  check('…the next one comes to the first place, whole', ph.list() === "1 guyra,3 ka'i" && ph.keys() === ',-3,-players' && rest(first) === rest(second), ph.list());
  check('…with a count of wipes past the one it had, and that one', first.wipes > second.wipes && first.was === second.wipes, first.wipes + ' ' + first.was + ' ' + second.wipes);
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
  check('…and open on the one who came to the first place (' + what + ') it goes on with them there', where(t.b) === 'Main 1 pre' && nights(t.ph, 1) === 'pre 3' && t.b.view().stars === 9 && t.ph.keys() === ',-3,-players', where(t.b) + ' ' + nights(t.ph, 1));
  t = pair('guyra', 'jagua', (a) => { add(a, 'jagua'); a.act.startGrade('g1'); });
  check('…also when another child has the number they had since (' + what + ')', where(t.b) === 'Main 1 pre' && nights(t.ph, 1) === 'pre 3' && nights(t.ph, 2) === '', where(t.b) + ' ' + nights(t.ph, 1) + ' | ' + nights(t.ph, 2));
  t = pair('guyra', 'jagua', (a) => { a.act.play('guyra'); a.act.go('Grownups'); a.act.startOver(); });
  check('…but not once they have started over there (' + what + ')', where(t.b) === 'Players 0' && t.ph.text() === t.text && nights(t.ph, 1) === '', where(t.b) + ' ' + nights(t.ph, 1));
  t = pair("ka'i", 'guyra');
  check('…and on another child it plays on (' + what + ')', where(t.b) === "Main 3 g2" && nights(t.ph, 3) === 'g2 2', where(t.b) + ' ' + nights(t.ph, 3));
});
/* …in the middle of a night: the star just finished is in the record of the one who came to the first place, and the
   night goes on; with the last one left too, and when a screen breaks there */
[['told', true], ['not told', false]].forEach(([what, told]) => {
  [three, () => family([['jagua', 'g1', 1], ['guyra', 'pre', 2]])].forEach((make, i) => {
    const ph = make(), a = open(ph), b = open(ph), games = () => { const r = ph.rec(1), n = b.C.keptName(b.C.session(id)).slice(4); return Object.keys((r.done.pre || {})[n] || {}).length; };
    b.act.play('guyra');
    const id = b.view().step.id, last = i ? 'the last one left' : 'one of several';
    b.act.open(id); b.act.finish(b.view().game);
    a.act.play('jagua'); a.act.go('Grownups'); a.act.remove('jagua');
    if (told) ph.tell();
    const had = games();
    b.act.finish(b.view().game);
    check('a star finished by ' + last + ', who came to the first place meanwhile (' + what + '), is kept there, and the night goes on', where(b) === 'Tonight 1 pre' && games() === had + 1 && ph.rec(1).was > 0, where(b) + ' ' + had + ' ' + games());
    b.act.finish(b.view().game);
    check('…to its end', where(b) === 'Main 1 pre' && nights(ph, 1) === 'pre 3', where(b) + ' ' + nights(ph, 1));
  });
  const ph = three(), a = open(ph), b = open(ph);
  b.act.play('guyra'); a.act.play('jagua'); a.act.go('Grownups'); a.act.remove('jagua');
  if (told) ph.tell();
  b.crash();
  check('…and so does a page whose screen breaks (' + what + ')', where(b) === 'Main 1 pre' && b.view().stars === 6, where(b));
  b.crash(true);
  check('…or that sets it aside: theirs, and nobody else\'s', where(b) === 'Players 0' && nights(ph, 1) === '' && nights(ph, 3) === 'g2 1' && ph.keys() === ',-3,-aside,-players', where(b) + ' ' + ph.keys());
});
/* …and the animal is another child's right away, on a phone whose clock is put back in between; in the same page, or in
   one opened since, which has not seen the child who went; with no help from chance (luck) */
[false, true].forEach((anew) => {
  luck = 0;
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 2]]), b = open(ph);
  let a = open(ph);
  b.act.play('guyra'); a.act.play('jagua'); a.act.go('Grownups'); a.act.remove('guyra');
  if (anew) a = a.again();
  now -= 3600000;
  add(a, 'guyra', 'jagua'); a.act.startGrade('pre'); a.act.go('Main'); a.night();
  const text = ph.text(), it = ' (' + (anew ? 'in a page opened since' : 'in the same page') + ')';
  b.night();
  check('a child taken away gives nothing to one with the same animal and number, whatever the clock says' + it, where(b) === 'Players 0' && ph.text() === text && nights(ph, 2) === 'pre 1', where(b) + ' ' + nights(ph, 2));
  b.act.play('guyra');
  check('…whose own path is there' + it, where(b) === 'Main 2 pre' && b.view().stars === 3, where(b) + ' ' + b.view().stars);
  luck = null;
});
/* …also where the clock is behind what the others were given, so that it says nothing: added, taken away and added
   again in pages opened one after the other, or in one (with no help from chance there) */
[true, false].forEach((anew) => {
  if (!anew) luck = 0;
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]);
  now -= 3600000;
  let a = open(ph);
  a.act.play('jagua'); add(a, 'vaka'); a.act.startGrade('g2'); a.act.go('Main'); a.night();
  const b = open(ph), was = ph.rec(3).wipes;
  b.act.play('vaka');
  a.act.go('Players'); a.act.play('jagua'); a.act.go('Grownups'); a.act.remove('vaka');
  if (anew) { a = a.again(); a.act.play('jagua'); }
  add(a, 'vaka'); a.act.startGrade('pre'); a.act.go('Main'); a.night();
  const text = ph.text();
  b.night();
  check('…nor where the clock is behind all of them (' + (anew ? 'in a page opened since' : 'in the same page') + ')', where(b) === 'Players 0' && ph.text() === text && ph.rec(3).wipes !== was && ph.rec(3).wipes > ph.rec(2).wipes && ph.rec(2).wipes > now, where(b) + ' ' + nights(ph, 3) + ' ' + was + ' ' + ph.rec(3).wipes);
  luck = null;
});
/* …nor the nights of one who has the count that the other's path, set aside there, would have had: both of them go on
   to the first place, one after the other, in the same hour (with no help from chance) */
{
  luck = 0;
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]);
  now -= 3600000;
  let a = open(ph);
  a.act.play('jagua'); add(a, "ka'i"); a.act.startGrade('g2'); a.act.go('Main'); a.night();
  const b = open(ph);
  b.act.play("ka'i");
  a.act.go('Players'); a.act.play('guyra');
  a.crash(true);
  const counts = [1, 2, 3].map((n) => ph.rec(n).wipes || 0);
  a.act.play('guyra'); a.act.go('Grownups'); a.act.remove("ka'i"); a.act.remove('jagua');
  const text = ph.text();
  b.night();
  check('a path set aside where the clock is behind has a count of its own too: a copy of another child\'s writes nothing into it', new Set(counts).size === 3 && ph.text() === text && nights(ph, 1) === '', counts.join() + ' ' + where(b) + ' ' + nights(ph, 1));
  luck = null;
}
/* …nor, once the first child is taken away, to the one who is left, where that one started over before the clock was
   put back */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]);
  let a = open(ph);
  a.act.play('jagua'); a.act.go('Grownups'); a.act.startOver(); a.act.startGrade('g1'); a.act.go('Main'); a.night();
  const b = open(ph);
  b.act.play('jagua');
  now -= 3600000;
  a = a.again();
  a.act.play('guyra'); a.act.go('Grownups'); a.act.remove('jagua');
  const text = ph.text();
  b.night();
  check('the first child, who had started over, taken away on a phone whose clock is put back: nothing of theirs comes to the one who is left', ph.text() === text && nights(ph, 1) === 'pre 1' && where(b) === 'Main 1 pre', nights(ph, 1) + ' ' + where(b));
}
/* …nor to one who comes to the first place, in a copy that knows of no other child (as an older version does not) */
{
  const ph = family([['jagua', 'g1', 2]]);
  ph.kept[KEY] = JSON.stringify(Object.assign(ph.rec(1), { wipes: now + 9e6 }));
  const b = open(ph);
  let a = open(ph);
  add(a, 'guyra', 'jagua'); a.act.startGrade('pre'); a.act.go('Main'); a.night();
  a = a.again();
  now -= 3600000;
  a.act.play('guyra'); a.act.go('Grownups'); a.act.remove('jagua');
  const text = ph.text();
  b.night();
  check('the only child taken away once there were two: a copy from before that writes nothing into the other\'s record', ph.text() === text && nights(ph, 1) === 'pre 1' && where(b) === 'Main 1 pre', where(b) + ' ' + nights(ph, 1));
}
/* whole or not at all: whichever of its writes is refused, or the one after it too, or all of them, and whatever room
   is left; or every one from one of them on, while the phone is asked and up to the first that changes anything (none
   could be put back after that). What is set aside of a child goes with them */
{
  const wrong = [];
  let done = 0, tried = 0;
  const aside = (ph, n) => { const r = ph.rec(n); r.made = 'one'; ph.kept[at(n) + '-aside'] = JSON.stringify(Object.assign({}, r, { grade: 'g3', checks: { g3: { 'x y z': { score: 5, of: 5, stars: 3 } } } })); };
  [[three, 'jagua'], [three, 'guyra'], [three, "ka'i"], [() => family([['jagua', 'g1', 1], ['guyra', 'pre', 4]]), 'jagua'], [() => family([['jagua', 'g1', 1], ['guyra', 'pre', 4]]), 'guyra']].forEach(([make, gone]) => {
    [[], [1, 2]].forEach((asides) => {
      const base = make();
      asides.forEach((n) => aside(base, n));
      const by = base.list().split(',').map((x) => x.slice(2));
      by.forEach((mine) => {
        const go = (spoil) => {
          const ph = phoneOf(base.kept), pg = open(ph), before = ph.text();
          pg.act.play(mine); pg.act.go('Grownups');
          const had = ph.text() === before ? before : ph.text();
          ph.tries = 0;
          spoil(ph);
          const ok = pg.act.remove(gone), n = ph.tries;
          ph.refuse = null; ph.room = Infinity;
          tried++;
          if (ok) done++;
          const left = by.filter((x) => x !== gone), want = (x) => { const was = JSON.parse(base.kept[at(by.indexOf(x) + 1)]); return JSON.stringify([was.done, was.checks, was.grade]); };
          const now1 = (x, i) => { const r = JSON.parse(ph.kept[at(i ? by.indexOf(x) + 1 : 1)] || '{}'); return JSON.stringify([r.done, r.checks, r.grade]); };
          const whole = ok ? left.every((x, i) => now1(x, i) === want(x)) && Object.keys(ph.kept).filter((k) => /aside/.test(k)).length === asides.filter((a) => by[a - 1] !== gone).length && ph.list() === (left.length > 1 ? left.map((x, i) => (i ? by.indexOf(x) + 1 : 1) + ' ' + x).join() : '') && !ph.kept[at(gone === 'jagua' ? 2 : by.indexOf(gone) + 1)]
            : ph.text() === had && where(pg).indexOf('Grownups ' + (by.indexOf(mine) + 1)) === 0;
          if (!whole) wrong.push(gone + ' by ' + mine + ', set aside ' + asides + ': ' + ok + ' ' + ph.keys() + ' ' + ph.list() + ' ' + where(pg));
          return n;
        };
        const n = go(() => {});
        for (let k = 1; k <= n; k++) [k, k + 1].forEach((k2) => go((ph) => { ph.refuse = (t) => t === k || t === k2; }));
        for (let k = 1; k <= n / 2 + 1; k++) go((ph) => { ph.refuse = (t) => t >= k; });
        go((ph) => { ph.shut = true; });
        for (let room = 0; room < 400; room += 80) go((ph) => { ph.room = ph.size() + room; });
      });
    });
  });
  check('a child taken away is taken away whole, or not at all, whatever cannot be written', !wrong.length && done > 100 && tried - done > 60, wrong.length + ' of ' + tried + ' (' + done + ' done): ' + wrong.slice(0, 3).join('; '));
}
/* …and with the page closed in the middle of it, wherever that is: nobody else has lost anything, and every child of
   the list has a record. Taken away again, it is done */
{
  const wrong = [], had = { jagua: 'g1 3', guyra: 'pre 2', "ka'i": 'g2 1' };
  let cut = 0;
  Object.keys(had).forEach((gone) => {
    for (let k = 0, whole = false; k < 20 && !whole; k++) {
      const ph = three(), a = open(ph), by = gone === 'guyra' ? 'jagua' : 'guyra';
      a.act.play(by); a.act.go('Grownups');
      ph.left = k;
      whole = a.act.remove(gone) === true;
      ph.left = Infinity;
      if (!whole) cut++;
      a.close();
      const b = open(ph), list = JSON.parse(ph.kept[LIST]).list, left = Object.keys(had).filter((x) => x !== gone);
      const all = () => left.every((x) => list.some((p) => p.pic === x && nights(ph, p.n) === had[x]));
      if (!all() || !list.every((p) => ph.rec(p.n))) wrong.push(gone + ', closed after ' + k + ': ' + list.map((p) => p.pic + ' ' + (ph.rec(p.n) ? nights(ph, p.n) : 'no record')).join());
      if (whole) return;
      b.act.play(by); b.act.go('Grownups');
      if (list.some((p) => p.pic === gone)) b.act.remove(gone);
      if (left.map((x) => nights(ph, Number(ph.list().split(',').filter((y) => y.slice(2) === x).join().slice(0, 1)))).join() !== left.map((x) => had[x]).join() || ph.list().split(',').length !== 2) wrong.push(gone + ', again after ' + k + ': ' + ph.list() + ' ' + ph.keys());
    }
  });
  check('a child taken away with the page closed half way: the others are whole, and nobody is without a record', !wrong.length && cut >= 6, cut + ': ' + wrong.join('; '));
}
/* «Abrir sin lo jugado» with the page closed in the middle of it, wherever that is, with room for both or in the room
   the record leaves: nothing that was played is lost */
{
  const wrong = [];
  [Infinity, 0].forEach((room) => {
    for (let k = 0, whole = false; k < 9 && !whole; k++) {
      const ph = family([['jagua', 'pre', 2]]), a = open(ph);
      if (!room) ph.room = ph.size();
      ph.left = k;
      try { a.crash(true); } catch (e) {}
      whole = ph.left > 0;
      ph.left = ph.room = Infinity;
      a.close();
      ph.build = 'two';
      open(ph).close();
      if (room ? nights(ph, 1) !== 'pre 2' : whole && nights(ph, 1) !== 'pre 2') wrong.push('room ' + room + ', closed after ' + k + ': ' + nights(ph, 1));
    }
  });
  check('«Abrir sin lo jugado» with the page closed half way: a new version has all that was played', !wrong.length, wrong.join('; '));
}
/* «Empezar de cero» with something set aside from before: where the new record cannot be written, neither is touched;
   and with the page closed in the middle of it, wherever that is, nothing erased comes back with the next version to
   a child who has started over */
{
  const before = () => { const ph = family([['jagua', 'pre', 2]]), a = open(ph); a.crash(true); start(a, 'pre'); a.act.go('Grownups'); return [ph, a]; }, wrong = [];
  const [ph, a] = before(), was = ph.text();
  ph.refuse = () => ph.last === KEY;
  check('«Empezar de cero» that cannot be written takes nothing away, not what was set aside either', a.act.startOver() === false && ph.text() === was && ph.keys() === ',-aside', ph.keys());
  for (let k = 0, whole = false; k < 9 && !whole; k++) {
    const [phone, page] = before(), wipes = phone.rec(1).wipes;
    phone.left = k;
    whole = page.act.startOver() === true;
    phone.left = Infinity;
    page.close();
    phone.build = 'two';
    const over = phone.rec(1).wipes !== wipes;
    open(phone).close();
    if (over && nights(phone, 1)) wrong.push('closed after ' + k + ': ' + nights(phone, 1));
  }
  check('…and closed half way, it leaves nothing that comes back to a child who has started over', !wrong.length, wrong.join('; '));
}
/* …and a copy that is open on the next one meanwhile goes on with them, in whichever place their record is */
{
  const wrong = [];
  for (let k = 0, whole = false; k < 20 && !whole; k++) {
    const ph = three(), a = open(ph), b = open(ph);
    a.act.play("ka'i"); b.act.play('guyra'); a.act.go('Grownups');
    ph.left = k;
    whole = a.act.remove('jagua') === true;
    ph.left = Infinity;
    a.close();
    b.night();
    const n = ph.list().split(',').filter((y) => y.slice(2) === 'guyra').join().slice(0, 1);
    if (where(b) !== 'Main ' + n + ' pre' || nights(ph, Number(n)) !== 'pre 3') wrong.push('closed after ' + k + ': ' + where(b) + ', ' + ph.list() + ', ' + [1, 2, 3].map((x) => nights(ph, x)));
  }
  check('…a copy open on the next one goes on with them, wherever it was closed', !wrong.length, wrong.join('; '));
}
/* …also when their animal is changed there first, which says nothing of what they play: that is kept all the same */
{
  const ph = three(), a = open(ph), b = open(ph);
  b.act.play('guyra'); b.act.go('Grownups');
  a.act.play("ka'i"); a.act.go('Grownups'); a.act.remove('jagua');
  b.act.animal('guyra'); b.act.pick('mbarakaja', false);
  b.act.go('Main'); b.night();
  check('…and with another animal picked for them there meanwhile', ph.list() === "1 mbarakaja,3 ka'i" && where(b) === 'Main 1 pre' && nights(ph, 1) === 'pre 3', ph.list() + ' ' + where(b) + ' ' + nights(ph, 1));
}
/* …or for one whose record a newer version has just written: they play on, unkept, as before */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('guyra');
  const newer = ph.kept[at(2)] = JSON.stringify(Object.assign(ph.rec(2), { v: 3, album: ['x'] }));
  pg.act.go('Grownups'); pg.act.animal('guyra'); pg.act.pick('mbarakaja', false);
  pg.act.go('Main'); pg.night();
  check('another animal for the child who plays, whose record a newer version has written: they play on', ph.list() === '1 jagua,2 mbarakaja' && where(pg) === 'Main 2 pre' && pg.view().stars === 6 && ph.kept[at(2)] === newer, ph.list() + ' ' + where(pg) + ' ' + pg.view().stars);
}
/* …and the animal of one who is gone, picked in a copy that was not told: nothing is written, nor said to have failed
   */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  b.act.play('jagua'); b.act.go('Grownups'); b.act.animal('guyra');
  a.act.play('jagua'); a.act.go('Grownups'); a.act.remove('guyra');
  const text = ph.text();
  b.act.pick('mbarakaja', false);
  check('another animal picked for a child taken away in another copy: back to the grown-ups\' screen, and that is all', where(b) === 'Grownups 1 g1' && ph.text() === text, where(b) + ' ' + asks(b) + ' ' + ph.keys());
}
/* …and what a copy that was not told does when it has nothing of its child's to write: another child taken away or
   added there, «Empezar de cero», the error screen's «Abrir sin lo jugado». The child it holds is gone, or started
   over: it goes on with nobody, writes nothing of them to whoever has that place since, and wipes nothing there */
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
  ph = two(1); a = open(ph); b = open(ph);
  b.act.play('jagua'); b.act.go('Grownups'); b.act.remove('guyra');
  text = ph.text();
  a.crash(true);
  check('…nor of the one who is left, when the other was taken away meanwhile', where(a) === 'Main 1 g1' && ph.text() === text, where(a) + ' ' + ph.keys());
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
  const said = question(g.v().who);
  again(a);
  const text = ph.text(), draw = b.app.renderVals;
  let drawn = 0;
  b.app.renderVals = function () { drawn++; return draw.call(this); };
  g.c.answer(true);
  check('«Sí, quitar» after another child came to have that animal takes nobody away', said.indexOf('Preescolar, 6 estrellas') > 0 && ph.text() === text, said + ' ' + ph.list());
  check('…the App draws who is there now', drawn > 0);
  check('…it asks again, saying what that one would lose', question(g.v().who) === '¿Quitar el camino del pájaro? Se borra todo lo que jugó (2.º grado, 3 estrellas) y no se puede recuperar.' && !told(g.v().who), question(g.v().who) + told(g.v().who));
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
    check('…also when the list reads as before', ph.kept[LIST] === list && nights(ph, 3) === 'pre 1' && question(g.v().who).indexOf('(Preescolar, 3 estrellas)') > 0, ph.list() + ' ' + nights(ph, 3) + ' ' + question(g.v().who));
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
/* …the one asked about is not there any more, and this copy is told: the question goes with them, and is of nobody
   else. Not told that somebody was added, the first tap only shows who there is now */
{
  let ph = three(), a = open(ph), b = open(ph), g = b.mount('Grownups');
  const asked = () => question(g.v().who) + ' ' + g.v().who.rows.length + ' rows';
  a.act.play("ka'i"); b.act.play('jagua'); b.act.go('Grownups');
  g.v().who.rows[1].quit({});
  a.act.go('Grownups'); a.act.remove('guyra');
  ph.tell();
  check('the question about a child taken away in another copy goes with them', asked() === ' 2 rows', asked());
  ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]); a = open(ph); b = open(ph); g = b.mount('Grownups');
  a.act.play('jagua'); b.act.play('jagua'); b.act.go('Grownups');
  const rows = g.v().who.rows;
  add(a, 'vaka');
  rows[1].quit({});
  check('a tap on a screen from before somebody was added in another copy only shows who there is now', asked() === ' 3 rows', asked());
  g.v().who.rows[1].quit({});
  check('…and the next one is answered', asked().indexOf('¿Quitar el camino del pájaro?') === 0, asked());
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
  check('…and with a night a full phone did not keep, which is kept then', st.who === 1 && !!st.done[night] && nights(ph, 1) === 'g1 2', st.who + ' ' + Object.keys(st.done || {}).join());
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
  check('…on the screen, where it was asked', told(g.v().who) === '1 alert: No se pudo: este navegador no deja guardar el cambio. Todo quedó como estaba.' && !question(g.v().who) && ph.text() === before, told(g.v().who));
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
/* a path that keeps breaking (the error screen's «Abrir sin lo jugado», C.forget): that child's record is set aside,
   and comes back to that child when the app has changed */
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

/* …on a full phone too, whatever room it has left: what was kept goes aside in the room it leaves (or, with next to
   none, stays where it is, out of play for this page), and the next version has all of it, with the night that the full
   phone did not keep, and the order the words were asked in, where that fits; the voice stays off, and the phone's
   language of home known. (old: a record from before that order was kept, which has the least to leave out.) What the
   grown-ups are told is aside is what is there */
[['the only child', [['jagua', 'g1', 3]]], ['the only child, one night played', [['jagua', 'g1', 1]]], ['the only child, one night played, old', [['jagua', 'g1', 1]], true], ['the second of two', [['jagua', 'g1', 3], ['guyra', 'g2', 3]]], ['the second of two, old', [['jagua', 'g1', 3], ['guyra', 'g2', 1]], true]].forEach(([what, list, old]) => {
  const n = list.length, first = open(family(list)), wrong = [];
  let stay = 0;
  if (n > 1) first.act.play('guyra');
  first.act.save({ voice: false });
  if (old) first.ph.kept[at(n)] = JSON.stringify(Object.assign(first.ph.rec(n), { asked: undefined }));
  const had = first.view().stars, other = n > 1 && first.ph.kept[KEY];
  for (let room = 0; room <= 600; room += 20) {
    const ph = phoneOf(first.ph.kept), pg = open(ph);
    if (n > 1) pg.act.play('guyra');
    ph.room = ph.size() + room;
    pg.night();
    const all = pg.view().stars, asked = JSON.stringify(pg.st().asked);
    pg.crash(true);
    const r = ph.rec(n), aside = !nights(ph, n), mid = where(pg) + ' ' + pg.view().stars + ' ' + (r.voice === false) + ' ' + (n < 2 || ph.kept[KEY] === other);
    const kids = pg.view().players, apart = (n > 1 ? kids.list[1] : kids.me).aside;
    if (!aside) stay++;
    if (mid !== (n > 1 ? 'Players 0' : 'Welcome 1') + ' 0 true true' || (room > (old ? 140 : 80) && !aside) || (aside && (!r.wipes || r.track !== (n > 1 ? 'L2' : undefined)))) wrong.push('room ' + room + ', started over: ' + mid + ' ' + ph.kept[at(n)]);
    ph.room = Infinity;
    ph.build = 'two';
    const back = pg.again();
    if (n > 1) back.act.play('guyra');
    const stars = back.view().stars, then = where(back) + ' ' + back.st().voice + ' ' + ph.keys();
    if (!!apart !== aside || (aside && apart.stars !== stars)) wrong.push('room ' + room + ', said to be aside: ' + (apart && apart.stars) + ' stars, not ' + stars);
    if (room >= (old ? 260 : 240) && JSON.stringify(back.st().asked) !== asked) wrong.push('room ' + room + ': the words were asked in ' + JSON.stringify(back.st().asked) + ', not ' + asked);
    if (stars < (room < 240 ? had : all) || then !== (n > 1 ? 'Main 2 g2 false ,-2,-players' : 'Main 1 g1 false ')) wrong.push('room ' + room + ', the next version: ' + then + ', ' + stars + ' stars of ' + had + ' and ' + all);
  }
  check('a path that breaks on a full phone, ' + what + ': nothing of what was played is lost, with any room left', !wrong.length && !!stay === !!old, wrong.slice(0, 3).join('; ') + ' (' + wrong.length + '), ' + stay + ' stay');
});
/* …where not even a grade was picked there is nothing to set aside */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', null]]), pg = open(ph);
  pg.act.play('guyra');
  pg.crash(true);
  check('nothing is set aside of a child who has not started', where(pg) === 'Players 0' && ph.keys() === ',-2,-players' && !pg.view().players.list[1].aside, where(pg) + ' ' + ph.keys());
}
/* …where nothing was played there is but a grade to lose, and no room is needed for that: the next visit does not
   open on what broke */
{
  const ph = phoneOf(), pg = open(ph);
  start(pg, 'g1', 'L2');
  ph.room = ph.size();
  const was = ph.kept[KEY];
  pg.crash(true);
  check('a grade with nothing played that breaks on a full phone is gone for good', /"grade":"g1"/.test(was) && where(pg) === 'Welcome 1' && where(pg.again()) === 'Welcome 1' && ph.keys() === '', where(pg) + ' ' + ph.keys() + ' ' + ph.kept[KEY]);
}
/* …and on a phone full from the start, which has nothing of the child: what the page holds is there after a screen
   breaks, and goes aside too once there is room */
{
  const ph = phoneOf();
  ph.room = 0;
  let pg = open(ph);
  start(pg, 'g1', 'L2'); pg.night();
  pg.crash();
  check('a screen breaks where nothing could be kept from the start: the child goes on with what they had', where(pg) === 'Main 1 g1' && pg.view().stars === 3 && ph.keys() === '' && !ph.kept[KEY], where(pg) + ' ' + pg.view().stars);
  ph.room = Infinity;
  pg.crash(true);
  check('…or without it, set aside', where(pg) === 'Welcome 1' && nights(ph, 1) === '' && ph.keys() === ',-aside', where(pg) + ' ' + ph.keys());
  ph.build = 'two';
  pg = pg.again();
  check('…until the next version', where(pg) === 'Main 1 g1' && nights(ph, 1) === 'g1 1', where(pg));
}
/* …where it cannot be set aside at all (nothing can be written; a newer version's record is set aside already), what is
   kept stays as it is, and the page goes on without it: no path breaks for ever on what nobody can move */
[['nothing can be written', (ph) => { ph.shut = true; }], ['a newer version has set one aside', (ph, n) => { ph.kept[at(n) + '-aside'] = '{"v":3,"album":["x"],"made":"three"}'; }]].forEach(([what, spoil]) => {
  [['the only child', [['jagua', 'g1', 3]]], ['the second of two', [['jagua', 'g1', 3], ['guyra', 'g2', 3]]]].forEach(([whose, list]) => {
    const n = list.length, ph = family(list), pg = open(ph);
    if (n > 1) pg.act.play('guyra');
    spoil(ph, n);
    pg.night();
    const text = ph.text(), had = nights(ph, n), again = () => { if (n < 2) pg.crash(); else { pg.act.go('Players'); pg.act.play('guyra'); } };
    pg.crash(true);
    if (n > 1) pg.act.play('guyra');
    check(what + ', ' + whose + ': the page goes on from the start, and what is kept stays as it is', where(pg) === (n > 1 ? 'Grade 2' : 'Welcome 1') && pg.view().stars === 0 && ph.text() === text, where(pg) + ' ' + ph.keys() + ' ' + nights(ph, n));
    start(pg, 'pre'); pg.night();
    check('…what is played then is added to it, where it can be', nights(ph, n) === (ph.shut ? had : had + ',pre 1') && where(pg) === 'Main ' + n + ' pre', nights(ph, n) + ' ' + where(pg));
    again();
    check('…and is theirs when they play again in the same page' + (ph.shut ? ', that alone' : ', with all they had'), where(pg) === 'Main ' + n + ' pre' && (ph.shut ? pg.view().stars === 3 : pg.view().stars > 12), where(pg) + ' ' + pg.view().stars);
    ph.shut = false;
    const back = pg.again();
    if (n > 1) back.act.play('guyra');
    check('…and the next visit has it all', back.view().stars >= 9 && nights(ph, n).indexOf(had) === 0 && (what === 'nothing can be written' || ph.kept[at(n) + '-aside'].indexOf('album') > 0), where(back) + ' ' + back.view().stars + ' ' + ph.keys());
  });
});
/* …and the night that was not kept as the path broke is, with the next thing of theirs that can be: played by them, or
   by another child, also after one more that was not. Started over meanwhile, here or in another copy, nothing of it
   comes back */
['alone', 'the first', 'the second', 'as another child plays', 'come to the first place', 'started over here', 'started over there', 'nothing kept before'].forEach((it) => {
  const one = it === 'alone' || it === 'nothing kept before', n = it === 'the first' || one ? 1 : 2, pic = ['', 'jagua', 'guyra'][n], over = /^started/.test(it);
  const ph = one ? phoneOf() : family([['jagua', 'pre', 1], ['guyra', 'pre', 1], ["ka'i", 'pre', 1]]);
  let pg = open(ph);
  if (it === 'nothing kept before') ph.shut = true;
  if (one) { start(pg, 'pre'); pg.night(); } else pg.act.play(pic);
  ph.shut = true;
  const ids = pg.C.sessions('pre').map((s) => s.id), play = (i) => { if (pg.st().screen === 'Players') pg.act.play(pic); if (!pg.st().grade) start(pg, 'pre'); pg.night(ids[i]); };
  pg.night(ids[1]);
  pg.act.save({ missed: { pre: ['x'] } });
  pg.crash(true);
  check('(' + it + ': the path that broke is not gone on with)', !Object.keys(pg.st().done || {}).length, where(pg));
  play(2);
  if (it === 'as another child plays') { pg.act.go('Players'); pg.act.play('jagua'); }
  ph.shut = false;
  const there = (fn) => { const b = open(ph); b.act.play(it === 'started over there' ? pic : 'ka\'i'); b.act.go('Grownups'); fn(b.act); b.close(); };
  if (it === 'started over here') { pg.act.go('Grownups'); pg.act.startOver(); }
  if (it === 'started over there') there((act) => act.startOver());
  if (it === 'come to the first place') there((act) => act.remove('jagua'));
  pg.act.save({ voice: false }); // (one thing that is written, and no more)
  const r = ph.rec(it === 'come to the first place' ? 1 : n), played = nights(ph, it === 'come to the first place' ? 1 : n);
  check('the night that was not kept as the path broke is in the end, ' + it, over ? played === '' && !r.missed : played === 'pre 3' && JSON.stringify(r.missed) === '{"pre":["x"]}', played + ' ' + JSON.stringify(r.missed));
});
/* …also when a second screen breaks before there is room for it, theirs again or another child's: both nights are, with
   what was chosen last of each thing */
['theirs, who plays on', 'theirs, with nothing kept from the start', 'theirs, as another child plays', 'another child\'s'].forEach((it) => {
  const bare = /nothing/.test(it), on = bare || /plays on/.test(it), other = /^another/.test(it);
  const ph = bare ? phoneOf() : family([['jagua', 'pre', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  const play = (pic, g) => {
    if (pg.st().screen === 'Players') pg.act.play(pic);
    if (pg.st().grade !== g) { pg.act.go('Grade'); pg.act.startGrade(g); if (pg.st().screen === 'Home') pg.act.track('L2'); pg.act.go('Main'); }
    pg.night();
  };
  ph.shut = bare;
  play('jagua', 'pre');
  ph.shut = true;
  play('jagua', 'g1'); pg.act.save({ missed: { pre: ['x'] } });
  pg.crash(true);
  play(other ? 'guyra' : 'jagua', 'g2');
  pg.crash(true);
  const had = nights(ph, 1) + ' | ' + nights(ph, 2);
  ph.shut = false;
  play(on ? 'jagua' : 'guyra', 'g3');
  const r = ph.rec(1), all = nights(ph, 1) + ' ' + r.grade + ' ' + JSON.stringify(r.missed) + ' | ' + nights(ph, 2);
  const want = bare ? 'g1 1,g2 1,g3 1,pre 1 g3 {"pre":["x"]} | ' : other ? 'g1 1,pre 2 g1 {"pre":["x"]} | g2 1,g3 1,pre 1' :
    on ? 'g1 1,g2 1,g3 1,pre 2 g3 {"pre":["x"]} | pre 1' : 'g1 1,g2 1,pre 2 g2 {"pre":["x"]} | g3 1,pre 1';
  check('two screens that break on a full phone, the second ' + it + ': the nights of both are there in the end', had === (bare ? ' | ' : 'pre 2 | pre 1') && all === want, had + ' … ' + all);
});
/* …and where only that is in the way, the page goes on without the path that breaks all the same, with the night that
   was not kept still to be written: it is with the next thing of theirs, not as the page opens (their card would then
   lead to the path that breaks, again and again) */
{
  const ph = family([['jagua', 'pre', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('guyra');
  ph.kept[at(2) + '-aside'] = '{"v":3,"album":["x"],"made":"three"}';
  ph.shut = true; pg.night(); ph.shut = false;
  pg.crash(true);
  const had = nights(ph, 2);
  pg.act.play('guyra');
  const on = where(pg) + ' ' + pg.view().stars;
  start(pg, 'g1'); pg.night();
  check('a path that breaks and cannot be set aside, with room for the night that was not kept: their card leads to a new path', on === 'Grade 2 0' && had === 'pre 1' && nights(ph, 2) === 'g1 1,pre 2', on + ' | ' + had + ' | ' + nights(ph, 2));
}
/* …once: the grade it was played in does not come back over the one picked since, at each later write */
{
  const ph = phoneOf(), pg = open(ph);
  start(pg, 'g1', 'L2'); pg.night();
  ph.shut = true;
  pg.act.grade('g2'); pg.act.go('Main'); pg.night();
  pg.crash(true);
  start(pg, 'g1', 'L2');
  ph.shut = false;
  const on = [1, 2, 3].map(() => { pg.night(); return ph.rec(1).grade; }).join();
  check('…and once: the grade picked since stays', on === 'g1,g1,g1' && nights(ph, 1) === 'g1 3,g2 1' && where(pg.again()) === 'Main 1 g1', on + ' ' + nights(ph, 1) + ' ' + where(pg.again()));
}
/* …and a record that a newer version wrote is no more touched by it than by anything else: the only child's, or that of
   one of several */
[[['jagua', 'g1', 3]], [['jagua', 'g1', 3], ['guyra', 'g2', 3]]].forEach((list) => {
  const n = list.length, ph = family(list);
  const r = ph.rec(n);
  ph.kept[at(n)] = JSON.stringify(Object.assign(r, { v: 3, album: ['x'] }));
  const text = ph.text(), pg = open(ph);
  if (n > 1) pg.act.play('guyra');
  pg.crash(true);
  check('a newer version\'s record is not set aside, nor written over (' + n + ')', ph.text() === text, ph.keys() + ' ' + ph.kept[at(n)].slice(0, 60));
});
/* …nor is anything written beside what it set aside of a child who has not started since: no mark in the place of a
   record with nothing to lose, either */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', null]]), pg = open(ph);
  pg.act.play('guyra');
  ph.kept[at(2) + '-aside'] = '{"v":3,"album":["x"],"made":"three"}';
  const text = ph.text();
  pg.crash(true);
  check('…nor is a mark put beside what it set aside of a child who has not started since', ph.text() === text && where(pg) === 'Players 0', where(pg) + ' ' + ph.kept[at(2)]);
}

/* what is set aside of one child, which a full phone has no room to bring back, keeps nobody else's from coming back,
   nor the app from opening; it comes back too once there is room */
{
  const ph = family([['jagua', 'g1', 3], ['guyra', 'pre', 1]]);
  let pg = open(ph);
  ['jagua', 'guyra'].forEach((pic) => { pg.act.play(pic); pg.crash(true); });
  const apart = [1, 2].map((n) => ph.kept[at(n) + '-aside'].length);
  ph.build = 'two';
  ph.room = ph.size() + apart[1];
  pg = pg.again();
  check('two children\'s set aside, with room to bring back the second\'s alone: theirs is back, and the app opens', apart[0] > apart[1] + 100 && where(pg) === 'Players 0' && nights(ph, 1) === '' && nights(ph, 2) === 'pre 1' && ph.keys() === ',-2,-aside,-players', apart + ' ' + where(pg) + ' ' + ph.keys());
  ph.room = Infinity;
  pg = pg.again();
  check('…and the first\'s once there is room', nights(ph, 1) === 'g1 3' && ph.keys() === ',-2,-players', nights(ph, 1) + ' ' + ph.keys());
}
/* …set aside twice before the app has changed: the first time's is still there, with the second's, and all of it comes
   back; of the only child, and of one of several */
[[['jagua', 'g1', 3]], [['jagua', 'g1', 3], ['guyra', 'pre', 1]]].forEach((list) => {
  const ph = family(list), several = list.length > 1;
  let pg = open(ph);
  if (several) pg.act.play('jagua');
  pg.crash(true);
  if (several) pg.act.play('jagua');
  start(pg, 'g2', several ? null : 'L2'); pg.night();
  pg.crash(true);
  const apart = nights(ph, 1);
  ph.build = 'two';
  pg = pg.again();
  check('what was set aside, and what was played since and set aside too, come back together (' + list.length + ')', apart === '' && nights(ph, 1) === 'g1 3,g2 1' && ph.keys() === (several ? ',-2,-players' : ''), apart + ' ' + nights(ph, 1) + ' ' + ph.keys());
});
/* …where nobody was playing, the board that asks who plays may be what breaks: the page goes on with the first child
   who has a path, or on the first one's grades, never on that board again */
[[[['jagua', null], ['guyra', 'pre', 1], ["ka'i", 'g2', 1]], 'Main 2 pre'], [[['jagua', null], ['guyra', null]], 'Grade 1'], [[['jagua', 'g1', 1], ['guyra', 'pre', 1]], 'Main 1 g1']].forEach(([list, want]) => {
  const ph = family(list), pg = open(ph), text = ph.text();
  check('(nobody plays)', where(pg) === 'Players 0', where(pg));
  pg.crash();
  check('the board that asks who plays breaks: the page goes on with ' + want, where(pg) === want && ph.text() === text, where(pg));
});

/* ---------- storage that cannot be read, or not all of it ---------- */
/* for a moment, while a child plays, or while who plays is asked: nobody becomes «the only child», and nothing goes
   into another child's record */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph), first = ph.kept[KEY];
  pg.act.play('guyra');
  ph.blind = true;
  pg.act.go('Players');
  check('storage that cannot be read: a tap on the path\'s chip leaves that child on their path', where(pg) === 'Main 2 pre' && pg.view().stars === 3, where(pg));
  pg.night();
  check('…who plays on, told that it is not kept', where(pg) === 'Main 2 pre' && pg.view().stars === 6 && pg.C.cannotKeep(), where(pg));
  ph.blind = false;
  pg.act.go('Players');
  check('…and is kept once it can be', nights(ph, 2) === 'pre 2' && ph.kept[KEY] === first && where(pg) === 'Players 0', nights(ph, 1) + ' ' + nights(ph, 2) + ' ' + where(pg));
  const had = cards(pg);
  ph.blind = true;
  pg.act.play('jagua');
  check('…a tap on a card leaves who plays asked, each card as it was', where(pg) === 'Players 0' && cards(pg) === had, where(pg) + ' ' + cards(pg));
  ph.blind = (k) => k === KEY;
  pg.act.play('jagua');
  check('…also where theirs alone cannot be', where(pg) === 'Players 0' && cards(pg) === had, where(pg) + ' ' + cards(pg));
  ph.blind = false;
  pg.act.play('jagua');
  check('…and is answered once it can be read', where(pg) === 'Main 1 g1' && pg.view().stars === 3, where(pg));
}
/* as the app opens, or is drawn anew: it plays on with nobody's record; once it can be read who plays is asked, and
   what was played goes along to them. The first child may have started over once, or not */
[[0, false], [1790000000005, false], [0, true]].forEach(([wipes, anew]) => {
  const ph = family([['jagua', 'g1', 1], ['guyra', 'g2', 1]]);
  if (wipes) ph.kept[KEY] = JSON.stringify(Object.assign(ph.rec(1), { wipes }));
  const text = ph.text(), it = 'opened' + (anew ? ' anew' : '') + ' where nothing can be read (' + wipes + ')';
  let pg = anew ? open(ph) : null;
  if (anew) pg.act.play('guyra');
  ph.blind = true;
  if (anew) pg.crash(); else pg = open(ph);
  start(pg, 'pre'); const a = pg.night();
  check(it + ', the app plays all the same', where(pg) === 'Main 1 pre' && pg.view().stars === 3 && ph.text() === text, where(pg));
  ph.blind = false;
  pg.act.go('Sky');
  check('…and asks who plays once it can be, with nothing written yet', where(pg) === 'Players 0' && ph.text() === text, where(pg) + ' ' + nights(ph, 1));
  pg.act.play('guyra');
  check('…what was played goes along to who does, on their own path', where(pg) === 'Main 2 g2' && !!pg.st().done[a] && nights(ph, 2) === 'g2 1,pre 1' && nights(ph, 1) === 'g1 1', where(pg) + ' ' + nights(ph, 1) + ' | ' + nights(ph, 2));
  pg.act.go('Players'); pg.act.play('jagua');
  check('…and to nobody else', nights(ph, 1) === 'g1 1' && !pg.st().done[a] && pg.view().stars === 3, nights(ph, 1));
});
/* …told by another copy first; the only child, whose path comes back with it; and a first visit, which goes on */
{
  let ph = family([['jagua', 'g1', 1], ['guyra', 'g2', 1]]);
  const other = open(ph);
  ph.blind = true;
  let pg = open(ph);
  start(pg, 'pre'); const a = pg.night();
  ph.blind = false;
  other.act.play('jagua'); other.night();
  ph.tell();
  check('…also when another copy tells it first', where(pg) === 'Players 0' && nights(ph, 1) === 'g1 2', where(pg));
  pg.act.play('guyra');
  check('…and then', nights(ph, 2) === 'g2 1,pre 1' && !!pg.st().done[a], nights(ph, 2));
  ph = family([['jagua', 'g1', 2]]);
  ph.kept[KEY] = JSON.stringify(Object.assign(ph.rec(1), { wipes: 3 }));
  ph.blind = true;
  pg = open(ph);
  check('(the only child, and nothing can be read)', where(pg) === 'Welcome 1', where(pg));
  start(pg, 'pre'); const c = pg.night();
  ph.blind = false;
  pg.act.go('Sky');
  check('the only child is on their own path again, with what was played', where(pg) === 'Main 1 g1' && nights(ph, 1) === 'g1 2,pre 1' && !!pg.st().done[c] && ph.rec(1).grade === 'g1', where(pg) + ' ' + nights(ph, 1));
  ph = phoneOf();
  ph.blind = true;
  pg = open(ph);
  start(pg, 'g1', 'L2'); pg.night();
  ph.blind = false;
  now += 1000;
  pg.app.act.save({ voice: false });
  check('…and a first visit is kept from the first change on, before that is drawn', nights(ph, 1) === 'g1 1' && ph.rec(1).voice === false && ph.rec(1).track === 'L2', nights(ph, 1));
  pg.settle();
  pg.night();
  check('…and goes on where it is', where(pg) === 'Main 1 g1' && nights(ph, 1) === 'g1 2', where(pg) + ' ' + nights(ph, 1));
}
/* a child of the list with nothing kept of them: they play all the same, from the start, and have a record again; on a
   full phone while the page is open, also when another child plays in between */
[false, true].forEach((full) => {
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), what = 'a child whose record is missing' + (full ? ', on a full phone' : '');
  delete ph.kept[at(2)];
  const pg = open(ph), other = open(ph);
  if (full) ph.room = ph.size();
  pg.act.play('guyra');
  check(what + ', starts again', where(pg) === 'Grade 2' && pg.st().track === 'L2', where(pg) + ' ' + pg.st().track);
  pg.act.startGrade('g1'); pg.act.go('Main'); const id = pg.night();
  check('…and plays', where(pg) === 'Main 2 g1' && pg.view().stars === 3 && nights(ph, 2) === (full ? '' : 'g1 1'), where(pg) + ' ' + ph.kept[at(2)]);
  pg.act.go('Players'); pg.act.play('jagua'); pg.act.go('Players');
  ph.room = Infinity;
  pg.act.play('guyra');
  check('…with what they played, whoever played in between', where(pg) === 'Main 2 g1' && !!pg.st().done[id] && nights(ph, 2) === 'g1 1' && ph.rec(2).wipes > 0 && ph.rec(2).track === 'L2', where(pg) + ' ' + ph.kept[at(2)]);
  other.act.play('jagua'); other.act.go('Grownups'); other.act.remove('guyra');
  const text = ph.text();
  pg.night();
  check('…and once taken away in another copy they are gone as anybody', where(pg) === 'Main 1 g1' && ph.text() === text, where(pg) + ' ' + ph.keys());
});

/* …and one whose record goes while they play: what this copy holds of them is kept again, whole */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 2]]), pg = open(ph), text = ph.kept[KEY];
  pg.act.play('guyra');
  delete ph.kept[at(2)];
  pg.night();
  check('a child whose record is gone while they play has it again, with all they had', where(pg) === 'Main 2 pre' && nights(ph, 2) === 'pre 3' && ph.rec(2).home === 'pre' && ph.rec(2).track === 'L2' && ph.kept[KEY] === text, where(pg) + ' ' + ph.kept[at(2)]);
}
/* …or whose site is cleared of everything, in the browser's own settings, with the app open: with one child, all this
   copy has of them is there again, on their path the next time; also what says that they started over, so that a copy
   from before that puts nothing back */
{
  const wipe = (ph) => Object.keys(ph.kept).forEach((k) => { delete ph.kept[k]; });
  let ph = family([['jagua', 'g1', 1]]), a = open(ph);
  const s = a.C.sessions('g1'), word = s[0].data.words[0].gn;
  a.act.open(s[3].id); a.act.tried(word, false); a.act.go('Main');
  const asked = JSON.stringify(ph.rec(1).asked), missed = JSON.stringify(ph.rec(1).missed);
  wipe(ph);
  a.act.save({ voice: false });
  check('all that was kept erased while the only child plays: it is kept again whole, the words to go over too', nights(ph, 1) === 'g1 1' && missed === '{"g1":["' + a.C.fold(word) + '"]}' && JSON.stringify(ph.rec(1).missed) === missed && asked.length > 20 && JSON.stringify(ph.rec(1).asked) === asked, ph.kept[KEY]);
  a.night();
  check('…and is their path the next time', nights(ph, 1) === 'g1 2' && where(a.again()) === 'Main 1 g1' && ph.rec(1).track === 'L2', ph.kept[KEY]);
  ph = family([['jagua', 'g1', 1]]);
  const b = open(ph);
  a = open(ph);
  a.act.go('Grownups'); a.act.startOver(); a.act.startGrade('g2'); a.act.track('L2'); a.act.go('Main');
  wipe(ph);
  a.night(); b.night();
  check('…and what was started over stays so', nights(ph, 1) === 'g2 1', nights(ph, 1));
  /* …with another child than the first playing: they are the only one there is now, on the path they are on; a copy
     open on another one, whose path is gone, takes theirs up, and mixes nothing into it (the first one had started
     over last, so that their count was the higher one) */
  [false, true].forEach((told) => ['guyra', 'jagua'].forEach((pic) => {
    const p = three(), c = open(p);
    c.act.play('jagua'); c.act.go('Grownups'); c.act.startOver(); c.act.startGrade('g1'); c.act.go('Main'); c.night();
    const d = open(p), other = pic === 'guyra' ? d : c, x = pic === 'guyra' ? c : d, had = pic === 'guyra' ? 'pre 2' : 'g1 1';
    d.act.play('guyra');
    wipe(p);
    if (told) { other.on.storage({ key: null }); other.settle(); }
    other.night();
    const kept = nights(p, 1);
    check('…also of ' + pic + ', one of three' + (told ? ', told of it' : ''), kept === had.slice(0, -1) + (+had.slice(-1) + 1) && where(other).indexOf('Main 1 ') === 0 && p.keys() === '' && !other.board('Main').who.on, kept + ' ' + where(other) + ' ' + p.keys());
    x.night();
    check('…and the one who was open in another copy is not mixed into their path', nights(p, 1) === kept && where(x) === where(other), nights(p, 1) + ' ' + where(x));
  }));
  /* …with the voice and the language of home this copy has, for a child added before anything is played */
  ph = family([['jagua', 'g1', 1]]);
  a = open(ph);
  a.act.save({ voice: false });
  wipe(ph);
  add(a, 'guyra', 'jagua'); a.act.startGrade('g1'); a.act.go('Main');
  check('…and a child added right after it has the voice off and the language of home, as they were', where(a) === 'Main 2 g1' && ph.rec(2).voice === false && ph.rec(2).track === 'L2', where(a) + ' ' + ph.kept[at(2)]);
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
/* …beside what another copy has kept of that child meanwhile: all of it is there, on their card and on the path */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua'); b.act.play('jagua');
  ph.room = ph.size();
  a.night('g1u01n2'); a.act.go('Players'); a.act.play('guyra');
  ph.room = Infinity;
  b.night('g1u01n3');
  ph.room = ph.size();
  a.act.go('Players');
  const card = cards(a).split(' | ')[0], kept = nights(ph, 1);
  ph.room = Infinity;
  a.act.play('jagua');
  check('what a full phone did not keep of a child is there beside what another copy has kept since', kept === 'g1 2' && nights(ph, 1) === 'g1 3' && card === 'El perro: 1.º grado, 9 estrellas' && a.view().stars === 9, kept + ' ' + nights(ph, 1) + ' ' + card + ' ' + a.view().stars);
}
/* …and not the nights alone: the grade a child starts in, and a word missed, for one who starts there */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', null]]), pg = open(ph);
  pg.act.play('guyra');
  ph.room = ph.size();
  pg.act.startGrade('pre'); pg.act.go('Main');
  const s = pg.view().step, word = s.data.words[0].gn;
  pg.act.open(s.id); pg.act.tried(word, false); pg.act.go('Main');
  pg.act.go('Players'); pg.act.play('jagua'); pg.act.go('Players'); pg.act.play('guyra');
  check('a child who starts on a full phone is on their path again after another child', where(pg) === 'Main 2 pre' && !ph.rec(2).grade, where(pg));
  ph.room = Infinity;
  pg.night();
  check('…with the word they missed there still to go over', ph.rec(2).grade === 'pre' && (ph.rec(2).missed.pre || []).join() === pg.C.fold(word), ph.kept[at(2)]);
}
/* …on the way to the board that asks who plays too, once there is room: the page may be closed there; and with the next
   thing done, by them or by another child. What is kept then is no more this page's own: what another copy changes
   since stays changed */
[false, true].forEach((first) => ['on the way to who plays', 'as they play on', 'as another child plays'].forEach((way) => {
  const ph = three(), a = open(ph), it = way + (first ? ', also of one who has come to the first place' : '');
  a.act.play('guyra');
  ph.room = ph.size();
  const night = a.night();
  a.act.grade('g3');
  if (first) { const c = open(ph); c.act.play("ka'i"); c.act.go('Grownups'); c.act.remove('jagua'); ph.room = ph.size(); c.close(); a.act.go('Players'); a.act.play('guyra'); }
  if (/another/.test(way)) { a.act.go('Players'); a.act.play("ka'i"); }
  const n = first ? 1 : 2, had = ph.rec(n).grade + ' ' + nights(ph, n);
  ph.room = Infinity;
  if (/who plays$/.test(way)) a.act.go('Players'); else a.night();
  check('what a full phone did not keep is, once there is room, ' + it, had === 'pre pre 2' && ph.rec(n).grade === 'g3' && /pre 3$/.test(nights(ph, n)) && !!a.C.session(night), had + ' | ' + ph.rec(n).grade + ' ' + nights(ph, n));
  const b = open(ph);
  b.act.play('guyra'); b.act.grade('g1'); b.close();
  a.act.go('Players'); a.act.play('guyra');
  check('…and does not come back over what another copy changes since (' + it + ')', where(a) === 'Main ' + n + ' g1' && ph.rec(n).grade === 'g1', where(a) + ' ' + ph.rec(n).grade);
}));
/* …and as soon as there is room, whoever plays: the page may be closed before that child plays again. The voice and the
   language of home are the phone's, and stay as they are kept by then */
{
  const ph = three(), a = open(ph);
  a.act.play('jagua');
  ph.room = ph.size();
  a.night(); a.act.save({ voice: false });
  a.act.go('Players'); a.act.play('guyra'); a.night();
  check('(two children played on a full phone: nothing of either is kept, and it is said)', nights(ph, 1) === 'g1 3' && nights(ph, 2) === 'pre 2' && !ph.rec(1).checks.g1 && a.C.cannotKeep(), nights(ph, 1) + ' ' + nights(ph, 2));
  ph.room = Infinity;
  a.C.store(Object.assign({}, a.st(), { voice: true }));
  a.close();
  check('what a full phone did not keep of a child is kept once there is room, though another one plays', Object.keys(ph.rec(1).checks.g1 || {}).length === 1 && Object.keys(ph.rec(2).done.pre).length === 3, ph.text());
  check('…with the voice as it was put on since, for every child', [1, 2, 3].every((n) => ph.rec(n).voice !== false), [1, 2, 3].map((n) => ph.rec(n).voice));
}
/* …but what another copy has changed since is the later one, and stays: the grade in play, the unit opened there, the
   words to go over; also when one more write is refused here after that. Where it was changed there before (this copy
   was not told), what was not kept is the later one */
['as another child plays', 'as they are chosen again', 'as they play on', 'as they play on, refused once more meanwhile', 'as it is set aside'].forEach((way) => [true, false].forEach((since) => {
  const ph = three(), a = open(ph), b = open(ph), s = a.C.sessions('g1')[0].data.words.map((w) => w.gn);
  a.act.play('guyra'); b.act.play('guyra');
  const change = (p, g, word) => { p.act.grade(g); p.act.openUnit(2); p.act.save({ missed: { g1: [p.C.fold(word)] } }); };
  if (!since) change(b, 'g2', s[1]);
  ph.shut = true;
  a.night(); change(a, 'g3', s[0]);
  if (/another|again/.test(way)) a.act.go('Players');
  ph.shut = false;
  if (since) change(b, 'g2', s[1]);
  if (/once more/.test(way)) { ph.shut = true; a.night(); ph.shut = false; }
  const it = () => { const r = JSON.parse(ph.kept[at(2) + '-aside'] || ph.kept[at(2)]); return [r.grade, String(r.held).slice(0, 2), JSON.stringify(r.missed), Object.keys(r.done.pre).length].join(' '); };
  const kept = it(), word = (n) => ' {"g1":["' + a.C.fold(s[n]) + '"]} ';
  if (/another/.test(way)) { a.act.play("ka'i"); a.night(); } else if (/aside/.test(way)) a.crash(true); else { if (/again/.test(way)) a.act.play('guyra'); a.act.save({ voice: false }); }
  check('what a full phone did not keep, and another copy has changed ' + (since ? 'since: that one stays, ' : 'before: this one does, ') + way, kept === 'g2 g2' + word(1) + '2' && it() === (since ? 'g2 g2' + word(1) : 'g3 g3' + word(0)) + '3', kept + ' | ' + it());
}));
/* …nor over what was chosen since for one who has come to the first place, before that or after it, in a copy that was
   told so or that finds it out as it writes */
[true, false].forEach((told) => [true, false].forEach((before) => {
  const ph = three(), a = open(ph), b = open(ph), away = () => { b.act.go('Grownups'); b.act.remove('jagua'); };
  a.act.play('guyra'); b.act.play('guyra');
  ph.shut = true; a.night(); a.act.grade('g3'); a.act.openUnit(2); a.act.save({ missed: { g1: ['x'] } }); ph.shut = false;
  if (!before) away();
  if (!before && told) ph.tell();
  b.act.grade('g1'); b.act.openUnit(3); b.act.save({ missed: { g1: ['y'] } });
  if (before) away();
  if (before && told) ph.tell();
  a.act.save({ voice: false });
  const r = ph.rec(1), it = [r.grade, String(r.held).slice(0, 2), JSON.stringify(r.missed), nights(ph, 1)].join(' ');
  check('…also of one who has come to the first place ' + (before ? 'since' : 'meanwhile') + (told ? ', in a copy that was told' : ', which finds it out as it writes'), it === 'g1 g1 {"g1":["y"]} pre 3', it);
}));
/* …unless it is changed here again after that */
{
  const ph = three(), a = open(ph), b = open(ph);
  a.act.play('guyra'); b.act.play('guyra');
  ph.shut = true; a.act.grade('g3'); ph.shut = false;
  b.act.grade('g2');
  a.act.grade('g1');
  check('a grade that was not kept, another one in another copy, and a third here: the last one is kept', ph.rec(2).grade === 'g1', ph.rec(2).grade);
}
/* …and a copy that is told of what another one has kept still has what it could not write itself: the words missed */
{
  const ph = three(), a = open(ph), b = open(ph);
  a.act.play('guyra'); b.act.play('guyra');
  ph.shut = true;
  a.act.save({ missed: { g1: ['x'] } });
  ph.shut = false;
  b.night(); ph.tell();
  check('a copy told of a night played in another one has the words that it could not write still', JSON.stringify(a.st().missed) === '{"g1":["x"]}' && Object.keys(a.st().done).length === 3, JSON.stringify(a.st().missed) + ' ' + Object.keys(a.st().done).join());
  a.act.save({ voice: false });
  check('…and writes them once it can', JSON.stringify(ph.rec(2).missed) === '{"g1":["x"]}' && nights(ph, 2) === 'pre 3', JSON.stringify(ph.rec(2).missed));
}
/* …where the room is enough for the one who plays alone, it is still said that something is not kept; a record of a
   newer version is not written over; and nothing is written of a child who was started over in another copy since */
{
  const ph = three(), a = open(ph);
  a.act.play('jagua');
  ph.room = ph.size();
  a.night();
  a.act.go('Players'); a.act.play("ka'i"); a.night();
  a.act.go('Players'); a.act.play('guyra');
  const before = ph.kept[at(1)];
  ph.refuse = () => ph.last === at(1) || ph.last === at(3);
  ph.room = Infinity;
  a.night();
  check('…where the other one\'s still cannot be written, it is still said so', Object.keys(ph.rec(2).done.pre).length === 3 && ph.kept[at(1)] === before && a.C.cannotKeep(), nights(ph, 2));
  ph.refuse = null;
  const newer = JSON.stringify(Object.assign(ph.rec(1), { v: 99 }));
  ph.kept[at(1)] = newer;
  a.C.store(a.st());
  check('…over a newer version\'s record it is not, and the next child\'s is kept all the same', ph.kept[at(1)] === newer && nights(ph, 3) === 'g2 2' && !a.C.cannotKeep(), nights(ph, 3) + ' ' + a.C.cannotKeep());
  ph.kept[at(1)] = before;
  const b = open(ph);
  b.act.play('jagua'); b.act.go('Grownups'); b.act.startOver();
  const over = ph.kept[at(1)];
  a.C.store(a.st());
  check('…nor into the path of one who has started over in another copy since', ph.kept[at(1)] === over && nights(ph, 1) === '', ph.kept[at(1)]);
}
/* …also as the app goes out of sight, where it may be closed for good: the one who plays, and on who plays */
['guyra', ''].forEach((pic) => {
  const ph = three(), a = open(ph), hide = (state) => { a.w.document.visibilityState = state; a.on.visibilitychange(); a.settle(); };
  a.act.play('guyra');
  ph.room = ph.size();
  a.night();
  if (!pic) a.act.go('Players');
  ph.room = Infinity;
  hide('visible');
  const had = nights(ph, 2);
  hide('hidden');
  check('what a full phone did not keep is tried again as the app goes out of sight' + (pic ? '' : ', on who plays too'), had === 'pre 2' && nights(ph, 2) === 'pre 3', had + ' ' + nights(ph, 2));
  /* (and then no more: with nothing owed the app writes nothing as it goes, not even over a record put there in its own
     page, as the checks in a browser do before they open the page again) */
  if (pic) {
    a.C.store(Object.assign({}, a.st(), { grade: 'g2', home: 'g2' }));
    const since = ph.kept[at(2)];
    hide('visible'); hide('hidden');
    check('…and with nothing left to try, nothing is written', ph.rec(2).grade === 'g2' && ph.kept[at(2)] === since, since + ' ' + ph.kept[at(2)]);
  }
  a.app.componentWillUnmount();
  check('(it asks no more once it is gone)', !a.on.visibilitychange);
});
/* …with the star of an end card that is still up, which no screen has yet: of a game, or a big one. Left after that,
   the card finds it as new as it was. Also when a screen breaks under it: opened again, the page has it, and keeps it
   at once where there is room by then, with nothing more played; of one who has come to the first place meanwhile too
   */
['a game', 'a big star'].forEach((what) => ['out of sight', 'a screen breaks', 'the first place'].forEach((way) => {
  const ph = three(), a = open(ph), big = what === 'a big star';
  a.act.play('guyra');
  const s = a.C.sessions('pre').filter((x) => (big ? x.kind === 'check' : !a.C.complete(a.st(), x)))[0], name = a.C.keptName(s).slice(4);
  const star = (n) => { const r = ph.rec(n); return big ? ((r.checks.pre || {})[name] || {}).stars : ((r.done.pre || {})[name] || {}).meet; };
  ph.shut = true;
  a.act.open(s.id);
  if (big) a.act.won(5, 5); else { a.act.open(s.id, 'meet'); if (a.st().game === 'recall') a.act.finish('recall'); a.act.won(); }
  const had = star(2), n = way === 'the first place' ? 1 : 2, on = () => !!(big ? (a.st().checks || {})[s.id] : (a.st().done || {})[s.id]);
  check('(' + what + ' is over on a full phone, its card up)', !had && !on() && a.C.cannotKeep(), had + ' ' + where(a));
  ph.shut = false;
  if (n === 1) { const b = open(ph); b.act.play("ka'i"); b.act.go('Grownups'); b.act.remove('jagua'); b.close(); ph.tell(); }
  if (way === 'a screen breaks') a.crash(); else { a.w.document.visibilityState = 'hidden'; a.on.visibilitychange(); a.settle(); }
  check('the star of ' + what + ' that a full phone did not keep is, once there is room, with its card still up, ' + way, star(n) === (big ? 3 : 1), JSON.stringify(ph.rec(n)).slice(0, 300));
  if (way === 'out of sight') {
    if (big) a.act.checked(5, 5); else a.act.finish('meet');
    check('…and the card finds it as new as it was', on() && (big ? a.st().screen === 'Shine' : (a.st().earned || {}).kind === 'meet'), where(a) + ' ' + JSON.stringify(a.st().earned));
  }
}));
/* …and nothing of the first child, who had never started anew, shows with one whose own record cannot be read */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]);
  ph.kept[at(2)] = ph.kept[at(2)].slice(0, 40);
  const a = open(ph);
  a.act.play('guyra'); a.act.startGrade('g1'); a.act.go('Main');
  a.act.go('Players'); a.act.play('jagua');
  ph.room = ph.size();
  a.night();
  a.act.go('Players'); a.act.play('guyra');
  check('a child whose record cannot be read has a count of wipes of their own: what the first one could not keep is not theirs', a.view().stars === 0 && ph.rec(2).wipes > 0, a.view().stars + ' ' + ph.kept[at(2)]);
  ph.room = Infinity;
  a.night();
  check('…and each has what they played', nights(ph, 1) === 'g1 2' && nights(ph, 2) === 'g1 1', nights(ph, 1) + ' | ' + nights(ph, 2));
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
/* …where none of the two is changed, nothing is written in the others' records, however those are written */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), r = ph.rec(2);
  const odd = ph.kept[at(2)] = JSON.stringify(Object.assign({ checks: r.checks, note: 'x' }, r));
  const pg = open(ph);
  pg.act.play('jagua'); pg.night();
  check('a child who plays writes in nobody else\'s record', ph.kept[at(2)] === odd && nights(ph, 1) === 'g1 2' && nights(ph, 2) === 'pre 1', ph.kept[at(2)]);
}
/* …with room for it in the record of the one who changes it, and in no other: it goes with the next one all the same,
   and is owed no more once all of them have it: a change made in another copy since is then the last one */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('jagua');
  ph.room = ph.size() + '"voice":false,'.length;
  pg.act.save({ voice: false });
  check('(the voice switched off, with room for that in one record)', ph.rec(1).voice === false && ph.rec(2).voice === undefined, [1, 2].map((n) => ph.rec(n).voice));
  pg.act.go('Players'); pg.act.play('guyra');
  check('the voice switched off with room for that in one record alone is off for the next child', pg.st().voice === false, pg.st().voice);
  pg.act.go('Players'); pg.act.play('jagua');
  ph.room = Infinity;
  pg.night();
  const still = ph.rec(2).voice;
  pg.act.go('Players'); pg.act.play('guyra');
  check('…also with a night played in between, which says nothing of the voice', still === undefined && pg.st().voice === false, still + ' ' + pg.st().voice);
  pg.act.go('Players'); pg.act.play('jagua');
  pg.act.save({ voice: true });
  pg.act.go('Players'); pg.act.play('guyra');
  check('…and on once it is on again for all of them', pg.st().voice === true && [1, 2].every((n) => ph.rec(n).voice === undefined), [pg.st().voice, ph.rec(1).voice, ph.rec(2).voice]);
  pg.act.go('Players'); pg.act.play('jagua');
  ph.room = ph.size() + '"voice":false,'.length;
  pg.act.save({ voice: false });
  ph.room = Infinity;
  pg.act.go('Players'); pg.act.play('guyra'); pg.night();
  const all = [1, 2].map((n) => ph.rec(n).voice), b = open(ph);
  b.act.play('guyra'); b.act.save({ voice: true });
  pg.act.go('Players'); pg.act.play('jagua');
  check('…owed no more once all of them have it: on again in another copy, it is on here too for whoever plays next', all.join() === 'false,false' && pg.st().voice === true && ph.rec(1).voice === undefined, all + ' ' + pg.st().voice + ' ' + ph.rec(1).voice);
}
/* …one of the two that a full phone did not keep, and the other changed in another copy since, before this child is put
   down or after: whoever plays next here has both as they were chosen last, and so has everybody once there is room */
[['voice', false, 'track', 'BI'], ['track', 'BI', 'voice', false]].forEach(([mine, to, its, too]) => [false, true].forEach((late) => {
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  const both = (o) => o.track + ' ' + (o.voice !== false);
  a.act.play('jagua');
  ph.shut = true;
  a.act.save({ [mine]: to });
  if (late) a.act.go('Players');
  ph.shut = false;
  b.act.play('guyra'); b.act.save({ [its]: too });
  ph.shut = true;
  a.act.go('Players'); a.act.play('guyra');
  const next = both(a.st());
  ph.shut = false;
  a.night();
  const got = [next].concat([1, 2].map((n) => both(ph.rec(n)))).join(', ');
  check('the ' + mine + ' changed with no room for it, and the ' + its + ' in another copy ' + (late ? 'while nobody plays here' : 'since') + ': both hold for whoever plays next, and for all', got === 'BI false, BI false, BI false', got);
}));
/* …and one that was not kept is owed no more once another copy has chosen another one, not even when that is put back
   there as it was: seen here as the next child plays, or as this one plays on */
[false, true].forEach((on) => {
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua');
  ph.shut = true;
  a.act.save({ track: 'BI' }); if (!on) a.act.go('Players');
  ph.shut = false;
  b.act.play('jagua'); b.act.save({ track: 'L1' });
  if (on) a.night(); else a.act.play('guyra');
  const then = spoken(ph) + ' ' + a.st().track;
  b.act.save({ track: 'L2' });
  a.act.go('Players'); a.act.play(on ? 'guyra' : 'jagua');
  check('a language of home that was not kept, then two chosen in another copy: the last one holds (' + on + ')', then === 'L1,L1 ' + (on ? 'BI' : 'L1') && a.st().track === 'L2' && spoken(ph) === 'L2,L2', then + ' ' + a.st().track + ' ' + spoken(ph));
});
/* …nor when that other one was only seen on the board that asks who plays */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), a = open(ph), b = open(ph);
  a.act.play('jagua');
  ph.shut = true;
  a.act.save({ track: 'BI' }); a.act.go('Players');
  ph.shut = false;
  b.act.play('jagua'); b.act.save({ track: 'L1' }); ph.tell();
  const then = where(a);
  b.act.save({ track: 'L2' });
  a.act.play('guyra');
  check('…also when the first of the two was only seen on the board that asks who plays', then === 'Players 0' && a.st().track === 'L2' && spoken(ph) === 'L2,L2', then + ' ' + a.st().track + ' ' + spoken(ph));
}
/* …while it is another copy's choice to none: with no record left that tells of any, it is everybody's */
{
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1], ["ka'i", 'pre', 1]]);
  [2, 3].forEach((n) => { ph.kept[at(n)] = JSON.stringify(Object.assign(ph.rec(n), { track: undefined })); });
  const a = open(ph), b = open(ph);
  a.act.play('jagua');
  ph.shut = true;
  a.act.save({ track: 'BI' });
  ph.shut = false;
  b.act.play('jagua'); b.act.go('Grownups'); b.act.remove('jagua');
  const none = spoken(ph);
  a.act.go('Sky'); a.act.play('guyra');
  check('a language of home that was not kept, and the one child whose record told of another taken away in another copy: it is everybody\'s', none === 'none,none' && where(a) === 'Main 1 pre' && a.st().track === 'BI' && spoken(ph) === 'BI,BI', none + ' ' + where(a) + ' ' + a.st().track + ' ' + spoken(ph));
}
/* …one that went into one record alone is owed to the others still when the other of the two is changed, with room for
   that in all of them, or in none */
[true, false].forEach((room) => {
  const ph = family([['jagua', 'g1', 1], ['guyra', 'pre', 1]]), pg = open(ph);
  pg.act.play('jagua');
  ph.room = ph.size() + '"voice":false,'.length;
  pg.act.save({ voice: false });
  ph.shut = !room;
  pg.act.save({ track: 'BI' });
  pg.act.go('Players'); pg.act.play('guyra');
  check('the voice switched off with room for that in one record alone, and another language of home chosen, with room for it in ' + (room ? 'all of them' : 'none') + ': both hold for the next child', pg.st().voice === false && pg.st().track === 'BI', pg.st().track + ' ' + pg.st().voice);
});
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
  const night = pg.night(), b = open(ph);
  b.act.play("ka'i"); b.act.go('Grownups');
  check('(the first child taken away on a full phone, in another copy)', b.act.remove('jagua') === true && nights(ph, 1) === 'pre 2', nights(ph, 1));
  ph.room = ph.size();
  pg.act.go('Players'); pg.act.play('guyra');
  check('a night a full phone did not keep is still there when that child comes to the first place', !!pg.st().done[night] && pg.view().stars === 9, pg.view().stars);
  ph.room = Infinity;
  pg.night();
  check('…and is kept once there is room', nights(ph, 1) === 'pre 3' && pg.view().stars === 12 && Object.keys(ph.rec(1).checks.pre || {}).length === 1, nights(ph, 1) + ', ' + pg.view().stars);
}
/* …and in the room that the one taken away leaves, when it is this copy that takes them away */
{
  const ph = three(), pg = open(ph);
  pg.act.play('guyra');
  ph.room = ph.size();
  pg.night();
  pg.act.go('Players'); pg.act.play("ka'i"); pg.act.go('Grownups');
  check('a night a full phone did not keep is kept in the room that a child taken away leaves', pg.act.remove('jagua') === true && nights(ph, 1) === 'pre 3', nights(ph, 1));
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
  pg.act.play('jagua');
  pg.C.forget();
  ph.room = Infinity;
  pg.app.state = pg.C.restore();
  check('(the first child\'s path set aside)', where(pg) === 'Players 0' && ph.keys() === ',-2,-3,-aside,-players' && nights(ph, 1) === '', where(pg) + ' ' + ph.keys() + ' ' + nights(ph, 2));
  pg.act.play('guyra');
  check('a night a full phone did not keep is still there after another child was started over from the error screen', !!pg.st().done[night] && nights(ph, 2) === 'pre 3', nights(ph, 2));
}

/* ---------- versions ---------- */
/* the only child, who has started over, on a record that has lost the count of it since (a version from before that
   count writes it so): nobody started over, and what is played goes on */
{
  const ph = phoneOf(), pg = open(ph);
  start(pg, 'g1', 'L2'); pg.night(); pg.act.go('Grownups'); pg.act.startOver();
  pg.act.startGrade('g1'); pg.act.go('Main'); pg.night();
  const r = ph.rec(1), count = r.wipes;
  delete r.wipes;
  ph.kept[KEY] = JSON.stringify(r);
  pg.night();
  check('the count of wipes gone from the only child\'s record: what is played next is kept, and the count is back', count >= 1 && nights(ph, 1) === 'g1 2' && pg.view().stars === 6 && ph.rec(1).wipes === count, count + ' ' + nights(ph, 1) + ' ' + ph.rec(1).wipes);
}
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
/* …and once it has taken a child away, a copy that played them is with the first child, and writes nothing of theirs */
{
  const ph = three(), pg = open(ph), first = ph.kept[KEY];
  pg.act.play('guyra');
  ph.kept[LIST] = '{"v":2,"list":[{"n":1,"pic":"jagua"},{"n":3,"pic":"ka\'i"}]}';
  pg.night();
  check('(a newer version\'s list, the child still there: they play on)', where(pg) === 'Main 2 pre' && nights(ph, 2) === 'pre 3', where(pg) + ' ' + nights(ph, 2));
  delete ph.kept[at(2)];
  pg.night();
  check('a child a newer version has taken away is not written back', where(pg) === 'Main 1 g1' && !ph.kept[at(2)] && ph.kept[KEY] === first, where(pg) + ' ' + ph.keys());
}
/* …nor is anything lost of one whom it has brought to the first place, as this one does (was): a copy that played them
   goes on with them there */
{
  const ph = three(), pg = open(ph), its = ph.rec(2);
  pg.act.play('guyra');
  ph.kept[LIST] = '{"v":2,"list":[{"n":1,"pic":"guyra"},{"n":3,"pic":"ka\'i"}]}';
  ph.kept[KEY] = JSON.stringify(Object.assign({}, its, { was: its.wipes, wipes: its.wipes + 5000 }));
  delete ph.kept[at(2)];
  pg.night();
  check('a child whom a newer version has brought to the first place goes on there, with the night just played', where(pg) === 'Main 1 pre' && nights(ph, 1) === 'pre 3' && !ph.kept[at(2)], where(pg) + ' ' + nights(ph, 1) + ' ' + ph.keys());
}
/* a damaged list: whoever has a record is still there, with an animal that nobody has where no good line gives one, and
   none of them loses anything when another is taken away, down to one */
{
  const L = (list, v) => JSON.stringify({ v: v === undefined ? 1 : v, list });
  const dog = { n: 1, pic: 'jagua' }, bird = { n: 2, pic: 'guyra' }, ape = { n: 3, pic: "ka'i" };
  [['of nothing', '', 'jagua,mbarakaja,guyra'], ['that is not one', 'nonsense', 'jagua,mbarakaja,guyra'], ['null', 'null', 'jagua,mbarakaja,guyra'], ['with no lines', '{"v":1}', 'jagua,mbarakaja,guyra'],
    ['of one', L([dog]), 'jagua,mbarakaja,guyra'], ['of one, the third', L([ape]), "jagua,mbarakaja,ka'i"], ['with a line of nothing', L([dog, { n: 0, pic: 'guyra' }, bird, { n: 2, pic: 'pira' }, 7]), 'jagua,guyra,mbarakaja'],
    ['whose first has no animal', L([{ n: 1 }, bird, ape]), "jagua,guyra,ka'i"], ['whose second has another\'s animal', L([dog, { n: 2, pic: 'jagua' }, ape]), "jagua,mbarakaja,ka'i"],
    ['with no first', L([bird, ape]), "jagua,guyra,ka'i"], ['with a number that is a word', L([dog, { n: '2', pic: 'guyra' }, ape]), "jagua,mbarakaja,ka'i"], ['with no version', L([dog, bird, ape], null), "jagua,guyra,ka'i"]].forEach(([what, list, want]) => {
    const ph = three(), had = [1, 2, 3].map((n) => nights(ph, n));
    ph.kept[LIST] = list;
    let pg = open(ph);
    const grades = ['1.º grado', 'Preescolar', '2.º grado'], got = () => (pg.view().players || { list: [] }).list;
    check('a list ' + what + ' leaves nobody out', where(pg) === 'Players 0' && got().map((k) => k.pic).join() === want && got().map((k) => k.label).join() === grades.join() && got().every((k) => k.es && k.art.has), where(pg) + ' ' + got().map((k) => k.pic + ' ' + k.label).join());
    pg.act.play(want.split(',')[1]); pg.act.go('Grownups');
    check('(' + what + ': the third taken away)', pg.act.remove(want.split(',')[2]) === true && ph.list() === '1 ' + want.split(',')[0] + ',2 ' + want.split(',')[1] && nights(ph, 1) === had[0] && nights(ph, 2) === had[1], ph.list());
    pg = pg.again();
    pg.act.play(want.split(',')[1]); pg.act.go('Grownups');
    check('(…and the first)', pg.act.remove(want.split(',')[0]) === true && ph.keys() === '' && nights(ph, 1) === had[1], what + ': ' + ph.keys() + ' ' + nights(ph, 1));
  });
  /* …cut short, whoever has their line whole keeps their own animal: nobody finds another's path under theirs */
  {
    const ph = three(), had = [1, 2, 3].map((n) => nights(ph, n)), text = L([{ n: 1, pic: 'mbarakaja' }, { n: 2, pic: 'jagua' }, ape]), got = [];
    for (let cut = text.length - 1; cut > 0; cut--) {
      ph.kept[LIST] = text.slice(0, cut);
      const list = open(ph).view().players.list.map((k) => k.pic), whole = cut > text.indexOf('}', text.indexOf('jagua')) ? 2 : cut > text.indexOf('}') ? 1 : 0;
      if (list.length !== 3 || (whole && list[0] !== 'mbarakaja') || (whole > 1 && list[1] !== 'jagua') || new Set(list).size !== 3) got.push(cut + ': ' + list.join());
    }
    check('a list cut short: each child whose line is whole has their own animal', !got.length && had.join() === [1, 2, 3].map((n) => nights(ph, n)).join(), got.slice(0, 4).join(' | '));
  }
  /* …and one that names a single child, with nothing kept of any other, is as no list at all */
  const single = phoneOf(), solo = open(single);
  start(solo, 'g1', 'L2'); solo.night();
  single.kept[LIST] = L([dog]);
  const now1 = solo.again();
  check('a list of one, with nobody else kept: the app is as with one child', where(now1) === 'Main 1 g1' && !now1.board('Main').who.on && now1.view().players.list.length === 0 && now1.C.depth(now1.st()) === 0, where(now1) + ' ' + JSON.stringify(now1.view().players.list));
  add(now1, 'guyra', 'mbarakaja'); now1.act.startGrade('pre');
  check('…another can be added, and the first has the animal picked then', single.list() === '1 mbarakaja,2 guyra' && nights(single, 1) === 'g1 1', single.list() + ' ' + nights(single, 1));
  /* with nothing under the first number, the next one comes to it when one is taken away, as when the first is */
  const ph = three();
  ph.kept[LIST] = L([bird, ape]); delete ph.kept[KEY];
  let pg = open(ph);
  check('a list with no first, of whom nothing is kept: the others are there', cards(pg) === 'El pájaro: Preescolar, 6 estrellas | El mono: 2.º grado, 3 estrellas', cards(pg));
  pg.act.play("ka'i"); pg.act.go('Grownups');
  check('…and the one left is under the page\'s key', pg.act.remove('guyra') === true && ph.keys() === '' && nights(ph, 1) === 'g2 1' && where(pg) === 'Grownups 1 g2', ph.keys() + ' ' + where(pg));
  /* where the records cannot be read as the list is, it is read again */
  const blind = three();
  blind.kept[LIST] = 'nonsense';
  pg = open(blind);
  check('(a damaged list read)', pg.view().players.list.length === 3);
  blind.kept[LIST] = 'nonsense too';
  blind.blind = (k) => k === at(3);
  try { pg.view(); } catch (e) { check('a list that cannot be read breaks nothing', false, e.message); }
  blind.blind = false;
  check('…a record that could not be read then is still somebody\'s', pg.view().players.list.length === 3, pg.view().players.list.length);
}
/* an animal that this version does not know (one a newer version added): its card has a picture and a name too */
{
  const ph = three();
  ph.kept[LIST] = '{"v":1,"list":[{"n":1,"pic":"jagua"},{"n":2,"pic":"dragon"},{"n":3,"pic":"__proto__"}]}';
  const pg = open(ph), star = pg.C.pic('mbyja').f0.d, kids = pg.board('Players').kids;
  check('an animal nobody knows here has a card, with a star for a picture, and is said', cards(pg) === 'El perro: 1.º grado, 9 estrellas | Este dibujo: Preescolar, 6 estrellas | Este dibujo: 2.º grado, 3 estrellas' && kids[1].art.f0.d === star && kids[2].art.f0.d === star && kids[0].art.f0.d !== star, cards(pg));
  pg.act.play('dragon');
  check('…on their path too', where(pg) === 'Main 2 pre' && pg.board('Main').who.aria.indexOf('Juega este dibujo') === 0 && pg.board('Main').who.art.f0.d === star, pg.board('Main').who.aria);
  pg.act.go('Grownups');
  const row = pg.board('Grownups').who.rows[1];
  check('…and in «Para grandes»', row.aria === 'Este dibujo' && row.title === 'Preescolar' && row.quitAria === 'Quitar el camino de este dibujo' && row.turnAria === 'Cambiar este dibujo' && row.art.f0.d === star, [row.aria, row.title, row.turnAria]);
}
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
  check('…nor can they be taken away or started over here (what to do is said once, under the rows)', row.title === 'De una versión más nueva de la app' && !row.canQuit && !row.canZero && !row.hasMore && g.no.indexOf('Lo guardado en este aparato es de una versión más nueva de la app: ') === 0 && pg.act.remove('guyra') === false && pg.act.startOver() === false && ph.kept[at(2)] === newer && !g.canAdd, row.title);
  pg.act.go('Players'); pg.act.play('jagua'); pg.act.go('Grownups');
  const one = pg.board('Grownups').who.rows;
  check('…nor the first one, whose place they would take: it is not offered, and says why', !one[0].canQuit && one[0].more === 'Por ahora no se puede quitar: el camino del pájaro es de una versión más nueva de la app.' && one[0].canZero
    && one[2].canQuit && !one[2].hasMore, one.map((r) => [r.canQuit, r.more]));
  check('…while the row of the newer version says what to do, a child still to be added', one[1].more === 'Cerrá la app y abrila otra vez con internet, para que vuelva a la versión nueva.' && one[1].hasMore && pg.board('Grownups').who.canAdd, one[1].more);
  check('…nor could it be done', pg.act.remove('jagua') === false && nights(ph, 1) === 'g1 3' && ph.list() === "1 jagua,2 guyra,3 ka'i" && ph.kept[at(2)] === newer, ph.list());
  add(pg, 'vaka');
  check('…a child is added beside them', ph.list() === "1 jagua,2 guyra,3 ka'i,4 vaka" && ph.kept[at(2)] === newer, ph.list());
  pg.act.save({ voice: false, track: 'L1' });
  check('…and the voice and the language of home changed for every child are not written in it', ph.kept[at(2)] === newer && [1, 3, 4].every((n) => ph.rec(n).voice === false && ph.rec(n).track === 'L1'), ph.kept[at(2)]);
}
/* …written while a sister of the only child is being added here: nobody is */
{
  const ph = family([['jagua', 'g1', 1]]), pg = open(ph), newer = '{"v":3,"done":["?"]}';
  pg.act.go('Grownups'); pg.act.add(); pg.act.pick('jagua', true);
  ph.kept[KEY] = newer;
  pg.act.pick('guyra', false);
  check('nobody is added beside a child whose record a newer version has just written', asks(pg) === 'new 8, cannot' && ph.keys() === '' && ph.kept[KEY] === newer, asks(pg) + ' ' + ph.keys());
}
/* what the error screen set aside comes back once the app has changed, and only then: not on a visit where the page
   cannot tell which version it is, nor over a record that a newer version has written since */
{
  const ph = three(), newer = '{"v":3,"wipes":5,"done":["?"]}';
  let pg = open(ph);
  pg.act.play('guyra'); pg.crash(true);
  const text = ph.text();
  ph.build = '';
  pg = pg.again();
  check('what was set aside stays so where the page cannot tell its version', ph.text() === text && ph.keys() === ',-2,-2-aside,-3,-players', ph.keys());
  const mine = ph.kept[at(2)], aside = ph.kept[at(2) + '-aside'];
  ph.kept[at(2)] = newer; ph.build = 'two';
  pg = pg.again();
  check('…and where a newer version has written that child\'s record since', ph.kept[at(2)] === newer && ph.kept[at(2) + '-aside'] === aside, ph.kept[at(2)]);
  ph.kept[at(2)] = mine;
  pg = pg.again();
  check('…else it comes back', nights(ph, 2) === 'pre 2' && ph.keys() === ',-2,-3,-players', ph.keys());
}
/* …or what is set aside of one is */
{
  const newer = '{"v":3,"done":["?"]}';
  [[1, 'jagua'], [2, 'guyra']].forEach(([n, pic]) => {
    const ph = three();
    ph.kept[at(n) + '-aside'] = newer;
    const pg = open(ph), text = ph.text();
    pg.act.play(pic); pg.act.go('Grownups');
    const done = [pg.act.remove(pic), pg.act.startOver()];
    check('what a newer version set aside of a child (' + pic + ') is not lost: not taken away, nor started over', done.join() === 'false,false' && ph.text() === text && where(pg).indexOf('Grownups ' + n) === 0, done + ' ' + ph.keys() + ' ' + where(pg));
  });
  const ph = three();
  ph.kept[at(2) + '-aside'] = newer;
  const pg = open(ph);
  pg.act.play("ka'i"); pg.act.go('Grownups');
  check('…and it goes along to the first place, as it is', pg.act.remove('jagua') === true && ph.kept[KEY + '-aside'] === newer && nights(ph, 1) === 'pre 2' && ph.keys() === ',-3,-aside,-players', ph.keys());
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
  const pg = open(ph, { screens: ['Welcome', 'Grade', 'Home', 'Ready', 'Main', 'Sky', 'Tonight', 'Grownups', 'Words', 'Meet', 'Pick', 'Pairs', 'Build', 'Say', 'Letters', 'Story', 'Order', 'YesNo', 'Catch', 'House', 'Jars', 'Day', 'Stars', 'Why', 'Who', 'Riddle', 'Mine', 'Verse', 'Map', 'Make', 'Check', 'Shine'] });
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
/* tonight's card; home: its second button, tapped, or, on a unit a grown-up opened, held until it may be let go */
const cardOf = (pg) => {
  const m = pg.mount('Main'), c = m.v().card, stop = { preventDefault() {} };
  const hold = () => { m.v().gate.homeDown({ button: 0 }); m.c.setState({ full: true }); m.v().gate.up(); };
  return { title: c.title, line: c.home.line, go: () => c.go(stop), home: () => (c.home.back ? hold() : c.home.go(stop)), on: c.home.on, back: c.home.back };
};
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
/* a child alone does not put it away: a tap on its button only says to hold it; and what is held on the grown-ups' own
   icon opens their screen, not the path */
{
  const [ph, pg] = opened(), m = pg.mount('Main'), full = () => m.c.setState({ full: true }), stop = { preventDefault() {} };
  const says = () => { const v = m.v(); return [v.card.home.btnEs, v.gate.told, v.gate.label].join(' | '); }, at = () => where(pg) + ' ' + ph.rec(1).held;
  const open5 = 'Main 1 g1 unit 5 ' + SCHOOL;
  check('the way out of an opened unit, at rest', says() === 'Volver al camino |  | Para grandes' && m.v().gate.home.o === 0 && m.v().card.home.aria === 'Volver al camino: mantené apretado', says());
  m.v().gate.homeDown({ button: 0 });
  check('…a finger on it fills its own ring, no other', m.v().gate.home.o === 1 && m.v().gate.home.off === 0 && m.v().gate.icon.o === 0 && m.v().gate.chip.o === 0, m.v().gate.home);
  m.v().gate.up();
  check('…a short tap only says to hold it, there where it is', at() === open5 && says() === 'Mantené apretado | Mantené apretado para volver al camino. | Para grandes', at() + ' ' + says());
  m.v().gate.homeDown({ button: 0 }); full();
  check('…once its ring is full it says to let go', says() === 'Soltá ahora | Soltá para volver al camino. | Para grandes', says());
  m.v().gate.cancel();
  check('…a finger that slides off it changes nothing', at() === open5 && says() === 'Volver al camino |  | Para grandes', at() + ' ' + says());
  /* a click that nothing holds (a screen reader's, a switch's): the second one, on the same handle */
  const plain = { type: 'click', detail: 0, preventDefault() {} };
  m.v().gate.homeClick({ type: 'click', detail: 1, pointerType: 'touch', preventDefault() {} });
  check('…a finger\'s click is not one of those', at() === open5 && says() === 'Volver al camino |  | Para grandes', says());
  m.v().gate.homeClick(plain);
  check('…a click that nothing holds says to tap again', at() === open5 && says() === 'Tocá otra vez | Para volver al camino, tocá otra vez. | Para grandes', at() + ' ' + says());
  m.v().gate.click(plain);
  check('…and the next, on the grown-ups\' icon, opens nothing yet', at() === open5 && says() === 'Volver al camino | Para abrir Para grandes, tocá otra vez. | Tocá otra vez', at() + ' ' + says());
  m.v().gate.homeClick(plain); m.v().gate.homeClick(plain);
  check('…two on it lead back to the child\'s own path', where(pg) === 'Main 1 g1' && !('held' in ph.rec(1)), where(pg));
  pg.act.go('Grownups'); pg.act.openUnit(5);
  m.v().gate.down({ button: 0 }); full(); m.v().gate.up();
  check('…while the icon held opens their screen, the unit still open', where(pg) === 'Grownups 1 g1 unit 5' && ph.rec(1).held === SCHOOL, where(pg));
  /* by the keyboard: held as long */
  pg.act.go('Main');
  m.v().gate.homeKey({ key: 'Enter', preventDefault() {} }); m.v().gate.keyUp({ key: 'Enter' });
  check('…a key pressed only says to hold it', at() === open5 && m.v().card.home.btnEs === 'Mantené apretado', at());
  m.v().gate.homeKey({ key: ' ', preventDefault() {} }); full(); m.v().gate.keyUp({ key: ' ' });
  check('…held, it leads back', where(pg) === 'Main 1 g1' && !('held' in ph.rec(1)), where(pg));
  /* where the button was, the focus goes to the title of the path that is there now: only if it was on it */
  const h = { focus() { h.n++; }, setAttribute() {}, n: 0 }, other = {};
  m.c.headEl = { querySelector: () => h };
  pg.w.document.body = {}; pg.w.document.activeElement = pg.w.document.body;
  m.c.refocus();
  check('…the focus that was on it goes to the title, once', h.n === 1 && (m.c.refocus(), h.n === 1), h.n);
  m.c.moved = true; pg.w.document.activeElement = other; m.c.refocus();
  check('…and is left where it is, if it is somewhere', h.n === 1, h.n);
  cardOf(pg).go();
}
/* …with a unit already lit shown from the sky meanwhile, to play again: Back, and the path is on the one that is open
   */
{
  const [ph, pg] = opened((p) => { for (let k = 0; k < 3; k++) p.night(); });
  pg.act.go('Sky'); pg.act.view(1);
  const lit = where(pg);
  cardOf(pg).go();
  check('a lit unit shown from the sky, and put down: the one opened is the path again', lit === 'Main 1 g1 unit 1' && where(pg) === 'Main 1 g1 unit 5' && ph.rec(1).held === SCHOOL, lit + ', ' + where(pg) + ' ' + ph.rec(1).held);
}
/* …set aside by the error screen with the rest of the record, it is there again when that comes back */
{
  let [ph, pg] = opened();
  pg.crash(true);
  check('(set aside)', where(pg) === 'Welcome 1' && ph.keys() === ',-aside' && !ph.rec(1).held, where(pg));
  ph.build = 'two';
  pg = pg.again();
  check('the unit opened comes back with the record that was set aside', where(pg) === 'Main 1 g1 unit 5' && ph.rec(1).held === SCHOOL && nights(ph, 1) === 'g1 1', where(pg));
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
  /* …kept by its old name yet, and put away in another copy: one that had read it does not take the new name for news
     */
  {
    const [p, first] = opened(), anew = { lessons: named('Mbo\'ehao'), renamed: { [SCHOOL]: "g1:Mbo'ehao" } };
    const mine = first.again(anew), other = open(p, anew), had2 = p.rec(1).held;
    cardOf(other).home();
    mine.night('g1u05n1');
    check('one renamed, and put away in another copy, is not put back by the one that had read it by its old name', had2 === SCHOOL && !('held' in p.rec(1)) && nights(p, 1) === 'g1 2', had2 + ' ' + p.rec(1).held + ' ' + nights(p, 1));
  }
  /* …nor one this copy cannot play for once: the pictures' file beside it is from before the unit's were drawn */
  const undrawn = (w) => { w.__tpGrades.g1.units[4].nights.forEach((n) => n.words.forEach((x) => { delete w.__tpPics[x.pic || x.gn]; })); };
  [ph, pg] = opened();
  const slow = pg.again({ lessons: undrawn });
  check('a unit whose pictures did not come: the child\'s own path', where(slow) === 'Main 1 g1' && !slow.C.unit('g1', 5).ready && slow.view().step.id === 'g1u01n2', where(slow));
  slow.night(); slow.act.go('Grownups'); slow.act.save({ voice: false });
  check('…with the unit still opened the next time', ph.rec(1).held === SCHOOL && where(slow.again()) === 'Main 1 g1 unit 5' && nights(ph, 1) === 'g1 2', ph.rec(1).held + ' ' + nights(ph, 1));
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
  const news = (pg) => { const c = cardOf(pg); return c.on && !c.back ? c.line : ''; }, OWN = 'Tu grado es 3.º grado.';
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
  check('one who goes to a lower grade by themselves is told only which is theirs', news(pg) === OWN && ph.rec(1).sent === false, news(pg));
  pg = pg.again();
  check('…the next time either', where(pg) === 'Main 1 g1' && news(pg) === OWN, news(pg));
  /* a record from before that was kept: by what was played */
  const strip = (h) => { const r = h.rec(1); delete r.sent; h.kept[KEY] = JSON.stringify(r); };
  [ph, pg] = first((p) => cardOf(p).go());
  pg.close(); strip(ph);
  pg = open(ph);
  check('a record from before that was kept: sent there, since all their grade had was played', news(pg) === '¡Hay noches nuevas en 3.º grado!', news(pg));
  const ph2 = phoneOf(), two = open(ph2);
  start(two, 'g3', 'L1'); two.night(); two.act.grade('g1'); two.close(); strip(ph2);
  check('…or by themselves, since there was more of it to play', news(open(ph2)) === OWN && ph2.rec(1).grade === 'g1', news(open(ph2)));
  /* (a night of a later unit played, and none of the first: from a unit a grown-up opened) */
  const ph3 = phoneOf(), later = open(ph3);
  start(later, 'g3', 'L1'); later.act.go('Grownups'); later.act.openUnit(2); later.night(); later.act.view(null); later.act.grade('g1'); later.close(); strip(ph3);
  check('…also when what they played of it was of a later unit', nights(ph3, 1) === 'g3 1' && news(open(ph3)) === OWN, nights(ph3, 1) + ' ' + news(open(ph3)));
  /* …and what a copy makes of such a record is not written over what another one keeps since: they went there again by
     themselves */
  [ph, pg] = first((p) => cardOf(p).go());
  pg.close(); strip(ph);
  pg = open(ph);
  const b = open(ph);
  b.act.grade('g3'); b.act.grade('g2');
  check('(by themselves, in another copy)', ph.rec(1).sent === false && pg.st().sent === 'g2', ph.rec(1).sent + ' ' + pg.st().sent);
  pg.night();
  check('…and what this copy took a record from before for is not written over what another has kept', ph.rec(1).sent === false && news(open(ph)) === OWN, ph.rec(1).sent + ' ' + news(open(ph)));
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
  const talks = (runs, voice, adding) => {
    const ph = three(), pg = open(ph), w = pg.w, said = [], later = [], S = w.tpSound;
    if (voice === false) { pg.act.play('jagua'); pg.act.go('Grownups'); pg.act.save({ voice: false }); pg.act.go('Players'); }
    if (adding) { pg.act.play('jagua'); pg.act.go('Grownups'); pg.act.add(); }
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
  t = talks(false);
  t = talks('after');
  check('while a child is being added nobody is asked who plays', talks(true, true, true).said.length === 0, talks(true, true, true).said);
  /* (chosen before the sound runs) */
  const pg = open(three()), later = {}, said = [];
  let id = 0, runs = false;
  Object.assign(pg.w.tpSound, { on: () => runs, unlock() {}, has: () => true, play: (k) => { said.push(k); return true; }, stop() {}, over: () => -1 });
  Object.assign(pg.w, { setTimeout: (f) => { later[++id] = f; return id; }, clearTimeout: (k) => { delete later[k]; } });
  const b = pg.mount('Players');
  b.v(); b.c.componentDidMount();
  const waits = Object.keys(later).length;
  b.c.componentWillUnmount();
  runs = true;
  Object.keys(later).forEach((k) => later[k]());
  check('a child who has chosen before the sound runs is asked nothing on their path', waits === 1 && !said.length, waits + ' ' + said);
  t = talks(true, false);
  check('with the voice off he says nothing, and does not offer it', t.said.length === 0 && !/escuchar/.test(t.b.v().him.aria) && /escuchar la pregunta/.test(talks(true).b.v().him.aria), t.b.v().him.aria);
}
{
  const ph = three(), pg = open(ph);
  pg.act.play('guyra'); pg.act.go('Grownups');
  const g = pg.mount('Grownups'), who = () => g.v().who;
  let w = who();
  check('«QUIÉN JUEGA» has a row for each child, named by its animal alone: what it says is read as it stands', w.rows.map((r) => r.aria + ': ' + r.title + ', ' + r.line + (r.on ? ', plays' : '')).join(' | ')
    === 'El perro: 1.º grado, 9 estrellas | El pájaro: Preescolar, 6 estrellas, plays | El mono: 2.º grado, 3 estrellas'
    && w.rows.every((r) => r.drawn && r.canQuit && !r.hasMore) && w.canAdd && /La lengua de casa y la voz son las mismas en todos los caminos/.test(w.note), w.rows.map((r) => [r.aria, r.title, r.line]));
  check('…«Empezar de cero» only for the one who plays', w.rows.map((r) => r.canZero).join() === 'false,true,false', w.rows.map((r) => r.canZero));
  const text = ph.text();
  w.rows[0].quit({});
  w = who();
  check('«Quitar» asks once more, and says what is lost', w.rows[0].asked && w.ask.text === '¿Quitar el camino del perro?' && w.ask.lost === 'Se borra todo lo que jugó (1.º grado, 9 estrellas) y no se puede recuperar.' && w.ask.yesEs === 'Sí, quitar' && ph.text() === text, question(w));
  w.ask.no();
  check('…«No, dejarlo como está» changes nothing, and says so in the question\'s place', !question(who()) && told(who()) === '1 status: Quedó como estaba.' && ph.text() === text && ph.list().split(',').length === 3, told(who()));
  who().rows[2].zero({});
  w = who();
  check('«Empezar de cero» asks too', question(w) === '¿Empezar de cero el camino del pájaro? Se borra todo lo que jugó (Preescolar, 6 estrellas) y no se puede recuperar.' && w.ask.yesEs === 'Sí, empezar de cero' && !told(w), question(w));
  let kept = 0;
  w.ask.key({ key: 'a', preventDefault() { kept++; } });
  check('…a key that is not Escape is no answer', !!question(who()) && kept === 0, kept);
  w.ask.key({ key: 'Escape', preventDefault() { kept++; } });
  check('…and Escape is «No»', !question(who()) && told(who()) === '2 status: Quedó como estaba.' && ph.text() === text && kept === 1, told(who()));
  /* (away and back: what was said is said no more) */
  who().rows[0].quit({}); who().ask.no();
  /* the second tap of a double tap is no answer, and does not open the question again either */
  g.c.props = { app: pg.view(), act: pg.app.act };
  now += 5000;
  g.c.renderVals().who.rows[3].quit({}); pg.settle();
  g.c.renderVals().who.ask.yes(); pg.settle();
  check('a double tap on «Quitar» does not answer the question', ph.list().split(',').length === 3 && ph.text() === text && g.c.renderVals().who.rows[2].asked, ph.list());
  /* nor is a slower one for what came under the finger (at the lower end of the window the question comes up, and the
     next row, or the button that adds a child, with it) */
  const askedOf = () => g.c.renderVals().who.rows.filter((r) => r.asked).map((r) => r.aria).join() + ', ' + where(pg);
  const slow = (after, tap) => { now += after; tap(g.c.renderVals().who); pg.settle(); return askedOf(); };
  const taps = [slow(600, (w) => w.rows[0].quit({})), slow(200, (w) => w.rows[1].zero({})), slow(100, (w) => w.add()), slow(200, (w) => w.rows[0].quit({})),
    /* (the phone's clock put back meanwhile leaves no button dead) */
    slow(-3600000, (w) => w.rows[1].quit({})), slow(3600000, (w) => w.rows[2].quit({}))];
  check('…nor does a slower second tap open another child\'s, or lead to a new one: a second later each does', taps.map((x) => x.replace(', Grownups 2 pre', '')).join() === 'El mono,El mono,El mono,El perro,El pájaro,El mono', taps.join(' | '));
  now += 1000;
  g.c.renderVals().who.ask.yes(); pg.settle();
  check('…a tap after it does, and in the place of the row it says what was done, and who plays', ph.list() === '1 jagua,2 guyra' && told(who()) === '2 status: Ya no está el camino del mono. Sigue jugando el pájaro.', told(who()));
  g.v().who.rows[1].zero({}); g.v().who.ask.yes();
  check('…and «Sí, empezar de cero» starts the child over', where(pg) === 'Grade 2' && nights(ph, 2) === '', where(pg));
  pg.act.go('Players'); pg.act.play('jagua');
  add(pg, 'vaka');
  pg.act.back(); pg.act.play('jagua'); pg.act.go('Grownups');
  const rows = pg.board('Grownups').who.rows;
  check('a child who has not started: said so, and taken away with nothing lost', rows[2].title === 'Todavía no empezó' && !rows[2].hasLine && !rows[2].canZero && rows[2].canQuit && rows[2].aria === 'La vaca', [rows[2].aria, rows[2].title]);
  const h = pg.mount('Grownups');
  h.v().who.rows[2].quit({});
  check('…as the question says', question(h.v().who) === '¿Quitar el camino de la vaca? Todavía no jugó nada.', question(h.v().who));
}
/* an animal is picked by a tap that comes a second after its question, or later: a slow second tap on what brought the
   question (a picture in the list, «Agregar», the animal just picked) lands on an animal, and is not for it */
{
  const ph = three(), pg = open(ph), list = ph.list();
  pg.act.play('guyra'); pg.act.go('Grownups');
  let b = null;
  const draw = () => { b.c.props = { app: pg.view(), act: pg.app.act }; return b.c.renderVals(); };
  /* the board as it comes up, and then a tap on an animal so long after (or before: the phone's clock put back) */
  const comes = (name) => { const rows = pg.board('Grownups').who; (name ? rows.rows.filter((r) => r.aria === name)[0].turn : rows.add)({}); b = pg.mount('Players'); draw(); b.c.componentDidMount(); return b.c.renderVals().head.title; };
  const tap = (after, name) => { now += after; draw().animals.list.filter((x) => x.aria === name)[0].pick(); pg.settle(); if (pg.st().screen === 'Players') { draw(); b.c.componentDidUpdate(); } return pg.st().screen === 'Players' ? asks(pg) : pg.st().screen + ' ' + ph.list(); };
  const other = comes('El mono'), first = [tap(450, 'El sapo'), tap(540, 'El sapo'), tap(20, 'El sapo')];
  check('another animal for a child: not by the second tap on their picture, a second later it is', /mono/.test(other) && first[0] === first[1] && !/Grownups/.test(first[0]) && first[2] === 'Grownups ' + list.replace("ka'i", 'kururu'), [other, first]);
  comes();
  const added = [tap(450, 'El gato'), tap(-3600000, 'El gato')];
  check('a new child\'s: not by the second tap on «Agregar», a second later it is; a clock put back leaves no animal dead', added[0] === 'new 6' && /^Grade .*,4 mbarakaja$/.test(added[1]), added);
  const one = open(phoneOf());
  start(one, 'g1', 'L2'); one.night(); one.act.go('Grownups'); one.board('Grownups').who.add();
  b = one.mount('Players');
  const see = () => { b.c.props = { app: one.view(), act: one.app.act }; return b.c.renderVals(); };
  see(); b.c.componentDidMount();
  const pick = (after, name) => { now += after; see().animals.list.filter((x) => x.aria === name)[0].pick(); one.settle(); if (one.st().screen === 'Players') { see(); b.c.componentDidUpdate(); } return asks(one); };
  const two = [pick(1100, 'El gato'), pick(600, 'El perro'), pick(500, 'El perro')];
  check('the animal of who plays already: a second tap on it is no answer to the question after it', two.join() === 'new 8,new 8,Grade', two);
}
/* the grade in a row is the one in play, also while a unit of another one is on the path, to play again */
{
  const pg = open(family([['jagua', 'g1', 4], ['guyra', 'pre', 1]]));
  pg.act.play('jagua'); pg.act.go('Sky'); pg.act.grade('g2'); pg.act.go('Sky'); pg.act.view(1, 'g1');
  const shown = where(pg);
  pg.act.go('Grownups');
  check('a unit of another grade played again: the row says the grade in play', shown === 'Main 1 g1 unit 1' && pg.board('Grownups').who.rows[0].title === '2.º grado', shown + ', ' + pg.board('Grownups').who.rows[0].title);
}
/* a voice file that fails, or comes after all, changes what the open screen says of it: it is drawn again, by the App
   that is there */
{
  const pg = open(phoneOf());
  check('the App is drawn again when a voice file is lost, or there after all', pg.drawn(() => pg.on.tplost()) === 1);
  pg.app.componentWillUnmount();
  check('…and one that is gone listens to nothing', !pg.on.tplost && !pg.on.storage && !pg.on.popstate, Object.keys(pg.on));
}
/* what the error screen set aside of a child is said in their row, and in both questions: it goes too */
{
  const ph = three(), pg = open(ph), row = (i) => pg.board('Grownups').who.rows[i];
  pg.act.play('guyra'); pg.crash(true); pg.act.play('guyra');
  pg.act.go('Grownups');
  check('a child whose games were set aside has not «todavía no empezó»: the row says what is there, and until when', row(1).title === 'Empieza otra vez' && !row(1).hasLine && row(1).more === 'Guardado aparte: Preescolar, 6 estrellas. Vuelve cuando la app se actualice.'
    && row(1).canQuit && row(1).canZero && !row(0).hasMore, [row(1).title, row(1).more]);
  const g = pg.mount('Grownups');
  g.v().who.rows[1].quit({});
  check('…«Quitar» says that it goes too', question(g.v().who) === '¿Quitar el camino del pájaro? Se borra lo que está guardado aparte (Preescolar, 6 estrellas) y no se puede recuperar.', question(g.v().who));
  g.v().who.ask.no(); g.v().who.rows[1].zero({});
  check('…and so does «Empezar de cero»', question(g.v().who) === '¿Empezar de cero el camino del pájaro? Se borra lo que está guardado aparte (Preescolar, 6 estrellas) y no se puede recuperar.', question(g.v().who));
  g.v().who.ask.no();
  pg.act.go('Players'); pg.act.play('guyra'); start(pg, 'g1'); pg.night(); pg.act.go('Grownups');
  const h = pg.mount('Grownups');
  h.v().who.rows[1].quit({});
  check('…both, once they have played again', row(1).title === '1.º grado' && row(1).line === '3 estrellas' && row(1).hasMore
    && question(h.v().who) === '¿Quitar el camino del pájaro? Se borra todo lo que jugó (1.º grado, 3 estrellas), y también lo que está guardado aparte (Preescolar, 6 estrellas), y no se puede recuperar.', question(h.v().who));
  /* …by a newer version, in a form this one does not read: neither can be done, and why */
  ph.kept[at(2) + '-aside'] = '{"v":3,"done":["?"]}';
  check('what a newer version set aside: neither is offered, and the row says why', !row(1).canQuit && !row(1).canZero && row(1).title === '1.º grado'
    && row(1).more === 'Lo que está guardado aparte es de una versión más nueva de la app: por ahora no se puede quitar ni empezar de cero.', [row(1).canQuit, row(1).canZero, row(1).more]);
}
/* with one child: the same question, with no animal, once there is something to start over from */
{
  const ph = phoneOf(), pg = open(ph), who = (g) => (g || pg.mount('Grownups')).v().who;
  pg.act.go('Grownups');
  check('with one child who has played nothing there is nothing to start over from', who().on && who().rows.length === 0, who().rows);
  pg.act.go('Grade'); start(pg, 'g1', 'L2'); pg.night(); pg.act.save({ voice: false }); pg.act.go('Grownups');
  const g = pg.mount('Grownups'), r = who(g).rows;
  check('with one child who has played, «Empezar de cero», with no animal to choose and nobody to take away', r.length === 1 && r[0].canZero && !r[0].drawn && !r[0].canQuit && r[0].zeroAria === 'Empezar de cero' && !r[0].hasMore, r);
  r[0].zero({});
  check('…asks the same', question(who(g)) === '¿Empezar de cero? Se borra todo lo que jugó (1.º grado, 3 estrellas) y no se puede recuperar.', question(who(g)));
  const text = ph.text();
  who(g).ask.no();
  check('…«No» leaves all as it was', told(who(g)) === '1 status: Quedó como estaba.' && ph.text() === text && who(g).rows[0].canZero, told(who(g)));
  ph.shut = true;
  who(g).rows[0].zero({}); who(g).ask.yes();
  check('…and says so when it cannot', told(who(g)).indexOf('1 alert: No se pudo') === 0 && ph.text() === text && pg.view().stars === 3, told(who(g)));
  ph.shut = false;
  who(g).rows[0].zero({}); who(g).ask.yes();
  check('…«Sí» starts over, from the first screen, with the voice as the grown-ups left it', where(pg) === 'Welcome 1' && pg.view().stars === 0 && pg.st().voice === false && nights(ph, 1) === '' && ph.keys() === '', where(pg) + ' ' + ph.kept[KEY]);
  check('…also after a reload', open(ph).view().stars === 0, open(ph).view().stars);
  start(pg, 'pre'); pg.night(); pg.crash(true); pg.act.go('Grownups');
  const h = pg.mount('Grownups');
  check('…and what was set aside of the only child is said, and goes with it', who(h).rows.length === 1 && who(h).rows[0].more === 'Guardado aparte: Preescolar, 3 estrellas. Vuelve cuando la app se actualice.', who(h).rows);
  who(h).rows[0].zero({}); who(h).ask.yes();
  check('…', ph.keys() === '' && where(pg) === 'Welcome 1', ph.keys());
}
/* what a removal did is said, and who plays now; whose all of the screen is, by its title */
{
  const ph = three(), pg = open(ph);
  const whose = () => { const w = pg.board('Grownups').whose; return w.on ? w.aria : ''; };
  pg.act.play('guyra'); pg.act.go('Grownups');
  check('with several children the screen says, by its title, whose it is', whose() === 'Juega el pájaro', whose());
  const g = pg.mount('Grownups');
  g.v().who.rows[0].quit({}); g.v().who.ask.yes();
  check('one who does not play taken away: it says who goes on', told(g.v().who) === '0 status: Ya no está el camino del perro. Sigue jugando el pájaro.', told(g.v().who));
  g.v().who.rows.filter((r) => r.on)[0].quit({});
  check('…until something else is asked', !told(g.v().who), told(g.v().who));
  g.v().who.ask.yes();
  check('the one who plays taken away, one left: who plays now', told(g.v().who) === '0 status: Ya no está el camino del pájaro. Ahora juega el mono.' && where(pg) === 'Grownups 1 g2', told(g.v().who));
  check('…and with one child nobody is named by the title', whose() === '', whose());
}
/* a unit is opened for the child who plays, and for no other: the units say for whom */
{
  const ph = three(), pg = open(ph), stays = () => pg.board('Grownups').stays;
  pg.act.play('guyra'); pg.act.go('Grownups');
  check('the units say for whom one stays open', stays().indexOf(' Queda abierta en el camino del pájaro hasta que esté toda jugada, hasta que abras otra, o hasta que mantengas apretado «Volver al camino» en su tarjeta.') === 0, stays());
  pg.act.go('Players'); pg.act.play('jagua'); pg.act.go('Grownups');
  check('…each', stays().indexOf(' Queda abierta en el camino del perro hasta') === 0, stays());
}
/* …and where nothing can be kept, it is not promised for longer than the app is open */
[['a browser that keeps nothing', () => { const ph = phoneOf(); ph.blind = true; return ph; }], ['a record of a newer version', () => phoneOf({ [KEY]: '{"v":3,"done":["?"]}' })]].forEach(([what, phone]) => {
  const pg = open(phone());
  start(pg, 'g1', 'L2'); pg.act.go('Grownups');
  check(what + ': a unit opened is open until the app is closed, and no longer', pg.board('Grownups').stays === ' Queda abierta solo hasta que se cierre la app.', pg.board('Grownups').stays);
});
/* whose the words, the grade and the language of home are: with several children, their animal is by the title, or it
   says that it is for all of them; with one, or beside an engine that tells of none, it is as it was */
{
  const ph = three(), pg = open(ph), whose = (name) => { const w = pg.board(name).whose; return w.on ? w.aria + (w.art ? '' : ', no picture') : ''; };
  pg.act.play('guyra'); pg.act.go('Grownups');
  pg.act.words(2);
  check('whose are the words of a unit', whose('Words') === 'Juega el pájaro' && pg.board('Words').title === 'Palabras de la unidad 2', whose('Words'));
  pg.act.back(); pg.act.go('Words');
  check('…and the words to practise', whose('Words') === 'Juega el pájaro' && pg.board('Words').title === 'Palabras para practicar' && !pg.board('Words').empty, whose('Words'));
  pg.act.back(); pg.act.go('Grade');
  check('…and the grade that is changed', whose('Grade') === 'Juega el pájaro' && pg.board('Grade').whose.wrap === 'normal', whose('Grade'));
  pg.act.back(); pg.act.go('Home');
  check('the language of home says that it is for every path', /\. Vale para todos los caminos de este aparato\.$/.test(pg.board('Home').intro), pg.board('Home').intro);
  pg.act.back(); pg.act.add(); pg.act.pick('kururu', false);
  check('a new child: «¿En qué grado estás?» shows for whom', where(pg).trim() === 'Grade 4' && whose('Grade') === 'Empieza el sapo', where(pg) + ' ' + whose('Grade'));
  pg.act.startGrade('g1'); pg.act.go('Grownups'); pg.act.go('Words');
  check('…who has no word yet', whose('Words') === 'Juega el sapo' && pg.board('Words').empty, whose('Words'));
  const one = open(phoneOf());
  start(one, 'g1', 'L2'); one.night(); one.act.go('Grownups');
  const plain = () => ['Words', 'Grade', 'Grownups'].map((name) => one.board(name).whose.on).join() + ' ' + /Vale para todos/.test(one.board('Home').intro) + ' ' + one.board('Grade').whose.wrap;
  check('with one child nothing says whose it is', plain() === 'false,false,false false nowrap', plain());
}
/* The cards of the board that asks, as high as there is room for; where the rows do not all fit, the last one in sight
   is cut through, whatever the room and however many there are */
{
  const ph = three(), pg = open(ph), m = pg.mount('Players');
  const rows = (room) => { m.v(); m.c.box = { clientHeight: room + 4 }; m.c.grid = { offsetTop: 4 }; m.c.measure(); const v = m.v(), s = v.adding ? v.animals : v.cards, n = Math.ceil((v.adding ? v.animals.list.length / 3 : v.kids.length / 2)), gap = v.adding ? 12 : 14; return { n, gap, h: (parseFloat(s.least) + gap) / n - gap, most: (parseFloat(s.most) + gap) / n - gap }; };
  const seen = (room) => { const r = rows(room), all = r.n * (r.h + r.gap) - r.gap, k = Math.floor(room / (r.h + r.gap)), part = room - k * (r.h + r.gap); return { all: all <= room, k, part: Math.round(part), h: Math.round(r.h), most: r.most }; };
  const bad = [];
  const sweep = (what, least, most) => { for (let room = 120; room <= 700; room++) { const s = seen(room); if (s.h < least || s.h > most || s.most !== most || (!s.all && !(s.part >= 16 && s.part <= 0.9 * s.h) && s.h < most)) bad.push(what + ' ' + room + ': ' + JSON.stringify(s)); } };
  sweep('who plays', 134, 226);
  pg.act.play('guyra'); pg.act.go('Grownups'); pg.act.add();
  sweep('the animals', 76, 146);
  check('the last row of cards in sight is cut through where they do not all fit, whatever the room', !bad.length, bad.length + ' rooms: ' + bad.slice(0, 3).join(' '));
  check('…sideways part of the third row of animals shows', seen(222).k === 2 && seen(222).part >= 16, seen(222));
  check('…and with room for all of them they are as low as they may be, and grow', seen(300).all && seen(300).h === 76, seen(300));
}
/* another animal for a child: their path is the same */
{
  const ph = three(), pg = open(ph), other = open(ph), recs = () => JSON.stringify([1, 2, 3].map((n) => ph.kept[at(n)])), had = recs();
  const players = () => pg.board('Players');
  pg.act.play('guyra'); other.act.play('jagua'); pg.act.go('Grownups');
  pg.board('Grownups').who.rows[0].turn();
  let b = players();
  check('the picture of a child\'s row opens the animals nobody has, for that child', where(pg) === 'Players 2 pre' && b.adding && !b.choosing && b.kicker === 'CAMBIAR EL ANIMAL' && b.head.title === 'Otro animal en lugar del perro'
    && b.head.line === 'Está en 1.º grado y tiene 9 estrellas. ¿Con qué dibujo va a encontrar su camino?' && b.animals.list.length === 6 && !b.animals.list.some((a) => /^El (perro|pájaro|mono)$/.test(a.aria)), [where(pg), b.kicker, b.head]);
  check('…whose way back is the grown-ups\' screen', b.back.aria === 'Volver a Para grandes' && pg.C.up(pg.st()) === 'Grownups', b.back.aria);
  pg.act.back();
  check('…with nothing changed', where(pg) === 'Grownups 2 pre' && ph.list() === "1 jagua,2 guyra,3 ka'i", where(pg));
  pg.board('Grownups').who.rows[0].turn();
  players().animals.list.filter((a) => a.aria === 'El gato')[0].pick();
  check('…one picked, it is theirs, and nothing else has changed', where(pg) === 'Grownups 2 pre' && ph.list() === "1 mbarakaja,2 guyra,3 ka'i" && recs() === had, ph.list());
  ph.tell(); other.night();
  check('…also for a copy that is open on that child', where(other) === 'Main 1 g1' && other.board('Main').who.aria.indexOf('Juega el gato') === 0 && Object.keys(ph.rec(1).checks.g1).length === 1, where(other) + ' ' + ph.kept[KEY]);
  pg.board('Grownups').who.rows[1].turn();
  players().animals.list.filter((a) => a.aria === 'La vaca')[0].pick();
  pg.act.go('Main'); pg.night();
  check('…and for the one who plays, who plays on', pg.board('Main').who.aria.indexOf('Juega la vaca') === 0 && nights(ph, 2) === 'pre 3' && ph.list() === "1 mbarakaja,2 vaka,3 ka'i", ph.list());
  /* on a full phone; one that somebody has got meanwhile; a child taken away meanwhile */
  pg.act.go('Grownups'); pg.board('Grownups').who.rows[1].turn();
  ph.shut = true;
  players().animals.list.filter((a) => a.aria === 'El perro')[0].pick();
  b = players();
  check('it cannot be written: it says so, and the animal is the same', b.cannot && b.why === 'No se pudo cambiar: este navegador no deja guardar el cambio. Liberá espacio en el aparato y probá de nuevo.' && b.kicker === 'CAMBIAR EL ANIMAL' && ph.list() === "1 mbarakaja,2 vaka,3 ka'i", [b.cannot, b.why]);
  ph.shut = false;
  other.act.go('Grownups'); other.board('Grownups').who.rows[0].turn(); other.board('Players').animals.list.filter((a) => a.aria === 'El perro')[0].pick();
  pg.act.pick('jagua', false);
  check('an animal somebody has got meanwhile is not given twice: it is asked again', ph.list() === "1 jagua,2 vaka,3 ka'i" && where(pg) === 'Players 2 pre' && !players().cannot && !players().animals.list.some((a) => a.aria === 'El perro'), ph.list() + ' ' + where(pg));
  other.act.remove("ka'i");
  pg.act.go('Grownups'); pg.board('Grownups').who.rows[0].turn();
  other.act.remove('vaka');
  pg.act.pick('mbarakaja', false);
  check('the one who plays taken away meanwhile: nothing is written, and the app goes on with who is left', ph.keys() === '' && where(pg) === 'Main 1 g1' && nights(ph, 1) === 'g1 3', where(pg) + ' ' + ph.keys() + ' ' + nights(ph, 1));
}
/* from a button of the grown-ups' screen to another screen and back: as far down as it was, and on that button */
{
  const ph = three(), pg = open(ph);
  pg.act.play('guyra'); pg.act.go('Grownups');
  /* the board as drawn, scrolled down; drawn again, what it scrolls to and what it gives the focus to */
  const drawn = (top) => { const g = pg.mount('Grownups'); g.v(); g.c.listEl = { scrollTop: top }; return g; };
  const back = () => { const g = drawn(0), got = []; ['grade', 'home', 'words', 'words 2', 'add', 'turn 2'].forEach((k) => { g.c.els[k] = { focus() { got.push(k); } }; }); g.c.componentDidMount(); return got.join() + ' ' + g.c.listEl.scrollTop; };
  const stop = { preventDefault() {} };
  const away = [['grade', (v) => v.toGrade(stop), 'Grade'], ['home', (v) => v.toHome(stop), 'Home'], ['words', (v) => v.toWords(stop), 'Words'], ['words 2', (v) => v.units[1].words(), 'Words'], ['add', (v) => v.who.add(), 'Players'], ['turn 2', (v) => v.who.rows[2].turn(), 'Players']];
  check('the grown-ups\' screen opened from the path is at its top', back() === ' 0', back());
  away.forEach(([k, go, to], i) => {
    const top = 100 + i;
    go(drawn(top).v());
    const at = pg.st().screen;
    pg.act.back();
    check('back from «' + k + '»: as far down as it was, and on that button', at === to && pg.st().screen === 'Grownups' && back() === k + ' ' + top, at + ' ' + back());
  });
  drawn(321).v().toGrade(stop); pg.act.startGrade('g1');
  check('…also with another grade picked there', where(pg) === 'Grownups 2 g1' && back() === 'grade 321', where(pg) + ' ' + back());
  drawn(77).v().who.rows[2].turn(); pg.act.pick('vaka', false);
  check('…and another animal', where(pg) === 'Grownups 2 g1' && back() === 'turn 2 77', back());
  pg.act.go('Main'); pg.act.go('Grownups');
  check('…and opened from the path again it is at its top', back() === ' 0', back());
  /* the path's chip («Voz apagada», «No se guarda lo jugado») leads to what it says: that part at the top of the list,
     and the focus on the voice's switch, or on the part's title; the icon beside it leads to the top. From there to
     another screen and back, as from any button; by the path again, nothing of it is left */
  const PARTS = { voice: 640, kept: 910 };
  const part = () => {
    const g = pg.mount('Grownups'), got = []; g.v(); g.c.listEl = { scrollTop: 0, offsetTop: 40 };
    Object.keys(PARTS).forEach((k) => { g.c.els[k] = { focus() { got.push(k); }, closest: (q) => (q === 'section' ? { offsetTop: PARTS[k] } : null) }; });
    g.c.componentDidMount();
    return got.join() + ' ' + g.c.listEl.scrollTop;
  };
  const sign = (by, what) => { pg.act.go('Main'); pg.act.save({ voice: what !== 'voice' }); const m = pg.mount('Main'); m.v(); m.c.through(by); return pg.st().screen + ' ' + part(); };
  check('the chip «Voz apagada» opens the grown-ups\' screen at the voice\'s switch', sign('chip', 'voice') === 'Grownups voice 600', sign('chip', 'voice'));
  check('…the icon beside it at its top', sign('icon', 'voice') === 'Grownups  0', sign('icon', 'voice'));
  check('…and the chip, with the voice on, where it says what is kept', sign('chip', '') === 'Grownups kept 870', sign('chip', ''));
  drawn(55).v().toGrade(stop); pg.act.back();
  check('…from there to the grades and back: on that button', back() === 'grade 55' && part() === ' 0', [back(), part()]);
  sign('chip', 'voice'); pg.act.go('Main'); pg.act.go('Grownups');
  check('…and from the path by another way it is at its top', part() === ' 0', part());
  pg.act.save({ voice: true });
}
/* the text about a mistake that can be copied names the grade and the unit of the child who plays: once that child is
   taken away and the screen stays, on the one who is left, it is another text, and nothing says that it was copied */
{
  const pg = open(family([['jagua', 'g1', 3], ['guyra', 'pre', 2]]));
  pg.act.play('guyra'); pg.act.go('Grownups');
  const g = pg.mount('Grownups'), note = () => g.v().note, grade = (n) => (/\nGrado: (.*?)\.(?: En el camino|\n)/.exec(n.text) || [])[1];
  note().copy();
  const had = note();
  check('what became of the copy is said under the text copied', had.shown && had.said && grade(had) === 'Preescolar', [had.shown, had.said, grade(had)]);
  g.v().who.rows[1].quit({}); g.v().who.ask.yes();
  const left = note();
  check('…and not under another child\'s, once that one is taken away', where(pg) === 'Grownups 1 g1' && grade(left) === '1.º grado' && !left.shown && left.said === '', [where(pg), grade(left), left.shown, left.said]);
  note().copy();
  check('…until it is copied too', note().shown && !!note().said, note().said);
}

console.log(checked + ' things checked with several children on a phone and with the unit opened');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

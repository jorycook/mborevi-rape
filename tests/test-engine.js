process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = global.document || { addEventListener() {} }; global.navigator = global.navigator || {};
/* a device's storage, in memory (the progress kept by name is checked below; the site key is set only there) */
const STORE = {};
window.localStorage = { getItem: (k) => (Object.prototype.hasOwnProperty.call(STORE, k) ? STORE[k] : null), setItem: (k, v) => { STORE[k] = String(v); }, removeItem: (k) => { delete STORE[k]; } };
require('../project/tp-sound.js'); /* its index of the voice clips (window.__tpVoiced) */
require('../project/tp-course.js');
require('../project/tp-grades.js');
require('../project/tp-pics.js');
require('../project/tp-sky.js'); /* the figures, which light a star per unit */
const C = window.tpCourse;
console.log('grades', C.ORDER().join(','));
console.log(C.grades().map(g => g.code + ':' + g.units + 'u/' + g.written + 'w').join(' '));
const st = C.fresh(); st.grade = 'g1'; st.track = 'L1';
let v = C.view(st);
console.log('step', v.step.id, v.games.map(g => g.key).join(','), 'path stops', v.path.stops.map(x => x.role + ':' + (x.s ? x.s.id : '-')).join(' '));
// missing pics
const missing = new Set();
C.ORDER().forEach(g => C.sessions(g).forEach(s => (s.data.words || []).forEach(w => { if (!window.__tpPics[w.pic]) missing.add(w.pic + ' (' + w.gn + ')'); })));
console.log('missing pics:', [...missing].join(', ') || 'none');
// play through g1 with handlers
let state = Object.assign(C.fresh(), { grade: 'g1', track: 'L2', screen: 'Main' });
const H = C.handlers(() => state, (fn) => { state = Object.assign({}, state, fn(state)); });
for (let i = 0; i < 40; i++) {
  const nx = C.next(state, 'g1'); if (!nx) break;
  if (nx.kind === 'check') { state.cur = nx.id; H.checked(4, 5); }
  else { state.cur = nx.id; C.gamesFor(nx, state.track).forEach(k => H.finish(k)); }
}
console.log('after play:', 'stars', C.stars(state), 'progress', JSON.stringify(C.progress(state, 'g1')).slice(0, 160), 'learned', C.learned(state).length);
// games per track
['L1','L2','BI'].forEach(t => console.log(t, C.sessions('g1').filter(s=>s.kind==='night').map(s => C.gamesFor(s, t).join('+')).join(' | ')));
console.log('pre', C.sessions('pre').filter(s=>s.kind==='night').map(s => C.gamesFor(s, 'L2').join('+')).join(' | '));
// letters / normalization check of g̃
const t = 'Tereg̃uahẽ porãite'; console.log([...t].map(c => c.codePointAt(0).toString(16)).join(' '));
console.log(C.letters("mbo'ehára").join('·'), C.letters('Tereg̃uahẽ').join('·'));

/* ---------- checks: each failing one is listed, and the run fails ---------- */
const fs = require('fs');
const problems = [];
const ORAL_TRACKS = ['L1', 'L2', 'BI'];
const nights = [].concat(...C.ORDER().map((g) => C.sessions(g))).filter((s) => s.kind === 'night' && s.ready);

/* the index of the voice clips is the one the sound files hold (tools/audio/voiced.js writes it) */
try { require('child_process').execFileSync(process.execPath, ['tools/audio/voiced.js', '--check'], { stdio: 'pipe' }); }
catch (e) { problems.push(String(e.stderr || e.message).trim()); }

/* a key in the sound files of two grades is one clip in both (the listening page, voces/clips.json, has one entry per
   key, which a listener approves for every grade), and every clip the app plays is on that page as it plays (status
   «app», the same MP3): what a listener approves is what the child hears */
{
  const LINE = /^ {2}c\[(".*?")\] = \{ b: "(.*)", ms: \d+, kind: "\w+" \};$/gm;
  const inFiles = {};
  fs.readdirSync('project').filter((f) => /^tp-sound-.+\.js$/.test(f)).forEach((f) => {
    for (const m of fs.readFileSync('project/' + f, 'utf8').matchAll(LINE)) { const k = JSON.parse(m[1]); (inFiles[k] = inFiles[k] || []).push([f, m[2]]); }
  });
  const onPage = {};
  JSON.parse(fs.readFileSync('voces/clips.json', 'utf8')).forEach((c) => { if (c.status === 'app') onPage[c.key] = c.b64; });
  Object.keys(inFiles).forEach((k) => {
    const list = inFiles[k];
    if (new Set(list.map((x) => x[1])).size > 1) problems.push('«' + k + '» is a different clip in ' + list.map((x) => x[0]).join(' and ') + ': the listening page has one per key (tools/audio/swap_clips.py makes them one)');
    list.forEach(([f, b]) => { if (onPage[k] !== b) problems.push('«' + k + '» of ' + f + (onPage[k] ? ' is not the clip' : ' is not') + ' on the listening page (voces/clips.json)'); });
  });
  if (!Object.keys(inFiles).length) problems.push('no clip found in project/tp-sound-*.js');
}

/* the words of the nights played by ear that have no voice yet: tests/unvoiced.json lists them, so that a new unit
   cannot add a silent word unnoticed (node tests/test-engine.js --write updates the list once clips are approved) */
const silent = {};
nights.filter((s) => ORAL_TRACKS.some((t) => C.isOral(s, t))).forEach((s) => {
  const miss = (s.data.words || []).filter((w) => !C.voiced(w)).map((w) => w.gn);
  if (miss.length) silent[C.keptName(s)] = miss;
});
const LIST = 'tests/unvoiced.json';
if (process.argv.includes('--write')) fs.writeFileSync(LIST, JSON.stringify(silent, null, 1) + '\n');
const listed = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, 'utf8')) : {};
/* compared whatever the order of the lessons (a unit moved within its grade changes the order, not the words) */
const canon = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
if (canon(listed) !== canon(silent)) problems.push('the words of oral nights with no voice are not the ones in ' + LIST + ' (a new silent word, or a clip approved: then run with --write): ' + JSON.stringify(silent).slice(0, 300));
console.log('oral words with no voice yet:', Object.values(silent).reduce((n, l) => n + l.length, 0));

/* the rotation */
/* the games each night had before, under the name the night has now (window.__tpRenamed) */
const v1 = {};
Object.entries(JSON.parse(fs.readFileSync('tests/games-v1.json', 'utf8'))).forEach(([name, games]) => {
  const s = C.keptStep(name, 'night');
  if (s === undefined) problems.push('tests/games-v1.json: «' + name + '» is no night of the app, nor a renamed one');
  if (s) v1[C.keptName(s)] = games;
});
nights.forEach((s) => {
  const name = C.keptName(s);
  const n = s.data;
  ['L1', 'L2', 'BI'].forEach((t) => {
    const now = C.gamesFor(s, t);
    const where = name + ' ' + t;
    if (new Set(now).size !== now.length) problems.push(where + ': the same game twice: ' + now.join('+'));
    const heard = C.heard(n.words || []);
    const listening = (g) => g === 'pick' || g === 'yesno' || (g === 'catch' && C.isOral(s, t));
    if (heard < 2 && now.some(listening)) problems.push(where + ': a listening game with fewer than 2 words that can be heard: ' + now.join('+'));
    const buildable = (n.words || []).filter((w) => w.syl && w.syl.length > 1).length;
    if (buildable < 2 && now.includes('build')) problems.push(where + ': build with fewer than 2 words to build');
    if (t === 'L1' && !n.games && n.say && n.say.length && !now.includes('say')) problems.push(where + ': L1 does not say the night\'s lines');
    /* progress made under the earlier rotation: a game played keeps its place, and a night played through stays done */
    const old = (v1[name] || {})[t] || [];
    old.slice(1).forEach((x) => {
      const had = { meet: 1 }; had[x] = 1;
      const left = C.gamesFor(s, t, had).filter((k) => !had[k]);
      if (left.length !== 1) problems.push(where + ': with meet and ' + x + ' played, ' + left.length + ' games left (' + C.gamesFor(s, t, had).join('+') + ')');
    });
    if (old.length) {
      const had = {}; old.forEach((k) => { had[k] = 1; });
      const st = { track: t, done: {} }; st.done[s.id] = had;
      if (!C.complete(st, s)) problems.push(where + ': a night played through under the earlier rotation is no longer done');
    }
  });
});
/* a night kept as played whole (ok) stays so, whatever its games are now: it may have been played with others */
{
  const st = (s, track) => ({ track, done: { [s.id]: { meet: 1, ok: 1 } } });
  const open = nights.filter((s) => ORAL_TRACKS.some((t) => !C.complete(st(s, t), s)));
  if (open.length) {
    problems.push(open.length + ' nights played whole are to be played again once their games are others, ' +
      open[0].id + ' one of them');
  }
}
C.ORDER().forEach((g) => ['L1', 'L2', 'BI'].forEach((t) => {
  let run = 1, prev = '';
  C.sessions(g).filter((s) => s.kind === 'night' && s.ready).forEach((s) => {
    if (s.data.games) { prev = ''; run = 1; return; }
    const key = C.gamesFor(s, t).slice(1).join('+');
    run = key === prev ? run + 1 : 1;
    prev = key;
    if (run > 2) problems.push(g + ' ' + t + ': three nights in a row play ' + key + ' (up to ' + s.id + ')');
  });
}));

/* a new game at every play (the site), the same one when a test or a screenshot asks */
const saltWas = window.__tpSalt;
delete window.__tpSalt;
if (C.salt({}) !== '') problems.push('a board on its own (no act) gets a salt');
if (C.salt({ act: {} }) === C.salt({ act: {} })) problems.push('two plays get the same salt');
window.__tpSalt = saltWas;

/* the other pictures of a round: never two that look alike; tonight's words first. The pictures that look alike are
   written here too, so that a group taken out of C.LOOKALIKE (project/tp-course.js) is caught: a group may be added
   there (and then here), never dropped */
const ALIKE = [['maitei', 'jajotopáta'], ['jasy', 'pyhare'], ['pyhare', 'pytũ', 'eichu', 'nandupysa', 'mborevirape'],
  ['kuarahy', "ko'ẽ", "ka'aru"], ['sy', "mbo'ehára"], ['ru', 'ramói'], ['jaha', 'mborevi'], ['jaha', "mbo'ehao"], ['ikatu-y', 'kamby'],
  ['yvyra', "ka'aguy"], ['mitã', 'porandu'], ['mitã', 'tereguahẽ'], ['mitã', 'aguyje'], ['mitã', 'jajotopáta'], ['mitã', 'poteĩ-ary'],
  ['mitã', "mbo'esyry-1"], ["mbo'ehao", "mbo'esyry-1"], ['n6', 'poteĩ-ary'],
  ['mitã', 'maitei'], ['mitã', "neko'ẽ"], ['mitã', "ndeka'aru"], ['mitã', 'tandepyhare'], ['mitã', 'ikatu-ike'], ['mitã', 'irũ'],
  ["neko'ẽ", "ko'ẽ", 'kuarahy'], ["ndeka'aru", "ka'aru", 'kuarahy'], ['tandepyhare', 'pyhare', 'jasy'], ["neko'ẽ", 'tupa'], ['tandepyhare', 'tupa'],
  ["ndeka'aru", 'maitei'], ["ndeka'aru", 'jajotopáta'], ['jajotopáta', "mbo'esyry-1"], ['jajotopáta', 'jaha'], ["mbo'esyry-1", 'jaha'],
  ['porandu', 'nde-réra'], ['porandu', 'jajotopáta'], ['irũ', 'tereguahẽ'], ["mbo'ehao", 'poyvi'], ['óga', 'tapỹi'], ['c-hovy', 'y'],
  ['apáy', "neko'ẽ"], ['apáy', "araka'e", "ko'ág̃a"], ['ake', 'tandepyhare'], ["chevare'a", "ivare'a"], ["ikane'õ", 'ake'],
  ['ñandu guasu', 'iñakã'], ['ñandu guasu', 'ijajúra'], ['ñandu guasu', 'ipepo'], ['ñandu guasu', 'huguái'], ['ñandu guasu', 'hetyma'], ['ñandu guasu', 'ipy']];
ALIKE.forEach((grp) => grp.forEach((a) => grp.forEach((b) => {
  if (a < b && !C.LOOKALIKE.some((g) => g.indexOf(a) >= 0 && g.indexOf(b) >= 0)) problems.push('C.LOOKALIKE no longer keeps «' + a + '» and «' + b + '» apart');
})));
const GROUPS = ALIKE.concat(C.LOOKALIKE);
/* a scene (obj@rel@ref) looks like each of the two pictures it is made of, written here too */
const parts = (k) => { const m = /^(.+)@([a-z]+)@(.+)$/.exec(k); return m ? [m[1], m[3]] : []; };
const sceneAlike = (a, b) => parts(a).indexOf(b) >= 0 || parts(b).indexOf(a) >= 0;
Object.keys(window.__tpPics).filter((k) => parts(k).length).forEach((k) => parts(k).forEach((p) => { if (!C.alike(k, p)) problems.push('the scene ' + k + ' is not kept from ' + p + ', which it shows'); }));
/* a contrast a lesson teaches is never kept apart: the open and the closed door, the water and asking leave to drink,
   eating and asking leave to eat, one thing placed two ways, the light and the television on and off, two feelings, two
   parts of the rhea, the question words that begin alike */
[["eipe'a", 'okẽ'], ['y', 'ikatu-y'], ['karu', 'ikatu-karu'], ['ikatu-y', 'ikatu-karu'], ['jagua@near@mborevi', 'jagua@far@mborevi'], ['aranduka@on@apyka', 'mbarakaja@under@apyka'],
  ['tesape-on', 'tesape-off'], ["ta'ãngambyry-on", "ta'ãngambyry-off"], ["ikane'õ", "ivare'a"], ['okyhyje', 'oñembyasy'], ["ovy'a", 'ipochy'],
  ['iñakã', 'ijajúra'], ['ipepo', 'huguái'], ['hetyma', 'ipy'], ["mba'érepa", "mba'éicha"]].forEach(([a, b]) => {
  if (C.alike(a, b) || GROUPS.some((g) => g.indexOf(a) >= 0 && g.indexOf(b) >= 0)) problems.push('«' + a + '» and «' + b + '», a contrast a lesson teaches, are kept apart as look-alikes');
});
/* a request for permission is shown beside the same thing wished, which the lesson teaches apart from it, in the
   games where the child picks a picture (opts.contrast), once the wish has been met: tonight, on an earlier night of
   the unit or in an earlier unit. The pairs are written here too, so that one taken out of C.CONTRAST is caught; a
   wish is never given its request in turn (beside «Hay'use», the raised hand with a glass would be right too) */
const CONTRAST = [['ikatu-y', 'y'], ['ikatu-karu', 'karu'], ['ikatu-ike', 'okẽ'], ['ikatu-guapy', 'apyka'], ['ikatu-hecha', 'resa'],
  ['ikatu-nembosarai', 'pelota'], ['ikatu-haiha', 'haiha']];
CONTRAST.forEach(([ask, wish]) => { if ((C.CONTRAST || {})[ask] !== wish) problems.push('C.CONTRAST no longer shows «' + wish + '» beside «' + ask + '»'); });
/* a thing that turns on and off (3.º grado unit 1: «Emyendy tesape», «Embogue tesape») is asked about with both its
   pictures there, whichever of the two is asked: what to do is the word to know, so these pairs go both ways; so do
   the legends' (unit 5): the only face, or the only bird, among the pictures would be found without knowing which */
const BOTH = [['tesape-on', 'tesape-off'], ["ta'ãngambyry-on", "ta'ãngambyry-off"], ["ikane'õ", "ivare'a"], ['okyhyje', 'oñembyasy'], ["ovy'a", 'ipochy'],
  ['iñakã', 'ijajúra'], ['ipepo', 'huguái'], ['hetyma', 'ipy'], ["mba'érepa", "mba'éicha"]];
BOTH.forEach(([a, b]) => { if ((C.CONTRAST || {})[a] !== b || C.CONTRAST[b] !== a) problems.push('C.CONTRAST does not show «' + a + '» and «' + b + '» each beside the other'); });
Object.keys(C.CONTRAST || {}).forEach((k) => {
  if (C.CONTRAST[C.CONTRAST[k]] && !BOTH.some((q) => q.indexOf(k) >= 0)) problems.push('C.CONTRAST gives the wish «' + C.CONTRAST[k] + '» its request in turn');
});
/* what else shows the thing asked: the word by its picture, then the pictures that are never a wrong answer to it
   (C.SHOWS; written here too, so that none is dropped). One way: the star stays a fair wrong picture for «pyhare» */
const SHOWS = { mbyja: ['pyhare', 'pytũ', 'eichu', 'nandupysa', 'mborevirape', 'tandepyhare', 'ake', 'akaru-pyhare', 'n1', 'n2', 'n3', 'n4', 'n5'], arai: ['ama'], 'óga': ["mbo'ehao"],
  maitei: ['porandu'], porandu: ['maitei'], guyra: ['ryguasu', 'ype', "urukure'a", 'ñandu guasu'], mbujape: ['ikatu-karu'], 'ñu': ['og̃uahẽ', 'ysyry'],
  'jagua@near@mborevi': ['jagua@beside@tupa'], 'jagua@far@mborevi': ['jagua@beside@tupa'], 'mitã@near@mborevi': ['jagua@near@mborevi'],
  po: ['iporã'], 'mitã': ['akã'], 'irũ': ['porandu'], mborevi: ['réra'], sy: ['tereguahẽ'], 'okẽ': ['tereguahẽ', 'ikatu-ike'], 'havõ': ['jepohei', 'ajahu'],
  "ñe'ẽ": ['porandu', 'réra', 'aguyje'], y: ['ikatu-y'], karu: ['ikatu-karu'], haiha: ['ikatu-haiha'], pelota: ['ikatu-nembosarai'],
  'pehẽngue': ['andai'], chipa: ['peteĩnte'], mbokaja: ['ñu'], kangue: ["so'o"],
  "ovy'a": ['ohayhu', 'memby', 'apáy', "apu'ã", 'ajovahéi', 'arambosa', "aha-mbo'ehaópe", 'añembosarái', 'ajapo-tembiaporã', 'aipytyvõ-sýpe', 'ajahu', 'akaru-pyhare',
    'aipota-vakapipopo', 'jakaru', 'oñani', 'karréra vosa'], 'oñembyasy': ["ivare'a", 'ndaikatúi-aha', 'ndaipotái', "ajapova'erã"], ipochy: ['ndaipotái', "ajapova'erã"],
  "ikane'õ": ["ajapova'erã"], "ivare'a": ['arambosa', 'akaru-pyhare'], "chevare'a": ['arambosa', 'akaru-pyhare'], ohayhu: ['memby', 'aipytyvõ-sýpe'], memby: ['aipytyvõ-sýpe'],
  'c-pytã': ['juru', "so'o"], "c-sa'yju": ['jasy', 'mbyja', 'kuarahy', 'pakova', 'haiha', 'avati', 'chipa', 'narã', 'pira', 'jaguarete'],
  'c-hovy': ['guyra', 'pyhare', 'mborevirape', 'n1', 'n2', 'n3', 'n4', 'n5', "neko'ẽ", "mbo'ehára"], 'c-morotĩ': ['arai', 'kamby', 'ype', 'ryguasu', 'vaka', 'resa', 'baño', 'aranduka@on@apyka'] };
Object.keys(SHOWS).forEach((a) => SHOWS[a].forEach((p) => { if (!C.shows(a, p)) problems.push('«' + p + '» shows «' + a + '» too, and may be dealt as a wrong picture for it (C.SHOWS)'); }));
/* (and none is there that is not written here: one more is to be held as well) */
Object.keys(C.SHOWS).forEach((a) => C.SHOWS[a].forEach((p) => { if (!SHOWS[a] || SHOWS[a].indexOf(p) < 0) problems.push('C.SHOWS has «' + p + '» for «' + a + '», which this test does not hold: write it here too'); }));
/* …and what a picture shows as well only while it is alone, with a word said of it: beside the eye, the face is a fair
   wrong picture for «Che resa» */
const ALONE = { resa: ['akã'], juru: ['akã'], nambi: ['akã'], 'tĩ': ['akã'] };
Object.keys(ALONE).forEach((a) => ALONE[a].forEach((p) => { if (!C.shows(a, p, true) || C.shows(a, p)) problems.push('«' + p + '» shows «' + a + '» too, alone and only then (C.ALONE)'); }));
[C.SHOWS, C.ALONE].forEach((all) => Object.keys(all).forEach((a) => [a].concat(all[a]).forEach((p) => { if (!window.__tpPics[p]) problems.push('C.SHOWS or C.ALONE names «' + p + '», which is no picture'); })));
/* a colour's word is right beside every picture that is half of that colour or more: how much of each picture of a
   grade that asks a colour is of it (its filled shapes, looked at every 2.5 units; green is «hovy» too) */
{
  const PATH = require('../tools/art/paths.js');
  const hsv = (c) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), top = Math.max(r, g, b), d = top - Math.min(r, g, b);
    return [!d ? 0 : 60 * (top === r ? ((g - b) / d + 6) % 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4), top ? d / top : 0, top];
  };
  const COLOURS = { 'c-pytã': (h, s, v) => s > 0.5 && v > 0.6 && (h >= 340 || h <= 16), "c-sa'yju": (h, s, v) => s > 0.35 && v > 0.75 && h >= 36 && h <= 62,
    'c-hovy': (h, s, v) => s > 0.25 && v > 0.3 && h > 62 && h <= 260, 'c-morotĩ': (h, s, v) => s < 0.13 && v > 0.92, 'c-hũ': (h, s, v) => v < 0.3 };
  const share = (key, of) => {
    const q = window.__tpPics[key];
    const layers = q.f.filter((l) => l.d && /^#/.test(l.fill)).map((l) => [l.d, l.fill, q.evenodd]).concat(q.white ? [[q.white, '#FFFFFF']] : [], q.ink ? [[q.ink, '#2A1B3D']] : [])
      .map(([d, fill, evenodd]) => ({ polys: PATH.parse(d).map((s) => PATH.points(s, 3)), evenodd: !!evenodd, is: of(...hsv(fill)) })).reverse();
    let all = 0, mine = 0;
    for (let y = 1; y < 100; y += 2.5) for (let x = 1; x < 100; x += 2.5) { const top = layers.find((l) => PATH.inside(l.polys, x, y, l.evenodd)); if (top) { all++; if (top.is) mine++; } }
    return mine / all;
  };
  let found = 0;
  C.ORDER().forEach((g) => {
    const keys = [...new Set([].concat(...C.units(g).map((u) => [].concat(...(u.nights || []).map((nt) => nt.words || [])))).map((w) => w.pic || w.gn))];
    Object.keys(COLOURS).filter((c) => keys.indexOf(c) >= 0).forEach((c) => {
      if (share(c, COLOURS[c]) < 0.8) problems.push('the splash of «' + c + '» is not of its own colour, as the test measures it');
      keys.filter((k) => !/^c-/.test(k) && share(k, COLOURS[c]) >= 0.5).forEach((k) => { found++; if (!C.shows(c, k) && !C.alike(c, k)) problems.push(g + ': half of the picture «' + k + '» or more is of the colour of «' + c + '», and it may be dealt as a wrong picture for it (C.SHOWS)'); });
    });
  });
  if (found < 20) problems.push('only ' + found + ' pictures found of a colour asked in their grade: the measure finds too little');
}
/* every word as the games ask it (its night's round, the unit's big star, his word for another picture in «Ehendu
   porã»): no wrong picture shows what is asked, and there are three to choose from at least */
C.ORDER().forEach((g) => C.units(g).forEach((u) => (u.nights || []).forEach((nt, k) => (nt.words || []).forEach((w0) => {
  const w = C.word(w0), others = new Set();
  [k + 1, 0].forEach((night) => ['', 'a', 'b', 'c', 'd', 'e'].forEach((salt) => {
    C.distractors(w, g, u.n, 3, g + u.n + w.gn + salt, night, { contrast: true }).forEach((o) => {
      others.add(o.picKey);
      if (C.shows(w.picKey, o.picKey)) problems.push(g + ' unit ' + u.n + ': «' + o.picKey + '» is dealt as a wrong picture for «' + w.gn + '», which it shows too');
    });
    C.distractors(w, g, u.n, 3, g + u.n + w.gn + salt, night, { said: true }).forEach((o) => {
      if (C.shows(o.picKey, w.picKey, true)) problems.push(g + ' unit ' + u.n + ': «' + o.gn + '» is said of the picture «' + w.picKey + '» as wrong, which shows it too');
    });
  }));
  if (others.size < 3) problems.push(g + ' unit ' + u.n + ': only ' + others.size + ' wrong pictures for «' + w.gn + '»');
}))));
if (!['', 'a', 'b', 'c', 'd', 'e', 'f', 'g'].some((salt) => C.distractors(C.word(C.session('preu06n2').data.words.find((x) => x.pic === 'pyhare')), 'pre', 6, 2, salt, 0).some((o) => o.picKey === 'mbyja'))) problems.push('the star is no longer a wrong picture for «pyhare»: C.SHOWS goes one way only');
C.ORDER().forEach((g) => C.units(g).forEach((u) => {
  const met = (n) => C.units(g).filter((x) => x.n < u.n).concat([u]).reduce((a, x) => a.concat(...(x.nights || []).filter((nt, k) => x.n < u.n || k < n).map((nt) => nt.words || [])), []);
  (u.nights || []).forEach((nt, k) => (nt.words || []).forEach((w0) => {
    const pair = CONTRAST.find((q) => q[0] === w0.pic);
    if (!pair) return;
    const w = C.word(w0);
    /* on its night, and in the unit's big star (dealt from its last night) */
    [[k + 1, 'night ' + (k + 1)], [(u.nights || []).length, 'big star']].forEach(([night, where]) => {
      /* (not a word the request itself says, «haiha» in «Ikatúpa aiporu nde haiha?»: a word inside another is never set
         beside it) */
      const says = C.fold(w.gn).split(/[^\p{L}'\u0303]+/u);
      if (!met(night).some((x) => x.pic === pair[1] && says.indexOf(C.fold(x.gn)) < 0)) return;
      ['', 'a', 'b', 'c'].forEach((salt) => {
        const keys = C.distractors(w, g, u.n, 2, g + u.n + where + salt, night, { contrast: true }).map((o) => o.picKey);
        if (keys.indexOf(pair[1]) < 0) problems.push(g + ' unit ' + u.n + ' ' + where + ': «' + w.gn + '» is asked without «' + pair[1] + '» beside it: ' + keys.join(', '));
      });
    });
  }));
}));
nights.forEach((s) => {
  const words = (s.data.words || []).map(C.word);
  words.forEach((w, r) => {
    ['', 'a', 'b', 'c'].forEach((salt) => {
      const keys = [w].concat(C.distractors(w, s.grade, s.unit, 3, s.id + r + salt, s.night)).map((o) => o.picKey);
      GROUPS.forEach((grp) => { if (keys.filter((k) => grp.indexOf(k) >= 0).length > 1) problems.push(s.id + ' round ' + (r + 1) + ': look-alike pictures together: ' + keys.join(', ')); });
      keys.forEach((a, x) => keys.forEach((b, y) => { if (x < y && sceneAlike(a, b)) problems.push(s.id + ' round ' + (r + 1) + ': a scene beside a picture it shows: ' + a + ', ' + b); }));
    });
    const opts = [w].concat(C.distractors(w, s.grade, s.unit, 2, s.id + r, s.night));
    const keys = opts.map((o) => o.picKey);
    /* every word tonight that could stand next to it comes before any other: the two taken hold as many of tonight's
       as the whole ordered list does among its first two */
    const tonight = words.map((x) => x.picKey);
    const all = C.distractors(w, s.grade, s.unit, 99, s.id + r, s.night).map((o) => o.picKey);
    const could = all.filter((k) => tonight.indexOf(k) >= 0).length;
    const fromTonight = keys.slice(1).filter((k) => tonight.indexOf(k) >= 0).length;
    if (fromTonight < Math.min(2, could)) problems.push(s.id + ' round ' + (r + 1) + ': other pictures not from tonight though it has enough: ' + keys.join(', '));
  });
});

/* a word asked with one picture from an earlier night among the wrong ones (opts.old: Pick), wherever there is a night
   before with one that may stand there: with tonight's alone, those left to ask are told by those asked already. One,
   and no more, where tonight has enough (else tonight's only one would be the answer); and, that night's or not, none
   of a night to come while there are others: the child has not met its word */
{
  let old = 0, none = 0;
  const whole = (a, b) => (' ' + C.fold(a).replace(/[¿?¡!.,]/g, '') + ' ').indexOf(' ' + C.fold(b).replace(/[¿?¡!.,]/g, '') + ' ') >= 0;
  nights.forEach((s) => {
    const tonight = new Set((s.data.words || []).map((w) => w.pic || w.gn));
    const met = new Set([].concat(...C.sessions(s.grade).filter((x) => x.kind === 'night' && x.ready && (x.unit < s.unit || (x.unit === s.unit && x.night <= s.night))).map((x) => (x.data.words || []).map((w) => w.pic || w.gn))));
    (s.data.words || []).map(C.word).forEach((w, r) => ['', 'a', 'b'].forEach((salt) => {
      const three = C.distractors(w, s.grade, s.unit, 3, s.id + r + salt, s.night, { old: true });
      if (three.length < 3 || new Set(three.map((o) => o.picKey).concat(w.picKey)).size !== 4) problems.push(s.id + ' «' + w.gn + '»: with one from before, its other pictures are ' + three.map((o) => o.picKey).join(', '));
      const from = three.filter((o) => !tonight.has(o.picKey));
      /* (two or more from before only when nothing more of tonight can stand there: like the word asked, or like another
         of the three) */
      const more = from.length > 1 && (s.data.words || []).map(C.word).find((x) => three.concat(w).every((o) => o.picKey !== x.picKey) && !whole(x.gn, w.gn) && !whole(w.gn, x.gn) && !C.shows(w.picKey, x.picKey) && !C.alike(w.picKey, x.picKey) &&
        three.filter((o) => o !== from[from.length - 1]).every((o) => !C.alike(o.picKey, x.picKey)));
      if (more) problems.push(s.id + ' «' + w.gn + '»: ' + from.length + ' of its other pictures are not of tonight, though «' + more.picKey + '» is: ' + three.map((o) => o.picKey).join(', '));
      const later = three.filter((o) => !met.has(o.picKey));
      if (later.length && C.distractors(w, s.grade, s.unit, 99, s.id + r + salt, s.night, { old: true }).filter((o) => met.has(o.picKey)).length >= 3) problems.push(s.id + ' «' + w.gn + '»: a picture the child has not met yet stands beside it: ' + later[0].picKey);
      if (from.length) { old++; return; }
      none++;
      const could = C.distractors(w, s.grade, s.unit, 99, s.id + r + salt, s.night).filter((o) => !tonight.has(o.picKey) && C.sessions(s.grade).some((x) => x.kind === 'night' && x.ready && (x.unit < s.unit || (x.unit === s.unit && x.night < s.night)) && (x.data.words || []).some((y) => (y.pic || y.gn) === o.picKey)));
      if (could.length) problems.push(s.id + ' «' + w.gn + '»: none of its other pictures is from an earlier night, though ' + could[0].picKey + ' is');
    }));
  });
  if (old < 500) problems.push('only ' + old + ' rounds with a picture from an earlier night (' + none + ' without)');
}
/* the words of a game that asks each one twice (Pick, the star catching): all of them, then again in another order that
   does not begin with the one just asked; six rounds, or one for each word where there are more */
[1, 2, 3, 4, 5, 6, 7, 9].forEach((n) => ['a', 'b', 'c', 'd', 'e', 'f'].forEach((seed) => {
  const list = Array.from({ length: n }, (x, i) => 'w' + i), t = C.twice(list, seed), want = n < 2 ? n : Math.max(6, n);
  const again = t.slice(n), good = t.length === Math.min(want, 2 * n) && t.slice(0, n).join() === list.join() && new Set(again).size === again.length;
  if (!good || (again.length && again[0] === t[n - 1])) problems.push('C.twice of ' + n + ' words (' + seed + '): ' + t.join(' '));
}));
/* a game's name on a night: the place game on the night that is all orders is Mborevi'i's own, as in the house */
{
  const orders = nights.filter((s) => s.data.orders), names = nights.map((s) => C.GAMES && C.nameOf('place', s).gn);
  if (orders.map((s) => s.id).join() !== 'g2u05n1' || C.nameOf('place', orders[0]) !== C.GAMES.house) problems.push('the night of orders: ' + orders.map((s) => s.id + ' «' + C.nameOf('place', s).gn + '»').join(', '));
  if (names.filter((x) => x === C.GAMES.house.gn).length !== 1 || C.nameOf('pick', orders[0]) !== C.GAMES.pick) problems.push('a game that is not that night\'s has its name');
  /* and a game that its night calls by another name (names) keeps all the rest: its screen, its ability, its picture */
  nights.forEach((s) => Object.keys(C.GAMES).forEach((k) => {
    const own = (s.data.names || {})[k], G = C.nameOf(k, s), is = C.GAMES[k];
    if (own && (G.gn !== own.gn || G.es !== own.es || !own.gn || !own.es || own.gn === is.gn || G.screen !== is.screen || G.skill !== is.skill || G.pic !== is.pic)) problems.push(s.id + ': its ' + k + ' game is ' + JSON.stringify(G));
    if (own && !['L1', 'L2', 'BI'].some((t) => C.gamesFor(s, t).indexOf(k) >= 0)) problems.push(s.id + ' has a name for a game it does not play: ' + k);
  }));
  nights.forEach((s) => Object.keys(s.data.names || {}).forEach((k) => { if (!C.GAMES[k]) problems.push(s.id + ' has a name for ' + k + ', which is no game'); }));
}

/* ---------- the order game: after the story, on the two story nights. A night half played before it came keeps the
   game played and still has its story; one played through stays done ---------- */
{
  ['preu06n3', 'g1u08n3'].forEach((id) => {
    const s = C.session(id);
    const name = C.keptName(s);
    ['L1', 'L2', 'BI'].forEach((t) => {
      const where = name + ' ' + t;
      const now = C.gamesFor(s, t);
      if (now.join('+') !== 'meet+story+order') problems.push(where + ': the story night plays ' + now.join('+') + ', not meet+story+order');
      if (C.skillOf('order', s, t) !== 'ahendu' || C.skillOf('order', s, t, { ear: 1 }) !== 'ahendu' || C.skillOf('order', s, t, { eye: 1 }) !== 'ahendu') problems.push(where + ': the order game does not count as listening');
      const old = (v1[name] || {})[t] || [];
      const third = old[2];
      if (!third || third === 'order') { problems.push(where + ': no earlier game in tests/games-v1.json'); return; }
      /* meet and the third game played before: the story is still to play, then the night is done */
      let had = { meet: 1 }; had[third] = 1;
      let gs = C.gamesFor(s, t, had);
      if (gs.join('+') !== 'meet+story+' + third) problems.push(where + ': with meet and ' + third + ' played before, the night plays ' + gs.join('+') + ' (the story lost?)');
      const st = { track: t, done: {} };
      st.done[id] = Object.assign({ story: 1 }, had);
      if (!C.complete(st, s)) problems.push(where + ': meet, ' + third + ' and then the story played, the night is not done');
      /* meet and the story played before: one game left, the order game */
      had = { meet: 1, story: 1 };
      gs = C.gamesFor(s, t, had).filter((k) => !had[k]);
      if (gs.join('+') !== 'order') problems.push(where + ': with meet and the story played before, the games left are ' + gs.join('+'));
      /* played through before, with its mark (ok) and without it: still done, and nothing asked again */
      [{ meet: 1, story: 1, ok: 1 }, { meet: 1, story: 1 }].forEach((h) => {
        const done = Object.assign({}, h); done[third] = 1;
        const st2 = { track: t, done: {} }; st2.done[id] = done;
        if (!C.complete(st2, s)) problems.push(where + ': a night played through before the order game came is no longer done (' + Object.keys(done).join(', ') + ')');
      });
    });
    /* through the handlers, as the app plays it: meet and the third game kept from before, then the story: the night is
       done, and the tapir walks on */
    let state = Object.assign(C.fresh(), { started: true, grade: s.grade, home: s.grade, track: 'L2', screen: 'Tonight', cur: id });
    const third = ((v1[name] || {}).L2 || [])[2];
    state.done[id] = { meet: 1 }; state.done[id][third] = 1;
    const H = C.handlers(() => state, (fn) => { state = Object.assign({}, state, fn(state)); });
    H.finish('story');
    if (!(state.done[id] || {}).ok || state.screen !== 'Main' || !state.walk) problems.push(name + ': meet and ' + third + ' kept from before, then the story: the night is not done (' + JSON.stringify(state.done[id]) + ', ' + state.screen + ')');
  });
  /* a night with no story is never given the order game: pairs there */
  const plain = Object.assign({}, C.session('preu01n1'));
  plain.data = Object.assign({}, plain.data, { games: { all: ['meet', 'pick', 'order'] } });
  if (C.gamesFor(plain, 'L2').includes('order')) problems.push('a night with no story is given the order game: ' + C.gamesFor(plain, 'L2').join('+'));
}

/* ---------- 1.º grado: the vowels come second, and its first unit is played by ear on every track ---------- */
{
  const units = C.units('g1');
  if (!units[1] || units[1].gn !== 'Achegety' || units[1].n !== 2) problems.push('1.º grado: the alphabet unit («Achegety») is not unit 2: ' + units.map((u) => u.n + ' ' + u.gn).join(', '));
  const g1 = C.sessions('g1').filter((s) => s.ready);
  const vowels = g1.findIndex((s) => s.unit === 2);
  ['L1', 'L2', 'BI'].forEach((t) => {
    g1.slice(0, vowels).forEach((s) => {
      if (!C.isOral(s, t)) problems.push(s.id + ' ' + t + ': before the vowels, but not played by ear');
      const gs = C.gamesFor(s, t);
      if (gs.some((k) => k === 'read' || k === 'build' || k === 'letters')) problems.push(s.id + ' ' + t + ': asks to read or write before the vowels: ' + gs.join('+'));
    });
  });
  /* reading and writing still start in 1.º grado for L1 and BI: right after the vowels */
  ['L1', 'BI'].forEach((t) => {
    const after = g1.filter((s) => s.unit > 2);
    if (C.isOral(after[0], t)) problems.push('1.º grado ' + t + ': the unit after the vowels is played by ear');
    if (!after.some((s) => C.gamesFor(s, t).includes('read')) || !after.some((s) => C.gamesFor(s, t).includes('build'))) problems.push('1.º grado ' + t + ': no reading or building after the vowels');
  });
}

/* ---------- progress is kept by the lesson's name: what was played before the alphabet unit moved stays on it ---------- */
{
  window.__tpSite = { key: 'tp-test' };
  /* the first kind of record (steps by number, their names beside them) written when «Achegety» was unit 7 and
     «Papapy» unit 6; and one of today's kind (by name) */
  STORE['tp-test'] = JSON.stringify({ v: 1, started: true, grade: 'g1', track: 'L1', done: { g1u07n1: { meet: 1, letters: 1, build: 1 }, g1u06n2: { meet: 1, read: 1 } },
    checks: { g1u07c: { score: 5, of: 5, stars: 3 } }, what: { g1u07n1: 'Achegety / A, e, i, o, u, y', g1u06n2: 'Papapy / 6 – 10', g1u07c: 'Achegety' } });
  let st = C.restore();
  const ach = C.sessions('g1').find((s) => s.unit === 2 && s.night === 1), pap = C.sessions('g1').find((s) => C.keptName(s) === 'g1:Papapy / 6 – 10');
  if (!st || !(st.done[ach.id] || {}).letters || !(st.done[pap.id] || {}).read || !st.checks[C.checkId('g1', 2)]) problems.push('a record kept before the alphabet unit moved does not light the same lessons: ' + JSON.stringify(st && { done: st.done, checks: st.checks }));
  else {
    const p = C.progress(st, 'g1');
    if (p.lit !== 1 || !p.units[1].lit || C.figure(C.meta('g1').sky, p.lit).on === C.figure(C.meta('g1').sky, 0).on) problems.push('the moved unit\'s star does not light one star of the figure: ' + JSON.stringify(p.units.map((u) => u.lit)));
  }
  STORE['tp-test'] = JSON.stringify({ v: 2, started: true, grade: 'g1', track: 'BI', done: { g1: { 'Achegety / Puso': { meet: 1, letters: 1, build: 1, ok: 1 } } }, checks: {} });
  st = C.restore();
  if (!st || !(st.done[C.nightId('g1', 2, 3)] || {}).ok) problems.push('a night kept by name is not found in the alphabet unit\'s new place: ' + JSON.stringify(st && st.done));

  /* ---------- how a night was played (by ear or reading) is kept with it, and the grown-ups' count follows it ---------- */
  delete STORE['tp-test'];
  C.restore();
  let state = Object.assign(C.fresh(), { started: true, grade: 'g1', track: 'L2', screen: 'Main' });
  const H = C.handlers(() => state, (fn) => { state = Object.assign({}, state, fn(state)); });
  const night = C.sessions('g1').find((s) => s.unit === 3 && s.night === 2); /* catch on both tracks */
  const other = C.sessions('g1').find((s) => s.unit === 4 && s.night === 2);
  if (!C.gamesFor(night, 'L2').includes('catch') || !C.gamesFor(other, 'L1').includes('catch')) problems.push('the nights chosen for the ear/eye check have no catch: ' + C.gamesFor(night, 'L2') + ' / ' + C.gamesFor(other, 'L1'));
  state.cur = night.id; H.finish('catch');
  state.track = 'L1'; state.cur = other.id; H.finish('catch');
  if (!(state.done[night.id] || {}).ear || (state.done[night.id] || {}).eye) problems.push('a night played by ear is not marked so: ' + JSON.stringify(state.done[night.id]));
  if (!(state.done[other.id] || {}).eye || (state.done[other.id] || {}).ear) problems.push('a night played reading is not marked so: ' + JSON.stringify(state.done[other.id]));
  C.store(state);
  const back = C.restore();
  const h1 = (back && back.done[night.id]) || {}, h2 = (back && back.done[other.id]) || {};
  if (!h1.ear || !h2.eye) problems.push('how a night was played is lost when it is kept: ' + JSON.stringify(back && back.done));
  if (C.stars(back || {}) !== 2) problems.push('the marks of how a night was played are counted as stars: ' + C.stars(back || {}));
  ['L1', 'L2', 'BI'].forEach((t) => {
    if (C.skillOf('catch', night, t, h1) !== 'ahendu') problems.push('a catch played by ear counts as ' + C.skillOf('catch', night, t, h1) + ' on ' + t);
    if (C.skillOf('catch', other, t, h2) !== "amoñe'ẽ") problems.push('a catch played reading counts as ' + C.skillOf('catch', other, t, h2) + ' on ' + t);
  });
  /* a record from before (no mark) goes by the track given, as it always did */
  if (C.skillOf('catch', night, 'L2', { catch: 1 }) !== 'ahendu' || C.skillOf('catch', night, 'L1', { catch: 1 }) !== "amoñe'ẽ") problems.push('a night kept without its mark is not counted by the track');
  delete window.__tpSite;
  Object.keys(STORE).forEach((k) => delete STORE[k]);
}

/* ---------- the words to go over (tpCourse.tried): one missed is kept in its grade, the latest last, 24 at most; one
   picked right goes, but for one missed in the same play, a minute before, and not by a right answer in «¿Sí o no?»,
   which half of all guesses are; the record keeps them, and another copy's take the place of this one's; a record without
   them, or with something else in their place, is read as it always was; starting over leaves none, and they come back
   with what was set aside ---------- */
{
  window.__tpSite = { key: 'tp-test', build: () => 'one' };
  Object.keys(STORE).forEach((k) => delete STORE[k]);
  C.restore();
  let state = Object.assign(C.sample('g1', 'L2', 9), { home: 'g1', started: true, cur: C.sessions('g1')[9].id });
  const H = C.handlers(() => state, (fn) => { state = Object.assign({}, state, fn(state)); C.store(state); });
  const kept = () => (JSON.parse(STORE['tp-test'] || '{}').missed || {});
  H.tried('Che sy', false); H.tried('Óga', false); H.tried('Che ru', false); H.tried('Che sy', false); H.tried('Che ru', true);
  if (JSON.stringify(state.missed) !== '{"g1":["óga","che sy","che ru"]}') problems.push('right the second time it is asked in a play, a word missed in it is no longer to go over: ' + JSON.stringify(state.missed));
  H.open(state.cur, 'pick'); H.tried('Che ru', true); H.tried('mbyja', true);
  if (JSON.stringify(state.missed) !== '{"g1":["óga","che sy"]}' || JSON.stringify(kept()) !== JSON.stringify(state.missed)) problems.push('the words missed are ' + JSON.stringify(state.missed) + ', kept ' + JSON.stringify(kept()));
  if (JSON.stringify((C.restore() || {}).missed) !== JSON.stringify(state.missed)) problems.push('the words missed are lost when the app opens again: ' + JSON.stringify((C.restore() || {}).missed));
  const times = state.asked.g1['óga'];
  state = Object.assign({}, state, { game: 'yesno' }); H.tried('Óga', true);
  if (JSON.stringify(state.missed) !== '{"g1":["óga","che sy"]}' || state.asked.g1['óga'] !== times + 1) problems.push('right in «¿Sí o no?», a word missed before is no longer to go over, or has not been asked: ' + JSON.stringify([state.missed, state.asked]));
  state = Object.assign({}, state, { game: 'pick' });
  const same = state.missed;
  H.tried('mbyja', true); H.tried('Che sy', false);
  if (state.missed !== same) problems.push('a try that changes nothing changes the state');
  for (let i = 0; i < 40; i++) H.tried('ñe\'ẽ ' + i, false);
  if (kept().g1.length !== 24 || kept().g1[23] !== C.fold('ñe\'ẽ 39') || C.MISSED !== 24) problems.push('of 42 words missed ' + kept().g1.length + ' are kept, the last «' + kept().g1[23] + '»');
  /* a step of another grade keeps its word there */
  state.cur = C.sessions('pre')[0].id; H.tried('jagua', false);
  if (JSON.stringify(kept().pre) !== '["jagua"]') problems.push('a word missed in Preescolar is kept in ' + JSON.stringify(Object.keys(kept())));
  /* another copy open at the same time wrote last: its words, and the next word missed here is added to them */
  const other = JSON.parse(STORE['tp-test']); other.missed = { g1: ['mbyja'] }; STORE['tp-test'] = JSON.stringify(other);
  const more = C.withKept(state);
  if (!more || JSON.stringify(more.missed) !== '{"g1":["mbyja"]}') problems.push('another copy\'s words missed are not taken: ' + JSON.stringify(more && more.missed));
  state = Object.assign({}, state, more, { cur: C.sessions('g1')[9].id });
  if (C.withKept(state)) problems.push('with nothing new kept, withKept asks for a change');
  H.tried('tata', false);
  if (JSON.stringify(kept()) !== '{"g1":["mbyja","tata"]}') problems.push('after another copy\'s, the words kept are ' + JSON.stringify(kept()));
  /* what this copy did not touch stays as the other one left it: here only the voice changes */
  const later = JSON.parse(STORE['tp-test']); later.missed = { g1: ['mbyja', 'tata', 'ysyry'] }; later.asked = { g1: { mbyja: 2, ysyry: 1 } }; STORE['tp-test'] = JSON.stringify(later);
  state = Object.assign({}, state, { voice: false }); C.store(state);
  const now = JSON.parse(STORE['tp-test']);
  if (now.voice !== false || JSON.stringify(now.missed) !== JSON.stringify(later.missed) || JSON.stringify(now.asked) !== JSON.stringify(later.asked)) problems.push('the voice turned off in one copy leaves the other\'s words as ' + JSON.stringify(now.missed) + ', ' + JSON.stringify(now.asked) + ', the voice ' + now.voice);
  later.missed = { g1: ['mbyja', 'tata'] }; STORE['tp-test'] = JSON.stringify(later); state = Object.assign({}, state, C.withKept(state) || {});
  /* started over: none, and what was set aside brings them back with the next version */
  C.forget();
  if (JSON.stringify((C.restore() || {}).missed || {}) !== '{}') problems.push('starting over keeps the words missed');
  window.__tpSite.build = () => 'two';
  if (JSON.stringify((C.restore() || {}).missed) !== '{"g1":["mbyja","tata"]}') problems.push('what was set aside comes back without its words missed: ' + JSON.stringify((C.restore() || {}).missed));
  /* a record from before, and one with something else there */
  [[undefined, '{}'], [7, '{}'], [['a'], '{}'], [{ g1: 'óga', g2: ['oke', '', 5, 'oke'], 'no such!': ['x'] }, '{"g2":["oke"]}']].forEach(([x, want]) => {
    STORE['tp-test'] = JSON.stringify({ v: 2, started: true, grade: 'g1', track: 'BI', missed: x, done: {}, checks: {} });
    const got = JSON.stringify((C.restore() || {}).missed);
    if (got !== want) problems.push('a record with ' + JSON.stringify(x) + ' for the words missed is read as ' + got);
  });
  delete window.__tpSite;
  Object.keys(STORE).forEach((k) => delete STORE[k]);
}

/* ---------- two copies of the app come together: of the two results of a big star the better one stays, on the screen
   and in what is kept (the one with more stars; with as many, the one with the higher score) ---------- */
{
  window.__tpSite = { key: 'tp-test' };
  const big = C.checkId('g1', 1);
  const mine = { started: true, grade: 'g1', home: 'g1', track: 'L2' };
  const of = (r) => Object.assign(C.fresh(), mine, { checks: { [big]: r } });
  const tell = (st) => {
    const r = st && st.checks[big];
    return r ? r.stars + (r.stars === 1 ? ' star (' : ' stars (') + r.score + ' right)' : 'none';
  };
  const both = (here, there, best) => {
    Object.keys(STORE).forEach((k) => delete STORE[k]);
    C.restore(); C.store(of(there)); /* the other copy's */
    C.restore();
    const seen = tell(C.withKept(of(here)) || of(here));
    C.store(of(here));
    const kept = tell(C.restore());
    if (seen !== tell(of(best)) || kept !== seen) {
      problems.push('a big star of ' + tell(of(here)) + ' in this copy of the app and of ' + tell(of(there)) +
        ' in another shows ' + seen + ' and keeps ' + kept + ': the better of the two is lost');
    }
  };
  const three = { score: 5, of: 5, stars: 3 }, one = { score: 2, of: 5, stars: 1 };
  const more = { score: 4, of: 5, stars: 2 }, less = { score: 3, of: 5, stars: 2 };
  both(three, one, three); both(one, three, three); both(more, less, more); both(less, more, more);
  delete window.__tpSite;
  Object.keys(STORE).forEach((k) => delete STORE[k]);
}

/* ---------- the words learnt, which «Para grandes» counts: those of the nights played whole, and in a grade's count
   those of that grade alone ---------- */
{
  const [a, b, half] = C.sessions('g1'), [c] = C.sessions('g2');
  const st = { track: 'L2', done: Object.assign({}, C.sample('g1', 'L2', 2).done, C.sample('g2', 'L2', 1).done) };
  st.done[half.id] = { meet: 1 };
  [['g1', [a, b]], ['g2', [c]], ['pre', []], [undefined, [a, b, c]]].forEach(([g, nights]) => {
    const want = new Set([].concat(...nights.map((s) => s.data.words.map((w) => w.gn)))), got = C.learned(st, g);
    if (got.length !== want.size || got.some((gn) => !want.has(gn))) {
      problems.push('two nights of 1.º grado and one of 2.º played whole, and one of 1.º half played: ' + got.length +
        ' words are learnt ' + (g ? 'in ' + C.meta(g).label : 'in all') + ', not ' + want.size);
    }
  });
}

/* ---------- the games of the songs, rhymes and tongue twisters (2.º grado unit 6), of the instructions, the tales, the
   letters of two, the day, the legends and the riddles (3.º grado): each has its screen and its ability (the rhyme game
   and what a task needs, modes of Pick, listen, as do the house at night, the recipe in order, a mode of Order, who,
   where and when, the fireflies, the day, the rhea in the sky, why, who it is and the riddles; the tongue twister and
   the song, modes of Say, speak, and so do the story, the riddle and the poem a child makes, which are told aloud:
   nobody writes in them; the sentence, a mode of Build, writes; a tale is read), its screen's back button leads to
   tonight's games, and a record keeps them as it keeps every game it knows ---------- */
{
  const want = { rhyme: ['Pick', 'ahendu'], twister: ['Say', "añe'ẽ"], song: ['Say', "añe'ẽ"],
    use: ['Pick', 'ahendu'], house: ['House', 'ahendu'], steps: ['Order', 'ahendu'], sentence: ['Build', 'ahai'],
    tale: ['Story', "amoñe'ẽ"], wh: ['Map', 'ahendu'], make: ['Make', "añe'ẽ"], jars: ['Jars', 'ahendu'],
    day: ['Day', 'ahendu'], stars: ['Stars', 'ahendu'], why: ['Why', 'ahendu'],
    who: ['Who', 'ahendu'], riddle: ['Riddle', 'ahendu'], mine: ['Mine', "añe'ẽ"], verse: ['Verse', "añe'ẽ"] };
  Object.keys(want).forEach((k) => {
    const G = C.GAMES[k] || {};
    if (G.screen !== want[k][0] || G.skill !== want[k][1] || !G.gn || !G.es) problems.push('GAMES.' + k + ' is ' + JSON.stringify(G) + ', not a game of ' + want[k][0] + ' that trains ' + want[k][1]);
    if (C.UP[G.screen] !== 'Tonight') problems.push('GAMES.' + k + ': the back button of ' + G.screen + ' does not lead to tonight\'s games');
  });
  const kept = (g, unit, played, n, what) => {
    const ids = C.sessions(g).filter((s) => s.unit === unit && s.kind === 'night' && s.ready).map((s) => s.id);
    if (ids.length !== 3) { problems.push(g + ' unit ' + unit + ' has ' + ids.length + ' nights written, not 3'); return; }
    window.__tpSite = { key: 'tp-test' };
    Object.keys(STORE).forEach((k) => delete STORE[k]);
    C.restore();
    const st = Object.assign(C.fresh(), { started: true, grade: g, home: g, track: 'L2', screen: 'Main' });
    played.forEach((done, i) => { st.done[ids[i]] = done; });
    C.store(st);
    const back = C.restore() || { done: {} };
    played.forEach((done, i) => Object.keys(done).filter((k) => want[k]).forEach((k) => {
      if (!(back.done[ids[i]] || {})[k]) problems.push(ids[i] + ': the ' + k + ' game played is lost when the progress is kept: ' + JSON.stringify(back.done[ids[i]]));
    }));
    if (C.stars(back) !== n) problems.push('the ' + what + '\' games played count ' + C.stars(back) + ' stars, not ' + n);
    delete window.__tpSite;
    Object.keys(STORE).forEach((k) => delete STORE[k]);
  };
  kept('g2', 6, [{ meet: 1, rhyme: 1, eye: 1 }, { meet: 1, build: 1, twister: 1, eye: 1, ok: 1 }, { song: 1, eye: 1 }], 6, 'songs');
  kept('g3', 1, [{ meet: 1, use: 1 }, { meet: 1, house: 1, ear: 1 }, { steps: 1, sentence: 1, eye: 1 }], 6, 'instructions');
  kept('g3', 2, [{ tale: 1, order: 1 }, { meet: 1, wh: 1, ear: 1 }, { make: 1, eye: 1 }], 5, 'tales');
  kept('g3', 3, [{ meet: 1, jars: 1 }, { meet: 1, letters: 1, say: 1 }, { jars: 1, ear: 1 }], 6, 'letters of two');
  kept('g3', 4, [{ meet: 1, steps: 1 }, { day: 1, sentence: 1, eye: 1 }, { meet: 1, sentence: 1, say: 1 }], 7, 'day');
  kept('g3', 5, [{ meet: 1, why: 1 }, { tale: 1, wh: 1, ear: 1 }, { meet: 1, stars: 1, say: 1 }], 7, 'legends');
  kept('g3', 6, [{ meet: 1, who: 1 }, { riddle: 1, mine: 1, eye: 1 }, { meet: 1, say: 1, verse: 1 }], 7, 'riddles');
}

/* ---------- a phone loads the voice file of the grade in play only (tpCourse.view asks for it): every clip a written
   night of a grade can ask for that the voice index lists (the index is the same for every grade) is in that grade's
   own file, project/tp-sound-<grade>.js: its words, the other words and the sentences its games deal (the letters', the
   jars', the day's, those to build, the rhea's questions, what is done and why, what is said of an animal, the riddles,
   the child's own poem, what a game says of its own: C.LINES), its say lines, its text's lines, the
   words of its rhymes and of its rhyme bank, its big star's questions about a line, its story's pages, what a game says
   as its last scene ends. Else a word the games count as heard (a listening game is dealt it) would never sound on that
   phone. Mborevi'i's own lines are in the shared file, tp-sound-ui.js ---------- */
{
  const keysIn = (f) => (fs.existsSync('project/' + f)
    ? new Set([...fs.readFileSync('project/' + f, 'utf8').matchAll(/^\s*c\[("(?:[^"\\]|\\.)*")\]\s*=\s*\{/gm)].map((m) => JSON.parse(m[1])))
    : new Set());
  const index = window.__tpVoiced || {};
  const W = (gn) => 'w:' + C.fold(gn);
  C.ORDER().forEach((g) => {
    const file = 'tp-sound-' + g + '.js', own = keysIn(file), asked = new Map();
    const ask = (key, what) => { if (index[key] && !asked.has(key)) asked.set(key, what); };
    C.sessions(g).filter((s) => s.ready && s.kind === 'night').forEach((s) => {
      const n = s.data, t = n.text || {};
      (n.words || []).forEach((w) => ask(W(w.gn), s.id + ', a word'));
      [].concat(n.more || [], (n.jars || {}).more || [], n.day || [], n.sentences || [], n.stars || [], ...(n.whys || []).map((x) => [x, x.said])).forEach((w) => ask(W(w.gn), s.id + ', in one of its games'));
      /* (whoever is meant, what is said of each, the riddles, the child's own, the poem's, and the games' own lines) */
      const who = C.whoOf(s) || { list: [], says: [] }, mine = C.mineOf(s), verse = C.verseOf(s), played = new Set([].concat(...['L1', 'L2', 'BI'].map((t) => C.gamesFor(s, t))));
      [].concat(who.list, who.says, mine ? mine.list.map((w) => C.mineAsk(w)).concat(mine.list, mine.says) : [], ...C.riddlesOf(s).map((r) => r.lines.concat(r.word)),
        verse ? Object.values(verse.ask).concat(verse.who, verse.a, verse.b, verse.end) : [], ...Object.keys(C.LINES).filter((g) => played.has(g)).map((g) => Object.values(C.LINES[g]))).forEach((x) => ask(x.key, s.id + ', in one of its games'));
      Object.keys(C.GAME_END).forEach((k) => { if (['L1', 'L2', 'BI'].some((t) => C.gamesFor(s, t).includes(k))) [C.GAME_END[k].first, C.GAME_END[k]].filter(Boolean).forEach((x) => ask(W(x.gn), s.id + ', the end of a game')); });
      (n.say || []).forEach((l) => ask(W(l.gn), s.id + ', a line to say'));
      (t.lines || []).forEach((l) => ask(W(l.gn), s.id + ', a line of its text'));
      (t.rhymes || []).forEach((p) => p.forEach((gn) => ask(W(gn), s.id + ', a rhyme')));
      (n.rhymeBank || []).forEach((p) => p.forEach((w) => ask(W(w.gn), s.id + ', the rhyme bank')));
      (t.asks || []).forEach((a) => { if (a.gn) ask(W(a.gn), s.id + ', a question of the big star'); });
      if (n.story) (((window.__tpStories || {})[n.story] || {}).pages || []).forEach((p, i) => ask('s:' + n.story + ':' + (i + 1), s.id + ', a page of its story'));
    });
    asked.forEach((what, key) => { if (!own.has(key)) problems.push('«' + key + '» (' + what + ') can be heard, but is not in project/' + file + ', the only voice file a ' + C.meta(g).label + ' phone loads'); });
  });
  const ui = keysIn('tp-sound-ui.js');
  Object.keys(C.VOICE).forEach((k) => {
    const key = 'u:' + C.fold(C.VOICE[k]);
    if (index[key] && !ui.has(key)) problems.push('«' + key + '» (Mborevi\'i\'s line) can be heard, but is not in project/tp-sound-ui.js');
  });
}

/* ---------- with both languages at home the child builds words as often as with Guarani as a second language ---------- */
C.sessions('g2').filter((s) => s.kind === 'night' && s.ready).forEach((s) => {
  if (C.isOral(s, 'BI') || C.isOral(s, 'L2')) return;
  const bi = C.gamesFor(s, 'BI').join('+'), l2 = C.gamesFor(s, 'L2').join('+');
  if (bi !== l2) problems.push(s.id + ': BI plays ' + bi + ', L2 ' + l2 + ' (BI builds as often as L2 from 2.º grado)');
});
/* the rotation gives BI a word to build on at least a third of the reading nights whose games it picks. A night with
   games of its own is left out: its unit chose them (the letter nights of «Pundie», the place nights of «Moõpa?», the
   story nights), and no rotation reaches it */
['g1', 'g2'].forEach((g) => {
  const turns = C.sessions(g).filter((s) => s.kind === 'night' && s.ready && !s.data.games && !C.isOral(s, 'BI'));
  const builds = turns.filter((s) => C.gamesFor(s, 'BI').includes('build')).length;
  if (turns.length && builds < Math.floor(turns.length / 3)) problems.push(g + ' BI: builds on ' + builds + ' of the ' + turns.length + ' reading nights the rotation gives games to');
});

/* ---------- the alphabet game by ear: never dealt with fewer than two words of its question that can be heard ---------- */
{
  const was = window.__tpVoiced;
  C.sessions('g1').filter((s) => s.kind === 'night' && s.ready && s.data.letters).forEach((s) => {
    ['L1', 'L2', 'BI'].forEach((t) => {
      if (C.gamesFor(s, t).includes('letters') && C.isOral(s, t) && C.letterWords(s, true).length < 2) problems.push(s.id + ' ' + t + ': Letters by ear with ' + C.letterWords(s, true).length + ' words that can be heard');
    });
    /* the same night with all but one of its words unvoiced (clips held after a check) */
    const fewer = Object.assign({}, was);
    s.data.words.slice(1).concat(s.data.more || []).forEach((w) => { delete fewer['w:' + C.fold(w.gn)]; });
    window.__tpVoiced = fewer;
    const gs = C.gamesFor(s, 'L2');
    if (gs.includes('letters')) problems.push(s.id + ' L2: Letters by ear dealt with one word that can be heard: ' + gs.join('+'));
    if (new Set(gs).size !== gs.length) problems.push(s.id + ' L2: the same game twice once Letters is replaced: ' + gs.join('+'));
    window.__tpVoiced = was;
  });
  ['g1u02n1', 'g1u02n2'].forEach((id) => { if (!C.gamesFor(C.session(id), 'L2').includes('letters')) problems.push(id + ' L2: the vowels night lost its letter game: ' + C.gamesFor(C.session(id), 'L2').join('+')); });
}

/* ---------- 2.º grado's «Pundie»: the letter nights that carry their own keys, rule and ask ----------
   «¿Con qué letra empieza?» (start): every word starts with one of the keys (ch is one letter) and every key starts a
   word; «¿Cuál está bien escrita?» (marks): every word has a wrong spelling that is the same word with its tilde or
   nasal mark changed. The rule's example is never a word of its night, every word is a round, the nights are read
   on every track with their dialogue, and every string is NFC with the ASCII puso (the ´ of the marks night's keys
   and rule is the tilde shown, not a puso) */
{
  const ACUTE = /[áéíóúýÁÉÍÓÚÝ]/, NASAL = /[ãẽĩõũỹÃẼĨÕŨỸ\u0303]/, PUSO_LIKE = /[’‘ʼ´`ʹʻ]/;
  /* a spelling with its tilde and nasal marks taken off: óga and oga → oga; Iporã and Iporá → Ipora */
  const bare = (t) => t.normalize('NFD').replace(/[\u0301\u0303]/g, '').normalize('NFC');
  const u = C.unit('g2', 4);
  const modes = ((u && u.nights) || []).map((n) => n.letters).join(',');
  if (!u || u.gn !== 'Pundie' || modes !== 'start,start,marks') problems.push('2.º grado unit 4 is not «Pundie» with two «¿Con qué letra empieza?» nights and one «¿Cuál está bien escrita?»: ' + (u && u.gn) + ' ' + modes);
  const lettered = [].concat(...C.ORDER().map((g) => C.sessions(g))).filter((s) => s.kind === 'night' && s.ready && /^(start|marks)$/.test(s.data.letters || ''));
  lettered.forEach((s) => {
    const n = s.data, keys = n.keys || [], words = n.words || [], rule = n.rule || {};
    const at = s.id + ' (' + n.letters + ')';
    if (!keys.length || !rule.gn || !n.ask) problems.push(at + ': no keys, rule example or ask for the letter game');
    if (words.some((w) => C.fold(w.gn) === C.fold(rule.gn || ''))) problems.push(at + ': the rule\'s example «' + rule.gn + '» is a word asked that night');
    if (n.letters === 'start') {
      const firsts = words.map((w) => (C.letters(w.gn)[0] || '').toLowerCase());
      words.forEach((w, i) => { if (keys.indexOf(firsts[i]) < 0) problems.push(at + ': «' + w.gn + '» starts with «' + firsts[i] + '», not one of the keys ' + keys.join(' ')); });
      keys.forEach((k) => { if (firsts.indexOf(k) < 0) problems.push(at + ': the key «' + k + '» starts no word of the night'); });
    } else {
      if (keys.join(' ') !== '´ ~') problems.push(at + ': the keys shown are ' + keys.join(' ') + ', not the tilde and the nasal mark');
      words.forEach((w) => {
        if (!w.wrong || w.wrong === w.gn) problems.push(at + ': «' + w.gn + '» has no wrong spelling beside it');
        else if (bare(w.wrong) !== bare(w.gn)) problems.push(at + ': «' + w.wrong + '» is not «' + w.gn + '» with a tilde or nasal mark changed');
        else if (ACUTE.test(w.gn) === ACUTE.test(w.wrong) && NASAL.test(w.gn) === NASAL.test(w.wrong)) problems.push(at + ': «' + w.wrong + '» has the same marks as «' + w.gn + '»');
      });
    }
    const all = words.length + (n.more || []).length;
    if (C.letterWords(s, false).length !== all) problems.push(at + ': the letter game asks ' + C.letterWords(s, false).length + ' of the night\'s ' + all + ' words, those met before among them');
    ['L1', 'L2', 'BI'].forEach((t) => {
      const gs = C.gamesFor(s, t).join('+');
      if (C.isOral(s, t) || gs !== 'meet+letters+say' || !(n.say || []).length) problems.push(at + ' ' + t + ': ' + (C.isOral(s, t) ? 'by ear, ' : '') + gs + ' (meet, the letter game and the dialogue, read)');
    });
    const gn = [n.gn, rule.gn].concat(...words.map((w) => [w.gn, w.wrong || ''].concat(w.syl || [])), (n.say || []).map((l) => l.gn));
    const es = [n.es, n.ask, rule.a, rule.b].concat(words.map((w) => w.es), (n.say || []).map((l) => l.es));
    gn.concat(es, keys, [u.gn, u.es]).forEach((t) => { if (typeof t !== 'string' || t.normalize('NFC') !== t) problems.push(at + ': «' + t + '» is not an NFC string'); });
    gn.concat(es.filter((t) => !(n.letters === 'marks' && (t === rule.a || t === rule.b)))).forEach((t) => { if (PUSO_LIKE.test(t || '')) problems.push(at + ': «' + t + '» has a puso (or an accent) that is not the ASCII \''); });
  });
  if (lettered.length < 3) problems.push('only ' + lettered.length + ' letter nights carry their own keys («Pundie» has three)');
}

/* ---------- the letters: words from nights before (data.more), and the letters asked in the big star ---------- */
{
  /* on the two spelling nights a word met before whose right form has no mark, beside it with one: with the marked
     word right every time, «the one with the little sign» would do; on the nasal night, words that end in a vowel said
     through the mouth */
  const MARKS = /['áéíóúýÁÉÍÓÚÝãẽĩõũỹÃẼĨÕŨỸ\u0303]/, grades = C.ORDER();
  /* (in its own grade, or in one before: «jagua» is Preescolar's) */
  const before = (s) => new Set([].concat(...nights.filter((x) => grades.indexOf(x.grade) < grades.indexOf(s.grade) || (x.grade === s.grade && (x.unit < s.unit || (x.unit === s.unit && x.night < s.night)))).map((x) => (x.data.words || []).map((w) => C.fold(w.gn)))));
  let more = 0;
  nights.filter((s) => s.data.letters).forEach((s) => {
    const mode = s.data.letters, own = s.data.words.map((w) => C.fold(w.gn)), met = before(s);
    (s.data.more || []).forEach((w) => {
      more++;
      if (own.indexOf(C.fold(w.gn)) >= 0 || !met.has(C.fold(w.gn))) problems.push(s.id + ': «' + w.gn + '» is brought back, but it is ' + (met.has(C.fold(w.gn)) ? 'a word of the night itself' : 'met on no night before'));
      if (!C.voiced(w)) problems.push(s.id + ': «' + w.gn + '» is brought back with no clip');
      if (/^(puso|marks)$/.test(mode) && (MARKS.test(w.gn) || !w.wrong || !MARKS.test(w.wrong) || C.fold(w.wrong.normalize('NFD').replace(/[\u0301\u0303']/g, '')) !== C.fold(w.gn))) problems.push(s.id + ': «' + w.gn + '» beside «' + w.wrong + '»: not a word with no mark beside itself with one');
      if (mode === 'nasal' && !/[aeiouy]$/.test(w.gn)) problems.push(s.id + ': «' + w.gn + '» does not end in a vowel said through the mouth');
    });
    if (/^(puso|marks|nasal)$/.test(mode) && (s.data.more || []).length < 2) problems.push(s.id + ' (' + mode + '): no words with no mark to choose among the rest: ' + (s.data.more || []).length);
    if (mode === 'nasal') { const asked = C.letterWords(s, false).map((w) => w.gn); ['avati', 'ita'].forEach((x) => { if (asked.indexOf(x) < 0) problems.push(s.id + ': the letter game does not ask «' + x + '»'); }); }
  });
  if (more < 6) problems.push('only ' + more + ' words brought back on the letter nights');

  /* the nasal night's three keys: the vowel, its twin, and another nasal one: never two alike, both sorts there */
  const V = ['a', 'e', 'i', 'o', 'u', 'y'], N = ['ã', 'ẽ', 'ĩ', 'õ', 'ũ', 'ỹ'];
  V.concat(N).forEach((v) => {
    const k = C.nasalKeys(v), twin = V.indexOf(v) >= 0 ? N[V.indexOf(v)] : V[N.indexOf(v)];
    if (k.length !== 3 || new Set(k).size !== 3 || k[0] !== v || k[1] !== twin || N.indexOf(k[2]) < 0) problems.push('C.nasalKeys(' + v + '): ' + k.join(' '));
  });

  /* C.letterQuestion: for every letter night and every night of the jars, track and forty attempts, a word that can be
     heard, with its picture; two or three keys (two for two spellings of a word, and for a night of two jars), one of
     them right, each with a name of its own; the word whole again with the letter in its place; nothing where the child
     does not play that night's game of letters, nor a word or a picture that is in the attempt */
  let asked = 0;
  const found = {};
  C.ORDER().forEach((g) => C.sessions(g).forEach((s) => ['L1', 'L2', 'BI'].forEach((t) => {
    const mode = s.kind === 'night' && s.ready && (s.data.letters || (s.data.jars && 'jars')), plays = !!mode && C.gamesFor(s, t).indexOf(mode === 'jars' ? 'jars' : 'letters') >= 0;
    for (let k = 0; k < 40; k++) {
      const q = C.letterQuestion(s, t, 'try' + k, {}), at = s.id + ' ' + t + ' question on letters ' + k;
      if (!q) { if (plays) problems.push(at + ': none, though its letter game is played'); break; }
      if (!plays) { problems.push(at + ': asked, though its letter game is not played there'); break; }
      asked++;
      const w = q.word, spelt = mode === 'puso' || mode === 'marks', keys = q.keys.map((x) => x.t);
      (found[s.id] = found[s.id] || new Set()).add(w.gn);
      if (!C.voiced(w) || !C.pic(w.picKey).has) problems.push(at + ': «' + w.gn + '» has no clip or no picture');
      if (keys.length !== (spelt ? 2 : mode === 'jars' ? Math.min(3, s.data.jars.keys.length) : 3) || new Set(keys).size !== keys.length || keys.indexOf(q.right) < 0) problems.push(at + ' «' + w.gn + '»: its keys are ' + keys.join(' ') + ', right ' + q.right);
      if (new Set(q.keys.map((x) => x.aria)).size !== keys.length) problems.push(at + ' «' + w.gn + '»: two keys read alike: ' + q.keys.map((x) => x.aria).join(' | '));
      if (spelt ? q.a + q.b + q.c || q.right !== w.gn : q.a + q.b + q.c !== C.norm(w.gn) || !q.b) problems.push(at + ' «' + w.gn + '»: written «' + q.a + '[' + q.b + ']' + q.c + '»');
      const starts = mode === 'first' || mode === 'start';
      if (q.ask !== (starts ? C.LETTER_ASK.starts : C.LETTER_ASK.written) || q.hide !== starts || (starts && q.a)) problems.push(at + ' «' + w.gn + '»: asks «' + q.ask.es + '», its meaning ' + (q.hide ? 'hidden' : 'shown'));
      if (mode === 'nasal' && keys.slice().sort().join() !== C.nasalKeys(q.right).slice().sort().join()) problems.push(at + ' «' + w.gn + '»: not the vowel, its twin and another: ' + keys.join(' '));
      const but = {}; but['p:' + w.picKey] = 1;
      const o = C.letterQuestion(s, t, 'try' + k, but), u = C.letterQuestion(s, t, 'try' + k, { ['t:' + C.fold(w.gn)]: 1 });
      if ((o && o.word.picKey === w.picKey) || (u && C.fold(u.word.gn) === C.fold(w.gn))) problems.push(at + ': «' + w.gn + '» is asked though its picture or word is in the attempt already');
    }
  })));
  if (asked < 40 * 15) problems.push('only ' + asked + ' questions on letters made');
  Object.keys(found).forEach((id) => { if (found[id].size < 3) problems.push(id + ': forty questions on letters ask only ' + [...found[id]].join(', ')); });
  /* two spellings of one word: read by their marks, with and without: each by those it has and the other has not */
  const SPELT = { puso: /'/, tilde: /[áéíóúýÁÉÍÓÚÝ]/, 'marca nasal': /[ãẽĩõũỹÃẼĨÕŨỸ\u0303]/ };
  let marked = 0;
  C.ORDER().forEach((g) => C.sessions(g).filter((s) => s.kind === 'night' && s.ready && /^(puso|marks)$/.test(s.data.letters)).forEach((s) => ['L1', 'L2', 'BI'].forEach((t) => {
    for (let k = 0; k < 40; k++) {
      const q = C.letterQuestion(s, t, 'mark' + k, {});
      if (!q) break;
      q.keys.forEach((x, i) => {
        const other = q.keys[1 - i].t, want = Object.keys(SPELT).filter((m) => SPELT[m].test(x.t) !== SPELT[m].test(other)).map((m) => (SPELT[m].test(x.t) ? 'con ' : 'sin ') + m);
        marked++;
        if (!want.length || x.aria !== 'Se escribe ' + x.t + ', ' + want.join(' y ')) problems.push(s.id + ' ' + t + ': the key «' + x.t + '» beside «' + other + '» is read «' + x.aria + '»');
      });
    }
  })));
  if (marked < 100) problems.push('only ' + marked + ' spellings read');
  const says = (id) => { for (let k = 0; ; k++) { const q = C.letterQuestion(C.session(id), 'L1', 'say' + k, {}); if (q) return q.keys.map((x) => x.aria).sort(); } };
  if (!says('g1u02n3').every((x, i, all) => /^Se escribe .+, (con|sin) puso$/.test(x) && all.length === 2)) problems.push('the two spellings of a word with the puso are read ' + says('g1u02n3').join(' | '));
}

/* ---------- 1.º grado: the grade among the personal data (name, age and grade, Priorización item 5) ----------
   «Che réra»'s card «Aime mbo'esyry peteĩhápe» (a picture of its own) comes right after the age, and its dialogue
   ends with Mborevi'i's question and the child's answer, which shares the card's clip: unit 1 is played by ear */
{
  const s = C.sessions('g1').find((x) => x.unit === 1 && x.night === 2);
  const words = (s && s.data.words) || [], say = (s && s.data.say) || [];
  const at = words.findIndex((w) => w.gn === "Aime mbo'esyry peteĩhápe");
  const card = words[at] || {};
  if (at < 0 || at !== words.findIndex((w) => w.gn === 'Aguereko poteĩ ary') + 1 || card.pic !== "mbo'esyry-1" || card.syl) problems.push('1.º grado «Che réra»: the grade card is not right after the age, with its picture: ' + words.map((w) => w.gn).join(' | '));
  const q = say[say.length - 2] || {}, a = say[say.length - 1] || {};
  if (q.gn !== "Mba'e mbo'esyrýpepa reime?" || q.who !== 'mborevi' || a.gn !== "Aime mbo'esyry peteĩhápe." || a.who) problems.push('1.º grado «Che réra»: the dialogue does not end with the grade question and its answer: ' + say.map((l) => l.gn).join(' | '));
  const { out } = require('./records.js'), heard = (w) => C.voiced(w) || out(w);
  if (C.fold(a.gn || '') !== C.fold(card.gn || '') || !heard(card) || !heard(q)) problems.push('1.º grado «Che réra»: the grade card, its question and its answer cannot all be heard (one clip for the card and the answer)');
}

/* ---------- the big star's review words: from the grade's earlier units that are lit, by ear only those heard ---------- */
{
  if (C.REVIEW(1) !== 0 || C.REVIEW(2) !== 1 || C.REVIEW(3) !== 2 || C.REVIEW(8) !== 2) problems.push('C.REVIEW: ' + [1, 2, 3, 8].map(C.REVIEW).join(','));
  C.ORDER().forEach((g) => C.units(g).forEach((u) => {
    if (u.n < 2 || !C.unitWords(g, u.n).length) return;
    const st = C.sample(g, 'L2', C.sessions(g).findIndex((s) => s.id === C.checkId(g, u.n)));
    const before = new Set([].concat(...C.units(g).filter((x) => x.n < u.n).map((x) => C.unitWords(g, x.n).map((w) => C.norm(w.gn)))));
    const mine = new Set(C.unitWords(g, u.n).map((w) => C.norm(w.gn)));
    [true, false].forEach((oral) => {
      const ws = C.reviewWords(st, g, u.n, oral);
      if (!ws.length && before.size) problems.push(C.checkId(g, u.n) + ': no review words though the units before are lit');
      ws.forEach((w) => {
        if (!before.has(w.gn)) problems.push(C.checkId(g, u.n) + ': a review word not from an earlier unit: ' + w.gn);
        if (oral && !C.voiced(w)) problems.push(C.checkId(g, u.n) + ': a review word by ear with no clip: ' + w.gn);
      });
    });
    /* a unit whose big star is not lit gives none */
    const dark = Object.assign({}, st, { checks: {} });
    if (C.reviewWords(dark, g, u.n, false).length) problems.push(C.checkId(g, u.n) + ': review words from units whose big star is not lit');
    if (C.reviewWords(st, g, u.n, false).every((w) => mine.has(w.gn))) problems.push(C.checkId(g, u.n) + ': every review word is also one of the unit\'s own');
    /* the big star played again with every unit lit (reopened from the sky): still only words of the units before it,
       never one this unit teaches too (nor its picture), each with the unit it comes from */
    const lit = C.sample(g, 'L2', 999);
    const pics = new Set(C.unitWords(g, u.n).map((w) => w.pic || w.gn));
    [true, false].forEach((oral) => C.reviewWords(lit, g, u.n, oral).forEach((w) => {
      if (!before.has(w.gn) || !(w.unitN < u.n)) problems.push(C.checkId(g, u.n) + ' played again, every unit lit: a review word not from an earlier unit: ' + w.gn + ' (unit ' + w.unitN + ')');
      if (mine.has(w.gn) || pics.has(w.picKey)) problems.push(C.checkId(g, u.n) + ': a review word (or its picture) that this unit teaches too: ' + w.gn);
      if (!C.unitWords(g, w.unitN).some((x) => C.norm(x.gn) === w.gn)) problems.push(C.checkId(g, u.n) + ': a review word whose unit is not the one given: ' + w.gn + ' (unit ' + w.unitN + ')');
    }));
  }));
}

/* ---------- where the tapir walks once a step is done: the next step not done yet ---------- */
{
  /* progress kept before the alphabet unit moved up to unit 2 (it was unit 7): units 1, 3 to 6 lit, the alphabet
     unit's nights done but not its big star; once it is lit, he walks to the next step to play, not into unit 3 */
  const all = C.sample('g1', 'L2', 999);
  let state = Object.assign(C.fresh(), { started: true, grade: 'g1', home: 'g1', track: 'L2', screen: 'Main', done: {}, checks: {} });
  C.sessions('g1').forEach((s) => {
    if (s.unit >= 7) return;
    if (s.kind === 'check') { if (s.unit !== 2) state.checks[s.id] = all.checks[s.id]; } else state.done[s.id] = all.done[s.id];
  });
  const H = C.handlers(() => state, (fn) => { state = Object.assign({}, state, fn(state)); });
  const ach = C.next(state, 'g1');
  state.cur = ach.id; H.checked(5, 5);
  const nx = C.next(state, 'g1');
  if (ach.id !== C.checkId('g1', 2) || !state.walk || !nx || state.walk.to !== nx.id) problems.push('after the alphabet unit\'s big star (progress from before it moved), the walk goes to ' + (state.walk && state.walk.to) + ', not to the next step to play, ' + (nx && nx.id));
  /* and as usual: a night finished walks to the next one */
  state = Object.assign(C.fresh(), { started: true, grade: 'pre', home: 'pre', track: 'L2', screen: 'Main' });
  const first = C.sessions('pre')[0];
  state.cur = first.id; C.gamesFor(first, 'L2').forEach((k) => H.finish(k));
  if (!state.walk || state.walk.to !== C.sessions('pre')[1].id) problems.push('a night finished does not walk to the next night: ' + JSON.stringify(state.walk));
  /* with nights left on both sides he goes on, not back; back only when all after it are played */
  const g1 = C.sessions('g1');
  [[[0, 2], 2], [[0], 0]].forEach(([left, to]) => {
    const st = C.sample('g1', 'L2', 999), from = g1[1].id, open = left.map((k) => g1[k].id);
    open.forEach((id) => { delete st.done[id]; });
    const at = (C.onward(st, from) || {}).id;
    if (at === g1[to].id) return;
    problems.push('from ' + from + ', with ' + open.join(' and ') + ' left to play, the tapir walks to ' + at +
      ', not to ' + g1[to].id);
  });
  /* …and so he does as a screen ends a step: played with nothing before it played, the first unit's second night leads
     to its third, and its big star to the next unit */
  [g1[1], g1.find((s) => s.kind === 'check')].forEach((s) => {
    state = Object.assign(C.fresh(), { started: true, grade: 'g1', home: 'g1', track: 'L2', cur: s.id });
    if (s.kind === 'check') H.checked(5, 5); else C.gamesFor(s, 'L2').forEach((k) => H.finish(k));
    const to = g1[g1.indexOf(s) + 1].id, at = state.walk && state.walk.to;
    if (at === to) return;
    problems.push(s.id + ' played with nothing before it played: the tapir walks to ' + at + ', not to ' + to);
  });
}

/* ---------- «Mientras tanto»: the child's own grade, else the nearest written grade below it with nights left ---------- */
{
  const g2 = C.sample('g2', 'L1', 999);
  const two = Object.assign({}, g2, { grade: 'g2', home: 'g2' });
  if ((C.meanwhile(two, 'g2') || {}).code !== 'g1') problems.push('a 2.º grado child with 1.º grado left to play is sent to ' + (C.meanwhile(two, 'g2') || {}).code + ' meanwhile, not to 1.º grado');
  const g1 = C.sample('g1', 'L1', 999);
  const both = Object.assign({}, two, { done: Object.assign({}, g1.done, g2.done), checks: Object.assign({}, g1.checks, g2.checks) });
  if ((C.meanwhile(both, 'g2') || {}).code !== 'pre') problems.push('with 1.º grado all played, a 2.º grado child is sent to ' + (C.meanwhile(both, 'g2') || {}).code + ', not to Preescolar');
  const pre = C.sample('pre', 'L1', 0);
  const own = (C.meanwhile(Object.assign({}, pre, { home: 'g1' }), 'g2') || {}).code;
  if (own !== 'g1') problems.push('a 1.º grado child with nights left there is sent to ' + own + ' meanwhile');
  if ((C.meanwhile(Object.assign({}, pre, { home: 'pre' }), 'g9') || {}).code !== 'pre') problems.push('a grade still being written does not offer the child\'s own grade (Preescolar) meanwhile');
}

/* ---------- a unit of another grade reopened from the sky: the path comes back to the grade in play ---------- */
{
  window.__tpSite = { key: 'tp-test' };
  const P = C.sessions('pre'), G = C.sessions('g1');
  const a = C.sample('pre', 'L2', P.findIndex((s) => s.unit === 4)), b = C.sample('g1', 'L2', G.findIndex((s) => s.unit === 3));
  let state = Object.assign(C.fresh(), b, { done: Object.assign({}, a.done, b.done), checks: Object.assign({}, a.checks, b.checks), grade: 'g1', home: 'g1', screen: 'Main', started: true });
  /* each tap a moment after the one before (a second tap within 400 ms is taken for the same tap) */
  const realNow = Date.now; let t = realNow();
  Date.now = () => (t += 500);
  const H = C.handlers(() => state, (fn) => { state = Object.assign({}, state, fn(state)); });
  const tonight = C.next(state, 'g1').id;
  H.view(2, 'pre');
  if (state.grade !== 'pre' || state.view !== 2 || state.viewFrom !== 'g1' || C.depth(state) !== 1) problems.push('a Preescolar unit reopened from 1.º grado: ' + JSON.stringify({ grade: state.grade, view: state.view, viewFrom: state.viewFrom, depth: C.depth(state) }));
  C.store(state);
  const kept = JSON.parse(STORE['tp-test'] || 'null');
  if (!kept || kept.grade !== 'g1') problems.push('while a unit of another grade is reopened, the record keeps that grade: ' + (kept && kept.grade));
  H.back();
  if (state.grade !== 'g1' || state.view || state.viewFrom || C.next(state, 'g1').id !== tonight) problems.push('Back from a Preescolar unit reopened from 1.º grado does not lead to 1.º grado\'s tonight: ' + JSON.stringify({ grade: state.grade, view: state.view, viewFrom: state.viewFrom }));
  H.view(3, 'pre');
  H.view(1, 'pre');
  if (state.viewFrom !== 'g1' || state.view !== 1) problems.push('another unit of the same grade reopened forgets the grade in play: ' + state.viewFrom);
  H.view(null);
  if (state.grade !== 'g1' || state.view || state.viewFrom) problems.push('«¡Vamos! A la noche de hoy» from a Preescolar unit does not lead back to 1.º grado: ' + state.grade);
  /* a grade played meanwhile, below the child's own, does not move the child's own grade back */
  const preAll = C.sample('pre', 'L2', 999);
  state = Object.assign({}, state, { grade: 'pre', view: null, viewFrom: null, home: 'g2', done: Object.assign({}, state.done, preAll.done), checks: Object.assign({}, state.checks, preAll.checks) });
  H.grade('g1');
  if (state.home !== 'g2') problems.push('a grade below the child\'s own, left once it shines, moves the child\'s own grade to ' + state.home);
  Date.now = realNow;
  delete window.__tpSite;
  Object.keys(STORE).forEach((k) => delete STORE[k]);
}

/* ---------- a word due while its voice file is still coming: written meanwhile, however long, and played once in ---------- */
{
  const S = window.tpSound, was = { has: S.has, coming: S.coming, play: S.play, unlock: S.unlock, ms: S.ms };
  const realSet = global.setTimeout, realClear = global.clearTimeout, realNow = Date.now;
  const queue = []; let now = 1e12;
  global.setTimeout = (fn, ms) => { queue.push({ fn, at: now + (ms || 0) }); return queue.length; };
  global.clearTimeout = () => {};
  Date.now = () => now;
  const run = (until) => { while (true) { queue.sort((x, y) => x.at - y.at); const t = queue[0]; if (!t || t.at > until) break; queue.shift(); now = t.at; t.fn(); } now = until; };
  let inAt = now + 40000;
  const played = [];
  S.unlock = () => true;
  S.has = () => now >= inAt;
  S.coming = () => now < inAt;
  S.play = (k) => { played.push(k); return true; };
  S.ms = () => 600;
  const board = { state: { said: false, voiced: false }, setState(x) { this.state = Object.assign({}, this.state, x); } };
  C.listen(board, 'w:maitei');
  run(now + 30000);
  const written = board.state.said && !board.state.voiced && !played.length;
  run(now + 15000);
  if (!written || played.join() !== 'w:maitei') problems.push('a word due 40 s before its voice file comes is not kept written and then played: written ' + written + ', played ' + played.join());
  /* a board that moved on meanwhile (said turned off) plays nothing when the file comes */
  played.length = 0; inAt = now + 20000;
  const board2 = { state: { said: false, voiced: false }, setState(x) { this.state = Object.assign({}, this.state, x); } };
  C.listen(board2, 'w:maitei');
  run(now + 5000);
  board2.setState({ said: false });
  run(now + 30000);
  if (played.length) problems.push('a word whose board moved on is played when its voice file comes');
  Object.assign(S, was);
  global.setTimeout = realSet; global.clearTimeout = realClear; Date.now = realNow;
}

/* the step a test or a screenshot asks for (tpCourse.sampleOf): a game is opened only on a night that plays it on that
   track (the tongue twister is night 2's, the rhyme game night 1's), and tests/runlogic.js fails such a step, or a
   step another board shows, rather than check the board's own mode in its place */
{
  const sample = (x) => { window.__tpSample = x; const v = C.sampleOf(); delete window.__tpSample; return v; };
  [{ id: 'g2u06n1', game: 'twister', track: 'L1' }, { id: 'g2u06n2', game: 'rhyme', track: 'L2' }, { id: 'g2u06n3', game: 'catch', track: 'L1' },
    { id: 'g3u01n1', game: 'house', track: 'L2' }, { id: 'g3u01n3', game: 'order', track: 'L2' }, { id: 'g3u03n2', game: 'jars', track: 'L2' },
    { id: 'g3u04n1', game: 'day', track: 'BI' }, { id: 'g3u05n1', game: 'stars', track: 'L2' }, { id: 'g3u05n2', game: 'why', track: 'L1' },
    { id: 'g3u06n1', game: 'riddle', track: 'L2' }, { id: 'g3u06n2', game: 'verse', track: 'L1' }, { id: 'g3u06n3', game: 'who', track: 'BI' }].forEach((x) => {
    if (sample(x)) problems.push('tpCourse.sampleOf opens ' + x.game + ' on ' + x.id + ' (' + x.track + '), a night that does not play it there');
  });
  [{ id: 'g2u06n2', game: 'twister', track: 'L1' }, { id: 'g2u06n3', game: 'catch', track: 'L2' }, { id: 'g2u06n3', game: 'pairs', track: 'L1' },
    { id: 'g3u01n1', game: 'use', track: 'BI' }, { id: 'g3u01n2', game: 'house', track: 'L1' }, { id: 'g3u01n3', game: 'sentence', track: 'L2' },
    { id: 'g3u03n1', game: 'jars', track: 'L1' }, { id: 'g3u03n2', game: 'letters', track: 'L2' }, { id: 'g3u04n1', game: 'steps', track: 'L2' },
    { id: 'g3u04n2', game: 'day', track: 'BI' }, { id: 'g3u05n1', game: 'why', track: 'BI' }, { id: 'g3u05n2', game: 'wh', track: 'L1' },
    { id: 'g3u05n3', game: 'stars', track: 'L2' }, { id: 'g3u06n1', game: 'who', track: 'BI' }, { id: 'g3u06n2', game: 'riddle', track: 'L1' },
    { id: 'g3u06n2', game: 'mine', track: 'L2' }, { id: 'g3u06n3', game: 'verse', track: 'BI' }].forEach((x) => {
    const v = sample(x);
    if (!v || v.game !== x.game || v.step.id !== x.id) problems.push('tpCourse.sampleOf does not open ' + x.game + ' on ' + x.id + ' (' + x.track + ')');
  });
  const { spawnSync } = require('child_process');
  const runs = [['{"id":"g2u06n1","game":"twister","track":"L1"}', 'Say', 1], ['{"id":"g2u06n1","game":"rhyme","track":"L2"}', 'Say', 1], ['{"id":"g2u06c","track":"L2"}', 'Meet', 1],
    ['{"id":"g2u06n1","game":"rhyme","track":"L2"}', 'Pick', 0], ['{"id":"g2u06n1","track":"L2"}', 'Meet', 0], ['{"id":"g2u06c","track":"L2"}', 'Check', 0],
    ['{"id":"g3u01n2","game":"house","track":"L2"}', 'Order', 1], ['{"id":"g3u01n3","game":"steps","track":"L1"}', 'Order', 0], ['{"id":"g3u01n3","game":"sentence","track":"L2"}', 'Build', 0],
    ['{"id":"g3u03n2","game":"letters","track":"L2"}', 'Jars', 1], ['{"id":"g3u03n3","game":"jars","track":"BI"}', 'Jars', 0], ['{"id":"g3u04n2","game":"day","track":"L1"}', 'Day', 0],
    ['{"id":"g3u05n1","game":"why","track":"L2"}', 'Stars', 1], ['{"id":"g3u05n1","game":"why","track":"L1"}', 'Why', 0], ['{"id":"g3u05n3","game":"stars","track":"BI"}', 'Stars', 0],
    ['{"id":"g3u06n2","game":"mine","track":"L2"}', 'Riddle', 1], ['{"id":"g3u06n1","game":"who","track":"L1"}', 'Who', 0], ['{"id":"g3u06n2","game":"riddle","track":"L2"}', 'Riddle', 0],
    ['{"id":"g3u06n2","game":"mine","track":"BI"}', 'Mine', 0], ['{"id":"g3u06n3","game":"verse","track":"L2"}', 'Verse', 0]];
  runs.forEach(([x, board, want]) => {
    const r = spawnSync(process.execPath, ['tests/runlogic.js', 'project/' + board + '.dc.html'], { env: Object.assign({}, process.env, { TP_SAMPLE: x }), encoding: 'utf8' });
    if (r.status !== want) problems.push('runlogic.js on ' + board + ' with TP_SAMPLE ' + x + ' exits ' + r.status + ', not ' + want + ': ' + String(r.stdout).trim().split('\n')[0]);
  });
}

console.log(problems.length ? 'PROBLEMS:\n' + problems.slice(0, 40).join('\n') + (problems.length > 40 ? '\n… ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

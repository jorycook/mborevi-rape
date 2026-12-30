/* The word pictures as the app has them (project/tp-pics.js) and draws them (tpCourse.pic): every picture has at most
   six outlined fills, since tpCourse.pic keeps f0 to f5 and drops a seventh without a word; every word of every lesson
   has its picture; every scene card shows its own scene, of a relation its ref allows, and the scene of every relation
   that ref allows is drawn (the place game shows them side by side); project/tp-pics.js is what tools/art/pics.js
   writes now, and so are the pictures that the scenes of the tales have in their own board, and nobody in a scene is an
   empty box. And two picture fixes stay fixed: asking leave has pictures of its own, apart from the thing and the wish
   (2.º grado «Aikotevẽ»), and a word written the same is drawn the same in every grade (Preescolar's «Mba'éichapa?» is
   the question picture, as in 1.º grado, and «Mba'éichapa nde réra?» has its own). A word that has a picture of its
   name shows that one; and two words show one picture only where one is the other in a phrase, or in another form (each
   pair of those is written below): a child would learn the wrong name of a thing. And every game has a picture of its
   own (g:…), which tonight's list shows beside its title, and no word has one of those. Fails (exit code 1) on any.
   What each scene shows is what tests/scenes.json has. After a change that is meant, node tests/test-pics.js --write
   takes that snapshot again, and says what is new, changed or gone: look at those scenes, then commit it with the change.
   Usage: node tests/test-pics.js [--write] */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
global.DCLogic = class { constructor() { this.props = {}; this.state = {}; } };
['tp-course.js', 'tp-grades.js', 'tp-pics.js'].forEach((f) => require('../project/' + f));
const C = window.tpCourse;
const PICS = window.__tpPics, SCENES = window.__tpScenes || {};
const problems = [];

/* six outlined fills at most, each drawn by the app */
Object.keys(PICS).forEach((k) => {
  const p = PICS[k];
  if (!Array.isArray(p.f) || !p.f.length) { problems.push(k + ': no outlined fill'); return; }
  if (p.f.length > 6) problems.push(k + ': ' + p.f.length + ' outlined fills, the app draws six (the rest would be dropped)');
  p.f.forEach((l, i) => { if (!l.fill || !l.d || l.d === 'M0 0') problems.push(k + ': fill ' + i + ' is empty'); });
  const drawn = C.pic(k);
  const shown = [0, 1, 2, 3, 4, 5].filter((i) => drawn['f' + i].fill !== 'none').length;
  if (shown !== Math.min(6, p.f.length)) problems.push(k + ': the app draws ' + shown + ' of its ' + p.f.length + ' fills');
});

/* every word's picture, and every scene's */
const words = [];
C.ORDER().forEach((g) => C.units(g).forEach((u) => (u.nights || []).forEach((n, k) => (n.words || []).forEach((w) => words.push({ g, u: u.n, night: k + 1, w })))));
words.forEach(({ g, u, w }) => {
  const key = w.pic || w.gn;
  if (!PICS[key]) problems.push(g + ' unit ' + u + ' «' + w.gn + '»: no picture ' + key);
  const sc = w.scene;
  if (!sc && C.sceneOf(key)) problems.push(g + ' unit ' + u + ' «' + w.gn + '»: a scene picture (' + key + ') on a card with no scene');
  if (!sc) return;
  if (key !== C.sceneKey(sc)) problems.push('«' + w.gn + '»: its picture is ' + key + ', its scene ' + C.sceneKey(sc));
  const rels = SCENES[sc.ref] || [];
  if (rels.indexOf(sc.rel) < 0) problems.push('«' + w.gn + '»: ' + sc.ref + ' allows ' + (rels.join(', ') || 'nothing') + ', not ' + sc.rel);
  if (!PICS[sc.obj] || !PICS[sc.ref]) problems.push('«' + w.gn + '»: no picture of ' + (!PICS[sc.obj] ? sc.obj : sc.ref) + ', which its scene is made of');
  rels.forEach((rel) => { const v = C.sceneKey({ obj: sc.obj, rel, ref: sc.ref }); if (!PICS[v]) problems.push('«' + w.gn + '»: the place game shows ' + v + ', which is not drawn'); });
});
/* every other picture a night names, wherever its games keep it: whoever is meant and what is said of them, a riddle's
   things, what a poem is made of (each of these is drawn by its word where it names none). With one missing, the whole
   unit would show as being written (tpCourse.fitPics) */
C.ORDER().forEach((g) => C.units(g).forEach((u) => (u.nights || []).forEach((n, k) => {
  const at = g + ' unit ' + u.n + ' night ' + (k + 1), v = n.verse || {};
  const named = (x) => {
    if (!x || typeof x !== 'object') return;
    if (typeof x.pic === 'string' && x.pic && !PICS[x.pic]) problems.push(at + ': no picture ' + x.pic);
    Object.keys(x).forEach((i) => named(x[i]));
  };
  Object.keys(n).filter((i) => i !== 'words').forEach((i) => named(n[i]));
  [].concat((n.who || {}).list || [], (n.riddles || []).map((r) => r.word), n.things || [], v.who || [], v.a || [], v.b || [], v.end || []).forEach((w) => {
    if (!w.pic && !PICS[w.gn]) problems.push(at + ' «' + w.gn + '»: no picture ' + w.gn);
  });
})));
Object.keys(SCENES).forEach((ref) => SCENES[ref].forEach((rel) => {
  if (['on', 'under', 'in', 'beside', 'near', 'far'].indexOf(rel) < 0) problems.push('__tpScenes: ' + ref + ' allows ' + rel + ', which no scene says in Spanish');
}));

/* the app's pictures are the ones tools/art/pics.js draws now (a change there exported, with the scenes it allows) */
{
  const now = require('../tools/art/pics.js').exportData();
  const keys = (o) => Object.keys(o).sort().join(',');
  if (keys(now.pics) !== keys(PICS)) problems.push('project/tp-pics.js does not have the pictures tools/art/pics.js draws: export them again (docs/pictures.md)');
  else Object.keys(PICS).forEach((k) => { if (JSON.stringify(now.pics[k]) !== JSON.stringify(PICS[k])) problems.push(k + ': project/tp-pics.js differs from tools/art/pics.js (export them again)'); });
  if (JSON.stringify(now.scenes) !== JSON.stringify(SCENES)) problems.push('window.__tpScenes differs from the relations tools/art/pics.js allows');

  /* the scenes' own pictures (STAGE in tools/art/pics.js) are in the scenes' board, as drawn now; nothing else names
     one of them, and none that only the scenes name is left with the words', where the first screen waits for it (but
     for the older ones, which an older copy of that board looks for there) */
  const fs = require('fs'), text = (f) => fs.readFileSync(f, 'utf8');
  const BEFORE = ['ñandu guasu-tired', "ka'i-run", "ka'i-look", 'jaguarete-hasy', 'jaguarete-oops', 'guasu-walk'];
  const script = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(text('project/Scene.dc.html'))[1];
  const { OWN, SCENES: STORIES, Component } = new Function(script + '\nreturn { OWN, SCENES, Component };')();
  if (JSON.stringify(OWN) !== JSON.stringify(now.stage)) problems.push('project/Scene.dc.html does not have the scenes\' own pictures as tools/art/pics.js draws them: export them again (docs/pictures.md)');
  const others = fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f) && f !== 'Scene.dc.html').map((f) => 'project/' + f)
    .concat(['project/tp-course.js', 'project/tp-grades.js', 'project/tp-sky.js', 'index.html']);
  const names = (f, k) => ["'" + k.replace(/'/g, "\\'") + "'", '"' + k + '"', '`' + k + '`'].some((x) => all[f].indexOf(x) >= 0);
  const all = {}; others.concat('project/Scene.dc.html').forEach((f) => { all[f] = text(f).replace(/^const OWN = .*;$/m, ''); });
  Object.keys(OWN).filter((k) => k.indexOf('~') < 0).forEach((k) => {
    others.filter((f) => names(f, k)).forEach((f) => problems.push(k + ' is named in ' + f + ', and only the scenes have it (STAGE in tools/art/pics.js)'));
    if (!names('project/Scene.dc.html', k)) problems.push(k + ' is with the scenes, and none of them draws it');
  });
  Object.keys(PICS).map((k) => k.split('~')[0]).filter((k, i, l) => l.indexOf(k) === i && BEFORE.indexOf(k) < 0).forEach((k) => {
    if (names('project/Scene.dc.html', k) && !others.some((f) => names(f, k)) && !words.some((o) => (o.w.pic || o.w.gn) === k)) {
      problems.push(k + ' is drawn by the scenes alone: it belongs with them (STAGE in tools/art/pics.js), for the first screen waits for every picture here');
    }
  });
  /* each scene, drawn: nobody in it is an empty box; and who and what is seen in it, where, how large and what they do,
     what a bubble says and a word as it is written there are what the snapshot has. Nothing else would tell that
     nobody opens the door, or that no yerba mate grows before it, on the page that tells of it */
  const shown = {}, at = (x) => (/translate\(([^)]*)\)/.exec(x) || [])[1];
  const inside = (k) => { const x = parseFloat(at(k.at)); return !!k.o && x < 352 && x + parseFloat(k.w) > 0; };
  Object.keys(STORIES).forEach((show) => {
    const board = new Component(); board.props = { show };
    const v = board.renderVals(), sc = STORIES[show];
    (sc.cast || []).forEach((k, i) => { if (!v.cast[i].a.has) problems.push('the scene ' + show + ': no picture ' + k.pic); });
    if (sc.says && sc.says.pic && !v.says.p.has) problems.push('the scene ' + show + ': no picture ' + sc.says.pic + ' in its bubble');
    shown[show] = [[sc.at, sc.when, sc.open && 'open', sc.other && 'the other door', v.glow.on && 'glows at ' + v.glow.x + ' ' + v.glow.y].filter(Boolean).join(', ')]
      .concat(v.cast.map((k, i) => (inside(k) ? [sc.cast[i].pic, at(k.at), k.w, k.face !== 'none' && 'turned', sc.cast[i].act].filter(Boolean).join(' ') : '')).filter(Boolean),
        v.tapir.on && inside({ at: v.tapir.at, w: v.tapir.size, o: 1 }) ? "Mborevi'i " + [v.tapir.pose, at(v.tapir.at), v.tapir.size].join(' ') : [],
        v.says.on ? 'says ' + (sc.says.pic || v.says.sign) + ' ' + v.says.x + ' ' + v.says.y : [],
        v.word.on ? 'the word ' + v.word.rows.map((r) => r.parts.map((p) => p.t + (p.bg === 'none' ? '' : '*')).join('|')).join(' / ') : [],
        (sc.prints || []).length ? sc.prints.length + ' prints' : []);
  });
  require('./snapshot.js').keep('tests/scenes.json', shown, problems);
  /* and nobody walks or runs backwards from one scene to the next: whoever does either, or is drawn running, goes
     right, or left where turned (one who would have to go backwards is in their place at once: here) */
  Object.keys(STORIES).forEach((show) => {
    const next = show.replace(/\d+$/, (n) => +n + 1), to = STORIES[next];
    if (to) (to.cast || []).forEach((k, i) => {
      const was = (STORIES[show].cast || [])[i], who = (x) => x.pic.split(/[-~]/)[0];
      if (!was || k.here || k.o === 0 || who(was) !== who(k) || (['walk', 'run'].indexOf(k.act) < 0 && !/-run$/.test(k.pic)) || Math.abs(k.x - was.x) <= 20) return;
      if (k.x > was.x === !!k.flip) problems.push('the scene ' + next + ': ' + k.pic + ' goes backwards, from ' + was.x + ' to ' + k.x);
    });
  });
}

/* asking leave (2.º grado unit 3, night 2) has its own picture: neither the thing's (y, the water) nor the wish's
   (Hay'use, Akaruse), and the rounds can show them together (they are no look-alike group) */
{
  const find = (g, gn) => { const x = words.find((o) => o.g === g && o.w.gn === gn); return x ? x.w.pic || x.w.gn : null; };
  [[["Ikatúpa hay'u?", "Hay'use", 'y'], 'water'], [['Ikatúpa akaru?', 'Akaruse'], 'eating']].forEach(([list, what]) => {
    const pics = list.map((gn) => find('g2', gn));
    if (pics.some((p) => !p)) problems.push('2.º grado: a word of asking leave for ' + what + ' is missing: ' + list.join(', '));
    else pics.slice(1).forEach((p, i) => {
      if (p === pics[0]) problems.push('2.º grado, ' + what + ': asking leave («' + list[0] + '») has the picture of «' + list[i + 1] + '» (' + p + ')');
      else if (C.alike(pics[0], p)) problems.push('2.º grado: asking leave (' + pics[0] + ') is kept from ' + p + ' as a look-alike, so no round can contrast them');
    });
  });
  const a = find('g2', "Ikatúpa hay'u?"), b = find('g2', 'Ikatúpa akaru?');
  if (a && a === b) problems.push('2.º grado: asking leave to drink and to eat share a picture');
}

/* every game's own picture, by its name in C.GAMES, no two games with one drawing; and none of them on a word's card */
{
  const by = {};
  Object.keys(C.GAMES).forEach((k) => {
    const key = C.GAMES[k].pic;
    if (key !== 'g:' + k || !PICS[key]) { problems.push('the game ' + k + ': its picture is ' + key + (PICS[key] ? '' : ', which is not drawn')); return; }
    const drawn = JSON.stringify(PICS[key]);
    if (by[drawn]) problems.push('the games ' + by[drawn] + ' and ' + k + ' have one drawing'); else by[drawn] = k;
  });
  Object.keys(PICS).filter((k) => k.indexOf('g:') === 0 && !C.GAMES[k.slice(2)]).forEach((k) => problems.push(k + ' is no game\'s picture'));
  words.filter(({ w }) => (w.pic || w.gn).indexOf('g:') === 0).forEach(({ g, w }) => problems.push(g + ' «' + w.gn + '» has a game\'s picture'));
}

/* a word written the same is drawn the same in every grade (po is two words: «mano» and «cinco»); the child who waves
   is «Maitei» only; «Mba'éichapa nde réra?» has its own picture, apart from réra and the question */
{
  const by = {};
  words.forEach(({ g, w }) => { const k = C.fold(w.gn); (by[k] = by[k] || []).push({ g, pic: w.pic || w.gn, es: w.es }); });
  Object.keys(by).forEach((k) => {
    if (k === 'po') return;
    const pics = new Set(by[k].map((x) => x.pic));
    if (pics.size > 1) problems.push('«' + k + '» is drawn ' + by[k].map((x) => x.g + ' ' + x.pic).join(', '));
  });
  words.forEach(({ g, w }) => { if ((w.pic || w.gn) === 'maitei' && w.gn !== 'Maitei') problems.push(g + ' «' + w.gn + '» has the child who waves, which is «Maitei»'); });
  const own = words.filter(({ g, w }) => g === 'pre' && w.gn === "Mba'éichapa nde réra?").map(({ w }) => w.pic || w.gn);
  if (!own.length) problems.push("Preescolar: «Mba'éichapa nde réra?» is missing");
  own.forEach((p) => {
    if (['réra', 'porandu', 'maitei'].indexOf(p) >= 0) problems.push("Preescolar «Mba'éichapa nde réra?» has the picture " + p + ', which other words have');
    const others = words.filter(({ w }) => (w.pic || w.gn) === p && C.fold(w.gn) !== C.fold("Mba'éichapa nde réra?"));
    if (others.length) problems.push("the picture of «Mba'éichapa nde réra?» stands for " + others.map(({ w }) => '«' + w.gn + '»').join(', ') + ' too');
  });
}

/* a word and its picture go together: one drawn under a word's own name is that word's, and two words on one picture
   have a word in common («juru», «Che juru»), or are forms of one word («ake», «oke»), or a thing and the wish for it, written here */
{
  const TWO = [['iporã', 'iporãnte'], ['aguyje', 'aguyjevete'], ['che resa', 'tesa', 'hesa'], ['y', "hay'use"], ['okaru', 'akaruse'], ['oke', 'ake', 'pyhare ake']];
  const named = {}, by = {}, parts = (gn) => gn.split(/[^\p{L}'\u0303]+/u).filter((x) => x.length > 1);
  Object.keys(PICS).forEach((k) => { named[C.fold(k)] = k; });
  C.ORDER().forEach((g) => C.units(g).forEach((u) => (u.nights || []).forEach((n) => [].concat(n.words || [], n.more || [], n.day || [], n.steps || []).forEach((w) => {
    const key = w.pic || w.gn, gn = C.fold(w.gn);
    (by[key] = by[key] || new Set()).add(gn);
    /* («po» is «mano» and «cinco») */
    if (named[gn] && named[gn] !== key && !(gn === 'po' && key === 'n5')) problems.push(g + ' unit ' + u.n + ' «' + w.gn + '» has the picture ' + key + ', and there is one of its own');
  }))));
  Object.keys(by).forEach((k) => {
    const all = [...by[k]];
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
      if (parts(a).some((x) => parts(b).indexOf(x) >= 0) || TWO.some((p) => p.indexOf(a) >= 0 && p.indexOf(b) >= 0)) return;
      problems.push('«' + a + '» and «' + b + '» have one picture, ' + k);
    }));
  });
}

console.log(Object.keys(PICS).length + ' pictures, ' + Object.keys(PICS).filter((k) => C.sceneOf(k)).length + ' of them scenes, ' + Object.keys(C.GAMES).length + ' the games\'; the most outlined fills: ' + Math.max(...Object.keys(PICS).map((k) => PICS[k].f.length)));
console.log(problems.length ? 'PROBLEMS:\n' + problems.slice(0, 40).join('\n') + (problems.length > 40 ? '\n… ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

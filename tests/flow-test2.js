process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
window.__tpSalt = ''; /* the same game at every play */
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs'); const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const timers = []; global.setTimeout = (fn) => { timers.push(fn); return 1; }; global.clearTimeout = () => {};
const flush = () => { while (timers.length) timers.shift()(); };
const load = (name) => { const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8'); const js = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1]; return new Function(js + '\nreturn Component;')(); };
const E = { preventDefault() {} };
let finished = [];
/* a game that does not reach its end is a problem: they are listed at the end, and the run then fails (exit code 1) */
const problems = [];
process.on('exit', () => {
  console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
  if (problems.length) process.exitCode = 1;
});
const act = Object.assign({}, C.handlers(() => ({}), () => {}), { finish: (k) => finished.push(k), checked: (a, b) => finished.push('checked ' + a + '/' + b), go: () => {}, open: () => {} });
let now = 1e12; Date.now = () => now;
function play(track, grade, id, game, check) {
  const st = Object.assign(C.sample(grade, track, C.sessions(grade).findIndex((s) => s.id === id)), { cur: id, game });
  const app = C.view(st);
  const scr = game ? C.GAMES[game].screen : 'Check';
  const c = new (load(scr))({ app, act });
  let v = c.renderVals();
  if (check) check(v, c);
  /* to the end: the story to its end card when it has one (finished), else to its last page */
  for (let i = 0; i < 80 && !v.finished && !(v.last && !('finished' in v)); i++) {
    now += 1000;
    if (scr === 'Meet') v.next();
    else if (scr === 'Pick' || scr === 'Check') v.options.forEach((o) => o.pick());
    else if (scr === 'Build' || scr === 'Letters') v.keys.forEach((k) => k.tap());
    else if (scr === 'Say') { v.mic.tap(); v = c.renderVals(); v.mic.tap(); v = c.renderVals(); v.forward(E); }
    else if (scr === 'Story') v.forward(E);
    else if (scr === 'YesNo') v.answers.forEach((o) => o.pick());
    else if (scr === 'Catch') v.stars.forEach((o) => o.pick());
    else if (scr === 'Order') v.cards.forEach((o) => o.pick());
    else if (scr === 'Pairs') { const n = v.cards.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { v = c.renderVals(); v.cards[a].flip(); v = c.renderVals(); v.cards[b].flip(); flush(); } }
    flush(); v = c.renderVals();
  }
  (v.done || v.forward)(E);
  const end = v.finished === undefined ? '' : (v.finished ? 'finished' : (v.last ? 'last page' : 'NOT FINISHED'));
  if (end === 'NOT FINISHED') problems.push(track + ' ' + id + ' ' + scr + ' NOT FINISHED');
  console.log(track, id, scr, '->', finished[finished.length - 1], end, v.announce ? '| ' + v.announce : '');
}
const oralPairs = (v) => {
  const kinds = [...new Set(v.cards.map((c) => c.kind || (c.showWord ? 'word' : 'pic')))].sort().join(' + ');
  console.log('   pairs deck: ' + ({ 'pic + sound': 'sound + picture (by ear)', pic: 'picture + picture', 'pic + word': 'picture + word (reading)' }[kinds] || kinds));
};
/* 1.º grado: its first unit is played by ear on every track, the alphabet unit is unit 2, and a child with Guarani
   at home reads and builds from unit 3 (the family) */
play('L1', 'g1', 'g1u01n1', 'pick');
play('L1', 'g1', 'g1u03n1', 'read');
play('L1', 'g1', 'g1u03n3', 'build');
play('L1', 'g1', 'g1u02n1', 'letters');
play('L1', 'g1', 'g1u02n2', 'letters');
play('BI', 'g1', 'g1u02n3', 'letters');
play('L1', 'g1', 'g1u04n3', 'build');
play('BI', 'g1', 'g1u06n2', 'build');
play('L2', 'g1', 'g1u01n1', 'say');
play('L2', 'g1', 'g1u03n1', 'say');
/* by ear, a night with one word heard (the others held): that word, then words heard with the night's pictures or met
   on the nights before */
play('L2', 'g1', 'g1u04n1', 'say');
play('L2', 'g1', 'g1u08n3', 'story');
/* the puso night by ear has one word heard: the same picture twice; read, a picture and its word */
play('L2', 'g1', 'g1u02n3', 'pairs', oralPairs);
play('L1', 'g1', 'g1u02n3', 'pairs', oralPairs);
play('L2', 'g2', 'g2u01n1', 'pick');
play('L2', 'pre', 'preu01n1', 'pick');
play('L2', 'pre', 'preu02n2', 'pairs', oralPairs);
play('L2', 'pre', 'preu06n3', 'story');
/* the story's pictures put in order, after the story: by ear (Preescolar), and on a night read (1.º grado, Guarani at
   home) */
play('L2', 'pre', 'preu06n3', 'order');
play('L1', 'g1', 'g1u08n3', 'order');
play('L1', 'g1', 'g1u05c', null, (v) => console.log('   big star mode: ' + (v.readMode ? 'read' : 'listen')));
play('L2', 'g1', 'g1u05c', null, (v) => console.log('   big star mode: ' + (v.readMode ? 'read' : 'listen')));
play('L1', 'g1', 'g1u01c', null, (v) => console.log('   big star mode: ' + (v.readMode ? 'read' : 'listen') + ' (unit 1 is played by ear)'));
play('L2', 'pre', 'preu05c', null);
/* the new games: by ear and, for the catch, reading */
play('L2', 'pre', 'preu01n3', 'yesno');
play('L1', 'pre', 'preu03n3', 'yesno');
play('L2', 'g1', 'g1u06n3', 'yesno');
play('L2', 'g1', 'g1u03n2', 'catch');
play('L1', 'g1', 'g1u03n2', 'catch');
/* 2.º grado's letter nights («Pundie»): «¿Con qué letra empieza?» twice, then «¿Cuál está bien escrita?» */
play('L2', 'g2', 'g2u04n1', 'letters');
play('BI', 'g2', 'g2u04n2', 'letters');
play('L1', 'g2', 'g2u04n3', 'letters');

/* The same nights round by round, as the board deals them, over a few plays: «¿Con qué letra empieza?» shows the
   night's keys in their order and they are the keys, the space is the first letter and the right key is that letter
   (ch is one), and the Spanish under the picture waits for it; «¿Cuál está bien escrita?» offers exactly the word
   and its wrong spelling, each said with the marks that tell them apart, with no tiles, and the right key is the
   word, not always on the same side. 1.º grado's vowels («¿Con qué vocal empieza?», whose keys, title and question
   the board writes itself) the same as «¿Con qué letra empieza?»: the six vowels, the space the first letter, the
   right key its vowel (ó is o), and the Spanish waits for it too («agua» under «y» would point to the a). Every word
   is asked once a play (by ear, every word that can be heard); the misses come first, and after two the right key
   rings. */
const ACUTE = /[áéíóúýÁÉÍÓÚÝ]/, NASAL = /[ãẽĩõũỹÃẼĨÕŨỸ\u0303]/;
const VOWELS = { keys: ['a', 'e', 'i', 'o', 'u', 'y'], es: 'Las vocales', ask: '¿Con qué vocal empieza?' };
const Letters = load('Letters');
function letterRounds(track, grade, id) {
  const s = C.session(id);
  /* the vowels' night carries no keys, title nor question of its own (the board writes them) */
  const n = s.data.keys ? s.data : Object.assign({}, s.data, { keys: VOWELS.keys, es: VOWELS.es, ask: VOWELS.ask, rule: { gn: '' } });
  const vowels = n.letters === 'first';
  const asks = C.letterWords(s, C.isOral(s, track)).length;
  const sides = new Set();
  ['', 'a', 'b', 'c'].forEach((salt) => {
    window.__tpSalt = salt;
    const st = Object.assign(C.sample(grade, track, C.sessions(grade).findIndex((x) => x.id === id)), { cur: id, game: 'letters' });
    const c = new Letters({ app: C.view(st), act });
    let v = c.renderVals();
    const asked = [];
    for (let i = 0; i < 20 && !v.finished; i++) {
      const w = v.word, where = track + ' ' + id + ' «' + w.gn + '»';
      asked.push(w.gn);
      const strip = v.strip.map((x) => x.t), keys = v.keys.map((k) => k.t);
      if (strip.join(' ') !== n.keys.join(' ') || v.subtitle !== n.es || v.ask !== n.ask || v.rule.gn !== n.rule.gn) problems.push(where + ': the strip, title, ask or rule are not the night\'s: ' + strip.join(' ') + ' | ' + v.subtitle + ' | ' + v.ask);
      let want;
      if (n.letters === 'start' || vowels) {
        want = (C.letters(w.gn)[0] || '').toLowerCase();
        if (vowels) want = want.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (keys.join(' ') !== n.keys.join(' ')) problems.push(where + ': the keys are ' + keys.join(' ') + ', not the night\'s');
        if (!v.tilesMode || v.tiles[0].t !== '' || v.tiles.slice(1).some((x) => !x.t)) problems.push(where + ': the space is not the first letter: ' + v.tiles.map((x) => x.t || '_').join(''));
        if (v.glossVis !== 'hidden') problems.push(where + ': the Spanish «' + w.es + '» shows before the right key');
        /* nor does a screen reader hear it before then: not in the status line, the tiles, the speaker nor a key */
        const heardAs = [v.say.gn, v.say.es, v.tilesAria, v.listenAria, v.dotsAria].concat(v.keys.map((k) => k.aria)).join(' | ');
        const gloss = new RegExp('(^|[^\\p{L}])' + w.es.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}])', 'iu');
        if (gloss.test(heardAs)) problems.push(where + ': the Spanish «' + w.es + '» is said before the right key: ' + heardAs);
      } else {
        want = w.gn;
        sides.add(keys.indexOf(w.gn));
        if (keys.length !== 2 || keys.slice().sort().join('|') !== [w.gn, w.wrong].sort().join('|')) problems.push(where + ': offers ' + keys.join(', ') + ', not the word and «' + w.wrong + '»');
        if (v.tilesMode) problems.push(where + ': tiles on «¿Cuál está bien escrita?»');
        v.keys.forEach((k, j) => {
          const o = keys[1 - j] || '';
          const said = [['tilde', ACUTE], ['marca nasal', NASAL]].filter((m) => m[1].test(k.t) !== m[1].test(o));
          if (!said.length || k.aria.indexOf('Se escribe ' + k.t + ', ') !== 0 || said.some((m) => k.aria.indexOf((m[1].test(k.t) ? 'con ' : 'sin ') + m[0]) < 0)) problems.push(where + ': the key «' + k.t + '» is said «' + k.aria + '»');
        });
      }
      /* the wrong keys first: each shakes and stays out of play; after two misses the right key rings */
      const right = v.keys.findIndex((k) => k.t === want);
      v.keys.forEach((k, j) => { if (j !== right) { k.tap(); flush(); } });
      v = c.renderVals();
      if (c.state.right || right < 0 || v.keys.some((k, j) => j !== right && k.off !== 'true') || (v.keys.length > 2) !== !!v.keys[right].hint) problems.push(where + ': after the wrong keys, the right key «' + want + '» is ' + (right < 0 ? 'missing' : (v.keys[right].hint ? '' : 'not ') + 'ringing'));
      if (right >= 0) v.keys[right].tap();
      v = c.renderVals();
      if (!c.state.right) problems.push(where + ': «' + want + '» is not the right key');
      if (v.glossVis !== 'visible' || ((n.letters === 'start' || vowels) && v.tiles[0].t !== C.letters(w.gn)[0])) problems.push(where + ': after the right key, the Spanish or the letter does not show');
      /* Mborevi'i praises, then gives the word's meaning quoted: bare, «Ayudame» or «¡Nos vemos!» would be his words */
      if (v.say.es !== '¡Muy bien! «' + w.es + '».') problems.push(where + ': after the right key Mborevi\'i says «' + v.say.es + '», not the meaning quoted');
      flush(); v = c.renderVals();
    }
    if (!v.finished || asked.length !== (vowels ? asks : n.words.length) || !asked.length || new Set(asked).size !== asked.length) problems.push(track + ' ' + id + ' salt «' + salt + '»: asked ' + asked.join(', ') + (v.finished ? '' : ' and did not finish'));
  });
  if (n.letters === 'marks' && sides.size < 2) problems.push(track + ' ' + id + ': the right spelling is always on the same side');
  window.__tpSalt = '';
  console.log(track, id, 'Letters round by round (' + n.letters + '): checked');
}
['L1', 'L2', 'BI'].forEach((t) => ['g2u04n1', 'g2u04n2', 'g2u04n3'].forEach((id) => letterRounds(t, 'g2', id)));
['L1', 'L2', 'BI'].forEach((t) => letterRounds(t, 'g1', 'g1u02n1'));
/* 2.º grado unit 5 («Moõpa?»), every step before it done (C.sample): the place game on each night (night 2's card
   with no voice is read), its scene cards met, a dialogue */
play('L2', 'g2', 'g2u05n1', 'place');
play('BI', 'g2', 'g2u05n2', 'place');
play('L1', 'g2', 'g2u05n3', 'place');
play('L2', 'g2', 'g2u05n2', 'meet');
play('L1', 'g2', 'g2u05n1', 'say');
play('BI', 'g2', 'g2u05c', null);

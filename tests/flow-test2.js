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
    else if (scr === 'Say') { v.mic.tap(); now += 1000; v = c.renderVals(); v.mic.tap(); v = c.renderVals(); v.forward(E); }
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
play('L2', 'g1', 'g1u08n3', 'story');
/* the puso night by ear has one word heard: the same picture twice; read, a picture and its word */
play('L2', 'g1', 'g1u02n3', 'pairs', oralPairs);
play('L1', 'g1', 'g1u02n3', 'pairs', oralPairs);
play('L2', 'g2', 'g2u01n1', 'pick');
play('L2', 'pre', 'preu01n1', 'pick');
play('L2', 'pre', 'preu02n2', 'pairs', oralPairs);
/* by ear, a night with one of tonight's lines heard (its song has one line): that line, then words heard with the
   night's pictures */
play('L2', 'pre', 'preu02n3', 'say');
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
/* 2.º grado's letter nights («Pundie»): «Mba'éichapa oñepyrũ?» twice, then «Mba'éichapa ojehai?» */
play('L2', 'g2', 'g2u04n1', 'letters');
play('BI', 'g2', 'g2u04n2', 'letters');
play('L1', 'g2', 'g2u04n3', 'letters');

/* The same nights round by round, as the board deals them, over a few plays: «Mba'éichapa oñepyrũ?» shows the night's
   keys in their order and they are the keys, the space is the first letter and the right key is that letter (ch is
   one), and the Spanish under the picture waits for it; «Mba'éichapa ojehai?» offers exactly the word and its wrong
   spelling, each said with the marks that tell them apart, with no tiles, and the right key is the word, not always on
   the same side, nor always the one with a mark (the night's more). 1.º grado's vowels (whose keys and title the board
   writes itself) the same as «Mba'éichapa oñepyrũ?»: the six vowels, the space the first letter, the right key its
   vowel (ó is o), and the Spanish waits for it too («agua» under «y» would point to the a). Every word is asked once a
   play (by ear, every word that can be heard); the misses come first, and after two the right key rings. */
const ACUTE = /[áéíóúýÁÉÍÓÚÝ]/, NASAL = /[ãẽĩõũỹÃẼĨÕŨỸ\u0303]/;
const VOWELS = { keys: ['a', 'e', 'i', 'o', 'u', 'y'], es: 'Las vocales' };
const Letters = load('Letters');
let halves = 0;
function letterRounds(track, grade, id) {
  const s = C.session(id);
  /* the vowels' night carries no keys nor title of its own (the board writes them) */
  const n = s.data.keys ? s.data : Object.assign({}, s.data, { keys: VOWELS.keys, es: VOWELS.es, rule: { gn: '' } });
  const vowels = n.letters === 'first', ask = vowels || n.letters === 'start' ? "Mba'éichapa oñepyrũ?" : "Mba'éichapa ojehai?", own = n.words.concat(n.more || []);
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
      if (strip.join(' ') !== n.keys.join(' ') || v.subtitle !== n.es || v.ask.lang !== 'gn' || v.ask.text !== ask || v.rule.gn !== n.rule.gn) problems.push(where + ': the strip, title, ask or rule are not the night\'s: ' + strip.join(' ') + ' | ' + v.subtitle + ' | ' + v.ask.text);
      /* the night's rule whole, both halves of it where it has two (´ and ~, on «¿Cuál está bien escrita?») */
      const two = n.rule.two, parts = (x) => [x.a, x.gn, x.b].join('|');
      if (!vowels && (parts(v.rule) !== parts(n.rule) || !!v.rule2.on !== !!two || (two && parts(v.rule2) !== parts(two)))) problems.push(where + ': the rule reads «' + parts(v.rule) + '» «' + (v.rule2.on ? parts(v.rule2) : '') + '»');
      if (two) halves++;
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
    if (!v.finished || asked.length !== (vowels ? asks : own.length) || !asked.length || new Set(asked).size !== asked.length) problems.push(track + ' ' + id + ' salt «' + salt + '»: asked ' + asked.join(', ') + (v.finished ? '' : ' and did not finish'));
  });
  if (n.letters === 'marks' && sides.size < 2) problems.push(track + ' ' + id + ': the right spelling is always on the same side');
  if (n.letters === 'marks' && !own.some((w) => !ACUTE.test(w.gn) && !NASAL.test(w.gn))) problems.push(track + ' ' + id + ': the right spelling is always the one with a mark');
  window.__tpSalt = '';
  console.log(track, id, 'Letters round by round (' + n.letters + '): checked');
}
['L1', 'L2', 'BI'].forEach((t) => ['g2u04n1', 'g2u04n2', 'g2u04n3'].forEach((id) => letterRounds(t, 'g2', id)));
['L1', 'L2', 'BI'].forEach((t) => letterRounds(t, 'g1', 'g1u02n1'));
if (!halves) problems.push('no night has a rule of two halves');
/* 2.º grado unit 5 («Moõpa?»), every step before it done (C.sample): the place game on each night (every card has a
   clip, so every round is by ear; test-place.js tries a card with none), its scene cards met, a dialogue */
play('L2', 'g2', 'g2u05n1', 'place');
play('BI', 'g2', 'g2u05n2', 'place');
play('L1', 'g2', 'g2u05n3', 'place');
play('L2', 'g2', 'g2u05n2', 'meet');
play('L1', 'g2', 'g2u05n1', 'say');
play('BI', 'g2', 'g2u05c', null);

/* 2.º grado unit 6's rhyme game (Pick's rhyme mode), every step before it done, round by round as the board deals it,
   over a few plays, on every track: four rounds, two cards and then three, the poem's two pairs first and then two of
   the night's bank of pairs met before; the cue's word written under its tile (every 2.º grado track reads), the cards'
   words hidden until they are tapped; the right card the word the cue rhymes with, by the lessons' pairs (written
   here from the lessons, not taken from the board); every wrong card one word, with a picture and a clip, never ending
   in the cue's vowel (a nasal vowel as its plain one), never the cue or the right word, never a look-alike of either or
   of another card, never a picture twice; a double tap on a wrong card one miss, two misses ring the right card
   alone; the right card shows its word, the last syllable of it and of the cue marked alike, and Mborevi'i says
   «Iporãite!» with «ype» y «mbujape» terminan igual; a new deal at each play; «Jaha!» on the end card finishes the
   rhyme game. */
const Pick = load('Pick');
const lastVowel = (gn) => { const t = C.fold(gn).normalize('NFD').replace(/[̀-ͯ]/g, ''); for (let i = t.length - 1; i >= 0; i--) if ('aeiouy'.indexOf(t[i]) >= 0) return t[i]; return ''; };
const sylEnd = (w) => { const syl = w.syl && w.syl.length ? w.syl : [w.gn]; return syl[syl.length - 1]; };
function rhymeRounds(track) {
  const id = 'g2u06n1', s = C.session(id), at = C.sessions('g2').findIndex((x) => x.id === id);
  const tonight = (gn) => s.data.words.find((w) => C.fold(w.gn) === C.fold(gn));
  const pairs = (s.data.text.rhymes || []).map((p) => ({ a: tonight(p[0]), b: tonight(p[1]), taught: true }))
    .concat((s.data.rhymeBank || []).map((p) => ({ a: p[0], b: p[1], taught: false })));
  const pic = (w) => w.pic || w.gn;
  const deals = new Set();
  let rang = 0;
  ['', 'a', 'b', 'c'].forEach((salt) => {
    window.__tpSalt = salt;
    finished = [];
    const c = new Pick({ app: C.view(Object.assign(C.sample('g2', track, at), { cur: id, game: 'rhyme' })), act });
    c.componentDidMount();
    let v = c.renderVals();
    const deal = [];
    for (let r = 0; r < 8 && !v.finished; r++) {
      const where = track + ' ' + id + ' rhyme «' + salt + '» round ' + (r + 1);
      const cue = v.cue.head + v.cue.tail;
      const p = pairs.find((x) => C.fold(x.a.gn) === C.fold(cue) || C.fold(x.b.gn) === C.fold(cue));
      if (!p) { problems.push(where + ': the cue «' + cue + '» is no word of the night\'s pairs'); break; }
      const partner = C.fold(p.a.gn) === C.fold(cue) ? p.b : p.a, self = partner === p.a ? p.b : p.a;
      if (p.taught !== r < 2) problems.push(where + ': «' + cue + '» is ' + (p.taught ? 'a pair of the poem' : 'a pair of the bank') + ', not ' + (r < 2 ? 'of the poem' : 'of the bank'));
      if (!v.rhymeMode || !v.cue.wordOn || v.options.length !== (r ? 3 : 2) || v.titleGn !== C.GAMES.rhyme.gn) problems.push(where + ': ' + v.options.length + ' cards, cue written ' + v.cue.wordOn + ', title «' + v.titleGn + '»');
      if (v.options.some((o) => o.wordOn)) problems.push(where + ': a card\'s word shows before it is tapped');
      if (v.cue.aria !== 'Palabra: ' + self.gn + ' (' + self.es + ')') problems.push(where + ': the cue\'s tile is said «' + v.cue.aria + '»');
      const right = v.options.findIndex((o) => o.key === pic(partner));
      if (right < 0 || v.options.filter((o) => o.key === pic(partner)).length !== 1) { problems.push(where + ': «' + partner.gn + '», the word «' + cue + '» rhymes with, is not one card'); break; }
      deal.push(cue + '>' + v.options.map((o) => o.key).join(','));
      /* the wrong cards: each tapped (the first one twice: one miss), its word then shown; after two misses the right
         card rings alone */
      const keys = v.options.map((o) => o.key);
      if (new Set(keys).size !== keys.length) problems.push(where + ': a picture twice: ' + keys.join(', '));
      let misses = 0;
      v.options.forEach((o, k) => {
        if (k === right) return;
        now += 1000; c.renderVals().options[k].pick(); if (!misses) { now += 70; c.renderVals().options[k].pick(); }
        misses++;
        const w = c.renderVals().options[k];
        const gn = w.head + w.tail;
        if (!w.wordOn || !gn) { problems.push(where + ': the wrong card ' + w.key + ' tapped shows no word'); return; }
        const bad = [];
        if (/\s/.test(gn)) bad.push('more than one word');
        if (!(window.__tpPics || {})[w.key]) bad.push('no picture');
        if (!window.__tpVoiced['w:' + C.fold(gn)]) bad.push('no clip');
        if (lastVowel(gn) === lastVowel(cue)) bad.push('ends in «' + lastVowel(cue) + '» as «' + cue + '» does');
        if (C.fold(gn) === C.fold(cue) || C.fold(gn) === C.fold(partner.gn) || w.key === pic(self) || w.key === pic(partner)) bad.push('the cue or the right word');
        if (C.alike(w.key, pic(self)) || C.alike(w.key, pic(partner)) || keys.some((x, j) => j !== k && C.alike(w.key, x))) bad.push('a look-alike');
        if (bad.length) problems.push(where + ': the wrong card «' + gn + '» (' + w.key + '): ' + bad.join(', '));
      });
      v = c.renderVals();
      if (c.state.wrong.length !== misses) problems.push(where + ': ' + misses + ' wrong cards tapped (one twice) count ' + c.state.wrong.length + ' misses');
      if (misses >= 2) { rang++; if (!v.options[right].hint || v.options.some((o, k) => k !== right && o.hint)) problems.push(where + ': after two misses the right card does not ring alone'); }
      else if (v.options.some((o) => o.hint)) problems.push(where + ': a card rings after one miss');
      now += 1000; v.options[right].pick();
      v = c.renderVals();
      const o = v.options[right];
      if (!c.state.right) problems.push(where + ': «' + partner.gn + '» is not the right card');
      if (v.say.gn !== C.VOICE.good || v.say.es !== '«' + cue + '» y «' + partner.gn + '» terminan igual.') problems.push(where + ': after the right card Mborevi\'i says «' + v.say.gn + '» «' + v.say.es + '»');
      if (!o.wordOn || o.head + o.tail !== C.norm(partner.gn) || C.fold(o.tail) !== C.fold(sylEnd(partner)) || C.fold(v.cue.tail) !== C.fold(sylEnd(self)) || C.fold(o.tail) !== C.fold(v.cue.tail)) problems.push(where + ': the ends are not marked alike: «' + v.cue.head + '[' + v.cue.tail + ']» and «' + o.head + '[' + o.tail + ']»');
      if (o.tailBg === 'transparent' || v.cue.tailBg !== o.tailBg || v.options.some((x, k) => k !== right && x.tailBg !== 'transparent')) problems.push(where + ': the marks are ' + v.cue.tailBg + ' on the cue and ' + v.options.map((x) => x.tailBg).join(', ') + ' on the cards');
      flush(); v = c.renderVals();
    }
    if (!v.finished || deal.length !== C.RHYME_ROUNDS) problems.push(track + ' ' + id + ' rhyme «' + salt + '»: ' + deal.length + ' rounds, ' + (v.finished ? 'finished' : 'not finished'));
    v.done(E);
    if (finished.join() !== 'rhyme') problems.push(track + ' ' + id + ' rhyme «' + salt + '»: «Jaha!» finishes ' + (finished.join(', ') || 'nothing'));
    c.componentWillUnmount();
    deals.add(deal.join(' | '));
  });
  window.__tpSalt = '';
  if (deals.size < 2) problems.push(track + ' rhyme: the same deal at every play');
  if (!rang) problems.push(track + ' rhyme: no round with two misses');
  console.log(track, 'g2u06n1 rhyme round by round: checked (' + deals.size + ' deals in 4 plays)');
}
['L1', 'L2', 'BI'].forEach((t) => rhymeRounds(t));
play('L2', 'g2', 'g2u06n1', 'rhyme');
/* its big star: the rhyme and the lines first, then words brought back (test-bigstar.js checks the deal) */
play('L1', 'g2', 'g2u06c', null, (v, c) => console.log('   asks: ' + c.qList.map((q) => q.kind || (q.review ? 'a word brought back' : 'a word')).join(', ')));
play('BI', 'g2', 'g2u06c', null);

/* The big buttons of the path and the sky never send a child round in a circle, and a child's own grade with nights to
   play stays in sight (docs/games.md, «The child's own grade»), as the boards draw them (Main's card, the sky's first pick):
   - 2.º grado played through, 3.º grado with nights to play: the path opens the sky, which
     picks 3.º grado; with 3.º grado's written nights played too: the path's big button asks for 2.º grado's words again
     («Nemandu'ápa?», «¿Te acordás de sus palabras?»), a second one goes to 1.º grado («Jaha!» · «Ir a 1.º grado») while
     that has nights to play, and the sky stays on 2.º grado;
   - 3.º grado's written nights played while the rest of it is being written («Noches en preparación»): its big button
     goes to a grade with nights to play, else to its own to play again;
   - every written night played: the second button opens the sky on a sheet of units («Jaha!» · «Jugar otra vez»),
     to play one again: the child's own grade's, whichever the path is on, never the sky's pick alone, which stays on
     the grade in play;
   - beside an engine without those words (tpCourse.repaso) the big button is the second one's, as it was, and the sky
     picks 1.º grado; and so it is while the grade's voice is missing;
   - a grade played through whose next grade has nights to play: the path opens the sky, and the sky picks that grade;
   - below the child's own grade, the grade the sky picks at first sends them there as the path's button does (sent,
     below), and so does one they pick themselves while no grade above it has nights to play; with nights up there it
     does not;
   - a 2.º grado child sent to 1.º grado («Mientras tanto»: act.grade is told so, and it is kept: state.sent) while 2.º
     grado has nights to play (its unit 6, new): the path says «¡Hay noches nuevas en 2.º grado!» with a second button,
     «Jaha!» · «Ir a 2.º grado», and the sky picks 2.º grado; to a child who went to 1.º grado by themselves (they know
     those nights are there) it says «Tu grado es 2.º grado.», with the same button; neither to one whose own grade is
     the one in play;
   - …nor once the own grade has nothing left to play: then the same line tells a child sent there of a later grade's
     new nights («¡Hay noches nuevas en 3.º grado!», tpCourse.ahead), and a child of 4.º grado, whose own is still being
     written, of the nearest one below it; not one who went there by themselves, for whom they are no news. */
{
  const Main = load('Main'), Sky = load('Sky');
  const called = [];
  const spy = Object.assign({}, act, { grade: (g, sent) => called.push('grade ' + g + (sent === true ? ', sent' : '')), repaso: (g) => called.push('repaso ' + g), view: (n, g) => called.push('view ' + n + (g ? ' ' + g : '')),
    go: (to, from, more) => called.push('go ' + to + (more && more.sheet ? ' (sheet of ' + more.sheet + ')' : '')) });
  /* the steps of these grades done (C.sample: grade, how many steps), merged into the first; then more fields */
  const played = (gs, more) => {
    const out = Object.assign(C.sample(gs[0][0], 'L2', gs[0][1]), more);
    gs.slice(1).forEach(([g, n]) => { const x = C.sample(g, 'L2', n); Object.assign(out.done, x.done); Object.assign(out.checks, x.checks); });
    return out;
  };
  const ALL = (g) => C.sessions(g).length;
  const u6 = C.sessions('g2').findIndex((s) => s.unit === 6);
  const look = (label, st, want) => {
    called.length = 0;
    const card = new Main({ app: C.view(st), act: spy }).renderVals().card;
    const home = card.home || {};
    card.go(E);
    const big = called.join(', ');
    called.length = 0;
    if (home.on) home.go(E);
    const second = called.join(', ');
    const sky = new Sky({ app: C.view(st), act: spy }).renderVals().sel;
    called.length = 0;
    timers.length = 0;
    sky.go(E);
    flush();
    const there = called.join(', ');
    const got = { there, btn: card.btn + ' · ' + card.btnEs, sub: card.sub, big, home: home.on ? home.line + ' | ' + home.btn + ' · ' + home.btnEs + ' | ' + second : '', sky: sky.goAria };
    const bad = Object.keys(want).filter((k) => got[k] !== want[k]);
    if (bad.length) problems.push(label + ': ' + bad.map((k) => k + ' «' + got[k] + '», not «' + want[k] + '»').join('; '));
    console.log(label + ': ' + got.btn + (got.home ? ' | ' + got.home : '') + ' | sky: ' + got.sky);
  };
  /* 3.º grado written in part: its written steps come first, and the path goes on to «Noches en preparación» (with all of
     it written, the words of its last unit are put away meanwhile) */
  const last3 = C.sessions('g3').every((s) => s.ready) ? C.units('g3').slice(-1)[0].nights : [], words3 = last3.map((n) => n.words);
  last3.forEach((n) => { n.words = []; });
  const DONE3 = C.sessions('g3').filter((s) => s.ready).length;
  if (!DONE3 || DONE3 === ALL('g3') || C.sessions('g3').slice(0, DONE3).some((s) => !s.ready)) problems.push('3.º grado is not written in part, its first units first: these looks need another grade');
  look('2.º grado played through, 3.º grado with nights to play', played([['g2', ALL('g2')]], { home: 'g2' }),
    { btn: 'Yvága · Ver el cielo', sub: 'Encendiste todas las estrellas de Ñandu Pysã. Mirá el cielo: Mborevi\'i sigue caminando.', big: 'go Sky', home: '', sky: 'Jaha! Ir al camino de 3.º grado', there: 'grade g3' });
  const on1 = played([['g2', ALL('g2')], ['g3', DONE3]], { home: 'g2' });
  look('2.º grado played through and 3.º grado as far as it is written, 1.º grado not played', on1,
    { btn: "Nemandu'ápa? · ¡Vamos!", sub: 'Encendiste todas las estrellas de Ñandu Pysã.', big: 'repaso g2', home: '¿Te acordás de sus palabras? | Jaha! · Ir a 1.º grado | grade g1, sent', sky: 'Jaha! Ir al camino de 2.º grado', there: 'grade g2' });
  const plain = { btn: 'Jaha! · Ir a 1.º grado', sub: 'Encendiste todas las estrellas de Ñandu Pysã. Mientras tanto, jugá en 1.º grado.', big: 'grade g1, sent', home: '' };
  const repaso = C.repaso;
  delete C.repaso;
  look('…beside an engine that does not ask for them', on1, Object.assign({ sky: 'Jaha! Ir al camino de 1.º grado', there: 'grade g1, sent' }, plain));
  C.repaso = repaso;
  const lost = C.lost, site = window.__tpSite;
  C.lost = () => true; window.__tpSite = {};
  look('…while the voice of 2.º grado is missing', on1, plain);
  C.lost = lost;
  if (site) window.__tpSite = site; else delete window.__tpSite;
  look('3.º grado as far as it is written, 2.º grado not played', played([['g3', DONE3]], { home: 'g3' }),
    { btn: 'Jaha! · Ir a 2.º grado', sub: 'Mientras tanto, jugá en 2.º grado.', big: 'grade g2, sent', home: '', sky: 'Jaha! Ir al camino de 2.º grado', there: 'grade g2, sent' });
  const WRITTEN = [['g2', ALL('g2')], ['g1', ALL('g1')], ['pre', ALL('pre')], ['g3', DONE3]];
  look('3.º grado, every written night played', played(WRITTEN, { grade: 'g3', home: 'g3' }),
    { btn: 'Jaha! · Jugar otra vez', sub: 'Ya jugaste todo lo que está escrito. Mientras tanto, jugá otra vez las noches de 3.º grado.', big: 'view ' + C.sessions('g3')[DONE3 - 1].unit, home: '', sky: 'Jaha! Ir al camino de 3.º grado' });
  look('every written night played', played(WRITTEN, { home: 'g2' }),
    { btn: "Nemandu'ápa? · ¡Vamos!", sub: 'Encendiste todas las estrellas de Ñandu Pysã.', big: 'repaso g2', home: '¿Te acordás de sus palabras? | Jaha! · Jugar otra vez | go Sky (sheet of g2)', sky: 'Jaha! Ir al camino de 2.º grado', there: 'grade g2' });
  look('1.º grado played through, every written night played', played([['g1', ALL('g1')], ['g2', ALL('g2')], ['pre', ALL('pre')], ['g3', DONE3]], { home: 'g2' }),
    { btn: "Nemandu'ápa? · ¡Vamos!", sub: 'Encendiste todas las estrellas de Eichu.', big: 'repaso g1', home: '¿Te acordás de sus palabras? | Jaha! · Jugar otra vez | go Sky (sheet of g2)', sky: 'Jaha! Ir al camino de 1.º grado' });
  look('1.º grado played through, 2.º grado with nights to play', played([['g1', ALL('g1')]], { home: 'g1' }),
    { btn: 'Yvága · Ver el cielo', big: 'go Sky', home: '', sky: 'Jaha! Ir al camino de 2.º grado' });
  look('a 2.º grado child sent to 1.º grado, unit 6 new in 2.º grado', played([['g1', 2], ['g2', u6]], { grade: 'g1', home: 'g2', sent: 'g1' }),
    { btn: 'Jaha! · ¡Vamos!', home: '¡Hay noches nuevas en 2.º grado! | Jaha! · Ir a 2.º grado | grade g2', sky: 'Jaha! Ir al camino de 2.º grado' });
  look('a 2.º grado child sent to 1.º grado, at its big star', played([['g1', 3], ['g2', u6]], { grade: 'g1', home: 'g2', sent: 'g1' }),
    { btn: 'Jaha! · ¡Vamos!', home: '¡Hay noches nuevas en 2.º grado! | Jaha! · Ir a 2.º grado | grade g2', sky: 'Jaha! Ir al camino de 2.º grado' });
  [false, null, 'pre'].forEach((sent) => look('a 2.º grado child on 1.º grado by themselves (sent: ' + sent + ')', played([['g1', 2], ['g2', u6]], { grade: 'g1', home: 'g2', sent }),
    { btn: 'Jaha! · ¡Vamos!', home: 'Tu grado es 2.º grado. | Jaha! · Ir a 2.º grado | grade g2', sky: 'Jaha! Ir al camino de 2.º grado' }));
  /* (an engine that keeps nothing of it: the line shows as it did) */
  const older = played([['g1', 2], ['g2', u6]], { grade: 'g1', home: 'g2' });
  delete older.sent;
  look('…beside an engine that does not say', older, { home: '¡Hay noches nuevas en 2.º grado! | Jaha! · Ir a 2.º grado | grade g2' });
  look('a 1.º grado child on 1.º grado', played([['g1', 2]], { home: 'g1' }), { btn: 'Jaha! · ¡Vamos!', home: '', sky: 'Jaha! Ir al camino de 1.º grado' });
  look('a 3.º grado child sent to 2.º grado, 3.º grado with nights to play', played([['g2', 2]], { grade: 'g2', home: 'g3', sent: 'g2' }),
    { btn: 'Jaha! · ¡Vamos!', home: '¡Hay noches nuevas en 3.º grado! | Jaha! · Ir a 3.º grado | grade g3', sky: 'Jaha! Ir al camino de 3.º grado' });
  /* 2.º grado played through: a later grade's nights are news to a child who was sent below, once it has some */
  const through = [['g1', 2], ['g2', ALL('g2')]], news3 = { btn: 'Jaha! · ¡Vamos!', home: '¡Hay noches nuevas en 3.º grado! | Jaha! · Ir a 3.º grado | grade g3', sky: 'Jaha! Ir al camino de 3.º grado' }, no = { btn: 'Jaha! · ¡Vamos!', home: '', sky: 'Jaha! Ir al camino de 1.º grado' };
  look('a 2.º grado child sent to 1.º grado, 2.º grado played through', played(through, { grade: 'g1', home: 'g2', sent: 'g1' }), news3);
  look('…who went there by themselves', played(through, { grade: 'g1', home: 'g2', sent: false }), no);
  look('…with 3.º grado played as far as it is written', played(through.concat([['g3', DONE3]]), { grade: 'g1', home: 'g2', sent: 'g1' }), no);
  look('a 2.º grado child sent to 1.º grado, the last unit of 3.º grado new', played(through.concat([['g3', DONE3 - 1]]), { grade: 'g1', home: 'g2', sent: 'g1' }), news3);
  look('a 4.º grado child, whose own is still being written, sent to 1.º grado, the last unit of 3.º grado new', played(through.concat([['g3', DONE3 - 1]]), { grade: 'g1', home: 'g4', sent: 'g1' }), news3);
  look('…who went there by themselves', played(through.concat([['g3', DONE3 - 1]]), { grade: 'g1', home: 'g4', sent: false }), no);
  look('…with 3.º grado played as far as it is written', played(through.concat([['g3', DONE3]]), { grade: 'g1', home: 'g4', sent: 'g1' }), no);
  look('a 2.º grado child sent to 1.º grado: nights left in Preescolar, below it, are no news', played([['g1', 2], ['g2', ALL('g2')], ['g3', DONE3]], { grade: 'g1', home: 'g2', sent: 'g1' }), no);
  /* a grade below their own that the child picks on the sky, by its medallion: sent there only while no grade above it
     has nights to play */
  [['g3', DONE3, ', sent'], ['g3', DONE3 - 1, ''], ['g3', 0, '']].forEach(([g, n, sent]) => [['Preescolar', 'grade pre'], ['1.º grado', 'grade g1']].forEach(([label, want]) => {
    const c = new Sky({ app: C.view(played([['g2', ALL('g2')], [g, n]], { home: 'g2' })), act: spy });
    called.length = 0; timers.length = 0;
    c.renderVals().stops.filter((s) => s.aria.indexOf(label) === 0)[0].pick();
    c.renderVals().sel.go(E);
    flush();
    if (called.join(', ') !== want + sent) problems.push('on the sky, ' + label + ' picked by its medallion, ' + n + ' steps of 3.º grado played, calls «' + called.join(', ') + '», not «' + want + sent + '»');
  }));
  last3.forEach((n, i) => { n.words = words3[i]; });
  /* the sky opened on a grade's sheet of units (act.go's sheet): that grade picked, its sheet open */
  const st = Object.assign(played([['g2', ALL('g2')], ['g1', ALL('g1')], ['pre', ALL('pre')]], { home: 'g2' }), { screen: 'Sky', sheet: 'g1' });
  const sky = new Sky({ app: C.view(st), act: spy }).renderVals();
  if (!sky.sheet.on || sky.sheet.kicker !== 'JUGAR OTRA VEZ · 1.º GRADO' || sky.sel.goAria !== 'Jaha! Ir al camino de 1.º grado') problems.push('the sky opened on 1.º grado\'s sheet of units: sheet ' + (sky.sheet.on ? 'open, «' + sky.sheet.kicker + '»' : 'closed') + ', «' + sky.sel.goAria + '»');
  /* and the handlers: act.go to the sky with a sheet keeps it, any other move closes it */
  let kept = Object.assign({}, st, { screen: 'Main', sheet: null });
  const H = C.handlers(() => kept, (fn) => { kept = Object.assign({}, kept, fn(kept)); });
  now += 1000; H.go('Sky', null, { sheet: 'g2' });
  const opened = kept.sheet;
  now += 1000; H.go('Main');
  if (opened !== 'g2' || kept.sheet !== null) problems.push('act.go to the sky with the sheet of g2 keeps «' + opened + '», back on the path «' + kept.sheet + '»');
}

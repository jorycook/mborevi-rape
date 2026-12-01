/* Every round a child plays by ear asks a word that can be heard: its clip is in the voice index (window.__tpVoiced,
   written by tools/audio/voiced.js). The games are played here as the boards deal them, not as the engine is meant to:
   Pick, the big star, YesNo, Catch and Say on every night heard by ear, and Letters where the night gives it by ear,
   every track, over a few plays (salts). Pick and Say are also played on the nights the rotation gives another game
   (a game kept from before can still be opened there): where none of the night's words can be heard, Pick's rounds
   are read, never asked by ear, and Say takes the unit's words that can be heard. The big star brings back words of
   the grade's earlier units whose big star is lit: one in a grade's second unit, two from its third on, never with a
   picture already in the attempt, and the other pictures of such a question are of its own unit (so it is not the
   one picture from elsewhere among this unit's). Say's «Ehendu» shows only on a line that has a clip, on every night,
   and «Upéi» does not go from working to waiting while a line's clip is still on its way. Fails on a round that asks
   a word with no clip, on a round to read where a word could be heard, on a game with no round at all, and on a big
   star that does not mix as it should. */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const timers = []; global.setTimeout = (fn) => { timers.push(fn); return 1; }; global.clearTimeout = () => {};
const flush = () => { let n = 0; while (timers.length && n++ < 10000) timers.shift()(); };
const load = (name) => { const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8'); const js = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1]; return new Function(js + '\nreturn Component;')(); };
const B = { Pick: load('Pick'), Check: load('Check'), YesNo: load('YesNo'), Catch: load('Catch'), Say: load('Say'), Letters: load('Letters') };
let now = 1e12; Date.now = () => now;
const act = Object.assign({}, C.handlers(() => ({}), () => {}), { finish() {}, checked() {}, go() {}, open() {} });
const SALTS = 8;
const ROUNDS = 5;
const heard = (gn) => !!window.__tpVoiced['w:' + C.fold(gn)];
const problems = [];
let rounds = 0, mixed = 0, odd = 0;
const bad = (s, track, game, what) => { if (problems.length < 200) problems.push(s.id + ' ' + track + ' ' + game + ': ' + what); };

/* Pick and the big star, played round by round: every card tapped, so each round ends on its right answer. A child
   who does not read yet gets no round to read, unless none of the words can be heard (a kept Pick on a silent night) */
function playRounds(Board, app, s, track, game) {
  const c = new Board({ app, act });
  const words = game === 'check' ? C.unitWords(s.grade, s.unit) : (s.data.words || []);
  const some = words.some((w) => heard(w.gn));
  let v = c.renderVals();
  if (game === 'check') checkMix(c, app, s, track);
  let n = 0;
  const own = new Set(C.unitWords(s.grade, s.unit).map((w) => w.pic || w.gn));
  for (let i = 0; i < 30 && !v.finished; i++) {
    n++;
    /* a word brought back: its other pictures are not all of this unit, which would make it the odd one out */
    if (game === 'check' && v.target.review) {
      const others = v.options.map((o) => o.key).filter((k) => k !== v.target.picKey);
      if (others.length && others.every((k) => own.has(k))) { odd++; bad(s, track, game, 'brings back «' + v.target.gn + '» among this unit\'s pictures only: ' + others.join(', ')); }
    }
    if (v.listenMode) { rounds++; if (!heard(v.target.gn)) bad(s, track, game, 'asks «' + v.target.gn + '» by ear, which has no clip'); }
    else if (some) bad(s, track, game, 'gives «' + v.target.gn + '» to read to a child who does not read yet');
    now += 1000;
    v.options.forEach((o) => o.pick());
    flush();
    v = c.renderVals();
  }
  if (!n) bad(s, track, game, 'no round at all');
}

/* the big star's questions: C.REVIEW(unit) of them (when there are enough) are words of the grade's earlier units
   whose big star is lit, by ear only words that can be heard; no picture twice; five at most */
function checkMix(c, app, s, track) {
  const qs = c.qList || [];
  const oral = C.isOral(s, track);
  const pool = C.reviewWords(app, s.grade, s.unit, oral);
  const from = new Set(pool.map((w) => w.gn));
  const review = qs.filter((w) => w.review);
  /* written here, not taken from the engine: one in a grade's second unit, two from its third on */
  const want = s.unit >= 3 ? 2 : s.unit === 2 ? 1 : 0;
  review.forEach((w) => {
    if (!from.has(w.gn)) bad(s, track, 'check', 'brings back «' + w.gn + '», which is not from an earlier unit that is lit');
    if (oral && !heard(w.gn)) bad(s, track, 'check', 'brings back «' + w.gn + '» by ear, which has no clip');
  });
  const pics = qs.map((w) => w.picKey);
  if (new Set(pics).size !== pics.length) bad(s, track, 'check', 'the same picture twice in one attempt: ' + pics.join(', '));
  if (qs.length > ROUNDS) bad(s, track, 'check', qs.length + ' questions');
  if (review.length > want) bad(s, track, 'check', review.length + ' questions brought back, more than ' + want);
  if (review.length < want && new Set(pool.map((w) => w.picKey)).size >= want + ROUNDS) bad(s, track, 'check', 'only ' + review.length + ' of ' + want + ' questions brought back, though the earlier units have enough');
  mixed += review.length;
}

/* Say, line by line: by ear every line has a clip; on every night «Ehendu» shows on a line exactly when it has one */
function playSay(app, s, track, byEar) {
  const c = new B.Say({ app, act });
  let v = c.renderVals();
  let n = 0;
  for (let i = 0; i < 20 && !v.finished; i++) {
    n++;
    const has = heard(v.item.gn);
    if (byEar) { rounds++; if (!has) bad(s, track, 'say', 'asks to say «' + v.item.gn + '» by ear, which has no clip'); }
    if (v.ear.vis !== (has ? 'visible' : 'hidden') || v.ear.hidden !== (has ? 'false' : 'true')) bad(s, track, 'say', '«Ehendu» is ' + v.ear.vis + ' on «' + v.item.gn + '»' + (has ? ', which has a clip' : ', which has none'));
    now += 1000;
    v.next();
    flush();
    v = c.renderVals();
  }
  if (!n) bad(s, track, 'say', 'no line at all');
}

/* Letters by ear, key by key: every round asks a word that can be heard, and there are two rounds at least */
function playLetters(app, s, track) {
  const c = new B.Letters({ app, act });
  let v = c.renderVals();
  let n = 0;
  for (let i = 0; i < 20 && !v.finished; i++) {
    n++;
    rounds++;
    if (!heard(v.word.gn)) bad(s, track, 'letters', 'asks «' + v.word.gn + '» by ear, which has no clip');
    now += 1000;
    v.keys.forEach((k) => k.tap());
    flush();
    v = c.renderVals();
  }
  if (n < 2) bad(s, track, 'letters', n + ' rounds by ear');
}

for (const g of C.ORDER()) {
  const sessions = C.sessions(g);
  for (const track of ['L1', 'L2', 'BI']) {
    sessions.forEach((s, at) => {
      if (!s.ready) return;
      /* a night read: only Say's «Ehendu», where the rotation gives Say */
      if (!C.isOral(s, track)) {
        if (s.kind === 'night' && C.gamesFor(s, track).includes('say')) {
          window.__tpSalt = '';
          playSay(C.view(Object.assign(C.sample(g, track, at), { cur: s.id, game: 'say' })), s, track, false);
        }
        return;
      }
      for (let k = 0; k < SALTS; k++) {
        window.__tpSalt = 'ear' + k;
        const given = s.kind === 'check' ? ['check'] : C.gamesFor(s, track);
        const games = s.kind === 'check' ? ['check'] : ['pick', 'say'].concat(given.filter((x) => x === 'yesno' || x === 'catch' || x === 'letters'));
        games.forEach((game) => {
          const st = Object.assign(C.sample(g, track, at), { cur: s.id, game: game === 'check' ? null : game });
          const app = C.view(st);
          if (game === 'check') return playRounds(B.Check, app, s, track, game);
          if (game === 'pick') return playRounds(B.Pick, app, s, track, game);
          if (game === 'say') return k ? null : playSay(app, s, track, true);
          if (game === 'letters') return playLetters(app, s, track);
          if (game === 'yesno') {
            const list = new B.YesNo({ app, act }).plan();
            if (!list.length) bad(s, track, game, 'no round at all');
            list.forEach((q) => {
              rounds++;
              if (!heard(q.said.gn)) bad(s, track, game, 'names «' + q.said.gn + '» by ear, which has no clip');
              if (!heard(q.word.gn)) bad(s, track, game, 'shows «' + q.word.gn + '», whose word has no clip to be named with');
            });
            return;
          }
          const P = new B.Catch({ app, act }).plan(app);
          if (!P.n) bad(s, track, game, 'no round at all');
          if (P.listen) P.rounds.forEach((R) => { rounds++; if (!heard(R.target.gn)) bad(s, track, game, 'asks «' + R.target.gn + '» by ear, which has no clip'); });
        });
      }
    });
  }
}

/* Say on a slow line: while a line's clip is on its way, «Upéi» waits (it does not work at first and then stop while
   the late clip plays); once the line has been asked for and shows written, it works, and keeps working when the clip
   comes after all */
{
  const S = window.tpSound, was = { has: S.has, coming: S.coming, play: S.play, ms: S.ms };
  const s = C.session('preu01n1');
  const app = C.view(Object.assign(C.sample('pre', 'L2', 0), { cur: s.id, game: 'say' }));
  let came = false;
  S.has = () => came; S.coming = () => !came; S.play = () => true; S.ms = () => 800;
  window.__tpSalt = '';
  const c = new B.Say({ app, act });
  const before = c.renderVals().fwdOff;
  c.renderVals().listen();
  const written = c.renderVals().fwdOff;
  came = true;
  const after = c.renderVals().fwdOff;
  if (before !== 'true' || written !== 'false' || after !== 'false') problems.push('Say on a slow line: «Upéi» ' + [before, written, after].map((x) => (x === 'true' ? 'waits' : 'works')).join(', then ') + ' (waits while the clip is coming, then works once the line shows written, and still once the clip comes)');
  timers.length = 0;
  Object.assign(S, was);
}

console.log(rounds + ' rounds played by ear (' + SALTS + ' plays of every night and big star heard by ear); ' + mixed + ' big-star questions brought back from earlier units');
console.log(problems.length ? 'PROBLEMS:\n' + problems.slice(0, 40).join('\n') + (problems.length > 40 ? '\n… ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

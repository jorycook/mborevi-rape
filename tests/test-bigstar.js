/* The big star of every unit, as Check deals it: its questions (the attempt's words, in their order, the ones brought
   back from earlier units marked) and, round by round, whether the question is heard or read, or is about a letter of
   its word, and the pictures (or the letters) it shows, in their order. Every written unit but 2.º grado's unit 6 (the
   songs, rhymes and tongue twisters, whose questions have rules of their own, below) must deal exactly what
   tests/bigstar.json says, on every track, with three salts (three attempts), every unit before it lit (C.sample) and
   none lit (no word brought back, the unit's own words in their place). A unit added later fails until it is in the
   snapshot: node tests/test-bigstar.js --write takes the snapshot again, and says how many attempts are new, changed or
   gone. Only for a unit added, or a change meant to change a big star, such as a held clip approved (what is asked by
   ear follows the voice index). It was first taken from Check as it was before the rhyme and line questions came, and
   again since for the clips approved, for the pictures of a question asked in 1.º grado's units 6 to 8 (a raised hand
   and what is asked for, no longer the plain thing: 26 attempts changed), for 3.º grado's unit 1 (18 added), for its
   recipe's question, whose wrong pictures are now steps already done (its 18 changed), for 3.º grado's unit 2 (18
   added), for the pictures drawn again and the greetings people use in place of «Ko'ẽ porã» and its like (76 changed,
   then 109), for the wrong pictures of every other question, which came from the unit's last night first and now come
   from any of its nights alike (every attempt changed), for the wrong pictures that would have been right too
   (tpCourse.SHOWS: 55 changed, each asking the same word as before), for the questions on letters (1.º grado's unit 2,
   2.º grado's unit 4) and the fourth picture that every word has from 1.º grado on (every attempt but Preescolar's
   changed), for the picture of meat, red too, which is no longer a wrong one for «pytã» (4 changed), and for 3.º
   grado's units 3 and 4 (36 added).
   Then how often the right picture can be told without knowing the word, as the only one that is not of the unit's last
   night: in no more than 30 of 100 of any big star's questions (it was in up to 68).
   Then the words a child has missed, which come first (tpCourse.missedOf), and the picking games and the big star
   saying which they are (act.tried). Then 2.º grado's unit 6, whose big star asks about its texts first: a rhyme, a
   question on a line of one other night, a word of the night left over, two words brought back, no picture twice, and
   its fallbacks (below). */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const { out, lost } = require('./records.js'); /* whether a listener has taken a word's clip out since */
const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
global.setTimeout = () => 0; global.clearTimeout = () => {};
const load = (name) => { const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8'); const js = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1]; return new Function(js + '\nreturn Component;')(); };
const Check = load('Check'), Pick = load('Pick');
const act = Object.assign({}, C.handlers(() => ({}), () => {}), { finish() {}, checked() {}, go() {}, open() {} });
const FILE = 'tests/bigstar.json';
const TRACKS = ['L1', 'L2', 'BI'];
const SALTS = ['', 'a', 'b'];
const problems = [];

/* the units of the snapshot: every big star that can be played, but 2.º grado's unit 6 (its own rules, below) */
const NEW = ['g2u06c'];
const units = () => C.ORDER().flatMap((g) => C.sessions(g).map((s, at) => ({ s, at })).filter(({ s }) => s.kind === 'check' && s.ready && NEW.indexOf(s.id) < 0));

/* one attempt as the board deals it: its questions, then each round heard (L) or read (R), or on a letter of its word
   (A), its word (* when brought back from an earlier unit) and its pictures, or letters, in their order */
function attempt(s, at, track, salt, lit) {
  window.__tpSalt = salt;
  const st = Object.assign(C.sample(s.grade, track, at), { cur: s.id, game: null });
  if (!lit) st.checks = {};
  const c = new Check({ app: C.view(st), act });
  c.renderVals();
  const qs = c.qList || [];
  return qs.map((q, r) => {
    c.state = Object.assign({}, c.state, { r });
    const v = c.renderVals();
    return (q.kind === 'letter' ? 'A ' : v.readMode ? 'R ' : 'L ') + (q.review ? '*' : '') + q.gn + ' @' + q.picKey + ' | ' + v.options.map((o) => o.key || o.text).join(', ');
  });
}
const deal = () => {
  const out = {};
  units().forEach(({ s, at }) => TRACKS.forEach((track) => SALTS.forEach((salt) => [true, false].forEach((lit) => {
    out[s.id + ' ' + track + ' «' + salt + '»' + (lit ? '' : ' none lit')] = attempt(s, at, track, salt, lit);
  }))));
  window.__tpSalt = '';
  return out;
};

if (process.argv.includes('--write')) {
  const out = deal(), was = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const is = Object.keys(out), changed = is.filter((k) => k in was && JSON.stringify(was[k]) !== JSON.stringify(out[k]));
  fs.writeFileSync(FILE, JSON.stringify(out, null, 1) + '\n');
  console.log('wrote ' + FILE + ': ' + is.length + ' attempts, ' + is.filter((k) => !(k in was)).length + ' new, ' + changed.length + ' changed, ' + Object.keys(was).filter((k) => !(k in out)).length + ' gone');
  changed.slice(0, 20).forEach((k) => console.log('  changed: ' + k));
  process.exit(0);
}

/* the right picture is not the odd one out: over many attempts, how many questions on a word of the unit show two
   wrong pictures of its last night beside a right one that is not */
const ODD = 0.3;
let worst = ['', 0];
units().forEach(({ s, at }) => {
  const nights = C.sessions(s.grade).filter((x) => x.kind === 'night' && x.unit === s.unit).map((x) => x.data.words.map((w) => w.pic || w.gn));
  const last = nights[nights.length - 1];
  let n = 0, odd = 0;
  /* (forty plays on each track, and more of a star that asks of its nights' lines rather than of their words) */
  for (let k = 0; k < 40 || (n < 101 && k < 200); k++) TRACKS.forEach((t) => {
    attempt(s, at, t, 'odd' + k, true).forEach((q) => {
      const [, on, back, right, cards] = /^([ARL]) (\*?).*? @(.*?) \| (.*)$/.exec(q);
      if (on === 'A' || back || !nights.some((x) => x.indexOf(right) >= 0)) return;
      n++;
      if (last.indexOf(right) < 0 && cards.split(', ').every((x) => x === right || last.indexOf(x) >= 0)) odd++;
    });
  });
  if (odd / n > worst[1]) worst = [s.id, odd / n];
  /* (a unit with a word whose clip a listener has taken out asks fewer by ear: not held to it) */
  if (nights.length && [].concat(...C.sessions(s.grade).filter((x) => x.kind === 'night' && x.unit === s.unit).map((x) => x.data.words)).some(out)) return;
  if (!(n > 100) || odd / n > ODD) problems.push(s.id + ': in ' + odd + ' of ' + n + ' questions the right picture is the only one that is not of the unit\'s last night');
});
window.__tpSalt = '';
console.log('the right picture is the odd one out, by its night, in ' + Math.round(100 * worst[1]) + '% of the questions at most (' + worst[0] + ')');

const want = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const got = deal();
let same = 0;
Object.keys(want).forEach((k) => {
  const a = want[k], b = got[k];
  if (!b) { problems.push(k + ': no longer dealt'); return; }
  const i = a.findIndex((x, j) => x !== b[j]);
  if (i >= 0 || a.length !== b.length) problems.push(k + ': round ' + ((i >= 0 ? i : a.length) + 1) + ' deals «' + (b[i >= 0 ? i : a.length] || 'nothing') + '», not «' + (a[i >= 0 ? i : a.length] || 'nothing') + '»');
  else same++;
});
const fresh = Object.keys(got).filter((k) => !(k in want));
if (fresh.length) problems.push(fresh.length + ' attempts are not in the snapshot (' + [...new Set(fresh.map((k) => k.split(' ')[0]))].join(', ') + '): read what they deal, then node tests/test-bigstar.js --write');
console.log(same + ' of ' + Object.keys(want).length + ' attempts of every other unit deal what the snapshot says');

/* The words a child has missed come first. On every big star, track and a few attempts: with one word of the unit to go
   over (each that the attempt did not ask without it, nor show in a question about a text, whose picture and word no
   other of the unit has), it is asked whenever the attempt asks a word of the unit at all; with one of an earlier unit,
   it is brought back whenever a word is, and no more words are than before. */
{
  let own = 0, back = 0;
  C.ORDER().flatMap((g) => C.sessions(g).map((s, at) => ({ g, s, at }))).filter(({ s }) => s.kind === 'check' && s.ready).forEach(({ g, s, at }) => TRACKS.forEach((track) => SALTS.concat(['c', 'd']).forEach((salt) => {
    const oral = C.isOral(s, track), where = s.id + ' ' + track + ' «' + salt + '»';
    const ask = (missed) => {
      window.__tpSalt = salt;
      const c = new Check({ app: C.view(Object.assign(C.sample(g, track, at), { cur: s.id, game: null, missed: { [g]: missed } })), act });
      c.renderVals();
      window.__tpSalt = '';
      return c.qList;
    };
    const was = ask([]), words = C.unitWords(g, s.unit).map((w) => C.word(w));
    const alone = (w) => words.filter((x) => x.picKey === w.picKey || C.fold(x.gn) === C.fold(w.gn) || (w.turn && x.turn && x.turn.thing === w.turn.thing)).length === 1;
    const asked = (list, w) => list.some((q) => !q.kind && C.fold(q.gn) === C.fold(w.gn));
    const cards = (q) => (q.kind === 'rhyme' ? [q.rhyme.cue, q.rhyme.right].concat(q.rhyme.others) : q.kind === 'line' && q.text !== false ? [q].concat(q.line.foils) : [q]);
    if (was.some((q) => !q.kind && !q.review)) {
      words.filter((w) => alone(w) && (!oral || C.voiced(w)) && !asked(was, w) && !was.some((q) => q.kind && cards(q).some((x) => x.picKey === w.picKey || C.fold(x.gn) === C.fold(w.gn)))).slice(0, 4).forEach((w) => {
        const now = ask([C.fold(w.gn)]);
        own++;
        if (!asked(now, w)) problems.push(where + ': «' + w.gn + '», missed, is not asked: ' + now.map((q) => q.gn).join(', '));
        if (now.length !== was.length) problems.push(where + ': ' + now.length + ' questions with «' + w.gn + '» missed, ' + was.length + ' without');
      });
    }
    /* (2.º grado's unit 6 brings back only what fits beside its texts' pictures: left out) */
    const n = was.filter((q) => q.review).length;
    if (!n || s.id === 'g2u06c') return;
    const from = C.reviewWords(C.view(Object.assign(C.sample(g, track, at), { cur: s.id })), g, s.unit, oral).filter((w) => !asked(was, w) && !was.some((q) => q.picKey === w.picKey));
    C.shuffle(from, salt + where).slice(0, 4).forEach((w) => {
      const now = ask([C.fold(w.gn)]);
      back++;
      if (!now.some((q) => q.review && C.fold(q.gn) === C.fold(w.gn))) problems.push(where + ': «' + w.gn + '», missed in unit ' + w.unitN + ', is not brought back: ' + now.map((q) => q.gn).join(', '));
      if (now.filter((q) => q.review).length !== n) problems.push(where + ': ' + now.filter((q) => q.review).length + ' words brought back with «' + w.gn + '» missed, ' + n + ' without');
    });
  })));
  if (own < 200 || back < 200) problems.push('only ' + own + ' words of a unit and ' + back + ' brought back were tried as missed: the check found too little');
  /* the first try at each word is told, once, right or not (the second question missed, then found): by the big star,
     and by the picking game on every track; not by the rhyme's or a line's questions, nor by the game of what a task
     needs, which ask something else than a word */
  let told = 0;
  const run = (B, s, st, wantOf) => {
    const got = [], due = [];
    const c = new B({ app: C.view(st), act: Object.assign({}, act, { tried: (gn, ok) => got.push(gn + ' ' + ok) }) });
    const timers = [], realSet = global.setTimeout;
    global.setTimeout = (fn) => { timers.push(fn); return 1; };
    let v = c.renderVals();
    for (let r = 0; r < 12 && !v.finished; r++) {
      const q = wantOf(c, r), miss = r % 2 === 1;
      if (q) due.push(q + ' ' + !miss);
      const at = v.options.findIndex((o) => o.key === (c.qList || c.wordsList || [])[r].picKey);
      if (miss) { const no = v.options.findIndex((o, k) => k !== at); v.options[no].pick(); v = c.renderVals(); v.options[no].pick(); v = c.renderVals(); }
      v.options[at].pick(); v = c.renderVals(); v.options[at].pick();
      while (timers.length) timers.shift()();
      v = c.renderVals();
    }
    global.setTimeout = realSet;
    told += due.length;
    if (!v.finished || got.join() !== due.join()) problems.push(s.id + ' ' + st.track + ' ' + (st.game || 'big star') + ' tells ' + JSON.stringify(got) + ', not ' + JSON.stringify(due));
  };
  TRACKS.forEach((track) => {
    ['g1u03c', 'g1u07c', 'g3u01c'].forEach((id) => { const s = C.session(id), at = C.sessions(s.grade).indexOf(s) >= 0 ? C.sessions(s.grade).indexOf(s) : C.sessions(s.grade).findIndex((x) => x.id === id); run(Check, s, Object.assign(C.sample(s.grade, track, at), { cur: id, game: null }), (c, r) => (c.qList[r].kind ? null : c.qList[r].gn)); });
    [['g1u03n1', 'pick'], ['g1u07n1', 'read'], ['g3u01n1', 'use']].forEach(([id, game]) => { const s = C.session(id), at = C.sessions(s.grade).findIndex((x) => x.id === id); run(Pick, s, Object.assign(C.sample(s.grade, track, at), { cur: id, game }), (c, r) => (game === 'use' ? null : c.wordsList[r].gn)); });
  });
  if (told < 60) problems.push('only ' + told + ' first tries told: the check found too little');
  console.log(own + ' words of a unit and ' + back + ' of the units before it tried as missed, each then asked; ' + told + ' first tries told');
}

/* 2.º grado's unit 6 (its texts: a poem, a tongue twister, a song), every unit before it lit, on every track and over
   a few attempts: a rhyme question (night 1's poem), a question about a line of night 2's text or of night 3's, a word
   of the other of the two, and two words brought back from the units before it; every question a word and its picture
   (gn, picKey: the answer's); no picture twice in the attempt, counting every answer and every card shown; the attempts
   differ, and over many each night's line is asked, and every word of nights 2 and 3. With the voice off, the same
   questions (the switch decides only whether a clip plays). A missed word of nights 2 and 3 is always asked.
   The fallbacks: with the poem's words held (no clip), no rhyme, a line of night 2 and one of night 3, and night 1 asks
   a word; by ear (simulated: the unit played by ear) with no clip for the lines, no line question, and nights 2 and 3
   ask words that can be heard instead; by ear with every line's clip, the question on a line of one of the two. */
/* (every word heard: a clip that a listener has taken out since is put back) */
window.__tpVoiced = Object.assign({}, window.__tpVoiced, ...lost.map((w) => ({ ['w:' + w]: 1 })));
const s6 = C.session('g2u06c'), at6 = C.sessions('g2').findIndex((x) => x.id === s6.id);
const nightOf = {};
C.units('g2').forEach((u) => (u.nights || []).forEach((n, i) => (n.words || []).forEach((w) => { if (u.n === 6) nightOf[w.pic || w.gn] = i + 1; })));
function attempt6(track, salt, more) {
  window.__tpSalt = salt;
  const st = Object.assign(C.sample('g2', track, at6), { cur: s6.id, game: null }, more || {});
  const c = new Check({ app: C.view(st), act });
  c.renderVals();
  const qs = c.qList || [];
  const shown = [];
  const rounds = qs.map((q, r) => {
    c.state = Object.assign({}, c.state, { r });
    const v = c.renderVals();
    v.options.forEach((o) => shown.push(o.key));
    if (q.kind === 'rhyme') shown.push(q.rhyme.cue.picKey);
    return (q.kind || (q.review ? 'review' : 'word')) + ' ' + q.gn + ' | ' + v.options.map((o) => o.key).join(', ');
  });
  window.__tpSalt = '';
  return { qs, shown, rounds };
}
const deals6 = new Set();
let asked6 = 0;
TRACKS.forEach((track) => ['', 'a', 'b', 'c', 'd'].forEach((salt) => {
  const where = 'g2u06c ' + track + ' «' + salt + '»';
  const A = attempt6(track, salt);
  const kinds = A.qs.map((q) => q.kind || (q.review ? 'review' : 'word'));
  asked6 += A.qs.length;
  deals6.add(A.rounds.join(' / '));
  const rhyme = A.qs.filter((q) => q.kind === 'rhyme'), lines = A.qs.filter((q) => q.kind === 'line'), own = A.qs.filter((q) => !q.kind && !q.review);
  if (A.qs.length !== 5 || rhyme.length !== 1 || rhyme[0].night !== 1 || lines.length !== 1 || own.length !== 1 || [lines[0].night, nightOf[own[0].picKey]].sort().join() !== '2,3' || kinds.filter((k) => k === 'review').length !== 2) problems.push(where + ': asks ' + kinds.join(', ') + ', not a rhyme (night 1), a line of night 2 or 3, a word of the other and two words brought back');
  A.qs.forEach((q) => {
    const answer = q.kind === 'rhyme' ? q.rhyme.right : q.kind === 'line' ? q.line.right : q;
    if (!q.gn || !q.picKey || q.gn !== answer.gn || q.picKey !== answer.picKey) problems.push(where + ': the ' + (q.kind || 'word') + ' question «' + q.gn + '» is not its answer\'s word and picture');
  });
  const twice = A.shown.filter((p, i) => A.shown.indexOf(p) !== i);
  if (twice.length) problems.push(where + ': a picture twice in the attempt: ' + twice.join(', ') + ' (' + A.rounds.join(' / ') + ')');
  const off = attempt6(track, salt, { voice: false });
  if (off.rounds.join(' / ') !== A.rounds.join(' / ')) problems.push(where + ': the voice off asks other questions: ' + off.rounds.join(' / '));
}));
if (deals6.size < 4) problems.push('g2u06c: only ' + deals6.size + ' different attempts in 5 plays');
/* over many attempts: a line of each night, each about as often as the other, and every word of the two nights */
{
  const lines = { 2: 0, 3: 0 }, words = {};
  for (let k = 0; k < 120; k++) attempt6('L2', 'many' + k).qs.forEach((q) => { if (q.kind === 'line') lines[q.night]++; else if (!q.kind && !q.review) words[q.picKey] = 1; });
  if (Math.min(lines[2], lines[3]) < 40) problems.push('g2u06c: in 120 attempts ' + lines[2] + ' ask about night 2\'s line and ' + lines[3] + ' about night 3\'s');
  const never = Object.keys(nightOf).filter((p) => nightOf[p] > 1 && !words[p]);
  if (never.length) problems.push('g2u06c: in 120 attempts never asks ' + never.join(', '));
  [2, 3].forEach((n) => (C.unit('g2', 6).nights[n - 1].words || []).forEach((w) => ['', 'a', 'b', 'c', 'd', 'e'].forEach((salt) => {
    const A = attempt6('L2', salt, { missed: { g2: [C.fold(w.gn)] } });
    if (!A.qs.some((q) => !q.kind && !q.review && C.fold(q.gn) === C.fold(w.gn))) problems.push('g2u06c «' + salt + '»: «' + w.gn + '», missed, is not asked: ' + A.rounds.join(' / '));
    if (A.qs.filter((q) => q.kind === 'rhyme' || q.kind === 'line').length !== 2) problems.push('g2u06c «' + salt + '»: with «' + w.gn + '» missed, not two questions about its texts: ' + A.rounds.join(' / '));
  })));
}
/* the poem's words held: no rhyme, a word of night 1 in its place */
{
  const was = window.__tpVoiced;
  window.__tpVoiced = Object.assign({}, was);
  (C.session('g2u06n1').data.text.rhymes || []).forEach((p) => p.forEach((gn) => { delete window.__tpVoiced['w:' + C.fold(gn)]; }));
  TRACKS.forEach((track) => ['', 'a', 'b'].forEach((salt) => {
    const A = attempt6(track, salt);
    if (A.qs.some((q) => q.kind === 'rhyme') || A.qs.filter((q) => q.kind === 'line').map((q) => q.night).sort().join() !== '2,3' || !A.qs.some((q) => !q.kind && !q.review && nightOf[q.picKey] === 1)) problems.push('g2u06c ' + track + ' «' + salt + '», the poem\'s words held: ' + A.rounds.join(' / '));
  }));
  window.__tpVoiced = was;
}
/* by ear, the lines' clips decide, whatever the voice index has: with none (taken out of the index), no line question,
   words of nights 2 and 3 that can be heard instead; with every line's clip and its question's (put in), the question
   on a line of one of the two */
{
  const u6 = C.unit('g2', 6);
  u6.ear = true;
  const was = window.__tpVoiced;
  const texts = [2, 3].map((n) => C.session('g2u06n' + n).data.text);
  window.__tpVoiced = Object.assign({}, was);
  texts.forEach((t) => t.lines.forEach((l) => { delete window.__tpVoiced['w:' + C.fold(l.gn)]; }));
  TRACKS.forEach((track) => ['', 'a', 'b'].forEach((salt) => {
    const A = attempt6(track, salt);
    const own = A.qs.filter((q) => !q.kind && !q.review);
    if (A.qs.some((q) => q.kind === 'line') || ![2, 3].every((n) => own.some((q) => nightOf[q.picKey] === n)) || own.some((q) => !window.__tpVoiced['w:' + C.fold(q.gn)])) problems.push('g2u06c ' + track + ' «' + salt + '», by ear with no line clip: ' + A.rounds.join(' / '));
  }));
  window.__tpVoiced = Object.assign({}, was);
  texts.forEach((t) => t.lines.concat((t.asks || []).filter((a) => a.gn)).forEach((l) => { window.__tpVoiced['w:' + C.fold(l.gn)] = 1; }));
  TRACKS.forEach((track) => ['', 'a', 'b'].forEach((salt) => {
    const A = attempt6(track, salt);
    if (!/^[23]$/.test(A.qs.filter((q) => q.kind === 'line').map((q) => q.night).join())) problems.push('g2u06c ' + track + ' «' + salt + '», by ear with every line\'s clip: ' + A.rounds.join(' / '));
  }));
  window.__tpVoiced = was;
  delete u6.ear;
}
console.log('2.º grado\'s unit 6: ' + asked6 + ' questions in ' + (TRACKS.length * 5) + ' attempts on the three tracks (' + deals6.size + ' different deals in 5 plays), the voice off and the fallbacks checked');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.slice(0, 40).join('\n  ') + (problems.length > 40 ? '\n  … ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

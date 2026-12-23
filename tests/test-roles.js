/* The record's counts: how today's engine deals each word of docs/g2-unit6-check.json's «voice» list, recounted from
   the engine itself. Each entry's «counts» say, as its «role» does, in how many of 9000 plays of 2.º grado unit 6's
   first night the rhyme game deals its word (C.rhymeRounds: as one of a round's two words, its cue or the right card,
   cue_or_right; as a wrong card, wrong_card) and in how many of 9000 attempts the unit's big star does (Check.dc.html's
   own questions(), every earlier unit lit as C.sample lights them: a wrong card of its rhyme question,
   rhyme_wrong_card; the rhyme's cue or right card, rhyme_cue_or_right; a card of a line question, line_card; asked as a
   word, asked, and by ear, asked_by_ear; a card beside another word asked, word_card): 3000 salts («salt0» to
   «salt2999») on each of L1, L2 and BI. An entry whose clip no sound file of 2.º grado has (Preescolar's «Che tĩ»: unit
   6 never deals its word) gives in «counts».other_big_stars how its own grade's big stars ask it, each that does, by
   the big star's session id: asked, in how many of 9000 attempts that big star asks it as a word, counted the same way
   (its grade's earlier units lit); any entry may name other big stars there too. Each track is counted in full, in a
   worker thread of its own, and the three are added: none is taken to deal as another. Each recount must equal the
   entry's counts, and each count that is not 0 must be written in its «role», as a number of its own («in 4728 of 9000
   plays»); the role's other numbers (counts of earlier engines, or of other runs, which it says) are left alone. A
   change to the engine or the lessons that changes a count changes the record, its counts and its role alike: on a
   mismatch the recount is printed, to be written there. A listener's mark changes none: the engine counts with the
   clips the records tell of, a mark applied since undone (records.js).
   Fails (exit code 1) on any problem. Usage: node tests/test-roles.js */
const path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const ROOT = path.join(__dirname, '..');
const TRACKS = ['L1', 'L2', 'BI'];
const SALTS = 3000;
const RHYME = ['cue_or_right', 'wrong_card'];
const STAR = ['rhyme_wrong_card', 'rhyme_cue_or_right', 'line_card', 'asked', 'asked_by_ear', 'word_card'];
const OTHER = ['asked'];

if (!isMainThread) {
  /* one track, the engine and Check loaded as tests/test-bigstar.js loads them (a worker keeps the folder it was
     started in: every path here is whole) */
  global.window = global;
  global.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} };
  global.navigator = {};
  ['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require(path.join(ROOT, 'project', f)));
  global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
  global.setTimeout = () => 0; global.clearTimeout = () => {};
  const html = require('fs').readFileSync(path.join(ROOT, 'project', 'Check.dc.html'), 'utf8');
  const Check = new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(html)[1] + '\nreturn Component;')();
  const C = window.tpCourse;
  const F = (x) => C.fold(typeof x === 'string' ? x : x.gn);
  const { track, salts, words, stars, grades, marked } = workerData;
  Object.keys(marked).forEach((k) => { if (marked[k] === 'in') delete window.__tpVoiced[k]; else window.__tpVoiced[k] = 1; });
  const index = {};
  words.forEach((w, i) => { (index[F(w)] = index[F(w)] || []).push(i); });
  const count = words.map(() => Object.fromEntries(RHYME.concat(STAR).map((k) => [k, 0])));
  const bump = (set, k) => set.forEach((w) => (index[w] || []).forEach((i) => { count[i][k]++; }));
  /* night 1's rhyme game: the words of each play (a word dealt twice in a play counts once) */
  const night = C.session('g2u06n1');
  for (let i = 0; i < salts; i++) {
    const pair = new Set(), foil = new Set();
    C.rhymeRounds(night, track, 'salt' + i).forEach((r) => {
      pair.add(F(r.cue)); pair.add(F(r.right));
      r.options.forEach((o) => { if (!o.right) foil.add(F(o)); });
    });
    bump(pair, 'cue_or_right'); bump(foil, 'wrong_card');
  }
  /* the big star: each attempt's questions, round by round, as the board deals them (a word question's cards are
     pictures: the word of each picture of 2.º grado's lessons) */
  const byPic = {};
  C.units('g2').forEach((u) => (u.nights || []).forEach((n) => (n.words || []).forEach((w) => { byPic[C.word(w).picKey] = F(w); })));
  const star = C.session('g2u06c');
  const at = C.sessions('g2').findIndex((s) => s.id === star.id);
  const act = Object.assign({}, C.handlers(() => ({}), () => {}), { finish() {}, checked() {}, go() {}, open() {} });
  for (let i = 0; i < salts; i++) {
    window.__tpSalt = 'salt' + i;
    const c = new Check({ app: C.view(Object.assign(C.sample('g2', track, at), { cur: star.id, game: null })), act });
    c.renderVals();
    const sets = Object.fromEntries(STAR.map((k) => [k, new Set()]));
    (c.qList || []).forEach((q, r) => {
      c.state = Object.assign({}, c.state, { r });
      const v = c.renderVals();
      if (q.kind === 'rhyme') {
        sets.rhyme_cue_or_right.add(F(q.rhyme.cue)); sets.rhyme_cue_or_right.add(F(q.rhyme.right));
        q.rhyme.others.forEach((w) => sets.rhyme_wrong_card.add(F(w)));
      } else if (q.kind === 'line') {
        [q.line.right].concat(q.line.foils).forEach((w) => sets.line_card.add(F(w)));
      } else {
        sets.asked.add(F(q.gn));
        if (v.listenMode) sets.asked_by_ear.add(F(q.gn));
        (v.options || []).forEach((o) => { const w = byPic[o.key]; if (w && w !== F(q.gn)) sets.word_card.add(w); });
      }
    });
    STAR.forEach((k) => bump(sets[k], k));
  }
  /* the other big stars: those the entries name, and every big star of the grades given: in how many attempts each
     asks each word, as the unit's own is counted (an attempt's questions are made once, in its first renderVals:
     questions() keeps them for the attempt; null: no big star has that id) */
  const starsOf = Object.fromEntries(grades.map((g) => [g, C.sessions(g).filter((s) => s.kind === 'check').map((s) => s.id)]));
  const other = {};
  [...new Set(stars.concat(...Object.values(starsOf)))].forEach((id) => {
    const s = C.session(id);
    if (!s || s.kind !== 'check') { other[id] = null; return; }
    const upto = C.sessions(s.grade).findIndex((x) => x.id === id);
    const got = words.map(() => Object.fromEntries(OTHER.map((k) => [k, 0])));
    for (let i = 0; i < salts; i++) {
      window.__tpSalt = 'salt' + i;
      const c = new Check({ app: C.view(Object.assign(C.sample(s.grade, track, upto), { cur: id, game: null })), act });
      c.renderVals();
      const asked = new Set();
      (c.qList || []).forEach((q) => { if (q.kind !== 'rhyme' && q.kind !== 'line') asked.add(F(q.gn)); });
      asked.forEach((w) => (index[w] || []).forEach((k) => { got[k].asked++; }));
    }
    other[id] = got;
  });
  window.__tpSalt = '';
  parentPort.postMessage({ count, other, starsOf });
} else {
  process.chdir(ROOT);
  const fs = require('fs');
  const record = JSON.parse(fs.readFileSync('docs/g2-unit6-check.json', 'utf8'));
  const voice = Array.isArray(record.voice) ? record.voice : [];
  const words = voice.map((v) => String((v && v.word) || ''));
  const othersOf = (v) => (v && v.counts && v.counts.other_big_stars && typeof v.counts.other_big_stars === 'object' ? v.counts.other_big_stars : {});
  const stars = [...new Set(voice.flatMap((v) => Object.keys(othersOf(v))))];
  /* the grades of an entry whose clip no sound file of 2.º grado has: unit 6 never deals its word, so its counts must
     say how its own grades' big stars ask it, each that does */
  const gradeOf = (f) => (/^tp-sound-(pre|g\d)\.js$/.exec(f) || [])[1];
  const away = (v) => {
    const g = [...new Set(((v && Array.isArray(v.files) && v.files) || []).map(gradeOf).filter(Boolean))];
    return g.includes('g2') ? [] : g;
  };
  const grades = [...new Set(voice.flatMap(away))];
  const since = require('./records.js').marked, marked = Object.fromEntries(Object.keys(since).map((k) => [k, since[k].how]));
  const t0 = Date.now();
  const deal = (track) => new Promise((ok, fail) => {
    const w = new Worker(__filename, { workerData: { track, salts: SALTS, words, stars, grades, marked } });
    w.on('message', ok);
    w.on('error', fail);
    w.on('exit', (code) => { if (code) fail(new Error('the count of ' + track + ' stopped (exit code ' + code + ')')); });
  });
  Promise.all(TRACKS.map(deal)).then((per) => {
    const problems = [];
    if (!voice.length) problems.push('docs/g2-unit6-check.json has no «voice» list');
    voice.forEach((v, i) => {
      const at = 'voice[' + i + '] ' + (v && v.key);
      const got = {
        rhyme_game: Object.fromEntries(RHYME.map((k) => [k, per.reduce((s, p) => s + p.count[i][k], 0)])),
        big_star: Object.fromEntries(STAR.map((k) => [k, per.reduce((s, p) => s + p.count[i][k], 0)])),
      };
      const named = Object.keys(othersOf(v));
      const home = away(v);
      const asks = (id) => per.reduce((s, p) => s + (p.other[id] ? p.other[id][i].asked : 0), 0);
      const want = home.flatMap((g) => per[0].starsOf[g] || []).filter((id) => asks(id) > 0);
      [...new Set(named.concat(want))].forEach((id) => {
        if (!got.other_big_stars) got.other_big_stars = {};
        got.other_big_stars[id] = per[0].other[id] && Object.fromEntries(OTHER.map((k) => [k, per.reduce((s, p) => s + p.other[id][i][k], 0)]));
      });
      if (home.length && JSON.stringify(named.slice().sort()) !== JSON.stringify(want.slice().sort())) {
        problems.push(at + ': its clip is in no sound file of 2.º grado, so «counts».other_big_stars must give each big star of ' +
          home.join(', ') + ' that asks it (' + (want.join(', ') || 'none') + '), not ' + (named.join(', ') || 'none') + '; the engine deals ' + JSON.stringify(got));
      }
      const c = v && v.counts;
      const has = c && typeof c === 'object' && c.rhyme_game && c.big_star;
      if (!has || JSON.stringify(Object.keys(c)) !== JSON.stringify(['rhyme_game', 'big_star'].concat(named.length ? ['other_big_stars'] : [])) ||
          JSON.stringify(Object.keys(c.rhyme_game)) !== JSON.stringify(RHYME) || JSON.stringify(Object.keys(c.big_star)) !== JSON.stringify(STAR) ||
          named.some((id) => !c.other_big_stars[id] || JSON.stringify(Object.keys(c.other_big_stars[id])) !== JSON.stringify(OTHER))) {
        problems.push(at + ': no «counts» {rhyme_game: {' + RHYME.join(', ') + '}, big_star: {' + STAR.join(', ') + '}' +
          (named.length ? ', other_big_stars: {id: {' + OTHER.join(', ') + '}}' : '') + '}; the engine deals ' + JSON.stringify(got));
        return;
      }
      const parts = [['rhyme_game', RHYME, c.rhyme_game, got.rhyme_game], ['big_star', STAR, c.big_star, got.big_star]];
      named.forEach((id) => {
        if (!got.other_big_stars[id]) { problems.push(at + ': counts.other_big_stars names ' + id + ', which is no big star'); return; }
        parts.push(['other_big_stars.' + id, OTHER, c.other_big_stars[id], got.other_big_stars[id]]);
      });
      let same = true;
      parts.forEach(([part, keys, mine, theirs]) => keys.forEach((k) => {
        if (mine[k] !== theirs[k]) { same = false; problems.push(at + ': counts.' + part + '.' + k + ' is ' + mine[k] + ', the engine deals it in ' + theirs[k]); }
        const n = mine[k];
        if (typeof n === 'number' && n && !new RegExp('(^|[^0-9.])' + n + '(?![0-9]|\\.[0-9])').test(String(v.role || ''))) {
          problems.push(at + ': its «role» does not say ' + n + ' (counts.' + part + '.' + k + ')');
        }
      }));
      if (!same) problems.push(at + ': the counts as the engine deals them: ' + JSON.stringify(got));
    });
    console.log(voice.length + ' voice entries; their words as the engine deals them, ' + TRACKS.length + ' tracks × ' + SALTS +
      ' salts (' + Math.round((Date.now() - t0) / 1000) + ' s)');
    console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
    process.exitCode = problems.length ? 1 : 0;
  }, (e) => { console.log('PROBLEMS:\n' + e.message); process.exitCode = 1; });
}

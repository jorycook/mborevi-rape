/* The record's counts: how today's engine deals each word of docs/g2-unit6-check.json's «voice» list, recounted from
   the engine itself. Each entry's «counts» say, as its «role» does, in how many of 9000 plays of 2.º grado unit 6's
   first night the rhyme game deals its word (C.rhymeRounds: as one of a round's two words, its cue or the right card,
   cue_or_right; as a wrong card, wrong_card) and in how many of 9000 attempts the unit's big star does (Check.dc.html's
   own questions(), every earlier unit lit as C.sample lights them: a wrong card of its rhyme question,
   rhyme_wrong_card; the rhyme's cue or right card, rhyme_cue_or_right; a card of a line question, line_card; asked as a
   word, asked, and by ear, asked_by_ear; a card beside another word asked, word_card): 3000 salts («salt0» to
   «salt2999») on each of L1, L2 and BI. Each track is counted in full, in a worker thread of its own, and the three
   are added: none is taken to deal as another. Each recount must equal the entry's counts, and each count that is not 0
   must be written in its «role», as a number of its own («in 4728 of 9000 plays»); the role's other numbers (counts of
   earlier engines, or of other runs, which it says) are left alone. A change to the engine or the lessons that changes
   a count changes the record, its counts and its role alike: on a mismatch the recount is printed, to be written there.
   Fails (exit code 1) on any problem. Usage: node tests/test-roles.js */
const path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const ROOT = path.join(__dirname, '..');
const TRACKS = ['L1', 'L2', 'BI'];
const SALTS = 3000;
const RHYME = ['cue_or_right', 'wrong_card'];
const STAR = ['rhyme_wrong_card', 'rhyme_cue_or_right', 'line_card', 'asked', 'asked_by_ear', 'word_card'];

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
  const { track, salts, words } = workerData;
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
  window.__tpSalt = '';
  parentPort.postMessage(count);
} else {
  process.chdir(ROOT);
  const fs = require('fs');
  const record = JSON.parse(fs.readFileSync('docs/g2-unit6-check.json', 'utf8'));
  const voice = Array.isArray(record.voice) ? record.voice : [];
  const words = voice.map((v) => String((v && v.word) || ''));
  const t0 = Date.now();
  const deal = (track) => new Promise((ok, fail) => {
    const w = new Worker(__filename, { workerData: { track, salts: SALTS, words } });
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
        rhyme_game: Object.fromEntries(RHYME.map((k) => [k, per.reduce((s, p) => s + p[i][k], 0)])),
        big_star: Object.fromEntries(STAR.map((k) => [k, per.reduce((s, p) => s + p[i][k], 0)])),
      };
      const c = v && v.counts;
      const has = c && typeof c === 'object' && c.rhyme_game && c.big_star;
      if (!has || JSON.stringify(Object.keys(c)) !== '["rhyme_game","big_star"]' ||
          JSON.stringify(Object.keys(c.rhyme_game)) !== JSON.stringify(RHYME) || JSON.stringify(Object.keys(c.big_star)) !== JSON.stringify(STAR)) {
        problems.push(at + ': no «counts» {rhyme_game: {' + RHYME.join(', ') + '}, big_star: {' + STAR.join(', ') + '}}; the engine deals ' + JSON.stringify(got));
        return;
      }
      let same = true;
      [['rhyme_game', RHYME], ['big_star', STAR]].forEach(([part, keys]) => keys.forEach((k) => {
        if (c[part][k] !== got[part][k]) { same = false; problems.push(at + ': counts.' + part + '.' + k + ' is ' + c[part][k] + ', the engine deals it in ' + got[part][k]); }
        const n = c[part][k];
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

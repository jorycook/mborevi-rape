/* A unit whose Guarani was settled before being built is as it was settled: the test of docs/<grade>-unit<n>-check.json
   for the units whose record has that shape (test-g3-unit2.js, which says what is held, and those after it). games:
   the games that came with the unit, by the engine's names for them, whose titles the record settles too, and what
   they say as their last scene ends (tpCourse.GAME_END).
   Usage: require('./settled.js')('g3', 2, ['tale', 'wh', 'make']), which prints how it went and exits with 1 on any
   problem. */
const fs = require('fs');
module.exports = function settled(grade, n, games) {
  process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
  global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
  ['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require('../project/' + f));
  const R = require('./records.js'), C = window.tpCourse;
  const problems = [];
  const bad = (what) => { if (problems.length < 100) problems.push(what); };
  const file = 'docs/' + grade + '-unit' + n + '-check.json';
  if (!fs.existsSync(file)) { console.log('PROBLEMS:\n  there is no ' + file); process.exit(1); }
  const record = JSON.parse(fs.readFileSync(file, 'utf8'));
  const PARTS = { made_by: '', final: {}, verdicts: [], rechecks: [], changed: [], revised: [], rejected: [], left: [], voice: [], copied: [], still_held: [] };
  const lacks = Object.keys(PARTS).filter((k) => typeof record[k] !== typeof PARTS[k] || Array.isArray(record[k]) !== Array.isArray(PARTS[k]));
  if (lacks.length) { console.log('PROBLEMS:\n  ' + file + ' has no ' + lacks.map((k) => '«' + k + '»').join(', ') + ' (a list, but for made_by and final)'); process.exit(1); }

  /* ---------- the unit, as settled ---------- */
  const LEFT_OUT = { pic: 1, care: 1, scene: 1, n: 1 };
  const plain = (o) => Array.isArray(o) ? o.map(plain) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).filter((k) => !LEFT_OUT[k]).map((k) => [k, plain(o[k])])) : o;
  const unit = window.__tpGrades[grade].units.find((u) => u.n === n);
  const now = { unit: { gn: unit.gn, es: unit.es }, nights: plain(unit.nights),
    games: Object.fromEntries(games.map((k) => [k, Object.assign({ gn: C.GAMES[k].gn, es: C.GAMES[k].es }, C.GAME_END[k] ? { end: C.GAME_END[k] } : {})])) };
  R.same('', now, record.final, bad);
  const played = new Set(unit.nights.flatMap((n) => Object.values(n.games).flat()));
  games.forEach((k) => { if (!played.has(k)) bad('no night plays ' + k); });

  /* ---------- each string was read ---------- */
  const strings = [];
  (function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') { if (typeof o.gn === 'string') strings.push(o.gn); Object.values(o).forEach(walk); }
  })(record.final);
  const read = new Set(record.rechecks.filter((v) => v.verdict === 'ok').map((v) => R.bare(v.gn)));
  /* a word taught before, whatever its capital, and a line that an earlier unit says, which its own record's readers
     read */
  const taught = new Set(["Mborevi'i"]), lines = new Set(), low = (s) => R.bare(s).toLowerCase();
  C.ORDER().forEach((g) => C.units(g).forEach((u) => { if (g !== grade || u.n < n) (u.nights || []).forEach((n) => (n.words || []).forEach((w) => taught.add(low(w.gn)))); }));
  C.units(grade).filter((u) => u.n < n).forEach((u) => (function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') { if (typeof o.gn === 'string') lines.add(R.bare(o.gn)); Object.values(o).forEach(walk); }
  })(u.nights || []));
  const known = [];
  for (const s of new Set(strings)) {
    if (s !== s.normalize('NFC') || /[‘’ʼ`´]/.test(s)) bad('«' + s + '» is not NFC with the ASCII puso');
    if (read.has(R.bare(s))) continue;
    if (taught.has(low(s)) || lines.has(R.bare(s)) || [...read].some((r) => (' ' + r + ' ').indexOf(' ' + R.bare(s) + ' ') >= 0)) known.push(s); else bad('«' + s + '» is in the app, and no reader of the record read it');
  }
  for (const v of record.verdicts.concat(record.rechecks)) {
    /* (a line in Spanish alone, its id «u3.es.…», has no meaning to read back, nor any text to rest on) */
    const es = /\.es\./.test(v.id);
    if (!/^(ok|fix|doubt)$/.test(v.verdict) || (!es && (!v.back || !(v.why || (v.evidence || []).length)))) bad('the verdict on ' + v.id + ' (' + v.by + ') says no meaning, or neither a reason nor evidence');
    if (v.verdict !== 'ok' && !(v.why && v.better && (es || (v.evidence || []).length))) bad('the «' + v.verdict + '» on ' + v.id + ' (' + v.by + ') gives no reason, evidence or better text');
    if (v.verdict !== 'ok' && !record.changed.some((c) => c.id === v.id) && !record.rejected.some((x) => x.split(':')[0].split(/, /).indexOf(v.id) >= 0)) bad('nothing answers the «' + v.verdict + '» on ' + v.id + ' (' + v.by + ')');
  }
  const app = new Set(strings.map(R.bare));
  for (const c of record.changed) {
    if (!c.why) bad('the change of ' + c.id + ' gives no reason');
    const was = c.from.split(' · ')[0], is = c.to.split(' · ')[0];
    if (was !== is && app.has(R.bare(was))) bad('«' + was + '» was changed («' + is + '»), and is still in the app');
  }
  /* the pairs «Guarani · Spanish» of the unit, and for a board's own words the board itself */
  const pairs = new Set();
  (function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') { if (typeof o.gn === 'string' && typeof o.es === 'string') { pairs.add(o.gn + ' · ' + o.es); pairs.add(o.es); } Object.values(o).forEach(walk); }
  })(now);
  for (const c of record.revised) {
    if (!c.why || !c.from.length || !c.to.length) bad('«revised»: ' + c.where + ' gives no reason, or not what changed');
    const page = c.board && fs.readFileSync(c.board, 'utf8');
    const has = (x) => page ? x.split(' · ').every((y) => page.indexOf('>' + y + '<') >= 0) : pairs.has(x);
    c.to.forEach((x) => { if (!has(x)) bad('«revised»: ' + c.where + ': «' + x + '» is not in the app'); });
    c.from.forEach((x) => { if (has(x)) bad('«revised»: ' + c.where + ': «' + x + '» is still in the app'); });
  }

  /* ---------- the voice ---------- */
  const { said, silent } = R.voice(record, bad);
  const every = R.unitsOf(grade);
  every.said.forEach((k) => said.add(k)); every.silent.forEach((k) => silent.add(k));
  const aloud = JSON.parse(require('child_process').execFileSync('node', ['tools/audio/inventory.js'], { encoding: 'utf8', maxBuffer: 1 << 26 })).filter((x) => x.grade === grade);
  aloud.forEach((x) => { if (!said.has(x.key) && !silent.has(x.key)) bad(x.key + ' (' + x.text + ') has no clip on record, and is not said to be held'); });
  const wanted = new Set(aloud.map((x) => x.key));
  record.voice.concat(record.copied, record.still_held).forEach((v) => { if (!wanted.has(v.key) && !/^u:/.test(v.key)) bad(v.key + ' is on record, and nothing of ' + C.meta(grade).label + ' says it'); });

  console.log(new Set(strings).size + ' strings of the unit, each read by one who had not written it (' + known.length + ' of them said before, or of a sentence read); ' +
    record.voice.length + ' clips as recorded, ' + record.copied.length + ' copied from an earlier grade, ' + record.still_held.length + ' still held');
  if (problems.length) { console.log(problems.length + ' problems:\n' + problems.join('\n')); process.exit(1); }
  console.log('no problems');
};

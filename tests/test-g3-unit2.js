/* 3.º grado's unit 2, «Mombe'u», is the settled one (docs/g3-unit2-check.json).
   - «final», string for string: the unit's title, its nights, their cards and syllables, the two tales (who told them,
     their pages, the guess, the questions with their answers and the other choices), the dialogue and who says each
     line, the pieces of the story the child makes, the games of each night and the titles of the new games; NFC, with
     the ASCII puso.
   - Every Guarani string in «final» was read by a reader who had not written it («rechecks»: a verdict «ok» on that
     string), or is a word an earlier unit teaches as it is, or one of a sentence that was read.
   - Every verdict of the first three checks that is not «ok» was answered: its string is in «changed», or «rejected»
     says why it stayed; and what was changed is not in the app any more.
   - «revised»: what a review of the unit once built changed is in the app as it says, and the old words with their
     Spanish are not.
   - «voice»: each clip of the unit is the recorded one, on the listening page as recorded, and made as its words say;
     «copied» and «still_held» as they say (tests/records.js). Everything of 3.º grado that the app says aloud
     (tools/audio/inventory.js) is accounted for by one of its units' records.
   Fails (exit code 1) on any. Usage: node tests/test-g3-unit2.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require('../project/' + f));
const fs = require('fs'), R = require('./records.js');
const C = window.tpCourse;
const problems = [];
const bad = (what) => { if (problems.length < 100) problems.push(what); };
const record = JSON.parse(fs.readFileSync('docs/g3-unit2-check.json', 'utf8'));

/* ---------- the unit, as settled ---------- */
const LEFT_OUT = { pic: 1, care: 1, scene: 1, n: 1 };
const plain = (o) => Array.isArray(o) ? o.map(plain) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).filter((k) => !LEFT_OUT[k]).map((k) => [k, plain(o[k])])) : o;
const unit = window.__tpGrades.g3.units.find((u) => u.n === 2);
const now = { unit: { gn: unit.gn, es: unit.es }, nights: plain(unit.nights),
  games: Object.fromEntries(['tale', 'wh', 'make'].map((k) => [k, { gn: C.GAMES[k].gn, es: C.GAMES[k].es }])) };
R.same('', now, record.final, bad);
const played = new Set(unit.nights.flatMap((n) => Object.values(n.games).flat()));
['tale', 'wh', 'make'].forEach((k) => { if (!played.has(k)) bad('no night plays ' + k); });

/* ---------- each string was read ---------- */
const strings = [];
(function walk(o) {
  if (Array.isArray(o)) o.forEach(walk);
  else if (o && typeof o === 'object') { if (typeof o.gn === 'string') strings.push(o.gn); Object.values(o).forEach(walk); }
})(record.final);
const read = new Set(record.rechecks.filter((v) => v.verdict === 'ok').map((v) => R.bare(v.gn)));
const taught = new Set(["Mborevi'i"]);
C.ORDER().forEach((g) => C.units(g).forEach((u) => { if (g !== 'g3' || u.n < 2) (u.nights || []).forEach((n) => (n.words || []).forEach((w) => taught.add(R.bare(w.gn)))); }));
const known = [];
for (const s of new Set(strings)) {
  if (s !== s.normalize('NFC') || /[‘’ʼ`´]/.test(s)) bad('«' + s + '» is not NFC with the ASCII puso');
  if (read.has(R.bare(s))) continue;
  if (taught.has(R.bare(s)) || [...read].some((r) => (' ' + r + ' ').indexOf(' ' + R.bare(s) + ' ') >= 0)) known.push(s); else bad('«' + s + '» is in the app, and no reader of the record read it');
}
for (const v of record.verdicts.concat(record.rechecks)) {
  if (!/^(ok|fix|doubt)$/.test(v.verdict) || !v.back || !(v.why || (v.evidence || []).length)) bad('the verdict on ' + v.id + ' (' + v.by + ') says no meaning, or neither a reason nor evidence');
  if (v.verdict !== 'ok' && !(v.why && v.better && (v.evidence || []).length)) bad('the «' + v.verdict + '» on ' + v.id + ' (' + v.by + ') gives no reason, evidence or better text');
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
const one = JSON.parse(fs.readFileSync('docs/g3-unit1-check.json', 'utf8'));
one.voice.forEach((v) => said.add(v.key)); one.still_held.forEach((v) => silent.add(v.key));
const aloud = JSON.parse(require('child_process').execFileSync('node', ['tools/audio/inventory.js'], { encoding: 'utf8', maxBuffer: 1 << 26 })).filter((x) => x.grade === 'g3');
aloud.forEach((x) => { if (!said.has(x.key) && !silent.has(x.key)) bad(x.key + ' (' + x.text + ') has no clip on record, and is not said to be held'); });
const wanted = new Set(aloud.map((x) => x.key));
record.voice.concat(record.copied, record.still_held).forEach((v) => { if (!wanted.has(v.key) && !/^u:/.test(v.key)) bad(v.key + ' is on record, and nothing of 3.º grado says it'); });

console.log(new Set(strings).size + ' strings of the unit, each read by one who had not written it (' + known.length + ' of them words taught before, or of a sentence read); ' +
  record.voice.length + ' clips as recorded, ' + record.copied.length + ' copied from an earlier grade, ' + record.still_held.length + ' still held');
if (problems.length) { console.log(problems.length + ' problems:\n' + problems.join('\n')); process.exit(1); }
console.log('no problems');

/* 3.º grado's unit 1, «Mba'éichapa ojeporu?», is the settled one (docs/g3-unit1-check.json).
   - «final», string for string: the unit's title, its nights, their cards (syllables, what each thing is used for, what
     each order turns on or off), their lines and who says them, the games of each night, the titles of those games (and
     the older building game's, changed with them) and the two questions of its big star; NFC, with the ASCII puso.
   - Every Guarani string in «final» was read by the second reader: a verdict «ok» in «verdicts» or «rechecks» on that
     string, or the «better» of a verdict «fix»; and nothing a verdict said to fix is still in the app.
   - «voice»: each clip of the unit is the recorded one, on the listening page as recorded, and made as its words say;
     «still_held»: held on the page, in no sound file (tests/records.js). A string of the unit with neither is a
     problem, and so is a clip of project/tp-sound-g3.js that no unit's record lists.
   Fails (exit code 1) on any. Usage: node tests/test-g3-unit1.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require('../project/' + f));
const fs = require('fs'), R = require('./records.js');
const C = window.tpCourse;
const problems = [];
const bad = (what) => { if (problems.length < 100) problems.push(what); };
const record = JSON.parse(fs.readFileSync('docs/g3-unit1-check.json', 'utf8'));

/* ---------- the unit, as settled ---------- */
const keep = (w, keys) => Object.fromEntries(keys.filter((k) => w[k] !== undefined).map((k) => [k, w[k]]));
const unit = window.__tpGrades.g3.units.find((u) => u.n === 1);
const now = {
  unit: { gn: unit.gn, es: unit.es },
  nights: unit.nights.map((n) => Object.assign({ gn: n.gn, es: n.es, words: n.words.map((w) => keep(w, ['gn', 'es', 'syl', 'use', 'turn', 'who'])) },
    n.say ? { say: n.say.map((l) => keep(l, ['gn', 'es', 'syl', 'use', 'turn', 'who'])) } : {}, { games: n.games })),
  games: Object.fromEntries(Object.keys(record.final.games).map((k) => [k, keep(C.GAMES[k] || {}, ['gn', 'es'])])),
  asks: Object.fromEntries(Object.keys(C.ASK_UI).map((k) => [k, keep(C.ASK_UI[k], ['gn', 'es'])]))
};
R.same('', now, record.final, bad);
/* the games the unit plays are all recorded */
const played = new Set(unit.nights.flatMap((n) => Object.values(n.games).flat()));
['use', 'house', 'steps', 'sentence'].forEach((k) => { if (!played.has(k)) bad('no night plays ' + k); if (!record.final.games[k]) bad('the record has no title for the game ' + k); });

/* ---------- each string was read ---------- */
const f = record.final;
const strings = [f.unit.gn].concat(f.nights.flatMap((n) => [n.gn].concat(n.words.flatMap((w) => [w.gn].concat(w.use ? [w.use.gn, w.use.full] : [])), (n.say || []).map((l) => l.gn))),
  Object.values(f.games).map((g) => g.gn), Object.values(f.asks).map((a) => a.gn));
const all = record.verdicts.concat(record.rechecks);
const bare = R.bare;
const read = new Set(all.filter((v) => v.verdict === 'ok').map((v) => bare(v.gn)).concat(all.filter((v) => v.verdict === 'fix').map((v) => bare(v.better))));
/* the unit's own title was checked with the outline of 3.º grado (docs/strings6-check.json) */
if (JSON.stringify(JSON.parse(fs.readFileSync('docs/strings6-check.json', 'utf8'))).indexOf(f.unit.gn) >= 0) read.add(bare(f.unit.gn));
for (const s of new Set(strings)) {
  if (s !== s.normalize('NFC') || /[‘’ʼ`´]/.test(s)) bad('«' + s + '» is not NFC with the ASCII puso');
  if (!read.has(bare(s))) bad('«' + s + '» is in the app, and no verdict of the record read it');
}
for (const v of all) {
  if (!/^(ok|fix)$/.test(v.verdict) || !v.back || !v.why || !(v.evidence || []).length) bad('the verdict on ' + v.id + ' says no meaning, reason or evidence');
  if (v.verdict === 'fix' && strings.map(bare).indexOf(bare(v.gn)) >= 0) bad('«' + v.gn + '» was to be fixed («' + v.better + '»), and is still in the app');
}

/* ---------- the voice ---------- */
const { said, silent } = R.voice(record, bad);
/* every clip of the grade's file, and every string of the unit that a child can hear, is accounted for (the later
   units' records say how theirs were made) */
const others = new Set(['docs/g3-unit2-check.json'].flatMap((f) => { const r = JSON.parse(fs.readFileSync(f, 'utf8')); return r.voice.concat(r.copied).map((v) => v.key); }));
Object.keys(R.sounds).filter((k) => R.sounds[k].some((c) => c.file === 'tp-sound-g3.js')).forEach((k) => { if (!said.has(k) && !others.has(k)) bad(k + ' is in tp-sound-g3.js, and no record says how it was made'); });
const heard = unit.nights.flatMap((n) => n.words.flatMap((w) => [w.gn].concat(w.use ? [w.use.gn, w.use.full] : [])).concat((n.say || []).map((l) => l.gn))).concat(Object.values(C.ASK_UI).map((a) => a.gn)).map((s) => 'w:' + C.fold(s));
new Set(heard).forEach((k) => { if (!said.has(k) && !silent.has(k)) bad(k + ' has no clip on record, and is not said to be held'); });

console.log(new Set(strings).size + ' strings of the unit, each read by the checker; ' + record.voice.length + ' clips as recorded, ' + record.still_held.length + ' still held');
if (problems.length) { console.log(problems.length + ' problems:\n' + problems.join('\n')); process.exit(1); }
console.log('no problems');

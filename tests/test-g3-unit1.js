/* 3.º grado's unit 1, «Mba'éichapa ojeporu?», is the settled one (docs/g3-unit1-check.json).
   - «final», string for string: the unit's title, its nights, their cards (syllables, what each thing is used for, what
     each order turns on or off), their lines and who says them, the games of each night, the titles of those games (and
     the older building game's, changed with them) and the two questions of its big star; NFC, with the ASCII puso.
   - Every Guarani string in «final» was read by the second reader: a verdict «ok» in «verdicts» or «rechecks» on that
     string, or the «better» of a verdict «fix»; and nothing a verdict said to fix is still in the app.
   - «voice»: each clip of the unit (every clip of project/tp-sound-g3.js, and its game's question in
     project/tp-sound-ui.js) is the recorded one (the SHA-1 of its base64, its length), is the app's on the listening
     page under the id recorded and heard there as recorded, and was made at the rate and with the seed that
     tools/audio/make_sound.py's schedule gives that take of that phrase. «still_held»: held on the page, in no sound
     file. A string of the unit with neither is a problem.
   Fails (exit code 1) on any. Usage: node tests/test-g3-unit1.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require('../project/' + f));
const fs = require('fs'), crypto = require('crypto'), zlib = require('zlib');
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
const same = (where, a, b) => {
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    if (a !== b) bad(where + ': the app has «' + a + '», settled «' + b + '»');
    return;
  }
  for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) same(where + (where ? '.' : '') + k, a[k], b[k]);
};
same('', now, record.final);
/* the games the unit plays are all recorded */
const played = new Set(unit.nights.flatMap((n) => Object.values(n.games).flat()));
['use', 'house', 'steps', 'sentence'].forEach((k) => { if (!played.has(k)) bad('no night plays ' + k); if (!record.final.games[k]) bad('the record has no title for the game ' + k); });

/* ---------- each string was read ---------- */
const f = record.final;
const strings = [f.unit.gn].concat(f.nights.flatMap((n) => [n.gn].concat(n.words.flatMap((w) => [w.gn].concat(w.use ? [w.use.gn, w.use.full] : [])), (n.say || []).map((l) => l.gn))),
  Object.values(f.games).map((g) => g.gn), Object.values(f.asks).map((a) => a.gn));
const all = record.verdicts.concat(record.rechecks);
const bare = (s) => s.normalize('NFC').replace(/[.!?¡¿]/g, '').trim();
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
const LINE = /^ {2}c\[("(?:[^"\\]|\\.)*")\] = \{ b: "([^"]*)", ms: (\d+), kind: "\w+" \};$/gm;
const sounds = {};
for (const n of fs.readdirSync('project').filter((x) => /^tp-sound-.+\.js$/.test(x))) for (const m of fs.readFileSync('project/' + n, 'utf8').matchAll(LINE)) (sounds[JSON.parse(m[1])] = sounds[JSON.parse(m[1])] || []).push({ file: n, b: m[2], ms: +m[3] });
const page = JSON.parse(fs.readFileSync('voces/clips.json', 'utf8'));
const sha = (b64) => crypto.createHash('sha1').update(b64).digest('hex').slice(0, 10);
const FACTOR = [1, 0.93, 1.06];
for (const v of record.voice) {
  const at = 'the clip of ' + v.key;
  const has = sounds[v.key] || [];
  if (!has.length) bad(at + ' is in no sound file');
  for (const c of has) if (sha(c.b) !== v.sha1 || c.ms !== v.ms) bad(at + ' in ' + c.file + ' is another (' + sha(c.b) + ', ' + c.ms + ' ms) than the record\'s (' + v.sha1 + ', ' + v.ms + ' ms)');
  const e = page.find((x) => x.key === v.key);
  if (!e || e.id !== v.id || e.status !== 'app' || sha(e.b64) !== v.sha1 || e.heard !== v.heard) bad(at + ' is not the app\'s on the listening page, as recorded');
  /* its take: of its own schedule, or of the phrase it is cut from (a phrase's seed is of the phrase as written) */
  const own = /^take (\d+) of make_sound\.py's schedule \(rate ([\d.]+), seed (\d+)(, the pause first)?\), read as a (word|phrase|line)$/.exec(v.made);
  const cut = /^cut from take (\d+) of «([^»]+)» \(rate ([\d.]+), seed (\d+)(, the pause first)?\), (from [\d.]+ ms|to [\d.]+ ms|from [\d.]+ ms, to [\d.]+ ms)$/.exec(v.made);
  if (!own && !cut) { bad(at + ': made as «' + v.made + '», which no form says'); continue; }
  const n = +(own || cut)[1] - 1;
  const rate = Math.round((own && own[5] === 'word' ? 0.85 : 0.92) * FACTOR[n % 3] * 1e4) / 1e4;
  const seeds = own ? [v.key + '#' + n] : ['w:' + C.fold(cut[2]) + '#' + n, cut[2] + '#' + n];
  const got = own ? { rate: +own[2], seed: +own[3], pause: !!own[4] } : { rate: +cut[3], seed: +cut[4], pause: !!cut[5] };
  if (got.rate !== rate) bad(at + ': rate ' + got.rate + ', and the schedule gives that take ' + rate);
  if (seeds.map((s) => zlib.crc32(Buffer.from(s, 'utf8')) >>> 0).indexOf(got.seed) < 0) bad(at + ': seed ' + got.seed + ', which that take of the schedule has not');
  if (got.pause !== (Math.floor(n / 3) % 2 === 1)) bad(at + ': the pause first is said wrong');
  if ([2, 4].indexOf(v.threads) < 0) bad(at + ' does not say with how many threads it was made');
}
for (const h of record.still_held) {
  if (sounds[h.key]) bad(h.key + ' is still held, and is in ' + sounds[h.key].map((c) => c.file).join(', '));
  const e = page.find((x) => x.key === h.key);
  if (!e || e.id !== h.id || e.status !== 'held' || e.heard !== h.heard) bad(h.key + ' is not held on the listening page as recorded');
}
/* every clip of the grade's file, and every string of the unit that a child can hear, is accounted for */
const said = new Set(record.voice.map((v) => v.key)), silent = new Set(record.still_held.map((h) => h.key));
Object.keys(sounds).filter((k) => sounds[k].some((c) => c.file === 'tp-sound-g3.js')).forEach((k) => { if (!said.has(k)) bad(k + ' is in tp-sound-g3.js, and the record does not say how it was made'); });
const heard = unit.nights.flatMap((n) => n.words.flatMap((w) => [w.gn].concat(w.use ? [w.use.gn, w.use.full] : [])).concat((n.say || []).map((l) => l.gn))).concat(Object.values(C.ASK_UI).map((a) => a.gn)).map((s) => 'w:' + C.fold(s));
new Set(heard).forEach((k) => { if (!said.has(k) && !silent.has(k)) bad(k + ' has no clip on record, and is not said to be held'); });

console.log(new Set(strings).size + ' strings of the unit, each read by the checker; ' + record.voice.length + ' clips as recorded, ' + record.still_held.length + ' still held');
if (problems.length) { console.log(problems.length + ' problems:\n' + problems.join('\n')); process.exit(1); }
console.log('no problems');

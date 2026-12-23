/* The app's greetings and partings, the names of the grades and a few lines of its own are the settled ones
   (docs/greetings-check.json).
   - «final», string for string, each where it says: the greeting nights of Preescolar and 1.º grado (titles, cards,
     talks and who says each line), 2.º grado's song and its card, 3.º grado's good night, the welcome, the grades' own
     names, the sentence game's «Ha upéi?», the title of the words that come back; and, on the boards, each string that
     is on a screen («on_a_screen» false: settled, and on no board yet: then it must be on none).
   - The Spanish greetings in Guarani words that they took the place of («Ko'ẽ porã», «Ka'aru porã», «Pyhare porã») are
     nowhere in the app: not in the lessons, the engine, the boards, nor as a voice clip.
   - One way to say good night: every string of the lessons that wishes one says «Tandepyhare porãite».
   - A string settled otherwise than merged is in «changed» (or «after») with a reason, and each verdict that is not
     «ok» gives its better text or is a doubt; each string of «final» rests on a sentence, and is NFC with the ASCII
     puso.
   - «tips», each the text of the line it says on its board.
   - «voice»: each clip is the recorded one, on the listening page as recorded, and made as its words say
     (tests/records.js); every greeting the app says aloud has its clip there, or in an earlier record, or is held.
   Fails (exit code 1) on any. Usage: node tests/test-greetings.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require('../project/' + f));
const fs = require('fs'), R = require('./records.js');
const C = window.tpCourse, G = window.__tpGrades;
const problems = [];
const bad = (what) => { if (problems.length < 100) problems.push(what); };
const record = JSON.parse(fs.readFileSync('docs/greetings-check.json', 'utf8'));
const boards = Object.fromEntries(fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).map((f) => [f, fs.readFileSync('project/' + f, 'utf8')]));

/* ---------- each string, where the record says it is ---------- */
const night = (g, u, n) => G[g].units.find((x) => x.n === u).nights[n - 1];
const card = (g, u, n, i) => night(g, u, n).words[i - 1];
const line = (g, u, n, i) => { const l = night(g, u, n).say[i - 1]; return l && { gn: l.gn, es: l.es, who: l.who === 'mborevi' ? 'mborevi' : 'child' }; };
const in_ = (words, gn) => words.find((w) => w.gn === gn);
const AT = {
  'A.pre.title': () => night('pre', 1, 3), 'A.pre.w1': () => card('pre', 1, 3, 1), 'A.pre.w2': () => card('pre', 1, 3, 2), 'A.pre.w3': () => card('pre', 1, 3, 3),
  'A.g1.title': () => night('g1', 1, 3), 'A.g1.w3': () => card('g1', 1, 3, 3),
  'A.g2.card': () => card('g2', 6, 3, 3), 'A.g2.song3': () => night('g2', 6, 3).text.lines[2],
  'A.g3.bye': () => night('g3', 1, 2).say[3],
  'C.arrive': () => in_(night('g3', 2, 1).words, 'og̃uahẽ'),
  'D.card': () => in_(night('g1', 1, 2).words, "Aime mbo'esyry peteĩhápe"),
  'E.next': () => ({ gn: (/Ha upéi\?/.exec(boards['Build.dc.html']) || [])[0], es: '¿Y después?' }),
  'F.title': () => C.RECALL,
  'H.who': () => C.PLAYERS
};
for (let i = 1; i <= 5; i++) AT['B.pre.t' + i] = () => line('pre', 1, 3, i);
for (let i = 1; i <= 6; i++) AT['B.g1.t' + i] = () => line('g1', 1, 3, i);
/* a grade's name shows no Spanish of its own (its label is «1.º grado»): only its Guarani is compared */
for (let i = 1; i <= 9; i++) AT['D.g' + i] = () => ({ gn: (window.__tpMeta.find((m) => m.code === 'g' + i) || {}).gn });
/* the welcome is a card of both first units: it is looked for in every night of theirs */
AT['C.welcome'] = () => {
  const has = ['pre', 'g1'].map((g) => in_(G[g].units.find((u) => u.n === 1).nights.flatMap((n) => n.words), 'Tereg̃uahẽ porãite'));
  return has.every(Boolean) && has[0].es === has[1].es ? has[0] : null;
};
for (const f of record.final) {
  if (f.gn !== f.gn.normalize('NFC') || /[‘’ʼ`´]/.test(f.gn)) bad(f.id + ': «' + f.gn + '» is not NFC with the ASCII puso');
  if (!f.where || !(f.rests || []).length) bad(f.id + ' says no place, or no sentence it rests on');
  const on = Object.keys(boards).filter((b) => boards[b].indexOf(f.gn.replace(/[?!.]+$/, '')) >= 0);
  if (f.on_a_screen === false) { if (on.length) bad(f.id + ': «' + f.gn + '» is on ' + on.join(', ') + ', and the record says it is on no screen'); continue; }
  if (!AT[f.id]) { if (!on.length) bad(f.id + ': «' + f.gn + '» is on no board'); continue; }
  const now = AT[f.id]();
  if (!now || now.gn !== f.gn || (now.es !== undefined && now.es !== f.es)) { bad(f.id + ' (' + f.where + '): the app has «' + (now && now.gn) + ' · ' + (now && now.es) + '», settled «' + f.gn + ' · ' + f.es + '»'); continue; }
  if (now.who && f.where.indexOf(now.who === 'mborevi' ? "said by Mborevi'i" : 'said by the child') < 0) bad(f.id + ' is said by ' + now.who + ', and the record says «' + f.where + '»');
}
/* a line on how the letters are said, as its board has it (its words marked as Guarani) */
const plain = (b) => boards[b].replace(/<span lang="gn">([^<]*)<\/span>/g, '$1');
if (!(record.tips || []).length) bad('the record has no «tips»');
for (const t of record.tips || []) {
  const b = (/\(([A-Za-z]+\.dc\.html)\)/.exec(t.where) || [])[1];
  if (!b || !boards[b] || plain(b).split('>' + t.es + '<').length !== 2) bad(t.id + ': «' + t.es + '» is not on ' + b);
  if (!t.why || !(t.rests || []).length || !t.from) bad(t.id + ' gives no reason, what it was or what it rests on');
}
['pre', 'g1'].forEach((g) => { const n = night(g, 1, 3).say.length, has = record.final.filter((f) => f.id.indexOf('B.' + g + '.') === 0).length; if (n !== has) bad(g + '\'s talk has ' + n + ' lines, the record ' + has); });
if (C.VOICE.recall !== C.RECALL.gn) bad('the voice does not say the title of the words that come back');
if (C.VOICE.who !== C.PLAYERS.gn) bad('the voice does not ask who plays in the words of the board that asks it');

/* ---------- what they took the place of is nowhere ---------- */
const OLD = /(?:^|[^\p{L}\p{M}'])((?:ko'ẽ|ka'aru|pyhare) porã)(?![\p{L}\p{M}])/iu, PLAIN = /tandepyhare porã(?!ite)/i;
const bare = (s) => s.normalize('NFC').replace(/\/\*[\s\S]*?\*\//g, ''); // comments may tell the history
const RENAMES = JSON.stringify(window.__tpRenamed);
['tp-grades.js', 'tp-course.js', 'tp-sky.js', 'tp-pics.js'].forEach((f) => { boards[f] = fs.readFileSync('project/' + f, 'utf8'); });
for (const f of Object.keys(boards)) {
  const t = bare(boards[f]).replace(/\\'/g, "'").replace(/"?'?pre:Maitei \/ Pyhare porã"?'?/g, ''); // the night's older name, kept for the progress
  const m = OLD.exec(t) || PLAIN.exec(t);
  if (m) bad(f + ' still says «' + (m[1] || m[0]) + '»');
}
if (RENAMES.indexOf('pre:Maitei / Pyhare porã') < 0) bad('the renamed night of Preescolar is not in window.__tpRenamed: a child who played it would lose its star');
Object.keys(R.sounds).filter((k) => OLD.test(' ' + k.slice(2)) || PLAIN.test(k)).forEach((k) => bad('a clip of «' + k + '» is still in ' + R.sounds[k].map((c) => c.file).join(', ')));

/* ---------- the checks ---------- */
const asked = new Set(record.changed.concat(record.after).map((c) => c.id));
const merged = Object.fromEntries(record.merged.map((x) => [x.id, x]));
for (const f of record.final) {
  const m = merged[f.id];
  if (m && (m.gn !== f.gn || m.es !== f.es) && !asked.has(f.id)) bad(f.id + ' was merged as «' + m.gn + '» and is «' + f.gn + '»: nothing says why');
}
for (const v of record.verdicts) if (!/^(ok|fix|doubt)$/.test(v.verdict) || !v.why || !v.source || (v.verdict === 'fix' && !v.better)) bad('the verdict on ' + v.id + ' (' + v.by + ') lacks a reason, a source or a better text');
for (const c of record.changed.concat(record.after)) if (!c.why) bad('the change of ' + c.id + ' gives no reason');
for (const a of record.after) if (!record.rechecks.some((v) => v.id === a.id && (v.verdict === 'ok' || v.verdict === 'doubt') && a.to.indexOf(v.gn) === 0)) bad(a.id + ' was changed after the settling, and no other reader read «' + a.to.split(' · ')[0] + '»');

/* ---------- the voice ---------- */
const { said, silent } = R.voice(record, bad);
const aloud = new Set(record.final.filter((f) => /^(A\.(?!pre\.title|g1\.title)|B\.|C\.welcome|F\.title)/.test(f.id)).map((f) => (f.id === 'F.title' ? 'u:' : 'w:') + C.fold(f.gn)));
aloud.forEach((k) => { if (!said.has(k) && !silent.has(k) && !R.sounds[k]) bad(k + ' has no clip, and is not said to be held'); });

console.log(record.final.length + ' strings where the record says they are; ' + record.verdicts.length + ' verdicts, ' + record.rechecks.length + ' more after; ' + said.size + ' clips as recorded');
if (problems.length) { console.log(problems.length + ' problems:\n' + problems.join('\n')); process.exit(1); }
console.log('no problems');

/* Every Guarani string of the app has a check on record in docs/: it was in the app's first version, which a review
   read whole (docs/guarani-audit.json, «read»), or a later record settled it («final»; in games-guarani-check.json,
   «use»). So nothing written since goes into the app unread.
   - The strings: every gn of the lessons, the sky and what the engine shows (and wrong, the misspelled form of the
     letter game), and those written in the code of the engine, the boards and the page that opens them, index.html
     (gn: '…', lang="gn"). A line that the code makes of a name and some words (gn + ' omimbi!', a lit figure's) is
     held in two parts: the name is one of those strings, and some line on record ends in those words.
   - They are compared as they are read: the marks round a string and its capitals may differ, since the same words
     stand as a title on one screen and as a sentence on another; a letter, a tilde or a puso may not.
   - ELSEWHERE: the few whose check a record tells in another place than its settled text.
   - «read» holds only what the first version had: its commit is looked at where git has it.
   New Guarani goes into a record first, with the sentences it rests on (docs/units.md); until then this
   fails (exit code 1), saying where the string is. Usage: node tests/test-strings.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-pics.js', 'tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs'), { execFileSync } = require('child_process');
const problems = [];
const bad = (what) => { if (problems.length < 100) problems.push(what); };
const read = (f) => JSON.parse(fs.readFileSync('docs/' + f, 'utf8'));
const nfc = (s) => s.normalize('NFC').replace(/[’ʼꞌ]/g, "'").replace(/\s+/g, ' ').trim();
const bare = (s) => nfc(s).replace(/^[\s.!?¡¿,;:«»…·]+|[\s.!?¡¿,;:«»…·]+$/g, '').toLowerCase();

/* ---------- the app's strings, with the places each is at ---------- */
const app = new Map();
const SPANISH = new Set(['la palabra, letra por letra']); /* a label's beginning, before the Guarani (Letters) */
const add = (gn, where) => { const k = bare(gn); if (!/\p{L}/u.test(k) || SPANISH.has(k)) return; if (!app.has(k)) app.set(k, { gn: nfc(gn), at: [] }); app.get(k).at.push(where); };
const met = new Set();
const walk = (x, where) => {
  if (!x || typeof x !== 'object' || met.has(x)) return;
  met.add(x);
  for (const k of Object.keys(x)) {
    if (typeof x[k] === 'string') { if (/^(gn|wrong)$|Gn$/.test(k)) add(x[k], where + '.' + k); } else walk(x[k], where + '.' + k);
  }
};
const C = window.tpCourse;
walk(window.__tpMeta, 'the grades'); walk(window.__tpGrades, 'the lessons'); walk(window.__tpSky, 'the sky'); walk(window.__tpStories, 'the sky\'s stories');
for (const k of Object.keys(C)) if (C[k] && typeof C[k] === 'object') walk(C[k], 'the engine: ' + k);
const held = app.size;
/* …and those written in the code: a value, the two of a choice, the text of an element */
const TEXT = `(?:'((?:[^'\\\\\\n]|\\\\.)*)'|"((?:[^"\\\\\\n]|\\\\.)*)")`;
const ONE = new RegExp(`\\b(?:gn|[a-z]+Gn|wrong)\\s*[:=]\\s*${TEXT}`, 'g');
const TWO = new RegExp(`\\b(?:gn|[a-z]+Gn)\\s*[:=]\\s*[^,'"\\n]*\\?\\s*${TEXT}\\s*:\\s*${TEXT}`, 'g');
const written = (text, each) => {
  const say = (s) => { if (s) each(s.replace(/\\(.)/g, '$1')); };
  for (const m of text.matchAll(ONE)) say(m[1] || m[2]);
  for (const m of text.matchAll(TWO)) { say(m[1] || m[2]); say(m[3] || m[4]); }
  for (const m of text.matchAll(/lang="gn"[^>]*>([^<{]*)</g)) say(m[1]);
};
const joined = new Map();
for (const f of fs.readdirSync('project').filter((f) => /\.dc\.html$|^tp-(course|grades|sky)\.js$/.test(f)).map((f) => 'project/' + f).concat('index.html')) {
  const text = fs.readFileSync(f, 'utf8'), at = f.replace('project/', '');
  written(text, (s) => add(s, at));
  /* (after a name in Guarani, words in Spanish come with a sign of their own first: «» terminan igual.») */
  for (const m of text.matchAll(/\b(?:gn|[a-z]+Gn)\s*\+\s*'( \p{L}[^'\n]*)'/gu)) joined.set(m[1], (joined.get(m[1]) || []).concat(at));
}

/* ---------- what the records settled ---------- */
const NOT = new Set(['es', 'note', 'notes', 'doubts', 'changes', 'why', 'rests', 'where', 'sure', 'syl', 'pic', 'id']); /* what is said about a string */
const settled = new Map();
const settle = (x, f) => {
  if (typeof x === 'string') { const k = bare(x); if (!settled.has(k)) settled.set(k, f); return; }
  if (x && typeof x === 'object') for (const k of Object.keys(x)) if (!NOT.has(k)) settle(x[k], f);
};
for (const f of fs.readdirSync('docs').filter((f) => /\.json$/.test(f))) {
  const d = read(f);
  if (d.final) settle(d.final, f);
  if (d.final && d.final.games) Object.values(d.final.games).forEach((g) => settle(g, f)); /* (one game is called «why») */
  if (f === 'games-guarani-check.json') d.verdicts.forEach((v) => { if (v.ok) settle(v.use, f); });
}
const first = new Set((read('guarani-audit.json').read || []).map(bare));
/* string -> [record, the words of that record which tell of it] */
const ELSEWHERE = {
  "Mba'épa ombojy?": ['g2-unit6-check.json', "\"gn\": \"Mba'épa ombojy?\""],   /* the alternate tongue twister's question: a draft, read by the four */
  'Moõpa oho?': ['g3-unit2-check.json', '"gn": "Moõpa oho?"'],                /* where the story's friend goes: both drafts, the merge, three readings */
  "Emoñe'ẽ": ['guarani-audit.json', "Emoñe'ẽ ha eiporavo"],                   /* the first word of the reading game's title, said alone */
  'Héẽ': ['games-guarani-check.json', 'Héẽ']                                  /* beside «Nahániri» on the yes/no game's buttons */
};
for (const gn of Object.keys(ELSEWHERE)) {
  const [f, words] = ELSEWHERE[gn];
  if (!app.has(bare(gn))) bad('ELSEWHERE has «' + gn + '», which the app does not say');
  else if (settled.has(bare(gn)) || first.has(bare(gn))) bad('ELSEWHERE has «' + gn + '», which a record settles: take it out');
  if (nfc(fs.readFileSync('docs/' + f, 'utf8')).indexOf(nfc(words)) < 0) bad('docs/' + f + ' does not tell of «' + gn + '»');
  first.add(bare(gn));
}
let old = 0, new_ = 0;
for (const [k, s] of app) {
  if (settled.has(k)) new_++;
  else if (first.has(k)) old++;
  else bad('«' + s.gn + '» (' + s.at.slice(0, 3).join('; ') + ') is on no record in docs/: have it checked, and settle it in one');
}

for (const [words, at] of joined) {
  if (![...settled.keys(), ...first].some((k) => k.endsWith(' ' + bare(words)))) bad('«…' + words + '» (joined to a name: ' + [...new Set(at)].join('; ') + ') ends no line on record in docs/: have it checked, and settle it in one');
}
if (!joined.size) bad('no words joined to a name were found («Mbyja guasu omimbi!»): the collecting is broken');

/* ---------- «read» is the first version's ---------- */
const V1 = '8f767e6';
let looked = 'the first version is not in this copy\'s history';
let has = '';
try { has = execFileSync('git', ['ls-tree', '-r', '--name-only', V1, 'project'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) {}
if (has) {
  const then = new Set();
  for (const f of has.split('\n').filter((f) => /\.dc\.html$|tp-(course|grades|sky)\.js$/.test(f))) {
    const text = execFileSync('git', ['show', V1 + ':' + f], { encoding: 'utf8', maxBuffer: 1 << 26 });
    written(text, (s) => then.add(bare(s)));
    /* the lessons write a word as w('…', …) */
    for (const m of text.matchAll(new RegExp(TEXT, 'g'))) then.add(bare((m[1] || m[2] || '').replace(/\\(.)/g, '$1')));
  }
  const more = (read('guarani-audit.json').read || []).filter((s) => !then.has(bare(s)));
  if (more.length) bad('docs/guarani-audit.json says it read ' + more.length + ' strings that the first version (' + V1 + ') did not have: ' + more.slice(0, 5).join(' · '));
  looked = '«read» held to ' + V1;
}
if (app.size < 400) bad('only ' + app.size + ' strings found: the collecting is broken');
console.log(app.size + ' Guarani strings (' + held + ' in the lessons, the sky and the engine, the rest in the code): ' + new_ + ' settled in a record, ' + old + ' read with the first version; ' + looked);
problems.forEach((p) => console.log('- ' + p));
console.log(problems.length ? problems.length + ' problems' : 'no problems');
process.exit(problems.length ? 1 : 0);

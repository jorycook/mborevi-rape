process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
/* The listening page (voces/voces.html) says under each clip why it is held, or what to listen for: why(c), from the
   clip's status (in the app, held, an alternate), the listener's mark the voice tools wrote into its entry (approved:
   «Suena bien»; why «marked_bad»: «Suena mal») and what the recognizer found (each other code of its why, said for the
   listener in WHY). A listener's mark comes first, in the words decided for each case; the recognizer's findings,
   r, follow joined by « y ». Each case is checked word for word on the page's own why() and WHY, taken from its script
   and run in a context of their own; then every code a clip of the page carries (voces/clips.json), and every code the
   voice tools write (make_sound.py's WHY, recheck.py's «letters», marks.py's «Suena mal»), must have its words, and
   every clip of the page gets a line it can show. Usage: node tests/test-voces.js */
const fs = require('fs');
const vm = require('vm');
const problems = [];
const page = fs.readFileSync('voces/voces.html', 'utf8');

/* a declaration of the page's script, from where it starts to the brace that closes it (strings and comments skipped) */
const decl = (head) => {
  const at = page.indexOf(head);
  if (at < 0) return '';
  let depth = 0, q = '';
  for (let i = page.indexOf('{', at); i > 0 && i < page.length; i++) {
    const ch = page[i];
    if (q) { if (ch === '\\') i++; else if (ch === q) q = ''; continue; }
    if (ch === '/' && page[i + 1] === '/') { i = page.indexOf('\n', i); if (i < 0) break; continue; }
    if (ch === '/' && page[i + 1] === '*') { i = page.indexOf('*/', i + 2) + 1; if (i <= 0) break; continue; }
    if (ch === "'" || ch === '"' || ch === '`') q = ch;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return page.slice(at, i + 1);
  }
  return '';
};
let why = null, WHY = null;
const src = [decl('var WHY = {'), decl('function why(c) {')];
if (!src[0]) problems.push('voces.html has no «var WHY = {…}»');
if (!src[1]) problems.push('voces.html has no «function why(c) {…}»');
if (src[0] && src[1]) {
  try { ({ why, WHY } = vm.runInNewContext(src[0] + ';\n' + src[1] + '\n({ why: why, WHY: WHY });', {})); }
  catch (e) { problems.push('voces.html\'s why() and WHY do not run on their own: ' + e.message); }
}

/* what the recognizer found, said for the listener, as settled before this test (each code of a clip's why) */
const WORDS = { lost_nasal: 'no oyó el sonido nasal (~)', lost_first: 'oyó otro sonido al comienzo de una palabra',
  lost_puso: "no oyó el puso (')", lost_end: 'no oyó entera la última palabra del verso (la rima)', letters: 'oyó otros sonidos' };
const BAD = 'marked_bad';
const OK_MARK = 'Alguien lo escuchó y lo marcó «Suena bien».';
const BAD_HELD = 'Retenido porque alguien lo escuchó y lo marcó «Suena mal».';
const BAD_SHOWN = 'Alguien lo escuchó y lo marcó «Suena mal».';
const at = '2026-12-03T15:57:18.549Z';
/* [what the case is, the clip's status, approved, its why, the line the page must show] */
const CASES = [
  ['approved, in the app, no findings', 'app', at, [], OK_MARK],
  ['approved, in the app, a finding', 'app', at, ['lost_nasal'],
    'Alguien lo escuchó y lo marcó «Suena bien»; su marca vale más que el reconocedor, que no oyó el sonido nasal (~).'],
  ['approved, in the app, two findings', 'app', true, ['lost_nasal', 'lost_first'],
    'Alguien lo escuchó y lo marcó «Suena bien»; su marca vale más que el reconocedor, que no oyó el sonido nasal (~) y oyó otro sonido al comienzo de una palabra.'],
  ['marked «Suena mal», held, no findings', 'held', undefined, [BAD], BAD_HELD],
  ['marked «Suena mal», held, a finding (after the mark)', 'held', undefined, [BAD, 'letters'], BAD_HELD + ' Además, el reconocedor oyó otros sonidos.'],
  ['marked «Suena mal», held, findings (before the mark)', 'held', undefined, ['lost_first', 'lost_puso', BAD],
    BAD_HELD + " Además, el reconocedor oyó otro sonido al comienzo de una palabra y no oyó el puso (')."],
  ['marked «Suena mal», an alternate (a re-take kept it), no findings', 'alt', undefined, [BAD], BAD_SHOWN],
  ['marked «Suena mal», an alternate, a finding', 'alt', undefined, [BAD, 'lost_end'],
    BAD_SHOWN + ' Además, el reconocedor no oyó entera la última palabra del verso (la rima).'],
  ['marked «Suena mal», in the app, no findings', 'app', undefined, [BAD], BAD_SHOWN],
  ['marked «Suena mal», in the app, a finding', 'app', undefined, [BAD, 'lost_nasal'], BAD_SHOWN + ' Además, el reconocedor no oyó el sonido nasal (~).'],
  ['held, a finding', 'held', undefined, ['lost_nasal'], 'Retenido porque el reconocedor no oyó el sonido nasal (~).'],
  ['held, two findings', 'held', undefined, ['lost_nasal', 'lost_first'],
    'Retenido porque el reconocedor no oyó el sonido nasal (~) y oyó otro sonido al comienzo de una palabra.'],
  ['held, no findings', 'held', undefined, [], 'Retenido porque el reconocedor oyó otros sonidos.'],
  ['held, no why at all', 'held', undefined, undefined, 'Retenido porque el reconocedor oyó otros sonidos.'],
  ['approved but held (its mark does not let it in by itself)', 'held', at, ['lost_puso'], "Retenido porque el reconocedor no oyó el puso (')."],
  ['in the app, a finding', 'app', undefined, ['lost_first'], 'Escuchá con atención: el reconocedor oyó otro sonido al comienzo de una palabra.'],
  ['an alternate, findings', 'alt', undefined, ['lost_first', 'letters'],
    'Escuchá con atención: el reconocedor oyó otro sonido al comienzo de una palabra y oyó otros sonidos.'],
  ['an alternate, approved, a finding', 'alt', at, ['lost_end'], 'Escuchá con atención: el reconocedor no oyó entera la última palabra del verso (la rima).'],
  ['in the app, no findings', 'app', undefined, [], ''],
  ['an alternate, no findings', 'alt', undefined, [], ''],
];
if (why && WHY) {
  Object.keys(WORDS).forEach((k) => { if (WHY[k] !== WORDS[k]) problems.push('WHY.' + k + ' is «' + WHY[k] + '», not «' + WORDS[k] + '»'); });
  CASES.forEach(([name, status, approved, codes, want]) => {
    const c = { id: 'c0', key: 'w:test', text: 'test', status, why: codes };
    if (approved !== undefined) c.approved = approved;
    let got;
    try { got = why(c); } catch (e) { got = 'throws ' + e.message; }
    if (got !== want) problems.push(name + ': «' + got + '», not «' + want + '»');
  });
}

/* every code in use has its words: those of the page's clips, and those the voice tools write */
const clips = JSON.parse(fs.readFileSync('voces/clips.json', 'utf8'));
const used = new Set();
clips.forEach((c) => (c.why || []).forEach((w) => used.add(w)));
const tool = (file, re) => { try { return [...fs.readFileSync(file, 'utf8').matchAll(re)].flatMap((m) => m[1].match(/[a-z_]+/g) || []); } catch (e) { return []; } };
const written = [].concat(tool('tools/audio/make_sound.py', /^WHY = \(([^)]*)\)/gm), tool('tools/audio/recheck.py', /out\.append\('([a-z_]+)'\)/g),
  tool('tools/audio/marks.py', /^BAD = '([a-z_]+)'/gm));
if (!written.length) console.log('(the codes the voice tools write could not be read from tools/audio: only those in use are checked)');
const codes = [...new Set([...used, ...written])].sort();
if (WHY) codes.forEach((w) => {
  if (w === BAD) return;   // said by why() itself, in each case above
  if (typeof WHY[w] !== 'string' || !WHY[w]) problems.push('the code «' + w + '» (' + (used.has(w) ? 'on the page' : 'the voice tools write it') + ') has no words in voces.html\'s WHY');
});
/* each clip of the page: a line with nothing missing, and a line for every held one */
let lines = 0;
if (why) clips.forEach((c) => {
  let t;
  try { t = why(c); } catch (e) { problems.push(c.key + ' (' + c.id + '): why() throws ' + e.message); return; }
  if (t) lines++;
  if (/undefined|null|NaN/.test(t)) problems.push(c.key + ' (' + c.id + '): «' + t + '»');
  if (c.status === 'held' && !/^Retenido porque /.test(t)) problems.push(c.key + ' (' + c.id + ') is held, and its line does not say why: «' + t + '»');
});
console.log(CASES.length + ' cases; codes with words: ' + codes.join(', ') + '; ' + lines + ' of the page\'s ' + clips.length + ' clips have a line');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

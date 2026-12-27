process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
/* The listening page (voces/voces.html) says under each clip why it is held, or what to listen for: why(c), from the
   clip's status (in the app, held, an alternate), the listener's mark the voice tools wrote into its entry (approved:
   «Suena bien»; why «marked_bad»: «Suena mal») and what the recognizer found (each other code of its why, said for the
   listener in WHY). A listener's mark comes first, in the words decided for each case; the recognizer's findings,
   r, follow joined by « y ». Each case is checked word for word on the page's own why() and WHY, taken from its script
   and run in a context of their own; then every code a clip of the page carries (voces/clips.json), and every code the
   voice tools write (make_sound.py's WHY, recheck.py's «letters», marks.py's «Suena mal»), must have its words, and
   every clip of the page gets a line it can show. Every grade with clips has its name there, and its button in the
   filter of grades, and every clip its Spanish (es), so that whoever listens knows what is meant. What a row says of the
   recognizer (score: «lo oyó igual», «lo oyó casi igual», «6 % distinto») is
   «igual» only when the text it heard has every letter of the clip's, marks too; and the line over the list (waiting)
   counts the clips of the grade chosen that wait for a person, one marked «Suena mal» not among them.
   The page's foot also hands the marks to whoever looks after the app (marks.py reads them): folded away, «Para quien
   cuida la app: exportar las marcas» opens on a read-only box with every mark as one JSON array, each document as the
   database lists it, {id, data: {verdict, note, grade, key, text, at}}, by id, and «Copiar»; with no marks (no
   database) the box says so. Its two parts (listed: the documents; exportText: the box's text) run here too, and the
   page writes a mark in one place only (save: marks/<id>). «Copiar» says beside it whether the text was copied, by each
   route a browser may take (below).
   The copy the app's site serves has no database: there the marks stay in the browser (localStorage, «mborevi-voces»),
   each as the database would hold it, are there again on another day, and go out by the same export, which marks.py
   reads; the foot says how to send them. It is a page a phone can read (a viewport, the language of the text), and it
   asks nothing of another server while the site's own fonts are beside it. Usage: node tests/test-voces.js */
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
const src = [decl('var WHY = {'), decl('function why(c) {')], more = decl('function markedBad(c) {');
if (!src[0]) problems.push('voces.html has no «var WHY = {…}»');
if (!src[1]) problems.push('voces.html has no «function why(c) {…}»');
if (src[0] && src[1]) {
  try { ({ why, WHY } = vm.runInNewContext(src[0] + ';\n' + more + '\n' + src[1] + '\n({ why: why, WHY: WHY });', {})); }
  catch (e) { problems.push('voces.html\'s why() and WHY do not run on their own: ' + e.message); }
}

/* what the recognizer found, said for the listener, as settled before this test (each code of a clip's why) */
const WORDS = { lost_nasal: 'no oyó el sonido nasal (~)', lost_first: 'oyó otro sonido al comienzo de una palabra',
  lost_puso: "no oyó el puso (')", lost_end: 'no oyó entera la última palabra del verso (la rima)', letters: 'oyó otros sonidos' };
const BAD = 'marked_bad';
const OK_MARK = 'Alguien lo escuchó y lo marcó «Suena bien».';
const BAD_HELD = 'No suena en la app porque alguien lo escuchó y lo marcó «Suena mal».';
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
  ['held, a finding', 'held', undefined, ['lost_nasal'], 'Todavía no suena en la app porque el reconocedor no oyó el sonido nasal (~).'],
  ['held, two findings', 'held', undefined, ['lost_nasal', 'lost_first'],
    'Todavía no suena en la app porque el reconocedor no oyó el sonido nasal (~) y oyó otro sonido al comienzo de una palabra.'],
  ['held, no findings', 'held', undefined, [], 'Todavía no suena en la app porque el reconocedor oyó otros sonidos.'],
  ['held, no why at all', 'held', undefined, undefined, 'Todavía no suena en la app porque el reconocedor oyó otros sonidos.'],
  ['approved but held (its mark does not let it in by itself)', 'held', at, ['lost_puso'], "Todavía no suena en la app porque el reconocedor no oyó el puso (')."],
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
  if (typeof c.es !== 'string' || !c.es.trim()) problems.push(c.key + ' (' + c.id + ') has no Spanish');
  if (c.status === 'held' && !/^(Todavía no|No) suena en la app porque /.test(t)) problems.push(c.key + ' (' + c.id + ') is held, and its line does not say why: «' + t + '»');
});

/* what each row says of the recognizer: [text, heard, the check's measure, what the row says] */
{
  let P = null;
  try {
    P = vm.runInNewContext([decl('var STATUS = {') + ';', decl('function letters(s) {'), decl('function score(c) {'), more, decl('function label(c) {'), '({ score: score, label: label });'].join('\n'), {});
  } catch (e) { problems.push('voces.html\'s score() and label() do not run on their own: ' + e.message); }
  if (P) {
    [['Che tĩ', 'che tĩ', 0, 'lo oyó igual'], ['Che resa', 'cheresa', 0, 'lo oyó igual'], ['Máva raẽpa og̃uahẽ?', 'máva raẽpa og̃uahẽ', 0, 'lo oyó igual'],
      ['Tereg̃uahẽ porãite', 'tereg̃uahẽ porãite', 0.062, 'lo oyó igual'], ['og̃uahẽ', 'oguahẽ', 0, 'lo oyó casi igual'], ['ñúme', 'ñume', 0, 'lo oyó casi igual'],
      ['ama', 'ʼama', 0, 'lo oyó casi igual'], ['jagua', 'hagua', 0.2, '20 % distinto'], ['x', 'y', 0.004, '1 % distinto'], ['x', undefined, 1, '100 % distinto'],
    ].forEach(([text, heard, cer, want]) => { const got = P.score({ text, heard, cer }); if (got !== want) problems.push('«' + text + '» heard «' + heard + '» (' + cer + '): the row says «' + got + '», not «' + want + '»'); });
    /* and each clip of the page, its letters compared here one by one */
    const bare = (s) => [...(s || '').normalize('NFC').toLowerCase().replace(/ʼ/g, "'")].filter((x) => /[\p{L}\p{M}']/u.test(x)).join('');
    clips.forEach((c) => {
      const said = P.score(c), same = bare(c.text) === bare(c.heard);
      if ((said === 'lo oyó igual') !== same) problems.push(c.key + ' (' + c.id + '), «' + c.text + '» heard «' + c.heard + '»: the row says «' + said + '»');
    });
    [['held', [], 'Todavía no suena en la app'], ['held', [BAD], 'No suena en la app'], ['app', [], 'Suena en la app'], ['alt', [BAD], 'Otra toma: no está en la app']]
      .forEach(([status, codes, want]) => { const got = P.label({ status, why: codes }); if (got !== want) problems.push('a clip ' + status + ' (' + codes.join() + ') is labelled «' + got + '», not «' + want + '»'); });
  }
}

/* the line over the list, with five clips held, one of them marked «Suena mal» */
{
  const held = (grade, codes) => ({ status: 'held', grade, why: codes });
  const some = [held('pre', ['lost_nasal']), held('g1', []), held('g1', ['lost_nasal', BAD]), held('g2', undefined), held('g3', [BAD]), { status: 'app', grade: 'g3', why: [] }];
  const line = (filt) => {
    const el = { waiting: {}, 'waiting-go': {}, 'waiting-said': {} };
    vm.runInNewContext(more + '\n' + decl('function waiting() {') + '\nwaiting();', { clips: some, filt, document: { getElementById: (id) => el[id] } });
    return el.waiting.hidden ? '' : el['waiting-said'].textContent + (el['waiting-go'].hidden ? '' : ' [Escuchar]');
  };
  [[{ status: 'app', grade: 'all' }, 'Hay 3 audios que todavía no suenan en la app: falta que una persona los escuche. [Escuchar]'],
    [{ status: 'held', grade: 'all' }, 'Estos 3 audios todavía no suenan en la app: falta que una persona los escuche. Si uno suena bien, marcalo.'],
    [{ status: 'app', grade: 'g1' }, 'Hay un audio que todavía no suena en la app: falta que una persona lo escuche. [Escuchar]'],
    [{ status: 'held', grade: 'g2' }, 'Este audio todavía no suena en la app: falta que una persona lo escuche. Si suena bien, marcalo.'],
    [{ status: 'app', grade: 'g3' }, '']].forEach(([filt, want]) => {
    let got;
    try { got = line(filt); } catch (e) { got = 'throws ' + e.message; }
    if (got !== want) problems.push('the line over the list, with ' + JSON.stringify(filt) + ': «' + got + '», not «' + want + '»');
  });
}

if (!/ id="waiting-go">Escuchar<\/button>/.test(page)) problems.push('voces.html: the button beside «Hay … audios que todavía no suenan» does not say «Escuchar»');
/* the counts at the top, as the marks come: one of a kind «suena», several «suenan» */
{
  const clip = (id, status) => ({ id, status }), some = [clip('a', 'app'), clip('b', 'app'), clip('c', 'held'), clip('d', 'alt')];
  const line = (marks) => {
    const t = { textContent: '', appendChild(d) { this.textContent += (this.textContent ? ' · ' : '') + d.kids.join(' '); } };
    const el = (tag, c, x) => ({ kids: [], text: x, appendChild(k) { this.kids.push(k.text); } });
    vm.runInNewContext(decl('function tally() {') + '\ntally();', { clips: some, marks, el, document: { getElementById: () => t, createTextNode: (x) => ({ text: x }) } });
    return t.textContent;
  };
  const head = '4 audios · 2 en la app · 1 todavía no · 1 otras tomas · ';
  [[{}, '0 suenan bien · 0 suenan mal'], [{ a: { verdict: 'ok' }, c: { verdict: 'bad' } }, '1 suena bien · 1 suena mal'],
    [{ a: { verdict: 'ok' }, b: { verdict: 'ok' }, c: { verdict: 'bad' }, d: { verdict: 'bad' } }, '2 suenan bien · 2 suenan mal']].forEach(([marks, want]) => {
    let got;
    try { got = line(marks); } catch (e) { got = 'throws ' + e.message; }
    if (got !== head + want) problems.push('the counts with ' + JSON.stringify(marks) + ': «' + got + '», not «' + head + want + '»');
  });
}

/* The page opens on what the app says: its filter pressed at first is the one the list is made with. The clips that wait
   for a person are a tap away, in a line over the list (tools/render/site-checks.js, part 64, taps it). Each filter of
   the clips' status, and each status's label, is said without the tools' own words */
{
  const seg = (/<div class="seg"[^>]*\bid="seg-status">([\s\S]*?)<\/div>/.exec(page) || [])[1] || '';
  const buttons = [...seg.matchAll(/<button type="button" id="f-([a-z]+)" data-f="([a-z]+)" aria-pressed="(true|false)">([^<]*)<\/button>/g)].map((m) => ({ id: m[1], f: m[2], on: m[3] === 'true', text: m[4] }));
  const first = (/var filt = \{ status: '([a-z]+)', grade: 'all' \};/.exec(page) || [])[1];
  if (first !== 'app' || buttons.filter((b) => b.on).map((b) => b.f).join() !== 'app') problems.push('the page opens on «' + first + '», with ' + buttons.filter((b) => b.on).map((b) => b.f).join() + ' pressed, not on what the app says');
  if (buttons.map((b) => b.f).join() !== 'app,held,alt,all,unmarked' || buttons.some((b) => b.id !== b.f)) problems.push('the filters are ' + buttons.map((b) => b.f).join());
  let STATUS = {};
  try { STATUS = vm.runInNewContext(decl('var STATUS = {') + ';\nSTATUS', {}); } catch (e) { problems.push('voces.html has no «var STATUS = {…}» that runs on its own: ' + e.message); }
  const said = buttons.map((b) => b.text).concat(Object.values(STATUS));
  said.filter((t) => /reten|alternativ|status|held/i.test(t)).forEach((t) => problems.push('a label of the page says «' + t + '»'));
  if (!STATUS.app || !STATUS.held || !STATUS.alt) problems.push('a status has no label: ' + JSON.stringify(STATUS));
  if (!/<div class="waiting" id="waiting" hidden>/.test(page) || !decl('function waiting() {')) problems.push('voces.html has no line on the clips that wait for a person');
}

/* the grade of each clip of the page: its name in the clip's last label (GRADES), and a button of its own in the
   filter of grades, in the lessons' order after «Todos los grados». A grade written since the page was made would
   otherwise be «undefined» there, and its clips could be found only among all the others */
{
  const NAMES = { pre: 'Preescolar' };
  for (let n = 1; n <= 9; n++) NAMES['g' + n] = n + '.º grado';
  NAMES.ui = "Mborevi'i";
  const has = Object.keys(NAMES).filter((g) => clips.some((c) => c.grade === g));
  clips.forEach((c) => { if (!NAMES[c.grade]) problems.push(c.key + ' (' + c.id + ') has the grade «' + c.grade + '»'); });
  let GRADES = {};
  try { GRADES = vm.runInNewContext(decl('var GRADES = {') + ';\nGRADES', {}); }
  catch (e) { problems.push('voces.html has no «var GRADES = {…}» that runs on its own: ' + e.message); }
  has.forEach((g) => { if (GRADES[g] !== NAMES[g]) problems.push('voces.html\'s GRADES calls ' + g + ' «' + GRADES[g] + '», not «' + NAMES[g] + '»'); });
  const seg = (/<div class="seg"[^>]*\bid="seg-grade">([\s\S]*?)<\/div>/.exec(page) || [])[1] || '';
  const buttons = [...seg.matchAll(/<button\b([^>]*)>([^<]*)<\/button>/g)].map((m) => (/\bdata-g="([^"]*)"/.exec(m[1]) || [])[1] + ' ' + m[2]);
  const want = ['all Todos los grados'].concat(has.map((g) => g + ' ' + NAMES[g]));
  if (buttons.join(' | ') !== want.join(' | ')) problems.push('the filter of grades has the buttons ' + buttons.join(' | ') + ', not ' + want.join(' | '));
}

/* the marks' export at the page's foot */
{
  const at = /<details class="export" id="export"([^>]*)>([\s\S]*?)<\/details>\s*<\/div>\s*<script>/.exec(page) || [];
  const foot = at[2];
  if (!foot) problems.push('voces.html has no export of the marks (<details class="export" id="export">) as the last thing on the page');
  else {
    const summary = (/<summary[^>]*>([^<]*)<\/summary>/.exec(foot) || [])[1];
    const box = /<textarea\b([^>]*)>([^<]*)<\/textarea>/.exec(foot) || [];
    const copy = (/<button\b[^>]*id="export-copy"[^>]*>([^<]*)<\/button>/.exec(foot) || [])[1];
    if (summary !== 'Para quien cuida la app: exportar las marcas') problems.push('the export\'s title is «' + summary + '»');
    if (/\bopen\b/.test(at[1])) problems.push('the export is not folded away (<details … open>)');
    if (!box[0] || !/\breadonly\b/.test(box[1]) || !/\bid="export-text"/.test(box[1])) problems.push('the export has no read-only box (textarea#export-text readonly)');
    else if (box[2] !== 'No hay marcas.') problems.push('the export\'s box does not say there are no marks before any are read: «' + box[2] + '»');
    if (copy !== 'Copiar') problems.push('the export has no «Copiar» button: «' + copy + '»');
  }
  let listed = null, exportText = null;
  const src2 = [decl('function listed(snapDocs) {'), decl('function exportText(all) {')];
  if (!src2[0] || !src2[1]) problems.push('voces.html has no listed(snapDocs) or exportText(all) for the export');
  else {
    try { ({ listed, exportText } = vm.runInNewContext(src2.join('\n') + '\n({ listed: listed, exportText: exportText });', {})); }
    catch (e) { problems.push('voces.html\'s listed() and exportText() do not run on their own: ' + e.message); }
  }
  if (listed && exportText) {
    const doc = (id, data) => ({ id, data: () => JSON.parse(JSON.stringify(data)) });
    const snap = [doc('cb1f94451', { at: '2026-12-03T15:57:30.000Z', grade: 'g1', key: 'w:jagua', note: 'jaguá', text: 'jagua', verdict: 'bad', extra: 1 }),
      doc('c9abbb0c1', { verdict: 'ok', note: '', grade: 'pre', key: 'w:che tĩ', text: 'Che tĩ', at: '2026-12-03T15:57:18.549Z' }),
      doc('c08028bf7', { verdict: '', note: '', grade: 'pre', key: 'w:che akã', text: 'Che akã', at: '2026-12-03T15:58:00.000Z' })];
    let out = null;
    try { out = JSON.parse(exportText(listed(snap))); } catch (e) { problems.push('the export is not JSON: ' + e.message); }
    const want = [['c08028bf7', '', '', 'pre', 'w:che akã', 'Che akã', '2026-12-03T15:58:00.000Z'],
      ['c9abbb0c1', 'ok', '', 'pre', 'w:che tĩ', 'Che tĩ', '2026-12-03T15:57:18.549Z'],
      ['cb1f94451', 'bad', 'jaguá', 'g1', 'w:jagua', 'jagua', '2026-12-03T15:57:30.000Z']];
    const got = Array.isArray(out) ? out.map((d) => Object.keys(d).join() === 'id,data' && d.data && Object.keys(d.data).join() === 'verdict,note,grade,key,text,at'
      ? [d.id, d.data.verdict, d.data.note, d.data.grade, d.data.key, d.data.text, d.data.at] : ['not {id, data: {verdict, note, grade, key, text, at}}: ' + JSON.stringify(d)]) : [];
    if (JSON.stringify(got) !== JSON.stringify(want)) problems.push('the export of three marks is not their documents by id, each {id, data: {verdict, note, grade, key, text, at}}: ' + JSON.stringify(out));
    if (exportText(listed([])) !== 'No hay marcas.') problems.push('with no marks the export says «' + exportText(listed([])) + '», not «No hay marcas.»');
  }
  if (!/docs = listed\(snap\.docs\)/.test(page)) problems.push('the export is not built from the marks the page reads (docs = listed(snap.docs) in the collection\'s onSnapshot)');
  if (!/navigator\.clipboard/.test(page) || !/box\.select\(\)/.test(page)) problems.push('«Copiar» does not use the clipboard and select the box\'s text');
  const writes = (page.match(/\.set\(/g) || []).length, docs = (page.match(/db\.doc\(/g) || []).length;
  if (writes !== 1 || docs !== 1 || !/db\.doc\('marks\/' \+ c\.id\)\.set\(/.test(decl('function save(c, patch, line) {'))) problems.push('the page writes in ' + writes + ' places (' + docs + ' db.doc), not only save()\'s marks/<id>');
}

/* the site's copy of the page, without the database: what save(), keep() and useKept() do with the marks */
{
  if (!/^<!DOCTYPE html>\n<html lang="es">\n<head>\n/.test(page) || !/<meta name="viewport" content="width=device-width, initial-scale=1">/.test(page)) problems.push('voces.html is not a whole page in Spanish that fits a phone (doctype, <html lang="es">, a viewport)');
  const asks = [...page.matchAll(/<(?:link|script|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
  asks.filter((u) => /^(https?:)?\/\//.test(u)).forEach((u) => problems.push('voces.html asks another server for ' + u));
  asks.filter((u) => !/^(https?:)?\/\//.test(u)).forEach((u) => { if (!fs.existsSync('voces/' + u)) problems.push('voces.html asks for ' + u + ', which is not in the repository'); });
  const parts = ['function listed(snapDocs) {', 'function exportText(all) {', 'function exportBox() {', 'function readKept() {', 'function keep(id, data) {', 'function keptDocs() {', 'function useKept() {', 'function withoutDatabase() {', 'function save(c, patch, line) {'].map(decl);
  if (parts.some((s) => !s)) problems.push('voces.html has no readKept(), keep(), keptDocs(), useKept(), withoutDatabase() or save() for the marks of a page without the database');
  else {
    const open = (store, full) => {
      const el = {}, heard = {};
      const node = (id) => ({ id, textContent: '', hidden: true, open: false, rows: 0, value: 'No hay marcas.', kids: [], appendChild(k) { this.kids.push(k); }, addEventListener(e, fn) { this['on' + e] = fn; } });
      const sb = { document: { getElementById: (id) => el[id] || (el[id] = node(id)), createTextNode: (s) => ({ textContent: s }) }, drawn: 0,
        window: { addEventListener: (e, fn) => { heard[e] = fn; }, localStorage: { getItem: (k) => { if (full === 'blocked') throw new Error('blocked'); return k in store ? store[k] : null; }, setItem: (k, v) => { if (full) throw new Error('full'); store[k] = String(v); } } } };
      vm.runInNewContext("var KEPT = 'mborevi-voces', marks = {}, docs = [], db = null, alone = false, kept = {};\nfunction tally() {}\nfunction render() { drawn++; }\nfunction el(t, c, x) { var e = document.getElementById(t); e.textContent = x; return e; }\n" + parts.join('\n'), sb);
      return { sb, el, heard, box: () => el['export-text'].value };
    };
    const A = { id: 'c9abbb0c1', grade: 'pre', key: 'w:che tĩ', text: 'Che tĩ' }, B = { id: 'c08028bf7', grade: 'pre', key: 'w:che akã', text: 'Che akã' };
    if (!/var KEPT = 'mborevi-voces';/.test(page)) problems.push('the marks of a page without the database are not kept under «mborevi-voces»');
    const store = {}, p = open(store), line = {};
    p.sb.save(A, { verdict: 'ok' }, line);
    if (!/marcalo de nuevo/.test(line.textContent) || Object.keys(store).length) problems.push('a mark made before the page knows whether it has a database says «' + line.textContent + '»');
    p.sb.withoutDatabase();
    p.sb.save(A, { verdict: 'ok' }, line);
    if (line.textContent !== 'Guardado en este navegador.') problems.push('without the database a mark says «' + line.textContent + '»');
    p.sb.save(B, { verdict: 'bad' }, line); p.sb.save(B, { note: 'akã' }, line);
    const shape = (text) => { let out; try { out = JSON.parse(text); } catch (e) { return 'not JSON: ' + text; } return JSON.stringify(out.map((d) => [d.id, d.data.verdict, d.data.note, d.data.grade, d.data.key, d.data.text, typeof d.data.at, Object.keys(d.data).join()])); };
    const keys = 'verdict,note,grade,key,text,at';
    const both = JSON.stringify([['c08028bf7', 'bad', 'akã', 'pre', 'w:che akã', 'Che akã', 'string', keys], ['c9abbb0c1', 'ok', '', 'pre', 'w:che tĩ', 'Che tĩ', 'string', keys]]);
    if (shape(p.box()) !== both) problems.push('without the database the export of two marks is ' + shape(p.box()));
    if (p.box().split('\n').length !== 4) problems.push('the export is not one mark to a line');
    if (p.el['export-title'].textContent !== 'Mandar tus marcas' || p.el['export-how'].hidden) problems.push('without the database the foot does not say how to send the marks');
    p.el.a.onclick(); if (!p.el.export.open) problems.push('the line above the list does not open the foot');
    const q = open(store);   // another day
    q.sb.withoutDatabase();
    if (shape(q.box()) !== both || (q.sb.marks.c9abbb0c1 || {}).verdict !== 'ok' || !q.sb.drawn) problems.push('the marks are not there on another day: ' + shape(q.box()));
    q.sb.save(A, { verdict: '' }, line);   // taken back
    if (shape(q.box()).indexOf('c9abbb0c1') >= 0 || /c9abbb0c1/.test(store['mborevi-voces'])) problems.push('a mark taken back is still kept');
    p.heard.storage({ key: 'mborevi-voces' });
    if (shape(p.box()).indexOf('c9abbb0c1') >= 0) problems.push('a mark taken back in another tab is still in this one');
    const r = open({}, 'full'); r.sb.withoutDatabase(); r.sb.save(A, { verdict: 'ok' }, line);
    if (!/no guarda nada/.test(line.textContent) || shape(r.box()).indexOf('c9abbb0c1') < 0) problems.push('a browser that keeps nothing: «' + line.textContent + '», ' + shape(r.box()));
    ['[]', 'null', '{', '7'].forEach((bad) => { const z = open({ 'mborevi-voces': bad }); try { z.sb.withoutDatabase(); if (z.box() !== 'No hay marcas.') problems.push('a spoilt store (' + bad + ') gives ' + z.box()); } catch (e) { problems.push('a spoilt store (' + bad + ') stops the page: ' + e.message); } });
    const w = open({}, 'blocked'); try { w.sb.withoutDatabase(); } catch (e) { problems.push('a browser that blocks its store stops the page: ' + e.message); }
  }
}

/* «Copiar» says what happened, in a polite status beside it (role="status"): «Copiado.» once the clipboard took the
   text or the browser's own copy of the selection worked (document.execCommand('copy') gave true), «No se pudo copiar:
   el texto quedó seleccionado.» when neither did; the box's whole text is left selected either way, and the status goes
   at the tap (while the clipboard is asked, so that a second «Copiado.» is a change a screen reader says again) and
   when the marks change. Every route is run on the page's own copyExport(), copySaid() and exportBox(), with the page,
   the clipboard and the browser's copy stood in for */
const COPIED = 'Copiado.', NOT_COPIED = 'No se pudo copiar: el texto quedó seleccionado.';
const ROUTES = [
  /* [the route; the clipboard: resolves, rejects, throws at once or none; what execCommand('copy') gives; the
     status] */
  ['the clipboard copies it', 'resolves', true, COPIED],
  ['the clipboard refuses, the browser\'s copy works', 'rejects', true, COPIED],
  ['the clipboard refuses, the browser\'s copy does not', 'rejects', false, NOT_COPIED],
  ['no clipboard, the browser\'s copy works', 'none', true, COPIED],
  ['no clipboard, the browser\'s copy does not', 'none', false, NOT_COPIED],
  ['no clipboard, the browser\'s copy throws', 'none', 'throws', NOT_COPIED],
  ['the clipboard throws at once, the browser\'s copy works', 'throws', true, COPIED]
];
const copying = (async () => {
  const foot = (/<details class="export" id="export"[^>]*>([\s\S]*?)<\/details>/.exec(page) || [])[1] || '';
  const beside = /<button\b[^>]*id="export-copy"[^>]*>[^<]*<\/button>\s*<(\w+)\b([^>]*)>([^<]*)<\/\1>/.exec(foot);
  if (!beside || !/\bid="export-said"/.test(beside[2]) || !/\brole="status"/.test(beside[2]) || beside[3] !== '')
    problems.push('«Copiar» has no status beside it (an empty element id="export-said" role="status" right after the button): ' + (beside ? beside[0] : 'none'));
  const src3 = [decl('function exportText(all) {'), decl('function exportBox() {'), decl('function copySaid(ok) {'), decl('function copyExport() {')];
  if (src3.some((s) => !s)) { problems.push('voces.html has no exportBox(), copySaid(ok) or copyExport() for «Copiar»'); return; }
  const TEXT = JSON.stringify([{ id: 'c9abbb0c1', data: { verdict: 'ok' } }], null, 2);
  const stage = (clip, exec) => {
    const el = {}, calls = { clipboard: [], exec: [] };
    const sb = { docs: [], navigator: {}, document: { activeElement: null, getElementById: (id) => el[id] || (el[id] = { id, textContent: '', disabled: false }),
      execCommand(cmd) { calls.exec.push([cmd, box.selected ? box.value.slice(box.selectionStart, box.selectionEnd) : '']); if (exec === 'throws') throw new Error('not allowed'); return exec; } } };
    const box = el['export-text'] = { id: 'export-text', value: TEXT, rows: 2, selected: false, selectionStart: 0, selectionEnd: 0,
      focus() { sb.document.activeElement = box; }, select() { box.selected = true; box.selectionStart = 0; box.selectionEnd = box.value.length; } };
    if (clip !== 'none') sb.navigator.clipboard = { writeText: (t) => { calls.clipboard.push(t); if (clip === 'throws') throw new Error('no clipboard here'); return clip === 'resolves' ? Promise.resolve() : Promise.reject(new Error('refused')); } };
    const fns = vm.runInNewContext(src3.join('\n') + '\n({ exportBox: exportBox, copyExport: copyExport });', sb);
    return Object.assign(fns, { sb, el, box, calls, said: () => sb.document.getElementById('export-said').textContent });
  };
  for (const [name, clip, exec, want] of ROUTES) {
    let s, asking;
    try {
      s = stage(clip, exec);
      s.el['export-said'] = { id: 'export-said', textContent: COPIED };   // a copy before this one
      s.copyExport();
      asking = s.said();   // while the clipboard is asked (it answers later)
      for (let i = 0; i < 4; i++) await new Promise((ok) => setImmediate(ok));
    } catch (e) { problems.push('«Copiar», ' + name + ': throws ' + e.message); continue; }
    if ((clip === 'resolves' || clip === 'rejects') && asking !== '') problems.push('«Copiar», ' + name + ': the status still says «' + asking + '» while the clipboard is asked (it goes at the tap, so that a second «' + COPIED + '» is said again)');
    const got = s.said();
    const viaClip = s.calls.clipboard.length === (clip === 'none' ? 0 : 1) && s.calls.clipboard.every((t) => t === TEXT);
    const viaExec = clip === 'resolves' ? s.calls.exec.length === 0 : s.calls.exec.length === 1 && s.calls.exec[0][0] === 'copy' && s.calls.exec[0][1] === TEXT;
    const left = s.box.selected && s.box.selectionStart === 0 && s.box.selectionEnd === TEXT.length && s.sb.document.activeElement === s.box;
    if (got !== want) problems.push('«Copiar», ' + name + ': the status says «' + got + '», not «' + want + '»');
    if (!viaClip || !viaExec) problems.push('«Copiar», ' + name + ': ' + s.calls.clipboard.length + ' calls to the clipboard and ' + JSON.stringify(s.calls.exec.map((x) => [x[0], x[1].length])) + ' to execCommand (the whole box, by the clipboard first, then by the selection only when the clipboard did not take it)');
    if (!left) problems.push('«Copiar», ' + name + ': the box\'s text is not left selected (focused ' + (s.sb.document.activeElement === s.box) + ', selected ' + s.box.selectionStart + ' to ' + s.box.selectionEnd + ' of ' + TEXT.length + ')');
  }
  /* the status goes when the marks change, and stays while they do not */
  const s = stage('resolves', true);
  s.sb.docs = [{ id: 'c9abbb0c1', data: { verdict: 'ok' } }];
  s.box.value = 'No hay marcas.';
  s.el['export-said'] = { id: 'export-said', textContent: COPIED };
  s.exportBox();
  const afterChange = s.said();
  s.el['export-said'].textContent = COPIED;
  s.exportBox();
  const afterSame = s.said();
  if (afterChange !== '' || afterSame !== COPIED) problems.push('«Copiar»\'s status, when the marks change: «' + afterChange + '» (it should go); when they do not: «' + afterSame + '» (it should stay)');
})().catch((e) => problems.push('«Copiar» could not be run: ' + (e && e.stack || e)));

copying.then(() => {
  console.log(CASES.length + ' cases; ' + ROUTES.length + ' routes of «Copiar»; codes with words: ' + codes.join(', ') + '; ' + lines + ' of the page\'s ' + clips.length + ' clips have a line');
  console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
  process.exitCode = problems.length ? 1 : 0;
});

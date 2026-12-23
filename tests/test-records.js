/* A listener's mark applied after a content record was written (tools/audio/marks.py) fails no test of that record:
   tests/records.js undoes it before they compare, and says which words have lost their clip. Here each way a mark can
   go is tried on a small tree of its own (one grade's sound file, a record and a listening page, made in a temporary
   folder):
   - a clip of the app marked «Suena mal»: undone, it is in the files it was in and on the page over its other takes, as
     recorded; its word is lost to the lessons until then;
   - one that a listener had let in before («Che tĩ»: its record's mark tells when), then taken out: it comes back with
     the page's «approved», which its record is held to;
   - a clip its record says is still held, marked «Suena bien»: undone, it is held and in no file;
   - that one let in, then marked «Suena mal»: held, as its record says; there is nothing to undo, and no word is lost;
   - a mark on the page that no sound file followed, either way, is said.
   Usage: node tests/test-records.js */
const fs = require('fs'), os = require('os'), path = require('path');
const HERE = __dirname, problems = [];
process.chdir(path.join(HERE, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
require('../project/tp-course.js');
const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(what + ': ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };

const AT = '2026-12-03T15:57:18.549Z', LATER = '2027-01-10T12:00:00.000Z';
const clip = (key, status, more) => Object.assign({ id: 'c-' + key.slice(2), key, text: key.slice(2), grade: 'pre', status, heard: key.slice(2), cer: 0, why: [], ms: 600, b64: Buffer.from(key).toString('base64') }, more);
const BEFORE = [clip('w:tĩ', 'held', { why: ['lost_nasal'] }), clip('w:pira', 'app'), clip('w:pira#antes', 'alt'), clip('w:che tĩ', 'app', { approved: AT }), clip('w:ama', 'app')];
const RECORD = {
  voice: [{ key: 'w:pira', id: 'c-pira', files: ['tp-sound-pre.js'] }, { key: 'w:che tĩ', id: 'c-che tĩ', files: ['tp-sound-pre.js'], mark: { id: 'c-che tĩ', verdict: 'ok', at: AT } }],
  still_held: [{ key: 'w:tĩ', id: 'c-tĩ' }]
};
/* what records.js says of a tree whose page has these clips and whose sound file these keys */
const read = (page, keys) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'records-')), was = process.cwd();
  try {
    ['project', 'docs', 'voces'].forEach((d) => fs.mkdirSync(path.join(dir, d)));
    fs.writeFileSync(path.join(dir, 'project/tp-sound-pre.js'), keys.map((k) => '  c[' + JSON.stringify(k) + '] = { b: "' + Buffer.from(k).toString('base64') + '", ms: 600, kind: "synthetic" };\n').join(''));
    fs.writeFileSync(path.join(dir, 'docs/some-check.json'), JSON.stringify(RECORD));
    fs.writeFileSync(path.join(dir, 'voces/clips.json'), JSON.stringify(page));
    process.chdir(dir);
    delete require.cache[require.resolve('./records.js')];
    const R = require('./records.js'), said = [];
    R.marks((t) => said.push(t));
    return { page: R.page, keys: Object.keys(R.sounds).sort(), how: Object.fromEntries(Object.entries(R.marked).map(([k, m]) => [k, m.how])), lost: R.lost, said };
  } finally { process.chdir(was); fs.rmSync(dir, { recursive: true, force: true }); }
};
/* marks.py's work: the entry changed, and the held ones first */
const mark = (page, key, change) => page.map((c) => (c.key === key ? Object.assign({}, c, change) : c)).sort((a, b) => (a.status !== 'held') - (b.status !== 'held'));
const out = (page, key) => mark(page, key, { status: 'held', why: page.find((c) => c.key === key).why.concat('marked_bad'), approved: undefined });
const into = (page, key) => mark(page, key, { status: 'app', approved: LATER });
const ALL = ['w:ama', 'w:che tĩ', 'w:pira'], but = (k) => ALL.filter((x) => x !== k);
const plain = (page) => page.map((c) => [c.key, c.status, c.why.join(), c.approved || '']);

let r = read(BEFORE, ALL);
same('no mark since', [plain(r.page), r.keys, r.how, r.lost, r.said], [plain(BEFORE), ALL, {}, [], []]);
r = read(out(BEFORE, 'w:pira'), but('w:pira'));
same('a clip of the app marked «Suena mal»', [plain(r.page), r.keys, r.how, r.lost, r.said], [plain(BEFORE), ALL, { 'w:pira': 'out' }, ['pira'], []]);
r = read(out(BEFORE, 'w:che tĩ'), but('w:che tĩ'));
same('one a listener had let in, marked «Suena mal»', [plain(r.page).sort(), r.keys, r.how, r.lost, r.said], [plain(BEFORE).sort(), ALL, { 'w:che tĩ': 'out' }, ['che tĩ'], []]);
r = read(into(BEFORE, 'w:tĩ'), ALL.concat('w:tĩ'));
same('a held clip marked «Suena bien»', [plain(r.page), r.keys, r.how, r.lost, r.said], [plain(BEFORE), ALL, { 'w:tĩ': 'in' }, [], []]);
r = read(out(into(BEFORE, 'w:tĩ'), 'w:tĩ'), ALL);
same('that one, marked «Suena mal» after', [r.page.filter((c) => c.key === 'w:tĩ').map((c) => c.status), r.keys, r.how, r.lost, r.said], [['held'], ALL, {}, [], []]);
same('«Suena mal», and the clip still in its file', read(out(BEFORE, 'w:pira'), ALL).said, ['w:pira was marked «Suena mal» and is held, and is still in tp-sound-pre.js']);
same('«Suena bien», and the clip in no file', read(into(BEFORE, 'w:tĩ'), ALL).said, ['w:tĩ was marked «Suena bien» and is in the app, and is in no sound file']);

console.log('7 trees: a mark applied after the records, taken back, or left half applied');
problems.forEach((p) => console.log('- ' + p));
console.log(problems.length ? problems.length + ' problems' : 'no problems');
process.exit(problems.length ? 1 : 0);

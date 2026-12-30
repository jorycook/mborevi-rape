/* What the tests of the content records share (docs/*-check.json; test-g3-unit1.js, test-g3-unit2.js,
   test-greetings.js, test-docs.js): the clips a record lists are the app's, on the listening page as recorded, and
   made as its words say.
   - marked: each clip that a listener's mark has moved since its record was written, by its key: { how, id, b, ms,
     files }. A record tells what was done on its day; tools/audio/marks.py writes a later mark on the page and in the
     sound files only. how is 'out', a clip of the app marked «Suena mal» (held now, marked_bad among its why), or
     'in', a clip that a record says is still held, marked «Suena bien» (in the app now, approved). One of those let in
     and then taken out again is held as its record says: no mark is left to undo. Its id and its audio stay; files are
     the sound files it was in ('out') or is in ('in').
   - out(word), a word or its Guarani: a listener has taken its clip out since; lost: the Guarani of every such word. A
     test of what the lessons do with their voice leaves those words out of what it asks for.
   - sounds: every clip of the sound files, by key: [{ file, b (its base64), ms }], and page: the listening page's
     entries; both with those marks undone, as the records tell them, so that applying a mark fails no record.
   - marks(bad): each of those marks is applied whole: a clip taken out is in no sound file, and one let in is in some,
     the page's audio in each.
   - sha(b): the name a record gives an audio, the first ten signs of the SHA-1 of its base64.
   - voice(record, bad): each clip of «voice» is the recorded one in every sound file that has its key, is the app's on
     the listening page under the id recorded, heard there as recorded, and was made at the rate and with the seed that
     tools/audio/make_sound.py's schedule gives that take (of its own key, of another that it names, saying why, or
     of the phrase it is cut from); each of «copied» (a word an earlier grade teaches) is in the files it says, the
     same audio in all; each of «still_held» is held on the page and in no sound file. What is not so goes to
     bad(text). Returns { said, silent }: the keys with a clip on record, and those said to have none.
   - unitsOf(grade): what the records of a grade's units (docs/<grade>-unit*-check.json, each one there is) say between
     them of their clips, { said, silent } as voice() gives for one: a unit's test takes the others' clips from it, so a
     new unit's record is read as soon as it is there.
   - same(where, a, b, bad): two plain values, compared part by part.
   - bare(s): a string without its punctuation, as one is compared with what a reader read. */
const fs = require('fs'), crypto = require('crypto'), zlib = require('zlib');
const LINE = /^ {2}c\[("(?:[^"\\]|\\.)*")\] = \{ b: "([^"]*)", ms: (\d+), kind: "\w+" \};$/gm;
const FACTOR = [1, 0.93, 1.06];
const sounds = {};
for (const n of fs.readdirSync('project').filter((x) => /^tp-sound-.+\.js$/.test(x))) {
  for (const m of fs.readFileSync('project/' + n, 'utf8').matchAll(LINE)) {
    const k = JSON.parse(m[1]);
    (sounds[k] = sounds[k] || []).push({ file: n, b: m[2], ms: +m[3] });
  }
}
let page = JSON.parse(fs.readFileSync('voces/clips.json', 'utf8'));
const marked = {}, now = {};
{
  /* a record that is not JSON is told of by test-docs.js */
  const records = fs.readdirSync('docs').filter((f) => /-check\.json$/.test(f)).map((f) => { try { return JSON.parse(fs.readFileSync('docs/' + f, 'utf8')); } catch (e) { return {}; } });
  const all = (list) => records.flatMap((r) => (Array.isArray(r[list]) ? r[list] : [])).filter(Boolean);
  const held = {};
  all('still_held').forEach((h) => { held[h.key] = h.id; });
  /* when a listener let a clip in, where its record tells it (Preescolar's «Che tĩ»): the page said so until it went */
  const letIn = {};
  all('voice').forEach((v) => { if (v.mark && v.mark.verdict === 'ok') letIn[v.mark.id] = v.mark.at; });
  page.forEach((c) => {
    const how = c.status === 'held' && (c.why || []).indexOf('marked_bad') >= 0 && held[c.key] !== c.id ? 'out' : c.status === 'app' && typeof c.approved === 'string' && held[c.key] === c.id ? 'in' : '';
    if (!how) return;
    now[c.key] = (sounds[c.key] || []).slice();
    const files = how === 'in' ? now[c.key].map((x) => x.file)
      : ['tp-sound-' + c.grade + '.js'].concat(...all('voice').concat(all('copied')).filter((v) => v.key === c.key && Array.isArray(v.files)).map((v) => v.files.map((f) => (/^tp-sound-/.test(f) ? f : 'tp-sound-' + f + '.js'))));
    marked[c.key] = { how, id: c.id, b: c.b64, ms: c.ms, files: [...new Set(files)].sort() };
  });
  Object.keys(marked).forEach((k) => {
    const m = marked[k], c = page.find((x) => x.id === m.id);
    if (m.how === 'in') { delete sounds[k]; page = page.map((x) => (x === c ? Object.assign({}, c, { status: 'held', approved: undefined }) : x)); return; }
    sounds[k] = m.files.map((file) => ({ file, b: m.b, ms: m.ms }));
    /* back among the app's, over the takes it is heard beside */
    page = page.filter((x) => x !== c);
    const at = page.findIndex((x) => x.key.indexOf(k + '#') === 0);
    page.splice(at < 0 ? page.length : at, 0, Object.assign({}, c, { status: 'app', why: c.why.filter((w) => w !== 'marked_bad') }, letIn[c.id] ? { approved: letIn[c.id] } : {}));
  });
}
function marks(bad) {
  Object.keys(marked).forEach((k) => {
    const m = marked[k], has = now[k];
    if (m.how === 'out' && has.length) bad(k + ' was marked «Suena mal» and is held, and is still in ' + has.map((c) => c.file).join(', '));
    if (m.how === 'in' && !has.length) bad(k + ' was marked «Suena bien» and is in the app, and is in no sound file');
    if (m.how === 'in' && has.some((c) => c.b !== m.b)) bad(k + ' was marked «Suena bien», and ' + has.filter((c) => c.b !== m.b).map((c) => c.file).join(', ') + ' has another clip of it');
  });
}
const out = (w) => (marked['w:' + fold(typeof w === 'string' ? w : w.gn)] || {}).how === 'out';
const lost = Object.keys(marked).filter((k) => marked[k].how === 'out' && k.indexOf('w:') === 0).map((k) => k.slice(2));
const sha = (b64) => crypto.createHash('sha1').update(b64).digest('hex').slice(0, 10);
const fold = (s) => window.tpCourse.fold(s);

function madeAsSaid(v, at, bad) {
  /* (where every take of its own key failed, one of another key, which names nothing but its seed: it says so, and why) */
  const own = /^take (\d+) of make_sound\.py's schedule(?: under the key «([^»]+)»)? \(rate ([\d.]+), seed (\d+)(, the pause first)?\), read as a (word|phrase|line|story)$/.exec(v.made);
  const cut = /^cut from take (\d+) of «([^»]+)» \(rate ([\d.]+), seed (\d+)(, the pause first)?\), (from [\d.]+ ms|to [\d.]+ ms|from [\d.]+ ms, to [\d.]+ ms)$/.exec(v.made);
  if (!own && !cut) { bad(at + ': made as «' + v.made + '», which no form says'); return; }
  const n = +(own || cut)[1] - 1;
  if (own && own[2] && !v.why) bad(at + ' was made under another key, and does not say why');
  const rate = Math.round((own && own[6] === 'word' ? 0.85 : 0.92) * FACTOR[n % 3] * 1e4) / 1e4;
  /* a phrase's seed is of the phrase as written, or of its key as the voice tools make it (make_sound.py's clean) */
  const clean = (t) => t.replace(/[¿¡?!.,;:«»"“”()]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const seeds = own ? [(own[2] || v.key) + '#' + n] : ['w:' + fold(cut[2]) + '#' + n, 'w:' + clean(cut[2]) + '#' + n, cut[2] + '#' + n];
  const got = own ? { rate: +own[3], seed: +own[4], pause: !!own[5] } : { rate: +cut[3], seed: +cut[4], pause: !!cut[5] };
  if (got.rate !== rate) bad(at + ': rate ' + got.rate + ', and the schedule gives that take ' + rate);
  if (seeds.map((s) => zlib.crc32(Buffer.from(s, 'utf8')) >>> 0).indexOf(got.seed) < 0) bad(at + ': seed ' + got.seed + ', which that take of the schedule has not');
  if (got.pause !== (Math.floor(n / 3) % 2 === 1)) bad(at + ': the pause first is said wrong');
  if ([2, 3, 4].indexOf(v.threads) < 0) bad(at + ' does not say with how many threads it was made');
}

function voice(record, bad) {
  for (const v of record.voice || []) {
    const at = 'the clip of ' + v.key, has = sounds[v.key] || [];
    if (!has.length) bad(at + ' is in no sound file');
    for (const c of has) if (sha(c.b) !== v.sha1 || c.ms !== v.ms) bad(at + ' in ' + c.file + ' is another (' + sha(c.b) + ', ' + c.ms + ' ms) than the record\'s (' + v.sha1 + ', ' + v.ms + ' ms)');
    const e = page.find((x) => x.key === v.key);
    if (!e || e.id !== v.id || e.status !== 'app' || sha(e.b64) !== v.sha1 || e.heard !== v.heard) bad(at + ' is not the app\'s on the listening page, as recorded');
    madeAsSaid(v, at, bad);
  }
  for (const v of record.copied || []) {
    const has = sounds[v.key] || [];
    for (const g of v.files) if (!has.some((c) => c.file === 'tp-sound-' + g + '.js')) bad(v.key + ' is said to be copied, and is not in tp-sound-' + g + '.js');
    if (new Set(has.map((c) => c.b)).size !== 1) bad(v.key + ' is said to be one audio in every grade that has it, and is ' + new Set(has.map((c) => c.b)).size);
  }
  for (const h of record.still_held || []) {
    if (sounds[h.key]) bad(h.key + ' is still held, and is in ' + sounds[h.key].map((c) => c.file).join(', '));
    const e = page.find((x) => x.key === h.key);
    if (!e || e.id !== h.id || e.status !== 'held' || e.heard !== h.heard) bad(h.key + ' is not held on the listening page as recorded');
  }
  const s = spoken(record);
  return { said: new Set(s.said), silent: new Set(s.silent) };
}

const spoken = (record) => ({ said: (record.voice || []).concat(record.copied || []).map((v) => v.key), silent: (record.still_held || []).map((h) => h.key) });
function unitsOf(grade) {
  const all = fs.readdirSync('docs').filter((f) => f.indexOf(grade + '-unit') === 0 && /-check\.json$/.test(f)).map((f) => spoken(JSON.parse(fs.readFileSync('docs/' + f, 'utf8'))));
  return { said: new Set(all.flatMap((r) => r.said)), silent: new Set(all.flatMap((r) => r.silent)) };
}

function same(where, a, b, bad) {
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    const show = (x) => x === undefined ? 'nothing' : typeof x === 'object' ? JSON.stringify(x).slice(0, 160) : '«' + x + '»';
    if (a !== b) bad(where + ': the app has ' + show(a) + ', settled ' + show(b));
    return;
  }
  for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) same(where + (where ? '.' : '') + k, a[k], b[k], bad);
}
const bare = (s) => s.normalize('NFC').replace(/[.,;:!?¡¿«»…]/g, '').replace(/\s+/g, ' ').trim();

module.exports = { sounds, page, marked, marks, out, lost, sha, voice, unitsOf, same, bare };

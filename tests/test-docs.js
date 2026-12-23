/* The records in docs/ (the checks of the Guarani, of the MEC documents and of the voice), which the public site serves
   as they are. Every docs/*.json is JSON and names no local folder: no «/home/», «/tmp/», «/root/» or «scratchpad» (a
   checking run's own files are named by their file name, and said to be the checking run's scratch files, not kept).
   And each says, in the same words (MADE_BY), that programs made it and that no Guarani speaker has approved it: a
   record speaks of readers and judges, and who opens it alone would take them for people. README.md and MEC.md say so
   too.
   Two records' clips are held here one by one (the lists «voice» of the other records, in tests/records.js); their
   «about» names «voice»: docs/g2-unit6-check.json, the dated list of the
   clips made or replaced for 2.º grado's unit 6 after its Guarani was settled, and docs/held-voice-check.json, the
   clips that replaced held ones in the held clips round of 2026-12-13. Each entry has its date, its key, how the clip
   was made, what the recognizer heard in its MP3, its margins (the word as written over the word as it was heard wrong)
   and the clip it replaced; and it is the clip the app plays: the same MP3 (sha1 of its base64) and length (ms) in
   every sound file that has the key, and the app's entry for the key on the listening page (voces/clips.json), with the
   clip it replaced beside it as an alternate. A listener's mark is kept under an entry's id, and the marks decide what
   enters the app, so an id names one audio (tools/audio/review.py): no two entries share one, and every id of the page
   is in voces/ids.json, the ids the page has had, with the audio it holds (the first 10 hex digits of the SHA-1 of its
   base64); and voces/ids.json, read against git (the rule's first commit, b0458cd, and the commits that descend from
   it), has every id their pages gave, each with an audio no page gave the id after another along any line of the
   history (by ancestry, whatever order a merge lists its parents in), and every entry of every ledger committed there,
   with the same audio (a ledger only grows); a tree with the ledger descends from its first commit, c98c8bd, else its
   history was squashed, rebased or rewritten, and that fails, as does a history where b0458cd is there but not under
   HEAD and a git that cannot read the repository; without that whole history (an archive, a shallow clone, a tree that
   is not its repository's root, a repository without b0458cd, no git), skipped, and said so, but in CI, which checks
   out all of it, a skip fails; it sees only what is committed (a squash made after c98c8bd keeps only its last page):
   so no id a committed page gave one audio names another, nor goes from the ledger; the app's entry for a recorded clip
   that replaced another has its audio's id (the CRC-32 of key, «#» and the start of its SHA-1), and the clip it
   replaced keeps the id it had (recorded with it), and so any mark made on it. A held clip that entered the app on a
   listener's «Suena bien» (mark: its id) replaced none, keeps its id, and its entry says when it was approved
   (tools/audio/recheck.py then does not make it again). Every clip a record installed has its entry (INSTALLED, per
   record): its id is the app's entry's on the listening page, whose audio is the clip every sound file that has the key
   holds (SHA-1 of the base64), and each clip it replaced (before, and earlier ones) is named by its id: a page entry
   that holds that audio, heard as the record says (and as long; a held take, with the same why), and says, word for
   word, what it was, after the entry's gloss (the record's «es»). For unit 6's record, the app's take, by its age as
   the record gives it, not as the page lists it (review.py's words): one clip replaced, «la toma que la app tenía
   antes»; more, «earlier» the older ones, the oldest first, then «before», the n-th oldest «la primera toma que tuvo la
   app», «la segunda…», … «la décima», then «la toma 11.ª que tuvo la app»; and a take listed among the key's alternates
   that the app had (sa'yju's take 3, not a key#antes…) says so after its own words too. For the held clips' record, the
   held take the clip replaced, key#antes: «la toma retenida de antes». So undoing an install (the old clip back in the
   sound files and on the page, its entry gone from the record) fails here. Each entry whose clip is in the app by the
   rule (all but a clip a listener let in, whose entry says so) records, in «firm_heard», what each of the four small
   changes of tools/audio/takes.py (CHANGES) was heard as, and each must be the entry's word as the check reads letters
   (the puso written ', case folded, c as k, every mark but the nasal one dropped, as óga heard «oga»; no punctuation or
   spacing; and a puso the recognizer writes for a vowel's glottal onset, before a vowel that follows a vowel or starts
   the text, which the check forgives where the word has none: «he'ẽ ikatu» for «Héẽ, ikatu.»): a clip heard otherwise
   under one is not firm. Its «firm» says the same: it names each change, the form it quotes for each (the first after
   it, or, when there is none, the one it quotes before the first change: «heard «sa'yju» exactly with …») is the one
   «firm_heard» gives, and it quotes no form but the word and the entry's rivals (its margins' and «pre»'s). And the
   page says after the clip's gloss what the record's «page_note» says, word for word (merge_review.py --note: «toma
   nueva», a cut «recortada de la frase «…»», the phrase its «made» says it is cut from, a cut from the key's own take
   «recortada de una toma suya, sin el sonido que la voz agregó al comienzo» (or «al final», or both, as its «made»
   gives the cut's start and end), «(la de antes está debajo)» for one clip replaced, «(las de antes están debajo)» for
   more, which are then the entries right under it, the latest first); a clip a listener let in has its gloss alone. The
   margins an entry's prose gives in the forms below are its data's: «the largest smallest margin (+X)» in «made», the
   least of its «margins» and «pre»; in «found» (the clip it replaced), «over «rival» +X» or «beat «rival» by +X», that
   rival's margin in «before», and «its smallest margin +X», the least of those. The held clips' record accounts for
   exactly the 33 keys the listening page held on 2026-12-13 (HELD): each is a clip of «voice», whose held take it
   replaced keeps the marks on it (each under that take's id), or a key of «still_held», still held on the page under
   the id the record gives and in no sound file, with what was searched, its best take, why none was installed and the
   marks on its held take (each under its id); the eleven held takes a listener marked «Suena mal» on 2026-12-03
   (MARKED_BAD) have that one mark each, the others none. The page shows, of a key still held, at most one alternate:
   the one the record names (a take heard exactly, key#nueva), which says after the gloss why it is not in the app, as
   its best take is: «no es firme», or «su margen es menor de +2»; and it is that best take: made as the record's «best»
   is, heard as it and as the word, and as long on the page as the record says, and the cut.py command its «again» gives
   is the cut its «made» gives, of the key's word (where it starts, and where it ends if «made» says). Its best take's
   figures are its own: its smallest margin the least of the two it gives, its first sign its transcript's, firm exactly
   when each of the four changes is heard as the word, and «why_not» quotes it as «best» gives it and names each change
   it is heard otherwise under (word for word, as the record's builder writes it from these figures, so that no claim
   they do not make can be added or reworded); each figure of «searched» (its takes, its phrases' cuts, the sixth
   pass's, those past take 192, its own takes' cuts) and the count «why_not» gives are its «counts», no part of which is
   more than its whole, its phrases are those «searched» lists, the routes of its sixth pass and of its takes past 192
   are those «searched» names (each phrase it cuts at the phrase rate and each item it names a route of it), and the
   forms «why_not» says were heard most are «heard_most». Its takes and cuts heard right («right», the largest smallest
   margin first) are as many as its «counts» give, each heard as the word with its first sign, its smallest margin the
   least of its two, made as make_sound.py's schedule makes that take of that phrase (its rate, its seed, the pause
   first or not: so is every take either voice record gives by its seed («seed» or «seeds», in any case, and its digits,
   with up to four other signs, or «no.», between them), in any text of its entries, an installed clip's «made» (which
   gives one take, its clip's), an earlier clip's note, a still-held key's best and its alternate, and one given in no
   form read, or outside the entries, is a problem; each cut an installed clip's «made» says its clip is («cut from take
   T of «P» (…)» or «cut from its own take T (…)», however the sentence begins, its ends right after) is made again by
   at most one cut.py command in it, at the rate it names, every one of the held clips' record giving one, and a clip
   that says there «The clip is take T of make_sound.py's schedule (…)» saying takes.py makes it again, as that take
   (remakes; worded otherwise, as unit 6's avati's, it is not asked); a fixture holds the check's forms, own takes of a
   word of one kind, a phrase and a key of two kinds included, at their schedule and at the other kind's, a pause said
   wrong, a key the inventory lacks, an alternate's ends, an installed clip's commands and the inventory's failures, and
   each record is checked again four ways: every seed made one more and a take put outside its entries, the takes taken
   out of each installed clip's «made» and of each best «right» does not hold, each command made to make another take,
   and (in the held clips' record) each cut.py command taken out, each change said, but for the three commands whose
   phrase holds a full stop, which the last two ways pass over), firm exactly when each change is heard as the word, the
   first its best take field for field, and as many past take 192 and of the sixth pass's routes as those «counts» give
   (the sixth pass's routes hold each phrase of its «counts», as «searched» says, and the takes past 192 run over as
   many takes as they count); and what «why_not» and «searched» say of them is theirs, word for word (the clause of
   «searched» on the takes past 192 too): each change under which every one is heard otherwise, and what each was heard
   as under it («each of the 22 … (21 as «ti», one as «i»)»), how many of those of a rate are heard as the word under
   three of the four changes, the one phrase whose cuts had been heard exactly; for a key with none, the forms heard
   most and its note on the voice (VOICE_NOTE), and nothing else (a fixture holds the template for a cut firm under the
   bar, which no key has now, to the same checks). And «search» gives the sixth pass's figures and those past take 192
   as the sums of its keys', and its sentence on the takes past 192 is word for word what its keys' figures say (each
   key's phrase and rate, what is said of its cuts, the sums). Of every entry, «first» is the first sign of what it is
   heard as (takes.first_sign), its date the record's when the record has one, and «the least under them» in its «firm»
   the least margin it gives under the four changes. The counts in unit 6's entries' «role» are held by
   tests/test-roles.js. Fails (exit code 1) on any problem. */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const crypto = require('crypto');
const zlib = require('zlib');
const { execFileSync } = require('child_process');
const problems = [];
/* where a problem goes: the run's list, or a self-test's while it runs the checks on a record it changed */
let SINK = problems;
const bad = (what) => { if (SINK.length < 200) SINK.push(what); };

/* ---------- no local folder in any record, and who made it said in each ---------- */
const LOCAL = /\/home\/|\/tmp\/|\/root\/|scratchpad/g;
const MADE_BY = 'Every draft, reading, check and verdict told of here was made by artificial intelligence programs working from written sources, not by people (a «listener» is a person). No Guarani speaker has approved it.';
const files = fs.readdirSync('docs').filter((f) => /\.json$/.test(f)).sort();
for (const f of files) {
  const text = fs.readFileSync('docs/' + f, 'utf8');
  let is;
  try { is = JSON.parse(text); } catch (e) { bad('docs/' + f + ' is not JSON: ' + e.message); continue; }
  if (is.made_by !== MADE_BY) bad('docs/' + f + ' does not say in «made_by» that programs made it: ' + JSON.stringify(is.made_by));
  const found = {};
  for (const m of text.matchAll(LOCAL)) found[m[0]] = (found[m[0]] || 0) + 1;
  const what = Object.keys(found);
  if (what.length) bad('docs/' + f + ' names a local folder: ' + what.map((w) => '«' + w + '» ' + found[w] + '×').join(', '));
}

for (const [f, of] of [['README.md', /\*\*Who has checked the Guarani: programs, not people\.\*\*/], ['MEC.md', /\*\*Who checked it: programs, not people\.\*\*/]]) {
  if (!of.test(fs.readFileSync(f, 'utf8'))) bad(f + ' no longer says that programs, not people, checked the Guarani');
}

/* ---------- the voice records: each record, the sound files and the listening page agree ---------- */
const LINE = /^ {2}c\[("(?:[^"\\]|\\.)*")\] = \{ b: "([^"]*)", ms: (\d+), kind: "(\w+)" \};$/gm;
const sounds = {};
for (const f of fs.readdirSync('project').filter((n) => /^tp-sound-.+\.js$/.test(n)).sort()) {
  sounds[f] = {};
  for (const m of fs.readFileSync('project/' + f, 'utf8').matchAll(LINE)) sounds[f][JSON.parse(m[1])] = { b: m[2], ms: +m[3] };
}
/* a listener's mark applied since a record was written is undone here, in the sound files and on the page, as the
   record tells them (records.js), and held apart: a clip taken out is in no sound file, one let in is in some */
const SINCE = require('./records.js');
SINCE.marks(bad);
Object.keys(SINCE.marked).forEach((k) => {
  const m = SINCE.marked[k];
  Object.keys(sounds).forEach((f) => { if (m.how === 'in') delete sounds[f][k]; else if (m.files.indexOf(f) >= 0) sounds[f][k] = { b: m.b, ms: m.ms }; });
});
const sha = (b64) => crypto.createHash('sha1').update(b64).digest('hex');
/* the listening page's ids (tools/audio/review.py): a key's first clip, the CRC-32 of its key; a clip that replaced
   another, the CRC-32 of key, «#» and the start of its audio's SHA-1 */
const crc = (s) => 'c' + (zlib.crc32(Buffer.from(s, 'utf8')) >>> 0).toString(16).padStart(8, '0');
const audioId = (key, b64) => crc(key + '#' + sha(b64).slice(0, 10));
const page = SINCE.page;
/* what the listening page says, after its gloss, of a clip the app had before (tools/audio/review.py's WAS and
   app_take): of one, the words for one; of more, the n-th oldest by its age */
const ORDINALS = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima'];
const byAge = (n, of) => of === 1 ? 'la toma que la app tenía antes'
  : n <= ORDINALS.length ? 'la ' + ORDINALS[n - 1] + ' toma que tuvo la app' : 'la toma ' + n + '.ª que tuvo la app';
/* the 33 keys the listening page held on 2026-12-13 (status held: their words shown written, nothing played) */
const HELD = ['w:che akã', 'w:che juru', 'w:jagua', 'w:vaka', 'w:kavaju', 'w:pira', 'w:kururu', 'w:pytã', 'w:hũ', 'w:jasy',
  's:rape:5', 'w:mitã', 'w:akã', 'w:tesa', 'w:tĩ', 'w:irũ', 'w:okẽ', 'w:pa', "w:ñe'ẽ", 'w:pytũ', "w:so'o", "w:ka'aru",
  'w:ñandu pysã', 'w:tatu', 'w:guasu', 'w:chipa', 'w:kamby', 'w:narã', 'w:héẽ, roipytyvõta', 'w:héẽ, ikatu',
  'w:jagua oĩ tupa ykére', 's:rape:3', 'w:ovetã'];
/* the eleven of them a listener marked «Suena mal» on 2026-12-03, each mark on the held take, under its id */
const MARKED_BAD = ['w:che akã', 'w:che juru', 'w:jagua', 'w:vaka', 'w:kavaju', 'w:pira', 'w:kururu', 'w:jasy', 's:rape:5',
  'w:akã', 'w:tesa'];
const RECORDS = [
  { file: 'docs/g2-unit6-check.json', what: 'a clip installed for the unit',
    /* the clips made or replaced for unit 6 after its Guarani was settled, and the one a listener let in */
    INSTALLED: ["w:sa'yju", 'w:apyka', 'w:avati', 'w:jajotopáta', "w:ka'i", 'w:che tĩ', 'w:oĩ peteĩ ype', 'w:mbarakaja', 'w:mbyja', 'w:nambi', 'w:ryguasu'],
    was: byAge },
  { file: 'docs/held-voice-check.json', what: 'a held clip replaced on 2026-12-13', held: HELD, marked: MARKED_BAD,
    /* the held keys whose new clip, made by the re-take rule, is in the app */
    INSTALLED: ['w:jagua', 'w:vaka', 'w:kavaju', 'w:pira', 'w:kururu', 'w:jasy', 'w:akã', 'w:tesa', 'w:irũ', 'w:pa', "w:ñe'ẽ",
      'w:pytũ', "w:so'o", "w:ka'aru", 'w:ñandu pysã', 'w:tatu', 'w:guasu', 'w:chipa', 'w:kamby', 'w:héẽ, ikatu', 'w:che akã',
      'w:che juru', 's:rape:5', 'w:héẽ, roipytyvõta', 'w:ovetã', 'w:okẽ', 'w:jagua oĩ tupa ykére', 'w:narã', 'w:mitã'],
    /* a held take a new clip replaced (review.py's WAS['held']) */
    was: () => 'la toma retenida de antes' },
];
/* the four small changes, as tools/audio/takes.py names them (CHANGES), and the ways the record's «firm» says each */
const changesSrc = /^CHANGES = \(([^)]*)\)/m.exec(fs.readFileSync('tools/audio/takes.py', 'utf8'));
const CHANGES = changesSrc ? JSON.parse('[' + changesSrc[1].replace(/'/g, '"') + ']') : [];
if (CHANGES.length !== 4) bad('tools/audio/takes.py: its four small changes (CHANGES) could not be read');
const SAID = { '30 ms more silence before': /30 ms more silence before/g, 'peak 0.7': /peak 0\.7/g,
  'MP3 encoded twice': /encoded (?:twice|a second time)/g, 'MP3 at 64 kbps': /64 kbps/g };
CHANGES.forEach((c) => { if (!SAID[c]) bad('tools/audio/takes.py names a change this test does not know: ' + c); });
/* a transcript as the check reads its letters (tools/audio/make_sound.py's words()), for «heard as the word»: the puso
   written ', case folded, c read as k (not in ch), every mark but the nasal one dropped (the acute: óga is heard
   «oga»), no punctuation and no spacing */
const fold = (t) => String(t).normalize('NFC').replace(/[ʼ’‘]/g, "'").toLowerCase().normalize('NFD').replace(/c(?!h)/g, 'k')
  .replace(/[̀-ͯ]/g, (m) => (m === '̃' ? m : '')).replace(/[^a-z'̃ñ]/g, '').normalize('NFC');
/* heard as the word: its letters as the check reads them are the word's, but for a puso the recognizer writes for a
   vowel's glottal onset, which the check forgives (make_sound.py's onset_puso: before a vowel that follows a vowel or
   starts the text, «he'ẽ» for Héẽ) where the word has none */
const vowelLetter = (ch) => /^[aeiouy]/.test(String(ch || '').normalize('NFD'));
const asWord = (heard, word) => {
  const h = [...fold(heard)], w = [...fold(word)];
  let i = 0, j = 0;
  while (i < h.length) {
    if (j < w.length && h[i] === w[j]) { i++; j++; } else if (h[i] === "'" && (i === 0 || vowelLetter(h[i - 1])) && vowelLetter(h[i + 1])) i++;
    else return false;
  }
  return j === w.length;
};
const pageIds = {};
page.forEach((c) => { pageIds[c.id] = (pageIds[c.id] || 0) + 1; });
Object.keys(pageIds).filter((id) => pageIds[id] > 1).forEach((id) => bad('voces/clips.json: ' + pageIds[id] + ' entries share the id ' + id + ' (a mark under it would stand for each)'));
/* the ids the page has had (voces/ids.json, review.py's ledger): every id of the page is in it, with the audio it holds
   (the first 10 hex digits of the SHA-1 of its base64), so no id a committed page gave one audio names another */
let ledger = {};
try { ledger = JSON.parse(fs.readFileSync('voces/ids.json', 'utf8')); } catch (e) { bad('voces/ids.json cannot be read: ' + e.message); }
Object.keys(ledger).filter((id) => !/^c[0-9a-f]{8}$/.test(id) || !/^[0-9a-f]{10}$/.test(ledger[id])).forEach((id) => bad('voces/ids.json: «' + id + '»: «' + ledger[id] + '» is not an id with its audio'));
page.forEach((c) => {
  if (!Object.prototype.hasOwnProperty.call(ledger, c.id)) bad('voces/clips.json: ' + c.id + ' (' + c.key + ') is not in voces/ids.json, the ids the page has had');
  else if (sha(c.b64).slice(0, 10) !== ledger[c.id]) bad('voces/clips.json: ' + c.id + ' (' + c.key + ') holds the audio ' + sha(c.b64).slice(0, 10) + ', and voces/ids.json gives it ' + ledger[c.id] + ' (an id names one audio)');
});
const told = [];
/* and the ledger held, from git, to the pages and the ledgers it records: the commits of the rule (RULE, the first page
   the rule built, 2026-12-03) and of the commits that descend from it. Every id a page there gave is in it, and a page
   that gave an id another audio than it names descends from a page that gave the id its audio: so the audio it names
   is the first along every line of the history, whatever order a merge lists its parents in. And every entry of a
   ledger committed there is in it with the same audio, since a ledger only grows. So no commit that changes the page
   and the ledger together can give an id another audio, nor drop one. A tree with the ledger descends from the
   ledger's first commit (LEDGER_FIRST), else its history was squashed or rewritten, and the pages and ledgers the ids
   are held to are gone: that fails, after a squash, a rebase or a rewrite. Without that whole history (an archive; a
   shallow clone; a tree that is not its repository's own root, as an archive inside a checkout; a repository without
   RULE; no git), skipped, and said so; but in CI, which checks out all of it, a skip fails, and so does a history where
   RULE is there but not under HEAD (rewritten), and a git that cannot read the repository. It sees only what is
   committed: a squash made after LEDGER_FIRST keeps only its last page, and is not seen. So a branch that changes the
   ids goes to main by a fast-forward or a merge commit, never by GitHub's «Squash and merge» or «Rebase and merge»,
   which put new commits in place of those the ids are held to */
const RULE = 'b0458cd96de915e8ccfbac5251ee3ccff9adb1e7';
const LEDGER_FIRST = 'c98c8bd2d1ce1e41f4e9679ca9ee675d45fb38c3';
(() => {
  const ci = !!(process.env.CI || process.env.GITHUB_ACTIONS);
  const git = (args, input) => execFileSync('git', args, { encoding: 'utf8', input, maxBuffer: 512e6,
    stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
  const skip = (why) => { const t = '(' + why + ': voces/ids.json is not held to the pages and ledgers committed since ' + RULE.slice(0, 7) + ')';
    if (ci) bad(t + ', and CI checks out the whole history'); else console.log(t); };
  const under = (c) => { try { git(['merge-base', '--is-ancestor', c, 'HEAD']); return true; } catch (e) { return false; } };
  const there = (c) => { try { git(['cat-file', '-e', c + '^{commit}']); return true; } catch (e) { return false; } };
  let top;
  try { top = git(['rev-parse', '--show-toplevel']).trim(); } catch (e) {
    const said = String(e.stderr || e.message || '').trim().split('\n'), why = (said.find((l) => /^fatal:/.test(l)) || said[0]).trim();
    if (e.code === 'ENOENT') skip('git is not installed here');
    else if (/not a git repository/i.test(why)) skip('no git repository here');
    else bad('git cannot read this repository (' + why + '): voces/ids.json cannot be held to its history');
    return; }
  if (fs.realpathSync(top) !== fs.realpathSync(process.cwd())) { skip('this tree is not its git repository\'s root (' + top + ' is)'); return; }
  if (git(['rev-parse', '--is-shallow-repository']).trim() === 'true') { skip('a shallow clone holds part of the history only'); return; }
  if (!under(RULE)) {
    if (there(RULE)) bad(RULE.slice(0, 7) + ' is in this repository but not in the history of HEAD (rewritten?): voces/ids.json cannot be held to the pages since it');
    else skip('the git history from ' + RULE.slice(0, 7) + ' on is not here');
    return; }
  if (fs.existsSync('voces/ids.json') && !under(LEDGER_FIRST)) {
    bad('voces/ids.json is here, and its first commit, ' + LEDGER_FIRST.slice(0, 7) + ', is not in the history of HEAD: a squash, a rebase or a rewrite has put new commits in place of the ones whose pages and ledgers its ids are held to (held goes to main by a fast-forward or a merge commit)');
    return; }
  /* the commits, parents before children, each with its parents there */
  const lines = git(['rev-list', '--topo-order', '--reverse', '--parents', '--ancestry-path', RULE + '..HEAD']).split('\n').filter(Boolean);
  const order = [RULE], parents = { [RULE]: [] };
  lines.forEach((l) => { const [c, ...ps] = l.split(' '); order.push(c); parents[c] = ps; });
  const on = new Set(order);
  const ancestors = {};
  order.forEach((c) => { const a = new Set(); parents[c].filter((p) => on.has(p)).forEach((p) => { a.add(p); ancestors[p].forEach((x) => a.add(x)); }); ancestors[c] = a; });
  const files = git(['cat-file', '--batch-check'], order.map((c) => c + ':voces/clips.json\n' + c + ':voces/ids.json').join('\n') + '\n').split('\n');
  const blob = (k) => { const m = /^([0-9a-f]{40}) blob \d+$/.exec(files[k] || ''); return m && m[1]; };
  const pages = {}, ledgers = {}, read = (b, what, at) => { try { return JSON.parse(git(['cat-file', 'blob', b])); } catch (e) { bad(what + ' of ' + at.slice(0, 7) + ' cannot be read: ' + e.message); return null; } };
  const gave = {}; // id: { audio: [commits whose page gave the id that audio] }, and the key it was first seen under
  order.forEach((c, i) => {
    const pb = blob(2 * i), lb = blob(2 * i + 1);
    if (pb) {
      if (!(pb in pages)) pages[pb] = read(pb, 'voces/clips.json', c);
      (pages[pb] || []).forEach((e) => { const g = gave[e.id] = gave[e.id] || { key: e.key, by: {} }; const a = sha(e.b64).slice(0, 10); (g.by[a] = g.by[a] || []).push(c); });
    }
    if (lb && !(lb in ledgers)) ledgers[lb] = { at: c, ids: read(lb, 'voces/ids.json', c) || {} };
  });
  Object.keys(gave).forEach((id) => {
    const g = gave[id], mine = ledger[id];
    if (!Object.prototype.hasOwnProperty.call(ledger, id)) { const a = Object.keys(g.by)[0]; bad('voces/ids.json lacks ' + id + ', which the page of ' + g.by[a][0].slice(0, 7) + ' gave ' + g.key + ' with the audio ' + a); return; }
    const firsts = g.by[mine] || [];
    Object.keys(g.by).filter((a) => a !== mine).forEach((a) => g.by[a].forEach((c) => {
      if (!firsts.some((f) => ancestors[c].has(f))) bad('voces/ids.json gives ' + id + ' the audio ' + mine + ', and the page of ' + c.slice(0, 7) + ' gave it ' + a + ' (' + g.key + ') with no page before it in its history giving it ' + mine + ': an id names the first audio a page gave it');
    }));
  });
  Object.values(ledgers).forEach((l) => Object.keys(l.ids).forEach((id) => {
    if (!Object.prototype.hasOwnProperty.call(ledger, id)) bad('voces/ids.json lacks ' + id + ', which the ledger committed at ' + l.at.slice(0, 7) + ' names with the audio ' + l.ids[id] + ' (a ledger only grows)');
    else if (ledger[id] !== l.ids[id]) bad('voces/ids.json gives ' + id + ' the audio ' + ledger[id] + ', and the ledger committed at ' + l.at.slice(0, 7) + ' gave it ' + l.ids[id] + ' (a ledger only grows)');
  }));
  const n = (k, one, more) => k + ' ' + (k === 1 ? one : more);
  told.push('voces/ids.json held to ' + n(Object.keys(pages).length, 'page', 'pages') + ' and ' + n(Object.keys(ledgers).length, 'ledger', 'ledgers') + ' of ' + n(order.length, 'commit', 'commits') + ' since ' + RULE.slice(0, 7) + ' (' + Object.keys(gave).length + ' ids)');
})();
/* the first sign of a transcript, as takes.first_sign gives it (the recognizer's first, which greedy decoding writes
   first) */
const firstSign = (heard) => [...String(heard || '').normalize('NFC')][0];
const N0 = (x) => (typeof x === 'number' ? x : 0);
/* a cut as the held clips' record names it: from take T of a carrier phrase at the word or the phrase rate, or from
   the key's own take T; and make_sound.py's schedule (make_sound.schedule): take T of an item is n = T − 1, its rate
   the kind's (0.85 a word, 0.92 a phrase) × 1, 0.93 or 1.06 by n mod 3, its seed the CRC-32 of its key, «#» and n, the
   pause first in the second block of three (n div 3 odd); a carrier phrase's key is «w:» and the phrase as
   make_sound.clean gives it (cut.phrase_item), a key's own take its key and its kind's rate. A cut gives where it
   starts, where it ends, or both («, from X ms», «, to Y ms»; a cut from a phrase's start gives only its end). A cut
   from an item route (cut.py {"item": …}, its takes seeded with the item's own key) is not a form this reads, and
   fails */
const BOUNDS = String.raw`(?:, from [\d.]+ ms(?:, to [\d.]+ ms)?|, to [\d.]+ ms)`;
const MADE = new RegExp(String.raw`^cut from take (\d+) of «([^»]+)» at the (word|phrase) rate \(rate ([\d.]+), seed (\d+)(, the pause first)?\)` + BOUNDS + '$');
const OWN = new RegExp(String.raw`^cut from its own take (\d+) \(rate ([\d.]+), seed (\d+)(, the pause first)?\)` + BOUNDS + '$');
/* an alternate's «again», the cut.py command that makes it again, is the cut its «made» gives, of its key (cut.py reads
   an argument without «:» as «w:» and the word cleaned): the phrase, the rate, the take, and each end the one gives the
   other gives, the same (cut.py's --from is 0 and --to the take's end when not given), a cut giving one at least */
const againIs = (made, again, key) => {
  const mk = /^cut from take (\d+) of «([^»]+)» at the (word|phrase) rate \([^)]*\)(?:, from ([\d.]+) ms)?(?:, to ([\d.]+) ms)?$/.exec(made);
  const ag = /^cut\.py (?:"[^"]+"|\S+) --phrase (?:"([^"]+)"|(\S+))(?: --kind (word|phrase))? --take (\d+)(?: --from ([\d.]+))?(?: --to ([\d.]+))? makes it again byte for byte \(two threads\)$/.exec(again);
  const ends = (x, y) => (x === undefined) === (y === undefined) && (x === undefined || +x === +y);
  const arg = /^cut\.py (?:"([^"]+)"|(\S+)) /.exec(again), named = arg && (arg[1] || arg[2]);
  return !!mk && !!ag && !!named && (named.indexOf(':') >= 0 ? named : 'w:' + clean(named)) === key && !(mk[4] === undefined && mk[5] === undefined) && (ag[1] || ag[2]) === mk[2] && (ag[3] || 'phrase') === mk[3] && +ag[4] === +mk[1] && ends(ag[5], mk[4]) && ends(ag[6], mk[5]);
};
/* the cut.py commands a «made» gives that make a clip again: of a key (cut.py reads an argument without «:» as «w:»
   and the word cleaned), a carrier phrase or its own takes (--own), a take, where it starts and where it ends */
const AGAIN = /cut\.py (?:"(?<qa>[^"]+)"|(?<a>\S+)) (?:--phrase (?:"(?<qp>[^"]+)"|(?<p>\S+))|--own)(?: --kind (?<kind>word|phrase))? --take (?<take>\d+)(?: --from (?<from>[\d.]+))?(?: --to (?<to>[\d.]+))? makes it again byte for byte/g;
const commandsOf = (text) => [...String(text).matchAll(AGAIN)].map((c) => ({ key: (c.groups.qa || c.groups.a).indexOf(':') >= 0 ? c.groups.qa || c.groups.a : 'w:' + clean(c.groups.qa || c.groups.a),
  phrase: c.groups.qp || c.groups.p || null, kind: c.groups.kind || 'phrase', take: +c.groups.take, from: c.groups.from, to: c.groups.to, text: c[0] }));
/* an installed clip's «made» and the commands in it that make its clip again: each cut it says its clip is («cut from
   take T of «P» (…)», at a rate it names or not, or «cut from its own take T (…)», however the sentence begins, each
   with its ends, «, from X ms» and «, to Y ms», right after) is made again by at most one cut.py command, of the key,
   the phrase or --own, the rate it names (--kind, cut.py's phrase for none), the take, each end as the prose gives it
   (cut.py's --from 0 for none); each such command makes again a cut it says; where asked (the held clips' record) each
   cut gives one; and «takes.py makes it again byte for byte (take T of its schedule)» names the take its clip is, and
   where asked a clip that says «The clip is take T of make_sound.py's schedule (…)» says so. Its problems */
const CUTS = /cut from (?:take (\d+) of «([^»]+)»(?: at the (word|phrase) rate)?|its own take (\d+)) \([^)]*\bseed\b[^)]*\)(?:, from ([\d.]+) ms)?(?:, to ([\d.]+) ms)?/gi;
const remakes = (key, made, asked) => {
  const out = [], text = String(made);
  const cuts = [...text.matchAll(CUTS)].map((m) => ({ phrase: m[2] || null, kind: m[3] ? m[3].toLowerCase() : null, take: +(m[1] || m[4]), from: m[5], to: m[6], text: m[0] }));
  const cmds = commandsOf(text);
  const same = (c, x) => c.key === key && c.phrase === x.phrase && (!x.kind || c.kind === x.kind) && c.take === x.take
    && (x.from === undefined ? c.from === undefined || +c.from === 0 : c.from !== undefined && +c.from === +x.from)
    && (x.to === undefined ? c.to === undefined : c.to !== undefined && +c.to === +x.to);
  cuts.forEach((x) => { const n = cmds.filter((c) => same(c, x)).length;
    if (n > 1 || (asked && !n)) out.push('its clip is ' + x.text.replace(/^Cut/, 'cut') + ', and ' + (n ? n : 'no') + ' cut.py command' + (n === 1 ? '' : 's') + ' in its «made» make' + (n === 1 ? 's' : '') + ' it again'); });
  cmds.forEach((c) => { if (!cuts.some((x) => same(c, x))) out.push('its «made» gives «' + c.text + '», which makes again no cut it says its clip is'); });
  for (const t of text.matchAll(/takes\.py makes it again byte for byte \(take (\d+) of its schedule\)/g))
    if (!new RegExp(String.raw`\btake ${t[1]} of make_sound\.py's schedule \(`).test(text)) out.push('its «made» says takes.py makes it again as take ' + t[1] + ' of its schedule, and its clip is not that take');
  /* and, where asked, a clip that is take T of its own schedule says takes.py makes it again */
  for (const t of text.matchAll(/\b[Tt]he clip is take (\d+) of make_sound\.py's schedule \(/g))
    if (asked && !new RegExp(String.raw`takes\.py makes it again byte for byte \(take ${t[1]} of its schedule\)`).test(text)) out.push('its clip is take ' + t[1] + ' of its schedule, and its «made» does not say takes.py makes it again');
  return out;
};
/* the kind of each key the app asks for (tools/audio/inventory.js, as recheck.inventory reads it: a key's first item,
   recheck.index), for the rate of a key's own take; read once, when an own take is met */
let KINDS = null, KINDS_LOST = '';
/* what a failed run of a node script printed, said by the line that names the error (node's own first line is where it
   was thrown), else by what was thrown (the line after node's caret under the throw), else by its first */
const errorLine = (text) => {
  const lines = String(text).trim().split('\n').map((l) => l.trim()), caret = lines.findIndex((l) => /^\^+$/.test(l));
  return lines.find((l) => /^\w*Error\b/.test(l)) || (caret >= 0 && lines.slice(caret + 1).find((l) => l && !/^\(Use `node /.test(l) && !/^Node\.js v/.test(l))) || lines[0] || 'no output';
};
/* what is wrong with an inventory's list: '' for a list of one item or more, each with a key and a kind (strings) */
const listWrong = (list) => (!Array.isArray(list) || !list.length || list.some((x) => !x || typeof x.key !== 'string' || typeof x.kind !== 'string') ? 'it lists no items, or items without a key and a kind' : '');
const ALL_KINDS = {};
const kindOf = (key) => {
  if (!KINDS) {
    KINDS = {};
    try {
      const list = JSON.parse(execFileSync('node', ['tools/audio/inventory.js'], { encoding: 'utf8', maxBuffer: 256e6 }));
      const wrong = listWrong(list);
      if (wrong) throw new Error(wrong);
      list.forEach((x) => { if (!(x.key in KINDS)) KINDS[x.key] = x.kind; (ALL_KINDS[x.key] = ALL_KINDS[x.key] || []).push(x.kind); });
    }
    catch (e) {
      KINDS_LOST = errorLine(e.stderr || e.message || e);
      bad('tools/audio/inventory.js cannot be read: ' + KINDS_LOST);
    }
  }
  return KINDS[key];
};
const clean = (t) => String(t).normalize('NFC').replace(/[\u2018\u2019]/g, "'").replace(/[¿¡?!.,;:«»"“”()]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const schedule = (key, kind, take) => { const n = take - 1;
  return { rate: Math.round((kind === 'word' ? 0.85 : 0.92) * [1, 0.93, 1.06][n % 3] * 1e4) / 1e4, seed: zlib.crc32(Buffer.from(key + '#' + n, 'utf8')) >>> 0, pause: Math.floor(n / 3) % 2 === 1 }; };
/* each take a text of a record says a clip or a candidate of key is made from, held to make_sound.py's schedule: a cut
   from take T of a carrier phrase «P», at the rate it names, or the kind the text's own cut.py command for that phrase
   and take gives it (--kind, else cut.py's phrase), or else either kind's (unit 6's carrier cuts name neither); unit
   6's avati: «made as make_sound.py makes a phrase (rate 0.92 × 0.93 = 0.8556, …)», each factor that kind's and that
   take's; a cut from the key's own take T, the key's take T itself («take T of make_sound.py's schedule», «of its
   make_sound.py schedule», «take T of the word alone», unit 6's «its take T», «The clip is take T»), these at its
   kind's rate (one «of the word alone» or «of the phrase alone» of a key of that kind); «no pause first» said or not.
   And unit 6's sa'yju, a take made before the rule off the schedule («a take of «P» (the voice as make_sound.py sets
   it, rate A × B, seed S)»: the text P, at a phrase's rate where P has a space and a word's where it has none, as
   sa'yju's take was made (the inventory itself lists «mbyja sa'yju» as a word), with a seed of the key's own schedule,
   take n + 1 of 4096 at most, its factor B and its pause that take's). Every take the text gives by its seed must be
   one of these: one this does not read, however it is written (a seed counts each: «seed», in any case, then up to four
   signs that are not letters, as «: », «=» or «#», or «no.», then its digits), is a problem. Its problems, how many
   takes it read and how many it gives */
const FACTOR = [1, 0.93, 1.06];
const kindRate = (kind) => (kind === 'word' ? 0.85 : 0.92);
const PAUSE = String.raw`(?:, (the pause first|no pause first))?\)`;
const SEEDS = /\bseeds?\W{0,4}(?:no\.?\s*)?\d/gi;
/* the kind a carrier cut's cut.py command in the same text gives it, where the text has one that makes that take of
   that phrase again (and all such agree): --kind, else cut.py's phrase */
const cutPyKind = (text, phrase, take) => {
  const kinds = new Set(commandsOf(text).filter((c) => c.phrase === phrase && c.take === take).map((c) => c.kind));
  return kinds.size === 1 ? [...kinds][0] : null;
};
const SCHEDULED = [
  [new RegExp(String.raw`cut from take (\d+) of «([^»]+)»(?: at the (word|phrase) rate)? \(rate ([\d.]+), seed (\d+)` + PAUSE, 'g'), (m, text) => {
    const kind = m[3] || cutPyKind(text, m[2], +m[1]);
    return { take: +m[1], key: 'w:' + clean(m[2]), kinds: kind ? [kind] : ['word', 'phrase'], rate: +m[4], seed: +m[5], pause: m[6] === 'the pause first', what: 'take ' + m[1] + ' of «' + m[2] + '»' }; }],
  [new RegExp(String.raw`take (\d+) of «([^»]+)», made as make_sound\.py makes a (word|phrase) \(rate ([\d.]+) × ([\d.]+) = ([\d.]+), seed (\d+)` + PAUSE, 'g'), (m) => {
    const take = +m[1], a = kindRate(m[3]), b = FACTOR[(take - 1) % 3];
    const problem = +m[4] !== a || +m[5] !== b || Math.round(m[4] * m[5] * 1e4) / 1e4 !== +m[6] ? 'its rate «' + m[4] + ' × ' + m[5] + ' = ' + m[6] + '» is not a ' + m[3] + '\'s ' + a + ' × take ' + take + '\'s ' + b + ' = ' + Math.round(a * b * 1e4) / 1e4 : '';
    return { take, key: 'w:' + clean(m[2]), kinds: [m[3]], rate: +m[6], seed: +m[7], pause: m[8] === 'the pause first', what: 'take ' + m[1] + ' of «' + m[2] + '»', problem }; }],
  [new RegExp(String.raw`cut from its own take (\d+) \(rate ([\d.]+), seed (\d+)` + PAUSE, 'g'), (m) => ({ take: +m[1], own: true, rate: +m[2], seed: +m[3], pause: m[4] === 'the pause first', what: 'its own take ' + m[1] })],
  [new RegExp(String.raw`take (\d+) of (?:make_sound\.py's|its make_sound\.py) schedule \(rate ([\d.]+), seed (\d+)` + PAUSE, 'g'), (m) => ({ take: +m[1], own: true, rate: +m[2], seed: +m[3], pause: m[4] === 'the pause first', what: 'its take ' + m[1] })],
  [new RegExp(String.raw`take (\d+) of the (word|phrase) alone \(rate ([\d.]+), seed (\d+)` + PAUSE, 'g'), (m) => ({ take: +m[1], own: true, alone: m[2], rate: +m[3], seed: +m[4], pause: m[5] === 'the pause first', what: 'its take ' + m[1] + ' of the ' + m[2] + ' alone' })],
  [new RegExp(String.raw`(?<!own )\btake (\d+) \(rate ([\d.]+), seed (\d+)` + PAUSE, 'g'), (m) => ({ take: +m[1], own: true, rate: +m[2], seed: +m[3], pause: m[4] === 'the pause first', what: 'its take ' + m[1] })],
  [new RegExp(String.raw`a take of «([^»]+)» \(the voice as make_sound\.py sets it, rate ([\d.]+) × ([\d.]+), seed (\d+)` + PAUSE, 'g'), (m) => ({ off: true, phrase: m[1], a: +m[2], b: +m[3], seed: +m[4], pause: m[5] === 'the pause first', what: 'a take of «' + m[1] + '» made off the schedule' })],
];
const scheduled = (key, text) => {
  const out = []; let n = 0;
  const given = (String(text || '').match(SEEDS) || []).length;
  SCHEDULED.forEach(([re, read]) => { for (const m of String(text || '').matchAll(re)) {
    n++; const x = read(m, String(text)), said = 'rate ' + x.rate + ', seed ' + x.seed + (x.pause ? ', the pause first' : '');
    if (x.problem) out.push('made from ' + x.what + ': ' + x.problem);
    if (x.off) {
      /* the take of the key's schedule whose seed it has, and that take's factor and pause, at the phrase's kind */
      let t = -1;
      for (let i = 0; i < 4096 && t < 0; i++) if (zlib.crc32(Buffer.from(key + '#' + i, 'utf8')) >>> 0 === x.seed) t = i;
      const kind = /\s/.test(x.phrase.trim()) ? 'phrase' : 'word';
      if (t < 0) out.push('made from ' + x.what + ' with seed ' + x.seed + ', which no take of ' + key + '\'s schedule (1 to 4096) has');
      else if (x.a !== kindRate(kind) || x.b !== FACTOR[t % 3] || x.pause !== (Math.floor(t / 3) % 2 === 1)) out.push('made from ' + x.what + ' with rate ' + x.a + ' × ' + x.b + (x.pause ? ', the pause first' : '') + ', and its seed is take ' + (t + 1) + ' of ' + key + '\'s schedule, which a ' + kind + ' makes at ' + kindRate(kind) + ' × ' + FACTOR[t % 3] + (Math.floor(t / 3) % 2 === 1 ? ', the pause first' : ''));
      continue;
    }
    if (x.own) {
      const kind = kindOf(key);
      if (KINDS_LOST) continue;
      if (!kind) { out.push('made from ' + x.what + ', and its key is not in tools/audio/inventory.js'); continue; }
      x.key = key; x.kinds = [kind === 'word' ? 'word' : 'phrase'];
      if (x.alone && x.alone !== x.kinds[0]) out.push('made from ' + x.what + ', and its key is a ' + x.kinds[0] + ' in tools/audio/inventory.js');
    }
    const wants = x.kinds.map((k) => schedule(x.key, k, x.take));
    if (!wants.some((w) => w.rate === x.rate && w.seed === x.seed && w.pause === x.pause)) out.push('made from ' + x.what + ' with ' + said + ', and make_sound.py\'s schedule makes that take ' + wants.map((w, i) => 'at the ' + x.kinds[i] + ' rate with rate ' + w.rate + ', seed ' + w.seed + (w.pause ? ', the pause first' : '')).join(', or '));
  } });
  if (given > n) out.push('it gives ' + given + ' takes by their seed, and ' + (given - n) + ' of them in no form this check reads');
  return { out, n, given };
};
/* each text's takes held once, and said once, where it is first met (a record's texts are walked again below) */
const TAKES = new Map();
const sayTakes = (at, key, text) => {
  const k = key + '\u0000' + text;
  if (!TAKES.has(k)) { const sc = scheduled(key, text); TAKES.set(k, sc); sc.out.forEach((y) => bad(at + ': ' + y)); }
  return TAKES.get(k);
};
/* what the record says of the voice after a still-held key's figures, where it says something (story page 3: the
   voice has no sign for g̃'s tilde), word for word; any other key, nothing */
const VOICE_NOTE = {
  's:rape:3': 'No take of this page can be heard right with this voice: it has no sign for the tilde of g̃ (its vocabulary\'s 53 signs have none), so «… hag̃ua.» reaches it as the same input as «… hagua.» (the same 69 ids), and every take says it oral. It needs a person\'s recording, or a spelling the voice can say that a Guarani speaker accepts and the check reads as the word.',
};
/* a still-held key's «why_not», word for word as the record's builder writes it from its figures: with takes or cuts
   heard right, how many, firm or not, the best quoted, each change it is heard otherwise under, as heard, and each
   change every one of them is heard otherwise under, with what they were heard as; with none, the forms heard most,
   then the note on the voice, if the record has one for it */
const whyNotOf = (s, c, b, rl) => {
  const sg = (x) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2);
  const what = 'phrases' in c || c.own_cuts ? 'takes and cuts' : 'takes';
  const ok = (r, C) => r.changes_heard && asWord(r.changes_heard[C], s.word);
  const firmR = rl.filter((r) => r.firm), one = rl.length === 1;
  const tally = (C) => { const n = {}; rl.forEach((r) => { n[r.changes_heard[C]] = (n[r.changes_heard[C]] || 0) + 1; });
    return Object.keys(n).sort((x, y) => n[y] - n[x] || (x < y ? -1 : x > y ? 1 : 0)).map((h) => (n[h] === 1 ? 'one' : n[h]) + ' as «' + h + '»').join(', '); };
  const unfirm = CHANGES.filter((C) => !ok(b, C)).map((C) => C + ' («' + (b.changes_heard || {})[C] + '»)').join(', ');
  if (rl.length && !firmR.length)
    return (one ? 'one' : rl.length) + ' of its ' + what + ' ' + (one ? 'was' : 'were') + ' heard exactly, with the end and the first sign right, and ' +
      (one ? 'it is not' : 'none is') + ' firm: ' + (one ? 'it' : 'the best') + ' («' + b.heard + '», smallest margin ' + sg(b.least) + ') is heard otherwise under ' + unfirm +
      CHANGES.filter((C) => !one && rl.every((r) => !ok(r, C))).map((C) => '; each of the ' + rl.length + ' is heard otherwise under ' + C + ' (' + tally(C) + ')').join('') +
      '. The rule installs only a firm take, so the key stays held.';
  if (rl.length) {
    const fb = firmR[0];
    return (one ? 'one' : rl.length) + ' of its ' + what + ' ' + (one ? 'was' : 'were') + ' heard exactly, with the end and the first sign right, and ' + (one ? 'it' : firmR.length + ' of them') + ' ' + (firmR.length === 1 ? 'is' : 'are') +
      ' firm, the best of those ' + sg(fb.least) + ' (' + String(fb.made).replace(/ at the (word|phrase) rate \(/, ' (') + '), under the bar of +2.00' +
      (b.firm ? '' : '; the best of all («' + b.heard + '», smallest margin ' + sg(b.least) + ') is not firm: it is heard otherwise under ' + unfirm) +
      '. The rule installs only a firm take at the bar or over it, so the key stays held.';
  }
  return 'none of its ' + what + ' was heard exactly with its end and the first sign right; the forms heard most often: ' +
    (s.heard_most || []).map(([h, n]) => '«' + h + '» ×' + n).join(', ') + '. So the key stays held.' + (VOICE_NOTE[s.key] ? ' ' + VOICE_NOTE[s.key] : '');
};
/* and its best take, heard exactly and not firm, is quoted in it as heard, with its smallest margin («the best (…)»,
   «it (…)», or, where some take is firm, «the best of all (…)»); a firm best is quoted as «the best of those» */
const quoteOf = (whyNot, b) => {
  if (!b.exact || b.firm) return '';
  const said = /(?:the best(?: of all)?|it) \(«([^»]*)», smallest margin ([+−-]\d+(?:\.\d+)?)\)/.exec(whyNot);
  return !said || said[1] !== b.heard || Math.abs(+said[2].replace('−', '-') - b.least) > 0.005 ? 'its «why_not» quotes its best take as ' + (said ? '«' + said[1] + '», ' + said[2] : 'nothing') + ', the record «' + b.heard + '», ' + b.least : '';
};
/* «N … with the end and the first sign right» and the like: the figures a record's prose gives in its parenthesis */
const FIG = '(\\d+) takes: (\\d+) cut, (\\d+) heard exactly, (\\d+) with the end and the first sign right, (\\d+) firm';
/* the takes a record gives by their seed: each text of its «voice» and «still_held» entries that gives one, with its
   entry's key (onText), how many takes those texts give, and how many the whole record gives */
const recordTakes = (record, file, onText) => {
  let walked = 0, inRecord = 0;
  const walk = (x, key, at) => {
    if (typeof x === 'string') { const k = (x.match(SEEDS) || []).length; if (k) { walked += k; onText(at, key, x); } }
    else if (Array.isArray(x)) x.forEach((y, i) => walk(y, key, at + '[' + i + ']'));
    else if (x && typeof x === 'object') Object.keys(x).forEach((k) => walk(x[k], key, at + '.' + k));
  };
  (Array.isArray(record.voice) ? record.voice : []).forEach((v, i) => walk(v, v && v.key, file + ' voice[' + i + '] ' + (v && v.key)));
  (Array.isArray(record.still_held) ? record.still_held : []).forEach((x, i) => walk(x, x && x.key, file + ' still_held[' + i + '] ' + (x && x.key)));
  const tally = (x) => { if (typeof x === 'string') inRecord += (x.match(SEEDS) || []).length; else if (x && typeof x === 'object') Object.values(x).forEach(tally); };
  tally(record);
  return { walked, inRecord };
};
const checkRecord = (R, record) => {
  const voice = record.voice;
  told.push((Array.isArray(voice) ? voice.length : 0) + ' voice entries in ' + R.file);
  if (!Array.isArray(voice) || !voice.length) { bad(R.file + ' has no «voice» list'); return; }
  if (!/«voice»/.test(record.about || '')) bad(R.file + ': «about» does not name «voice»');
  const seen = {};
  voice.forEach((v, i) => {
    const at = R.file + ' voice[' + i + '] ' + (v && v.key);
    if (!v || typeof v !== 'object') { bad(R.file + ' voice[' + i + '] is not an entry'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date || '')) bad(at + ': no date (YYYY-MM-DD)');
    ['key', 'made', 'heard', 'sha1'].forEach((k) => { if (typeof v[k] !== 'string' || !v[k]) bad(at + ': no «' + k + '»'); });
    /* its clip is one take, which its «made» gives in a form read here (none of it in no form: sayTakes) */
    const sc = sayTakes(at, v.key, String(v.made || ''));
    if (sc.n !== 1) bad(at + ': its «made» gives ' + (sc.n ? sc.n + ' takes' : 'no take') + ' in a form this check reads, and its clip is one take');
    remakes(v.key, String(v.made || ''), !!R.held).forEach((y) => bad(at + ': ' + y));
    if (!v.margins || typeof v.margins !== 'object' || !Object.keys(v.margins).length ||
        Object.keys(v.margins).some((k) => typeof v.margins[k] !== 'number')) bad(at + ': no margins (numbers)');
    /* the margins its prose gives are its own: «the largest smallest margin (+X)» in «made» is the least of its
       «margins» and «pre»; in «found» (the clip it replaced), «over «rival» +X» or «beat «rival» by +X» is that rival's
       margin in «before», and «its smallest margin +X» the least of those. A figure is digits with at most one point
       (a full stop after it is not part of it), and one that is not a number fails. (The margins themselves are the
       recognizer's: takes.py --installed measures them again.) */
    const num = (t) => +String(t).replace('−', '-');
    const near = (a, b) => Math.abs(a - b) <= 0.005;
    const least = Math.min(...Object.values(v.margins || {}), ...Object.values(v.pre || {}));
    for (const m of String(v.made || '').matchAll(/largest smallest margin \(([+−-]\d+(?:\.\d+)?)\)/g))
      if (!near(num(m[1]), least)) bad(at + ': its «made» gives the largest smallest margin as ' + m[1] + ', its «margins» and «pre» ' + least.toFixed(2));
    const was = (v.before && v.before.margins) || {};
    for (const m of String(v.found || '').matchAll(/(?:over|beat) «([^»]+)» (?:by (?:only )?)?([+−-]\d+(?:\.\d+)?)/g))
      if (typeof was[m[1]] !== 'number' || !near(num(m[2]), was[m[1]])) bad(at + ': its «found» gives ' + m[2] + ' over «' + m[1] + '», its «before» ' + (typeof was[m[1]] === 'number' ? was[m[1]].toFixed(2) : 'no margin over it'));
    for (const m of String(v.found || '').matchAll(/its smallest margin ([+−-]\d+(?:\.\d+)?)/g))
      if (!Object.keys(was).length || !near(num(m[1]), Math.min(...Object.values(was)))) bad(at + ': its «found» gives its smallest margin as ' + m[1] + ', its «before» ' + (Object.keys(was).length ? Math.min(...Object.values(was)).toFixed(2) : 'no margins'));
    /* the clip it replaced, or, for a held clip a listener let into the app, the mark that did */
    const marked = v.before === null && v.mark && v.mark.verdict === 'ok' && typeof v.mark.id === 'string';
    if (!marked && (!v.before || typeof v.before.heard !== 'string' || typeof v.before.sha1 !== 'string' || typeof v.before.page !== 'string' ||
        typeof v.before.id !== 'string')) {
      bad(at + ': no «before» (the clip it replaced: heard, sha1, its key and id on the listening page)');
    }
    /* a held take replaced: what the check found wrong with it (its why) and the marks made on it, each under its id */
    if (R.held && v.before && (!Array.isArray(v.before.why) || !Array.isArray(v.before.marks) ||
        v.before.marks.some((m) => !m || m.id !== v.before.id || !/^(ok|bad)$/.test(m.verdict || '')))) {
      bad(at + ': its «before» does not give the held take\'s why and the marks on it (each under its id ' + (v.before && v.before.id) + ')');
    }
    if (typeof v.id !== 'string' || !v.id) bad(at + ': no «id» (its entry\'s id on the listening page)');
    /* its first sign (takes.first_sign: the first the recognizer writes, so its transcript's first) and its date, the
       record's when the record has one (the held clips round's) */
    if (v.first !== firstSign(v.heard)) bad(at + ': its «first» is «' + v.first + '», and it is heard «' + v.heard + '»');
    if (record.date && v.date !== record.date) bad(at + ': dated ' + v.date + ', and the record is of ' + record.date);
    if (seen[v.key]) bad(at + ': the key is recorded twice');
    seen[v.key] = 1;
    /* the clip the app plays: in every sound file that has the key, and the same in each */
    const holders = Object.keys(sounds).filter((f) => sounds[f][v.key]);
    if (!holders.length) bad(at + ': no sound file has the key');
    if (JSON.stringify(holders) !== JSON.stringify((v.files || []).slice().sort())) bad(at + ': files ' + JSON.stringify(v.files) + ', the sound files that have the key: ' + JSON.stringify(holders));
    holders.forEach((f) => { if (!sha(sounds[f][v.key].b).startsWith(v.sha1)) bad(at + ': ' + f + ' holds another clip (sha1 ' + sha(sounds[f][v.key].b).slice(0, 10) + ', recorded ' + v.sha1 + ')'); });
    /* and its length, as the sound files give it */
    if (typeof v.ms !== 'number') bad(at + ': no «ms» (the clip\'s length)');
    else holders.forEach((f) => { if (sounds[f][v.key].ms !== v.ms) bad(at + ': ' + f + ' gives the clip ' + sounds[f][v.key].ms + ' ms, the record ' + v.ms); });
    if (v.before && v.before.sha1 && holders.some((f) => sha(sounds[f][v.key].b).startsWith(v.before.sha1))) bad(at + ': a sound file still holds the clip it replaced');
    /* the listening page: the app's entry is that clip, the one it replaced an alternate beside it */
    const app = page.filter((c) => c.key === v.key);
    if (app.length !== 1 || app[0].status !== 'app' || !sha(app[0].b64).startsWith(v.sha1)) bad(at + ': the listening page\'s entry for the key is not this clip, in the app');
    else {
      /* the app's entry is the clip every sound file that has the key holds */
      holders.forEach((f) => { if (sha(sounds[f][v.key].b) !== sha(app[0].b64)) bad(at + ': ' + f + ' holds other audio than the listening page\'s entry for the key (' + app[0].id + ')'); });
      if (app[0].heard !== v.heard) bad(at + ': the listening page says it is heard «' + app[0].heard + '», the record «' + v.heard + '»');
      if (app[0].ms !== v.ms) bad(at + ': the listening page gives the clip ' + app[0].ms + ' ms, the record ' + v.ms);
      /* its id names its audio: a mark made on the clip it replaced stays with that clip */
      if (app[0].id !== v.id) bad(at + ': the app\'s entry has the id ' + app[0].id + ', the record ' + v.id);
      if (v.before && app[0].id !== audioId(v.key, app[0].b64)) bad(at + ': the app\'s entry has the id ' + app[0].id + ', not its audio\'s (' + audioId(v.key, app[0].b64) + '): a mark made on the clip it replaced would stand for it');
      if (marked && (app[0].id !== v.mark.id || v.id !== v.mark.id)) bad(at + ': the app\'s entry is not the one the listener marked (' + v.mark.id + ')');
      /* and the page says the listener approved it, so that the recognizer's re-check does not make it again */
      if (marked && app[0].approved !== v.mark.at) bad(at + ': the listening page\'s entry does not say it was approved (' + v.mark.at + '), so recheck.py would make it again');
    }
    if (v.before && v.before.page) {
      const old = page.filter((c) => c.key === v.before.page);
      if (old.length !== 1 || old[0].status !== 'alt' || !sha(old[0].b64).startsWith(v.before.sha1)) bad(at + ': the clip it replaced is not on the listening page as an alternate (' + v.before.page + ')');
      else {
        if (app.length && page.indexOf(old[0]) < page.indexOf(app[0])) bad(at + ': the alternate comes before the app\'s clip on the listening page');
        if (old[0].id !== v.before.id) bad(at + ': the clip it replaced has the id ' + old[0].id + ' on the listening page, the record ' + v.before.id + ' (the id it had, under which its marks are)');
      }
    }
    /* each clip it replaced, by its id: an entry of the page with that audio, which says, word for word, what it was
       (the app's take by its age as the record gives it, «earlier» the oldest first, then «before»; a held take) */
    const replaced = (Array.isArray(v.earlier) ? v.earlier.map((b, j) => [b, 'earlier[' + j + ']']) : []).concat(v.before ? [[v.before, 'before']] : []);
    const gloss = String(v.es || '');
    replaced.forEach(([b, which], n) => {
      if (!b || typeof b.id !== 'string' || typeof b.sha1 !== 'string') { bad(at + ': ' + which + ' has no id and sha1'); return; }
      const e = page.filter((c) => c.id === b.id);
      if (e.length !== 1) { bad(at + ': ' + which + ': no entry of the listening page has the id ' + b.id + ' (the clip it replaced, under which its marks are)'); return; }
      if (!sha(e[0].b64).startsWith(b.sha1)) bad(at + ': ' + which + ': the entry ' + b.id + ' (' + e[0].key + ') holds other audio (sha1 ' + sha(e[0].b64).slice(0, 10) + ', recorded ' + b.sha1 + ')');
      if (e[0].status !== 'alt' || e[0].key.split('#')[0] !== v.key) bad(at + ': ' + which + ': the entry ' + b.id + ' is ' + e[0].key + ' (' + e[0].status + '), not an alternate of ' + v.key);
      if (b.page && e[0].key !== b.page) bad(at + ': ' + which + ': the entry ' + b.id + ' is ' + e[0].key + ', the record says ' + b.page);
      /* what it was heard as, its length and, for a held take, what the check found wrong with it: the page's */
      if (e[0].heard !== b.heard) bad(at + ': ' + which + ': the listening page says the clip it replaced (' + b.id + ') is heard «' + e[0].heard + '», the record «' + b.heard + '»');
      if (typeof b.ms === 'number' && e[0].ms !== b.ms) bad(at + ': ' + which + ': the listening page gives the clip it replaced (' + b.id + ') ' + e[0].ms + ' ms, the record ' + b.ms);
      if (R.held && JSON.stringify(e[0].why || []) !== JSON.stringify(b.why)) bad(at + ': ' + which + ': the listening page says the held take (' + b.id + ') failed for ' + JSON.stringify(e[0].why || []) + ', the record ' + JSON.stringify(b.why));
      const words = R.was(n + 1, replaced.length), es = String(e[0].es || '');
      const age = replaced.length === 1 ? 'the one clip it replaced' : 'by age clip ' + (n + 1) + ' of the ' + replaced.length + ' the app had, the oldest first';
      if (/#antes\d*$/.test(e[0].key)) {
        if (es !== gloss + ' · ' + words) bad(at + ': ' + which + ': the entry ' + b.id + ' (' + e[0].key + ', ' + age + ') says «' + es + '», not «' + gloss + ' · ' + words + '»');
      } else if (!(es.startsWith(gloss + ' · ') && es.endsWith(' · ' + words) && es.length > gloss.length + words.length + 6)) {
        bad(at + ': ' + which + ': the entry ' + b.id + ' (' + e[0].key + ', a take listed to compare, ' + age + ') says «' + es + '», not its own words after «' + gloss + ' · », then « · ' + words + '»');
      }
    });
    /* firm: each of the four small changes heard as the entry's word, and its «firm» saying so (a clip a listener let
       in is in by the listener's mark, and its entry says so) */
    if (marked) {
      if (!/«Suena bien»/.test(String(v.listener || ''))) bad(at + ': a clip a listener let in, and its «listener» does not say so («Suena bien»)');
    } else if (!v.firm_heard || typeof v.firm_heard !== 'object' || JSON.stringify(Object.keys(v.firm_heard)) !== JSON.stringify(CHANGES)) {
      bad(at + ': no «firm_heard» (what each of ' + CHANGES.map((c) => '«' + c + '»').join(', ') + ' was heard as)');
    } else {
      const fh = v.firm_heard, prose = String(v.firm || '');
      CHANGES.forEach((c) => { if (!asWord(fh[c], v.word)) bad(at + ': with «' + c + '» it was heard «' + fh[c] + '», not «' + v.word + '»: it is not firm'); });
      const said = [];
      CHANGES.forEach((c) => { for (const m of prose.matchAll(SAID[c])) said.push([m.index, c]); });
      said.sort((x, y) => x[0] - y[0]);
      const quotes = [...prose.matchAll(/«([^»]*)»/g)].map((m) => [m.index, m[1]]);
      const lead = said.length ? quotes.filter(([q]) => q < said[0][0]).pop() : null;
      CHANGES.forEach((c) => {
        const k = said.findIndex(([, x]) => x === c);
        if (k < 0) { bad(at + ': its «firm» does not name «' + c + '»'); return; }
        const end = k + 1 < said.length ? said[k + 1][0] : prose.length;
        const q = quotes.find(([p]) => p > said[k][0] && p < end) || lead;
        if (!q || fold(q[1]) !== fold(fh[c])) bad(at + ': its «firm» gives «' + (q ? q[1] : '') + '» for «' + c + '», its «firm_heard» «' + fh[c] + '»');
      });
      /* «the least under them +X»: the least of the margins it gives under the four changes */
      const least4 = /the least under them ([+−-]\d+(?:\.\d+)?)/.exec(prose);
      if (least4) {
        const figs = [...prose.slice(0, least4.index).matchAll(/[+−-]\d+(?:\.\d+)?/g)].map((m) => num(m[0]));
        if (!figs.length || !near(num(least4[1]), Math.min(...figs))) bad(at + ': its «firm» gives the least under the changes as ' + least4[1] + ', and the least of its margins there is ' + (figs.length ? Math.min(...figs).toFixed(2) : 'none'));
      }
      const rivals = new Set(Object.keys(v.margins || {}).concat(Object.keys(v.pre || {})).map(fold));
      quotes.forEach(([, q]) => { if (!asWord(q, v.word) && !rivals.has(fold(q))) bad(at + ': its «firm» quotes «' + q + '», neither its word nor one of its rivals'); });
    }
    /* what the page says after the clip's gloss: the record's «page_note», word for word (a clip a listener let in: its
       gloss alone); a cut names the phrase its «made» says it is cut from, and «la de antes» is one clip replaced */
    if (!marked && (typeof v.page_note !== 'string' || !v.page_note)) bad(at + ': no «page_note» (what the listening page says of the clip after its gloss)');
    const shown = typeof v.page_note === 'string' && v.page_note ? gloss + ' · ' + v.page_note : gloss;
    if (app.length === 1 && app[0].es !== shown) bad(at + ': the listening page says «' + app[0].es + '» of the app\'s clip, the record «' + shown + '»');
    if (typeof v.page_note === 'string' && v.page_note) {
      const made = String(v.made || ''), cut = /recortada de la frase «([^»]+)»/.exec(v.page_note);
      if (cut && made.indexOf('of «' + cut[1] + '»') < 0) bad(at + ': its page note says it is cut from «' + cut[1] + '», and its «made» does not');
      if (!cut && /^Cut from a (?:carrier )?phrase|(?:^|[Tt]he clip is )[Cc]ut from take \d+ of «/.test(made)) bad(at + ': its «made» says it is cut from a phrase, and its page note does not');
      /* a cut from the key's own take, where the voice said something before or after it: the note says so, and where
         the cut left it out, as the «from» and «to» of its «made» (at the start, at the end, or both) */
      const own = /[Cc]ut from its own take \d+ \([^)]*\), (from [\d.]+ ms)?(?:, )?(to [\d.]+ ms)?/.exec(made);
      const ownNote = /recortada de una toma suya, sin (?:el sonido|los sonidos) que la voz agregó (al comienzo y al final|al comienzo|al final) /.exec(v.page_note);
      if (!!own !== !!ownNote) bad(at + ': its «made» says it is ' + (own ? '' : 'not ') + 'cut from its own take, and its page note ' + (ownNote ? 'says it is' : 'does not'));
      else if (own) {
        const want = own[1] && own[2] ? 'al comienzo y al final' : own[1] ? 'al comienzo' : own[2] ? 'al final' : null;
        if (ownNote[1] !== want) bad(at + ': its page note says the voice\'s sound was left out «' + ownNote[1] + '», and its «made» cut it ' + (want ? '«' + want + '»' : 'nowhere'));
      }
      const one = /\(la de antes está debajo\)/.test(v.page_note), more = /\(las de antes están debajo\)/.test(v.page_note);
      if ((one && replaced.length !== 1) || (more && replaced.length < 2)) bad(at + ': its page note says «' + (one ? 'la de antes' : 'las de antes') + '», and it replaced ' + replaced.length);
      /* «debajo»: the clips it replaced are the entries right under the app's, the latest first */
      if ((one || more) && app.length === 1) {
        const from = page.indexOf(app[0]) + 1;
        const under = page.slice(from, from + replaced.length).map((c) => c.id), want = replaced.map(([b]) => b && b.id).reverse();
        if (JSON.stringify(under) !== JSON.stringify(want)) bad(at + ': its page note says the clip' + (more ? 's' : '') + ' it replaced ' + (more ? 'are' : 'is') + ' right under it, and the listening page has ' + JSON.stringify(under) + ' there, not ' + JSON.stringify(want));
      }
    }
  });
  R.INSTALLED.forEach((k) => { if (!seen[k]) bad(R.file + ': «voice» does not record ' + k + ', ' + R.what); });
  /* every take the record gives by its seed, in any text of any entry (an earlier clip's note, a still-held key's best,
     its takes heard right, its alternate), held to the schedule as the texts above are, with its entry's key; and every
     take the record gives anywhere is in those entries */
  const tk = recordTakes(record, R.file, (at, key, text) => sayTakes(at, key, text));
  if (tk.walked !== tk.inRecord) bad(R.file + ': it gives ' + tk.inRecord + ' takes by their seed, ' + (tk.inRecord - tk.walked) + ' of them outside its «voice» and «still_held» entries, where this check does not read them');
  if (!R.held) return;
  /* the held clips' record: every key held on 2026-12-13, once, in «voice» or in «still_held»; a key still held is
     held on the page and in no sound file, and an alternate the page shows for it is that entry, saying why it is not
     in the app */
  const still = record.still_held;
  if (!Array.isArray(still)) { bad(R.file + ' has no «still_held» list'); return; }
  told.push(still.length + ' keys still held in ' + R.file);
  const count = {};
  voice.concat(still).forEach((x) => { const k = x && x.key; count[k] = (count[k] || 0) + 1; });
  Object.keys(count).filter((k) => count[k] > 1).forEach((k) => bad(R.file + ': ' + k + ' is recorded ' + count[k] + ' times in «voice» and «still_held»'));
  R.held.filter((k) => !count[k]).forEach((k) => bad(R.file + ': ' + k + ', held on 2026-12-13, is in neither «voice» nor «still_held»'));
  Object.keys(count).filter((k) => R.held.indexOf(k) < 0).forEach((k) => bad(R.file + ': ' + k + ' was not held on 2026-12-13'));
  /* the marks on each held take: a listener's «Suena mal» on exactly the eleven (MARKED_BAD), one each, none on the
     others */
  voice.map((v) => [v && v.key, v && v.before && v.before.marks]).concat(still.map((s) => [s && s.key, s && s.marks])).forEach(([k, marks]) => {
    const bads = Array.isArray(marks) ? marks.filter((m) => m && m.verdict === 'bad').length : 0, want = R.marked.indexOf(k) >= 0 ? 1 : 0;
    if (!Array.isArray(marks) || marks.length !== want || bads !== want) bad(R.file + ': ' + k + ': its held take has ' + JSON.stringify(marks) + ' as its marks, and ' + (want ? 'a listener marked it «Suena mal» on 2026-12-03' : 'no listener marked it'));
  });
  const deeperParts = [];
  still.forEach((s, i) => {
    const at = R.file + ' still_held[' + i + '] ' + (s && s.key);
    if (!s || typeof s !== 'object') { bad(at + ' is not an entry'); return; }
    const e = page.filter((c) => c.key === s.key);
    if (e.length !== 1 || e[0].status !== 'held') bad(at + ': the listening page does not hold it (one entry of the key, status held)');
    else if (e[0].id !== s.id) bad(at + ': its held entry on the listening page has the id ' + e[0].id + ', the record ' + s.id);
    const holders = Object.keys(sounds).filter((f) => sounds[f][s.key]);
    if (holders.length) bad(at + ': still held, and ' + holders.join(', ') + ' ' + (holders.length > 1 ? 'have' : 'has') + ' a clip of it');
    ['searched', 'why_not'].forEach((k) => { if (typeof s[k] !== 'string' || !s[k]) bad(at + ': no «' + k + '»'); });
    /* the marks on its held take, each under the take's id */
    if (!Array.isArray(s.marks) || s.marks.some((m) => !m || m.id !== s.id || !/^(ok|bad)$/.test(m.verdict || ''))) bad(at + ': its «marks» are not the marks on its held take, each under its id ' + s.id);
    /* the alternates the page shows for it: its new take, key#nueva, which the record names, or none */
    const alts = page.filter((c) => c.status === 'alt' && c.key.split('#')[0] === s.key).map((c) => c.id);
    if (JSON.stringify(alts) !== JSON.stringify(s.alternate ? [s.alternate.id] : [])) bad(at + ': the listening page shows ' + (alts.length ? alts.join(', ') : 'no alternate') + ' for it, the record ' + (s.alternate ? s.alternate.id : 'none'));
    const b = s.best;
    if (!b || typeof b !== 'object' || typeof b.heard !== 'string' || typeof b.least !== 'number' || typeof b.firm !== 'boolean') bad(at + ': no «best» (its best take: heard, least, firm, …)');
    else {
      /* its best take: its smallest margin the least of the two it gives, its first sign its transcript's; heard
         exactly, it is heard as the word, and firm when each of the four changes is heard as the word too
         («changes_heard»), and its «why_not» names each change it is heard otherwise under, as it was heard */
      if (typeof b.last === 'number' && typeof b.pre === 'number' && Math.abs(b.least - Math.min(b.last, b.pre)) > 0.005) bad(at + ': its best take\'s smallest margin is ' + b.least + ', and the least of its two (' + b.last + ', ' + b.pre + ') is not');
      if (b.first !== firstSign(b.heard)) bad(at + ': its best take\'s «first» is «' + b.first + '», and it is heard «' + b.heard + '»');
      /* made as make_sound.py's schedule makes that take, where «right» lists none to hold it to (none heard right) */
      if (!(Array.isArray(s.right) && s.right.length)) {
        const sc = sayTakes(at + ': its best take', s.key, String(b.made || ''));
        if (!sc.n) bad(at + ': its best take\'s «made» («' + b.made + '») names no take this check reads');
      }
      if (b.exact && !asWord(b.heard, s.word)) bad(at + ': its best take is heard exactly, and «' + b.heard + '» is not «' + s.word + '»');
      const ch = b.changes_heard;
      if (b.exact && (!ch || JSON.stringify(Object.keys(ch)) !== JSON.stringify(CHANGES))) bad(at + ': its best take is heard exactly, and its «changes_heard» does not give what each of the four changes was heard as');
      else if (b.exact) {
        if (CHANGES.every((c) => asWord(ch[c], s.word)) !== b.firm) bad(at + ': its best take is ' + (b.firm ? '' : 'not ') + 'firm, and under the four changes it is heard ' + CHANGES.map((c) => '«' + ch[c] + '»').join(', '));
        CHANGES.filter((c) => !asWord(ch[c], s.word)).forEach((c) => { if (String(s.why_not).indexOf(c + ' («' + ch[c] + '»)') < 0) bad(at + ': its «why_not» does not say its best take is heard «' + ch[c] + '» under ' + c); });
      }
      const quote = quoteOf(String(s.why_not), b);
      if (quote) bad(at + ': ' + quote);
    }
    /* the counts: each figure its «searched» and «why_not» give is the record's (takes, cuts of its phrases, of the
       sixth pass, past take 192, of its own takes), and each part is no more than the whole it is part of */
    const c = s.counts || {}, text = String(s.searched || ''), N = (x) => (typeof x === 'number' ? x : 0);
    const has = (re, want, what) => {
      const m = re.exec(text);
      if (!m) bad(at + ': its «searched» does not give ' + what);
      else if (JSON.stringify(m.slice(1).map(Number)) !== JSON.stringify(want)) bad(at + ': its «searched» gives ' + m.slice(1).join(', ') + ' for ' + what + ', its «counts» ' + want.join(', '));
    };
    has(/its make_sound\.py schedule, each measured from its MP3 \((\d+) takes: (\d+) heard exactly, (\d+) with the end and the first sign right, (\d+) firm\)/,
      [c.takes, c.takes_heard_exactly, c.takes_heard_right, c.takes_firm], 'its takes');
    if ('phrases' in c) has(/: (\d+) takes, (\d+) cut where the check heard (?:the word|the key) once with something before or after it, (\d+) cuts? heard exactly, (\d+) with the end and the first sign right, (\d+) firm/,
      [c.phrase_takes, c.cuts, c.cuts_heard_exactly, c.cuts_heard_right, c.cuts_firm], 'the cuts of its phrases');
    if ('own_takes' in c) has(/its own takes 1 to (\d+), each heard from its wave: (\d+) cut, (\d+) cuts? heard exactly, (\d+) with the end and the first sign right, (\d+) firm/,
      [c.own_takes, c.own_cuts, c.own_cuts_heard_exactly, c.own_cuts_heard_right, c.own_cuts_firm], 'the cuts of its own takes');
    [['sixth', "the sixth pass's:"], ['deeper', 'then takes ' + (c.deeper && c.deeper.takes_from) + ' to ' + (c.deeper && c.deeper.takes_to) + ' of']].forEach(([k, lead]) => {
      if (!(k in c)) return;
      const x = c[k], from = text.indexOf(lead), m = from < 0 ? null : new RegExp('\\(' + FIG + '\\)').exec(text.slice(from));
      const want = [x.takes, x.cuts, x.cuts_heard_exactly, x.cuts_heard_right, x.cuts_firm];
      if (!m) bad(at + ': its «searched» does not give the counts of «' + k + '»');
      else if (JSON.stringify(m.slice(1).map(Number)) !== JSON.stringify(want)) bad(at + ': its «searched» gives ' + m.slice(1).join(', ') + ' for «' + k + '», its «counts» ' + want.join(', '));
      ['takes', 'cuts', 'cuts_heard_exactly', 'cuts_heard_right', 'cuts_firm'].forEach((f) => { if (N(x[f]) > N(c[f === 'takes' ? 'phrase_takes' : f])) bad(at + ': «' + k + '» has more ' + f + ' (' + x[f] + ') than its phrases in all'); });
    });
    [['takes', 'takes_heard_exactly', 'takes_heard_right', 'takes_firm'], ['cuts', 'cuts_heard_exactly', 'cuts_heard_right', 'cuts_firm'],
      ['own_cuts', 'own_cuts_heard_exactly', 'own_cuts_heard_right', 'own_cuts_firm']].forEach((g) => {
      for (let i = 1; i < g.length; i++) if (N(c[g[i]]) > N(c[g[i - 1]])) bad(at + ': its «counts» have ' + c[g[i]] + ' ' + g[i] + ', more than ' + c[g[i - 1]] + ' ' + g[i - 1]);
    });
    const right = N(c.takes_heard_right) + N(c.cuts_heard_right) + N(c.own_cuts_heard_right);
    const told2 = /^(none|one|\d+) of its (?:takes and cuts|takes) (?:was|were) heard exactly/.exec(String(s.why_not));
    if (!told2 || (told2[1] === 'none' ? 0 : told2[1] === 'one' ? 1 : +told2[1]) !== right) bad(at + ': its «why_not» says ' + (told2 ? '«' + told2[1] + '»' : 'nothing') + ' of its takes and cuts were heard exactly, and its «counts» ' + right);
    const each = /each of the (\d+) is heard otherwise under /.exec(String(s.why_not));
    if (each && +each[1] !== right) bad(at + ': its «why_not» says «each of the ' + each[1] + '», and ' + right + ' were heard exactly');
    /* its takes and cuts heard right («right»), the largest smallest margin first: as many as its «counts» give, each
       heard as the word with its first sign, its smallest margin the least of its two, its rate the one its «made»
       names, firm exactly when each of the four changes is heard as the word (as many firm as its «counts» give), the
       first its best take; those past take 192 and those of the sixth pass's routes as many as their «counts» give;
       and what «why_not» and «searched» say of them is theirs: «each of the N is heard otherwise under C (n as «x», …)»
       (and a change under which each is heard otherwise is named so), «k of the n heard right at that rate are heard as
       the word under three of the four changes, k2 of the n2 at the phrase rate», «the one phrase whose cuts had been
       heard exactly», «its one cut heard exactly (no other phrase gave one, at either rate)» */
    const rl = s.right;
    if (!Array.isArray(rl) || rl.some((r) => !r || typeof r !== 'object' || typeof r.least !== 'number' || typeof r.heard !== 'string')) bad(at + ': no «right» (its takes and cuts heard right, each with its measures)');
    else {
      if (rl.length !== right) bad(at + ': «right» lists ' + rl.length + ' takes and cuts, and its «counts» ' + right + ' heard right');
      const cuts = rl.map((r, j) => {
        const w = at + ' right[' + j + ']', ch = r.changes_heard;
        if (!asWord(r.heard, s.word) || r.first !== firstSign(r.heard)) bad(w + ': heard «' + r.heard + '», first sign «' + r.first + '»: not the word heard right');
        if (typeof r.last !== 'number' || typeof r.pre !== 'number' || Math.abs(r.least - Math.min(r.last, r.pre)) > 0.005) bad(w + ': its smallest margin is ' + r.least + ', and the least of its two (' + r.last + ', ' + r.pre + ') is not');
        if (j && r.least > rl[j - 1].least) bad(w + ': «right» is not in the order of its smallest margins, the largest first');
        if (!ch || JSON.stringify(Object.keys(ch)) !== JSON.stringify(CHANGES)) bad(w + ': its «changes_heard» does not give what each of the four changes was heard as');
        else if (CHANGES.every((c) => asWord(ch[c], s.word)) !== r.firm) bad(w + ': it is ' + (r.firm ? '' : 'not ') + 'firm, and under the four changes it is heard ' + CHANGES.map((c) => '«' + ch[c] + '»').join(', '));
        /* made as make_sound.py's schedule makes that take of that phrase (its rate, its seed, the pause first or
           not) */
        const m = MADE.exec(String(r.made)), o = OWN.exec(String(r.made));
        if (m || o) sayTakes(w, s.key, String(r.made));
        else bad(w + ': its «made» («' + r.made + '») is not a cut of a take this check reads');
        return m ? { take: +m[1], phrase: m[2], kind: m[3], r } : { take: 0, r };
      });
      if (rl.filter((r) => r.firm).length !== N(c.takes_firm) + N(c.cuts_firm) + N(c.own_cuts_firm)) bad(at + ': «right» has ' + rl.filter((r) => r.firm).length + ' firm, and its «counts» ' + (N(c.takes_firm) + N(c.cuts_firm) + N(c.own_cuts_firm)));
      const FIELDS = ['made', 'heard', 'first', 'last', 'last_alt', 'pre', 'pre_alt', 'least', 'firm', 'changes_heard'];
      if (rl.length && b && FIELDS.some((f) => JSON.stringify(rl[0][f]) !== JSON.stringify(b[f]))) bad(at + ': its best take is not the first of «right», field for field (' + FIELDS.filter((f) => JSON.stringify(rl[0][f]) !== JSON.stringify(b[f])).join(', ') + ')');
      const on = (k) => ((c[k] && c[k].routes) || []).map((x) => x.join('|'));
      const past = cuts.filter((x) => x.take > 192);
      if (past.length !== N(c.deeper && c.deeper.cuts_heard_right)) bad(at + ': «right» has ' + past.length + ' past take 192, and its «counts» ' + N(c.deeper && c.deeper.cuts_heard_right));
      past.forEach((x) => { if (!c.deeper || on('deeper').indexOf(x.phrase + '|' + x.kind) < 0 || x.take < c.deeper.takes_from || x.take > c.deeper.takes_to) bad(at + ': «right» has take ' + x.take + ' of «' + x.phrase + '» at the ' + x.kind + ' rate, which its «deeper» does not cover'); });
      const sixth = cuts.filter((x) => x.take && x.take <= 192 && on('sixth').indexOf(x.phrase + '|' + x.kind) >= 0).length;
      if (c.sixth && sixth !== N(c.sixth.cuts_heard_right)) bad(at + ': «right» has ' + sixth + ' of the sixth pass\'s routes, and its «counts» ' + N(c.sixth.cuts_heard_right));
      const whyNot = String(s.why_not);
      CHANGES.forEach((C) => {
        const all = rl.length > 1 && rl.every((r) => r.changes_heard && !asWord(r.changes_heard[C], s.word));
        const m = new RegExp('each of the \\d+ is heard otherwise under ' + C.replace(/[.]/g, '\\.') + '(?: \\(([^)]*)\\))?[;.]').exec(whyNot);
        if (!!m !== all) bad(at + ': its «why_not» ' + (m ? 'says' : 'does not say') + ' each is heard otherwise under ' + C + ', and ' + (all ? 'each is' : 'not each is'));
        if (m && all) {
          const tally = {}, said = {};
          rl.forEach((r) => { tally[r.changes_heard[C]] = (tally[r.changes_heard[C]] || 0) + 1; });
          for (const t of String(m[1] || '').matchAll(/(one|\d+) as «([^»]*)»/g)) said[t[2]] = t[1] === 'one' ? 1 : +t[1];
          const sorted = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
          if (sorted(said) !== sorted(tally)) bad(at + ': its «why_not» says they are heard ' + (m[1] || 'nothing') + ' under ' + C + ', and they are heard ' + Object.keys(tally).map((h) => tally[h] + ' as «' + h + '»').join(', '));
        }
      });
      const close = /\((one|\d+) of the (\d+) heard right at that rate are heard as the word under three of the four changes, (one|\d+) of the (\d+) at the phrase rate\)/.exec(text);
      const phraseOf = c.deeper && c.deeper.routes && c.deeper.routes.length === 1 ? c.deeper.routes[0] : null;
      if (close) {
        const of = (kind) => cuts.filter((x) => x.take && x.take <= 192 && phraseOf && x.phrase === phraseOf[0] && x.kind === kind);
        const three = (xs) => xs.filter((x) => x.r.changes_heard && CHANGES.filter((C) => asWord(x.r.changes_heard[C], s.word)).length === 3).length;
        const want = [three(of('word')), of('word').length, three(of('phrase')), of('phrase').length];
        const got = close.slice(1).map((n) => (n === 'one' ? 1 : +n));
        if (!phraseOf || phraseOf[1] !== 'word' || JSON.stringify(got) !== JSON.stringify(want)) bad(at + ': its «searched» says «' + close[0] + '», and «right» gives ' + want.join(', ') + ' (of «' + (phraseOf && phraseOf[0]) + '»)');
      }
      if (/the one phrase whose cuts had been heard exactly/.test(text)) cuts.filter((x) => x.take && x.take <= 192).forEach((x) => { if (!phraseOf || x.phrase !== phraseOf[0]) bad(at + ': its «searched» says «' + (phraseOf && phraseOf[0]) + '» is the one phrase whose cuts had been heard exactly, and «right» has a cut of «' + x.phrase + '»'); });
      if (/its one cut heard exactly \(no other phrase gave one, at either rate\)/.test(text)) {
        const early = cuts.filter((x) => x.take && x.take <= 192);
        if (early.length !== 1 || !phraseOf || early[0].phrase !== phraseOf[0] || early[0].kind !== phraseOf[1]) bad(at + ': its «searched» says one cut was heard exactly in takes 1 to 192, of «' + (phraseOf && phraseOf[0]) + '» at its rate, and «right» has ' + early.length);
      }
    }
    /* and the prose said of them, word for word as the record's builder writes it from these figures, so that no claim
       the figures do not make can be added or changed: «why_not» (a key with takes or cuts heard right: how many, firm
       or not, the best quoted, each change it is heard otherwise under, as heard, and each change every one of them is
       heard otherwise under, with what they were heard as; a key with none: the forms heard most, then its note on the
       voice, VOICE_NOTE, if it has one; whyNotOf), and the clause of «searched» on the takes past 192 */
    if (Array.isArray(rl) && b && rl.every((r) => r && typeof r === 'object')) {
      const cuts = rl.map((r) => { const m = MADE.exec(String(r.made)); return m ? { take: +m[1], phrase: m[2], kind: m[3], r } : { take: 0, r }; });
      const ok = (r, C) => r.changes_heard && asWord(r.changes_heard[C], s.word);
      const want = whyNotOf(s, c, b, rl);
      if (String(s.why_not) !== want) bad(at + ': its «why_not» is not what its figures say, word for word: «' + want + '»');
      if (c.deeper) {
        const early = cuts.filter((x) => x.take && x.take <= 192), [ph, kind] = (c.deeper.routes || [[]])[0];
        const of = (k) => early.filter((x) => x.phrase === ph && x.kind === k);
        const three = (xs) => xs.filter((x) => CHANGES.filter((C) => ok(x.r, C)).length === 3).length;
        const why = early.length === 1 ? 'of its one cut heard exactly (no other phrase gave one, at either rate)'
          : 'where its cuts came closest to firm (' + three(of('word')) + ' of the ' + of('word').length + ' heard right at that rate are heard as the word under three of the four changes, ' + three(of('phrase')) + ' of the ' + of('phrase').length + ' at the phrase rate)';
        const d = c.deeper, clause = '; then takes ' + d.takes_from + ' to ' + d.takes_to + ' of «' + ph + '» at the ' + kind + ' rate, the one phrase whose cuts had been heard exactly, at the rate ' + why +
          ' (' + d.takes + ' takes: ' + d.cuts + ' cut, ' + d.cuts_heard_exactly + ' heard exactly, ' + d.cuts_heard_right + ' with the end and the first sign right, ' + d.cuts_firm + ' firm)';
        if ((d.routes || []).length !== 1 || text.indexOf(clause) < 0) bad(at + ': its «searched» does not say of the takes past 192, word for word: «' + clause + '»');
        if (d.takes_to - d.takes_from + 1 !== d.takes) bad(at + ': its takes past 192 run from ' + d.takes_from + ' to ' + d.takes_to + ', and its «counts» give ' + d.takes);
        deeperParts.push({ key: s.key, word: s.word, ph, kind, from: d.takes_from, to: d.takes_to, d, part: '«' + ph + '», ' + (early.length === 1 ? 'whose one cut heard exactly is at that rate' : 'where ' + s.word + '\'s cuts came closest to firm (' + why.slice(why.indexOf('(') + 1, -1) + ')') });
      }
    }
    /* the routes of its sixth pass and of the takes past 192, as its «searched» names them: past 192, «phrase» at its
       rate; the sixth pass, each phrase its «counts» give (at the word rate), «phrase» at the phrase rate, the item its
       cut.py names */
    if (c.deeper) {
      const lead = 'then takes ' + c.deeper.takes_from + ' to ' + c.deeper.takes_to + ' of', from = text.indexOf(lead);
      const clause = from < 0 ? '' : text.slice(from, text.indexOf('(', from) < 0 ? undefined : text.indexOf('(', from));
      (c.deeper.routes || []).forEach(([ph, kind]) => { if (clause.indexOf('«' + ph + '» at the ' + kind + ' rate') < 0) bad(at + ': its «deeper» route «' + ph + '» at the ' + kind + ' rate is not what its «searched» says of the takes past 192'); });
    }
    /* its phrases are those its «searched» lists (cut.py's carrier phrases), in that order */
    if ('phrases' in c) {
      const from = text.indexOf('(tools/audio/cut.py: '), to = from < 0 ? -1 : text.indexOf(', takes 1 to 192 of each', from);
      const listed = from < 0 || to < 0 ? null : [...text.slice(from, to).matchAll(/«([^»]+)»/g)].map((m) => m[1]);
      if (!listed || JSON.stringify(listed) !== JSON.stringify(c.phrases || [])) bad(at + ': its «counts» give the phrases ' + JSON.stringify(c.phrases) + ', and its «searched» lists ' + JSON.stringify(listed));
    }
    if (c.sixth) (c.phrases || []).forEach((ph) => { if (!(c.sixth.routes || []).some(([p, k]) => p === ph && (k === 'word' || k === 'phrase'))) bad(at + ': its «searched» says the sixth pass cut every phrase above again, and its sixth pass\'s routes lack «' + ph + '»'); });
    /* and each phrase its sixth clause cuts at the phrase rate, and each item it names, has its route */
    if (c.sixth) {
      const from = text.indexOf("the sixth pass's:"), clause = from < 0 ? '' : text.slice(from, text.indexOf('; then takes ', from) < 0 ? undefined : text.indexOf('; then takes ', from));
      for (const m of clause.matchAll(/«([^»]+)» at the phrase rate/g)) if (!(c.sixth.routes || []).some(([p, k]) => p === m[1] && k === 'phrase')) bad(at + ': its «searched» says the sixth pass cut «' + m[1] + '» at the phrase rate, and its routes do not');
      for (const m of clause.matchAll(/\{"item": "([^"]+)"\}/g)) if (!(c.sixth.routes || []).some(([p, k]) => p === m[1] && k === 'item')) bad(at + ': its «searched» says the sixth pass cut the item «' + m[1] + '», and its routes do not');
    }
    if (c.sixth) (c.sixth.routes || []).forEach(([ph, kind]) => {
      const from = text.indexOf("the sixth pass's:"), clause = from < 0 ? '' : text.slice(from);
      if (kind === 'word' ? (c.phrases || []).indexOf(ph) < 0 : kind === 'phrase' ? clause.indexOf('«' + ph + '» at the phrase rate') < 0 : clause.indexOf('{"item": "' + ph + '"}') < 0) bad(at + ': its sixth pass\'s route «' + ph + '» (' + kind + ') is not what its «searched» says of the sixth pass');
    });
    /* the forms heard most often, as its «why_not» gives them */
    if (/ ×\d/.test(String(s.why_not))) (s.heard_most || []).forEach(([h, n]) => { if (String(s.why_not).indexOf('«' + h + '» ×' + n) < 0) bad(at + ': its «why_not» does not give «' + h + '» ×' + n + ' (its «heard_most»)'); });
    if (s.alternate) {
      const a = s.alternate, alt = page.filter((c) => c.id === a.id);
      if (alt.length !== 1 || alt[0].status !== 'alt' || alt[0].key !== a.page || alt[0].key.split('#')[0] !== s.key) {
        bad(at + ': its alternate (' + a.page + ', ' + a.id + ') is not an alternate of the key on the listening page');
      } else {
        if (!sha(alt[0].b64).startsWith(a.sha1 || '-')) bad(at + ': its alternate ' + a.id + ' holds other audio (sha1 ' + sha(alt[0].b64).slice(0, 10) + ', recorded ' + a.sha1 + ')');
        if (alt[0].heard !== a.heard) bad(at + ': the listening page says its alternate is heard «' + alt[0].heard + '», the record «' + a.heard + '»');
        if (alt[0].es !== String(s.es || '') + ' · ' + a.page_note) bad(at + ': the listening page says «' + alt[0].es + '» of its alternate, the record «' + s.es + ' · ' + a.page_note + '»');
        /* and it is the record's best take: made as it, heard as it (the word, as the check reads letters), as long as
           the page's entry */
        if (!b || a.made !== b.made) bad(at + ': its alternate is «' + a.made + '», its best take «' + (b && b.made) + '»');
        if (!b || a.heard !== b.heard || !asWord(a.heard, s.word)) bad(at + ': its alternate is heard «' + a.heard + '», its best take «' + (b && b.heard) + '», the word «' + s.word + '»');
        if (alt[0].ms !== a.ms) bad(at + ': the listening page gives its alternate ' + alt[0].ms + ' ms, the record ' + a.ms);
        /* its «again», the cut.py command that makes it again, is the cut its «made» gives (againIs) */
        if (!againIs(String(a.made), String(a.again || ''), s.key)) bad(at + ': its alternate\'s «again» («' + a.again + '») is not the cut its «made» gives («' + a.made + '»: of its key, the phrase, the rate, the take, where it starts and where it ends)');
        const why = b && !b.firm ? 'no es firme' : b && b.least < 2 ? 'su margen es menor de +2' : null;
        if (!b || !b.exact || !why || a.page_note !== 'toma nueva, no está en la app: ' + why) bad(at + ': its alternate\'s note is «' + a.page_note + '», and its best take is ' + (b && b.exact ? (b.firm ? 'firm' : 'not firm') + ', its smallest margin ' + b.least : 'not heard exactly'));
      }
    }
  });
  /* a fixture of the template for a key with a cut firm under the bar, which no key has now: a copy of a key with two
     or more takes and cuts heard right, one of them made firm (not its best, then its best); the «why_not» its builder
     writes passes the quote check and names each change its best is heard otherwise under */
  (() => {
    const base = still.find((x) => x && Array.isArray(x.right) && x.right.length >= 2 && x.best && x.best.exact);
    if (!base) { bad(R.file + ': no key to make the fixture of the template for a cut firm under the bar from'); return; }
    [1, 0].forEach((j) => {
      const s = JSON.parse(JSON.stringify(base)), rl = s.right;
      CHANGES.forEach((C) => { rl[j].changes_heard[C] = s.word; });
      rl[j].firm = true;
      const b = Object.assign({}, s.best, rl[0]), want = whyNotOf(s, s.counts || {}, b, rl), quote = quoteOf(want, b);
      const named = CHANGES.filter((C) => !asWord(b.changes_heard[C], s.word)).every((C) => want.indexOf(C + ' («' + b.changes_heard[C] + '»)') >= 0);
      if (quote || !named || !/ firm, the best of those [+−]\d+\.\d\d \(/.test(want)) bad(R.file + ': the «why_not» for a key with a cut firm under the bar (' + (j ? 'not its best' : 'its best') + ') does not hold: ' + (quote || want));
    });
  })();
  /* a fixture of the schedule's check, whose every form the records' takes do not all use: a cut from a key's own take
     (a word's of one kind, a phrase's, and one of a key the inventory gives two kinds, its first item's), a carrier cut
     at the rate it names, each at its schedule and at the other kind's; the pause said wrong; a key the inventory
     lacks; a cut that gives only its end, and one that gives neither end (not a form read, a carrier's or an own);
     the other forms the records use (a carrier at the kind its own cut.py command gives, avati's factors, an earlier
     clip's «of its make_sound.py schedule» and «of the word alone», sa'yju's take made off the schedule); a take in no
     form read; an alternate's «again» against its «made»; and a take given outside a record's entries counted */
  (() => {
    kindOf('');
    if (KINDS_LOST) return;
    const keys = Object.keys(KINDS), word = keys.find((k) => KINDS[k] === 'word' && new Set(ALL_KINDS[k]).size === 1);
    const phrase = keys.find((k) => KINDS[k] === 'phrase'), two = keys.find((k) => new Set(ALL_KINDS[k]).size > 1 && /^(word|phrase)$/.test(KINDS[k]));
    if (!word || !phrase) { bad(R.file + ': no word of one kind and no phrase in tools/audio/inventory.js to hold the schedule\'s check to'); return; }
    const other = (k) => (k === 'word' ? 'phrase' : 'word');
    const at = (key, kind, take) => { const w = schedule(key, kind, take); return '(rate ' + w.rate + ', seed ' + w.seed + (w.pause ? ', the pause first' : '') + ')'; };
    const none = 'w:no such key in the inventory', kca = 'w:kóva che akã';
    /* cuts, read as «right» reads them (MADE or OWN): the key, the cut, how many problems */
    const cuts = [];
    /* each key's kind, its first item's (recheck.index), from the inventory's own list */
    [word, phrase, two].filter(Boolean).forEach((key, i) => { const kind = ALL_KINDS[key][0] === 'word' ? 'word' : 'phrase', take = 7 + i;
      cuts.push([key, 'cut from its own take ' + take + ' ' + at(key, kind, take) + ', from 120.0 ms', 0], [key, 'cut from its own take ' + take + ' ' + at(key, other(kind), take) + ', from 120.0 ms', 1]); });
    cuts.push([word, 'cut from take 5 of «Kóva che akã» at the phrase rate ' + at(kca, 'phrase', 5) + ', to 650.0 ms', 0],
      [word, 'cut from take 5 of «Kóva che akã» at the phrase rate ' + at(kca, 'word', 5) + ', to 650.0 ms', 1],
      /* take 4, the second block of three, has the pause first: said without it */
      [word, 'cut from its own take 4 ' + at(word, 'word', 4).replace(', the pause first', '') + ', from 120.0 ms', 1],
      /* a key the inventory lacks, at either kind's schedule */
      [none, 'cut from its own take 7 ' + at(none, 'word', 7) + ', from 120.0 ms', 1], [none, 'cut from its own take 7 ' + at(none, 'phrase', 7) + ', from 120.0 ms', 1]);
    cuts.forEach(([key, made, want]) => {
      const read = MADE.test(made) || OWN.test(made), got = scheduled(key, made).out.length;
      if (!read || got !== want) bad(R.file + ': the schedule\'s check of «' + made + '» (' + key + ', a ' + (KINDS[key] || 'key not in the inventory') + ')' + (read ? ' finds ' + got + ' problems, not ' + want : ' does not read it'));
    });
    [['cut from its own take 7 ' + at(word, 'word', 7), 'an own take'], ['cut from take 5 of «Kóva che akã» at the phrase rate ' + at(kca, 'phrase', 5), 'a carrier cut']].forEach(([bare, what]) => {
      if (OWN.test(bare) || MADE.test(bare)) bad(R.file + ': «' + bare + '», ' + what + ' that gives neither end, is read as a cut'); });
    /* texts of the other forms: the key, the text, how many problems (each read: its takes all in a form read) */
    const sayuKey = word, t21 = 20, sayuSeed = zlib.crc32(Buffer.from(sayuKey + '#' + t21, 'utf8')) >>> 0;
    const sayu = (a, b, seed, p) => 'The clip is a take of «' + (p || 'mbyja sa\'yju') + '» (the voice as make_sound.py sets it, rate ' + a + ' × ' + b + ', seed ' + seed + ') from where it starts';
    const seedOf = (n) => zlib.crc32(Buffer.from(sayuKey + '#' + n, 'utf8')) >>> 0;
    const avati = (a, b, r) => { const w = schedule(kca, 'phrase', 14); return 'take 14 of «Kóva che akã», made as make_sound.py makes a phrase (rate ' + a + ' × ' + b + ' = ' + r + ', seed ' + w.seed + (w.pause ? ', the pause first' : ', no pause first') + ')'; };
    const withCmd = (kind, cmdKind) => 'The clip is cut from take 5 of «Kóva che akã» ' + at(kca, kind, 5) + ', from 1.0 ms; cut.py x --phrase "Kóva che akã"' + (cmdKind ? ' --kind ' + cmdKind : '') + ' --take 5 --from 1 makes it again byte for byte.';
    const texts = [
      [word, 'the first clip: take 9 of its make_sound.py schedule ' + at(word, 'word', 9) + ', heard right', 0],
      [word, 'the first clip: take 9 of its make_sound.py schedule ' + at(word, 'phrase', 9) + ', heard right', 1],
      [word, 'take 71 of the word alone ' + at(word, 'word', 71) + ' cut where it starts', 0],
      [phrase, 'take 7 of the word alone ' + at(phrase, 'phrase', 7) + ' cut where it starts', 1],
      [sayuKey, sayu(0.92, 1.06, sayuSeed), 0], [sayuKey, sayu(0.92, 1.06, sayuSeed + 1), 1], [sayuKey, sayu(0.85, 1.06, sayuSeed), 1], [sayuKey, sayu(0.92, 0.93, sayuSeed), 1],
      /* its pause (take 21 has none), a P of one word (a word's rate), and the bound of its search (take 4096 found,
         4097 not) */
      [sayuKey, sayu(0.92, 1.06, sayuSeed).replace(sayuSeed + ')', sayuSeed + ', the pause first)'), 1], [sayuKey, sayu(0.85, 1.06, sayuSeed, 'mbyja'), 0], [sayuKey, sayu(0.92, 1.06, sayuSeed, 'mbyja'), 1],
      [sayuKey, sayu(0.92, FACTOR[4095 % 3], seedOf(4095)).replace(seedOf(4095) + ')', seedOf(4095) + (Math.floor(4095 / 3) % 2 ? ', the pause first)' : ')')), 0], [sayuKey, sayu(0.92, FACTOR[4096 % 3], seedOf(4096)).replace(seedOf(4096) + ')', seedOf(4096) + (Math.floor(4096 / 3) % 2 ? ', the pause first)' : ')')), 1],
      /* the key's take as unit 6's «made» gives it */
      [word, 'The clip is take 9 ' + at(word, 'word', 9) + ', heard exactly', 0], [word, 'The clip is take 9 ' + at(word, 'phrase', 9) + ', heard exactly', 1],
      [word, 'the listening page played its closest take, take 9 ' + at(word, 'word', 9) + '. It is that clip', 0], [word, 'the listening page played its closest take, take 9 ' + at(word, 'phrase', 9) + '. It is that clip', 1],
      [word, avati(0.92, 0.93, 0.8556), 0], [word, avati(0.92, 1.06, 0.8556), 1], [word, avati(0.85, 0.93, 0.8556), 1],
      [word, withCmd('word', 'word'), 0], [word, withCmd('phrase', 'word'), 1], [word, withCmd('phrase', null), 0], [word, withCmd('word', null), 1],
      /* a command for another take, or another phrase, gives no kind: either; nor does one that is not the one that
         makes it again (a decoy of the other kind before it) */
      [word, withCmd('phrase', 'word').replace('--take 5', '--take 6'), 0], [word, withCmd('phrase', 'word').replace('--phrase "Kóva che akã"', '--phrase "Ha che akã"'), 0],
      [word, withCmd('phrase', null).replace('; cut.py x', '; cut.py x --phrase "Kóva che akã" --kind word --take 5 --from 1 was tried first; cut.py x'), 0],
    ];
    texts.forEach(([key, text, want]) => {
      const sc = scheduled(key, text);
      if (!sc.n || sc.out.length !== want) bad(R.file + ': the schedule\'s check of «' + text + '» (' + key + ') reads ' + sc.n + ' takes and finds ' + sc.out.length + ' problems, not ' + want + (sc.out.length ? ' (' + sc.out[0] + ')' : ''));
    });
    /* and a take given by its seed in no form read is a problem */
    const loose = 'The clip is cut from the seventh take of «Kóva che akã» ' + at(kca, 'phrase', 7) + ', from 120.0 ms';
    const bare2 = 'The clip is a take at rate ' + schedule(word, 'word', 7).rate + ', seed ' + schedule(word, 'word', 7).seed + ', cut where it starts';
    const bare3 = 'The clip is take 7 of its schedule (seed ' + schedule(word, 'word', 7).seed + ', rate ' + schedule(word, 'word', 7).rate + '), cut where it starts';
    const bare4 = 'The clip is take 7 of its schedule (Seed: ' + schedule(word, 'word', 7).seed + ', rate ' + schedule(word, 'word', 7).rate + '), cut where it starts';
    [loose, bare2, bare3, bare4].forEach((t) => { if (!scheduled(word, t).out.some((y) => / in no form this check reads$/.test(y))) bad(R.file + ': «' + t + '», a take in no form this check reads, is let through'); });
    /* an alternate's «again», the cut.py command of the cut its «made» gives, and not of another */
    const am = (ends) => 'cut from take 45 of «Morotĩ ha hũ» at the word rate (rate 0.901, seed 1)' + ends;
    const ag = (opts) => 'cut.py hũ --phrase "Morotĩ ha hũ" --kind word --take 45' + opts + ' makes it again byte for byte (two threads)';
    [[am(', from 774.0 ms'), ag(' --from 774'), true], [am(', to 900.0 ms'), ag(' --to 900'), true], [am(', from 774.0 ms, to 900.0 ms'), ag(' --from 774 --to 900'), true],
      [am(''), ag(''), false], [am(', from 774.0 ms'), ag(' --from 770'), false], [am(', from 774.0 ms'), ag(' --from 774 --to 900'), false], [am(', from 774.0 ms'), ag(''), false],
      [am(', from 774.0 ms'), ag(' --from 774').replace('--take 45', '--take 46'), false], [am(', from 774.0 ms'), ag(' --from 774').replace(' --kind word', ''), false],
      [am(', from 774.0 ms'), ag(' --from 774').replace('--phrase "Morotĩ ha hũ"', '--phrase "Morotĩ ha tĩ"'), false],
      [am(', from 774.0 ms'), ag(' --from 774').replace('cut.py hũ', 'cut.py tĩ'), false], [am(', from 774.0 ms'), ag(' --from 774').replace('cut.py hũ', 'cut.py w:hũ'), true],
      [am(', from 774.0 ms'), ag(' --from 774').replace('cut.py hũ', 'cut.py "Hũ"'), true]].forEach(([made, again, want]) => {
      if (againIs(made, again, 'w:hũ') !== want) bad(R.file + ': an alternate\'s «again» «' + again + '» is ' + (want ? 'not ' : '') + 'read as the cut «' + made + '» gives');
    });
    /* an installed clip's commands and the cuts its prose gives (remakes): however the sentence begins, of the key
       (cut.py's reading of its argument), the phrase or --own, the rate a cut names, the take, each end (--from 0
       cut.py's own start), one command a cut and none of another; none, where one is asked for; and the take takes.py
       makes again the clip's */
    const clip = (ends, lead) => (lead || 'The clip is') + ' cut from take 5 of «Kóva che akã» ' + at(kca, 'phrase', 5) + ends + ', the firm candidate.';
    const own = (ends) => 'The clip is cut from its own take 9 ' + at('w:akã', 'word', 9) + ends + ', the firm candidate.';
    const cmd = (opts, who) => ' cut.py ' + (who || 'akã') + ' --phrase "Kóva che akã" --take 5' + opts + ' makes it again byte for byte.';
    const ocmd = (opts, who) => ' cut.py ' + (who || 'akã') + ' --own --take 9' + opts + ' makes it again byte for byte.';
    const sched = (t, claim) => 'The clip is take ' + t + ' of make_sound.py\'s schedule ' + at('w:akã', 'word', t) + '; takes.py makes it again byte for byte (take ' + claim + ' of its schedule).';
    [[clip(', from 1.0 ms') + cmd(' --from 1'), true, false], [clip(', to 650.0 ms') + cmd(' --from 0 --to 650'), true, false], [clip(', to 650.0 ms') + cmd(' --to 650'), true, false],
      [clip(', from 1.0 ms') + cmd(' --from 1', 'w:akã'), true, false], [clip(', from 1.0 ms') + cmd(' --from 1', '"Akã"'), true, false],
      [clip(', from 1.0 ms', 'The clip was') + cmd(' --from 1'), true, false], [clip(', from 1.0 ms', 'It is'), true, true],
      [clip(', from 1.0 ms') + cmd(' --from 1').replace('--take 5', '--take 6'), true, true], [clip(', from 1.0 ms').replace('«Kóva che akã»', '«Ha che akã»') + cmd(' --from 1'), true, true],
      [clip(', from 1.0 ms') + cmd(' --from 2'), true, true], [clip(', from 1.0 ms') + cmd(' --from 1 --to 900'), true, true], [clip(', from 1.0 ms') + cmd(''), true, true],
      [clip('') + cmd(' --from 5'), true, true], [clip(', to 650.0 ms') + cmd(' --from 0'), true, true], [clip(', from 1.0 ms') + cmd(' --from 1') + cmd(' --from 1'), true, true], [clip(', from 1.0 ms') + cmd(' --from 1') + cmd(' --from 1').replace('--take 5', '--take 6'), true, true],
      [clip(', from 1.0 ms'), true, true], [clip(', from 1.0 ms'), false, false], [clip(', from 1.0 ms') + cmd(' --from 1', '"w:akã kuña"'), true, true],
      [clip(', from 1.0 ms') + ' cut.py akã --phrase "Kóva che akã" --kind word --take 5 --from 1 was tried first;' + cmd(' --from 1'), true, false],
      [clip(', from 1.0 ms').replace('akã» ', 'akã» at the phrase rate ') + cmd(' --from 1'), false, false],
      [clip(', from 1.0 ms').replace('akã» ', 'akã» at the word rate ') + cmd(' --from 1').replace(' --take 5', ' --kind word --take 5'), true, false],
      [clip(', from 1.0 ms').replace('akã» ', 'akã» at the word rate ') + cmd(' --from 1'), false, true],
      [clip(', from 1.0 ms').replace('akã» ', 'akã» at the phrase rate ') + cmd(' --from 1').replace(' --take 5', ' --kind word --take 5'), false, true],
      [own(', from 205.0 ms') + ocmd(' --from 205'), true, false], [own(', from 205.0 ms') + ocmd(' --from 205').replace('--take 9', '--take 10'), true, true],
      [own(', from 205.0 ms'), true, true], [own(', from 205.0 ms') + cmd(' --from 205').replace('--take 5', '--take 9'), true, true],
      [sched(9, 9), true, false], [sched(9, 10), true, true], [sched(9, 10), false, true], [sched(9, 9).replace(/; takes\.py .*$/, '.'), true, true], [sched(9, 9).replace(/; takes\.py .*$/, '.'), false, false]].forEach(([made, asked, want]) => {
      const got = remakes('w:akã', made, asked);
      if (!!got.length !== want) bad(R.file + ': the commands of «' + made + '» (asked: ' + asked + ') are ' + (got.length ? 'said wrong: ' + got[0] : 'let through'));
    });
    /* the inventory's failures as node prints them, and its lists */
    [['/t/inventory.js:1\nthrow new Error(\'no course\');\n^\n\nError: no course\n    at Object.<anonymous> (/t/inventory.js:1:7)\n\nNode.js v22.0.0', 'Error: no course'],
      ['/t/inventory.js:1\nthrow \'no course\';\n^\nno course\n(Use `node --trace-uncaught ...` to show where the exception was thrown)\n\nNode.js v22.0.0', 'no course'],
      ['(node:1) Warning: old\n/t/inventory.js:2\nthrow new RangeError(\'out\');\n^\n\nRangeError: out\n    at x', 'RangeError: out'],
      ['inventory: no tp-course.js', 'inventory: no tp-course.js'], ['', 'no output']].forEach(([text, want]) => {
      if (errorLine(text) !== want) bad(R.file + ': a failure printed as «' + text.slice(0, 60) + '…» is said «' + errorLine(text) + '», not «' + want + '»'); });
    [[[], 1], [{}, 1], [[null], 1], [[{ key: 1, kind: 'word' }], 1], [[{ key: 'w:a' }], 1], [[{ key: 'w:a', kind: 'word' }], 0]].forEach(([list, want]) => {
      if (!!listWrong(list) !== !!want) bad(R.file + ': an inventory listing ' + JSON.stringify(list) + ' is ' + (want ? 'taken' : 'refused')); });
    /* and a take a record gives outside its entries is counted there, not read */
    const ft = recordTakes({ voice: [{ key: word, made: 'cut from its own take 7 ' + at(word, 'word', 7) + ', from 120.0 ms' }], about: 'take 9 ' + at(word, 'word', 9) }, 'fixture', () => {});
    if (ft.walked !== 1 || ft.inRecord !== 2) bad(R.file + ': of a record with one take in an entry and one outside, ' + ft.walked + ' are counted in its entries and ' + ft.inRecord + ' in all, not 1 and 2');
  })();
  /* the search's sentence of the takes past 192, word for word from its keys' figures (each key whose «counts» have
     them: its phrase, what is said of its cuts, the sums) */
  if (deeperParts.length) {
    /* the keys in the order the search names their phrases (a key it does not name first, and the sentence fails) */
    const lead = String(record.search || '').indexOf('of the one phrase of each whose cuts had been heard exactly');
    const at = (x) => String(record.search || '').indexOf('«' + x.ph + '», ', lead);
    const ks = deeperParts.slice().sort((x, y) => at(x) - at(y)), names = ks.map((x) => x.word), same = (f) => ks.every((x) => x[f] === ks[0][f]);
    const sum = (f) => ks.reduce((t, x) => t + N0(x.d[f]), 0);
    const sentence = 'Then, for ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + ', takes ' + ks[0].from + ' to ' + ks[0].to +
      ' of the one phrase of each whose cuts had been heard exactly, at the ' + ks[0].kind + ' rate: ' + ks.map((x) => x.part).join(', and ') +
      ' (' + sum('takes') + ' more takes: ' + sum('cuts') + ' cut, ' + sum('cuts_heard_right') + ' with the end and the first sign right, ' + sum('cuts_firm') + ' firm).';
    if (!same('from') || !same('to') || !same('kind') || String(record.search || '').indexOf(sentence) < 0) bad(R.file + ': «search» does not say of the takes past 192, word for word: «' + sentence + '»');
  }
  /* the search's sentence of the takes past 192 names the phrase of each key whose «counts» have them, at its rate, and
     says of tĩ's cuts what tĩ's «searched» says */
  (() => {
    const text = String(record.search || ''), from = text.indexOf('takes 193 to 384 of the one phrase');
    const sentence = from < 0 ? '' : text.slice(from, text.indexOf('. ', from) < 0 ? undefined : text.indexOf('. ', from));
    still.forEach((x) => {
      const d = x && x.counts && x.counts.deeper;
      if (!d) return;
      (d.routes || []).forEach(([ph, kind]) => { if (sentence.indexOf('«' + ph + '»') < 0 || sentence.indexOf('at the ' + kind + ' rate') < 0) bad(R.file + ': «search» does not name «' + ph + '» at the ' + kind + ' rate among the takes past 192 (' + x.key + '\'s «deeper»)'); });
      const close = /\(\d+ of the \d+ heard right at that rate are heard as the word under three of the four changes, \d+ of the \d+ at the phrase rate\)/;
      const mine = close.exec(String(x.searched || '')), its = close.exec(sentence.slice(sentence.indexOf('«' + ((d.routes || [[]])[0][0]) + '»')));
      if (mine && (!its || its[0] !== mine[0])) bad(R.file + ': «search» says ' + (its ? its[0] : 'nothing') + ' of ' + x.key + '\'s cuts, its «searched» ' + mine[0]);
    });
  })();
  /* the search's figures for the sixth pass and for the takes past 192: the sums of its keys' (a key still held: its
     «counts»; a key installed: what its «made» gives of the sixth pass, as «searched» gives it) */
  [['sixth', "the sixth pass's:", 'the sixth pass cut takes 1'], ['deeper', null, 'takes 193 to 384 of the one phrase']].forEach(([k, lead, where]) => {
    const sum = [0, 0, 0, 0, 0];
    still.forEach((x) => { const y = x && x.counts && x.counts[k]; if (y) [y.takes, y.cuts, y.cuts_heard_exactly, y.cuts_heard_right, y.cuts_firm].forEach((n, i) => { sum[i] += N0(n); }); });
    if (lead) voice.forEach((v) => {
      const made = String(v && v.made || ''), from = made.indexOf(lead);
      const m = from < 0 ? null : new RegExp('\\(' + FIG + '\\)').exec(made.slice(from));
      if (m) m.slice(1).forEach((n, i) => { sum[i] += +n; });
    });
    const text = String(record.search || ''), from = text.indexOf(where);
    const m = from < 0 ? null : /\((\d+) more takes: (\d+) cut, (\d+) with the end and the first sign right, (\d+) firm\)/.exec(text.slice(from));
    const want = [sum[0], sum[1], sum[3], sum[4]];
    if (!sum[0]) return;
    if (!m) bad(R.file + ': «search» does not give the figures of «' + where + '»');
    else if (JSON.stringify(m.slice(1).map(Number)) !== JSON.stringify(want)) bad(R.file + ': «search» gives ' + m.slice(1).join(', ') + ' for «' + where + '…», and its keys ' + want.join(', '));
  });
};
RECORDS.forEach((R) => {
  let record;
  try { record = JSON.parse(fs.readFileSync(R.file, 'utf8')); } catch (e) { bad(R.file + ' cannot be read: ' + e.message); return; }
  checkRecord(R, record);
});
/* the record's checks hold every take the records give, wherever it is: each record again through the same checks
   (their problems kept apart), changed four ways. Every seed it gives made one more, and a take put outside its
   entries: each text that gives a take is found wrong, each of its problems said, and the outside take said. The takes
   taken out of each installed clip's «made» and of each still-held best «right» does not hold: each said. Each command
   that makes an installed clip again made to make another take (cut.py's --take, takes.py's «take T of its
   schedule»): each said. And, in the held clips' record, each of those commands taken out: each said. A record whose
   «voice» or «still_held» is not a list is not run again (the run says so) */
(() => {
  if (KINDS_LOST) return;
  const run = (R, changed) => { const kept = told.length, caught = []; SINK = caught; try { checkRecord(R, changed); } finally { SINK = problems; told.length = kept; } return caught; };
  const map = (x, f) => (typeof x === 'string' ? f(x) : Array.isArray(x) ? x.map((y) => map(y, f)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, map(v, f)])) : x);
  const copy = (x) => JSON.parse(JSON.stringify(x)), list = (x) => (Array.isArray(x) ? x : []);
  RECORDS.forEach((R) => {
    let record;
    try { record = JSON.parse(fs.readFileSync(R.file, 'utf8')); } catch (e) { return; }
    if (!Array.isArray(record.voice) || (R.held && !Array.isArray(record.still_held))) return;
    const changed = map(record, (t) => t.replace(/(\bseeds?\W{0,4}(?:no\.?\s*)?)(\d+)/gi, (all, a, n) => a + (+n + 1))), texts = [];
    recordTakes(changed, R.file, (at, key, text) => texts.push([key, text]));
    changed.outside = 'take 1 (rate 0.85, seed 1)';
    const caught = run(R, changed);
    const missed = texts.filter(([key, text]) => { const sc = TAKES.get(key + '\u0000' + text); return !sc || !sc.out.length || !sc.out.every((y) => caught.some((l) => l.endsWith(': ' + y))); });
    if (!texts.length || missed.length) bad(R.file + ': with each seed it gives made one more, ' + missed.length + ' of the ' + texts.length + ' texts that give a take are not said to be wrong' + missed.slice(0, 2).map(([k, t]) => ', ' + k + ' «' + t.slice(0, 70) + '…»').join(''));
    if (!caught.some((y) => / 1 of them outside its «voice» and «still_held» entries/.test(y))) bad(R.file + ': a take it gives outside its «voice» and «still_held» entries is not said');
    const strip = (t) => t.replace(/\s*\([^()]*\bseeds?\W{0,4}(?:no\.?\s*)?\d[^()]*\)/gi, '');
    const bare = copy(record), wantBare = [];
    list(bare.voice).forEach((v, i) => { if (v && typeof v.made === 'string') { v.made = strip(v.made); wantBare.push(R.file + ' voice[' + i + '] ' + v.key + ': its «made» gives no take in a form this check reads, and its clip is one take'); } });
    list(bare.still_held).forEach((x, i) => { if (x && x.best && !(Array.isArray(x.right) && x.right.length)) { x.best.made = strip(String(x.best.made || '')); wantBare.push(R.file + ' still_held[' + i + '] ' + x.key + ': its best take\'s «made» («' + x.best.made + '») names no take this check reads'); } });
    const caught2 = run(R, bare), missed2 = wantBare.filter((w) => caught2.indexOf(w) < 0);
    if (!wantBare.length || missed2.length) bad(R.file + ': with the takes taken out of each «made» and of each best that «right» does not hold, ' + missed2.length + ' of the ' + wantBare.length + ' are not said' + missed2.slice(0, 2).map((w) => ': ' + w).join(''));
    const moved = copy(record), wantMoved = [];
    list(moved.voice).forEach((v, i) => { const m = String(v && v.made || '');
      const to = m.replace(/(cut\.py [^.;]*? --take )(\d+)/g, (all, a, n) => a + (+n + 1)).replace(/(makes it again byte for byte \(take )(\d+)/g, (all, a, n) => a + (+n + 1));
      if (to !== m) { v.made = to; wantMoved.push(R.file + ' voice[' + i + '] ' + v.key + ': '); } });
    const caught3 = run(R, moved), missed3 = wantMoved.filter((w) => !caught3.some((l) => l.startsWith(w) && /cut\.py command|makes again no cut|takes\.py makes it again/.test(l)));
    if ((R.held && !wantMoved.length) || missed3.length) bad(R.file + ': with each command that makes an installed clip again made to make another take, ' + missed3.length + ' of the ' + wantMoved.length + ' are not said' + missed3.slice(0, 2).map((w) => ': ' + w).join(''));
    if (!R.held) return;
    const removed = copy(record), wantRemoved = [];
    list(removed.voice).forEach((v, i) => { const m = String(v && v.made || ''), to = m.replace(/ ?(?:cut\.py [^.;]*?|takes\.py) makes it again byte for byte(?: \(take \d+ of its schedule\))?/g, '');
      if (to !== m) { v.made = to; wantRemoved.push(R.file + ' voice[' + i + '] ' + v.key + ': its clip is '); } });
    const caught4 = run(R, removed), missed4 = wantRemoved.filter((w) => !caught4.some((l) => l.startsWith(w) && / and no cut\.py commands in its «made» make it again$| and its «made» does not say takes\.py makes it again$/.test(l)));
    if (!wantRemoved.length || missed4.length) bad(R.file + ': with each command that makes an installed clip again taken out, ' + missed4.length + ' of the ' + wantRemoved.length + ' are not said' + missed4.slice(0, 2).map((w) => ': ' + w).join(''));
  });
})();
console.log(files.length + ' records; ' + told.join(', '));
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

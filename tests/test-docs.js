/* The records in docs/ (the checks of the Guarani, of the MEC documents and of the voice), which the public site serves
   as they are. Every docs/*.json is JSON and names no local folder: no «/home/», «/tmp/», «/root/» or «scratchpad»
   (a checking run's own files are named by their file name, and said to be the checking run's scratch files, not
   kept). docs/g2-unit6-check.json's «voice» is the dated list of the voice clips made or replaced for 2.º grado's unit
   6 after its Guarani was settled, which «about» names: each entry has its date, its key, how the clip was made, what
   the recognizer heard in its MP3, its margins (the word as written over the word as it was heard wrong) and the clip
   it replaced; and it is the clip the app plays: the same MP3 (sha1 of its base64) in every sound file that has the key,
   and the app's entry for the key on the listening page (voces/clips.json), with the clip it replaced beside it as an
   alternate. A listener's mark is kept under an entry's id, and the marks decide what enters the app, so an id names
   one audio (tools/audio/review.py): no two entries share one; the app's entry for a recorded clip that replaced
   another has its audio's id (the CRC-32 of key, «#» and the start of its SHA-1), and the clip it replaced keeps the
   id it had (recorded with it), and so any mark made on it. A held clip that entered the app on a listener's «Suena
   bien» (mark: its id) replaced none, keeps its id, and its entry says when it was approved (tools/audio/recheck.py
   then does not make it again). Every clip installed for the unit so far has its entry (INSTALLED): its id is the
   app's entry's on the listening page, whose audio is the clip every sound file that has the key holds (SHA-1 of the
   base64), and each clip it replaced (before, and earlier ones) is named by its id: a page entry that holds that audio
   and says, word for word, that it was the app's take, by its age as the record gives it, not as the page lists it
   (review.py's words): one clip replaced, «la toma que la app tenía antes»; more, «earlier» the older ones, the oldest
   first, then «before», the n-th oldest «la primera toma que tuvo la app», «la segunda…», … «la décima», then «la toma
   11.ª que tuvo la app»; each after the entry's gloss (the record's «es»), and a take listed among the key's
   alternates that the app had (sa'yju's take 3, not a key#antes…) after its own words too. So undoing an install (the
   old clip back in the sound files and on the page, its entry gone from the record) fails here. Each entry whose clip
   is in the app by the rule (all but a clip a listener let in, whose entry says so) records, in «firm_heard», what each
   of the four small changes of tools/audio/takes.py (CHANGES) was heard as, and each must be the entry's word as the
   check reads letters (the puso written ', case folded, c as k, every mark but the nasal one dropped, as óga heard
   «oga»; no punctuation or spacing): a clip heard otherwise under one is not firm. Its «firm»
   says the same: it names each change, the form it quotes for each (the first after it, or, when there is none, the
   one it quotes before the first change: «heard «sa'yju» exactly with …») is the one «firm_heard» gives, and it quotes
   no form but the word and the entry's rivals (its margins' and «pre»'s). And the page says after the clip's gloss what
   the record's «page_note» says, word for word (merge_review.py --note: «toma nueva», a cut «recortada de la frase
   «…»», the phrase its «made» says it is cut from, «(la de antes está debajo)» for one clip replaced, «(las de antes
   están debajo)» for more); a clip a listener let in has its gloss alone. The margins an entry's prose gives in the
   forms below are its data's: «the largest smallest margin (+X)» in «made», the least of its «margins» and «pre»; in
   «found» (the clip it replaced), «over «rival» +X» or «beat «rival» by +X», that rival's margin in «before», and «its
   smallest margin +X», the least of those. The counts in the entries' «role» are held by tests/test-roles.js. Fails
   (exit code 1) on any problem. */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const crypto = require('crypto');
const zlib = require('zlib');
const problems = [];
const bad = (what) => { if (problems.length < 200) problems.push(what); };

/* ---------- no local folder in any record ---------- */
const LOCAL = /\/home\/|\/tmp\/|\/root\/|scratchpad/g;
const files = fs.readdirSync('docs').filter((f) => /\.json$/.test(f)).sort();
for (const f of files) {
  const text = fs.readFileSync('docs/' + f, 'utf8');
  try { JSON.parse(text); } catch (e) { bad('docs/' + f + ' is not JSON: ' + e.message); continue; }
  const found = {};
  for (const m of text.matchAll(LOCAL)) found[m[0]] = (found[m[0]] || 0) + 1;
  const what = Object.keys(found);
  if (what.length) bad('docs/' + f + ' names a local folder: ' + what.map((w) => '«' + w + '» ' + found[w] + '×').join(', '));
}

/* ---------- unit 6's voice: the record, the sound files and the listening page agree ---------- */
const LINE = /^ {2}c\[("(?:[^"\\]|\\.)*")\] = \{ b: "([^"]*)", ms: (\d+), kind: "(\w+)" \};$/gm;
const sounds = {};
for (const f of fs.readdirSync('project').filter((n) => /^tp-sound-.+\.js$/.test(n)).sort()) {
  sounds[f] = {};
  for (const m of fs.readFileSync('project/' + f, 'utf8').matchAll(LINE)) sounds[f][JSON.parse(m[1])] = { b: m[2], ms: +m[3] };
}
const sha = (b64) => crypto.createHash('sha1').update(b64).digest('hex');
/* the listening page's ids (tools/audio/review.py): a key's first clip, the CRC-32 of its key; a clip that replaced
   another, the CRC-32 of key, «#» and the start of its audio's SHA-1 */
const crc = (s) => 'c' + (zlib.crc32(Buffer.from(s, 'utf8')) >>> 0).toString(16).padStart(8, '0');
const audioId = (key, b64) => crc(key + '#' + sha(b64).slice(0, 10));
const page = JSON.parse(fs.readFileSync('voces/clips.json', 'utf8'));
/* the clips made or replaced for unit 6 after its Guarani was settled, and the one a listener let in: each is recorded */
const INSTALLED = ["w:sa'yju", 'w:apyka', 'w:avati', 'w:jajotopáta', "w:ka'i", 'w:che tĩ', 'w:oĩ peteĩ ype', 'w:mbarakaja', 'w:mbyja', 'w:nambi', 'w:ryguasu'];
/* what the listening page says, after its gloss, of a clip the app had before (tools/audio/review.py's WAS and
   app_take): of one, the words for one; of more, the n-th oldest by its age */
const ORDINALS = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima'];
const byAge = (n, of) => of === 1 ? 'la toma que la app tenía antes'
  : n <= ORDINALS.length ? 'la ' + ORDINALS[n - 1] + ' toma que tuvo la app' : 'la toma ' + n + '.ª que tuvo la app';
/* the four small changes, as tools/audio/takes.py names them (CHANGES), and the ways the record's «firm» says each */
const changesSrc = /^CHANGES = \(([^)]*)\)/m.exec(fs.readFileSync('tools/audio/takes.py', 'utf8'));
const CHANGES = changesSrc ? JSON.parse('[' + changesSrc[1].replace(/'/g, '"') + ']') : [];
if (CHANGES.length !== 4) bad('tools/audio/takes.py: its four small changes (CHANGES) could not be read');
const SAID = { '30 ms more silence before': /30 ms more silence before/g, 'peak 0.7': /peak 0\.7/g,
  'MP3 encoded twice': /encoded (?:twice|a second time)/g, 'MP3 at 64 kbps': /64 kbps/g };
CHANGES.forEach((c) => { if (!SAID[c]) bad('tools/audio/takes.py names a change this test does not know: ' + c); });
/* a transcript as the check reads its letters (tools/audio/make_sound.py's words()), for «heard as the word»: the puso
   written ', case folded, c read as k (not in ch), every mark but the nasal one dropped (the acute: óga is heard «oga»),
   no punctuation and no spacing */
const fold = (t) => String(t).normalize('NFC').replace(/[ʼ’‘]/g, "'").toLowerCase().normalize('NFD').replace(/c(?!h)/g, 'k')
  .replace(/[̀-ͯ]/g, (m) => (m === '̃' ? m : '')).replace(/[^a-z'̃ñ]/g, '').normalize('NFC');
const pageIds = {};
page.forEach((c) => { pageIds[c.id] = (pageIds[c.id] || 0) + 1; });
Object.keys(pageIds).filter((id) => pageIds[id] > 1).forEach((id) => bad('voces/clips.json: ' + pageIds[id] + ' entries share the id ' + id + ' (a mark under it would stand for each)'));
const record = JSON.parse(fs.readFileSync('docs/g2-unit6-check.json', 'utf8'));
const voice = record.voice;
if (!Array.isArray(voice) || !voice.length) bad('docs/g2-unit6-check.json has no «voice» list');
else {
  if (!/«voice»/.test(record.about || '')) bad('docs/g2-unit6-check.json: «about» does not name «voice»');
  const seen = {};
  voice.forEach((v, i) => {
    const at = 'voice[' + i + '] ' + (v && v.key);
    if (!v || typeof v !== 'object') { bad('voice[' + i + '] is not an entry'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date || '')) bad(at + ': no date (YYYY-MM-DD)');
    ['key', 'made', 'heard', 'sha1'].forEach((k) => { if (typeof v[k] !== 'string' || !v[k]) bad(at + ': no «' + k + '»'); });
    if (!v.margins || typeof v.margins !== 'object' || !Object.keys(v.margins).length ||
        Object.keys(v.margins).some((k) => typeof v.margins[k] !== 'number')) bad(at + ': no margins (numbers)');
    /* the margins its prose gives are its own: «the largest smallest margin (+X)» in «made» is the least of its
       «margins» and «pre»; in «found» (the clip it replaced), «over «rival» +X» or «beat «rival» by +X» is that rival's
       margin in «before», and «its smallest margin +X» the least of those. A figure is digits with at most one point
       (a full stop after it is not part of it), and one that is not a number fails. (The margins themselves are the
       recognizer's: takes.py --installed measures them again.) */
    const num = (t) => +String(t).replace('\u2212', '-');
    const near = (a, b) => Math.abs(a - b) <= 0.005;
    const least = Math.min(...Object.values(v.margins || {}), ...Object.values(v.pre || {}));
    for (const m of String(v.made || '').matchAll(/largest smallest margin \(([+\u2212-]\d+(?:\.\d+)?)\)/g))
      if (!near(num(m[1]), least)) bad(at + ': its «made» gives the largest smallest margin as ' + m[1] + ', its «margins» and «pre» ' + least.toFixed(2));
    const was = (v.before && v.before.margins) || {};
    for (const m of String(v.found || '').matchAll(/(?:over|beat) «([^»]+)» (?:by (?:only )?)?([+\u2212-]\d+(?:\.\d+)?)/g))
      if (typeof was[m[1]] !== 'number' || !near(num(m[2]), was[m[1]])) bad(at + ': its «found» gives ' + m[2] + ' over «' + m[1] + '», its «before» ' + (typeof was[m[1]] === 'number' ? was[m[1]].toFixed(2) : 'no margin over it'));
    for (const m of String(v.found || '').matchAll(/its smallest margin ([+\u2212-]\d+(?:\.\d+)?)/g))
      if (!Object.keys(was).length || !near(num(m[1]), Math.min(...Object.values(was)))) bad(at + ': its «found» gives its smallest margin as ' + m[1] + ', its «before» ' + (Object.keys(was).length ? Math.min(...Object.values(was)).toFixed(2) : 'no margins'));
    /* the clip it replaced, or, for a held clip a listener let into the app, the mark that did */
    const marked = v.before === null && v.mark && v.mark.verdict === 'ok' && typeof v.mark.id === 'string';
    if (!marked && (!v.before || typeof v.before.heard !== 'string' || typeof v.before.sha1 !== 'string' || typeof v.before.page !== 'string' ||
        typeof v.before.id !== 'string')) {
      bad(at + ': no «before» (the clip it replaced: heard, sha1, its key and id on the listening page)');
    }
    if (typeof v.id !== 'string' || !v.id) bad(at + ': no «id» (its entry\'s id on the listening page)');
    if (seen[v.key]) bad(at + ': the key is recorded twice');
    seen[v.key] = 1;
    /* the clip the app plays: in every sound file that has the key, and the same in each */
    const holders = Object.keys(sounds).filter((f) => sounds[f][v.key]);
    if (!holders.length) bad(at + ': no sound file has the key');
    if (JSON.stringify(holders) !== JSON.stringify((v.files || []).slice().sort())) bad(at + ': files ' + JSON.stringify(v.files) + ', the sound files that have the key: ' + JSON.stringify(holders));
    holders.forEach((f) => { if (!sha(sounds[f][v.key].b).startsWith(v.sha1)) bad(at + ': ' + f + ' holds another clip (sha1 ' + sha(sounds[f][v.key].b).slice(0, 10) + ', recorded ' + v.sha1 + ')'); });
    if (v.before && v.before.sha1 && holders.some((f) => sha(sounds[f][v.key].b).startsWith(v.before.sha1))) bad(at + ': a sound file still holds the clip it replaced');
    /* the listening page: the app's entry is that clip, the one it replaced an alternate beside it */
    const app = page.filter((c) => c.key === v.key);
    if (app.length !== 1 || app[0].status !== 'app' || !sha(app[0].b64).startsWith(v.sha1)) bad(at + ': the listening page\'s entry for the key is not this clip, in the app');
    else {
      /* the app's entry is the clip every sound file that has the key holds */
      holders.forEach((f) => { if (sha(sounds[f][v.key].b) !== sha(app[0].b64)) bad(at + ': ' + f + ' holds other audio than the listening page\'s entry for the key (' + app[0].id + ')'); });
      if (app[0].heard !== v.heard) bad(at + ': the listening page says it is heard «' + app[0].heard + '», the record «' + v.heard + '»');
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
    /* each clip it replaced, by its id: an entry of the page with that audio, which says, word for word, that the app
       had it, by its age as the record gives it («earlier», the oldest first, then «before») */
    const replaced = (Array.isArray(v.earlier) ? v.earlier.map((b, j) => [b, 'earlier[' + j + ']']) : []).concat(v.before ? [[v.before, 'before']] : []);
    const gloss = String(v.es || '');
    replaced.forEach(([b, which], n) => {
      if (!b || typeof b.id !== 'string' || typeof b.sha1 !== 'string') { bad(at + ': ' + which + ' has no id and sha1'); return; }
      const e = page.filter((c) => c.id === b.id);
      if (e.length !== 1) { bad(at + ': ' + which + ': no entry of the listening page has the id ' + b.id + ' (the clip it replaced, under which its marks are)'); return; }
      if (!sha(e[0].b64).startsWith(b.sha1)) bad(at + ': ' + which + ': the entry ' + b.id + ' (' + e[0].key + ') holds other audio (sha1 ' + sha(e[0].b64).slice(0, 10) + ', recorded ' + b.sha1 + ')');
      if (e[0].status !== 'alt' || e[0].key.split('#')[0] !== v.key) bad(at + ': ' + which + ': the entry ' + b.id + ' is ' + e[0].key + ' (' + e[0].status + '), not an alternate of ' + v.key);
      if (b.page && e[0].key !== b.page) bad(at + ': ' + which + ': the entry ' + b.id + ' is ' + e[0].key + ', the record says ' + b.page);
      const words = byAge(n + 1, replaced.length), es = String(e[0].es || '');
      const age = replaced.length === 1 ? 'the one clip the app had before' : 'by age clip ' + (n + 1) + ' of the ' + replaced.length + ' the app had, the oldest first';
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
      CHANGES.forEach((c) => { if (fold(fh[c]) !== fold(v.word)) bad(at + ': with «' + c + '» it was heard «' + fh[c] + '», not «' + v.word + '»: it is not firm'); });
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
      const rivals = new Set(Object.keys(v.margins || {}).concat(Object.keys(v.pre || {})).map(fold));
      quotes.forEach(([, q]) => { if (fold(q) !== fold(v.word) && !rivals.has(fold(q))) bad(at + ': its «firm» quotes «' + q + '», neither its word nor one of its rivals'); });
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
      const one = /\(la de antes está debajo\)/.test(v.page_note), more = /\(las de antes están debajo\)/.test(v.page_note);
      if ((one && replaced.length !== 1) || (more && replaced.length < 2)) bad(at + ': its page note says «' + (one ? 'la de antes' : 'las de antes') + '», and it replaced ' + replaced.length);
    }
  });
  INSTALLED.forEach((k) => { if (!seen[k]) bad('«voice» does not record ' + k + ', a clip installed for the unit'); });
}

console.log(files.length + ' records; ' + (Array.isArray(voice) ? voice.length : 0) + ' voice entries in docs/g2-unit6-check.json');
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

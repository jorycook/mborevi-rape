/* The records in docs/ (the checks of the Guarani, of the MEC documents and of the voice), which the public site serves
   as they are. Every docs/*.json is JSON and names no local folder: no «/home/», «/tmp/», «/root/» or «scratchpad»
   (a checking run's own files are named by their file name, and said to be the checking run's scratch files, not
   kept). docs/g2-unit6-check.json's «voice» is the dated list of the voice clips made or replaced for 2.º grado's unit
   6 after its Guarani was settled, which «about» names: each entry has its date, its key, how the clip was made, what
   the recognizer heard in its MP3, its margins (the word as written over the word as it was heard wrong) and the clip
   it replaced; and it is the clip the app plays: the same MP3 (sha1 of its base64) in every sound file that has the key,
   and the app's entry for the key on the listening page (voces/clips.json), with the clip it replaced beside it as an
   alternate. Fails (exit code 1) on any problem. */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const crypto = require('crypto');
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
const page = JSON.parse(fs.readFileSync('voces/clips.json', 'utf8'));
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
    if (!v.before || typeof v.before.heard !== 'string' || typeof v.before.sha1 !== 'string' || typeof v.before.page !== 'string') {
      bad(at + ': no «before» (the clip it replaced: heard, sha1, its key on the listening page)');
    }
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
    else if (app[0].heard !== v.heard) bad(at + ': the listening page says it is heard «' + app[0].heard + '», the record «' + v.heard + '»');
    if (v.before && v.before.page) {
      const old = page.filter((c) => c.key === v.before.page);
      if (old.length !== 1 || old[0].status !== 'alt' || !sha(old[0].b64).startsWith(v.before.sha1)) bad(at + ': the clip it replaced is not on the listening page as an alternate (' + v.before.page + ')');
      else if (page.indexOf(old[0]) < page.indexOf(app[0])) bad(at + ': the alternate comes before the app\'s clip on the listening page');
    }
  });
  if (!seen["w:sa'yju"]) bad("«voice» does not record sa'yju's clip, cut from a phrase");
}

console.log(files.length + ' records; ' + (Array.isArray(voice) ? voice.length : 0) + ' voice entries in docs/g2-unit6-check.json');
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

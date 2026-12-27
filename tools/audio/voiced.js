// Writes the index of every voice clip the project has (window.__tpVoiced in project/tp-sound.js) from the sound files
// themselves (project/tp-sound-*.js), so that a screen knows which words can be heard before their grade's file has
// arrived: the listening games ask only words that have a voice. It also writes the list of those files (the player
// asks for none that is not in window.__tpSoundFiles: a grade left out would be silent), and each sound file's version
// (window.__tpSoundHashes: the start of the SHA-1 of its text), which the public site puts in the file's address
// (tp-sound-g1.js?v=…), so that a copy the browser keeps never lags behind this index. install.py and merge_clips.py
// run it after writing the clip files; tests/test-engine.js fails when the index or the versions and the files differ.
// project/tp-sound.js has a version of its own, in index.html, which is then written too (tools/files.js).
// Usage: node tools/audio/voiced.js [--check]
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const PROJECT = path.resolve(__dirname, '..', '..', 'project');
const FILES = fs.readdirSync(PROJECT).filter((n) => /^tp-sound-.+\.js$/.test(n)).sort();
function keys() {
  const out = {};
  for (const f of FILES) {
    const src = fs.readFileSync(path.join(PROJECT, f), 'utf8');
    for (const m of src.matchAll(/^\s*c\[("(?:[^"\\]|\\.)*")\]\s*=\s*\{/gm)) out[JSON.parse(m[1])] = 1;
  }
  return Object.keys(out).sort().reduce((o, k) => { o[k] = 1; return o; }, {});
}
function hashes() {
  const out = {};
  /* (each as Git keeps it, with LF at the ends of its lines, as tools/files.js takes the others) */
  for (const f of FILES) out[f] = crypto.createHash('sha1').update(fs.readFileSync(path.join(PROJECT, f), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 10);
  return out;
}
const LINE = (k) => 'window.__tpVoiced = window.__tpVoiced || ' + JSON.stringify(k) + ';';
const HASH_LINE = (h) => 'window.__tpSoundHashes = window.__tpSoundHashes || ' + JSON.stringify(h) + ';';
/* (in the order of their names: the grades' first, then Mborevi'i's own lines, tp-sound-ui.js) */
const LIST_LINE = (l) => 'window.__tpSoundFiles = window.__tpSoundFiles || ' +
  JSON.stringify(l).replace(/,/g, ', ') + ';';
const file = path.join(PROJECT, 'tp-sound.js');
const src = fs.readFileSync(file, 'utf8');
const line = LINE(keys());
const hashLine = HASH_LINE(hashes());
const listLine = LIST_LINE(FILES);
const list = /^window\.__tpSoundFiles = .*$/m.exec(src);
if (process.argv.includes('--check')) {
  if (!list || list[0] !== listLine) {
    console.error('window.__tpSoundFiles in project/tp-sound.js is not the list of the sound files there are, and a ' +
      'grade whose file is not in it says nothing in all its nights: run node tools/audio/voiced.js');
    process.exit(1);
  }
  const m = /^window\.__tpVoiced = .*$/m.exec(src);
  if (!m || m[0] !== line) { console.error('window.__tpVoiced in project/tp-sound.js is not the index of the sound files: run node tools/audio/voiced.js'); process.exit(1); }
  const h = /^window\.__tpSoundHashes = .*$/m.exec(src);
  if (!h || h[0] !== hashLine) { console.error('window.__tpSoundHashes in project/tp-sound.js are not the versions of the sound files: run node tools/audio/voiced.js'); process.exit(1); }
  console.log('the list of the sound files, the voice index and the versions match the sound files');
} else {
  if (!list) throw new Error('no window.__tpSoundFiles line to write the list of the sound files in');
  let out;
  if (/^window\.__tpVoiced = .*$/m.test(src)) out = src.replace(/^window\.__tpVoiced = .*$/m, () => line);
  else out = src.replace(/^(window\.__tpSoundVoices = .*)$/m, (all) => all + '\n' + line);
  if (out === src && !src.includes(line)) throw new Error('no window.__tpSoundVoices line to put the index after');
  out = out.replace(list[0], () => listLine);
  if (/^window\.__tpSoundHashes = .*$/m.test(out)) out = out.replace(/^window\.__tpSoundHashes = .*$/m, () => hashLine);
  else out = out.replace(/^(window\.__tpVoiced = .*)$/m, (all) => all + '\n' + hashLine);
  fs.writeFileSync(file, out);
  console.log('wrote the index of ' + Object.keys(keys()).length + ' clips and the versions of ' + FILES.length + ' sound files into project/tp-sound.js');
  /* (a project of a test's own has no page) */
  if (fs.existsSync(path.join(PROJECT, '..', 'index.html'))) console.log('wrote the versions of ' + require('../files.js').write() + ' files into index.html');
}

/* What a phone goes by to keep a file, and not ask the site for it again:
   - the list of the files the app is made of, in index.html (window.__tpFiles), each with its version. A phone that has
     the version listed is not sent the file: one that changed, and whose line did not, would reach no phone that knows
     the site (sw.js finds most such files out by their size, a visit later, but not all). node tools/files.js writes
     the list: run it after any change to a board, a script of the boards, the runtime or the list of the letters;
   - the names of the files that never change under them: React (runtime/vendor/*.js) and the letters
     (runtime/fonts/*.woff2). A phone that has one never asks for it again (sw.js, SAME): were one of them changed under
     the name it has, every phone that knows the site would keep the old one for good. So each is held here to what it
     was when its name was first used. A new version of one takes a new name (docs/offline.md), which index.html and two
     more files (React) or runtime/fonts/fonts.css (the letters) then ask for. A name stays in this list after its file
     has gone, for some phone may still have what it was.
   Usage: node tests/test-files.js (exit code 1 on any problem) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
process.chdir(path.join(__dirname, '..'));
const problems = [], bad = (what) => problems.push(what);
/* each file's SHA-1. Lines are only ever added to it, for new names */
const FIXED = {
  'runtime/vendor/react.production.min.js': 'aa77ae4c49f525bc21de1d04f08a5d73962c7cce',
  'runtime/vendor/react-dom.production.min.js': 'feb8ddc9d0566a4fa0971a6e1138658618cdacfe',
  'runtime/fonts/andika-latin-400-normal.woff2': 'e4fe2ae5f9e2c37ecff5b623a8c2d71b395332e6',
  'runtime/fonts/andika-latin-700-normal.woff2': 'caccb8d9ad47e5c132867bd0d9a38615a029d0d8',
  'runtime/fonts/andika-latin-ext-400-normal.woff2': '2607e0a35d49afa77ec1509bd5e41b6cb146cc7d',
  'runtime/fonts/andika-latin-ext-700-normal.woff2': '92800f890e1684516166837ea9cd810f832b6cdb',
  'runtime/fonts/andika-vietnamese-400-normal.woff2': '1ca284c2141cfb95758a272b959358e2dafc6b92',
  'runtime/fonts/andika-vietnamese-700-normal.woff2': '537311871c7ebeaf84a41f3a214eb27de7f87fbb',
  'runtime/fonts/baloo-2-latin-600-normal.woff2': '0bc5672ad8e0998b63a24be56489843101bea52d',
  'runtime/fonts/baloo-2-latin-700-normal.woff2': 'cbf228c33985816aad31f2f2edf5d50141d00b5f',
  'runtime/fonts/baloo-2-latin-800-normal.woff2': '694f2e10bbbe2b0d83b8e2e2649c0dcaf6f35220',
  'runtime/fonts/baloo-2-latin-ext-600-normal.woff2': '5c55d34990df1bfee356156f60b5dda52da496d6',
  'runtime/fonts/baloo-2-latin-ext-700-normal.woff2': '4b40202470475b2b08d931992a7cdc9cd7e62f5e',
  'runtime/fonts/baloo-2-latin-ext-800-normal.woff2': '614910b6a6dc7db0f0cdd26b55e12b7084f77308',
  'runtime/fonts/baloo-2-vietnamese-600-normal.woff2': '143a57af427fb322e6de4fe055988fe9f9a1d1c0',
  'runtime/fonts/baloo-2-vietnamese-700-normal.woff2': '0318a1356eeceb5920d728a47c5de6a95bef046a',
  'runtime/fonts/baloo-2-vietnamese-800-normal.woff2': '297468ed65a3bebf4ed09d1982e007bdb3d27e88',
  'runtime/fonts/nunito-600-normal.woff2': 'f1fff0dc0982f07106408ac509ab10f044a15d50',
  'runtime/fonts/nunito-700-normal.woff2': '1ad5cf2c25a0b2164eebd1df872317bab6516514',
  'runtime/fonts/nunito-800-normal.woff2': '57cde1383f566fb7160ea90f1ab1f189a1fd1a50'
};
/* (a script as Git keeps it, with LF at the ends of its lines, whatever this computer has written there) */
const sha = (file) => crypto.createHash('sha1').update(/\.(js|css|html)$/.test(file) ? fs.readFileSync(file, 'latin1').replace(/\r\n/g, '\n') : fs.readFileSync(file), 'latin1').digest('hex');
/* which files those are is what the worker says (SAME, sw.js), asked of every file the site has */
const same = /\nvar SAME = \/(.*)\/, /.exec(fs.readFileSync('sw.js', 'utf8'));
if (!same) bad('sw.js has no SAME: the files that its copies answer for by name alone');
const byName = (f) => !!same && new RegExp(same[1]).test('/' + f);
const under = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? under(dir + '/' + e.name) : [dir + '/' + e.name]));
const there = ['runtime', 'project', 'site', 'voces'].flatMap(under).filter(byName);
there.forEach((f) => {
  const is = sha(f);
  if (!FIXED[f]) bad(f + ' has a name that phones will keep it under for good. If it is as it should be, add to this list: \'' + f + '\': \'' + is + '\'');
  else if (FIXED[f] !== is) bad(f + ' has changed under its name: a phone that knows the site keeps the one it has. Give the new one a new name (docs/offline.md)');
});
Object.keys(FIXED).filter((f) => !byName(f)).forEach((f) => bad(f + ' is in this list, but sw.js (SAME) asks for it as for any other file'));
/* …and they are asked for by names that are there: the letters in fonts.css; React's two files in index.html, three
   times (its two <script> tags; where it takes hold of their copies before anything else; and where it asks for them once
   more), in the page of one board alone and in the tool that draws the share picture. One of those left with the name of
   before would break where nobody looks: the first where a visit broke off, the last on another computer */
const said = (file, re) => (fs.readFileSync(file, 'utf8').match(re) || []).map((name) => [file, name]);
const letters = said('runtime/fonts/fonts.css', /[\w.-]+\.woff2\b/g).map(([file, name]) => [file, 'runtime/fonts/' + name]);
const react = ['index.html', 'runtime/board.html', 'tools/render/site-images.js'].flatMap((file) => said(file, /\bvendor\/[\w.-]+\.js\b/g)).map(([file, name]) => [file, 'runtime/' + name]);
letters.concat(react).filter(([, f]) => !there.includes(f)).forEach(([file, f]) => bad(file + ' asks for ' + f + ', which is not one of them'));
if (new Set(react.map(([, f]) => f)).size !== 2 || react.length < 10) bad('React is two files, each asked for by one name in five places. It is asked for as ' + [...new Set(react.map((x) => x[1] + ' (' + x[0] + ')'))].join(', '));
if (there.length < 10 || letters.length < 10) bad('only ' + there.length + ' such files were found, and ' + letters.length + ' letters asked for');

/* the list of the app's files */
const LIST = require('../tools/files.js');
const page = fs.readFileSync('index.html', 'utf8'), versions = LIST.listed(page), list = Object.keys(versions);
const off = LIST.wrong(page);
if (off.length) bad('The list of files in index.html (window.__tpFiles) is not right: ' + off.join('; ') + '. Run node tools/files.js');
list.filter(byName).forEach((f) => bad(f + ' is in the list of files, and never changes under its name'));
/* What the tool does not see it says nothing of: so the files are looked for here without it, by their names. They are
   the boards that the page asks for, and every file of project/ and runtime/ that the page or one of those boards names,
   in whatever way. Each is in the list, with what its version is; but not a voice, whose version project/tp-sound.js has
   (tools/audio/voiced.js), nor those above */
const boards = ((/var BOARDS = \[([^\]]*)\]/.exec(page) || ['', ''])[1].match(/\w+/g) || []).map((name) => 'project/' + name + '.dc.html');
const named = new Map(boards.map((b) => [b, 'index.html']));
[['index.html', ''], ['index.html', 'project'], ...boards.map((b) => [b, 'project'])].forEach(([file, dir]) => said(file, /[\w./-]+\.(?:js|css|woff2|dc\.html)\b/g).forEach(([, name]) => {
  const f = path.posix.join(dir, name);
  if (/^(project|runtime)\//.test(f) && fs.existsSync(f) && !named.has(f)) named.set(f, file);
}));
named.forEach((file, f) => { if (!versions[f] && !there.includes(f) && !/^project\/tp-sound-\w+\.js$/.test(f)) bad(file + ' names ' + f + ', which is not in the list of files (window.__tpFiles), and tools/files.js does not say so'); });
if (!off.length) list.filter((f) => fs.existsSync(f) && versions[f] !== sha(f).slice(0, 10)).forEach((f) => bad('the list has ' + versions[f] + ' for the version of ' + f + ', whose SHA-1 begins with ' + sha(f).slice(0, 10) + ', and tools/files.js does not say so'));
if (boards.length < 20 || named.size < 30) bad('only ' + boards.length + ' boards were found, and ' + named.size + ' files named');
/* …and it is the same on every computer */
if (!/^\* text=auto eol=lf$/m.test(fs.readFileSync('.gitattributes', 'utf8'))) bad('.gitattributes does not say that every text file has LF at the ends of its lines: where Git writes those of Windows, every file here would be another one');
/* the runtime works out what version a file is from its text: so the text must give the file's own bytes again */
list.filter((f) => fs.existsSync(f)).forEach((f) => {
  const body = fs.readFileSync(f), text = body.toString('utf8');
  if (text[0] === '\uFEFF' || !Buffer.from(text, 'utf8').equals(body)) bad(f + ' is not plain UTF-8 text (no byte order mark at its start): the runtime could not tell its version');
});
/* what the page asks for by its version is in it */
[...page.matchAll(/\bversioned\('([^']+)'\)/g)].map((m) => m[1]).filter((f) => !list.includes(f)).forEach((f) => bad('index.html asks for ' + f + ' by its version, and the list has none'));
/* the tool sees what is wrong, and puts right that alone */
{
  const MEET = 'project/Meet.dc.html', now = LIST.renewed(page), read = (f) => (f === MEET ? Buffer.from(fs.readFileSync(f, 'utf8') + '<!-- more -->') : fs.readFileSync(f)), other = LIST.renewed(now, read);
  const windows = (f) => Buffer.from(fs.readFileSync(f, 'latin1').replace(/\r?\n/g, '\r\n'), 'latin1');
  const says = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad('tools/files.js, ' + what + ': ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };
  says('of the list as it writes it', LIST.wrong(now), []);
  says('of the same files with the line ends of Windows', LIST.wrong(now, windows), []);
  says('of a script that a board lists in another way', ['<script defer src="./tp-new.js"></script>', '<script src="tp-new.js"></script>', "<script type='text/javascript' src='./tp-new.js'></script>", '<script src=tp-new.js></script>'].map((tag) => LIST.files(now, (f) => (f === MEET ? tag : f === 'project/tp-new.js' ? 'new' : fs.readFileSync(f))).includes('project/tp-new.js')), [true, true, true, true]);
  says('of a board that changed', LIST.wrong(now, read), [MEET + ' has changed']);
  says('once written again', [LIST.wrong(other, read), other.length === now.length, other.split('\n').filter((l, i) => l !== now.split('\n')[i]).length], [[], true, 1]);
  says('of a list with a file less and one more', LIST.wrong(now.replace("'" + MEET + "'", "'project/Old.dc.html'")), [MEET + ' is not in it', 'project/Old.dc.html is none of them']);
  let none = ''; try { LIST.renewed(page.replace('window.__tpFiles = {', 'window.__tpFiles = null; ({')); } catch (e) { none = e.message; }
  says('of a page without a list', none, 'index.html has no list of files (window.__tpFiles)');
}
console.log(problems.length ? problems.join('\n') : 'The app\'s files: ' + list.length + ' in the list, each with the version it has; ' + there.length + ' that never change under their name, each what it was; no problems');
process.exit(problems.length ? 1 : 0);

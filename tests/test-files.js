/* The files that never change under their name: React (runtime/vendor/*.js) and the letters (runtime/fonts/*.woff2). A
   phone that has one never asks the site for it again (sw.js, SAME): were one of them changed under the name it has,
   every phone that knows the site would keep the old one for good. So each is held here to what it was when its name
   was first used. A new version of one takes a new name (docs/offline.md), which index.html (React) or
   runtime/fonts/fonts.css (the letters) then asks for. A name stays in this list after its file has gone, for some
   phone may still have what it was. Usage: node tests/test-files.js (exit code 1 on any problem) */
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
const sha = (file) => crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');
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
/* …and they are asked for by names that are there */
const asked = [...fs.readFileSync('runtime/fonts/fonts.css', 'utf8').matchAll(/url\(\.\/([^)]+)\)/g)].map((m) => 'runtime/fonts/' + m[1])
  .concat([...fs.readFileSync('index.html', 'utf8').matchAll(/<script defer src="([^"]+)"/g)].map((m) => m[1]));
asked.filter((f) => !there.includes(f)).forEach((f) => bad('fonts.css or index.html asks for ' + f + ', which is not one of them'));
if (there.length < 10 || asked.length < 10) bad('only ' + there.length + ' such files were found, and ' + asked.length + ' asked for');
console.log(problems.length ? problems.join('\n') : 'The files that never change under their name: ' + there.length + ', each what it was; no problems');
process.exit(problems.length ? 1 : 0);

// Writes the list of the files the app is made of, each with its version (the first ten signs of its SHA-1), into
// index.html (window.__tpFiles): every board (BOARDS, there too) and the scripts the boards list, the runtime
// (runtime/dc.js) and the list of the letters (runtime/fonts/fonts.css). The page and the runtime ask for each file
// with its version in the address, and a phone that has that version is not sent it again (docs/offline.md): so run
// this after any change to one of them, and after a merge, before the commit. voiced.js and pics.js, which write two of
// them, run it themselves. tests/test-files.js fails when the list and the files differ.
// Usage: node tools/files.js [--check]
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const PAGE = path.join(ROOT, 'index.html');
const LIST = /window\.__tpFiles = \{([^}]*)\};/;
const own = (file) => fs.readFileSync(path.join(ROOT, file));
/* (of the file as Git keeps it and the site serves it, with LF at the ends of its lines (.gitattributes): a computer or
   an editor that writes those of Windows changes the file on its own disk alone) */
const version = (body) => crypto.createHash('sha1').update(Buffer.from(body).toString('latin1').replace(/\r\n/g, '\n'), 'latin1').digest('hex').slice(0, 10);
/* the files, by the page's own list of boards; read(file): what is in one (the repository's own, unless told) */
function files(page, read) {
  const boards = [...(/var BOARDS = \[([\s\S]*?)\]/.exec(page) || ['', ''])[1].matchAll(/'([^']+)'/g)].map((m) => 'project/' + m[1] + '.dc.html');
  if (!boards.length) throw new Error('index.html has no list of its boards (BOARDS)');
  const scripts = boards.flatMap((b) => [...String((read || own)(b)).matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']?(?:\.\/)?([\w.-]+\.js)\b/g)].map((m) => 'project/' + m[1]));
  return [...new Set(boards.concat(scripts, 'runtime/dc.js', 'runtime/fonts/fonts.css'))].filter((f) => f !== 'project/support.js').sort();
}
/* the page with its list as the files are */
function renewed(page, read) {
  if (!LIST.test(page)) throw new Error('index.html has no list of files (window.__tpFiles)');
  const lines = files(page, read).map((f) => "    '" + f + "': '" + version((read || own)(f)) + "'");
  return page.replace(LIST, () => 'window.__tpFiles = {\n' + lines.join(',\n') + '\n  };');
}
/* the list a page has, and what is wrong with it: a line for each file it has not, has with another version, or should
   not have */
const listed = (page) => Object.fromEntries([...(LIST.exec(page) || ['', ''])[1].matchAll(/'([^']+)': '([^']+)'/g)].map((m) => [m[1], m[2]]));
function wrong(page, read) {
  const is = listed(page), should = listed(renewed(page, read));
  return Object.keys(should).filter((f) => is[f] !== should[f]).map((f) => f + (is[f] ? ' has changed' : ' is not in it'))
    .concat(Object.keys(is).filter((f) => !should[f]).map((f) => f + ' is none of them'));
}
function write() {
  const was = fs.readFileSync(PAGE, 'utf8'), now = renewed(was);
  if (now !== was) fs.writeFileSync(PAGE, now);
  return Object.keys(listed(now)).length;
}
module.exports = { files, listed, renewed, wrong, write };
if (require.main === module) {
  if (process.argv.includes('--check')) {
    const bad = wrong(fs.readFileSync(PAGE, 'utf8'));
    if (bad.length) { console.error('The list of files in index.html (window.__tpFiles) is not right: ' + bad.join('; ') + '. Run node tools/files.js'); process.exit(1); }
    console.log('the list in index.html has every file of the app, each with its version');
  } else console.log('wrote the versions of ' + write() + ' files into index.html');
}

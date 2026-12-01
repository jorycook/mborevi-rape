process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
/* The site's start page (index.html) asks for every board the app shows at once, as soon as the runtime runs, from a
   list of its own (BOARDS). That list must be the boards App.dc.html imports, directly or through another board: one
   left out would come one wave later, and one too many would be a request for nothing. Usage: node tests/test-boards.js */
const fs = require('fs');
const problems = [];
const page = fs.readFileSync('index.html', 'utf8');
const m = /var BOARDS = \[([^\]]*)\];/.exec(page);
if (!m) problems.push('index.html has no BOARDS list');
const listed = m ? [...m[1].matchAll(/'([A-Za-z0-9_]+)'/g)].map((x) => x[1]) : [];
/* the boards App shows, and the boards those show, and so on */
const importsOf = (name) => {
  const file = 'project/' + name + '.dc.html';
  if (!fs.existsSync(file)) { problems.push(file + ' is imported but missing'); return []; }
  return [...new Set([...fs.readFileSync(file, 'utf8').matchAll(/<dc-import\b[^>]*\bname="([A-Za-z0-9_]+)"/g)].map((x) => x[1]))];
};
const seen = new Set(['App']);
const queue = ['App'];
while (queue.length) importsOf(queue.shift()).forEach((n) => { if (!seen.has(n)) { seen.add(n); queue.push(n); } });
const want = [...seen].sort(), got = [...new Set(listed)].sort();
if (listed.length !== got.length) problems.push('index.html lists a board twice: ' + listed.join(', '));
const missing = want.filter((n) => !got.includes(n)), extra = got.filter((n) => !want.includes(n));
if (missing.length) problems.push('index.html does not ask at once for ' + missing.join(', ') + ' (add them to BOARDS)');
if (extra.length) problems.push('index.html asks for ' + extra.join(', ') + ', which App does not show (take them out of BOARDS)');
if (listed[0] !== 'App') problems.push('index.html should ask for App first: ' + listed[0]);
console.log(listed.length + ' boards asked for at once; App shows ' + want.length);
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

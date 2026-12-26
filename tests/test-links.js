/* The links of the documents (README.md, MEC.md, PREGUNTAS.md and docs/*.md), read as GitHub shows them: each one that
   stays in the repository leads to a file that is there and, when it names a heading (#…), to a heading of that file;
   every page of docs/ is led to from README.md; and README.md stays a page that can be read at one sitting (the rest is
   in docs/). Run from anywhere: node tests/test-links.js */
const fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const problems = [], bad = (what) => problems.push(what);
const read = (f) => fs.readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
/* a heading's name in a link, as GitHub gives it: small letters, no punctuation, a hyphen for each space, and a number
   after a name that has come before */
const names = {};
const headings = (f) => names[f] = names[f] || (() => {
  const seen = {};
  return [...read(f).matchAll(/^#{1,6} (.+)$/gm)].map((m) => {
    const name = m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\-_ ]/gu, '').replace(/ /g, '-');
    seen[name] = (seen[name] || 0) + 1;
    return seen[name] > 1 ? name + '-' + (seen[name] - 1) : name;
  });
})();
const pages = ['README.md', 'MEC.md', 'PREGUNTAS.md'].concat(fs.readdirSync('docs').filter((f) => /\.md$/.test(f)).sort().map((f) => 'docs/' + f));
let links = 0;
const led = new Set();
for (const f of pages) {
  for (const m of read(f).matchAll(/\]\(([^)\s]+)\)/g)) {
    const to = m[1];
    if (/^(https?:|mailto:)/.test(to)) continue;
    links++;
    const [file, name] = to.split('#');
    const at = file ? path.posix.join(path.posix.dirname(f), decodeURIComponent(file)) : f;
    if (at.startsWith('..') || !fs.existsSync(at)) { bad(f + ' leads to ' + to + ', which is not there'); continue; }
    if (f === 'README.md') led.add(at);
    if (name && (!/\.md$/.test(at) || !headings(at).includes(decodeURIComponent(name)))) bad(f + ' leads to ' + to + ', and ' + at + ' has no such heading');
  }
}
pages.filter((f) => /^docs\//.test(f) && !led.has(f)).forEach((f) => bad('README.md does not lead to ' + f));
const words = read('README.md').split(/\s+/).filter(Boolean).length;
if (words > 1800) bad('README.md has ' + words + ' words: the rest belongs in docs/');
console.log(pages.length + ' pages, ' + links + ' links within them; README.md ' + words + ' words');
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

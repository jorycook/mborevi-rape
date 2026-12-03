/* The records in docs/ (the checks of the Guarani, of the MEC documents and of the voice), which the public site serves
   as they are. Every docs/*.json is JSON and names no local folder: no «/home/», «/tmp/», «/root/» or «scratchpad»
   (a checking run's own files are named by their file name, and said to be the checking run's scratch files, not
   kept). Fails (exit code 1) on any problem. */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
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

console.log(files.length + ' records');
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
/* What git leaves out (the repository's own .gitignore): the lists the voice tools write in tools/audio (unit.json,
   unit-alt.json, inventory.json, retake.json: tools/audio keeps no JSON of its own) and the walk's log that CI's step
   writes at the repository's root (walk.log) are ignored, so that a run leaves nothing to commit by mistake; and no
   file the repository tracks is ignored, so that no rule is wide enough to hide a later change to one. Only the
   repository's .gitignore counts (not a rule of one's own, in core.excludesFile or .git/info/exclude). Without git
   (a copy of the files alone) there is nothing to ask: the test says so and passes. Usage: node tests/test-ignore.js */
const { spawnSync } = require('child_process');
const git = (args, input) => spawnSync('git', args, { encoding: 'utf8', input, maxBuffer: 64e6 });
const here = git(['rev-parse', '--is-inside-work-tree']);
if (here.error || here.status !== 0 || here.stdout.trim() !== 'true') {
  console.log('(no git repository here: nothing to check)');
  return;
}
const problems = [];
/* each path, with the rule that matches it (git check-ignore -v: «source:line:pattern<TAB>path», «::<TAB>path» for none;
   a pattern that starts with ! keeps the path); --no-index: the rules alone, whether the path is tracked or not */
const WRITTEN = ['tools/audio/unit.json', 'tools/audio/unit-alt.json', 'tools/audio/inventory.json', 'tools/audio/retake.json', 'walk.log'];
const r = git(['check-ignore', '--no-index', '-v', '-n', '--'].concat(WRITTEN));
if (r.error || r.status > 1) problems.push('git check-ignore did not run: ' + String(r.error || r.stderr).trim());
const rule = {};
String(r.stdout || '').split('\n').filter(Boolean).forEach((l) => {
  const [m, path] = l.split('\t');
  const at = /^(.*?):(\d*):(.*)$/.exec(m) || [];
  rule[path] = { source: at[1] || '', line: at[2] || '', pattern: at[3] || '' };
});
WRITTEN.forEach((p) => {
  const x = rule[p];
  if (!x || !x.pattern) problems.push(p + ' is not ignored: no rule in .gitignore matches it');
  else if (x.pattern[0] === '!') problems.push(p + ' is kept by .gitignore\'s rule «' + x.pattern + '» (line ' + x.line + ')');
  else if (x.source !== '.gitignore') problems.push(p + ' is ignored by «' + x.pattern + '» in ' + x.source + ', not by the repository\'s .gitignore');
});
/* the files the repository tracks that its .gitignore files would ignore (each directory's .gitignore, the root's too) */
const t = git(['ls-files', '-c', '-i', '--exclude-per-directory=.gitignore']);
if (t.error || t.status !== 0) problems.push('git ls-files did not run: ' + String(t.error || t.stderr).trim());
const hidden = String(t.stdout || '').split('\n').filter(Boolean);
if (hidden.length) problems.push(hidden.length + ' tracked files are ignored by .gitignore: ' + hidden.slice(0, 8).join(', ') + (hidden.length > 8 ? ', …' : ''));
console.log(WRITTEN.map((p) => p + (rule[p] && rule[p].pattern ? ' (.gitignore:' + rule[p].line + ' ' + rule[p].pattern + ')' : ' (not ignored)')).join('; '));
console.log(hidden.length + ' tracked files ignored');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

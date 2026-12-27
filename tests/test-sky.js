/* The sky (project/tp-sky.js): the figure that each grade lights, star by star, and the stories told of it. What is
   drawn and said there is written nowhere else in the app, so a slip in it would be met by a child first.
   - A grade's figure has a star for each of its units, whole inside its card (a square of 100, a lit star reaching 7.5
     each way), and each of its lines joins two of them, once.
   - What a figure and a page of a story show and say is what tests/sky.json has: the names, when it is seen, who tells
     of it, its stars, lines and drawing, and a page's picture with its words. So no page takes another's words or
     picture, nor the Pleiades another month, unseen. After a change that is meant, node tests/test-sky.js --write
     takes the snapshot again, and says what is new, changed or gone: read those, then commit it with the change.
   Usage: node tests/test-sky.js [--write] */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} };
['tp-course.js', 'tp-grades.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse, SKY = window.__tpSky, STORIES = window.__tpStories, FILE = 'tests/sky.json';
const problems = [];

/* ---------- the figures ---------- */
C.ORDER().forEach((g) => {
  const meta = C.meta(g), f = SKY[meta.sky], units = C.units(g).length;
  if (!f) { problems.push(meta.label + ' has no figure in the sky: «' + meta.sky + '»'); return; }
  const where = '«' + f.gn + '», the figure of ' + meta.label;
  if (f.stars.length !== units) problems.push(where + ', has ' + f.stars.length + ' stars for ' + units + ' units');
  f.stars.forEach((p, i) => {
    if (p.every((x) => x >= 7.5 && x <= 92.5)) return;
    problems.push(where + ': star ' + (i + 1) + ' is not whole inside its card, at ' + p);
  });
  const drawn = f.lines.map((l) => l.slice().sort().join('-'));
  f.lines.forEach((l, i) => {
    const line = where + ': the line from star ' + (l[0] + 1) + ' to star ' + (l[1] + 1);
    if (l[0] === l[1] || !f.stars[l[0]] || !f.stars[l[1]]) problems.push(line + ' does not join two of its stars');
    else if (drawn.indexOf(drawn[i]) !== i) problems.push(line + ' is drawn twice');
  });
});

/* ---------- the snapshot ---------- */
/* what is shown or said, as text (stars and lines: 30,22 20,40 …), in lines short enough to read */
const told = (x) => {
  const all = typeof x === 'string' ? x : x.map((p) => p.join(',')).join(' ');
  return all.match(/.{1,100}(?: |$)/g).map((l) => l.trim());
};
const now = {};
Object.keys(SKY).forEach((k) => Object.keys(SKY[k]).forEach((what) => { now[k + ', ' + what] = told(SKY[k][what]); }));
Object.keys(STORIES).forEach((k) => {
  const { pages, ...rest } = STORIES[k];
  Object.keys(rest).forEach((what) => { now[k + ', ' + what] = told(rest[what]); });
  pages.forEach((p, i) => { now[k + ', page ' + (i + 1)] = ['picture: ' + p.scene, p.gn, p.es]; });
});
const was = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const text = (o, k) => o[k].join(' ');
const fresh = Object.keys(now).filter((k) => !was[k]), gone = Object.keys(was).filter((k) => !now[k]);
const changed = Object.keys(now).filter((k) => was[k] && text(was, k) !== text(now, k));
if (process.argv.includes('--write')) {
  fs.writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n');
  console.log('wrote ' + FILE + ': ' + fresh.length + ' new, ' + changed.length + ' changed, ' + gone.length + ' gone');
  fresh.concat(changed, gone).slice(0, 40).forEach((k) => console.log('  ' + k));
} else {
  const LAST = ' (if it is meant: node tests/test-sky.js --write)';
  changed.forEach((k) => {
    const a = text(was, k), b = text(now, k);
    let i = 0;
    while (a[i] === b[i]) i++;
    const part = (t) => (i > 30 ? '…' : '') + t.slice(Math.max(0, i - 30), i + 40);
    problems.push(k + ': «' + part(b) + '», and in ' + FILE + ' «' + part(a) + '»' + LAST);
  });
  fresh.forEach((k) => problems.push(k + ': not in ' + FILE + LAST));
  gone.forEach((k) => problems.push(k + ': in ' + FILE + ', and in the sky no more' + LAST));
}

console.log(Object.keys(now).length + ' things that the sky shows and says looked at');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

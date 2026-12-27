/* The sky (project/tp-sky.js): the figure that each grade lights, star by star, and the stories told of it. What is
   drawn and said there is written nowhere else in the app, so a slip in it would be met by a child first.
   - A grade's figure has a star for each of its units, whole inside its card (a square of 100, a lit star reaching 7.5
     each way), and each of its lines joins two of them, once, and is drawn between those two, dark and lit (C.figure).
   - What a figure and a page of a story show and say is what tests/sky.json has: the names, when it is seen, who tells
     of it, its stars, lines and drawing, and a page's picture with its words. So no page takes another's words or
     picture, nor the Pleiades another month, unseen. After a change that is meant, node tests/test-sky.js --write
     takes the snapshot again, and says what is new, changed or gone: read those, then commit it with the change.
   Usage: node tests/test-sky.js [--write] */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} };
['tp-course.js', 'tp-grades.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const { told, keep } = require('./snapshot.js');
const C = window.tpCourse, SKY = window.__tpSky, STORIES = window.__tpStories;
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
  if (!f.lines.every((l) => f.stars[l[0]] && f.stars[l[1]])) return;
  /* …and the engine draws each from one of its stars to the other, dark and lit */
  const ends = (points) => points.map(String).sort().join(' to ');
  const meant = f.lines.map((l) => ends(l.map((i) => f.stars[i])));
  [C.figure(meta.sky, 0).lines, C.figure(meta.sky, f.stars.length).linesOn].forEach((d, lit) => {
    const segments = (d.match(/M[^M]+/g) || []).map((s) => s.match(/[\d.]+/g));
    const got = segments.map((n) => ends([n.slice(0, 2), n.slice(2)]));
    const lost = meant.find((l) => !got.includes(l));
    if (!lost && got.length === meant.length) return;
    problems.push(where + ': ' + (lit ? 'lit' : 'dark') + ', its ' + meant.length + ' lines are drawn as ' +
      got.length + ' segments' + (lost ? ', none of them from ' + lost : ''));
  });
});

/* ---------- the snapshot ---------- */
const now = {};
Object.keys(SKY).forEach((k) => Object.keys(SKY[k]).forEach((what) => {
  now['figure ' + k + ', ' + what] = told(SKY[k][what]);
}));
Object.keys(STORIES).forEach((k) => {
  const { pages, ...rest } = STORIES[k];
  Object.keys(rest).forEach((what) => { now['story ' + k + ', ' + what] = told(rest[what]); });
  pages.forEach((p, i) => { now['story ' + k + ', page ' + (i + 1)] = ['picture: ' + p.scene, p.gn, p.es]; });
});
keep('tests/sky.json', now, problems);

console.log(Object.keys(now).length + ' things that the sky shows and says looked at');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

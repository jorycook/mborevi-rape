/* What the lessons (project/tp-grades.js) show and say: every grade, unit and night is what tests/lessons.json has, a
   line for each thing of it (a word, a line to say, a card, a page of a tale, a rule, the games of a night), with its
   Guarani, its Spanish, its picture and what else it has. Other tests ask that each has its words, its picture and its
   voice; this one, that they are its own: two cards that change pictures, a night that takes another's name or a rule
   that says the contrary would be met by a child first. After a change that is meant, node tests/test-lessons.js
   --write takes the snapshot again, and says what is new, changed or gone: read those, then commit it with the change.
   Usage: node tests/test-lessons.js [--write] */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} };
['tp-course.js', 'tp-grades.js'].forEach((f) => require('../project/' + f));
const { told, keep } = require('./snapshot.js');
const C = window.tpCourse, problems = [], now = {};

/* a thing as lines: its name, with its texts and numbers side by side, each after what it is; then, in the same way,
   the things inside it */
const single = (x) => Object(x) !== x;
const flat = (x) => single(x) || (Array.isArray(x) && x.every(single));
const lines = (x, name) => {
  if (flat(x)) return told(name + ': ' + [].concat(x).join(', '));
  if (Array.isArray(x)) return x.flatMap((y) => lines(y, name));
  const keys = Object.keys(x).sort();
  const own = keys.filter((k) => flat(x[k])).map((k) => k + ' ' + [].concat(x[k]).join(', '));
  return told(name + ': ' + own.join(' · ')).concat(keys.filter((k) => !flat(x[k])).flatMap((k) => lines(x[k], k)));
};
C.ORDER().forEach((g) => {
  now[g] = lines(C.meta(g), 'grade');
  C.units(g).forEach((u) => {
    const { nights, ...rest } = u;
    now[g + ' unit ' + u.n] = lines(rest, 'unit');
  });
  C.sessions(g).filter((s) => s.kind === 'night' && s.ready).forEach((s) => { now[s.id] = lines(s.data, 'night'); });
});
keep('tests/lessons.json', now, problems);

console.log(Object.keys(now).length + ' grades, units and nights looked at');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

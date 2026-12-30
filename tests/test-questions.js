/* PREGUNTAS.md, the open questions for whoever teaches or speaks Guarani: in Spanish, numbered, one page. What it says
   the app says (in bold) is what the app says, letter for letter: a whole text of a lesson, a game or a screen, or
   words of one. Each other way it offers (in italics) is one that MEC.md or a record in docs/ gives, so that nobody is
   asked about words made up there. The numbers run from 1 without a gap, and the eight to answer first come first.
   So a string that changes, or a question that gets its answer, changes the page too. README.md, MEC.md, «Para
   grandes» and the listening page lead to it.
   Run: node tests/test-questions.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').normalize('NFC');
const problems = [], bad = (s) => problems.push(s);
global.window = global;
for (const f of ['project/tp-course.js', 'project/tp-grades.js']) (0, eval)(read(f));

// what the app says: every «gn» of the lessons, the games and the engine's own lines, and the text of each board
const said = new Set(), seen = new Set();
const walk = (o) => {
  if (!o || typeof o !== 'object' || seen.has(o)) return;
  seen.add(o);
  /* (whom a poem speaks of has its name and that name's Spanish) */
  if (o.nameEs) said.add(o.name.normalize('NFC'));
  for (const [k, v] of Object.entries(o)) { if (k === 'gn' && typeof v === 'string') said.add(v.normalize('NFC')); else walk(v); }
};
[window.__tpGrades, window.tpCourse.GAMES, window.tpCourse.TEXT_UI].forEach(walk);
const lessons = [...said].join('\n');
// (in a script a puso is written \', and a bare ' opens or ends a text; in a page's own text it is a puso)
const boards = fs.readdirSync(path.join(ROOT, 'project')).filter((f) => f.endsWith('.dc.html') || f === 'tp-course.js').map((f) => read('project/' + f))
  .map((t) => t + '\n' + t.replace(/\\'/g, '\u0000').replace(/'/g, '"').replace(/\0/g, "'")).join('\n');
const records = read('MEC.md').replace(/\s+/g, ' ') + '\n' + fs.readdirSync(path.join(ROOT, 'docs')).filter((f) => f.endsWith('.json')).map((f) => JSON.stringify(JSON.parse(read('docs/' + f)))).join('\n').replace(/\\"/g, '"');
// a text as whole words of another: «ka'aru» is not in «ka'arúpe»
const LETTER = "[\\p{L}\\p{M}'’-]";
const words = (text, w) => new RegExp('(?<!' + LETTER + ')' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?!' + LETTER + ')', 'u').test(text);

const page = read('PREGUNTAS.md').replace(/[ \n]+/g, ' ');
const bold = [...page.matchAll(/\*\*«([^»]*)»\*\*/g)].map((m) => m[1]);
const other = [...page.replace(/\*\*«[^»]*»\*\*/g, '').matchAll(/\*«([^»]*)»\*/g)].map((m) => m[1]);
for (const s of bold) if (!words(lessons, s) && !words(boards, s)) bad('PREGUNTAS.md says the app says «' + s + '», and it does not');
for (const s of other) {
  if (!(s[0] === '-' ? records.includes(s) : words(records, s))) bad('PREGUNTAS.md offers «' + s + '», which is not in MEC.md nor in a record of docs/');
  if (bold.includes(s) || said.has(s)) bad('PREGUNTAS.md offers «' + s + '» as another way, and the app says it so');
}
const numbers = [...read('PREGUNTAS.md').matchAll(/^(\d+)\. /gm)].map((m) => +m[1]);
if (numbers.length < 20 || numbers.some((n, i) => n !== i + 1)) bad('the questions are not numbered from 1 on without a gap: ' + numbers.join(' '));
const first = [...((read('PREGUNTAS.md').split('## Las ocho que más ayudan\n')[1] || '').split('\n## ')[0]).matchAll(/^(\d+)\. /gm)].map((m) => +m[1]);
if (first.join() !== '1,2,3,4,5,6,7,8' || !/\*\*Si hay tiempo para pocas:\*\* las ocho primeras\./.test(page)) bad('the eight questions to answer first are not the first eight: ' + first.join(' '));
if (!/\*\*Todavía no lo revisó ningún docente de guaraní\.\*\*/.test(page)) bad('PREGUNTAS.md does not say that no teacher has gone over the app\'s Guarani yet');
for (const f of ['README.md', 'MEC.md']) if (!read(f).includes('](PREGUNTAS.md)')) bad(f + ' does not lead to PREGUNTAS.md');
const URL = '"https://github.com/jorycook/mborevi-rape/blob/main/PREGUNTAS.md"';
for (const f of ['project/Grownups.dc.html', 'voces/voces.html']) if (!read(f).includes('<a href=' + URL)) bad(f + ' does not lead to PREGUNTAS.md on GitHub');

console.log(numbers.length + ' questions, ' + bold.length + ' texts of the app, ' + other.length + ' other ways');
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

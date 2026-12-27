/* MEC.md, how the app follows the ministry's documents: what it says the app has is what the app has today.
   - «Where each statement in the app comes from»: each text of the app in the first column (between « ») is one the app
     says, word for word (… stands for what is left out); and what «En la app» says of 3.º grado, unit by unit as the
     units are written, has its rows there. What the app says of the units to play is quoted as it says it.
   - The tables of the units: a night by its name, with its cards, all of them, in their order, and the lines of its
     talk; the letter game's question and keys as they are asked.
   - The outline of 3.º grado: its units by their names, and which are written.
   So a unit that is written, or a string that changes, changes that page too. What the page quotes of the ministry's
   documents is not looked at here (docs/mec-check.json is its record).
   Run: node tests/test-mec.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').normalize('NFC');
const problems = [], bad = (s) => problems.push(s);
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require('../project/' + f));
const C = window.tpCourse, page = read('MEC.md'), flat = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim();

/* what the app says: what the engine makes of each grade, and the text of every board and of the engine (in a script a
   puso is written \', and a bare ' opens or ends a text; in a page's own text it is a puso) */
const texts = C.ORDER().flatMap((g) => [C.canOf(g), C.writtenLine(g), C.meta(g).mec, C.meta(g).label]).concat(
  Object.keys(C.TRACKS).flatMap((t) => Object.values(C.TRACKS[t]).concat('Se parece a la ' + C.TRACKS[t].model)),
  fs.readdirSync(path.join(ROOT, 'project')).filter((f) => f.endsWith('.dc.html') || /^tp-(course|grades)\.js$/.test(f)).map((f) => read('project/' + f))
    .map((t) => t + '\n' + t.replace(/\\'/g, '\u0000').replace(/'/g, '"').replace(/\0/g, "'")).map((t) => t + '\n' + t.replace(/<[^>]*>/g, ''))
).filter((t) => typeof t === 'string').map(flat);
/* a quotation, whole (a heading is written in capitals), or its parts one after another where … leaves something out */
const inOrder = (t, parts) => { let at = 0; return parts.every((x) => { const i = t.indexOf(x, at); at = i + x.length; return i >= 0; }); };
const says = (quote) => {
  const parts = flat(quote).split('…').map((x) => x.trim()).filter(Boolean);
  return texts.some((t) => inOrder(t, parts) || t.indexOf('>' + flat(quote).toUpperCase() + '<') >= 0);
};
const quotes = (s) => [...s.matchAll(/«([^«»]*(?:«[^»]*»[^«»]*)*)»/g)].map((m) => m[1]);

/* the tables of the page: the heading each is under, its columns and its rows */
const tables = [];
let title = '', now = null;
page.split('\n').forEach((l) => {
  if (/^#+ /.test(l)) { title = l.replace(/^#+ /, ''); now = null; return; }
  if (!/^\|/.test(l)) { now = null; return; }
  const cells = l.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim());
  if (!now) { now = { title, head: cells, rows: [] }; tables.push(now); return; }
  if (!cells.every((x) => /^:?-+:?$/.test(x))) now.rows.push(cells);
});

let quoted = 0, nights = 0;
/* ---------- where each statement comes from ---------- */
{
  const t = tables.find((x) => x.title === 'Where each statement in the app comes from');
  if (!t || t.head.join() !== 'Where,Source') bad('the table «Where each statement in the app comes from» is not there');
  else {
    t.rows.forEach(([where, source]) => {
      if (!source) bad('no source beside: ' + where);
      quotes(where).forEach((q) => { quoted++; if (!says(q)) bad('MEC.md says the app says «' + q + '», and it does not'); });
    });
    /* what a grade written in part says it has, for each unit that is written: told of in some row of its own */
    C.ORDER().filter((g) => C.writtenLine(g) && C.meta(g).canBy).forEach((g) => {
      const now = C.writtenUnits(g).now, own = flat(t.rows.filter(([where]) => where.indexOf(C.meta(g).label + ', «En la app»') === 0).map(([where]) => quotes(where).join(' | ')).join(' | ')).toLowerCase();
      C.meta(g).canBy.filter((x) => x[0].every((n) => now.indexOf(n) >= 0)).forEach((x) => { quoted++; if (own.indexOf(x[1].toLowerCase()) < 0) bad(C.meta(g).label + ', «En la app»: no row gives the source of «' + x[1] + '»'); });
    });
  }
  C.ORDER().map((g) => C.writtenLine(g)).filter(Boolean).filter((l) => /^Ya se juegan/.test(l)).forEach((l) => { quoted++; if (flat(page).indexOf('«' + l + '»') < 0) bad('MEC.md does not have what the app says of the units to play: «' + l + '»'); });
  (flat(page).match(/«Ya se juegan (?:la|las) unidad[^»]*»/g) || []).forEach((q) => { if (!C.ORDER().some((g) => C.writtenLine(g) === q.slice(1, -1))) bad('MEC.md quotes ' + q + ', which no grade says'); });
}

/* ---------- the nights ---------- */
const all = C.ORDER().flatMap((g) => C.sessions(g).filter((s) => s.kind === 'night').map((s) => ({ s, g, d: s.data })));
/* (in a column of cards « · » is between them, in one of words a comma; what is in brackets is told of them) */
const list = (cell, by) => cell.replace(/, each with its task:/, ' ·').replace(/\([^)]*\)/g, '').split(by).map((x) => C.fold(x.trim())).filter(Boolean);
tables.filter((t) => t.head[0] === 'Night').forEach((t) => {
  t.rows.forEach((row) => {
    const cell = (name) => { const k = t.head.indexOf(name); return k < 0 ? '' : row[k]; }, where = t.title + ', «' + row[0] + '»';
    const n = all.find(({ d }) => flat(d.gn + ' · ' + d.es) === flat(row[0]));
    if (!n) { bad(where + ': no night has that name'); return; }
    nights++;
    const words = (n.d.words || []).map((w) => C.fold(w.gn)), told = cell('Cards') ? list(cell('Cards'), ' · ') : list(cell('Words'), /, |; /);
    /* (after the cards may come the task of each: 3.º grado's things of the house) */
    if (words.join() !== told.slice(0, words.length).join() || (told.length > words.length && !/each with its task/.test(cell('Cards')))) bad(where + ': its cards are «' + words.join(' · ') + '», not «' + told.join(' · ') + '»');
    const talk = cell('Dialogue (Say)');
    if (talk) {
      const lines = talk.split(' — ').map(flat), own = (n.d.say || []).map((x) => flat(C.norm(x.gn)));
      if (lines.map((x) => C.norm(x)).join(' — ') !== own.join(' — ')) bad(where + ': its talk is «' + own.join(' — ') + '», not «' + lines.join(' — ') + '»');
    }
    const game = cell('Letter game');
    if (game) {
      const starts = n.d.letters === 'start', ask = C.LETTER_ASK[starts ? 'starts' : 'written'], want = ask.gn + ' (' + ask.es + ')' + (starts ? ' ' + n.d.keys.join(' · ') : '');
      if (flat(game) !== flat(want)) bad(where + ': the letter game asks «' + want + '», not «' + game + '»');
    }
  });
});

/* ---------- 3.º grado's outline ---------- */
{
  const t = tables.find((x) => x.title === 'The 3.º grado outline'), units = C.units('g3').map((u) => u.n + ' ' + flat(u.gn + ' · ' + u.es));
  const told = t ? t.rows.map((r) => r[0] + ' ' + flat(r[1])) : [];
  if (told.join('\n') !== units.join('\n')) bad('the outline of 3.º grado is «' + units.filter((x) => told.indexOf(x) < 0).join('» «') + '», not «' + told.filter((x) => units.indexOf(x) < 0).join('» «') + '»');
}

console.log(tables.length + ' tables, ' + quoted + ' texts of the app, ' + nights + ' nights');
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

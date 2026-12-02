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

/* The order game's cards are the story's scenes drawn small (Order.dc.html repeats Story.dc.html's art): the same
   scenes (SCENES: what each shows, where Mborevi'i stands and how), the same drawing (the scene's SVG, but for the
   ids of its gradient and blur, its holes, and the fades between pages that only Story has) and the same stars, Milky
   Way dust and shining leaves. */
{
  const story = fs.readFileSync('project/Story.dc.html', 'utf8');
  const order = fs.readFileSync('project/Order.dc.html', 'utf8');
  const scenes = (src) => (/const SCENES = \{[\s\S]*?\n\};/.exec(src) || [''])[0];
  const svg = (src) => (/<svg viewBox="0 0 352 294"[\s\S]*?<\/svg>/.exec(src) || [''])[0];
  const defs = (src) => [...src.matchAll(/<(linearGradient|filter) id="tp-(?:story|order)-(?:sky|blur)"[\s\S]*?<\/\1>/g)].map((m) => m[0]);
  const plain = (t) => t.replace(/<defs>[\s\S]*?<\/defs>/g, '').replace(/ style="transition: opacity 600ms ease"/g, '')
    .replace(/\{\{[^}]*\}\}/g, '{{}}').replace(/tp-(story|order)-(sky|blur)/g, '$2').replace(/\s+/g, ' ');
  if (!scenes(story) || scenes(story) !== scenes(order)) problems.push('Order.dc.html\'s SCENES are not Story.dc.html\'s');
  if (!svg(story) || plain(svg(story)) !== plain(svg(order))) problems.push('Order.dc.html does not draw the scene as Story.dc.html does');
  const d1 = defs(story).map(plain), d2 = defs(order).map(plain);
  if (d1.length !== 2 || d1.join() !== d2.join()) problems.push('Order.dc.html\'s sky gradient or Milky Way blur is not Story.dc.html\'s');
  const art = [/C\.starfield\('story'[^)]*\)/, /C\.chain\(\[\[\[-20[^;]*\]\]\)/, /C\.dust\(mw, 'story-mw'[^)]*\)\.a/, /\[\[40, 266\][^\n]*?\.join\(''\)/];
  art.forEach((re) => { const m = re.exec(story); if (!m || order.indexOf(m[0]) < 0) problems.push('Order.dc.html does not make ' + (m ? m[0].slice(0, 40) : re) + ' as Story.dc.html does'); });
}
console.log(listed.length + ' boards asked for at once; App shows ' + want.length);
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

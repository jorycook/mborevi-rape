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
/* index.html's two descriptions (the one search results show, and the one a shared link shows) say what can be played
   as the lessons have it: each grade with all its units written by name, a grade with some written as «parte de» it,
   no grade not written yet, and no count of units, which goes stale as units are written */
{
  global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
  ['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require('../project/' + f));
  const C = window.tpCourse;
  [['description', /<meta name="description" content="([^"]*)"/], ['og:description', /<meta property="og:description" content="([^"]*)"/]].forEach(([name, re]) => {
    const d = (re.exec(page) || [])[1] || '';
    const played = d.split(/Ya se juegan? /)[1] || '';
    if (!played) problems.push('index.html\'s ' + name + ' does not say what can be played: «' + d + '»');
    if (/\bunidad/.test(d)) problems.push('index.html\'s ' + name + ' counts units, which goes stale: «' + d + '»');
    C.ORDER().forEach((g) => {
      const w = C.writtenUnits(g), label = C.meta(g).label, short = label.replace(' grado', '');
      const named = played.indexOf(short) >= 0, part = played.indexOf('parte de ' + short) >= 0;
      if (w.now.length && !w.soon.length && (!named || part)) problems.push('index.html\'s ' + name + ' does not say all of ' + label + ' can be played: «' + played + '»');
      if (w.now.length && w.soon.length && !part) problems.push('index.html\'s ' + name + ' does not say part of ' + label + ' can be played: «' + played + '»');
      if (!w.now.length && named) problems.push('index.html\'s ' + name + ' names ' + label + ', which is not written yet: «' + played + '»');
    });
  });
}
/* «código abierto» (open source) is a promise that others may reuse the code: no screen makes it while the repository
   has no licence of its own (README, «Licences and credits») */
if (!fs.readdirSync('.').some((f) => /^(LICEN[CS]E|COPYING)/i.test(f))) {
  fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).forEach((f) => {
    if (/c[oó]digo abierto|open source/i.test(fs.readFileSync('project/' + f, 'utf8'))) problems.push(f + ' calls the app «código abierto», but the repository has no licence');
  });
}
/* every page of the site says it is UTF-8 within its first 1024 bytes, where a browser looks: a server that sends no
   charset (python's http.server, a local preview) would otherwise show «REVISIÃ³N» for «REVISIÓN» */
['index.html', 'runtime/board.html', 'voces/voces.html'].concat(fs.readdirSync('project').filter((f) => /\.html$/.test(f)).map((f) => 'project/' + f)).forEach((f) => {
  if (!/<meta charset="utf-8">/i.test(fs.readFileSync(f).slice(0, 1024).toString('latin1'))) problems.push(f + ' does not say it is UTF-8 within its first 1024 bytes');
});
/* The grown-ups' screen says what the voice does with 2.º grado's songs and tongue twisters as it was settled: it
   neither sings nor keeps the beat, it says the words and the app marks the beat, and a grown-up says them too, with
   the child (the line once spoke to the grown-up reading it as «ustedes», those a grown-up says it with) */
{
  const LINE = 'Las canciones y los trabalenguas: la voz sintética no canta ni lleva el ritmo; dice el texto y la app marca el ritmo con golpecitos. Lo mejor es que un grande lo diga también, con la niña o el niño.';
  const said = [...fs.readFileSync('project/Grownups.dc.html', 'utf8').matchAll(/>\s*(Las canciones y los trabalenguas[^<]*?)\s*</g)].map((m) => m[1].replace(/\s+/g, ' '));
  if (said.length !== 1 || said[0] !== LINE) problems.push('Grownups.dc.html\'s line on the songs and tongue twisters is not the settled one: ' + (said.length ? said.map((t) => '«' + t + '»').join(', ') : 'none'));
}
/* The title the App moves the focus to (the path's, Shine's) has its keyboard ring round the whole header (data-ring);
   while it shows, the header is lifted above what is drawn after it and lets taps through (z-index 2, pointer-events
   none), so that the ring is drawn over Mborevi'i by the path's big star and a tap there still reaches him. Each board
   that rings a header keeps the rule in its own helmet (App's too, for the site): on the site App's and Main's both
   apply, so overflow.js --heads, which looks at the ring as drawn, would not see it gone from one of them */
fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).forEach((f) => {
  const src = fs.readFileSync('project/' + f, 'utf8');
  const rule = (/\[data-ring="head"\]:has\(>h1:focus-visible\)\{([^}]*)\}/.exec(src) || [])[1];
  if (rule === undefined) { if (/data-ring="head"/.test(src.replace(/<helmet>[\s\S]*?<\/helmet>/g, ''))) problems.push(f + ' rings its header with no rule for the title\'s ring'); return; }
  if (!/(^|;)z-index:2(;|$)/.test(rule) || !/(^|;)pointer-events:none(;|$)/.test(rule)) problems.push(f + ': while the title\'s ring shows, the header is not lifted above what is drawn after it and letting taps through (' + rule + ')');
});
/* The rhyme game's end card (2.º grado unit 6) draws its line, «¡Muy bien! 4 de 4 a la primera.», at 15 px: unit 6's
   small text was raised from 14 px (9.3 px on a 360×560 phone), and the card has room. The size the template gives
   that line, as the board's logic fills it in once the rhyme game is over */
{
  global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
  ['tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
  const C = window.tpCourse;
  const src = fs.readFileSync('project/Pick.dc.html', 'utf8');
  const Pick = new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(src)[1] + '\nreturn Component;')();
  const at = src.indexOf('{{ scoreLine }}');
  const open = at < 0 || src.indexOf('{{ scoreLine }}', at + 1) >= 0 ? '' : src.slice(src.lastIndexOf('<', at), at);
  const size = (/font-size: ([^;"]+)/.exec(open) || [])[1] || '';
  const st = C.sample('g2', 'L2', C.sessions('g2').findIndex((x) => x.id === 'g2u06n1'));
  Object.assign(st, { home: 'g2', cur: 'g2u06n1', game: 'rhyme' });
  const pick = new Pick({ app: C.view(st) });
  pick.state = Object.assign({}, pick.state, { finished: true });
  const v = pick.renderVals();
  const drawn = size.replace(/\{\{ (\w+) \}\}/g, (m, k) => String(v[k]));
  if (!v.finished || !/^¡Muy bien! \d+ de \d+ a la primera\.$/.test(v.scoreLine || '')) problems.push('Pick.dc.html: the rhyme game played to its end shows no end card with its line («' + v.scoreLine + '»)');
  if (!open) problems.push('Pick.dc.html: the end card\'s line ({{ scoreLine }}) is not in the template once');
  else if (drawn !== '15px') problems.push('Pick.dc.html: the rhyme game\'s end card draws its line at ' + (drawn || 'no size') + ' (font-size: ' + size + '), not 15px');
}
console.log(listed.length + ' boards asked for at once; App shows ' + want.length);
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

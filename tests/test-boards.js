process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
/* The site's start page (index.html) asks for the boards the app shows from a list of its own (BOARDS): the first of
   them (FIRST) at once, as soon as the runtime runs, and the others (LATER) once the app is on the page. That list must
   be the boards App.dc.html imports, directly or through another board: one left out would come one wave later, and one
   too many would be a request for nothing. And the first ones must be all that the app can open on and what those show:
   the start waits for nothing else, so the first screen would have a hole. Usage: node tests/test-boards.js */
const fs = require('fs'), path = require('path');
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
if (missing.length) problems.push('index.html does not ask for ' + missing.join(', ') + ' (add them to BOARDS: a game, after the first ones)');
if (extra.length) problems.push('index.html asks for ' + extra.join(', ') + ', which App does not show (take them out of BOARDS)');
if (listed[0] !== 'App') problems.push('index.html should ask for App first: ' + listed[0]);
const cut = /var FIRST = BOARDS\.slice\(0, (\d+)\), LATER = BOARDS\.slice\((\d+)\);/.exec(page);
const first = cut ? listed.slice(0, +cut[1]) : [], later = cut ? listed.slice(+cut[2]) : [];
if (!cut || cut[1] !== cut[2]) problems.push('index.html does not say which boards the start waits for (FIRST) and which come after it (LATER)');
/* (App's first screen: the Moon, the path, or who plays) */
['Welcome', 'Main', 'Players'].filter((n) => !first.includes(n)).forEach((n) => problems.push('the app may open on ' + n + ', which index.html does not have among the first boards (FIRST)'));
first.filter((n) => n !== 'App').forEach((n) => importsOf(n).filter((x) => later.includes(x)).forEach((x) => problems.push(n + ', one of the first boards, shows ' + x + ', which comes later (index.html, FIRST)')));

/* The order game's cards are the story's scenes drawn small (Order.dc.html repeats Story.dc.html's art): the same
   scenes (SCENES: what each shows, where Mborevi'i stands and how), the same drawing (the scene's SVG, but for the
   ids of its gradient and blur, its holes, and the fades between pages and the twinkle that only Story has: three to
   six small scenes drawn again and again would keep a slow phone at work) and the same stars, Milky Way dust and
   shining leaves. */
{
  const story = fs.readFileSync('project/Story.dc.html', 'utf8');
  const order = fs.readFileSync('project/Order.dc.html', 'utf8');
  const scenes = (src) => (/const SCENES = \{[\s\S]*?\n\};/.exec(src) || [''])[0];
  const svg = (src) => (/<svg viewBox="0 0 352 294"[\s\S]*?<\/svg>/.exec(src) || [''])[0];
  const defs = (src) => [...src.matchAll(/<(linearGradient|filter) id="tp-(?:story|order)-(?:sky|blur)"[\s\S]*?<\/\1>/g)].map((m) => m[0]);
  const plain = (t) => t.replace(/<defs>[\s\S]*?<\/defs>/g, '').replace(/ style="(transition: opacity 600ms ease|animation: tp-tw [^"]*)"/g, '')
    .replace(/\{\{[^}]*\}\}/g, '{{}}').replace(/tp-(story|order)-(sky|blur)/g, '$2').replace(/\s+/g, ' ');
  if (!scenes(story) || scenes(story) !== scenes(order)) problems.push('Order.dc.html\'s SCENES are not Story.dc.html\'s');
  if (!svg(story) || plain(svg(story)) !== plain(svg(order))) problems.push('Order.dc.html does not draw the scene as Story.dc.html does');
  if (/animation/.test(svg(order))) problems.push('Order.dc.html moves something in its small scenes');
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
  /* (and here, where the lessons are read: the boards that a night opens on, that of its first game and that of the
     words from before, are the first of those that come after the start. A child who taps on at once waits for no other) */
  const opens = new Set([C.RECALL.screen]);
  C.ORDER().forEach((g) => C.sessions(g).filter((s) => s.kind === 'night').forEach((s) => Object.keys(C.TRACKS).forEach((track) => { const games = C.gamesFor(s, track); if (games.length) opens.add(C.screenOf(games[0], s)); })));
  if (opens.size < 2 || later.slice(0, opens.size).sort().join() !== [...opens].sort().join()) problems.push('a night opens on ' + [...opens].join(' or ') + ', and the first boards that come after the start (index.html, LATER) are ' + later.slice(0, opens.size).join(', '));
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
/* A mark drawn behind some letters of a line (a span with a ground of its own and no box of its own) is painted after
   the lines above it, over the tails of their y and j, once the line breaks («Ñambojy mandi'o japepópe»). It lies
   behind all the letters, unless its line never breaks: those of the Spanish under it too, whose accents it would cover
   if the line of Guarani were a layer alone («Lavate las manos con jabón»). So the layer is the box of both lines */
let behind = 0;
fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).forEach((f) => {
  const src = fs.readFileSync('project/' + f, 'utf8'), body = src.slice(src.indexOf('<x-dc'), src.indexOf('</x-dc>'));
  const open = [], VOID = /^(path|circle|rect|ellipse|line|polygon|img|input|br|use|stop)$/;
  body.replace(/<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|[^">])*?)(\/?)>/gi, (m, end, tag, more, own) => {
    if (end) { while (open.length && open.pop().tag !== tag); return ''; }
    const css = (/\bstyle="([^"]*)"/.exec(more) || [])[1] || '';
    if (tag === 'span' && /(^|;)\s*background:/.test(css) && !/(^|;)\s*(display|position: absolute|width)\b/.test(css)) {
      const [box, block] = [{ css: '' }, { css: '' }].concat(open.filter((x) => x.tag !== 'sc-for' && x.tag !== 'sc-if')).slice(-2);
      const back = (/z-index: ([^;]+)/.exec(css) || [])[1];
      if (/white-space: nowrap/.test(block.css)) return '';
      behind++;
      if (!/position: relative/.test(css) || !(back === '-1' || /^\{\{ \w+\.z \}\}$/.test(back || ''))) problems.push(f + ': a mark (' + css.slice(0, 60) + ') is painted over the letters of the line above it');
      if (!/position: relative/.test(box.css) || !/z-index: 0/.test(box.css)) problems.push(f + ': the box of the lines around a mark that lies behind their letters is no layer of its own: the mark goes behind the card');
      if (/z-index/.test(block.css)) problems.push(f + ': the line of a mark is a layer alone: the mark goes over the letters of the line under it');
    }
    if (!own && !VOID.test(tag)) open.push({ tag, css });
    return '';
  });
});
/* (Meet works out the marks of its lines: each part with a ground has its place, behind) */
const marked = fs.readFileSync('project/Meet.dc.html', 'utf8').match(/piece\(\w+, \{ bg: [^}]*\}/g) || [];
if (!marked.length || !marked.every((x) => /\bz: '-1'/.test(x))) problems.push('Meet.dc.html: a part of a line with a ground of its own does not lie behind the letters: ' + (marked.join('; ') || 'none found'));
if (behind < 3) problems.push('only ' + behind + ' marks behind letters were found (a thing\'s use in Meet, a poem\'s rhyme there, the task in Pick)');
/* where a board's plain links and pictures lead (href="…", src="…", and an href in its code): a file that is there,
   read from the board's own folder, as the site's runtime does («voces/voces.html» from «Para grandes» was a page not
   found) */
let links = 0;
fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).forEach((f) => {
  const src = fs.readFileSync('project/' + f, 'utf8'), at = src.indexOf('<x-dc'), body = at < 0 ? '' : src.slice(at);
  if (!body) { problems.push(f + ': its links are not looked at (no <x-dc>)'); return; }
  [...body.matchAll(/\b(?:href|src)=(?:"([^"{}]+)"|'([^'{}]+)')|\bhref: '([^'{}]+)'/g)].map((m) => m[1] || m[2] || m[3]).filter((u) => !/^(#|[a-z][a-z0-9+.-]*:)/i.test(u)).forEach((u) => {
    links++;
    if (!fs.existsSync(path.join('project', u.split(/[?#]/)[0]))) problems.push(f + ' leads to ' + u + ', which is not there');
  });
});
if (links < 50) problems.push('only ' + links + ' links of the boards were looked at');
/* no address leads out of the site: none begins at the root of the server («/sw.js»), and none goes one folder above
   the site («../sw.js» in index.html). GitHub serves the site from a folder, so there it would lead nowhere, though it
   is found wherever the site itself is the root. Looked for in all that the site is made of (but the voices' files): a
   text, an attribute or a CSS url() of one word that begins with a single «/» or with «../», which is read from its
   file's folder (a script's from the start page's). Two such texts are no addresses: one that is only looked for in
   another (endsWith('/index.html'), split('/')), and one that goes on from what stands before it (done + '/4'), unless
   that is the server itself (location.origin + '/sw.js') */
{
  const OUT = /(?:(["'`])|\b(?:src|href)=|\burl\()((?:\/(?!\/)|\.\.?(?=[/"'`]))[^"'`\s<>)]*)\1/g;
  const NONE = /\.(split|join|indexOf|lastIndexOf|includes|endsWith)\($|(?<!\borigin\s*)\+\s*$/;
  ['.', 'project', 'runtime', 'runtime/fonts', 'voces'].forEach((dir) => fs.readdirSync(dir).forEach((name) => {
    if (!/\.(html|js|css|webmanifest)$/.test(name) || /^tp-sound-/.test(name)) return;
    const f = path.join(dir, name), text = fs.readFileSync(f, 'utf8');
    [...text.matchAll(OUT)].forEach((m) => {
      const to = m[2], root = to[0] === '/', above = path.join(/\.js$/.test(name) ? '.' : dir, to).startsWith('..');
      if (!root && !above || NONE.test(text.slice(Math.max(0, m.index - 40), m.index))) return;
      const why = root ? 'begins at the root of the server' : 'leads one folder above the site';
      problems.push(f + ': the address «' + to + '» ' + why + ': GitHub serves the site from a folder, and there it ' +
        'leads nowhere (a text that is no address, but is looked for in one, passes in endsWith(), indexOf(), ' +
        'includes() or split())');
    });
  }));
}
/* four rules of the runtime (runtime/dc.js), taken from its text and run here:
   - where what a board has to say is false or true it writes nothing, and not «false»;
   - where a screen of App cannot be had it says so, with the way back (a browser draws that: site-checks.js, part 65),
     because App says that the screen fills the page (hint-size): a smaller piece only leaves its place empty;
   - where a phone has an older copy of the scenes, a legend is not told over another tale's pictures while the right
     ones are on their way, nor in the moment between their file and their board; but a tale that the copies know is
     told meanwhile;
   - where a board asks Google for its letters, as on the canvas, it takes the site's own (DC.configure in index.html):
     the page lets in nothing of Google's, and g̃ would be drawn with whatever letters the phone has */
{
  const read = (f) => fs.readFileSync(f, 'utf8'), dc = read('runtime/dc.js'), at = 'https://site.test/';
  const rule = (re, ...names) => new Function(...names, 'return ' + (re.exec(dc) || [])[1]);
  const textOf = rule(/\n  (function textOf\([\s\S]*?\n  \})/)(), whole = rule(/\bwhole: ([^{}]*?) \}/, 'size');
  const [, google, own] = /\bfonts: \{ '([^']+)':[^']*'([^']+)'/.exec(page) || [];
  const fontURL = rule(/\n  (function fontURL\([\s\S]*?\n  \})/, 'options', 'document')(
    { fonts: { [google]: own } }, { baseURI: at });
  const copies = rule(/\n  (function copies\([\s\S]*?\n  \})/, 'boards', 'aged');
  const asIs = rule(/\n  (function asIs\([^\n]*\})\n/, 'boards');
  const unfit = rule(/\n  (function unfit\([\s\S]*?\n  \})/, 'asIs', 'copies', 'options');
  if (!textOf || !fontURL || whole([390, 844]) === undefined || !copies(1, 1) || !asIs(1) || !unfit(1, 1, 1)) {
    problems.push('the four rules of runtime/dc.js that are tried here are not found in it');
  } else {
    const said = [false, true, null, undefined, ['a', false, 'b'], 0].map(textOf).join('|');
    if (said !== '||||ab|0') {
      problems.push('where a board has nothing to say, runtime/dc.js writes a word of the code on the screen: ' + said);
    }
    const size = (tag) => ((/\bhint-size="([^"]*)"/.exec(tag) || [])[1] || '').split(',').map(parseFloat);
    /* (the screens, which App shows one at a time; a piece it draws over them may be small) */
    const app = read('project/App.dc.html');
    const screens = [...app.matchAll(/<sc-if value="\{\{ at\.\w+ \}\}".*?(<dc-import\b[^>]*>)/g)];
    if (screens.length < 20) problems.push('only ' + screens.length + ' of the screens of App.dc.html were looked at');
    const small = screens.map((m) => m[1]).filter((tag) => !whole(size(tag)));
    if (small.length) {
      problems.push('screens of App.dc.html that runtime/dc.js takes for small pieces (hint-size), so that the page ' +
        'stays empty when one cannot be had, with nothing said and no way back: ' +
        small.map((tag) => /\bname="(\w+)"/.exec(tag)[1]).join(', '));
    }
    /* …and «Ya viene…» is dark on the paper of the tales and light on the night (inkOn) */
    const inkOn = rule(/\n  (function inkOn\([\s\S]*?\n  \})/, 'window')({ getComputedStyle: (el) => el });
    const ink = (backgroundColor) => inkOn && inkOn({ nodeType: 1, backgroundColor, backgroundImage: 'none' });
    if (ink('rgb(255, 247, 236)') !== '#3B2418' || ink('rgb(20, 13, 69)') !== '#FFF7EC') {
      problems.push('«Ya viene…» is light on the light paper of the tales, or dark on the night (runtime/dc.js, inkOn)');
    }
    /* (the tale's board, with the scenes' older copy; that copy asked for again, the right file come, and the tale's
       board, an older copy too; the scenes' board; the tale's. What there is to draw of the two each time: 1, an older
       copy; 2, the board. The older scenes know the race) */
    {
      const [T, S] = ['Story', 'Scene'].map((n) => at + n + '.dc.html'), old = (kids) => ({ Component: 1, children: kids });
      const boards = { [T]: { Component: 2, children: { Scene: S } }, [S]: old({}) }, aged = { [S]: true }, got = [];
      const draws = asIs(boards), waits = unfit(draws, copies(boards, aged), { fits: (n, tale) => tale === 'race' || draws(S) === 2 });
      const see = () => got.push([draws(T), draws(S), waits(T, 'legend'), waits(T, 'race')].map(Number).join(''));
      see();
      boards[S] = { was: old({}), children: {} }; delete aged[S]; see();
      boards[T] = { was: old({ Scene: S }), children: {} }; see();
      boards[S] = { Component: 2, children: {} }; see();
      boards[T] = { Component: 2, children: { Scene: S } }; see();
      if (got.join() !== '2110,2110,1110,1200,2200') {
        problems.push('beside older copies, asked for again and coming, of the tale\'s board, of its scenes: which are ' +
          'drawn, does a legend wait, does the race: ' + got.join() + ', not 2110,2110,1110,1200,2200 (runtime/dc.js, ' +
          'asIs, copies and unfit)');
      }
    }
    const far = want.filter((n) => [...read('project/' + n + '.dc.html').matchAll(/<link href="([^"]+)"/g)]
      .some((m) => fontURL(m[1]) !== at + own));
    if (far.length) {
      problems.push('boards whose letters runtime/dc.js asks of another site, which the page forbids, so that every ' +
        'word, g̃ too, is drawn with whatever letters the phone has: ' + far.join(', '));
    }
  }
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
/* …and a small control whose tap area reaches over what is beside it (64 px square, with margins under nothing: Back,
   close, «Para grandes», a word's speaker) has its ring round what is drawn of it, by App's rule, which finds it by how
   its style is written (a second one has the word's speaker's, whose circle is wider, a little further out); the sky's
   «Jugar otra vez», whose area reaches over the line above it, round its pill; and a button that draws a dark edge of
   its own, round that edge, for on it nobody could tell the ring. (And the card of a figure of the sky shows its lines
   whole with larger letters, which overflow.js does not draw: the first is one row high however a phone makes its
   letters larger, by a figure that nobody sees, and the cycle goes away whole where it has no room beside the grade) */
{
  const app = fs.readFileSync('project/App.dc.html', 'utf8'), at = (tag) => tag + '[style*="width: 64px"][style*="margin: -"]:focus-visible';
  if (!app.includes(at('a') + ',' + at('button') + '{outline-offset:-10px}')) problems.push('App.dc.html: the keyboard\'s ring on Back goes round its whole tap area, past the window\'s edge and through the words beside it');
  if (!app.includes('button[style*="px solid"]:focus-visible,button[style*="px dashed"]:focus-visible{outline-offset:3px}a,button{scroll-margin:7px}')) problems.push('App.dc.html: the keyboard\'s ring lies on a button\'s own dark edge, where nobody can tell it');
  if (!app.includes('{outline-offset:-10px}button[style*="width: 64px"][style*="margin: -8px;"]:focus-visible{outline-offset:-5px}') || !/<button [^>]*style="width: 64px; height: 64px; margin: -8px;/.test(fs.readFileSync('project/Words.dc.html', 'utf8'))) problems.push('Words.dc.html: the ring of a word\'s speaker cuts through its circle');
  let small = 0;
  fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).forEach((f) => {
    for (const [, tag, style] of fs.readFileSync('project/' + f, 'utf8').matchAll(/<(a|button)\b[^>]*? style="([^"]*)"/g)) {
      if (!/width: 64px; height: 64px/.test(style) || !/margin[a-z-]*:[^;]*-\d/.test(style)) continue;
      small++;
      if (!style.includes('margin: -')) problems.push(f + ': App\'s rule for the ring of a small control does not find this ' + tag + ' (' + style.slice(0, 80) + '…)');
    }
  });
  if (small < 20) problems.push('only ' + small + ' small controls were looked at for their ring');
  const sky = fs.readFileSync('project/Sky.dc.html', 'utf8');
  if (!/overflow: hidden; font-size: min\(12px, calc\(17px \/ var\(--letters, 1\)\)\);[^"]*line-height: 1.36em; color: #6B4FD8">\n<div aria-hidden="true" style="width: 0; visibility: hidden">1<\/div>\n<div style="position: absolute; left: 0; right: 0; top: 0; display: flex; flex-wrap: wrap; gap: 0.3em">/.test(sky) || !sky.includes('max-height: max(calc(1.15 * min(19px * var(--letters, 1), 25px)), calc(74px - 1.8 * min(19px * var(--letters, 1), 25px)))')) problems.push('Sky.dc.html: with larger letters the card\'s lines are cut at the foot');
  if (!/button\[data-ring="pill"\]:focus-visible\{outline:none\}button\[data-ring="pill"\]:focus-visible>div\{outline:2px solid/.test(sky) || !/openUnits \}\}"[^>]*data-ring="pill"/.test(sky)) problems.push('Sky.dc.html: the ring of «Jugar otra vez» goes through the line above it');
}
/* What answers a tap though it is no button (a picture that says its word again, a grade's name in the sky, Mborevi'i
   asleep) says so with data-tap: index.html then hears it as it hears a button, also with a thumb at rest on the glass
   and from a finger that slides. (Not the shade beside the sky's sheet: a finger that slides there would close it) */
{
  const page = fs.readFileSync('index.html', 'utf8');
  if (!page.includes("el.closest('a[href], button, [data-tap]')")) problems.push('index.html does not hear a tap that slides on what is no button (data-tap)');
  let heard = 0;
  fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).forEach((f) => {
    for (const [, tag, rest] of fs.readFileSync('project/' + f, 'utf8').matchAll(/<(?!a\b|button\b|dc-import\b)([a-z]+)\b([^>]*? onClick="[^>]*)>/g)) {
      if (/ data-tap=""/.test(rest)) heard++;
      else if (!/onClick="\{\{ sheet\.close \}\}"/.test(rest)) problems.push(f + ': a <' + tag + '> that answers a tap does not say so (data-tap): ' + rest.trim().slice(0, 80));
    }
  });
  if (heard < 7) problems.push('only ' + heard + ' things that answer a tap without being buttons were found');
}
/* Every screen the App shows has one heading, its title, which the App moves the focus to on a screen change (else a
   screen reader or the keyboard would land on a nameless box that holds the whole screen); with a line of text right
   under it in the same block, the title's ring goes round the block (data-ring), not through that line */
{
  const app = fs.readFileSync('project/App.dc.html', 'utf8');
  const screens = [...app.matchAll(/<sc-if value="\{\{ at\.(\w+) \}\}"/g)].map((m) => m[1]);
  if (screens.length < 20) problems.push('App.dc.html shows ' + screens.length + ' screens: the headings are not looked at');
  screens.forEach((n) => {
    const src = fs.readFileSync('project/' + n + '.dc.html', 'utf8');
    const t = src.slice(src.indexOf('</helmet>'), src.indexOf('</x-dc>'));
    const h = [...t.matchAll(/<h1[^>]*>/g)];
    if (h.length !== 1) { problems.push(n + '.dc.html has ' + h.length + ' headings, not one'); return; }
    if (!/margin: 0/.test(h[0][0])) problems.push(n + '.dc.html: its heading has the browser\'s own margins');
    const before = t.slice(0, h[0].index).trimEnd(), after = t.slice(t.indexOf('</h1>', h[0].index) + 5).trimStart();
    const block = before.slice(before.lastIndexOf('<'));
    if (/^<div [^>]*flex-direction: column/.test(block) && /^<div [^>]*font-size/.test(after) && !/data-ring="head"/.test(block) && !/gap: [1-9]/.test(block)) problems.push(n + '.dc.html: the title\'s ring would cross the line under it');
  });
}
/* What a screen reader is told as a game ends begins in Guarani («Iporãite! Rehupyty peteĩ mbyja.»: a star of tonight)
   and goes on in Spanish: the Guarani is marked as Guarani, in a part of its own (praise), so that a voice that has
   both languages, or a braille display, does not read it by the rules of the other; and none is left in the Spanish */
{
  let praised = 0;
  fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).forEach((f) => {
    const src = fs.readFileSync('project/' + f, 'utf8');
    [...src.matchAll(/^.*\bannounce: .*$/gm)].forEach((m) => { if (/Iporãite|Rehupyty|Mbyja/.test(m[0])) problems.push(f + ': what a screen reader is told as a game ends has Guarani among its Spanish: ' + m[0].trim().slice(0, 100)); });
    if (!/^\s*praise: /m.test(src)) return;
    praised++;
    if (!src.includes('<span lang="gn">{{ praise }}</span>{{ announce }}')) problems.push(f + ' does not say its praise in Guarani, before the Spanish');
  });
  if (praised < 16) problems.push('only ' + praised + ' boards praise in Guarani as a game ends');
}
/* Who gathered a tale, or tells a legend, is drawn, not only worked out: under a tale's last page (Story) and on the
   end card of the rhea of stars (Stars), as README.md says it is («Licences and credits») */
[['Story', '{{ credit }}', 'opa'], ['Stars', '{{ bye.credit }}', 'bye.credit']].forEach(([board, what, when]) => {
  const src = fs.readFileSync('project/' + board + '.dc.html', 'utf8').split('<script type="text/x-dc"')[0];
  const drawn = src.split('>' + what + '<').length - 1, last = src.lastIndexOf('<sc-if ', src.indexOf('>' + what + '<'));
  if (drawn !== 1) problems.push(board + '.dc.html draws who tells its tale ' + drawn + ' times, not once');
  else if (src.slice(last).indexOf('<sc-if value="{{ ' + when + ' }}"') !== 0) problems.push(board + '.dc.html: who tells its tale is not drawn under «' + when + '»');
});
/* The phone makes the letters of every line as much larger as it is set to (--letters): a size that has a most is
   divided by it (min(20px, calc(30px / var(--letters, 1)))), and one multiplied by it would grow twice */
fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).forEach((f) => {
  [...fs.readFileSync('project/' + f, 'utf8').matchAll(/font-size: [^;"]*(?:\* *var\(--letters|var\(--letters[^)]*\) *\*)[^;"]*/g)].forEach((m) => problems.push(f + ': letters that grow twice where the phone\'s are larger: ' + m[0]));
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
  pick.state = Object.assign({}, pick.state, { finished: true, first: 4 });
  const v = pick.renderVals();
  const drawn = size.replace(/\{\{ (\w+) \}\}/g, (m, k) => String(v[k]));
  if (!v.finished || !/^¡Muy bien! \d+ de \d+ a la primera\.$/.test(v.scoreLine || '')) problems.push('Pick.dc.html: the rhyme game played to its end shows no end card with its line («' + v.scoreLine + '»)');
  if (!open) problems.push('Pick.dc.html: the end card\'s line ({{ scoreLine }}) is not in the template once');
  else if (drawn !== '15px') problems.push('Pick.dc.html: the rhyme game\'s end card draws its line at ' + (drawn || 'no size') + ' (font-size: ' + size + '), not 15px');
}
/* The grade's sky (Ready.dc.html) draws the figure as large as the grade's words leave room for, a little smaller in
   3.º and 5.º grado: in every grade it has the same middle, and each star's number stands beside its star as the
   template draws the figure (14 px from the star's middle to the number's at the least, 28 at the most) */
{
  const C = window.tpCourse, src = fs.readFileSync('project/Ready.dc.html', 'utf8');
  const Ready = new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(src)[1] + '\nreturn Component;')();
  const fig = /<svg viewBox="0 0 100 100" width="([^"]+)" height="([^"]+)" role="img"[^>]*style="position: absolute; left: ([^;]+);/.exec(src) || [];
  const sizes = new Set();
  let stars = 0;
  C.ORDER().forEach((g) => {
    const v = new Ready({ app: C.view(C.sample(g, 'L2', 0)) }).renderVals(), px = (t) => parseFloat(String(t).replace(/\{\{ (\w+) \}\}/g, (m, k) => v[k]));
    const [w, h, left] = [1, 2, 3].map((k) => px(fig[k]));
    if (!(w > 150) || w !== h || left + w / 2 !== 174) problems.push('Ready.dc.html: the figure of ' + g + ' is drawn ' + w + ' by ' + h + ' px, from ' + left);
    sizes.add(w);
    C.sky(C.meta(g).sky).stars.forEach((p, i) => {
      stars++;
      const n = v.marks[i], d = Math.hypot(px(n.left) + 10 - left - p[0] * w / 100, px(n.top) + 10 - p[1] * w / 100);
      if (n.n !== String(i + 1) || !(d >= 14 && d <= 28)) problems.push('Ready.dc.html: in ' + g + ' the number ' + n.n + ' stands ' + d.toFixed(1) + ' px from star ' + (i + 1));
    });
  });
  if (stars < 55 || sizes.size < 2) problems.push('Ready.dc.html: ' + stars + ' stars were looked at, in figures of ' + [...sizes].join(', ') + ' px');
}
/* The share picture (site/og.png, which tools/render/site-images.js draws) names on its chips what can be played, by
   the rule of the two descriptions above: each grade with all its units written, by name; a grade with some, as «Parte
   de» it; none not written yet (site-checks.js holds og.png to what site-images.js draws) */
{
  const C = window.tpCourse;
  const chips = (/<div class="chips">([\s\S]*?)<\/div>/.exec(fs.readFileSync('tools/render/site-images.js', 'utf8')) || [])[1];
  const drawn = chips === undefined ? null : [...chips.matchAll(/<span>([^<]*)<\/span>/g)].map((m) => m[1]);
  const played = C.ORDER().map((g) => { const w = C.writtenUnits(g), label = C.meta(g).label; return !w.now.length ? '' : w.soon.length ? 'Parte de ' + label : label; }).filter(Boolean);
  if (!drawn) problems.push('tools/render/site-images.js draws the share picture with no chips (<div class="chips">)');
  else if (drawn.join(' · ') !== played.join(' · ')) problems.push('the share picture\'s chips (tools/render/site-images.js) say «' + drawn.join(' · ') + '», the lessons «' + played.join(' · ') + '»');
}
/* Three boards measure their text as the fonts lay it out, and are held here in Node, their logic run with a page's
   measures stood in for (a word's width at a size, document.fonts and its events, ResizeObserver):
   - the sky's sheet of units (Sky.dc.html) writes a unit's name under its star whole: it wraps only at its spaces
     (overflow-wrap and word-break normal, set on the name itself), and a word wider than the star's 72 px draws the
     name smaller, half a pixel at a time from 13 px down to 12, never below; a word still wider at 12 px widens the
     name to its own width, up to 80 px (nameFit). Its names are measured again as each font comes in;
   - the path (Main.dc.html) measures its header again as each font face comes in (document.fonts' «loading», a face
     loading as the path opens, «loadingdone», fonts.ready) and whenever the header's box changes size (a
     ResizeObserver, a moment later), its measures kept only for the fonts they were taken in;
   - the pairs game (Pairs.dc.html) writes a word card's word whole: it wraps only at its spaces (overflow-wrap and
     word-break normal, set on the word itself), drawn at 32 px, else half a pixel smaller at a time until its widest
     word fits the card's 157 px, never under 12 px (wordFit), measured in the card's own font; where nothing can be
     measured, from the longest word's letters. A reader's cards face up are drawn at those sizes,
     measured again as each font comes in, and the game leaves no listener or ruler behind when it closes. */
{
  const C = window.tpCourse;
  const board = (f) => { const src = fs.readFileSync('project/' + f, 'utf8'); return { src, Component: new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(src)[1] + '\nreturn Component;')() }; };
  /* a promise settled by hand, whose then() calls back in the same turn once it is */
  const later = () => { const cbs = []; let done = false; return { then(ok) { if (done) ok(); else cbs.push(ok); }, settle() { done = true; cbs.splice(0).forEach((f) => f()); } }; };
  /* document.fonts as a page has it: its listeners, a face still loading when a board mounts, a face loaded, ready */
  const fontSet = () => {
    const on = {}, early = { status: 'loading', loaded: later() }, ready = later();
    return { on, early, ready, fire: (t, e) => (on[t] || []).slice().forEach((f) => f(e)),
      api: { addEventListener: (t, f) => { (on[t] = on[t] || []).push(f); }, removeEventListener: (t, f) => { on[t] = (on[t] || []).filter((x) => x !== f); },
        forEach: (cb) => [early, { status: 'loaded', loaded: later() }].forEach(cb), ready } };
  };
  /* a word's width at 13 px (others: 30 px), drawn at any size in proportion; how many times a width was measured */
  const W13 = { Maitei: 40, Ancho: 73.5, 'Anchísimo': 76, 'Mymbakuéra': 82.1, 'Larguísimapalabra': 120, 'Larguísimapalabralarguísima': 190, ha: 14, aranduka: 61.3, 'Ñañembosarái!': 96.85, jaguarete: 61.65 };
  let measured = 0;
  const page = (fonts) => ({ addEventListener() {}, fonts, body: { appendChild(el) { el.parentNode = this; }, removeChild(el) { el.parentNode = null; } },
    createElement: () => { const el = { style: {}, textContent: '', parentNode: null, setAttribute() {},
      getBoundingClientRect() { measured++; return { width: (W13[el.textContent] || 30) * parseFloat(el.style.fontSize) / 13 }; } }; return el; } });
  const keep = { document: global.document, setTimeout: global.setTimeout, ResizeObserver: global.ResizeObserver, getComputedStyle: global.getComputedStyle };
  const timers = [];
  try {
    global.setTimeout = (f) => { timers.push(f); return timers.length; };
    /* the sky's sheet: how a name is drawn */
    const { src, Component: Sky } = board('Sky.dc.html');
    const styles = [...src.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/<div\b([^>]*)>\{\{ u\.name \}\}<\/div>/g)].map((m) => (/style="([^"]*)"/.exec(m[1]) || [])[1] || '');
    const css = (style, k) => { const m = new RegExp('(?:^|;)\\s*' + k + '\\s*:\\s*([^;]+)').exec(style); return m ? m[1].trim() : ''; };
    if (styles.length !== 2) problems.push('Sky.dc.html: the sheet draws a unit\'s name in ' + styles.length + ' places, not 2 (a unit lit, a unit still to play)');
    styles.forEach((st) => {
      if (css(st, 'overflow-wrap') !== 'normal' || css(st, 'word-break') !== 'normal' || !/^(|normal)$/.test(css(st, 'word-wrap')) || !/^(|normal)$/.test(css(st, 'white-space')) || css(st, 'hyphens') === 'auto')
        problems.push('Sky.dc.html: a unit\'s name in the sheet may break inside a word or not wrap at its spaces (overflow-wrap and word-break must be normal): «' + st + '»');
      if (css(st, 'font-size') !== '{{ u.namePx }}' || css(st, 'width') !== '{{ u.nameW }}') problems.push('Sky.dc.html: a unit\'s name in the sheet is not drawn at the size and width it is measured to (font-size {{ u.namePx }}, width {{ u.nameW }}): «' + st + '»');
    });
    global.document = page();
    const self = { fonts: 0 };
    const fit = (name) => Sky.prototype.nameFit.call(self, name);
    [['Maitei', 13, 72], ['Ancho', 12.5, 72], ['Anchísimo', 12, 72], ['Mymbakuéra', 12, 77], ['Larguísimapalabra', 12, 80], ['Ancho ha Maitei', 12.5, 72]].forEach(([name, px, w]) => {
      let f; try { f = fit(name); } catch (e) { f = { px: 'throws ' + e.message }; }
      if (!f || f.px !== px || f.w !== w) problems.push('Sky.dc.html: a name whose widest word is ' + (W13[name.split(' ')[0]] || 30) + ' px at 13 px («' + name + '») is drawn ' + JSON.stringify(f) + ', not ' + px + ' px in ' + w + ' px');
    });
    const fresh = { fonts: 0 };
    Sky.prototype.nameFit.call(fresh, 'Mymbakuéra'); measured = 0; fresh.fonts++; Sky.prototype.nameFit.call(fresh, 'Mymbakuéra');
    if (!measured) problems.push('Sky.dc.html: a name is not measured again once a font comes in (nameFit keeps a measure across fonts)');
    global.document = { addEventListener() {} };
    let bare; try { bare = Sky.prototype.nameFit.call({ fonts: 0 }, 'Mymbakuéra'); } catch (e) { bare = 'throws ' + e.message; }
    if (!bare || bare.px !== 13 || bare.w !== 72) problems.push('Sky.dc.html: where nothing can be measured a name is drawn ' + JSON.stringify(bare) + ', not as before (13 px in 72 px)');
    /* the sheet of 2.º grado, every unit lit, open (as the path's «Jugar otra vez» opens it): each name at the size it
       is measured to; and measured again as each font comes in */
    const fonts = fontSet();
    global.document = page(fonts.api);
    const st = C.sample('g2', 'L2', C.sessions('g2').length);
    Object.assign(st, { grade: 'g2', home: 'g2' });
    const sky = new Sky({ app: Object.assign(C.view(st), { sheet: 'g2' }) });
    const units = (sky.renderVals().sheet || {}).units || [];
    const drawn = units.map((u) => u.name + ' ' + u.namePx + '/' + u.nameW);
    if (units.length !== C.units('g2').length || units.some((u) => u.namePx !== (u.name === 'Mymbakuéra' ? '12px' : '13px') || u.nameW !== (u.name === 'Mymbakuéra' ? '77px' : '72px')))
      problems.push('Sky.dc.html: the sheet of 2.º grado does not draw each name at the size nameFit measures (Mymbakuéra 12px/77px, the others 13px/72px): ' + drawn.join(', '));
    let sets = 0; sky.setState = () => { sets++; };
    sky.componentDidMount();
    const face = { loaded: later() };
    fonts.fire('loading', { fontfaces: [face] }); face.loaded.settle(); fonts.early.loaded.settle(); fonts.fire('loadingdone', {}); fonts.ready.settle();
    if (sky.fonts !== 4 || sets !== 4) problems.push('Sky.dc.html: the sheet\'s names are not measured again as each font comes in (a face loading, one loading as it opened, loadingdone, ready: ' + sky.fonts + ' of 4)');
    sky.componentWillUnmount();
    if ((fonts.on.loading || []).length || (fonts.on.loadingdone || []).length) problems.push('Sky.dc.html leaves its font listeners behind when the sky closes');
    /* the path's header */
    const { Component: Main } = board('Main.dc.html');
    const f2 = fontSet();
    let observed = null, observer = null, disconnected = false;
    global.ResizeObserver = class { constructor(cb) { observer = cb; } observe(el) { observed = el; } disconnect() { disconnected = true; } };
    global.document = page(f2.api);
    const main = new Main({});
    const head = { header: true };
    main.headRef(head);
    let fits = 0;
    main.walk = () => {}; main.fit = () => { fits++; };
    main.componentDidMount();
    const step = (what, act) => { const f0 = fits, n0 = main.fonts; act(); if (fits !== f0 + 1 || main.fonts !== n0 + 1) problems.push('Main.dc.html: the path\'s header is not measured again ' + what); };
    step('as a face comes in (document.fonts «loading», then that face loaded)', () => { const fc = { loaded: later() }; f2.fire('loading', { fontfaces: [fc] }); fc.loaded.settle(); });
    step('when a face that was loading as the path opened comes in', () => f2.early.loaded.settle());
    step('once the faces loading are in («loadingdone»)', () => f2.fire('loadingdone', {}));
    step('when the fonts are ready (document.fonts.ready)', () => f2.ready.settle());
    if (observed !== head) problems.push('Main.dc.html does not watch its header\'s box (a ResizeObserver on the header)');
    step('when the header\'s box changes size (its ResizeObserver, a moment later)', () => { timers.length = 0; if (observer) observer([]); timers.splice(0).forEach((f) => f()); });
    main.componentWillUnmount();
    if ((f2.on.loading || []).length || (f2.on.loadingdone || []).length || (observer && !disconnected)) problems.push('Main.dc.html leaves its font listeners or its observer behind when the path closes');
    /* a measure is kept only for the fonts it was taken in: the title's size, and where Mborevi'i waits */
    const m2 = new Main({});
    m2.titleSize('Purahéi ha kũjererã'); measured = 0; m2.fonts++; m2.titleSize('Purahéi ha kũjererã');
    if (!measured) problems.push('Main.dc.html: the title\'s size is not measured again once a font comes in (titleSize keeps a measure across fonts)');
    /* the title is measured again at the size it is drawn at: where a system hints its fonts, a line's width does not
       follow its size in proportion (on GitHub's runner, as with Chromium's --font-render-hinting medium or full, the
       size worked out from the width at 28 px drew «Ñe'ẽpoty ha maravichu» on two lines). A stand-in ruler: that
       title 294 px wide at 28 px and in proportion below, but 6 px wider between 19 and 28 px (so the size worked out,
       19.5 px, gives a line of 210.75 px); another wider than the header at every size; the rest in proportion */
    {
      const HEAD = +(/const HEAD_W = (\d+);/.exec(fs.readFileSync('project/Main.dc.html', 'utf8')) || [])[1];
      const MIN = +(/const TITLE_MIN = (\d+);/.exec(fs.readFileSync('project/Main.dc.html', 'utf8')) || [])[1];
      const T = 'Ñe\'ẽpoty ha maravichu', LONG = 'Ñe\'ẽjoaju ha ñe\'ẽtéva ha ambue mba\'e';
      /* and a title 4.6 px wider between 19 and 28 px: at the size worked out, 19.5 px, its line (209.35 px) is within
         the header but not within it less 1 px, so it too is drawn a quarter pixel smaller */
      const T2 = 'Ñe\'ẽjoaju ha ñe\'ẽtéva';
      /* and one 12 px wider between 18 and 28 px (216.75, 214.13 and 211.5 px at 19.5, 19.25 and 19 px): made a quarter
         pixel smaller three times, until its line (208.88 px at 18.75 px) is within the header less 1 px */
      const T3 = 'Ñe\'ẽpoty ha ñe\'ẽtéva';
      const wide = (t, px) => (t === T ? 294 * px / 28 + (px > 19 && px < 28 ? 6 : 0) : t === T2 ? 294 * px / 28 + (px > 19 && px < 28 ? 4.6 : 0) : t === T3 ? 294 * px / 28 + (px > 18 && px < 28 ? 12 : 0) : t === LONG ? 20 * px : (W13[t] || 30) * px / 13);
      global.document = { addEventListener() {}, body: { appendChild(el) { el.parentNode = this; }, removeChild(el) { el.parentNode = null; } },
        createElement: () => { const el = { style: {}, textContent: '', parentNode: null, setAttribute() {},
          getBoundingClientRect() { return { width: wide(el.textContent, parseFloat(el.style.fontSize || (/font-size:\s*([\d.]+)px/.exec(el.style.cssText || '') || [])[1])) }; } }; return el; } };
      const size = (t) => { try { return new Main({}).titleSize(t); } catch (e) { return 'throws ' + e.message; } };
      const v = size(T);
      if (!(v >= MIN) || wide(T, v) > HEAD - 1 || (v + 0.25 <= 28 && wide(T, v + 0.25) <= HEAD - 1))
        problems.push('Main.dc.html: a title whose line does not follow its size in proportion (a hinted font) is drawn at ' + v + ' px, ' + (typeof v === 'number' ? wide(T, v).toFixed(1) : '?') + ' px wide in a header of ' + HEAD + ' px: not the largest quarter pixel at which its one line fits (less 1 px), 19.25 px');
      const p = size('Larguísimapalabra');
      if (p !== 22.25) problems.push('Main.dc.html: a title whose line follows its size in proportion is drawn at ' + p + ' px, not 22.25 px (its size worked out from the width at 28 px)');
      if (size('Maitei') !== 28) problems.push('Main.dc.html: a title that fits at 28 px is drawn at ' + size('Maitei') + ' px');
      /* drawn at the largest quarter pixel at which its line is within the header less 1 px (as the header is now: T2
         at 19.25 px, T3 at 18.75 px) */
      const largest = (t, v) => typeof v === 'number' && v >= MIN && wide(t, v) <= HEAD - 1 && !(v + 0.25 <= 28 && wide(t, v + 0.25) <= HEAD - 1);
      [T2, T3].forEach((t) => { const v2 = size(t); if (!largest(t, v2)) problems.push('Main.dc.html: «' + t + '» is drawn at ' + v2 + ' px, its line ' + (typeof v2 === 'number' ? wide(t, v2).toFixed(2) : '?') + ' px in a header of ' + HEAD + ' px: not the largest quarter pixel at which its line is within the header less 1 px (a quarter pixel smaller at a time until it is)'); });
      if (size(LONG) !== MIN) problems.push('Main.dc.html: a title wider than the header at every size is drawn at ' + size(LONG) + ' px, not at TITLE_MIN (' + MIN + ' px)');
    }
    global.getComputedStyle = () => ({});
    let asides = 0;
    const m3 = new Main({});
    m3.headRef({ isConnected: true, getBoundingClientRect: () => ({}), querySelector: () => ({ textContent: 'Purahéi ha kũjererã' }) });
    m3.titleSize = () => 28; m3.setState = () => {}; m3.asideOf = () => { asides++; return { aside: 0, dip: 0 }; };
    m3.fit(); const a1 = asides; m3.fonts++; m3.fit();
    if (!a1 || asides === a1) problems.push('Main.dc.html: where Mborevi\'i waits is not measured again once a font comes in (fit: ' + a1 + ' then ' + asides + ' measures)');
    /* the pairs game's word cards (Pairs.dc.html): how a word is drawn on its card */
    const { src: psrc, Component: Pairs } = board('Pairs.dc.html');
    const pstyles = [...psrc.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/<div\b([^>]*)>\{\{ c\.gn \}\}<\/div>/g)].map((m) => (/style="([^"]*)"/.exec(m[1]) || [])[1] || '');
    if (pstyles.length !== 1) problems.push('Pairs.dc.html: a word card draws its word in ' + pstyles.length + ' places, not 1');
    pstyles.forEach((st) => {
      if (css(st, 'overflow-wrap') !== 'normal' || css(st, 'word-break') !== 'normal' || !/^(|normal)$/.test(css(st, 'word-wrap')) || !/^(|normal)$/.test(css(st, 'white-space')) || css(st, 'hyphens') === 'auto')
        problems.push('Pairs.dc.html: a word card may break its word inside or not wrap it at its spaces (overflow-wrap and word-break must be normal): «' + st + '»');
      if (css(st, 'font-size') !== '{{ c.size }}') problems.push('Pairs.dc.html: a word card does not draw its word at the size it is measured to (font-size {{ c.size }}): «' + st + '»');
    });
    /* the ruler measures a word in the font the card draws it in */
    const fit2 = psrc.slice(psrc.indexOf('wordFit(gn) {'));
    const ruler = (/\.style\.cssText = "([^"]*)"/.exec(fit2) || [])[1] || '';
    const fontOf = (st) => css(st, 'font-family') + ' ' + css(st, 'font-weight');
    if (psrc.indexOf('wordFit(gn) {') < 0 || !pstyles[0] || fontOf(ruler) !== fontOf(pstyles[0])) problems.push('Pairs.dc.html: wordFit does not measure a word in the card\'s font (' + (fontOf(ruler).trim() || 'no ruler') + ', the card ' + fontOf(pstyles[0] || '').trim() + ')');
    global.document = page();
    const pself = { fonts: 0 };
    const wfit = (gn) => { try { return Pairs.prototype.wordFit.call(pself, gn); } catch (e) { return 'throws ' + e.message; } };
    [['Maitei', 32], ['aranduka', 32], ['jaguarete', 32], ['Mymbakuéra', 24.5], ['Ñañembosarái!', 21], ['Larguísimapalabra', 17], ['Larguísimapalabralarguísima', 12], ['Che aranduka', 32]].forEach(([gn, px]) => {
      const f = wfit(gn);
      if (f !== px) problems.push('Pairs.dc.html: a word card whose widest word is ' + 2 * (W13[gn.split(' ').pop()] || 30) + ' px at 26 px («' + gn + '») is drawn at ' + JSON.stringify(f) + ' px, not ' + px + ' (32 px, half a pixel smaller at a time to fit 157 px, never under 12)');
    });
    const pfresh = { fonts: 0 };
    Pairs.prototype.wordFit.call(pfresh, 'aranduka'); measured = 0; pfresh.fonts++; Pairs.prototype.wordFit.call(pfresh, 'aranduka');
    if (!measured) problems.push('Pairs.dc.html: a word card is not measured again once a font comes in (wordFit keeps a measure across fonts)');
    /* where nothing can be measured (no page, or a page not laid out): from the longest word's letters */
    const before = [['Maitei', 32], ['aranduka', 32], ['Mymbakuéra', 26], ['Ñañembosarái!', 20]];
    [['no page', { addEventListener() {} }], ['a page not laid out', Object.assign(page(), { createElement: () => ({ style: {}, setAttribute() {}, getBoundingClientRect: () => ({ width: 0 }) }) })]].forEach(([what, doc]) => {
      global.document = doc;
      const got = before.map(([gn]) => { try { return Pairs.prototype.wordFit.call({ fonts: 0 }, gn); } catch (e) { return 'throws ' + e.message; } });
      if (got.join() !== before.map((x) => x[1]).join()) problems.push('Pairs.dc.html: with ' + what + ' the word cards are drawn at ' + got.join(', ') + ' px, not as its letters ask (' + before.map((x) => x[0] + ' ' + x[1]).join(', ') + ')');
    });
    /* a reader's night with the pairs game (2.º grado, Guarani at home), every card face up: each word card at the size
       wordFit measures; and measured again as each font comes in, the listeners gone once the game closes */
    const f3 = fontSet();
    global.document = page(f3.api);
    const pst = C.sample('g2', 'L1', C.sessions('g2').findIndex((x) => x.id === 'g2u01n2'));
    Object.assign(pst, { home: 'g2', cur: 'g2u01n2', game: 'pairs' });
    const pairs = new Pairs({ app: C.view(pst) });
    pairs.state = Object.assign({}, pairs.state, { open: [0, 1, 2, 3, 4, 5] });
    const pv = pairs.renderVals();
    const wcards = (pv.cards || []).filter((c) => c.showWord);
    const want = wcards.map((c) => c.gn + ' ' + Pairs.prototype.wordFit.call({ fonts: 0 }, c.gn) + 'px');
    if (!wcards.length || wcards.map((c) => c.gn + ' ' + c.size).join(', ') !== want.join(', ')) problems.push('Pairs.dc.html: a reader\'s word cards face up are not drawn at the size wordFit measures: ' + (wcards.map((c) => c.gn + ' ' + c.size).join(', ') || 'no word card') + ' (' + want.join(', ') + ')');
    let psets = 0; pairs.setState = () => { psets++; };
    pairs.componentDidMount();
    const pface = { loaded: later() };
    f3.fire('loading', { fontfaces: [pface] }); pface.loaded.settle(); f3.early.loaded.settle(); f3.fire('loadingdone', {}); f3.ready.settle();
    if (pairs.fonts !== 4 || psets !== 4) problems.push('Pairs.dc.html: the word cards are not measured again as each font comes in (a face loading, one loading as it opened, loadingdone, ready: ' + pairs.fonts + ' of 4, ' + psets + ' drawn anew)');
    const pruler = pairs.ruler;
    pairs.componentWillUnmount();
    if ((f3.on.loading || []).length || (f3.on.loadingdone || []).length) problems.push('Pairs.dc.html leaves its font listeners behind when the game closes');
    if (pruler && pruler.parentNode) problems.push('Pairs.dc.html leaves its ruler on the page when the game closes');
  } catch (e) {
    problems.push('the sky\'s sheet and the path\'s header could not be measured in Node: ' + (e && e.stack || e));
  } finally {
    Object.keys(keep).forEach((k) => { if (keep[k] === undefined) delete global[k]; else global[k] = keep[k]; });
  }
}
console.log(first.length + ' boards asked for at once and ' + later.length + ' once the app is there; App shows ' + want.length + '; ' + links + ' links of the boards lead to a file that is there');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

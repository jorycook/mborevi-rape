/* Are the tests awake? Small faults, each of a kind a slip of the hand could make, are put into a copy of the app one at
   a time, and the test named beside each must fail. A test that says «no problems» with its fault in place does not hold
   what it says it holds. (Two hundred green lights tell nothing of a light that cannot turn red.)
   - The copy is made in the computer's folder for temporary files, one for each of four at once, and taken away at the
     end: the project itself is never touched.
   - A fault whose text is no longer in its file, or is there twice, is told too: the code has changed, and the fault is
     to be written again beside it.
   - Those of index.html are seen only in a browser (Playwright: docs/preview.md): with --site, by the parts of
     tools/render/site-checks.js named beside them.
   To run before a release, and after a change to a test or to what it holds. About three minutes; with --site, five more.
   Usage: node tests/faults.js [--site] [--list] [WORD…]   (with words: the faults whose line has one of them) */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const B = (name) => 'project/' + name + '.dc.html', C = 'project/tp-course.js', G = 'project/tp-grades.js', SITE = 'index.html';

/* what a child would meet · the file · what is there · what is put in its place · the test that must tell */
const FAULTS = [
  /* the engine: what is asked, and beside what */
  ['the word just asked is asked again at once', C, "    if (more[0] === list[list.length - 1]) more.push(more.shift());\n", '', 'test-engine.js'],
  ['every wrong picture is of an earlier night: tonight\'s only one is the answer', C, "Math.min(n, out.length + 1), tonight);", 'n, tonight);', 'test-engine.js'],
  ['a wrong picture is of a night to come', C, "fill(bands[1].concat(bands[2]), 'o'", "fill(bands[3].concat(bands[1], bands[2]), 'o'", 'test-engine.js'],
  ['meat, which is red, is a wrong picture of red', C, "'c-pytã': ['juru', \"so'o\"],", "'c-pytã': ['juru'],", 'test-engine.js'],
  ['the child asleep under the stars is a wrong picture of the star', C, "'tandepyhare', 'ake', 'akaru-pyhare', 'n1'", "'tandepyhare', 'n1'", 'test-engine.js'],
  ['the bone in the meat is a wrong picture of the bone', C, ", kangue: [\"so'o\"]", '', 'test-engine.js'],
  ['a screen reader reads a spelling with a mark as the one without', C, 'return m[2].test(t) ? m[0] : m[1]; });', 'return m[2].test(t) ? m[1] : m[0]; });', 'test-engine.js'],
  ['the words from before are all of the grade before, every night', C, 'take(before, 1);', 'take(before, C.RECALL.most);', 'test-recall.js'],
  ['every night of «¿Dónde está?» has the name of the night of orders', C, "k === 'place' && s && s.data && s.data.orders ? 'house' : k", "k === 'place' ? 'house' : k", 'test-engine.js'],
  ['the fireflies and the day have each other\'s picture', C, "screen: 'Jars', skill: 'ahendu', pic: 'g:jars'", "screen: 'Jars', skill: 'ahendu', pic: 'g:day'", 'test-pics.js'],
  ['the end of the day wishes no good night', C, "es: '¡Que tengas buenas noches!'", "es: '¡El cielo se llenó de luciérnagas!'", 'test-g3-unit4.js'],
  ['the big star shows the morning where the afternoon is said', C, "{ gn: 'pyhareve', es: 'a la mañana', pic: 'ára-pyhareve' }, { gn: \"ka'aru\", es: 'a la tarde', pic: \"ára-ka'aru\" }", "{ gn: 'pyhareve', es: 'a la mañana', pic: \"ára-ka'aru\" }, { gn: \"ka'aru\", es: 'a la tarde', pic: 'ára-pyhareve' }", 'test-bigstar.js'],
  ['the big star tells the meaning of a word whose first letter it asks', C, "hide: mode === 'first' || mode === 'start' };", 'hide: false };', 'test-engine.js'],
  ['a right guess in «¿Sí o no?» takes a word missed off those to go over', C, "ok && st.game === 'yesno' ? st.missed : ", '', 'test-engine.js'],
  /* listen and choose */
  ['after a mistake he says the word asked, not what the picture tapped is called', B('Pick'), "const own = 'w:' + C.fold(o.gn || '')", "const own = 'w:' + C.fold(target.gn || '')", 'test-games.js pick'],
  ['the card named after a mistake is not lit', B('Pick'), 'this.setState({ naming: k }); C.listen(this, own);', 'C.listen(this, own);', 'test-games.js pick'],
  ['the picture tapped is kept to go over, not the word missed', B('Pick'), 'act.tried(target.gn, isT, target.of);', 'act.tried(o.gn, isT, target.of);', 'test-recall.js'],
  ['a right answer sounds as a mistake', B('Pick'), "if (isT) {\nthis.beep('right');\n/* the word once more", "if (isT) {\nthis.beep('wrong');\n/* the word once more", 'test-games.js pick'],
  ['the card tapped no longer shows its word', B('Pick'), "wordOn: tapped, head: tapped ? o.gn : ''", "wordOn: false, head: tapped ? o.gn : ''", 'test-games.js pick'],
  ['three pictures, not four, from 1.º grado on', B('Pick'), 'four ? 3 : 2, s.id', '2, s.id', 'test-games.js pick'],
  ['the next round cuts off a long word that has just been praised', B('Pick'), 'const wait = Math.max(task ? 1600 : 1100, word && S.ms ? S.ms(after) + (task ? 700 : 400) : 0);\nthis.setState({ right: true, oops: false, naming: -1,', 'const wait = task ? 1600 : 1100;\nthis.setState({ right: true, oops: false, naming: -1,', 'test-heard.js'],
  ['a screen reader is not told which answer glows after two misses', B('Pick'), "(hint && isT ? ', brilla' : '')", "''", 'test-games.js pick'],
  /* the star catching */
  ['a star missed is not kept to go over', B('Catch'), 'if (this.props.act && this.props.act.tried && !st.wrong.length) this.props.act.tried(P.rounds[r].target.gn, false);', '', 'test-recall.js'],
  ['after a mistake he names another star', B('Catch'), "'w:' + C.fold((P.rounds[r].stars[z] || {}).gn || '');", "'w:' + C.fold((P.rounds[r].stars[0] || {}).gn || '');", 'test-games.js catch'],
  ['the star caught flies away from the jar', B('Catch'), '(844 - JAR[1] + c[1])', '(844 + JAR[1] + c[1])', 'test-seen.js'],
  ['the stars lie over one another', B('Catch'), 'const BIG = { 3: 180, 4: 172 };', 'const BIG = { 3: 250, 4: 250 };', 'test-seen.js'],
  /* the fireflies */
  ['the right jar sounds as a mistake', B('Jars'), "this.missed = null;\nthis.beep('right');", "this.missed = null;\nthis.beep('wrong');", 'test-games.js jars'],
  ['the word found is written with its letters out of place', B('Jars'), '{{ word.b }}</span>{{ word.c }}</span>', '{{ word.c }}</span>{{ word.b }}</span>', 'test-seen.js'],
  ['a tap on the firefly\'s picture says nothing', B('Jars'), '<button type="button" onClick="{{ listen }}" aria-label="{{ listenAria }}"', '<button type="button" aria-label="{{ listenAria }}"', 'test-seen.js'],
  ['the next firefly comes before a long word is over', B('Jars'), 'const wait = Math.max(1900, said && S.ms ? S.ms(key) + 900 : 0);', 'const wait = 1900;', 'test-heard.js'],
  ['the lids are of other colours than the letters', B('Jars'), 'tint: TINT[j % TINT.length]', 'tint: TINT[(j + 1) % TINT.length]', 'test-seen.js'],
  /* the day */
  ['the small sky of the night has the sun, and those of the day the moon', B('Day'), "sun: t === 'pyhare' ? 0 : 1, moon: t === 'pyhare' ? 1 : 0,", "sun: t === 'pyhare' ? 1 : 0, moon: t === 'pyhare' ? 0 : 1,", 'test-day.js'],
  ['the morning is called «la tarde» after a mistake', B('Day'), "ground: '#7CC47A', es: 'la mañana'", "ground: '#7CC47A', es: 'la tarde'", 'test-day.js'],
  ['no moon comes up at night', B('Day'), 'pyhare: { turn: 164,', 'pyhare: { turn: 84,', 'test-day.js'],
  ['the sun goes down in the east', B('Day'), "\"ka'aru\": { turn: 38,", "\"ka'aru\": { turn: 322,", 'test-day.js'],
  ['the hour is written at the wrong end of the sentence', B('Day'), '{{ order.b }}</span>{{ order.c }}</div>', '{{ order.c }}</span>{{ order.b }}</div>', 'test-seen.js'],
  /* the letters */
  ['it asks how a word begins where a letter inside it is missing', B('Letters'), '(hideGloss ? C.LETTER_ASK.starts : C.LETTER_ASK.written)', '(hideGloss ? C.LETTER_ASK.written : C.LETTER_ASK.starts)', 'flow-test2.js'],
  ['«look well» is said where the answer is in the ear', B('Letters'), 'const ear = voiced && !spelt;', 'const ear = !voiced && !spelt;', 'test-games.js letters'],
  ['the second half of a night\'s rule is not shown', B('Letters'), 'rule2: Object.assign({ on: !!R.rule.two,', 'rule2: Object.assign({ on: false,', 'flow-test2.js'],
  /* the big star */
  ['the letter found does not land in its space', B('Check'), "b: lt && st.right ? lt.b : ''", "b: ''", 'test-games.js check'],
  ['after a mistake it names the right picture', B('Check'), "const his = 'w:' + C.fold(o.gn || '')", "const his = 'w:' + C.fold(target.gn || '')", 'test-games.js check'],
  ['a word missed there is not kept to go over', B('Check'), "if (kind === 'word' && !now.wrong.length && act && act.tried) act.tried(target.gn, isT);", "if (kind === 'word' && !now.wrong.length && act && act.tried && isT) act.tried(target.gn, isT);", 'test-bigstar.js'],
  ['the card named after a mistake stays lit', B('Check'), 'if (names) this.setState({ naming: -1 });\nreplay();', 'replay();', 'test-games.js check'],
  /* tonight, the first game, the speaking game */
  ['each of tonight\'s games has the picture of the next', B('Tonight'), "const pic = C.pic(G !== C.GAMES[k] ? 'g:pick' : G.pic || '');", "const pic = C.pic((C.GAMES[keys[(i + 1) % keys.length]] || G).pic || '');", 'test-seen.js'],
  ['a letter is on another jar\'s colour in the first game', B('Meet'), 'tint: cut ? C.JARS[cut.jar % C.JARS.length]', 'tint: cut ? C.JARS[(cut.jar + 1) % C.JARS.length]', 'test-seen.js'],
  ['the letter marked is not the letter', B('Meet'), '{{ card.b }}</span>{{ card.c }}</div></sc-if>', '{{ card.c }}</span>{{ card.b }}</div></sc-if>', 'test-seen.js'],
  ['«Ndeháma!» is said each time the microphone bounces', B('Say'), 'if (!this.called) { this.called = true;', 'if (true) { this.called = true;', 'test-help.js'],
  /* the lessons */
  ['the beans have the picture of the peanuts', G, "w('kumanda', 'poroto', 'kumanda', ['ku', 'ma', 'nda'])", "w('kumanda', 'poroto', 'manduvi', ['ku', 'ma', 'nda'])", 'test-pics.js'],
  ['the big star takes for a mistake what may come first in the morning too', G, "steps: true, foils: ['Ake', 'Akaru pyhare'],", 'steps: true,', 'test-bigstar.js'],
  /* the page round the boards: seen in a browser */
  ['a screen that says how short it can be is not drawn so', SITE, 'if (is !== list || n !== need) {', 'if (is !== list) {', '67', 'site'],
  ['a screen left does not give back its height', SITE, "n = (el && +el.getAttribute('data-need')) || 844;", "n = (el && +el.getAttribute('data-need')) || need;", '67', 'site'],
  ['the empty strip is taken off at the wrong end, and the foot of the screen is cut', SITE, "'translateY(' + -top * s + 'px) '", "'translateY(' + top * s + 'px) '", '67', 'site'],
  ['on a phone with larger letters the button that goes on is cut off a long card', SITE, 'larger ? reach() :', 'larger ? 844 :', '67', 'site'],
  ['on a large phone held sideways the note to turn it comes and goes from game to game', SITE, 'h * zoom < 450 && side >= 120', 's < 0.6 && side >= 120', '68', 'site'],
  ['in a tablet\'s window the band of the sky ends in a straight edge', SITE, "side > 1 ? '0' : '1'", "'1'", '67', 'site'],
  ['the browser\'s offer to install the app is not kept', SITE, "window.addEventListener('beforeinstallprompt', function (e) { offer = e;", "window.addEventListener('beforeinstallprompt', function (e) { offer = null;", '69', 'site'],
  ['on paper the list is cut at the height of the window', SITE, '#frame [style*="--list-h"], #frame [style*="overflow-y"] { display: block', '#frame [style*="--long"] { display: block', '69', 'site']
];

const args = process.argv.slice(2), words = args.filter((a) => !/^--/.test(a)).map((w) => w.toLowerCase()), has = (o) => args.indexOf(o) >= 0;
const mine = FAULTS.filter((f) => !words.length || words.some((w) => (f[0] + ' ' + f[1] + ' ' + f[4]).toLowerCase().indexOf(w) >= 0));
const chosen = mine.filter((f) => f[5] !== 'site' || has('--site'));
if (has('--list')) { mine.forEach((f) => console.log(f[1] + ' · ' + f[0] + ' · ' + (f[5] ? 'site-checks.js ' : '') + f[4])); process.exit(0); }

const problems = [];
/* each fault fits its file as it is today */
const fits = chosen.filter(([name, file, from]) => {
  const n = fs.readFileSync(path.join(ROOT, file), 'utf8').split(from).length - 1;
  if (n !== 1) problems.push('«' + name + '» no longer fits ' + file + ': its text is there ' + n + ' times');
  return n === 1;
});
/* the copies: what git keeps, and what is new and not ignored */
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'faults-'));
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, maxBuffer: 1e8 }).toString().split('\0').filter((f) => f && !/^docs\/.*\.(png|jpg|webp)$/.test(f) && fs.existsSync(path.join(ROOT, f)));
const copy = (k) => {
  const at = path.join(home, String(k));
  files.forEach((f) => { fs.mkdirSync(path.dirname(path.join(at, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(at, f)); });
  return at;
};
const run = (cmd, params, at, env) => new Promise((done) => {
  const p = spawn(cmd, params, { cwd: at, env: Object.assign({}, process.env, env), stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => done({ code, out }));
});
/* the site as it is in a copy, on a port of its own (0: any that is free) */
const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const serve = (at) => new Promise((ready) => {
  const s = require('http').createServer((req, res) => {
    const f = path.join(at, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (f.indexOf(at) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  }).listen(0, '127.0.0.1', () => ready(s));
});
const tell = (out) => { const l = out.split('\n').map((x) => x.trim()).filter(Boolean), k = l.findIndex((x) => /^PROBLEMS|^FAIL|Error:/.test(x)); return (l[/^PROBLEMS/.test(l[k] || '') ? k + 1 : k] || l[l.length - 1] || '').slice(0, 150); };
let seen = 0;
const one = async (at, [name, file, from, to, test, where]) => {
  const f = path.join(at, file), was = fs.readFileSync(f, 'utf8'), began = Date.now();
  fs.writeFileSync(f, was.replace(from, () => to));
  let r;
  try {
    if (where === 'site') {
      const s = await serve(at);
      /* (Playwright may be in the project's own node_modules, which a copy has not) */
      const mods = [process.env.NODE_PATH, path.join(ROOT, 'node_modules')].filter(Boolean).join(path.delimiter);
      r = await run('node', ['tools/render/site-checks.js'], at, { BASE: 'http://127.0.0.1:' + s.address().port + '/', ONLY: test, NODE_PATH: mods });
      s.closeAllConnections(); s.close();
    } else r = await run('node', ['tests/' + test.split(' ')[0]].concat(test.split(' ').slice(1)), at);
  } finally { fs.writeFileSync(f, was); }
  /* a test that stops with an error of its own (not of the fault's file) has seen nothing */
  const broken = /SyntaxError|Cannot find module|ENOENT/.test(r.out);
  if (r.code && !broken) seen++;
  else problems.push('«' + name + '» (' + file + '): ' + test + (broken ? ' did not run: ' + tell(r.out) : ' does not see it'));
  console.log((r.code && !broken ? 'seen  ' : 'NOT   ') + name + ' · ' + test + ' (' + Math.round((Date.now() - began) / 1000) + ' s)' + (r.code ? ': ' + tell(r.out) : ''));
};
(async () => {
  /* (the longest first; in a browser, one at a time: two at once would slow each other's waits) */
  const slow = (t) => (/test-help|check$/.test(t) ? 3 : /test-recall|pick|bigstar/.test(t) ? 2 : 1);
  const queue = fits.filter((f) => f[5] !== 'site').sort((a, b) => slow(b[4]) - slow(a[4])), last = fits.filter((f) => f[5] === 'site');
  try {
    await Promise.all(Array.from({ length: Math.min(4, os.cpus().length, queue.length) }, async (x, k) => { const at = copy(k); while (queue.length) await one(at, queue.shift()); }));
    if (last.length) { const at = copy('site'); for (const f of last) await one(at, f); }
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
  console.log(seen + ' of ' + chosen.length + ' faults seen' + (mine.length > chosen.length ? ' (' + (mine.length - chosen.length) + ' more need a browser: --site)' : ''));
  console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
  process.exitCode = problems.length ? 1 : 0;
})();

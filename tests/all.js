/* Every test there is, several at once: the command to give before a push, and the one GitHub gives (ci.yml).
     node tests/all.js             what Node does alone: every tests/test-*.js, each grade played from end to end in each
                                   track (flow-test.js), and every board's logic (runlogic.js), also on the steps below
     node tests/all.js --screens   what a browser draws (Playwright: docs/preview.md): five nights played through the
                                   site's start page, the layout passes, every game in a short window, the clips
     node tests/all.js --site      what the site adds, every part of tools/render/site-checks.js
   With words, only those whose name has one of them (node tests/all.js jars day); --list tells their names and runs none.
   (A word that ends in a figure ends there: 'part 9' is not part 90.)
   As many at once as the computer has processors, but three where each opens a browser of its own (JOBS=1: one after
   another). Each is told as it ends, with its seconds; what those that failed have said comes at the end, whole. It
   exits with code 1 when one fails, and with 2 when no name has the words. */
const { spawn } = require('child_process'), fs = require('fs'), net = require('net'), os = require('os'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const args = process.argv.slice(2), has = (o) => args.indexOf(o) >= 0, words = args.filter((a) => !/^--/.test(a)).map((w) => w.toLowerCase());
const RENDER = 'tools/render/';

/* the steps of the app whose board is run on them besides its own sample (TP_SAMPLE: docs/tests.md): the id of a night or
   of a big star, its game, the track, the voice off, and the board that shows it */
const STEPS = [
  /* 2.º grado's unit 6: the rhyme game, the poem's hidden word, the tongue twister, the song, the first game on the poem's
     night (its text card follows the words) and the big star that asks about the texts */
  ['g2u06n1', 'rhyme', 'L2', '', 'Pick'], ['g2u06n1', 'say', 'L2', '', 'Say'], ['g2u06n2', 'twister', 'L1', 'off', 'Say'],
  ['g2u06n3', 'song', 'BI', '', 'Say'], ['g2u06n1', '', 'L2', '', 'Meet'], ['g2u06c', '', 'L2', '', 'Check'],
  /* 3.º grado's unit 1: the first game with what each thing is used for, what a task needs, the house at night, the recipe
     in order, a sentence to build, and the big star that asks about the tasks and the recipe */
  ['g3u01n1', '', 'L2', '', 'Meet'], ['g3u01n1', 'use', 'L2', '', 'Pick'], ['g3u01n2', 'house', 'L1', 'off', 'House'],
  ['g3u01n3', 'steps', 'L2', '', 'Order'], ['g3u01n3', 'sentence', 'BI', '', 'Build'], ['g3u01c', '', 'L2', '', 'Check'],
  /* its unit 2: a tale told, its pictures in order, its map of questions, a story made, the race said with Mborevi'i, and
     the big star that asks about the tales */
  ['g3u02n1', 'tale', 'L2', '', 'Story'], ['g3u02n1', 'order', 'L2', '', 'Order'], ['g3u02n2', 'wh', 'L1', 'off', 'Map'],
  ['g3u02n3', 'make', 'BI', '', 'Make'], ['g3u02n3', 'say', 'L2', '', 'Say'], ['g3u02c', '', 'L2', '', 'Check'],
  /* its units 3 and 4: the letters of two marked on a card, the fireflies with three jars, the missing letter, the
     morning's steps, the day, a sentence to build, and both big stars */
  ['g3u03n1', '', 'L2', '', 'Meet'], ['g3u03n3', 'jars', 'L1', 'off', 'Jars'], ['g3u03n2', 'letters', 'L2', '', 'Letters'],
  ['g3u04n1', 'steps', 'L2', '', 'Order'], ['g3u04n2', 'day', 'BI', 'off', 'Day'], ['g3u04n3', 'sentence', 'L2', '', 'Build'],
  ['g3u03c', '', 'L2', '', 'Check'], ['g3u04c', '', 'L2', '', 'Check'],
  /* its unit 5: a legend told, why somebody does what it does, the map with why and how someone feels, the rhea of
     stars, and its big star */
  ['g3u05n1', 'tale', 'L2', '', 'Story'], ['g3u05n1', 'why', 'BI', '', 'Why'], ['g3u05n2', 'wh', 'L2', '', 'Map'],
  ['g3u05n3', 'stars', 'L1', 'off', 'Stars'], ['g3u05c', '', 'L2', '', 'Check'],
  /* its unit 6: who it is, the riddles, one of the child's own, the poem line by line, one of the child's own, and its
     big star */
  ['g3u06n1', 'who', 'L2', '', 'Who'], ['g3u06n2', 'riddle', 'BI', '', 'Riddle'], ['g3u06n2', 'mine', 'L2', '', 'Mine'],
  ['g3u06n3', '', 'L2', '', 'Meet'], ['g3u06n3', 'verse', 'L1', 'off', 'Verse'], ['g3u06c', '', 'L2', '', 'Check'],
  /* the words from before that a night opens with, heard and read */
  ['g1u02n3', 'recall', 'L2', '', 'Pick'], ['g1u04n1', 'recall', 'L1', '', 'Pick']
];
const files = (dir, is) => fs.readdirSync(dir).filter((f) => is.test(f)).sort();
const node = (name, env) => ({ name, cmd: process.execPath, params: name.split(' '), env: env || {} });

/* what runs: each a line of its own, with a name that is the command itself */
const inNode = () => [].concat(
  files('tests', /^test-.*\.js$/).filter((f) => f !== 'test-clips.js').map((f) => node('tests/' + f)),
  [node('tools/audio/voiced.js --check')],
  [].concat(...['L1', 'L2', 'BI'].map((t) => ['pre', 'g1', 'g2', 'g3'].map((g) => node('tests/flow-test.js ' + t + ' ' + g, { QUIET: '1' })))),
  [node('tests/flow-test2.js')],
  files('project', /\.dc\.html$/).map((f) => node('tests/runlogic.js project/' + f)),
  STEPS.map(([id, game, track, off, board]) => {
    const step = Object.assign({ id }, game ? { game } : {}, { track }, off ? { voice: false } : {});
    return Object.assign(node('tests/runlogic.js project/' + board + '.dc.html', { TP_SAMPLE: JSON.stringify(step) }), { more: ' on ' + [id, game, track].filter(Boolean).join(' ') + (off ? ', the voice off' : '') });
  }));
const site = (name, env) => Object.assign(node(RENDER + name, env), { served: true });
const inScreens = () => [].concat(
  ['unit6', 'ends', 'riddles', 'tales', 'legends', 'g3', 'jars', 'day', 'screens', 'boards', 'words', 'heads'].map((pass) => site('overflow.js --' + pass)),
  [site('fits.js')],
  [1, 2, 3, 4, 5].map((k) => Object.assign(site('walk-site.js', { SITE: '1', PART: String(k) }), { more: ', night ' + k + ' of 5', bad: /^(stopped|pageerror)/m })),
  [site('site-images.js --check'), node('tests/test-clips.js')]);
/* (the parts are those that the file has: a new one is run without being named here) */
const inSite = () => [...new Set((fs.readFileSync(RENDER + 'site-checks.js', 'utf8').match(/\bwant\(\d+\)/g) || []).map((x) => +x.slice(5, -1)))].sort((a, b) => a - b)
  .map((k) => Object.assign(site('site-checks.js', { ONLY: String(k) }), { more: ', part ' + k }));

/* the ones that take longest go first, so that none of them is left to run alone at the end */
const LONG = ['test-games', 'test-help', 'test-roles', 'test-ear', 'test-players', 'test-mix', 'test-lost', 'test-bigstar', 'test-u6-say', 'test-yesno', 'test-tales',
  '--unit6', '--ends', 'fits.js', '--riddles', '--jars', '--day', '--legends', '--tales', '--g3', 'walk-site.js', '--screens',
  'part 22', 'part 31', 'part 34', 'part 81', 'part 12', 'part 79', 'part 33', 'part 13', 'part 78'];
const rank = (t) => { const k = LONG.findIndex((x) => (t.name + (t.more || '')).indexOf(x) >= 0); return k < 0 ? LONG.length : k; };
const screens = has('--screens') || has('--site');
const known = ['--screens', '--site', '--list'], odd = args.filter((a) => /^--/.test(a) && known.indexOf(a) < 0);
if (odd.length) { console.error('no such option: ' + odd.join(' ')); process.exit(2); }
const says = (name, w) => name.split(w).slice(1).some((rest) => !/\d$/.test(w) || !/^\d/.test(rest));
const all = (has('--site') ? inSite() : has('--screens') ? inScreens() : inNode())
  .filter((t) => !words.length || words.some((w) => says((t.name + (t.more || '')).toLowerCase(), w)));
if (!all.length) { console.error('nothing here has ' + words.join(' or ') + ' in its name (--list tells them)'); process.exit(2); }
if (has('--list')) { all.forEach((t) => console.log(t.name + (t.more || ''))); process.exit(0); }

/* the site on a port of its own for each that asks for it, one folder down as GitHub serves it, so that an address from
   the root of the server finds nothing here either. (The folder above holds a link to this one and nothing more; it is
   taken away at the end) */
const DOWN = 'mborevi-rape', above = screens ? fs.mkdtempSync(path.join(os.tmpdir(), 'site-')) : '';
if (above) {
  const link = path.join(above, DOWN);
  fs.symlinkSync(process.cwd(), link, 'junction');
  process.on('exit', () => { fs.unlinkSync(link); fs.rmdirSync(above); });
}
const free = () => new Promise((done) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)); }); });
const answers = (at) => new Promise((done) => {
  const ask = require('http').get(at + 'index.html', (r) => { r.resume(); done(r.statusCode === 200); });
  ask.on('error', () => done(false));
});
const servers = new Set(), stop = (s) => { servers.delete(s); s.kill(); };
const serve = async () => {
  const port = String(await free()), at = 'http://127.0.0.1:' + port + '/' + DOWN + '/';
  const s = spawn('python3', ['-m', 'http.server', port, '--bind', '127.0.0.1'], { cwd: above, stdio: 'ignore' });
  s.on('error', () => {}); servers.add(s);
  for (let k = 0; k < 100 && !(await answers(at)); k++) await new Promise((r) => setTimeout(r, 100));
  return { s, at };
};
['SIGINT', 'SIGTERM'].forEach((x) => process.on(x, () => { servers.forEach(stop); process.exit(130); }));

const failed = [], began = Date.now(), secs = (t) => Math.round((Date.now() - t) / 1000);
const one = async (t) => {
  const from = Date.now(), on = t.served ? await serve() : null;
  const r = await new Promise((done) => {
    const p = spawn(t.cmd, t.params, { env: Object.assign({}, process.env, t.env, on ? { BASE: on.at } : {}), stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('error', (e) => done({ code: 1, out: out + e })); p.on('close', (code) => done({ code, out }));
  });
  if (on) stop(on.s);
  const bad = r.code !== 0 || (t.bad && t.bad.test(r.out)), last = r.out.trim().split('\n').pop() || '';
  if (bad) failed.push({ t, code: r.code, out: r.out.trim() });
  console.log((bad ? 'FAILS' : 'ok   ') + String(secs(from)).padStart(5) + ' s  ' + t.name + (t.more || '') + (last && !bad ? ' · ' + last.slice(0, 120) : ''));
};
(async () => {
  const queue = all.slice().sort((a, b) => rank(a) - rank(b)), cores = os.cpus().length;
  const jobs = Math.max(1, Math.min(queue.length, +process.env.JOBS || (screens ? Math.min(3, cores) : cores)));
  await Promise.all(Array.from({ length: jobs }, async () => { while (queue.length) await one(queue.shift()); }));
  failed.forEach(({ t, code, out }) => {
    const l = out.split('\n');
    console.log('\n== ' + t.name + (t.more || '') + ' (exit ' + code + ')\n' + (l.length > 400 ? l.slice(0, 300).join('\n') + '\n… ' + (l.length - 400) + ' lines more …\n' + l.slice(-100).join('\n') : out));
  });
  const s = secs(began);
  console.log('\n' + (all.length - failed.length) + ' of ' + all.length + ' right, ' + jobs + ' at once, in ' + (s < 90 ? s + ' s' : Math.round(s / 60) + ' min') + (failed.length ? '. Failed: ' + failed.map(({ t }) => t.name + (t.more || '')).join('; ') : ''));
  process.exitCode = failed.length ? 1 : 0;
})();

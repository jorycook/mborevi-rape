/* The big star of every unit, as Check deals it: its questions (the attempt's words, in their order, the ones brought
   back from earlier units marked) and, round by round, whether the question is heard or read and the three pictures it
   shows, in their order. Every unit that was written before 2.º grado's unit 6 (the songs, rhymes and tongue twisters)
   must deal exactly what tests/bigstar.json says: the snapshot was taken from Check as it was before the rhyme and line
   questions came, on every track, with three salts (three attempts), every unit before it lit (C.sample) and none lit
   (no word brought back, the unit's own words in their place). A unit added later is not in the snapshot and is not
   compared. node tests/test-bigstar.js --write takes the snapshot again: only for a change meant to change the big star
   of the units written before, such as a held clip approved (what is asked by ear follows the voice index). */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
global.setTimeout = () => 0; global.clearTimeout = () => {};
const load = (name) => { const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8'); const js = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1]; return new Function(js + '\nreturn Component;')(); };
const Check = load('Check');
const act = Object.assign({}, C.handlers(() => ({}), () => {}), { finish() {}, checked() {}, go() {}, open() {} });
const FILE = 'tests/bigstar.json';
const TRACKS = ['L1', 'L2', 'BI'];
const SALTS = ['', 'a', 'b'];
const problems = [];

/* the units of the snapshot: every big star that can be played, but 2.º grado's unit 6 (new with the snapshot) */
const NEW = ['g2u06c'];
const units = () => C.ORDER().flatMap((g) => C.sessions(g).map((s, at) => ({ s, at })).filter(({ s }) => s.kind === 'check' && s.ready && NEW.indexOf(s.id) < 0));

/* one attempt as the board deals it: its questions, then each round heard (L) or read (R), its word (* when brought
   back from an earlier unit) and its pictures in their order */
function attempt(s, at, track, salt, lit) {
  window.__tpSalt = salt;
  const st = Object.assign(C.sample(s.grade, track, at), { cur: s.id, game: null });
  if (!lit) st.checks = {};
  const c = new Check({ app: C.view(st), act });
  c.renderVals();
  const qs = c.qList || [];
  return qs.map((q, r) => {
    c.state = Object.assign({}, c.state, { r });
    const v = c.renderVals();
    return (v.readMode ? 'R ' : 'L ') + (q.review ? '*' : '') + q.gn + ' @' + q.picKey + ' | ' + v.options.map((o) => o.key).join(', ');
  });
}
const deal = () => {
  const out = {};
  units().forEach(({ s, at }) => TRACKS.forEach((track) => SALTS.forEach((salt) => [true, false].forEach((lit) => {
    out[s.id + ' ' + track + ' «' + salt + '»' + (lit ? '' : ' none lit')] = attempt(s, at, track, salt, lit);
  }))));
  window.__tpSalt = '';
  return out;
};

if (process.argv.includes('--write')) {
  const out = deal();
  fs.writeFileSync(FILE, JSON.stringify(out, null, 1) + '\n');
  console.log('wrote ' + FILE + ': ' + Object.keys(out).length + ' attempts');
  process.exit(0);
}

const want = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const got = deal();
let same = 0;
Object.keys(want).forEach((k) => {
  const a = want[k], b = got[k];
  if (!b) { problems.push(k + ': no longer dealt'); return; }
  const i = a.findIndex((x, j) => x !== b[j]);
  if (i >= 0 || a.length !== b.length) problems.push(k + ': round ' + ((i >= 0 ? i : a.length) + 1) + ' deals «' + (b[i >= 0 ? i : a.length] || 'nothing') + '», not «' + (a[i >= 0 ? i : a.length] || 'nothing') + '»');
  else same++;
});
console.log(same + ' of ' + Object.keys(want).length + ' attempts of the units written before 2.º grado\'s unit 6 deal what they dealt');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.slice(0, 40).join('\n  ') + (problems.length > 40 ? '\n  … ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
// runs an artboard's logic class in Node (no rendering): catches exceptions in renderVals before sending.
// TP_SAMPLE='{"id":"g2u06n2","game":"twister","track":"L1","voice":false}' shows that step instead of the board's own
// sample: it is window.__tpSample before the board's logic runs (each board shows tpCourse.sampleOf() first). A step
// the app does not have, or a game its night does not play on that track, fails the run, and so does a step another
// board shows (the game's screen; Check for a big star; Meet or Tonight for a night with no game asked).
global.document = { addEventListener(){} }; global.navigator = {};
global.window = global;
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const file = process.argv[2];
const props = process.argv[3] ? JSON.parse(process.argv[3]) : {};
let asked = '';
if (process.env.TP_SAMPLE) {
  window.__tpSample = JSON.parse(process.env.TP_SAMPLE);
  asked = ' (' + ['id', 'game', 'track'].map((k) => window.__tpSample[k]).filter(Boolean).join(' ') + (window.__tpSample.voice === false ? ', voice off' : '') + ')';
  /* a step or a game the app does not have would show the board's own sample instead, unnoticed */
  const view = window.tpCourse.sampleOf();
  if (!view) { console.log(file.split('/').pop() + asked, 'TP_SAMPLE is no written step of the app, or no game its night plays on that track'); process.exitCode = 1; }
  else {
    /* nor is a step another board shows checked here (a board shows its own mode in place of another's) */
    const board = file.split('/').pop().replace(/\.dc\.html$/, '');
    const shows = view.step.kind === 'check' ? ['Check'] : window.__tpSample.game ? [window.tpCourse.GAMES[window.__tpSample.game].screen] : ['Meet', 'Tonight'];
    if (shows.indexOf(board) < 0) { console.log(file.split('/').pop() + asked, 'TP_SAMPLE is a step ' + shows.join(' or ') + ' shows, not ' + board); process.exitCode = 1; }
  }
}
const s = fs.readFileSync(file, 'utf8');
const js = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1];
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
global.setTimeout = (fn, ms) => 0; global.clearTimeout = () => {};
const Component = new Function(js + '\nreturn Component;')();
const c = new Component(props);
if (c.componentDidMount) c.componentDidMount();
const v = c.renderVals();
// every {{ hole }} in the markup must resolve to something (not undefined)
const holes = [...s.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/\{\{\s*([\w.$]+)\s*\}\}/g)].map((m) => m[1]);
const loops = {};
for (const m of s.matchAll(/<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"/g)) loops[m[2]] = m[1];
const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
/* the first element of a loop's list, the list followed through the loops it sits in (an inner loop over grp.items:
   the items of the outer list's first grp); undefined for an empty list */
const first = (name, inside = []) => {
  const path = loops[name], head = path.split('.')[0];
  let scope = v;
  if (loops[head] && head !== name && !inside.includes(head)) {
    const outer = first(head, inside.concat([name]));
    if (outer === undefined) return undefined;
    scope = { [head]: outer };
  }
  const arr = get(scope, path);
  return Array.isArray(arr) ? arr[0] : undefined;
};
const missing = new Set();
for (const h of holes) {
  if (/^(true|false|\d+)$/.test(h) || h === '$index') continue;
  const head = h.split('.')[0];
  let val;
  if (loops[head]) { const it = first(head); val = it === undefined ? '(empty list)' : get({ [head]: it }, h); }
  else val = get(v, h);
  if (val === undefined) missing.add(h);
}
console.log(file.split('/').pop() + asked, 'OK', 'missing holes:', [...missing].join(', ') || 'none');
/* a hole the logic leaves empty fails the run (exit code 1) */
if (missing.size) process.exitCode = 1;

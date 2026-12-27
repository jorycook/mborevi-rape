/* The app's boards played in Node as a child plays them on a phone, for tests/test-tales.js, test-help.js,
   test-lost.js, test-games.js, test-recall.js and test-star.js (this file is no test of its own): a clock of its own;
   a sound on it, whose every clip lasts CLIP ms (or the words longer: lasts) and plays to its end unless another one
   begins (cuts), beside the short sounds that are no voice (beeps: right, wrong, pair, star); the voice can be off, the
   clips missing, the grade's voice file failed or still on its way (late, until comes()); a finger that touches the screen (hand), each time at another place or again and again at
   the same one, or a tap that none made (reader: a screen reader's, a keyboard's); and each board opened on a step of
   the path, in the app or on its own, and drawn again after every change, as the App draws it. A line that ends in two
   marks («¡Hola!.», «Va a entrar..»), whether the eye or a screen reader gets it, stops the test. */
global.window = global; global.navigator = {};
const heard = {};
const page = { state: 'visible', put(state) { page.state = state; (heard.visibilitychange || []).slice().forEach((f) => f({ type: 'visibilitychange' })); } };
global.document = {
  addEventListener(t, f) { (heard[t] = heard[t] || []).push(f); },
  removeEventListener(t, f) { heard[t] = (heard[t] || []).filter((x) => x !== f); },
  get visibilityState() { return page.state; }
};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse, S = window.tpSound;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const script = (name) => /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(fs.readFileSync(require('path').join(__dirname, '..', 'project', name + '.dc.html'), 'utf8'))[1];
/* a board's component, or, asked for by their names, the tables beside it */
const load = (name, tables) => new Function(script(name) + '\nreturn ' + (tables || 'Component') + ';')();
const boards = {};
const CLIP = 600;

/* the clock; skew: what the phone's own differs by, once it is put forward or back (the timers do not notice) */
let now = 1e12, queue = [], seq = 0, skew = 0;
Date.now = () => now + skew;
global.setTimeout = (fn, ms) => { queue.push({ fn, at: now + (ms || 0), n: ++seq }); return seq; };
global.clearTimeout = (id) => { queue = queue.filter((t) => t.n !== id); };
const run = (ms) => {
  const until = now + ms;
  for (let k = 0; k < 20000 && queue.length; k++) {
    queue.sort((a, b) => a.at - b.at || a.n - b.n);
    if (queue[0].at > until) break;
    const t = queue.shift();
    now = Math.max(now, t.at);
    t.fn();
  }
  now = Math.max(now, until);
};
const tell = (t, e) => (heard[t] || []).slice().forEach((f) => f(Object.assign({ type: t }, e)));
/* the places of the screen: a button each, 110 px from the next. What a tap needs to know of it is where it lies */
const button = (k) => {
  const box = { left: 110 * (k % 10), top: 110 * Math.floor(k / 10) }, el = { closest: (q) => (/\bbutton\b/.test(q) ? el : null), getBoundingClientRect: () => box };
  return Object.assign(box, { right: box.left + 100, bottom: box.top + 100 }) && el;
};
/* a finger touches the screen ms after the last thing: on a button no tap was on of late, or at the place given (at, a
   number from 0 to 99: the same one each time, for a finger that goes on tapping there); a tap no finger made, which
   names a button and no point of it */
let spot = 0;
let touched = -1;
const hand = (ms, at) => {
  const target = button(at === undefined ? 100 + (spot = (spot + 1) % 100) : at), box = target.getBoundingClientRect();
  const e = { target, pointerType: 'touch', clientX: box.left + 50, clientY: box.top + 50 };
  now += ms; touched = now; tell('pointerdown', e); tell('click', Object.assign({ detail: 1 }, e));
};
const reader = (ms, at) => { now += ms; touched = now; tell('click', { target: button(at === undefined ? 100 + (spot = (spot + 1) % 100) : at), detail: 0, pointerType: '', clientX: 0, clientY: 0 }); };

/* the sound: said, what it was asked for, one after another; cuts: a clip that began while another was playing, and by
   itself, not by a tap; beeps: the short sounds */
let voice = true, clips = true, lost = false, late = false, cur = null, word = CLIP;
const said = [], ended = [], kept = [], beeps = [], cuts = [];
const clipMs = S.ms, long = (k) => (word === 'real' ? clipMs.call(S, k) || CLIP : /^w:/.test(k || '') ? word : CLIP);
/* a grade's file that failed or is on its way takes its words with it, not Mborevi'i's own lines (u:, a file apart) */
S.has = (k) => clips && voice && (!(lost || late) || /^u:/.test(k)); S.lost = () => lost; S.pending = () => late;
S.coming = (k) => late && !/^u:/.test(k); S.ms = (k) => long(k); S.unlock = () => true; S.halt = () => {}; S.beep = (k) => { beeps.push(k); };
S.play = (k) => { if (!voice || !S.has(k)) return false; said.push(k); if (cur && now - cur.t < long(cur.k) && now !== touched) cuts.push(cur.k + ' by ' + k); cur = { k, t: now }; return true; };
S.at = () => (cur ? Math.min(now - cur.t, long(cur.k)) : -1);
S.over = () => (cur && now - cur.t >= long(cur.k) ? now - cur.t - long(cur.k) : -1);
S.stop = () => { cur = null; };
/* the sound comes out (after deaf(true) it does not, as on a phone that holds it back until a tap) */
let out = true;
S.on = () => out;
const deaf = (yes) => { out = !yes; };
const all = new Proxy({}, { get: () => 1, has: () => true });
window.__tpVoiced = all;

/* the first text in what a board draws (its values, and those in them) with a full stop after another closing mark, or
   after a quote that has its own */
const twoMarks = (x, deep) => {
  if (typeof x === 'string') return /[!?…]\.|[^.]\.\.(?!\.)|\.»\./.test(x) ? x : '';
  if (!x || typeof x !== 'object' || deep > 5) return '';
  for (const k in x) { const at = twoMarks(x[k], deep + 1); if (at) return at; }
  return '';
};
/* a board in the app, on a step, mounted (more: the app's state besides: game, voice, clips, lost, late, salt, done …);
   alone: the board on its own, with no app behind it. b.draw() draws it again after a change, as the App would; ended:
   what the board asked the app to do; kept: the stars it asked the app to keep, before it is left */
const open = (name, s, track, more) => {
  const o = more || {};
  queue = []; cur = null; said.length = ended.length = kept.length = beeps.length = cuts.length = 0; page.state = 'visible'; out = true;
  clips = o.clips !== false;
  voice = clips && o.voice !== false;
  lost = !!o.lost;
  late = !!o.late;
  window.__tpVoiced = clips ? all : {};
  window.__tpSalt = o.salt || '';
  const at = C.sessions(s.grade).findIndex((x) => x.id === s.id);
  const st = Object.assign(C.sample(s.grade, track, at), { home: s.grade, cur: s.id }, o);
  const act = Object.assign({}, C.handlers(() => st, () => {}), { finish: (k) => ended.push(k), checked: (score, of) => ended.push('checked ' + score + '/' + of), go: (to) => ended.push('go ' + to),
    won: (score, of) => { kept.push(score === undefined ? 'won' : 'won ' + score + '/' + of); } });
  boards[name] = boards[name] || load(name);
  const c = new boards[name](o.alone ? {} : { app: C.view(st), act });
  window.__tpSalt = '';
  const draw = () => {
    c.renderVals();
    if (c.componentDidUpdate) c.componentDidUpdate();
    const v = c.renderVals(), slip = twoMarks(v, 0);
    if (slip) throw new Error(name + ' on ' + s.id + ' ' + track + ': two marks end a line: «' + slip + '»');
    return v;
  };
  c.renderVals();
  if (c.componentDidMount) c.componentDidMount();
  return { c, draw, close: () => { if (c.componentWillUnmount) c.componentWillUnmount(); }, left: () => queue.length };
};
/* time passes with the board drawn again after each change, as the App draws it (each: told of every drawing) */
const pass = (b, ms, each) => { let v = b.draw(), was = b.c.state; for (let t = 0; t < ms; t += 100) { run(100); if (b.c.state !== was) { v = b.draw(); was = b.c.state; if (each) each(v); } } return v; };

module.exports = {
  C, S, CLIP, load, script, open, pass, run, hand, reader, said, ended, kept, beeps, cuts, page, tell,
  /* from now on every word lasts so many ms, or every clip as long as it is in the app ('real'), or CLIP again */
  lasts: (ms) => { word = ms || CLIP; if (ms === 'real') fs.readdirSync(__dirname + '/../project').filter((f) => /^tp-sound-\w+\.js$/.test(f)).forEach((f) => require('../project/' + f)); },
  now: () => now,
  /* the phone's clock moved by so many ms */
  clock: (ms) => { skew += ms; },
  deaf,
  /* the grade's voice file is in, after all */
  comes: () => { late = false; },
  /* forget what was said so far */
  hush: () => { said.length = 0; },
  E: { preventDefault() {} },
  TRACKS: ['L1', 'L2', 'BI'],
  /* every night and big star that can be played, in the path's order */
  steps: () => C.ORDER().flatMap((g) => C.sessions(g)).filter((s) => s.ready),
  /* a night's games with every clip there, or (none) with no clip at all: what cannot be heard changes them */
  games: (s, track, none) => { window.__tpVoiced = none ? {} : all; return C.gamesFor(s, track); }
};

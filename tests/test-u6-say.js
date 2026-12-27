/* 2.º grado's unit 6 in the speaking game and the first game (project/Say.dc.html, project/Meet.dc.html), played in
   Node on a harness of its own: timers that run when the test moves the clock on (and that clearTimeout clears), an act
   that records what a board asks of the app, and a sound player that records what is played and is driven by the
   test (tpSound: has, play, at, over, stop, beep, and the beat's tune, since and latency, with an audio clock the test
   moves on, stops or lets go silent). It plays:
   - the poem's lines with a hidden word (night 1, the cloze): the word as its picture and a blank, no model as the line
     comes in, the microphone, then the word written in and the model; «Upéi» once the word is in and the model has
     played (at once then when no clip can play); «Ehendu», named by the words before the blank while it is blank; the
     voice off (and its hint, «Decilo en voz alta»); by ear;
   - the tongue twister (night 2): its chips, the tempo row (only the tempo in play a pill), a run started in the tap
     (its ticks those of C.beats at the round's tempo, C.tempo), the count-in in the microphone, each stress group lit
     when the audio clock, less the output's latency, reaches it, one state update for each, the round's star,
     «Iporãite!» after the run and never a clip inside it; the three tempos; a tap, Back and the page put aside during a
     run (the run stops, no star, and its timers do nothing more); a double tap (one run); the voice off; no audio clock
     (the wall clock), an output that never starts, a clock that stands still; «Upéi» in the first round, and a tap on
     it while it is grey (the model plays, «Ehendu raẽ» bounces); the end card and its note;
   - the song (night 3): the refrain's run; the call and response (Mborevi'i's lines said with the beat silent, the
     microphone resting meanwhile, a tap on it doing nothing, the child's refrain on the beat after a short count-in,
     in turns, in order); the swap (each of the child's greetings started by a tap, the second waiting for one, said
     with no beat and ended by a tap or after max(3500 ms, twice its clip); his refrain said); a double tap; the voice
     off (his lines written for max(3000 ms, 130 ms a letter), and still in his bubble through the child's count-in);
     a tap on the grey «Upéi» in the first round; the end card and its note;
   - «Ehendu raẽ» in both, while a round is under way (the count-in, a run, his turn, the child's greeting, the wait for
     the next one): resting, dimmed, its words kept, and a tap on it doing nothing to the round, which goes on to its
     star; once the round is over, a tap on it plays the model;
   - Meet's text card on the three nights: its rows and marks, each row named with what a tap does (in the song also
     who says the line), the whole text played once by itself, the line playing marked, a row's own line, each line
     heard marked with a mint edge, «Upéi» waiting until every line has played (at once when none can: every clip held,
     or the voice off) and then bouncing once, a tap on it while it waits (the lines not heard yet play, «Ehendupaite»
     bounces), the dots' label, the end line, the 'tpsound' listener;
   - unit 6's small text at 15 px (the text card's glosses and notes, the tempo chips, the end card's note);
   - and every other night as before: the say game and the first game of every night of every grade, on every track,
     with their clips and without, give the same values, tap for tap, as the boards before unit 6 did (Say.dc.html
     and Meet.dc.html of ed00032, main before unit 6, read from git; skipped, and said so, where the history is not
     there); and beside main's engine (ed00032's tp-course.js, as a phone's service worker can serve it with the new
     boards) the same values as main's boards, on every night, unit 6's too, and on their own.
   Unit 6's lines are left out of the voice index the test starts from, whether or not the app has their clips, so that
   each path decides: the paths with clips are played with clips the test pretends are there, and the paths without
   with none. Fails (exit code 1) on any problem. Usage: node tests/test-u6-say.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const { execFileSync } = require('child_process');
global.window = global;
const listeners = {};
global.document = {
  visibilityState: 'visible',
  addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); },
  removeEventListener(t, f) { listeners[t] = (listeners[t] || []).filter((g) => g !== f); }
};
global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const C = window.tpCourse;
const problems = [];
const check = (what, ok, detail) => { if (!ok) problems.push(what + (detail === undefined ? '' : ': ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)))); };

/* ---------- the clock and the timers: they run when the test moves the clock on ---------- */
let now = 1e12;
Date.now = () => now;
let queue = [];
let seq = 0;
global.setTimeout = (fn, ms) => { const id = ++seq; queue.push({ id, fn, at: now + Math.max(0, +ms || 0) }); return id; };
global.clearTimeout = (id) => { queue = queue.filter((t) => t.id !== id); };
const run = (ms) => {
  const until = now + ms;
  for (let guard = 0; guard < 100000; guard++) {
    queue.sort((a, b) => a.at - b.at || a.id - b.id);
    const t = queue[0];
    if (!t || t.at > until) break;
    queue.shift();
    now = Math.max(now, t.at);
    t.fn();
  }
  now = until;
};

/* ---------- the sound: a stand-in that records what is played ---------- */
/* the voice index as the app has it; a test that pretends a clip is there puts it in the index too */
const VOICED = Object.assign({}, window.__tpVoiced);
/* unit 6's lines, whose clips the index has once they are made, are left out of it: each path gives them, or not */
C.unit('g2', 6).nights.forEach((n) => ((n.text || {}).lines || []).forEach((l) => { delete VOICED['w:' + C.fold(l.gn)]; }));
const S = {
  reset(clips) {
    this.clips = Object.assign({ 'u:iporãite': 700, "u:rehupyty peteĩ mbyja": 900 }, clips || {});
    window.__tpVoiced = Object.assign({}, VOICED);
    Object.keys(this.clips).forEach((k) => { window.__tpVoiced[k] = 1; });
    this.voiceOn = true; this.log = []; this.cur = null; this.run = null; this.lat = 0; this.mode = 'audio';
    this.audioBase = now; this.frozen = null;
  },
  /* the audio clock, in ms: it moves with the wall clock unless it stands still (frozen) */
  audio() { return this.frozen !== null ? this.frozen : now - this.audioBase; },
  has(k) { return this.voiceOn && Object.prototype.hasOwnProperty.call(this.clips, k); },
  ms(k) { return this.has(k) ? this.clips[k] : 0; },
  kind(k) { return this.has(k) ? 'synthetic' : ''; },
  coming() { return false; },
  pending() { return false; },
  need() {},
  any() { return true; },
  synthetic(on) { if (arguments.length) this.voiceOn = !!on; return this.voiceOn; },
  unlock() { this.log.push(['unlock']); return true; },
  play(k) {
    this.cur = null;
    if (!this.has(k)) return false;
    this.cur = { k, at: now, ms: this.clips[k] };
    this.log.push(['play', k, now]);
    return true;
  },
  at() { return this.cur ? now - this.cur.at : -1; },
  over() { return this.cur && !this.cur.halted && now - this.cur.at >= this.cur.ms ? now - this.cur.at - this.cur.ms : -1; },
  halt() { if (this.cur) this.cur.halted = true; },
  stop() { this.log.push(['stop', now]); this.cur = null; if (this.run && (this.run.state === 'running' || this.run.state === 'starting')) this.run.state = 'stopped'; },
  beep(k) { this.log.push(['beep', k]); return true; },
  retire() {},
  latency() { return this.lat; },
  tune(ticks) {
    this.log.push(['tune', ticks, now]);
    if (this.mode === 'none') return null;
    const h = { t0: null, state: 'starting', stop() { if (this.state === 'starting' || this.state === 'running') this.state = 'stopped'; S.log.push(['tune-stop', now]); } };
    this.run = h;
    if (!ticks.length) { h.state = 'ended'; return h; }
    if (this.mode === 'silent') { setTimeout(() => { if (h.state === 'starting') h.state = 'silent'; }, 1500); return h; }
    h.t0 = this.audio() + 50;
    h.state = 'running';
    return h;
  },
  since(h) {
    if (!h || h !== this.run || h.t0 == null || h.state === 'stopped' || h.state === 'silent') return -1;
    const ms = this.audio() - h.t0;
    return ms >= 0 ? Math.round(ms) : -1;
  },
  played(k) { return this.log.filter((e) => e[0] === 'play' && (!k || e[1] === k)); },
  tunes() { return this.log.filter((e) => e[0] === 'tune'); }
};
window.tpSound = S;
S.reset();

/* ---------- the boards: drawn, mounted, drawn again at every change, as React does ---------- */
const sourceOf = (name, text) => { const s = text || fs.readFileSync('project/' + name + '.dc.html', 'utf8'); return /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1]; };
global.DCLogic = class {
  constructor(p) { this.props = p || {}; this.state = {}; this.updates = 0; }
  setState(x) {
    this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x);
    this.updates++;
    if (this.mounted && !this.gone) { this.last = this.renderVals(); if (this.componentDidUpdate) this.componentDidUpdate(); }
  }
};
const classOf = (name, text) => new Function(sourceOf(name, text) + '\nreturn Component;')();
const Board = { Say: classOf('Say'), Meet: classOf('Meet') };
const acts = [];
const act = Object.assign({}, C.handlers(() => ({}), () => {}), {
  go: (to) => acts.push(['go', to]), finish: (k) => acts.push(['finish', k]), open() {}, checked() {}, leave: null
});
const E = { preventDefault() {} };
/* the step a game is opened on, every step before it done (as the app has it), the language of home, the voice */
const stateFor = (id, game, track, voice) => {
  const s = C.session(id);
  const st = Object.assign(C.sample(s.grade, track || 'L2', C.sessions(s.grade).findIndex((x) => x.id === id)), { cur: id, game });
  if (voice === false) st.voice = false;
  return st;
};
const mount = (Cls, st, withAct) => {
  queue = [];
  acts.length = 0;
  const c = new Cls({ app: C.view(st), act: withAct === false ? undefined : act });
  c.last = c.renderVals();
  if (c.componentDidMount) c.componentDidMount();
  c.mounted = true;
  c.last = c.renderVals();
  return c;
};
const v = (c) => (c.last = c.renderVals());
/* «Upéi», as a child who has not used the microphone taps it: the first tap only shows the microphone, the next goes
   on (held on its own below) */
const at = (c) => [c.state.i, c.state.r, c.state.finished].join();
const onward = (c) => { const was = at(c); v(c).forward(E); if (at(c) === was) { run(500); v(c).forward(E); } };
const unmount = (c) => { if (c.componentWillUnmount) c.componentWillUnmount(); c.gone = true; };
const keyOf = (gn) => 'w:' + C.fold(gn);
const hide = () => { document.visibilityState = 'hidden'; (listeners.visibilitychange || []).slice().forEach((f) => f()); };
const show = () => { document.visibilityState = 'visible'; (listeners.visibilitychange || []).slice().forEach((f) => f()); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ====================================================================================================== the cloze */
{
  const id = 'g2u06n1';
  const s = C.session(id);
  const say = s.data.say;
  const k = say.findIndex((p) => typeof p.cloze === 'number');
  const line = say[k];
  const word = C.textParts({ gn: line.gn }).words[line.cloze];
  const card = s.data.words.map((w) => C.word(w)).find((w) => C.fold(w.gn) === C.fold(word.text));
  const toCloze = (c) => { for (let i = 0; i < k; i++) { v(c).next(); run(500); } return v(c); };
  check('the poem has a child\'s line with a hidden word, one of tonight\'s cards with a picture', k > 0 && card && card.pic.has, line);

  /* with a clip for the line: it does not play as the line comes in; the microphone, then the word and the model */
  S.reset({ [keyOf(line.gn)]: 1300 });
  let c = mount(Board.Say, stateFor(id, 'say', 'L2'));
  let x = toCloze(c);
  check('cloze: the line shows its word as a picture and a blank', x.mode === 'say' && x.cloze.on && !x.item.plain && x.cloze.vis === 'hidden' && x.cloze.bg === 'transparent', x.cloze);
  check('cloze: the words around the blank', x.cloze.word === word.text && x.cloze.post === word.post && x.cloze.before === C.textParts({ gn: line.gn }).words.slice(0, line.cloze).map((w) => w.pre + w.text + w.post).join(' '), [x.cloze.before, x.cloze.word, x.cloze.post]);
  check('cloze: the picture is the word\'s card', same(x.cloze.pic, card.pic));
  check('cloze: a screen reader hears the words, then the blank and what the picture shows', x.cloze.srGn === x.cloze.before && x.cloze.srEs === 'espacio en blanco: dibujo de ' + card.es, [x.cloze.srGn, x.cloze.srEs]);
  /* the hint with the voice on (with the voice off it is another: below) */
  check('cloze: the hint', x.mic.es === '¿Cómo termina? Decilo, y después escuchá.', x.mic.es);
  /* V10: «Ehendu raẽ»'s name does not give the hidden word away: the words before it, then «…» */
  check('cloze: while the word is hidden, «Ehendu raẽ» is named by the words before it, not the word', x.item.listenAria === 'Ehendu raẽ, escuchá primero: ' + x.cloze.before + ' …' && x.item.listenAria.indexOf(word.text) < 0 && x.item.listenGn === 'Ehendu raẽ', x.item.listenAria);
  check('cloze: «Upéi» waits for the word', x.fwdOff === 'true');
  run(3000);
  check('cloze: no model as the line comes in', !S.played(keyOf(line.gn)).length, S.played());
  x = v(c); x.mic.tap(); run(1000);
  x = v(c);
  check('cloze: the microphone listens', x.mic.aria === 'Terminé de decirlo' && x.cloze.vis === 'hidden');
  x.mic.tap(); x = v(c);
  check('cloze: the microphone\'s end writes the word in (mint)', x.cloze.vis === 'visible' && x.cloze.bg === '#B8F0E0' && x.cloze.srGn === C.norm(line.gn) && x.cloze.srEs === '', x.cloze);
  check('cloze: once the word is written in, «Ehendu raẽ» is named by the whole line again', x.item.listenAria === 'Ehendu raẽ, escuchá primero: ' + C.norm(line.gn), x.item.listenAria);
  check('cloze: then the model plays', S.played(keyOf(line.gn)).length === 1);
  check('cloze: the line written in goes to the status region (in Guarani) as its clip plays', x.reveal.sr === C.norm(line.gn), x.reveal);
  check('cloze: «Upéi» waits for the model', x.fwdOff === 'true');
  run(1700); x = v(c);
  check('cloze: «Upéi» works once the model has played', x.fwdOff === 'false');
  unmount(c);

  /* the microphone ends by itself */
  S.reset({ [keyOf(line.gn)]: 1300 });
  c = mount(Board.Say, stateFor(id, 'say', 'L2'));
  x = toCloze(c); x.mic.tap(); run(2400);
  check('cloze: before the microphone has ended, the word stays hidden', v(c).cloze.vis === 'hidden');
  run(300);
  check('cloze: the microphone ends by itself, the word is written in and the model plays', v(c).cloze.vis === 'visible' && S.played(keyOf(line.gn)).length === 1);
  unmount(c);

  /* «Ehendu» writes the word in and plays the model */
  S.reset({ [keyOf(line.gn)]: 1300 });
  c = mount(Board.Say, stateFor(id, 'say', 'L2'));
  x = toCloze(c);
  check('cloze: «Ehendu» is there for a line with a clip', x.ear.vis === 'visible');
  x.listen(); x = v(c);
  check('cloze: «Ehendu» writes the word in and plays the model', x.cloze.vis === 'visible' && S.played(keyOf(line.gn)).length === 1 && x.fwdOff === 'true');
  unmount(c);

  /* no clip: the word is written in at the microphone's end, the line in his bubble, «Upéi» at once then */
  S.reset();
  c = mount(Board.Say, stateFor(id, 'say', 'L2'));
  x = toCloze(c);
  check('cloze, no clip: no «Ehendu», «Upéi» waits for the word', x.ear.vis === 'hidden' && x.fwdOff === 'true');
  x.mic.tap(); run(1000); v(c).mic.tap(); x = v(c);
  check('cloze, no clip: the word written in, the line in his bubble, «Upéi» works', x.cloze.vis === 'visible' && x.bubble.on && x.bubble.text === C.norm(line.gn) && x.fwdOff === 'false' && x.reveal.sr === '', [x.bubble, x.fwdOff]);
  x.forward(E); x = v(c);
  check('cloze, no clip: «Upéi» goes on at once, the microphone having been used', c.state.i === k + 1);
  unmount(c);

  /* the voice off */
  S.reset({ [keyOf(line.gn)]: 1300 });
  c = mount(Board.Say, stateFor(id, 'say', 'L2', false));
  x = toCloze(c);
  check('cloze, voice off: no «Ehendu», the word hidden, «Upéi» waits', x.ear.vis === 'hidden' && x.cloze.vis === 'hidden' && x.fwdOff === 'true');
  /* V09: nothing will be heard, so the hint does not say to listen */
  check('cloze, voice off: the hint says to say it aloud, not to listen after', x.mic.es === '¿Cómo termina? Decilo en voz alta.', x.mic.es);
  x.mic.tap(); run(2600); x = v(c);
  check('cloze, voice off: the microphone\'s end writes the word in, the line in his bubble, «Upéi» works', x.cloze.vis === 'visible' && x.bubble.on && x.fwdOff === 'false' && !S.played(keyOf(line.gn)).length);
  unmount(c);
  S.synthetic(true);

  /* by ear (no night of 2.º grado is played by ear: written for when one is) the line is whole, under the word's
     picture, and plays as it comes in */
  const lines = new Board.Say({ app: C.view(stateFor(id, 'say', 'L2')), act }).linesOf(s, true);
  const byEar = lines.find((x2) => x2.gn === C.norm(line.gn));
  check('cloze, by ear: the line whole, under the word\'s picture', !byEar || (!byEar.cloze && byEar.hasPic && same(byEar.pic, card.pic)), byEar);

  /* the other lines of the night are as on any night: Mborevi'i's in his bubble, the child's without a blank */
  S.reset();
  c = mount(Board.Say, stateFor(id, 'say', 'L1'));
  const seen = [];
  for (let i = 0; i < say.length; i++) { x = v(c); seen.push([x.item.gn, x.cloze.on, x.item.byMborevi]); x.next(); run(500); }
  check('cloze: only the lines with a hidden word have one', seen.every((r, i) => r[1] === (typeof say[i].cloze === 'number') && r[2] === (say[i].who === 'mborevi')), seen);
  check('cloze: a game gone through without the microphone does not say that the child spoke', v(c).finished && v(c).endLine === "¡Escuchaste a Mborevi'i! La próxima, decilo vos también." && v(c).announce.endsWith(v(c).endLine), v(c).endLine);
  v(c).forward(E);
  check('cloze: «Jaha!» finishes the say game', same(acts[acts.length - 1], ['finish', 'say']), acts);
  unmount(c);
}

/* ============================================================================================== the tongue twister */
const lightsAt = (x) => x.beat.rows.map((r) => r.words.map((w) => w.chips.map((ch) => ch.bg === '#FFD34E' ? 'Y' : ch.bg === '#B8F0E0' ? 'm' : ch.bg === '#FFE7A3' ? 's' : '.').join('')).join(' ')).join(' | ');
{
  const id = 'g2u06n2';
  const s = C.session(id);
  const lines = C.textLines(s);
  const parts = lines.map(C.textParts);
  S.reset();
  let c = mount(Board.Say, stateFor(id, 'twister', 'L1'));
  let x = v(c);
  check('twister: the mode, its title and its card', x.mode === 'twister' && x.title.gn === C.GAMES.twister.gn && x.title.es === C.GAMES.twister.es && x.beat.on && !x.sayCard, [x.mode, x.title]);
  check('twister: the kicker', x.beat.kickGn === C.TEXT_UI.twister.gn.toUpperCase() && x.beat.kick === ' · ' + C.TEXT_UI.twister.es.toUpperCase());
  check('twister: the lines as chips, word by word, as C.textParts cuts them', x.beat.rows.length === lines.length && x.beat.rows.every((r, i) => same(r.words.map((w) => w.chips.map((ch) => ch.t)), parts[i].words.map((w) => w.chips.map((ch) => ch.t)))));
  check('twister: a dot under each stressed syllable', x.beat.rows.every((r, i) => same(r.words.map((w) => w.chips.map((ch) => ch.stress)), parts[i].words.map((w) => w.chips.map((ch) => ch.stress)))));
  check('twister: mb in magenta, the rest in ink', x.beat.rows.every((r) => r.words.every((w) => w.chips.every((ch) => (ch.ink === '#B4235C') === /^mb/i.test(ch.t)))));
  check('twister: a screen reader hears each line in Guarani, then «, trabalenguas»', x.beat.rows.every((r, i) => r.sr === C.norm(lines[i].gn) && r.srEs === ', trabalenguas'));
  check('twister: the Spanish of both lines', x.beat.esOn && x.beat.es === lines.map((l) => l.es).join(' '));
  check('twister: the tempo row', x.beat.tempoOn && x.beat.tempo.length === 3 && x.beat.tempoAria === 'Velocidad: despacio, 1 de 3' && x.beat.tempo.every((t, k) => t.gn === C.TEXT_UI.tempo[k].gn && t.es === C.TEXT_UI.tempo[k].es && !t.star), x.beat.tempo);
  /* V24: the tempo row is a picture, not buttons: only the tempo in play is a pill (yellow, with its edge); the others
     are plain text */
  const pills = (y) => y.beat.tempo.map((t) => (t.bg === 'transparent' && t.edge === 'transparent' ? 'text' : t.bg === '#FFD34E' && t.edge === '#3B2418' ? 'pill' : t.bg === '#B8F0E0' && t.edge === '#3B2418' ? 'won' : t.bg + '/' + t.edge));
  check('twister: only the tempo in play looks like a pill, the others are plain text', same(pills(x), ['pill', 'text', 'text']), pills(x));
  check('twister: three rounds', x.dots.length === 3 && x.dotsAria === 'Ronda 1 de 3');
  check('twister: the microphone and its hint, no clip yet', x.beat.aria === 'Decilo con las luces' && x.beat.gn === 'Ere!' && x.beat.hint === 'Tocá el micrófono: 3, 2, 1… y decilo con las luces. Sin voz todavía: un grande lo lee primero.', x.beat.hint);
  check('twister: no clip can play, «Ehendu raẽ» is not there and «Upéi» works at once', x.beat.ear.vis === 'hidden' && x.ear.vis === 'hidden' && x.fwdOff === 'false');
  check('twister: Mborevi\'i bobs at rest as everywhere', x.bob === '2.6s');
  unmount(c);

  /* a run, with the model's clips there: the model plays by itself; the tap stops it and starts the run */
  const clips = {};
  lines.forEach((l) => { clips[keyOf(l.gn)] = 2400; });
  S.reset(clips);
  S.lat = 40;
  c = mount(Board.Say, stateFor(id, 'twister', 'L1'));
  x = v(c);
  check('twister: with clips, «Upéi» waits for the model in the first round', x.fwdOff === 'true' && x.beat.ear.vis === 'visible');
  run(600);
  check('twister: the model plays by itself', S.played(keyOf(lines[0].gn)).length === 1, S.played());
  x = v(c);
  check('twister: the model\'s line is marked while it plays, and Mborevi\'i talks', x.talk && x.beat.rows[0].words[0].chips[0].bg === '#FFE7A3', lightsAt(x));
  const tempo0 = C.tempo('twister', 'L1', s, 0);
  const B0 = C.beats(lines, tempo0);
  const was = c.updates;
  x.beat.tap();
  const tunes = S.tunes();
  check('twister: the tap starts the run (one tune, at once, in the tap), its ticks those of C.beats at the first tempo', tunes.length === 1 && same(tunes[0][1], B0.ticks), tunes.length);
  const stopAt = S.log.findIndex((e) => e[0] === 'stop'), tuneAt = S.log.findIndex((e) => e[0] === 'tune');
  check('twister: the model playing stops before the run starts', stopAt >= 0 && stopAt < tuneAt, S.log.map((e) => e[0]).join(' '));
  x = v(c);
  check('twister: the count-in starts in the microphone, «Parar» its label, «Empieza…» said', x.beat.counting && x.beat.count === '3' && x.beat.aria === 'Parar' && x.announce === 'Empieza…' && x.beat.live, [x.beat.count, x.beat.aria, x.announce]);
  const t0 = now + 50 + S.lat;
  const counts = B0.ticks.filter((t) => t.kind === 'count');
  counts.slice(1).forEach((t) => {
    run(t0 + t.at - 20 - now);
    check('twister: count ' + t.n + ' not before its tick is heard', v(c).beat.count === String(t.n + 1), v(c).beat.count);
    run(40);
    check('twister: count ' + t.n + ' as its tick is heard', v(c).beat.count === String(t.n), v(c).beat.count);
  });
  B0.lights.forEach((l, k) => {
    run(t0 + l.at - 20 - now);
    check('twister: group ' + k + ' not lit before its time', v(c).last === undefined ? true : c.state.lit === k - 1, [k, c.state.lit]);
    run(40);
    check('twister: group ' + k + ' lit as the beat reaches it (audio clock, less the latency)', c.state.lit === k, [k, c.state.lit, lightsAt(v(c))]);
    x = v(c);
    const row = x.beat.rows[l.line];
    const lit = row.words.reduce((a, w) => a.concat(w.chips), []).filter((ch, j) => parts[l.line].words.reduce((a, w) => a.concat(w.chips), [])[j].g === l.group);
    check('twister: the group lit is yellow, those said before it mint', lit.every((ch) => ch.bg === '#FFD34E') && (k === 0 || x.beat.rows.some((r) => r.words.some((w) => w.chips.some((ch) => ch.bg === '#B8F0E0')))), lightsAt(x));
  });
  const first = B0.ticks.find((t) => t.kind !== 'count');
  check('twister: the count-in has gone with the first beat', !v(c).beat.counting && first);
  check('twister: Mborevi\'i bobs once every two beats during the run', v(c).bob === ((2 * tempo0.P) / 1000).toFixed(2) + 's', v(c).bob);
  check('twister: no clip plays inside the run', S.played().filter((e) => e[2] > tunes[0][2]).length === 0, S.played());
  check('twister: one state update for each light, count and the end (no more)', c.updates - was <= B0.lights.length + counts.length + 4, c.updates - was);
  run(t0 + B0.total + 20 - now);
  x = v(c);
  check('twister: the run is over: idle, the tempo\'s star, «Iporãite!» with the tempo, «Upéi» nudges', x.beat.gn === 'Iporãite!' && x.beat.hint === '¡Lo dijiste despacio!' && x.beat.tempo[0].star && x.fwdAnim !== 'none' && x.beat.bg === '#B8F0E0', [x.beat.gn, x.beat.hint, x.fwdAnim]);
  check('twister: «¡Listo! Iporãite!» said to a screen reader', x.announce === '¡Listo! Iporãite!', x.announce);
  check('twister: a chime and «Iporãite!» said after the run', S.log.some((e) => e[0] === 'beep' && e[1] === 'right') && S.played('u:iporãite').length === 1);
  check('twister: «Upéi» works after a run', x.fwdOff === 'false');
  check('twister: Mborevi\'i bobs at rest again', x.bob === '2.6s');

  /* the three tempos, one round each */
  const Ps = [tempo0.P];
  for (let r = 1; r < 3; r++) {
    v(c).forward(E); run(500);
    x = v(c);
    check('twister: round ' + (r + 1) + ': its pill is yellow until its star is won', same(pills(x), [0, 1, 2].map((k) => (k === r ? 'pill' : 'text'))), pills(x));
    check('twister: round ' + (r + 1) + ': its tempo', x.dotsAria === 'Ronda ' + (r + 1) + ' de 3' && x.beat.tempoAria === 'Velocidad: ' + C.TEXT_UI.tempo[r].es.toLowerCase() + ', ' + (r + 1) + ' de 3', x.beat.tempoAria);
    check('twister: round ' + (r + 1) + ': «Upéi» works at once', x.fwdOff === 'false');
    run(1000);
    check('twister: round ' + (r + 1) + ': the model does not play by itself', S.played().filter((e) => e[1].indexOf('w:') === 0).length === 1, S.played());
    const tp = C.tempo('twister', 'L1', s, r);
    Ps.push(tp.P);
    const n = S.tunes().length;
    x.beat.tap();
    check('twister: round ' + (r + 1) + ': the run at its tempo', S.tunes().length === n + 1 && same(S.tunes()[n][1], C.beats(lines, tp).ticks));
    run(C.beats(lines, tp).total + 200);
    check('twister: round ' + (r + 1) + ': its star', v(c).beat.tempo[r].star && v(c).beat.hint === ['¡Lo dijiste despacio!', '¡Lo dijiste rápido!', '¡Lo dijiste más rápido!'][r]);
    /* (a yellow star on a yellow pill looked like one not won yet) */
    check('twister: round ' + (r + 1) + ': the pill turns mint under its star, the tempos done keep theirs as plain text', same(pills(v(c)), [0, 1, 2].map((k) => (k === r ? 'won' : 'text'))) && v(c).beat.tempo.every((t, k) => !!t.star === (k <= r)), pills(v(c)));
  }
  check('twister: each tempo faster than the one before', Ps[0] > Ps[1] && Ps[1] > Ps[2], Ps);
  v(c).forward(E); run(500);
  x = v(c);
  check('twister: the end card names the three tempos, and its note', x.finished && x.endLine === '¡Dijiste el trabalenguas despacio, rápido y más rápido!' && x.note.on && x.note.text === 'Para grandes: la voz lo dice una vez, a su ritmo; lo rápido lo hacen ustedes. Pregunten en casa por otro trabalenguas en guaraní.', [x.endLine, x.note]);
  check('twister: the end card\'s status', x.praise + '|' + x.announce === 'Iporãite! Rehupyty peteĩ mbyja. |¡Dijiste el trabalenguas despacio, rápido y más rápido!', x.praise + '|' + x.announce);
  x.forward(E);
  check('twister: «Jaha!» finishes the tongue twister', same(acts[acts.length - 1], ['finish', 'twister']), acts);
  unmount(c);

  /* a run stopped: a tap, Back, the page put aside, the sound stopped elsewhere; its timers do nothing more */
  const stopped = (how, stop, gone) => {
    S.reset();
    const c2 = mount(Board.Say, stateFor(id, 'twister', 'L2'));
    v(c2).beat.tap();
    run(4000);
    const h = S.run;
    const lit = c2.state.lit;
    check('twister, ' + how + ': the run is under way', c2.state.phase === 'run' && lit >= 0, c2.state);
    stop(c2);
    const game = () => JSON.stringify(Object.assign({}, c2.state, { help: 0, helped: '', nudge: '', nth: 0 }));
    const st1 = game();
    check('twister, ' + how + ': the run stops (its ticks: the tune\'s handle)', h.state === 'stopped', h.state);
    run(15000);
    check('twister, ' + how + ': no star, and nothing moves any more', !c2.state.stars[0] && game() === st1 && (gone || (c2.state.lit === -1 && c2.state.phase === 'idle')), c2.state);
    check('twister, ' + how + ': no «Iporãite!»', !S.played('u:iporãite').length);
    return c2;
  };
  let c2 = stopped('a tap during the run', (b) => v(b).beat.tap());
  v(c2).beat.tap(); run(C.beats(lines, C.tempo('twister', 'L2', s, 0)).total + 300);
  check('twister: another tap runs it again, to its end', v(c2).beat.tempo[0].star);
  unmount(c2);
  c2 = stopped('Back', (b) => { b.leave(); unmount(b); }, true);
  check('twister, Back: back to tonight\'s games', same(acts[acts.length - 1], ['go', 'Tonight']), acts);
  unmount(c2);
  c2 = stopped('the page put aside', () => hide());
  show();
  unmount(c2);
  /* (the board finds its run stopped at its next look at the clock, 300 ms at most) */
  c2 = stopped('the sound stopped elsewhere', () => { S.stop(); run(320); });
  unmount(c2);
  c2 = stopped('«Upéi»', (b) => v(b).forward(E));
  check('twister, «Upéi»: the next round', c2.state.r === 1);
  unmount(c2);
  S.reset();
  c2 = mount(Board.Say, stateFor(id, 'twister', 'L2'));
  v(c2).beat.tap(); run(4000);
  const h2 = S.run;
  unmount(c2);
  check('twister: the screen gone, its run stops', h2.state === 'stopped');

  /* the voice off: the run works (ticks are not the voice), the hint says a grown-up reads first */
  S.reset(clips);
  c = mount(Board.Say, stateFor(id, 'twister', 'BI', false));
  x = v(c);
  check('twister, voice off: the hint\'s clause, «Ehendu raẽ» not there, «Upéi» at once', x.beat.hint === 'Tocá el micrófono: 3, 2, 1… y decilo con las luces. Con la voz apagada, un grande lo lee primero.' && x.beat.ear.vis === 'hidden' && x.fwdOff === 'false', x.beat.hint);
  run(1000);
  check('twister, voice off: nothing plays by itself', !S.played().length);
  x.beat.tap();
  const T = C.tempo('twister', 'BI', s, 0);
  check('twister, voice off: the tempo of 210 ms a syllable (no clip counts)', T.M === 210 * parts.reduce((n, p) => n + p.syl.length, 0), T);
  check('twister, voice off: the run starts in the tap', S.tunes().length === 1 && same(S.tunes()[0][1], C.beats(lines, T).ticks));
  run(C.beats(lines, T).total + 200);
  check('twister, voice off: the run ends with its star', v(c).beat.tempo[0].star);
  check('twister, voice off: nothing written in his bubble', !v(c).bubble.on);
  unmount(c);
  S.synthetic(true);

  /* no audio clock: no handle (an old browser), an output that never starts, a clock that stands still */
  const wallRun = (how, setup, after) => {
    S.reset();
    setup();
    const c3 = mount(Board.Say, stateFor(id, 'twister', 'L2'));
    const B = C.beats(lines, C.tempo('twister', 'L2', s, 0));
    v(c3).beat.tap();
    const t = now;
    if (after) after(B);
    let done = -1;
    for (let ms = 0; ms < B.total + 4000 && done < 0; ms += 50) { run(50); if (c3.state.stars[0]) done = now - t; }
    check('twister, ' + how + ': the lights go on by the wall clock, and the run ends with its star', done >= 0, done);
    return { c3, B, done };
  };
  let w = wallRun('no audio clock', () => { S.mode = 'none'; });
  check('twister, no audio clock: the run lasts as long as its beat', Math.abs(w.done - w.B.total) <= 120, [w.done, w.B.total]);
  unmount(w.c3);
  w = wallRun('an output that never starts', () => { S.mode = 'silent'; });
  check('twister, an output that never starts: the lights wait for it, then go on by the wall clock', w.done >= 1500 + w.B.total - 120 && w.done <= 1500 + w.B.total + 400, [w.done, w.B.total]);
  unmount(w.c3);
  w = wallRun('a clock that stands still', () => {}, (B) => { run(B.lights[2].at + 50); S.frozen = S.audio(); });
  check('twister, a clock that stands still: the run still ends about on time', Math.abs(w.done - w.B.total - 50) <= 450, [w.done, w.B.total]);
  unmount(w.c3);

  /* V06: a double tap on the microphone is one tap: the run it starts keeps running (a second tap 400 ms on stops it) */
  S.reset();
  c = mount(Board.Say, stateFor(id, 'twister', 'L2'));
  const B2 = C.beats(lines, C.tempo('twister', 'L2', s, 0));
  v(c).beat.tap(); run(90); v(c).beat.tap();
  check('twister: a double tap on the microphone starts one run, which keeps running', S.tunes().length === 1 && c.state.phase === 'count' && S.run.state === 'running' && v(c).beat.aria === 'Parar', [S.tunes().length, c.state.phase, S.run.state]);
  run(B2.total + 300);
  check('twister: …to its end, with its star', c.state.stars[0] && c.state.phase === 'idle');
  v(c).beat.tap(); run(450); v(c).beat.tap();
  check('twister: a tap 450 ms after the one that started a run stops it', c.state.phase === 'idle' && S.run.state === 'stopped', [c.state.phase, S.run.state]);
  unmount(c);

  /* K3: with the model's clips, the microphone tapped while the model plays (its run stops the model), then «Parar»:
     «Upéi» still waits for the model; a tap on it while nothing plays plays the model and «Ehendu raẽ» bounces (it is
     what plays it); a tap while the model plays does nothing; «Upéi» works once the model has played to its end */
  S.reset(clips);
  c = mount(Board.Say, stateFor(id, 'twister', 'L1'));
  run(600);
  check('twister, K3: the model plays by itself', S.played(keyOf(lines[0].gn)).length === 1);
  v(c).beat.tap(); run(500); v(c).beat.tap();
  x = v(c);
  check('twister, K3: a run over the model, stopped: «Upéi» still waits for the model', c.state.phase === 'idle' && x.fwdOff === 'true' && x.beat.earAnim === 'none', [c.state.phase, x.fwdOff, x.beat.earAnim]);
  run(3000);
  const k3 = S.played().length;
  x = v(c); x.forward(E); x = v(c);
  check('twister, K3: a tap on the grey «Upéi» plays the model, «Ehendu raẽ» bounces', S.played().length === k3 + 1 && S.played()[k3][1] === keyOf(lines[0].gn) && x.beat.earAnim !== 'none' && c.state.r === 0, [S.played().slice(k3), x.beat.earAnim]);
  run(300); v(c).forward(E);
  check('twister, K3: while the model plays, a tap on «Upéi» does nothing', S.played().length === k3 + 1 && c.state.r === 0);
  for (let ms = 0; ms < 8000 && v(c).fwdOff === 'true'; ms += 100) run(100);
  check('twister, K3: «Upéi» works once the model has played to its end, both lines', v(c).fwdOff === 'false' && same(S.played().slice(k3).map((e) => e[1]), lines.map((l) => keyOf(l.gn))), S.played().slice(k3));
  onward(c); run(500);
  check('twister, K3: …and goes on to the next round', c.state.r === 1);
  unmount(c);

  /* the end card when not every tempo was run */
  S.reset();
  c = mount(Board.Say, stateFor(id, 'twister', 'L2'));
  v(c).beat.tap(); run(C.beats(lines, C.tempo('twister', 'L2', s, 0)).total + 300);
  for (let r = 0; r < 3; r++) { onward(c); run(500); }
  check('twister: an end card that names only what was done', v(c).finished && v(c).endLine === '¡Practicaste el trabalenguas con Mborevi\'i!', v(c).endLine);
  unmount(c);
}

/* ======================================================================================================= the song */
{
  const id = 'g2u06n3';
  const s = C.session(id);
  const lines = C.textLines(s);
  const refrain = lines.findIndex((l) => l.who === 'nde');
  const tempo = C.tempo('song', 'L1', s);
  const turn = Object.assign({}, tempo, { count: C.TEMPO.song.turnCount });
  /* how long his line is written when it cannot play, for a grown-up to read it aloud (K2: it was a word's time, max(1200
     ms, 70 ms a letter), 1.3 to 1.5 s for these lines: too short to read a Guarani line aloud) */
  const slot = (l) => Math.max(3000, 130 * C.chars(C.norm(l.gn)).length);
  S.reset();
  let c = mount(Board.Say, stateFor(id, 'song', 'L1'));
  let x = v(c);
  check('song: the mode, its title and its card', x.mode === 'song' && x.title.gn === C.GAMES.song.gn && x.title.es === C.GAMES.song.es && x.beat.on && !x.beat.tempoOn && x.beat.kickGn === C.TEXT_UI.song.gn.toUpperCase(), x.title);
  check('song: four rows, the refrain the child\'s and in chips, led by «Nde»; Mborevi\'i\'s led by his face', x.beat.rows.length === 4 && x.beat.rows.every((r, k) => r.nde === (lines[k].who === 'nde') && r.his === (lines[k].who === 'mborevi') && r.chips === (k === refrain) && r.dim === (k !== refrain)) && x.you === C.TEXT_UI.you.gn && x.face.has, x.beat.rows.map((r) => [r.nde, r.his, r.chips]));
  check('song: a screen reader hears who says each row, then the row in Guarani', x.beat.rows.every((r, k) => r.whoSr === (lines[k].who === 'nde' ? 'Tu parte:' : "Mborevi'i:") && r.sr === C.norm(lines[k].gn)));
  check('song: the hint and the microphone', x.beat.hint === "Escuchá a Mborevi'i y decí tu parte con las luces. Sin voz todavía: un grande lee las partes de Mborevi'i." && x.beat.aria === 'Decí tu parte con las luces', x.beat.hint);
  check('song: «Upéi» works at once with no clip', x.fwdOff === 'false');

  /* round 1: the refrain on the beat */
  x.beat.tap();
  const B1 = C.beats([lines[refrain]], tempo);
  check('song, round 1: the refrain\'s run, counted in with four ticks', S.tunes().length === 1 && same(S.tunes()[0][1], B1.ticks) && B1.ticks.filter((t) => t.kind === 'count').length === 4);
  run(B1.lights[1].at + 60);
  x = v(c);
  check('song, round 1: the refrain\'s groups light on its row', x.beat.rows[refrain].words.some((w) => w.chips.some((ch) => ch.bg === '#FFD34E')) && x.beat.rows[refrain].words.some((w) => w.chips.some((ch) => ch.bg === '#B8F0E0')), lightsAt(x));
  run(B1.total + 200);
  x = v(c);
  check('song, round 1: over, «Iporãite!», «Upéi» nudges', x.beat.gn === 'Iporãite!' && x.fwdAnim !== 'none' && c.state.stars[0] && x.announce === '¡Listo! Iporãite!');

  /* round 2: call and response, his lines said with the beat silent, the child's refrain on the beat */
  x.forward(E); run(500);
  const phases = [];
  const set = c.setState.bind(c);
  c.setState = (p) => { set(p); const st = c.state; const last = phases[phases.length - 1]; const now2 = st.phase + ':' + st.row; if (st.phase !== 'idle' && st.phase !== 'count' && (!last || last.k !== now2)) phases.push({ k: now2, at: now, status: st.status, bubble: st.bubble }); };
  const n0 = S.tunes().length;
  v(c).beat.tap();
  const t2 = now;
  check('song, round 2: the tap wakes the beat in the tap, with no tick yet (his turn first)', S.tunes().length === n0 + 1 && S.tunes()[n0][1].length === 0);
  x = v(c);
  check('song, round 2: his call first, his row lit whole, «Mborevi\'i saluda.»', c.state.phase === 'his' && c.state.row === 0 && x.beat.rows[0].chips && x.beat.rows[0].words.every((w) => w.chips.every((ch) => ch.bg === '#FFD34E')) && x.announce === "Mborevi'i saluda.", [c.state.phase, c.state.row, x.announce]);
  check('song, round 2: no clip, his line written in his bubble', x.bubble.on && x.bubble.text === C.norm(lines[0].gn));
  /* V02: the microphone was named «Parar» during his turn, and a tap there stopped the round; now it rests, dimmed,
     says to listen, and is named by what he does */
  check("song, round 2: during his turn the microphone rests, dimmed: «Ehendu», «Escuchá a Mborevi'i.», named «Mborevi'i saluda»", x.beat.gn === 'Ehendu' && x.beat.hint === "Escuchá a Mborevi'i. Sin voz todavía: un grande lee las partes de Mborevi'i." && x.beat.aria === "Mborevi'i saluda" && x.beat.micOff === 'true' && x.beat.micO < 1 && !x.beat.live, [x.beat.gn, x.beat.hint, x.beat.aria, x.beat.micOff, x.beat.micO]);
  run(slot(lines[0]) - 100);
  check('song, round 2: the beat stays silent during his turn', S.tunes().length === n0 + 1 && c.state.phase === 'his');
  run(300);
  check('song, round 2: then the child\'s refrain on the beat, after a short count-in', S.tunes().length === n0 + 2 && same(S.tunes()[n0 + 1][1], C.beats([lines[1]], turn).ticks) && c.state.row === 1, S.tunes().length);
  /* K2: his line, written, stays in his bubble through the child's count-in, and goes with the first beat */
  x = v(c);
  check('song, round 2: his written line stays in his bubble through the child\'s count-in, «Parar» on the microphone', c.state.phase === 'count' && x.bubble.on && x.bubble.text === C.norm(lines[0].gn) && x.beat.aria === 'Parar' && x.beat.micOff === 'false', [c.state.phase, x.bubble, x.beat.aria]);
  const beat1 = C.beats([lines[1]], turn).ticks.find((t) => t.kind !== 'count').at;
  run(t2 + slot(lines[0]) + 50 + beat1 - 30 - now);
  check('song, round 2: …still there just before the first beat', c.state.phase === 'count' && v(c).bubble.on, c.state.phase);
  run(70);
  check('song, round 2: …and gone with the first beat', c.state.phase === 'run' && !v(c).bubble.on, [c.state.phase, v(c).bubble]);
  run(30000);
  check('song, round 2: the turns in order (his, the child\'s, his, the child\'s)', same(phases.map((p) => p.k), ['his:0', 'run:1', 'his:2', 'run:3']), phases.map((p) => p.k));
  check('song, round 2: four turns, two runs, each run counted in with ' + C.TEMPO.song.turnCount + ' ticks', S.tunes().length === n0 + 3 && S.tunes().slice(n0 + 1).every((e) => e[1].filter((t) => t.kind === 'count').length === C.TEMPO.song.turnCount));
  check('song, round 2: over, its star', c.state.stars[1] && v(c).announce === '¡Listo! Iporãite!');
  c.setState = set;

  /* round 3: the swap, the child's greetings said with no beat, his refrain said */
  v(c).forward(E); run(500);
  x = v(c);
  check('song, round 3: the turns swap («Nde» on the greetings)', x.beat.rows.every((r, k) => r.nde === (lines[k].who === 'mborevi') && r.his === (lines[k].who === 'nde')) && x.beat.hint.indexOf('Ahora saludás vos') === 0 && x.beat.gn === 'Ndeháma!' && x.beat.aria === 'Decí tu parte', [x.beat.gn, x.beat.hint]);
  const n1 = S.tunes().length;
  phases.length = 0;
  c.setState = (p) => { set(p); const st = c.state; const last = phases[phases.length - 1]; const k2 = st.phase + ':' + st.row; if (st.phase !== 'idle' && (!last || last.k !== k2)) phases.push({ k: k2, at: now }); };
  x.beat.tap();
  x = v(c);
  check('song, round 3: the child greets first, Mborevi\'i listens', c.state.phase === 'mine' && c.state.row === 0 && x.beat.aria === 'Terminé de decirlo' && x.beat.gn === "Mborevi'i ohendu…" && x.beat.rows[0].words.every((w) => w.chips.every((ch) => ch.bg === '#FFD34E')));
  /* V06: a double tap as the round opens is one tap: it ended the child's first greeting at once */
  run(90); v(c).beat.tap();
  check('song, round 3: a second tap 90 ms on does not end the child\'s first greeting', c.state.phase === 'mine' && c.state.row === 0, [c.state.phase, c.state.row]);
  run(910);
  v(c).beat.tap();
  check('song, round 3: a tap ends the child\'s greeting sooner, his refrain comes', c.state.phase === 'his' && c.state.row === 1 && v(c).announce === "Mborevi'i contesta.");
  /* V02: during his answer the microphone said «Ere!» with the hint to tap it, and a tap there stopped the round */
  x = v(c);
  check("song, round 3: during his answer the microphone rests, dimmed: «Ehendu», «Escuchá a Mborevi'i; después te toca a vos.», named «Mborevi'i contesta»", x.beat.gn === 'Ehendu' && x.beat.hint === "Escuchá a Mborevi'i; después te toca a vos. Sin voz todavía: un grande lee las partes de Mborevi'i." && x.beat.aria === "Mborevi'i contesta" && x.beat.micOff === 'true' && x.beat.micO < 1 && !x.beat.live, [x.beat.gn, x.beat.hint, x.beat.aria, x.beat.micOff, x.beat.micO]);
  run(500); v(c).beat.tap();
  check('song, round 3: a tap during his answer does nothing: his answer goes on', c.state.phase === 'his' && c.state.row === 1, [c.state.phase, c.state.row]);
  const beeps = () => S.log.filter((e) => e[0] === 'beep');
  const b0 = beeps().length;
  run(slot(lines[1]));
  x = v(c);
  /* V03: the child's second greeting started by itself, with its chime, as soon as his answer ended; now it waits for
     a tap, as the first one does, under the round's hint (also said to a screen reader) */
  check('song, round 3: his answer over, the child\'s next greeting waits for a tap: its row, the microphone, the round\'s hint', c.state.phase === 'wait' && c.state.row === 2 && x.beat.aria === 'Decí tu parte' && x.beat.gn === 'Ndeháma!' && x.beat.hint === "Ahora saludás vos: tocá el micrófono y decí tu parte. Sin voz todavía: un grande lee las partes de Mborevi'i." && x.beat.micOff === 'false' && x.beat.rows[2].chips && x.announce === 'Ahora saludás vos: tocá el micrófono y decí tu parte.', [c.state.phase, c.state.row, x.beat.aria, x.beat.hint, x.announce]);
  run(30000);
  check('song, round 3: …for as long as it takes: nothing starts by itself, no chime', c.state.phase === 'wait' && beeps().length === b0 && !c.state.stars[2], [c.state.phase, beeps().length - b0]);
  v(c).beat.tap();
  const tg = now;
  check('song, round 3: a tap starts the child\'s second greeting, with its chime', c.state.phase === 'mine' && c.state.row === 2 && beeps().length === b0 + 1 && beeps()[b0][1] === 'pair' && v(c).beat.aria === 'Terminé de decirlo', [c.state.phase, beeps().slice(b0)]);
  run(90); v(c).beat.tap();
  check('song, round 3: a double tap there is one tap: the greeting goes on', c.state.phase === 'mine' && c.state.row === 2);
  /* the greeting ends at a tap, or by itself once the child has had time to say it: it was max(1800 ms, 1.2 times its
     clip), 1.8 s here; now max(3500 ms, twice its clip), never less than the say game's max(2500 ms, 1.6 times it) */
  run(tg + 3490 - now);
  check('song, round 3: with no clip, the child\'s greeting is still on 3.49 s after its tap', c.state.phase === 'mine' && c.state.row === 2, c.state.phase);
  run(20);
  check('song, round 3: …and ends by itself at 3.5 s, his refrain comes', c.state.phase === 'his' && c.state.row === 3, [c.state.phase, now - tg]);
  run(30000);
  check('song, round 3: the turns in order (the child\'s greeting, his refrain, the wait for the child\'s tap, the child\'s, his)', same(phases.map((p) => p.k), ['mine:0', 'his:1', 'wait:2', 'mine:2', 'his:3']), phases.map((p) => p.k));
  check('song, round 3: no beat at all', S.tunes().length === n1);
  check('song, round 3: over, its star', c.state.stars[2]);
  c.setState = set;
  v(c).forward(E); run(500);
  x = v(c);
  check('song: the end card and its note for grown-ups', x.finished && x.endLine === "¡Hiciste la canción con Mborevi'i, por turnos!" && x.note.text === "Para grandes: la voz sintética no canta, y esta canción todavía no tiene melodía: Mborevi'i dice sus partes y la app le marca el ritmo a la niña o al niño. Díganla juntos, por turnos, con los gestos; si quieren, invéntenle una melodía.", [x.endLine, x.note]);
  x.forward(E);
  check('song: «Jaha!» finishes the song', same(acts[acts.length - 1], ['finish', 'song']));
  unmount(c);

  /* with clips: his line plays at the voice's own pace, and the child's run waits for its end */
  const clips = {};
  lines.forEach((l) => { clips[keyOf(l.gn)] = 1600; });
  S.reset(clips);
  c = mount(Board.Say, stateFor(id, 'song', 'L2'));
  x = v(c);
  check('song, with clips: «Upéi» waits for the model in round 1, «Ehendu raẽ» is there', x.fwdOff === 'true' && x.beat.ear.vis === 'visible');
  run(600);
  check('song, with clips: the model is the refrain, played by itself', S.played(keyOf(lines[refrain].gn)).length === 1);
  run(2000);
  check('song, with clips: «Upéi» works once the model has played', v(c).fwdOff === 'false');
  onward(c); run(500);
  const m0 = S.played().length;
  v(c).beat.tap();
  x = v(c);
  check('song, with clips: his call plays its clip, he talks, no bubble', S.played().length === m0 + 1 && S.played()[m0][1] === keyOf(lines[0].gn) && x.talk && !x.bubble.on);
  run(1500);
  check('song, with clips: no tick while his clip plays', S.tunes().filter((e) => e[1].length).length === 0);
  run(400);
  check('song, with clips: the child\'s run once his clip has ended', S.tunes().filter((e) => e[1].length).length === 1 && c.state.row === 1);
  unmount(c);

  /* the voice off: his lines written for as long as a grown-up takes to read them */
  S.reset(clips);
  c = mount(Board.Say, stateFor(id, 'song', 'BI', false));
  x = v(c);
  check('song, voice off: the hint\'s clause, «Upéi» at once', x.beat.hint === "Escuchá a Mborevi'i y decí tu parte con las luces. Con la voz apagada, un grande lee las partes de Mborevi'i." && x.fwdOff === 'false' && x.beat.ear.vis === 'hidden', x.beat.hint);
  onward(c); run(500);
  v(c).beat.tap();
  const tw = now;
  x = v(c);
  check('song, voice off: his line in his bubble', x.bubble.on && x.bubble.text === C.norm(lines[0].gn) && !S.played().length);
  check('song, voice off: during his turn the hint keeps the grown-ups\' clause', x.beat.hint === "Escuchá a Mborevi'i. Con la voz apagada, un grande lee las partes de Mborevi'i." && x.beat.gn === 'Ehendu', x.beat.hint);
  for (let ms = 0; ms < 6000 && c.state.phase === 'his'; ms += 10) run(10);
  /* K2: it was max(1200 ms, 70 ms a letter), 1.47 s for this line */
  check('song, voice off: written for max(3000 ms, 130 ms a letter), at least 2.8 s', Math.abs(now - tw - slot(lines[0])) <= 20 && now - tw >= 2800 && c.state.row === 1, [now - tw, slot(lines[0])]);
  check('song, voice off: his line stays in his bubble through the child\'s count-in', c.state.phase === 'count' && v(c).bubble.on && v(c).bubble.text === C.norm(lines[0].gn), [c.state.phase, v(c).bubble]);
  run(30000);
  check('song, voice off: the round ends with its star', c.state.stars[1]);
  /* round 3 with the voice off: his refrain written as long, then the wait for the child's tap */
  v(c).forward(E); run(500);
  v(c).beat.tap(); run(1000); v(c).beat.tap();
  const t3 = now;
  check('song, voice off, round 3: his refrain written in his bubble', c.state.phase === 'his' && v(c).bubble.on && v(c).bubble.text === C.norm(lines[1].gn));
  for (let ms = 0; ms < 6000 && c.state.phase === 'his'; ms += 10) run(10);
  check('song, voice off, round 3: written for max(3000 ms, 130 ms a letter), then the wait for the child\'s tap', Math.abs(now - t3 - slot(lines[1])) <= 20 && c.state.phase === 'wait' && !v(c).bubble.on, [now - t3, c.state.phase]);
  unmount(c);
  S.synthetic(true);

  /* V03, with clips: the child's greeting ends by itself after max(3500 ms, twice its clip), never sooner than the say
     game's microphone, max(2500 ms, 1.6 times the clip): 4.8 s for a clip of 2.4 s (it was 2.88 s) */
  S.reset(Object.assign({}, clips, { [keyOf(lines[0].gn)]: 2400 }));
  c = mount(Board.Say, stateFor(id, 'song', 'L2'));
  for (let ms = 0; ms < 8000 && v(c).fwdOff === 'true'; ms += 100) run(100);
  onward(c); run(500); onward(c); run(500);
  v(c).beat.tap();
  const tm = now;
  for (let ms = 0; ms < 8000 && c.state.phase === 'mine'; ms += 10) run(10);
  check('song, round 3, with clips: the child\'s greeting (its clip 2.4 s) ends by itself at 4.8 s, at least the say game\'s 3.84 s', c.state.r === 2 && Math.abs(now - tm - 4800) <= 10 && now - tm >= Math.max(2500, 1.6 * 2400) && c.state.phase === 'his', [c.state.r, now - tm, c.state.phase]);
  unmount(c);

  /* the turns swap: «Ndeháma!» is said once as the third round opens, with the microphone's bounce, and in no other
     round; not over the child's tap; with no clip of it, or beside an engine that has not the line, nothing is */
  const TURN = 'u:' + C.fold(C.VOICE.turn);
  const third = (more, how) => {
    S.reset(Object.assign({}, clips, more));
    c = mount(Board.Say, stateFor(id, 'song', 'L2'));
    for (let ms = 0; ms < 8000 && v(c).fwdOff === 'true'; ms += 100) run(100);
    onward(c); run(1500);
    const before = S.played(TURN).length;
    onward(c); run(500);
    if (how === 'quick') v(c).beat.tap();
    run(700);
    const out = { r: c.state.r, before, said: S.played(TURN).length, nudge: c.state.nudge === c.lineId };
    unmount(c);
    return out;
  };
  let t = third({ [TURN]: 1000 });
  check('song, round 3: «Ndeháma!» said once as it opens, the microphone bouncing, and not before', t.r === 2 && !t.before && t.said === 1 && t.nudge, t);
  t = third({ [TURN]: 1000 }, 'quick');
  check('song, round 3: a child who taps at once is not told again whose turn it is', t.r === 2 && !t.said, t);
  t = third({});
  check('song, round 3: with no clip of «Ndeháma!», the microphone bounces all the same', t.r === 2 && !t.said && t.nudge, t);

  /* K3 in the song's first round: the microphone over the model, then «Parar»: a tap on the grey «Upéi» plays the
     model (the refrain), «Ehendu raẽ» bouncing */
  S.reset(clips);
  c = mount(Board.Say, stateFor(id, 'song', 'L2'));
  run(600);
  v(c).beat.tap(); run(500); v(c).beat.tap(); run(2000);
  x = v(c);
  check('song, K3: a run over the model, stopped: «Upéi» still waits for the model', c.state.phase === 'idle' && x.fwdOff === 'true', [c.state.phase, x.fwdOff]);
  const k3 = S.played().length;
  x.forward(E); x = v(c);
  check('song, K3: a tap on the grey «Upéi» plays the model, «Ehendu raẽ» bounces', S.played().length === k3 + 1 && S.played()[k3][1] === keyOf(lines[refrain].gn) && x.beat.earAnim !== 'none' && c.state.r === 0, [S.played().slice(k3), x.beat.earAnim]);
  run(2500);
  check('song, K3: «Upéi» works once the model has played', v(c).fwdOff === 'false');
  unmount(c);

  /* V02: a tap during his turn stopped the round, with no star; now it does nothing, and the round goes on to its star */
  S.reset();
  c = mount(Board.Say, stateFor(id, 'song', 'L1'));
  onward(c); run(500);
  v(c).beat.tap(); run(500);
  v(c).beat.tap();
  check('song: a tap during his turn does nothing: his turn goes on', c.state.phase === 'his' && c.state.row === 0 && v(c).bubble.on, c.state.phase);
  run(30000);
  check('song: …and the round to its end, with its star', c.state.phase === 'idle' && c.state.stars[1] && S.tunes().filter((e) => e[1].length).length === 2, [c.state.phase, c.state.stars]);
  unmount(c);
}

/* ================================================== «Ehendu raẽ» while a round is under way (the twister, the song) */
/* «Ehendu raẽ» plays the round's model. A tap on it while a round was under way (the count-in, a run, Mborevi'i's turn,
   the child's greeting, the wait for the child's next greeting) stopped the round, with no star and no word, as a tap
   on the resting microphone once did. Now it rests there: dimmed to 0.4 as the resting microphone, aria-disabled, its
   words kept, and a tap does nothing to the round, which goes on to its star; once the round is over it plays the model
   again. Played with the clips there (pretended), so that «Ehendu raẽ» is on the card. */
{
  const until = (c, ok, ms) => { for (let t = 0; t < (ms || 20000) && !ok(); t += 10) run(10); return ok(); };
  /* in the phase the round is in now: «Ehendu raẽ» rests, and a tap on it changes nothing */
  const rests = (c, where) => {
    const x = v(c);
    const st = c.state, h = S.run, hs = h && h.state, seq = c.seq, n = S.log.length;
    check(where + ': «Ehendu raẽ» rests, dimmed, its words and name kept', x.beat.ear.vis === 'visible' && x.beat.earOff === 'true' && x.beat.earO === 0.4 && x.beat.listenGn === 'Ehendu raẽ' && x.beat.listenEs === 'Escuchá primero' && x.beat.listenAria.indexOf('Ehendu raẽ, escuchá primero: ') === 0, [x.beat.ear.vis, x.beat.earOff, x.beat.earO, x.beat.listenGn]);
    x.beat.listen();
    check(where + ': a tap on «Ehendu raẽ» does nothing to the round (nothing played or stopped, the same phase)', c.state.phase === st.phase && c.state.row === st.row && c.state.lit === st.lit && c.state.whole === st.whole && c.state.bubble === st.bubble && S.log.length === n && (!h || h.state === hs) && c.seq === seq, [st.phase, c.state.phase, S.log.slice(n)]);
  };
  /* once the round is over: «Ehendu raẽ» is live again and plays the model (its first line) */
  const plays = (c, where, first) => {
    const x = v(c);
    check(where + ': the round over, «Ehendu raẽ» is live again', c.state.phase === 'idle' && x.beat.earOff === 'false' && x.beat.earO === 1, [c.state.phase, x.beat.earOff, x.beat.earO]);
    const k = S.played().length;
    x.beat.listen();
    check(where + ': …and a tap on it plays the model', S.played().length === k + 1 && S.played()[k][1] === first && c.state.phase === 'idle', S.played().slice(k));
  };

  /* the tongue twister: the count-in and the run */
  {
    const s = C.session('g2u06n2');
    const lines = C.textLines(s);
    const clips = {};
    lines.forEach((l) => { clips[keyOf(l.gn)] = 2400; });
    S.reset(clips);
    const c = mount(Board.Say, stateFor('g2u06n2', 'twister', 'L1'));
    until(c, () => v(c).fwdOff === 'false');
    let x = v(c);
    check('twister: before the round «Ehendu raẽ» is live', x.beat.ear.vis === 'visible' && x.beat.earOff === 'false' && x.beat.earO === 1, [x.beat.earOff, x.beat.earO]);
    for (let r = 0; r < 3; r++) {
      if (r) { v(c).forward(E); run(500); }
      v(c).beat.tap();
      check('twister round ' + (r + 1) + ': the count-in', c.state.phase === 'count', c.state.phase);
      rests(c, 'twister round ' + (r + 1) + ', the count-in');
      until(c, () => c.state.phase === 'run' && c.state.lit >= 1);
      rests(c, 'twister round ' + (r + 1) + ', a run');
      until(c, () => c.state.phase === 'idle');
      check('twister round ' + (r + 1) + ': the run goes on to its star', !!c.state.stars[r], c.state.stars);
      plays(c, 'twister round ' + (r + 1), keyOf(lines[0].gn));
      run(6000);
    }
    unmount(c);
  }

  /* the song: the refrain's run; his turn and the child's refrain; the child's greeting, his answer, the wait */
  {
    const s = C.session('g2u06n3');
    const lines = C.textLines(s);
    const refrain = lines.findIndex((l) => l.who === 'nde');
    const clips = {};
    lines.forEach((l) => { clips[keyOf(l.gn)] = 1600; });
    S.reset(clips);
    const c = mount(Board.Say, stateFor('g2u06n3', 'song', 'L2'));
    until(c, () => v(c).fwdOff === 'false');
    /* round 1: the refrain on the beat */
    v(c).beat.tap();
    rests(c, 'song round 1, the count-in');
    until(c, () => c.state.phase === 'run');
    rests(c, 'song round 1, the run');
    until(c, () => c.state.phase === 'idle');
    check('song round 1: the run goes on to its star', !!c.state.stars[0]);
    plays(c, 'song round 1', keyOf(lines[refrain].gn));
    run(3000);
    /* round 2: his greeting said (his clip playing), then the child's refrain counted in and on the beat */
    v(c).forward(E); run(500);
    v(c).beat.tap();
    check('song round 2: his turn, his clip playing', c.state.phase === 'his' && !!c.seq, c.state.phase);
    run(300);
    rests(c, 'song round 2, his turn');
    until(c, () => c.state.phase === 'count');
    rests(c, 'song round 2, the child\'s count-in');
    until(c, () => c.state.phase === 'run');
    rests(c, 'song round 2, the child\'s refrain');
    until(c, () => c.state.phase === 'idle', 40000);
    check('song round 2: the round goes on to its star', !!c.state.stars[1], [c.state.phase, c.state.stars]);
    plays(c, 'song round 2', keyOf(lines[refrain].gn));
    run(3000);
    /* round 3: the child's greeting, his answer (his refrain playing), the wait for the child's next greeting */
    v(c).forward(E); run(500);
    v(c).beat.tap();
    check('song round 3: the child\'s greeting', c.state.phase === 'mine', c.state.phase);
    run(500);
    rests(c, 'song round 3, the child\'s greeting');
    until(c, () => c.state.phase === 'his');
    run(300);
    rests(c, 'song round 3, his answer');
    until(c, () => c.state.phase === 'wait');
    rests(c, 'song round 3, the wait for the child\'s next greeting');
    run(5000);
    check('song round 3: still waiting for the child\'s tap', c.state.phase === 'wait', c.state.phase);
    v(c).beat.tap(); run(500); v(c).beat.tap();
    until(c, () => c.state.phase === 'idle', 40000);
    check('song round 3: the round goes on to its star', !!c.state.stars[2], [c.state.phase, c.state.stars]);
    const greetings = lines.map((l, k) => k).filter((k) => lines[k].who !== 'nde');
    plays(c, 'song round 3', keyOf(lines[greetings[0]].gn));
    unmount(c);
  }
}

/* =============================================================================================== Meet's text card */
{
  const kinds = { g2u06n1: 'poem', g2u06n2: 'twister', g2u06n3: 'song' };
  Object.keys(kinds).forEach((id) => {
    const s = C.session(id);
    const lines = C.textLines(s);
    const kind = kinds[id];
    const n = s.data.words.length;
    const ui = C.TEXT_UI[kind];
    const toText = (c) => { for (let i = 0; i < n; i++) { now += 1000; v(c).next(); run(10); } return v(c); };
    /* each row's name begins with what a tap does; in the song also who says the line (V11: the face and the «Nde» chip
       are drawn only, so a screen reader was not told), with the song game's own words for it */
    const named = (what, k) => what + (kind === 'song' ? (lines[k].who === 'nde' ? ', tu parte:' : ", Mborevi'i:") : ':');
    /* every clip held (as today): the card, its rows, «Upéi» at once, the read-along, the nudge once */
    S.reset();
    let c = mount(Board.Meet, stateFor(id, 'meet', 'L2'));
    check('meet ' + kind + ': the \'tpsound\' listener is added', (listeners.tpsound || []).includes(c.onSound));
    let x = v(c);
    /* (a night whose cards are not all single words counts cards) */
    const cards = C.session(id).data.words.some((w) => / /.test(w.gn)), counts = cards ? 'tarjetas' : 'palabras';
    check('meet ' + kind + ': one more dot for the text', x.dots.length === n + 1 && x.dotsAria === (cards ? 'Tarjeta 1 de ' : 'Palabra 1 de ') + n, x.dotsAria);
    x = toText(c);
    check('meet ' + kind + ': the text card after the words', x.textCard && !x.wordCard && x.playing && x.dotsAria === 'Tarjeta ' + (n + 1) + ' de ' + (n + 1) + ': ' + ui.the, [x.textCard, x.dotsAria]);
    check('meet ' + kind + ': the kicker', x.text.kickGn === ui.gn.toUpperCase() && x.text.kick === ' · ' + ui.es.toUpperCase());
    check('meet ' + kind + ': a row for each line, its text and its meaning', x.text.rows.length === lines.length && x.text.rows.every((r, k) => r.parts.map((p) => p.t).join('') === C.norm(lines[k].gn).trim() && r.es === lines[k].es));
    check('meet ' + kind + ': each row named «Sin voz todavía:» (in the song with who says it), the line, its meaning', x.text.rows.every((r, k) => r.say === named('Sin voz todavía', k) && r.ids === 'meet-line' + k + '-a meet-line' + k + '-b meet-line' + k + '-c' && r.mute === 1));
    check('meet ' + kind + ': the size of the lines', x.text.size === (kind === 'poem' ? '22px' : '19px'));
    if (kind === 'poem') check('meet poem: the last syllable on its couplet\'s colour', x.text.rows.every((r, k) => { const ps = r.parts.filter((p) => p.bg !== 'transparent'); const last = C.textParts(lines[k]).words.slice(-1)[0]; return ps.length === 1 && ps[0].t === last.chips.slice(-1)[0].t && ps[0].bg === (Math.floor(k / 2) % 2 ? '#B8F0E0' : '#FFD34E'); }), x.text.rows.map((r) => r.parts));
    if (kind === 'twister') check('meet twister: every mb in magenta, nothing else', x.text.rows.every((r) => r.parts.every((p) => (p.ink === '#B4235C') === /^mb$/i.test(p.t)) && r.parts.filter((p) => p.ink === '#B4235C').length === (r.parts.map((p) => p.t).join('').match(/mb/gi) || []).length));
    check('meet ' + kind + ': who says each line (the song only)', x.text.rows.every((r, k) => r.his === (kind === 'song' && lines[k].who === 'mborevi') && r.nde === (kind === 'song' && lines[k].who === 'nde')));
    check('meet ' + kind + ': the song\'s card says the voice does not sing', x.text.noteOn === (kind === 'song') && (kind !== 'song' || x.text.note === 'La voz dice la letra; no canta. Para grandes: díganla con ritmo, por turnos, y hagan los gestos.'), x.text.note);
    check('meet ' + kind + ': «Ehendupaite»', x.text.allGn === C.TEXT_UI.all.gn && x.text.allAria === 'Sin voz todavía: marcar cada línea, para leerla en voz alta' && x.wave.mute === 1);
    check('meet ' + kind + ': no line can play, «Upéi» works at once', x.nextOff === 'false' && x.nextO === 1 && x.nudge === 'none');
    const marked = [];
    const t0 = now;
    for (let ms = 0; ms < 20000; ms += 50) { run(50); const y = v(c); const k = y.text.rows.findIndex((r) => r.current === 'true'); if (k >= 0 && marked[marked.length - 1] !== k) marked.push(k); if (y.nudge !== 'none') break; }
    check('meet ' + kind + ': by itself, the rows marked in turn, for a grown-up to read along', same(marked, lines.map((l, k) => k)), marked);
    x = v(c);
    check('meet ' + kind + ': once every line has had its turn «Upéi» bounces', x.nudge !== 'none' && now - t0 >= 450 + lines.reduce((ms, l) => ms + Math.max(1200, 70 * C.chars(C.norm(l.gn)).length), 0), now - t0);
    x.next(); x = v(c);
    check('meet ' + kind + ': the end card', x.finished && x.textEnd === ' y ' + ui.the && x.announce.endsWith(' ' + counts + ' de esta noche y ' + ui.the + '.'), x.announce);
    unmount(c);
    check('meet ' + kind + ': the \'tpsound\' listener is removed', !(listeners.tpsound || []).includes(c.onSound));

    /* the voice off: the rows' speakers crossed out, the note, «Upéi» at once */
    S.reset();
    c = mount(Board.Meet, stateFor(id, 'meet', 'L1', false));
    x = toText(c);
    check('meet ' + kind + ', voice off: the note, the speakers crossed out, «Upéi» at once', x.text.quiet && x.text.quietNote === 'Voz apagada: un grande lee en voz alta.' && x.text.rows.every((r, k) => r.mute === 1 && r.say === named('Voz apagada', k)) && x.nextOff === 'false' && x.text.allAria === 'Voz apagada: marcar cada línea, para leerla en voz alta', x.text.allAria);
    unmount(c);
    S.synthetic(true);

    /* with clips (pretended): the whole text plays by itself, line after line, «Upéi» waits for its end */
    const clips = {};
    lines.forEach((l) => { clips[keyOf(l.gn)] = 1500; });
    S.reset(clips);
    c = mount(Board.Meet, stateFor(id, 'meet', 'BI'));
    x = toText(c);
    check('meet ' + kind + ', with clips: «Upéi» waits for the text', x.nextOff === 'true' && x.nextO === 0.4 && x.text.rows.every((r, k) => r.say === named('Escuchar', k) && r.mute === 0) && x.text.allAria === 'Escuchar ' + (ui.the.indexOf('la ') === 0 ? 'toda ' : 'todo ') + ui.the, x.text.allAria);
    now += 1000;
    x.next();
    check('meet ' + kind + ', with clips: a tap on a waiting «Upéi» does nothing', !v(c).finished && v(c).textCard);
    run(500);
    x = v(c);
    check('meet ' + kind + ', with clips: the first line plays by itself, marked, and Mborevi\'i talks', S.played().slice(-1)[0][1] === keyOf(lines[0].gn) && x.text.rows[0].current === 'true' && x.text.rows[0].bg === '#FFE7A3' && x.talk, S.played());
    const order = [];
    for (let ms = 0; ms < 20000 && v(c).nextOff === 'true'; ms += 50) { run(50); const p = S.played().slice(-1)[0][1]; if (order[order.length - 1] !== p) order.push(p); }
    check('meet ' + kind + ', with clips: every line in order', same(order, lines.map((l) => keyOf(l.gn))), order);
    x = v(c);
    check('meet ' + kind + ', with clips: «Upéi» works once the text has played, and bounces', x.nextOff === 'false' && x.nudge !== 'none');
    const k2 = lines.length - 1;
    x.text.rows[k2].play(); x = v(c);
    check('meet ' + kind + ', with clips: a row plays its own line', S.played().slice(-1)[0][1] === keyOf(lines[k2].gn) && x.text.rows[k2].current === 'true');
    x.text.playAll(); x = v(c);
    check('meet ' + kind + ', with clips: «Ehendupaite» plays the text again from its first line', S.played().slice(-1)[0][1] === keyOf(lines[0].gn) && x.text.rows[0].current === 'true');
    const stops = S.log.filter((e) => e[0] === 'stop').length;
    unmount(c);
    check('meet ' + kind + ', with clips: the screen gone (Back), its line stops', S.log.filter((e) => e[0] === 'stop').length === stops + 1);
  });

  /* «Upéi» waits for the text, and a row played meanwhile counts for its line */
  const s = C.session('g2u06n3');
  const lines = C.textLines(s);
  const clips = {};
  lines.forEach((l) => { clips[keyOf(l.gn)] = 1500; });
  S.reset(clips);
  const c = mount(Board.Meet, stateFor('g2u06n3', 'meet', 'L2'));
  for (let i = 0; i < s.data.words.length; i++) { now += 1000; v(c).next(); run(10); }
  v(c).text.rows[1].play();
  run(3000);
  check('meet: a row played before the text has played does not open «Upéi» alone', v(c).nextOff === 'true');
  const distinct = new Set(lines.map((l) => C.fold(l.gn))).size;
  [0, 2, 3].forEach((k) => { v(c).text.rows[k].play(); run(2000); });
  check('meet: every line played, one row at a time, opens «Upéi»', v(c).nextOff === 'false' && distinct > 0);
  unmount(c);

  /* V05: a row tapped while the whole text plays cuts the text short (the lines after it never play), and a tap on the
     grey «Upéi» did nothing; now a tap on it while nothing plays plays the lines not heard yet, in order, and
     «Ehendupaite» bounces (it is what plays the whole text); while they play, a tap on it does nothing. Each line heard
     is marked with a mint edge, so the lines still due can be seen */
  {
    const s1 = C.session('g2u06n1');
    const lines1 = C.textLines(s1);
    const clips1 = {};
    lines1.forEach((l) => { clips1[keyOf(l.gn)] = 1500; });
    S.reset(clips1);
    const c1 = mount(Board.Meet, stateFor('g2u06n1', 'meet', 'L2'));
    for (let i = 0; i < s1.data.words.length; i++) { now += 1000; v(c1).next(); run(10); }
    run(1000);
    const last = lines1.length - 1;
    const MINT = 'inset 5px 0 0 #5FBFA3';
    check('meet, V05: as the text card comes in its first line plays, no row marked yet', S.played().slice(-1)[0][1] === keyOf(lines1[0].gn) && v(c1).text.rows.every((r) => r.bar !== MINT), S.played().slice(-1));
    v(c1).text.rows[last].play(); run(2000);
    let y = v(c1);
    check('meet, V05: a row tapped mid-text plays its line alone, and «Upéi» still waits', y.nextOff === 'true' && y.text.allAnim === 'none' && !c1.seq, [y.nextOff, y.text.allAnim]);
    check('meet, V05: the line heard is marked with a mint edge, the others not', y.text.rows.every((r, k) => (r.bar === MINT) === (k === last)), y.text.rows.map((r) => r.bar));
    const p0 = S.played().length;
    y.next(); y = v(c1);
    check('meet, V05: a tap on the grey «Upéi» plays the lines not heard yet, from the first, and «Ehendupaite» bounces', S.played().length === p0 + 1 && S.played()[p0][1] === keyOf(lines1[0].gn) && y.text.allAnim !== 'none' && y.textCard, [S.played().slice(p0), y.text.allAnim]);
    run(300); v(c1).next();
    check('meet, V05: while they play, a tap on «Upéi» does nothing', S.played().length === p0 + 1 && v(c1).textCard);
    for (let ms = 0; ms < 20000 && v(c1).nextOff === 'true'; ms += 50) run(50);
    y = v(c1);
    check('meet, V05: the lines not heard yet play in order, then «Upéi» works', same(S.played().slice(p0).map((e) => e[1]), lines1.slice(0, last).map((l) => keyOf(l.gn))) && y.nextOff === 'false', S.played().slice(p0).map((e) => e[1]));
    check('meet, V05: every line heard is marked', y.text.rows.every((r) => r.bar === MINT), y.text.rows.map((r) => r.bar));
    now += 1000; y.next();
    check('meet, V05: …and «Upéi» goes on to the end card', v(c1).finished);
    unmount(c1);
  }
}

/* ========================================================================== K4: unit 6's small text, raised to 15 px */
{
  /* the font size of the element whose markup holds this (its opening tag): the text card's glosses, the song's note and
     the note with the voice off (Meet), the tempo chips and the end card's note for grown-ups (Say); 13 and 14 px
     before, 8.6 and 9.3 px on a 360×560 screen */
  const sizeAt = (name, marker) => {
    const src = fs.readFileSync('project/' + name + '.dc.html', 'utf8');
    const i = src.indexOf(marker);
    if (i < 0) return 'not found';
    const m = /font-size: ([0-9.]+)px/.exec(src.slice(src.lastIndexOf('<', i), src.indexOf('>', i)));
    return m ? +m[1] : 'none';
  };
  const want = [['Meet', '{{ row.es }}'], ['Meet', '{{ text.note }}'], ['Meet', '{{ text.quietNote }}'], ['Say', 'border: 2px solid {{ tp.edge }}'], ['Say', '{{ note.text }}']];
  check('K4: unit 6\'s glosses, notes and tempo chips are 15 px', want.every(([b, m]) => sizeAt(b, m) === 15), want.map(([b, m]) => b + ' ' + m + ': ' + sizeAt(b, m)));
}

/* ======================================================= every other night as before (the boards of ed00032) */
{
  const BASE = 'ed00032';
  let old = null;
  const oldText = {};
  try {
    old = {};
    ['Say', 'Meet'].forEach((name) => { oldText[name] = execFileSync('git', ['show', BASE + ':project/' + name + '.dc.html'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); old[name] = classOf(name, oldText[name]); });
    oldText.engine = execFileSync('git', ['show', BASE + ':project/tp-course.js'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) { old = null; }
  if (!old) console.log('(the git history is not here: the comparison with the boards of ' + BASE + ' is skipped)');
  else {
    /* the new board's values in the shape of the old board's: only the keys the old board had (the new one adds its
       own), every function as 'fn' */
    const shape = (o, n) => {
      if (typeof o === 'function') return typeof n === 'function' ? 'fn' : n;
      if (!o || typeof o !== 'object' || !n || typeof n !== 'object') return n;
      if (Array.isArray(o)) return Array.isArray(n) ? n.map((x, i) => shape(o[i], x)) : n;
      const out = {};
      Object.keys(o).sort().forEach((k) => { out[k] = shape(o[k], n[k]); });
      return out;
    };
    /* what those boards did not have yet: a picture over each line the child or Mborevi'i says, the one its lesson gives
       the line (say's pic; beside an older engine, which looks for no other picture where this one is not there, the
       one it had before: window.__tpHad). Where the old card had none, the new one must show exactly that picture, at
       the same size as the speakers'; it is then put back as it was and everything else is compared */
    const picsOf = (eng) => {
      const of = {};
      eng.ORDER().forEach((g) => eng.sessions(g).forEach((s) => ((s.data || {}).say || []).forEach((p) => {
        if ((p.who && p.who !== 'mborevi') || !p.pic) return;
        const gn = C.norm(p.gn);
        check('«' + p.gn + '» has one picture wherever it is said', !of[gn] || of[gn] === p.pic, of[gn] + ', ' + p.pic);
        of[gn] = p.pic;
      })));
      return of;
    };
    const pics = new Map();
    /* and the sky of the say game keeps clear of the microphone's hint: its stars are the old board's but those in the
       hint's box, and then the old board's are put back too. (With no voice «Ehendu» gives its place up, and both boxes
       are higher by it, 72) */
    const HINT = [16, 552, 374, 622], LABEL = [16, 480, 374, 540], up = (box, by) => [box[0], box[1] - by, box[2], box[3] - by];
    const sky = (eng, boxes) => JSON.stringify(eng.starfield('say', 390, 40, 760, 46, eng.SKY_CLEAR.concat(boxes)));
    const barer = (a, b, eng) => {
      if (!a || !b || typeof a === 'string' || typeof b === 'string' || !a.field || !b.field) return b;
      const was = [[], [LABEL]].filter((boxes) => JSON.stringify(a.field) === sky(eng, boxes))[0];
      const by = b.ear && b.ear.show === 'none' ? 72 : 0;
      return was && JSON.stringify(b.field) === sky(eng, [HINT].concat(was).map((box) => up(box, by))) ? Object.assign({}, b, { field: a.field }) : b;
    };
    /* and what came later: a status line that tells each line and each card (it was empty until the end card), a
       microphone whose bounce has two names (so that it bounces again), an end card that says the child spoke only once
       the microphone was used, one that names what it counts (words, a recipe's steps, phrases, or cards of both kinds;
       the markup had «palabras» after the count), and so do the dots; Mborevi'i with both arms up at the end; a word's
       picture as large as the page leaves room for (it was 120); and the end's praise, in Guarani, in a part of its own
       before the Spanish (it was one line) */
    const later = (a, b) => {
      if (!a || !b || typeof a === 'string' || typeof b === 'string') return b;
      const out = Object.assign({}, b, { announce: (b.praise || '') + b.announce });
      if (!b.finished && a.announce === '') out.announce = '';
      if (b.mic) out.mic = Object.assign({}, b.mic, { anim: String(b.mic.anim).replace(/^tp-nudge-[ab] /, 'tp-nudge ') });
      const words = 'las ' + a.count + ' palabras', other = ['los ' + a.count + ' pasos', 'las ' + a.count + ' frases', 'las ' + a.count + ' tarjetas'];
      if (a.count && (b.known === words || other.includes(b.known))) { out.count = a.count; out.announce = String(out.announce).replace(b.known, words); }
      if (other.includes(b.known)) out.dotsAria = String(b.dotsAria).replace(/^Tarjeta /, 'Palabra ');
      if (b.finished && a.pose === 'happy' && b.pose === 'cheer') out.pose = 'happy';
      if (a.item && b.item) out.item = Object.assign({}, b.item, { picSize: a.item.picSize === '120' && /^clamp\(130px, .*, 180px\)$/.test(b.item.picSize) ? '120' : String(b.item.picSize).replace(/^(96|120)px$/, '$1') });
      return out;
    };
    const bare = (a, b0, eng) => {
      const b = later(a, barer(a, b0, eng));
      if (!a || !b || typeof a === 'string' || typeof b === 'string' || !a.item || !b.item || a.item.hasPic || !b.item.hasPic) return b;
      if (!pics.has(eng)) pics.set(eng, picsOf(eng));
      const pic = pics.get(eng)[b.item.gn];
      if (!pic || JSON.stringify(b.item.pic) !== JSON.stringify(eng.pic(pic)) || b.item.picSize !== '96' || !(b.item.mine || b.item.byMborevi)) return b;
      return Object.assign({}, b, { item: Object.assign({}, b.item, { hasPic: a.item.hasPic, pic: a.item.pic, picSize: a.item.picSize }) });
    };
    /* one board played tap by tap; at each step its values (the say game: the microphone twice, «Ehendu», «Upéi»;
       the first game: «Ehendu», «Upéi») */
    const trace = (Cls, st, name, clips) => {
      S.reset(clips);
      now = 2e12;
      const c = mount(Cls, st);
      const out = [];
      for (let i = 0; i < 14; i++) {
        let x = v(c);
        out.push(x);
        if (x.finished) break;
        if (name === 'Say') {
          if (x.mic && x.item.mine) { x.mic.tap(); run(1000); out.push(v(c)); v(c).mic.tap(); run(200); out.push(v(c)); }
          v(c).listen(); run(400); out.push(v(c));
          run(2000);
          v(c).forward(E); run(500);
        } else {
          v(c).listen(); run(300); out.push(v(c));
          run(2000);
          now += 1000;
          v(c).next(); run(500);
        }
      }
      out.push(v(c));
      v(c).close(E);
      out.push(JSON.stringify(acts));
      unmount(c);
      return out;
    };
    const all = {};
    Object.keys(window.__tpVoiced).forEach((k) => { all[k] = 900; });
    let compared = 0;
    const diff = [];
    for (const g of C.ORDER()) {
      C.sessions(g).forEach((s) => {
        if (!s.ready || s.kind !== 'night') return;
        for (const track of ['L1', 'L2', 'BI']) {
          for (const name of ['Say', 'Meet']) {
            /* the nights unit 6 changes: a text (Meet's card) or a hidden word (Say) */
            if (name === 'Meet' && C.textOf(s)) continue;
            if (name === 'Say' && (s.data.say || []).some((p) => typeof p.cloze === 'number')) continue;
            for (const clips of [all, {}]) {
              for (const voice of [true, false]) {
                if (!voice && clips !== all) continue;
                const st = stateFor(s.id, name === 'Say' ? 'say' : 'meet', track, voice);
                const a = trace(old[name], JSON.parse(JSON.stringify(st)), name, clips);
                const b = trace(Board[name], JSON.parse(JSON.stringify(st)), name, clips);
                compared++;
                if (a.length !== b.length) { diff.push(s.id + ' ' + track + ' ' + name + ': ' + a.length + ' steps, now ' + b.length); continue; }
                for (let i = 0; i < a.length; i++) {
                  const x = typeof a[i] === 'string' ? a[i] : JSON.stringify(shape(a[i], a[i]));
                  const y = typeof b[i] === 'string' ? b[i] : JSON.stringify(shape(a[i], bare(a[i], b[i], C)));
                  if (x !== y) { diff.push(s.id + ' ' + track + ' ' + name + (voice ? '' : ' (voice off)') + (clips === all ? '' : ' (no clips)') + ' step ' + i + ': ' + (typeof a[i] === 'string' ? x + ' → ' + y : firstDiff(JSON.parse(x), JSON.parse(y)))); break; }
                }
                /* the board's own new values, as the markup had them */
                const last = b.filter((x) => typeof x !== 'string');
                /* («Upéi» of a card's word waits until the word has been heard, when it can be; the say game's end card
                   says the child spoke, whose microphone the play above used) */
                const waits = (x) => voice && !!clips[keyOf((x.card || {}).gn || '')] && !x.finished, spoke = last.some((x) => x.item && x.item.mine);
                const bad = last.find((x) => name === 'Say'
                  ? x.mode !== 'say' || x.title.gn !== "Ere Mborevi'i ndive" || x.title.es !== "Decilo en voz alta con Mborevi'i" || (x.finished && (x.endLine === "¡Practicaste en voz alta con Mborevi'i!") !== spoke) || x.bob !== '2.6s' || x.fwdAnim !== 'none' || x.sayCard !== x.playing || x.beat.on || x.note.on || x.cloze.on || !x.item.plain || x.reveal.sr !== ''
                  : x.textEnd !== '' || x.textCard || x.wordCard !== x.playing || x.nextOff !== (waits(x) ? 'true' : 'false') || x.nextO !== (waits(x) ? 0.4 : 1));
                if (bad) diff.push(s.id + ' ' + track + ' ' + name + ': a new value differs from the markup it replaces');
              }
            }
          }
        }
      });
    }
    check('every other night: the say game and the first game as before (' + compared + ' plays compared with ' + BASE + ')', !diff.length, diff.slice(0, 8).join(' | ') + (diff.length > 8 ? ' … ' + (diff.length - 8) + ' more' : ''));

    /* V01: main's engine beside these boards, as a phone's service worker can serve its kept copy of tp-course.js after
       a dropped request: run beside it, the first game and the say game give the same values as main's boards, on
       every night of every grade, on every track, and on their own; they threw on C.textOf, C.sampleOf and C.TEXT_UI.
       In a context of their own: main's engine, with this branch's sound, lessons and pictures. The engine runs before
       the lessons, as on every page: tp-grades.js then writes unit 6, which main's engine cannot play, as being written,
       as on main. And with the lessons run first (no engine to ask yet), unit 6 stays written: its nights are played
       too, whose texts main's engine cannot read (their words, their lines said in turns) */
    const vm = require('vm');
    const mix = (lessonsFirst) => {
      const box = { console, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, TypeError, Set, Map, Symbol, parseFloat, parseInt, isNaN, isFinite, encodeURIComponent, decodeURIComponent };
      box.window = box;
      box.setTimeout = () => 0;
      box.clearTimeout = () => {};
      box.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} };
      box.navigator = {};
      vm.createContext(box);
      const run = (f) => vm.runInContext(fs.readFileSync('project/' + f, 'utf8'), box);
      run('tp-sound.js');
      if (lessonsFirst) run('tp-grades.js');
      vm.runInContext(oldText.engine, box);
      (lessonsFirst ? ['tp-pics.js', 'tp-sky.js'] : ['tp-grades.js', 'tp-pics.js', 'tp-sky.js']).forEach(run);
      vm.runInContext('class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === "function" ? x(this.state) : x); } }', box);
      const OC = box.tpCourse;
      const boxed = (text) => vm.runInContext('(function () {' + sourceOf(null, text) + '\nreturn Component; })()', box);
      const render = (Cls, props) => { try { return new Cls(props).renderVals(); } catch (e) { return 'throws ' + String(e).slice(0, 90); } };
      const mixDiff = [];
      let mixed = 0;
      for (const name of ['Meet', 'Say']) {
        const A = boxed(oldText[name]);
        const B = boxed(fs.readFileSync('project/' + name + '.dc.html', 'utf8'));
        const pair = (what, props) => {
          const a = render(A, props), b = render(B, props);
          mixed++;
          const x = typeof a === 'string' ? a : JSON.stringify(shape(a, a));
          const y = typeof b === 'string' ? b : JSON.stringify(shape(a, bare(a, b, OC)));
          if (x !== y) mixDiff.push(name + ' ' + what + ': ' + (typeof b === 'string' ? b : typeof a === 'string' ? 'main\'s ' + a : firstDiff(JSON.parse(x), JSON.parse(y))));
        };
        pair('on its own', {});
        for (const g of OC.ORDER()) {
          OC.sessions(g).forEach((s) => {
            if (!s.ready || s.kind !== 'night') return;
            for (const track of ['L1', 'L2', 'BI']) {
              const st = Object.assign(OC.sample(s.grade, track, OC.sessions(s.grade).findIndex((z) => z.id === s.id)), { cur: s.id, game: name === 'Say' ? 'say' : 'meet' });
              pair(s.id + ' ' + track, { app: OC.view(st) });
            }
          });
        }
      }
      return { mixed, mixDiff, old: typeof OC.textOf !== 'function', unit6: OC.sessions('g2').some((s) => s.id === 'g2u06n1' && s.ready) };
    };
    const listed = (d) => d.slice(0, 6).join(' | ') + (d.length > 6 ? ' … ' + (d.length - 6) + ' more' : '');
    const engineFirst = mix(false), lessonsFirst = mix(true);
    check('V01: beside main\'s engine, the first game and the say game as main\'s boards (' + engineFirst.mixed + ' screens; unit 6 being written, as on main)', !engineFirst.mixDiff.length && engineFirst.old && !engineFirst.unit6, listed(engineFirst.mixDiff));
    check('V01: …and with the lessons run before main\'s engine (' + lessonsFirst.mixed + ' screens, unit 6\'s nights among them)', !lessonsFirst.mixDiff.length && lessonsFirst.old && lessonsFirst.unit6, listed(lessonsFirst.mixDiff));
  }
}
function firstDiff(a, b, at) {
  if (JSON.stringify(a) === JSON.stringify(b)) return '';
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return (at || '') + ' ' + JSON.stringify(a) + ' → ' + JSON.stringify(b);
  for (const k of Object.keys(a)) { const d = firstDiff(a[k], b[k], (at ? at + '.' : '') + k); if (d) return d; }
  return (at || '') + ' (more keys)';
}

console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

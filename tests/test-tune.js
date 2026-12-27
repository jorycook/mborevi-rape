/* The beat of the songs and tongue twisters (tpSound.tune, since and latency, project/tp-sound.js), played on a
   stand-in for the browser's audio, with timers and a wall clock of the test's own: an output that runs at once, one
   that starts late, one that never starts, a clock that stands still, the iPhone's silent switch, and every way a run
   ends (by itself, its handle, stop(), the page put aside), while a clip never stops it. And that a clip, and the short
   sounds of right and wrong, come out of the phone: each has its sound in it, is started, and is joined to the output;
   and that a word wakes an output that sleeps, and is heard with the silent switch on. Each case loads the sound file
   afresh in a context of its own. Usage: node tests/test-tune.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const vm = require('vm');
const SRC = fs.readFileSync('project/tp-sound.js', 'utf8');
const problems = [];
const check = (what, ok, detail) => { if (!ok) problems.push(what + (detail === undefined ? '' : ': ' + detail)); };
const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;
/* a microtask turn: a resume() that resolves reaches the player */
const flush = () => new Promise((ok) => setImmediate(ok));

function param() {
  return {
    events: [],
    setValueAtTime(v, t) { this.events.push(['set', v, t]); },
    linearRampToValueAtTime(v, t) { this.events.push(['ramp', v, t]); },
    exponentialRampToValueAtTime(v, t) { this.events.push(['exp', v, t]); }
  };
}

/* the sound file in a page of its own: o.state is the output's state when made ('running', 'suspended'), o.clock its
   audio clock, o.resume what its resume() gives back, o.navigator the phone, o.noAudio a browser without Web Audio */
function load(o = {}) {
  const w = { now: 1e12, timers: [], seq: 0, contexts: [], osc: [], gains: [], sounds: [], clips: [], plays: 0 };
  w.setTimeout = (fn, ms) => { const id = ++w.seq; w.timers.push({ id, fn, at: w.now + (ms || 0) }); return id; };
  w.clearTimeout = (id) => { w.timers = w.timers.filter((t) => t.id !== id); };
  /* the wall clock moves on by ms, each timer firing at its time */
  w.run = (ms) => {
    const until = w.now + ms;
    for (;;) {
      w.timers.sort((a, b) => a.at - b.at);
      const t = w.timers[0];
      if (!t || t.at > until) break;
      w.timers.shift();
      w.now = t.at;
      t.fn();
    }
    w.now = until;
  };
  class FakeAudioContext {
    constructor() {
      this.state = o.state || 'running';
      this.currentTime = o.clock || 0;
      this.sampleRate = 48000;
      this.destination = { destination: true };
      this.outputLatency = o.outputLatency;
      this.baseLatency = 0.012;
      this.resumes = 0;
      w.contexts.push(this);
    }
    addEventListener() {}
    resume() { this.resumes++; return o.resume ? o.resume(this) : Promise.resolve(); }
    close() { this.state = 'closed'; return Promise.resolve(); }
    /* a clip decodes on the next turn; its source node is kept to see which sound it was given, what it was joined to,
       how many times it was started, and whether it was stopped */
    decodeAudioData(data, ok) {
      const b = { duration: 0.8 };
      w.sounds.push(b);
      return Promise.resolve().then(() => { ok(b); return b; });
    }
    createBufferSource() {
      const n = {
        buffer: null, onended: null, outs: [], starts: 0, stopped: false,
        connect(x) { this.outs.push(x); }, disconnect() {}, start() { this.starts++; }, stop() { this.stopped = true; }
      };
      w.clips.push(n);
      return n;
    }
    createOscillator() {
      const n = {
        type: '', frequency: param(), outs: [], disconnects: 0, startAt: null, stops: [], onended: null,
        connect(x) { this.outs.push(x); }, disconnect() { this.disconnects++; },
        start(t) { this.startAt = t; }, stop(t) { this.stops.push(t); }
      };
      w.osc.push(n);
      return n;
    }
    createGain() {
      const n = { gain: param(), outs: [], disconnects: 0, connect(x) { this.outs.push(x); }, disconnect() { this.disconnects++; } };
      w.gains.push(n);
      return n;
    }
  }
  const doc = {
    visibilityState: 'visible',
    listeners: {},
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
    createElement(tag) {
      return { tag, paused: true, setAttribute() {}, play() { w.plays++; this.paused = false; return Promise.resolve(); }, pause() { this.paused = true; } };
    },
    getElementsByTagName: () => []
  };
  const nav = o.navigator || { audioSession: { type: 'auto' } };
  const page = {
    document: doc, navigator: nav, console,
    setTimeout: w.setTimeout, clearTimeout: w.clearTimeout, setInterval: () => 0, clearInterval() {},
    Date: { now: () => w.now },
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary')
  };
  /* a grade's sound file that has come: one word, made by the synthetic voice */
  if (o.clip) page.__tpClips = { 'w:mbyja': { b: Buffer.from('not really an mp3').toString('base64'), ms: 895, kind: 'synthetic' } };
  if (!o.noAudio) page.AudioContext = FakeAudioContext;
  page.window = page;
  vm.createContext(page);
  vm.runInContext(SRC, page, { filename: 'project/tp-sound.js' });
  w.S = page.tpSound;
  w.nav = nav;
  w.ctx = () => w.contexts[w.contexts.length - 1];
  /* the page put aside (another app, the lock screen), and back */
  w.hide = () => { doc.visibilityState = 'hidden'; (doc.listeners.visibilitychange || []).forEach((fn) => fn()); };
  w.show = () => { doc.visibilityState = 'visible'; (doc.listeners.visibilitychange || []).forEach((fn) => fn()); };
  /* the oscillators whose time has come end, as the browser ends them */
  w.endAll = () => w.osc.slice().forEach((n) => { if (n.onended) n.onended(); });
  return w;
}

/* a count-in tick, two beats (the second with its accent's second partial) and a held beat */
const TICKS = [
  { at: 0, f: 1047, dur: 60, gain: 0.05 },
  { at: 500, f: 784, dur: 70, gain: 0.09, f2: 1568, g2: 0.03 },
  { at: 1000, f: 784, dur: 70, gain: 0.09, f2: 1568, g2: 0.03 },
  { at: 1500, f: 784, dur: 50, gain: 0.04 }
];
const TONES = 6; /* four ticks, two of them with a second partial */
const peak = (g) => ((g && g.gain.events.find((e) => e[0] === 'ramp')) || [])[1];
const silenced = (w) => w.osc.every((n) => n.disconnects > 0 && n.outs.every((g) => g.disconnects > 0));
/* does a sound come to the output, straight or through what lies between them (a gain)? */
const joined = (n, out) => n === out || (n.outs || []).some((next) => joined(next, out));

(async () => {
  /* ---------- no Web Audio: no handle, and the clock says nothing ---------- */
  {
    const w = load({ noAudio: true });
    check('without Web Audio, tune() gives null (the screen keeps its lights going by its own clock)', w.S.tune(TICKS) === null);
    check('since() of no run is -1', w.S.since(null) === -1 && w.S.since(undefined) === -1 && w.S.since({ t0: 1, state: 'running' }) === -1);
    check('latency() without an output is 0', w.S.latency() === 0);
  }

  /* ---------- an output that runs: every tick scheduled at once, 50 ms ahead, with the voice off too ---------- */
  {
    const w = load({ clock: 2, outputLatency: 0.032 });
    w.S.synthetic(false); /* the grown-ups turned the synthetic voice off: the beat still sounds */
    const h = w.S.tune(TICKS);
    check('tune() gives a handle', h && typeof h.stop === 'function');
    check('an output that runs: the run is running at once', h.state === 'running', h.state);
    check('t0 is the audio clock 50 ms ahead', near(h.t0, 2.05), h.t0);
    check('every tick is scheduled at once (one oscillator and gain a tone, two with a second partial)', w.osc.length === TONES && w.gains.length === TONES, w.osc.length + ' oscillators, ' + w.gains.length + ' gains');
    check('nothing waits on a timer', !w.timers.length, w.timers.length + ' timers');
    const starts = w.osc.map((n) => Math.round(n.startAt * 1000) / 1000);
    check('each tone starts at t0 plus its time', JSON.stringify(starts) === JSON.stringify([2.05, 2.55, 2.55, 3.05, 3.05, 3.55]), starts.join(' '));
    const freqs = w.osc.map((n) => n.frequency.events[0] && n.frequency.events[0][1]);
    check('each tone has its pitch (the second partial its own)', JSON.stringify(freqs) === JSON.stringify([1047, 784, 1568, 784, 1568, 784]), freqs.join(' '));
    const peaks = w.gains.map(peak);
    check('each tone peaks at its gain (the second partial at g2)', JSON.stringify(peaks) === JSON.stringify([0.05, 0.09, 0.03, 0.09, 0.03, 0.04]), peaks.join(' '));
    check('each tone fades out by its end', w.gains.every((g, i) => { const e = g.gain.events.find((x) => x[0] === 'exp'); return e && e[1] <= 0.001 && e[2] <= w.osc[i].startAt + 0.071; }));
    check('each oscillator is stopped after its end', w.osc.every((n, i) => n.stops.length === 1 && n.stops[0] > n.startAt && n.stops[0] <= n.startAt + [0.06, 0.07, 0.07, 0.07, 0.07, 0.05][i] + 0.02), w.osc.map((n) => n.stops.join(',')).join(' '));
    check('oscillator to gain to the output', w.osc.every((n, i) => n.outs[0] === w.gains[i]) && w.gains.every((g) => g.outs[0] === w.ctx().destination));
    check('a run asks the phone for media playback, with the voice off and no clip loaded (the iPhone\'s silent switch)', w.nav.audioSession.type === 'playback', w.nav.audioSession.type);
    check('since() is -1 before t0', w.S.since(h) === -1, w.S.since(h));
    w.ctx().currentTime = 2.3;
    check('since() counts by the audio clock from t0', w.S.since(h) === 250, w.S.since(h));
    check('latency() is outputLatency in ms', near(w.S.latency(), 32), w.S.latency());
    /* a clip never stops a beat: play() halts the clip before it, halt() stops a clip, the voice switch stops its clip */
    check('play() of a word does not stop the run', w.S.play('w:mbyja') === false && h.state === 'running');
    w.S.halt();
    w.S.synthetic(true); w.S.synthetic(false);
    check('halt(), play() and the voice switch leave the run alone', h.state === 'running' && w.osc.every((n) => n.stops.length === 1 && !n.disconnects), w.osc.map((n) => n.stops.length + '/' + n.disconnects).join(' '));
    /* the tones end: each is disconnected, and the run says it ended; the clock still counts for its last lights */
    w.ctx().currentTime = 3.7;
    w.endAll();
    check('a tone that ends is disconnected, its gain too', silenced(w));
    check('the run ends once its last tone has', h.state === 'ended', h.state);
    check('since() still counts after the end (the last light)', w.S.since(h) === 1650, w.S.since(h));
    h.stop();
    check('stop() after the end keeps the run ended', h.state === 'ended', h.state);
    /* a later run lets the earlier go */
    const h2 = w.S.tune(TICKS.slice(0, 1));
    check('a second run runs', h2.state === 'running' && near(h2.t0, 3.75), h2.state + ' ' + h2.t0);
    check('since() of an earlier run is -1 once a later one has started', w.S.since(h) === -1, w.S.since(h));
    check('one output for both runs', w.contexts.length === 1, w.contexts.length);
  }

  /* ---------- a word that plays during a run, and the next one after it: the beat goes on; stop() ends both ---------- */
  {
    const w = load({ clip: true });
    const h = w.S.tune(TICKS);
    check('a clip can play during a run', w.S.play('w:mbyja') === true);
    await flush();
    const clip = w.clips[0] || { starts: 0, outs: [] }, out = w.ctx().destination;
    check('a clip that plays is started, and once', w.clips.length === 1 && clip.starts === 1, clip.starts + ' times');
    check('a clip that plays is heard: it has its sound in it', !!clip.buffer && clip.buffer === w.sounds[0],
      'no, ' + (clip.buffer ? 'another' : 'none'));
    check('a clip that plays is heard: it is joined to the output', joined(clip, out),
      clip.outs.length ? 'no, to something else' : 'no, to nothing');
    w.S.play('w:mbyja');
    await flush();
    check('a second clip stops the first (as before)', w.clips[0].stopped && w.clips.length === 2);
    w.S.halt();
    check('halt() stops the clip that plays', w.clips[1].stopped);
    check('a clip that plays, the next one and halt() leave the run alone', h.state === 'running' && w.osc.every((n) => n.stops.length === 1 && !n.disconnects), h.state);
    w.S.play('w:mbyja');
    await flush();
    w.S.stop();
    check('stop() ends the clip and the run', w.clips[2].stopped && h.state === 'stopped' && silenced(w), h.state);
  }

  /* ---------- a word on an output that sleeps, as it does until the first tap and after a call ---------- */
  {
    const w = load({ clip: true, state: 'suspended' });
    w.S.play('w:mbyja');
    check('a word wakes an output that sleeps', (w.ctx() || {}).resumes >= 1, 'it is left asleep, and nothing sounds');
    const { type } = w.nav.audioSession;
    check('a word asks the phone for media playback (the iPhone\'s silent switch)', type === 'playback', type);
  }

  /* ---------- the short sounds that are no voice: every tone of each comes out, the voice off too ---------- */
  ['right', 'wrong', 'pair', 'star'].forEach((kind) => {
    const w = load({});
    w.S.synthetic(false);
    check('the sound «' + kind + '» plays', w.S.beep(kind) === true && w.osc.length > 0, w.osc.length + ' tones');
    const out = w.ctx() && w.ctx().destination;
    check('the sound «' + kind + '» is heard: each of its tones is started, and joined to the output through its gain',
      w.osc.every((n) => n.startAt !== null && w.gains.includes(n.outs[0]) && joined(n, out)));
    const long = (n) => Math.round((n.stops[0] - n.startAt) * 1000);
    check('the sound «' + kind + '» can be heard: each of its tones is loud enough, and long enough',
      w.osc.every((n) => peak(n.outs[0]) >= 0.05 && long(n) >= 100),
      w.osc.map((n) => 'up to ' + (peak(n.outs[0]) || 0) + ' for ' + long(n) + ' ms').join(', '));
  });

  /* ---------- an output given up on (it went quiet) is replaced at the next tap, and its run ends with it ---------- */
  {
    const w = load({});
    const h = w.S.tune(TICKS);
    w.S.retire();
    const next = w.S.tune(TICKS.slice(0, 1));
    check('a run on an output given up on stops when the next tap replaces it', h.state === 'stopped' && w.osc.slice(0, TONES).every((n) => n.disconnects > 0), h.state);
    check('the next run plays on the new output', next.state === 'running' && w.contexts.length === 2 && w.contexts[0].state === 'closed', next.state + ' ' + w.contexts.length);
    check('since() of the run on the output given up on is -1', w.S.since(h) === -1, w.S.since(h));
  }

  /* ---------- a tick of gain 0 is silent: no tone is made for it; one with no gain is soft ---------- */
  {
    const w = load({});
    const h = w.S.tune([{ at: 0, f: 784, dur: 50, gain: 0 }, { at: 100, f: 784, dur: 50 }, { at: 200, f: 784, dur: 50, gain: 0.04, f2: 1568, g2: 0 }]);
    check('a tick of gain 0, and a second partial of gain 0, make no tone; a tick with no gain is soft', h.state === 'running' && w.osc.length === 2 && JSON.stringify(w.gains.map(peak)) === JSON.stringify([0.05, 0.04]), w.osc.length + ' ' + w.gains.map(peak).join(' '));
    const none = w.S.tune([{ at: 0, f: 784, dur: 50, gain: 0 }]);
    check('a run whose ticks are all silent ends at once', none.state === 'ended', none.state);
  }

  /* ---------- latency: outputLatency only ---------- */
  {
    const w = load({});
    w.S.tune(TICKS);
    check('no outputLatency: latency() is 0, not baseLatency', w.S.latency() === 0, w.S.latency());
    w.ctx().outputLatency = 0;
    check('outputLatency 0: latency() is 0', w.S.latency() === 0, w.S.latency());
    w.ctx().outputLatency = 0.25;
    check('outputLatency 0.25 s: latency() is 250', near(w.S.latency(), 250), w.S.latency());
  }

  /* ---------- the clock starts late: the output is woken, and the ticks wait for it ---------- */
  {
    let wake;
    const w = load({ state: 'suspended', clock: 1, resume: () => new Promise((ok) => { wake = ok; }) });
    const h = w.S.tune(TICKS);
    check('a suspended output is woken', w.ctx().resumes >= 1, w.ctx().resumes);
    check('while it wakes: starting, no t0, nothing scheduled', h.state === 'starting' && h.t0 === null && !w.osc.length, h.state + ' ' + h.t0 + ' ' + w.osc.length);
    check('since() is -1 while the output wakes', w.S.since(h) === -1);
    w.run(300);
    check('still starting after 300 ms', h.state === 'starting' && !w.osc.length, h.state);
    w.ctx().currentTime = 7;
    w.ctx().state = 'running';
    wake();
    await flush();
    check('once the output runs, the ticks are scheduled from its clock then, 50 ms ahead', h.state === 'running' && near(h.t0, 7.05) && w.osc.length === TONES && near(w.osc[0].startAt, 7.05), h.state + ' ' + h.t0);
    check('no timer is left waiting', !w.timers.length, w.timers.length);
  }
  {
    /* an output whose resume() never answers but that does start (an iPhone after a call): its state is watched */
    const w = load({ state: 'interrupted', clock: 4, resume: () => new Promise(() => {}) });
    const h = w.S.tune(TICKS);
    w.run(500);
    check('interrupted: still starting after 500 ms', h.state === 'starting', h.state);
    w.ctx().state = 'running';
    w.ctx().currentTime = 4.6;
    w.run(60);
    check('an output that starts without its resume() answering: the run is scheduled within 50 ms', h.state === 'running' && near(h.t0, 4.65), h.state + ' ' + h.t0);
  }

  /* ---------- an output that never starts: silent after 1.5 s, and nothing sounds late ---------- */
  {
    const w = load({ state: 'suspended', resume: () => new Promise(() => {}) });
    const h = w.S.tune(TICKS);
    w.run(1450);
    check('not started after 1.45 s: still starting', h.state === 'starting', h.state);
    w.run(100);
    check('not started within 1.5 s: silent (the screen keeps the lights going by its own clock)', h.state === 'silent' && !w.osc.length, h.state);
    check('since() of a silent run is -1', w.S.since(h) === -1);
    check('a silent run leaves no timer', !w.timers.length, w.timers.length);
    w.ctx().state = 'running';
    w.run(2000);
    await flush();
    check('an output that starts after the run went silent sounds none of its ticks', !w.osc.length && h.state === 'silent', w.osc.length);
    h.stop();
    check('stop() on a silent run', h.state === 'stopped', h.state);
  }
  {
    /* resume() that fails: the same */
    const w = load({ state: 'suspended', resume: () => Promise.reject(new Error('not allowed')) });
    const h = w.S.tune(TICKS);
    await flush();
    w.run(1600);
    check('a resume() that fails: silent after 1.5 s', h.state === 'silent' && !w.osc.length, h.state);
  }

  /* ---------- a clock that stands still (an iPhone that says it runs while nothing is heard) ---------- */
  {
    const w = load({ clock: 5 });
    const h = w.S.tune(TICKS);
    w.run(1000);
    check('a clock that stands still: since() stays -1 (the screen goes by its own clock)', w.S.since(h) === -1, w.S.since(h));
    w.ctx().currentTime = 5.25;
    check('once it moves, since() counts from t0', w.S.since(h) === 200, w.S.since(h));
  }

  /* ---------- the ways a run is stopped ---------- */
  {
    const w = load({});
    const h = w.S.tune(TICKS);
    h.stop();
    check('handle.stop(): stopped', h.state === 'stopped', h.state);
    check('handle.stop(): every tone stopped now and disconnected', w.osc.every((n) => n.stops.includes(0)) && silenced(w));
    check('since() of a stopped run is -1', w.S.since(h) === -1);
    let threw = null;
    try { h.stop(); } catch (e) { threw = e; }
    check('a second stop() does nothing', !threw && h.state === 'stopped', threw);
  }
  {
    const w = load({});
    const a = w.S.tune(TICKS), b = w.S.tune(TICKS);
    w.S.stop();
    check('stop() stops every run', a.state === 'stopped' && b.state === 'stopped' && silenced(w), a.state + ' ' + b.state);
  }
  {
    const w = load({});
    const h = w.S.tune(TICKS);
    w.hide();
    check('the page put aside stops the run', h.state === 'stopped' && silenced(w), h.state);
    check('and hands the output back', w.contexts[0].state === 'closed');
    check('since() after the page was put aside is -1', w.S.since(h) === -1);
    const hidden = w.S.tune(TICKS);
    check('a run asked for while the page is put aside is silent, and makes no output', hidden && hidden.state === 'silent' && w.contexts.length === 1, hidden && hidden.state);
    w.show();
    const again = w.S.tune(TICKS);
    check('back on the page, a run gets a new output', again.state === 'running' && w.contexts.length === 2, again.state + ' ' + w.contexts.length);
    check('since() of the run on the output handed back stays -1', w.S.since(h) === -1);
  }
  {
    /* stopped while its output wakes: nothing is scheduled when it starts */
    let wake;
    const w = load({ state: 'suspended', resume: () => new Promise((ok) => { wake = ok; }) });
    const h = w.S.tune(TICKS);
    h.stop();
    check('stopped while starting', h.state === 'stopped', h.state);
    w.ctx().state = 'running';
    wake();
    await flush();
    w.run(2000);
    check('a run stopped while its output woke schedules nothing once it runs', !w.osc.length && h.state === 'stopped' && !w.timers.length, w.osc.length + ' ' + h.state);
  }
  {
    /* the hidden page while the output still wakes */
    const w = load({ state: 'suspended', resume: () => new Promise(() => {}) });
    const h = w.S.tune(TICKS);
    w.hide();
    w.run(2000);
    check('the page put aside while the output wakes: stopped, no timer left', h.state === 'stopped' && !w.timers.length && !w.osc.length, h.state);
  }

  /* ---------- an older iPhone (no audio session): the silent <audio> plays along, inside the tap ---------- */
  {
    const w = load({ navigator: { platform: 'iPhone', maxTouchPoints: 5 } });
    w.S.synthetic(false);
    const h = w.S.tune(TICKS);
    check('an older iPhone: a run starts the silent <audio> at once (media playback), the voice off', w.plays >= 1 && h.state === 'running', w.plays);
  }

  console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no problems');
  process.exitCode = problems.length ? 1 : 0;
})().catch((e) => { console.error(e); process.exitCode = 1; });

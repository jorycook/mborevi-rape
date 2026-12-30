/* What a board does for a child who needs a hand, and what it waits for: node tests/test-help.js, from the project's
   root (about 20 seconds). No browser, no network; the boards run as tests/child.js plays them.

   The engine's parts, each on its own: C.unpointed (a tap no finger made: a screen reader's, a keyboard's), C.idle
   (help after 8 seconds without a touch, once more after as long again, then silence; a touch, a clip that plays and a
   page put aside start the wait anew; none for who reads the screen by ear), C.shown (after a tap no finger made, what
   plays by itself waits until the screen reader has said what the tap did) and C.told (the status line).
   Then every game of every night, on every track, with the voice, without it, with no clips and with the grade's voice
   file failed:
   - a child who opens it and touches nothing gets the question again after 8 seconds, and something bounces: the
     speaker, or what there is to touch (at once where nothing can be heard); once more after 16; then no more. Nothing
     bounces for a child who taps, for a screen reader, or on the board on its own; and nothing after the board closed;
   - a story or a recipe with a card in its place, left alone: that card is said again, and «Ha upéi?» (and then?) is
     what is asked, no longer what comes first;
   - a new word (Meet) and a page of a story are heard to their end before «Upéi» turns to the next: a tap while they
     play waits, a tap before they have begun begins them; with nothing to hear it turns at once;
   - a speaking game shows its microphone before it goes on: the first «Upéi» on the child's own line bounces it, draws
     a ring round it that stays, and tells a screen reader what is missing; the second goes on (not the second tap of a
     double tap), and one after the microphone was used goes on at once; a hidden word asks for it at every tap;
     «Ndeháma!» (your turn) is said the first time the microphone bounces in a game of lines, and never again in it (in
     the song, in the round where the turns have swapped); a double tap on the microphone is one tap, with nothing
     praised yet; and the end card says «practicaste» only to a child who used it (also to one who goes on with «Upéi»
     while it still listens, not to one who only touched it).
   All of it also when the phone's clock is put back meanwhile. */
const { C, S, CLIP, open, pass, run, hand, reader, said, ended, hush, page, tell, now, clock, E, TRACKS, steps, games } = require('./child.js');
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const same = (where, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad(where, 'is ' + JSON.stringify(a) + ', not ' + JSON.stringify(b)); };
const list = (xs) => xs.join(', ') || 'nothing';

/* ---------- the engine's parts ---------- */
[
  ['a finger', { type: 'click', detail: 1, pointerType: 'touch' }, false],
  ['a mouse', { type: 'click', detail: 1, pointerType: 'mouse', buttons: 0 }, false],
  ['a second tap of two', { type: 'click', detail: 2, pointerType: 'touch' }, false],
  ['the Enter key, a switch, a voice', { type: 'click', detail: 0, pointerType: '' }, true],
  ['a click made by a script', { type: 'click', detail: 0 }, true],
  ['TalkBack: a mouse whose button is still down as it clicks', { type: 'click', detail: 1, pointerType: 'mouse', buttons: 1 }, true],
  ['a mouse going down', { type: 'pointerdown', detail: 1, pointerType: 'mouse', buttons: 1 }, false],
  ['a screen reader through Firefox', { type: 'click', detail: 1, mozInputSource: 0, isTrusted: true }, true],
  ['nothing', null, false]
].forEach(([who, e, is]) => same('C.unpointed, ' + who, C.unpointed(e), is));

const HOUR = 36e5;
/* a board that is nothing but its timers */
const bare = (alone) => ({ props: alone ? {} : { act: {}, app: {} }, state: {}, drawn: 0, setState() { this.drawn++; } });
{
  const calls = [];
  const start = now();
  const idle = (b, id) => C.idle(b, id, (n) => calls.push([id, n, Math.round((now() - start) / 100) / 10]));
  hand(0);
  let b = bare();
  idle(b, 'a'); run(7900); same('C.idle, after 7.9 s', calls.length, 0);
  run(200); same('C.idle, after 8 s', calls, [['a', 1, 8]]);
  idle(b, 'a'); run(8000); same('C.idle, drawn again and again', calls, [['a', 1, 8], ['a', 2, 16]]);
  run(60000); same('C.idle, a minute later', calls.length, 2);
  calls.length = 0; idle(b, 'b'); run(5000); hand(0); run(5000); same('C.idle, 5 s after a touch', calls.length, 0);
  run(3300); same('C.idle, 8 s after a touch', calls.map((x) => x[1]), [1]);
  calls.length = 0; idle(b, 'c'); run(4000); idle(b, 'd'); run(5000); same('C.idle, a new question 5 s old', calls, []);
  run(3200); same('C.idle, the new question only', calls.map((x) => x[0]), ['d']);
  calls.length = 0; idle(b, 'e'); run(1000); idle(b, ''); run(30000); same('C.idle, no question any more', calls, []);
  calls.length = 0; idle(b, 'f'); run(7000); S.play('w:x'); run(CLIP + 7000); same('C.idle, 7 s after a clip', calls, []);
  run(1400); same('C.idle, 8 s after a clip', calls.length, 1);
  calls.length = 0; idle(b, 'g'); run(3000); page.put('hidden'); run(60000); page.put('visible'); run(7000); same('C.idle, a page put aside for a minute', calls, []);
  run(1200); same('C.idle, 8 s after it is back', calls.length, 1);
  calls.length = 0; idle(b, 'h'); reader(100); run(60000); same('C.idle, a screen reader', calls, []);
  hand(0); calls.length = 0; b = bare(true); idle(b, 'i'); run(60000); same('C.idle, a board on its own', calls, []);
  b = bare(); idle(b, 'j'); run(1000); b.gone = true; run(60000); same('C.idle, a board that is closed', calls, []);
  b = bare(); idle(b, 'k'); run(3000); clock(-HOUR); run(14000); same('C.idle, the clock put back an hour: within 16 s', calls.length, 1); clock(HOUR);
}
{
  /* what plays by itself, after a tap: at once after a finger's, 1.5 s later after one no finger made (once: not at
     every wait), not at all once the board is closed */
  let at = null;
  const shown = (b) => { at = null; const t = now(), fn = () => { at = now() - t; }; C.shown(b, fn); return fn; };
  hand(0); shown(bare()); same('C.shown after a finger\'s tap', at, 0);
  reader(0); let b = bare(); const fn = shown(b); same('C.shown after a screen reader\'s tap', at, null);
  run(1400); same('C.shown, 1.4 s after it', at, null); run(200); same('C.shown, 1.6 s after it', at, 1500);
  at = null; C.shown(b, fn); if (at === null) bad('C.shown', 'waits twice for the same word');
  b = bare(); shown(b); b.gone = true; run(9000); same('C.shown, a board that is closed', at, null);
  /* two of them within that time (a card's word, and the word of the card after it): each comes, once */
  reader(0); b = bare();
  const came = [], start = now(), one = () => came.push(['one', now() - start]), two = () => came.push(['two', now() - start]);
  C.shown(b, one); run(900); C.shown(b, two); run(9000);
  same('C.shown, twice within 0.9 s', came, [['one', 1500], ['two', 2400]]);
  hand(0);
}
{
  const b = bare();
  const told = (o, x) => C.told(x || b, o);
  same('C.told, as the board opens', told({ at: 0, of: 5, more: 'el gato' }), '');
  run(500); if (!b.drawn) bad('C.told', 'the first question\'s line does not come by itself');
  same('C.told, the first question', told({ at: 0, of: 5, more: 'el gato' }), 'el gato');
  same('C.told, the third question', told({ at: 2, of: 5, more: 'el gato' }), '3 de 5. el gato');
  same('C.told, a question with nothing to add', told({ at: 1, of: 5 }), '2 de 5.');
  same('C.told, a miss', told({ at: 1, of: 5, misses: 1, why: 'Eso es el gato.' }), 'Eso es el gato. Probá otra vez.');
  same('C.told, a miss with the right answer glowing', told({ at: 1, of: 5, misses: 3, why: 'Eso es el gato.', glows: true }), 'Eso es el gato. Probá otra vez: la respuesta brilla.');
  const two = [1, 2, 3].map((k) => told({ misses: k }));
  if (two[0] === two[1] || two[1] === two[2]) bad('C.told', 'two misses running say the same words, which would not be read again: ' + JSON.stringify(two));
  same('C.told, the answer', told({ at: 1, of: 5, misses: 2, right: 'El gato: mbarakaja' }), 'El gato: mbarakaja');
  same('C.told, a board on its own', told({ at: 2, of: 5, more: 'el gato' }, bare(true)), '');
  clock(-HOUR); same('C.told, the clock put back an hour', told({ at: 2, of: 5, more: 'el gato' }), '3 de 5. el gato'); clock(HOUR);
}

/* ---------- every game of every night, left alone ---------- */
const moving = (v) => {
  const out = {};
  const walk = (x, at, d) => {
    if (typeof x === 'string') { if (/tp-nudge-[ab] /.test(x)) out[at] = /tp-nudge-[ab]/.exec(x)[0]; }
    else if (x && typeof x === 'object' && d < 5) Object.keys(x).forEach((k) => walk(x[k], at + (/^\d+$/.test(k) ? '' : '.' + k), d + 1));
  };
  walk(v, '', 0);
  return Object.keys(out).sort();
};
const MODES = [{ tag: '', o: {} }, { tag: ', voice off', o: { voice: false } }, { tag: ', no clips', o: { clips: false } }, { tag: ', voice file failed', o: { lost: true } }];
/* what there is to touch, by game: it bounces at the second help, and at the first where nothing can be heard (or
   where the question is read, not heard); a game with nothing to answer (a page, a word, a line heard) bounces «Upéi» */
const TOUCH = { pick: '.options', read: '.options', place: '.options', rhyme: '.options', use: '.options', wh: '.options', make: '.options', check: '.options', catch: '.stars', yesno: '.answers', pairs: '.cards', order: '.cards', steps: '.cards', build: '.keys', sentence: '.keys', letters: '.keys', house: '.rooms', jars: '.jars', day: '.times', stars: '.stars', why: '.whys', who: '.options', riddle: '.options', verse: '.options' };
/* (the fireflies' picture is its own speaker) */
const SPEAKER = ['.earAnim', '.ear.anim', '.speaker.anim', '.card.anim'];
/* the games that show their microphone by themselves, once the model has been heard */
const SHOWS = /^(say|song|twister)$/;
let left = 0;
const screenOf = (g) => (g === 'check' ? 'Check' : C.GAMES[g].screen);
const each = (fn) => steps().forEach((s) => TRACKS.forEach((t) => MODES.forEach((m) => (s.kind === 'night' ? games(s, t, m.o.clips === false) : ['check']).forEach((g) => {
  fn(s, t, m, g, s.id + ' ' + t + ' ' + g + m.tag, Object.assign({ game: g === 'check' ? null : g }, m.o));
}))));
each((s, t, m, g, where, o) => {
  hand(0);
  const opened = now();
  let b = open(screenOf(g), s, t, o);
  let v = pass(b, 300), was = b.c.state;
  /* a night with nothing to hear, for a child who does not read yet: over as it opens */
  if (v.finished && m.o.clips === false) { b.close(); return; }
  /* 100 ms at a time: what it says before the help comes (0) and from each help on (1, 2), and what bounces with it */
  const says = [[], [], []], bounces = [[], [], []];
  let n = 0, quiet = opened;
  for (let k = 0; k < 400 && n < 2; k++) {
    if (S.at() >= 0 && S.over() < 0) quiet = now();
    hush(); run(100);
    if (b.c.state !== was) { v = b.draw(); was = b.c.state; }
    if ((b.c.state.help || 0) > n) {
      n = b.c.state.help;
      const ms = now() - quiet;
      if (ms < 7900 || ms > 8700) bad(where, 'the help comes ' + ms + ' ms after the last sound, not 8 seconds');
      bounces[n] = moving(v); quiet = now();
    } else if (!n && moving(v).length && !SHOWS.test(g)) { bad(where, 'something bounces before the help comes: ' + list(moving(v))); break; }
    says[n] = says[n].concat(said);
  }
  if (n < 2) { bad(where, n ? 'no second help' : 'no help after 8 seconds without a touch'); b.close(); return; }
  if (!bounces[1].length || !bounces[2].length) bad(where, 'nothing bounces with the help');
  if (TOUCH[g]) {
    const touch = (xs) => xs.some((k) => k.indexOf(TOUCH[g]) === 0);
    if (!touch(bounces[2])) bad(where, 'what there is to touch does not bounce at the second help: ' + list(bounces[2]));
    if (m.tag && !touch(bounces[1])) bad(where, 'nothing can be heard, and what there is to touch does not bounce at the first help: ' + list(bounces[1]));
    /* the question again, and the speaker it can be heard from; the cards of Pairs, and a word to read, have none */
    if (says[0].length && !(says[1].length && says[2].length)) bad(where, 'the question is not asked again (' + list(says[0]) + ', then ' + list(says[1]) + ', then ' + list(says[2]) + ')');
    if (says[0].length && !/^(order|steps)$/.test(g) && !bounces[1].some((k) => SPEAKER.indexOf(k) >= 0)) bad(where, 'the speaker does not bounce: ' + list(bounces[1]));
  }
  pass(b, 5000); hush(); pass(b, 40000);
  if (b.c.state.help !== 2 || said.length) bad(where, 'the help goes on after the second time (' + list(said) + ')');
  b.close(); hush(); run(60000);
  if (said.length) bad(where, 'the closed board speaks: ' + list(said));
  left++;
  if (m.tag) return;
  /* a child who keeps touching the screen is not helped, nor is whoever reads it by ear, nor the board on its own */
  hand(0); b = open(screenOf(g), s, t, o);
  for (let k = 0; k < 5; k++) { pass(b, 5000); hand(0); }
  if (b.c.state.help) bad(where, 'helps a child who touched the screen 5 seconds ago');
  b.close();
  b = open(screenOf(g), s, t, o); reader(0); pass(b, 30000);
  if (b.c.state.help) bad(where, 'helps, bouncing and speaking over a screen reader');
  b.close(); hand(0);
  b = open(screenOf(g), s, t, Object.assign({ alone: true }, o)); hush(); pass(b, 30000);
  if (b.c.state.help || said.length) bad(where, 'the board on its own helps, or speaks: ' + list(said));
  b.close();
});

/* ---------- a story or a recipe half put together: what comes after the last card is what is asked ---------- */
let halves = 0;
each((s, t, m, g, where, o) => {
  if (!/^(order|steps)$/.test(g)) return;
  hand(0);
  const b = open('Order', s, t, o), P = b.c.plan(), [first, last] = P.rounds[0];
  let v = pass(b, 3000);
  if (v.line.gn !== (g === 'steps' ? C.VOICE.steps : C.VOICE.first)) bad(where, 'no card in its place yet, and he asks «' + v.line.gn + '»');
  /* two cards in their places: of the two, the last one is what is said again */
  hand(0); v.cards[P.decks[0].indexOf(first)].pick();
  v = pass(b, 5000); hand(0); v.cards[P.decks[0].indexOf(last)].pick();
  /* 100 ms at a time until the help comes: its page is said again (where it can be), never «what is first?» */
  let line = null, late = null;
  for (let k = 0; k < 200 && !late; k++) {
    hush(); v = pass(b, 100);
    if (b.c.state.help) late = list(said); else line = v.line;
  }
  if (line.gn !== 'Ha upéi?' || line.es !== '¿Y después?') bad(where, 'with two cards in their places he asks «' + line.gn + '»');
  if (late !== (m.tag ? 'nothing' : P.pages[last].key)) bad(where, 'with two cards in their places the help says ' + late);
  if (m.tag && v.line.gn !== 'Ha upéi?') bad(where, 'nothing can be heard, and the help writes «' + v.line.gn + '» where «Ha upéi?» was');
  halves++;
  b.close();
});

/* ---------- a word and a page are heard before «Upéi» turns ---------- */
let words = 0, pages = 0;
each((s, t, m, g, where, o) => {
  if (g !== 'meet' && g !== 'story') return;
  const audible = !m.tag;
  hand(0);
  const b = open(screenOf(g), s, t, o);
  const at = () => (g === 'meet' ? b.c.state.i : b.c.state.p) || 0;
  const tap = (v) => { hand(0); (g === 'meet' ? v.next : v.forward)(E); return b.draw(); };
  const off = (v) => (g === 'meet' ? v.nextOff : v.waits) === 'true';
  let v = b.draw();
  for (let k = 0; k < 40 && !v.finished; k++) {
    const was = at();
    if (audible) {
      /* tapped before the word has begun (it does 450 ms after its card came, and a tap within 400 ms of the last one is
         the same tap): it begins; a tap while it plays waits */
      if (!off(v)) { bad(where, 'the ' + (was + 1) + 'th does not wait to be heard'); break; }
      if (said.length) { bad(where, 'the ' + (was + 1) + 'th begins as its card comes, over the tap'); break; }
      hand(420); (g === 'meet' ? v.next : v.forward)(E);
      if (at() !== was) { bad(where, 'a tap at once turns past the ' + (was + 1) + 'th, which nobody heard'); break; }
      if (!said.length) { bad(where, 'a tap before the ' + (was + 1) + 'th has begun does not begin it'); break; }
      v = pass(b, 100); v = tap(v); v = pass(b, 200);
      if (at() !== was) { bad(where, 'a tap while the ' + (was + 1) + 'th plays turns past it'); break; }
      for (let w = 0; w < 120 && off(v); w++) v = pass(b, 200);
      if (off(v)) { bad(where, 'the ' + (was + 1) + 'th never lets the child go on'); break; }
    } else {
      v = pass(b, 700);
      if (off(v)) { bad(where, 'the ' + (was + 1) + 'th waits for something nobody can hear'); break; }
    }
    hush(); v = pass(b, 300); v = tap(v);
    if (!v.finished && at() === was) { bad(where, 'a tap does not turn past the ' + (was + 1) + 'th once heard'); break; }
    if (g === 'meet') words++; else pages++;
  }
  if (!v.finished) bad(where, 'is not told to its end');
  /* a page read before turns at once, there and back */
  b.close();
  if (g === 'story' && audible) {
    hand(0);
    const c = open('Story', s, t, o);
    let w = c.draw();
    const go = (fn) => { hand(0); fn(E); return pass(c, 500); };
    for (let k = 0; k < 60 && w.waits === 'true'; k++) w = pass(c, 200);
    w = go(w.forward);
    for (let k = 0; k < 60 && w.waits === 'true'; k++) w = pass(c, 200);
    w = go(w.prev);
    if (c.c.state.p !== 0) bad(where, 'the way back is not free');
    if (w.waits === 'true') bad(where, 'a page read before waits to be read again');
    c.close();
  }
});

/* ---------- the speaking games show their microphone ---------- */
let lines = 0, rounds = 0, blanks = 0;
each((s, t, m, g, where, o) => {
  if (!SHOWS.test(g)) return;
  const beat = g !== 'say';
  const LEAVES = { 'goes on while it listens': 1200, 'touches it, and goes on at once': 300 };
  ['walks by', 'speaks', 'is shown it, and speaks'].concat(beat ? [] : Object.keys(LEAVES)).forEach((child) => {
    const it = where + ', a child who ' + child;
    hand(0);
    const b = open('Say', s, t, o);
    const at = () => (beat ? b.c.state.r : b.c.state.i);
    const micAnim = (v) => (beat ? v.beat.micAnim : v.mic.anim);
    /* the ring round the microphone, and what a screen reader is told with it (more: that «Upéi» can go on) */
    const missing = (v, more) => (beat ? v.beat : v.mic).asked && v.announce.trim() === 'Falta decirlo: tocá el micrófono' + (more ? ', o «Upéi» otra vez para seguir.' : '.');
    const ring = (v) => (beat ? v.beat : v.mic).asked || /Falta/.test(v.announce);
    let v = pass(b, 600), used = false, ok = true;
    const go = () => { hand(0); v.forward(E); v = pass(b, 500); };
    const wait = (until, s2) => { for (let w = 0; w < (s2 || 60) * 5 && !until(); w++) v = pass(b, 200); return until(); };
    const stuck = (what) => { bad(it, what + ', at ' + (at() + 1)); ok = false; };
    for (let k = 0; k < 12 && ok && !v.finished; k++) {
      const was = at(), on = () => !v.finished && at() === was;
      const mine = beat || v.item.mine;
      const blank = !beat && v.cloze.on && v.cloze.vis === 'hidden';
      if (!blank && !wait(() => v.fwdOff === 'false')) { stuck('«Upéi» never works'); break; }
      if (!mine) { go(); if (on()) stuck('somebody else\'s line does not let the child go on'); }
      else if (child !== 'walks by') {
        if (child === 'is shown it, and speaks') { go(); if (!on() || !missing(v, !blank)) { stuck('the first «Upéi» does not say what is missing: «' + v.announce + '»'); break; } }
        const leaves = blank ? 0 : LEAVES[child] || 0;
        if (leaves !== 300) used = true;
        hand(0); (beat ? v.beat.tap : v.mic.tap)(E); v = b.draw();
        if (ring(v)) stuck('the microphone used, its ring stays, or «' + v.announce + '»');
        if (leaves) { v = pass(b, leaves); go(); if (on()) stuck('«Upéi» does not go on while the microphone listens'); lines++; continue; }
        if (beat) {
          /* the round to its star: the child's next greeting waits for a tap, and has a second at least to be said in */
          const star = () => {
            if (b.c.state.phase === 'wait') {
              pass(b, 450); hand(0); v.beat.tap(E); v = pass(b, 200);
              if (b.c.state.phase === 'mine') { hand(0); v.beat.tap(E); v = b.draw(); if (b.c.state.phase !== 'mine') stuck('a double tap on the microphone ends the child\'s greeting'); }
            }
            return !!b.c.state.stars[was] && b.c.state.phase === 'idle';
          };
          if (!wait(star, 120)) { stuck('the round does not end'); break; }
        } else {
          hush(); v = pass(b, 200); hand(0); v.mic.tap(E); v = pass(b, 200);
          if (b.c.state.step !== 'listening' || said.length) { stuck('a double tap on the microphone ends it, saying ' + list(said)); break; }
          if (!wait(() => b.c.state.step === 'heard' || (blank && v.cloze.vis === 'visible'))) { stuck('the microphone does not end'); break; }
          /* a child who meant to end it taps as it ends by itself */
          hand(0); v.mic.tap(E); v = pass(b, 100);
          if (b.c.state.step === 'listening') { stuck('a tap as the microphone ends has it listen again'); break; }
        }
        if (!wait(() => v.fwdOff === 'false')) { stuck('«Upéi» does not work once the microphone was used'); break; }
        go(); if (on()) stuck('the first «Upéi» after the microphone was used does not go on');
      } else {
        const before = micAnim(v);
        hand(0); v.forward(E); v = pass(b, 200);
        if (!on()) { stuck('the first «Upéi» goes on without showing the microphone'); break; }
        if (!missing(v, !blank)) stuck('the first «Upéi» does not say what is missing: «' + v.announce + '»');
        hand(0); v.forward(E); v = pass(b, 500);
        if (!on()) { stuck('the second tap of a double tap on «Upéi» goes on'); break; }
        if (!/tp-nudge/.test(micAnim(v)) || micAnim(v) === before) stuck('the first «Upéi» does not make the microphone bounce (' + before + ', ' + micAnim(v) + ')');
        if (blank) {
          blanks++;
          for (let x = 0; x < 2 && ok; x++) {
            const a = micAnim(v); go();
            if (!on()) stuck('«Upéi» goes past a hidden word nobody has said');
            else if (micAnim(v) === a) stuck('the microphone does not bounce again at a tap on a hidden word');
          }
          if (!ok) break;
          hand(0); v.listen(E); v = b.draw();
          if (!wait(() => v.fwdOff === 'false')) { stuck('the hidden word, heard, does not let the child go on'); break; }
        }
        go(); if (on()) stuck('the second «Upéi» does not go on');
      }
      if (beat) rounds++; else if (mine) lines++;
    }
    if (ok && !v.finished) bad(it, 'does not end');
    if (ok && child === 'walks by') {
      const turns = said.filter((k) => k === 'u:' + C.fold(C.VOICE.turn)).length, want = g === 'twister' || m.o.voice === false || m.o.clips === false ? 0 : 1;
      if (turns !== want) bad(it, '«' + C.VOICE.turn + '» is said ' + turns + ' times, not ' + (want ? 'once' : 'at all'));
    }
    if (ok && v.finished) {
      if (/[Pp]racticaste|[Dd]ijiste|[Hh]iciste/.test(v.endLine) !== used) bad(it, 'the end card says «' + v.endLine + '»');
      if (!used && m.o.voice === false && /[Ee]scuchaste/.test(v.endLine)) bad(it, 'the end card says that a child with the voice off listened: «' + v.endLine + '»');
    }
    b.close();
  });
});

console.log(left + ' games left alone, and ' + halves + ' stories and recipes half put together; ' + words + ' words and ' + pages + ' pages heard before they turn; ' + lines + ' lines (' + blanks + ' with a hidden word) and ' + rounds + ' rounds with their microphone');
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('no problems');

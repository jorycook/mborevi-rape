/* The yes-or-no game (Ehendu porã): its two answers, «Héẽ» and «Nahániri», are heard, each as it is tapped, by a child
   who does not read yet. On every night that has the game, on every track, a whole game over several plays (salts), on
   the sound of tests/child.js, whose every clip lasts 600 ms:
   - The answer's word comes at once, and what Mborevi'i says of it comes after it, never over it: «Iporãite!» for a
     right name; the picture's own word where he is caught at a wrong one; after a miss «Eha'ã jey», and then his word
     again. The next round's word waits for all of it.
   - A child who mends a miss while its word is still being said is not told «Eha'ã jey» after the right one.
   - The word asked for again (the speaker) before he has said what he says of the answer: it is not cut by it.
   - Where the word may come to be written (the voice off, its file failed, or still on its way as the game opens) the
     board asks for the height at which his bubble lies on neither answer, from its first moment on: the page reads it
     as the screen opens. With the voice there it is shorter, and drawn larger.
   - With the voice off nothing is said, and nothing is waited for. Beside a sound file with no clip of the two words (a
     phone whose copy mixes two versions of the app), or an engine that does not know them, the game goes as before them.
   Usage: node tests/test-yesno.js */
const { C, S, CLIP, TRACKS, open, run, hand, said, steps, now } = require('./child.js');
const problems = [];
const bad = (where, what) => { if (problems.length < 100) problems.push(where + ': ' + what); };
const W = (w) => 'w:' + C.fold(w.gn), U = (line) => 'u:' + C.fold(line);
const YES = U(C.VOICE.yes), NO = U(C.VOICE.no), GOOD = U(C.VOICE.good), AGAIN = U(C.VOICE.again), STAR = U(C.VOICE.star);
if (YES !== 'u:héẽ' || NO !== 'u:nahániri') bad('the voice', 'the two answers are ' + YES + ' and ' + NO);

/* what is said in the next ms, each with how long after now it begins; the board drawn again after each change */
const hear = (b, ms) => {
  const from = now(), list = [];
  let n = said.length, was = b.c.state;
  const look = () => { while (n < said.length) list.push([said[n++], now() - from]); };
  for (let t = 0; t < ms; t += 50) { run(50); if (b.c.state !== was) { b.draw(); was = b.c.state; } look(); }
  return list;
};
/* a tap on an answer (0 «Héẽ», 1 «Nahániri»), and what is said in the ms after it */
const tap = (b, k, ms) => {
  hand(0);
  const n = said.length;
  b.draw().answers[k].pick();
  const at = said.slice(n).map((key) => [key, 0]);
  b.draw();
  return at.concat(hear(b, ms));
};
const told = (list) => list.map(([k, t]) => k.slice(2) + ' (' + t + ')').join(', ') || 'nothing';
/* the first of what is said is as wanted, each after the one before it has ended */
const same = (where, what, list, want) => {
  const got = list.slice(0, want.length);
  if (got.length < want.length || got.some(([k], i) => k !== want[i])) bad(where, what + ', it says ' + told(list) + ', not ' + want.map((k) => k.slice(2)).join(', '));
  else if (got.some(([, t], i) => i && t - got[i - 1][1] < CLIP)) bad(where, what + ', one line is said over another: ' + told(list));
};

let games = 0, taps = 0;
const has = S.has;
const nights = steps().filter((s) => s.kind === 'night');
for (const track of TRACKS) for (const s of nights) {
  if (C.gamesFor(s, track).indexOf('yesno') < 0) continue;
  for (const salt of ['', 'a', 'b', 'c']) {
    const where = s.id + ' ' + track + (salt ? ' ' + salt : '');
    const b = open('YesNo', s, track, { game: 'yesno', salt }), plan = b.c.plan();
    games++;
    same(where, 'the game opens', hear(b, 1500), [W(plan[0].said)]);
    plan.forEach((q, r) => {
      const at = where + ' round ' + (r + 1), k = q.right ? 0 : 1, own = [YES, NO];
      if (b.c.state.r !== r) { bad(at, 'the board is on round ' + (b.c.state.r + 1)); return; }
      /* one round in two is missed first */
      if ((r + salt.length) % 2) {
        same(at, 'a miss', tap(b, 1 - k, 3000), [own[1 - k], AGAIN, W(q.said)]);
        taps++;
      }
      /* the right answer, and then the next round's word, or the star */
      const next = plan[r + 1] ? W(plan[r + 1].said) : STAR;
      same(at, 'right', tap(b, k, 3400), q.right ? [YES, GOOD, next] : [NO, W(q.word), next]);
      taps++;
    });
    if (!b.c.state.finished) bad(where, 'the game does not end');
    b.close();

    /* a miss mended at once: no «Eha'ã jey» any more */
    const m = open('YesNo', s, track, { game: 'yesno', salt }), first = m.c.plan()[0], yes = first.right ? 0 : 1;
    hear(m, 1500);
    const quick = tap(m, 1 - yes, 250).concat(tap(m, yes, 2600));
    if (quick.some(([key]) => key === AGAIN)) bad(where, 'a miss mended at once is still told «' + C.VOICE.again + '»: ' + told(quick));
    m.close();
    /* the word asked for again while the answer's word is still being said */
    const g = open('YesNo', s, track, { game: 'yesno', salt });
    hear(g, 1500);
    tap(g, 1 - yes, 250); g.draw().listen(); g.draw();
    const over = hear(g, 1000);
    if (over.some(([key]) => key === AGAIN)) bad(where, 'the word asked for again is cut by «' + C.VOICE.again + '»: ' + told(over));
    g.close();

    /* the room his bubble takes, asked for as the game opens */
    [[{}, 720], [{ voice: false }, 810], [{ lost: true }, 810], [{ late: true }, 810]].forEach(([how, need]) => {
      const w = open('YesNo', s, track, Object.assign({ game: 'yesno', salt }, how)), as = Object.keys(how)[0] || 'the voice there', asked = w.draw().need;
      let written = false;
      for (let t = 0; t < 12000 && !written; t += 250) { run(250); written = w.draw().bubble.on; }
      if (asked !== need) bad(where, as + ': the game opens in ' + asked + ' px, not ' + need);
      if (written !== (need === 810)) bad(where, as + ': the word is ' + (written ? '' : 'not ') + 'written in his bubble');
      w.close();
    });

    /* the voice off: silent, and the next round as soon as before */
    const off = open('YesNo', s, track, { game: 'yesno', salt, voice: false });
    hear(off, 1500);
    const silent = tap(off, yes, 1250);
    if (said.length || silent.length) bad(where, 'with the voice off it says ' + told(silent));
    if (off.c.state.r !== 1) bad(where, 'with the voice off the next round is not there 1.25 s after the right answer');
    off.close();

    /* no clip of the two words, or an engine without them: as before them */
    for (const lack of ['clip', 'line']) {
      const old = open('YesNo', s, track, { game: 'yesno', salt }), VOICE = C.VOICE;
      if (lack === 'clip') S.has = (key) => key !== YES && key !== NO && has(key);
      else { C.VOICE = Object.assign({}, VOICE); delete C.VOICE.yes; delete C.VOICE.no; }
      hear(old, 1500);
      const list = tap(old, 1 - yes, 2000), after = tap(old, yes, 1000);
      if (list.length < 2 || list[0][0] !== AGAIN || list[0][1] || list[1][0] !== W(first.said) || list[1][1] > 1450) bad(where, 'with no ' + lack + ' of the answers, a miss: ' + told(list));
      if (!after.length || after[0][0] !== (first.right ? GOOD : W(first.word)) || after[0][1] > 450) bad(where, 'with no ' + lack + ' of the answers, right: ' + told(after));
      S.has = has; C.VOICE = VOICE;
      old.close();
    }
  }
}
if (games < 80) bad('the test', 'only ' + games + ' games played');

console.log('The yes-or-no game: ' + games + ' games on every night that has it, ' + taps + ' answers, each heard as it is tapped and before what is said of it');
if (problems.length) { console.log(problems.length + ' problems:\n' + problems.join('\n')); process.exit(1); }
console.log('no problems');

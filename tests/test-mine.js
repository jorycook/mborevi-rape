/* 3.º grado's game of the child's own riddle (Mine, unit 6): the lessons' rules, and the game as a child plays it from
   its first drawing to «Jaha!», on every track, over many plays (salts), each of the thirty pairs of animals one can
   hide, and by children of every habit: who gives the vaguest sentence each time, or tries a false one first, who says
   yes to everything, who does not wait. With the voice on, off, with no clip at all and with the grade's voice file
   failed (Mborevi'i's own lines are in another).
   - The lessons (tpCourse.mineOf: six animals, and sentences that are true of some and false of others): what they say
     of each is so (SO, below), whoever is told a false one has a true one of the same matter to answer with, and no two
     animals have the same true ones.
   - Who hides: six pictures, one tap, and it runs behind the bush, in sight there, before he wakes; whoever hid before
     only hops. Until it comes out nothing said, written or told to a screen reader names it, but for his last question.
   - What do you tell him: the sentences are written, and said one after another, each lit as it is said; no clue twice,
     and the first is never a part named alone. A sign comes, crossed out where the sentence says «not», then the
     Spanish: by a first evening's hearing, by touches, by a false one given, by waiting; where nothing can be heard the
     sign is there from the start. A false one is no miss: the animal says what is true of it, and it is struck through.
     A true one is said, and is his from then on.
   - His cloud: at every moment whoever the clues still fit and he has not named, as a screen reader is told too; so he
     is never told anything false. Whoever has left it does not come in again.
   - Is it…?: somebody still in his cloud, whom he has not named, and never the right one while there is another; so he
     is wrong once at least, or gives up: after his last clue, and now and then after the one before it. Whatever is answered the game goes
     on.
   - The paper: the clues, all true, and with what the animal adds of itself exactly one of the six they fit; read aloud
     whole, each line lit; the answer under a flap, which no voice and no screen reader tells before it is lifted.
   - The end: the star is kept as the card comes up, once, with its own line and little sound, and the card goes on
     saying what it came with; both riddles are there to be told, each answer under its flap again; «Jaha!» leaves, but
     not by the second tap of a double one. Back goes to tonight's games, and keeps the star from the second paper on.
   - A child who touches nothing is helped twice and no more; a screen reader waits for its own words; a finger that
     goes on tapping gives no clue, a slip can be mended at once; a voice that comes late is waited for a little, and
     nothing is cut; the page put aside, an older engine, the board on its own.
   - The deals: whichever true sentence is given of all there are to choose from, the riddle comes to its paper, with at
     most four clues. A play takes two minutes at most, for a child who listens to all of it.
   - What a child gets who hears nothing and gives by a habit (the first, the shortest, those that say «not», one that
     was not there before …): no more true ones than by chance, or hardly.
   Usage: node tests/test-mine.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const { C, S, open, run, hand, reader, said, ended, kept, beeps, cuts, page, lasts, now, comes, E, TRACKS, steps, games } = require('./child.js');
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const list = (xs) => xs.join(', ') || 'nothing';
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const looks = (pic) => JSON.stringify([pic.f0, pic.f1, pic.f2, pic.ink, pic.line]);
const V = C.VOICE, own = (gn) => 'u:' + C.fold(gn), W = (gn) => 'w:' + C.fold(gn);
const LIT = '#FFE7A3', FULL = '#FFD34E';
/* with more than one animal left before his last clue: how often he gives up there, and how often he goes on */
const tired = { yes: 0, no: 0 };
/* what can be heard: the sentences (on), and Mborevi'i's own lines (u) */
const MODES = [{ tag: '', on: true, u: true }, { tag: ', voice off', voice: false }, { tag: ', no clips', clips: false }, { tag: ', voice file failed', lost: true, u: true }];

/* ---------- the lessons ---------- */
/* What is so of each animal, by its Spanish name, written here once more: does it fly, has it wings, long legs or
   short ones, how many feet (a butterfly has six), has it a tail, is it big. null: people may disagree, and no sentence
   may be sure of it */
const SO = {
  'el ñandú': { fly: false, wing: true, leg: 'long', foot: 2, tail: null, size: 'big' },
  'el pajarito': { fly: true, wing: true, leg: null, foot: 2, tail: true, size: 'small' },
  'la mariposa': { fly: true, wing: true, leg: null, foot: 6, tail: false, size: 'small' },
  'la tortuga': { fly: false, wing: false, leg: 'short', foot: 4, tail: true, size: null },
  'la víbora': { fly: false, wing: false, leg: 'none', foot: 0, tail: null, size: null },
  'el venado': { fly: false, wing: false, leg: 'long', foot: 4, tail: true, size: 'big' }
};
/* …and what a sentence says of its matter, by its picture (data.who.says) */
const claim = (x) => ({ fly: !x.not, wing: !x.not, tail: !x.not, leg: /puku/.test(x.pic) ? 'long' : 'short', foot: x.not ? 0 : /four/.test(x.pic) ? 4 : 2, size: x.pic === 'tuicha' ? 'big' : 'small' })[x.pair];
const nights = steps().filter((s) => s.kind === 'night' && TRACKS.some((t) => games(s, t).includes('mine')));
if (!nights.length) { console.log('PROBLEMS:\n  no night throws a riddle of the child\'s own'); process.exit(1); }
const names = (w) => w.list.map((a) => C.fold(a.gn));
/* whom the clues still fit, reckoned here once more from the lessons' lists */
const fit = (w, given) => names(w).filter((a) => !given.some((x) => x.no.includes(a)));
nights.forEach((s) => {
  const w = C.mineOf(s), raw = C.unit(s.grade, s.unit).nights.map((n) => (n.data || n).who).filter(Boolean)[0];
  TRACKS.forEach((t) => { if (!games(s, t).includes('mine')) bad(s.id + ' ' + t, 'plays ' + list(games(s, t)) + ', not the child\'s own riddle'); });
  if (C.GAMES.mine.screen !== 'Mine') bad(s.id, 'its game is played on ' + C.GAMES.mine.screen);
  if (w.list.length !== 6 || new Set(names(w)).size !== 6) bad(s.id, 'has ' + list(names(w)) + ' to hide');
  w.list.forEach((a) => {
    const n = C.fold(a.gn), ask = C.mineAsk(a);
    if (!SO[a.es]) bad(s.id, 'what is so of «' + a.es + '» is not written in this test');
    if (!a.pic.has) bad(s.id, '«' + a.gn + '» has no picture');
    if (C.fold(ask.gn).indexOf(n) || !/\?$/.test(ask.gn) || ask.es !== '¿Es ' + a.es + '?') bad(s.id, 'he asks after «' + a.gn + '» with «' + ask.gn + '» «' + ask.es + '»');
    const left = fit(w, w.says.filter((x) => x.yes.includes(n)));
    if (!same(left, [n])) bad(s.id, 'all that is true of «' + a.gn + '» fits ' + list(left));
    /* told a false one of a matter where something is true of it, it can answer with that */
    w.says.filter((x) => x.no.includes(n)).forEach((x) => {
      const y = C.whoSays(w, n, x), has = w.says.some((z) => z.pair === x.pair && z.yes.includes(n));
      if (y ? !y.yes.includes(n) || (has && y.pair !== x.pair) : has) bad(s.id, '«' + a.gn + '» answers «' + x.gn + '» with «' + (y || {}).gn + '»');
    });
  });
  w.says.forEach((x, i) => {
    const r = raw.says[i], at = s.id + ' «' + x.gn + '»', of = (n) => (SO[w.list.find((a) => C.fold(a.gn) === n).es] || {})[r.pair];
    if (!/^[^.]+\.$/.test(x.gn) || !/^[^.]+\.$/.test(x.es) || !x.pic.has) bad(at, 'has no sign, or is no sentence: «' + x.es + '»');
    if (x.yes.concat(x.no).some((n) => !names(w).includes(n)) || x.yes.some((n) => x.no.includes(n))) bad(at, 'is true of ' + list(x.yes) + ', false of ' + list(x.no));
    x.yes.forEach((n) => { if (of(n) !== claim(r)) bad(at, 'is said to be true of ' + n); });
    x.no.forEach((n) => { if (of(n) === null || of(n) === claim(r)) bad(at, 'is said to be false of ' + n); });
  });
  const L = Object.assign({ ask: C.LINES.who.ask }, C.LINES.mine);
  ['open', 'ask', 'lost', 'here'].forEach((k) => { if (!L[k] || !L[k].gn || !L[k].es || L[k].key !== W(L[k].gn)) bad(s.id, 'the line «' + k + '» is «' + (L[k] || {}).gn + '»'); });
});

/* ---------- a child who plays ---------- */
class Stuck extends Error {}
/* time passes until something is there (the board drawn again after each change, as the App does); took: how long */
let took = 0;
const until = (b, what, ok, most) => {
  const from = now();
  let v = b.draw(), was = b.c.state;
  while (!ok(v)) {
    if (now() - from >= (most || 12000)) throw new Stuck('«' + what + '» never comes');
    run(50);
    if (b.c.state !== was) { v = b.draw(); was = b.c.state; }
  }
  took = now() - from;
  return v;
};
const wait = (b, ms, each) => {
  const end = now() + ms;
  return until(b, 'time', (v) => { if (each) each(v); return now() >= end; }, ms + 1000);
};
/* a finger on something, and (twice) once more 90 ms later on what was there; each time at another place */
let place = 0;
const touch = (b, f, twice) => {
  place = (place + 1) % 90;
  hand(0, place); f();
  let v = b.draw();
  if (twice) { run(90); b.draw(); hand(0, place); f(); v = b.draw(); }
  return v;
};
/* which animals a text names (guasu, the deer, is the end of ñandu guasu too: the longer names first) */
const named = (w, text) => {
  let t = C.fold(text);
  return w.list.slice().sort((a, b) => b.gn.length - a.gn.length).filter((a) => { const n = C.fold(a.gn), is = t.includes(n) || t.includes(C.fold(a.es)); t = t.split(n).join(' '); return is; }).map((a) => C.fold(a.gn));
};
/* all that is written on the screen or told to a screen reader (the six pictures to choose from left out) */
const texts = (v) => [v.announce, v.praise, v.readGn, v.readEs, v.stage.aria, v.dotsAria, v.say.gn, v.say.es].concat(v.cry.on ? v.cry.gn : [], v.balloon.on ? [v.balloon.gn, v.balloon.es] : [], v.balloon.again ? v.balloon.aria : [],
  v.given.flatMap((c) => [c.gn, c.es]), v.telling ? v.rows.flatMap((r) => [r.gn, r.hearAria, r.aria]) : [], v.asking ? v.keys.flatMap((k) => [k.gn, k.es, k.aria]) : []).filter(Boolean);
const inCloud = (v) => v.cards.map((c) => c.key).filter((k, i) => v.cloud.six[i].o === 1);
const step = (r) => (r.told ? 2 : r.shown ? 1 : 0);

/* One riddle, from who hides to its paper and past it, each step looked at. o: w, the lessons' sentences; where; on, u:
   what can be heard; dumb: why nothing can; track; first: no star yet; r: which riddle; who hides, used: who did before;
   pick(true rows, whom the clues fit), what is given; lies: a false one first, each time; yes(is it?): what is answered;
   quick: who does not wait for the voice; touches: the first sentence is touched so often; open: the flap is left up */
const riddle = (b, o) => {
  const { w, on, u, who, used } = o, word = w.list.find((a) => C.fold(a.gn) === who), L = C.LINES.mine, at = o.where + ', ' + who;
  const slow = o.track === 'L1' ? 2500 : 450, given = [], out = [], heard = new Set(), refused = new Set(), touched = {};
  let wrong = 0, lost = false;
  const says = (keys, what) => { if (!same(said, keys)) bad(at, what + ' says ' + list(said) + ', not ' + list(keys)); said.length = 0; };
  const secret = (v, what) => texts(v).forEach((t) => { if (named(w, t).includes(who)) bad(at, what + ' tells who hides: «' + t + '»'); });
  const still = () => fit(w, given).filter((a) => !out.includes(a));
  /* …and whoever has left it does not come in again: nothing moves there but those he may still mean, and those who are
     just leaving */
  const cloud = (v, what) => {
    if (!v.cloud.on || !same(inCloud(v).sort(), still().sort())) bad(at, what + ' his cloud holds ' + list(inCloud(v)) + ', not ' + list(still()));
    const back = v.cards.map((c) => c.key).filter((k, i) => v.cloud.six[i].o !== 1 && !/^(none|tp-dismiss .*)$/.test(v.cloud.six[i].anim));
    if (back.length) bad(at, what + ' there comes into his cloud once more ' + list(back));
    if (!same(named(w, v.stage.aria).sort(), names(w).filter((a) => !still().includes(a)).sort())) bad(at, what + ' a screen reader on the picture is told «' + v.stage.aria + '»');
  };
  const far = (x) => (refused.has(x.key) ? 2 : Math.min(2, (!on || (o.first && o.track !== 'L1' && heard.has(x.key)) ? 1 : 0) + (on ? Math.max(0, (touched[x.key] || 0) - 1) : touched[x.key] || 0) + o.struck));
  const ladder = (v, what) => v.rows.forEach((r) => {
    const x = w.says.find((y) => y.gn === r.gn);
    if (step(r) !== far(x)) bad(at, what + ', «' + r.gn + '» has ' + ['no sign', 'its sign', 'its Spanish'][step(r)] + ', not ' + ['no sign', 'its sign', 'its Spanish'][far(x)]);
    if ([r.hearAria, r.aria].some((t) => t.indexOf(r.gn) < 0 || (t.indexOf(x.es) >= 0) !== (step(r) > 0)) || r.es !== x.es) bad(at, what + ', a screen reader hears of «' + r.gn + '» (' + step(r) + '): «' + r.hearAria + '», «' + r.aria + '»');
    if (r.aria.indexOf((r.off === 'true' ? 'No es verdad: ' : 'Decirle: ') + r.gn) || r.hearAria.indexOf((on ? 'Escuchar: ' : '¿Qué quiere decir? ') + r.gn)) bad(at, what + ', the buttons of «' + r.gn + '» are called «' + r.hearAria + '», «' + r.aria + '»');
    if (looks(r.sign) !== looks(x.pic) || (r.badge.disc === 'M0 0') === x.not) bad(at, what + ', the sign of «' + r.gn + '» is another one\'s, or crossed out where it says nothing of «not», or not where it does');
    if (r.hint) bad(at, what + ', «' + r.gn + '» has a ring');
  });
  /* the line at the foot, which tells what is going on */
  const foot = (v, es, what) => { if (!v.foot || v.say.es !== es) bad(at, what + ' the line at the foot is «' + v.say.gn + '» «' + v.say.es + '»'); };
  const turn = own(V.turn);

  /* who hides? */
  said.length = 0;
  let v = b.draw();
  if (!v.hiding || v.telling || v.asking || v.balloon.on || v.paper.on || v.finished || v.pose !== 'sleep' || v.cloud.on || v.behind.on) bad(at, 'it does not begin with him asleep and nobody behind the bush');
  if (v.options !== v.cards || !same(v.cards.map((c) => c.key).sort(), names(w).sort())) bad(at, 'to hide there are ' + list(v.cards.map((c) => c.gn)));
  v.cards.forEach((c) => {
    const a = w.list.find((y) => C.fold(y.gn) === c.key), off = c.key === used;
    if (looks(c.pic) !== looks(a.pic) || c.gn !== a.gn || c.aria !== a.gn + ': ' + a.es + (off ? ', ya se escondió' : '') || c.off !== (off ? 'true' : 'false') || (c.o === 1) === off || c.hint) bad(at, 'the card of «' + a.gn + '» is «' + c.aria + '», ' + c.off + ', ' + c.o);
  });
  if (v.say.gn !== V.turn || !/¿Quién se esconde\? Él no mira\.$/.test(v.say.es) || v.dotsAria !== 'Adivinanza ' + (o.r + 1) + ' de 2' || v.dots.filter((d) => d.bg === FULL).length !== o.r) bad(at, 'at first it says «' + v.say.gn + '» «' + v.say.es + '», ' + v.dotsAria);
  wait(b, o.quick ? 700 : 1300);
  says(u && !(o.quick && said.length === 0) ? [turn] : [], 'at first it');
  if (used) {
    const was = b.c.state.part;
    v = touch(b, () => v.cards.find((c) => c.key === used).pick());
    if (b.c.state.part !== was || !/^tp-hop-/.test(v.cards.find((c) => c.key === used).anim)) bad(at, 'whoever hid before hides again, or does not hop: ' + b.c.state.part);
    run(500);
  }
  if (cuts.length) bad(at, 'the voice was cut: ' + list(cuts));
  beeps.length = 0;
  v = touch(b, () => v.cards.find((c) => c.key === who).pick(), true);
  if (!v.behind.on || looks(v.behind.pic) !== looks(word.pic) || !same(v.cards.filter((c) => !c.o).map((c) => c.key), [who]) || v.options.length || v.pose !== 'sleep' || !same(beeps, ['pair'])) bad(at, 'touched, it does not run behind the bush');
  secret(v, 'as it runs, the screen');
  foot(v, 'Shh… ¡que no lo vea!', 'as it runs');
  o.struck = 0;
  /* (he wakes once it is there, and not before) */
  const runs = +(/^tp-scamper (\d+)ms/.exec(v.behind.anim) || [])[1];
  v = until(b, 'what to tell him', (x) => x.telling);
  if (!(runs && took >= runs && took <= 1000)) bad(at, 'it runs for ' + runs + ' ms, and he wakes after ' + took);
  says([], 'as it runs, it');

  for (let n = 0; ; n++) {
    /* what do you tell him? */
    const rows = v.rows.map((r) => w.says.find((x) => x.gn === r.gn)), yes = rows.filter((x) => x.yes.includes(who)), no = rows.filter((x) => x.no.includes(who));
    if (yes.length + no.length !== rows.length || no.length !== 1 || !yes.length || yes.length > 2 || new Set(rows).size !== rows.length) bad(at, 'to tell there is ' + list(rows.map((x) => x.gn)));
    if (rows.some((x) => given.some((y) => y.pair === x.pair))) bad(at, 'after ' + list(given.map((x) => x.gn)) + ' he is told of the same again: ' + list(rows.map((x) => x.gn)));
    if (!given.length && yes.some((x) => x.bare)) bad(at, 'his first clue is a part named alone: ' + list(yes.map((x) => x.gn)));
    if (v.options !== v.rows || v.rows.some((r) => r.off !== 'false' || r.line !== 'none') || !v.behind.on || looks(v.behind.pic) !== looks(word.pic) || v.flip !== true || v.pose !== 'listen') bad(at, 'he is told something while he looks at the bush, or nobody is there');
    if (v.say.gn !== V.turn || !/que sea verdad\.$/.test(v.say.es) || (n ? !/^Dale otra pista/.test(v.say.es) : v.say.es.indexOf(on ? 'Escuchá' : 'Leé') < 0)) bad(at, 'clue ' + (n + 1) + ' is asked for with «' + v.say.gn + '» «' + v.say.es + '»');
    if (!same(v.given.map((c) => c.gn + c.es), given.map((x) => x.gn + x.es))) bad(at, 'the clues he has are ' + list(v.given.map((c) => c.gn)));
    cloud(v, 'before clue ' + (n + 1));
    secret(v, 'before clue ' + (n + 1) + ', the screen');
    ladder(v, 'at first');
    /* read aloud one after another, each lit as it is said */
    if (!o.quick) {
      const soon = now();
      let first = 0;
      const look = (x) => {
        const lit = x.rows.filter((r) => r.bg === LIT).map((r) => r.gn);
        if (said.length && !first) first = now() - soon;
        if (lit.length > 1 || (lit.length && W(lit[0]) !== said[said.length - 1])) bad(at, 'while it says ' + said[said.length - 1] + ', what is lit is ' + list(lit));
      };
      v = wait(b, on ? slow + rows.length * 900 + 400 : 1500, look);
      if (on && Math.abs(first - slow) > 60) bad(at, 'the sentences are read after ' + first + ' ms');
      says(on ? rows.map((x) => x.key) : [], 'the sentences to choose from: it');
      if (on) rows.forEach((x) => heard.add(x.key));
      ladder(v, 'once read');
      if (v.rows.some((r) => r.bg === LIT)) bad(at, 'a sentence stays lit');
      if (on && v.rows.some((r) => !/^tp-yes /.test(r.giveAnim))) bad(at, 'once they are read, what gives them to him does not stir');
    } else { v = wait(b, 700); said.length = 0; b.c.state.heard.forEach((k) => heard.add(k)); }
    /* a sentence touched is said again, alone; its sign and its Spanish come by touches */
    for (let k = 0; k < (n ? 0 : o.touches || 0); k++) {
      const x = rows[0];
      touched[x.key] = (touched[x.key] || 0) + 1;
      v = touch(b, () => v.rows[0].hear(), true);
      if (on && !same(v.rows.filter((r) => r.bg === LIT).map((r) => r.gn), [x.gn])) bad(at, 'a sentence touched is not lit');
      ladder(v, 'touched ' + (k + 1) + ' times');
      v = wait(b, on ? 900 : 1900);
      says(on ? [x.key] : [], 'touched, a sentence');
      if (!same(v.rows.map((r) => r.gn), rows.map((y) => y.gn))) bad(at, 'touched, the sentences are others');
    }
    /* a false one, on purpose: no miss, and the animal says what is true of it */
    if (o.lies) {
      const x = no[0], y = C.whoSays(w, who, x), i = rows.indexOf(x), others = beeps.length;
      if (!y || !y.yes.includes(who)) bad(at, 'nothing true answers «' + x.gn + '»');
      v = touch(b, () => v.rows[i].pick(), true);
      refused.add(x.key); o.struck++;
      if (!v.telling || !v.cry.on || v.behind.turn === 'none' || v.rows[i].off !== 'true' || v.rows[i].line !== 'line-through' || v.rows.filter((r) => r.off === 'true').length !== 1) bad(at, 'given a false one, «' + x.gn + '» is not refused');
      if (v.say.gn !== own1(V.no) + ' ' + y.gn || v.say.es.indexOf(y.es) !== 0 || v.announce !== 'No es verdad. ' + y.es) bad(at, 'given «' + x.gn + '», the animal says «' + v.say.gn + '» «' + v.say.es + '», and a screen reader «' + v.announce + '»');
      if (beeps.length !== others || !same(v.given.map((c) => c.gn), given.map((q) => q.gn))) bad(at, 'a false one sounds like a mistake, or is a clue: ' + list(beeps));
      cloud(v, 'after a false one');
      ladder(v, 'after a false one');
      secret(v, 'after a false one, the screen');
      if (!o.quick) {
        v = until(b, 'the animal behind its bush', (z) => !z.cry.on);
        if (v.behind.turn !== 'none' || v.say.gn.indexOf(y.gn) < 0) bad(at, 'after a false one the animal still looks out, or its answer has gone');
        /* the sentence that was refused only hops */
        v = touch(b, () => v.rows[i].pick());
        if (!/^tp-hop-/.test(v.rows[i].anim) || v.cry.on) bad(at, 'a sentence refused is given again');
      }
      wait(b, 900);
      says((u ? [own(V.no)] : []).concat(on ? [y.key] : []), 'given a false one, it');
      v = b.draw();
    }
    /* a true one */
    const before = still(), x = o.pick(yes, before), i = rows.indexOf(x);
    beeps.length = 0;
    v = touch(b, () => v.rows[i].pick(), true);
    if (v.telling || !v.balloon.on || v.balloon.gn !== x.gn || v.balloon.es !== x.es || looks(v.balloon.pic) !== looks(x.pic) || (v.balloon.badge.disc === 'M0 0') === x.not || v.options.length) bad(at, '«' + x.gn + '» given, it shows «' + v.balloon.gn + '» «' + v.balloon.es + '»');
    if (v.given.length !== given.length || !same(beeps, ['pair']) || v.announce !== x.es) bad(at, '«' + x.gn + '» given, he has it before he has heard it, or a screen reader is told «' + v.announce + '»');
    cloud(v, 'while he hears clue ' + (n + 1));
    foot(v, 'Mborevi\'i piensa…', 'while he hears clue ' + (n + 1));
    v = until(b, 'his thinking', (z) => z.given.length > given.length);
    if (took < (on ? 500 : 1000) || took > 2600) bad(at, 'a clue is his after ' + took + ' ms');
    given.push(x);
    o.struck = 0;
    says(on ? [x.key] : [], 'a clue given: it');
    const gone = v.cards.map((c) => c.key).filter((a) => before.includes(a) && !still().includes(a));
    cloud(v, 'after clue ' + (n + 1));
    if (gone.includes(who) || !still().includes(who)) bad(at, 'after «' + x.gn + '» the one that hides has left his cloud');
    v.cards.forEach((c, k) => { const m = gone.indexOf(c.key), a = v.cloud.six[k].anim; if (m >= 0 ? a !== 'tp-dismiss 280ms ease-in ' + (300 + 150 * m) + 'ms backwards' : /dismiss/.test(a)) bad(at, c.key + ' leaves his cloud with «' + a + '»'); });
    if (!same(named(w, v.announce).sort(), gone.slice().sort())) bad(at, 'after clue ' + (n + 1) + ' a screen reader is told «' + v.announce + '», gone are ' + list(gone));
    secret(v, 'as he thinks, the screen');
    v = until(b, 'his question', (z) => z.asking || (z.balloon.on && z.balloon.gn === L.lost.gn));
    if (took > 900 + 150 * gone.length + 60) bad(at, 'he thinks for ' + took + ' ms');
    /* (with more than one left: after his last clue always, after the one before it now and then) */
    const left = still(), must = left.length > 1 && given.length >= C.MINE, may = left.length > 1 && given.length === C.MINE - 1;
    if (may) tired[v.asking ? 'no' : 'yes']++;
    if (v.asking ? must : !must && !may) bad(at, 'after ' + given.length + ' clues, with ' + left.length + ' left, he ' + (v.asking ? 'asks' : 'gives up'));
    if (!v.asking) { lost = true; break; }

    /* is it…? */
    const word2 = w.list.find((a) => v.balloon.es === '¿Es ' + a.es + '?') || {}, asks = C.fold(word2.gn || ''), is = asks === who;
    if (!left.includes(asks) || (is && left.length > 1) || v.balloon.gn !== C.mineAsk(word2).gn || looks(v.balloon.pic) !== looks(word2.pic)) bad(at, 'he guesses «' + v.balloon.gn + '» with ' + list(left) + ' left');
    if (!same(v.cards.map((c) => c.key).filter((a, k) => v.cloud.six[k].asked), [asks])) bad(at, 'in his cloud another one is meant than ' + asks);
    if (v.options !== v.keys || !same(v.keys.map((k) => k.gn), [V.yes, V.no]) || v.keys.some((k) => k.hint || k.off !== 'false') || v.flip !== true) bad(at, 'to answer there are ' + list(v.keys.map((k) => k.gn)));
    if (v.announce !== 'Mborevi\'i pregunta: ¿Es ' + word2.es + '?' || v.readGn !== (on ? '' : ' ' + v.balloon.gn)) bad(at, 'he asks, and a screen reader is told «' + v.announce + v.readGn + '»');
    if (v.balloon.aria !== (o.dumb ? o.dumb + ': la pregunta está escrita' : 'Escuchar la pregunta')) bad(at, 'what says his question again is called «' + v.balloon.aria + '»');
    cloud(v, 'as he asks');
    foot(v, 'Contestale: ¿sí o no?', 'as he asks');
    if (!is) secret(v, 'as he asks, the screen');
    if (!o.quick) {
      let talks = 0;
      v = wait(b, 1000, (z) => { if (z.talk) talks++; });
      says(on ? [W(v.balloon.gn)] : [], 'he asks: it');
      if (on !== talks > 0 || v.talk) bad(at, 'his mouth moves ' + talks + ' times as he asks');
      if (n === 0) { v = touch(b, () => v.balloon.hear(), true); wait(b, 900); says(on ? [W(v.balloon.gn)] : [], 'his question touched: it'); }
    } else { wait(b, 700); said.length = 0; }
    const says1 = o.yes(is), key = v.keys[says1 ? 0 : 1];
    v = touch(b, () => key.pick(), true);
    if (v.asking || v.options.length || !v.balloon.on || v.balloon.gn !== own1(says1 ? V.yes : V.no) || v.balloon.es !== (says1 ? '¡Sí!' : '¡No!') || v.announce !== v.balloon.es) bad(at, 'answered ' + says1 + ', it shows «' + v.balloon.gn + '» «' + v.balloon.es + '»');
    if (!is) { wrong++; out.push(asks); if (!says1) { cloud(v, 'after a no'); foot(v, 'No adivinó. ¡Va otra pista!', 'after a no'); } }
    if (is) break;
    /* a yes to a wrong guess: the animal protests; and in any case there is another clue to give */
    if (says1) {
      v = until(b, 'the animal\'s no', (z) => z.balloon.gn === own1(V.no));
      if (v.balloon.es !== '¡No es!' || looks(v.balloon.pic) !== looks(word2.pic) || v.behind.turn === 'none' || v.announce !== '¡No es!') bad(at, 'a yes to a wrong guess is answered with «' + v.balloon.gn + '» «' + v.balloon.es + '»');
      cloud(v, 'after the animal\'s no');
      foot(v, 'No adivinó. ¡Va otra pista!', 'after the animal\'s no');
      secret(v, 'as the animal says no, the screen');
    }
    v = until(b, 'another clue to give', (z) => z.telling);
    says(!u ? [] : says1 ? [own(V.yes), own(V.no)] : [own(V.no)], 'answered: it');
  }

  /* he gives up, or knows it; and somebody jumps out */
  if (lost) {
    if (v.balloon.es !== L.lost.es || v.announce.indexOf('ganaste') < 0 || v.fell) bad(at, 'he gives up with «' + v.balloon.gn + '» «' + v.balloon.es + '», told «' + v.announce + '»');
    v = until(b, 'his fall', (z) => z.fell);
    says(on ? [L.lost.key] : [], 'he gives up: it');
  }
  v = until(b, 'who comes out', (z) => z.front.on);
  if (!lost && (wrong < 1 || still().length > 1)) bad(at, 'he finds it with ' + wrong + ' wrong guesses, ' + list(still()) + ' left');
  if (looks(v.front.pic) !== looks(word.pic) || v.behind.on || v.cloud.on || v.balloon.gn !== L.here.gn || v.balloon.es !== L.here.es || v.announce !== '¡Acá estoy! Es ' + word.es + '.') bad(at, 'it comes out with «' + v.balloon.gn + '» «' + v.balloon.es + '», told «' + v.announce + '»');
  if (lost ? !v.fell || v.stands || !/^¡Ganaste!/.test(v.say.es) : v.fell || !v.stands || v.pose !== 'cheer' || v.flip !== false || !/^Adivinó/.test(v.say.es)) bad(at, 'as it comes out he says «' + v.say.gn + '» «' + v.say.es + '»');
  /* what it adds of itself, for as long as the clues fit another one */
  const told = given.slice();
  for (;;) {
    const x = fit(w, told).length > 1 ? C.mineLast(w, who, told) : null;
    if (!x) break;
    v = until(b, 'one thing more', (z) => z.balloon.on && z.balloon.gn === x.gn);
    if (!x.yes.includes(who) || v.balloon.es !== '…y también: ' + x.es.charAt(0).toLowerCase() + x.es.slice(1) || v.announce !== 'Y también: ' + x.es) bad(at, 'it adds «' + v.balloon.gn + '» «' + v.balloon.es + '»');
    told.push(x);
  }
  v = until(b, 'the paper', (z) => z.paper.on);
  says((!lost && u ? [own(o.yes(true) ? V.yes : V.no)] : []).concat(on ? [L.here.key].concat(told.slice(given.length).map((x) => x.key)) : []), 'as it comes out, it');

  /* the riddle on its paper */
  const p = v.paper, open1 = L.open, ask1 = C.LINES.who.ask;
  if (!same(p.lines.map((l) => l.gn + '|' + l.es), told.map((x) => x.gn + '|' + x.es)) || told.some((x) => !x.yes.includes(who))) bad(at, 'the paper says ' + list(p.lines.map((l) => l.gn)));
  if (!same(fit(w, told), [who])) bad(at, 'the riddle ' + list(told.map((x) => x.gn)) + ' fits ' + list(fit(w, told)));
  if (p.open !== open1.gn || p.openEs !== open1.es || p.ask !== ask1.gn || p.askEs !== ask1.es || v.options.length || v.say.gn || v.dots.filter((d) => d.bg === FULL).length !== o.r + 1) bad(at, 'the paper begins «' + p.open + '» and asks «' + p.ask + '»');
  if (p.flap !== 'none' || named(w, p.liftAria + p.tellAria + v.announce).length) bad(at, 'the answer is told before its flap is lifted: «' + p.liftAria + '», «' + v.announce + '»');
  if (!v.next.on || v.next.hint || v.next.es !== (o.r ? 'Siguiente' : 'Otra')) bad(at, 'under the paper the button is «' + v.next.es + '»');
  if (p.tellAria !== (o.dumb ? o.dumb + ': la adivinanza ' + (o.r + 1) + ' está escrita' : 'Escuchar la adivinanza ' + (o.r + 1) + ' entera')) bad(at, 'what says the paper is called «' + p.tellAria + '»');
  const whole = [open1.key].concat(told.map((x) => x.key), ask1.key);
  if (!o.quick) {
    const lit = [], began = now();
    let first = 0;
    v = wait(b, on ? (o.track === 'L1' ? 2500 : 900) + whole.length * 900 : 3000, (z) => {
      if (said.length && !first) first = now() - began;
      const is = [z.paper.openBg].concat(z.paper.lines.map((l) => l.bg), z.paper.askBg).map((c, k) => (c === LIT ? whole[k] : '')).filter(Boolean);
      if (is.length > 1) bad(at, 'on the paper ' + list(is) + ' are lit at once');
      if (is.length && lit[lit.length - 1] !== is[0]) lit.push(is[0]);
    });
    if (on && Math.abs(first - (o.track === 'L1' ? 2500 : 900)) > 60) bad(at, 'the paper is read after ' + first + ' ms');
    if (!same(lit, on ? whole : [])) bad(at, 'on the paper is lit ' + list(lit));
    if ([v.paper.openBg].concat(v.paper.lines.map((l) => l.bg), v.paper.askBg).includes(LIT)) bad(at, 'on the paper a line stays lit');
    says(on ? whole : [], 'the paper: it');
    /* …and once more by its speaker; the answer, and the flap down again */
    v = touch(b, () => v.paper.tell(), true);
    wait(b, on ? whole.length * 900 : whole.length * 1500);
    says(on ? whole : [], 'the paper\'s speaker: it');
    v = touch(b, () => v.paper.lift(), true);
    if (v.paper.flap === 'none' || v.paper.name !== word.gn || v.paper.nameEs !== word.es || looks(v.paper.pic) !== looks(word.pic) || v.paper.liftAria.indexOf(word.gn + ': ' + word.es)) bad(at, 'under the flap is «' + v.paper.name + '», told «' + v.paper.liftAria + '»');
    wait(b, 900);
    says(on ? [W(word.gn)] : [], 'the flap lifted: it');
    /* (some leave it up as they go on) */
    if (!o.open) {
      v = touch(b, () => v.paper.lift());
      if (v.paper.flap !== 'none') bad(at, 'the flap does not come down again');
    }
  } else { v = wait(b, 700); said.length = 0; }
  if (cuts.length) bad(at, 'the voice was cut: ' + list(cuts));
  cuts.length = 0;
  return { v, told, given, wrong, lost };
};
/* a word of his with its mark, as it is written in a balloon */
const own1 = (gn) => (/[!?.]$/.test(gn) ? gn : gn + '!');

/* two riddles, and the end */
const play = (s, track, m, o) => {
  const w = C.mineOf(s), star = o.again ? { done: { [s.id]: { meet: 1, mine: 1 } } } : {};
  const b = open('Mine', s, track, Object.assign({ game: 'mine', salt: o.salt, voice: m.voice, clips: m.clips, lost: m.lost }, star));
  const where = s.id + ' ' + track + m.tag + ' ' + o.salt + (o.again ? ' again' : ''), seen = [];
  try {
    let v = null;
    [0, 1].forEach((r) => {
      const x = riddle(b, Object.assign({ w, where, on: !!m.on, u: !!m.u, dumb: m.on ? '' : m.voice === false ? 'Voz apagada' : 'Sin voz todavía', track, first: !o.again, r, used: r ? o.who[0] : '' }, o, { who: o.who[r] }));
      seen.push(x);
      if (kept.length || beeps.includes('wrong') || beeps.includes('star')) bad(where, 'the star is kept before the end, or something counted as a mistake: ' + list(beeps));
      beeps.length = 0;
      const n = b.c.state.r;
      v = touch(b, () => x.v.next.go(), true);
      if (!r && (!v.hiding || b.c.state.r !== n + 1)) throw new Stuck('the second riddle never comes');
    });
    /* the end: the star kept as the card comes up, its sound and its line; both papers; «Jaha!», not by a double tap */
    if (!v.finished || v.playing || !v.here || v.foot || v.staged || v.fresh !== !o.again) bad(where, 'after two riddles it does not end');
    v.done(E);
    if (ended.length) bad(where, 'the second tap of a double one leaves the end card: ' + list(ended));
    if (!same(kept, ['won']) || !same(beeps, ['star'])) bad(where, 'as the end card comes up it keeps ' + list(kept) + ', and sounds ' + list(beeps));
    if (!same(said, m.u ? [own(o.again ? V.good : V.star)] : [])) bad(where, 'the end card says ' + list(said));
    if (v.doneLine !== 'Hiciste 2 adivinanzas. ¿A quién se las tirás?' || v.announce !== v.doneLine || v.praise !== 'Iporãite! ' + (o.again ? '' : 'Rehupyty peteĩ mbyja. ') || v.dots.some((d) => d.bg !== FULL)) bad(where, 'the end card tells «' + v.doneLine + '», «' + v.praise + '»');
    if (!v.told.on || !same(v.told.papers.map((p) => p.lines.map((l) => l.gn).join(' ')), seen.map((x) => x.told.map((y) => y.gn).join(' '))) || !same(v.told.papers.map((p) => p.key), o.who)) bad(where, 'at the end the papers say ' + list(v.told.papers.map((p) => p.lines.map((l) => l.gn).join(' '))));
    if (v.told.papers.some((p) => p.flap !== 'none' || named(w, p.liftAria + p.tellAria + p.small + p.smallEs).length)) bad(where, 'at the end an answer lies open');
    /* (the app has the star now, and draws the card again: it goes on saying what it came with) */
    const app = b.c.props.app, had = v.praise;
    b.c.props = Object.assign({}, b.c.props, { app: Object.assign({}, app, { done: Object.assign({}, app.done, { [s.id]: Object.assign({}, (app.done || {})[s.id], { mine: 1 }) }) }) });
    v = b.draw();
    if (v.fresh !== !o.again || v.praise !== had) bad(where, 'once its star is on the phone the end card says «' + v.praise + '», not «' + had + '»');
    if (!o.quick) {
      wait(b, 1000); said.length = 0;
      v = touch(b, () => v.told.papers[1].tell(), true);
      wait(b, 9000);
      const x = seen[1].told;
      if (!same(said, m.on ? [C.LINES.mine.open.key].concat(x.map((y) => y.key), C.LINES.who.ask.key) : [])) bad(where, 'at the end the second riddle is told as ' + list(said));
      said.length = 0;
      v = touch(b, () => v.told.papers[0].lift());
      if (v.told.papers[0].flap === 'none' || C.fold(v.told.papers[0].small) !== o.who[0] || v.told.papers[1].flap !== 'none') bad(where, 'at the end the first flap shows «' + v.told.papers[0].small + '»');
      wait(b, 900);
      if (!same(said, m.on ? ['w:' + o.who[0]] : [])) bad(where, 'at the end the first flap says ' + list(said));
    } else wait(b, 700);
    b.draw().done(E);
    if (!same(ended, ['mine']) || !same(kept, ['won'])) bad(where, '«Jaha!» ends ' + list(ended) + ', the star kept ' + kept.length + ' times');
  } catch (e) { bad(where, o.who.join(', ') + ': ' + (e instanceof Stuck ? e.message : e.stack.split('\n').slice(0, 3).join(' '))); }
  b.close();
  return seen;
};

/* what a child tends to do. The sentences: the first, the last, the one that tells least or most of who may be meant */
const least = (x, left) => left.filter((a) => x.no.includes(a)).length;
const PICKS = [(xs) => xs[0], (xs) => xs[xs.length - 1], (xs, left) => xs.slice().sort((a, b) => least(a, left) - least(b, left))[0], (xs, left) => xs.slice().sort((a, b) => least(b, left) - least(a, left))[0]];
const ANSWERS = [(is) => is, () => true, () => false, (is) => !is];
const ends = { wrong: {}, clues: {}, more: 0, lost: 0, all: 0 };
nights.forEach((s) => {
  const six = names(C.mineOf(s)), pairs = six.flatMap((a) => six.filter((x) => x !== a).map((x) => [a, x]));
  TRACKS.forEach((track, t) => MODES.forEach((m, j) => {
    for (let k = 0; k < (j ? 12 : 60); k++) {
      play(s, track, m, { salt: 'mine' + t + j + k, who: pairs[(k * 7 + t * 11 + j * 5) % pairs.length], pick: PICKS[(k + t) % 4], yes: ANSWERS[(k >> 1) % 4], lies: k % 3 === 1, quick: k % 4 === 3, touches: k % 5 === 2 ? 3 : 0, open: k % 5 > 2, again: k % 2 === 1 }).forEach((x) => {
        ends.all++;
        ends.wrong[x.wrong] = (ends.wrong[x.wrong] || 0) + 1;
        ends.clues[x.given.length] = (ends.clues[x.given.length] || 0) + 1;
        if (x.lost) ends.lost++;
        if (x.told.length > x.given.length) ends.more++;
      });
    }
  }));
});

/* ---------- what may happen on the way ---------- */
/* a play brought to a step, by a child who gives the first true sentence and answers truly (yes: says yes to all) */
const lead = (b, w, me, goal, r, yes) => {
  for (let i = 0; i < 4000; i++) {
    const v = b.draw(), st = b.c.state, part = st.finished ? 'end' : st.part;
    if (part === goal && (goal === 'end' || st.r === (r || 0))) return v;
    if (part === 'hide') { wait(b, 700); touch(b, () => v.cards.find((c) => c.key === me[st.r]).pick()); }
    else if (part === 'tell') { wait(b, 700); touch(b, () => v.rows.find((x) => w.says.find((y) => y.gn === x.gn).yes.includes(st.who)).pick()); }
    else if (part === 'guess') { wait(b, 700); touch(b, () => v.keys[yes || st.ask === st.who ? 0 : 1].pick()); }
    else if (part === 'card') { wait(b, 700); touch(b, () => v.next.go()); }
    else run(50);
  }
  throw new Stuck('«' + goal + '» never comes');
};
const told = [];
const PARTS = ['hide', 'run', 'tell', 'think', 'guess', 'said', 'no', 'out', 'card'];
const attempt = (where, b, f) => { try { f(); } catch (e) { bad(where, e instanceof Stuck ? e.message : e.stack.split('\n').slice(0, 3).join(' ')); } b.close(); };
nights.forEach((s) => {
  const w = C.mineOf(s), six = names(w), me = [six[3], six[2]], L = C.LINES.mine;
  /* (a deal in which he knows the first after two clues, and gives up neither) */
  const board = (track, more) => open('Mine', s, track || 'L2', Object.assign({ game: 'mine', salt: 'way0' }, more));
  const truth = (v, i) => w.says.find((y) => y.gn === v.rows[i].gn).yes.includes(me[0]);

  /* a child who touches nothing: eight seconds after the last thing said it is said again, and what there is to touch
     bounces; eight more, and something right has a ring; then nothing more */
  [['L2', MODES[0]], ['L1', MODES[0]], ['BI', MODES[1]]].forEach(([track, m]) => ['hide', 'tell', 'guess', 'card'].forEach((goal) => {
    const b = board(track, m), where = s.id + ' ' + track + m.tag + ', «' + goal + '» left alone';
    attempt(where, b, () => {
      let v = lead(b, w, me, goal), quiet = now(), heard = 0, was = null;
      const helps = [], on = !!m.on;
      said.length = 0;
      wait(b, 60000, (x) => {
        const n = goal === 'hide' ? x.cards.filter((c) => /^tp-nudge-/.test(c.anim)).length : goal === 'tell' ? x.rows.filter((r) => /^tp-nudge-/.test(r.hearAnim)).length : goal === 'guess' ? x.keys.filter((k) => /^tp-nudge-/.test(k.anim)).length : /^tp-nudge-/.test(x.next.anim) ? 1 : 0;
        const rings = goal === 'card' ? [x.next] : x.options, key = JSON.stringify([n, rings.map((o) => !!o.hint), goal === 'card' ? '' : rings.map((o) => (goal === 'hide' ? o.anim : goal === 'tell' ? o.hearAnim : o.anim))]);
        if (n && key !== was) { helps.push({ after: now() - quiet, n, rings: rings.map((o, i) => (o.hint ? i : -1)).filter((i) => i >= 0), steps: goal === 'tell' ? x.rows.map(step) : [], v: x }); was = key; quiet = now(); }
        /* (a clip lasts 600 ms) */
        if (said.length > heard) { heard = said.length; quiet = now() + 600; }
      });
      const all = goal === 'hide' ? 6 : goal === 'tell' ? v.rows.length : goal === 'guess' ? 2 : 1, [one, two] = helps;
      if (helps.length !== 2 || helps.some((h) => h.n !== all || h.after < 7850 || h.after > 8750)) { bad(where, 'help comes ' + list(helps.map((h) => h.n + ' of ' + all + ' after ' + h.after + ' ms'))); return; }
      if (one.rings.length) bad(where, 'something has a ring after eight seconds');
      if (goal === 'hide' ? two.rings.length : two.rings.length !== 1) bad(where, 'after sixteen seconds ' + two.rings.length + ' things have a ring');
      else if (goal === 'tell' && (!truth(two.v, two.rings[0]) || !/, brilla$/.test(two.v.rows[two.rings[0]].aria))) bad(where, 'a false sentence has the ring, or a screen reader is not told: «' + two.v.rows[two.rings[0]].aria + '»');
      else if (goal === 'guess' && (two.rings[0] !== (b.c.state.ask === me[0] ? 0 : 1) || !/, brilla$/.test(two.v.keys[two.rings[0]].aria))) bad(where, 'the wrong key has the ring, or a screen reader is not told: ' + two.rings[0]);
      if (goal === 'tell') { const from = on && track === 'L1' ? 0 : 1; if (one.steps.some((x) => x !== Math.min(2, from + 1)) || two.steps.some((x) => x !== 2)) bad(where, 'waiting, the sentences come to ' + list(one.steps) + ', then ' + list(two.steps)); }
      const asks = b.c.state.ask, once = !on ? [] : goal === 'hide' ? [own(V.turn)] : goal === 'tell' ? v.rows.map((r) => W(r.gn)) : goal === 'guess' ? [W(v.balloon.gn)] : [L.open.key].concat(v.paper.lines.map((l) => W(l.gn)), C.LINES.who.ask.key);
      const want = goal === 'card' ? once : once.concat(once, once);
      if (!same(said, want)) bad(where, 'it says ' + list(said) + ', not ' + list(want) + (asks ? ' (' + asks + ')' : ''));
      /* helped, it is a step like any other: the next one begins without help */
      if (goal === 'hide') { v = touch(b, () => two.v.cards[0].pick()); if (v.cards.some((c) => c.anim !== 'none')) bad(where, 'as one runs off the others move: «' + v.cards[1].anim + '»'); }
      if (goal === 'tell') { v = touch(b, () => two.v.rows[two.rings[0]].pick()); v = until(b, 'his question', (x) => x.asking || x.front.on); if (v.keys.some((k) => k.hint || /nudge/.test(k.anim))) bad(where, 'the help goes on at the next step'); }
    });
  }));

  /* a screen reader's taps: its own words come first, and whoever listens to the screen is not hurried */
  {
    const b = board('L2');
    attempt('a screen reader', b, () => {
      let v = b.draw(); wait(b, 2500);
      reader(700); v.cards.find((c) => c.key === me[0]).pick();
      v = until(b, 'what to tell him', (x) => x.telling);
      const from = now(); said.length = 0;
      until(b, 'a sentence', () => said.length > 0);
      if (now() - from < 1800) bad('a screen reader', 'the sentences are said ' + (now() - from) + ' ms after the step came, over its words');
      wait(b, 30000);
      if (b.c.state.help || !same(said, v.rows.map((r) => W(r.gn)))) bad('a screen reader', 'is helped, or hears ' + list(said));
    });
  }

  /* a finger that goes on tapping where the last thing was gives no clue and answers nothing; nor does a tap in a
     question's first moment; another finger does, soon */
  ['tell', 'guess', 'card', 'hide'].forEach((goal) => {
    const b = board('L2'), where = 'a finger that goes on, at «' + goal + '»', r = goal === 'hide' ? 1 : 0;
    attempt(where, b, () => {
      const before = { tell: 'hide', guess: 'tell', card: 'guess', hide: 'card' }[goal];
      let v = lead(b, w, me, before);
      wait(b, 900);
      if (goal === 'card') while (b.c.state.ask !== me[0]) { touch(b, () => v.keys[1].pick()); until(b, 'another clue', (x) => x.telling); v = lead(b, w, me, 'guess'); wait(b, 900); }
      const act = () => { const x = b.draw(), st = b.c.state; if (x.hiding) x.cards.find((c) => c.key === me[st.r]).pick(); else if (x.telling) x.rows.find((y) => w.says.find((z) => z.gn === y.gn).yes.includes(st.who)).pick(); else if (x.asking) x.keys[st.ask === st.who ? 0 : 1].pick(); else if (x.paper.on) x.next.go(); };
      const there = () => b.c.state.part === goal && b.c.state.r === r;
      for (let t = 0; t < 20000 && !there(); t += 200) { hand(0, 95); act(); b.draw(); run(200); b.draw(); }
      if (!there()) throw new Stuck('it never comes: ' + b.c.state.part);
      for (let t = 0; t < 1600; t += 200) { hand(0, 95); act(); b.draw(); if (!there()) { bad(where, 'its taps count ' + t + ' ms after the step came'); return; } run(200); b.draw(); }
      wait(b, 100); hand(0, 40); act(); b.draw();
      if (there()) bad(where, 'another finger\'s tap does not count either');
    });
  });
  ['tell', 'guess', 'card'].forEach((goal) => {
    const b = board('L2');
    attempt('a tap in the first moment', b, () => {
      let v = lead(b, w, me, goal), st = b.c.state;
      run(200); hand(0, 41);
      if (goal === 'tell') v.rows[0].pick(); else if (goal === 'guess') v.keys[0].pick(); else v.next.go();
      if (b.c.state.part !== st.part || b.c.state.r !== st.r || b.c.state.struck.length) bad('a tap in the first moment', 'counts at «' + goal + '»');
    });
  });

  /* touched while something is still being read aloud (of long clips here), a step ends what it was saying: none of it
     is heard over the next one */
  ['tell', 'guess', 'card'].forEach((goal) => {
    const b = board('L2'), where = 'touched while it speaks, at «' + goal + '»';
    attempt(where, b, () => {
      lasts(2500);
      let v = lead(b, w, me, goal);
      const n = said.length;
      cuts.length = 0;
      until(b, 'its voice', () => said.length > n + (goal === 'guess' ? 0 : 1));
      /* (a question's first 600 ms take no answer) */
      run(goal === 'guess' ? 480 : 200);
      v = b.draw(); said.length = 0;
      const x = v.telling && v.rows.find((r) => w.says.find((y) => y.gn === r.gn).yes.includes(me[0]));
      touch(b, () => (x ? x.pick() : v.asking ? v.keys[1].pick() : v.next.go()));
      if (goal === 'card' && S.at() >= 0) bad(where, 'the paper goes on being read');
      wait(b, 1200);
      const want = goal === 'tell' ? [W(x.gn)] : goal === 'guess' ? [own(V.no)] : [own(V.turn)];
      if (!same(said, want) || cuts.length) bad(where, 'it says ' + list(said) + ', not ' + list(want) + ', cut ' + list(cuts));
    });
    lasts();
  });

  /* …nor does the animal go on looking out, or answering a false one, once a sentence is touched again, or a true one
     given: at once, by who has only slipped */
  ['hear', 'pick'].forEach((what) => {
    const b = board('L2'), where = 'touched while the animal answers a false one (' + what + ')';
    attempt(where, b, () => {
      let v = lead(b, w, me, 'tell');
      wait(b, 4000);
      const no = v.rows.findIndex((r, i) => !truth(v, i)), yes = v.rows.findIndex((r, i) => truth(v, i));
      v = touch(b, () => v.rows[no].pick());
      if (!v.cry.on || v.behind.turn === 'none') throw new Stuck('its no');
      run(250); v = b.draw(); said.length = 0;
      const gn = v.rows[yes].gn;
      v = touch(b, () => v.rows[yes][what]());
      if (v.telling !== (what === 'hear') || v.cry.on || v.behind.turn !== 'none') bad(where, 'it goes on looking out, or the touch does not count');
      wait(b, 550);
      if (!same(said, [W(gn)])) bad(where, 'it says ' + list(said));
    });
  });
  /* a false one given before the sentences were read aloud: they are not read over the animal's answer, nor after it */
  {
    const b = board('L1'), where = 'a false one before the voice';
    attempt(where, b, () => {
      let v = lead(b, w, me, 'tell');
      run(1000);
      const x = w.says.find((y) => y.gn === v.rows.find((r, i) => !truth(v, i)).gn);
      said.length = 0;
      touch(b, () => v.rows.find((r) => r.gn === x.gn).pick());
      v = wait(b, 6000);
      if (!same(said, [own(V.no), C.whoSays(w, me[0], x).key]) || cuts.length || v.cry.on) bad(where, 'it says ' + list(said) + ', cut ' + list(cuts));
    });
  }
  /* what has a ring keeps it when a false one is given all the same */
  {
    const b = board('L2');
    attempt('a false one beside the ring', b, () => {
      lead(b, w, me, 'tell');
      let v = until(b, 'the ring', (x) => x.rows.some((r) => r.hint), 40000);
      v = touch(b, () => v.rows.find((r, i) => !truth(v, i)).pick());
      if (v.rows.filter((r) => r.hint).length !== 1 || !truth(v, v.rows.findIndex((r) => r.hint))) bad('a false one beside the ring', 'the ring goes');
    });
  }

  /* Back, and the close button, at every step of both riddles: tonight's games; from the second paper on the star is
     kept. Once the board has gone nothing is said and nothing changes */
  [0, 1].forEach((r) => PARTS.concat(r ? ['end'] : []).forEach((goal, i) => {
    const b = board(TRACKS[i % 3]), where = 'Back at «' + goal + '» of riddle ' + (r + 1);
    attempt(where, b, () => {
      const v = lead(b, w, me, goal, r, goal === 'no'), act = b.c.props.act, kept1 = r && (goal === 'card' || goal === 'end');
      if (typeof act.leave !== 'function') throw new Stuck('the board does not say what Back does');
      if (i % 2) v.close(E); else act.leave();
      if (!same(ended, [kept1 ? 'mine' : 'go Tonight'])) bad(where, 'ends ' + list(ended));
      if (kept.length !== (goal === 'end' ? 1 : 0)) bad(where, 'the star is kept ' + kept.length + ' times');
      b.close();
      const n = said.length, st = b.c.state;
      run(30000);
      if (said.length !== n || b.c.state !== st || act.leave) bad(where, 'once the board has gone it goes on: ' + list(said.slice(n)));
    });
  }));

  /* a voice still on its way: nothing is crossed out, the sentences wait for it and are then said in their order; one
     that never comes keeps nobody waiting */
  {
    const b = board('L2', { late: true });
    attempt('a voice that comes late', b, () => {
      let v = lead(b, w, me, 'tell');
      said.length = 0;
      v = wait(b, 3000);
      if (said.length || v.rows.some((r) => r.mute || step(r))) bad('a voice that comes late', 'meanwhile it says ' + list(said) + ', or a speaker is crossed out');
      comes();
      v = wait(b, 4000);
      if (!same(said, v.rows.map((r) => W(r.gn))) || cuts.length) bad('a voice that comes late', 'then it says ' + list(said) + ', cut ' + list(cuts));
    });
  }
  {
    const b = board('BI', { late: true });
    attempt('a voice that never comes', b, () => {
      const from = now();
      lead(b, w, me, 'end');
      if (now() - from > 150000) bad('a voice that never comes', 'the play lasts ' + Math.round((now() - from) / 1000) + ' s');
    });
  }

  /* the page put aside, or the voice turned off, while something is said: silence, and the game goes on from there */
  ['tell', 'think', 'guess', 'said', 'out', 'card'].forEach((goal) => [true, false].forEach((aside) => {
    const b = board('L2'), where = (aside ? 'the page put aside' : 'the voice turned off') + ' at «' + goal + '»', has = S.has;
    attempt(where, b, () => {
      lead(b, w, me, goal);
      const from = said.length;
      until(b, 'its voice', () => said.length > from || (goal !== 'tell' && goal !== 'guess' && goal !== 'card'));
      wait(b, 200);
      if (aside) page.put('hidden'); else { S.has = () => false; b.c.props = Object.assign({}, b.c.props, { app: Object.assign({}, b.c.props.app, { voice: false }) }); }
      S.stop();
      const n = said.length, part = b.c.state.part;
      wait(b, aside ? 5000 : 1500);
      if (said.length !== n) bad(where, 'it goes on speaking: ' + list(said.slice(n)));
      if (aside && b.c.state.part !== part) bad(where, 'it goes on to «' + b.c.state.part + '» with nobody there');
      if (aside) page.put('visible');
      else { const v = b.draw(); if (v.telling && v.rows.some((r) => !r.mute || !step(r))) bad(where, 'the sentences are not given their signs'); }
      const v = lead(b, w, me, 'end');
      if (v.told.papers.length !== 2) bad(where, 'the play does not come to its end');
    });
    S.has = has; page.put('visible');
  }));

  /* the focus of a keyboard or a screen reader, lost with the button it was on, goes to the first thing of each new
     step, and nowhere while it is on something; at the end it goes to «Jaha!» */
  [null, {}].forEach((on) => {
    const b = board('L1');
    attempt('the focus', b, () => {
      const goes = [], steps1 = ['tell', 'guess', 'tell', 'guess', 'card', 'hide'];
      let done = 0;
      document.activeElement = on;
      b.c.goRef({ focus() { goes.push(b.c.state.part); } });
      b.c.doneRef({ focus() { done++; } });
      b.draw(); run(500); b.draw();
      if (goes.length) bad('the focus', 'is moved as the game opens');
      lead(b, w, me, 'hide', 1);
      if (on ? goes.length : !same(goes, steps1)) bad('the focus', (on ? 'on something it' : 'it') + ' goes to ' + list(goes));
      lead(b, w, me, 'end');
      if (done !== 1) bad('the focus', 'goes to «Jaha!» ' + done + ' times');
    });
    delete document.activeElement;
  });

  /* on its own (a canvas, a screenshot) it is silent, the same game every time, and can be played to its end; the links
     are links */
  {
    const seen = [0, 1].map(() => {
      const b = board('L2', { alone: true }), cards = b.draw().cards.map((c) => c.key), lots = [];
      let stopped = 0;
      attempt('on its own', b, () => {
        lots.push(lead(b, w, me, 'tell').rows.map((r) => r.gn).join());
        const v = lead(b, w, me, 'end'), link = { preventDefault() { stopped++; } };
        v.close(link); wait(b, 600); b.draw().done(link);
        /* (but for the end card's own line, as every board has it; '' is a line without a clip) */
        if (stopped || !same(said.filter(Boolean), [own(V.star)]) || beeps.length || kept.length || ended.length) bad('on its own', 'it says ' + list(said.filter(Boolean)) + ', ends ' + list(ended) + ', and its links lead nowhere (' + stopped + ')');
      });
      return cards.concat(lots).join();
    });
    if (seen[0] !== seen[1]) bad('on its own', 'two boards deal two games');
  }

  /* beside an engine from before the game it stands at its end card, and beside one that lacks a help of a tap or of a
     size it is played as always */
  const lack = (on, k, f) => { const was = on[k]; delete on[k]; try { f(); } catch (e) { bad('beside an engine without ' + k, e.stack.split('\n').slice(0, 2).join(' ')); } on[k] = was; };
  ['mineOf', 'mineRows', 'mineLeft', 'mineGuess', 'mineLast', 'mineAsk', 'whoSays', 'listenSeq', 'LINES'].map((k) => [C, k]).concat([[C.LINES, 'mine'], [C.LINES, 'who']]).forEach(([on, k]) => lack(on, k, () => {
    const b = board('L2'), v = b.draw();
    if (!v.finished || v.playing || v.told.on || v.staged || v.hiding || v.options.length || v.dots.length) bad('beside an engine without ' + k, 'it does not stand at its end card');
    v.done(E);
    if (!same(ended, ['mine'])) bad('beside an engine without ' + k, '«Jaha!» ends ' + list(ended));
    b.close();
  }));
  ['hasty', 'idle', 'told', 'lost', 'sized', 'sampleOf'].forEach((k) => lack(C, k, () => {
    const n = problems.length;
    play(s, 'L2', MODES[0], { salt: 'lack', who: me, pick: PICKS[0], yes: ANSWERS[0], quick: true });
    if (problems.length > n) bad('beside an engine without ' + k, 'it is not played as always');
  }));
  {
    const b = board('L2');
    attempt('beside an app that keeps no star early', b, () => {
      b.c.props = Object.assign({}, b.c.props, { act: Object.assign({}, b.c.props.act, { won: undefined }) });
      lead(b, w, me, 'end'); wait(b, 600); b.draw().done(E);
      if (!same(ended, ['mine'])) bad('beside an app that keeps no star early', '«Jaha!» ends ' + list(ended));
    });
  }

  /* the deals: another order of the six at nearly every play, and for each animal many first lots; a false one refused
     comes back only where there is no other; and every way through them comes to its end */
  {
    const orders = new Set(), first = {}, got = {}, rate = (k) => 100 * got[k] / got.lots;
    /* what a child gives who hears nothing: by its place, by how it looks, by what there was to choose from before
       (was) and what of it was true (last) */
    const HABITS = { chance: (r) => r, 'the first': (r) => r.slice(0, 1), 'the second': (r) => r.slice(1, 2), 'the last': (r) => r.slice(-1), 'the shortest': (r) => r.slice().sort((a, b) => a.gn.length - b.gn.length).slice(0, 1),
      'the longest': (r) => r.slice().sort((a, b) => b.gn.length - a.gn.length).slice(0, 1), 'one that says not': (r) => r.filter((x) => x.not), 'one that does not': (r) => r.filter((x) => !x.not), 'one of two words': (r) => r.filter((x) => / /.test(x.gn)),
      'one that was not there before': (r, was) => r.filter((x) => !was.includes(x)), 'one like the last, with a not or without': (r, was, last) => r.filter((x) => last && x.not === last.not) };
    const count = (rows, a, was, last) => { got.lots = (got.lots || 0) + 1; Object.keys(HABITS).forEach((h) => { const some = HABITS[h](rows, was || [], last), of = some.length ? some : rows; got[h] = (got[h] || 0) + of.filter((x) => x.yes.includes(a)).length / of.length; }); };
    for (let k = 0; k < 60; k++) {
      const b = board('L2', { salt: 'deal' + k });
      orders.add(b.draw().cards.map((c) => c.key).join());
      six.forEach((a) => {
        const lot = (more) => { b.c.state = Object.assign({}, b.c.anew(0, []), { part: 'tell', who: a }, more); return b.c.renderVals().rows.map((r) => w.says.find((x) => x.gn === r.gn)); };
        const rows = lot({}), no = rows.find((x) => x.no.includes(a)), yes = rows.find((x) => x.yes.includes(a));
        (first[a] = first[a] || new Set()).add(rows.map((x) => x.key).join());
        /* (the same animal after its first clue, a false one refused before it) */
        const then = lot({ given: [yes.key], named: fit(w, [yes]).filter((x) => x !== a).slice(0, 1), refused: [no.key] });
        count(rows, a); count(then, a, rows, yes);
        const others = [...Array(40).keys()].some((i) => C.mineRows(w, a, [yes], 'other' + i).some((r) => !r.ok && r.say.key !== no.key));
        if (then.some((x) => x.key === no.key) && others) bad(s.id, '«' + a + '»: «' + no.gn + '», refused, is there again after «' + yes.gn + '»');
      });
      b.close();
    }
    Object.keys(HABITS).forEach((h) => { if (rate(h) > rate('chance') + 12) bad(s.id, 'who hears nothing and gives ' + h + ' gives a true one ' + rate(h).toFixed(1) + ' % of the time, by chance ' + rate('chance').toFixed(1)); });
    told.push('by habit a true one: ' + Object.keys(HABITS).map((h) => h + ' ' + rate(h).toFixed(1) + ' %').join(', '));
    /* every true sentence of every lot, for each of the six: he is wrong once at least, asks after nobody twice, and
       each way comes to a paper with one answer and no more clues than it has room for in a low window */
    let ways = 0, long = 0;
    for (let k = 0; k < 40; k++) {
      const b = board('L2', { salt: 'way' + k });
      six.forEach((a) => {
        const walk = (given, named) => {
          b.c.state = Object.assign({}, b.c.anew(0, []), { part: 'tell', who: a, given: given.map((x) => x.key), named });
          /* (the board keeps the sentences of one question; these are of another, after as many clues) */
          b.c.dealt = null;
          const at = '«' + a + '» after ' + list(given.map((x) => x.gn)) + ', ' + list(named), yes = b.c.renderVals().rows.map((r) => w.says.find((x) => x.gn === r.gn)).filter((x) => x.yes.includes(a));
          if (!yes.length || given.length >= C.MINE) { bad(at, 'nothing true is left to say'); return; }
          yes.forEach((x) => {
            const now1 = given.concat([x]), ask = C.mineGuess(w, a, now1, named, 'way' + k + now1.length), paper = now1.slice();
            if (ask && ask !== a) { if (named.includes(ask) || !fit(w, now1).includes(ask)) bad(at, 'told «' + x.gn + '» he asks after ' + ask); walk(now1, named.concat([ask])); return; }
            if (ask && !named.length) bad(at, 'told «' + x.gn + '» he knows it at once');
            for (let y = C.mineLast(w, a, paper); y; y = C.mineLast(w, a, paper)) paper.push(y);
            ways++; long = Math.max(long, paper.length);
            if (paper.length > 4 || paper.some((y) => !y.yes.includes(a)) || !same(fit(w, paper), [a])) bad(at, 'its paper says ' + list(paper.map((y) => y.gn)) + ', which fits ' + list(fit(w, paper)));
          });
        };
        walk([], []);
      });
      b.close();
    }
    told.push(ways + ' ways to tell a riddle, the longest with ' + long + ' clues on its paper');
    if (orders.size < 50) bad(s.id, 'only ' + orders.size + ' orders of the six over 60 plays');
    /* (of a butterfly little can be said that is sure from the start: two sentences, in two orders; a part named alone is
       no first clue) */
    if (six.some((a) => first[a].size < 2) || six.reduce((n, a) => n + first[a].size, 0) < 24) bad(s.id, 'the first lots over 60 plays: ' + list(six.map((a) => a + ' ' + first[a].size)));
  }

  /* how long it takes with the clips as long as they are, for a child who listens to all of it and touches two seconds
     after: two minutes at most */
  lasts('real');
  [false, true].forEach((again) => TRACKS.forEach((track) => {
    const b = board(track, { salt: 'clock', done: again ? { [s.id]: { meet: 1, mine: 1 } } : {} });
    attempt('the clock', b, () => {
      const from = now(), at = [];
      const quiet = (v) => { let last = now(), n = said.length; return until(b, 'silence', () => { if (said.length > n) { n = said.length; last = now() + S.ms(said[n - 1]); } return now() >= last + 2000 + (track === 'L1' && v ? 2500 : 0); }, 40000); };
      [0, 1].forEach((r) => {
        let v = until(b, 'who hides', (x) => x.hiding);
        quiet(); touch(b, () => v.cards.find((c) => c.key === me[r]).pick());
        for (;;) {
          v = until(b, 'the next thing to do', (x) => x.telling || x.asking || x.paper.on, 20000);
          quiet(v.telling || v.paper.on);
          if (v.telling) touch(b, () => v.rows.find((x) => w.says.find((y) => y.gn === x.gn).yes.includes(me[r])).pick());
          else if (v.asking) touch(b, () => v.keys[b.c.state.ask === me[r] ? 0 : 1].pick());
          else { touch(b, () => v.next.go()); break; }
        }
        at.push((now() - from) / 1000);
      });
      told.push('a ' + (again ? 'later' : 'first') + ' play on ' + track + ': ' + at.map((x, i) => Math.round(x - (at[i - 1] || 0))).join(' and ') + ' s');
      if (at[1] > 120 || at[0] < 20) bad('the clock', 'on ' + track + ' a play lasts ' + at[1] + ' s');
    });
  }));
  lasts();
});

if (Math.min(tired.yes, tired.no) < (tired.yes + tired.no) / 4) problems.push('before his last clue, with more than one left, he gives up ' + tired.yes + ' times and goes on ' + tired.no);
console.log(nights.length + ' night that throws the child\'s own riddle: ' + ends.all + ' riddles told on ' + TRACKS.length + ' tracks; wrong guesses ' + JSON.stringify(ends.wrong) + ', clues ' + JSON.stringify(ends.clues) + ', given up ' + ends.lost + ', one thing more ' + ends.more);
told.forEach((x) => console.log(x));
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

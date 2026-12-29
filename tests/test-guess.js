/* A child who listens to nothing, and answers by a rule: how often it is right at the first try, over many plays of
   every game where a word is heard or read and its answer picked among a few, as the boards deal them. A rule that
   were right much more often than chance would let a child win its star without the Guarani.
   - The picking and the catching games (Pick, Catch), on every night and track that has them. Whoever keeps off the
     pictures already right, or takes the one right longest ago, is right no more often than by chance: each word is
     asked twice, and one of the wrong pictures is from an earlier night (in Preescolar, the second time a word is
     asked, which then has other pictures than the first). Whoever also saw that the picture from an earlier night is
     never the right one is right about half the time: said here so that it does not grow.
   - What a task needs (Pick's «Mba'épa reikotevẽ?»): the same two rules, its four things asked in six rounds, the last
     one's first time at the end, beside those not needed yet.
   - The rhymes (Pick's «Ñe'ẽ opáva peteĩcha»): whoever takes one of tonight's pictures, for the poem's words are
     tonight's and most wrong cards are not; whoever keeps off the words heard or found before; and whoever does both,
     right about half the time: said here so that it does not grow.
   - The warm-up (Pick's recall), before every night of a grade played from its first, by a child who comes new to it
     and by one who has played the grade before: whoever keeps off the pictures right before in that warm-up, or takes
     one seen in it before and not right yet, is right little more often than by chance, though its words, five from
     3.º grado on, may be of one night (a word asked after the other half of its pair, the lamp turned off after the
     lamp turned on, is not counted: both are there both times, or the lamp alone would tell). And every picture of it
     is of a word that the child has met, also where nights were left out, or played in another order: a grown-up opened
     another unit, or the child began the next grade.
   - The fireflies, the day and why (Jars, Day, Why): whoever takes another jar each time, the one with the fewest
     lights or the one right longest ago; and so with the parts of the day, and with the reasons. And in the why game
     whoever knows all its pictures by heart: they tell who it is, not what is done.
   - The rhea in the sky (Stars): whoever keeps off the star just asked, takes one not lit yet, the one asked least or
     the one asked longest ago. Six stars, and five different ones first, as the bird is put together: such a rule is
     right less than one time in three.
   - The map of a tale's questions (Map): whoever sees by the window what is asked for (somebody, a place, a time) and
     keeps to the cards that could be it; or keeps off the pictures already in the windows; or takes one that was a
     wrong card before; or all of it at once. One wrong card of every question but a tale's first is the answer to an
     earlier one, so that the question word tells it off: half the time then, and never more. And whoever has played
     it before and knows one picture that is never the right one there (the scared face) keeps off that one too: said
     here so that it does not grow.
   It prints each rule's share. Usage: node tests/test-guess.js */
const child = require('./child.js');
const { C, open, steps, TRACKS } = child;
const problems = [], PLAYS = 6, DEALS = 1500;
const nights = steps().filter((s) => s.kind === 'night');
const share = {};
const add = (name, rule, part) => { const k = name + ' · ' + rule, x = share[k] = share[k] || [0, 0]; x[0] += part; x[1]++; };
const of = (name, rule) => { const x = share[name + ' · ' + rule] || [0, 0]; return x[1] ? 100 * x[0] / x[1] : NaN; };

/* ---------- a picture among a few ---------- */
let again = 0, same = 0;
nights.forEach((s) => TRACKS.forEach((track) => child.games(s, track).filter((g) => /^(pick|read|catch|use)$/.test(g)).forEach((game) => {
  const name = (game === 'catch' || game === 'use' ? game : 'pick') + (s.grade === 'pre' ? ', Preescolar' : ''), mine = s.data.words.map((w) => w.pic || w.gn);
  /* (one night alone has tasks: played more often) */
  for (let k = 0; k < (game === 'use' ? 20 : 1) * PLAYS; k++) {
    const b = open(game === 'catch' ? 'Catch' : 'Pick', s, track, { game, salt: 'guess' + k });
    b.draw();
    const rounds = game === 'catch' ? b.c.plan(b.c.view()).rounds.map((R) => [R.target.picKey, R.stars.filter(Boolean).map((x) => x.picKey)])
      : b.c.wordsList.map((w, r) => { b.c.state = Object.assign({}, b.c.state, { r }); return [w.picKey, b.c.renderVals().options.map((o) => o.key)]; });
    const last = {}, first = {};
    rounds.forEach(([right, all], r) => {
      /* the part of the rounds it wins: one in so many as its rule leaves */
      const take = (rule, keys) => add(name, rule, keys.indexOf(right) >= 0 ? 1 / keys.length : 0);
      const longest = (keys) => { const at = (x) => (x in last ? last[x] : -1), least = Math.min(...keys.map(at)); return keys.filter((x) => at(x) === least); };
      const some = (keys, or) => (keys.length ? keys : or), fresh = (keys) => some(keys.filter((x) => !(x in last)), keys);
      take('chance', all);
      take('off those already right', fresh(all));
      take('the one right longest ago', longest(all));
      take('off the stranger too', fresh(some(all.filter((x) => mine.indexOf(x) >= 0), all)));
      const now = all.slice().sort().join();
      if (right in first && game !== 'use') { again++; if (first[right] === now) same++; }
      first[right] = now; last[right] = r;
    });
    b.close();
  }
})));
['pick', 'pick, Preescolar', 'catch', 'catch, Preescolar', 'use'].forEach((name) => {
  const by = of(name, 'chance');
  ['off those already right', 'the one right longest ago'].forEach((rule) => { if (!(of(name, rule) <= by + 5)) problems.push(name + ': ' + rule + ', ' + of(name, rule).toFixed(1) + ' %, where chance is ' + by.toFixed(1)); });
  if (!(of(name, 'off the stranger too') <= 60)) problems.push(name + ': off the stranger too, ' + of(name, 'off the stranger too').toFixed(1) + ' %');
});
if (!(same / again <= 0.1)) problems.push('asked again, a word has the same pictures as before ' + same + ' times of ' + again);

/* ---------- the rhymes ---------- */
nights.filter((s) => TRACKS.some((t) => child.games(s, t).indexOf('rhyme') >= 0)).forEach((s) => {
  const name = s.id + ', the rhymes', mine = s.data.words.map((w) => w.pic || w.gn);
  for (let k = 0; k < DEALS; k++) {
    const was = [];
    C.rhymeRounds(s, TRACKS[k % 3], 'guess' + k).forEach((R) => {
      const all = R.options.map((o) => o.picKey), some = (keys, or) => (keys.length ? keys : or), fresh = (keys) => some(keys.filter((x) => was.indexOf(x) < 0), keys);
      const take = (rule, keys) => add(name, rule, keys.indexOf(R.right.picKey) >= 0 ? 1 / keys.length : 0), own = some(all.filter((x) => mine.indexOf(x) >= 0), all);
      take('chance', all);
      take("one of tonight's", own);
      take('off those heard or right before', fresh(all));
      take('both', fresh(own));
      was.push(R.cue.picKey, R.right.picKey);
    });
  }
  ["one of tonight's", 'off those heard or right before'].forEach((r) => { if (!(of(name, r) <= of(name, 'chance') + 8)) problems.push(name + ': ' + r + ', ' + of(name, r).toFixed(1) + ' %, where chance is ' + of(name, 'chance').toFixed(1)); });
  if (!(of(name, 'both') <= 60)) problems.push(name + ': both, ' + of(name, 'both').toFixed(1) + ' %');
});

/* ---------- the warm-up ---------- */
/* a warm-up as Pick deals it: each of its words asked among three pictures, all of words met (met: each picture, and its
   word) where two of those can stand beside it, with the other half of its pair where that was met too; how many it
   asks */
const could = (w, met) => {
  const l = [...met.keys()].filter((p) => p !== w.picKey && !C.alike(p, w.picKey) && !C.shows(w.picKey, p) && !C.holds(met.get(p), w.gn));
  return l.some((a) => l.some((b) => a !== b && !C.alike(a, b))) ? 2 : Math.min(1, l.length);
};
const warmUp = (s, track, st, salt, met, see) => {
  if (!C.recallWords(st, s).length) return 0;
  const b = open('Pick', s, track, Object.assign({}, st, { game: 'recall', salt, cur: s.id }));
  b.draw();
  b.c.wordsList.forEach((w, r) => {
    b.c.state = Object.assign({}, b.c.state, { r, wrong: [], right: false });
    const all = b.c.renderVals().options.map((o) => o.key), news = all.filter((x) => !met.has(x));
    if (all.length !== 3) problems.push(s.id + ' ' + track + ': a word of the warm-up is asked among ' + all.length + ' pictures');
    if (news.length > 2 - could(w, met)) problems.push(s.id + ' ' + track + ': the warm-up asks «' + w.gn + '» beside a picture of a night not played: ' + news.join(', '));
    const pair = C.CONTRAST[w.picKey], both = !!pair && met.has(pair);
    if (both && all.indexOf(pair) < 0) problems.push(s.id + ' ' + track + ': the warm-up asks «' + w.gn + '» without the other half of its pair, ' + pair);
    if (both) paired++;
    if (see) see(w, all, both && b.c.wordsList.slice(0, r).some((x) => x.picKey === pair));
  });
  const n = b.c.wordsList.length;
  b.close();
  return n;
};
const picsOf = (list) => new Map(list.flatMap((s) => s.data.words.map((w) => [w.pic || w.gn, w.gn])));
let warmed = 0, paired = 0;
/* (five words a night are more often of one night than three: played four times as often, to be held closer) */
C.ORDER().forEach((g, gi) => TRACKS.forEach((track) => { for (let k = 0; k < PLAYS * (C.recallMost(g) > 3 ? 4 : 1); k++) {
  const name = 'the warm-up of ' + C.recallMost(g);
  let st = C.sample(g, track, 0);
  if (k % 2 && gi) { const x = C.sample(C.ORDER()[gi - 1], track, 99); st.done = Object.assign({}, x.done); st.checks = Object.assign({}, x.checks); }
  const act = C.handlers(() => st, (fn) => { const x = fn(st); if (x) st = Object.assign({}, st, x); });
  const met = picsOf(C.sessions(C.ORDER()[gi - 1] || g).filter((s) => s.kind === 'night' && s.ready && st.done[s.id]));
  steps().filter((s) => s.grade === g && s.kind === 'night').forEach((s) => {
    const words = C.recallWords(st, s), got = [], seen = [];
    warmed += warmUp(s, track, st, 'guess' + k, met, (w, all, second) => {
      const some = (keys) => (keys.length ? keys : all), take = (rule, keys) => second || add(name, rule, keys.indexOf(w.picKey) >= 0 ? 1 / keys.length : 0);
      take('chance', all);
      take('off those already right', some(all.filter((x) => got.indexOf(x) < 0)));
      take('one seen before, not right yet', some(all.filter((x) => got.indexOf(x) < 0 && seen.indexOf(x) >= 0)));
      got.push(w.picKey); seen.push(...all);
    });
    words.forEach((w) => act.tried(w.gn, true, w.of));
    s.data.words.forEach((w) => { act.tried(w.gn, true); met.set(w.pic || w.gn, w.gn); });
    st.done = Object.assign({}, st.done, { [s.id]: Object.fromEntries(C.gamesFor(s, track).map((x) => [x, 1])) });
  });
} }));
[...new Set(C.ORDER().map((g) => 'the warm-up of ' + C.recallMost(g)))].forEach((name) => ['off those already right', 'one seen before, not right yet'].forEach((rule) => {
  if (of(name, 'chance') && !(of(name, rule) <= of(name, 'chance') + 2.5)) problems.push(name + ': ' + rule + ', ' + of(name, rule).toFixed(1) + ' %, where chance is ' + of(name, 'chance').toFixed(1));
}));
if (warmed < 1000) problems.push('only ' + warmed + ' words of warm-ups');
/* (after any night, played with all those before it or alone: another night of its unit, the next unit, the next grade) */
let odd = 0;
C.ORDER().forEach((g, gi) => TRACKS.forEach((track) => {
  const of = (h) => steps().filter((s) => s.grade === h && s.kind === 'night'), mine = of(g);
  mine.forEach((last, i) => [mine.slice(0, i + 1), [last]].forEach((had, alone) => {
    const done = {}, met = picsOf(had);
    had.forEach((s) => { done[s.id] = Object.fromEntries(C.gamesFor(s, track).map((x) => [x, 1])); });
    const next = [mine.find((s) => s.unit > last.unit), of(C.ORDER()[gi + 1])[0]].concat(alone ? mine.filter((s) => s.unit === last.unit && s !== last) : []);
    next.filter(Boolean).forEach((s) => { for (let k = 0; k < 2; k++) odd += warmUp(s, track, Object.assign(C.sample(s.grade, track, 0), { done }), 'odd' + k, met); });
  }));
}));
if (odd < 5000 || paired < 300) problems.push('only ' + odd + ' words of warm-ups after nights left out, ' + paired + ' of all beside the other half of their pair');

/* ---------- the jar, the part of the day, or the reason ---------- */
const RULES = {
  another: (was, m) => m.filter((j) => j !== was[was.length - 1]),
  'the one with fewest': (was, m) => { const n = (j) => was.filter((x) => x === j).length, least = Math.min(...m.map(n)); return m.filter((j) => n(j) === least); },
  'the one right longest ago': (was, m) => { const at = (j) => was.lastIndexOf(j), least = Math.min(...m.map(at)); return m.filter((j) => at(j) === least); }
};
/* (how much over chance each may be: with as many words for one jar as for the other, the one that has had fewer is
   somewhat the likelier) */
const OVER = { another: 10, 'the one with fewest': 18, 'the one right longest ago': 10 };
/* Why: whoever knows every picture of the game and does not listen. They see who it is, and know what for that one does
   things, and which of these were asked already in this play */
const SEEN = 'one still to come for whom one sees';
let dealt = 0;
nights.filter((s) => s.data.jars || s.data.day || s.data.whys).forEach((s) => {
  const name = s.id + (s.data.jars ? ', jars' : s.data.day ? ', the day' : ', why'), M = [...Array(s.data.jars ? s.data.jars.keys.length : 3).keys()];
  for (let k = 0; k < DEALS; k++) {
    const why = s.data.whys && C.whysPlan(s, 'guess' + k);
    const row = why ? why.asks.map((a) => why.words.findIndex((w) => w.gn === a.word.gn)) : s.data.jars ? C.jarsPlan(s, 'guess' + k).asks.map((a) => a.jar) : C.dayPlan(s, 'guess' + k).asks.map((a) => C.DAY.indexOf(a.when));
    Object.keys(RULES).forEach((r) => row.forEach((x, i) => { const l = RULES[r](row.slice(0, i), M); add(name, r, l.indexOf(x) >= 0 ? 1 / l.length : 0); }));
    if (why) why.asks.forEach((a, i) => {
      const l = [...new Set(s.data.whys.filter((x) => x.who === a.who && !why.asks.slice(0, i).some((y) => y.scene === x.scene)).map((x) => x.word))];
      add(name, SEEN, l.indexOf(a.word.gn) >= 0 ? 1 / l.length : 0);
    });
    dealt++;
  }
  Object.keys(RULES).concat(s.data.whys ? SEEN : []).forEach((r) => { if (!(of(name, r) <= 100 / M.length + (OVER[r] || 10))) problems.push(name + ': ' + r + ', ' + of(name, r).toFixed(1) + ' %, where chance is ' + (100 / M.length).toFixed(1)); });
});
/* the star of the part asked */
nights.filter((s) => s.data.stars).forEach((s) => {
  const name = s.id + ', the stars', M = s.data.stars.map((x) => x.part);
  for (let k = 0; k < DEALS; k++) {
    const P = C.starsPlan(s, 'guess' + k), row = P.asks.map((a) => a.part);
    Object.keys(RULES).forEach((r) => row.forEach((x, i) => { const l = RULES[r](row.slice(0, i), M); add(name, r, l.indexOf(x) >= 0 ? 1 / l.length : 0); }));
    row.forEach((x, i) => { const l = i < P.wake ? M.filter((m) => row.slice(0, i).indexOf(m) < 0) : RULES.another(row.slice(0, i), M); add(name, 'one not lit yet', l.indexOf(x) >= 0 ? 1 / l.length : 0); });
    dealt++;
  }
  Object.keys(RULES).concat('one not lit yet').forEach((r) => { if (!(of(name, r) <= 100 / 3)) problems.push(name + ': ' + r + ', ' + of(name, r).toFixed(1) + ' %, where chance is ' + (100 / M.length).toFixed(1)); });
});
/* the map: each tale's questions in the order they are asked, as the board deals their cards */
let mapped = 0;
nights.filter((s) => TRACKS.some((t) => child.games(s, t).indexOf('wh') >= 0)).forEach((s) => {
  const track = TRACKS.find((t) => child.games(s, t).indexOf('wh') >= 0), name = s.id + ', the map';
  /* the pictures of its cards that are the answer to nothing it asks */
  const asks = C.talesOf(s).reduce((r, t) => r.concat(t.asks), []), answers = asks.map((a) => a.right.picKey);
  const never = [...new Set(asks.reduce((r, a) => r.concat(a.foils.map((f) => f.picKey)), []))].filter((x) => answers.indexOf(x) < 0);
  for (let k = 0; k < 40 * PLAYS; k++) {
    const b = open('Map', s, track, { game: 'wh', salt: 'guess' + k });
    b.draw();
    C.talesOf(s).forEach((tale, t) => {
      const inWindow = {}, wrong = {}, some = (keys, or) => (keys.length ? keys : or);
      C.kindsOf(tale).forEach((wh, q) => {
        b.c.state = Object.assign({}, b.c.state, { t, q, wrong: [], right: false });
        const a = tale.asks.find((x) => x.wh === wh), all = b.c.renderVals().options.map((o) => o.key), right = a.right.picKey;
        const take = (rule, keys) => add(name, rule, keys.indexOf(right) >= 0 ? 1 / keys.length : 0);
        const kind = all.filter((x) => x === right || a.foils.some((f) => f.picKey === x)), left = some(all.filter((x) => !inWindow[x]), all), back = some(left.filter((x) => wrong[x]), left);
        take('chance', all);
        take('of the kind asked for', kind);
        take('off those in the windows', left);
        take('one that was wrong before', back);
        take('all three', some(back.filter((x) => kind.indexOf(x) >= 0), kind));
        never.forEach((n) => { const off = left.filter((x) => kind.indexOf(x) >= 0 && x !== n); take('off ' + n, some(off, kind)); });
        all.forEach((x) => { if (x !== right) wrong[x] = true; });
        inWindow[right] = true; mapped++;
      });
    });
    b.close();
  }
  ['of the kind asked for', 'off those in the windows', 'one that was wrong before', 'all three'].forEach((r) => { if (!(of(name, r) <= 50)) problems.push(name + ': ' + r + ', ' + of(name, r).toFixed(1) + ' %, where chance is ' + of(name, 'chance').toFixed(1)); });
  never.forEach((n) => { if (!(of(name, 'off ' + n) <= 60)) problems.push(name + ': off ' + n + ', which is never the answer, ' + of(name, 'off ' + n).toFixed(1) + ' %'); });
});
if (!mapped) problems.push('no map was played');
if (!Object.keys(share).some((k) => /, the rhymes · /.test(k)) || !share['use · chance']) problems.push('no rhymes, or no tasks, were played');
if (dealt < 3 * DEALS || again < 500) problems.push('only ' + dealt + ' deals and ' + again + ' words asked again');

const names = [...new Set(Object.keys(share).map((k) => k.split(' · ')[0]))];
names.forEach((n) => console.log(n + ': ' + Object.keys(share).filter((k) => k.split(' · ')[0] === n).map((k) => k.split(' · ')[1] + ' ' + (100 * share[k][0] / share[k][1]).toFixed(1) + ' %').join(', ')));
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

/* A child who listens to nothing, and answers by a rule: how often it is right at the first try, over many plays of
   every game where a word is heard or read and its answer picked among a few, as the boards deal them. A rule that
   were right much more often than chance would let a child win its star without the Guarani.
   - The picking and the catching games (Pick, Catch), on every night and track that has them. Whoever keeps off the
     pictures already right, or takes the one right longest ago, is right no more often than by chance: each word is
     asked twice, and one of the wrong pictures is from an earlier night (in Preescolar, the second time a word is
     asked, which then has other pictures than the first). Whoever also saw that the picture from an earlier night is
     never the right one is right about half the time: said here so that it does not grow.
   - The fireflies and the day (Jars, Day): whoever takes another jar each time, the one with the fewest lights or the
     one right longest ago; and so with the parts of the day.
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
nights.forEach((s) => TRACKS.forEach((track) => child.games(s, track).filter((g) => /^(pick|read|catch)$/.test(g)).forEach((game) => {
  const name = (game === 'catch' ? 'catch' : 'pick') + (s.grade === 'pre' ? ', Preescolar' : ''), mine = s.data.words.map((w) => w.pic || w.gn);
  for (let k = 0; k < PLAYS; k++) {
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
      if (right in first) { again++; if (first[right] === now) same++; }
      first[right] = now; last[right] = r;
    });
    b.close();
  }
})));
['pick', 'pick, Preescolar', 'catch', 'catch, Preescolar'].forEach((name) => {
  const by = of(name, 'chance');
  ['off those already right', 'the one right longest ago'].forEach((rule) => { if (!(of(name, rule) <= by + 5)) problems.push(name + ': ' + rule + ', ' + of(name, rule).toFixed(1) + ' %, where chance is ' + by.toFixed(1)); });
  if (!(of(name, 'off the stranger too') <= 60)) problems.push(name + ': off the stranger too, ' + of(name, 'off the stranger too').toFixed(1) + ' %');
});
if (!(same / again <= 0.1)) problems.push('asked again, a word has the same pictures as before ' + same + ' times of ' + again);

/* ---------- the jar, or the part of the day ---------- */
const RULES = {
  another: (was, m) => m.filter((j) => j !== was[was.length - 1]),
  'the one with fewest': (was, m) => { const n = (j) => was.filter((x) => x === j).length, least = Math.min(...m.map(n)); return m.filter((j) => n(j) === least); },
  'the one right longest ago': (was, m) => { const at = (j) => was.lastIndexOf(j), least = Math.min(...m.map(at)); return m.filter((j) => at(j) === least); }
};
/* (how much over chance each may be: with as many words for one jar as for the other, the one that has had fewer is
   somewhat the likelier) */
const OVER = { another: 10, 'the one with fewest': 18, 'the one right longest ago': 10 };
let dealt = 0;
nights.filter((s) => s.data.jars || s.data.day).forEach((s) => {
  const name = s.id + (s.data.jars ? ', jars' : ', the day'), M = [...Array(s.data.jars ? s.data.jars.keys.length : 3).keys()];
  for (let k = 0; k < DEALS; k++) {
    const row = s.data.jars ? C.jarsPlan(s, 'guess' + k).asks.map((a) => a.jar) : C.dayPlan(s, 'guess' + k).asks.map((a) => C.DAY.indexOf(a.when));
    Object.keys(RULES).forEach((r) => row.forEach((x, i) => { const l = RULES[r](row.slice(0, i), M); add(name, r, l.indexOf(x) >= 0 ? 1 / l.length : 0); }));
    dealt++;
  }
  Object.keys(RULES).forEach((r) => { if (!(of(name, r) <= 100 / M.length + OVER[r])) problems.push(name + ': ' + r + ', ' + of(name, r).toFixed(1) + ' %, where chance is ' + (100 / M.length).toFixed(1)); });
});
if (dealt < 3 * DEALS || again < 500) problems.push('only ' + dealt + ' deals and ' + again + ' words asked again');

const names = [...new Set(Object.keys(share).map((k) => k.split(' · ')[0]))];
names.forEach((n) => console.log(n + ': ' + Object.keys(share).filter((k) => k.split(' · ')[0] === n).map((k) => k.split(' · ')[1] + ' ' + (100 * share[k][0] / share[k][1]).toFixed(1) + ' %').join(', ')));
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

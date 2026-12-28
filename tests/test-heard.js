/* What Mborevi'i says is heard to its end: nothing that comes by itself begins over a word still being said, not once an
   answer is praised with it, nor after a mistake, when what the picture tapped is called and then the word comes again,
   nor as the end card comes. (What a child taps may cut him off: that is their own tap's doing.)
   - Every game with rounds, on every night that has it, the words from before and every big star too, with each clip as
     long as it is in the app: the longest word is 2.6 seconds.
   - The games that wait for the word itself, again, with every word 3.2 seconds long: a longer one is not cut off
     either. (The star catching, «sí o no», the letters and the words to build wait a time of their own, which the
     first part holds to be enough for the words they have.)
   Usage: node tests/test-heard.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const K = require('./child.js');
const { C, TRACKS, open, pass, hand } = K;
const { PLAYERS, SCREEN, roundOf, MOMENT } = require('./answers.js');
const problems = [];
const check = (what, ok, got) => { if (!ok && problems.length < 60) problems.push(what + (got === undefined ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)))); return !!ok; };
const steps = K.steps();
/* each night's games, on the first track that has each, and each unit's big star */
const plays = steps.flatMap((s) => {
  if (s.kind === 'check') return [[s, 'L2', 'check']];
  const had = {};
  return TRACKS.flatMap((t) => K.games(s, t).concat(C.recallWords(Object.assign(C.sample(s.grade, t, C.sessions(s.grade).findIndex((x) => x.id === s.id)), { cur: s.id }), s, t).length ? ['recall'] : [])
    .filter((g) => PLAYERS[g] && !had[g] && (had[g] = 1)).map((g) => [s, t, g]));
});
/* a game played to its end: every third round missed once, then each round right, whatever is said heard before the
   next tap. In a big star the cards are tried one after another */
let taps = 0;
const play = ([s, t, game], salt) => {
  const P = game === 'check' ? null : PLAYERS[game](s), where = game + ' at ' + s.id + ' ' + t;
  const b = open(P ? SCREEN(game) : 'Check', s, t, { game: P ? game : null, salt });
  const right = (v) => (P ? P.right(v, b)[0] : (v.options.find((o) => o.off !== 'true') || {}).pick);
  hand(300);
  let v = pass(b, 6000), n = 0;
  for (; n < 60 && !v.finished; n++) {
    const w = P && n % 3 === 0 ? P.wrong(v, b) : null;
    if (w) { hand(700); w(); v = pass(b, 7500); }
    const r = right(v);
    if (!r) break;
    hand(700); r(); v = pass(b, 7500 + (MOMENT[game] || 0));
  }
  taps += n;
  check(where + ': over', v.finished && n > 1, roundOf(v));
  check(where + ': no word is cut off by what is said next', !K.cuts.length, K.cuts);
  b.close();
};
K.lasts('real');
let longest = ['', 0];
steps.forEach((s) => (s.kind === 'night' ? s.data.words.concat(s.data.steps || [], s.data.sentences || [], s.data.day || [], s.data.stars || [], s.data.whys || []) : []).forEach((w) => { const k = 'w:' + C.fold(w.gn), ms = K.S.ms(k); if (ms > longest[1]) longest = [w.gn, ms]; }));
check('the clips are as long as they are in the app', longest[1] > 2000 && longest[1] < 3200, longest);
plays.forEach((x) => play(x, 'h'));
const all = taps;
K.lasts(3200);
const did = {};
plays.filter(([, , g]) => !/^(catch|yesno|letters|build)$/.test(g) && (did[g] = (did[g] || 0) + 1) < 3).forEach((x) => play(x, 'l'));
K.lasts();
check('the games were played', plays.length > 200 && Object.keys(did).length > 9, [plays.length, Object.keys(did)]);
console.log(plays.length + ' games and big stars played with each clip as long as it is (the longest, «' + longest[0] + '», ' + longest[1] + ' ms), ' + all + ' answers; ' + (taps - all) + ' more with words of 3.2 seconds');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

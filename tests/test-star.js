/* The star of a game is kept on the phone as its end card comes, not only as the card is left: a page closed there, or
   loaded again by a phone short of memory, has it (tpCourse's act.won, and act.finish and act.checked after it).
   - Every board with an end card says so once, as the card comes: a game its star, the big star its count. The card
     goes on saying what it came with when another copy of the app brings that star back to this one.
   - What is then on the phone is what leaving the card writes: the star, whether the night was played by ear or read,
     the night's end and its words with its last game, the big star's small ones. What the app remembers is as it was.
   - Leaving the card does what it did before: the new star lands on the night's list, Mborevi'i walks on, a big star
     lights; also when another copy of the app wrote meanwhile, and this one took what is kept in between. A game played
     again lands nothing, and after the first of two stories told in one visit the star is still new.
   - The app drawn again with the card up (its voice file failed) writes back nothing it had from before the card: the
     order the words were asked in stays the new one.
   - The words from before have no star, and keep none; and a card that was up says nothing about the next game.
   Usage: node tests/test-star.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const K = require('./child.js');
const { C, TRACKS, open, run, ended, kept, steps, games } = K;
const problems = [];
const check = (what, ok, got) => { if (!ok && problems.length < 60) problems.push(what + (got === undefined ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)))); return !!ok; };
const NIGHTS = steps().filter((s) => s.kind === 'night'), STARS = steps().filter((s) => s.kind === 'check');

/* ---------- the boards: each one that tells the app that it is over ---------- */
const withCard = fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f) && /\bact\.(finish|checked)\(/.test(fs.readFileSync('project/' + f, 'utf8'))).map((f) => f.replace('.dc.html', ''));
const seen = {};
NIGHTS.concat(STARS).forEach((s) => TRACKS.forEach((t) => (s.kind === 'check' ? ['check'] : games(s, t)).forEach((g) => {
  const board = g === 'check' ? 'Check' : C.GAMES[g].screen;
  if (withCard.indexOf(board) < 0 || seen[g]) return;
  seen[g] = board;
  const b = open(board, s, t, { game: g === 'check' ? null : g });
  let v = b.draw();
  check(board + ' (' + g + ') keeps no star while it is played', kept.length === 0, kept);
  /* (its last round over, whatever each board calls that) */
  b.c.setState(Object.assign({ finished: true, over: true, first: 3 }, board === 'Make' ? { part: 'end' } : {}));
  v = b.draw(); v = b.draw();
  const n = g === 'check' ? b.c.qList.length : 0;
  check(board + ' (' + g + ') has its star kept as its card comes, once', v.finished && kept.join() === (n ? 'won 3/' + n : 'won') && !ended.length, [kept, ended]);
  const says = () => JSON.stringify([b.c.endLine, b.draw()], (k, x) => (typeof x === 'function' ? undefined : x));
  const before = says(), was = b.c.props.app;
  const got = g === 'check' ? { checks: Object.assign({}, was.checks, { [s.id]: { stars: 1, score: 3, of: n } }) } : { done: Object.assign({}, was.done, { [s.id]: Object.assign({}, (was.done || {})[s.id], { [g]: 1 }) }) };
  b.c.props = Object.assign({}, b.c.props, { app: Object.assign({}, was, got) });
  check(board + ' (' + g + '): its card says the same once another copy of the app has brought its star here', says() === before, says().slice(0, 300));
  b.close();
})));
check('every board with an end card was seen: ' + withCard.join(', '), withCard.every((b) => Object.keys(seen).some((g) => seen[g] === b)), withCard.filter((b) => !Object.keys(seen).some((g) => seen[g] === b)));

/* ---------- the record ---------- */
const STORE = {};
global.localStorage = { getItem: (k) => (k in STORE ? STORE[k] : null), setItem: (k, v) => { STORE[k] = String(v); }, removeItem: (k) => { delete STORE[k]; } };
window.localStorage = global.localStorage;
window.__tpSite = { key: 'tp-star', build: () => 'one' };
window.__tpRecall = true;
/* an app on the path, with what the steps before left; every change kept, as App.dc.html does */
const app = (s, track, more) => {
  Object.keys(STORE).forEach((k) => { delete STORE[k]; });
  C.restore();
  const at = C.sessions(s.grade).findIndex((x) => x.id === s.id);
  const a = { st: Object.assign(C.fresh(), C.sample(s.grade, track, at), { started: true, home: s.grade, screen: 'Main', warmed: s.id }, more || {}) };
  a.act = C.handlers(() => a.st, (fn) => { const p = fn(a.st); if (p) a.st = Object.assign({}, a.st, p); C.store(a.st); });
  a.do = (name, ...x) => { run(1000); a.act[name](...x); return a.st; };
  C.store(a.st);
  return a;
};
const rec = () => JSON.parse(STORE['tp-star'] || '{}');
/* what is kept of a step (done, checks), under the name it is kept by */
const mine = (s, of) => ((rec()[of] || {})[s.grade] || {})[C.keptName(s).slice(s.grade.length + 1)] || {};
const bare = (st) => JSON.stringify(Object.assign({}, st, { earned: st.earned && Object.assign({}, st.earned, { at: 0 }), walk: st.walk && Object.assign({}, st.walk, { at: 0 }) }));
/* another copy of the app writes (its own star, elsewhere), and this one takes what is kept, as at a 'storage' event */
const other = (a) => {
  const r = rec();
  r.done = Object.assign({}, r.done, { zz: { zz1: { meet: 1 } } });
  STORE['tp-star'] = JSON.stringify(r);
  const got = C.withKept(a.st);
  if (got) a.st = Object.assign({}, a.st, got);
};
let cards = 0, lands = 0, walks = 0, lit = 0;
NIGHTS.concat(STARS).forEach((s) => TRACKS.forEach((t) => {
  const list = s.kind === 'check' ? [null] : games(s, t);
  /* the night from its first game to its last: without the card's word (as before), with it, and with another copy
     writing while the card is up */
  const plays = [0, 1, 2].map((how) => {
    const a = app(s, t), left = [];
    list.forEach((g) => {
      const where = s.id + ' ' + t + ' ' + (g || 'big star');
      a.do('open', s.id);
      if (g) a.do('open', s.id, g);
      const was = JSON.stringify(a.st), had = JSON.stringify([rec().done, rec().checks, rec().asked]);
      if (how) {
        cards++;
        if (g) a.act.won(); else a.act.won(7, 10);
        check(where + ': the app itself is as it was while the card is up', JSON.stringify(a.st) === was);
        const now = JSON.stringify([rec().done, rec().checks, rec().asked]);
        check(where + ': its star is on the phone as the card comes', now !== had);
        /* (drawn again as it is, as when its voice file fails) */
        C.store(a.st);
        check(where + ': the app drawn again with the card up puts nothing back', JSON.stringify([rec().done, rec().checks, rec().asked]) === now, rec().asked);
        if (how === 2) other(a);
      }
      const before = [rec().done, rec().checks, rec().asked];
      if (g) a.do('finish', g); else a.do('checked', 7, 10);
      if (how === 1) check(where + ': the card left, what is kept is what it kept', JSON.stringify([rec().done, rec().checks, rec().asked]) === JSON.stringify(before), [mine(s, 'done'), mine(s, 'checks')]);
      left.push(bare(Object.assign({}, a.st, { done: null, checks: null, asked: null })) + JSON.stringify([(a.st.done || {})[s.id], (a.st.checks || {})[s.id], a.st.asked]));
      if (how === 1) { if (a.st.earned) lands++; if (a.st.walk) walks++; if (a.st.screen === 'Shine' || (a.st.checks || {})[s.id]) lit++; }
    });
    /* once more, played before: nothing new lands */
    a.do('open', s.id);
    if (list[0]) { a.do('open', s.id, list[0]); if (how) a.act.won(); a.do('finish', list[0]); check(s.id + ' ' + t + ' ' + list[0] + ', played again: no star lands', !a.st.earned && a.st.screen === 'Tonight', [a.st.earned, a.st.screen]); }
    else { if (how) a.act.won(3, 10); a.do('checked', 3, 10); check(s.id + ' ' + t + ', played again with fewer right: its small stars stay', a.st.checks[s.id].stars === 2 && mine(s, 'checks').stars === 2, [a.st.checks[s.id], mine(s, 'checks')]); }
    return left;
  });
  plays[0].forEach((x, i) => [1, 2].forEach((how) => check(s.id + ' ' + t + ' ' + (list[i] || 'big star') + ': left, the card does what it did' + (how > 1 ? ' (another copy having written meanwhile)' : ''), plays[how][i] === x, plays[how][i].slice(0, 400) + ' … was ' + x.slice(0, 400))));
}));
check('stars landed, he walked and big stars lit', lands > 200 && walks > 60 && lit > 60, [lands, walks, lit]);

/* two stories in one visit: the card comes twice, and the star is still new when it is left */
{
  const s = NIGHTS.find((x) => games(x, 'L2').indexOf('make') >= 0), a = app(s, 'L2');
  a.do('open', s.id); a.do('open', s.id, 'make');
  a.act.won(); other(a); a.act.won();
  a.do('finish', 'make');
  check('two stories in one visit: the star lands', a.st.earned && a.st.earned.kind === 'make', a.st.earned);
}
/* the words from before: no star; and a card that was up says nothing about the next game */
{
  const s = NIGHTS.filter((x) => x.grade === 'g1')[4], a = app(s, 'L2', { warmed: '' });
  a.do('open', s.id); a.do('open', s.id, 'meet');
  check('the night opens on the words from before', a.st.game === 'recall', a.st.game);
  const was = STORE['tp-star'];
  a.act.won();
  check('the words from before keep no star', STORE['tp-star'] === was);
  a.do('finish', 'pick');
  a.act.won();
  check('…and the first game does', mine(s, 'done').meet === 1 && !mine(s, 'done').recall, mine(s, 'done'));
  /* (left by the page itself, which draws the app again: the card never closed) */
  a.st = Object.assign({}, a.st, C.restore(), { screen: 'Main' });
  a.do('open', s.id); a.do('open', s.id, 'meet');
  a.do('finish', 'meet');
  check('a card never closed: played again, its game lands no star', a.st.earned === null, a.st.earned);
}
console.log(cards + ' end cards of ' + NIGHTS.length + ' nights and ' + STARS.length + ' big stars, on three tracks; ' + Object.keys(seen).length + ' games on ' + withCard.length + ' boards');
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('no problems');

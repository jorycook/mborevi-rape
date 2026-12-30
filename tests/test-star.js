/* The star of a game is kept on the phone as its end card comes, not only as the card is left: a page closed there, or
   loaded again by a phone short of memory, has it (tpCourse's act.won, and act.finish and act.checked after it).
   - Every board with an end card says so once, as the card comes: a game its star, the big star its count. The card
     goes on saying what it came with, a star new to the child, as the app draws it again and again, and when another
     copy of the app brings that star back to this one. Neither its button nor Back silences what is being said (its
     «Iporãite!»): the app may let a tap there pass.
   - What is then on the phone is what leaving the card writes: the star, whether the night was played by ear or read,
     the night's end and its words with its last game, the big star's small ones. What the app remembers is as it was.
   - Leaving the card does what it did before: the new star lands on the night's list, Mborevi'i walks on, a big star
     lights; also when another copy of the app wrote meanwhile, and this one took what is kept in between. A game played
     again lands nothing, and after the first of two stories told in one visit the star is still new.
   - The app drawn again with the card up (its voice file failed) writes back nothing it had from before the card: the
     order the words were asked in stays the new one. On a phone that was full meanwhile, all it could not keep is kept
     then, once there is room: that order too.
   - The words from before have no star, and keep none; and a card that was up says nothing about the next game.
   - The card stays in its own first moment, whoever taps; its button lies where the last «Upéi» was, and a finger that
     goes on drumming there (three taps or more, less than 0.8 seconds apart) has it before it for a second and a half:
     the star would be gone before anybody saw it. Any other tap leaves it, on that spot too; the phone's Back always
     does. The screen of the big star does the same, from the moment its star has landed.
   Usage: node tests/test-star.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const K = require('./child.js');
const { C, S, TRACKS, open, run, ended, kept, steps, games } = K;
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
  b.c.setState(Object.assign({ finished: true, over: true, first: 3 }, board === 'Make' || board === 'Verse' ? { part: 'end', star: true } : {}));
  const card = (x) => JSON.stringify([b.c.endLine, x.fresh, x.praise, x.announce]), came = card(b.c.renderVals());
  v = b.draw(); v = b.draw();
  const n = g === 'check' ? b.c.qList.length : 0;
  check(board + ' (' + g + '): its card goes on saying what it came with', card(v) === came, came + ' became ' + card(v));
  if (!n) check(board + ' (' + g + '): its card says the star is new', v.fresh === true && /Rehupyty peteĩ mbyja\./.test(v.praise) && b.c.endLine === C.VOICE.star, card(v));
  check(board + ' (' + g + ') has its star kept as its card comes, once', v.finished && kept.join() === (n ? 'won 3/' + n : 'won') && !ended.length, [kept, ended]);
  const says = () => JSON.stringify([b.c.endLine, b.draw()], (k, x) => (typeof x === 'function' ? undefined : x));
  const before = says(), was = b.c.props.app;
  const got = g === 'check' ? { checks: Object.assign({}, was.checks, { [s.id]: { stars: 1, score: 3, of: n } }) } : { done: Object.assign({}, was.done, { [s.id]: Object.assign({}, (was.done || {})[s.id], { [g]: 1 }) }) };
  b.c.props = Object.assign({}, b.c.props, { app: Object.assign({}, was, got) });
  check(board + ' (' + g + '): its card says the same once another copy of the app has brought its star here', says() === before, says().slice(0, 300));
  let ways = 0;
  ['done', 'forward', 'close'].forEach((k) => {
    v = b.draw(); ended.length = 0; run(1000);
    S.play('u:iporaite!'); run(100);
    if (!v[k]) return;
    v[k](K.E);
    if (ended.length && ++ways) check(board + ' (' + g + '): «' + k + '» on its card leaves what is being said', S.at() === 100, S.at());
  });
  check(board + ' (' + g + '): its card is left by its button and by its cross, or Back', ways > 1, ways);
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
/* a full phone: a night played, and the first game of the next one to its card, with nothing kept; once there is room
   the app, drawn again, keeps it all */
{
  const two = NIGHTS.filter((x) => x.grade === 'g1').slice(3, 5), a = app(two[0], 'L2'), was = JSON.stringify(rec().asked), set = localStorage.setItem;
  localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  games(two[0], 'L2').forEach((g) => { a.do('open', two[0].id); a.do('open', two[0].id, g); a.act.won(); a.do('finish', g); });
  a.st.warmed = two[1].id;
  a.do('open', two[1].id); a.do('open', two[1].id, 'meet');
  a.act.won();
  const asked = JSON.stringify(a.st.asked);
  check('on a full phone the words asked are remembered, not kept', asked !== was && JSON.stringify(rec().asked) === was, [was, asked]);
  localStorage.setItem = set;
  C.store(a.st);
  check('…and kept in their new order once there is room, though a card had come meanwhile', JSON.stringify(rec().asked) === asked, rec().asked);
  a.do('finish', 'meet');
  check('…and that card\'s star as it is left', mine(two[1], 'done').meet === 1 && games(two[0], 'L2').every((g) => mine(two[0], 'done')[g]), [mine(two[0], 'done'), mine(two[1], 'done')]);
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
/* one tap too many on a card that has just come: a star of a night, of a big star, and the big star's own screen */
{
  const s = NIGHTS.find((x) => x.grade === 'g1'), big = STARS.find((x) => x.grade === 'g1'), HERE = 5, AWAY = 27;
  /* the last thing tapped, at HERE, brings the card (gap: the third tap there, each gap ms after the one before); then
     taps on its button: [ms after the one before, its place]… What comes back is how old the card was when one of them
     left it, 0 if none did */
  const brings = (gap) => { K.hand(1500, HERE); if (gap) { K.hand(gap, HERE); K.hand(gap, HERE); } };
  const leave = (step, taps, gap) => {
    const g = step.kind === 'check' ? null : 'meet', a = app(step, 'L2', { warmed: step.id });
    a.do('open', step.id); if (g) a.do('open', step.id, g);
    brings(gap);
    if (g) a.act.won(); else a.act.won(7, 10);
    let age = 0;
    for (const [ms, at] of taps) {
      age += ms;
      K.hand(ms, at);
      if (g) a.act.finish(g); else a.act.checked(7, 10);
      if (a.st.screen !== (g ? C.screenOf(g, step) : 'Check')) return age;
    }
    return 0;
  };
  /* the board of the lit star, its star flown in, tapped the same way */
  const shine = (taps, gap) => {
    brings(gap);
    const b = open('Shine', big, 'L2');
    let age = 0;
    for (const [ms, at] of taps) {
      age += ms;
      for (let t = 0; t < ms; t += 10) run(10);
      K.hand(0, at);
      b.draw().cta.go(K.E);
      if (ended.length) break;
    }
    b.close();
    return ended.length ? age : 0;
  };
  const again = (ms, n) => new Array(n || 40).fill([ms, HERE]);
  [['a game\'s card', (t, gap) => leave(s, t, gap), 0], ['the big star\'s card', (t, gap) => leave(big, t, gap), 0], ['the lit star', shine, 760]].forEach(([what, go, from]) => {
    check(what + ' stays for a second tap 300 ms after the one that brought it', go([[from + 300, HERE]]) === 0);
    check(what + ': and for one elsewhere, in its first moment', go([[from + 550, AWAY]]) === 0);
    check(what + ': a tap elsewhere leaves it once it is there', go([[from + 700, AWAY]]) === from + 700, go([[from + 700, AWAY]]));
    [650, 900, 1150].forEach((ms) => check(what + ': …and so does one where the last one was, ' + ms + ' ms after it came', go([[from + ms, HERE]]) === from + ms, go([[from + ms, HERE]])));
    [150, 300, 450, 600, 750].forEach((gap) => { const got = go(again(gap), gap); check(what + ': a finger that drums every ' + gap + ' ms has it before it for a second and a half', got >= from + 1500 && got < from + 1500 + gap, got); });
    [850, 1000].forEach((gap) => { const got = go(again(gap), gap); check(what + ': one that taps every ' + gap + ' ms leaves it at its first tap once it is there', got >= from + 600 && got < from + 600 + gap, got); });
    check(what + ': one tap too many, then a rest: the next one leaves it', go([[from + 300, HERE], [1300, HERE]]) === from + 1600, go([[from + 300, HERE], [1300, HERE]]));
  });
  check('the lit star: a tap while its star still flies leaves nothing', shine([[400, AWAY]]) === 0);
  /* the phone's Back, right after the card came: it does what the card's button does */
  const a = app(s, 'L2', { warmed: s.id });
  a.do('open', s.id); a.do('open', s.id, 'meet');
  K.hand(1500, HERE); a.act.won(); run(50);
  a.act.leave = () => a.act.finish('meet');
  a.act.back();
  check('the phone\'s Back leaves a card that has just come', a.st.screen === 'Tonight' && !!a.st.earned && a.st.earned.kind === 'meet', [a.st.screen, a.st.earned]);
  /* a card left by the page itself holds nothing of the next one: a game opened again closes at once by its own card */
  a.do('open', s.id, 'meet'); K.hand(1500, HERE); a.act.won();
  K.hand(1000, AWAY); a.act.open(s.id, 'meet'); K.hand(100, HERE); a.act.finish('meet');
  check('a card that was up holds back nothing of a game opened after it', a.st.screen === 'Tonight', a.st.screen);
}
console.log(cards + ' end cards of ' + NIGHTS.length + ' nights and ' + STARS.length + ' big stars, on three tracks; ' + Object.keys(seen).length + ' games on ' + withCard.length + ' boards');
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('no problems');

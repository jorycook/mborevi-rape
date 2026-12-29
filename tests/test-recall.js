/* Words that come back («Nemandu'ápa?», tpCourse.RECALL): the few words of nights played before that a night not begun
   yet opens with.
   - Which words (tpCourse.recallWords), on every night and track with all before it played: three, and from 3.º grado
     on five (tpCourse.recallMost), or as many as the nights before have; each from an earlier night, never a word the night teaches nor its picture, no word and no
     picture twice, no picture of where a thing is, by ear only words that can be heard; the same when such a word is the
     one to go over: it waits for the big star.
   - The last words of the grade before (its last two units', which had no night left to come back on): one opens each of
     the new grade's warm-ups until all have come back, and the first nights', which have none or few of their own to ask,
     fill theirs with them; those missed first; never one the new grade teaches too; by ear only while the other grade's voice file
     is there, and to a child who reads always written; each kept in its own grade's record.
   - In what order: two words to go over at most, the latest missed first; then those of a night six nights back or more
     that have not come back; then the rest; always the one asked longest ago first.
   - What is kept (state.asked): a word asked goes last, and counts one more when it comes back, not on its own night's
     first play; the record comes back when the app opens again, from another copy too, and what is wrong in it is left
     out.
   - The way through the app: the first game of a night not begun opens on it, once a visit; its end is the night's first
     game, with no star; closed, the list of the night's games with the first one next; not on a night begun or played,
     nor for another game. The night's button says what its tap opens: «¿Te acordás?», or the first game. On the site it
     opens only when Pick is the board that plays these words (it says so as it loads): with an older Pick in the phone's
     copies, the night opens on its first game.
   - The game (Pick), on every night and track: his question, then each word heard or, for a child who reads, read and
     heard in turns, among pictures of its own unit; the rounds stay the same while the record changes with every answer;
     each first try is told; once right, the word is said again (where it has a clip); the end shows no star.
   - What it is for: a child who plays every step once is asked again, of the words with eight days of the grade after
     them, nearly all, and three in four a week later or more; without it, most never.
   - The words to go over: one missed in a play of Pick, Read, Catch or yes or no is still among them as it ends, though
     it was right the second time it was asked (tpCourse.twice); in a play where it is right at the first try, it goes.
   - A grade played through (tpCourse.repaso): with nights left, or its last star not lit, there is nothing to ask again;
     then its words come back evening after evening, as many at a time as on its nights, its last night's too, and none a
     second time before the others have come once; one missed comes first the evening after; by ear none that cannot be
     heard, and with nothing to hear, none. From the path the warm-up opens alone; done, or closed, or with Back, it
     leads to the path again, with no star and nothing written of the night it is asked on.
   Run it: node tests/test-recall.js */
const child = require('./child.js');
const { C, S, CLIP, load, open, pass, run, hand, said, ended, E, TRACKS, steps } = child;
const problems = [];
const bad = (t) => { if (problems.length < 60) problems.push(t); };
const fold = C.fold, names = (l) => l.map((w) => w.gn).join(', ');
const nights = steps().filter((s) => s.kind === 'night');
const at = (s) => C.sessions(s.grade).findIndex((x) => x.id === s.id);
const before = (s, track, more) => Object.assign(C.sample(s.grade, track, at(s)), more || {});
const all = window.__tpVoiced;
if (['pre', 'g1', 'g2', 'g3', 'g4', 'g9'].map(C.recallMost).join() !== '3,3,3,5,5,5') bad('the words that come back a night, by grade: ' + ['pre', 'g1', 'g2', 'g3', 'g4', 'g9'].map(C.recallMost).join());
/* how many a night could ask of the nights before it: one for each picture that is none of the night's */
const could = (s, track) => {
  const mine = s.data.words, last = {}, pics = {};
  C.sessions(s.grade).slice(0, at(s)).filter((x) => x.kind === 'night').forEach((x) => x.data.words.forEach((w) => { last[fold(w.gn)] = w; }));
  Object.values(last).forEach((w) => {
    if (mine.some((y) => fold(y.gn) === fold(w.gn) || (y.pic || y.gn) === (w.pic || w.gn)) || C.sceneOf(w.pic || w.gn) || (C.isOral(s, track) && !C.voiced(w))) return;
    pics[w.pic || w.gn] = 1;
  });
  return Object.keys(pics).length;
};

/* ---------- which words */
let dealt = 0, none = 0, shared = 0, placed = 0;
nights.forEach((s) => TRACKS.forEach((track) => {
  const where = s.id + ' ' + track, st = before(s, track), oral = C.isOral(s, track);
  const words = C.recallWords(st, s);
  const mine = s.data.words, first = C.sessions(s.grade).filter((x) => x.kind === 'night')[0].id === s.id;
  if (first) { if (words.length) bad(where + ': the first night of a grade has words from before: ' + names(words)); none++; return; }
  dealt++;
  const most = Math.min(C.recallMost(s.grade), could(s, track));
  if (words.length !== most || most < 3) bad(where + ': ' + words.length + ' words from before, not ' + most + ': ' + names(words));
  const seen = {};
  words.forEach((w) => {
    if (!C.sessions(s.grade).slice(0, at(s)).some((x) => x.kind === 'night' && x.unit === w.unitN && x.night === w.nightN && x.data.words.some((y) => y.gn === w.gn))) bad(where + ': «' + w.gn + '» is of no night before');
    if (mine.some((y) => fold(y.gn) === fold(w.gn) || (y.pic || y.gn) === w.picKey)) bad(where + ': «' + w.gn + '» or its picture is one of the night\'s own');
    if (seen[fold(w.gn)] || seen['p:' + w.picKey]) bad(where + ': «' + w.gn + '» or its picture twice');
    seen[fold(w.gn)] = seen['p:' + w.picKey] = 1;
    if (C.sceneOf(w.picKey)) bad(where + ': «' + w.gn + '» is a picture of where a thing is');
  });
  /* a word to go over that cannot be asked here (its picture is one of tonight's under another name, or it says where a
     thing is) is left for the big star, and changes nothing else */
  C.sessions(s.grade).slice(0, at(s)).filter((x) => x.kind === 'night').forEach((x) => x.data.words.forEach((w) => {
    const own = mine.some((y) => (y.pic || y.gn) === (w.pic || w.gn) && fold(y.gn) !== fold(w.gn)), place = !!C.sceneOf(w.pic || w.gn);
    if (!own && !place) return;
    if (own) shared++; else placed++;
    const over = C.recallWords(Object.assign({}, st, { missed: { [s.grade]: [fold(w.gn)] } }), s);
    if (names(over) !== names(words)) bad(where + ': with «' + w.gn + '» to go over (' + (own ? 'its picture is one of tonight\'s' : 'a picture of where a thing is') + '), the words from before are ' + names(over) + ', not ' + names(words));
  }));
  /* only every other word can be heard: by ear no other is asked, and none at all when fewer than two can */
  window.__tpVoiced = new Proxy({}, { get: (o, k) => (String(k).length % 2 ? 1 : undefined), has: (o, k) => String(k).length % 2 === 1 });
  const half = C.recallWords(st, s);
  if (oral && half.some((w) => !C.voiced(w))) bad(where + ': by ear, words that cannot be heard: ' + names(half));
  if (half.length === 1) bad(where + ': one word alone');
  window.__tpVoiced = {};
  if (oral && C.recallWords(st, s).length) bad(where + ': by ear with nothing to hear, words come back');
  if (!oral && C.recallWords(st, s).length !== most) bad(where + ': a child who reads gets fewer when nothing can be heard');
  window.__tpVoiced = all;
}));

/* ---------- in what order, on a night with eleven nights before it */
{
  const s = nights.filter((x) => x.grade === 'g1')[11], st = before(s, 'L2');
  const list = C.sessions('g1').filter((x) => x.kind === 'night').slice(0, 11);
  const of = (i) => list[i].data.words.map((w) => w.gn);
  const ask = (more) => C.recallWords(Object.assign({}, st, more), s).map((w) => w.gn);
  const plain = ask({});
  if (plain.join() !== of(0).slice(0, 3).join()) bad('with nothing kept, not the earliest night\'s words: ' + plain.join(', ') + ' (that night: ' + of(0).join(', ') + ')');
  /* the words to go over: the latest missed first, two at most, then as without them */
  const own0 = s.data.words, late = [9, 8, 7].map((i) => list[i].data.words.find((w) => !own0.some((y) => fold(y.gn) === fold(w.gn) || (y.pic || y.gn) === (w.pic || w.gn))).gn);
  const missed = ask({ missed: { g1: late.map(fold).reverse() } });
  if (missed.join() !== [late[0], late[1], plain[0]].join()) bad('three words to go over (' + late.join(', ') + ', the first the latest) are asked as ' + missed.join(', '));
  if (ask({ missed: { pre: late.map(fold) } }).join() !== plain.join()) bad('another grade\'s words to go over change this one\'s');
  /* a word that has come back waits, one asked on its own night only does not */
  const asked = (l, n) => { const m = {}; l.forEach((w) => { m[fold(w)] = n; }); return { asked: { g1: m } }; };
  const back = ask(asked(plain, 1)), own = ask(asked(plain, 0));
  if (back.some((w) => plain.includes(w))) bad('the three words that came back the night before are asked again: ' + back.join(', '));
  if (own.some((w) => plain.includes(w))) bad('a night\'s own words, asked last of all, come before others never asked: ' + own.join(', '));
  /* all have come back but those of the last nights and one six nights back: that one first */
  const old = {}; list.forEach((x, i) => x.data.words.forEach((w) => { if (i < 5) old[fold(w.gn)] = 2; }));
  const due = ask({ asked: { g1: old } });
  if (due[0] !== of(5)[0]) bad('six nights back and never asked since: ' + of(5)[0] + ', but the first asked is ' + due[0]);
  const kept = {}; list.forEach((x, i) => x.data.words.forEach((w) => { if (i < 6) kept[fold(w.gn)] = 1; }));
  const soon = ask({ asked: { g1: kept } });
  if (soon.some((w) => of(10).includes(w))) bad('last night\'s words come before those asked longest ago: ' + soon.join(', '));
}

/* ---------- the last words of the grade before */
let left = 0;
C.ORDER().slice(1).filter((g) => nights.some((s) => s.grade === g)).forEach((g) => TRACKS.forEach((track) => {
  const p = C.ORDER()[C.ORDER().indexOf(g) - 1], most = C.recallMost(g), own = nights.filter((s) => s.grade === g), prev = nights.filter((s) => s.grade === p), where = 'after ' + p + ', in ' + g + ' ' + track;
  const last = [...new Set(prev.map((s) => s.unit))].slice(-2), taught = new Set(own.flatMap((s) => s.data.words.map((w) => fold(w.gn))));
  const sources = prev.filter((s) => last.includes(s.unit)).flatMap((s) => s.data.words), played = C.sample(p, track, C.sessions(p).length);
  const start = (more) => { const st = before(own[0], track, more); st.done = Object.assign({}, played.done, st.done); st.checks = Object.assign({}, played.checks, st.checks); return st; };
  let st = start();
  const act = C.handlers(() => st, (fn) => { const x = fn(st); if (x) st = Object.assign({}, st, x); });
  const back = {}, could = [...new Set(sources.filter((w) => !taught.has(fold(w.gn)) && !C.sceneOf(w.pic || w.gn)).map((w) => fold(w.gn)))];
  own.forEach((s, i) => {
    const words = C.recallWords(st, s), old = words.filter((w) => w.of), at = where + ', night ' + (i + 1);
    if (i < 2 && (words.length !== most || (!old.length && could.some((w) => !back[w])) || (!i && old.length !== most))) bad(at + ': ' + words.length + ' words from before, ' + old.length + ' of the grade before: ' + names(words));
    if (i > 1 && old.length > 1) bad(at + ': ' + old.length + ' words of the grade before, not one: ' + names(old));
    if (old.length && words[0] !== old[0]) bad(at + ': begins with «' + words[0].gn + '», not with the word of the grade before');
    old.forEach((w) => {
      left++;
      if (w.of !== p || !sources.some((y) => fold(y.gn) === fold(w.gn))) bad(at + ': «' + w.gn + '» is not of the last two units of ' + p);
      if (taught.has(fold(w.gn))) bad(at + ': «' + w.gn + '» comes back though ' + g + ' teaches it too');
      if (C.sceneOf(w.picKey)) bad(at + ': «' + w.gn + '» is a picture of where a thing is');
      if (back[fold(w.gn)]) bad(at + ': «' + w.gn + '» comes back again');
      back[fold(w.gn)] = 1;
    });
    words.forEach((w) => act.tried(w.gn, true, w.of));
    if (old.some((w) => !((st.asked[p] || {})[fold(w.gn)] > 0) || fold(w.gn) in (st.asked[g] || {}))) bad(at + ': the words of the grade before are not kept in its own record: ' + JSON.stringify(st.asked[p]));
    st.cur = s.id;
    C.gamesFor(s, track).forEach((game) => { st.cur = s.id; st.game = game; st.screen = C.screenOf(game, s); act.finish(game); });
  });
  if (could.some((w) => !back[w]) && Object.keys(back).length < own.length) bad(where + ': of its ' + could.length + ' words that no night of ' + g + ' teaches, only ' + Object.keys(back).length + ' came back in ' + own.length + ' nights');
  /* one missed there comes first, though it has come back */
  const again = could[could.length - 1], over = C.recallWords(Object.assign(start(), { missed: { [p]: [again] }, asked: { [p]: { [again]: 2 } } }), own[0]);
  if (!over.length || fold(over[0].gn) !== again) bad(where + ': «' + again + '», missed in the grade before, does not come first: ' + names(over));
  /* the grade before not played: nothing of it; its voice file not there: by ear nothing of it, written all the same */
  if (C.recallWords(before(own[1], track), own[1]).some((w) => w.of)) bad(where + ': words come back of a grade not played');
  const has = S.has; S.has = () => false;
  const without = C.recallWords(start(), own[0]).filter((w) => w.of).length;
  S.has = has;
  if (without !== (C.isOral(own[0], track) ? 0 : most)) bad(where + ', its voice file not there: ' + without + ' of its words come back');
}));
if (left < 70) bad('only ' + left + ' words of a grade before came back');
/* …and in the game: written to a child who reads, whatever its turn, its cards of its own grade, each try in its record */
{
  let seen = 0;
  ['g2', 'g3'].forEach((g) => TRACKS.forEach((track) => {
    const p = C.ORDER()[C.ORDER().indexOf(g) - 1], s = nights.find((x) => x.grade === g), played = C.sample(p, track, C.sessions(p).length);
    let st = Object.assign(before(s, track), { cur: s.id, game: 'recall', screen: 'Pick' });
    st.done = Object.assign({}, played.done, st.done);
    const words = C.recallWords(st, s), b = open('Pick', s, track, { game: 'recall', done: st.done }), here = 'the grade before in ' + s.id + ' ' + track;
    const real = C.handlers(() => st, (fn) => { const x = fn(st); if (x) st = Object.assign({}, st, x); });
    b.c.props = { app: C.view(st), act: Object.assign({}, b.c.props.act, { tried: real.tried }) };
    const theirs = new Set(C.sessions(p).filter((x) => x.kind === 'night' && x.ready).flatMap((x) => x.data.words.map((w) => w.pic || w.gn)));
    words.forEach((w, r) => {
      const v = b.draw(), good = v.options.findIndex((o) => o.key === w.picKey), wrong = v.options.findIndex((o) => o.key !== w.picKey);
      if (!v.readMode || v.listenMode || v.target.gn !== w.gn) bad(here + ' round ' + (r + 1) + ': «' + w.gn + '» is not written: ' + v.target.gn);
      if (good < 0 || v.options.some((o) => !theirs.has(o.key))) { bad(here + ' round ' + (r + 1) + ': its cards are ' + v.options.map((o) => o.key).join(', ')); return; }
      hand(700);
      if (r === 1) { v.options[wrong].pick(); pass(b, 2600); hand(700); }
      b.draw().options[good].pick();
      pass(b, 2400);
      seen++;
    });
    if (Object.keys(st.asked[p] || {}).join() !== words.map((w) => fold(w.gn)).join() || (st.missed[p] || []).join() !== fold(words[1].gn) || st.missed[g]) bad(here + ': kept as ' + JSON.stringify([st.asked, st.missed]));
    b.close();
  }));
  if (seen !== 24) bad('only ' + seen + ' rounds of the grade before were played');
}

/* ---------- what is kept, and the way through the app */
const STORE = {};
global.localStorage = { getItem: (k) => (k in STORE ? STORE[k] : null), setItem: (k, v) => { STORE[k] = String(v); }, removeItem: (k) => { delete STORE[k]; } };
window.localStorage = global.localStorage;
{
  window.__tpSite = { key: 'tp-test', build: () => 'one' };
  delete window.__tpRecall;
  const s = nights.filter((x) => x.grade === 'g1')[4], next = nights.filter((x) => x.grade === 'g1')[5];
  let st = Object.assign(C.fresh(), before(s, 'L2'), { home: 'g1', screen: 'Main' });
  const act = C.handlers(() => st, (fn) => { const p = fn(st); if (p) st = Object.assign({}, st, p); C.store(st); });
  const tap = (f, ...a) => { run(1000); f(...a); };
  C.restore(); STORE['tp-test'] = undefined; delete STORE['tp-test'];
  const Tonight = load('Tonight');
  const button = (want, when) => { const es = new Tonight({ app: C.view(st), act }).renderVals().cta.es; if (es !== want) bad(when + ', the night\'s button says «' + es + '», not «' + want + '»'); };
  /* an older Pick, which knows nothing of the words from before: the night's first game */
  tap(act.open, s.id); button(C.GAMES.meet.es, 'with an older Pick'); tap(act.open, s.id, 'meet');
  if (st.screen !== 'Meet' || C.recalls(st, s)) bad('with an older Pick a night not begun opens on ' + st.screen + ' (' + st.game + ')');
  tap(act.go, 'Main');
  /* a Pick still on its way (the site's games come once its first screen is there): the tap waits for it */
  const was = st;
  window.__tpSite.coming = (name) => name === 'Pick';
  tap(act.open, s.id); button(C.RECALL.es, 'with Pick on its way'); tap(act.open, s.id, 'meet');
  if (st.game !== 'recall' || st.screen !== 'Pick') bad('with Pick on its way a night not begun opens on ' + st.screen + ' (' + st.game + '), not on the words from before');
  st = was;
  window.__tpSite.coming = () => false;
  if (C.recalls(st, s)) bad('with a Pick that did not come a night not begun opens on the words from before');
  load('Pick');
  if (!window.__tpRecall) bad('Pick does not say, as it loads, that it plays the words from before');
  tap(act.open, s.id); button(C.RECALL.es, 'on a night not begun'); tap(act.open, s.id, 'meet');
  if (st.game !== 'recall' || st.screen !== 'Pick') bad('the first game of a night not begun opens on ' + st.screen + ' (' + st.game + '), not on the words from before');
  if (C.depth(st) !== 2 || C.up(st) !== 'Tonight') bad('from the words from before, Back goes ' + C.up(st) + ', ' + C.depth(st) + ' steps deep');
  const words = C.recallWords(st, s).map((w) => fold(w.gn));
  words.forEach((w) => act.tried(w, true));
  if (JSON.stringify(st.asked) !== JSON.stringify({ g1: { [words[0]]: 1, [words[1]]: 1, [words[2]]: 1 } })) bad('the words that came back are kept as ' + JSON.stringify(st.asked));
  const same = st.asked;
  tap(act.finish, 'pick');
  if (st.screen !== 'Meet' || st.game !== 'meet' || st.done[s.id] || st.earned) bad('after the words from before: ' + st.screen + ' (' + st.game + '), done ' + JSON.stringify(st.done[s.id]) + ', earned ' + JSON.stringify(st.earned));
  tap(act.finish, 'meet');
  if (!st.done[s.id] || Object.keys(st.done[s.id]).filter((k) => C.GAMES[k]).join() !== 'meet') bad('the night\'s first game keeps ' + JSON.stringify(st.done[s.id]));
  /* begun: its first game played again opens as it is */
  tap(act.open, s.id, 'meet');
  if (st.screen !== 'Meet') bad('on a night begun, the first game opens on ' + st.screen);
  tap(act.go, 'Tonight');
  C.gamesFor(s, 'L2', st.done[s.id]).slice(1).forEach((k) => {
    tap(act.open, s.id, k);
    if (st.game !== k) bad('the game ' + k + ' opens on ' + st.game);
    if (k === 'pick' || k === 'read') s.data.words.forEach((w) => act.tried(w.gn, true));
    tap(act.finish, k);
  });
  const own = s.data.words.map((w) => fold(w.gn));
  if (Object.keys(st.asked.g1).join() !== words.concat(own).join() || own.some((w) => st.asked.g1[w] !== 0)) bad('after the night its own words are not the last asked, come back no time: ' + JSON.stringify(st.asked));
  if (same === st.asked) bad('the record of what was asked is changed in place');
  /* the next night: closed from its first screen, the first game is next and opens as it is */
  tap(act.open, next.id); tap(act.open, next.id, 'meet');
  if (st.game !== 'recall') bad('the next night does not open on the words from before');
  tap(act.go, 'Tonight');
  button(C.GAMES.meet.es, 'the words from before closed');
  if (st.screen !== 'Tonight' || st.cur !== next.id || C.view(st).game !== 'meet') bad('the words from before, closed: ' + st.screen + ', the next game ' + C.view(st).game);
  tap(act.open, next.id, 'meet');
  if (st.screen !== 'Meet') bad('closed once, the words from before come again on the same visit: ' + st.screen);
  tap(act.back);
  if (st.screen !== 'Tonight' || st.game === 'recall') bad('Back from the first game: ' + st.screen + ' (' + st.game + ')');
  /* a night played before, played again */
  const old = nights.filter((x) => x.grade === 'g1')[1];
  tap(act.go, 'Main'); tap(act.open, old.id, 'meet');
  if (st.screen !== 'Meet') bad('a night played again opens on the words from before');
  const w0 = fold(old.data.words[0].gn), n0 = (st.asked.g1[w0] || 0);
  act.tried(old.data.words[0].gn, true);
  if (st.asked.g1[w0] !== n0 + 1 || Object.keys(st.asked.g1).pop() !== w0) bad('a word of a night played again is kept as ' + JSON.stringify(st.asked.g1[w0]));
  /* kept, and read again */
  const rec = () => JSON.parse(STORE['tp-test']);
  if (JSON.stringify(rec().asked) !== JSON.stringify(st.asked)) bad('kept on the device as ' + JSON.stringify(rec().asked));
  if (JSON.stringify((C.restore() || {}).asked) !== JSON.stringify(st.asked)) bad('what was asked is lost when the app opens again');
  if ((C.restore() || {}).warmed) bad('the night whose words from before were opened is kept on the device');
  /* another copy open at the same time wrote last */
  const other = rec(); other.asked = { g1: { mbyja: 3 } }; STORE['tp-test'] = JSON.stringify(other);
  const more = C.withKept(st);
  if (!more || JSON.stringify(more.asked) !== '{"g1":{"mbyja":3}}') bad('another copy\'s record is not taken: ' + JSON.stringify(more && more.asked));
  [[{ g1: ['mbyja'] }, undefined], [{ g1: { mbyja: 'x', tata: -1, ysyry: 2.7, '': 1, kuarahy: 1e9 } }, { g1: { ysyry: 2, kuarahy: 99 } }], ['x', undefined], [{ 'G 1': { mbyja: 1 } }, undefined],
    [{ g1: Object.fromEntries(Array.from({ length: 450 }, (x, i) => ["ñe'ẽ " + i, 1])) }, 400]].forEach(([x, want]) => {
    STORE['tp-test'] = JSON.stringify({ v: 2, started: true, grade: 'g1', track: 'L2', asked: x, done: {}, checks: {} });
    const got = (C.restore() || {}).asked;
    const ok = typeof want === 'number' ? Object.keys(got.g1).length === want && !("ñe'ẽ 0" in got.g1) : JSON.stringify(got) === JSON.stringify(want || {});
    if (!ok) bad('a record with ' + JSON.stringify(x).slice(0, 80) + ' for the words asked is read as ' + JSON.stringify(got).slice(0, 120));
  });
  /* a record from before it was kept, and one with nothing asked, are written as they were */
  STORE['tp-test'] = JSON.stringify({ v: 2, started: true, grade: 'g1', track: 'L2', done: {}, checks: {} });
  C.store(Object.assign(C.restore(), { started: true, voice: false }));
  if ('asked' in rec()) bad('nothing asked is kept as ' + JSON.stringify(rec().asked));
  delete window.__tpSite; delete window.__tpRecall;
}

/* ---------- the game, on every night and track: played with a first miss in its first round */
let rounds = 0, read = 0, heard = 0;
nights.forEach((s) => TRACKS.forEach((track) => {
  let st = Object.assign(before(s, track), { cur: s.id, game: 'recall', screen: 'Pick' });
  const words = C.recallWords(st, s);
  if (!words.length) return;
  const where = s.id + ' ' + track, oral = C.isOral(s, track);
  const b = open('Pick', s, track, { game: 'recall' });
  const real = C.handlers(() => st, (fn) => { const p = fn(st); if (p) { st = Object.assign({}, st, p); b.c.props = { app: C.view(st), act: b.c.props.act }; } });
  b.c.props.act.tried = real.tried;
  let v = b.draw();
  if (v.titleGn !== C.RECALL.gn || v.dots.length !== words.length) bad(where + ': «' + v.titleGn + '», ' + v.dots.length + ' rounds of ' + words.length);
  words.forEach((w, r) => {
    const here = where + ' round ' + (r + 1) + ' («' + w.gn + '»)', reads = !oral && r % 2 === 0;
    v = b.draw();
    if (v.readMode !== reads || v.listenMode === reads) bad(here + ': ' + (v.readMode ? 'to read' : 'to hear') + ', a child who ' + (oral ? 'does not read' : 'reads'));
    if (reads && v.target.gn !== w.gn) bad(here + ': written «' + v.target.gn + '»');
    const word = 'w:' + fold(w.gn);
    if (!r) {
      said.length = 0;
      v = pass(b, 450 + CLIP + 350 + 200);
      const want = ['u:' + fold(C.RECALL.gn)].concat(reads ? [] : [word]);
      if (said.join() !== want.join()) bad(here + ': says ' + said.join(', ') + ', not ' + want.join(', '));
    }
    if (reads) read++; else heard++;
    const good = v.options.findIndex((o) => o.key === w.picKey), wrong = v.options.findIndex((o) => o.key !== w.picKey);
    if (v.options.length !== 3 || good < 0 || new Set(v.options.map((o) => o.key)).size !== 3) { bad(here + ': its cards are ' + v.options.map((o) => o.key).join(', ')); return; }
    const own = C.unit(s.grade, w.unitN).nights.flatMap((x) => x.words).map((x) => x.pic || x.gn);
    if (own.filter((k, i) => own.indexOf(k) === i).length > 5 && v.options.some((o) => !own.includes(o.key) && !Object.values(C.CONTRAST).includes(o.key))) bad(here + ': a card of another unit: ' + v.options.map((o) => o.key).join(', '));
    hand(700);
    if (!r) { v.options[wrong].pick(); v = pass(b, 2600); hand(700); }
    said.length = 0;
    v.options[good].pick();
    v = b.draw();
    if (v.say.gn !== 'Iporãite!') bad(here + ': the right card says «' + v.say.gn + '»');
    v = pass(b, 2200);
    /* the word once more, heard or read, and then the next word to hear; at the end «Iporãite!» */
    const next = words[r + 1], good2 = 'u:' + fold(C.VOICE.good);
    const then = [word].concat(!next ? [good2] : oral || (r + 1) % 2 ? ['w:' + fold(next.gn)] : []);
    if (said.join() !== then.join()) bad(here + ': once right it says ' + said.join(', ') + ', not ' + then.join(', '));
    rounds++;
  });
  if (JSON.stringify(st.missed) !== JSON.stringify({ [s.grade]: [fold(words[0].gn)] })) bad(where + ': the first word, missed once, is kept to go over as ' + JSON.stringify(st.missed));
  if (Object.keys(st.asked[s.grade]).join() !== words.map((w) => fold(w.gn)).join()) bad(where + ': asked, in order: ' + Object.keys(st.asked[s.grade]).join(', '));
  if (!v.finished || v.fresh || /mbyja/.test(v.praise + v.announce) || v.bigStar === C.puffyD(32, 33.5, 28)) bad(where + ': its end ' + (v.finished ? 'shows a star' : 'does not come'));
  if (!/2 de 3 a la primera/.test(v.scoreLine) && words.length === 3) bad(where + ': its end says «' + v.scoreLine + '»');
  b.c.leave();
  v.done(E);
  if (ended.join() !== 'go Tonight,recall') bad(where + ': closed and then done, it asks for ' + ended.join(', '));
  b.close();
}));

/* ---------- the words to go over: missed in a play and right the second time it is asked in it, a word is still there as
   it ends; right at the first try in another play, it goes; but not in «¿Sí o no?», where a guess is right half the
   time */
let gone = 0, kept = 0;
[['Pick', 'pick', 'preu03n1', 'L2'], ['Pick', 'pick', 'g1u04n1', 'L2'], ['Pick', 'read', 'g2u01n1', 'L1'], ['Pick', 'read', 'g3u01n1', 'BI'], ['Catch', 'catch', 'preu04n2', 'L2'],
  ['Catch', 'catch', 'g2u01n2', 'L1'], ['YesNo', 'yesno', 'g1u03n3', 'L2'], ['YesNo', 'yesno', 'preu02n3', 'L2']].forEach(([name, game, id, track]) => {
  const s = nights.find((x) => x.id === id), where = game + ' on ' + id + ' ' + track;
  if (!s) { bad(where + ': no such night'); return; }
  let st = Object.assign(before(s, track), { cur: s.id, game, screen: name, warmed: s.id });
  const act = C.handlers(() => st, (fn) => { const p = fn(st); if (p) st = Object.assign({}, st, p); });
  const play = (salt, slip) => {
    hand(900); act.open(s.id, game); hand(900);
    const b = open(name, s, track, { game, salt }), asked = {};
    b.c.props.act.tried = act.tried;
    let first = '', v = b.draw();
    for (let r = 0; r < 14 && !v.finished; r++) {
      /* the round's word, and a tap on the right answer, or on a wrong one */
      const round = name === 'Catch' ? b.c.plan(b.c.props.app).rounds[b.c.state.r] : name === 'YesNo' ? b.c.plan()[b.c.state.r] : null, w = !round ? v.target : round.target || round.word;
      const tap = (ok) => {
        v = b.draw();
        const k = name === 'YesNo' ? (round.right === ok ? 0 : 1) : round ? round.stars.findIndex((x, z) => (z === round.tz) === ok) : v.options.findIndex((o) => (o.key === w.picKey) === ok);
        (v.answers || (round ? v.stars : v.options))[k].pick();
      };
      first = first || fold(w.gn); asked[fold(w.gn)] = (asked[fold(w.gn)] || 0) + 1;
      pass(b, 1500); hand(900);
      if (slip && !r) { tap(false); pass(b, 3600); hand(900); }
      tap(true); v = pass(b, 4200);
    }
    if (!v.finished) bad(where + ': it does not end');
    b.close();
    return [first, asked[first], asked];
  };
  /* (a play that asks the first of its words twice) */
  const clean = st;
  let k = 0, [w, times] = play('slip' + k, true);
  while (times < 2 && k < 20) { st = clean; [w, times] = play('slip' + ++k, true); }
  if (times < 2) { bad(where + ': «' + w + '», the first asked, is asked once in every play'); return; }
  if ((st.missed || {})[s.grade] === undefined || st.missed[s.grade].join() !== w) bad(where + ': «' + w + '», missed once and then right, is kept to go over as ' + JSON.stringify(st.missed));
  /* (and one that asks that word: a play asks some of the night's) */
  for (let j = 0; j < 20 && !play('again' + j, false)[2][w]; j++);
  const left = ((st.missed || {})[s.grade] || []).join();
  if (left !== (game === 'yesno' ? w : '')) bad(where + ': all right at the first try in another play, there is ' + (left ? 'still ' + left : 'nothing to go over any more'));
  else if (left) kept++; else gone++;
});
if (gone < 6 || kept < 2) bad('only ' + gone + ' plays took a word off those to go over, and ' + kept + ' kept it');

/* ---------- a grade played through: its words come back, a few every evening */
let evenings = 0;
const Main = load('Main');
C.ORDER().filter((g) => C.sessions(g).some((s) => s.ready)).forEach((g) => TRACKS.forEach((track) => {
  const list = C.sessions(g), where = g + ' ' + track + ' played through', most = C.recallMost(g);
  /* (a grade written in part is never played through) */
  if (!list.every((s) => s.ready)) { if (C.repaso(C.sample(g, track, list.filter((s) => s.ready).length), g)) bad(where + ': written in part, its words come back'); return; }
  const last = list.filter((s) => s.kind === 'night').pop(), oral = C.isOral(last, track);
  let st = Object.assign(C.sample(g, track, list.length), { home: g, cur: null, screen: 'Main' });
  if (C.repaso(C.sample(g, track, list.length - 1), g)) bad(where + ': its last star not lit yet, its words come back');
  const early = Object.assign({}, st, { done: Object.assign({}, st.done, { [last.id]: {} }) });
  if (C.repaso(early, g)) bad(where + ': with a night left to play, its words come back');
  const s = C.repaso(st, g);
  if (!s || s.id !== last.id) { bad(where + ': its words are asked on ' + (s && s.id) + ', not on ' + last.id); return; }
  const act = C.handlers(() => st, (fn) => { const p = fn(st); if (p) st = Object.assign({}, st, p); });
  /* every word that can be asked */
  const words = {}, back = {};
  list.filter((x) => x.kind === 'night').forEach((x) => x.data.words.forEach((w) => { words[fold(w.gn)] = w; }));
  const can = Object.keys(words).filter((k) => !C.sceneOf(words[k].pic || words[k].gn)), n = can.length, need = Math.ceil(n / most) + 2;
  for (let e = 0; e < need; e++) {
    const now = C.recallWords(st, s), seen = {};
    evenings++;
    if (now.length !== most) bad(where + ', evening ' + (e + 1) + ': ' + now.length + ' words, not ' + most + ': ' + names(now));
    now.forEach((w) => {
      if (w.of || !words[fold(w.gn)]) bad(where + ', evening ' + (e + 1) + ': «' + w.gn + '» is not of the grade');
      if (seen[w.picKey] || C.sceneOf(w.picKey)) bad(where + ', evening ' + (e + 1) + ': the picture of «' + w.gn + '»');
      seen[w.picKey] = 1;
      if (back[fold(w.gn)] && Object.keys(back).length < n - most) bad(where + ', evening ' + (e + 1) + ': «' + w.gn + '» comes back again, and ' + (n - Object.keys(back).length) + ' others never did');
    });
    now.forEach((w) => { back[fold(w.gn)] = 1; });
    now.forEach((w) => act.tried(w.gn, true));
  }
  if (can.some((k) => !back[k])) bad(where + ': in ' + need + ' evenings these never came back: ' + can.filter((k) => !back[k]).join(', '));
  const wrong = can.find((k) => !C.recallWords(st, s).some((w) => fold(w.gn) === k));
  act.tried(words[wrong].gn, false);
  if (fold(C.recallWords(st, s)[0].gn) !== wrong) bad(where + ': «' + words[wrong].gn + '», missed, does not come first the evening after');
  /* only every other word can be heard; and nothing at all */
  window.__tpVoiced = new Proxy({}, { get: (o, k) => (String(k).length % 2 ? 1 : undefined), has: (o, k) => String(k).length % 2 === 1 });
  if (oral && C.recallWords(st, s).some((w) => !C.voiced(w))) bad(where + ': by ear, words that cannot be heard: ' + names(C.recallWords(st, s)));
  window.__tpVoiced = {};
  if (!!C.repaso(st, g) === oral) bad(where + ': with nothing to hear, a child who ' + (oral ? 'plays by ear is asked' : 'reads is not asked'));
  window.__tpVoiced = all;
  /* the way through the app, once the grade after it has nothing left to play either (else the path leads on to it) */
  const card = () => new Main({ app: C.view(st), act }).renderVals().card, next = C.nextGrade(g);
  if (C.next(st, next) && (card().btn === C.RECALL.gn || card().home.on)) bad(where + ', the next grade to play: the path asks for its words');
  C.sessions(next).filter((x) => x.ready).forEach((x) => {
    const played = C.sample(next, track, C.sessions(next).length);
    if (x.kind === 'check') st.checks = Object.assign({}, st.checks, { [x.id]: played.checks[x.id] }); else st.done = Object.assign({}, st.done, { [x.id]: played.done[x.id] });
  });
  const was = JSON.stringify([st.done, st.checks]);
  const back2 = (how, go) => {
    run(1000); card().go(E);
    if (st.screen !== 'Pick' || st.game !== 'recall' || st.cur !== last.id) { bad(where + ': the path\'s button opens ' + st.screen + ' (' + st.game + ')'); return; }
    const b = open('Pick', last, track, Object.assign({}, st));
    b.c.props = { app: C.view(st), act };
    b.c.onBack();
    if (C.depth(st) !== 1 || C.up(st) !== 'Main') bad(where + ': from the words that come back, Back goes ' + C.up(st) + ', ' + C.depth(st) + ' steps deep');
    if (C.recallWords(st, s).length !== b.draw().dots.length) bad(where + ': the game asks ' + b.draw().dots.length + ' words');
    go(b);
    b.close();
    if (st.screen !== 'Main' || st.game || st.cur || st.earned || JSON.stringify([st.done, st.checks]) !== was) bad(where + ', ' + how + ': ' + JSON.stringify([st.screen, st.game, st.cur, st.earned]) + (JSON.stringify([st.done, st.checks]) !== was ? ', and something of the night is written' : ''));
  };
  back2('done', () => { run(1000); act.finish('recall'); });
  back2('closed', (b) => { run(1000); b.draw().close(E); });
  back2('with Back', () => { run(1000); act.back(); });
  back2('with Back, beside an older Pick', () => { run(1000); act.leave = null; act.back(); });
}));
if (evenings < 60) bad('only ' + evenings + ' evenings after a grade were tried');

/* ---------- what it is for: a child who plays every step once, one a day, warm-up and big star answered right. Told of
   the words that the grade has eight days left for: the last ones come back in the grade that follows */
const Check = load('Check');
const line = [];
C.ORDER().forEach((g) => {
  const list = C.sessions(g).filter((s) => s.ready);
  if (list.length < 20) return;
  const share = [false, true].map((on) => {
    let never = 0, week = 0, total = 0;
    for (let k = 0; k < 6; k++) {
      let st = Object.assign(C.fresh(), { grade: g, home: g, track: 'L2', started: true });
      const act = C.handlers(() => st, (fn) => { const p = fn(st); if (p) st = Object.assign({}, st, p); });
      const born = {}, back = {}, last = list.length - 1;
      const tell = (gn, day) => { act.tried(gn, true); (back[fold(gn)] = back[fold(gn)] || []).push(day); };
      list.forEach((s, day) => {
        st.cur = s.id;
        if (s.kind === 'check') {
          const c = new Check({}); c.salt = '|' + k;
          c.questions(s, g, s.unit, C.isOral(s, 'L2'), st).forEach((q) => { if (!q.kind) tell(q.gn, day); });
          st.checks = Object.assign({}, st.checks, { [s.id]: { score: 5, of: 5, stars: 3 } });
          return;
        }
        if (on) C.recallWords(st, s).forEach((w) => tell(w.gn, day));
        s.data.words.forEach((w) => { if (!(fold(w.gn) in born)) born[fold(w.gn)] = day; });
        C.gamesFor(s, 'L2').forEach((game) => { st.cur = s.id; st.game = game; st.screen = C.screenOf(game, s); act.finish(game); });
      });
      Object.keys(born).filter((w) => last - born[w] >= 8).forEach((w) => { total++; if (!back[w]) never++; if (!(back[w] || []).some((d) => d - born[w] >= 7)) week++; });
    }
    return [never / total, week / total, total / 6];
  });
  const pc = (x) => Math.round(100 * x) + ' %';
  line.push(g + ' (' + share[0][2] + ' words) ' + pc(share[0][0]) + ' → ' + pc(share[1][0]) + ', a week later ' + pc(share[0][1]) + ' → ' + pc(share[1][1]));
  if (share[1][0] > 0.12 || share[1][0] > share[0][0] - 0.3) bad(g + ': words never asked again: ' + pc(share[0][0]) + ' without it, ' + pc(share[1][0]) + ' with it');
  if (share[1][1] > 0.25 || share[1][1] > share[0][1] - 0.5) bad(g + ': words not asked a week later: ' + pc(share[0][1]) + ' without it, ' + pc(share[1][1]) + ' with it');
});
if (line.length < 3) bad('only ' + line.length + ' grades long enough to tell');

if (shared < 20 || placed < 60) bad('only ' + shared + ' words to go over with one of the night\'s pictures, and ' + placed + ' that say where a thing is, were tried');
if (dealt < 150 || rounds < 450 || !read || !heard) bad('only ' + dealt + ' nights, ' + rounds + ' rounds (' + read + ' to read, ' + heard + ' to hear) were tried');
console.log(problems.length ? problems.join('\n') : 'The words that come back: ' + dealt + ' nights and tracks (' + none + ' first ones without), ' + rounds + ' rounds played (' + read + ' to read), the record and the way through the app as they should be; ' + evenings + ' evenings after a grade; never asked again: ' + line.join('; ') + '.');
process.exit(problems.length ? 1 : 0);

/* Words that come back («Nemandu'ápa?», tpCourse.RECALL): the few words of nights played before that a night not begun
   yet opens with.
   - Which words (tpCourse.recallWords), on every night and track with all before it played: two or three, or none where
     there are fewer than two; each from an earlier night, never a word the night teaches nor its picture, no word and no
     picture twice, no picture of where a thing is, by ear only words that can be heard; the same when such a word is the
     one to go over: it waits for the big star.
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
     each first try is told; the end shows no star.
   - What it is for: a child who plays every step once is asked again far more of the words, and a week later too.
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

/* ---------- which words */
let dealt = 0, none = 0, shared = 0, placed = 0;
nights.forEach((s) => TRACKS.forEach((track) => {
  const where = s.id + ' ' + track, st = before(s, track), oral = C.isOral(s, track);
  const words = C.recallWords(st, s);
  const mine = s.data.words, first = C.sessions(s.grade).filter((x) => x.kind === 'night')[0].id === s.id;
  if (first) { if (words.length) bad(where + ': the first night of a grade has words from before: ' + names(words)); none++; return; }
  dealt++;
  if (words.length !== 3) bad(where + ': ' + words.length + ' words from before, not 3: ' + names(words));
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
  if (!oral && C.recallWords(st, s).length !== 3) bad(where + ': a child who reads gets none when nothing can be heard');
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
    /* the word read, or «Iporãite!», and then the next word to hear; at the end «Iporãite!» again */
    const next = words[r + 1], good2 = 'u:' + fold(C.VOICE.good);
    const then = [reads ? word : good2].concat(!next ? [good2] : oral || (r + 1) % 2 ? ['w:' + fold(next.gn)] : []);
    if (said.join() !== then.join()) bad(here + ': once right it says ' + said.join(', ') + ', not ' + then.join(', '));
    rounds++;
  });
  if (JSON.stringify(st.missed) !== JSON.stringify({ [s.grade]: [fold(words[0].gn)] })) bad(where + ': the first word, missed once, is kept to go over as ' + JSON.stringify(st.missed));
  if (Object.keys(st.asked[s.grade]).join() !== words.map((w) => fold(w.gn)).join()) bad(where + ': asked, in order: ' + Object.keys(st.asked[s.grade]).join(', '));
  if (!v.finished || v.fresh || /mbyja/.test(v.announce) || v.bigStar === C.puffyD(32, 33.5, 28)) bad(where + ': its end ' + (v.finished ? 'shows a star' : 'does not come'));
  if (!/2 de 3 a la primera/.test(v.scoreLine) && words.length === 3) bad(where + ': its end says «' + v.scoreLine + '»');
  b.c.leave();
  v.done(E);
  if (ended.join() !== 'go Tonight,recall') bad(where + ': closed and then done, it asks for ' + ended.join(', '));
  b.close();
}));

/* ---------- what it is for: a child who plays every step once, one a day, warm-up and big star answered right */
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
      const born = {}, back = {};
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
      Object.keys(born).forEach((w) => { total++; if (!back[w]) never++; if (!(back[w] || []).some((d) => d - born[w] >= 7)) week++; });
    }
    return [never / total, week / total];
  });
  const pc = (x) => Math.round(100 * x) + ' %';
  line.push(g + ' ' + pc(share[0][0]) + ' → ' + pc(share[1][0]) + ', a week later ' + pc(share[0][1]) + ' → ' + pc(share[1][1]));
  if (share[1][0] > 0.35 || share[1][0] > share[0][0] - 0.2) bad(g + ': words never asked again: ' + pc(share[0][0]) + ' without it, ' + pc(share[1][0]) + ' with it');
  if (share[1][1] > 0.5 || share[1][1] > share[0][1] - 0.3) bad(g + ': words not asked a week later: ' + pc(share[0][1]) + ' without it, ' + pc(share[1][1]) + ' with it');
});
if (line.length < 3) bad('only ' + line.length + ' grades long enough to tell');

if (shared < 20 || placed < 60) bad('only ' + shared + ' words to go over with one of the night\'s pictures, and ' + placed + ' that say where a thing is, were tried');
if (dealt < 150 || rounds < 450 || !read || !heard) bad('only ' + dealt + ' nights, ' + rounds + ' rounds (' + read + ' to read, ' + heard + ' to hear) were tried');
console.log(problems.length ? problems.join('\n') : 'The words that come back: ' + dealt + ' nights and tracks (' + none + ' first ones without), ' + rounds + ' rounds played (' + read + ' to read), the record and the way through the app as they should be; never asked again: ' + line.join('; ') + '.');
process.exit(problems.length ? 1 : 0);

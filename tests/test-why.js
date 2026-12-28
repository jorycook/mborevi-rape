/* 3.º grado's why game (Why, unit 5): the lessons' rules, and the game as the board deals it, on every track, over many
   plays (salts), on a sound that plays every clip 600 ms to its end; with the voice off (the clips are there, the
   speaker is crossed out and the question is written); and with no clip at all.
   - The lessons: a night with whys (data.whys) tells what somebody does and asks why, three deeds or more for each of
     three reasons, which are three of the night's words, each with its picture and one way to say it as a reason. A
     deed has its word for what is done, and Spanish says who does it by the name the game has for it. Whoever does
     something does one thing for each reason: what tells is what is done, not who does it.
   - The stage (Scene): each deed has three scenes. As it is asked: only who it is about, and a question mark, the same
     picture for all that one does. After a miss: what is done, in the picture of that very deed (DEEDS). With the
     reason found: what it comes from too. The end has five of its own.
   - The game (Why): six deeds, three for one reason, two for another and one for the third (now one, now the other), in
     a new order at every play (test-guess.js: what a rule finds without the ear); whoever does something comes as often
     as the others, and not twice running. A deed is said as it is asked, and is not written: it is after a miss, or
     from the start where it cannot be heard, with what is done marked once it was missed. Another reason is one miss (a
     double tap too), says which one that was, and shows on the stage what is done; two misses ring the right one alone.
     The right one says the reason, writes the deed and the reason, and their Spanish in one sentence, moves the stage,
     and keeps whoever did it: at every moment each reason has as many as were found for it, and one with none has one
     empty place, which tells nothing of how many are to come.
   - The end: the star's own line, Mborevi'i comes home, climbs on his bed and says that he is tired too, once; then he
     sleeps (or lies awake, where the night's tale is still to come), and a screen reader is told which; «Jaha!» gives
     the star.
   - The big star: a night with whys is asked about a deed too (C.asksOf), now that, now its tale: the deed heard, whose
     question is in it and is not put again, the three reasons to choose among, and the reason said. To read, the deed
     is written without its question, which stands under it; heard, it is written after a miss, with its Spanish; and
     the answer is the deed and its reason in one Spanish sentence.
   Usage: node tests/test-why.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {}, removeEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse, S = window.tpSound;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const load = (name, what) => new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(fs.readFileSync('project/' + name + '.dc.html', 'utf8'))[1] + '\nreturn ' + what + ';')();
const [Why, HOME] = load('Why', '[Component, HOME]'), { SCENES, OWN } = load('Scene', '{ SCENES, OWN }'), Check = load('Check', 'Component');
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const list = (xs) => xs.join(', ') || 'nothing';
const TRACKS = ['L1', 'L2', 'BI'];
const PLAYS = 40;

/* ---------- a clock of its own, and a sound on it: every clip lasts 600 ms and plays to its end ---------- */
let now = 1e12, queue = [], seq = 0, cur = null, said = [];
Date.now = () => now;
global.setTimeout = (fn, ms) => { queue.push({ fn, at: now + (ms || 0), n: ++seq }); return seq; };
global.clearTimeout = (id) => { queue = queue.filter((t) => t.n !== id); };
const run = (ms) => {
  const until = now + ms;
  for (let k = 0; k < 20000 && queue.length; k++) {
    queue.sort((a, b) => a.at - b.at || a.n - b.n);
    if (queue[0].at > until) break;
    const t = queue.shift();
    now = Math.max(now, t.at);
    t.fn();
  }
  now = Math.max(now, until);
};
let voice = true, clips = true;
S.has = () => clips; S.coming = () => false; S.ms = () => 600; S.unlock = () => true; S.halt = () => {}; S.beep = () => {};
S.play = (k) => { if (!voice) return false; said.push(k); cur = { k, t: now }; return true; };
S.at = () => (cur ? Math.min(now - cur.t, 600) : -1);
S.over = () => (cur && now - cur.t >= 600 ? now - cur.t - 600 : -1);
S.stop = () => { cur = null; };
const shipped = window.__tpVoiced;
/* every clip there, whichever are held today, or none */
const all = new Proxy({}, { get: () => 1, has: () => true });
const MODES = [{ voice: true, clips: true, tag: '' }, { voice: false, clips: true, tag: ', voice off' }, { voice: true, clips: false, tag: ', no clips' }];
const E = { preventDefault() {} };
let ended = [];
/* the board in the app, on a step, mounted (the big star's where the step is one); draw() draws it again after a
   change, as the App would */
const open = (id, track, more) => {
  queue = []; cur = null; said = []; ended = [];
  clips = !(more && more.clips === false);
  voice = clips && !(more && more.voice === false);
  window.__tpVoiced = clips ? all : {};
  const at = C.sessions('g3').findIndex((x) => x.id === id);
  const star = C.session(id).kind !== 'night';
  const st = Object.assign(C.sample('g3', track, at), { home: 'g3', cur: id, game: star ? null : 'why' }, more || {});
  if (st.told) st.done = Object.assign({}, st.done, { [id]: { meet: 1, tale: 1 } });
  const act = Object.assign({}, C.handlers(() => st, () => {}), { finish: (k) => ended.push(k), checked: () => ended.push('check'), go: (to) => ended.push('go ' + to) });
  const c = new (star ? Check : Why)({ app: C.view(st), act });
  const draw = () => { c.renderVals(); if (c.componentDidUpdate) c.componentDidUpdate(); return c.renderVals(); };
  c.renderVals();
  if (c.componentDidMount) c.componentDidMount();
  return { c, draw, close: () => { if (c.componentWillUnmount) c.componentWillUnmount(); queue = []; } };
};
/* the pictures of a scene that are on the stage (one that waits outside it, or is not there yet, is not) */
const onStage = (x) => x.cast.filter((k) => k.o !== 0 && k.x > 0).map((k) => k.pic);
const beast = (pic) => pic.split(/[-~]/)[0];
/* all that one sees of a scene, as one text */
const all1 = (q) => (q ? JSON.stringify([q.at, q.when, q.cast.filter((k) => k.o !== 0 && k.x > 0), q.says, q.grass || '', q.prints || '']) : '');

/* ---------- the lessons, and the stage ---------- */
/* what somebody does, and a picture its scene shows from the first miss on: written here once more, since the scene of
   another deed would pass every rule below (a mouse asleep where the child hears that it hides) */
const DEEDS = {
  'anguja okañy': 'anguja-okañy', "anguja ho'u avati": 'avati-pehẽ', 'anguja oke': 'anguja-oke',
  "ka'i ndoikéi itakuápe": "ka'i-look", "ka'i ho'u pakova": 'pakova', "ka'i oguapy": "ka'i-oguapy",
  'ñandu guasu oñani': 'ñandu guasu-okyhyje', "ñandu guasu ho'u yvoty": "ñandu guasu-ho'u", 'ñandu guasu oguapy': "ñandu guasu-opytu'u"
};
const nights = C.sessions('g3').filter((s) => s.kind === 'night' && s.ready && s.data && s.data.whys);
if (!nights.length) { console.log('PROBLEMS:\n  no night of 3.º grado asks why'); process.exit(1); }
nights.forEach((s) => {
  const L = s.data.whys, own = s.data.words, reasons = [...new Set(L.map((x) => x.word))], how = {}, whose = {};
  if (reasons.length !== 3) bad(s.id, 'has ' + reasons.length + ' reasons: ' + list(reasons));
  reasons.forEach((r) => {
    if (L.filter((x) => x.word === r).length < 3) bad(s.id, '«' + r + '» is the reason of only ' + L.filter((x) => x.word === r).length);
    const w = own.find((x) => x.gn === r);
    if (!w || !C.word(w).pic.has) bad(s.id, '«' + r + '» is none of the night\'s words, or has no picture');
  });
  L.forEach((x) => {
    const at = s.id + ' «' + x.gn + '»';
    if (!/^[^.?!]+\. [^ ]+\?$/.test(x.gn) || !/^[^.?!]+\. ¿Por qué\?$/.test(x.es)) bad(at, 'is not a deed and its question, in both languages: «' + x.es + '»');
    if (C.fold(x.gn).split(/[ .?]+/).indexOf(C.fold(x.deed)) < 0) bad(at, 'does not say «' + x.deed + '»');
    if (C.fold(x.es).indexOf(C.fold(x.by) + ' ') !== 0) bad(at, 'its Spanish, «' + x.es + '», is not about «' + x.by + '»');
    if (!/\.$/.test(x.said.gn) || !/^Porque .+\.$/.test(x.said.es)) bad(at, 'its reason is «' + x.said.gn + '» «' + x.said.es + '»');
    (how[x.word] = how[x.word] || {})[x.said.gn] = 1;
    (whose[x.who] = whose[x.who] || []).push(x);
    if (!C.pic(x.who).has) bad(at, 'has no picture of «' + x.who + '»');
    const [a, m, b] = [':1', ':2', ':3'].map((n) => SCENES[x.scene + n]);
    if (!a || !m || !b) { bad(at, 'Scene does not draw «' + x.scene + '»'); return; }
    const one = onStage(a), deed = onStage(m), two = onStage(b), does = DEEDS[C.fold(x.gn.split('. ')[0])];
    if (!does || deed.indexOf(does) < 0) bad(at, 'its scene, «' + x.scene + '», shows ' + list(deed) + ', not «' + does + '»');
    [a, m, b].forEach((q) => onStage(q).forEach((k) => { if (!C.pic(k).has && !OWN[k]) bad(at, 'its stage has no picture «' + k + '»'); }));
    if (!a.says || a.says.sign !== '?' || m.says || b.says) bad(at, 'its stage asks nothing at first, or still asks later');
    if ([one, deed, two].some((q) => q.filter((k) => beast(k) === beast(x.who)).length !== 1)) bad(at, 'its stage has ' + list(one) + ', then ' + list(deed) + ', then ' + list(two) + ', not «' + x.who + '»');
    if (one.length > 1) bad(at, 'its stage has ' + list(one) + ' before the answer: it tells too much');
    const look = (q) => JSON.stringify([q.at, q.when, q.cast.filter((k) => k.o !== 0 && k.x > 0).map((k) => [k.pic, k.act || ''])]);
    if (look(a) === look(m)) bad(at, 'its stage does not show what is done after a miss: ' + list(deed));
    /* (something or somebody new on the stage, or the footprints of a long way) */
    const way = b.prints && !m.prints && b.prints.length >= 6 && two.length === deed.length;
    if (!(two.length > deed.length || way) || !deed.every((k) => two.indexOf(k) >= 0)) bad(at, 'its stage shows no reason for it: ' + list(deed) + ', then ' + list(two));
  });
  if (new Set(L.map((x) => C.fold(x.gn))).size !== L.length || new Set(L.map((x) => x.scene)).size !== L.length) bad(s.id, 'two deeds are the same, or share a scene');
  reasons.forEach((r) => { if (Object.keys(how[r]).length !== 1) bad(s.id, '«' + r + '» is said in more than one way: ' + list(Object.keys(how[r]))); });
  Object.keys(whose).forEach((k) => {
    if (whose[k].map((x) => x.word).sort().join() !== reasons.slice().sort().join()) bad(s.id, '«' + k + '» does things for ' + list(whose[k].map((x) => x.word)) + ': who it is tells the reason, not what is done');
    if (new Set(whose[k].map((x) => all1(SCENES[x.scene + ':1']))).size !== 1) bad(s.id, '«' + k + '» comes with more than one first picture: it tells what is done before it is heard');
  });
  TRACKS.forEach((t) => { if (C.gamesFor(s, t).indexOf('why') < 0) bad(s.id + ' ' + t, 'plays ' + list(C.gamesFor(s, t)) + ', not the why game'); });
  /* (with too few deeds, the night plays another game) */
  const few = Object.assign({}, s, { data: Object.assign({}, s.data, { whys: L.slice(0, 3) }) });
  TRACKS.forEach((t) => { if (C.gamesFor(few, t).indexOf('why') >= 0) bad(s.id + ' ' + t, 'asks why with three deeds'); });
});
/* the end: outside his room, in it, on his bed, and only then lying there, asleep or awake */
{
  const at = HOME.map((k) => (SCENES[k] || {}).tapir || {}), spot = (t) => [t.x, t.y, t.size].join();
  const [out, door, bed, asleep, awake] = at;
  if (at.length !== 5 || out.x > 0 || !(door.x > 0) || spot(bed) === spot(door) || spot(asleep) !== spot(bed) || spot(awake) !== spot(bed)
    || bed.pose !== 'stand' || asleep.pose !== 'sleep' || awake.pose !== 'rest') bad('the end', 'its scenes are ' + HOME.map((k, i) => k + ' ' + spot(at[i]) + ' ' + at[i].pose).join('; '));
}

/* ---------- the game ---------- */
let done = 0;
const orders = {}, asked = {}, counts = {};
nights.forEach((s) => TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips, L = s.data.whys;
  for (let k = 0; k < (on ? PLAYS : 4); k++) {
    window.__tpSalt = 'why' + k;
    /* (every other play, the night's tale was heard before) */
    const told = k % 2 === 1, where = s.id + ' ' + t + m.tag + ' ' + k, b = open(s.id, t, { voice: m.voice, clips: m.clips, told });
    const P = b.c.plan(), n = P.asks.length, row = P.asks.map((a) => a.word.gn), R = P.words.map((w) => w.gn);
    if (on) { orders[s.id + P.asks.map((a) => a.scene).join()] = 1; P.asks.forEach((a) => { asked[s.id + a.scene] = 1; }); counts[s.id + R.map((r) => row.filter((x) => x === r).length).join()] = 1; }
    if (n !== 6 || R.length !== 3 || R.map((r) => row.filter((x) => x === r).length).sort().join() !== '1,2,3') { bad(where, 'asks ' + n + ': ' + list(row)); b.close(); continue; }
    if (new Set(P.asks.map((a) => a.scene)).size !== n) bad(where, 'asks a deed twice: ' + list(P.asks.map((a) => a.scene)));
    if (P.asks.some((a, i) => P.asks.filter((x) => x.who === a.who).length !== 2 || (i && a.who === P.asks[i - 1].who))) bad(where, 'comes with ' + list(P.asks.map((a) => a.who)) + ': not each twice, or one twice running');
    if (R.join() !== s.data.words.map((w) => w.gn).filter((x) => row.indexOf(x) >= 0).join()) bad(where, 'its reasons stand ' + list(R) + ', not in the night\'s order');
    const card = (v, gn) => v.whys.find((x) => x.gn === gn);
    P.asks.forEach((a, i) => {
      const x = L.find((q) => q.scene === a.scene), full = C.norm(x.gn), deed = full.slice(0, full.indexOf('. ') + 1), other = R.find((r) => r !== a.word.gn), third = R.find((r) => r !== a.word.gn && r !== other);
      const whole = x.es.replace(/\. ¿Por qué\?$/, ' ') + 'porque' + x.said.es.slice(6);
      const kept = (v, upto) => R.forEach((r) => {
        const had = P.asks.slice(0, upto).filter((q) => q.word.gn === r), c = card(v, r);
        if (c.kept.length !== Math.max(1, had.length) || c.kept.filter((q) => q.bg === '#FFFFFF').length !== had.length) bad(where, '«' + full + '»: «' + r + '» keeps ' + c.kept.length + ', with ' + had.length + ' found');
        if (c.aria.indexOf(C.norm(r) + ': ') !== 0 || had.some((q) => c.aria.indexOf(q.by) < 0)) bad(where, '«' + full + '»: «' + r + '» is called «' + c.aria + '»');
      });
      said = [];
      let v = b.draw();
      run(900); v = b.draw();
      if (v.whys.length !== 3 || v.whys.map((w) => w.gn).join() !== R.join()) bad(where, 'question ' + (i + 1) + ' shows ' + list(v.whys.map((w) => w.gn)));
      if (v.scene.show !== a.scene + ':1' || v.scene.still !== true || v.scene.aria !== x.by) bad(where, '«' + full + '» comes with «' + v.scene.show + '» on the stage, called «' + v.scene.aria + '»');
      if (v.say.gn !== "Mba'érepa?" || v.say.es !== '¿Por qué lo hace? ¿Cómo está?') bad(where, '«' + full + '» comes with «' + v.say.gn + '» «' + v.say.es + '»');
      kept(v, i);
      if (on && (said.join() !== a.ask.key || v.order.a !== 'Ehendu' || v.order.deed || v.wave.mute)) bad(where, '«' + full + '» comes saying ' + list(said) + ', written «' + v.order.deed + v.order.a + v.order.b + v.order.c + '»');
      if (!on && (said.length || v.order.a + v.order.b + v.order.c !== full || !v.wave.mute || (v.announce + v.readGn).indexOf(full) < 0)) bad(where, '«' + full + '» is written «' + v.order.a + v.order.b + v.order.c + '», saying ' + list(said) + ', and a screen reader is told «' + v.announce + v.readGn + '»');
      if (on && (v.listenAria + v.announce + v.readGn + v.scene.aria).indexOf(deed.slice(0, -1)) >= 0) bad(where, 'a screen reader is told «' + deed + '» before it is answered');
      if (v.whys.some((w) => w.hint || w.off !== 'false' || w.bg !== '#FFF7EC')) bad(where, 'a reason rings, is off or is coloured as «' + full + '» is asked');
      if (i % 3 === k % 3 || k < 2) {
        /* another reason, tapped twice: one miss, and the stage shows what is done */
        now += 1000; card(v, other).pick(); now += 90; card(v, other).pick(); v = b.draw();
        if (b.c.state.wrong.length !== 1) bad(where, 'a double tap counts ' + b.c.state.wrong.length + ' misses');
        const es = P.words.find((w) => w.gn === other).es;
        if (v.say.gn !== C.VOICE.again || v.say.es !== 'Esa cara dice «' + es + '». Probá otra vez.' || v.scene.show !== a.scene + ':2' || v.scene.still || C.fold(v.scene.aria + '.') !== C.fold(x.es.replace(' ¿Por qué?', '')) || v.whys.some((w) => w.hint)) bad(where, 'a miss: «' + v.say.gn + '» «' + v.say.es + '», the stage at «' + v.scene.show + '», called «' + v.scene.aria + '»');
        if (v.order.a + v.order.b + v.order.c !== full || C.fold(v.order.b) !== C.fold(x.deed) || v.order.bg !== '#FFD34E') bad(where, 'after a miss it writes «' + v.order.a + '|' + v.order.b + '|' + v.order.c + '»');
        said = []; run(2600); v = b.draw();
        if (on && said[said.length - 1] !== a.ask.key) bad(where, 'after a miss it says ' + list(said));
        now += 1000; card(v, third).pick(); v = b.draw();
        if (v.whys.filter((w) => w.hint).map((w) => w.gn).join() !== a.word.gn || card(v, a.word.gn).aria.indexOf(', brilla') < 0) bad(where, 'after two misses rings ' + list(v.whys.filter((w) => w.hint).map((w) => w.gn)));
        run(2600); v = b.draw();
      }
      kept(v, i);
      said = []; now += 1000; card(v, a.word.gn).pick(); v = b.draw();
      if (!b.c.state.right || v.scene.show !== a.scene + ':3' || v.scene.still || !v.scene.move) bad(where, '«' + full + '» answered, the stage shows «' + v.scene.show + '»');
      if (v.order.deed !== deed || v.order.a + v.order.b + v.order.c !== C.norm(x.said.gn) || v.order.b !== (/gui\.$/.test(x.said.gn) ? 'gui' : '') || (v.order.b && v.order.bg !== '#FFD34E') || v.order.es !== whole || v.say.gn !== C.VOICE.good) bad(where, '«' + full + '» answered, it writes «' + v.order.deed + '» «' + v.order.a + v.order.b + '» «' + v.order.es + '»');
      if (on && said.join() !== a.said.key) bad(where, 'answered, it says ' + list(said));
      if (v.announce !== '¡Muy bien! ' + x.said.es || v.scene.aria !== whole) bad(where, 'answered, a screen reader is told «' + v.announce + '», and the stage is called «' + v.scene.aria + '»');
      if (card(v, a.word.gn).bg !== '#B8F0E0') bad(where, 'the right reason stays ' + card(v, a.word.gn).bg);
      kept(v, i + 1);
      /* a tap more, on any reason, does nothing */
      const w = b.c.state.wrong.length; card(v, other).pick(); if (b.c.state.wrong.length !== w || !b.c.state.right) bad(where, 'a tap after the answer counts');
      done++;
      run(3000);
    });
    /* the end */
    let v = b.draw();
    const END = C.GAME_END.why;
    if (!v.finished || v.here || v.scene.show !== HOME[0] || !v.scene.still) bad(where, 'it does not end: ' + v.scene.show);
    if (v.doneLine.indexOf(' de ' + n + ' a la primera.') < 0 && v.doneLine.indexOf('Te salieron las ' + n + '. ') !== 0) bad(where, 'its end card says «' + v.doneLine + '»');
    if (v.bye.on || v.praise.indexOf('Iporãite! ') !== 0 || v.announce !== v.doneLine) bad(where, 'as it ends, it says «' + v.bye.gn + '» already, or a screen reader is told «' + v.praise + '|' + v.announce + '»');
    kept6(v, P, where);
    /* he comes in, climbs on his bed, says that he is tired too, and lies down only then */
    said = []; const way = [];
    for (let i = 0; i < 25; i++) { run(100); v = b.draw(); const x = v.scene.show + (v.bye.on ? ' said' : ''); if (way[way.length - 1] !== x) way.push(x); if (v.scene.still !== (v.scene.show === HOME[0])) bad(where, v.scene.show + ' is ' + (v.scene.still ? '' : 'not ') + 'still'); }
    if (way.join() !== HOME.slice(0, 3).join() || /duerme|despierto/.test(v.scene.aria)) bad(where, 'Mborevi\'i comes home by ' + list(way));
    run(1000); v = b.draw();
    if (v.scene.show !== HOME[2] || !v.bye.on) bad(where, 'he does not say it on his bed: «' + v.scene.show + '», «' + v.bye.gn + '»');
    run(1500); v = b.draw();
    const waits = !!s.data.tale && !told;
    if (v.scene.show !== HOME[waits ? 4 : 3] || !(waits ? /: se acuesta, todavía despierto$/ : /: duerme$/).test(v.scene.aria)) bad(where, 'Mborevi\'i does not lie down as he should: «' + v.scene.show + '», «' + v.scene.aria + '», the tale ' + (waits ? 'still to come' : 'heard'));
    run(1000); v = b.draw();
    if (!v.bye.on || v.bye.gn !== END.gn || v.doneLine !== END.es || v.readGn !== END.gn || v.readEs !== ' ' + END.es || v.announce || v.praise) bad(where, 'at the end it says «' + v.bye.gn + '» «' + v.doneLine + '», and a screen reader is told «' + v.announce + v.readGn + '»');
    if (said.filter((x) => x === 'w:' + C.fold(END.gn)).length !== (on ? 1 : 0)) bad(where, 'at the end it plays ' + list(said));
    v.done(E);
    if (ended.join() !== 'why') bad(where, '«Jaha!» ends ' + list(ended));
    b.close();
  }
})));
/* (the end card's three reasons keep everyone) */
function kept6(v, P, where) { const n = v.whys.reduce((m, w) => m + w.kept.filter((q) => q.bg === '#FFFFFF').length, 0); if (n !== P.asks.length) bad(where, 'at the end the reasons keep ' + n); }
nights.forEach((s) => {
  const many = Object.keys(orders).filter((x) => x.indexOf(s.id) === 0).length, of = Object.keys(asked).filter((x) => x.indexOf(s.id) === 0).length, ways = Object.keys(counts).filter((x) => x.indexOf(s.id) === 0).length;
  if (many < 30) bad(s.id, 'only ' + many + ' orders over ' + PLAYS + ' plays');
  if (of !== s.data.whys.length) bad(s.id, 'only ' + of + ' of its ' + s.data.whys.length + ' deeds were asked over ' + PLAYS + ' plays');
  if (ways < 5) bad(s.id, 'the reason asked most is nearly always the same: ' + list(Object.keys(counts)));
});
/* tapped before it was heard, the deed is said, and nothing is answered; Back in the middle, and once the last answer
   is in, which keeps the star */
{
  window.__tpSalt = '';
  const b = open(nights[0].id, 'L2'), v = b.draw(), P = b.c.plan();
  run(100); now += 700; v.whys.find((x) => x.gn !== P.asks[0].word.gn).pick(); run(50);
  if (said.join() !== P.asks[0].ask.key || b.c.state.wrong.length) bad('why', 'a tap before the deed says ' + list(said) + ', and counts ' + b.c.state.wrong.length + ' misses');
  b.c.leave(); if (ended.join() !== 'go Tonight') bad('why', 'Back in the middle ends ' + list(ended));
  b.c.state = Object.assign({}, b.c.state, { q: P.asks.length - 1, right: true }); b.draw(); ended = []; b.c.leave();
  if (ended.join() !== 'why') bad('why', 'Back once the last answer is in ends ' + list(ended));
  b.close();
}
/* the big star's question on a deed: every deed can be asked, each with its own reason and the two others; and beside a
   tale, now the one is asked, now the other */
const whole = (x) => x.es.replace('. ¿Por qué?', '') + ' ' + x.said.es.charAt(0).toLowerCase() + x.said.es.slice(1);
nights.forEach((s) => {
  const from = C.asksOf(s), whys = from.asks.filter((a) => a.why), tale = C.taleOf(s), kinds = { why: 0, tale: 0 }, deeds = {};
  if (whys.length !== s.data.whys.length || from.asks.length !== whys.length + (tale ? tale.asks.length : 0)) bad(s.id, 'the big star can ask ' + whys.length + ' of its deeds, ' + from.asks.length + ' things in all');
  for (let k = 0; k < 200; k++) {
    const q = C.lineQuestion(s, null, false, 'x' + k, null), x = q && s.data.whys.find((y) => 'w:' + C.fold(y.gn) === q.line.key);
    if (!q) { bad(s.id, 'the big star asks nothing (' + k + ')'); break; }
    kinds[x ? 'why' : 'tale']++;
    if (!x) continue;
    deeds[x.gn] = 1;
    const cards = [q.line.right].concat(q.line.foils).map((w) => w.gn), all = [...new Set(s.data.whys.map((y) => y.word))];
    if (q.line.right.gn !== x.word || cards.slice().sort().join() !== all.sort().join() || [q.line.right].concat(q.line.foils).some((w) => !w.pic.has || !w.key)) bad(s.id, 'the big star on «' + x.gn + '» shows ' + list(cards));
    if (q.line.ask.key || q.line.ask.gn !== C.ASK_UI.why.gn || q.line.gn.indexOf(C.ASK_UI.why.gn) < 0) bad(s.id, 'the big star puts «' + q.line.gn + '», then «' + q.line.ask.gn + '» ' + q.line.ask.key);
    if (!q.line.said || q.line.said.gn !== x.said.gn || q.line.said.es !== whole(x)) bad(s.id, 'the big star on «' + x.gn + '» says «' + (q.line.said || {}).gn + '», «' + (q.line.said || {}).es + '»');
  }
  if (Object.keys(deeds).length !== s.data.whys.length) bad(s.id, 'over 200 big stars only ' + Object.keys(deeds).length + ' deeds are asked');
  if (tale && (kinds.why < 70 || kinds.tale < 70)) bad(s.id, 'of 200 big stars ' + kinds.why + ' ask about a deed and ' + kinds.tale + ' about the tale');
});
/* …and as its board puts it */
const stars = { heard: 0, read: 0 };
nights.forEach((s) => TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = m.voice && m.clips, id = 'g3u0' + s.unit + 'c';
  for (let k = 0; k < (on ? PLAYS : 8); k++) {
    window.__tpSalt = 'star' + k;
    const b = open(id, t, { voice: m.voice, clips: m.clips }), where = 'big star ' + id + ' ' + t + m.tag + ' ' + k;
    b.draw();
    const r = b.c.qList.findIndex((q) => q.line && q.line.does), q = b.c.qList[r];
    if (!q) { b.close(); continue; }
    const x = s.data.whys.find((y) => 'w:' + C.fold(y.gn) === q.line.key), deed = { gn: x.gn.replace(" Mba'érepa?", ''), es: x.es.replace(' ¿Por qué?', '') };
    b.c.state = Object.assign({}, b.c.state, { r }); said = []; b.draw(); run(2500); let v = b.draw();
    const hear = on && t !== 'L1' && r % 2 === 0, was = (y) => (y.listenMode ? 'by ear, ' : '') + (y.lineRead ? 'written «' + y.line.gn + '», ' : '') + '«' + y.two.gn + '» «' + y.two.es + '»';
    stars[hear ? 'heard' : 'read']++;
    if (hear ? !v.listenMode || v.lineRead || said.join() !== q.line.key : v.listenMode || !v.lineRead || v.line.gn !== deed.gn || said.length) bad(where, '«' + x.gn + '» is asked ' + was(v) + ', saying ' + list(said));
    if (v.two.gn !== C.ASK_UI.why.gn || v.two.es !== C.ASK_UI.why.es) bad(where, '«' + x.gn + '» is asked ' + was(v));
    run(1000); v.options.find((o) => o.key !== q.line.right.picKey).pick(); run(50); v = b.draw();
    if (!v.lineRead || v.line.gn !== deed.gn || v.two.gn !== C.ASK_UI.why.gn || v.two.es !== deed.es + ' ' + C.ASK_UI.why.es || v.announce.indexOf(deed.es) !== 0) bad(where, 'after a miss «' + x.gn + '» is ' + was(v) + ', and one hears «' + v.announce + '»');
    run(4000); v = b.draw(); v.options.find((o) => o.key === q.line.right.picKey).pick(); run(50); v = b.draw();
    if (v.say.es !== '«' + x.said.gn.replace(/\.$/, '') + '»: ' + whole(x) || v.announce.indexOf(whole(x)) < 0 || !v.lineRead) bad(where, 'the right answer on «' + x.gn + '» says «' + v.say.es + '»');
    b.close();
  }
})));
if (stars.heard < 10 || stars.read < 10) bad('the big star', 'asks about a deed ' + stars.heard + ' times by ear and ' + stars.read + ' to read');
/* beside an engine from before the game, the board opens empty and does not break */
{
  const b = open(nights[0].id, 'L2'), plan = C.whysPlan;
  C.whysPlan = undefined; b.c.made = null;
  try { if (!b.c.renderVals().finished) bad('why', 'beside an older engine it asks something'); } catch (e) { bad('why', 'beside an older engine: ' + e.message); }
  C.whysPlan = plan; b.close();
}

window.__tpVoiced = shipped;
console.log(nights.length + ' night that asks why: ' + done + ' reasons found on ' + TRACKS.length + ' tracks; ' + (stars.heard + stars.read) + ' deeds asked by the big star');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

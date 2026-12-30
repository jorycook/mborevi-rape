/* A poem of the child's own («Ejapo peteĩ ñe'ẽpoty», Verse, 3.º grado unit 6): the lessons' rules for it, and the game
   as its board plays it, on every track, over many plays (salts), on a sound that plays every clip 600 ms to its end;
   with the voice off (the clips are there, the speaker is crossed out), with no clip at all, with the grade's voice
   file failed, and with that file late.
   - The lessons: a night with such a poem (data.verse) asks three questions, who it is about and what they do, twice;
     each has three answers with their pictures, of whoever the board can draw; every line says a thing done as somebody
     else does it, without a capital or a stop (the poem puts them), and everything has its clip. The two last lines end
     alike; of the lines to choose some pairs do and some do not, so that there is something to find.
   - The stage: what each line says shows in how they stand, with motion off too: whoever it is done like at the left,
     the child's own at the right, both whole inside the picture, and no two lines look the same. Beside the stone
     nothing moves; everywhere else something does. Of two steps drawn in turn only one shows with motion off.
   - The game: each of the 27 poems can be made, is told as it was chosen, each line said, lit and done on the stage in
     its turn, and is said by the child, with four pictures to remember it by, before the star is won, once. The first
     time the poem is heard to its end; a night played again, or a second poem, goes at the child's pace. The cards
     stand as in the lessons on the first evening, in a new order at every later play. The speaker says what stands
     written beside it, and no timer silences a line before its end, however late its clip came.
   - A child in a hurry, one who changes their mind, one who taps on and on, one who touches nothing, one who is
     interrupted, one who moves by keys or hears the screen read; and a phone whose sound waits for a tap.
   Usage: node tests/test-verse.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const { C, S, CLIP, load, open, pass, run, hand, reader, hush, said, ended, kept, beeps, cuts, page, comes, deaf, lasts, now, E, TRACKS } = require('./child.js');
const PATH = require('../tools/art/paths.js');
const HEROES = load('Verse', 'HEROES');
/* (the clips the app has, by its own index: child.js says of every clip that it is there) */
const VOICED = JSON.parse(/window\.__tpVoiced = window\.__tpVoiced \|\| (\{.*?\});/.exec(require('fs').readFileSync('project/tp-sound.js', 'utf8'))[1]);
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const list = (xs) => xs.join(', ') || 'nothing';
const W = (gn) => 'w:' + C.fold(gn);
const KEYS = ['who', 'a', 'b'];
const PLAYS = 40;
/* the clips that a timer silenced before their end (child.js hears only one that begins over another: a board that stops
   the first before it asks for the second is not heard there) */
const silenced = [];
{
  let timer = false;
  const set = global.setTimeout, stop = S.stop;
  global.setTimeout = (fn, ms) => set(() => { timer = true; fn(); timer = false; }, ms);
  S.stop = () => { if (timer && S.at() >= 0 && S.over() < 0 && page.state === 'visible') silenced.push(said[said.length - 1] + ' after ' + S.at() + ' ms'); stop(); };
}
const MODES = [{ o: {}, tag: '' }, { o: { voice: false }, tag: ', voice off' }, { o: { clips: false }, tag: ', no clips' }, { o: { lost: true }, tag: ', voice file failed' }];

/* ---------- the lessons ---------- */
const nights = C.ORDER().flatMap((g) => C.sessions(g)).filter((s) => s.kind === 'night' && s.ready && C.verseOf(s));
if (!nights.length) { console.log('PROBLEMS:\n  no night has a poem of the child\'s own'); process.exit(1); }
nights.forEach((s) => {
  const d = C.verseOf(s), where = (x) => s.id + ' «' + x.gn + '»', lines = d.a.concat(d.b, d.end), ends = (x) => C.lastVowel(x.gn);
  KEYS.forEach((k) => {
    if (!/^[A-ZÑ][^.!?]*\?$/.test(d.ask[k].gn) || !/^¿[^.!?]+\?$/.test(d.ask[k].es)) bad(where(d.ask[k]), 'is not a question in both languages: «' + d.ask[k].es + '»');
    if (d[k].length !== 3 || new Set(d[k].map((x) => x.id)).size !== 3) bad(s.id, 'has ' + list(d[k].map((x) => x.id)) + ' to answer «' + d.ask[k].gn + '»');
  });
  if (d.end.length !== 2) bad(s.id, 'its poem has ' + d.end.length + ' last lines, not two');
  Object.values(d.ask).concat(d.who, lines).forEach((x) => { if (x.key !== W(x.gn) || !(x.key in VOICED)) bad(where(x), 'has no clip (' + x.key + ')'); });
  d.who.concat(lines).forEach((x) => { if (!x.pic.has) bad(where(x), 'has no picture'); });
  d.who.forEach((x) => { if (!HEROES[x.id]) bad(where(x), 'the board does not draw «' + x.id + '»'); });
  lines.forEach((x) => {
    if (/^[A-ZÑ]|[.,;:!?]$/.test(x.gn) || /^[A-Z]|[.,;:!?]$/.test(x.es)) bad(where(x), 'has a capital or a stop of its own («' + x.es + '»)');
    if (!/[ií]cha [^ ]+$/.test(x.gn) || !/ como /.test(x.es)) bad(where(x), 'does not say how somebody else does it («' + x.es + '»)');
  });
  d.a.concat(d.b).forEach((x) => { if (!x.short || x.short.length > 14) bad(where(x), 'its card says «' + x.short + '»'); });
  if (ends(d.end[0]) !== ends(d.end[1])) bad(s.id, 'its last two lines do not end alike');
  const pairs = d.a.flatMap((a) => d.b.map((b) => ends(a) === ends(b)));
  if (!pairs.includes(true) || !pairs.includes(false)) bad(s.id, 'the two lines chosen ' + (pairs.includes(true) ? 'always' : 'never') + ' end alike: there is nothing to find');
  TRACKS.forEach((t) => { if (C.gamesFor(s, t).indexOf('verse') < 0) bad(s.id + ' ' + t, 'plays ' + list(C.gamesFor(s, t)) + ', not its poem'); });
});
const N = nights[0], D = C.verseOf(N);
const POEMS = D.who.flatMap((w) => D.a.flatMap((a) => D.b.map((b) => ({ who: w.id, a: a.id, b: b.id }))));
const of = (k, id) => D[k].find((x) => x.id === id);
const big = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const rhymes = (pick) => C.lastVowel(of('a', pick.a).gn) === C.lastVowel(of('b', pick.b).gn);
if (POEMS.length !== 27) bad(N.id, 'has ' + POEMS.length + ' poems, not 27');

/* ---------- the stage ---------- */
/* whoever each thing is done like, by the picture of theirs that stands there; and the hero's own */
const LIKE = { wind: 'cloud', rhea: 'rhea', monkey: "ka'i-run", star: 'mbyja', toad: 'kururu', stone: 'ita', child: 'child', bird: 'bird' };
const OWN = { karumbe: /^karumbe/, anguja: /^anguja/, mborevii: /^tapir/ };
/* where a layer's lines reach, with motion off: its paths' points, moved as its box, its own turn, how its actor leans
   and where they stand move them ([x0, y0, x1, y1] on the stage, 352 by 320) */
const turned = (t, [ox, oy], [x, y], size) => {
  (t.match(/\w+\([^)]*\)/g) || []).reverse().forEach((f) => {
    const [, name, args] = /(\w+)\(([^)]*)\)/.exec(f), n = args.split(',').map((q) => (/%/.test(q) ? parseFloat(q) / 100 * size : parseFloat(q)));
    const dx = x - ox, dy = y - oy, r = n[0] * Math.PI / 180;
    if (name === 'rotate') { x = ox + dx * Math.cos(r) - dy * Math.sin(r); y = oy + dx * Math.sin(r) + dy * Math.cos(r); }
    else if (name === 'scale') { x = ox + dx * n[0]; y = oy + dy * (n.length > 1 ? n[1] : n[0]); }
    else if (name === 'translate') { x += n[0]; y += n[1] || 0; }
    else if (name === 'translateY') y += n[0];
    else bad('the stage', 'moves somebody by «' + f + '»');
  });
  return [x, y];
};
const reach = (a, l) => {
  const w = parseFloat(l.w), from = l.from.split(' ').map((q) => parseFloat(q) / 100 * w), p = l.p, out = [Infinity, Infinity, -Infinity, -Infinity];
  [p.f0.d, p.f1.d, p.f2.d, p.f3.d, p.f4.d, p.f5.d, p.pink, p.white, p.ink, p.line].filter((d) => d && d !== 'M0 0').forEach((d) => PATH.parse(d).forEach((q) => {
    if (!q.segs.length) return;
    PATH.points(q, 4).forEach((pt) => {
      const [bx, by] = turned(l.t, from, [pt[0] / 100 * w, pt[1] / 100 * w], w), [ax, ay] = turned(a.lean, [100, 200], [bx + parseFloat(l.x), by + parseFloat(l.y)], 200), [x, y] = turned(a.at, [0, 0], [ax, ay], 200);
      out[0] = Math.min(out[0], x); out[1] = Math.min(out[1], y); out[2] = Math.max(out[2], x); out[3] = Math.max(out[3], y);
    });
  }));
  return out;
};
/* what shows, with motion off, that the child's own (a) does as the other one (f) does: both lean, or both stand on a
   rhea's legs, are up in the air, shine, are swollen; the child's own has the greys of a stone, sleeps, has wings */
const lowest = (a) => Math.max(...a.layers.filter((l) => l.o && l.key !== 'spring').map((l) => reach(a, l)[3]));
const many = (a, key) => a.layers.filter((l) => (key.test ? key.test(l.key) : l.key === key)).length;
const SAME = {
  wind: (a) => /^rotate\(-/.test(a.lean), rhea: (a, f) => many(a, 'leg') === 2 && many(f, 'leg') === 2, monkey: (a, f) => lowest(a) < 248 && lowest(f) < 248,
  star: (a, f) => a.layers[0].key === 'light' && f.layers[0].key === 'light', toad: (a, f) => many(a, /-ball$/) === 1 && many(f, 'throat') === 1,
  stone: (a) => a.layers.every((l) => ['f0', 'f1', 'f2', 'f3', 'f4', 'f5'].every((k) => l.p[k].d === 'M0 0' || /^(none|rgb\((\d+),\d+,\d+\))$/.test(l.p[k].fill))), child: (a) => many(a, /-shut$/) === 1, bird: (a) => many(a, 'wing') === 2 && lowest(a) < 248
};
/* everything of a picture that motion off leaves; and every movement in it */
const still = (st) => JSON.stringify([st.moon, st.land, st.streaks, st.cast.map((a) => [a.at, a.lean, a.layers.filter((l) => l.o).map((l) => [l.key, l.x, l.y, l.w, l.t, l.p.f1.fill])])]);
const moves = (st) => [st.pass, st.twinkle, st.streaks ? 'streaks' : 'none'].concat(st.cast.flatMap((a) => [a.come, a.move].concat(a.layers.map((l) => l.anim)))).filter((x) => x !== 'none');
{
  const b = open('Verse', N, 'L2', { alone: true }), seen = {};
  if (!b.c.stage({}, '').empty || b.c.stage({ who: 'karumbe' }, 'who').empty) bad('the stage', 'does not wait for somebody, or still does once they are there');
  POEMS.forEach((pick) => ['who', pick.a, pick.b, 'child', 'bird', 'fin'].forEach((at) => {
    const name = [pick.who].concat(at === 'fin' ? [pick.a, pick.b] : [], at).join(' '), where = 'the stage, ' + name;
    if (seen[name]) return;
    const st = b.c.stage(pick, at), [friend, hero, extra] = st.cast, keys = (a) => a.layers.map((l) => l.key);
    seen[name] = still(st);
    if (st.empty || !keys(hero).some((k) => OWN[pick.who].test(k))) bad(where, 'the child\'s own is not there: ' + list(keys(hero)));
    const mid = (a, key) => { const x = reach(a, a.layers.find((l) => (key.test ? key.test(l.key) : l.key === key))); return (x[0] + x[2]) / 2; };
    if (LIKE[at] && keys(friend).indexOf(LIKE[at]) < 0) bad(where, 'whoever it is done like is not there, but ' + list(keys(friend)));
    else if (LIKE[at] && mid(friend, LIKE[at]) > mid(hero, OWN[pick.who]) - 60) bad(where, 'they stand at ' + Math.round(mid(friend, LIKE[at])) + ' and ' + Math.round(mid(hero, OWN[pick.who])) + ', one on the other');
    if (SAME[at] && !SAME[at](hero, friend)) bad(where, 'how they stand does not show that both do the same: ' + list(keys(hero)) + ' ' + hero.lean + '; ' + list(keys(friend)));
    /* (a second step waits unseen for its turn; and who bows does it once they have come there, not on their way down) */
    if (st.cast.some((a) => a.layers.some((l) => /^tp-talk-b /.test(l.anim) !== !l.o))) bad(where, 'with motion off somebody is drawn in two steps at once, or not at all');
    if (at === 'fin' && !(parseFloat(/ (\d+)ms$/.exec(hero.move) ? RegExp.$1 : 0) >= parseFloat(/ (\d+)ms /.exec(hero.glide)[1]))) bad(where, 'bows on the way: ' + hero.glide + ', ' + hero.move);
    if (at === 'who' && (friend.layers.length || extra.layers.length)) bad(where, 'somebody else is there: ' + list(keys(friend).concat(keys(extra))));
    if (at === 'fin' && ({ wind: 'cloud', rhea: 'ñandu guasu', monkey: "ka'i-walk" }[pick.a] !== keys(friend)[0] || LIKE[pick.b] !== keys(extra)[0])) bad(where, 'bows with ' + list(keys(friend).concat(keys(extra))));
    /* nobody is cut by the frame, nor under the ground, nor upside down (it leaves 244 px of the 320 in the smallest
       window, 200 beside the end card) */
    const top = at === 'fin' ? 120 : 76;
    st.cast.forEach((a) => a.layers.filter((l) => l.o && !/^(puff|sleep)$/.test(l.key)).forEach((l) => {
      const [x0, y0, x1, y1] = reach(a, l).map(Math.round);
      if (x0 < -2 || x1 > 354 || y0 < top - 2 || y1 > 322) bad(where, '«' + l.key + '» reaches out of the picture: ' + [x0, y0, x1, y1]);
      if (/scale\([^)]*-|rotate\(-?([3-9]\d|\d{3})/.test(l.t + a.lean)) bad(where, '«' + l.key + '» is turned over: ' + l.t + ' ' + a.lean);
    }));
    /* beside the stone nothing moves; elsewhere something does (coming in, which is once, is not enough) */
    const all = moves(st), on = all.filter((x) => /infinite|streaks/.test(x) && !/^tp-tw /.test(x));
    if (at === 'stone' ? all.length : LIKE[at] && !on.length && !(at === 'toad' && all.some((x) => /^tp-swell /.test(x)))) bad(where, at === 'stone' ? 'something moves: ' + list(all) : 'nothing moves');
  }));
  D.who.forEach((w) => {
    const own = Object.keys(seen).filter((n) => n.indexOf(w.id + ' ') === 0);
    if (own.length !== 18 || new Set(own.map((n) => seen[n])).size !== own.length) bad('the stage', 'of ' + own.length + ' pictures of «' + w.id + '» only ' + new Set(own.map((n) => seen[n])).size + ' look different with motion off');
  });
  b.close();
}

/* ---------- every poem, on every track ---------- */
/* what the picture above is called, for who does not see it */
const called = (pick, line) => big(of('who', pick.who).es) + (line ? ': ' + line.es + '.' : '.');
/* the three dots above (x: done, .: now, -: to come), and what they are called; and what the yellow button says */
const signs = (where, v, dots, name, button) => {
  const is = v.dots.map((d) => ({ '#FFD34E': 'x', '#FFE7A3': '.', transparent: '-' }[d.bg])).join('');
  if (is !== dots || v.dotsAria !== name) bad(where, 'its three dots are ' + is + ', called «' + v.dotsAria + '»');
  if (button && v.onward.gn + ' ' + v.onward.es !== button) bad(where, 'its yellow button says «' + v.onward.gn + ' ' + v.onward.es + '»');
};
/* a written line whose last vowel stands apart: nothing after it is a vowel */
const parted = (l) => /^[aeiouy][\u0300-\u036f]*$/i.test(l.tail.normalize('NFD')) && !/[aeiouy]/i.test(l.stop.normalize('NFD'));
/* …and the line stays one piece for a screen reader, by its name: piece by piece it would be «guyráicha ovev», «e» */
require('fs').readFileSync('project/Verse.dc.html', 'utf8').split('\n').filter((l) => /\{\{ l\.stem \}\}/.test(l)).forEach((l, i, all) => {
  if (all.length !== 2 || !/^<div lang="gn" role="img" aria-label="\{\{ l\.gn \}\}"/.test(l)) bad('a line with its last vowel coloured', 'is read in pieces: ' + l.slice(0, 80));
});
/* the names of the places below, i the one asked about: what is there, which one is asked about now, which a tap changes */
const places = (where, v, i) => v.parts.slice(0, 3).forEach((p, j) => {
  if (!(j === i ? /[pP]regunta de ahora$/ : p.named ? /\. Cambiarlo$/ : /: todavía falta$/).test(p.aria) || (p.off === 'false') !== /Cambiarlo$/.test(p.aria)) bad(where, 'place ' + (j + 1) + ', which ' + (p.off === 'false' ? 'a tap changes' : 'no tap changes') + ', is called «' + p.aria + '»');
});
/* how large a word is (C.sized), in px, with letters so many times larger */
const px = (size, letters) => { const [, most, room] = /^min\((\d+)px, calc\(([\d.]+)px \/ var/.exec(size) || [0, parseFloat(size), Infinity]; return Math.min(most, room / (letters || 1)) * (letters || 1); };
let made = 0;
/* a moment later (100 ms, or so many), drawn again only if something changed */
const tick = (b, v, ms) => { const was = b.c.state; run(ms || 100); return b.c.state === was ? v : b.draw(); };
const tap = (b, k, id) => { hand(1000); hush(); b.draw().options.find((o) => o.key === id).pick(); return b.draw(); };
const poem = (track, mode, pick, n) => {
  const heard = !mode.tag, where = Object.values(pick).join(' ') + ' ' + track + mode.tag, want = C.madeVerse(D, pick), does = [of('a', pick.a), of('b', pick.b)].concat(D.end), alike = rhymes(pick);
  const b = open('Verse', N, track, Object.assign({ game: 'verse', salt: n ? 'poem' + n : '' }, mode.o));
  let v = b.draw();
  made++;
  if (v.stage.aria !== 'Una noche con luna y estrellas. Falta alguien.' || !v.stage.empty || v.titleGn !== C.GAMES.verse.gn) bad(where, 'opens as «' + v.titleGn + '», the stage called «' + v.stage.aria + '»');
  KEYS.forEach((k, i) => {
    const q = D.ask[k], at = where + ', «' + q.gn + '»', o = of(k, pick[k]), late = track === 'L1' ? 2500 : 450;
    /* asked: written at once in both languages, and said after a moment, longer for a child who reads it first */
    if (!v.making || v.told || v.mine || v.finished || !v.asking || v.ask.gn !== q.gn || v.ask.es !== q.es || b.c.state.i !== i) bad(at, 'is asked as «' + v.ask.gn + '» «' + v.ask.es + '»');
    if (v.options.map((x) => x.key).sort().join() !== D[k].map((x) => x.id).sort().join()) bad(at, 'has the cards ' + list(v.options.map((x) => x.key)));
    v.options.forEach((x) => { const w = of(k, x.key); if (x.gn !== w.gn || x.es !== (w.short || w.es) || x.aria !== w.gn + ': ' + w.es || x.pic !== w.pic && x.pic.f0.d !== w.pic.f0.d || x.on !== 'false' || x.hint || x.off !== 'false') bad(at, 'has the card ' + JSON.stringify([x.key, x.gn, x.es, x.aria, x.on, x.off])); });
    if (v.parts.map((x) => (x.named ? 'x' : x.open ? '?' : '-') + (x.now ? '!' : '')).join('') !== ['?!??-', 'x?!?-', 'xx?!-'][i]) bad(at, 'its four places are ' + v.parts.map((x) => (x.named ? 'x' : x.open ? '?' : '-') + (x.now ? '!' : '')).join(''));
    if (!!v.wave.mute !== !heard || /en voz alta$/.test(v.listenAria) !== !heard || !/(escuchá|un grande lee) la pregunta/.test(v.listenAria)) bad(at, 'its speaker is ' + (v.wave.mute ? '' : 'not ') + 'crossed out, and called «' + v.listenAria + '»');
    signs(at, v, '.--', 'Parte 1 de 3: inventar, pregunta ' + (i + 1) + ' de 3');
    places(at, v, i);
    if (px(v.ask.size) < 20 || v.options.some((x) => px(x.font) < 13)) bad(at, 'is written in letters of ' + list([v.ask.size].concat(v.options.map((x) => x.font))));
    hush();
    v = pass(b, late - 100);
    if (said.length) bad(at, 'is said at once: ' + list(said));
    v = pass(b, 200);
    if (said.join() !== (heard ? q.key : '') || v.ask.mark !== '#FFE7A3') bad(at, 'says ' + list(said) + ', lit ' + v.ask.mark);
    v = pass(b, 700);
    /* chosen: said, written, done on the stage, and in its place, all at the tap */
    v = tap(b, k, pick[k]);
    const card = v.options.find((x) => x.key === pick[k]);
    if (said.join() !== (heard ? o.key : '') || beeps[beeps.length - 1] !== 'pair') bad(at, 'choosing «' + o.gn + '» says ' + list(said));
    if (card.on !== 'true' || v.options.filter((x) => x.on === 'true').length !== 1 || !v.parts[i].named || v.parts[i].bg !== '#B8F0E0') bad(at, '«' + o.gn + '», chosen, does not show as chosen');
    places(at, v, i);
    if (v.stage.aria !== called(pick, i ? o : null) || (i && v.stage.cast[0].layers.map((l) => l.key).indexOf(LIKE[o.id]) < 0)) bad(at, '«' + o.gn + '», chosen, is not done on the stage: «' + v.stage.aria + '»');
    if (i < 2 || !alike ? !v.asking || v.ask.gn !== o.gn || v.ask.es !== o.es : v.asking || !v.rhyming || v.pair.map((l) => l.stem + l.tail + l.stop).join('/') !== of('a', pick.a).gn + '/' + o.gn) bad(at, '«' + o.gn + '», chosen, is written as «' + v.ask.gn + '» «' + v.ask.es + '»');
    if (v.announce !== 'Elegiste: ' + o.es + '.' || !/(escuchá|un grande lee) lo que elegiste/.test(v.listenAria)) bad(at, 'a screen reader is told of the choice «' + v.announce + '», the speaker called «' + v.listenAria + '»');
    /* two lines that end alike show it, once both have been said, and long enough to be seen; then the next comes */
    let ms = 0, found = -1, does = '';
    for (; ms < 9000 && v.making && b.c.state.i === i; ms += 100) {
      does = moves(v.stage).join();
      v = tick(b, v);
      if (found < 0 && v.alikeO && v.rhyming && v.making) {
        found = ms;
        if (v.pair.some((l) => C.lastVowel(l.tail) !== C.lastVowel(o.gn) || !parted(l) || l.gn !== l.stem + l.tail + l.stop || px(l.size) < 13) || v.pair.some((l) => !/^tp-yes-big/.test(l.star)) || beeps[beeps.length - 1] !== 'right' || v.announce !== '¡Las dos líneas terminan igual!') bad(at, 'two lines that end alike show «' + v.pair.map((l) => l.stem + '|' + l.tail).join(' / ') + '», and a screen reader hears «' + v.announce + '»');
      }
    }
    const reads = heard ? CLIP : Math.max(1200, 70 * C.chars(o.gn).length);
    if ((found >= 0) !== (i === 2 && alike)) bad(at, 'two lines that ' + (alike ? '' : 'do not ') + 'end alike ' + (found >= 0 ? '' : 'do not ') + 'show it');
    if (found >= 0 && (found < reads - 100 || ms - found < 1500)) bad(at, 'that two lines end alike shows ' + found + ' ms after the tap, for ' + (ms - found) + ' ms');
    if (ms < reads + 300 || ms > reads + 2600) bad(at, 'the next thing comes ' + ms + ' ms after the tap');
    if (moves(v.stage).join() !== does) bad(at, 'as the next thing comes the stage, where nothing changes, moves anew');
  });
  /* told: its four lines written, and each said, lit and done on the stage in its turn, its Spanish below */
  const at = where + ', told', whole = want.map((l) => l.es).join(' ');
  if (!v.told || v.making || v.poem.map((l) => l.gn).join('/') !== want.map((l) => l.gn).join('/') || v.poem.some((l) => l.stem + l.tail + l.stop !== l.gn)) bad(at, 'is written as ' + v.poem.map((l) => l.stem + l.tail + l.stop).join(' / '));
  if (want.map((l) => l.gn).join(' ') !== big(of('a', pick.a).gn) + ', ' + of('b', pick.b).gn + '; ' + D.end[0].gn + ', ' + D.end[1].gn + '.') bad(at, 'is «' + want.map((l) => l.gn).join(' ') + '»');
  signs(at, v, 'x.-', 'Parte 2 de 3: escuchar', 'Ndeháma! ¡Ahora vos!');
  if (v.poem.some((l) => !parted(l)) || v.meaning.whole !== whole || !/ la poesía/.test(v.listenAria)) bad(at, 'its last vowels are ' + v.poem.map((l) => l.stem + '|' + l.tail + '|' + l.stop).join(' / ') + ', the room for its Spanish is that of «' + v.meaning.whole + '», its speaker called «' + v.listenAria + '»');
  /* (the longest line is not much smaller than the rest where the letters are larger) */
  [1, 1.3].forEach((x) => ['size', 'small'].forEach((k) => { const all = v.poem.map((l) => px(l[k], x)); if (Math.min(...all) < 13 * x || Math.max(...all) > 1.15 * Math.min(...all)) bad(at, 'with letters ' + x + ' its lines are ' + list(all.map(Math.round)) + ' px high'); }));
  if (v.poem.map((l) => l.alike).join() !== [alike, alike, true, true].join() || (alike && v.poem[0].fill === v.poem[2].fill)) bad(at, 'the stars at its lines\' ends are ' + v.poem.map((l) => l.alike + ' ' + l.fill).join(', '));
  if (v.waits !== (heard ? 'true' : 'false') || v.forwardO !== (heard ? 0.5 : 1)) bad(at, '«Ndeháma!» waits: ' + v.waits + ', ' + v.forwardO);
  if (heard ? v.meaning.es : v.meaning.es !== whole) bad(at, 'its Spanish comes at once: «' + v.meaning.es + '»');
  const turns = [];
  let talks = false;
  hush();
  v = pass(b, track === 'L1' ? 13000 : 11000, (x) => {
    talks = talks || (x.talk && !!x.wave.bars);
    const lit = x.poem.map((l) => l.mark !== 'transparent').indexOf(true), key = [lit, x.stage.aria, x.meaning.es].join('|');
    if (x.poem.filter((l) => l.mark !== 'transparent').length > 1) bad(at, 'more than one line is lit');
    if (heard && lit >= 0 && x.talk && said[said.length - 1] !== want[lit].key) bad(at, 'line ' + (lit + 1) + ' is lit while ' + said[said.length - 1] + ' is said');
    if (turns[turns.length - 1] !== key) turns.push(key);
  });
  const shows = want.map((l, j) => [j, called(pick, does[j]), l.es].join('|')).concat([[-1, called(pick, D.end[1]), whole].join('|')]);
  if (turns.filter((x) => shows.indexOf(x) >= 0).join('/') !== shows.join('/')) bad(at, 'shows ' + turns.join(' / '));
  if (said.join() !== (heard ? want.map((l) => l.key).join() : '') || talks !== heard) bad(at, 'says ' + list(said) + ', Mborevi\'i\'s mouth ' + (talks ? 'moving' : 'still'));
  if (v.waits !== 'false' || v.forwardO !== 1 || v.meaning.es !== whole || !/^tp-nudge/.test(v.nudge) || v.announce !== whole) bad(at, 'once told, «Ndeháma!» waits: ' + v.waits + ', and does ' + v.nudge + ', its Spanish is «' + v.meaning.es + '», and a screen reader hears «' + v.announce + '»');
  if (kept.length || ended.length) bad(at, 'its star is won before the child has said it');
  /* the child says it: the words put away, a picture for each line; one opened is said and written */
  hush(); hand(1000); v.forward(E); v = pass(b, 1800);
  const mine = where + ', said by the child', j = n % 4;
  if (!v.mine) { bad(mine, 'does not come at a tap on «Ndeháma!»'); b.close(); return; }
  if (v.told || v.say.gn !== C.VOICE.turn || v.opened || !v.closed || v.line.gn || said.join() !== (mode.o.voice === false || mode.o.clips === false ? '' : 'u:' + C.fold(C.VOICE.turn))) bad(mine, 'says ' + list(said) + ', «' + v.say.gn + '», and shows «' + v.line.gn + '»');
  if (v.clues.length !== 4 || v.clues.some((c, i) => c.pic.f0.d !== want[i].pic.f0.d || c.aria !== 'Línea ' + (i + 1) + (heard ? ': escuchala' : ': leela') || c.on !== 'false')) bad(mine, 'its pictures are called ' + list(v.clues.map((c) => c.aria)));
  if (v.stage.aria !== called(pick) || v.pose !== 'listen') bad(mine, 'its stage shows «' + v.stage.aria + '», and Mborevi\'i does «' + v.pose + '»');
  signs(mine, v, 'xx.', 'Parte 3 de 3: decirla vos', 'Opa! Ya la dije');
  hush(); hand(1000); v.clues[j].open(); v = b.draw();
  if (v.clues[j].on !== 'true' || !v.opened || v.line.gn !== want[j].gn || v.line.es !== want[j].es || said.join() !== (heard ? want[j].key : '') || v.stage.aria !== called(pick, does[j])) bad(mine, 'line ' + (j + 1) + ' opened shows «' + v.line.gn + '» «' + v.line.es + '», says ' + list(said) + ', the stage at «' + v.stage.aria + '»');
  v = pass(b, 3000);
  if (v.announce !== 'Línea ' + (j + 1) + ': ' + want[j].es.replace(/[.,;]$/, '') + '.' || !v.opened) bad(mine, 'line ' + (j + 1) + ', heard, is told to a screen reader as «' + v.announce + '»');
  /* the end: the star, once; the poem stands there; and what the app says is only what it knows */
  hush(); hand(1000); v.forward(E); v = b.draw();
  const end = where + ', its end';
  signs(end, v, 'xxx', 'Terminado', 'Jaha! ¡Vamos!');
  if (!v.finished || !v.fresh || v.playing || kept.join() !== 'won' || beeps[beeps.length - 1] !== 'star') bad(end, 'the star is not won: ' + list(kept));
  if (v.poem.map((l) => l.gn).join() !== want.map((l) => l.gn).join() || !v.written || v.doneLine !== 'Hiciste una poesía. ¡Decila en tu casa!' || v.praise !== 'Iporãite! Rehupyty peteĩ mbyja. ' || v.announce !== v.doneLine || v.stage.aria !== big(of('who', pick.who).es) + ' saluda.') bad(end, 'its card says «' + v.doneLine + '», a screen reader hears «' + v.praise + v.announce + '», the stage is «' + v.stage.aria + '»');
  v = pass(b, 2500);
  if (said.join() !== (mode.o.voice === false || mode.o.clips === false ? '' : 'u:' + C.fold(C.VOICE.star))) bad(end, 'says ' + list(said));
  hand(1000); v.forward(E);
  if (ended.join() !== 'verse' || kept.length !== 1) bad(end, '«Jaha!» ends ' + list(ended) + ', the star kept ' + kept.length + ' times');
  if (cuts.length) bad(where, 'one voice cuts another: ' + list(cuts));
  b.close();
  if (b.left()) bad(where, 'closed, it still has ' + b.left() + ' things to do');
};
POEMS.forEach((pick, n) => TRACKS.forEach((track, t) => poem(track, MODES[0], pick, 3 * n + t)));
POEMS.forEach((pick, n) => MODES.slice(1).forEach((mode, m) => poem(TRACKS[(n + m + (n / 3 | 0)) % 3], mode, pick, 100 + 3 * n + m)));

/* ---------- the cards' order, and a second poem ---------- */
{
  const orders = {}, row = (v) => v.options.map((o) => o.key).join();
  for (let n = 0; n < PLAYS; n++) TRACKS.forEach((track) => {
    /* the first evening: as in the lessons; later: each question in an order of its own */
    [true, false].forEach((first) => {
      const b = open('Verse', N, track, { game: 'verse', salt: 'order' + n, done: { [N.id]: first ? { meet: 1, say: 1 } : { meet: 1, say: 1, verse: 1 } } });
      KEYS.forEach((k, i) => {
        b.c.state = Object.assign({}, b.c.state, { i, pick: { who: 'anguja', a: 'rhea', b: 'toad' } });
        const v = b.c.renderVals();
        if (first && row(v) !== D[k].map((x) => x.id).join()) bad('the first evening, ' + track, '«' + D.ask[k].gn + '» has its cards as ' + row(v));
        if (!first) (orders[k] = orders[k] || {})[row(v)] = 1;
      });
      b.close();
    });
  });
  KEYS.forEach((k) => { if (Object.keys(orders[k]).length !== 6) bad('later evenings', 'over ' + PLAYS + ' plays «' + D.ask[k].gn + '» has only ' + Object.keys(orders[k]).length + ' orders of its cards'); });
}
/* a poem made to its end, by the cards named, or by the first of each */
const make = (b, pick) => { let v = pass(b, 1300); KEYS.forEach((k) => { hand(1000); (pick ? v.options.find((o) => o.key === pick[k]) : v.options[0]).pick(); v = pass(b, 3600); }); return v; };
/* …and told, and said by the child; what is said as it ends is all that said has then */
const finish = (b) => { let v = b.draw(); for (let i = 0; i < 4 && !v.finished; i++) { v = pass(b, 9000); hush(); hand(1000); v.forward(E); v = b.draw(); } return v; };
{
  /* two in one visit: the first wins the star, and says so; the second is told at the child's own pace, without one */
  const b = open('Verse', N, 'L2', { game: 'verse', salt: 'two' }), where = 'a second poem', first = b.draw().options.map((o) => o.key).join();
  const rows = {};
  [true, false, false, false, false, false].forEach((one, i) => {
    let v = make(b, POEMS[(i * 11) % 27]);
    if (!v.told || v.waits !== (one ? 'true' : 'false')) bad(where, (one ? 'the first' : 'it') + ' is told with «Ndeháma!» waiting: ' + v.waits);
    v = finish(b);
    if (!v.finished || v.fresh !== one || /peteĩ mbyja/.test(v.praise) !== one || kept.length !== i + 1) bad(where, (one ? 'the first' : 'it') + ' ends with ' + JSON.stringify([v.finished, v.fresh, v.praise, kept.length]));
    v = pass(b, i % 2 ? 1500 : 500);
    if (said.join() !== 'u:' + C.fold(one ? C.VOICE.star : C.VOICE.good)) bad(where, (one ? 'the first' : 'it') + ' ends saying ' + list(said));
    hand(i % 2 ? 1000 : 0); hush(); v.another(); v = b.draw();
    if (!v.making || !v.stage.empty || v.parts.some((x) => x.named) || !v.parts[0].now) bad(where, 'does not begin anew: ' + v.stage.aria);
    if (S.at() >= 0) bad(where, 'begins with the end card\'s voice still on');
    rows[v.options.map((o) => o.key).join()] = 1;
    v = pass(b, 700);
    if (said.join() !== D.ask.who.key) bad(where, 'begins saying ' + list(said));
  });
  if (Object.keys(rows).length < 3 || first !== D.who.map((x) => x.id).join()) bad(where, 'five more poems in one visit have the cards in ' + Object.keys(rows).length + ' orders');
  /* left as a line of it is said: the star of the first is kept, and the voice falls silent */
  const v = b.draw(); hand(1000); v.options[0].pick(); run(100);
  const speaks = S.at(); b.draw(); b.c.leave();
  if (speaks !== 100 || S.at() >= 0 || ended.join() !== 'verse') bad(where, 'left halfway goes on ' + list(ended) + ', the voice at ' + speaks + ' and then ' + S.at() + ' ms');
  b.close();
}
{
  /* a night whose star is won: nothing waits, and no star is said to be won again */
  const b = open('Verse', N, 'L2', { game: 'verse', salt: 'again', done: { [N.id]: { meet: 1, say: 1, verse: 1 } } }), where = 'a night played again';
  let v = make(b);
  if (!v.told || v.waits !== 'false' || v.forwardO !== 1) bad(where, 'its poem waits: ' + v.waits);
  hand(500); v.forward(E); v = b.draw();
  if (!v.mine) bad(where, '«Ndeháma!» does not go on while the poem is told');
  hush(); hand(1000); v.forward(E); v = pass(b, 1500);
  if (!v.finished || v.fresh || /mbyja/.test(v.praise) || said.join() !== 'u:' + C.fold(C.VOICE.good)) bad(where, 'ends with ' + JSON.stringify([v.finished, v.fresh, v.praise, said]));
  b.close();
}

/* ---------- another card, a place below, a double tap, a hand that goes on ---------- */
{
  const b = open('Verse', N, 'L2', { game: 'verse' }), where = 'a child who changes their mind';
  let v = pass(b, 1300);
  /* the big «?» on the empty stage hops at every tap, and chooses nothing */
  const hops = [0, 1].map(() => { hand(1000); v.stage.tap(); v = b.draw(); return v.stage.hop; });
  if (hops.some((x) => !/^tp-hop-/.test(x)) || hops[0] === hops[1] || b.c.state.act || v.parts.some((x) => x.hop !== 'none')) bad(where, 'a tap on the stage\'s «?» does ' + list(hops));
  /* another card while the first is said takes its place, and the poem goes on once, with the last one */
  tap(b, 'who', 'karumbe'); v = pass(b, 500); hand(0); hush(); v.options.find((o) => o.key === 'anguja').pick(); v = b.draw();
  if (b.c.state.pick.who !== 'anguja' || v.stage.aria !== called({ who: 'anguja' }) || said.join() !== of('who', 'anguja').key) bad(where, 'another card, soon after the first, leaves «' + v.stage.aria + '», saying ' + list(said));
  v = pass(b, 1200); if (b.c.state.i !== 0) bad(where, 'the next question comes in the time of the first card');
  v = pass(b, 600); if (b.c.state.i !== 1) bad(where, 'after another card the next question does not come');
  tap(b, 'a', 'wind'); v = pass(b, 2600);
  if (b.c.state.i !== 2 || v.stage.aria !== called({ who: 'anguja' }, of('a', 'wind'))) bad(where, 'as the third question comes the stage is «' + v.stage.aria + '»');
  /* the places below: one not chosen yet, or given, hops and changes nothing; one chosen goes back to its question */
  [2, 3].forEach((j) => {
    const was = JSON.stringify([b.c.state.part, b.c.state.i, b.c.state.pick]), hops = [];
    [0, 1].forEach(() => { hand(1000); v.parts[j].go(); v = b.draw(); hops.push(v.parts[j].hop); });
    if (JSON.stringify([b.c.state.part, b.c.state.i, b.c.state.pick]) !== was || !/^tp-hop-/.test(hops[0]) || !/^tp-hop-/.test(hops[1]) || hops[0] === hops[1] || v.parts[j].off !== 'true') bad(where, 'a tap on place ' + (j + 1) + ', with nothing to change, does ' + list(hops));
  });
  if (v.parts[3].aria !== 'Las dos últimas líneas ya están: ' + D.end.map((l) => l.es).join(', ')) bad(where, 'the last place is called «' + v.parts[3].aria + '»');
  hand(1000); hush(); v.parts[0].go(); v = pass(b, 700);
  if (b.c.state.i !== 0 || v.ask.gn !== D.ask.who.gn || said.join() !== D.ask.who.key || v.options.find((o) => o.key === 'anguja').on !== 'true' || v.stage.aria !== called({ who: 'anguja' })) bad(where, 'a tap on the first place asks «' + v.ask.gn + '», saying ' + list(said) + ', the stage at «' + v.stage.aria + '»');
  tap(b, 'who', 'mborevii'); v = pass(b, 2000);
  if (b.c.state.i !== 2 || v.parts.slice(0, 2).some((x) => !x.named)) bad(where, 'after the first is changed, question ' + (b.c.state.i + 1) + ' is asked');
  tap(b, 'b', 'stone'); v = pass(b, 3600);
  if (!v.told || v.stage.aria.indexOf('Mborevi\'i') !== 0) bad(where, 'after three choices the poem is not told, or not of the one chosen last: «' + v.stage.aria + '»');
  /* back from the poem to its last question; the same card again, and it is told */
  hand(1000); v.prev(); v = pass(b, 700);
  if (!v.making || b.c.state.i !== 2 || v.options.find((o) => o.key === 'stone').on !== 'true') bad(where, '«Volver atrás» from the poem goes to question ' + (b.c.state.i + 1));
  if (v.parts.some((x) => x.hop !== 'none')) bad(where, 'back from the poem, a place tapped long before hops again');
  tap(b, 'b', 'stone'); v = pass(b, 3600);
  if (!v.told) bad(where, 'the same card chosen again does not lead on');
  v = pass(b, 8000); hand(1000); v.forward(E); v = pass(b, 1500); hand(1000); v.prev(); v = b.draw();
  if (!v.told || v.waits !== 'false') bad(where, '«Volver atrás» from the child\'s own turn does not go to the poem, or it waits again');
  b.close();
}
{
  /* a double tap is one tap: on a card, on a place, on «Ndeháma!», on «Opa!» and on «Inventar otra» */
  const b = open('Verse', N, 'L2', { game: 'verse' }), where = 'a double tap';
  let v = pass(b, 1300);
  KEYS.forEach((k, i) => { hand(1000); v.options[1].pick(); v = b.draw(); hand(120); v.options[1].pick(); v = b.draw(); if (said.filter((x) => x === D[k][1].key).length !== 1 || b.c.state.i !== i) bad(where, 'on «' + D[k][1].gn + '» says ' + list(said)); v = pass(b, 3600); });
  if (!v.told) bad(where, 'on the cards leaves the poem untold');
  v = pass(b, 8000);
  hand(1000); v.forward(E); v = b.draw(); hand(150); v.forward(E); v = b.draw();
  if (!v.mine) bad(where, 'on «Ndeháma!» skips the child\'s own turn');
  hand(1000); v.forward(E); v = b.draw(); hand(150); v.forward(E); v = b.draw();
  if (!v.finished || ended.length) bad(where, 'on «Opa!» leaves the end card: ' + list(ended));
  hand(1000); v.another(); v = b.draw(); hand(150); v.options[0].pick(); v = b.draw();
  if (b.c.state.act || b.c.state.pick.who) bad(where, 'on «Inventar otra» chooses a card already');
  b.close();
}
TRACKS.forEach((track) => {
  /* a hand that goes on over the cards, each 0.45 s another one: for 4 seconds each takes the place of the one before,
     then the last one stays and the poem goes on */
  const b = open('Verse', N, track, { game: 'verse' }), where = 'a hand that goes on over the cards, ' + track;
  let v = pass(b, 1300);
  KEYS.forEach((k, i) => {
    let first = -1, last = '', ms = 0, changed = 0;
    for (; ms < 15000 && v.making && b.c.state.i === i; ms += 450) {
      run(450); v = b.draw();
      if (!v.making || b.c.state.i !== i) break;
      hand(0); v.options[(ms / 450) % 3].pick(); v = b.draw();
      const is = b.c.state.pick[k];
      if (is && first < 0) first = ms; else if (is && is !== last) changed++;
      last = is || last;
    }
    if (ms - first < 4000 || ms - first > 4000 + 2300 + 900) bad(where, 'after «' + D.ask[k].gn + '» the next thing comes ' + (ms - first) + ' ms after the first choice');
    if (changed < 4 || b.c.state.pick[k] !== last) bad(where, '«' + D.ask[k].gn + '» changes ' + changed + ' times, and ends with ' + b.c.state.pick[k] + ', not ' + last);
  });
  if (!v.told) bad(where, 'the poem is not told');
  b.close();
});

/* ---------- a child in a hurry, one who is interrupted, one who touches nothing ---------- */
TRACKS.forEach((track) => {
  /* a finger that goes on tapping where it chose does not answer the next question, which nobody has heard; once it has
     rested, it does */
  const b = open('Verse', N, track, { game: 'verse' }), where = 'a finger that goes on tapping one place, ' + track;
  let v = pass(b, 1300);
  hand(1000, 7); v.options[1].pick(); v = b.draw();
  for (let n = 0; n < 8; n++) { run(300); v = b.draw(); hand(0, 7); v.options[1].pick(); v = b.draw(); }
  if (b.c.state.i !== 1 || b.c.state.act) bad(where, 'question ' + (b.c.state.i + 1) + ' is answered: ' + JSON.stringify(b.c.state.pick));
  v = pass(b, 1500); hand(0, 7); v.options[1].pick(); v = b.draw();
  if (!b.c.state.act) bad(where, 'rested, it chooses nothing');
  b.close();
  /* nor does one that goes on tapping the yellow button skip the child's own turn */
  [250, 450, 900].forEach((ms) => {
    const e = open('Verse', N, track, { game: 'verse', done: { [N.id]: { meet: 1, say: 1, verse: 1 } } }), at = 'the yellow button tapped every ' + ms + ' ms, ' + track;
    v = make(e); for (let t = 0; t < 3000; t += ms) { run(ms); hand(0, 9); e.draw().forward(E); }
    v = e.draw(); if (!v.mine) bad(at, 'leads past the child\'s own turn: ' + e.c.state.part);
    v = pass(e, 1500); hand(0, 9); v.forward(E); v = e.draw(); if (!v.finished) bad(at, 'rested, the finger cannot say «Opa!»');
    e.close();
    /* …nor, going on from the four places below, where that button comes, the poem itself */
    const f = open('Verse', N, track, { game: 'verse', done: { [N.id]: { meet: 1, say: 1, verse: 1 } } }), below = 'the places below tapped every ' + ms + ' ms as the poem comes, ' + track;
    v = pass(f, 1300); for (let i = 0; i < 2; i++) { hand(900, 2); v.options[0].pick(); v = pass(f, 4500); }
    hand(900, 2); v.options[0].pick(); v = f.draw();
    for (let t = 0; t < 9000 && v.making; t += ms) { run(ms); hand(0, 9); v = f.draw(); if (v.making) v.parts[3].go(); }
    if (!v.told) bad(below, 'the poem does not come: ' + f.c.state.part);
    for (let t = 0; t < 3000; t += ms) { f.draw().forward(E); run(ms); hand(0, 9); }
    v = f.draw(); if (!v.told) bad(below, 'the poem is gone before it was told: ' + f.c.state.part);
    v = pass(f, 1500); hand(0, 9); v.forward(E); v = f.draw(); if (!v.mine) bad(below, 'rested, the finger cannot say «Ndeháma!»');
    f.close();
  });
  /* the speaker tapped before the question is said by itself: said once */
  const c = open('Verse', N, track, { game: 'verse' });
  v = pass(c, 300); hand(0); v.listen(); v = pass(c, 4000);
  if (said.join() !== D.ask.who.key) bad('a child quicker than the voice, ' + track, 'hears ' + list(said));
  c.close();
  /* the speaker beside what was just chosen, tapped at once, as it is said, after it, or just before the next question:
     it says what stands written there, to its end, each line lit as it is said (both, where they end alike), and then
     the game goes on */
  [0, 300, CLIP + 100, CLIP + 650].forEach((after) => {
    const d = open('Verse', N, track, { game: 'verse' }), at = 'the speaker tapped ' + after + ' ms after a choice, ' + track;
    v = pass(d, 3200);
    KEYS.forEach((k, i) => {
      v = tap(d, k, ['anguja', 'wind', 'stone'][i]); run(after); v = d.draw();
      const lines = v.rhyming ? v.pair.map((l) => l.gn) : [v.ask.gn], lit = [];
      if (v.rhyming !== (i === 2) || lines.indexOf(of(k, d.c.state.pick[k]).gn) < 0) bad(at, 'beside the speaker stands ' + list(lines));
      hush(); hand(0); v.listen(); v = d.draw();
      const on = () => S.at() >= 0 && S.over() < 0;
      let ms = 0;
      for (; ms < 9000 && v.making && d.c.state.i === i; ms += 100) { if (v.rhyming && on()) lit.push(v.pair.map((l) => (l.mark === '#FFE7A3' ? 'x' : '-')).join('')); v = tick(d, v); }
      if (said.join() !== lines.map(W).join() || on() || ms > 5000) bad(at, 'beside «' + lines.join(' / ') + '» it says ' + list(said) + ', and the next thing comes after ' + ms + ' ms, ' + (on() ? 'before its end' : 'after it'));
      if (i === 2 && lit.filter((x, j) => x !== lit[j - 1]).join() !== 'x-,-x') bad(at, 'the two lines are lit as ' + list(lit));
      v = pass(d, 3200);
    });
    if (!v.told) bad(at, 'the poem is not told');
    d.close();
  });
});
{
  /* the yellow button, or «Ehendu», every 0.3 s: the first telling goes to its end all the same, once; each tap makes
     «Ehendu» bounce; and then the poem goes on */
  ['forward', 'listen'].forEach((what) => {
    const b = open('Verse', N, 'L2', { game: 'verse' }), where = 'the poem told, ' + (what === 'forward' ? '«Ndeháma!»' : '«Ehendu»') + ' tapped again and again', want = C.madeVerse(D, POEMS[4]), seen = [];
    let v = make(b, POEMS[4]);
    for (let i = 0; i < 60 && v.waits === 'true'; i++) { run(300); v = b.draw(); if (v.waits !== 'true') break; hand(100); v[what](E); v = b.draw(); seen.push(v.bumpAnim.slice(0, 10)); }
    if (!v.told || v.waits !== 'false' || said.slice(-4).join() !== want.map((l) => l.key).join() || said.filter((k) => k === want[0].key).length !== 2) bad(where, 'says ' + list(said) + ', and waits: ' + v.waits);
    if (seen.length < 3 || seen.some((x, i) => !/^tp-nudge-/.test(x) || x === seen[i - 1])) bad(where, '«Ehendu» bounces as ' + list(seen));
    hand(1000); hush(); v.listen(); v = pass(b, 200);
    if (said.join() !== want[0].key) bad(where, 'heard once, «Ehendu» says ' + list(said));
    hand(1000); v.forward(E); v = pass(b, 500); hand(1000); v.prev(); v = b.draw();
    if (!v.told || v.bumpAnim !== 'none') bad(where, 'back from the child\'s own turn «Ehendu» bounces by itself');
    b.close();
  });
  /* a phone that holds the sound back until a tap: the poem told to nobody is told from its first line at the first
     tap, on either button, and then let go on */
  ['forward', 'listen'].forEach((what) => {
    const b = open('Verse', N, 'L2', { game: 'verse' }), where = 'a phone whose sound waits for a tap', want = C.madeVerse(D, POEMS[0]);
    let v = make(b, POEMS[0]); v = pass(b, 1200); deaf(true); hush();
    hand(100); v[what](E); v = b.draw(); run(500); v = b.draw(); hand(0); v[what](E); v = b.draw(); run(300);
    if (said[0] !== want[0].key || said.filter((k) => k === want[0].key).length !== 1) bad(where, 'at two taps says ' + list(said));
    b.close();
  });
  {
    /* a tap just as a line begins, when the phone cannot tell yet whether the sound comes out (tpSound.on: yes, once it
       was asked while a clip had been running for a moment): the telling goes on where it is */
    const on = S.on; let moved = false; S.on = () => { moved = moved || S.at() > 50; return moved; };
    const b = open('Verse', N, 'L2', { game: 'verse' }), want = C.madeVerse(D, POEMS[4]);
    let v = make(b, POEMS[4]);
    hush(); for (let i = 0; i < 100 && !said.length; i++) { run(20); v = b.draw(); }
    const at = S.at(), left = want.map((l) => l.key).slice(want.findIndex((l) => l.key === said[0]));
    hand(0); v.forward(E); v = pass(b, 6000);
    if (at > 50 || !left.length || left.length > 3 || said.join() !== left.join()) bad('a tap ' + at + ' ms after a line of the poem began', 'the telling says ' + list(said));
    b.close(); S.on = on;
  }
  /* a choice cut short, by the speaker or by the page put aside: what comes next comes all the same */
  const how = { 'the speaker tapped': (b) => { run(300); hand(0); b.draw().listen(); }, 'the page put aside': () => { run(300); page.put('hidden'); S.stop(); run(5000); page.put('visible'); } };
  Object.keys(how).forEach((x) => {
    const b = open('Verse', N, 'L2', { game: 'verse' });
    let v = pass(b, 1300);
    KEYS.forEach((k, i) => { hand(1000); v.options[0].pick(); b.draw(); how[x](b); v = pass(b, 4500); if (i < 2 ? b.c.state.i !== i + 1 : !v.told) bad(x + ' while a line is said', 'after «' + D.ask[k].gn + '» nothing comes'); });
    /* the telling cut short by the page put aside: «Ndeháma!» stays, and a tap on it tells the poem */
    if (x === 'the page put aside') {
      v = b.draw();
      if (v.waits === 'true') { hush(); hand(1000); v.forward(E); v = pass(b, 6000); if (said.length !== 4 || v.waits !== 'false') bad(x, 'the poem, asked for again, says ' + list(said)); }
    }
    b.close();
  });
  {
    const b = open('Verse', N, 'L2', { game: 'verse' }), where = 'the page put aside while the poem is told';
    let v = make(b); v = pass(b, 1000); page.put('hidden'); S.stop(); run(3000); v = b.draw(); page.put('visible'); v = pass(b, 1000);
    if (v.waits !== 'true') bad(where, 'it counts as heard');
    hush(); hand(1000); v.forward(E); v = pass(b, 6000);
    if (said.length !== 4 || v.waits !== 'false') bad(where, 'a tap on «Ndeháma!» says ' + list(said) + ', and it waits: ' + v.waits);
    b.close();
    /* a voice that something breaks off every time: asked for again once, it holds nobody any longer */
    const c = open('Verse', N, 'L2', { game: 'verse' }), twice = 'a poem whose telling breaks off twice';
    const broken = () => { for (let i = 0; i < 100 && S.at() < 100; i++) { run(20); v = c.draw(); } const was = S.at(); S.stop(); v = pass(c, 1000); return was >= 100 && S.at() < 0; };
    v = make(c);
    if (!broken() || v.waits !== 'true') bad(twice, 'counts as heard the first time');
    hand(1000); v.forward(E);
    if (!broken() || v.waits !== 'false' || !/^tp-nudge/.test(v.nudge)) bad(twice, '«Ndeháma!» waits: ' + v.waits + ', ' + v.nudge);
    hand(1000); v.forward(E); v = c.draw(); if (!v.mine) bad(twice, 'the child\'s own turn does not come');
    c.close();
  }
}
/* left alone: after 8 seconds the question again, its speaker bouncing; after 8 more the cards too (at once where there
   is nothing to hear); the poem told, «Ndeháma!»; in the child's own turn nobody speaks: its pictures, then «Opa!» */
MODES.forEach((mode, m) => TRACKS.forEach((track) => {
  const heard = !mode.tag, where = 'left alone, ' + track + mode.tag, b = open('Verse', N, track, Object.assign({ game: 'verse' }, mode.o));
  const helped = (n) => { let v = b.draw(), ms = 0; for (; ms < 20000 && (b.c.state.helped === b.c.roundId ? b.c.state.help : 0) < n; ms += 100) v = tick(b, v); return [v, ms]; };
  const nods = (xs) => xs.every((x) => /^tp-nudge-/.test(x.anim));
  hand(0);
  let v = pass(b, 3500);
  KEYS.forEach((k, i) => {
    if (i) { hand(1000); v.options[0].pick(); v = pass(b, 6000); }
    if (i > 1) return;
    hush();
    let [x, ms] = helped(1);
    if (ms > 8700 || !/^tp-nudge-/.test(x.earAnim) || nods(x.options) !== !heard || said.join() !== (heard ? D.ask[k].key : '')) bad(where, '«' + D.ask[k].gn + '»: after ' + ms + ' ms says ' + list(said) + ', the speaker ' + x.earAnim + ', the cards ' + x.options[0].anim);
    hush(); [x, ms] = helped(2);
    if (ms > 9500 || !nods(x.options) || said.join() !== (heard ? D.ask[k].key : '')) bad(where, '«' + D.ask[k].gn + '»: the second time, after ' + ms + ' ms, says ' + list(said) + ', the cards ' + x.options[0].anim);
    v = x;
  });
  hand(1000); v.options[0].pick(); v = pass(b, 14000);
  let [x] = helped(1);
  if (!x.told || !/^tp-nudge-/.test(x.nudge)) bad(where, 'the poem told: «Ndeháma!» does ' + x.nudge);
  hand(1000); x.forward(E); v = pass(b, 2500); hush(); [x] = helped(1);
  if (!x.mine || !nods(x.clues) || /^tp-nudge/.test(x.nudge) || said.length) bad(where, 'the child\'s own turn: says ' + list(said) + ', the pictures ' + x.clues.map((c) => c.anim)[0] + ', the button ' + x.nudge);
  [x] = helped(2);
  if (!/^tp-nudge-/.test(x.nudge) || said.length) bad(where, 'the child\'s own turn, the second time: says ' + list(said) + ', the button ' + x.nudge);
  b.close();
}));

/* ---------- a voice that comes late, or never ---------- */
TRACKS.forEach((track) => {
  /* (each evening waits for the file anew: tpCourse.shown) */
  const past = open('Verse', N, track, { game: 'verse' }); pass(past, 3000); past.close();
  /* the grade's file is on its way: the question shows, and is said when it comes; the poem goes on without it */
  const b = open('Verse', N, track, { game: 'verse', late: true }), where = 'a voice that comes late, ' + track;
  let v = pass(b, 3000);
  if (said.length || v.ask.gn !== D.ask.who.gn || v.wave.mute) bad(where, 'its first question says ' + list(said) + ', crossed out: ' + v.wave.mute);
  comes(); v = pass(b, 1200);
  if (said.join() !== D.ask.who.key) bad(where, 'once it is in, the question says ' + list(said));
  b.close();
  const c = open('Verse', N, track, { game: 'verse', late: true });
  v = pass(c, 1300);
  KEYS.forEach((k, i) => { hand(1000); v.options[2].pick(); v = pass(c, 6000); if (i < 2 ? c.c.state.i !== i + 1 : !v.told) bad(where, 'never in, nothing comes after «' + D.ask[k].gn + '»'); });
  if (said.length || v.waits !== 'false') bad(where, 'never in, the poem waits: ' + v.waits + ', said ' + list(said));
  hush(); v = pass(c, 1000); comes(); v = pass(c, 9000);
  const late = C.madeVerse(D, c.c.state.pick).map((l) => l.key);
  if (said.some((k, i) => late.indexOf(k) < 0 || (i && late.indexOf(k) <= late.indexOf(said[i - 1])))) bad(where, 'in as the poem is told, says ' + list(said));
  if (cuts.length) bad(where, 'one voice cuts another: ' + list(cuts));
  c.close();
  /* in at any moment after a card was chosen: its line is said to its end, or not at all, and never once the next
     question stands there, which is then said, once */
  for (let wait = 200; wait < 4600; wait += 300) {
    const d = open('Verse', N, track, { game: 'verse', late: true });
    let under = false;
    v = pass(d, 1300); hand(1000); v.options[0].pick(); v = d.draw();
    for (let ms = 0; ms < 8500; ms += 100) { if (ms === wait) comes(); const n = said.length; v = tick(d, v); under = under || (d.c.state.i > 0 && said.slice(n).indexOf(D.who[0].key) >= 0); }
    if (under || said.join() !== (said[0] === D.who[0].key ? [D.who[0].key] : []).concat(D.ask.a.key).join()) bad(where, 'in ' + wait + ' ms after a choice, says ' + list(said) + (under ? ', what was chosen under the next question' : ''));
    d.close();
  }
});

/* ---------- Back, and the board on its own ---------- */
{
  const where = 'Back', b = open('Verse', N, 'L2', { game: 'verse' });
  const back = () => { const f = b.c.props.act.leave; if (typeof f === 'function') f(); else bad(where, 'the board does not say what it does'); };
  let v = pass(b, 600);
  back(); if (ended.join() !== 'go Tonight' || S.at() >= 0) bad(where, 'at the first question goes to ' + list(ended) + ', the voice at ' + S.at());
  v = make(b); v = pass(b, 900); ended.length = 0; v.close(E); if (ended.join() !== 'go Tonight' || S.at() >= 0) bad(where, 'as the poem is told goes to ' + list(ended) + ', the voice at ' + S.at());
  v = pass(b, 1000); hand(1000); v.forward(E); v = pass(b, 9000); hand(1000); v.forward(E); v = pass(b, 1500); ended.length = 0; b.c.leave();
  if (!v.mine || ended.join() !== 'go Tonight' || kept.length) bad(where, 'in the child\'s own turn goes to ' + list(ended) + ', the star kept ' + kept.length + ' times');
  hand(1000); v.forward(E); v = b.draw(); ended.length = 0; v.close(E);
  if (ended.join() !== 'verse' || kept.join() !== 'won') bad(where, 'at the end goes to ' + list(ended) + ', the star kept: ' + list(kept));
  b.close(); if (b.c.props.act.leave) bad(where, 'the closed board still answers it');
  /* on its own the board is silent, always the same, and can be played to its end */
  const alone = [0, 1].map((n) => {
    const c = open('Verse', N, 'L2', { alone: true, salt: '' });
    let x = pass(c, 20000); const row = x.options.map((o) => o.key).join();
    x = make(c); hand(1000); x.forward(E); x = pass(c, 9000); const before = said.slice(); hand(1000); x.forward(E); x = pass(c, 9000);
    /* (the star's own line is said to whoever has come to the end, as every board does) */
    if (!x.finished || before.length || said.join() !== 'u:' + C.fold(C.VOICE.star) || beeps.length || kept.length || ended.length || c.c.state.help) bad('the board on its own', 'says ' + list(said.concat(beeps)) + ', or does not end');
    c.close(); return row;
  });
  if (alone[0] !== alone[1] || alone[0] !== D.who.map((x) => x.id).join()) bad('the board on its own', 'has the cards ' + alone.join(' and '));
}

/* ---------- a child who moves by keys, or hears the screen read ---------- */
{
  document.body = {};
  let at = '';
  const el = (name) => ({ focus() { at = name; document.activeElement = this; } });
  const gone = (what, b, go, want) => { document.activeElement = document.body; at = ''; go(); b.draw(); if (at !== want) bad(what, 'the focus, its button gone, goes to ' + (at || 'nothing') + ', not to ' + want); };
  const b = open('Verse', N, 'L2', { game: 'verse' });
  let v = pass(b, 1300);
  v.earRef(el('the speaker')); v.doneRef(el('the yellow button'));
  KEYS.forEach((k, i) => { reader(1000); v.options[0].pick(); b.draw(); gone('«' + D.ask[k].gn + '» answered by keys', b, () => { v = pass(b, 3600); }, i < 2 ? 'the speaker' : 'the yellow button'); });
  v = pass(b, 9000); reader(1000); gone('«Volver atrás» from the poem', b, () => { v.prev(); v = b.draw(); }, 'the speaker');
  const own = document.activeElement = { focus() {} };
  reader(1000); v.options[0].pick(); v = pass(b, 3600);
  if (document.activeElement !== own) bad('a new question', 'takes the focus from where it is');
  v = pass(b, 9000); reader(1000); v.forward(E); v = b.draw(); reader(1000); v.forward(E); at = ''; v = b.draw(); v = b.draw();
  if (document.activeElement === own) bad('the end card', 'does not take the focus');
  gone('«Inventar otra» by keys', b, () => { reader(1000); v.another(); v = b.draw(); }, 'the speaker');
  b.close();
  delete document.body; delete document.activeElement;
}
TRACKS.forEach((track) => {
  /* what the status line says, moment by moment: in Spanish alone (its Guarani has a place of its own, praise), each
     thing once, and never two running that are the same and would not be read; after a tap by keys what plays by itself
     waits until that has been read */
  const b = open('Verse', N, track, { game: 'verse' }), heard = [], where = 'the status line, ' + track, pick = { who: 'karumbe', a: 'wind', b: 'stone' };
  const look = (v) => { if (v.announce && heard[heard.length - 1] !== v.announce) heard.push(v.announce); };
  let v = pass(b, 3500, look); look(v);
  KEYS.forEach((k) => { reader(1000); v.options.find((o) => o.key === pick[k]).pick(); look(b.draw()); hush(); v = pass(b, 3400, look); look(v); });
  v = pass(b, 12000, look); reader(1000); v.forward(E); look(b.draw()); hush(); v = pass(b, 900, look);
  if (said.length) bad(where, 'the voice talks over the screen reader: ' + list(said));
  v = pass(b, 4000, look); reader(1000); if (v.mine) v.clues[3].open(); v = pass(b, 3000, look); reader(1000); v.forward(E); look(b.draw());
  const want = ['¿Quién?', 'Elegiste: la tortuga.', '2 de 3. ' + D.ask.a.es, 'Elegiste: ' + of('a', 'wind').es + '.', '3 de 3. ' + D.ask.b.es, 'Elegiste: ' + of('b', 'stone').es + '.', '¡Las dos líneas terminan igual!',
    'Tu poesía, en cuatro líneas.', C.madeVerse(D, pick).map((l) => l.es).join(' '), '¡Ahora decila vos! Hay un dibujo para cada línea.', 'Línea 4: ' + D.end[1].es + '.', 'Hiciste una poesía. ¡Decila en tu casa!'];
  if (heard.join('|') !== want.join('|')) bad(where, 'says ' + heard.join(' | '));
  b.close();
});

/* ---------- beside an engine from before the game ---------- */
['verseOf', 'madeVerse'].forEach((f) => {
  const was = C[f]; C[f] = undefined;
  try {
    const b = open('Verse', N, 'L2', { game: 'verse' }); let v = pass(b, 12000);
    if (!v.finished || v.written || v.poem.length || said.length || v.doneLine !== 'Esta noche no hay poesía para hacer.' || v.praise) bad('without C.' + f, 'the board shows «' + v.doneLine + '», saying ' + list(said));
    hand(1000); v.forward(E); if (ended.join() !== 'verse') bad('without C.' + f, '«Jaha!» goes to ' + list(ended));
    b.close();
  } catch (e) { bad('without C.' + f, e.message); }
  C[f] = was;
});
['lastVowel', 'idle', 'told', 'hasty', 'lost', 'sampleOf', 'sized', 'listenSeq'].forEach((f) => {
  const was = C[f]; C[f] = undefined;
  try { const b = open('Verse', N, 'L2', { game: 'verse' }); make(b, { who: 'karumbe', a: 'wind', b: 'star' }); if (!finish(b).finished) bad('without C.' + f, 'the poem does not come to its end'); b.close(); } catch (e) { bad('without C.' + f, e.message); }
  C[f] = was;
});

{
  /* …and in a browser from before String.matchAll (iPhones that stay with iOS 12) */
  const was = String.prototype.matchAll; delete String.prototype.matchAll;
  try { const b = open('Verse', N, 'L2', { game: 'verse' }); make(b, { who: 'karumbe', a: 'wind', b: 'star' }); if (!finish(b).finished) bad('an older browser', 'the poem does not come to its end'); b.close(); } catch (e) { bad('an older browser', e.message); }
  String.prototype.matchAll = was;
}
if (silenced.length) bad('a timer', 'silences ' + silenced.length + ' times a voice before its end: ' + list(silenced.slice(0, 5)));

/* ---------- how long it takes, the clips as long as they are: a bedtime game ends within two minutes ---------- */
lasts('real');
const times = [[600, 0], [3000, 12000]].map(([think, tells]) => {
  const b = open('Verse', N, 'L2', { game: 'verse' }), from = now();
  let v = pass(b, 450);
  const heardOut = () => { for (let i = 0; i < 200 && S.at() >= 0 && S.over() < 0; i++) v = tick(b, v); };
  KEYS.forEach((k, i) => { heardOut(); hand(think); v.options.find((o) => o.key === ['mborevii', 'wind', 'star'][i]).pick(); v = b.draw(); for (let ms = 0; ms < 9000 && v.making && b.c.state.i === i; ms += 100) v = tick(b, v); v = pass(b, 500); });
  for (let ms = 0; ms < 20000 && v.waits === 'true'; ms += 100) v = tick(b, v);
  hand(think); v.forward(E); v = pass(b, 500); heardOut(); run(tells); v = b.draw(); hand(think); v.forward(E); v = b.draw();
  if (!v.finished) bad('a play', 'does not end');
  const s = Math.round((now() - from) / 1000);
  b.close();
  return s;
});
if (times[1] > 120 || times[0] < 15) bad('a play', 'takes ' + times.join(' and ') + ' seconds');

console.log(nights.length + ' night with a poem of the child\'s own: ' + made + ' poems made; one takes ' + times[0] + ' seconds with a quick hand, ' + times[1] + ' with a calm one');
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.slice(0, 60).join('\n  ') + (problems.length > 60 ? '\n  … ' + (problems.length - 60) + ' more' : '')); process.exit(1); }
console.log('no problems');

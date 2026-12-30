/* 3.º grado's riddles (Riddle, unit 6): the lessons' rules, and the game as the board deals it and a child plays it, on
   every track, over many plays (salts), on a clock and a sound of its own (child.js); with the voice off (the clips are
   there, the speaker is crossed out and the clue is written, with its drawing); and with no clip at all.
   - The lessons: a night with riddles (data.riddles) has eight of them, five in the order of the first evening, and
     five with their place where Guarani is spoken at home. Each has one to three clues, and beside it only pictures
     that some clue rules out. What the voice says of a clue is the clue, or the one before it too.
   - The drawings (LOOKS): one for each clue, three moments and their place for each answer, every layer in a place that
     the template has; and what moves is one of the riddles.
   - The template: what is Guarani is marked as Guarani, and nothing else is; a button that is off, or chosen, says so.
   - A riddle (Riddle): six pictures face down, and its first words; then its first clue, said and written at once, or,
     where Guarani is spoken at home, read first and heard 2.5 s later; then the pictures turn up, and stay where they
     are. The right one is right at any moment. One that may still be is no mistake, and brings the next clue; one that
     cannot be is one miss (a double tap too), is turned down, and brings back the clue that rules it out. Help comes in
     its order: the clue again, its drawing, its Spanish, the ring, at the window's touches, at the misses, and by
     itself for a child who does nothing. After the last clue «Ndaikuaái» gives the whole riddle in both languages, then
     turns two pictures down, then rings the right one. What is said is said to its end, and in that order.
   - Nothing tells the answer before it is found, nor a clue before it comes, nor what one means before its help, nor
     how many there are: not a word on the screen, not what a screen reader is told (each clue by its own number, and
     as whole as it stands there), not the looks of a picture. And a child who hears nothing and taps by a habit finds
     hardly more than by chance (measured on the pictures as the board shows them).
   - Solved: the riddle again from its first clue, in both languages, while the stage goes through its three moments,
     and the name last; «Upéi» is there from the start. With no movement each stage stands on its last moment.
   - The end: the star, «Jaha!» with the focus, and the five riddles, each told whole and written in both languages.
   - The voice late, failed, or taken away in the middle; a finger that goes on tapping (the picture hops, and nothing
     is counted); no touch without an answer, for the eye or the ear; the phone's clock put back an hour; Back, in the
     middle and at the end, and no word of a riddle over the next screen; the board beside an older engine, without an
     answer's drawings, and on its own.
   - With every clip as long as it is in the app: a child at ease, who hears every clue and is wrong once in each
     riddle, has no word cut off, and is done in less than three minutes.
   Usage: node tests/test-riddle.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const child = require('./child.js'), { C, S, load, open, pass, run, said, ended, kept, beeps, cuts, page, now, clock, comes, lasts, hush, TRACKS, CLIP } = child;
/* A clip that the board itself stops in its middle is cut off too (child.js counts one that begins over another),
   unless a tap of that very moment asked for something else, or the page was put aside */
let sounds = null, tapped = -1;
const begin = S.play, silence = S.stop, hand = (ms, at) => { child.hand(ms, at); tapped = now(); }, reader = (ms, at) => { child.reader(ms, at); tapped = now(); };
S.play = (k) => { const yes = begin(k); if (yes) sounds = { k, t: now() }; return yes; };
S.stop = () => { if (sounds && now() - sounds.t < S.ms(sounds.k) && now() !== tapped && page.state !== 'hidden') cuts.push(sounds.k + ', stopped'); sounds = null; silence(); };
/* (a clip is on: it began, and nothing has stopped it since) */
const sounding = () => !!sounds && now() - sounds.t < S.ms(sounds.k);
const { LOOKS, DARK, BACK, STAGE, MOVES } = load('Riddle', '{ LOOKS, DARK, BACK, STAGE, MOVES }');
const FILE = fs.readFileSync('project/Riddle.dc.html', 'utf8');
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const list = (xs) => xs.join(' | ') || 'nothing';
const same = (where, what, is, should) => { if (String(is) !== String(should)) bad(where, what + ': «' + is + '», not «' + should + '»'); };
/* (what a broken board stops in the middle is told, and the rest goes on) */
const part = (what, f) => { try { f(); } catch (e) { bad(what, 'cannot go on: ' + e.message); } };
const PLAYS = 40;
/* (the letters of the same few words are counted at every drawing: here each once, or the test would take minutes) */
const counted = {}, count = C.chars;
C.chars = (t) => counted[t] || (counted[t] = count(t));
const MODES = [{ tag: '' }, { tag: ', voice off', voice: false }, { tag: ', no clips', clips: false }, { tag: ', voice file failed', lost: true }];
const GOLD = '#FFD34E', PAPER = '#FFF7EC', MAYBE = '#FFE08A', LIT = '#8EC5FF';
const L = C.LINES.riddle, OWN = (gn) => 'u:' + C.fold(gn);
const nights = C.sessions('g3').filter((s) => s.ready && s.data && s.data.riddles);
if (!nights.length) { console.log('PROBLEMS:\n  no night of 3.º grado has riddles'); process.exit(1); }

/* ---------- the lessons, and the drawings ---------- */
const ALIVE = ['lembu', "guyra'i", 'panambi', 'kavaju', 'tatu'];
nights.forEach((s) => {
  const R = C.riddlesOf(s), names = R.map((r) => r.name), things = s.data.things.map((w) => C.fold(w.gn)), pics = {};
  s.data.things.concat(s.data.riddles.map((r) => r.word)).forEach((w) => { pics[C.fold(w.gn)] = C.word(w).pic.has; });
  if (R.length < 8 || new Set(names.concat(things)).size !== names.length + things.length) bad(s.id, 'has ' + R.length + ' riddles, or a word twice: ' + list(names.concat(things)));
  same(s.id, 'its animals', (s.data.alive || []).map(C.fold).sort(), ALIVE.filter((k) => names.concat(things).indexOf(k) >= 0).sort());
  same(s.id, 'the riddles of a home where Guarani is spoken', R.map((r) => r.home).filter(Boolean).sort(), [1, 2, 3, 4, 5]);
  s.data.riddles.forEach((x, i) => {
    const r = R[i], n = r.lines.length, at = s.id + ' «' + r.word.gn + '»', look = LOOKS[r.name] || {};
    if (n < 1 || n > 3 || x.lines.some((l) => !l.gn || !l.es)) bad(at, 'has ' + n + ' clues, or one without its Spanish');
    r.lines.forEach((l, k) => {
      const whole = [l.key, 'w:' + C.fold((k ? r.lines[k - 1].gn + ' ' : '') + l.gn)];
      if (whole.indexOf('w:' + C.fold(l.gn)) < 0 && whole[0] !== whole[1]) bad(at, 'its clue «' + l.gn + '» is said as «' + l.key + '»');
    });
    Object.keys(r.beside).forEach((k) => {
      if (!pics[C.fold(k)] || C.fold(k) === r.name) bad(at, 'has «' + k + '» beside it, which has no picture here, or is the answer');
      if (!(r.beside[k] >= 1 && r.beside[k] <= n)) bad(at, '«' + k + '» goes at clue ' + r.beside[k] + ' of ' + n);
    });
    if (!pics[r.name]) bad(at, 'has no picture');
    if ((look.dark || []).length !== n || (look.stage || []).length !== 3 || !look.back) bad(at, 'is drawn with ' + (look.dark || []).length + ' drawings for ' + n + ' clues, and ' + (look.stage || []).length + ' moments');
    /* (a riddle whose moments are of different hours has its place in each of them, and none behind) */
    [[look.dark, DARK], [look.stage, STAGE], [(look.back || []).length ? [look.back] : [], BACK]].forEach(([all, places]) => (all || []).forEach((d) => {
      if (!d || !d.length || d.length > places || d.some((q) => !/^M/.test(q[0]) || !q[1])) bad(at, 'has a drawing of ' + (d || []).length + ' layers, with ' + places + ' places for them, or one that is no path');
    }));
  });
  Object.keys(MOVES).forEach((k) => { if (names.indexOf(k) < 0 || MOVES[k].length !== 3) bad(s.id, 'moves «' + k + '», which is no riddle here, or not in three moments'); });
});
[['dark', DARK], ['k.look', DARK], ['stage.back', BACK], ['stage.m0', STAGE], ['stage.m1', STAGE], ['stage.m2', STAGE]].forEach(([at, n]) => {
  const has = [...Array(40).keys()].filter((i) => FILE.split('{{ ' + at + '.l' + i + '.d }}').length === 2);
  same('the template', 'the places of ' + at, has, [...Array(n).keys()]);
});

/* ---------- what the template says, whatever the values are ---------- */
/* Guarani stands there as Guarani (a screen reader would read it as if it were Spanish), and nothing else does; and
   what is off, or chosen, says so of itself */
const TEMPLATE = FILE.slice(FILE.indexOf('<div data-need'), FILE.indexOf('<script type="text/x-dc"')), langs = [];
for (const [tag, shut, has, own, path] of TEMPLATE.matchAll(/<(\/?)[a-z][\w-]*((?:"[^"]*"|[^">])*?)(\/?)>|\{\{ ([\w.]+) \}\}/g)) {
  const lang = langs[langs.length - 1] || '';
  if (path) { if (/(^|\.)gn$|Gn$|^praise$|^order\.[abc]$/.test(path) !== (lang === 'gn')) bad('the template', 'has «' + path + '» ' + (lang === 'gn' ? '' : 'not ') + 'marked as Guarani'); }
  else if (shut) langs.pop();
  else if (!own) langs.push((/ lang="(\w+)"/.exec(has) || ['', lang])[1]);
  [['o.pick', 'aria-disabled="{{ o.off }}"'], ['more.tap', 'aria-disabled="{{ more.off }}"'], ['a.tell', 'aria-pressed="{{ a.on }}"']].forEach(([does, says]) => { if (tag.indexOf('onClick="{{ ' + does + ' }}"') > 0 && tag.indexOf(says) < 0) bad('the template', 'has a button (' + does + ') without ' + says); });
}
if (langs.length) bad('the test', 'loses its way in the template');

/* ---------- what a child has before it ---------- */
const card = (v) => v.order.a + v.order.b + v.order.c;
const up = (v) => v.options.filter((o) => o.off !== 'true').map((o) => o.key);
const rings = (v) => v.options.filter((o) => o.hint).map((o) => o.key);
const moment = (v) => [v.stage.o0, v.stage.o1, v.stage.o2].indexOf(1);
/* do the layers that the board draws hold this drawing of LOOKS, and nothing else? */
const shows = (x, look) => Object.keys(x).filter((k) => /^l\d+$/.test(k) && x[k].d !== 'M0 0').map((k) => x[k].d).join() === look.map((l) => l[0]).join();
const face = (v) => (v.stage.on && v.playing ? 'the answer' : v.dark.on ? 'the drawing' : v.dark.eyes ? 'two eyes' : 'nothing');
const teller = (v) => (v.praise + v.announce + v.readGn).replace(/\u00a0/g, '');
const gold = (v) => v.dots.map((d) => (d.bg === GOLD ? 'x' : d.bg === PAPER ? 'o' : '.')).join('');
const bare = (t) => t.replace(/[.,;:]+$/, '');
const plainly = (t) => ' ' + C.fold(t).replace(/[^\p{L}'’]+/gu, ' ') + ' ';
/* every word there is on the screen, and for a screen reader, but the pictures' own names */
const words = (v) => [card(v), v.order.es, v.say.gn, v.say.es, teller(v), v.listenAria, v.dotsAria, v.more.gn, v.more.es].concat(v.keys.map((k) => k.aria), v.stage.aria);
/* The lines that stand on the card with clue k (from 0): that one, and the one before it where one clip says the two */
const both = (r, k) => r.lines.slice(k && r.lines[k].key.indexOf(C.fold(r.lines[k - 1].gn)) >= 0 ? k - 1 : k, k + 1);
const means = (r, k) => bare(both(r, k).map((l) => l.es).join(' '));
/* As long as a riddle is not solved, at every drawing: its answer is named nowhere but on its picture, no clue stands
   that has not come (one that the voice says with the one before it comes with it), nor what one means before its help
   has come to that (stands, the board's own count: 1, its drawing; 2, its Spanish), no number tells how many there are,
   and nothing but a ring tells one picture from the others */
const quiet = (where, r, v, stands) => {
  if (!v.guessing) return;
  const all = words(v), text = plainly(all.join(' ; ')), given = v.keys.length || (/^Pista|^\d+ de \d+\. Pista/.test(teller(v)) || card(v) !== C.norm(L.open.gn) ? 1 : 0);
  if (text.indexOf(plainly(r.word.gn)) >= 0 || text.indexOf(plainly(r.word.es)) >= 0) bad(where, 'the answer is told: ' + list(all));
  r.lines.forEach((l, k) => { if (k >= Math.max(given, v.given || 0) && v.more.gn !== bare(L.lost.gn) && (text.indexOf(plainly(l.gn)) >= 0 || text.indexOf(plainly(l.es)) >= 0)) bad(where, 'clue ' + (k + 1) + ' stands before it has come: ' + list(all)); });
  /* (after a miss, or «Ndaikuaái», his own line says it) */
  if (v.say.gn !== C.VOICE.again && v.say.gn !== L.lost.gn) r.lines.forEach((l) => {
    const aid = Math.max(...r.lines.map((x, k) => (both(r, k).indexOf(l) >= 0 ? stands(k) : 0))), es = plainly(l.es), has = (some) => plainly(some.join(' ; ')).indexOf(es) >= 0;
    if (aid < 2 && text.indexOf(es) >= 0 && has(aid ? all.filter((t) => t !== v.listenAria) : all)) bad(where, 'what «' + l.gn + '» means is told before its help: ' + list(all));
  });
  v.keys.forEach((k, i) => {
    if (k.drawn !== (stands(i) > 0 && !!LOOKS[r.name]) || k.bare === k.drawn) bad(where, 'the small key ' + (i + 1) + ' has ' + (k.drawn ? 'its drawing' : 'its number') + ', helped ' + stands(i) + ' times');
    if (k.drawn && !shows(k.look, LOOKS[r.name].dark[i])) bad(where, 'the small key ' + (i + 1) + ' has the drawing of another clue');
    if (!new RegExp('^Pista ' + (i + 1) + ': (escucharla|leerla) otra vez$').test(k.aria)) bad(where, 'the small key ' + (i + 1) + ' is called «' + k.aria + '»');
  });
  if (all.some((t) => /pista \d+ de|\d+ pistas|de \d+ pistas|faltan?/i.test(t))) bad(where, 'the clues are counted: ' + list(all));
  if (v.options.length !== 6 || v.options.map((o) => o.key).join() !== r.cards.map((c) => c.name).join()) bad(where, 'the pictures are ' + list(v.options.map((o) => o.key)));
  v.options.forEach((o) => {
    const c = r.cards.find((x) => x.name === o.key), shut = o.off === 'true', maybe = o.bg === MAYBE;
    if (o.aria !== (shut ? 'carta tapada' : c.es + (maybe ? ', todavía puede ser' : '') + (o.hint ? ', brilla' : ''))) bad(where, 'the picture of «' + c.gn + '» is called «' + o.aria + '»');
    if ((o.turn === 'none') === shut) bad(where, '«' + c.gn + '» is ' + (shut ? 'off and turned up' : 'on and face down'));
    if (o.hint && c.out) bad(where, '«' + c.gn + '» has the ring');
    if (o.pic !== c.pic) bad(where, 'the picture of «' + c.gn + '» shows something else');
  });
  const looks = new Set(v.options.filter((o) => o.off !== 'true' && o.bg !== MAYBE && !o.hint).map((o) => [o.bg, o.edge, o.back, o.shade, o.anim.replace(/ \d+ms$/, '')].join()));
  if (looks.size > 1 && !v.options.some((o) => /^tp-hop/.test(o.anim))) bad(where, 'one picture looks other than the rest: ' + list([...looks]));
};
/* Where there is nothing to hear no sentence asks the child to listen (his, the card's, a button's name, the end
   card's), nor does he, with a hand at his ear, or the speaker, crossed out; where there is, none says that it has to
   be read */
const asksFor = (where, on, v) => {
  const no = on ? /(?<!\p{L})leé(?!\p{L})|leerla|Emoñe'ẽ|Voz apagada|Sin voz/iu : /escuch|Ehendu/i, wrong = words(v).concat(v.home.hint).filter((t) => no.test(t));
  if (wrong.length) bad(where, (on ? 'with the voice on' : 'with nothing to hear') + ' it says ' + list(wrong));
  if (!on && (v.pose === 'listen' || v.wave.on || v.wave.bars)) bad(where, 'with nothing to hear ' + (v.pose === 'listen' ? 'he listens' : 'the speaker sounds'));
};

/* ---------- a play ---------- */
/* how the voice says a riddle told whole: its clues one by one, but two by one clip where the last is too short */
const spoken = (r) => r.lines.map((l) => l.key).filter((key, k) => !(r.lines[k + 1] && r.lines[k + 1].key.indexOf(C.fold(r.lines[k].gn)) >= 0));
/* a board on a night, and what a test does with it: a tap (after a rest that no finger drums), time that passes with
   every drawing looked at, and what was said meanwhile */
const start = (s, t, m, more) => {
  hand(0); sounds = null;
  const again = !!(more && more.again), b = open('Riddle', s, t, Object.assign({ game: 'riddle', done: { [s.id]: again ? { meet: 1, riddle: 1 } : { meet: 1 } } }, m, more));
  /* (a file that failed takes the clues with it, not Mborevi'i's own few words: his) */
  const his = m.voice !== false && m.clips !== false, on = his && !m.lost, g = { b, c: b.c, on, his, missed: {}, way: !on ? 'read' : t === 'L1' ? 'text' : 'ear', where: s.id + ' ' + t + m.tag, asks: b.c.plan().asks };
  g.riddle = () => g.asks[b.c.state.q];
  /* the board as it is drawn now; ms of time, or (till) as much as it takes until something is so, with every drawing
     that comes meanwhile looked at */
  let last = null, drawn = null;
  g.look = () => { if (b.c.state !== drawn) { last = b.draw(); drawn = b.c.state; quiet(g.where, g.riddle(), last, (k) => b.c.stands(k)); asksFor(g.where, g.on, last); } return last; };
  g.wait = (ms) => { g.look(); for (let k = 0; k < ms; k += 50) { run(50); g.look(); } return last; };
  g.till = (f, most) => { g.look(); for (let k = 0; k < (most || 30000) && !f(last); k += 50) { run(50); g.look(); } return last; };
  g.tap = (f, ms, at) => { const v = g.look(); hand(ms === undefined ? 900 : ms, at); f(v); return g.look(); };
  g.touch = (name, ms, at) => g.tap((v) => v.options.find((o) => o.key === name).pick(), ms, at);
  g.next = (ms) => g.tap((v) => v.next.tap(), ms);
  g.more = (ms) => g.tap((v) => v.more.tap(), ms);
  g.ear = (ms) => g.tap((v) => v.listen(), ms);
  /* a picture not turned down yet that a clue rules out, as this one has it: the answer at 0 */
  g.with = (f) => (g.riddle().cards.find((c) => f(c.out) && b.c.state.down.indexOf(c.name) < 0) || {}).name || '';
  g.right = () => g.with((out) => !out);
  return g;
};
const still = (g) => g.till((v) => !v.wave.on && !g.c.seq && g.c.state.up !== false && !g.c.state.asked && !g.c.state.hearing);
/* (of two lines that one clip says, the one that is meant has a mark behind it) */
const lit = (where, v, l) => { if (C.norm(v.order.b) !== C.norm(l.gn) || v.order.bg === 'transparent') bad(where, 'of two lines on the card «' + v.order.b + '» is marked, not «' + l.gn + '»'); };
/* What the card holds of clue k, and what the eye has besides; and how the window is called, which a finger or a screen
   reader touches to hear it */
const holds = (g, v, k, aid, what) => {
  const l = g.riddle().lines[k];
  if (card(v).slice(-C.norm(l.gn).length) !== C.norm(l.gn) && card(v).indexOf(C.norm(l.gn)) < 0) bad(g.where, what + ', the card holds «' + card(v) + '», not «' + l.gn + '»');
  if (both(g.riddle(), k).length > 1) lit(g.where + ', ' + what, v, l);
  if ((v.order.es.indexOf(l.es) >= 0) !== aid > 1) bad(g.where, what + ', its Spanish is «' + v.order.es + '»');
  same(g.where, what + ', the window holds', face(v), aid > 0 ? 'the drawing' : 'two eyes');
  if (aid > 0 && !shows(v.dark, LOOKS[g.riddle().name].dark[k])) bad(g.where, what + ', the window holds the drawing of another clue');
  if (g.way !== 'read') same(g.where, what + ', the window is called', v.listenAria, 'Escuchar la pista otra vez' + (aid > 0 ? '. Hay un dibujo: ' + means(g.riddle(), k) : ''));
};
/* A screen reader is told which clue has come (never of how many); its Spanish, once it stands on the card, with that
   clue's own number, though a later one has come; and, where it cannot be heard, the clue itself, by itself, as
   Guarani. Each as whole as the card has it: «come.» alone, of a clue that the voice says with the line before it,
   says nothing */
const tells = (g, v, k) => {
  const where = g.where + ' «' + g.riddle().word.gn + '», clue ' + (k + 1);
  const r = g.riddle(), q = g.c.state.q, read = g.way === 'read', es = g.c.stands(k) > 1;
  same(where, 'a screen reader is told', v.praise + v.announce, (q ? q + 1 + ' de 5. ' : '') + 'Pista ' + (read || es ? k + 1 : g.c.state.given) + '.' + (es ? ' ' + means(r, k) + '.' : '') + (read ? ' Dice:' : ''));
  same(where, 'and is given to read, as Guarani,', v.readGn, read ? ' ' + both(r, k).map((l) => l.gn).join(' ') : '');
};
/* the first words and the first clue */
const opens = (g) => {
  const { b, on, way, where } = g, r = g.riddle(), at = where + ' «' + r.word.gn + '»';
  hush();
  let v = g.look();
  if (up(v).length || v.more.on || v.keys.length || face(v) !== 'two eyes' || card(v) !== C.norm(L.open.gn) || v.order.es !== L.open.es) bad(at, 'opens with ' + list(up(v)) + ' turned up, «' + card(v) + '» on the card and ' + face(v));
  same(at, 'his line as it opens', v.say.gn, on ? 'Ehendu' : "Emoñe'ẽ");
  same(at, 'the dots are called', v.dotsAria, 'Adivinanza ' + (b.c.state.q + 1) + ' de 5');
  if (v.wave.mute !== (on ? 0 : 1)) bad(at, 'the speaker is ' + (v.wave.mute ? '' : 'not ') + 'crossed out');
  const t0 = now();
  v = g.till((x) => b.c.state.when === 'ask');
  same(at, 'said before the first clue', said, !on ? [] : way === 'ear' ? [L.open.key, r.lines[0].key] : [L.open.key]);
  if (now() - t0 > (on ? 2500 : 4500)) bad(at, 'its first clue comes after ' + (now() - t0) + ' ms');
  holds(g, v, 0, on ? 0 : 1, 'as its first clue comes');
  if (up(v).length) bad(at, 'the pictures are up before the clue was heard, or read');
  const t1 = now();
  v = g.till((x) => up(x).length);
  const took = now() - t1, should = way === 'ear' ? CLIP : way === 'text' ? 800 : 1200;
  if (Math.abs(took - should) > 100 || up(v).length !== 6) bad(at, up(v).length + ' pictures turn up ' + took + ' ms after the first clue came, not ' + should);
  v = still(g);
  if (way === 'text') { v = g.till(() => said.length > 1); const t = now() - t1; if (t < 2400 || t > 2700) bad(at, 'who reads it first hears it after ' + t + ' ms'); v = still(g); }
  same(at, 'said as it opens', said, on ? [L.open.key, r.lines[0].key] : []);
  tells(g, v, 0);
  if (v.keys.length || !v.more.on || v.more.off !== 'false') bad(at, 'one clue given, there are ' + v.keys.length + ' small keys, and «' + v.more.gn + '» is off');
  return v;
};
const lastOf = (g) => g.b.c.state.given >= g.riddle().lines.length;
/* the yellow key's name, and his line under it, by whether there is another clue */
const names = (g, v) => {
  if (v.say.gn !== "Mba'émotepa?" || (lastOf(g) ? /ped/i.test(v.say.es) : g.b.c.state.given > 1 && !/Pedí otra pista/.test(v.say.es))) bad(g.where + ' «' + g.riddle().word.gn + '», clue ' + g.b.c.state.given, 'he says «' + v.say.gn + '» «' + v.say.es + '»');
  same(g.where + ' «' + g.riddle().word.gn + '», clue ' + g.b.c.state.given, 'the yellow key', v.more.gn + ' ' + v.more.es, lastOf(g) ? bare(L.lost.gn) + ' ' + bare(L.lost.es) : L.more.gn + ' ' + L.more.es);
};
/* «Ha upéi?»: the next clue, and a small key for each that was given; twice is once */
const further = (g) => {
  const r = g.riddle(), n = g.b.c.state.given, at = g.where + ' «' + r.word.gn + '», clue ' + (n + 1);
  hush();
  let v = g.more();
  const t0 = now();
  g.more(120);
  if (g.b.c.state.given > n + 1) bad(at, 'a double tap asks for two clues');
  if (g.way === 'ear') { if (card(v) !== C.norm(L.more.gn) || v.more.off !== 'true') bad(at, 'asked for, the card holds «' + card(v) + '»'); } else holds(g, v, n, g.on ? g.c.stands(n) : Math.max(1, g.c.stands(n)), 'asked for');
  v = g.till(() => said.length >= (g.on ? 2 : 0) && g.b.c.state.given > n);
  if (g.way === 'text' && Math.abs(now() - t0 - 2500) > 200) bad(at, 'who reads it first hears it after ' + (now() - t0) + ' ms');
  v = still(g);
  same(at, 'said', said, g.on ? [L.more.key, r.lines[n].key] : []);
  holds(g, v, n, g.c.stands(n), 'it has come');
  if (v.keys.map((k) => k.n + (k.bg === LIT ? '*' : '')).join() !== [...Array(n + 1).keys()].map((k) => k + 1 + (k === n ? '*' : '')).join()) bad(at, 'the small keys are ' + list(v.keys.map((k) => k.n)));
  tells(g, v, n);
  names(g, v);
  return v;
};
/* a picture that cannot be: turned down at once, and the clue that rules it out. (missed: how many of this riddle, by
   the test's own count: a riddle begins with none) */
const misses = (g, twice) => {
  const r = g.riddle(), st = g.b.c.state, name = g.with((out) => out && out <= st.given), c = r.cards.find((x) => x.name === name), was = st.down.length;
  if (!name) return null;
  const n = g.missed[st.q] = (g.missed[st.q] || 0) + 1;
  const at = g.where + ' «' + r.word.gn + '», miss ' + n;
  hush(); beeps.length = 0;
  let v = g.touch(name);
  if (twice) v = g.touch(name, 120);
  const now6 = g.b.c.state;
  if (now6.misses !== n || now6.down.length !== was + 1 || up(v).indexOf(name) >= 0 || beeps.join() !== 'wrong') bad(at, '«' + name + '» leaves ' + now6.misses + ' misses, with ' + list(now6.down) + ' down, and sounds ' + list(beeps));
  if (v.pose !== 'oops') bad(at, 'his face is «' + v.pose + '»');
  if (v.say.gn !== C.VOICE.again || v.say.es.indexOf('«' + bare(r.lines[c.out - 1].es) + '»') < 0) {
    const whole = r.lines.slice(0, c.out).map((l) => l.es).join(' ');
    if (v.say.es.indexOf('«' + bare(whole) + '»') < 0) bad(at, 'he says «' + v.say.gn + '» «' + v.say.es + '»');
  }
  v = still(g);
  same(at, 'said', said, (g.his ? [OWN(C.VOICE.again)] : []).concat(g.on ? [r.lines[c.out - 1].key] : []));
  if (g.b.c.state.show !== c.out - 1) bad(at, 'the card is back at clue ' + (g.b.c.state.show + 1) + ', not at ' + c.out + ', which rules «' + name + '» out');
  holds(g, v, c.out - 1, Math.max(g.on ? 0 : 1, Math.min(2, n)), 'missed ' + n + ' times');
  same(at, 'the ring is on', rings(v), n > 2 ? [r.name] : []);
  v = g.wait(3000);
  same(at, 'three seconds later he still says', v.say.gn, C.VOICE.again);
  if (v.pose === 'oops') bad(at, 'three seconds later he still makes his sad face');
  if (teller(v).indexOf('«') !== 0 || teller(v).indexOf('Probá otra vez') < 0) bad(at, 'a screen reader is told «' + teller(v) + '»');
  return v;
};
/* a picture that may still be: no mistake, and the next clue comes by itself */
const maybe = (g) => {
  const r = g.riddle(), st = g.b.c.state, n = st.given, name = g.with((out) => out > n), at = g.where + ' «' + r.word.gn + '», «' + name + '» after clue ' + n;
  if (!name) return null;
  hush(); beeps.length = 0;
  let v = g.touch(name);
  if (beeps.length || g.b.c.state.misses !== st.misses || v.options.find((o) => o.key === name).bg !== MAYBE || v.say.gn !== L.may.gn || v.say.es !== L.may.es + ' Todavía puede ser.') bad(at, 'sounds ' + list(beeps) + ', counts ' + g.b.c.state.misses + ' misses, and he says «' + v.say.gn + '» «' + v.say.es + '»');
  v = g.till(() => g.b.c.state.given > n, 8000);
  if (g.b.c.state.given !== n + 1) { bad(at, 'no clue follows by itself'); return v; }
  if (g.on) v = g.till(() => said.length > 1);
  v = still(g);
  same(at, 'said', said, g.on ? [L.may.key, r.lines[n].key] : []);
  holds(g, v, n, g.c.stands(n), 'after a guess that may be');
  if (v.options.some((o) => o.bg === MAYBE) || g.b.c.state.down.length !== st.down.length) bad(at, 'the guess stays yellow, or is turned down, once the next clue is there');
  return v;
};
/* «Ndaikuaái», once all the clues are given */
const lost = (g) => {
  const r = g.riddle(), at = g.where + ' «' + r.word.gn + '», no idea';
  hush();
  let v = g.more();
  if (v.say.gn !== L.lost.gn || rings(v).length || g.b.c.state.down.length) bad(at, 'he says «' + v.say.gn + '», with ' + list(rings(v)) + ' ringed and ' + list(g.b.c.state.down) + ' down');
  v = still(g);
  same(at, 'said', said, g.on ? [L.lost.key].concat(spoken(r)) : []);
  /* (the only clue of a riddle stands on the card, with its Spanish) */
  r.lines.forEach((l) => { if ((r.lines.length > 1 ? v.say.es : v.order.es).indexOf(l.es) < 0 || teller(v).indexOf(l.es) < 0) bad(at, 'its Spanish is not there: «' + v.say.es + '», «' + teller(v) + '»'); });
  if (face(v) !== 'the drawing' || !v.order.es) bad(at, 'the clue has ' + face(v) + ' and «' + v.order.es + '»');
  const left = up(v), out = (name) => r.cards.find((c) => c.name === name).out, first = left.map(out).filter(Boolean).sort().slice(0, 2);
  hush();
  v = g.more(); v = still(g);
  if (up(v).length !== left.length - 2 || up(v).indexOf(r.name) < 0 || rings(v).length) bad(at, 'the second time leaves ' + list(up(v)) + ', with ' + list(rings(v)) + ' ringed');
  /* (those the earliest clues rule out; and that clue is said) */
  same(at, 'the second time, those that go are ruled out by the clues', left.filter((k) => up(v).indexOf(k) < 0).map(out).sort(), first);
  same(at, 'the second time, said', said, g.on ? [r.lines[first[1] - 1].key] : []);
  holds(g, v, first[1] - 1, 2, 'the second time');
  v = g.more(); v = still(g);
  same(at, 'the third time rings', rings(v), [r.name]);
  return v;
};
/* the window: again, its drawing, its Spanish; and a small key gives its own clue back */
const listens = (g) => {
  const r = g.riddle(), k = g.b.c.state.show, at = g.where + ' «' + r.word.gn + '», clue ' + (k + 1) + ' again', first = g.c.stands(k);
  for (let n = 1; n < 4; n++) {
    hush();
    g.ear(); g.ear(120);
    const v = still(g);
    same(at, 'touch ' + n + ' (a double tap) says', said, g.on ? [r.lines[k].key] : []);
    holds(g, v, k, Math.max(first, g.on ? n - 1 : 2), 'the window touched ' + n + ' times');
  }
  if (k) {
    hush();
    let v = g.tap((x) => x.keys[0].hear());
    v = still(g);
    same(at, 'the first small key says', said, g.on ? [r.lines[0].key] : []);
    holds(g, v, 0, g.c.stands(0), 'its small key touched');
    if (v.keys[0].bg !== LIT || v.keys[k].bg === LIT || /tiene|dibujo de/.test(v.keys[0].aria)) bad(at, 'the small key touched is not the lit one');
    tells(g, v, 0);
    /* (and with the Spanish of both there, the one and the other by their own numbers) */
    for (let n = 0; n < 3; n++) { g.ear(); still(g); }
    tells(g, g.look(), 0);
    g.tap((x) => x.keys[k].hear());
    tells(g, still(g), k);
  }
};
/* found: the riddle again, whole, while the stage goes on; its name last */
const solved = (g, how, clean) => {
  const { b, on, where } = g, r = g.riddle(), at = where + ' «' + r.word.gn + '», found ' + how, q = b.c.state.q, first = b.c.state.first;
  hush(); beeps.length = 0;
  const other = g.look().options.find((o) => o.off !== 'true' && o.key !== g.right());
  let v = g.touch(g.right());
  /* (another one struck with it does nothing) */
  if (other) { other.pick(); v = g.look(); }
  if (b.c.state.when !== 'told' || beeps.join() !== 'right' || !v.stage.on || v.guessing || face(v) !== 'the answer' || v.next.gn !== 'Upéi') { bad(at, 'nothing opens: ' + b.c.state.when + ', ' + list(beeps)); return v; }
  LOOKS[r.name].stage.forEach((look, m) => { if (!shows(v.stage['m' + m], look)) bad(at, 'the stage has something else for its moment ' + (m + 1)); });
  if (v.stage.plain || moment(v) !== 0 || card(v).indexOf(C.norm(r.lines[0].gn)) < 0 || v.order.es.indexOf(r.lines[0].es) !== 0) bad(at, 'the stage opens at moment ' + (moment(v) + 1) + ', with «' + card(v) + '» «' + v.order.es + '»');
  if (v.say.gn !== C.VOICE.good || teller(v).indexOf('¡Muy bien! Es ' + r.word.es + '. ') !== 0) bad(at, 'he says «' + v.say.gn + '», and a screen reader is told «' + teller(v) + '»');
  same(at, 'the dots', gold(v), 'xxxxx'.slice(0, q + 1) + '.....'.slice(q + 1));
  same(at, 'found at the first try', b.c.state.first, first + (clean ? 1 : 0));
  const seen = [moment(v)], stood = {};
  let from = now(), was = seen[0];
  for (let k = 0; k < 400 && !b.c.state.named; k++) {
    run(50); v = g.look();
    if (moment(v) !== was) { stood[was] = now() - from; from = now(); was = moment(v); seen.push(was); }
    if (!b.c.state.named) { const l = r.lines[b.c.state.light]; if (card(v).indexOf(C.norm(l.gn)) < 0 || v.order.es.indexOf(l.es) < 0) bad(at, 'told again, the card holds «' + card(v) + '» «' + v.order.es + '»'); if (spoken(r).length < r.lines.length) lit(at + ', told again', v, l); }
    if (!b.c.state.named && b.c.state.light && b.c.state.light === r.lines.length - 1 && moment(v) !== 2) bad(at, 'its last clue is told with the stage at moment ' + (moment(v) + 1));
  }
  same(at, 'the moments of the stage', seen, [0, 1, 2]);
  same(at, 'the button', v.next.gn + ' ' + v.next.es, 'Upéi ' + (q < 4 ? 'Otra adivinanza' : 'Siguiente'));
  if (stood[0] < 150 || stood[1] < 150) bad(at, 'a moment stands for only ' + Math.min(stood[0], stood[1]) + ' ms');
  v = g.till(() => !b.c.seq);
  same(at, 'said', said, on ? spoken(r).concat([r.word.key]) : []);
  if (card(v) !== r.word.gn || v.order.es !== r.word.es || moment(v) !== 2) bad(at, 'it ends with «' + card(v) + '» «' + v.order.es + '», at moment ' + (moment(v) + 1));
  if (v.stage.aria.indexOf(r.word.es + ': ') !== 0) bad(at, 'the stage is called «' + v.stage.aria + '»');
  return v;
};
/* a link of the board touched: it does what the app does, and the browser does not go where it points */
const follow = (where, f) => { let held = 0; f({ preventDefault() { held++; } }); if (held !== 1) bad(where, 'lets the browser go to another page'); };
/* five riddles, each in another way, to the end card and past it */
const WAYS = 7;
let plays = 0, found = 0;
const ways = {}, orders = {}, dealt = {};
const play = (s, t, m, k) => {
  const again = k % 2 === 1, salt = again ? 'play' + k : k ? 'one' + k : '', g = start(s, t, m, { again, salt }), { b, on } = g;
  g.where += ' ' + (salt || 'the first play');
  const R = C.riddlesOf(s), first5 = (t === 'L1' ? R.filter((r) => r.home).sort((x, y) => x.home - y.home) : R.slice(0, 5)).map((r) => r.name), got = g.asks.map((r) => r.name);
  if (got.length !== 5 || new Set(got).size !== 5) bad(g.where, 'asks ' + list(got));
  if (!again) same(g.where, 'the first evening asks', got, first5);
  else { orders[got.join()] = 1; if (got.filter((x) => first5.indexOf(x) < 0).length < 2) bad(g.where, 'asks ' + list(got) + ' again'); }
  got.forEach((x) => { dealt[t + x] = 1; });
  g.asks.forEach((r, i) => {
    const beside = R.find((x) => x.name === r.name).beside, at = g.where + ' «' + r.word.gn + '»';
    if (r.cards.length !== 6 || r.cards.filter((c) => !c.out).map((c) => c.name).join() !== r.name) bad(at, 'has the pictures ' + list(r.cards.map((c) => c.name + ' ' + c.out)));
    r.cards.forEach((c) => { if (c.out && c.out !== beside[Object.keys(beside).find((x) => C.fold(x) === c.name)]) bad(at, '«' + c.name + '» is said to go at clue ' + c.out); if (got.slice(0, i).indexOf(c.name) >= 0) bad(at, 'shows «' + c.name + '», the answer of before'); });
  });
  let clean5 = 0;
  g.asks.forEach((r, i) => {
    let v = opens(g), clean = true;
    const way = (k + i * 3) % WAYS;
    names(g, v);
    if (way === 1) while (!lastOf(g)) v = further(g);
    if (way === 2) { for (let n = 0; n < 3; n++) if (misses(g, n === 0)) clean = false; }
    if (way === 3) { if (!maybe(g) && !lastOf(g)) further(g); }
    if (way === 4) { while (!lastOf(g)) further(g); lost(g); clean = false; }
    if (way === 5) { if (!lastOf(g)) further(g); listens(g); }
    if (way === 6) { while (!lastOf(g)) further(g); if (misses(g)) clean = false; }
    ways[way] = 1;
    if (g.b.c.state.q !== i) bad(g.where, 'riddle ' + (i + 1) + ' went by itself');
    solved(g, 'the way ' + way, clean);
    if (b.c.state.when !== 'told') return;
    if (clean) clean5++;
    found++;
    v = g.next();
    if (i < 4 && (b.c.state.q !== i + 1 || b.c.state.when !== 'open' || !v.guessing)) bad(g.where, '«Upéi» after riddle ' + (i + 1) + ' opens ' + b.c.state.when + ' ' + (b.c.state.q + 1));
  });
  let v = g.till((x) => x.finished, 1000);
  if (!v.finished || v.playing || v.guessing) { bad(g.where, 'it does not end'); b.close(); return; }
  same(g.where, 'the end card', v.doneLine, C.firstTry(clean5, 5));
  same(g.where, 'the dots at the end', gold(v), 'xxxxx');
  if (kept.join() !== 'won' || beeps[beeps.length - 1] !== 'star') bad(g.where, 'the star is kept ' + kept.length + ' times, and sounds ' + list(beeps.slice(-1)));
  if (g.his) same(g.where, 'as it ends he says', said.slice(-1), [OWN(again ? C.VOICE.good : C.VOICE.star)]);
  if (v.fresh === again || /mbyja/.test(v.praise) === again || v.announce !== v.doneLine) bad(g.where, 'the end card: ' + (v.fresh ? 'a new star' : 'the star of before') + ', «' + v.praise + '» «' + v.announce + '»');
  g.wait(3000);
  /* the riddles at home: each told whole, and written in both languages */
  if (k < 6) g.asks.forEach((r, i) => {
    hush();
    v = g.look();
    if (v.home.list.length !== 5 || v.home.list[i].aria !== ('La adivinanza de ' + r.word.es).replace(' de el ', ' del ')) bad(g.where, 'at the end there are ' + list(v.home.list.map((x) => x.aria)));
    g.tap((x) => x.home.list[i].tell()); v = g.tap((x) => x.home.list[i].tell(), 120);
    const lit = [];
    for (let n = 0; n < 600 && b.c.seq; n++) { const x = v.home.lines.findIndex((l) => l.bg !== 'transparent'); if (lit[lit.length - 1] !== x) lit.push(x); run(50); v = g.look(); }
    same(g.where + ' «' + r.word.gn + '» told at home', 'said', said, on ? [L.open.key].concat(spoken(r)) : []);
    same(g.where + ' «' + r.word.gn + '» told at home', 'the lines lit', lit, [...Array(r.lines.length + 1).keys()]);
    if (!v.stage.on || v.stage.aria.indexOf(r.word.es + ': ') !== 0) bad(g.where, '«' + r.word.gn + '» told at home has the stage «' + v.stage.aria + '»');
    same(g.where + ' «' + r.word.gn + '» told at home', 'the answer pressed', v.home.list.filter((x) => x.on === 'true').map((x) => x.key), [r.name]);
    same(g.where + ' «' + r.word.gn + '» told at home', 'written', v.home.lines.map((l) => l.gn), [L.open.gn].concat(r.lines.map((l) => C.norm(l.gn))));
    if (r.lines.some((l) => v.home.es.indexOf(l.es) < 0) || v.home.gn !== r.word.gn || v.home.is !== r.word.es || moment(v) !== 2) bad(g.where, '«' + r.word.gn + '» at home: «' + v.home.es + '», ' + v.home.gn + ' ' + v.home.is + ', moment ' + (moment(v) + 1));
  });
  follow(g.where + ', «Jaha!»', v.done);
  same(g.where, '«Jaha!» ends', ended, ['riddle']);
  same(g.where, 'as it is left, the star was kept', kept, ['won']);
  if (cuts.length) bad(g.where, 'cut off: ' + list(cuts));
  b.close();
  plays++;
};
nights.forEach((s) => TRACKS.forEach((t) => MODES.forEach((m) => { for (let k = 0; k < (m.tag ? 14 : PLAYS); k++) part(s.id + ' ' + t + m.tag + ', play ' + k, () => play(s, t, m, k)); })));
if (Object.keys(ways).length !== WAYS) bad('the test', 'played only the ways ' + list(Object.keys(ways)));
if (Object.keys(orders).length < 40) bad('later plays', 'come in only ' + Object.keys(orders).length + ' orders');
nights.forEach((s) => TRACKS.forEach((t) => C.riddlesOf(s).forEach((r) => { if (!dealt[t + r.name]) bad(s.id + ' ' + t, '«' + r.word.gn + '» is never asked'); })));

const NIGHT = nights[0], PLAIN = MODES[0];
/* with each clip as long as it is in the app: a child at ease, who asks for every clue, touches one wrong picture and
   hears each riddle again, has all of it said to its end, in less than three minutes */
TRACKS.forEach((t) => [false, true].forEach((again) => part('the clips as long as they are, ' + t, () => {
  lasts('real');
  const g = start(NIGHT, t, PLAIN, { again, salt: again ? 'long' : '' }), from = now();
  g.asks.forEach((r) => {
    const heard = (l) => { g.till(() => said[said.length - 1] === l.key); still(g); };
    g.till((v) => up(v).length); heard(r.lines[0]);
    while (!lastOf(g)) { g.more(3000); heard(r.lines[g.c.state.given - 1 + (g.c.state.asked ? 1 : 0)]); }
    g.touch(g.with((out) => out > 0), 3000); g.wait(300); still(g);
    g.touch(g.right(), 2000); g.till(() => g.c.state.named && !g.c.seq);
    g.next(800);
  });
  const took = (now() - from) / 1000;
  if (!g.look().finished || cuts.length || took < 90 || took > 180) bad(g.where + ', the clips as long as they are', 'a play takes ' + Math.round(took) + ' s, and cuts off ' + list(cuts));
  g.b.close();
  lasts();
})));

/* ---------- taps that come early, twice, or in the middle of something ---------- */
part('taps while a riddle opens', () => {
  /* past the first words, at a touch on the window, or on a picture face down */
  ['window', 'picture'].forEach((what) => {
    const g = start(NIGHT, 'L2', PLAIN), r = g.riddle(), at = 'the ' + what + ' touched while the first words are said';
    /* (in its first moment that is the finger that opened it: it skips nothing, and what it touched hops) */
    const h = what === 'window' ? g.ear(200) : g.touch(r.name, 200);
    if (g.c.state.when !== 'open' || !/^tp-hop/.test(what === 'window' ? h.earAnim : h.options.find((o) => o.key === r.name).anim)) bad(at, 'in its first moment, is at ' + g.c.state.when + ', and does not hop');
    g.wait(700);
    const v = what === 'window' ? g.ear() : g.touch(r.name);
    if (g.c.state.when !== 'ask' || g.c.state.misses || said.join() !== [L.open.key, r.lines[0].key].join()) bad(at, 'is at ' + g.c.state.when + ', and says ' + list(said));
    if (up(v).length) bad(at, 'turns the pictures up');
    /* and while the first clue is said, the pictures turn up at a touch: nothing is answered by it, nor by the finger
       that goes on from there */
    g.touch(g.with((out) => out === 1), 200, 7);
    if (up(g.look()).length !== 6 || g.c.state.misses) bad(at, 'a picture touched while the clue is said leaves ' + up(g.look()).length + ' up, and ' + g.c.state.misses + ' misses');
    const soon = g.with((out) => out === 1), w = g.touch(soon, 500, 7);
    if (g.c.state.misses || !/^tp-hop/.test(w.options.find((o) => o.key === soon).anim)) bad(at, 'a finger that goes on tapping has ' + g.c.state.misses + ' misses, and the picture does not hop');
    g.touch(g.with((out) => out === 1), 900);
    if (g.c.state.misses !== 1) bad(at, 'a picture touched a second later counts ' + g.c.state.misses + ' misses');
    g.b.close();
  });
});
/* the riddle with the most clues, where they are said to it: opened, its first clue heard */
const long = (t, m, more) => {
  const g = start(NIGHT, t, m || PLAIN, more), n = Math.max(...g.asks.map((r) => r.lines.length)), q = g.asks.findIndex((r) => r.lines.length === n);
  for (let i = 0; i < q; i++) { opens(g); g.touch(g.right()); g.wait(700); g.next(); }
  opens(g);
  hush(); beeps.length = 0;
  return g;
};
part('taps in the middle of something', () => {
  /* A wrong picture touched while a clue is still asked for, or is first said: the eye has its answer at once, and the
     clue is heard first; also when the window or the yellow key is touched next, which hurry it on or begin it again */
  [[100], [100, 'window'], [100, 'key'], [1100], [1100, 'window'], [1100, 'key']].forEach(([ms, then]) => {
    const g = long('L2'), r = g.riddle(), name = g.with((out) => out === 1), at = 'a wrong picture ' + ms + ' ms after «Ha upéi?»' + (then ? ', and then the ' + then : '');
    g.more(); g.wait(ms);
    const v = g.touch(name, 0);
    if (up(v).indexOf(name) >= 0 || beeps.join() !== 'wrong') bad(at, 'stays up, and sounds ' + list(beeps));
    if (then) { g.wait(100); if (then === 'key') g.more(0); else g.ear(0); }
    still(g); g.wait(3000);
    same(at, 'said', said, [L.more.key, r.lines[1].key].concat(ms > 1000 && then === 'window' ? [r.lines[1].key] : [], OWN(C.VOICE.again), r.lines[0].key));
    if (g.look().say.gn !== C.VOICE.again) bad(at, 'he says «' + g.look().say.gn + '» at the end');
    if (cuts.length) bad(at, 'cuts off ' + list(cuts));
    g.b.close();
  });
  /* …and one that may be: with a clue asked for, that one tells, and no more comes; with one that is first said, that
     one first, from its beginning if the window is touched, then «Jahecháta!», with the picture yellow, and the next */
  ['asked', '', 'window'].forEach((then) => {
    let g = null, name = '';
    for (let k = 0; k < 60 && !name; k++) { if (g) g.b.close(); g = long('L2', PLAIN, { salt: 'still' + k }); name = g.with((out) => out > 2); }
    const r = g.riddle(), at = 'a guess that may be while a clue is ' + (then === 'asked' ? 'asked for' : 'first said' + (then ? ', and then the window' : ''));
    if (!name) bad('the test', 'no play has a picture that only the third clue rules out');
    else if (then === 'asked') {
      g.more(); g.wait(100);
      const v = g.touch(name, 0);
      if (v.options.find((o) => o.key === name).bg !== MAYBE) bad(at, 'the picture is not yellow');
      still(g); g.wait(5000);
      same(at, 'said', said, [L.more.key, r.lines[1].key]);
    } else {
      g.more(); g.wait(1100); g.touch(name, 0);
      if (then) { g.wait(100); g.ear(0); }
      const v = g.till(() => said[said.length - 1] === L.may.key, 8000);
      if (v.options.find((o) => o.key === name).bg !== MAYBE || v.say.gn !== L.may.gn) bad(at, 'as «' + L.may.gn + '» is said, the picture is ' + v.options.find((o) => o.key === name).bg + ', and he says «' + v.say.gn + '»');
      g.till(() => g.c.state.given > 2, 8000); still(g);
      same(at, 'said', said, [L.more.key, r.lines[1].key].concat(then ? [r.lines[1].key] : [], L.may.key, r.lines[2].key));
    }
    g.b.close();
  });
  /* …and «Ha upéi?» touched while «Jahecháta!» is said: one clue comes, not that one and one more by itself */
  {
    let g = null, name = '';
    for (let k = 0; k < 60 && !name; k++) { if (g) g.b.close(); g = long('L2', PLAIN, { salt: 'once' + k }); name = g.with((out) => out > 1); }
    const r = g.riddle();
    if (!name) bad('the test', 'no play has a picture that only a later clue rules out');
    g.touch(name); g.wait(200); g.more(0);
    still(g); g.wait(5000);
    same('«Ha upéi?» while «Jahecháta!» is said', 'said', said, [L.may.key, L.more.key, r.lines[1].key]);
    g.b.close();
  }
  /* …the right one is right at once */
  [300, 1100].forEach((ms) => {
    const g = long('L2');
    g.more(); g.wait(ms);
    const v = g.touch(g.right(), 0);
    if (g.c.state.when !== 'told' || !v.stage.on) bad('the right picture ' + ms + ' ms after «Ha upéi?»', 'opens nothing');
    g.b.close();
  });
  /* …while «Ha upéi?» is said, a small key hops: the clue asked for is not its own */
  {
    const g = long('L2'), r = g.riddle();
    further(g); hush();
    g.more(); g.wait(200);
    const v = g.tap((x) => x.keys[0].hear(), 0);
    if (!/^tp-hop/.test(v.keys[0].anim) || g.c.state.given !== 2) bad('a small key while «Ha upéi?» is said', 'does ' + v.keys[0].anim + ', and gives ' + g.c.state.given + ' clues');
    still(g);
    same('a small key while «Ha upéi?» is said', 'said', said, [L.more.key, r.lines[2].key]);
    g.b.close();
  }
  /* …the yellow key waits, and hops; so does a small key; the window begins the clue again */
  {
    const g = long('L2'), r = g.riddle();
    g.more(); g.wait(1100);
    let v = g.more(0);
    if (g.c.state.given !== 2 || v.more.off !== 'true' || !/^tp-hop/.test(v.more.anim)) bad('«Ha upéi?» while a clue is first said', 'gives ' + g.c.state.given + ', and does ' + v.more.anim);
    v = g.tap((x) => x.keys[0].hear(), 0);
    if (!/^tp-hop/.test(v.keys[0].anim) || said.length > 2) bad('a small key while a clue is first said', 'does ' + v.keys[0].anim + ', and says ' + list(said));
    g.ear(0);
    same('the window while a clue is first said', 'said', said, [L.more.key, r.lines[1].key, r.lines[1].key]);
    still(g);
    v = g.wait(600);
    if (/^tp-hop/.test(v.more.anim) || v.more.off !== 'false') bad('«Ha upéi?» once the clue was said', 'is still off, or still hops');
    g.b.close();
  }
  /* A finger that was on its way as a clue came that rules its picture out: no miss, the window hops */
  {
    let g = null, name = '';
    for (let k = 0; k < 60 && !name; k++) { if (g) g.b.close(); g = long('L2', PLAIN, { salt: 'way' + k }); name = g.with((out) => out === 2); }
    if (!name) bad('the test', 'no play has a picture that the second clue rules out');
    else {
      g.more(); g.till(() => g.c.state.given === 2);
      const v = g.touch(name, 200);
      if (g.c.state.misses || !/^tp-hop/.test(v.earAnim)) bad('a picture touched as the clue comes that rules it out', 'counts ' + g.c.state.misses + ' misses, and the window does ' + v.earAnim);
      still(g); g.touch(name, 1500);
      if (g.c.state.misses !== 1) bad('a picture touched once the clue has ruled it out', 'counts ' + g.c.state.misses + ' misses');
    }
    g.b.close();
  }
  /* A picture that may be, touched again: it hops, and still the next clue comes; one that is down hops too */
  {
    let g = null, name = '';
    for (let k = 0; k < 60 && !name; k++) { if (g) g.b.close(); g = long('L2', PLAIN, { salt: 'may' + k }); name = g.with((out) => out > 1); }
    if (name) {
      g.touch(name);
      let v = g.touch(name, 700);
      if (!/^tp-hop/.test(v.options.find((o) => o.key === name).anim)) bad('a guess that may be, touched again', 'does ' + v.options.find((o) => o.key === name).anim);
      g.till(() => g.c.state.given > 1, 8000);
      if (g.c.state.given !== 2) bad('a guess that may be, touched again', 'holds the next clue back');
      still(g);
      const gone = g.with((out) => out === 1);
      g.touch(gone, 1500); still(g);
      v = g.touch(gone, 1500);
      if (g.c.state.misses !== 1 || !/^tp-hop/.test(v.options.find((o) => o.key === gone).anim)) bad('a picture turned down, touched again', 'counts ' + g.c.state.misses + ' misses, and does ' + v.options.find((o) => o.key === gone).anim);
    }
    g.b.close();
  }
  /* «Upéi» in the first moment of the stage: the finger that found the answer still. It hops, and goes on later */
  {
    const g = long('L2'), at = '«Upéi» as the stage opens', q = g.c.state.q;
    g.touch(g.right());
    const v = g.next(200);
    if (g.c.state.q !== q || g.c.state.when !== 'told' || !/^tp-hop/.test(v.next.anim)) bad(at, 'is at riddle ' + (g.c.state.q + 1) + ', ' + g.c.state.when + ', and does ' + v.next.anim);
    g.next(700);
    if (g.c.state.q !== q + 1) bad(at, 'does not go on a moment later');
    g.b.close();
  }
  /* the phone's clock put back an hour: every tap is answered all the same */
  {
    const g = long('L2'), at = 'with the clock put back an hour';
    g.touch(g.with((out) => out === 1)); still(g);
    clock(-36e5);
    g.touch(g.with((out) => out === 1), 700); still(g);
    if (g.c.state.misses !== 2) bad(at, 'a second wrong picture leaves ' + g.c.state.misses + ' misses');
    g.more(700); still(g);
    if (g.c.state.given !== 2) bad(at, '«Ha upéi?» leaves ' + g.c.state.given + ' clues');
    g.touch(g.right(), 700);
    if (g.c.state.when !== 'told') bad(at, 'the right picture opens nothing');
    clock(36e5);
    g.next(700);
    if (g.c.state.when !== 'open') bad(at, '«Upéi» opens nothing');
    g.b.close();
  }
  /* The window on the stage: the riddle again, whole, from its first moment, though it was in the middle of it */
  {
    const g = long('L2'), r = g.riddle();
    g.touch(g.right()); g.till(() => g.c.state.moment === 1);
    hush();
    const v = g.ear();
    if (moment(v) || g.c.state.named || v.listenAria !== 'Escuchar la adivinanza entera') bad('the window on the stage', '(«' + v.listenAria + '») leaves it at moment ' + (moment(v) + 1));
    g.till(() => g.c.state.named && !g.c.seq);
    same('the window on the stage', 'said', said, spoken(r).concat([r.word.key]));
    g.b.close();
  }
  /* Solved, the same finger does not go on past the stage; and who is in a hurry goes on after a moment */
  {
    const g = start(NIGHT, 'L2', PLAIN);
    opens(g); g.touch(g.right(), 900, 3); g.tap((v) => v.next.tap(), 200, 3);
    if (g.c.state.q) bad('the stage', 'is gone at a double tap');
    g.next(700);
    if (g.c.state.q !== 1) bad('the stage', 'cannot be left before all was said');
    g.wait(400);
    if (said.indexOf(g.asks[0].word.key) >= 0) bad('the stage', 'goes on speaking once it was left');
    g.b.close();
  }
});

/* ---------- a child who taps anywhere, at any moment ---------- */
/* whatever was touched, and however fast: the eye or the ear has its answer at once (but for a second tap on the same
   thing within half a second, which is the same tap); nothing is cut off by itself, nothing stays half done once it
   rests, and the right picture ends the riddle */
let taps = 0;
/* all that a drawing has for the eye (a speaker that is crossed out shows no waves) */
const eye = (v) => JSON.stringify([v.order, v.say, v.pose, v.dots, v.earAnim, v.dark, v.options, v.keys, v.more, v.stage, v.next, v.finished, v.wave.mute ? 0 : v.wave], (k, x) => (/^(aria|pic|look|l\d+|m\d)$/.test(k) ? undefined : x));
for (let k = 0; k < 90; k++) part('taps anywhere, ' + k, () => {
  const rnd = C.rng('any' + k), one = (xs) => xs[Math.floor(rnd() * xs.length)], t = TRACKS[k % 3], m = MODES[Math.floor(k / 3) % 4], g = start(NIGHT, t, m, { salt: 'any' + k, again: k % 2 === 1 });
  g.where += ' any' + k;
  const last = {};
  for (let n = 0; n < 70 && !g.look().finished; n++) {
    const v = g.look(), can = [['the window', () => v.listen()]], more = ['the yellow key', () => v.more.tap()];
    if (v.guessing) { v.options.forEach((o) => { if (o.key !== g.right() || rnd() < 0.15) can.push(['a picture', () => o.pick(), o.key]); }); v.keys.forEach((x) => can.push(['a small key', () => x.hear(), x.key])); if (v.more.on) can.push(more, more, more); }
    if (v.stage.on) can.push(['«Upéi»', () => v.next.tap()]);
    const [what, does, which] = one(can), id = what + which, st = g.c.state;
    let was = '', heard = 0;
    const is = g.tap(() => { was = eye(g.look()); heard = said.length + beeps.length; does(); }, one([60, 200, 500, 900, 1500, 3000]), one([undefined, undefined, 5]));
    if (eye(is) === was && said.length + beeps.length === heard && !(now() - last[id] < 500)) bad(g.where, 'a touch on ' + what + ' has no answer (' + JSON.stringify([st.when, st.given, st.show, g.c.stands(st.show), st.moment]) + ')');
    last[id] = now();
    taps++;
    if (g.c.state.given > g.riddle().lines.length || new Set(g.c.state.down).size !== g.c.state.down.length || g.c.state.down.indexOf(g.riddle().name) >= 0) { bad(g.where, 'gives ' + g.c.state.given + ' clues, and turns down ' + list(g.c.state.down)); break; }
    if (rnd() < 0.2) g.wait(one([300, 2000, 9000]));
  }
  if (cuts.length) bad(g.where, 'cut off: ' + list(cuts));
  const v = g.wait(25000), st = g.c.state;
  if (!v.finished && (st.asked || st.hearing || st.may || g.c.seq || v.wave.on || (st.when === 'ask' && !up(v).length) || st.when === 'open')) bad(g.where, 'is left half done: ' + JSON.stringify([st.when, st.asked, st.hearing, st.may, up(v).length]));
  if (!v.finished && st.when === 'ask') { g.touch(g.right(), 1500); if (g.c.state.when !== 'told') bad(g.where, 'the right picture does not end the riddle'); }
  g.b.close();
});

/* What can bring nothing new hops where it was touched: with nothing to hear the window, and the small key of the clue
   on the card, once its drawing and its Spanish are there, and «Ndaikuaái» once the answer has its ring; and with the
   voice on the window of a stage that has not begun to tell, which it does all the same */
MODES.slice(0, 2).forEach((m) => part('nothing more to give' + m.tag, () => {
  const g = long('L2', m), at = 'nothing more to give' + m.tag, hops = (a) => /^tp-hop/.test(a), r = g.riddle();
  if (!g.on) {
    while (!lastOf(g)) further(g);
    const k = g.c.state.show;
    let v = g.ear();
    if (hops(v.earAnim) || g.c.stands(k) !== 2) bad(at, 'the first touch on the window gives no Spanish, or hops');
    v = g.ear();
    if (!hops(v.earAnim)) bad(at, 'the window does not hop');
    v = g.tap((x) => x.keys[k].hear());
    if (!hops(v.keys[k].anim) || hops(v.earAnim)) bad(at, 'the small key does ' + v.keys[k].anim + ', and the window ' + v.earAnim);
    for (let n = 0; n < 3; n++) { v = g.more(); if (hops(v.more.anim)) bad(at, '«Ndaikuaái» hops though it brings something'); }
    same(at, '«Ndaikuaái» three times rings', rings(v), [r.name]);
    v = g.more();
    if (!hops(v.more.anim)) bad(at, '«Ndaikuaái» does not hop once the answer has its ring');
  }
  /* (the stage of a riddle of two clues stands a second before it tells) */
  g.touch(g.right());
  while (g.riddle().lines.length !== 2) { g.next(); opens(g); g.touch(g.right()); }
  const one = g.ear(460).earAnim, two = g.ear(460).earAnim;
  if (!hops(one) || !hops(two) || one === two) bad(at, 'the window of a stage that has not begun to tell does ' + one + ', and then ' + two);
  g.till(() => g.c.state.said, 400);
  if (!g.c.state.said) bad(at, 'a window touched again and again holds the riddle back');
  g.b.close();
}));

/* ---------- a child who does nothing ---------- */
TRACKS.forEach((t) => MODES.slice(0, 2).forEach((m) => part('nothing touched, ' + t + m.tag, () => {
  let g = start(NIGHT, t, m, { salt: '' });
  const at = 'nothing touched, ' + t + m.tag, moves = (v) => [v.earAnim, v.more.anim, v.options[0].anim].map((a) => (/^tp-nudge/.test(a) ? 1 : 0)).join('');
  /* (8 seconds after the last sound; where there is none, after the riddle came) */
  let from = now(), v = opens(g), r = g.riddle();
  hush();
  if (g.on) from = now();
  v = g.till(() => g.c.state.help === 1, 12000);
  if (now() - from < 7000 || now() - from > 9000) bad(at, 'help comes after ' + (now() - from) + ' ms');
  v = g.wait(200);
  same(at, 'the first help says', said, g.on ? [r.lines[0].key] : []);
  same(at, 'the first help moves window, key and pictures', moves(v), g.on ? '110' : '111');
  holds(g, v, 0, g.on ? 0 : 1, 'helped once');
  v = g.till(() => g.c.state.help === 2, 12000);
  v = g.wait(200);
  same(at, 'the second help says', said, g.on ? [r.lines[0].key, r.lines[0].key] : []);
  same(at, 'the second help moves window, key and pictures', moves(v), '111');
  holds(g, v, 0, g.on ? 1 : 2, 'helped twice');
  if (rings(v).length || g.c.state.when !== 'ask' || g.c.state.given !== 1) bad(at, 'something opens by itself: ' + g.c.state.when + ', ' + g.c.state.given + ' clues, ' + list(rings(v)) + ' ringed');
  const n = said.length;
  v = g.wait(60000);
  if (said.length !== n) bad(at, 'a phone left on a table goes on speaking: ' + list(said.slice(n)));
  g.b.close();
  /* a clue more is a new question; and with nothing left to give but the answer, it has the ring */
  g = long(t, m);
  r = g.riddle();
  while (!lastOf(g)) {
    v = g.till(() => g.c.state.help === 1 && g.c.state.helped === g.c.askId, 12000);
    if (g.c.state.helped !== g.c.askId) bad(at, 'no help comes with clue ' + g.c.state.given);
    v = further(g);
    if (moves(v) !== '000') bad(at, 'a new clue finds something moving: ' + moves(v));
  }
  for (let n = 0; n < 3; n++) { g.ear(); still(g); }
  g.till((x) => rings(x).length, 20000);
  same(at, 'with all the clues, drawn and in Spanish, help rings', rings(g.look()), [r.name]);
  /* and on the stage the name comes again, and «Upéi» moves */
  g.touch(g.right()); g.till(() => g.c.state.named && !g.c.seq);
  hush();
  v = g.till((x) => x.next.anim !== 'none', 12000);
  v = g.wait(200);
  if (!/^tp-nudge/.test(v.next.anim) || said.join() !== (g.on ? r.word.key : '')) bad(at, 'on the stage «Upéi» does ' + v.next.anim + ', and it says ' + list(said));
  if (cuts.length) bad(at, 'cuts off ' + list(cuts));
  g.b.close();
})));

/* ---------- the voice late, taken away, for a screen reader ---------- */
part('the voice late, taken away, or beside a screen reader', () => {
  /* its file on the way: the first words wait for it, and then go their way */
  const g = start(NIGHT, 'L2', PLAIN, { late: true }), r = g.riddle();
  g.wait(5000);
  if (said.length || up(g.look()).length) bad('the voice late', 'says ' + list(said) + ', with ' + up(g.look()).length + ' pictures up, before it is there');
  comes(); still(g); g.till((v) => up(v).length);
  same('the voice late', 'said once it is there', said, [L.open.key, r.lines[0].key]);
  g.b.close();
  /* and where it does not come, the riddle does, written */
  const h = start(NIGHT, 'L2', PLAIN, { late: true }), v = h.till((x) => up(x).length, 40000);
  if (up(v).length !== 6 || card(v) !== C.norm(h.riddle().lines[0].gn)) bad('the voice that never comes', 'leaves «' + card(v) + '» with ' + up(v).length + ' pictures up');
  h.touch(h.right()); h.wait(30000);
  if (!h.c.state.named) bad('the voice that never comes', 'a riddle found is not told to its end');
  h.b.close();
  /* its file fails while a riddle is open, and comes after all (the app has the screen drawn again each time): the clue
     has its drawing at once, the next one is written and waits for nobody, no word asks to listen; then it is heard */
  const { has, lost } = S, f = start(NIGHT, 'L2', PLAIN), at = 'the voice that fails in the middle of a riddle';
  opens(f); f.touch(f.right()); f.wait(700); f.next(); opens(f); hush();
  S.has = (k) => /^u:/.test(k) && has(k); S.lost = () => true; f.on = false; f.way = 'read'; f.c.setState({});
  holds(f, f.look(), 0, 1, at);
  if (f.look().wave.mute !== 1) bad(at, 'the speaker is not crossed out');
  f.more(); f.wait(100);
  holds(f, f.look(), 1, 1, at + ', at the next clue');
  tells(f, f.look(), 1); f.wait(5000);
  if (f.look().more.off !== 'false' || said.some((k) => /^w:/.test(k))) bad(at, 'the next clue waits for a voice, or says ' + list(said));
  S.has = has; S.lost = lost; f.on = true; f.way = 'ear'; f.c.setState({}); hush();
  f.ear(); still(f);
  same(at, 'said once its file is there after all', said, [f.riddle().lines[1].key]);
  f.touch(f.right()); f.till(() => f.c.state.named && !f.c.seq);
  same(at, 'and at the end of the riddle', said.slice(1), spoken(f.riddle()).concat([f.riddle().word.key]));
  f.b.close();
  /* the page put aside while the first words are said: nothing is lost, and nothing speaks to nobody */
  const p = start(NIGHT, 'L2', PLAIN);
  p.wait(700); page.put('hidden'); p.wait(3000);
  const n = said.length;
  if (n !== 1 || up(p.look()).length !== 6 || card(p.look()) !== C.norm(p.riddle().lines[0].gn)) bad('the page put aside', 'says ' + list(said) + ', and leaves «' + card(p.look()) + '» with ' + up(p.look()).length + ' pictures up');
  page.put('visible'); p.wait(3000); p.ear();
  if (said[said.length - 1] !== p.riddle().lines[0].key) bad('the page put aside', 'the window says ' + list(said.slice(n)));
  p.b.close();
  /* whoever goes on with a screen reader hears the clue after what the reader has to say of the tap */
  const q = start(NIGHT, 'L2', PLAIN);
  opens(q); q.touch(q.right()); q.wait(700); hush();
  const w = q.look(); reader(900); w.next.tap(); const t0 = now(); q.till(() => said.length);
  if (now() - t0 < 1500) bad('a screen reader', 'has the next riddle over its own words, after ' + (now() - t0) + ' ms');
  q.b.close();
});

/* ---------- Back, the focus, and what is left behind ---------- */
part('Back, the focus, and what is left behind', () => {
  const g = start(NIGHT, 'L2', PLAIN);
  opens(g); g.c.props.act.leave();
  same('Back in the middle', 'ends', ended, ['go Tonight']);
  ended.length = 0;
  follow('the cross', g.look().close);
  same('the cross in the middle', 'ends', ended, ['go Tonight']);
  ended.length = 0;
  let focused = 0;
  g.look().doneRef({ focus: () => { focused++; } });
  for (let i = 0; i < 5; i++) {
    if (i) opens(g);
    g.touch(g.right()); g.wait(700);
    if (i === 4) { g.c.props.act.leave(); same('Back once the last riddle is solved', 'ends', ended, ['riddle']); ended.length = 0; }
    g.next();
  }
  const v = g.look();
  if (!v.finished || focused !== 1) bad('the end card', '«Jaha!» takes the focus ' + focused + ' times');
  g.c.props.act.leave();
  same('Back at the end', 'ends', ended, ['riddle']);
  const n = said.length;
  g.b.close(); run(60000);
  if (said.length !== n) bad('a board left behind', 'still says ' + list(said.slice(n)));
  /* Whoever goes while a riddle is told, by Back on the last stage or by «Jaha!» at the end, hears no more of it on the
     next screen; what he says as the end card comes goes on there */
  ['a clue', 'the last stage', 'the end', 'the star'].forEach((where) => {
    lasts('real');
    const e = start(NIGHT, 'L2', PLAIN), at = where + ' left while something is said';
    if (where === 'a clue') e.till(() => e.c.state.when === 'ask');
    else {
      for (let i = 0; i < 5; i++) { e.till((x) => up(x).length); e.touch(e.right()); if (i < 4) { e.wait(700); e.next(); } }
      if (where !== 'the last stage') { e.wait(700); e.next(); }
      if (where === 'the end') { e.wait(4000); e.tap((x) => x.home.list[1].tell()); }
      hush();
      if (where === 'the last stage' || where === 'the end') e.till(() => said.length);
    }
    e.wait(300);
    if (!sounding()) bad('the test', 'nothing is said at ' + where);
    e.tap((x) => { if (where === 'the end' || where === 'the star') follow(at, x.done); else e.c.props.act.leave(); }, 0);
    /* (the phone's Back is no longer this board's; where the next screen has taken it already, it keeps it) */
    const act = e.c.props.act, next = where === 'the star' ? () => {} : null;
    if (next) act.leave = next;
    e.b.close();
    if (act.leave !== next) bad(at, next ? 'takes the phone\'s Back from the next screen' : 'keeps the phone\'s Back');
    if (sounding() !== (where === 'the star')) bad(at, where === 'the star' ? 'cuts him off' : 'goes on speaking on the next screen');
    const m = said.length;
    run(60000);
    if (said.length !== m) bad(at, 'says ' + list(said.slice(m)) + ' later');
    lasts();
  });
});

/* ---------- beside an older engine, with drawings missing, and on its own ---------- */
part('an older engine, no drawings, no app', () => {
  const plan = C.riddlePlan, lines = C.LINES;
  [['the plan of the riddles', () => { C.riddlePlan = undefined; }], ['the fixed lines', () => { C.LINES = undefined; }], ['the riddles\' own lines', () => { C.LINES = { who: lines.who }; }]].forEach(([what, take]) => {
    take();
    try { const b = open('Riddle', NIGHT, 'L2', { game: 'riddle' }), v = b.draw(); run(5000); if (!v.finished || v.options.length || b.draw().home.on || said.some((k) => /^w:/.test(k))) bad('an engine without ' + what, 'is asked something'); b.close(); } catch (e) { bad('an engine without ' + what, 'breaks the board: ' + e.message); }
    C.riddlePlan = plan; C.LINES = lines;
  });
  const g = start(NIGHT, 'L2', PLAIN);
  g.asks[0].name = 'nothing drawn'; g.asks[0].cards.find((c) => !c.out).name = 'nothing drawn';
  g.wait(3000); g.ear(); still(g); g.ear(); still(g);
  if (face(g.look()) !== 'two eyes') bad('an answer without drawings', 'has ' + face(g.look()) + ' in the window');
  g.touch('nothing drawn');
  if (!g.look().stage.plain || !g.look().stage.pic.has) bad('an answer without drawings', 'stands on the stage with nothing');
  g.b.close();
  const b = open('Riddle', NIGHT, 'L2', { alone: true });
  run(60000);
  const v = b.draw(), r = b.c.riddle();
  if (said.length || !v.guessing || up(v).length !== 6 || card(v) !== C.norm(r.lines[0].gn) || !v.more.on || v.announce) bad('the board on its own', 'says ' + list(said) + ', and shows «' + card(v) + '» with ' + up(v).length + ' pictures up');
  b.close();
});

/* ---------- won without listening? ----------
   A child who hears nothing touches one picture by a habit, on every riddle: how often it is the right one, over a
   play, and at each place of the first evening after the first (where nothing was seen yet, one in six is right) */
const HABITS = {
  'one seen before that was not right yet': (cards, seen, was) => cards.filter((k) => seen[k] && !was[k]),
  'the one seen most': (cards, seen, was) => { const left = cards.filter((k) => !was[k]), most = Math.max(...left.map((k) => seen[k] || 0)); return left.filter((k) => (seen[k] || 0) === most); },
  'one never seen': (cards, seen) => cards.filter((k) => !seen[k]),
  'an answer of the night': (cards, seen, was, all) => cards.filter((k) => all.indexOf(k) >= 0 && !was[k]),
  'an answer of the night seen before': (cards, seen, was, all) => cards.filter((k) => all.indexOf(k) >= 0 && !was[k] && seen[k]),
  'an animal': (cards) => cards.filter((k) => ALIVE.indexOf(k) >= 0),
  'no animal': (cards) => cards.filter((k) => ALIVE.indexOf(k) < 0)
};
[0, 1, 2, 3, 4, 5].forEach((i) => { HABITS['place ' + (i + 1)] = (cards) => [cards[i]]; });
let best = ['', 0], bestAt = ['', 0];
nights.forEach((s) => ['L2', 'L1'].forEach((t) => [false, true].forEach((again) => {
  const over = {}, places = {}, N = 300, all = C.riddlesOf(s).map((r) => r.name);
  for (let k = 0; k < N; k++) {
    const b = open('Riddle', s, t, { game: 'riddle', salt: 'guess' + k, done: { [s.id]: again ? { meet: 1, riddle: 1 } : { meet: 1 } } }), seen = {}, was = {};
    b.c.plan().asks.forEach((r, i) => {
      b.c.setState({ q: i, when: 'ask', up: true, given: 1 });
      const cards = b.c.renderVals().options.map((o) => o.key);
      Object.keys(HABITS).forEach((h) => {
        const some = HABITS[h](cards, seen, was, all), of = some.length ? some : cards, p = of.indexOf(r.name) >= 0 ? 1 / of.length : 0;
        over[h] = (over[h] || 0) + p / N / 5;
        places[h] = places[h] || [0, 0, 0, 0, 0];
        places[h][i] += p / N;
      });
      cards.forEach((x) => { seen[x] = (seen[x] || 0) + 1; });
      was[r.name] = 1;
    });
    b.close();
  }
  Object.keys(HABITS).forEach((h) => {
    const at = s.id + ' ' + t + (again ? ', later plays' : ', the first evening') + ', by the habit «' + h + '»', pct = (x) => Math.round(100 * x) + ' %';
    if (over[h] > 0.36) bad(at, 'a play is right at the first touch in ' + pct(over[h]));
    if (over[h] > best[1]) best = [at, over[h]];
    places[h].forEach((p, i) => { if (i && !again) { if (p > 0.5001) bad(at, 'riddle ' + (i + 1) + ' is right in ' + pct(p)); if (p > bestAt[1]) bestAt = [at + ', riddle ' + (i + 1), p]; } });
  });
})));
console.log('guessed at the first touch, at best ' + (100 * best[1]).toFixed(1) + ' % of a play (' + best[0] + '), and ' + (100 * bestAt[1]).toFixed(1) + ' % at one place (' + bestAt[0] + ')');

console.log(plays + ' plays, ' + found + ' riddles found on ' + TRACKS.length + ' tracks, and ' + taps + ' taps anywhere');
console.log(problems.length ? 'PROBLEMS (' + problems.length + '):\n  ' + problems.slice(0, 40).join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

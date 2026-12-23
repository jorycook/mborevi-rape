/* The tales («Mombe'u», 3.º grado's unit 2, and any unit that brings one): the lessons' rules, and their three games
   played as the boards deal them, on every track, over many plays (salts), on a sound that plays every clip 600 ms to
   its end; with the voice off (the clips are there, the speaker is crossed out); and with no clip at all.
   - The lessons: a tale's pages have each a scene that Scene draws; its guess comes after one of them, never the last,
     between two pictures, one of them what happens; its four questions (who, where, when, what) name the page that
     tells them, and their three pictures are distinct and never look alike; every story a child can make has its line
     for each hero in each place, and its heroes, places, hours and things are drawn by Make.
   - «Mombe'u» (a mode of Story): each page says itself once it is open and is heard to its end before the next one
     comes, however quick the taps (a page read before, or on another night, turns at once); at the guess «Upéi» waits
     for a picture, asking again; the picture's words are said, then what Mborevi'i answers; the choice can be changed;
     the end card says whether it went so, never that it was wrong.
   - «Mávapa, moõpa, araka'épa?» (Map): the night's tale and then the unit's earlier one, a window filled by each
     answer, in their order; a miss opens the page that tells it, and it is read; two misses ring the right card
     alone; the whole answer is written and said once found; looking at the page before answering is no miss, and a
     double tap one.
   - «Ejapo peteĩ mombe'u» (Make): every story of the four choices (144) is told in the words tp-grades.js has for it,
     each line said, in its order; a choice can be changed; then the child tells it, with the words put away and the
     pictures of what was chosen as clues; nobody in the picture stands on another, or out of it; the star is won once,
     and another story keeps it.
   - The order game deals a tale's pages as it does a story's (tests/test-ear.js plays it by ear).
   Usage: node tests/test-tales.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const { C, open, pass, run, hand, hush, said, ended, load, E, TRACKS } = require('./child.js');
const DRAWN = load('Scene', '{ SCENES, PLACES, TIMES }');
const TABLES = load('Make', '{ HEROES, THINGS, PLACES, HOURS }');
const problems = [];
const bad = (where, what) => { if (problems.length < 200) problems.push(where + ': ' + what); };
const W = (gn) => 'w:' + C.fold(gn);
const list = (xs) => xs.join(', ') || 'nothing';
const PLAYS = 12;
const MODES = [{ voice: true, clips: true, tag: '' }, { voice: false, clips: true, tag: ', voice off' }, { voice: true, clips: false, tag: ', no clips' }];

/* ---------- the lessons ---------- */
const nights = C.ORDER().flatMap((g) => C.sessions(g)).filter((s) => s.kind === 'night' && s.ready);
const tales = nights.filter((s) => C.taleOf(s)), makes = nights.filter((s) => C.makeOf(s)), maps = nights.filter((s) => TRACKS.some((t) => C.gamesFor(s, t).indexOf('wh') >= 0));
if (tales.length < 2 || !makes.length || !maps.length) { console.log('PROBLEMS:\n  the tales of 3.º grado\'s unit 2 are not written: ' + tales.length + ' tales, ' + makes.length + ' stories to make, ' + maps.length + ' maps'); process.exit(1); }
const alike = (a, b) => a === b || C.LOOKALIKE.some((g) => g.indexOf(a) >= 0 && g.indexOf(b) >= 0);
const distinct = (where, cards) => {
  cards.forEach((o, i) => {
    if (!window.__tpPics[o.picKey]) bad(where, 'the card «' + o.gn + '» has no picture (' + o.picKey + ')');
    if (!o.gn || !o.es) bad(where, 'a card without its words: ' + JSON.stringify([o.gn, o.es]));
    cards.slice(0, i).forEach((x) => { if (alike(x.picKey, o.picKey) || C.fold(x.gn) === C.fold(o.gn)) bad(where, 'the cards «' + x.gn + '» and «' + o.gn + '» look alike'); });
  });
};
const ids = {};
tales.forEach((s) => {
  const t = C.taleOf(s), where = 'the tale of ' + s.id;
  if (ids[t.id]) bad(where, 'has the id of ' + ids[t.id] + '\'s: their clips would be one another\'s');
  ids[t.id] = s.id;
  if ((window.__tpStories || {})[t.id]) bad(where, 'has the id of a story of the sky');
  if (t.pages.length < 5 || t.pages.length > 8) bad(where, 'has ' + t.pages.length + ' pages');
  t.pages.forEach((p, i) => {
    if (!DRAWN.SCENES[p.scene]) bad(where + ' page ' + (i + 1), 'Scene does not draw «' + p.scene + '»');
    if (!p.gn || !p.es) bad(where + ' page ' + (i + 1), 'has no words');
  });
  if (!t.credit) bad(where, 'does not say where it comes from');
  const g = t.guess;
  if (!g || !(g.after > 0 && g.after < t.pages.length) || g.options.length !== 2 || g.options.filter((o) => o.was).length !== 1 || !g.see.gn) bad(where, 'its guess: ' + JSON.stringify(g && { after: g.after, options: g.options.map((o) => [o.gn, o.was]) }));
  else distinct(where + '\'s guess', g.options);
  if (t.asks.map((a) => a.wh).sort().join() !== 'what,when,where,who') bad(where, 'asks ' + list(t.asks.map((a) => a.wh)));
  t.asks.forEach((a) => {
    if (!(a.page >= 1 && a.page <= t.pages.length)) bad(where, '«' + a.gn + '» is told by page ' + a.page);
    if (a.foils.length !== 2 || !a.said.gn || !a.said.es) bad(where, '«' + a.gn + '»: ' + a.foils.length + ' other cards, its answer «' + a.said.gn + '»');
    distinct(where + ' «' + a.gn + '»', [a.right].concat(a.foils));
  });
});
/* the animals that went to see the jaguar are in its cave too, by the tale's own end («Ndaipóri osẽva!»): none of them
   is a wrong answer to who is in there */
{
  const t = tales.map((s) => C.taleOf(s)).find((x) => x.id === 'itakua');
  /* those on stage on that page but the jaguar himself, whatever they are doing there («guasu-walk» is «guasu») */
  const went = DRAWN.SCENES['cave:2'].cast.slice(1).filter((x) => x.o !== 0 && x.x > 0).map((x) => x.pic.split(/[-~]/)[0]);
  const a = t && t.asks.find((x) => x.wh === 'who');
  if (!a || went.length !== 3) bad('the jaguar\'s tale', 'who is in the cave, or who went to see him: not found (' + list(went) + ')');
  else a.foils.forEach((x) => { if (went.includes(x.picKey)) bad('the jaguar\'s tale', '«' + x.gn + '» is a wrong answer to «' + a.gn + '», and it went in'); });
}
makes.forEach((s) => {
  const m = C.makeOf(s), where = 'the story to make of ' + s.id;
  [['who', TABLES.HEROES], ['where', TABLES.PLACES], ['when', TABLES.HOURS]].forEach(([k, table]) => m[k].forEach((o) => { if (!(o.id in table)) bad(where, 'Make does not draw «' + o.id + '»'); }));
  m.what.forEach((o) => { if (!(o.picKey in TABLES.THINGS)) bad(where, 'Make does not know how big «' + o.picKey + '» is'); });
  C.MAKE.forEach((k) => { distinct(where + ', ' + k, m[k]); if (!m.ask[k].gn) bad(where, 'does not ask ' + k); });
  if (Object.keys(m.go).length !== m.who.length * m.where.length) bad(where, Object.keys(m.go).length + ' lines for ' + m.who.length + ' heroes in ' + m.where.length + ' places');
  /* a card says its words as the question asks them and as the tale then tells them: «Moõpa oho?», «ysyrýpe» */
  const tells = (o, line, es) => { if ((' ' + C.fold(line.gn) + ' ').indexOf(' ' + C.fold(o.gn) + ' ') < 0 || (es && line.es.toLowerCase().indexOf(o.es.toLowerCase()) < 0)) bad(where, 'the card «' + o.gn + ' · ' + o.es + '» is told as «' + line.gn + ' · ' + line.es + '»'); };
  m.when.forEach((o) => tells(o, o.line));
  m.what.forEach((o) => tells(o, o.line, true));
  m.who.forEach((h) => m.where.forEach((p) => { const line = m.go[h.id + '.' + p.id]; if (line) { tells(h, line, true); tells(p, line, true); } }));
});
/* the windows of the map, and of the story, carry the unit's own four question words */
maps.concat(makes).forEach((s) => C.MAKE.forEach((k) => { const w = C.whOf(s, k); if (!w.gn || !w.es || !w.pic.has) bad(s.id, 'its window for «' + k + '» has no word or picture: ' + JSON.stringify([w.gn, w.es])); }));

/* ---------- the tale, page by page ---------- */
let pagesSaid = 0, guessed = 0, quick = 0;
tales.forEach((s) => TRACKS.forEach((track) => MODES.forEach((mode) => Array.from({ length: mode.tag ? 2 : PLAYS }, (_, k) => k).forEach((k) => {
  if (C.gamesFor(s, track).indexOf('tale') < 0) { bad(s.id + ' ' + track, 'does not play its tale'); return; }
  const where = 'the tale of ' + s.id + ' ' + track + mode.tag + ' play ' + (k + 1);
  const t = C.taleOf(s), b = open('Story', s, track, { game: 'tale', voice: mode.voice, clips: mode.clips, salt: k ? 'play' + k : '' });
  const heard = mode.voice && mode.clips;
  let v = b.draw(), turns = 0;
  const seen = [];
  let quickly = false;
  while (!v.finished && turns++ < 30) {
    if (!quickly) { hush(); v = pass(b, 1500); }
    quickly = false;
    if (!v.told || v.title.gn !== t.gn) bad(where, 'its title is «' + v.title.gn + '»');
    if (v.guessing) {
      if (seen.length !== t.guess.after) bad(where, 'the guess comes after page ' + seen.length + ', not ' + t.guess.after);
      if (heard && said.join() !== t.guess.key) bad(where, 'the guess opens saying ' + list(said));
      if (v.guess.gn !== t.guess.gn || v.guess.es !== t.guess.es || v.guesses.length !== 2 || v.guessed || v.waits !== 'true') bad(where, 'the guess is drawn as ' + JSON.stringify([v.guess, v.guesses.length, v.guessed, v.waits]));
      /* «Upéi» before a picture is chosen: the question again, and the same page */
      hush(); hand(1000); v.forward(E); v = pass(b, 900);
      if (!v.guessing || (heard && said.join() !== t.guess.key)) bad(where, '«Upéi» before guessing: ' + (v.guessing ? 'says ' + list(said) : 'turns the page'));
      /* one picture, then the other: each said, with what Mborevi'i answers; the last one counts */
      [k % 2, 1 - (k % 2)].forEach((i) => {
        hush(); hand(1000);
        const o = t.guess.options.find((x) => x.gn === v.guesses[i].gn);
        v.guesses[i].pick(); v = pass(b, 2500);
        if (heard && said.join() !== [W(o.gn), W(t.guess.see.gn)].join()) bad(where, 'guessing «' + o.gn + '» says ' + list(said));
        if (v.guesses.map((x) => x.on).join() !== [0, 1].map((x) => (x === i ? 'true' : 'false')).join() || !v.guessed || v.waits !== 'false') bad(where, 'guessing «' + o.gn + '» marks ' + v.guesses.map((x) => x.on).join());
      });
      guessed++;
    } else {
      const p = t.pages[seen.length] || {};
      if (heard && said.join() !== p.key) bad(where, 'page ' + (seen.length + 1) + ' opens saying ' + list(said));
      if (v.page.gn !== p.gn || v.page.es !== p.es || v.show !== p.scene) bad(where, 'page ' + (seen.length + 1) + ' is «' + v.page.gn + '» with ' + v.show);
      if (!!v.wave.mute !== !heard) bad(where, 'page ' + (seen.length + 1) + ': its speaker is ' + (v.wave.mute ? '' : 'not ') + 'crossed out');
      seen.push(v.page.gn); pagesSaid++;
      if (v.waits !== 'false') bad(where, 'page ' + seen.length + ' has been read, and «Upéi» still waits');
    }
    hand(1000); v.forward(E); v = b.draw();
    /* the second tap of a double tap turns no page */
    const at = v.dotsAria; hand(100); v.forward(E); v = b.draw();
    if (v.dotsAria !== at && !v.finished) bad(where, 'a double tap turns two pages');
    /* a page is read to its end before the next one comes, however quick the taps: one that comes before it has begun
       begins it at once, and one while it is read does nothing; a page that cannot play waits for nobody, nor does one
       read before, nor any on another night */
    if (!v.finished && !v.guessing && (seen.length + k) % 2) {
      if (v.waits !== (heard ? 'true' : 'false')) bad(where, 'page ' + (seen.length + 1) + ' opens with «Upéi» ' + (v.waits === 'true' ? 'waiting' : 'ready'));
      if (heard) {
        hush(); hand(500); v.forward(E); v = pass(b, 300);
        if (v.dotsAria !== at || said.join() !== (t.pages[seen.length] || {}).key) bad(where, 'a tap before page ' + (seen.length + 1) + ' has begun ' + (v.dotsAria !== at ? 'turns it' : 'says ' + list(said)));
        hand(500); v.forward(E); v = b.draw();
        if (v.dotsAria !== at || said.length !== 1) bad(where, 'a tap while page ' + (seen.length + 1) + ' is read ' + (v.dotsAria !== at ? 'turns it' : 'says ' + list(said)));
        v = pass(b, 1200); quick++;
        if (v.waits !== 'false') bad(where, 'page ' + (seen.length + 1) + ' has been read, and «Upéi» still waits');
        /* back to the page before, and on again: that one was read */
        if (seen.length > 1 && !v.guessing) {
          hand(1000); v.prev(); v = b.draw();
          if (v.dotsAria === at || v.waits === 'true' && !v.guessing) bad(where, 'the page before page ' + (seen.length + 1) + (v.dotsAria === at ? ' does not come back' : ' waits again'));
          hand(1000); v.forward(E); v = b.draw();
          if (v.dotsAria !== at || v.waits !== 'false') bad(where, 'page ' + (seen.length + 1) + ', read before, ' + (v.dotsAria !== at ? 'does not come back' : 'waits again'));
        }
        hush(); said.push(t.pages[seen.length].key);
        quickly = true;
      }
    }
  }
  if (seen.length !== t.pages.length) bad(where, seen.length + ' pages of ' + t.pages.length + ' were shown');
  const was = t.guess.options.find((x) => x.was).gn === (v.guesses.find((x) => x.on === 'true') || {}).gn;
  if (!v.guessOn || /mal|error|equivoc/i.test(v.guessLine) || was !== /^¡Pasó lo que vos pensabas!$/.test(v.guessLine)) bad(where, 'its end says «' + v.guessLine + '», and the guess was ' + (was ? 'what happens' : 'not'));
  if (ended.length) bad(where, 'ended before its card: ' + list(ended));
  hand(1000); v.done(E);
  if (ended.join() !== 'tale') bad(where, 'its star goes to ' + list(ended));
  b.close();
}))));

/* a tale heard on another night: no page waits */
tales.forEach((s) => {
  const b = open('Story', s, 'L2', { game: 'tale', voice: true, clips: true, done: { [s.id]: { meet: 1, tale: 1 } } });
  let v = b.draw();
  for (let i = 0; i < 3; i++) { if (v.waits !== 'false') bad('the tale of ' + s.id + ', heard before', 'its page ' + (i + 1) + ' waits'); hand(1000); v.forward(E); v = b.draw(); }
  if (!v.guessing && !/ 4 de /.test(v.dotsAria)) bad('the tale of ' + s.id + ', heard before', 'three quick taps bring ' + v.dotsAria);
  b.close();
});

/* ---------- the map: who, where, when, what ---------- */
let asked = 0;
const PICKS = [[], [0], [0, 1], [1], [1, 0]]; /* the other cards tapped before the right one, by their place among them */
maps.forEach((s) => TRACKS.forEach((track) => MODES.forEach((mode) => Array.from({ length: mode.tag ? 2 : PLAYS }, (_, k) => k).forEach((k) => {
  const where = 'the map of ' + s.id + ' ' + track + mode.tag + ' play ' + (k + 1), heard = mode.voice && mode.clips;
  const told = C.talesOf(s), b = open('Map', s, track, { game: 'wh', voice: mode.voice, clips: mode.clips, salt: k ? 'play' + k : '' });
  if (told.length < 2 || told[0].id !== C.taleOf(s).id) bad(where, 'asks about ' + list(told.map((t) => t.id)));
  let v = b.draw(), first = 0;
  told.forEach((t, ti) => C.MAKE.length && ['who', 'where', 'when', 'what'].forEach((wh, q) => {
    const a = t.asks.find((x) => x.wh === wh), at = where + ' «' + a.gn + '»';
    if (!ti && !q) hush();
    v = pass(b, 1200);
    asked++;
    if (v.tale.gn !== t.gn || v.ask.gn !== a.gn || v.ask.es !== a.es) { bad(at, 'asks «' + v.ask.gn + '» of «' + v.tale.gn + '»'); return; }
    if (heard && said.join() !== a.key) bad(at, 'comes saying ' + list(said));
    if (!!v.wave.mute !== !heard) bad(at, 'its speaker is ' + (v.wave.mute ? '' : 'not ') + 'crossed out');
    if (v.windows.map((w) => (w.now ? 'now' : w.bg === '#B8F0E0' ? 'full' : 'open')).join() !== [0, 1, 2, 3].map((i) => (i < q ? 'full' : i === q ? 'now' : 'open')).join()) bad(at, 'its windows are ' + v.windows.map((w) => (w.now ? 'now' : w.bg)).join());
    const names = v.options.map((o) => o.key).sort().join();
    if (names !== [a.right].concat(a.foils).map((o) => o.picKey).sort().join()) bad(at, 'its cards are ' + names);
    const right = v.options.findIndex((o) => o.key === a.right.picKey), others = [0, 1, 2].filter((i) => i !== right);
    /* a look at the page first, in some rounds: it opens and is read, and is no miss */
    if ((q + k) % 3 === 0) {
      hush(); hand(1000); v.look(); v = pass(b, 1000);
      if (!v.page.open || v.page.gn !== t.pages[a.page - 1].gn || v.page.scene !== t.pages[a.page - 1].scene || (heard && said.join() !== t.pages[a.page - 1].key)) bad(at, 'its page opens as «' + v.page.gn + '», saying ' + list(said));
      if (v.options.some((o) => o.off === 'true')) bad(at, 'a look at its page counts as a try');
    }
    /* in the second play every question is missed */
    const some = k === 1 ? PICKS.slice(1) : PICKS, misses = some[(q + ti + k) % some.length];
    misses.forEach((m, i) => {
      hush(); hand(1000);
      v.options[others[m]].pick(); v = b.draw(); hand(60); v.options[others[m]].pick(); v = pass(b, 2400);
      if (v.options.filter((o) => o.bg === '#FFB98A').length !== i + 1 || v.ask.gn !== a.gn) bad(at, 'after ' + (i + 1) + ' misses ' + v.options.filter((o) => o.bg === '#FFB98A').length + ' cards are marked');
      if (!v.page.open || (heard && said.join() !== ['u:' + C.fold(C.VOICE.again), t.pages[a.page - 1].key].join())) bad(at, 'a miss ' + (v.page.open ? 'says ' + list(said) : 'opens no page'));
      const ring = v.options.map((o, j) => (o.hint ? j : -1)).filter((j) => j >= 0).join();
      if (ring !== (i ? String(right) : '')) bad(at, 'after ' + (i + 1) + ' misses the ring is on «' + ring + '»');
    });
    if (!misses.length) first++;
    hush(); hand(1000); v.options[right].pick(); v = b.draw();
    if (v.ask.gn !== a.said.gn || v.ask.es !== a.said.es || !v.windows[q] || v.windows[q].bg !== '#B8F0E0') bad(at, 'found, it is written as «' + v.ask.gn + '»');
    if (heard && said.join() !== a.said.key) bad(at, 'found, it says ' + list(said));
    v.options[others[0]].pick();
    hush();
    /* on to the next question: the answer said to its end, and at the end of a map a word of praise */
    for (let w = 0; w < 60 && !v.finished && v.ask.gn === a.said.gn; w++) { run(100); v = b.draw(); }
    if (q === 3 && ti + 1 < told.length && heard && said.join() !== 'u:' + C.fold(C.VOICE.good)) bad(at, 'its map filled, he says ' + list(said));
    hush();
  }));
  if (!v.finished) bad(where, 'is not over after its questions');
  if (v.scoreLine !== '¡Muy bien! ' + (first ? first + ' de ' + told.length * 4 + ' a la primera.' : 'Te salieron las ' + told.length * 4 + '.')) bad(where, 'says «' + v.scoreLine + '», and ' + first + ' were right at the first try');
  hand(1000); v.done(E);
  if (ended.join() !== 'wh') bad(where, 'its star goes to ' + list(ended));
  b.close();
}))));

/* ---------- a story of the child's own: every one of them ---------- */
let made = 0;
/* who is in the picture, where (their feet) and how wide: nobody out of it, nor on another */
const crowd = (at, stage) => {
  const who = stage.cast.filter((x) => x.o !== 0 && x.pic !== 'óga').concat(stage.tapir ? [{ pic: 'mborevi', x: stage.tapir.x, w: stage.tapir.size * 0.86 }] : []);
  who.forEach((x, i) => {
    if (x.x - x.w / 2 < -2 || x.x + x.w / 2 > 354) bad(at, x.pic + ' stands out of the picture, at ' + x.x);
    who.slice(0, i).forEach((y) => { const over = Math.min(x.x + x.w / 2, y.x + y.w / 2) - Math.max(x.x - x.w / 2, y.x - y.w / 2); if (over > Math.min(x.w, y.w) * 0.6) bad(at, x.pic + ' stands on ' + y.pic + ' (' + Math.round(over) + ' px)'); });
  });
  if (!DRAWN.PLACES[stage.at] || !DRAWN.TIMES[stage.when]) bad(at, 'Scene draws no ' + stage.at + ' at ' + stage.when);
};
makes.forEach((s) => {
  const m = C.makeOf(s);
  const picks = m.when.flatMap((w) => m.who.flatMap((h) => m.where.flatMap((p) => m.what.map((x) => ({ when: w.id, who: h.id, where: p.id, what: x.id })))));
  if (picks.length !== 144) bad(s.id, 'there are ' + picks.length + ' stories to make, not 144');
  picks.forEach((pick, n) => MODES.filter((x, i) => !i || n % 12 === i).forEach((mode) => {
    const track = TRACKS[n % 3], where = 'the story ' + Object.values(pick).join(' ') + ' of ' + s.id + ' ' + track + mode.tag, heard = mode.voice && mode.clips;
    if (C.gamesFor(s, track).indexOf('make') < 0) { bad(s.id + ' ' + track, 'does not play its story'); return; }
    const b = open('Make', s, track, { game: 'make', voice: mode.voice, clips: mode.clips, salt: n ? 'play' + n : '' });
    let v = b.draw();
    made++;
    if (!v.blank || v.staged) bad(where, 'opens with a picture already');
    const tap = (k, id) => { const o = m[k].find((x) => x.id === id); hand(1000); hush(); v.options.find((x) => x.gn === o.gn).pick(); v = b.draw(); crowd(where + ' choosing ' + id, v.stage); return o; };
    C.MAKE.forEach((k, i) => {
      if (!i) hush();
      v = pass(b, 1300);
      if (heard && said.join() !== m.ask[k].key) bad(where, 'asks ' + k + ' saying ' + list(said));
      if (v.ask.gn !== m.ask[k].gn || v.options.length !== m[k].length || !v.parts[i].now) bad(where, 'asks ' + k + ' as «' + v.ask.gn + '», with ' + v.options.length + ' pictures');
      if (!!v.wave.mute !== !heard) bad(where, 'the speaker of its questions is ' + (v.wave.mute ? '' : 'not ') + 'crossed out');
      const o = tap(k, pick[k]);
      v = pass(b, 700);
      if (heard && said[0] !== W(o.gn)) bad(where, 'choosing «' + o.gn + '» says ' + list(said));
      if (v.making && v.parts[i].bg !== '#B8F0E0') bad(where, 'the window of ' + k + ' is not filled');
      /* in some stories the third question is left to change the second choice, and back */
      if (n % 5 === 0 && i === 1) {
        v = pass(b, 1500); hand(1000); v.parts[1].go(); v = b.draw();
        if (!v.parts[1].now || v.ask.gn !== m.ask.who.gn) bad(where, 'a tap on who does not ask it again');
        tap('who', m.who.find((x) => x.id !== pick.who).id); v = pass(b, 2500);
        if (!v.parts[2].now) bad(where, 'after changing who, where is not asked');
        hand(1000); v.parts[1].go(); v = b.draw(); tap('who', pick.who);
      }
      hush();
      for (let w = 0; w < 60 && v.making && v.parts[i].now; w++) { run(100); v = b.draw(); }
      if (i < 3 && !v.parts[i + 1].now) bad(where, 'after ' + k + ' comes no ' + C.MAKE[i + 1]);
    });
    /* told */
    const want = C.madeTale(m, pick), of = (k) => m[k].find((x) => x.id === pick[k]);
    const words = [[of('when').line.gn, m.go[pick.who + '.' + pick.where].gn], [of('what').line.gn], [m.end.gn], [m.fin.gn]];
    if (!v.telling || !v.written || want.map((p) => p.lines.map((x) => x.gn).join('|')).join('/') !== words.map((x) => x.join('|')).join('/')) bad(where, 'is told as ' + want.map((p) => p.lines.map((x) => x.gn).join(' ')).join(' / '));
    want.forEach((p, i) => {
      if (i) hush();
      v = pass(b, 2600);
      if (!v.written || v.page.gn !== words[i].join(' ') || (heard && said.join() !== p.lines.map((x) => W(x.gn)).join())) bad(where, 'page ' + (i + 1) + ' is «' + v.page.gn + '», saying ' + list(said));
      crowd(where + ' page ' + (i + 1), v.stage);
      hand(1000); v.forward(E); v = b.draw();
    });
    /* told by the child: only «Ahora contalo vos» is said; the words come back on «Ehendu» alone */
    want.forEach((p, i) => {
      hush();
      v = pass(b, 1500);
      if (v.written || !v.hinted || (heard && said.join() !== (i ? '' : m.tell.key))) bad(where, 'the child\'s page ' + (i + 1) + ' says ' + list(said) + (v.written ? ', its words written' : ''));
      const clues = p.at === 'go' ? [of('when').es, of('who').es, of('where').es] : p.at === 'fin' ? [] : [of('who').es, of('what').es].concat(p.at === 'end' ? ['la casa'] : []);
      if (v.clues.map((x) => x.es).join() !== clues.join()) bad(where, 'the child\'s page ' + (i + 1) + ' has the clues ' + v.clues.map((x) => x.es).join(', '));
      if (i === 1) {
        hush(); hand(1000); v.listen(); v = pass(b, 1200);
        if (!v.written || v.page.gn !== words[1].join(' ') || (heard && said.join() !== W(words[1][0]))) bad(where, '«Ehendu» on the child\'s page shows «' + v.page.gn + '», saying ' + list(said));
      }
      if (ended.length || v.finished) bad(where, 'is over before the child has told it');
      hand(1000); v.forward(E); v = b.draw();
    });
    if (!v.finished || !v.fresh) bad(where, 'its star is not won once it is told');
    /* another story: anew, its star kept whenever the game is left */
    if (n % 7 === 0) {
      hand(1000); v.another(); v = pass(b, 900);
      if (!v.making || !v.blank || !v.parts[0].now) bad(where, 'another story does not begin anew');
      b.c.leave();
    } else { hand(1000); v.forward(E); }
    if (ended.join() !== 'make') bad(where, 'its star goes to ' + list(ended));
    b.close();
  }));
});
/* two stories in one visit: the first wins the star, and says so; the second, told too, does not win it again */
{
  const b = open('Make', makes[0], 'L2', { game: 'make' }), where = 'a second story';
  [true, false].forEach((first) => {
    let v = b.draw();
    for (let i = 0; i < 40 && !v.finished; i++) { hand(1000); hush(); if (v.making) v.options[0].pick(); else v.forward(E); v = pass(b, 2600); }
    if (!v.finished || v.fresh !== first || /peteĩ mbyja/.test(v.announce) !== first || said[0] !== 'u:' + C.fold(first ? C.VOICE.star : C.VOICE.good)) bad(where, (first ? 'the first' : 'it') + ' ends with ' + JSON.stringify([v.finished, v.fresh, v.announce, said[0]]));
    hand(1000); v.another();
  });
  b.close();
}
/* left before the child has told it: no star */
{
  const b = open('Make', makes[0], 'L2', { game: 'make' });
  b.draw(); b.c.leave();
  if (ended.join() !== 'go Tonight') bad('the story to make', 'left at once goes to ' + list(ended));
  b.close();
}

console.log(tales.length + ' tales, ' + pagesSaid + ' pages turned and ' + guessed + ' guesses; ' + asked + ' questions of ' + maps.length + ' map; ' + made + ' stories made');
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.slice(0, 60).join('\n  ') + (problems.length > 60 ? '\n  … ' + (problems.length - 60) + ' more' : '')); process.exit(1); }
console.log('no problems');

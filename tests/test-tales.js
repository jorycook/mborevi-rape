/* The tales («Mombe'u», 3.º grado's unit 2, and any unit that brings one): the lessons' rules, and their three games
   played as the boards deal them, on every track, over many plays (salts), on a sound that plays every clip 600 ms to
   its end; with the voice off (the clips are there, the speaker is crossed out); and with no clip at all.
   - The lessons: a tale's pages have each a scene that Scene draws; its guess comes after one of them, never the last,
     between two pictures, one of them what happens; its questions, each of another kind (who, where, when, what, why,
     how one feels: four at most, one for each window of the map), name the page that tells them, whose words the right
     card has, and their three pictures, each its word's where a night teaches the word (tests/test-lessons.js holds
     them all), are distinct and never look alike; every story a child can make has its line for each hero in each
     place, and its heroes, places, hours and things are drawn by Make.
   - «Mombe'u» (a mode of Story): each page says itself once it is open and is heard to its end before the next one
     comes, however quick the taps (a page read before, or on another night, turns at once); at the guess «Upéi» waits
     for a picture, asking again; the picture's words are said, then what Mborevi'i answers; the choice can be changed;
     the end card says whether it went so, never that it was wrong.
   - «Mávapa, moõpa, araka'épa?» (Map): the night's tale and then the unit's earlier one, a window filled by each
     answer, in their order, one of its two wrong cards the answer to a question already asked of that tale (a tale's
     first question has two wrong cards of its own); the Spanish comes once a card is tapped; a miss opens the page that tells it, and it is read; two misses ring the right card alone;
     the whole answer is written and said once found; looking at the page before answering is no miss, and a double tap
     one.
   - «Ejapo peteĩ mombe'u» (Make): every story of the four choices (144) is told in the words tp-grades.js has for it,
     each line said, in its order; a choice can be changed, but for ever by a hand that goes on over the cards: 4
     seconds after the first one the tale goes on with the last; a line whose clip came late is said to its end before
     the next question; then the child tells it, with the words put away and the pictures of what was chosen as clues,
     and a finger that goes on over «Upéi» turns no page unseen; nobody in the picture stands on another, or out of it;
     the star is won once, and another story keeps it.
   - The order game deals a tale's pages as it does a story's (tests/test-ear.js plays it by ear).
   - A phone with an older copy of the scenes or of the map (tpCourse.fits, knows): every night fits this version's
     boards; beside copies from before the legends, which say nothing of what they know, 3.º grado's unit 5 does not
     (its tales, its map, why), and every night before it does.
   Then a child in a hurry, one who keeps tapping the picture, one who is interrupted, and one who moves by keys or
   hears the screen read (below).
   Usage: node tests/test-tales.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const { C, S, CLIP, open, pass, run, hand, reader, hush, said, ended, page, load, deaf, comes, E, TRACKS } = require('./child.js');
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
/* the pictures each word of the lessons has: a card that says one shows it too, and an hour's card may show the one
   named after it («pyhareve», ára-pyhareve); and what somebody of the tale does may have a picture of its own, named
   after both («Oke.», karumbe-oke) */
const shows = {};
nights.forEach((s) => (s.data.words || []).forEach((w) => {
  (shows[C.fold(w.gn)] = shows[C.fold(w.gn)] || []).push(w.pic || w.gn, 'ára-' + w.gn);
}));
const distinct = (where, cards) => {
  cards.forEach((o, i) => {
    if (!window.__tpPics[o.picKey]) bad(where, 'the card «' + o.gn + '» has no picture (' + o.picKey + ')');
    if (!o.gn || !o.es) bad(where, 'a card without its words: ' + JSON.stringify([o.gn, o.es]));
    const own = shows[C.fold(o.gn)] || [o.picKey];
    if (!own.includes(o.picKey) && !o.picKey.endsWith('-' + C.fold(o.gn))) bad(where, 'the card «' + o.gn + '» shows the picture of another word, ' + o.picKey);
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
  const kinds = t.asks.map((a) => a.wh);
  if (kinds.length < 3 || kinds.length > 4 || new Set(kinds).size !== kinds.length || kinds.some((k) => C.KINDS.indexOf(k) < 0) || C.kindsOf(t).slice().sort().join() !== kinds.slice().sort().join()) bad(where, 'asks ' + list(kinds));
  t.asks.forEach((a) => {
    if (!(a.page >= 1 && a.page <= t.pages.length)) bad(where, '«' + a.gn + '» is told by page ' + a.page);
    if (a.foils.length < 2 || a.foils.length > 4 || !a.said.gn || !a.said.es) bad(where, '«' + a.gn + '»: ' + a.foils.length + ' other cards, its answer «' + a.said.gn + '»');
    distinct(where + ' «' + a.gn + '»', [a.right].concat(a.foils));
    /* the right card says what the whole answer says, and the page that tells it; a reason may have the ending that
       says «because» there (ohayhu: «Ohayhúgui isýpe.») */
    const words = (gn) => ' ' + C.fold(gn).replace(/[.!?¡¿«»,:;]/g, '') + ' ';
    const flat = (x) => x.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');   /* the stress moves: ohayhu, ohayhúgui */
    [a.said, t.pages[a.page - 1] || a.said].forEach((x) => {
      const card = words(a.right.gn), told = words(x.gn);
      if (told.indexOf(card) >= 0 || (a.wh === 'why' && flat(told).indexOf(flat(card.slice(0, -1)) + 'gui ') >= 0)) return;
      bad(where, '«' + a.gn + '»: the right card says «' + a.right.gn + '», which «' + x.gn + '» does not');
    });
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
/* the windows of the map, and of the story, carry the question words the unit teaches, or an earlier one of the grade */
const asksIn = (s) => (C.makeOf(s) ? C.MAKE : [...new Set(C.talesOf(s).flatMap((t) => C.kindsOf(t)))]);
maps.concat(makes).forEach((s) => asksIn(s).forEach((k) => { const w = C.whOf(s, k); if (!w.gn || !w.es || !w.pic.has) bad(s.id, 'its window for «' + k + '» has no word or picture: ' + JSON.stringify([w.gn, w.es])); }));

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
      /* (a finger that goes on tapping it: the question is said to its end, then once more) */
      if (heard) {
        hush(); const ms = window.tpSound.ms(t.guess.key); hand(ms); v = pass(b, ms + 400); hush();
        hand(1000); v.forward(E); v = pass(b, 0);
        for (let at = 420; at < ms; at += 420) { hand(420); v.forward(E); v = pass(b, 0); }
        if (said.join() !== t.guess.key) bad(where, '«Upéi» tapped again and again before guessing begins its question ' + said.length + ' times before it has been said');
      }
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
  /* where the tale has a line for home, what was foretold stands in the line before it */
  const home = s.data.tale.home || '', foretold = home ? v.doneLine.slice(('Escuchaste «' + s.data.es + '». ').length) : v.guessLine;
  if (/mal|error|equivoc/i.test(foretold) || was !== /^¡Pasó lo que vos pensabas!$/.test(foretold) || !!v.guessOn === !!home) bad(where, 'its end says «' + foretold + '», and the guess was ' + (was ? 'what happens' : 'not'));
  if (v.doneLine.indexOf('Escuchaste «' + s.data.es + '».') !== 0) bad(where, 'its end says «' + v.doneLine + '», not which tale was heard');
  if (v.home !== home || v.homeOn !== !!home || (home && !v.announce.endsWith(home))) bad(where, 'its end does not say what to do at home: «' + v.home + '», «' + v.announce + '»');
  /* (the line for home needs room: the card is then made lower, its star smaller, or its button would go past the foot
     of a short window) */
  if (!v.end || (+v.end.star < 70) !== !!home || (parseFloat(v.end.pad) < 16) !== !!home) bad(where, 'its end card ' + (home ? 'with a line for home is as tall as the others' : 'is made lower with nothing to make room for') + ': ' + JSON.stringify(v.end));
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

/* ---------- the map: who, where, when, what, why, how one feels ---------- */
let asked = 0;
const shown = {};   /* of each question, the wrong cards seen over the plays */
/* the kinds whose answer may be the odd card of each: the first of them that the tale asks. Not a feeling for a reason,
   nor a reason for a feeling: one card may be right for both */
const TWIN = { who: ['where', 'when', 'what'], where: ['when', 'who', 'what'], when: ['where', 'who', 'what'], what: ['when', 'where', 'who'], why: ['who', 'where', 'when', 'what'], feel: ['who', 'where', 'when', 'what'] };
{
  /* (the board's own table, whole: no tale of today asks its questions in every order) */
  const table = /^const OTHER = (\{.*\});$/m.exec(require('fs').readFileSync('project/Map.dc.html', 'utf8'));
  if (!table || JSON.stringify(new Function('return ' + table[1])()) !== JSON.stringify(TWIN)) bad('the map', 'another question\'s answer may be a wrong card where it should not: its table is ' + (table ? table[1] : 'gone'));
}
const PICKS = [[], [0], [0, 1], [1], [1, 0]]; /* the other cards tapped before the right one, by their place among them */
maps.forEach((s) => TRACKS.forEach((track) => MODES.forEach((mode) => Array.from({ length: mode.tag ? 2 : PLAYS }, (_, k) => k).forEach((k) => {
  const where = 'the map of ' + s.id + ' ' + track + mode.tag + ' play ' + (k + 1), heard = mode.voice && mode.clips;
  const told = C.talesOf(s), b = open('Map', s, track, { game: 'wh', voice: mode.voice, clips: mode.clips, salt: k ? 'play' + k : '' });
  if (told.length < 2 || told[0].id !== C.taleOf(s).id) bad(where, 'asks about ' + list(told.map((t) => t.id)));
  let v = b.draw(), first = 0;
  const many = told.reduce((n, t) => n + t.asks.length, 0);
  /* its title asks with question words that its questions begin with */
  const words = told.flatMap((t) => C.kindsOf(t)).map((k) => C.fold(C.whOf(s, k).gn));
  v.titleGn.split(/[,?]\s*/).filter(Boolean).forEach((x) => { if (!words.some((w) => w.indexOf(C.fold(x)) === 0)) bad(where, 'its title asks «' + x + '», and none of its questions does'); });
  told.forEach((t, ti) => C.kindsOf(t).forEach((wh, q, kinds) => {
    const a = t.asks.find((x) => x.wh === wh), at = where + ' «' + a.gn + '»';
    if (!ti && !q) hush();
    v = pass(b, 1200);
    asked++;
    if (v.tale.gn !== t.gn || v.ask.gn !== a.gn || v.ask.es !== a.es) { bad(at, 'asks «' + v.ask.gn + '» of «' + v.tale.gn + '»'); return; }
    if (heard && said.join() !== a.key) bad(at, 'comes saying ' + list(said));
    if (!!v.wave.mute !== !heard) bad(at, 'its speaker is ' + (v.wave.mute ? '' : 'not ') + 'crossed out');
    if (v.windows.map((w) => (w.now ? 'now' : w.bg === '#B8F0E0' ? 'full' : 'open')).join() !== kinds.map((x, i) => (i < q ? 'full' : i === q ? 'now' : 'open')).join() || v.many !== kinds.length) bad(at, 'its windows are ' + v.windows.map((w) => (w.now ? 'now' : w.bg)).join() + ', in ' + v.many + ' columns');
    /* its cards: the answer, one of the lesson's wrong ones, and the answer to another question of the tale, of another
       kind (a person where a place is asked for), so that the question word decides: one already asked, since a wrong
       card that comes back would be the right one. The first question has two of the lesson's wrong ones */
    const lends = t.asks.find((x) => x.wh === TWIN[wh].find((k) => kinds.slice(0, q).includes(k)));
    if (!lends && q) { bad(at, 'no question asked before it can lend it a card: they ask ' + kinds.slice(0, q).join()); return; }
    const twin = lends && lends.right.picKey;
    const names = v.options.map((o) => o.key), foil = names.filter((x) => x !== a.right.picKey && x !== twin);
    if (names.length !== 3 || !names.includes(a.right.picKey) || (lends && !names.includes(twin)) || twin === a.right.picKey || foil.length !== (lends ? 1 : 2) || foil.some((x) => !a.foils.some((f) => f.picKey === x))) bad(at, 'its cards are ' + names.join());
    foil.forEach((x) => { const all = shown[t.id + ' ' + wh] = shown[t.id + ' ' + wh] || { a, seen: {} }; all.seen[x] = 1; });
    names.forEach((x, i) => names.slice(0, i).forEach((y) => { if (alike(x, y)) bad(at, 'its cards ' + x + ' and ' + y + ' look alike'); }));
    kinds.slice(q + 1).forEach((k) => { const x = t.asks.find((o) => o.wh === k).right.picKey; if (names.includes(x)) bad(at, 'its wrong card ' + x + ' is the answer to ' + k + ', which is still to come'); });
    /* what it says in Spanish waits for a card to be tapped */
    const spanish = () => [v.ask.esVis].concat(v.options.map((o) => o.esVis)).join();
    if (spanish() !== 'hidden,hidden,hidden,hidden') bad(at, 'its Spanish is ' + spanish() + ' before a card is tapped');
    const right = v.options.findIndex((o) => o.key === a.right.picKey), others = [0, 1, 2].filter((i) => i !== right);
    /* a look at the page first, in some rounds: it opens and is read, and is no miss */
    if ((q + k) % 3 === 0) {
      hush(); hand(1000); v.look(); v = pass(b, 1000);
      if (!v.page.open || v.page.gn !== t.pages[a.page - 1].gn || v.page.scene !== t.pages[a.page - 1].scene || (heard && said.join() !== t.pages[a.page - 1].key)) bad(at, 'its page opens as «' + v.page.gn + '», saying ' + list(said));
      if (v.options.some((o) => o.off === 'true')) bad(at, 'a look at its page counts as a try');
      if (spanish() !== 'hidden,hidden,hidden,hidden') bad(at, 'its Spanish is ' + spanish() + ' after a look at its page');
    }
    /* in the second play every question is missed */
    const some = k === 1 ? PICKS.slice(1) : PICKS, misses = some[(q + ti + k) % some.length];
    misses.forEach((m, i) => {
      hush(); hand(1000);
      v.options[others[m]].pick(); v = b.draw(); hand(60); v.options[others[m]].pick(); v = pass(b, 2400);
      if (v.options.filter((o) => o.bg === '#FFB98A').length !== i + 1 || v.ask.gn !== a.gn) bad(at, 'after ' + (i + 1) + ' misses ' + v.options.filter((o) => o.bg === '#FFB98A').length + ' cards are marked');
      if (!v.page.open || (heard && said.join() !== ['u:' + C.fold(C.VOICE.again), t.pages[a.page - 1].key].join())) bad(at, 'a miss ' + (v.page.open ? 'says ' + list(said) : 'opens no page'));
      if (spanish() !== 'visible,visible,visible,visible') bad(at, 'its Spanish is ' + spanish() + ' after a miss');
      const ring = v.options.map((o, j) => (o.hint ? j : -1)).filter((j) => j >= 0).join();
      if (ring !== (i ? String(right) : '')) bad(at, 'after ' + (i + 1) + ' misses the ring is on «' + ring + '»');
      /* (what glows is told to a screen reader too: on its label, and in the line it reads out) */
      const told = v.options.map((o, j) => (/, brilla$/.test(o.aria) ? j : -1)).filter((j) => j >= 0).join();
      if (told !== ring || /la respuesta brilla\./i.test(v.announce) !== !!i) bad(at, 'after ' + (i + 1) + ' misses a screen reader is told that «' + told + '» glows: ' + v.announce);
    });
    if (!misses.length) first++;
    hush(); hand(1000); v.options[right].pick(); v = b.draw();
    if (v.ask.gn !== a.said.gn || v.ask.es !== a.said.es || !v.windows[q] || v.windows[q].bg !== '#B8F0E0') bad(at, 'found, it is written as «' + v.ask.gn + '»');
    if (spanish() !== 'visible,visible,visible,visible') bad(at, 'its Spanish is ' + spanish() + ' once it is found');
    if (heard && said.join() !== a.said.key) bad(at, 'found, it says ' + list(said));
    v.options[others[0]].pick();
    hush();
    /* on to the next question: the answer said to its end, and at the end of a map a word of praise */
    for (let w = 0; w < 60 && !v.finished && v.ask.gn === a.said.gn; w++) { run(100); v = b.draw(); }
    if (q === kinds.length - 1 && ti + 1 < told.length && heard && said.join() !== 'u:' + C.fold(C.VOICE.good)) bad(at, 'its map filled, he says ' + list(said));
    hush();
  }));
  if (!v.finished) bad(where, 'is not over after its questions');
  if (v.scoreLine !== '¡Muy bien! ' + (first ? first + ' de ' + many + ' a la primera.' : 'Te salieron las ' + many + '.')) bad(where, 'says «' + v.scoreLine + '», and ' + first + ' were right at the first try');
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
/* the band of yellow is on the question while the question itself is said, never while what was chosen is */
{
  const b = open('Make', makes[0], 'L2', { game: 'make' }), m = C.makeOf(makes[0]), lit = {};
  hush();
  let v = b.draw();
  const look = (ms) => { for (let t = 0; t < ms; t += 50) { run(50); v = b.draw(); if (v.ask.mark !== 'transparent') lit[said[said.length - 1]] = 1; } };
  C.MAKE.forEach(() => { look(2500); hand(0); v.options[1].pick(); look(1500); });
  const got = Object.keys(lit).sort().join(), want = C.MAKE.map((k) => m.ask[k].key).sort().join();
  if (got !== want) bad('the story to make', 'its question is lit while the voice says ' + got + ', not ' + want);
  b.close();
}
/* two stories in one visit: the first wins the star, and says so; the second, told too, does not win it again */
{
  const b = open('Make', makes[0], 'L2', { game: 'make' }), where = 'a second story';
  [true, false].forEach((first) => {
    let v = b.draw();
    for (let i = 0; i < 40 && !v.finished; i++) { hand(1000); hush(); if (v.making) v.options[0].pick(); else v.forward(E); v = pass(b, 2600); }
    if (!v.finished || v.fresh !== first || /peteĩ mbyja/.test(v.praise) !== first || said[0] !== 'u:' + C.fold(first ? C.VOICE.star : C.VOICE.good)) bad(where, (first ? 'the first' : 'it') + ' ends with ' + JSON.stringify([v.finished, v.fresh, v.announce, said[0]]));
    hand(1000); v.another();
  });
  /* (a third, left as its first choice is said: the star is the first one's, and the voice falls silent) */
  const v = b.draw(), was = ended.length;
  hand(1000); v.options[0].pick(); run(100);
  const speaks = S.at(); b.draw(); b.c.leave();
  if (speaks !== 100 || S.at() >= 0 || ended.slice(was).join() !== 'make') bad(where, 'left halfway goes on ' + list(ended.slice(was)) + ', the voice at ' + speaks + ' and then ' + S.at() + ' ms');
  b.close();
}
/* left before the child has told it: no star */
{
  const b = open('Make', makes[0], 'L2', { game: 'make' });
  b.draw(); b.c.leave();
  if (ended.join() !== 'go Tonight') bad('the story to make', 'left at once goes to ' + list(ended));
  b.close();
}

/* ---------- at the stream, what is found stands on the bank ---------- */
{
  /* where the water begins at each height, along the curves of its edge */
  const water = load('Scene', '{ PLACES }').PLACES.ysyry({ water: 'water' }).find((x) => x[1] === 'water')[0];
  const [from, ...curves] = water.replace(/H.*$/, '').split(/[MC]/).filter(Boolean).map((t) => t.match(/[\d.]+/g).map(Number)), edge = {};
  let at = from;
  curves.forEach((q) => {
    for (let t = 0; t <= 1; t += 0.002) { const p = (k) => (1 - t) ** 3 * at[k] + 3 * (1 - t) ** 2 * t * q[k] + 3 * (1 - t) * t * t * q[2 + k] + t ** 3 * q[4 + k], y = Math.round(p(1)); edge[y] = Math.min(edge[y] || 999, p(0)); }
    at = q.slice(4);
  });
  const Make = load('Make'), d = C.makeOf(makes[0]);
  let seen = 0;
  ['', 'find'].forEach((page) => d.who.forEach((w) => d.what.forEach((x) => {
    const st = Make.prototype.stage.call({}, { when: d.when[0].id, who: w.id, where: 'ysyry', what: x.id }, page, ''), thing = st.cast.find((c) => c.thing && c.o && c.pic !== 'óga'), hero = st.tapir || st.cast[1];
    seen++;
    if (!(thing.x + thing.w / 2 < edge[thing.y] + 4) || !(hero.x < thing.x - 60) || hero.x < 60) bad('the story to make, at the stream', x.id + ' (' + thing.x + ', ' + thing.y + ', ' + thing.w + ' wide) for ' + w.id + ' (' + hero.x + '): the water begins at ' + Math.round(edge[thing.y]));
  })));
  if (seen < 24) bad('the story to make, at the stream', 'only ' + seen + ' scenes were looked at');
}

/* ---------- a child in a hurry, one who keeps tapping, one who is interrupted ---------- */
/* the story to make, its four choices made (the same card each time, the first when none is given) */
const choose = (b, k) => { let v = pass(b, 1300); for (let i = 0; i < 4; i++) { hand(1000); v.options[k || 0].pick(); v = pass(b, 2600); } return v; };
{
  /* a choice whose word is cut short: the next question comes all the same, and the tale after the last one */
  const cuts = {
    'the speaker tapped': (b) => { run(300); hand(0); b.draw().listen(); },
    'the page put aside': (b) => { run(300); page.put('hidden'); S.stop(); run(5000); page.put('visible'); }
  };
  Object.keys(cuts).forEach((how) => {
    const b = open('Make', makes[0], 'L2', { game: 'make' }), where = 'the story to make, ' + how + ' while a choice is said';
    let v = pass(b, 1300);
    C.MAKE.forEach((k, i) => {
      hand(1000); v.options[0].pick(); b.draw(); cuts[how](b); v = pass(b, 4000);
      if (i < 3 ? !v.making || !v.parts[i + 1].now : !v.telling) bad(where, 'after ' + k + ' nothing comes');
    });
    b.close();
  });
}
{
  /* a hand that goes on over the cards of the story to make, each 0.45 s another one, and on over the next question's:
     while its line is said a card chosen gives way to another, for 4 seconds; then the last one stays */
  TRACKS.forEach((track) => {
    const b = open('Make', makes[0], track, { game: 'make' }), where = 'the story to make on ' + track + ', a hand that goes on over its cards';
    let v = pass(b, 1300);
    C.MAKE.forEach((k, i) => {
      let first = 0, last = '', ms = 0, changed = 0;
      for (; ms < 15000 && v.making && b.c.state.i === i; ms += 450) {
        run(450); v = b.draw();
        if (!v.making || b.c.state.i !== i) break;
        hand(0); v.options[(ms / 450) % v.options.length].pick(); v = b.draw();
        const now = b.c.state.pick[k];
        if (now && !first) first = ms; else if (now && now !== last) changed++;
        last = now || last;
      }
      if (ms - first < 4000 || ms - first > 4000 + 1300 + 900) bad(where, 'after ' + k + ' the next question comes ' + (ms - first) + ' ms after the first choice');
      if (changed < 4) bad(where, 'another card takes the place of ' + k + ' ' + changed + ' times');
      if (b.c.state.pick[k] !== last) bad(where, 'goes on with ' + b.c.state.pick[k] + ', not with the last one chosen, ' + last);
    });
    if (!v.telling) bad(where, 'does not come to its tale');
    b.close();
  });
}
{
  /* the grade's voice file comes a moment after a card was chosen, at any of fifteen moments: its line is said to its
     end, or not at all, and never once the next question stands there, which is then said, once. (A clip that a timer
     stops is heard here: child.js hears only one that begins over another) */
  const m = C.makeOf(makes[0]), set = global.setTimeout, stop = S.stop, cut = [];
  let timer = false;
  global.setTimeout = (fn, ms) => set(() => { timer = true; fn(); timer = false; }, ms);
  S.stop = () => { if (timer && S.at() >= 0 && S.over() < 0) cut.push(said[said.length - 1] + ' after ' + S.at() + ' ms'); stop(); };
  const past = open('Make', makes[0], 'L2', { game: 'make' });
  pass(past, 3000); past.close();
  for (let wait = 200; wait < 4600; wait += 300) {
    const b = open('Make', makes[0], 'L2', { game: 'make', late: true }), where = 'the story to make, its voice in ' + wait + ' ms after a choice', [k, next] = C.MAKE;
    let v = pass(b, 1300), under = false;
    hand(1000); v.options[0].pick(); v = b.draw();
    const own = m[k].filter((o) => o.id === b.c.state.pick[k])[0].key;
    for (let ms = 0; ms < 8500; ms += 100) {
      if (ms === wait) comes();
      const n = said.length, was = b.c.state;
      run(100); if (b.c.state !== was) v = b.draw();
      under = under || (b.c.state.i > 0 && said.slice(n).indexOf(own) >= 0);
    }
    if (under || said.join() !== (said[0] === own ? [own] : []).concat(m.ask[next].key).join()) bad(where, 'says ' + list(said) + (under ? ', what was chosen under the next question' : ''));
    if (cut.length) bad(where, 'a timer silences ' + list(cut.splice(0)));
    b.close();
  }
  global.setTimeout = set; S.stop = stop;
}
{
  /* a page whose telling something breaks off every time: asked for again once, it holds nobody any longer */
  const b = open('Make', makes[0], 'L2', { game: 'make' }), where = 'a page of the story to make whose telling breaks off twice';
  let v = choose(b);
  const broken = () => { for (let i = 0; i < 100 && S.at() < 100; i++) { run(20); v = b.draw(); } const was = S.at(); S.stop(); v = pass(b, 1000); return was >= 100 && S.at() < 0; };
  if (!broken() || v.waits !== 'true') bad(where, 'counts as heard the first time');
  hand(1000); v.forward(E);
  if (!broken() || v.waits !== 'false' || !/^tp-nudge/.test(v.nudge)) bad(where, '«Upéi» waits: ' + v.waits + ', ' + v.nudge);
  hand(1000); v.forward(E); v = b.draw(); if (b.c.state.p !== 1) bad(where, 'the next page does not come');
  b.close();
}
{
  /* a finger that goes on over «Upéi», on a night whose star is won: it turns no page unseen, neither one told nor one
     the child tells (each stands 4 s before it, the end card comes last); and one that rests turns each at once */
  const won = { game: 'make', done: { [makes[0].id]: { meet: 1, say: 1, make: 1 } } }, pages = C.madeTale(C.makeOf(makes[0]), Object.fromEntries(C.MAKE.map((k) => [k, C.makeOf(makes[0])[k][0].id]))).length;
  [[300, 3600, 5000], [450, 3600, 5000], [1500, 0, 1600]].forEach(([every, least, most]) => {
    const b = open('Make', makes[0], 'L2', won), where = 'the story to make, «Upéi» every ' + every + ' ms on a later evening', stood = [];
    let v = choose(b), at = v.dotsAria, since = 0;
    for (let ms = 0; ms < 60000 && !v.finished; ms += every) {
      run(every); v = b.draw(); since += every;
      hand(0, 9); v.forward(E); v = b.draw();
      if (v.dotsAria !== at) { stood.push(since); at = v.dotsAria; since = 0; }
    }
    if (stood.length !== 2 * pages || stood.slice(1).some((ms) => ms < least || ms > most)) bad(where, 'its ' + 2 * pages + ' pages stand ' + stood.join(', ') + ' ms');
    b.close();
  });
}
{
  /* to a screen reader the place just filled is the one asked about, not one to go back to */
  const b = open('Make', makes[0], 'L2', { game: 'make' }), where = 'the story to make';
  let v = pass(b, 1300);
  hand(1000); v.options[0].pick(); v = b.draw();
  if (!/\. La pregunta de ahora$/.test(v.parts[0].aria) || v.parts[0].off !== 'true') bad(where, 'the place just filled is called «' + v.parts[0].aria + '»');
  v = pass(b, 2600);
  if (!/\. Cambiarlo$/.test(v.parts[0].aria) || v.parts[0].off !== 'false') bad(where, 'the place to go back to is called «' + v.parts[0].aria + '»');
  b.close();
}
{
  /* «Upéi» every 0.3 s: each page told is heard to its end all the same, once; the end card says what the app knows */
  const b = open('Make', makes[0], 'L2', { game: 'make' }), where = 'the story to make, in a hurry';
  let v = choose(b);
  if (v.waits !== 'true' || v.forwardO !== 0.5) bad(where, 'its first page is told with «Upéi» ' + v.waits + ', ' + v.forwardO);
  hush();
  const lines = [];
  for (let i = 0; i < 200 && !v.finished; i++) {
    run(300); v = b.draw();
    const was = v.dotsAria, reading = !!b.c.seq;
    hand(0); v.forward(E); v = b.draw();
    if (v.dotsAria !== was && /Parte 2/.test(was)) { lines.push(said.slice()); if (reading) bad(where, was + ' is left while it is read'); hush(); }
  }
  const want = C.madeTale(C.makeOf(makes[0]), Object.fromEntries(C.MAKE.map((k) => [k, b.c.state.pick[k]])));
  /* (the first page had begun already) */
  if (lines.length !== want.length || lines.some((l, i) => i && l.join() !== want[i].lines.map((x) => W(x.gn)).join())) bad(where, 'its pages say ' + lines.map(list).join(' / '));
  if (v.endEs !== 'Inventaste un cuento. ¡Contalo en tu casa!' || !v.announce.endsWith(v.endEs)) bad(where, 'its end says «' + v.endEs + '», «' + v.announce + '»');
  /* a second story in the same visit is told at the child's own pace */
  hand(1000); v.another(); v = choose(b, 1);
  if (!v.telling || v.waits !== 'false' || v.forwardO !== 1) bad(where, 'a second story waits for its pages too');
  b.close();
  const won = open('Make', makes[0], 'L2', { game: 'make', done: { [makes[0].id]: { meet: 1, say: 1, make: 1 } } });
  v = choose(won);
  if (!v.telling || v.waits !== 'false') bad(where, 'a story made on a night whose star is won waits for its pages');
  won.close();
}
{
  /* a double tap on «Opa!»: the end card stays */
  const b = open('Make', makes[0], 'L2', { game: 'make' }), where = 'the story to make';
  let v = choose(b);
  for (let i = 0; i < 40 && v.onward.gn !== 'Opa!'; i++) { v = pass(b, 2600); hand(1000); v.forward(E); v = b.draw(); }
  hand(1000); v.forward(E); v = b.draw(); hand(200); v.forward(E); v = b.draw();
  if (!v.finished || ended.length) bad(where, 'a double tap on «Opa!» leaves its end card: ' + list(ended));
  hand(1000); v.forward(E); if (ended.join() !== 'make') bad(where, 'its end card does not close');
  b.close();
}
/* a tap on the picture, or on «Ehendu», every 0.25 s: the first reading of a page (of a word) goes to its end, the
   speaker bouncing at each tap; heard once, a tap says it again. On a phone that holds the sound back until a tap, the
   first tap says it from the start, and the next ones let it go on */
[['Story', tales[0], 'tale', (v) => v.tapScene, (v) => v.bumpAnim, (v) => v.waits], ['Story', tales[0], 'tale', (v) => v.listen, (v) => v.bumpAnim, (v) => v.waits],
  ['Meet', tales[0], 'meet', (v) => v.listen, (v) => v.card.earAnim, (v) => v.nextOff], ['Make', makes[0], 'make', (v) => v.listen, (v) => v.bumpAnim, (v) => v.waits]].forEach(([board, s, game, tap, anim, waits]) => {
  const b = open(board, s, 'L2', { game }), where = board + ' (' + game + '), tapped again and again';
  hand(0);
  let v = board === 'Make' ? choose(b) : b.draw();
  for (let i = 0; i < 100 && !(S.at() >= 0 && S.over() < 0); i++) { run(50); v = b.draw(); }
  const seen = [];
  hush();
  for (let i = 0; i < 40; i++) { run(150); v = b.draw(); if (waits(v) !== 'true') break; hand(0); tap(v)(); v = b.draw(); seen.push(anim(v).slice(0, 10)); run(100); v = b.draw(); }
  if (waits(v) !== 'false') bad(where, '«Upéi» never works');
  if (said.filter((k, i) => said.indexOf(k) !== i).length) bad(where, 'its first reading begins again: ' + list(said));
  if (seen.length < 2 || seen.some((x, i) => !/^tp-nudge-/.test(x) || x === seen[i - 1])) bad(where, 'the speaker bounces as ' + list(seen));
  v = pass(b, 1500); hush(); hand(300); tap(v)(); v = pass(b, 200);
  if (!said.length) bad(where, 'heard once, it does not say it again');
  b.close();
  const c = open(board, s, 'L2', { game });
  hand(0);
  v = board === 'Make' ? choose(c) : c.draw();
  for (let i = 0; i < 100 && !(S.at() >= 0 && S.over() < 0); i++) { run(50); v = c.draw(); }
  deaf(true);
  hand(200); tap(v)(); v = c.draw();
  const first = said[said.length - 1], twice = said.filter((k) => k === first).length;
  if (twice !== 2) bad(where, 'said to nobody, it is not said again at the first tap: ' + list(said));
  hush();
  for (let i = 0; i < 6; i++) { run(50); v = c.draw(); hand(0); tap(v)(); v = c.draw(); }
  if (said.length) bad(where, 'said again at a tap that had woken the sound, it is not let go on: ' + list(said));
  c.close();
});
/* a page left while it is read, and opened again before the one before it has begun: it is read, and «Upéi» works */
[300, 900, 1800].forEach((ms) => [hand, reader].forEach((tap) => {
  const b = open('Story', tales[0], 'L2', { game: 'tale' }), where = 'the tale, back and forth in ' + ms + ' ms' + (tap === reader ? ' without a finger' : '');
  let v = pass(b, 4000);
  tap(1000); v.forward(E); v = pass(b, 2300);
  const at = v.dotsAria;
  tap(500); v.prev(); v = b.draw(); tap(ms < 450 ? 450 : ms); v.forward(E); v = b.draw();
  if (v.dotsAria !== at) bad(where, 'is at ' + v.dotsAria + ', not ' + at);
  hush(); v = pass(b, 6000);
  if (!said.length || v.waits !== 'false') bad(where, said.length ? '«Upéi» never works' : 'the page is not read');
  b.close();
}));

/* ---------- a child who moves by keys, or hears the screen read ---------- */
{
  /* the focus, once the button it was on has gone: on what comes next; never taken from where it is */
  document.body = {};
  let at = '';
  const el = (name) => ({ focus() { at = name; document.activeElement = this; } });
  const lost = (what, v, b, go, want) => {
    document.activeElement = document.body; at = ''; go(); b.draw();
    if (at !== want) bad(what, 'the focus is lost, and goes to ' + (at || 'nothing') + ', not to ' + want);
    const own = document.activeElement = { focus() {} };
    return own;
  };
  const b = open('Make', makes[0], 'L2', { game: 'make' });
  let v = pass(b, 1300);
  v.earRef(el('the speaker')); v.doneRef(el('«Upéi»'));
  C.MAKE.forEach((k, i) => { hand(1000); v.options[0].pick(); b.draw(); lost('the story to make, after ' + k, v, b, () => { v = pass(b, 2600); }, i < 3 ? 'the speaker' : '«Upéi»'); });
  reader(1000); lost('the story to make, «Volver atrás» on the first page told', v, b, () => { v.prev(); v = b.draw(); }, 'the speaker');
  const own = document.activeElement;
  hand(1000); v.options[0].pick(); v = pass(b, 2600);
  if (document.activeElement !== own) bad('the story to make', 'takes the focus from where it is');
  b.close();
  const m = open('Map', maps[0], 'L2', { game: 'wh' });
  v = pass(m, 1300);
  v.pageRef(el('the page')); hand(1000);
  lost('the map, «Ehecha porã»', v, m, () => { v.look({ type: 'click', detail: 1, buttons: 0 }); v = m.draw(); v = m.draw(); }, 'the page');
  m.close();
  /* the page opened: by a finger it is read at once; by keys, once what it is has been said */
  [[hand, 1, 'by a finger'], [reader, 0, 'by keys']].forEach(([tap, detail, how]) => {
    const x = open('Map', maps[0], 'L2', { game: 'wh' }), asks = C.talesOf(maps[0])[0], key = asks.pages[asks.asks.find((q) => q.wh === 'who').page - 1].key;
    v = pass(x, 3500); hush(); tap(1000); v.look({ type: 'click', detail, buttons: 0 }); v = pass(x, 1000);
    const early = said.slice(); v = pass(x, 1200);
    if (early.length !== detail || said.join() !== key) bad('the map, its page opened ' + how, 'says ' + list(early) + ' within a second, then ' + list(said));
    x.close();
  });
  delete document.body; delete document.activeElement;
}
{
  /* the map's status line: the page's meaning by itself, once it has been heard; then the question again */
  const b = open('Map', maps[0], 'L2', { game: 'wh' }), where = 'the map, to a screen reader';
  let v = pass(b, 1500);
  const t = C.talesOf(maps[0])[0], a = t.asks.find((x) => x.wh === 'who'), says = 'La página dice: ' + t.pages[a.page - 1].es;
  if (v.announce !== a.es) bad(where, 'the question comes as «' + v.announce + '»');
  hand(1000); v.look(); v = pass(b, 1500);
  if (v.announce !== says) bad(where, 'the page heard is told as «' + v.announce + '»');
  hand(1000); v.listen(); v = pass(b, 300);
  if (v.announce !== a.es) bad(where, 'the question heard again is told as «' + v.announce + '»');
  hand(1000); v.options.find((o) => o.key !== a.right.picKey).pick(); v = b.draw();
  if (!/otra vez/.test(v.announce) || /La página dice/.test(v.announce)) bad(where, 'a miss is told as «' + v.announce + '»');
  v = pass(b, 4000);
  if (v.announce !== says) bad(where, 'the page read after a miss is told as «' + v.announce + '»');
  b.close();
  /* with nothing to hear he says to read */
  MODES.forEach((m) => { const x = open('Map', maps[0], 'L2', { game: 'wh', voice: m.voice, clips: m.clips }), say = x.draw().say; if ((say.gn === "Emoñe'ẽ") !== !!m.tag || /[Ee]scuchá/.test(say.es) !== !m.tag) bad('the map' + m.tag, 'he says «' + say.gn + ' · ' + say.es + '»'); x.close(); });
  /* the child's own last page has no pictures to tell it by: none are announced */
  const k = open('Make', makes[0], 'L2', { game: 'make' });
  v = choose(k);
  for (let i = 0; i < 40 && !v.finished; i++) {
    v = pass(k, 2600);
    if (/Dibujos para contar: \./.test(v.announce) || v.clued !== !!v.clues.length || (!v.written && !v.clues.length && !/El final del cuento\.$/.test(v.announce))) bad('the story to make', 'its page «' + v.dotsAria + '» is told as «' + v.announce + '»');
    hand(1000); v.forward(E); v = k.draw();
  }
  k.close();
}

/* ---------- a phone with older copies ---------- */
{
  load('Map', '0');
  const whole = C.knows, draw = require('fs').readdirSync('project').filter((f) => /\.dc\.html$/.test(f) && /<dc-import name="Scene"/.test(require('fs').readFileSync('project/' + f, 'utf8'))).map((f) => f.split('.')[0]).sort().join();
  /* the games, night by night, whose screen lacks something of what the night asks for */
  const unfit = (knows) => {
    C.knows = knows;
    const out = nights.flatMap((s) => [...new Set(TRACKS.flatMap((t) => C.gamesFor(s, t)))].filter((g) => !C.fits(C.screenOf(g, s), { step: s })).map((g) => s.id + ' ' + g)).sort();
    C.knows = whole;
    return out;
  };
  const upTo5 = (l) => l.filter((x) => x < 'g3u06').join(', '), LEGENDS = 'g3u05n1 tale, g3u05n1 why, g3u05n2 tale, g3u05n2 wh';
  if (draw !== 'Make,Map,Order,Story,Why') bad('the scenes', 'are drawn by ' + draw + ': does tpCourse.fits know what each of them draws?');
  if (unfit(whole).length) bad('this version', 'does not fit its own lessons: ' + list(unfit(whole)));
  [['copies from before the legends', {}, LEGENDS], ['a map from before them', { Scene: whole.Scene }, 'g3u05n2 wh'], ['scenes with no rhea that runs', { Scene: whole.Scene.filter((x) => !/^flee:/.test(x)), Map: whole.Map }, 'g3u05n1 why']]
    .forEach(([what, knows, want]) => { const got = upTo5(unfit(knows)); if (got !== want) bad('beside ' + what, 'these do not fit: ' + (got || 'none') + ', and should be ' + want); });
  if (!C.fits('Story', null) || !C.fits('Main', { step: nights[0] })) bad('tpCourse.fits', 'has something against a screen that names no scene');
}

Object.keys(shown).forEach((k) => shown[k].a.foils.forEach((f) => { if (!shown[k].seen[f.picKey]) bad('the map', 'over all plays «' + shown[k].a.gn + '» never shows «' + f.gn + '»'); }));
console.log(tales.length + ' tales, ' + pagesSaid + ' pages turned and ' + guessed + ' guesses; ' + asked + ' questions of ' + maps.length + ' map; ' + made + ' stories made');
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.slice(0, 60).join('\n  ') + (problems.length > 60 ? '\n  … ' + (problems.length - 60) + ' more' : '')); process.exit(1); }
console.log('no problems');

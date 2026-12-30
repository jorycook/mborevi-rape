// Every clip the boards can ask for, per grade: the night's words and say-phrases ('w:' + fold), what its games deal
// that is no card of the night (others, below: the letters' and the jars' other words, the day's sentences, those to
// build, the star game's questions), the words of its rhyme bank (night.rhymeBank: pairs met before, maybe in another
// grade, which the rhyme game names aloud: words, with their gloss), the lines of its text (night.text: a poem, a
// tongue twister or a song; kind 'line', and a poem's line with its last word, end, which the clip must end with) and
// the questions the big star asks about it (night.text.asks, phrases), the tasks of its things (a word's use, without
// the thing and whole: 3.º grado's instructions) and what the big star asks about them, or about a recipe's steps
// (C.asksOf), phrases too, the story pages ('s:' + story + ':' + page), and 3.º grado's tales (C.taleOf: their pages,
// the guess with its two choices and what Mborevi'i says to it, the questions and their whole answers; a question's
// cards are never named, so they are not listed) and the story a child makes (C.makeOf: its questions, every choice
// and every line), and what a game of the night says as its last scene ends (C.GAME_END). Every rhyme word (the
// text's rhymes, night.text.rhymes, and the bank's) has itself as its end, so that its clip is heard to end with the
// whole word, its last syllable the rhyme; so has every word the rhyme game can deal as a wrong card (see
// wrongCards), which it names aloud too: each in every grade that lists its key, since a key has one clip in every
// sound file that has it. A text's alternate lines (night.text.alt) and their questions (night.text.altAsks) are not
// asked for until the lessons swap them in: unit_keys.js lists them apart. Prints JSON: [{grade, key, text, kind,
// es[, end]}]
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
const P = require('path').resolve(__dirname, '..', '..', 'project') + '/';
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require(P + f));
const C = window.tpCourse;
const out = [], seen = {}, card = {}; // (card: the Spanish of each word that a night of the grade teaches, by grade and key)
/* what a night's games deal and say that is no card of it: other words with the letters asked (night.more, and
   night.jars.more in the fireflies' jars), the sentences of the day (night.day), those to build (night.sentences), what the
   star game asks about each part of the rhea (night.stars), and what is done and why in the why game (night.whys) */
const others = (n) => [].concat(n.more || [], (n.jars || {}).more || [], n.day || [], n.sentences || [], n.stars || [], ...(n.whys || []).map((x) => [x, x.said]),
  (n.who || {}).list || [], (n.who || {}).says || [], (n.who || {}).asks || [], n.riddleAsks || [], ...(n.riddles || []).map((x) => [x.word].concat(x.lines.map((l) => (l.say ? { gn: l.say, es: l.es } : l)))),
  ...(n.verse ? [Object.keys(n.verse.ask).map((k) => n.verse.ask[k]), n.verse.who, n.verse.a, n.verse.b, n.verse.end] : []));
/* each key once per grade; a poem's line that was listed before as a phrase, or a rhyme word listed before as a word,
   keeps its end there too (one clip) */
function add(grade, key, text, kind, es, more) {
  const id = grade + '|' + key;
  if (seen[id]) { if (more && more.end && !seen[id].end) seen[id].end = more.end; return; }
  seen[id] = Object.assign({ grade, key, text: C.norm(text), kind, es: (kind === 'word' && card[id]) || es || '' }, more);
  out.push(seen[id]);
}
/* a poem line's last word (a rhyme word's: the word), as its clip must end with it: folded (lower case, one puso),
   without its punctuation */
const lastWord = (t) => { const ws = C.fold(t).replace(/[.,;:!?¿¡…"«»()]/g, ' ').trim().split(/\s+/); return ws[ws.length - 1] || ''; };
const VOICE_ES = { hello: "¡Hola! Me llamo Mborevi'i.", good: '¡Muy bien!', again: 'Probá otra vez.', star: 'Ganaste una estrella.', big: '¡La estrella grande brilla!', joy: '¡Felicitaciones!', first: '¿Qué pasó primero?', steps: '¿Qué hacemos primero?',
  yes: 'Sí.', no: 'No.', turn: '¡Ahora vos!', recall: C.RECALL.es, who: C.PLAYERS.es };
C.grades().forEach((g) => {
  /* a word that a night teaches has that card's Spanish, though a sentence of an earlier night says it too */
  C.sessions(g.code).forEach((s) => { if (s.ready && s.kind === 'night') (s.data.words || []).forEach((w) => { const id = g.code + '|w:' + C.fold(w.gn); card[id] = card[id] || w.es; }); });
  C.sessions(g.code).forEach((s) => {
    if (!s.ready) return;
    if (s.kind === 'night') {
      const text = s.data.text || {};
      (s.data.words || []).forEach((w) => add(g.code, 'w:' + C.fold(w.gn), w.gn, 'word', w.es));
      others(s.data).forEach((w) => add(g.code, 'w:' + C.fold(w.gn), w.gn, /\s/.test(w.gn) ? 'phrase' : 'word', w.es));
      /* the rhyme words, each its own end: the bank's (listed here when the grade has not met them yet), then the
         text's rhymes, which are tonight's words by how they are written (listed above: they gain their end) */
      (s.data.rhymeBank || []).forEach((p) => (p || []).forEach((w) => { if (w && w.gn) add(g.code, 'w:' + C.fold(w.gn), w.gn, 'word', w.es, { end: lastWord(w.gn) }); }));
      (text.rhymes || []).forEach((p) => (p || []).forEach((gn) => {
        const w = (s.data.words || []).find((x) => C.fold(x.gn) === C.fold(gn));
        if (w) add(g.code, 'w:' + C.fold(w.gn), w.gn, 'word', w.es, { end: lastWord(w.gn) });
      }));
      /* a text's lines before the say phrases, which a text night makes of the same lines: each is listed as a line */
      (text.lines || []).forEach((l) => add(g.code, 'w:' + C.fold(l.gn), l.gn, 'line', l.es, text.kind === 'poem' ? { end: lastWord(l.gn) } : {}));
      /* a question whose Guarani is not written yet (its Spanish shows alone on the big star) has nothing to voice */
      (text.asks || []).forEach((a) => { if (a.gn) add(g.code, 'w:' + C.fold(a.gn), a.gn, 'phrase', a.es); });
      /* whom a poem speaks of, asked and told once it has been said (text.who) */
      if (text.who) [[text.who.gn, text.who.es], [text.who.name, text.who.nameEs]].forEach((x) => add(g.code, 'w:' + C.fold(x[0]), x[0], 'phrase', x[1]));
      /* a thing's use, its task without the thing and whole, and the question the big star asks about it or about a
         recipe's step */
      (s.data.words || []).forEach((w) => { if (w.use) [[w.use.gn, w.use.es], [w.use.full, w.use.fullEs]].forEach((x) => add(g.code, 'w:' + C.fold(x[0]), x[0], 'phrase', x[1])); });
      const about = C.asksOf(s);
      if (about && !about.text) about.asks.forEach((a) => add(g.code, 'w:' + C.fold(a.gn), a.gn, 'phrase', a.es));
      (s.data.say || []).forEach((p) => add(g.code, 'w:' + C.fold(p.gn), p.gn, 'phrase', p.es));
      if (s.data.story) {
        const st = (window.__tpStories || {})[s.data.story];
        if (st) st.pages.forEach((p, i) => add(g.code, 's:' + s.data.story + ':' + (i + 1), p.gn, 'story', p.es));
      }
      /* what the tale games say, each with the key the engine gives it: a page, a line, or one word (a card's name) */
      const say = (x, kind) => { if (x && x.gn) add(g.code, x.key, x.gn, kind || (/\s/.test(x.gn) ? 'phrase' : 'word'), x.es); };
      const tale = C.taleOf(s), make = C.makeOf(s);
      if (tale) {
        tale.pages.forEach((p) => say(p, 'story'));
        if (tale.guess) [tale.guess, tale.guess.see].concat(tale.guess.options).forEach((x) => say(x));
        tale.asks.forEach((a) => { say(a, 'phrase'); say(a.said, 'phrase'); });
      }
      if (make) {
        C.MAKE.forEach((k) => { say(make.ask[k]); make[k].forEach((o) => { say(o); say(o.line); }); });
        Object.keys(make.go).forEach((k) => say(make.go[k]));
        [make.end, make.fin, make.tell].forEach((x) => say(x));
      }
      /* what a game says as its last scene ends, on a night that plays it on some track */
      /* the lines of the riddles' games that are no line of a lesson, and Mborevi'i's guesses (C.LINES, C.mineAsk) */
      Object.keys(C.LINES).forEach((k) => {
        if (!['L1', 'L2', 'BI'].some((t) => C.gamesFor(s, t).indexOf(k) >= 0)) return;
        Object.keys(C.LINES[k]).map((x) => C.LINES[k][x]).concat(k === 'mine' ? C.mineOf(s).list.map(C.mineAsk) : []).forEach((l) => add(g.code, l.key, l.gn, 'phrase', l.es));
      });
      Object.keys(C.GAME_END).forEach((k) => {
        if (!['L1', 'L2', 'BI'].some((t) => C.gamesFor(s, t).indexOf(k) >= 0)) return;
        [C.GAME_END[k].first, C.GAME_END[k]].filter(Boolean).forEach((end) => add(g.code, 'w:' + C.fold(end.gn), end.gn, 'phrase', end.es));
      });
    } else {
      C.unitWords(g.code, s.unit).forEach((w) => add(g.code, 'w:' + C.fold(w.gn), w.gn, 'word', w.es));
    }
  });
});
Object.keys(C.VOICE).forEach((k) => add('ui', 'u:' + C.fold(C.VOICE[k]), C.VOICE[k], 'line', VOICE_ES[k]));
/* The words the rhyme game can deal as wrong cards (C.rhymeFoils), on every night with rhyme pairs that can be heard:
   the rhyme game's rounds and the big star's rhyme question, which deals from the same nights' pairs. A deal can only
   set pictures aside (the pictures a play or an attempt has shown, whichever of them it sets aside), so the words it
   can deal are those rhymeFoils deals beside some ordered pair when every picture but one is set aside: for each
   pair and each picture of the lessons, the words left with that picture alone, with more seeds for a picture two
   words share (rhymeFoils deals one card per picture, the first of its order). The game deals and names only words
   that have a clip, and a held word (none yet) would be dealt once it has one: so the deal looks ahead, as if every key
   the lessons ask for had a clip (the voice index is every key listed above while it deals), and a held word that
   would be dealt has its end already, which its re-take is made and judged with. {key: end} */
function wrongCards() {
  const voiced = window.__tpVoiced;
  window.__tpVoiced = {};
  out.forEach((x) => { window.__tpVoiced[x.key] = 1; });
  try { return dealt(); } finally { window.__tpVoiced = voiced; }
}
function dealt() {
  const pics = {};
  C.grades().forEach((g) => C.units(g.code).forEach((u) => (u.nights || []).forEach((nt) => (nt.words || []).forEach((w) => {
    const k = w.pic || w.gn;
    (pics[k] = pics[k] || {})[C.fold(w.gn)] = 1;
  }))));
  const keys = Object.keys(pics);
  const found = {};
  C.grades().forEach((g) => C.sessions(g.code).forEach((s) => {
    if (s.kind !== 'night' || !s.ready) return;
    C.rhymePairs(s, true).forEach((p, i) => [[p.a, p.b], [p.b, p.a]].forEach(([cue, right], j) => keys.forEach((k) => {
      const ex = keys.filter((x) => x !== k);
      const seeds = Object.keys(pics[k]).length > 1 ? 16 : 1;
      for (let n = 0; n < seeds; n++) {
        C.rhymeFoils(cue, right, s, 1, 'inventory' + i + j + n, ex).forEach((w) => { found['w:' + C.fold(w.gn)] = lastWord(w.gn); });
      }
    })));
  }));
  return found;
}
/* each key's end, as one grade gives it to a rhyme word or the wrong cards give it, in every grade that lists the key
   (a poem's line keeps the end its own night gives it) */
const ends = wrongCards();
out.forEach((x) => { if (x.end && x.kind === 'word' && !ends[x.key]) ends[x.key] = x.end; });
out.forEach((x) => { if (!x.end && ends[x.key]) x.end = ends[x.key]; });
process.stdout.write(JSON.stringify(out, null, 1));

// The clip keys a unit needs (its words, the other words and the sentences its games deal, its rhyme bank's words, its
// say phrases, the lines of its texts, the pages of its story from the sky, what its tales say and the story a child
// makes), with their text and Spanish gloss: what inventory.js lists for a grade, for one unit of it
// (test_make_sound.py holds the one to the other). A night's text (night.text: a poem, a tongue twister or a song)
// gives each of its lines (kind 'line'); a poem's line also gives its last word (end), which the line's clip must end
// with, said whole (make_sound.py's check: the rhyme is heard). The rhyme game's words, the text's rhymes
// (night.text.rhymes, the night's own words) and its bank's (night.rhymeBank: pairs met before, maybe in another
// grade), are words with themselves as their end. The questions the big star asks about a text (night.text.asks) are
// phrases, and so are the tasks of a thing with a use (without it and whole) and what the big star asks about them, or
// about a recipe's steps (tpCourse.asksOf). A story's page, and a tale's (tpCourse.taleOf), has a key of its own, 's:'
// + the story + ':' + the page; a tale also gives its guess with its choices, and its questions with their whole
// answers; the story a child makes (tpCourse.makeOf) its questions, every choice and every line; and a night whose game
// says something as its last scene ends gives that line (tpCourse.GAME_END). The alternate lines of a text
// (night.text.alt: a tongue twister approved in case a line's clip is held) go to a list of their own, OUT-alt.json,
// and the questions that go with them (night.text.altAsks, which take the place of the asks once the alternate is
// swapped in) after them, as phrases, so that a swap has every clip it needs: made with make_sound.py into a folder of
// their own, they reach the app only once the lessons swap them in (then merge_clips.py from that folder). A key the
// main list has already (a question the alternate shares) stays there only. Without alternates, no such list is left
// beside OUT.json.
// Usage: node unit_keys.js PROJECT_DIR grade unitN OUT.json
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
const fs = require('fs');
const [P, g, un, out] = process.argv.slice(2);
['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => require(require('path').resolve(P, f)));
const SKY = require('path').resolve(P, 'tp-sky.js'); /* the stories of the sky */
if (fs.existsSync(SKY)) require(SKY);
const C = window.tpCourse;
const u = window.__tpGrades[g].units.find((x) => x.n === +un);
/* a poem line's last word (a rhyme word's: the word), as its clip must end with it: folded (lower case, one puso),
   without its punctuation */
const lastWord = (t) => { const ws = C.fold(t).replace(/[.,;:!?¿¡…"«»()]/g, ' ').trim().split(/\s+/); return ws[ws.length - 1] || ''; };
const items = []; const alts = []; const seen = new Map();
/* a word that a night of the grade teaches has that card's Spanish, though a sentence of another night says it too
   (inventory.js gives it the same) */
const card = {};
C.sessions(g).forEach((s) => { if (s.ready && s.kind === 'night') (s.data.words || []).forEach((w) => { const k = 'w:' + C.fold(w.gn); card[k] = card[k] || w.es; }); });
/* each key once; a poem's line that was listed before as a phrase, or a rhyme word listed before as a word, keeps its
   end there too (it is the same clip). A page of a story has a key of its own (own) */
const add = (list, t, es, kind, more, own) => {
  const key = own || 'w:' + C.fold(t);
  const had = seen.get(key);
  if (had) { if (more && more.end && !had.end) had.end = more.end; return; }
  const item = Object.assign({ grade: g, key, text: C.norm(t), kind, es: (kind === 'word' && card[key]) || es }, more);
  seen.set(key, item);
  list.push(item);
};
/* what a night's games deal and say that is no card of it: other words with the letters asked (night.more, and
   night.jars.more in the fireflies' jars), the sentences of the day (night.day), those to build (night.sentences), what the
   star game asks about each part of the rhea (night.stars), and what is done and why in the why game (night.whys) */
const others = (n) => [].concat(n.more || [], (n.jars || {}).more || [], n.day || [], n.sentences || [], n.stars || [], ...(n.whys || []).map((x) => [x, x.said]),
  (n.who || {}).list || [], (n.who || {}).says || [], (n.who || {}).asks || [], n.riddleAsks || [], ...(n.riddles || []).map((x) => [x.word].concat(x.lines.map((l) => (l.say ? { gn: l.say, es: l.es } : l)))),
  ...(n.verse ? [Object.keys(n.verse.ask).map((k) => n.verse.ask[k]), n.verse.who, n.verse.a, n.verse.b, n.verse.end] : []));
const line = (list, text, l) => {
  const gn = typeof l === 'string' ? l : l.gn;
  add(list, gn, typeof l === 'string' ? '' : l.es || '', 'line', text.kind === 'poem' ? { end: lastWord(gn) } : {});
};
u.nights.forEach((n) => {
  const text = n.text || {};
  (n.words || []).forEach((w) => add(items, w.gn, w.es, 'word'));
  others(n).forEach((w) => add(items, w.gn, w.es, /\s/.test(w.gn) ? 'phrase' : 'word'));
  /* the rhyme words, each its own end: the bank's, then the text's rhymes (tonight's words, listed above) */
  (n.rhymeBank || []).forEach((p) => (p || []).forEach((w) => { if (w && w.gn) add(items, w.gn, w.es, 'word', { end: lastWord(w.gn) }); }));
  (text.rhymes || []).forEach((p) => (p || []).forEach((gn) => {
    const w = (n.words || []).find((x) => C.fold(x.gn) === C.fold(gn));
    if (w) add(items, w.gn, w.es, 'word', { end: lastWord(w.gn) });
  }));
  /* a text's lines before the say phrases, which a text night makes of the same lines: each line is listed as a line */
  (text.lines || []).forEach((l) => line(items, text, l));
  /* a question whose Guarani is not written yet (its Spanish shows alone on the big star) has nothing to voice */
  (text.asks || []).forEach((a) => { if (a.gn) add(items, a.gn, a.es, 'phrase'); });
  /* whom a poem speaks of, asked and told once it has been said (text.who) */
  if (text.who) [[text.who.gn, text.who.es], [text.who.name, text.who.nameEs]].forEach((x) => add(items, x[0], x[1], 'phrase'));
  /* a thing's use, its task without the thing and whole, and the question about it, or about a recipe's step */
  (n.words || []).forEach((w) => { if (w.use) { add(items, w.use.gn, w.use.es, 'phrase'); add(items, w.use.full, w.use.fullEs, 'phrase'); } });
  const about = C.asksOf(n);
  if (about && !about.text) about.asks.forEach((a) => add(items, a.gn, a.es, 'phrase'));
  (n.say || []).forEach((p) => add(items, p.gn, p.es, 'phrase'));
  /* the pages of a story of the sky */
  const story = n.story && (window.__tpStories || {})[n.story];
  if (story) story.pages.forEach((p, i) => add(items, p.gn, p.es, 'story', {}, 's:' + n.story + ':' + (i + 1)));
  /* what the tale games say, each with the key the engine gives it: a page, a line, or one word (a card's name) */
  const say = (x, kind) => { if (x && x.gn) add(items, x.gn, x.es || '', kind || (/\s/.test(x.gn) ? 'phrase' : 'word'), {}, x.key); };
  const tale = C.taleOf && C.taleOf(n), make = C.makeOf && C.makeOf(n);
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
  const s = C.sessions(g).find((x) => x.data === n);
  /* the lines of the riddles' games that are no line of a lesson, and Mborevi'i's guesses (C.LINES, C.mineAsk) */
  Object.keys(C.LINES || {}).forEach((k) => {
    if (!['L1', 'L2', 'BI'].some((t) => C.gamesFor(s, t).indexOf(k) >= 0)) return;
    Object.keys(C.LINES[k]).map((x) => C.LINES[k][x]).concat(k === 'mine' ? C.mineOf(s).list.map(C.mineAsk) : []).forEach((l) => add(items, l.gn, l.es, 'phrase'));
  });
  Object.keys(C.GAME_END || {}).forEach((k) => {
    if (!['L1', 'L2', 'BI'].some((t) => C.gamesFor(s, t).indexOf(k) >= 0)) return;
    [C.GAME_END[k].first, C.GAME_END[k]].filter(Boolean).forEach((end) => add(items, end.gn, end.es, 'phrase'));
  });
});
/* the alternate lines, then their questions (a question with no Guarani yet has nothing to voice, as above) */
u.nights.forEach((n) => {
  const text = n.text || {};
  (text.alt || []).forEach((l) => line(alts, text, l));
  (text.altAsks || []).forEach((a) => { if (a.gn) add(alts, a.gn, a.es, 'phrase'); });
});
fs.writeFileSync(out, JSON.stringify(items, null, 1));
console.log(items.length + ' keys');
const altOut = out.replace(/(\.json)?$/i, '-alt.json');
if (alts.length) {
  fs.writeFileSync(altOut, JSON.stringify(alts, null, 1));
  const asked = alts.filter((x) => x.kind === 'phrase').length;
  console.log((alts.length - asked) + ' alternate lines and ' + asked + ' of their questions in ' + altOut + ' (made apart: in the app only once the lessons swap them in)');
} else if (fs.existsSync(altOut)) fs.unlinkSync(altOut);

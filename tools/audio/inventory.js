// Every clip the boards can ask for, per grade: the night's words and say-phrases ('w:' + fold), the words of its rhyme
// bank (night.rhymeBank: pairs met before, maybe in another grade, which the rhyme game names aloud: words, with their
// gloss), the lines of its text (night.text: a poem, a tongue twister or a song; kind 'line', and a poem's line with
// its last word, end, which the clip must end with) and the questions the big star asks about it (night.text.asks,
// phrases), the story pages ('s:' + story + ':' + page). Every rhyme word (the text's rhymes, night.text.rhymes, and
// the bank's) has itself as its end, so that its clip is heard to end with the whole word, its last syllable the rhyme.
// A text's alternate lines (night.text.alt) and their questions (night.text.altAsks) are not asked for until the
// lessons swap them in: unit_keys.js lists them apart. Prints JSON: [{grade, key, text, kind, es[, end]}]
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
const P = require('path').resolve(__dirname, '..', '..', 'project') + '/';
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require(P + f));
const C = window.tpCourse;
const out = []; const seen = {};
/* each key once per grade; a poem's line that was listed before as a phrase, or a rhyme word listed before as a word,
   keeps its end there too (one clip) */
function add(grade, key, text, kind, es, more) {
  const id = grade + '|' + key;
  if (seen[id]) { if (more && more.end && !seen[id].end) seen[id].end = more.end; return; }
  seen[id] = Object.assign({ grade, key, text: C.norm(text), kind, es: es || '' }, more);
  out.push(seen[id]);
}
/* a poem line's last word (a rhyme word's: the word), as its clip must end with it: folded (lower case, one puso),
   without its punctuation */
const lastWord = (t) => { const ws = C.fold(t).replace(/[.,;:!?¿¡…"«»()]/g, ' ').trim().split(/\s+/); return ws[ws.length - 1] || ''; };
const VOICE_ES = { hello: "¡Hola! Me llamo Mborevi'i.", good: '¡Muy bien!', again: 'Probá otra vez.', star: 'Ganaste una estrella.', big: '¡La estrella grande brilla!', joy: '¡Felicitaciones!', first: '¿Qué pasó primero?' };
C.grades().forEach((g) => {
  C.sessions(g.code).forEach((s) => {
    if (!s.ready) return;
    if (s.kind === 'night') {
      const text = s.data.text || {};
      (s.data.words || []).forEach((w) => add(g.code, 'w:' + C.fold(w.gn), w.gn, 'word', w.es));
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
      (s.data.say || []).forEach((p) => add(g.code, 'w:' + C.fold(p.gn), p.gn, 'phrase', p.es));
      if (s.data.story) {
        const st = (window.__tpStories || {})[s.data.story];
        if (st) st.pages.forEach((p, i) => add(g.code, 's:' + s.data.story + ':' + (i + 1), p.gn, 'story', p.es));
      }
    } else {
      C.unitWords(g.code, s.unit).forEach((w) => add(g.code, 'w:' + C.fold(w.gn), w.gn, 'word', w.es));
    }
  });
});
Object.keys(C.VOICE).forEach((k) => add('ui', 'u:' + C.fold(C.VOICE[k]), C.VOICE[k], 'line', VOICE_ES[k]));
process.stdout.write(JSON.stringify(out, null, 1));

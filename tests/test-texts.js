/* The texts of the lessons (2.º grado's unit 6: a poem with two rhymes, a tongue twister, a greeting song; 3.º grado's
   unit 6: a poem of four comparisons) and what the engine makes of them, in Node. Every line: its syllables (sy) spell it (gn), case and punctuation aside, word for
   word; one stressed syllable in each word but a short word such as ha or che, where the written accent says (else the
   last); a word that is a card keeps the card's syllables; no written accent on a word's last vowel (the Academia's
   rule, by the vowel: purahéi, pu·ra·héi, has its accent on the é before its last vowel, in its last syllable), nor on
   a card of the texts' nights or of their rhyme bank; who says it; the say game says the text's lines (lyric); a cloze
   is on the child's line and shows one of tonight's cards that has a picture. Each kind's own rules: the poem (four
   lines, AABB, each line ending in its card bare, the rhyme words stressed last and ending the same, by the vowel
   alone where the night plays no game of rhymes, 5 to 8 syllables, a couplet's lines within one, at most three pickups
   before a stress, the child's lines with their cloze on the rhyme word; if it asks whom it is of, a name and a picture
   that no line has); the tongue twister (two lines, the second the first's words in another order, 4 to 6 words, 10 to 14
   syllables, at least three words in mb with three vowels after it, at most one puso, groups of five syllables at most,
   34 characters at most; its alternate lines too); the song (four lines of three stresses with mbyja in each; the
   second and the fourth, the refrain, the same, 6 to 8 syllables with three pickups at most; the first and the third a
   greeting the app teaches, said and never on the beat, 6 to 10 syllables). The rhymes and the rhyme bank end the
   same (tpCourse.rhymeTail) and their words have pictures, clips, and the glosses where the app teaches them; the big
   star's questions about a line, and those that go with the alternate lines, have pictures and no look-alikes. 2.º
   grado's unit 6 and its games' strings are the settled ones, string for string (docs/g2-unit6-check.json, «final»).
   Then the engine: tpCourse.textParts on every line; tpCourse.beats (every stressed syllable on a beat, no other
   syllable on one, the lights one after the other, the count-in, the held and rest beats, the run's length, the
   song's refrain four beats); tpCourse.tempo (its floors, its factors: Guarani at home ends faster than the voice,
   Guarani as a second language as fast); the rhyme game's rounds and wrong cards over many plays (every rule), the
   big star's rhyme question and line questions; tpCourse.listenSeq on a sound stub (order, gaps, a written slot with
   the voice off or no clip, the wait for a clip on its way, stop and cancel); the games of the unit, and gamesFor's
   fallbacks; tpCourse.sampleOf; tpCourse.gradeReady. Fails (exit code 1) on any problem. */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const C = window.tpCourse;
const problems = [];
const bad = (what) => { if (problems.length < 300) problems.push(what); };
const PICS = window.__tpPics;
const INDEX = window.__tpVoiced;
const pictured = (key) => !!PICS[key];
/* a word whose clip a listener has taken out since («Suena mal»: records.js) */
const { out: OUT, lost: LOST } = require('./records.js');

/* ---------- the texts of the lessons ---------- */
const nights = [].concat(...C.ORDER().map((g) => C.sessions(g))).filter((s) => s.kind === 'night' && s.ready && C.textOf(s));
const byKind = {};
nights.forEach((s) => { (byKind[C.textOf(s).kind] = byKind[C.textOf(s).kind] || []).push(s); });
['poem', 'twister', 'song'].forEach((k) => { if (!(byKind[k] || []).length) bad('no night has a text of the kind ' + k); });
nights.forEach((s) => { if (['poem', 'twister', 'song'].indexOf(C.textOf(s).kind) < 0) bad(s.id + ': a text of the kind «' + C.textOf(s).kind + '»'); });

/* letters as the chips count them: a vowel with its marks, the puso, ñ, g̃ (not the punctuation), lowercase */
const base = (ch) => ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
const isLetter = (ch) => { const b = base(ch); return b === "'" || b.toLowerCase() !== b.toUpperCase(); };
const lettersOf = (t) => C.chars(t).filter(isLetter).join('').toLowerCase();
const wordsOf = (gn) => C.norm(gn).trim().split(/\s+/).map(lettersOf).filter(Boolean);
const ACUTE = /[áéíóúýÁÉÍÓÚÝ]/;
/* «-icha» («como»: yvytúicha, como el viento) is never stressed: the voice falls before it, where the word has its
   accent, or its tilde, which then does for one (mitãicha) */
const TILDE = /[ãẽĩõũỹ]/i, LIKE = /[ãẽĩõũỹ]icha$/i;
/* the short words that are never stressed: a pickup of the word after them */
const FUNCTION = ['ha', 'che', 'nde', 'ne', 'ko', 'pe'];
/* the Academia's rule, by the vowel: a word whose voice falls on its last vowel has no written accent, so none is on
   the last vowel. A last syllable may carry one before its last vowel: purahéi, pu·ra·héi, is stressed on the é, and
   its last vowel, i, shares that syllable (like ramói and jarýi) */
const accentOnLastVowel = (word) => { const vs = C.chars(word).filter((ch) => 'aeiouy'.indexOf(base(ch).toLowerCase()) >= 0); return vs.length > 0 && ACUTE.test(vs[vs.length - 1]); };
/* every card's syllables, by the word (one word only): a text's word that is a card keeps them (peteĩ is pe·teĩ) */
const splits = {}, cards = {};
C.ORDER().forEach((g) => C.units(g).forEach((u) => (u.nights || []).forEach((n) => (n.words || []).forEach((w) => {
  const t = C.fold(w.gn);
  (cards[t] = cards[t] || []).push(Object.assign({ grade: g, unit: u.n }, w));
  if (w.syl && !/\s/.test(t)) (splits[t] = splits[t] || new Set()).add(w.syl.join('·').toLowerCase());
}))));

/* one line of a text: its notation, its stresses, its card words, who says it */
function checkLine(l, where, kind) {
  if (typeof l.gn !== 'string' || !l.gn || typeof l.sy !== 'string' || !l.sy || typeof l.es !== 'string' || !l.es) { bad(where + ': a line needs gn, sy and es: ' + JSON.stringify(l)); return; }
  const sws = C.norm(l.sy).trim().split(/\s+/), gws = wordsOf(l.gn);
  if (sws.some((w) => !w || w.split('·').some((p) => !p))) bad(where + ': «' + l.sy + '» has an empty syllable');
  if (sws.length !== gws.length) bad(where + ': sy has ' + sws.length + ' words, «' + l.gn + '» ' + gws.length);
  if (lettersOf(l.sy.replace(/[·\s]/g, '')) !== lettersOf(l.gn)) bad(where + ': sy «' + l.sy + '» does not spell «' + l.gn + '»');
  sws.forEach((sw, i) => {
    const parts = sw.split('·'), caps = parts.filter((p) => p !== p.toLowerCase()), low = sw.toLowerCase();
    if (lettersOf(sw.replace(/·/g, '')) !== gws[i]) bad(where + ': the syllables «' + sw + '» do not spell «' + gws[i] + '»');
    if (caps.length > 1) bad(where + ': «' + sw + '» has ' + caps.length + ' stressed syllables');
    if (parts.length > 1 && caps.length !== 1) bad(where + ': «' + sw + '» (more than one syllable) has no stressed syllable');
    if (parts.length === 1 && !caps.length && FUNCTION.indexOf(low) < 0) bad(where + ': «' + sw + '» is unstressed, and is not a short word that never is');
    if (FUNCTION.indexOf(low) >= 0 && caps.length) bad(where + ': «' + sw + '», a short word, is stressed');
    if (parts.length > 1) {
      const like = LIKE.test(sw.replace(/·/g, '')), accent = parts.findIndex((p) => ACUTE.test(p) || (like && TILDE.test(p))), stressed = parts.findIndex((p) => p !== p.toLowerCase());
      if (stressed !== (accent >= 0 ? accent : parts.length - 1)) bad(where + ': «' + sw + '» is stressed on «' + parts[stressed] + '», not where its written accent says (else on the last syllable)');
    }
    if (accentOnLastVowel(sw.replace(/·/g, ''))) bad(where + ': «' + sw + '» has a written accent on its last vowel');
    const card = splits[low.replace(/·/g, '')];
    if (card && !card.has(low)) bad(where + ': «' + sw + '» is a card of the app split ' + [...card].join(' or '));
  });
  const P = C.textParts(l);
  if (!P.ok) bad(where + ': tpCourse.textParts cannot cut «' + l.gn + '» by «' + l.sy + '»');
  if (kind === 'twister' ? l.who !== undefined : ['mborevi', 'nde'].indexOf(l.who) < 0) bad(where + ': who is «' + l.who + '»' + (kind === 'twister' ? ' (a tongue twister is said by the child alone)' : ', not mborevi or nde'));
  if (l.cloze !== undefined && (l.who !== 'nde' || !(l.cloze >= 0 && l.cloze < gws.length))) bad(where + ': a cloze on «' + l.gn + '» (' + l.who + ', word ' + l.cloze + ')');
  return P;
}
const pickups = (P) => Math.max(0, ...P.groups.map((g) => g.n));
const sylls = (P) => P.syl.length;

/* the tongue twister's rules, as problems (also run on its alternate lines, and on a broken text to see they catch it) */
function twisterRules(lines, where) {
  const out = [];
  if (lines.length !== 2) { out.push(where + ': ' + lines.length + ' lines, not 2'); return out; }
  const ws = lines.map((l) => wordsOf(l.gn));
  if (ws[0].slice().sort().join(' ') !== ws[1].slice().sort().join(' ') || ws[0].join(' ') === ws[1].join(' ')) out.push(where + ': the second line is not the first one\'s words in another order');
  lines.forEach((l, i) => {
    const at = where + ' line ' + (i + 1), w = ws[i], P = C.textParts(l);
    if (w.length < 4 || w.length > 6) out.push(at + ': ' + w.length + ' words (4 to 6)');
    if (sylls(P) < 10 || sylls(P) > 14) out.push(at + ': ' + sylls(P) + ' syllables (10 to 14)');
    if (C.chars(C.norm(l.gn)).length > 34) out.push(at + ': ' + C.chars(C.norm(l.gn)).length + ' characters (34 at most)');
    const mb = w.filter((x) => /^mb/.test(x));
    if (mb.length < 3 || w.length - mb.length > 2) out.push(at + ': ' + mb.length + ' words in mb, ' + (w.length - mb.length) + ' others (3 at least, 2 at most)');
    const vowels = new Set(mb.map((x) => base(C.chars(x).slice(2).find((c) => 'aeiouy'.indexOf(base(c)) >= 0) || '')));
    if (vowels.size < 3) out.push(at + ': ' + vowels.size + ' vowels after mb (3 at least)');
    if ((C.norm(l.gn).match(/'/g) || []).length > 1) out.push(at + ': more than one puso');
    P.groups.forEach((g) => { if (g.to - g.from + 1 > 5) out.push(at + ': a stress group of ' + (g.to - g.from + 1) + ' syllables (5 at most): ' + P.syl.slice(g.from, g.to + 1).join(' ')); });
  });
  return out;
}
/* a word of the app by how it is written, with its picture */
const card = (gn) => (cards[C.fold(gn)] || [])[0];

nights.forEach((s) => {
  const n = s.data, t = n.text, where = s.id + ' (' + t.kind + ')';
  const tonight = (n.words || []).map((w) => C.word(w));
  const mine = (gn) => tonight.find((w) => C.fold(w.gn) === C.fold(gn));
  const parts = (t.lines || []).map((l, i) => checkLine(l, where + ' line ' + (i + 1), t.kind));
  /* the say game says the text: lyric() */
  const said = (t.lines || []).map((l) => Object.assign({ gn: l.gn, es: l.es }, l.who === 'mborevi' ? { who: 'mborevi' } : {}, typeof l.cloze === 'number' ? { cloze: l.cloze } : {}, l.pic ? { pic: l.pic } : {}));
  if (JSON.stringify(n.say) !== JSON.stringify(said)) bad(where + ': its say lines are not its text\'s lines (lyric)');
  /* a cloze shows one of tonight's cards, which has a picture */
  (t.lines || []).forEach((l, i) => {
    if (l.cloze === undefined) return;
    const w = mine(wordsOf(l.gn)[l.cloze] || '');
    if (!w || !pictured(w.picKey)) bad(where + ' line ' + (i + 1) + ': its cloze «' + wordsOf(l.gn)[l.cloze] + '» is not one of tonight\'s cards with a picture');
  });
  if (parts.some((P) => !P)) return;
  if (t.kind === 'poem') {
    if (t.lines.length !== 4) bad(where + ': ' + t.lines.length + ' lines, not 4');
    const ends = t.lines.map((l) => { const w = wordsOf(l.gn); return w[w.length - 1]; });
    const endCards = ends.map(mine);
    ends.forEach((e, i) => { if (!endCards[i]) bad(where + ' line ' + (i + 1) + ': it ends in «' + e + '», which is not one of tonight\'s cards as it is (bare)'); });
    parts.forEach((P, i) => {
      const at = where + ' line ' + (i + 1);
      if (sylls(P) < 5 || sylls(P) > 8) bad(at + ': ' + sylls(P) + ' syllables (5 to 8)');
      if (P.stress[P.stress.length - 1] !== P.syl.length - 1) bad(at + ': its rhyme word is not stressed on its last syllable');
      if (pickups(P) > 3) bad(at + ': ' + pickups(P) + ' syllables before a stress (3 at most)');
      const l = t.lines[i], who = i % 2 ? 'nde' : 'mborevi';
      if (l.who !== who) bad(at + ': said by ' + l.who + ', not ' + who);
      if (who === 'nde' && l.cloze !== wordsOf(l.gn).length - 1) bad(at + ': the child\'s line has no cloze on its last word (' + l.cloze + ')');
      if (who !== 'nde' && l.cloze !== undefined) bad(at + ': a cloze on Mborevi\'i\'s line');
    });
    [[0, 1], [2, 3]].forEach(([a, b]) => { if (Math.abs(sylls(parts[a]) - sylls(parts[b])) > 1) bad(where + ': lines ' + (a + 1) + ' and ' + (b + 1) + ' differ by more than one syllable'); });
    if (endCards.every(Boolean)) {
      /* (couplets that the rhyme game asks end the same from their last consonant on; else in the same vowel) */
      const rhymed = ['L1', 'L2', 'BI'].some((track) => C.gamesFor(s, track).indexOf('rhyme') >= 0);
      if (rhymed && !t.rhymes) bad(where + ': its night plays the rhyme game, and it names no rhymes');
      const tail = endCards.map((w) => (t.rhymes ? C.rhymeTail(w) : C.lastVowel(w)));
      if (tail[0] !== tail[1] || tail[2] !== tail[3] || tail[0] === tail[2]) bad(where + ': not AABB: the lines end in ' + tail.join(', '));
      const want = [[ends[0], ends[1]], [ends[2], ends[3]]];
      if (t.rhymes && JSON.stringify(t.rhymes.map((p) => p.map((x) => C.fold(x)))) !== JSON.stringify(want)) bad(where + ': its rhymes ' + JSON.stringify(t.rhymes) + ' are not its two couplets\' rhyme words ' + JSON.stringify(want));
    }
    if (t.who) {
      const k = t.who.pic, seen = t.lines.map((l) => l.pic).concat(tonight.map((w) => w.picKey));
      if (!t.who.gn || !t.who.es || !t.who.name || !t.who.nameEs || !pictured(k)) bad(where + ': whom it is of: ' + JSON.stringify(t.who));
      if (seen.indexOf(k) >= 0) bad(where + ': the picture of whom it is of, ' + k + ', is one of tonight\'s, and tells it');
    }
    t.lines.forEach((l, i) => { if (l.pic && !pictured(l.pic)) bad(where + ' line ' + (i + 1) + ': its picture ' + l.pic + ' is not drawn'); });
  } else if (t.kind === 'twister') {
    twisterRules(t.lines, where).forEach(bad);
    if (t.alt) twisterRules(t.alt, where + ' (alt)').forEach(bad);
    if (t.alt) t.alt.forEach((l, i) => checkLine(l, where + ' alt line ' + (i + 1), 'twister'));
  } else if (t.kind === 'song') {
    if (t.lines.length !== 4) bad(where + ': ' + t.lines.length + ' lines, not 4');
    if (JSON.stringify(t.lines[1]) !== JSON.stringify(t.lines[3])) bad(where + ': lines 2 and 4 (the refrain) differ');
    /* the greetings (Mborevi'i's lines) are never on the beat: the voice says them, and then the child, as greetings
       are said, so they keep no measure but their three stresses, and are as long as the longest of them (10
       syllables); the refrain is on the beat, and keeps it */
    const GREETINGS = ['maitei', 'tandepyhare porãite', "mba'éichapa neko'ẽ", "mba'éichapa ndeka'aru", 'jajotopáta'];
    GREETINGS.forEach((g) => { if (!cards[g]) bad('the greeting «' + g + '» is no card of the app'); });
    parts.forEach((P, i) => {
      const at = where + ' line ' + (i + 1), l = t.lines[i], f = ' ' + C.fold(l.gn).replace(/[.,;:!?¿¡]/g, ' ').replace(/\s+/g, ' ') + ' ';
      const greets = i % 2 === 0, most = greets ? 10 : 8;
      if (sylls(P) < 6 || sylls(P) > most) bad(at + ': ' + sylls(P) + ' syllables (6 to ' + most + ')');
      if (P.groups.length !== 3) bad(at + ': ' + P.groups.length + ' stresses (3)');
      if (!greets && pickups(P) > 3) bad(at + ': ' + pickups(P) + ' syllables before a stress (3 at most)');
      if (f.indexOf(' mbyja ') < 0) bad(at + ': no mbyja');
      if (greets && !GREETINGS.some((g) => f.indexOf(' ' + g + ' ') >= 0)) bad(at + ': no greeting the app teaches');
      if (l.who !== (i % 2 ? 'nde' : 'mborevi')) bad(at + ': said by ' + l.who);
    });
  }
  /* the rhymes and the rhyme bank: the two words of a pair end the same, stressed last, with pictures and clips; the
     bank's words met before, as their units teach them */
  const pairs = (t.rhymes || []).map((p) => [mine(p[0]), mine(p[1]), 'rhyme']).concat((n.rhymeBank || []).map((p) => [C.word(p[0]), C.word(p[1]), 'bank']));
  pairs.forEach(([a, b, what]) => {
    if (!a || !b) { bad(where + ': a ' + what + ' pair with a word that is not one of tonight\'s'); return; }
    const at = where + ' ' + what + ' «' + a.gn + '» / «' + b.gn + '»';
    if (C.rhymeTail(a) !== C.rhymeTail(b)) bad(at + ': they end in ' + C.rhymeTail(a) + ' and ' + C.rhymeTail(b));
    if (ACUTE.test(a.gn) || ACUTE.test(b.gn)) bad(at + ': a word not stressed on its last syllable');
    if (a.picKey === b.picKey || C.alike(a.picKey, b.picKey)) bad(at + ': the same picture, or two that look alike');
    [a, b].forEach((w) => {
      if (!pictured(w.picKey)) bad(at + ': «' + w.gn + '» has no picture');
      if (!C.voiced(w) && !OUT(w)) bad(at + ': «' + w.gn + '» has no clip (the rhyme game names its cards)');
      if (/\s/.test(C.fold(w.gn))) bad(at + ': «' + w.gn + '» is not one word');
    });
  });
  (n.rhymeBank || []).forEach((p) => p.forEach((w) => {
    const taught = (cards[C.fold(w.gn)] || []).filter((x) => C.ORDER().indexOf(x.grade) < C.ORDER().indexOf(s.grade) || (x.grade === s.grade && x.unit < s.unit));
    const same = taught.some((x) => x.gn === w.gn && x.es === w.es && (x.pic || x.gn) === (w.pic || w.gn) && JSON.stringify(x.syl) === JSON.stringify(w.syl));
    if (!same) bad(where + ' rhyme bank: «' + w.gn + '» («' + w.es + '») is not a card met before, as its unit teaches it');
  }));
  /* the cards of a text night and of its rhyme bank keep the Academia's rule too (purahéi passes) */
  (n.words || []).concat(...(n.rhymeBank || [])).forEach((w) => {
    if (C.norm(w.gn).split(/\s+/).some(accentOnLastVowel)) bad(where + ': the card «' + w.gn + '» has a written accent on a last vowel');
  });
  /* the big star's questions about a line, and those that go with the alternate lines (altAsks, on the alternate's
     lines): the answer and the others are words with pictures, none alike */
  [['ask', t.asks, t.lines], ['alternate\'s ask', t.altAsks, t.alt]].forEach(([what, asks, lines]) => (asks || []).forEach((a, i) => {
    const at = where + ' ' + what + ' ' + (i + 1);
    if (!lines || !(a.line >= 0 && a.line < lines.length) || typeof a.gn !== 'string' || !a.es) bad(at + ': its line, gn or es is missing: ' + JSON.stringify(a));
    const ws = [a.right].concat(a.foils || []).map((gn) => [gn, card(gn)]);
    ws.forEach(([gn, w]) => { if (!w || !pictured(w.pic || w.gn)) bad(at + ': «' + gn + '» is no word of the app with a picture'); });
    if ((a.foils || []).length < 2) bad(at + ': ' + (a.foils || []).length + ' words to choose among (2 at least)');
    const keys = ws.filter((x) => x[1]).map(([, w]) => w.pic || w.gn);
    keys.forEach((k, x) => keys.forEach((k2, y) => { if (x < y && (k === k2 || C.alike(k, k2))) bad(at + ': «' + k + '» and «' + k2 + '» look alike'); }));
  }));
});
/* the rules catch a broken text: a line of three words, the same order twice */
{
  const broken = [{ gn: 'Mborevi ha mbeju,', sy: 'mbo·re·VI ha mbe·JU' }, { gn: 'Mborevi ha mbeju.', sy: 'mbo·re·VI ha mbe·JU' }];
  const said = twisterRules(broken, 'a broken tongue twister');
  if (said.length < 4) bad('the tongue twister\'s rules pass a broken one: ' + said.join('; '));
}

/* ---------- the strings of the texts' unit and of their games: NFC, with the ASCII puso ---------- */
{
  const PUSO_LIKE = /[’‘ʼ´`ʹʻ]/;
  const strings = [];
  const walk = (x) => { if (typeof x === 'string') strings.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.keys(x).forEach((k) => walk(x[k])); };
  nights.forEach((s) => { walk(C.unit(s.grade, s.unit)); });
  ['rhyme', 'twister', 'song'].forEach((k) => walk(C.GAMES[k]));
  walk(C.TEXT_UI);
  strings.forEach((t) => {
    if (t.normalize('NFC') !== t) bad('«' + t + '» is not an NFC string');
    if (PUSO_LIKE.test(t)) bad('«' + t + '» has a puso (or an accent) that is not the ASCII \'');
  });
  if (strings.length < 50) bad('only ' + strings.length + ' strings found in the texts\' unit');
}

/* ---------- 2.º grado unit 6: its games on each track; its cards are the app's own (their glosses as they are taught),
   but for the new purahéi, pu·ra·héi ---------- */
{
  const [n1, n2, n3] = C.sessions('g2').filter((s) => s.unit === 6 && s.kind === 'night');
  const want = { L1: ['meet+rhyme+say', 'meet+build+twister', 'meet+pairs+song'], L2: ['meet+rhyme+say', 'meet+build+twister', 'meet+catch+song'], BI: ['meet+rhyme+say', 'meet+build+twister', 'meet+catch+song'] };
  ['L1', 'L2', 'BI'].forEach((t) => {
    [n1, n2, n3].forEach((s, i) => { const got = s ? C.gamesFor(s, t).join('+') : 'none'; if (got !== want[t][i]) bad('g2 unit 6 night ' + (i + 1) + ' ' + t + ': ' + got + ', not ' + want[t][i]); });
    if (n3 && C.skillOf('catch', n3, t) !== "amoñe'ẽ") bad('g2 unit 6 night 3 ' + t + ': the catch game counts as ' + C.skillOf('catch', n3, t) + ', not reading (2.º grado is read)');
    if (n1 && C.skillOf('rhyme', n1, t) !== 'ahendu') bad('the rhyme game does not count as listening on ' + t);
    if (n2 && n3 && (C.skillOf('twister', n2, t) !== "añe'ẽ" || C.skillOf('song', n3, t) !== "añe'ẽ")) bad('the tongue twister or the song does not count as speaking on ' + t);
  });
  C.unitWords('g2', 6).forEach((w) => {
    if (w.gn === 'purahéi') { if (JSON.stringify(w.syl) !== JSON.stringify(['pu', 'ra', 'héi']) || w.pic !== 'purahéi') bad('purahéi is split ' + JSON.stringify(w.syl) + ', not pu·ra·héi, or its picture is not purahéi'); return; }
    const elsewhere = (cards[C.fold(w.gn)] || []).filter((x) => !(x.grade === 'g2' && x.unit === 6));
    if (!elsewhere.length) bad('«' + w.gn + '» of unit 6 is no card the app teaches elsewhere');
    else if (!elsewhere.some((x) => x.es === w.es && (x.pic || x.gn) === (w.pic || w.gn) && (!x.syl || !w.syl || x.syl.join('·') === w.syl.join('·')))) bad('«' + w.gn + '» of unit 6 («' + w.es + '», ' + w.pic + ') is not as the app teaches it elsewhere');
  });
}

/* ---------- 2.º grado unit 6 is the settled one, string for string (docs/g2-unit6-check.json, «final»): its titles; its
   cards (the new picture keyed without «new:», no syllables for a card of two words); its lines (who «none» and
   cloze -1 are left out); its rhymes, alternate lines, questions and rhyme bank; the alternate's question (altAsks), as
   the alternate's note gives it, with the question's answer and choices; and the strings of its games (C.GAMES,
   C.TEXT_UI), but for two: the kickers' Spanish, stored in mixed case (Poesía), is compared in capitals, as the boards
   show it and the record writes it, and the child's chip keeps the app's Spanish for the child's part, «Tu parte» (the
   record's «Vos» glosses nde) ---------- */
{
  const settled = JSON.parse(require('fs').readFileSync('docs/g2-unit6-check.json', 'utf8')).final;
  const u = C.unit('g2', 6) || { nights: [] };
  const same = (where, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad('g2 unit 6 ' + where + ': ' + JSON.stringify(a) + ', settled ' + JSON.stringify(b)); };
  const asCard = (w) => ({ gn: w.gn, es: w.es, pic: w.pic.replace(/^new:/, ''), syl: (w.syl || []).length ? w.syl : undefined });
  const mine = (w) => ({ gn: w.gn, es: w.es, pic: w.pic, syl: w.syl });
  const asLine = (l) => Object.assign({ gn: l.gn, sy: l.sy, es: l.es }, l.who && l.who !== 'none' ? { who: l.who } : {}, l.cloze >= 0 ? { cloze: l.cloze } : {});
  const asAsk = (a) => ({ line: a.line, gn: a.gn, es: a.es, right: a.right, foils: a.foils });
  same('title', [u.gn, u.es], [settled.unit.gn, settled.unit.es]);
  same('nights', u.nights.length, settled.nights.length);
  settled.nights.forEach((sn, i) => {
    const n = u.nights[i] || {}, t = n.text || {}, st = sn.text, at = 'night ' + (i + 1);
    same(at + ' title', [n.gn, n.es], [sn.gn, sn.es]);
    same(at + ' cards', (n.words || []).map(mine), sn.words.map(asCard));
    same(at + ' text', [t.kind, t.lines, t.rhymes, t.alt, t.asks || []], [st.kind, st.lines.map(asLine), st.rhymes, st.alt && st.alt.map(asLine), (st.asks || []).map(asAsk)]);
    if (!st.alt) { if (t.altAsks) bad('g2 unit 6 ' + at + ': a question for alternate lines it has not'); return; }
    /* the alternate's note names the question that goes with it («Mba'épa ombojy?» · «¿Qué cocinan?»), with the answer
       and the choices of the question it replaces */
    const said = st.alt.map((l) => l.note || '').join(' ');
    if ((t.altAsks || []).length !== (st.asks || []).length) bad('g2 unit 6 ' + at + ': ' + (t.altAsks || []).length + ' questions for the alternate lines, for ' + (st.asks || []).length + ' questions');
    (t.altAsks || []).forEach((a, k) => {
      const of = (st.asks || [])[k] || {};
      if (said.indexOf('«' + a.gn + '» · «' + a.es + '»') < 0) bad('g2 unit 6 ' + at + ': the alternate\'s question «' + a.gn + '» · «' + a.es + '» is not the one its note gives');
      same(at + ' the alternate\'s question ' + (k + 1), [a.line, a.right, a.foils], [of.line, of.right, of.foils]);
    });
  });
  same('rhyme bank', (u.nights[0] && u.nights[0].rhymeBank || []).map((p) => p.map(mine)), settled.rhymeBank.map((p) => [asCard(p.a), asCard(p.b)]));
  const UI = { 'game-rhyme': C.GAMES.rhyme, 'game-twister': C.GAMES.twister, 'game-song': C.GAMES.song, 'rhyme-ask': C.TEXT_UI.rhymeAsk,
    'kicker-poem': C.TEXT_UI.poem, 'kicker-twister': C.TEXT_UI.twister, 'kicker-song': C.TEXT_UI.song, 'listen-all': C.TEXT_UI.all,
    'singer-nde': C.TEXT_UI.you, 'tempo-1': C.TEXT_UI.tempo[0], 'tempo-2': C.TEXT_UI.tempo[1], 'tempo-3': C.TEXT_UI.tempo[2] };
  settled.ui.forEach((x) => {
    const o = UI[x.id];
    if (!o) { bad('g2 unit 6: the settled game string «' + x.id + '» has no place in C.GAMES or C.TEXT_UI'); return; }
    const es = /^kicker-/.test(x.id) ? o.es.toUpperCase() : x.id === 'singer-nde' ? x.es : o.es;
    same('game string ' + x.id, [o.gn, es], [x.gn, x.es]);
  });
  if (C.TEXT_UI.you.es !== 'Tu parte') bad('the child\'s chip in the song is «' + C.TEXT_UI.you.es + '» in Spanish, not the app\'s «Tu parte»');
}

/* ---------- tpCourse.textParts: chips cut from gn (its case kept), stress groups that cover the line ---------- */
nights.forEach((s) => C.textLines(s).forEach((l, i) => {
  const at = s.id + ' line ' + (i + 1), P = C.textParts(l);
  if (C.textParts(Object.assign({}, l)) !== P) bad(at + ': tpCourse.textParts is not made once per line');
  if (P.words.length !== C.norm(l.gn).trim().split(/\s+/).length) bad(at + ': ' + P.words.length + ' words');
  if (P.words.map((w) => w.pre + w.chips.map((c) => c.t).join('') + w.post).join(' ') !== C.norm(l.gn).trim()) bad(at + ': the chips and the punctuation do not give back «' + l.gn + '»');
  if (P.words.some((w) => w.chips.some((c) => !c.t || !lettersOf(c.t) || lettersOf(c.t) !== c.t.toLowerCase().replace(/[^\p{L}']/gu, '')))) bad(at + ': a chip holds punctuation, or is empty');
  if (P.syl.join('') !== P.words.map((w) => w.text).join('')) bad(at + ': syl is not the chips in order');
  if (JSON.stringify(P.stress) !== JSON.stringify(P.groups.map((g) => g.at))) bad(at + ': the stresses are not the groups\'');
  P.groups.forEach((g, k) => {
    if (g.from !== (k ? P.groups[k - 1].to + 1 : 0) || g.n !== g.at - g.from || g.b !== (g.n > 3 ? 2 : 1) || g.to !== g.at + g.tail || (g.tail && k < P.groups.length - 1)) bad(at + ': stress group ' + (k + 1) + ' is ' + JSON.stringify(g));
  });
  if (!P.groups.length || P.groups[P.groups.length - 1].to !== P.syl.length - 1) bad(at + ': the groups do not cover the line');
  P.words.forEach((w) => w.chips.forEach((c) => { const g = P.groups[c.g]; if (!g || c.k < g.from || c.k > g.to || c.stress !== (c.k === g.at)) bad(at + ': chip «' + c.t + '» is in group ' + c.g); }));
}));

/* ---------- tpCourse.beats: one beat per stress group, the stress on the beat ---------- */
/* lines of the app's own words, to try what the texts do not have: a stress before the line's end (Jajotopáta, its
   «ta» after it), followed by a line of three pickups (mbarakaja), and a group of more than three pickups alone in its
   line (urukure'a, two beats) */
const TRY = [{ gn: 'Jajotopáta', sy: 'ja·jo·to·PÁ·ta' }, { gn: 'mbarakaja', sy: 'mba·ra·ka·JA' }, { gn: "urukure'a", sy: "u·ru·ku·re·'A" }];
function checkRun(lines, opts, where) {
  const run = C.beats(lines, opts), again = C.beats(lines, opts);
  if (JSON.stringify(run) !== JSON.stringify(again)) bad(where + ': two runs of the same lines differ');
  const parts = lines.map((l) => C.textParts(l)), P = opts.P, count = opts.count || 0, hold = opts.hold || 0, rest = opts.rest || 0;
  const groups = parts.reduce((n, p) => n + p.groups.length, 0);
  const at = run.ticks.map((t) => t.at);
  if (at.some((x, i) => i && x < at[i - 1])) bad(where + ': the ticks are not in order');
  if (new Set(at).size !== at.length) bad(where + ': two ticks at once');
  const kinds = (k) => run.ticks.filter((t) => t.kind === k);
  const counts = kinds('count');
  if (counts.length !== count || counts.some((t, i) => run.ticks[i] !== t || t.n !== count - i || t.f !== 1047 || t.dur !== 60 || t.gain !== 0.05 || t.f2) || (count && counts[0].at !== 0)) bad(where + ': the count-in is ' + JSON.stringify(counts));
  if (counts.some((t, i) => Math.abs(t.at - i * P) > 1)) bad(where + ': the count-in is not on the beat');
  const stress = kinds('stress');
  if (stress.length !== groups || stress.some((t) => t.f !== 784 || t.dur !== 70 || t.gain !== 0.09 || t.f2 !== 1568 || t.g2 !== 0.03)) bad(where + ': ' + stress.length + ' stressed beats for ' + groups + ' groups, or not as they sound');
  const soft = run.ticks.filter((t) => ['hold', 'rest', 'inner'].indexOf(t.kind) >= 0);
  if (soft.some((t) => t.f !== 784 || t.dur !== 50 || t.gain !== 0.04 || t.f2)) bad(where + ': a soft tick does not sound as one');
  if (run.ticks.length !== counts.length + stress.length + soft.length) bad(where + ': a tick of another kind');
  const withGroups = parts.filter((p) => p.groups.length).length;
  if (kinds('hold').length !== hold * withGroups) bad(where + ': ' + kinds('hold').length + ' held beats, not ' + hold * withGroups);
  if (kinds('rest').length !== rest * Math.max(0, withGroups - 1)) bad(where + ': ' + kinds('rest').length + ' rests between lines, not ' + rest * Math.max(0, withGroups - 1));
  const inner = parts.reduce((n, p) => n + p.groups.reduce((m, g) => m + g.b - 1, 0), 0);
  if (kinds('inner').length !== inner) bad(where + ': ' + kinds('inner').length + ' beats inside a group, not ' + inner);
  /* every beat from the first one after the count-in to the last held one has its tick, one beat apart */
  const beats = run.ticks.filter((t) => t.kind !== 'count').map((t) => t.at);
  if (beats.some((x, i) => i && Math.abs(x - beats[i - 1] - P) > 1)) bad(where + ': a beat without its tick, or two ticks closer than a beat');
  if (count && beats.length && Math.abs(beats[0] - counts[count - 1].at - P) > 1) bad(where + ': the first beat does not follow the count-in');
  if (Math.abs(run.total - (beats[beats.length - 1] + P)) > 1) bad(where + ': the run lasts ' + run.total + ' ms, not up to the end of its last beat');
  /* the syllables: each stressed one on a beat, no other on one */
  const sylCount = parts.reduce((n, p) => n + p.syl.length, 0);
  if (run.onsets.length !== sylCount) bad(where + ': ' + run.onsets.length + ' syllables said, of ' + sylCount);
  const tickAt = new Set(at);
  run.onsets.forEach((o) => {
    const p = parts[o.line];
    if (o.stress !== (p.stress.indexOf(o.k) >= 0)) bad(where + ': syllable ' + o.k + ' of line ' + (o.line + 1) + ' is marked ' + (o.stress ? '' : 'un') + 'stressed');
    if (o.stress && !stress.some((t) => t.at === o.at)) bad(where + ': the stressed «' + p.syl[o.k] + '» is not on a beat (' + o.at + ')');
    if (!o.stress && tickAt.has(o.at)) bad(where + ': the unstressed «' + p.syl[o.k] + '» starts on a beat (' + o.at + ')');
    if (o.at < 0 || o.at > run.total) bad(where + ': «' + p.syl[o.k] + '» said outside the run (' + o.at + ')');
  });
  for (let i = 1; i < run.onsets.length; i++) if (run.onsets[i].at <= run.onsets[i - 1].at) bad(where + ': two syllables said out of order, or at once');
  /* the lights: each group from its first syllable until the next group starts, the last until the run ends */
  if (run.lights.length !== groups) bad(where + ': ' + run.lights.length + ' lights for ' + groups + ' groups');
  run.lights.forEach((l, i) => {
    const g = parts[l.line] && parts[l.line].groups[l.group];
    const first = g && run.onsets.find((o) => o.line === l.line && o.k === g.from);
    if (!g || !first || l.at !== first.at) bad(where + ': light ' + (i + 1) + ' does not start on its group\'s first syllable');
    if (l.end <= l.at || l.end !== (i + 1 < run.lights.length ? run.lights[i + 1].at : run.total)) bad(where + ': light ' + (i + 1) + ' (' + l.at + '-' + l.end + ') does not last until the next one');
    if (i && (l.line < run.lights[i - 1].line || (l.line === run.lights[i - 1].line && l.group !== run.lights[i - 1].group + 1))) bad(where + ': the lights are not in order');
  });
  /* the sound of a run stays light: two oscillators at most a tick, eighty at most a run */
  const osc = run.ticks.reduce((n, t) => n + 1 + (t.f2 > 0 ? 1 : 0), 0);
  if (osc > 80) bad(where + ': ' + osc + ' oscillators in a run');
  return run;
}
{
  const S = window.tpSound, was = S.ms;
  S.ms = () => 2500;
  nights.forEach((s) => {
    const t = C.textOf(s), lines = C.textLines(s);
    ['L1', 'L2', 'BI'].forEach((track) => {
      if (t.kind === 'twister') [0, 1, 2].forEach((step) => {
        const run = checkRun(lines, C.tempo('twister', track, s, step), s.id + ' ' + track + ' tempo ' + (step + 1));
        if (track === 'L1' && step === 0 && run.ticks.filter((x) => x.kind === 'count').length !== 3) bad(s.id + ': the tongue twister does not count three in');
      });
      else {
        const tempo = C.tempo('song', track, s);
        checkRun(lines, tempo, s.id + ' ' + track + ' (' + t.kind + ')');
        /* the refrain, the one part of the song the app puts on the beat, is four beats, its three stresses and a held
           beat: alone (the first round), and answered after a call, with two ticks to count in */
        if (t.kind === 'song') [[tempo.count, 'alone'], [C.TEMPO.song.turnCount, 'in turns']].forEach(([count, how]) => {
          const at = s.id + ' ' + track + ' (the refrain ' + how + ')', ref = checkRun([lines[1]], Object.assign({}, tempo, { count: count }), at);
          const long = ref.total - ref.onsets.find((o) => o.stress).at;
          if (Math.abs(long - 4 * tempo.P) > 1) bad(at + ': it lasts ' + long + ' ms, not four beats');
        });
      }
    });
  });
  /* other tempos and lines: the fastest floors, a slow beat, no count-in, a stress before the end, a group of two beats
     (with a pickup as long as a third of the beat, which would land on the beat inside it) */
  const twister = C.textLines(C.session('g2u06n2'));
  [{ P: 330, S: 110, count: 3, hold: 1, rest: 1 }, { P: 900, S: 400, count: 2, hold: 2, rest: 0 }, { P: 600, S: 200, count: 0, hold: 0, rest: 0 }, { P: 450, S: 150, count: 1, hold: 1, rest: 2 }].forEach((o, i) => {
    checkRun(twister, o, 'the tongue twister at tempo ' + JSON.stringify(o));
    checkRun(TRY, o, 'words of the app at tempo ' + JSON.stringify(o));
    checkRun(TRY.slice().reverse(), o, 'words of the app, the other way round, at tempo ' + JSON.stringify(o));
  });
  S.ms = was;
}

/* ---------- tpCourse.tempo: the tongue twister's from the voice's own pace, the song's steady ---------- */
{
  const S = window.tpSound, was = S.ms, s = C.session('g2u06n2'), lines = C.textLines(s, true);
  const syl = lines.reduce((n, l) => n + C.textParts(l).syl.length, 0);
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  S.ms = () => 2500;
  ['L1', 'L2', 'BI'].forEach((track) => {
    [0, 1, 2].forEach((step) => {
      const T = C.tempo('twister', track, s, step), f = C.TEMPO.twister[track][step];
      if (T.M !== 2500 * lines.length || T.f !== f || !near(T.P, Math.max(330, (f * T.M) / T.B)) || !near(T.S, Math.max(110, (f * T.M) / syl))) bad('the tongue twister\'s tempo on ' + track + ' step ' + (step + 1) + ': ' + JSON.stringify(T));
      if (T.count !== 3 || T.hold !== 1 || T.rest !== 1) bad('the tongue twister counts in, holds or rests otherwise: ' + JSON.stringify(T));
    });
    const song = C.tempo('song', track, s);
    if (song.P !== C.TEMPO.song.P[track] || song.S !== C.TEMPO.song.S[track] || song.count !== 4 || song.hold !== 1 || song.rest !== 0) bad('the song\'s tempo on ' + track + ': ' + JSON.stringify(song));
  });
  const last = (track) => C.tempo('twister', track, s, 2);
  /* B beats of P from the first stress to the last, and one more: the run against the model's length */
  if (!(last('L1').B * last('L1').P < last('L1').M)) bad('with Guarani at home the tongue twister\'s last tempo is not faster than the voice: ' + JSON.stringify(last('L1')));
  if (!near(last('L2').B * last('L2').P, last('L2').M)) bad('with Guarani as a second language the tongue twister\'s last tempo does not reach the voice\'s: ' + JSON.stringify(last('L2')));
  if (JSON.stringify(C.TEMPO.twister.BI) !== JSON.stringify(C.TEMPO.twister.L1)) bad('BI\'s tempos are not L1\'s');
  if (C.tempo('song', 'L2', s).P <= C.tempo('song', 'L1', s).P) bad('the song\'s beat is not slower with Guarani as a second language');
  /* the floors: a model said very fast */
  S.ms = () => 100;
  [0, 1, 2].forEach((step) => { const T = C.tempo('twister', 'L1', s, step); if (T.P !== 330 || T.S !== 110) bad('the tongue twister\'s floors (330, 110) at step ' + (step + 1) + ': ' + JSON.stringify(T)); });
  /* no clip (or the voice off): 210 ms a syllable */
  S.ms = () => 0;
  if (C.tempo('twister', 'L2', s, 0).M !== 210 * syl) bad('the tongue twister with no clip is not timed at 210 ms a syllable: ' + C.tempo('twister', 'L2', s, 0).M);
  /* one line with a clip, the other without */
  S.ms = (k) => (k === 'w:' + C.fold(lines[0].gn) ? 3000 : 0);
  if (C.tempo('twister', 'L2', s, 0).M !== 3000 + 210 * C.textParts(lines[1]).syl.length) bad('the tongue twister with one line\'s clip held is not timed on the other\'s clip and 210 ms a syllable');
  S.ms = was;
}

/* from here on the rules of the games and of the big star's questions, tried with every word heard: a clip that a
   listener has taken out since is put back (what gives way when a word has none is tried below, with clips held) */
window.__tpVoiced = Object.assign({}, INDEX, ...LOST.map((w) => ({ ['w:' + w]: 1 })));

/* ---------- the rhyme game: its rounds and its wrong cards, over many plays ---------- */
const s1 = C.session('g2u06n1');
const met = (s) => {
  /* the words a child has met by that night: tonight's, the unit's nights before, the grade's units before */
  const out = [];
  C.units(s.grade).forEach((u) => (u.nights || []).forEach((n, k) => { if (u.n < s.unit || (u.n === s.unit && k + 1 <= s.night)) (n.words || []).forEach((w) => out.push(C.word(w))); }));
  return out;
};
/* own: the words of the poem's other pair, one of which is the first of the wrong cards (set aside or not) */
function checkFoils(cue, right, foils, n, s, ex, where, own) {
  const keys = [cue.picKey, right.picKey].concat(foils.map((f) => f.picKey));
  if (new Set(keys).size !== keys.length) bad(where + ': a picture twice: ' + keys.join(', '));
  keys.forEach((a, i) => keys.forEach((b, j) => { if (i < j && C.alike(a, b)) bad(where + ': ' + a + ' and ' + b + ' look alike'); }));
  foils.forEach((f) => {
    if (C.lastVowel(f) === C.lastVowel(cue)) bad(where + ': the wrong card «' + f.gn + '» ends in the cue\'s vowel (' + C.lastVowel(cue) + ')');
    if (!pictured(f.picKey) || !C.voiced(f)) bad(where + ': the wrong card «' + f.gn + '» has no picture or no clip');
    if (/\s/.test(C.fold(f.gn)) || f.scene) bad(where + ': the wrong card «' + f.gn + '» is not one word');
    if ([cue, right].some((w) => C.fold(w.gn) === C.fold(f.gn))) bad(where + ': the cue or its partner as a wrong card');
    if (ex && ex[f.picKey] && !(own && own.indexOf(f.picKey) >= 0)) bad(where + ': «' + f.gn + '», a picture set aside');
  });
  if (own) {
    const of = foils.filter((f) => own.indexOf(f.picKey) >= 0);
    if (of.length !== 1) bad(where + ': ' + of.length + " wrong cards are words of the poem's other pair (" + foils.map((f) => f.gn).join(', ') + '), not one');
    foils = foils.filter((f) => own.indexOf(f.picKey) < 0);
    n--;
  }
  /* the words met that begin like the right one come first */
  const pool = met(s).filter((w) => !/\s/.test(C.fold(w.gn)) && !w.scene && pictured(w.picKey) && C.voiced(w) && C.lastVowel(w) !== C.lastVowel(cue)
    && keys.slice(0, 2).every((k) => k !== w.picKey && !C.alike(k, w.picKey)) && !(ex && ex[w.picKey]) && C.onset(w) === C.onset(right));
  /* (as many as can stand together: two of them may look alike, the drop of water and the splash of blue) */
  const begin = [...new Set(pool.map((w) => w.picKey))];
  const together = (left, kept) => left.reduce((most, k, i) => Math.max(most, kept.some((q) => C.alike(q, k)) ? 0 : together(left.slice(i + 1), kept.concat(k))), kept.length);
  const same = together(begin, []);
  const got = foils.filter((f) => C.onset(f) === C.onset(right)).length;
  if (got < Math.min(n, same)) bad(where + ': ' + got + ' wrong cards begin like «' + right.gn + '» (' + C.onset(right) + '), though ' + same + ' words met do');
}
/* what a play's later rounds set aside (tpCourse.rhymeRounds): the cue and the right word of every earlier round, and
   a picture that two words of the grade name once a round has shown it (the glass: «y» and «Hay'use»); any other
   wrong card may come back */
const twoNamed = (() => {
  const names = {};
  C.units(s1.grade).forEach((u) => (u.nights || []).forEach((n) => (n.words || []).forEach((w) => {
    const t = C.fold(w.gn).replace(/[.,;:!?¿¡…"«»]/g, ' ').replace(/\s+/g, ' ').trim();
    if (t && t.indexOf(' ') < 0) (names[w.pic || w.gn] = names[w.pic || w.gn] || new Set()).add(t);
  })));
  return (k) => !!names[k] && names[k].size > 1;
})();
const setAside = (aside, r) => {
  aside[r.cue.picKey] = 1;
  aside[r.right.picKey] = 1;
  [r.cue].concat(r.options).forEach((o) => { if (twoNamed(o.picKey)) aside[o.picKey] = 1; });
};
/* the pictures of the poem's other pair, in a round of the poem (one of them is a wrong card there: with words met before
   alone, tonight's picture would be the answer) */
const othersOf = (r, pairs) => (r.taught ? [].concat(...pairs.filter((p) => p.taught && p.a.gn !== r.cue.gn && p.b.gn !== r.cue.gn).map((p) => [p.a.picKey, p.b.picKey])) : null);
if (!twoNamed('y')) bad('2.º grado no longer names the glass «y» and «Hay\'use» (the rhyme game\'s case of a picture of two names)');
{
  const deals = new Set();
  const pairsOf = C.rhymePairs(s1, true);
  let back = 0;
  ['L1', 'L2', 'BI'].forEach((track) => {
    for (let k = 0; k < 40; k++) {
      const salt = k ? 's' + k : '';
      const rounds = C.rhymeRounds(s1, track, salt);
      const where = 'the rhyme game, ' + track + ' salt «' + salt + '»';
      if (rounds.length !== C.RHYME_ROUNDS || C.RHYME_ROUNDS !== 4) { bad(where + ': ' + rounds.length + ' rounds'); continue; }
      if (rounds.map((r) => r.options.length).join(',') !== '2,3,3,3') bad(where + ': ' + rounds.map((r) => r.options.length).join(',') + ' cards a round, not 2,3,3,3');
      if (rounds.map((r) => r.taught).join(',') !== 'true,true,false,false') bad(where + ': the poem\'s pairs are not rounds 1 and 2, nor the bank\'s rounds 3 and 4');
      const aside = {}, asked = {}, dealt = {}, names = {};
      rounds.forEach((r, i) => {
        const at = where + ' round ' + (i + 1);
        const pair = pairsOf.find((p) => (p.a.gn === r.cue.gn && p.b.gn === r.right.gn) || (p.b.gn === r.cue.gn && p.a.gn === r.right.gn));
        if (!pair || pair.taught !== r.taught) bad(at + ': «' + r.right.gn + '» is not the partner of «' + r.cue.gn + '»');
        const rights = r.options.filter((o) => o.right);
        if (rights.length !== 1 || rights[0].gn !== r.right.gn) bad(at + ': the right card is not the partner alone');
        if (!C.voiced(r.cue) || !C.voiced(r.right) || !pictured(r.cue.picKey) || !pictured(r.right.picKey)) bad(at + ': the cue or its partner has no clip or picture');
        const foils = r.options.filter((o) => !o.right);
        const own = othersOf(r, pairsOf);
        checkFoils(r.cue, r.right, foils, i ? 2 : 1, s1, aside, at, own);
        foils.forEach((f) => {
          if (asked[C.fold(f.gn)] && !(own && own.indexOf(f.picKey) >= 0)) bad(at + ': the wrong card «' + f.gn + '» was the cue or the right word of an earlier round');
          if (dealt[C.fold(f.gn)]) back++;
          dealt[C.fold(f.gn)] = 1;
        });
        asked[C.fold(r.cue.gn)] = 1;
        asked[C.fold(r.right.gn)] = 1;
        [r.cue].concat(r.options).forEach((o) => { (names[o.picKey] = names[o.picKey] || new Set()).add(C.fold(o.gn)); });
        setAside(aside, r);
      });
      Object.keys(names).forEach((p) => { if (names[p].size > 1) bad(where + ': the picture ' + p + ' shows as «' + [...names[p]].join('» and «') + '»'); });
      if (rounds.slice(2).some((r, i) => i && r.cue.gn === rounds[2].cue.gn)) bad(where + ': the same bank pair twice');
      deals.add(JSON.stringify(rounds.map((r) => [r.cue.gn, r.options.map((o) => o.gn)])));
    }
    if (JSON.stringify(C.rhymeRounds(s1, track, 'x')) !== JSON.stringify(C.rhymeRounds(s1, track, 'x'))) bad('the rhyme game deals otherwise for the same salt on ' + track);
  });
  if (deals.size < 20) bad('the rhyme game deals only ' + deals.size + ' different games in 120 plays');
  /* only those are set aside: another wrong card of an earlier round may come back */
  if (!back) bad('no wrong card came back in a later round over 120 plays: more is set aside than the cues, the right words and the pictures of two names');
  const cues = new Set(), banks = new Set();
  for (let k = 0; k < 40; k++) { const rounds = C.rhymeRounds(s1, 'L2', 'c' + k); cues.add(rounds[0].cue.gn); banks.add(rounds.slice(2).map((r) => r.taught ? '' : [r.cue.gn, r.right.gn].sort().join('/')).sort().join(' ')); }
  if (cues.size < 2 || banks.size < 2) bad('the rhyme game\'s cue or bank pairs do not change from play to play');
  /* pictures that look alike are never dealt together: a group (written here for the test) of the mb- words the
     wrong cards begin with, one word of each bank pair */
  C.LOOKALIKE.push(['mborevi', 'mbeju', 'mbarakaja', 'mbogueha']);
  for (let k = 0; k < 40; k++) {
    const aside = {};
    C.rhymeRounds(s1, 'L2', 'alike' + k).forEach((r, i) => {
      checkFoils(r.cue, r.right, r.options.filter((o) => !o.right), i ? 2 : 1, s1, aside, 'the rhyme game with mborevi, mbeju, mbarakaja and mbogueha alike, salt ' + k + ' round ' + (i + 1), othersOf(r, pairsOf));
      setAside(aside, r);
    });
  }
  C.LOOKALIKE.pop();
  /* every wrong card there could be: never a picture or a word twice (two words of one picture, «y» and «Hay'use»: the
     one that begins like the right word) */
  [[0, 1], [1, 0], [2, 3]].forEach(([a, b]) => {
    const cue = C.word(s1.data.words[a]), right = C.word(s1.data.words[b]);
    const many = C.rhymeFoils(cue, right, s1, 99, 'all', null);
    if (many.length < 6 || new Set(many.map((f) => f.picKey)).size !== many.length || new Set(many.map((f) => C.fold(f.gn))).size !== many.length) bad('every wrong card for «' + cue.gn + '»: ' + many.map((f) => f.gn + ' (' + f.picKey + ')').join(', '));
    checkFoils(cue, right, many, 99, s1, null, 'every wrong card for «' + cue.gn + '»');
  });
  {
    const hay = C.rhymeFoils(C.word(s1.data.rhymeBank[1][1]), C.word(s1.data.rhymeBank[1][0]), s1, 99, 'all', null).filter((f) => f.picKey === 'y');
    if (hay.length !== 1 || hay[0].gn !== "Hay'use") bad('the picture of water beside «haiha» is not «Hay\'use», which begins like it: ' + hay.map((f) => f.gn).join(', '));
  }
  /* the wrong cards, asked for another night's word and with pictures already shown */
  for (let k = 0; k < 30; k++) {
    const [cue, right] = [C.word(s1.data.words[0]), C.word(s1.data.words[1])];
    const all = C.rhymeFoils(cue, right, s1, 4, 'ex' + k, null);
    const ex = {}; all.slice(0, 2).forEach((f) => { ex[f.picKey] = 1; });
    const foils = C.rhymeFoils(cue, right, s1, 2, 'ex' + k, ex);
    if (foils.length !== 2) bad('rhymeFoils with two pictures shown already gives ' + foils.length + ' wrong cards');
    checkFoils(cue, right, foils, 2, s1, ex, 'rhymeFoils, excluding ' + Object.keys(ex).join(', '));
    checkFoils(cue, right, C.rhymeFoils(cue, right, s1, 2, 'ex' + k, new Set(Object.keys(ex))), 2, s1, ex, 'rhymeFoils, excluding a Set');
  }
  /* clips held: with only the poem's pairs heard, they come back with the other word as the cue; with one pair heard,
     the game gives way to Pick */
  const was = window.__tpVoiced;
  const held = Object.assign({}, was);
  (s1.data.rhymeBank || []).forEach((p) => p.forEach((w) => { delete held['w:' + C.fold(w.gn)]; }));
  window.__tpVoiced = held;
  for (let k = 0; k < 10; k++) {
    const rounds = C.rhymeRounds(s1, 'L2', 'held' + k);
    if (rounds.length !== 4 || rounds.some((r) => !r.taught)) bad('with the bank\'s clips held, the rhyme game deals ' + rounds.length + ' rounds, or a pair not heard');
    else if (rounds[2].cue.gn !== rounds[0].right.gn || rounds[3].cue.gn !== rounds[1].right.gn) bad('with the bank\'s clips held, rounds 3 and 4 are not the poem\'s pairs with the other word as the cue: ' + rounds.map((r) => r.cue.gn + '/' + r.right.gn).join(' '));
  }
  delete held['w:nambi'];
  window.__tpVoiced = held;
  if (C.rhymePairs(s1, true).length !== 1) bad('with nambi held, ' + C.rhymePairs(s1, true).length + ' rhyme pairs can be heard, not 1');
  ['L1', 'L2', 'BI'].forEach((t) => { if (C.gamesFor(s1, t).join('+') !== 'meet+pick+say') bad('the poem night with one rhyme pair heard plays ' + C.gamesFor(s1, t).join('+') + ' on ' + t + ', not Pick in the rhyme game\'s place'); });
  window.__tpVoiced = was;
}

/* ---------- the big star: the rhyme question and the questions about a line ---------- */
{
  const s2 = C.session('g2u06n2'), s3 = C.session('g2u06n3');
  const taught = C.rhymePairs(s1, true).filter((p) => p.taught);
  const seen = new Set();
  for (let k = 0; k < 40; k++) {
    const ex = {};
    if (k % 3 === 1) ex[taught[0].a.picKey] = 1;
    if (k % 3 === 2) { ex.mborevi = 1; ex.mbarakaja = 1; ex.pakova = 1; }
    const q = C.rhymeQuestion('g2', 6, !!(k % 2), 'q' + k, ex);
    const where = 'the rhyme question, seed ' + k;
    if (!q) { bad(where + ': none'); continue; }
    const R = q.rhyme;
    if (q.kind !== 'rhyme' || q.night !== 1 || q.gn !== R.right.gn || q.picKey !== R.right.picKey || !q.pic || !q.es) bad(where + ': not shaped as a big star\'s question (the partner\'s gn, picKey, pic, es; kind, night): ' + JSON.stringify(Object.keys(q)));
    if (!taught.some((p) => [p.a.gn, p.b.gn].sort().join() === [R.cue.gn, R.right.gn].sort().join())) bad(where + ': «' + R.cue.gn + '» and «' + R.right.gn + '» are not a pair of the poem');
    if ((R.others || []).length !== 2) bad(where + ': ' + (R.others || []).length + ' other cards');
    if (JSON.stringify(q.shows) !== JSON.stringify([R.cue.picKey, R.right.picKey].concat(R.others.map((o) => o.picKey)))) bad(where + ': shows is not every picture it shows');
    if (q.shows.some((k2) => ex[k2])) bad(where + ': a picture shown already: ' + q.shows.join(', '));
    checkFoils(R.cue, R.right, R.others, 2, s1, ex, where);
    seen.add(R.cue.gn);
  }
  if (seen.size < 3) bad('the rhyme question asks only ' + [...seen].join(', '));
  const all = {}; taught.forEach((p) => { all[p.a.picKey] = 1; all[p.b.picKey] = 1; });
  if (C.rhymeQuestion('g2', 6, false, 'none', all)) bad('the rhyme question is asked with every pair of the poem shown already');
  if (C.rhymeQuestion('g2', 5, false, 'none', {})) bad('a unit with no poem gives a rhyme question');
  const was = window.__tpVoiced, held = Object.assign({}, was);
  delete held['w:nambi'];
  window.__tpVoiced = held;
  for (let k = 0; k < 10; k++) { const q = C.rhymeQuestion('g2', 6, true, 'h' + k, {}); if (!q || [q.rhyme.cue.gn, q.rhyme.right.gn].sort().join() !== 'mbujape,ype') bad('with nambi held, the rhyme question asks ' + (q ? q.rhyme.cue.gn + '/' + q.rhyme.right.gn : 'nothing') + ', not ype and mbujape'); }
  delete held['w:ype'];
  if (C.rhymeQuestion('g2', 6, true, 'h', {})) bad('with a word of each pair held, a rhyme question is asked');
  window.__tpVoiced = was;
  /* the questions about a line: the twister's «¿Qué comen?», the song's «¿A quién saluda?» */
  [[s2, 'mbeju'], [s3, 'mbyja']].forEach(([s, right]) => {
    const ask = C.textOf(s).asks[0];
    const pool = new Set(ask.foils.map((gn) => C.word(card(gn)).picKey));
    const pairs = new Set();
    for (let k = 0; k < 30; k++) {
      const ex = k % 2 ? { [C.word(card(ask.foils[k % ask.foils.length])).picKey]: 1 } : {};
      const q = C.lineQuestion(s, 0, false, 'l' + k, ex);
      const where = s.id + ' line question, seed ' + k;
      if (!q) { bad(where + ': none'); continue; }
      if (q.kind !== 'line' || q.gn !== right || q.night !== s.night || !q.pic || q.picKey !== C.word(card(right)).picKey) bad(where + ': not «' + right + '»\'s question: ' + q.gn);
      const L = q.line;
      if (L.key !== 'w:' + C.fold(C.textOf(s).lines[0].gn) || L.gn !== C.textOf(s).lines[0].gn || L.ask.gn !== ask.gn || L.ask.es !== ask.es || L.ask.key !== (ask.gn ? 'w:' + C.fold(ask.gn) : '')) bad(where + ': its line or question is not the night\'s: ' + JSON.stringify(L));
      if (L.foils.length !== 2 || L.foils.some((f) => !pool.has(f.picKey) || ex[f.picKey] || C.alike(f.picKey, q.picKey)) || L.foils[0].picKey === L.foils[1].picKey) bad(where + ': its other cards are ' + L.foils.map((f) => f.gn).join(', '));
      if (JSON.stringify(q.shows) !== JSON.stringify([q.picKey].concat(L.foils.map((f) => f.picKey)))) bad(where + ': shows is not every picture it shows');
      pairs.add(L.foils.map((f) => f.gn).sort().join('+'));
    }
    if (pairs.size < 2) bad(s.id + ': the line question always shows the same other cards');
    if (C.lineQuestion(s, 0, false, 'x', { [C.word(card(right)).picKey]: 1 })) bad(s.id + ': a line question whose answer is shown already');
    const most = {}; ask.foils.slice(1).forEach((gn) => { most[C.word(card(gn)).picKey] = 1; });
    if (C.lineQuestion(s, 0, false, 'x', most)) bad(s.id + ': a line question with one other card left');
    if (C.lineQuestion(s, 3, false, 'x', {})) bad(s.id + ': a question about a line that has none');
    /* by ear only a line with a clip (the texts have none yet; then with one) */
    const was2 = window.__tpVoiced;
    window.__tpVoiced = Object.assign({}, was2);
    delete window.__tpVoiced['w:' + C.fold(C.textOf(s).lines[0].gn)];
    if (C.lineQuestion(s, 0, true, 'x', {})) bad(s.id + ': a line question by ear on a line with no clip');
    window.__tpVoiced['w:' + C.fold(C.textOf(s).lines[0].gn)] = 1;
    if (!C.lineQuestion(s, 0, true, 'x', {})) bad(s.id + ': no line question by ear on a line with a clip');
    window.__tpVoiced = was2;
    if (!C.lineQuestion(s.data, null, false, 'x', {})) bad(s.id + ': no line question from the night\'s data');
  });
}

/* ---------- tpCourse.listenSeq, on a sound stub with a clock of its own ---------- */
{
  const S = window.tpSound, was = Object.assign({}, S);
  const realSet = global.setTimeout, realClear = global.clearTimeout, realNow = Date.now;
  let now = 1e12, ids = 0;
  const queue = [];
  global.setTimeout = (fn, ms) => { queue.push({ fn, at: now + (ms || 0), id: ++ids }); return ids; };
  global.clearTimeout = (id) => { const i = queue.findIndex((x) => x.id === id); if (i >= 0) queue.splice(i, 1); };
  Date.now = () => now;
  const run = (ms) => { const until = now + ms; for (;;) { queue.sort((a, b) => a.at - b.at || a.id - b.id); const t = queue[0]; if (!t || t.at > until) break; queue.shift(); now = t.at; t.fn(); } now = until; };
  /* the stub: clips by key with their length; a clip starts 40 ms after play() (decoding), then plays to its end */
  let clips = {}, coming = {}, turn = 0, cur = null, played = [], stops = 0, starts = 40;
  S.has = (k) => !!clips[k];
  S.coming = (k) => !!coming[k] && !clips[k];
  S.ms = (k) => clips[k] || 0;
  S.unlock = () => true;
  S.play = (k) => { turn++; if (!clips[k]) return false; cur = { turn, start: starts < 0 ? Infinity : now + starts, end: starts < 0 ? Infinity : now + starts + clips[k] }; played.push(k); return true; };
  S.at = () => (!cur || cur.turn !== turn || now < cur.start ? -1 : now - cur.start);
  S.over = () => (cur && cur.turn === turn && now >= cur.end ? now - cur.end : -1);
  S.stop = () => { turn++; stops++; };
  const board = () => ({ timers: [] });
  const items = [{ key: 'w:a', gn: "Maitei, mbyja sa'yju!" }, { key: 'w:b', gn: 'Mbyja, mbyja, emimbi!' }, { key: 'w:c', gn: 'Pyhare porã, mbyja!' }, { key: 'w:d', gn: 'mbyja' }];
  const listen = (b, list, gap) => {
    const log = [], ends = [];
    const h = C.listenSeq(b, list, { gap, onItem: (i, how, it) => log.push([i, how, now, it && it.key]), onEnd: (done) => ends.push([done, now]) });
    return { h, log, ends };
  };
  const t0 = () => now;
  /* in order, each clip to its end, then the gap; a key with no clip shown written for max(1200 ms, 70 ms a letter) */
  clips = { 'w:a': 800, 'w:b': 600, 'w:d': 500 }; played = [];
  let start = t0();
  let L = listen(board(), items, 300);
  run(20000);
  const how = L.log.map((x) => x[0] + x[1]).join(' ');
  if (played.join() !== 'w:a,w:b,w:d' || how !== '0playing 0end 1playing 1end 2written 2end 3playing 3end') bad('listenSeq plays ' + played.join() + ' (' + how + ')');
  const at = (i, h) => (L.log.find((x) => x[0] === i && x[1] === h) || [0, 0, NaN])[2];
  if (at(0, 'playing') !== start) bad('listenSeq does not play its first item at once (inside the tap)');
  if (at(0, 'end') - start < 840 || at(0, 'end') - start > 940) bad('listenSeq ends the first item ' + (at(0, 'end') - start) + ' ms after it was asked (the clip: 40 + 800 ms)');
  if (at(1, 'playing') - at(0, 'end') !== 300 || at(2, 'written') - at(1, 'end') !== 300 || at(3, 'playing') - at(2, 'end') !== 300) bad('listenSeq\'s gaps are not 300 ms');
  if (at(2, 'end') - at(2, 'written') !== Math.max(1200, 70 * C.chars(items[2].gn).length)) bad('listenSeq\'s written slot lasts ' + (at(2, 'end') - at(2, 'written')) + ' ms');
  if (L.ends.length !== 1 || L.ends[0][0] !== true || L.ends[0][1] !== at(3, 'end')) bad('listenSeq does not end once, when its last item ends: ' + JSON.stringify(L.ends));
  /* the default gap is 250 ms */
  clips = { 'w:a': 300, 'w:b': 300 }; L = listen(board(), items.slice(0, 2)); run(10000);
  if (at(1, 'playing') - at(0, 'end') !== 250) bad('listenSeq\'s gap is not 250 ms unless said');
  /* the voice off (or no clip at all): every item written, nothing played */
  clips = {}; played = []; L = listen(board(), items, 250); run(30000);
  if (played.length || L.log.filter((x) => x[1] === 'written').length !== 4 || !L.ends.length || L.ends[0][0] !== true) bad('listenSeq with the voice off: ' + played.join() + ' played, ' + L.log.map((x) => x[1]).join(' '));
  const short = L.log.find((x) => x[0] === 3 && x[1] === 'written'), shortEnd = L.log.find((x) => x[0] === 3 && x[1] === 'end');
  if (!short || shortEnd[2] - short[2] !== 1200) bad('listenSeq\'s written slot for a short word is not 1200 ms');
  /* a clip on its way: waited for, and played once in; one that does not come in 2.5 s is shown written */
  clips = { 'w:a': 400 }; coming = { 'w:b': 1, 'w:c': 1 }; played = [];
  L = listen(board(), items.slice(0, 3), 250);
  run(1500);
  clips['w:b'] = 400;
  run(20000);
  const waitB = L.log.find((x) => x[0] === 1 && x[1] === 'waiting'), playB = L.log.find((x) => x[0] === 1 && x[1] === 'playing');
  const waitC = L.log.find((x) => x[0] === 2 && x[1] === 'waiting'), wroteC = L.log.find((x) => x[0] === 2 && x[1] === 'written');
  if (!waitB || !playB || playB[2] - waitB[2] > 1500 || played.join() !== 'w:a,w:b') bad('listenSeq does not wait for a clip on its way and play it once in: ' + L.log.map((x) => x[0] + x[1]).join(' '));
  if (!waitC || !wroteC || wroteC[2] - waitC[2] < 2500 || wroteC[2] - waitC[2] > 2600) bad('listenSeq does not show a clip still on its way after 2.5 s written: ' + (wroteC && waitC ? wroteC[2] - waitC[2] : 'never'));
  coming = {};
  /* stop(): no more item, no end, and its clip silenced */
  clips = { 'w:a': 800, 'w:b': 800, 'w:c': 800, 'w:d': 800 }; played = []; stops = 0;
  L = listen(board(), items, 250);
  run(300);
  L.h.stop();
  run(20000);
  if (played.join() !== 'w:a' || L.log.length !== 1 || L.ends.length || stops !== 1) bad('listenSeq stopped in its first item: ' + played.join() + ', ' + L.log.length + ' events, ' + L.ends.length + ' ends, ' + stops + ' stops');
  /* the board gone (Back, another screen): nothing more, its sound left alone */
  played = []; stops = 0;
  const gone = board();
  L = listen(gone, items, 250);
  run(1000);
  gone.gone = true;
  run(20000);
  if (played.join() !== 'w:a' || L.ends.length || stops) bad('listenSeq goes on after its board has gone: ' + played.join() + ', ' + stops + ' stops');
  /* a new list for the same board ends the one before, with no word from it */
  played = [];
  const same = board();
  const first = listen(same, items, 250);
  run(500);
  const second = listen(same, items.slice(2), 250);
  run(20000);
  if (played.join() !== 'w:a,w:c,w:d' || first.ends.length || first.log.some((x) => x[0] > 0) || !second.ends.length || second.ends[0][0] !== true) bad('a second listenSeq for the same board: ' + played.join() + ', the first ended ' + JSON.stringify(first.ends));
  /* the sound taken away (the page put aside, the voice turned off: tpSound.stop()) while a clip plays: it ends, saying so */
  played = [];
  L = listen(board(), items, 250);
  run(500);
  S.stop();
  run(20000);
  if (played.join() !== 'w:a' || L.ends.length !== 1 || L.ends[0][0] !== false) bad('listenSeq when the sound stops its clip: ' + played.join() + ', ends ' + JSON.stringify(L.ends));
  /* a page put aside ends it too, written items included */
  clips = {}; played = [];
  L = listen(board(), items, 250);
  run(500);
  document.visibilityState = 'hidden';
  run(3000);
  delete document.visibilityState;
  run(20000);
  if (L.ends.length !== 1 || L.ends[0][0] !== false || L.log.some((x) => x[0] > 0)) bad('listenSeq goes on while the page is put aside: ' + L.log.map((x) => x[0] + x[1]).join(' ') + ' ' + JSON.stringify(L.ends));
  /* a clip asked for that never starts (sound held back): shown written after 2.5 s, and not let start late */
  clips = { 'w:a': 500, 'w:b': 500 }; played = []; stops = 0; starts = -1;
  L = listen(board(), items.slice(0, 2), 250);
  run(30000);
  starts = 40;
  const never = L.log.find((x) => x[0] === 0 && x[1] === 'written');
  if (!never || never[2] - L.log[0][2] < 2500 || never[2] - L.log[0][2] > 2600 || !stops || !L.ends.length) bad('listenSeq with a clip that never starts: ' + L.log.map((x) => x[0] + x[1] + '@' + (x[2] - L.log[0][2])).join(' '));
  /* nothing to hear: it ends at once */
  L = listen(board(), [], 250);
  run(100);
  if (L.ends.length !== 1 || L.ends[0][0] !== true) bad('listenSeq with nothing to hear does not end');
  Object.assign(S, was);
  global.setTimeout = realSet; global.clearTimeout = realClear; Date.now = realNow;
}

/* ---------- gamesFor: the rhyme game, the tongue twister and the song give way where they cannot be played ---------- */
{
  const was = window.__tpVoiced;
  const [n1, n2, n3] = C.sessions('g2').filter((s) => s.unit === 6 && s.kind === 'night');
  const byEar = (s) => Object.assign({}, s, { ear: true });
  const without = (keys) => { const v = Object.assign({}, was); keys.forEach((k) => { delete v[k]; }); return v; };
  const W = (gn) => 'w:' + C.fold(gn);
  const pairWords = [].concat(...C.rhymePairs(n1, false).map((p) => [p.a.gn, p.b.gn]));
  /* the poem night: no pair heard, with its words heard (by the index, ype and mbujape): Pick; none heard: the read
     game, or the pairs by ear */
  window.__tpVoiced = without(pairWords.filter((g) => g !== 'ype' && g !== 'mbujape').map(W).concat([W('panambi')]));
  ['L1', 'L2', 'BI'].forEach((t) => { if (C.gamesFor(n1, t)[1] !== 'pick') bad('the poem night with fewer than two rhyme pairs heard, two words heard, plays ' + C.gamesFor(n1, t).join('+') + ' on ' + t); });
  window.__tpVoiced = without(pairWords.map(W));
  ['L1', 'L2', 'BI'].forEach((t) => { if (C.gamesFor(n1, t)[1] !== 'read') bad('the poem night with nothing heard plays ' + C.gamesFor(n1, t).join('+') + ' on ' + t); });
  if (C.gamesFor(byEar(n1), 'L2')[1] !== 'pairs') bad('the poem night by ear with nothing heard plays ' + C.gamesFor(byEar(n1), 'L2').join('+'));
  /* a half-played night keeps the rhyme game it played, whatever the fallback */
  if (C.gamesFor(n1, 'L2', { meet: 1, rhyme: 1 }).indexOf('rhyme') < 0) bad('a night where the rhyme game was played loses it to the fallback: ' + C.gamesFor(n1, 'L2', { meet: 1, rhyme: 1 }).join('+'));
  /* the tongue twister and the song: by ear, without every line of the text heard, the night's lines in Say; read, or
     heard in full, they stay */
  window.__tpVoiced = was;
  [[n2, 'twister'], [n3, 'song']].forEach(([s, g]) => {
    const lines = C.textLines(s, true).map((l) => W(l.gn));
    window.__tpVoiced = without(lines);
    if (C.gamesFor(byEar(s), 'L2').indexOf(g) >= 0 || C.gamesFor(byEar(s), 'L2').indexOf('say') < 0) bad(s.id + ' by ear without its text heard plays ' + C.gamesFor(byEar(s), 'L2').join('+'));
    if (C.gamesFor(s, 'L2').indexOf(g) < 0) bad(s.id + ' read, without its text heard, does not play the ' + g + ': ' + C.gamesFor(s, 'L2').join('+'));
    window.__tpVoiced = Object.assign({}, was); lines.forEach((k) => { window.__tpVoiced[k] = 1; });
    if (!C.textHeard(s) || C.gamesFor(byEar(s), 'L2').indexOf(g) < 0) bad(s.id + ' by ear, its text heard, does not play the ' + g + ': ' + C.gamesFor(byEar(s), 'L2').join('+'));
    /* the first line held (taken out of the index, which has every line's clip once they are made), the others heard */
    window.__tpVoiced = without(lines.slice(0, 1)); lines.slice(1).forEach((k) => { window.__tpVoiced[k] = 1; });
    if (C.textHeard(s)) bad(s.id + ': its text counts as heard with a line held');
  });
  /* never the same game twice once one gave way */
  window.__tpVoiced = without(C.textLines(n2, true).map((l) => W(l.gn)));
  const twice = Object.assign({}, byEar(n2), { data: Object.assign({}, n2.data, { games: { all: ['meet', 'say', 'twister'] } }) });
  const gs = C.gamesFor(twice, 'L2');
  if (new Set(gs).size !== gs.length) bad('the same game twice once the tongue twister gave way: ' + gs.join('+'));
  window.__tpVoiced = was;
  if (C.textHeard(C.session('g2u05n1')) || C.textLines(C.session('g2u05n1')).length || C.textOf(C.session('g2u05n1'))) bad('a night with no text has a text');
}

/* ---------- tpCourse.sampleOf: the step a test or a screenshot asks for; tpCourse.gradeReady ---------- */
{
  delete window.__tpSample;
  if (C.sampleOf() !== null) bad('tpCourse.sampleOf gives a step when none is asked for');
  window.__tpSample = { id: 'g2u06n2', game: 'twister', track: 'L1', voice: false };
  const v = C.sampleOf();
  if (!v || !v.step || v.step.id !== 'g2u06n2' || v.game !== 'twister' || v.track !== 'L1' || v.voice !== false || v.grade !== 'g2') bad('tpCourse.sampleOf: ' + JSON.stringify(v && { id: v.step && v.step.id, game: v.game, track: v.track, voice: v.voice }));
  else {
    const list = C.sessions('g2'), at = list.findIndex((s) => s.id === 'g2u06n2');
    if (list.slice(0, at).some((s) => !C.complete(v, s)) || C.complete(v, list[at]) || (v.done[list[at].id] || {}).twister) bad('tpCourse.sampleOf: the steps before it are not all done, or the step itself is');
    if (C.sampleOf() !== v) bad('tpCourse.sampleOf makes a new view at every call');
  }
  window.__tpSample = { id: 'g2u06c' };
  const c = C.sampleOf();
  if (!c || c.step.id !== 'g2u06c' || c.game || c.track !== 'L2') bad('tpCourse.sampleOf of a big star: ' + JSON.stringify(c && { id: c.step.id, game: c.game, track: c.track }));
  [{ id: 'g2u06n9', game: 'twister' }, { id: 'g2u06n1', game: 'nosuch' }, { id: 'g2u06c', game: 'rhyme' }, { id: 'g3u01n1', game: 'say' }, { id: 7 }].forEach((x) => {
    window.__tpSample = x;
    if (C.sampleOf() !== null) bad('tpCourse.sampleOf gives a view for ' + JSON.stringify(x));
  });
  delete window.__tpSample;
  window.tpSound.synthetic(true);
  const ready = C.ORDER().filter((g) => C.gradeReady(g)).join(',');
  if (ready !== 'pre,g1,g2,g3' || C.gradeReady('g10') || C.gradeReady('')) bad('tpCourse.gradeReady says these grades can be played: ' + ready);
}

console.log(nights.length + ' nights with a text (' + Object.keys(byKind).map((k) => byKind[k].length + ' ' + k).join(', ') + '); ' + nights.reduce((n, s) => n + C.textLines(s).length, 0) + ' lines');
console.log(problems.length ? 'PROBLEMS:\n' + problems.slice(0, 60).join('\n') + (problems.length > 60 ? '\n… ' + (problems.length - 60) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

/* Where the right answer of each game is, for tests/test-games.js and test-heard.js (this file is no test of its own):
   worked out from what a child hears or reads, and from the lessons, and never asked of the board. For each game,
   PLAYERS[game](night) gives right(v, b): the taps that answer the round, one or several, right; wrong(v, b): a wrong
   one (none: the round has none left); at(v, tap): the place of what is tapped; rings(v): what glows; labels(v): what
   a screen reader reads on each; good(v) and bad(v): it was taken as right, or as a mistake. With them, what a clip or
   a line says (known), what a card shows (calledOf) and the last word heard (lastWord). */
const K = require('./child.js');
const { C, said } = K;
const AGAIN = "Eha'ã jey", GOOD = 'Iporãite!';
const same = (a, b) => C.fold(a) === C.fold(b);
const lower = (t) => String(t || '').toLowerCase();
/* a label without what it ends in while its answer glows (after two misses) */
const plain = (aria) => aria.replace(/, brilla$/, '');
/* the word of a night, a unit or a grade that a clip or a line says */
const words = {};
const wordsOf = (s) => words[s.grade] || (words[s.grade] = [].concat(...C.units(s.grade).map((u) => C.unitWords(s.grade, u.n))).map((w) => C.word(w)));
const known = (s, gn) => wordsOf(s).filter((w) => same(w.gn, gn));
/* what the child has just heard or reads: the last word said, or the one written */
const lastWord = () => { const w = said.filter((k) => /^w:/.test(k)); return w.length ? w[w.length - 1].slice(2) : ''; };

/* what a card shows, in the words of the lessons (of any grade: the recall brings words of the one before): the clips
   that would say it */
const everyWord = C.ORDER().flatMap((g) => wordsOf({ grade: g }));
const calledOf = (o) => everyWord.filter((w) => (o.key === undefined || o.key === w.picKey) && plain(o.aria).replace('Dibujo: ', '').toLowerCase() === w.es.toLowerCase()).map((w) => 'w:' + C.fold(w.gn));
const cards = (v, is) => v.options.map((o, k) => ({ k, o, is: is(o) }));
const pickOne = (s, game) => {
  /* what a card shows: its picture and its Spanish */
  const shows = (o, w) => o.key === w.picKey && plain(o.aria).replace('Dibujo: ', '').toLowerCase() === w.es.toLowerCase();
  return {
    right(v) {
      const heard = v.listenMode || (game === 'use' && !v.readMode) ? lastWord() : v.target.gn;
      let is;
      if (game === 'use') { const w = C.usesOf(s).find((x) => same(x.use.gn, heard)); is = (o) => !!w && o.key === w.picKey; }
      else if (game === 'place') { const w = known(s, heard)[0]; is = (o) => !!w && o.key === w.picKey; }
      else { const all = known(s, heard); is = (o) => all.some((w) => shows(o, w)); }
      const list = cards(v, is).filter((x) => x.is);
      return list.length === 1 ? [v.options[list[0].k].pick] : [];
    },
    wrong(v, b) { const r = this.right(v, b)[0]; const o = v.options.find((x) => x.pick !== r && x.off !== 'true'); return o && o.pick; },
    rings: (v) => v.options.map((o) => !!o.hint), labels: (v) => v.options.map((o) => o.aria), at: (v, f) => v.options.findIndex((o) => o.pick === f),
    good: (v) => v.say.gn === GOOD
  };
};
const PLAYERS = {
  pick: (s) => pickOne(s, 'pick'), read: (s) => pickOne(s, 'read'), recall: (s) => pickOne(s, 'recall'), place: (s) => pickOne(s, 'place'), use: (s) => pickOne(s, 'use'),
  rhyme: (s) => ({
    /* the card whose word the lessons pair with the one heard */
    right(v) {
      const cue = v.cue.aria.replace(/^Palabra: /, '').replace(/ \(.*$/, '');
      this.cue = C.fold(cue);
      const mates = C.rhymePairs(s).filter((p) => same(p.a.gn, cue) || same(p.b.gn, cue)).map((p) => (same(p.a.gn, cue) ? p.b : p.a));
      const list = v.options.filter((o) => mates.some((w) => o.key === w.picKey && o.aria.indexOf('Dibujo: ' + w.es) === 0));
      return list.length === 1 ? [list[0].pick] : [];
    },
    wrong(v) { const r = this.right(v)[0]; const o = v.options.find((x) => x.pick !== r && x.off !== 'true'); return o && o.pick; },
    rings: (v) => v.options.map((o) => !!o.hint), labels: (v) => v.options.map((o) => o.aria), at: (v, f) => v.options.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  }),
  catch: (s) => ({
    right(v) {
      const heard = v.canAsk ? lastWord() : v.bubble.text, all = known(s, heard);
      const list = v.stars.filter((o) => o.hide !== 'true' && all.some((w) => plain(o.aria) === 'Dibujo: ' + w.es));
      return list.length === 1 ? [list[0].pick] : [];
    },
    wrong(v) { const r = this.right(v)[0]; const o = v.stars.find((x) => x.hide !== 'true' && x.pick !== r && x.off !== 'true'); return o && o.pick; },
    rings: (v) => v.stars.map((o) => !!o.hint), labels: (v) => v.stars.map((o) => o.aria), at: (v, f) => v.stars.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  }),
  yesno: (s) => ({
    right(v) { const fits = known(s, lastWord()).some((w) => w.es === v.card.es); return [v.answers[fits ? 0 : 1].pick]; },
    wrong(v) { const fits = known(s, lastWord()).some((w) => w.es === v.card.es); return v.answers[fits ? 1 : 0].pick; },
    rings: (v) => v.answers.map((o) => !!o.hint), labels: (v) => v.answers.map((o) => o.aria), at: (v, f) => v.answers.findIndex((o) => o.pick === f), good: (v) => v.say.ink === '#B8F0E0'
  }),
  letters: (s) => {
    const night = C.unit(s.grade, s.unit).nights[s.night - 1];
    const PLAIN = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ý': 'y', 'ã': 'a', 'ẽ': 'e', 'ĩ': 'i', 'õ': 'o', 'ũ': 'u', 'ỹ': 'y' };
    return {
      right(v) {
        const w = v.word.gn;
        let is;
        if (v.tilesMode) { const at = v.tiles.findIndex((t) => !t.t), l = lower(C.letters(w)[at]); is = (k) => k.t === (night.letters === 'nasal' ? l : PLAIN[l] || l); }
        else is = (k) => k.t === w;
        const list = v.keys.filter(is);
        return list.length === 1 ? [list[0].tap] : [];
      },
      wrong(v) { const r = this.right(v)[0]; const o = v.keys.find((x) => x.tap !== r && x.off !== 'true'); return o && o.tap; },
      rings: (v) => v.keys.map((o) => !!o.hint), labels: (v) => v.keys.map((o) => o.aria), at: (v, f) => v.keys.findIndex((o) => o.tap === f), good: (v) => v.pose === 'happy', bad: (v) => v.say.gn === AGAIN
    };
  },
  build: () => builder(false), sentence: () => builder(true),
  order: (s) => orderer(s), steps: (s) => orderer(s),
  house: () => {
    /* «Emyendy tesape» lights the lamp that is dark; «Embogue ta'ãngambyry» puts the lit set out */
    const goes = (v, says) => {
      const on = /^emyendy/i.test(says), tv = /ta'ãngambyry/i.test(says);
      const list = [].concat(...v.rooms.map((r) => [r.lamp, r.tv])).filter((x) => (/^Televisor/.test(x.aria)) === tv && (/apagad/.test(x.aria)) === on);
      return list;
    };
    return {
      right(v) { const l = goes(v, lastWord() || v.order.gn); return l.length === 1 ? [l[0].pick] : []; },
      wrong(v) { const r = this.right(v)[0]; const o = [].concat(...v.rooms.map((x) => [x.lamp, x.tv])).filter((x) => x.pick !== r); return o[(this.i = (this.i || 0) + 1) % o.length].pick; },
      rings: (v) => [].concat(...v.rooms.map((r) => [!!r.lamp.hint, !!r.tv.hint])), labels: (v) => [].concat(...v.rooms.map((r) => [r.lamp.aria, r.tv.aria])), at: (v, f) => [].concat(...v.rooms.map((r) => [r.lamp.pick, r.tv.pick])).indexOf(f), good: (v) => v.say.gn === GOOD
    };
  },
  /* the jar whose letters the word heard has (or, where it is read, the word of this picture) */
  jars: (s) => ({
    right(v) {
      const said = lastWord(), all = C.jarsPlan(s, '').asks, a = all.find((x) => (said ? same(x.word.gn, said) : v.word.on && x.a === v.word.a && x.c === v.word.c));
      const list = a ? v.jars.filter((o) => o.t === lower(a.b)) : [];
      return list.length === 1 ? [list[0].pick] : [];
    },
    wrong(v) { const r = this.right(v)[0]; const o = v.jars.find((x) => x.pick !== r); return o && o.pick; },
    rings: (v) => v.jars.map((o) => !!o.hint), labels: (v) => v.jars.map((o) => o.aria), at: (v, f) => v.jars.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  }),
  /* the part of the day the sentence heard, or written, tells of */
  day: (s) => ({
    right(v) {
      const said = lastWord(), a = s.data.day.find((x) => same(x.gn, said || v.order.a + v.order.b + v.order.c));
      const list = a ? v.times.filter((o) => o.gn === a.when) : [];
      return list.length === 1 ? [list[0].pick] : [];
    },
    wrong(v) { const r = this.right(v)[0]; const o = v.times.find((x) => x.pick !== r); return o && o.pick; },
    rings: (v) => v.times.map((o) => !!o.hint), labels: (v) => v.times.map((o) => o.aria), at: (v, f) => v.times.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  }),
  /* the star of the part that the question heard, or written, asks for: each star is labelled with its part's word */
  stars: (s) => ({
    right(v) {
      const said = lastWord(), a = s.data.stars.find((x) => same(x.gn, said || v.ask.a + v.ask.b + v.ask.c));
      const w = a && s.data.words.find((x) => x.gn === a.word), list = w ? v.stars.filter((o) => o.aria.split(', ')[0] === 'Estrella: ' + w.es) : [];
      return list.length === 1 ? [list[0].pick] : [];
    },
    wrong(v) { const r = this.right(v)[0]; const o = v.stars.find((x) => x.pick !== r); return o && o.pick; },
    rings: (v) => v.stars.map((o) => !!o.hint), labels: (v) => v.stars.map((o) => o.aria), at: (v, f) => v.stars.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  }),
  /* the reason of the deed that is heard, or written */
  why: (s) => ({
    right(v) {
      const said = lastWord(), a = s.data.whys.find((x) => same(x.gn, said || v.order.a + v.order.b + v.order.c));
      const list = a ? v.whys.filter((o) => same(o.gn, a.word)) : [];
      return list.length === 1 ? [list[0].pick] : [];
    },
    wrong(v) { const r = this.right(v)[0]; const o = v.whys.find((x) => x.pick !== r); return o && o.pick; },
    rings: (v) => v.whys.map((o) => !!o.hint), labels: (v) => v.whys.map((o) => o.aria), at: (v, f) => v.whys.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  })
};
/* the word's syllables (or the sentence's words), one after another: the lessons say them in order */
function builder(sentence) {
  const next = (v) => { const at = v.slots.findIndex((x) => !x.t); return at < 0 ? null : lower(v.word.parts[at]) === undefined ? null : v.word.parts[at]; };
  const isIt = (v, k) => { const t = next(v); return k.off !== 'true' && (sentence ? k.t === t : k.t === lower(t)); };
  return {
    right(v) { const k = v.keys.find((x) => isIt(v, x)); return k ? [k.tap] : []; },
    wrong(v) { const k = v.keys.find((x) => x.off !== 'true' && !isIt(v, x)); return k && k.tap; },
    rings: (v) => v.keys.map((o) => !!o.hint), labels: (v) => v.keys.map((o) => o.aria), at: (v, f) => v.keys.findIndex((o) => o.tap === f), many: true,
    good: (v) => v.slots.every((x) => x.t) && v.pose === 'happy', bad: (v) => v.say.gn === AGAIN
  };
}
/* the pages of the story (or the steps of the recipe) in the lessons' order; each card tells its page in Spanish */
function orderer(s) {
  const pages = () => { const st = C.stepsOf(s); return (st && st.length ? st : C.taleOf && C.taleOf(s) ? C.taleOf(s).pages : (window.__tpStories[(s.data || {}).story] || window.__tpStories.rape).pages).map((p) => p.es); };
  const left = (v) => v.cards.map((c, k) => ({ c, k, at: pages().indexOf(plain(c.aria).replace(/^Dibujo( \d+, en su lugar)?: /, '')) })).filter((x) => x.c.off !== 'true');
  return {
    right(v) { const l = left(v); if (!l.length || l.some((x) => x.at < 0)) return []; return [l.sort((a, b) => a.at - b.at)[0].c.pick]; },
    wrong(v) { const l = left(v).sort((a, b) => a.at - b.at); return l.length > 1 ? l[1 + (this.i = (this.i || 0) + 1) % (l.length - 1)].c.pick : null; },
    rings: (v) => v.cards.map((o) => !!o.hint), labels: (v) => v.cards.map((o) => o.aria), at: (v, f) => v.cards.findIndex((o) => o.pick === f), many: true, quietAgain: true,
    good: (v) => v.pose === 'happy' && v.cards.every((c) => c.off === 'true'), bad: (v) => v.line.gn === AGAIN || v.pose === 'oops'
  };
}
/* the line under the game, in both languages */
const lineOf = (v) => { const x = v.say || v.line; return x.gn + ' · ' + x.es; };
const SCREEN = (game) => (game === 'recall' ? 'Pick' : C.GAMES[game].screen);
const roundOf = (v) => v.dotsAria;
/* the moment (ms) a game may take, besides its answer's word, before its next question: the rhea wakes after the fifth */
const MOMENT = { stars: 3000 };

module.exports = { same, lower, known, wordsOf, lastWord, calledOf, PLAYERS, SCREEN, roundOf, lineOf, MOMENT, AGAIN, GOOD };

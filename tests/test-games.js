/* Every game played to its end, with right answers and wrong ones, on every night and track that has it. The right
   answer is worked out here, from what the child hears or reads and from the lessons, and never asked of the board.
   - A wrong answer: «Eha'ã jey», the round stays, the word comes back once that has been said, and no star is near:
     closing the game then goes back to the night. After a second one the right card rings, and no other. What it says
     of the mistake stays written until the next right answer: a child of eight takes a few seconds to read it. The
     right answer then goes on to the next round, and counts for nothing «a la primera»; with none right at the first
     try, the end card says that they came out («Te salieron las 4.»), and counts no nought.
   - Every answer right at the first try: that many «a la primera», the end card, and one star for the night.
   - The last answer in and the game closed, or left with the phone's Back, before its end card: the star is kept. Left
     to go on, it is kept as the end card comes, once (tests/test-star.js holds what the app does with it).
   - Two cards struck at once: the first one counts, right or wrong; the second, once the round is answered, does
     nothing.
   - The pairs: two cards that are no pair turn back, and are not counted; two that are stay up, and the star says the
     word of that pair. No deck has a word that holds another (po, a hand, and Che po, my hand), nor fewer than two
     pairs.
   - The big star: 9 of 10 at the first try are three small stars, 6 of 10 two, fewer one, on the card and in what is
     kept; played again it never loses any.
   - A game left halfway goes quiet, by its cross or by Back; one that is over ends its «Iporãite!».
   - A question that is read (Pick, Catch, the big star; with the voice off the house too, and the letters by ear once
     the crossed speaker is tapped), to a screen reader: what to do, in Spanish, and the text after it by itself, as
     Guarani; once answered, only how it went.
   - The phone's clock put back an hour: every tap is answered all the same.
   - A finger that goes on tapping the card that was right, quickly or once in a while, in every game that asks one
     question after another, the big stars and the tales' games too, and on the last piece of a word, a sentence, a
     story or a recipe put together: none of its taps answers what comes next, though it slip off the card or a little
     way onto the next one. Once it has rested, twice as long as it had been pausing (0.6 seconds at the least, 1.2 at
     the most), the first one does; one on another card, farther off, always does, whatever a second finger does
     meanwhile; and a question 4 seconds old takes them all. In a question's first moment no tap counts, whoever makes
     it.
   tests/test-help.js holds what is said by itself, the waits and the help; tests/test-tales.js the tales' games.
   Usage: node tests/test-games.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const K = require('./child.js');
const { C, S, TRACKS, open, pass, run, hand, said, ended, kept, E } = K;
const problems = [];
const check = (what, ok, got) => { if (!ok && problems.length < 60) problems.push(what + (got === undefined ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)))); return !!ok; };
const NIGHTS = K.steps().filter((s) => s.kind === 'night'), STARS = K.steps().filter((s) => s.kind === 'check');
const GAPS = 700, AGAIN = "Eha'ã jey", GOOD = 'Iporãite!';
const same = (a, b) => C.fold(a) === C.fold(b);
const lower = (t) => String(t || '').toLowerCase();
/* the word of a night, a unit or a grade that a clip or a line says */
const words = {};
const wordsOf = (s) => words[s.grade] || (words[s.grade] = [].concat(...C.units(s.grade).map((u) => C.unitWords(s.grade, u.n))).map((w) => C.word(w)));
const known = (s, gn) => wordsOf(s).filter((w) => same(w.gn, gn));
/* what the child has just heard or reads: the last word said, or the one written */
const lastWord = () => { const w = said.filter((k) => /^w:/.test(k)); return w.length ? w[w.length - 1].slice(2) : ''; };

/* ---------- one player for each game: where the right answer is, worked out from what is heard or read ----------
   right(v, b): the taps that answer the round, one or several, right; wrong(v, b): a wrong one (none: the round has
   none left); wait: how long the word that opens a round takes to come */
const cards = (v, is) => v.options.map((o, k) => ({ k, o, is: is(o) }));
const pickOne = (s, game) => {
  /* what a card shows: its picture and its Spanish */
  const shows = (o, w) => o.key === w.picKey && o.aria.replace('Dibujo: ', '').toLowerCase() === w.es.toLowerCase();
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
    rings: (v) => v.options.map((o) => !!o.hint), at: (v, f) => v.options.findIndex((o) => o.pick === f),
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
    rings: (v) => v.options.map((o) => !!o.hint), at: (v, f) => v.options.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  }),
  catch: (s) => ({
    right(v) {
      const heard = v.canAsk ? lastWord() : v.bubble.text, all = known(s, heard);
      const list = v.stars.filter((o) => o.hide !== 'true' && all.some((w) => o.aria === 'Dibujo: ' + w.es));
      return list.length === 1 ? [list[0].pick] : [];
    },
    wrong(v) { const r = this.right(v)[0]; const o = v.stars.find((x) => x.hide !== 'true' && x.pick !== r && x.off !== 'true'); return o && o.pick; },
    rings: (v) => v.stars.map((o) => !!o.hint), at: (v, f) => v.stars.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  }),
  yesno: (s) => ({
    right(v) { const fits = known(s, lastWord()).some((w) => w.es === v.card.es); return [v.answers[fits ? 0 : 1].pick]; },
    wrong(v) { const fits = known(s, lastWord()).some((w) => w.es === v.card.es); return v.answers[fits ? 1 : 0].pick; },
    rings: (v) => v.answers.map((o) => !!o.hint), at: (v, f) => v.answers.findIndex((o) => o.pick === f), good: (v) => v.say.ink === '#B8F0E0'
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
      rings: (v) => v.keys.map((o) => !!o.hint), at: (v, f) => v.keys.findIndex((o) => o.tap === f), good: (v) => v.pose === 'happy', bad: (v) => v.say.gn === AGAIN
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
      rings: (v) => [].concat(...v.rooms.map((r) => [!!r.lamp.hint, !!r.tv.hint])), at: (v, f) => [].concat(...v.rooms.map((r) => [r.lamp.pick, r.tv.pick])).indexOf(f), good: (v) => v.say.gn === GOOD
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
    rings: (v) => v.jars.map((o) => !!o.hint), at: (v, f) => v.jars.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  }),
  /* the part of the day the sentence heard, or written, tells of */
  day: (s) => ({
    right(v) {
      const said = lastWord(), a = s.data.day.find((x) => same(x.gn, said || v.order.a + v.order.b + v.order.c));
      const list = a ? v.times.filter((o) => o.gn === a.when) : [];
      return list.length === 1 ? [list[0].pick] : [];
    },
    wrong(v) { const r = this.right(v)[0]; const o = v.times.find((x) => x.pick !== r); return o && o.pick; },
    rings: (v) => v.times.map((o) => !!o.hint), at: (v, f) => v.times.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
  })
};
/* the word's syllables (or the sentence's words), one after another: the lessons say them in order */
function builder(sentence) {
  const next = (v) => { const at = v.slots.findIndex((x) => !x.t); return at < 0 ? null : lower(v.word.parts[at]) === undefined ? null : v.word.parts[at]; };
  const isIt = (v, k) => { const t = next(v); return k.off !== 'true' && (sentence ? k.t === t : k.t === lower(t)); };
  return {
    right(v) { const k = v.keys.find((x) => isIt(v, x)); return k ? [k.tap] : []; },
    wrong(v) { const k = v.keys.find((x) => x.off !== 'true' && !isIt(v, x)); return k && k.tap; },
    rings: (v) => v.keys.map((o) => !!o.hint), at: (v, f) => v.keys.findIndex((o) => o.tap === f), many: true,
    good: (v) => v.slots.every((x) => x.t) && v.pose === 'happy', bad: (v) => v.say.gn === AGAIN
  };
}
/* the pages of the story (or the steps of the recipe) in the lessons' order; each card tells its page in Spanish */
function orderer(s) {
  const pages = () => { const st = C.stepsOf(s); return (st && st.length ? st : C.taleOf && C.taleOf(s) ? C.taleOf(s).pages : (window.__tpStories[(s.data || {}).story] || window.__tpStories.rape).pages).map((p) => p.es); };
  const left = (v) => v.cards.map((c, k) => ({ c, k, at: pages().indexOf(c.aria.replace(/^Dibujo( \d+, en su lugar)?: /, '')) })).filter((x) => x.c.off !== 'true');
  return {
    right(v) { const l = left(v); if (!l.length || l.some((x) => x.at < 0)) return []; return [l.sort((a, b) => a.at - b.at)[0].c.pick]; },
    wrong(v) { const l = left(v).sort((a, b) => a.at - b.at); return l.length > 1 ? l[1 + (this.i = (this.i || 0) + 1) % (l.length - 1)].c.pick : null; },
    rings: (v) => v.cards.map((o) => !!o.hint), at: (v, f) => v.cards.findIndex((o) => o.pick === f), many: true, quietAgain: true,
    good: (v) => v.pose === 'happy' && v.cards.every((c) => c.off === 'true'), bad: (v) => v.line.gn === AGAIN || v.pose === 'oops'
  };
}
/* the line under the game, in both languages */
const lineOf = (v) => { const x = v.say || v.line; return x.gn + ' · ' + x.es; };
const SCREEN = (game) => (game === 'recall' ? 'Pick' : C.GAMES[game].screen);
const roundOf = (v) => v.dotsAria;
/* the games with rounds, on the nights and tracks that have them; the recall on every night that opens with it */
const list = [];
NIGHTS.forEach((s) => TRACKS.forEach((t) => {
  K.games(s, t).filter((g) => PLAYERS[g]).forEach((g) => list.push([s, t, g]));
  if (C.recallWords && C.recallWords(Object.assign(C.sample(s.grade, t, C.sessions(s.grade).findIndex((x) => x.id === s.id)), { cur: s.id }), s, t).length) list.push([s, t, 'recall']);
}));
const played = {};
/* the round's word has come (or its line is read), and the round can be answered */
const settle = (b) => pass(b, 2600);
/* the taps of a round, one after another, until it is answered */
const answer = (b, P, v) => {
  for (let i = 0; i < 12; i++) {
    const now = b.draw(), t = P.right(now)[0];
    if (!t) return P.good(now) ? now : null;
    hand(GAPS); t();
    v = b.draw();
    if (!P.many || P.good(v)) return v;
  }
  return v;
};
const NOSTAR = { recall: true };
/* the games whose end card counts the answers right at the first try */
const COUNTED = { pick: 1, read: 1, place: 1, use: 1, rhyme: 1, recall: 1, letters: 1, yesno: 1, catch: 1, house: 1, jars: 1, day: 1 };
for (const [s, t, game] of list) {
  const where = game + ' at ' + s.id + ' ' + t, salt = 'g' + s.id + t;
  const line = (v) => v.scoreLine || v.doneLine || '';
  const first = (v) => { const m = /(\d+) de (\d+) a la primera\./.exec(line(v)), all = /Te salieron las (\d+)\./.exec(line(v)); return m ? [+m[1], +m[2]] : all ? [0, +all[1]] : null; };
  const start = () => { const P = PLAYERS[game](s); const b = open(SCREEN(game), s, t, { game, salt }); hand(300); return { P, b, v: settle(b) }; };

  /* each round missed twice, then answered */
  {
    const { P, b, v: v0 } = start();
    let v = v0, rounds = 0;
    for (let k = 0; k < 12 && !v.finished; k++) {
      const was = roundOf(v);
      if (!check(where + ', ' + was + ': its right answer can be told from what is heard or read', P.right(v, b).length === 1, { heard: lastWord(), written: v.target && v.target.gn })) break;
      const n = said.length, heard = P.cue || lastWord();
      let missed = 0, why = '';
      for (let m = 0; m < 2; m++) {
        const w = P.wrong(b.draw(), b);
        if (!w) break;
        hand(GAPS); w(); missed++;
        v = b.draw();
        check(where + ', ' + was + ': a wrong answer is «Eha\'ã jey»', P.bad ? P.bad(v) : v.say.gn === AGAIN, v.say || v.line);
        check(where + ', ' + was + ': a wrong answer leaves the round open', roundOf(v) === was && !v.finished && !P.good(v));
        why = lineOf(v);
        if (m === 0 && !P.quietAgain && heard && (game === 'rhyme' || (v.listenMode !== false && v.canAsk !== false))) {
          v = pass(b, 3000);
          check(where + ', ' + was + ': the word comes back after a miss', said.slice(n).some((x) => x === 'w:' + heard), said.slice(n));
        } else v = pass(b, 1000);
      }
      if (missed) {
        v = pass(b, 4000);
        check(where + ', ' + was + ': what it says of the mistake is still there four seconds later', lineOf(v) === why, [why, lineOf(v)]);
      }
      if (missed === 2) {
        const on = P.rings(v), at = P.at(v, P.right(v, b)[0]);
        check(where + ', ' + was + ': after two misses the right one rings, and it alone', on[at] === true && on.filter(Boolean).length === 1, on);
      } else check(where + ', ' + was + ': with fewer than two misses nothing rings', !P.rings(v).some(Boolean));
      v = answer(b, P, v);
      if (!check(where + ', ' + was + ': the right answer is taken', !!v && P.good(v))) break;
      rounds++;
      v = pass(b, 4200);
      check(where + ', ' + was + ': and the game goes on', v.finished || roundOf(v) !== was, roundOf(v));
    }
    check(where + ' ends', v && v.finished, v && roundOf(v));
    const f = v && first(v);
    if (f || COUNTED[game]) check(where + ', every round missed first: they came out, and no nought is counted', f && f[0] === 0 && f[1] === rounds && !/\b0\b/.test(line(v)), line(v));
    check(where + ', over: its star is kept as its card comes', kept.join() === 'won', kept);
    b.close();
  }
  /* each round right at once; two cards struck together */
  {
    const { P, b, v: v0 } = start();
    let v = v0, rounds = 0;
    for (let k = 0; k < 12 && !v.finished; k++) {
      const was = roundOf(v), other = P.wrong(v, b), right = P.right(v, b)[0];
      if (!right) break;
      hand(GAPS); right();
      if (!P.many) { if (other) other(); v = b.draw(); check(where + ', ' + was + ': a second card struck with the right one does nothing', P.good(v) && !P.rings(v).some(Boolean), v.say); }
      v = answer(b, P, b.draw());
      rounds++;
      if (!v || !P.good(v)) break;
      v = pass(b, 4200);
    }
    check(where + ', every answer right: over', v && v.finished);
    const f = v && first(v);
    if (f || COUNTED[game]) check(where + ', every answer right: all «a la primera»', f && f[0] === rounds && f[1] === rounds, line(v));
    check(where + ', over: its star is kept as its card comes', kept.join() === 'won', kept);
    if (v && v.finished) { v.done(E); check(where + ': its end card gives the night its star', ended.join() === game, ended.join()); }
    b.close();
    played[game] = (played[game] || 0) + 1;
  }
  /* closed after the first miss; closed with the last answer in, before the end card */
  {
    const { P, b, v: v0 } = start();
    let v = v0;
    const w = P.wrong(v, b);
    if (w) { hand(GAPS); w(); v = b.draw(); v.close(E); check(where + ', closed after a miss: back to the night, no star', ended.join() === 'go Tonight', ended.join()); ended.length = 0; v = pass(b, 2600); }
    for (let k = 0; k < 12 && !v.finished; k++) {
      const [, at, of] = /(\d+) de (\d+)/.exec(roundOf(v));
      const a = answer(b, P, v);
      if (!a || !P.good(a)) break;
      if (at === of) {
        a.close(E);
        check(where + ', closed with the last answer in: ' + (NOSTAR[game] ? 'no star to keep' : 'its star is kept'), ended.join() === (NOSTAR[game] ? 'go Tonight' : game), ended.join());
        break;
      }
      a.close(E);
      check(where + ', closed after ' + at + ' of ' + of + ': no star yet', ended.join() === 'go Tonight', ended.join());
      ended.length = 0;
      v = pass(b, 4200);
    }
    check(where + ', left before its card: none kept by its card', !kept.length, kept);
    b.close();
  }
}

/* ---------- the pairs ---------- */
let unlike = 0;
NIGHTS.forEach((s) => TRACKS.forEach((t) => {
  if (K.games(s, t).indexOf('pairs') < 0) return;
  for (let k = 0; k < 6; k++) {
    const where = 'pairs at ' + s.id + ' ' + t + ', play ' + k;
    const b = open('Pairs', s, t, { game: 'pairs', salt: 'p' + k });
    let v = b.draw();
    /* each card turned over, as a child who looks at all of them: what it shows, or what it says */
    const night = wordsOf(s), what = [];
    const look = (i) => {
      const n = said.length;
      hand(GAPS); v.cards[i].flip(); v = b.draw();
      const c = v.cards[i];
      /* (a picture that made a pair at once tells its word) */
      const w = c.showSound ? night.filter((x) => same(x.gn, lastWord())) : c.showWord ? night.filter((x) => x.gn === c.gn) : night.filter((x) => c.aria === 'Dibujo: ' + x.es || c.aria === 'Par encontrado: ' + x.gn);
      what[i] = { of: c.showSound ? 'sound' : c.showWord ? 'word' : 'pic', w: w.map((x) => C.fold(x.gn)), said: said.length > n };
      return c;
    };
    const n = v.cards.length;
    check(where + ' has two or three pairs', n === 4 || n === 6, n);
    if (k === 0) {
      /* each card beside the first one: two that do not go together are seen for a moment and turned back, and count
         for nothing; a third one struck meanwhile stays as it is */
      const shut = v.pairsAria;
      let apart = 0;
      for (let j = 1; j < n; j++) {
        look(0); look(j);
        const go = what[0].w.some((x) => what[j].w.indexOf(x) >= 0) && (what[0].of !== what[j].of || C.isOral(s, t));
        if (go) { check(where + ': two cards that go together are a pair', v.pairsAria !== shut, v.pairsAria); break; }
        apart++;
        check(where + ': two cards that are no pair are «Eha\'ã jey», and none is found', v.say.gn === AGAIN && v.pairsAria === shut, [v.say.gn, v.pairsAria]);
        const third = v.cards.find((c) => c.back), why = lineOf(v);
        if (!third) break;
        hand(GAPS); third.flip(); v = b.draw();
        check(where + ': only the two of them are up', v.cards.filter((c) => !c.back).length === 2, v.cards.map((c) => c.back));
        v = pass(b, 1500);
        check(where + ': and both turn back', v.cards.every((c) => c.back) && v.pairsAria === shut, v.pairsAria);
        v = pass(b, 4000);
        check(where + ': what he writes of the two is still there four seconds later, and he is startled no more', lineOf(v) === why && v.pose === 'stand', [why, lineOf(v), v.pose]);
      }
      unlike += apart;
      b.close();
      continue;
    }
    /* all of them, two by two; then each with its own */
    for (let i = 0; i < n && !v.finished; i++) if (!what[i]) { look(i); if (v.cards.filter((c) => !c.back && c.off === 'false').length === 2 || v.say.gn !== 'Ehendu') v = pass(b, 1800); }
    v = pass(b, 1500);
    const dealt = [...new Set([].concat(...what.filter(Boolean).map((x) => x.w)))];
    dealt.forEach((a) => dealt.forEach((z) => { if (a !== z && C.holds(a, z) && what.filter(Boolean).some((x) => x.w.indexOf(a) >= 0 && x.w.indexOf(z) < 0) && what.filter(Boolean).some((x) => x.w.indexOf(z) >= 0 && x.w.indexOf(a) < 0)) check(where + ' deals «' + a + '» beside «' + z + '», which holds it', false); }));
    for (let g = 0; g < n && !v.finished; g++) {
      const up = v.cards.findIndex((c) => !c.back && c.off === 'false');
      const i = up >= 0 ? up : v.cards.findIndex((c) => c.back);
      if (i < 0) break;
      const j = what.findIndex((x, k2) => x && k2 !== i && v.cards[k2].off === 'false' && v.cards[k2].back && x.w.some((y) => what[i].w.indexOf(y) >= 0) && (x.of !== what[i].of || C.isOral(s, t)));
      if (!check(where + ': every card has its other', j >= 0, what[i])) break;
      const p = parseInt(v.pairsAria, 10);
      if (up < 0) look(i);
      look(j);
      check(where + ': two cards that go together are a pair', parseInt(v.pairsAria, 10) === p + 1, v.pairsAria);
      check(where + ': and its word is said', what[i].w.concat(what[j].w).indexOf(lastWord()) >= 0, lastWord());
      if (parseInt(v.pairsAria, 10) * 2 === n) { v.close(E); check(where + ', closed with the last pair found: its star is kept', ended.join() === 'pairs', ended.join()); ended.length = 0; }
      v = pass(b, 1800);
    }
    check(where + ' ends, its star kept', v.finished && kept.join() === 'won', [v.pairsAria].concat(kept));
    if (v.finished) { v.done(E); check(where + ': its end card gives the star', ended.join() === 'pairs', ended.join()); }
    b.close();
    played.pairs = (played.pairs || 0) + 1;
  }
}));

check('two cards that do not go together were turned over', unlike > 40, unlike);

/* ---------- the big stars ---------- */
const keep = (st) => { const a = { state: Object.assign(C.fresh(), { started: true, screen: 'Check' }, st) }; const h = C.handlers(() => a.state, (fn) => { a.state = Object.assign({}, a.state, fn(a.state) || {}); }); a.checked = (n, of) => { run(1000); h.checked(n, of); return a.state.checks[a.state.cur || s0.id] || a.state.checks[s0.id]; }; const s0 = C.session(st.cur); return a; };
let letters = 0;
STARS.forEach((s, at) => TRACKS.forEach((t, ti) => {
  const where = 'the big star ' + s.id + ' ' + t;
  const rounds = (b) => /(\d+) de (\d+)/.exec(b.draw().dotsAria).slice(1).map(Number);
  /* the right card of a question: of a word, by what is heard or read; of a text's question, by the lessons' own; of
     a letter, the one that is written in the place left empty in the word just heard */
  const right = (b, v) => {
    const q = b.c.qList[rounds(b)[0] - 1], heard = v.listenMode && !q.kind ? lastWord() : v.target.gn;
    if (q.kind === 'letter') {
      const own = known(s, lastWord()).map((w) => C.fold(w.gn)), fits = v.options.map((o, k) => k).filter((k) => own.includes(v.gap.on ? C.fold(v.gap.a + v.options[k].text + v.gap.c) : C.fold(v.options[k].text)));
      letters++;
      /* (or, of two spellings, both on the cards and none over them) */
      const over = v.gap.on ? v.gap.b === '' : v.options.length === 2 && fits.length === 1;
      check(where + ': a question on a letter shows it nowhere', over && !v.bubble.on && !v.listenMode && !v.readMode && v.tileMode, [v.gap, v.bubble]);
      return fits.length === 1 ? fits[0] : -1;
    }
    if (q.kind) return v.options.findIndex((o) => o.key === q.picKey && o.aria.indexOf('Dibujo: ' + q.es) === 0);
    const all = known(s, heard);
    const list = v.options.map((o, k) => k).filter((k) => all.some((w) => v.options[k].key === w.picKey && v.options[k].aria === 'Dibujo: ' + w.es));
    return list.length === 1 ? list[0] : -1;
  };
  const b0 = open('Check', s, t, { salt: 'c' });
  hand(300);
  const n = rounds(b0)[1];
  b0.close();
  /* the first `miss` questions missed once, the others right at once; all of them on one track, some on the others */
  const plays = ti === at % 3 ? Array.from({ length: n + 1 }, (_, k) => k) : [0, 1];
  plays.forEach((miss) => {
    const b = open('Check', s, t, { salt: 'c' });
    hand(300);
    let v = settle(b);
    for (let k = 0; k < n; k++) {
      const r = right(b, v);
      if (!check(where + ', question ' + (k + 1) + ': its right card can be told', r >= 0, { heard: lastWord(), written: v.target.gn })) break;
      if (k < miss) {
        const w = v.options.findIndex((o, j) => j !== r);
        hand(GAPS); v.options[w].pick(); v = b.draw();
        check(where + ', question ' + (k + 1) + ': a wrong card is «Eha\'ã jey», and the question stays', v.say.gn === AGAIN && rounds(b)[0] === k + 1, v.say.gn);
        /* (of two spellings, one missed, only the right one is left) */
        const w2 = v.options.findIndex((o, j) => j !== r && o.off !== 'true');
        if (k === 0 && w2 >= 0) {
          v = pass(b, 3000);
          hand(GAPS); v.options[w2].pick(); v = b.draw();
          check(where + ': after two misses the right card rings, and it alone', v.options.every((o, j) => !!o.hint === (j === r)), v.options.map((o) => o.hint));
        }
        v.close(E);
        check(where + ', closed halfway: not lit', ended.join() === 'go Main', ended.join());
        ended.length = 0;
        v = pass(b, 3000);
      }
      hand(GAPS); v.options[r].pick();
      const other = v.options.findIndex((o, j) => j !== r && o.off !== 'true');
      if (other >= 0) v.options[other].pick();
      v = b.draw();
      check(where + ', question ' + (k + 1) + ': the right card is taken, and one struck with it does nothing', v.say.gn === GOOD && !v.options.some((o) => o.hint), v.say.gn);
      if (k === n - 1) { v.close(E); check(where + ', closed with the last answer in: lit, with its count', ended.join() === 'checked ' + (n - miss) + '/' + n, ended.join()); ended.length = 0; }
      v = pass(b, 4200);
    }
    const share = (n - miss) / n, want = share >= 0.9 ? 3 : share >= 0.6 ? 2 : 1;
    check(where + ', ' + (n - miss) + ' of ' + n + ' at the first try: ' + want + ' small stars', v.finished && v.earnedAria === want + ' de 3 estrellas' && v.resultLine === (miss < n ? n - miss + ' de ' + n + ' a la primera.' : 'Te salieron las ' + n + '.'), [v.earnedAria, v.resultLine]);
    check(where + ', over: it is kept as its card comes, with its count', kept.join() === 'won ' + (n - miss) + '/' + n, kept);
    if (v.finished) { v.done(E); check(where + ': its card lights it with its count', ended.join() === 'checked ' + (n - miss) + '/' + n, ended.join()); }
    const a = keep({ cur: s.id, grade: s.grade, home: s.grade, track: t }), got = a.checked(n - miss, n);
    check(where + ', ' + (n - miss) + ' of ' + n + ': as many small stars kept as its card shows', got && got.stars === want, got);
    b.close();
    played.check = (played.check || 0) + 1;
  });
}));
check('questions on a letter were asked in the big stars', letters >= 40, letters);
/* the limits themselves, and a big star played again */
{
  const s = STARS[0], of = (n, m) => keep({ cur: s.id, grade: s.grade, home: s.grade, track: 'L2' }).checked(n, m).stars;
  [[0, 5, 1], [59, 100, 1], [60, 100, 2], [3, 5, 2], [89, 100, 2], [9, 10, 3], [90, 100, 3], [5, 5, 3]].forEach(([n, m, want]) => check(n + ' of ' + m + ' at the first try is ' + want + ' small stars', of(n, m) === want, of(n, m)));
  [[1, 3, 3], [2, 3, 3], [3, 1, 3], [2, 1, 2], [1, 2, 2]].forEach(([was, now, want]) => {
    const n = { 1: 0, 2: 3, 3: 5 };
    const a = keep({ cur: s.id, grade: s.grade, home: s.grade, track: 'L2' });
    a.checked(n[was], 5);
    a.state = Object.assign({}, a.state, { screen: 'Check', cur: s.id });
    const got = a.checked(n[now], 5);
    check('a big star with ' + was + ' small stars, played again for ' + now + ', has ' + want, got.stars === want, got);
  });
}

/* ---------- left halfway: quiet; over: its «Iporãite!» ends ---------- */
{
  const s = NIGHTS[0], calls = [];
  const stop = S.stop;
  S.stop = () => { calls.push('stop'); stop(); };
  const on = (screen, more) => {
    let st = Object.assign(C.sample(s.grade, 'L2', 0), { home: s.grade, screen, cur: s.id, game: 'pick' }, more);
    const act = C.handlers(() => st, (fn) => { st = Object.assign({}, st, fn(st) || {}); });
    run(1000); calls.length = 0;
    return act;
  };
  ['Pick', 'Meet', 'Say', 'Story', 'Check'].forEach((screen) => {
    on(screen).go('Tonight');
    check('a game left by its cross goes quiet (' + screen + ')', calls.length > 0);
    on(screen).back();
    check("a game left by the phone's Back goes quiet (" + screen + ')', calls.length > 0);
  });
  on('Main').go('Sky');
  check('a tap on the path stops nothing', calls.length === 0, calls);
  on('Pick').finish('pick');
  check('a game that is over ends its «Iporãite!»', calls.length === 0, calls);
  on('Check', { cur: STARS[0].id }).checked(5, 5);
  check('a big star that is over ends its line', calls.length === 0, calls);
  S.stop = stop;
}

/* ---------- a question that is read, to a screen reader ---------- */
{
  const read = {}, TAPS = {
    Pick: (v) => v.options.map((o) => o.pick), Check: (v) => v.options.map((o) => o.pick), Catch: (v) => v.stars.map((o) => o.pick),
    House: (v) => [].concat(...v.rooms.map((r) => [r.lamp.pick, r.tv.pick])), Letters: (v) => v.keys.map((o) => o.tap)
  };
  /* what the board writes to be read, and whether it does */
  const reads = { Pick: (v) => v.readMode, Check: (v) => v.readMode || v.lineRead, Catch: (v) => !v.canAsk, House: (v, off) => off, Letters: (v, off) => off };
  const shown = (v, text) => {
    const has = (x, d) => (typeof x === 'string' ? x === text : !!x && typeof x === 'object' && d < 4 && Object.keys(x).some((k) => has(x[k], d + 1)));
    return Object.keys(v).some((k) => k !== 'readGn' && k !== 'announce' && has(v[k], 0));
  };
  const look = (b, board, s, t, voice, where) => {
    const good = (v) => v.say.gn === GOOD || v.pose === 'happy';
    /* (a word to read in Pick: what to do is said at the first, and after a word that was heard; then only which it
       is) */
    const word = board === 'Pick' && b.c.view().game !== 'use';
    let before = false;
    hand(300);
    for (let r = 0; r < 5; r++) {
      let v = settle(b);
      if (v.finished) break;
      const quiet = !voice && board === 'Letters' && C.isOral(s, t);
      if (quiet) { check(where + ': nothing is written yet, nothing told to read', v.readGn === '', v.readGn); hand(GAPS); v.listen(); v = pass(b, 400); }
      const at = where + ', ' + roundOf(v);
      if (reads[board](v, board === 'House' ? !voice : quiet)) {
        const text = String(v.readGn).slice(1);
        const line = board === 'Check' && v.lineRead && b.c.qList[b.c.state.r].line.gn;
        if (!check(at + ': the text to read is told by itself, as it is written', v.readGn[0] === ' ' && text && (line ? text === line : shown(v, text)), v.readGn)) break;
        check(at + ': what to do comes first, in Spanish, without it', word ? (before ? /^\d de \d\.$/ : /^(\d de \d\. )?Leé y tocá el dibujo:$/).test(v.announce)
          : v.announce.replace('Leé y tocá', '').indexOf(text) < 0 && /[?:]$/.test(v.announce), v.announce);
        read[board] = (read[board] || 0) + 1;
        before = true;
      } else { before = false; check(at + ': nothing to read, nothing told', v.readGn === '', v.readGn); }
      /* one card after another until the right one */
      for (let i = 0, on = true; on && i < 12; i++) {
        hand(GAPS);
        const tap = TAPS[board](b.draw())[i];
        if (!tap) break;
        tap(); v = pass(b, 400);
        check(at + ': answered, how it went is told, and no text to read', v.readGn === '' && /¡Muy bien!|otra vez/.test(v.announce), [v.announce, v.readGn]);
        if (good(v)) { on = false; v = pass(b, 4200); }
      }
    }
    b.close();
  };
  [true, false].forEach((voice) => {
    list.filter((x) => TAPS[SCREEN(x[2])]).forEach(([s, t, game]) => look(open(SCREEN(game), s, t, { game, salt: 'r', voice }), SCREEN(game), s, t, voice, game + ' at ' + s.id + ' ' + t + (voice ? '' : ', voice off')));
    STARS.forEach((s) => TRACKS.forEach((t) => look(open('Check', s, t, { salt: 'r', voice }), 'Check', s, t, voice, 'the big star ' + s.id + ' ' + t + (voice ? '' : ', voice off'))));
  });
  Object.keys(TAPS).forEach((board) => check('questions that are read were looked at on ' + board, read[board] >= 9, read[board]));
}

/* ---------- the phone's clock put back an hour in the middle of it all ---------- */
{
  const HOUR = 36e5;
  let st = Object.assign(C.sample('g1', 'L2', 0), { home: 'g1', screen: 'Main', cur: null });
  const act = C.handlers(() => st, (fn) => { st = Object.assign({}, st, fn(st) || {}); });
  run(1000); act.go('Sky');
  K.clock(-HOUR);
  run(1000); act.go('Main');
  check('with the clock put back an hour, the path answers the next tap', st.screen === 'Main', st.screen);
  K.clock(HOUR);
  /* (a second tap within a moment is the same tap: the button of the screen after it is not pressed) */
  run(1000); act.go('Sky');
  run(200); act.go('Main');
  check('a double tap is one tap', st.screen === 'Sky', st.screen);
  run(500); act.go('Main');
  check('…and the next one is another', st.screen === 'Main', st.screen);
  const seen = {};
  for (const [s, t, game] of list) {
    if (seen[game]) continue;
    seen[game] = true;
    const P = PLAYERS[game](s), b = open(SCREEN(game), s, t, { game, salt: 'k' });
    hand(300);
    let v = settle(b);
    const w = P.wrong(v, b), same2 = w && P.at(v, w);
    if (w) { hand(GAPS); w(); v = pass(b, 3000); }
    K.clock(-HOUR);
    hand(GAPS);
    /* the same wrong one once more, where it can still be touched: a miss of its own, and after two the right one
       rings */
    const more = w && [v.keys, v.cards, v.answers].filter(Boolean).map((l) => l[same2])[0];
    if (more && more.off !== 'true') {
      (more.pick || more.tap)();
      v = b.draw();
      check('with the clock put back an hour, a second miss in ' + game + ' counts', P.rings(v).some(Boolean), P.rings(v));
      v = pass(b, 3000);
    } else if (game === 'house') {
      const all = [].concat(...v.rooms.map((x) => [x.lamp, x.tv]));
      all[same2].pick();
      v = b.draw();
      check('with the clock put back an hour, a second miss in the house counts', P.rings(v).some(Boolean), P.rings(v));
      v = pass(b, 3000);
    }
    v = answer(b, P, b.draw());
    check('with the clock put back an hour, ' + game + ' takes the right answer', v && P.good(v));
    K.clock(HOUR);
    b.close();
  }
  /* the boards that hold back a double tap of their own: a tap, the clock put back, a tap */
  const meet = open('Meet', NIGHTS[0], 'L2', { game: 'meet' });
  hand(300); let m = pass(meet, 1500);
  hand(GAPS); m.next(E); m = pass(meet, 1500);
  const at = meet.c.state.i;
  K.clock(-HOUR);
  hand(GAPS); m.next(E); m = pass(meet, 1500);
  check('with the clock put back an hour, the words go on', meet.c.state.i === at + 1, [at, meet.c.state.i]);
  K.clock(HOUR);
  meet.close();
  /* put back between a right answer and the question after it: the same finger, once it has rested, answers that one */
  const night = NIGHTS.find((s) => C.gamesFor(s, 'L2').includes('pick')), P = PLAYERS.pick(night), pick = open('Pick', night, 'L2', { game: 'pick', salt: 'k' });
  hand(300); let v = settle(pick);
  hand(GAPS, 7); P.right(v, pick)[0]();
  K.clock(-HOUR);
  v = pass(pick, 3000);
  hand(GAPS, 7); P.right(v, pick)[0](); v = pick.draw();
  check('with the clock put back an hour before a question comes, the finger that rested answers it', P.good(v), v.say);
  K.clock(HOUR);
  pick.close();
}

/* ---------- a finger that goes on tapping ---------- */
{
  const tales = {
    wh: (s) => ({
      right: (v, b) => { const now = b.c.state, a = C.talesOf(s)[now.t].asks[now.q]; return v.options.filter((o) => o.key === a.right.picKey).map((o) => o.pick); },
      wrong(v, b) { const r = this.right(v, b)[0]; return (v.options.find((o) => o.pick !== r && o.off !== 'true') || {}).pick; },
      at: (v, f) => v.options.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
    }),
    /* (any choice is right: what counts is that it was made) */
    make: () => ({
      right: (v) => (v.making ? [v.options[1].pick] : []), wrong: () => null,
      at: (v, f) => v.options.findIndex((o) => o.pick === f), good: (v, b) => !b.c.state.act === false
    }),
    check: (s) => ({
      right: (v, b) => { const q = b.c.qList[b.c.state.r], x = q.kind === 'rhyme' ? q.rhyme.right : q.kind === 'line' ? q.line.right : q; return v.options.filter((o) => (q.kind === 'letter' ? o.text === q.letter.right : o.key === x.picKey)).map((o) => o.pick); },
      wrong(v, b) { const r = this.right(v, b)[0]; return (v.options.find((o) => o.pick !== r && o.off !== 'true') || {}).pick; },
      at: (v, f) => v.options.findIndex((o) => o.pick === f), good: (v) => v.say.gn === GOOD
    })
  };
  /* what lies under the finger at a place, as the screen is now (the places are the cards', in their order) */
  const under = (v, at) => {
    const l = v.rooms ? [].concat(...v.rooms.map((r) => [r.lamp, r.tv])) : v.options || v.stars || v.answers || v.jars || v.times || v.keys;
    const o = (l || [])[at];
    return o && (o.pick || o.tap);
  };
  const missed = (b) => { const x = b.c.state; return (Array.isArray(x.wrong) ? x.wrong.length : 0) + (x.tried ? x.tried.length : 0) + (typeof x.miss === 'number' ? x.miss : 0); };
  const question = (b) => { const x = b.c.state; return [x.part || '', x.t || 0, x.q || 0, x.r || 0, x.i || 0].join(':'); };
  /* 50 ms go by; the board is drawn again if that changed it (v: as it was drawn last) */
  const tick = (b, v) => { const x = b.c.state; run(50); return b.c.state === x ? v : b.draw(); };
  /* (the games that ask one thing after another: a word built or a story put in order is one round of many taps) */
  const all = list.filter(([, , g]) => !/^(build|sentence|order|steps)$/.test(g)).concat(
    ...NIGHTS.map((s) => TRACKS.map((t) => K.games(s, t).filter((g) => g === 'wh' || g === 'make').map((g) => [s, t, g]))).flat(), STARS.flatMap((s) => TRACKS.map((t) => [s, t, 'check'])));
  const count = {};
  all.forEach(([s, t, game]) => {
    if (TRACKS.indexOf(t) !== (NIGHTS.indexOf(s) + STARS.indexOf(s) + 2) % 3) return;
    [200, 450, 700, 900].forEach((gap) => {
      const P = (tales[game] || PLAYERS[game])(s), where = game + ' at ' + s.id + ' ' + t + ', a tap every ' + gap + ' ms';
      const b = open(game === 'check' ? 'Check' : SCREEN(game), s, t, { game: game === 'check' ? null : game, salt: 'd' });
      hand(300);
      let v = settle(b);
      for (let k = 0; k < 12 && !v.finished && !(game === 'make' && !v.making); k++) {
        const right = P.right(v, b)[0], at = right && P.at(v, right), was = question(b);
        if (!check(where + ': its right answer can be told', !!right, was)) break;
        /* (the first question: a slip mended at once, 250 ms later) */
        const slip = k === 0 && gap === 450 && P.wrong(v, b);
        hand(GAPS, slip ? P.at(v, slip) : at);
        if (slip) { slip(); v = b.draw(); run(250); hand(0, at); P.right(v, b)[0](); } else right();
        v = b.draw();
        if (!check(where + ', question ' + (k + 1) + ': the right answer is taken' + (slip ? ' right after a miss' : ''), P.good(v, b), v.say)) break;
        /* it goes on for 4 seconds at the same place, whatever comes there */
        let since = -1, taken = false, beat = 0;
        for (let ms = 0; ms < 4000 && !taken; ms += gap) {
          for (let x = 0; x < gap; x += 50) { v = tick(b, v); if (question(b) !== was && since < 0) since = 0; else if (since >= 0) since += 50; }
          if (v.finished || since >= 4000) break;
          hand(0, at);
          const f = under(v, at), before = missed(b);
          if (f) f();
          v = b.draw();
          if (since < 0) continue;
          beat++;
          taken = P.good(v, b) || missed(b) > before;
          check(where + ', question ' + (k + 2) + ': answered by the same finger ' + since + ' ms after it came', !taken, [was, question(b)]);
        }
        if (v.finished || taken) break;
        if (since >= 0) count[game] = (count[game] || 0) + beat;
        /* (it rests: the next question's answer, on that card or on another, counts) */
        v = pass(b, 1500);
      }
      b.close();
    });
  });
  check('fingers that go on tapping were tried on every game that asks one thing after another', ['pick', 'read', 'recall', 'place', 'use', 'rhyme', 'catch', 'yesno', 'letters', 'house', 'jars', 'day', 'wh', 'make', 'check'].every((g) => count[g] > 20), count);

  /* …and on what is put together: the finger on the last piece of the word, the sentence, the story or the recipe puts
     none in the next one, right or wrong */
  let words = 0;
  list.filter(([, , g]) => /^(build|sentence|order|steps)$/.test(g)).forEach(([s, t, game], n) => [200, 450, 700].forEach((gap) => {
    if (TRACKS.indexOf(t) !== n % 3 && game === 'build') return;
    const P = PLAYERS[game](s), where = game + ' at ' + s.id + ' ' + t + ', a tap every ' + gap + ' ms', b = open(SCREEN(game), s, t, { game, salt: 'd' });
    hand(300);
    let v = settle(b), at = -1;
    for (let i = 0; i < 12 && !P.good(v); i++) { const f = P.right(v)[0]; at = P.at(v, f); hand(GAPS, at); f(); v = b.draw(); }
    if (!check(where + ': its first round is put together', P.good(v))) return;
    const was = b.c.state.r, bare = () => { const x = b.c.state; return !(x.used || x.placed || []).length && !(x.miss || 0); };
    let came = 0;
    for (let ms = 0; ms < 4000; ms += gap) {
      run(gap); v = b.draw();
      if (v.finished) break;
      hand(0, at);
      (v.keys ? v.keys[at] ? v.keys[at].tap : () => {} : v.cards[at].pick)();
      v = b.draw();
      if (b.c.state.r === was) continue;
      came++;
      if (!check(where + ': the same finger puts a piece in the next round', bare(), [ms, b.c.state.used || b.c.state.placed, b.c.state.miss])) break;
    }
    if (came) {
      words += came;
      v = pass(b, 1500);
      const f = P.right(v)[0];
      hand(0, P.at(v, f)); f(); v = b.draw();
      check(where + ': once it has rested, a tap puts one in', (b.c.state.used || b.c.state.placed).length === 1, [b.c.state.used || b.c.state.placed, b.c.state.miss]);
    }
    b.close();
  }));
  check('…and on every game where something is put together', words > 300, words);

  /* the big star from its first answer on (at: the place of that card): every 50 ms, the places tapped then, as tap
     says them (told how long ago the answer was, how old the next question is, -1 before it comes, and where the two
     right cards are); by: whose taps they are. What comes back is how old that question was as it was answered: 0 if
     it never was, in the 9 seconds this goes on */
  const s = STARS[0], P = tales.check(s), OTHER = 50;
  const play = (tap, by) => {
    const b = open('Check', s, 'L2', { salt: 'd' });
    hand(1500);
    let v = settle(b), since = -1, got = 0;
    const first = P.right(v, b)[0], at = P.at(v, first), was = question(b);
    hand(GAPS, at); first(); v = b.draw();
    for (let ms = 50; ms <= 9000 && !got; ms += 50) {
      v = tick(b, v);
      since = question(b) === was ? -1 : since < 0 ? 0 : since + 50;
      const is = since < 0 ? -1 : P.at(v, P.right(v, b)[0]);
      if (is === at) check('the second answer lies elsewhere than the first', false, at);
      [].concat(tap(ms, since, at, is)).filter((x) => x >= 0).forEach((place) => {
        (by || hand)(0, place);
        const f = under(v, place), before = missed(b);
        if (f) f();
        v = b.draw();
        if (since >= 0 && !got && (P.good(v, b) || missed(b) > before)) got = since;
      });
    }
    b.close();
    return got;
  };
  const every = (gap) => (ms) => ms % gap === 0;
  /* in a question's first moment no tap counts, whoever makes it; then each does */
  check('a tap 550 ms after a question came does not answer it, the next one, at 700 ms, does', play((ms, since, at, is) => (since === 550 || since === 700 ? is : -1)) === 700);
  check('…a screen reader\'s, or a keyboard\'s, the same', play((ms, since, at, is) => (since === 550 || since === 700 ? is : -1), K.reader) === 700);
  [200, 300, 450, 600].forEach((gap) => {
    const goes = every(gap);
    [[hand, 'a finger'], [K.reader, 'a key']].forEach(([by, who]) => {
      const alone = play((ms, since, at) => (goes(ms) ? at : -1), by);
      check(who + ' every ' + gap + ' ms on the card that was right: the next question is answered only as it is 4 seconds old', alone >= 4000 && alone < 4000 + gap, alone);
      check('…and an answer on another card counts, though that goes on', play((ms, since, at, is) => (goes(ms) ? [at] : []).concat(since === 700 ? is : []), by) === 700);
    });
    check('a second finger every ' + gap + ' ms where no card is: the answer counts', play((ms, since, at, is) => (goes(ms) ? [OTHER] : []).concat(since === 700 ? is : [])) === 700);
    const over = play((ms) => (goes(ms) ? (ms / gap) % 3 : -1));
    check('a finger from card to card, one every ' + gap + ' ms: none counts before the question is 4 seconds old, whichever it is on', gap * 3 > 1200 || (over >= 4000 && over < 4000 + gap), over);
  });
  /* it rests: twice its longest pause of late, 600 ms at the least and 1200 at the most */
  [[200, 600], [250, 600], [450, 900], [550, 1100], [700, 1200], [1000, 1200]].forEach(([gap, rest]) => [0, 50].forEach((more) => {
    let last = 0;
    const got = play((ms, since, at) => {
      if (since < 200 ? every(gap)(ms) : !last && every(gap)(ms)) { if (since >= 200) last = ms; return at; }
      return last && ms === last + rest + more ? at : -1;
    });
    check('a finger every ' + gap + ' ms, and then a pause of ' + (rest + more) + ' ms: its next tap ' + (more ? 'counts' : 'does not count'), (got > 0) === !!more, got);
  }));
  /* an uneven one: the longest of its last three pauses is the one that counts; and two taps make no rhythm yet */
  const uneven = (pauses) => { let next = pauses[0], k = 0; return (ms, since, at) => { if (ms !== next) return -1; next += pauses[++k % pauses.length]; return at; }; };
  [[500, 500, 500, 900], [300, 600, 300, 1000], [350, 650, 1150]].forEach((p) => { const got = play(uneven(p)); check('a finger that pauses ' + p.join(', ') + ' ms, over and over: no answer before the question is 4 seconds old', got >= 4000, got); });
  let came = 0;
  play((ms, since) => { if (since === 0) came = ms; return -1; });
  [[1150, false], [1250, true]].forEach(([rest, counts]) => {
    const got = play((ms, since, at) => ([came - 200, came - 50, came - 50 + rest].indexOf(ms) >= 0 ? at : -1));
    check('two taps close together just before the question, and one ' + rest + ' ms later: it ' + (counts ? 'counts' : 'does not count'), (got > 0) === counts, got);
  });
  /* what a place is: the whole of a button, or the point where a tap fell on none; and a finger that slips off it is
     still there, 44 px at the most from the button, on nothing, or from its own last tap, on another one. Taps every
     half a second, a question right after them, and more taps from 0.7 seconds after it on: [where the last one is, the
     taps before, the taps after, does it go on where the first ones were?]; a tap: its point and what it falls on (no
     point: a key's) */
  const key = (left, top, right, bottom) => { const k = { getBoundingClientRect: () => ({ left, top, right, bottom }), closest: () => k }; return k; };
  const wide = key(100, 200, 300, 320), next = key(308, 200, 508, 320), coming = key(108, 218, 292, 330), air = { closest: () => null };
  const small = key(100, 600, 140, 640), beside = key(148, 600, 188, 640);
  [['at the other end of the button', [[110, 210, wide]], [[290, 310, wide]], true],
    ['40 px from a tap on nothing, on nothing', [[200, 500, air]], [[235, 540, air]], true],
    ['50 px from a tap on nothing, on nothing', [[200, 500, air]], [[250, 500, air]], false],
    ['40 px from a tap on nothing, on a button', [[200, 350, air]], [[200, 310, wide]], true],
    ['90 px from a tap on nothing, on a button', [[200, 400, air]], [[200, 310, wide]], false],
    ['at the other end of a button first tapped beside it', [[200, 350, air], [200, 315, wide]], [[110, 210, wide]], true],
    ['a little under the button, as the browser gives it a touch there', [[110, 210, wide]], [[290, 330, wide]], true],
    ['40 px under the button, on nothing', [[110, 210, wide]], [[290, 360, air]], true],
    ['50 px under the button, on nothing', [[110, 210, wide]], [[290, 370, air]], false],
    ['on the button again after one tap beside it', [[200, 310, wide]], [[200, 350, air], [110, 210, wide]], true],
    ['on the next button, 30 px from the last tap', [[110, 210, wide], [290, 260, wide]], [[320, 260, next]], true],
    ['on the next button, 50 px from the last tap', [[290, 260, wide]], [[340, 260, next]], false],
    ['further on that next button, after a slip on it', [[290, 260, wide]], [[320, 260, next], [360, 260, next]], false],
    ['on the button again after a slip on the next one', [[290, 260, wide]], [[320, 260, next], [110, 210, wide]], true],
    ['at a corner of the button that it had not yet as it came in', [[110, 210, wide]], [[115, 225, coming], [290, 204, wide]], true],
    ["on the button, beside another finger's tap on the next one", [[200, 260, wide]], [[312, 260, next], [295, 260, wide]], true],
    ["a key's, on the same small button", [[small]], [[small]], true],
    ["a key's, on the small button beside it", [[small]], [[beside]], false]
  ].forEach(([where, before, after, same]) => {
    const at = (ms, t) => {
      run(ms);
      if (t.length === 1) { K.tell('click', { target: t[0], pointerType: '', detail: 0, clientX: 0, clientY: 0 }); return; }
      const e = { target: t[2], pointerType: 'touch', clientX: t[0], clientY: t[1] };
      K.tell('pointerdown', e); K.tell('click', Object.assign({ detail: 1 }, e));
    };
    const asks = { props: { act: {} } };
    run(5000); before.concat(before.slice(-1)).forEach((t) => at(500, t));
    run(100); C.idle(asks, where, () => {});
    after.forEach((t, i) => at(i ? 300 : 700, t));
    check('a tap ' + where + (same ? ': the same finger goes on there' : ': another place, and it counts'), C.hasty(asks) === same);
    asks.gone = true;
  });
  /* one tap from when the finger comes down to when it goes up, however long that is: laid there before the question */
  const asks = { props: { act: {} } }, e = { target: wide, pointerType: 'touch', clientX: 200, clientY: 260 };
  run(5000); K.tell('pointerdown', e); C.idle(asks, 'long', () => {}); run(1500); K.tell('click', Object.assign({ detail: 1 }, e));
  check('a finger that was down before the question came, and goes up 1.5 seconds later, does not answer it', C.hasty(asks));
  run(1300); K.tell('pointerdown', e); K.tell('click', Object.assign({ detail: 1 }, e));
  check('…and its next tap does', !C.hasty(asks));
  asks.gone = true;
}

const missing = Object.keys(C.GAMES).filter((g) => !played[g] && ['meet', 'say', 'story', 'song', 'twister', 'tale', 'wh', 'make'].indexOf(g) < 0);
check('every game was played', missing.length === 0, missing);
check('every way to play has a night', list.length > 200 && STARS.length > 20, [list.length, STARS.length]);
console.log(Object.keys(played).sort().map((g) => g + ' ' + played[g]).join(', ') + ': games played to their end with every answer right, and again with every round missed twice');
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('no problems');

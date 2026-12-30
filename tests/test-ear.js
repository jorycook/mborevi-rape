/* Every round a child plays by ear asks a word that can be heard: its clip is in the voice index (window.__tpVoiced,
   written by tools/audio/voiced.js). The games are played here as the boards deal them, not as the engine is meant to:
   Pick, the big star, YesNo, Catch and Say on every night heard by ear, and Letters where the night gives it by ear,
   every track, over a few plays (salts). Pick and Say are also played on the nights the rotation gives another game
   (a game kept from before can still be opened there): where none of the night's words can be heard, Pick's rounds
   are read, never asked by ear, and Say adds other words that can be heard (sayRule; its last fallback, the unit's
   words on a grade's very first night where nothing of tonight's can be heard, is tried with those clips taken out of
   the index, since no night reaches it with today's clips). The big star brings back words of the grade's earlier
   units whose big star is lit: one in a grade's second unit, two from its third on, never with a picture already in
   the attempt, and the other pictures of such a question are of its own unit (so it is not the one picture from
   elsewhere among this unit's). Say's «Ehendu» shows only on a line that has a clip, on every night,
   and «Upéi» does not go from working to waiting while a line's clip is still on its way. The order game of the story
   nights is played too, on every track (playOrder, below: a card's speaker only on a page with a clip; and dealt 600
   times over, `deals`: a set of pages that comes up once in six plays is not met in eight), once with its
   clips there (what Mborevi'i says, in order) and once with the voice off (each page written as its card goes in). A
   request for permission is asked beside the same thing wished, as Pick, the big star and the catch game deal it, and
   YesNo never names the wish for it. And no speaker looks live on a word or page that has no clip at all, on any
   night, track and game that can be opened there (also one kept from before), with the voice on: Meet, the story and
   the catch game cross it out, labelled «Sin voz todavía», the others leave it out or never ask it by ear; on a slow
   line a clip still on its way keeps its speaker live. 2.º grado's unit 6 is played on a sound that plays and ends:
   its rhyme game by ear (simulated) and with the voice off (the cue, then each card named, or every word written and
   nothing named), and its big star on every track (a rhyme heard, the cards named; a line read, or heard by a word's
   turns where it has a clip; no picture twice). Fails on a round that asks a word with no clip, on a round to
   read where a word could be heard, on a game with no round at all, on a big star that does not mix as it should, on
   an order game that does not deal, say or end as it should, on a letter of the big star whose word is written before it
   is answered, on a request for permission asked without its wish, and on a speaker that looks live with nothing to
   play (or crossed out with a clip on its way). */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
/* the words whose clip a listener has taken out since: the rules of the big star of 2.º grado's unit 6 and of the rhyme
   game's wrong cards are tried with it put back (records.js) */
const { lost } = require('./records.js');
const withLost = () => Object.assign({}, window.__tpVoiced, ...lost.map((w) => ({ ['w:' + w]: 1 })));
const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const timers = []; global.setTimeout = (fn) => { timers.push(fn); return 1; }; global.clearTimeout = () => {};
const flush = () => { let n = 0; while (timers.length && n++ < 10000) timers.shift()(); };
const load = (name) => { const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8'); const js = /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1]; return new Function(js + '\nreturn Component;')(); };
const B = { Pick: load('Pick'), Check: load('Check'), YesNo: load('YesNo'), Catch: load('Catch'), Say: load('Say'), Letters: load('Letters'), Order: load('Order'), Build: load('Build'),
  Meet: load('Meet'), Story: load('Story'), Pairs: load('Pairs'), Tonight: load('Tonight'), House: load('House'), Jars: load('Jars'), Day: load('Day'), Stars: load('Stars'), Why: load('Why'), Map: load('Map'), Make: load('Make'),
  Who: load('Who'), Riddle: load('Riddle'), Mine: load('Mine'), Verse: load('Verse') };
let now = 1e12; Date.now = () => now;
const act = Object.assign({}, C.handlers(() => ({}), () => {}), { finish() {}, checked() {}, go() {}, open() {} });
const SALTS = 8;
const ROUNDS = 5;
const heard = (gn) => !!window.__tpVoiced['w:' + C.fold(gn)];
const problems = [];
let rounds = 0, mixed = 0, odd = 0, letters = 0;
const bad = (s, track, game, what) => { if (problems.length < 200) problems.push(s.id + ' ' + track + ' ' + game + ': ' + what); };

/* Pick and the big star, played round by round: every card tapped, so each round ends on its right answer. A child
   who does not read yet gets no round to read, unless none of the words can be heard (a kept Pick on a silent night) */
function playRounds(Board, app, s, track, game) {
  const c = new Board({ app, act });
  const words = game === 'check' ? C.unitWords(s.grade, s.unit) : (s.data.words || []);
  const some = words.some((w) => heard(w.gn));
  let v = c.renderVals();
  if (game === 'check') checkMix(c, app, s, track);
  let n = 0;
  const own = new Set(C.unitWords(s.grade, s.unit).map((w) => w.pic || w.gn));
  for (let i = 0; i < 30 && !v.finished; i++) {
    n++;
    /* a word brought back: its other pictures are not all of this unit, which would make it the odd one out */
    if (game === 'check' && v.target.review) {
      const others = v.options.map((o) => o.key).filter((k) => k !== v.target.picKey);
      if (others.length && others.every((k) => own.has(k))) { odd++; bad(s, track, game, 'brings back «' + v.target.gn + '» among this unit\'s pictures only: ' + others.join(', ')); }
    }
    /* a letter of the big star: its word is heard on every track, and nothing of it is written before it is answered */
    const lt = v.target.kind === 'letter' ? v.target.letter : null;
    if (v.listenMode || lt) { rounds++; if (!heard(v.target.gn)) bad(s, track, game, 'asks «' + v.target.gn + '» by ear, which has no clip'); }
    else if (some) bad(s, track, game, 'gives «' + v.target.gn + '» to read to a child who does not read yet');
    if (lt) {
      letters++;
      const night = C.unit(s.grade, s.unit).nights[v.target.night - 1];
      if (!night || !night.letters || !C.gamesFor(C.session(s.grade + 'u0' + s.unit + 'n' + v.target.night), track).includes('letters')) bad(s, track, game, 'asks for a letter of «' + v.target.gn + '», of a night with no letter game here');
      if (v.bubble.on || v.readMode || v.lineRead || v.gap.b || !v.tileMode || v.earVis === 'hidden') bad(s, track, game, 'a letter of «' + v.target.gn + '»: ' + JSON.stringify([v.bubble.on, v.readMode, v.lineRead, v.gap.b, v.tileMode, v.earVis]));
    }
    now += 1000;
    v.options.forEach((o) => o.pick());
    flush();
    v = c.renderVals();
  }
  if (!n) bad(s, track, game, 'no round at all');
}

/* the big star's questions: C.REVIEW(unit) of them (when there are enough) are words of the grade's earlier units
   whose big star is lit, by ear only words that can be heard; no picture twice; five at most */
function checkMix(c, app, s, track) {
  const qs = c.qList || [];
  const oral = C.isOral(s, track);
  const pool = C.reviewWords(app, s.grade, s.unit, oral);
  const from = new Set(pool.map((w) => w.gn));
  const review = qs.filter((w) => w.review);
  /* written here, not taken from the engine: one in a grade's second unit, two from its third on */
  const want = s.unit >= 3 ? 2 : s.unit === 2 ? 1 : 0;
  review.forEach((w) => {
    if (!from.has(w.gn)) bad(s, track, 'check', 'brings back «' + w.gn + '», which is not from an earlier unit that is lit');
    if (oral && !heard(w.gn)) bad(s, track, 'check', 'brings back «' + w.gn + '» by ear, which has no clip');
  });
  const pics = qs.map((w) => w.picKey);
  if (new Set(pics).size !== pics.length) bad(s, track, 'check', 'the same picture twice in one attempt: ' + pics.join(', '));
  /* a text's questions (the rhyme, the lines): every picture they show is shown once in the attempt, never asked again
     nor shown by another of them; by ear only words, and lines, that can be heard */
  const texts = qs.filter((w) => w.kind === 'rhyme' || w.kind === 'line');
  if (texts.length) {
    const shown = pics.concat(...texts.map((w) => (w.kind === 'rhyme' ? [w.rhyme.cue].concat(w.rhyme.others) : w.line.foils).map((x) => x.picKey)));
    if (new Set(shown).size !== shown.length) bad(s, track, 'check', 'a picture a text\'s question shows comes twice: ' + shown.join(', '));
    texts.forEach((w) => {
      const words = w.kind === 'rhyme' ? [w.rhyme.cue, w.rhyme.right].concat(w.rhyme.others) : [w.line.right].concat(w.line.foils);
      if (w.kind === 'rhyme') words.forEach((x) => { if (!heard(x.gn)) bad(s, track, 'check', 'the rhyme shows «' + x.gn + '», which has no clip to be named with'); });
      if (w.kind === 'line' && oral && !window.__tpVoiced[w.line.key]) bad(s, track, 'check', 'asks about the line «' + w.line.gn + '» by ear, which has no clip');
      const right = w.kind === 'rhyme' ? w.rhyme.right : w.line.right;
      if (!w.gn || !w.picKey || w.picKey !== right.picKey || w.gn !== right.gn) bad(s, track, 'check', 'a ' + w.kind + ' question whose word or picture is not its answer\'s');
    });
  }
  if (qs.length > ROUNDS) bad(s, track, 'check', qs.length + ' questions');
  if (review.length > want) bad(s, track, 'check', review.length + ' questions brought back, more than ' + want);
  if (review.length < want && new Set(pool.map((w) => w.picKey)).size >= want + ROUNDS) bad(s, track, 'check', 'only ' + review.length + ' of ' + want + ' questions brought back, though the earlier units have enough');
  mixed += review.length;
}

/* Say, line by line: by ear every line has a clip; on every night «Ehendu» shows on a line exactly when it has one */
function playSay(app, s, track, byEar) {
  const c = new B.Say({ app, act });
  let v = c.renderVals();
  let n = 0;
  for (let i = 0; i < 20 && !v.finished; i++) {
    n++;
    const has = heard(v.item.gn);
    if (byEar) { rounds++; if (!has) bad(s, track, 'say', 'asks to say «' + v.item.gn + '» by ear, which has no clip'); }
    if (v.ear.vis !== (has ? 'visible' : 'hidden') || v.ear.hidden !== (has ? 'false' : 'true')) bad(s, track, 'say', '«Ehendu» is ' + v.ear.vis + ' on «' + v.item.gn + '»' + (has ? ', which has a clip' : ', which has none'));
    now += 1000;
    v.next();
    flush();
    v = c.renderVals();
  }
  if (!n) bad(s, track, 'say', 'no line at all');
}

/* Say by ear on a night where fewer than two of tonight's lines can be heard (their clips held): tonight's lines that
   can be heard come first, then words that can be heard, three lines at most, and two at least wherever two words
   with one of tonight's pictures or of a night already played can be heard; never two lines of the same text or
   picture; never a word met only on a later night, but for one with tonight's picture (the unit's words only on the
   grade's very first night, where nothing met before can be heard). A night where two or more of tonight's lines can
   be heard says exactly those. Written here, not taken from the board: tonight's lines are its dialogue's lines that
   can be heard when one of them is the child's own (those of Mborevi'i, the teacher and a friend are not), else its
   words that can be heard */
const OTHERS = ['mborevi', "mbo'ehára", 'irũ'];
let thin = 0;
function sayRule(app, s, track) {
  const lines = new B.Say({ app, act }).linesOf(s, true);
  const gns = lines.map((x) => x.gn);
  const data = s.data || {};
  const said = (data.say || []).filter((p) => heard(p.gn));
  const own = said.length && said.some((p) => OTHERS.indexOf(p.who) < 0);
  const words = (data.words || []).map((w) => C.word(w));
  const first = own ? said.map((p) => C.norm(p.gn)) : words.filter((w) => heard(w.gn)).map((w) => w.gn);
  const where = 'say by ear (' + gns.join(' | ') + ')';
  if (first.length >= 2) { if (gns.join('|') !== first.join('|')) bad(s, track, where, 'not tonight\'s ' + first.length + ' lines that can be heard: ' + first.join(' | ')); return; }
  thin++;
  if (gns.slice(0, first.length).join('|') !== first.join('|')) bad(s, track, where, 'tonight\'s lines that can be heard do not come first: ' + first.join(' | '));
  if (gns.length > 3) bad(s, track, where, gns.length + ' lines, more than three');
  /* what the grade's nights before tonight, tonight and its pictures allow */
  const nights = C.sessions(s.grade).filter((x) => x.kind === 'night');
  const at = nights.findIndex((x) => x.id === s.id);
  const metText = new Set(), pics = new Set(words.map((w) => w.picKey));
  nights.slice(0, at + 1).forEach((x) => ((x.data && x.data.words) || []).forEach((w) => metText.add(C.fold(C.word(w).gn))));
  const unit = C.unitWords(s.grade, s.unit).map((w) => C.word(w));
  const can = new Map();
  nights.slice(0, at).forEach((x) => ((x.data && x.data.words) || []).forEach((w) => { const W = C.word(w); if (heard(W.gn)) can.set(W.picKey, W); }));
  unit.concat(words).forEach((W) => { if (pics.has(W.picKey) && heard(W.gn)) can.set(W.picKey, W); });
  const firstPics = new Set(own ? [] : words.filter((w) => heard(w.gn)).map((w) => w.picKey));
  const more = [...can.keys()].filter((k) => !firstPics.has(k)).length;
  if (first.length + more >= 2 && gns.length < 2) bad(s, track, where, 'one line, though ' + more + ' words already met or with tonight\'s pictures can be heard');
  const seenText = new Set(), seenPic = new Set();
  const byText = new Map();
  unit.concat(...nights.map((x) => ((x.data && x.data.words) || []).map((w) => C.word(w)))).forEach((W) => byText.set(C.fold(W.gn), W));
  const fallback = !first.length && !more;
  /* nothing of tonight's, nothing met before and nothing with tonight's pictures can be heard (the grade's very first
     night): the unit's words that can be heard, two wherever two can be */
  const unitCan = new Set(unit.filter((W) => heard(W.gn)).map((W) => W.picKey)).size;
  if (fallback && gns.length < Math.min(2, unitCan)) bad(s, track, where, (gns.length ? 'one line' : 'no line') + ' where nothing met before nor with tonight\'s pictures can be heard, though ' + unitCan + ' of the unit\'s words (by picture) can be');
  lines.slice(first.length).forEach((x) => {
    const W = byText.get(C.fold(x.gn));
    if (!W) { bad(s, track, where, '«' + x.gn + '» is no word of the lessons'); return; }
    if (!heard(W.gn)) bad(s, track, where, '«' + x.gn + '» has no clip');
    if (!metText.has(C.fold(W.gn)) && !pics.has(W.picKey) && !(fallback && unit.some((u) => u.gn === W.gn))) bad(s, track, where, '«' + x.gn + '» is met only on a later night, and has none of tonight\'s pictures');
    if (seenPic.has(W.picKey)) bad(s, track, where, 'two lines with the picture of «' + x.gn + '»');
    seenPic.add(W.picKey);
  });
  lines.forEach((x) => { const t = C.fold(x.gn); if (seenText.has(t)) bad(s, track, where, '«' + x.gn + '» twice'); seenText.add(t); });
  words.filter((w) => heard(w.gn) && !own).forEach((w) => { if (lines.slice(first.length).some((x) => byText.get(C.fold(x.gn)) && byText.get(C.fold(x.gn)).picKey === w.picKey)) bad(s, track, where, 'a line with the picture of tonight\'s «' + w.gn + '» again'); });
}

/* Letters by ear, key by key: every round asks a word that can be heard, and there are two rounds at least */
function playLetters(app, s, track) {
  const c = new B.Letters({ app, act });
  let v = c.renderVals();
  let n = 0;
  for (let i = 0; i < 20 && !v.finished; i++) {
    n++;
    rounds++;
    if (!heard(v.word.gn)) bad(s, track, 'letters', 'asks «' + v.word.gn + '» by ear, which has no clip');
    now += 1000;
    v.keys.forEach((k) => k.tap());
    flush();
    v = c.renderVals();
  }
  if (n < 2) bad(s, track, 'letters', n + ' rounds by ear');
}

/* The order game of a story night, as the board deals it, played to its end: two rounds, three cards and then four,
   each a page of the story, never two pages of a round that look alike (the scenes told apart only by a thin trail or
   small sparkles, or with Mborevi'i in the same place: written here, not taken from the board) nor three pages in a
   row, the story's first and last page in a round, the cards never dealt in the story's order. A card's speaker shows
   exactly when its page has a clip (its place kept otherwise). Two wrong taps for a slot place nothing and make the
   right card ring (a double tap is one); the right ones, in the story's order, fill the slots, and the round ends with
   all of them in. The plays differ (the salt). With the app's own handlers (star: the first play of the night), the
   end card gives the star once: «Rehupyty peteĩ mbyja.» and one star more on the first play (by Back on it), none when
   it is played again. */
const LOOKS = [['stream', 'trail', 'shine'], ['night', 'trail']];
const dealt = {};
let orders = 0;
/* a story of the sky, or a tale (3.º grado's unit 2), whose own list says which of its pages look alike; what is wrong
   with a deal of it, if anything */
function story(s) {
  const tale = C.taleOf(s);
  const pages = (tale || window.__tpStories[s.data.story]).pages;
  const alike = (a, b) => a !== b && (tale ? tale.alike.some((x) => x.includes(a + 1) && x.includes(b + 1)) : LOOKS.some((x) => x.includes(pages[a].scene) && x.includes(pages[b].scene)));
  const wrong = (P) => {
    const out = [];
    const sizes = P.rounds.map((x) => x.length).join(',');
    if (sizes !== '3,4') out.push('rounds of ' + sizes + ' cards, not 3 then 4');
    const seen = new Set();
    P.rounds.forEach((list, r) => {
      const told = ': ' + list.map((p) => p + 1).join(', ');
      list.forEach((p) => seen.add(p));
      if (new Set(list).size !== list.length || list.some((a) => list.some((b) => alike(a, b)))) out.push('round ' + (r + 1) + ' has pages that look alike' + told);
      if (list.some((p, i) => i && p <= list[i - 1])) out.push('round ' + (r + 1) + ' pages not in the story\'s order' + told);
      if (list.some((p, i) => i >= 2 && list[i - 1] === p - 1 && list[i - 2] === p - 2)) out.push('round ' + (r + 1) + ' has three pages in a row' + told);
      const deck = P.decks[r];
      if (deck.slice().sort((a, b) => a - b).join() !== list.join()) out.push('round ' + (r + 1) + ' cards are not its pages: ' + deck.join(','));
      if (deck.join() === list.join()) out.push('round ' + (r + 1) + ' cards dealt in the story\'s order');
    });
    if (!seen.has(0) || !seen.has(pages.length - 1)) out.push('the story\'s first or last page is in no round: ' + [...seen].join(','));
    return out;
  };
  return { tale, pages, wrong };
}
const DEALS = 600;
let deals = 0;
function dealOften(st, s, track) {
  const { wrong } = story(s), found = {};
  for (let k = 0; k < DEALS; k++) {
    window.__tpSalt = 'deal' + k;
    const c = new B.Order({ app: C.view(Object.assign({}, st, { screen: 'Order' })), act });
    c.renderVals();
    deals++;
    wrong(c.plan()).forEach((w) => { found[w] = (found[w] || 0) + 1; });
  }
  Object.keys(found).forEach((w) => bad(s, track, 'order', w + ' (' + found[w] + ' of ' + DEALS + ' deals)'));
}
function playOrder(st, s, track, star) {
  const { tale, pages, wrong } = story(s);
  const key = (p) => (tale ? pages[p].key : 's:' + s.data.story + ':' + (p + 1));
  let state = Object.assign({}, st, { screen: 'Order' });
  const H = star ? C.handlers(() => state, (fn) => { state = Object.assign({}, state, fn(state)); }) : null;
  const c = new B.Order({ app: C.view(state), act: H || act });
  c.componentDidMount();
  let v = c.renderVals();
  const P = c.plan();
  wrong(P).forEach((w) => bad(s, track, 'order', w));
  (dealt[s.id + track] = dealt[s.id + track] || new Set()).add(P.decks.map((d) => d.join('-')).join('|'));
  for (let r = 0; r < P.rounds.length; r++) {
    v = c.renderVals();
    const list = P.rounds[r], deck = P.decks[r];
    if (v.cards.length !== deck.length || v.slots.length !== list.length) { bad(s, track, 'order', 'round ' + (r + 1) + ' shows ' + v.cards.length + ' cards and ' + v.slots.length + ' slots'); break; }
    /* a card's speaker: exactly when its page has a clip */
    v.cards.forEach((card, k) => {
      const has = !!window.__tpVoiced[key(deck[k])];
      if (card.ear.vis !== (has ? 'visible' : 'hidden') || card.ear.hidden !== (has ? 'false' : 'true')) bad(s, track, 'order', 'the speaker is ' + card.ear.vis + ' on page ' + (deck[k] + 1) + (has ? ', which has a clip' : ', which has none'));
    });
    /* the second page's card tapped for the first slot: nothing placed (a double tap is one miss); tapped again, the
       first page's card rings, alone */
    const right = deck.indexOf(list[0]);
    const wrong = deck.indexOf(list[1]);
    now += 1000; v.cards[wrong].pick(); v.cards[wrong].pick(); v = c.renderVals();
    if (v.badges.length || !/^tp-shake-/.test(v.cards[wrong].anim) || v.line.gn !== "Eha'ã jey") bad(s, track, 'order', 'a wrong card: ' + v.badges.length + ' placed, ' + v.cards[wrong].anim + ', «' + v.line.gn + '»');
    if (v.cards.some((x) => x.hint)) bad(s, track, 'order', 'a card rings after one miss (or a double tap)');
    now += 1000; v.cards[wrong].pick(); flush(); v = c.renderVals();
    if (v.badges.length || !v.cards[right].hint || v.cards.filter((x) => x.hint).length !== 1) bad(s, track, 'order', 'after two misses the right card does not ring alone');
    /* the right cards, in the story's order: the first two at once after that miss (the second is the card that has
       just missed: another tap came between, so it is no double tap) */
    v.cards[right].pick(); v = c.renderVals(); v.cards[wrong].pick();
    if (c.state.placed.length !== 2) bad(s, track, 'order', 'a card that has just missed, right once another is placed, is not taken: ' + c.state.placed.length + ' placed');
    list.slice(2).forEach((p) => { now += 1000; v = c.renderVals(); v.cards[deck.indexOf(p)].pick(); });
    v = c.renderVals();
    if (v.badges.length !== list.length || v.cards.some((x) => x.off !== 'true')) bad(s, track, 'order', 'round ' + (r + 1) + ' put together, but ' + v.badges.length + ' of ' + list.length + ' cards are in');
    flush();
  }
  v = c.renderVals();
  if (!v.finished) { bad(s, track, 'order', 'not finished after its rounds'); return; }
  orders++;
  if (!star) return;
  /* the first play: a new star on the end card, given by the phone's Back there as by «Jaha!» (the screen then goes,
     and with it what Back asks of it) */
  const before = C.stars(state);
  if (!v.fresh || c.endLine !== C.VOICE.star) bad(s, track, 'order', 'the first play\'s end card shows no new star');
  now += 1000; H.back();
  c.componentWillUnmount();
  if (C.stars(state) !== before + 1 || !(state.done[s.id] || {}).order) bad(s, track, 'order', 'Back on the end card gave ' + (C.stars(state) - before) + ' stars');
  /* played again: its end card shows no new star, and «Jaha!» gives none */
  now += 1000; H.open(s.id, 'order');
  const again = new B.Order({ app: C.view(state), act: H });
  again.componentDidMount();
  let w = again.renderVals();
  for (let i = 0; i < 40 && !w.finished; i++) { now += 1000; w.cards.forEach((x) => x.pick()); flush(); w = again.renderVals(); }
  if (!w.finished || w.fresh || again.endLine !== C.VOICE.good) bad(s, track, 'order', 'played again, the end card shows a new star');
  now += 1000; w.done({ preventDefault() {} });
  again.componentWillUnmount();
  if (C.stars(state) !== before + 1) bad(s, track, 'order', 'played again, the end card gave another star');
}

for (const g of C.ORDER()) {
  const sessions = C.sessions(g);
  for (const track of ['L1', 'L2', 'BI']) {
    sessions.forEach((s, at) => {
      if (!s.ready) return;
      /* the order game, on every track (its pictures and speakers are the same by ear and reading) */
      if (s.kind === 'night' && C.gamesFor(s, track).includes('order')) {
        for (let k = 0; k < SALTS; k++) {
          window.__tpSalt = 'order' + k;
          const st = Object.assign(C.sample(g, track, at), { cur: s.id, game: 'order' });
          st.done[s.id] = { meet: 1, [C.taleOf(s) ? 'tale' : 'story']: 1 };
          playOrder(st, s, track, k === 0);
          if (!k) { dealOften(st, s, track); window.__tpSalt = 'order' + k; }
        }
        if ((dealt[s.id + track] || new Set()).size < 2) bad(s, track, 'order', 'the same cards at every play');
      }
      /* a night read: only Say's «Ehendu», where the rotation gives Say */
      if (!C.isOral(s, track)) {
        if (s.kind === 'night' && C.gamesFor(s, track).includes('say')) {
          window.__tpSalt = '';
          playSay(C.view(Object.assign(C.sample(g, track, at), { cur: s.id, game: 'say' })), s, track, false);
        }
        return;
      }
      for (let k = 0; k < SALTS; k++) {
        window.__tpSalt = 'ear' + k;
        const given = s.kind === 'check' ? ['check'] : C.gamesFor(s, track);
        const games = s.kind === 'check' ? ['check'] : ['pick', 'say'].concat(given.filter((x) => x === 'yesno' || x === 'catch' || x === 'letters'));
        games.forEach((game) => {
          const st = Object.assign(C.sample(g, track, at), { cur: s.id, game: game === 'check' ? null : game });
          const app = C.view(st);
          if (game === 'check') return playRounds(B.Check, app, s, track, game);
          if (game === 'pick') return playRounds(B.Pick, app, s, track, game);
          if (game === 'say') return k ? null : (playSay(app, s, track, true), sayRule(app, s, track));
          if (game === 'letters') return playLetters(app, s, track);
          if (game === 'yesno') {
            const list = new B.YesNo({ app, act }).plan();
            if (!list.length) bad(s, track, game, 'no round at all');
            list.forEach((q) => {
              rounds++;
              if (!heard(q.said.gn)) bad(s, track, game, 'names «' + q.said.gn + '» by ear, which has no clip');
              if (!heard(q.word.gn)) bad(s, track, game, 'shows «' + q.word.gn + '», whose word has no clip to be named with');
            });
            return;
          }
          const P = new B.Catch({ app, act }).plan(app);
          if (!P.n) bad(s, track, game, 'no round at all');
          if (P.listen) P.rounds.forEach((R) => { rounds++; if (!heard(R.target.gn)) bad(s, track, game, 'asks «' + R.target.gn + '» by ear, which has no clip'); });
        });
      }
    });
  }
}

/* «Ehendu porã» on every night with a picture that shows another word too (the night, for the star; the rain, for the
   cloud; a face, for the eyes and the mouth in it): he never says that word of it, to be told «no». Today's path gives
   the game to some of these nights only: to the others it is there for a phone that kept it from before */
{
  const twice = new Set([].concat(...Object.values(C.SHOWS), ...Object.values(C.ALONE))), nights = C.ORDER().flatMap((g) => C.sessions(g)).filter((s) => s.kind === 'night' && s.ready && s.data.words.some((w) => twice.has(w.pic || w.gn)));
  let said = 0;
  nights.forEach((s) => {
    const at = C.sessions(s.grade).findIndex((x) => x.id === s.id), app = C.view(Object.assign(C.sample(s.grade, 'L2', at), { cur: s.id, game: 'yesno' }));
    for (let k = 0; k < 30; k++) {
      window.__tpSalt = 'twice' + k;
      new B.YesNo({ app, act }).plan().filter((q) => !q.right).forEach((q) => { said++; if (C.shows(q.said.picKey, q.word.picKey, true)) bad(s, 'L2', 'yesno', 'says «' + q.said.gn + '» of the picture «' + q.word.picKey + '», which shows it too, and wants «no»'); });
    }
  });
  window.__tpSalt = '';
  if (nights.length < 10 || said < 500) problems.push('only ' + said + ' wrong words of ' + nights.length + ' nights with a picture that shows two were heard in the yes-or-no game');
}

/* Say's last fallback, which no night reaches with today's clips: on a grade's very first night (nothing met before),
   by ear, with none of tonight's lines and no word with tonight's pictures heard (simulated: those clips taken out of
   the index, as test-engine.js holds clips), Say says the unit's words that can be heard, by the rule above (sayRule:
   two wherever two can be, three at most, never two of the same text or picture) */
let firsts = 0;
{
  const was = window.__tpVoiced, thinWas = thin;
  for (const g of C.ORDER()) {
    const s = C.sessions(g).filter((x) => x.kind === 'night')[0];
    if (!s || !s.ready) continue;
    const tonight = ((s.data && s.data.words) || []).map((w) => C.word(w));
    const pics = new Set(tonight.map((w) => w.picKey));
    const fewer = Object.assign({}, was);
    C.unitWords(g, s.unit).map((w) => C.word(w)).concat(tonight).forEach((w) => { if (pics.has(w.picKey)) delete fewer['w:' + C.fold(w.gn)]; });
    ((s.data && s.data.say) || []).forEach((p) => { delete fewer['w:' + C.fold(p.gn)]; });
    window.__tpVoiced = fewer;
    window.__tpSalt = '';
    const at = C.sessions(g).findIndex((x) => x.id === s.id);
    for (const track of ['L1', 'L2', 'BI']) {
      if (!C.isOral(s, track)) continue;
      firsts++;
      sayRule(C.view(Object.assign(C.sample(g, track, at), { cur: s.id, game: 'say' })), s, track);
    }
    window.__tpVoiced = was;
  }
  thin = thinWas;
  if (!firsts) problems.push('Say\'s fallback to the unit\'s words: no grade\'s first night heard by ear to try it on');
}

/* Say's fallback to the words of the nights already played, tried on «Okẽ ha ovetã» by ear with okẽ and ovetã taken
   out of the index (simulated, so that it is tried whichever of them has a clip): Say says the one line of tonight's
   heard, then words of the nights already played, by the rule above (sayRule): at least one, each a word of a night
   before tonight with none of tonight's pictures, and those the words that can be heard of the nights before, the
   latest night's first, each text and picture once */
let earlier = 0;
{
  const was = window.__tpVoiced, thinWas = thin;
  const s = C.session('g1u05n3');
  const fewer = Object.assign({}, was);
  ['okẽ', 'ovetã'].forEach((gn) => { delete fewer['w:' + C.fold(gn)]; });
  window.__tpVoiced = fewer;
  window.__tpSalt = '';
  const nights = C.sessions(s.grade).filter((x) => x.kind === 'night');
  const at = C.sessions(s.grade).findIndex((x) => x.id === s.id);
  const played = nights.slice(0, nights.findIndex((x) => x.id === s.id));
  const before = new Set();
  played.forEach((x) => ((x.data && x.data.words) || []).forEach((w) => before.add(C.fold(C.word(w).gn))));
  const pics = new Set(((s.data && s.data.words) || []).map((w) => C.word(w).picKey));
  const picOf = new Map();
  nights.forEach((x) => ((x.data && x.data.words) || []).forEach((w) => { const W = C.word(w); picOf.set(C.fold(W.gn), W.picKey); }));
  for (const track of ['L1', 'L2', 'BI']) {
    if (!C.isOral(s, track)) continue;
    const app = C.view(Object.assign(C.sample(s.grade, track, at), { cur: s.id, game: 'say' }));
    const n = thin;
    sayRule(app, s, track);
    if (thin === n) { problems.push(s.id + ' ' + track + ': with okẽ and ovetã taken out, Say by ear does not have fewer than two of tonight\'s lines heard'); continue; }
    const lines = new B.Say({ app, act }).linesOf(s, true).map((x) => C.fold(x.gn));
    const isMet = (t) => before.has(t) && !pics.has(picOf.get(t));
    const met = lines.filter(isMet);
    const want = [], texts = new Set(lines.filter((t) => !isMet(t))), seen = new Set();
    played.slice().reverse().forEach((x) => ((x.data && x.data.words) || []).forEach((w) => {
      const W = C.word(w), t = C.fold(W.gn);
      if (want.length < met.length && heard(W.gn) && !pics.has(W.picKey) && !texts.has(t) && !seen.has(W.picKey)) { want.push(t); texts.add(t); seen.add(W.picKey); }
    }));
    if (!met.length) problems.push(s.id + ' ' + track + ': with okẽ and ovetã taken out, Say by ear says no word of a night before (' + lines.join(' | ') + ')');
    else if (met.join('|') !== want.join('|')) problems.push(s.id + ' ' + track + ': with okẽ and ovetã taken out, Say by ear says ' + met.join(', ') + ' from the nights before, not ' + want.join(', ') + ' (the latest night\'s first)');
    else earlier++;
  }
  window.__tpVoiced = was;
  thin = thinWas;
  if (!earlier) problems.push('Say\'s fallback to the words of the nights already played: not tried on any track');
}

/* Say on a slow line: while a line's clip is on its way, «Upéi» waits (it does not work at first and then stop while
   the late clip plays); once the line has been asked for and shows written, it works, and keeps working when the clip
   comes after all */
{
  const S = window.tpSound, was = { has: S.has, coming: S.coming, play: S.play, ms: S.ms };
  const s = C.session('preu01n1');
  const app = C.view(Object.assign(C.sample('pre', 'L2', 0), { cur: s.id, game: 'say' }));
  let came = false;
  S.has = () => came; S.coming = () => !came; S.play = () => true; S.ms = () => 800;
  window.__tpSalt = '';
  const c = new B.Say({ app, act });
  const before = c.renderVals().fwdOff;
  c.renderVals().listen();
  const written = c.renderVals().fwdOff;
  came = true;
  const after = c.renderVals().fwdOff;
  if (before !== 'true' || written !== 'false' || after !== 'false') problems.push('Say on a slow line: «Upéi» ' + [before, written, after].map((x) => (x === 'true' ? 'waits' : 'works')).join(', then ') + ' (waits while the clip is coming, then works once the line shows written, and still once the clip comes)');
  timers.length = 0;
  Object.assign(S, was);
}

/* The order game with its clips there: Mborevi'i asks his question once as it opens, each card put in its place reads
   its page («Iporãite!» for a page with no clip), and a round put together ends with «Iporãite!» once its last page
   has been read; the last round goes to the end card instead, which says its own line */
{
  const S = window.tpSound, was = { has: S.has, coming: S.coming, play: S.play, ms: S.ms };
  const played = [];
  S.has = () => true; S.coming = () => false; S.play = (k) => { played.push(k); return true; }; S.ms = () => 800;
  window.__tpSalt = 'order-voice';
  const s = C.session('g1u08n3');
  const st = Object.assign(C.sample('g1', 'L2', C.sessions('g1').findIndex((x) => x.id === s.id)), { cur: s.id, game: 'order' });
  st.done[s.id] = { meet: 1, story: 1 };
  const c = new B.Order({ app: C.view(st), act });
  c.componentDidMount();
  flush();
  const asked = played.slice();
  if (asked.join() !== "u:mba'épa ojehu raẽ") problems.push('order game: as it opens, Mborevi\'i says ' + (asked.join(', ') || 'nothing') + ', not his question once');
  const P = c.plan();
  const key = (p) => 's:' + s.data.story + ':' + (p + 1);
  P.rounds.forEach((list, r) => {
    played.length = 0;
    list.forEach((p) => { now += 1000; c.renderVals().cards[P.decks[r].indexOf(p)].pick(); });
    flush();
    const want = list.map((p) => (window.__tpVoiced[key(p)] ? key(p) : 'u:iporãite'));
    if (r + 1 < P.rounds.length && window.__tpVoiced[key(list[list.length - 1])]) want.push('u:iporãite');
    if (played.join() !== want.join()) problems.push('order game, round ' + (r + 1) + ': said ' + played.join(', ') + ', not ' + want.join(', '));
  });
  if (!c.renderVals().finished) problems.push('order game with its clips: not finished after its rounds');
  c.componentWillUnmount();
  timers.length = 0;
  Object.assign(S, was);
}

/* The order game with the voice off: no speaker, no clip asked, and each card put in its place writes its page below,
   for a grown-up to read aloud (with the voice on, a page with no clip says «Iporãite!» instead) */
{
  const S = window.tpSound, was = { has: S.has, coming: S.coming, play: S.play, ms: S.ms };
  const played = [];
  S.has = () => false; S.coming = () => false; S.play = (k) => { played.push(k); return false; }; S.ms = () => 0;
  window.__tpSalt = 'order-quiet';
  const s = C.session('preu06n3');
  const st = Object.assign(C.sample('pre', 'L2', C.sessions('pre').findIndex((x) => x.id === s.id)), { cur: s.id, game: 'order', voice: false });
  st.done[s.id] = { meet: 1, story: 1 };
  const c = new B.Order({ app: C.view(st), act });
  c.componentDidMount();
  flush();
  const P = c.plan();
  P.rounds.forEach((list, r) => {
    if (c.renderVals().cards.some((x) => x.ear.vis !== 'hidden')) problems.push('order game, voice off: a speaker shows in round ' + (r + 1));
    list.forEach((p) => {
      now += 1000;
      c.renderVals().cards[P.decks[r].indexOf(p)].pick();
      const line = c.renderVals().line;
      if (!line.page || line.gn !== C.norm(P.pages[p].gn)) problems.push('order game, voice off: page ' + (p + 1) + ' put in its place shows «' + line.gn + '», not the page written');
    });
    flush();
  });
  if (played.some((k) => /^s:/.test(k))) problems.push('order game, voice off: a page\'s clip was asked for: ' + played.join(', '));
  if (!c.renderVals().finished) problems.push('order game, voice off: not finished after its rounds');
  c.componentWillUnmount();
  timers.length = 0;
  window.__tpSalt = '';
  Object.assign(S, was);
}

/* With the voice off, what a round by ear would say is all the child has to go by: once written in Mborevi'i's bubble
   it is still there when every timer has run, until the round is answered. Every night and every big star heard by ear,
   on every track: Pick, the big star, YesNo, Catch, and Pairs by ear (a sound star's word stays while its card is up,
   and goes when the two turn back, or once the pair is found: the line under the cards says it) */
let stayed = 0;
{
  window.__tpSalt = 'stay';
  const E = { preventDefault() {} };
  const same = (a, b) => C.fold(a) === C.fold(b);
  C.ORDER().forEach((g) => C.sessions(g).forEach((s, at) => ['L1', 'L2', 'BI'].forEach((track) => {
    if (!s.ready) return;
    const boards = s.kind === 'check' ? [['Check', 'check']] : [['Pick', 'pick'], ['YesNo', 'yesno'], ['Catch', 'catch'], ['Pairs', 'pairs']].filter(() => C.isOral(s, track));
    boards.forEach(([name, game]) => {
      const c = new B[name]({ app: C.view(Object.assign(C.sample(g, track, at), { cur: s.id, game: s.kind === 'check' ? null : game, voice: false })), act });
      let v = c.renderVals();
      if (c.componentDidMount) c.componentDidMount();
      if (name === 'Pairs') {
        const D = c.deckOf(s, true), sound = D.cards.findIndex((x) => x.kind === 'sound');
        if (sound < 0) return;
        const other = D.cards.findIndex((x) => x.kind === 'pic' && x.i !== D.cards[sound].i), pair = D.cards.findIndex((x) => x.kind === 'pic' && x.i === D.cards[sound].i);
        const word = D.cards[sound].w.gn, on = () => { v = c.renderVals(); return v.bubble.on && same(v.bubble.text, word); };
        v.cards[sound].flip(E); flush();
        if (!on()) bad(s, track, game, 'the voice off: «' + word + '» is gone from the bubble with its sound star still up');
        c.renderVals().cards[other].flip(E);
        if (!on()) bad(s, track, game, 'the voice off: «' + word + '» is gone from the bubble with its two cards still up');
        flush();
        if (c.renderVals().bubble.on) bad(s, track, game, 'the voice off: «' + word + '» stays in the bubble with its cards turned back');
        c.renderVals().cards[sound].flip(E); flush(); c.renderVals().cards[pair].flip(E);
        if (c.renderVals().bubble.on || !same(c.renderVals().say.gn.replace(/!$/, ''), word.replace(/!$/, ''))) bad(s, track, game, 'the voice off: the pair of «' + word + '» found, the bubble ' + (c.renderVals().bubble.on ? 'stays' : 'goes') + ' and the line says «' + c.renderVals().say.gn + '»');
        stayed++;
        return;
      }
      for (let r = 0; r < 12 && !v.finished; r++) {
        now += 1000;
        const what = name === 'Check' ? (v.rhymeMode ? c.qList[r].rhyme.cue.gn : v.target.gn) : '';
        if (name === 'Check' && !(v.listenMode || v.rhymeMode)) { v.options.forEach((o) => o.pick()); flush(); v = c.renderVals(); continue; }
        /* the word asked for by its speaker (as it asks for itself when the round opens): written, and still there */
        const ask = v.listen || v.ask;
        if (!ask) { bad(s, track, game, 'the voice off: no speaker to write the word'); break; }
        ask(E); flush();
        v = c.renderVals();
        if (!v.bubble.on || !v.bubble.text || (what && !same(v.bubble.text, what))) { bad(s, track, game, 'the voice off: round ' + (r + 1) + '\'s word is gone from the bubble before it is answered (' + (what || v.bubble.text) + ')'); break; }
        stayed++;
        if (name !== 'Pick' && name !== 'Check') break;
        v.options.forEach((o) => o.pick()); flush(); v = c.renderVals();
      }
    });
    timers.length = 0;
  })));
  window.__tpSalt = '';
}

/* A request for permission, as the boards deal it on every track: Pick (by ear and to read), the big star and the
   catch game show the same thing wished beside it (tpCourse.CONTRAST: «Hay'use», a drop of water, beside «Ikatúpa
   hay'u?»), so that catching «y'u» alone does not find it; YesNo never names the wish for the request's picture,
   which the raised hand with a glass would fit too */
let contrasts = 0;
{
  const want = C.CONTRAST || {};
  const list = C.sessions('g2');
  const at = (id) => list.findIndex((x) => x.id === id);
  const asked = (s, track, game, target, keys) => {
    const pair = want[target];
    if (!pair) return;
    contrasts++;
    if (keys.indexOf(pair) < 0) bad(s, track, game, 'asks «' + target + '» without «' + pair + '» beside it: ' + keys.join(', '));
  };
  for (const track of ['L1', 'L2', 'BI']) {
    for (let k = 0; k < SALTS; k++) {
      window.__tpSalt = 'contrast' + k;
      const s = C.session('g2u03n2'), sc = C.session('g2u03c');
      ['pick', 'read'].forEach((game) => {
        const c = new B.Pick({ app: C.view(Object.assign(C.sample('g2', track, at(s.id)), { cur: s.id, game })), act });
        for (let r = 0; r < (s.data.words || []).length; r++) {
          c.state = Object.assign({}, c.state, { r });
          const v = c.renderVals();
          asked(s, track, game, v.target.picKey, v.options.map((o) => o.key));
        }
      });
      const app = C.view(Object.assign(C.sample('g2', track, at(s.id)), { cur: s.id, game: 'catch' }));
      new B.Catch({ app, act }).plan(app).rounds.forEach((R) => asked(s, track, 'catch', R.target.picKey, R.stars.filter(Boolean).map((x) => x.picKey)));
      const ch = new B.Check({ app: C.view(Object.assign(C.sample('g2', track, at(sc.id)), { cur: sc.id })), act });
      for (let r = 0; r < ROUNDS; r++) {
        ch.state = Object.assign({}, ch.state, { r });
        const v = ch.renderVals();
        asked(sc, track, 'check', v.target.picKey, v.options.map((o) => o.key));
      }
      new B.YesNo({ app: C.view(Object.assign(C.sample('g2', track, at(s.id)), { cur: s.id, game: 'yesno' })), act }).plan().forEach((q) => {
        if (!q.right && want[q.word.picKey] && q.said.picKey === want[q.word.picKey]) bad(s, track, 'yesno', 'names «' + q.said.gn + '», the wish, for the picture of «' + q.word.gn + '»');
      });
    }
  }
  window.__tpSalt = '';
  if (!contrasts) problems.push('no round asks a request for permission (C.CONTRAST): the check found nothing to check');
}

/* A double tap on a wrong answer is one miss, as in the order game: one slip of the finger does not ring the key that
   goes there (Build) nor make the other answer glow (YesNo); a second tap on another key in between, or one after the
   double tap's moment, is a miss of its own */
let doubles = 0;
{
  window.__tpSalt = '';
  for (const g of C.ORDER()) {
    const list = C.sessions(g);
    const at = list.findIndex((x) => x.kind === 'night' && C.gamesFor(x, 'L1').includes('build'));
    if (at < 0) continue;
    const s = list[at];
    const c = new B.Build({ app: C.view(Object.assign(C.sample(g, 'L1', at), { cur: s.id, game: 'build' })), act });
    let v = c.renderVals();
    const want = String(v.word.syl[0]).toLowerCase();
    const wrong = v.keys.findIndex((k) => k.t !== want);
    if (wrong < 0) continue;
    doubles++;
    now += 1000; v.keys[wrong].tap(); now += 70; c.renderVals().keys[wrong].tap();
    v = c.renderVals();
    if (c.state.boxMiss !== 1 || v.keys.some((k) => k.hint)) problems.push(s.id + ' L1 build: a double tap on «' + v.keys[wrong].t + '» counts ' + c.state.boxMiss + ' misses' + (v.keys.some((k) => k.hint) ? ', and a key rings' : ''));
    now += 1000; v.keys[wrong].tap(); v = c.renderVals();
    if (c.state.boxMiss !== 2 || !v.keys.some((k) => k.hint)) problems.push(s.id + ' L1 build: a second miss later (' + c.state.boxMiss + ' counted) does not ring the key that goes there');
    /* the word built: Mborevi'i praises, then gives its meaning quoted (bare, a gloss would read as his own words) */
    v.word.syl.forEach((t, i) => { now += 1000; const k = c.renderVals().keys.findIndex((x, j) => x.t === String(t).toLowerCase() && c.state.used.indexOf(j) < 0); if (k >= 0) c.renderVals().keys[k].tap(); });
    v = c.renderVals();
    if (!c.state.done || v.say.es !== '¡Muy bien! «' + v.word.es + '».') problems.push(s.id + ' L1 build: the word built, Mborevi\'i says «' + v.say.es + '», not its meaning quoted');
    c.componentWillUnmount();
    timers.length = 0;
  }
  const s = C.session('preu01n3');
  const app = C.view(Object.assign(C.sample('pre', 'L2', C.sessions('pre').findIndex((x) => x.id === s.id)), { cur: s.id, game: 'yesno' }));
  const y = new B.YesNo({ app, act });
  const round = y.plan()[0];
  y.state = Object.assign({}, y.state, { heard: true });
  const k = round.right ? 1 : 0;
  doubles++;
  now += 1000; y.answer(k); now += 70; y.answer(k);
  if (y.state.miss !== 1) problems.push('preu01n3 L2 yesno: a double tap on the wrong answer counts ' + y.state.miss + ' misses');
  now += 1000; y.answer(k);
  if (y.state.miss !== 2) problems.push('preu01n3 L2 yesno: a second miss later counts ' + y.state.miss + ' misses, not 2');
  timers.length = 0;
}

/* The letter game with the voice off: by ear (1.º grado with Guarani as a second language) its speaker is there,
   crossed out, and a tap writes the round's word in Mborevi'i's line until the round is answered, for a grown-up to
   say it aloud; for a child who reads it is not there (the written word would give the answer away) */
let quietLetters = 0, missedLetters = 0;
for (const [track, oral] of [['L2', true], ['L1', false]]) {
  const list = C.sessions('g1');
  list.forEach((s, at) => {
    if (s.kind !== 'night' || !C.gamesFor(s, track).includes('letters') || C.isOral(s, track) !== oral) return;
    window.__tpSalt = '';
    const c = new B.Letters({ app: C.view(Object.assign(C.sample('g1', track, at), { cur: s.id, game: 'letters', voice: false })), act });
    let v = c.renderVals();
    for (let i = 0; i < 20 && !v.finished; i++) {
      const w = v.word, where = s.id + ' ' + track + ' letters, voice off, «' + w.gn + '»';
      if (oral) {
        quietLetters++;
        if (!v.canHear || v.noHear || v.wave.mute !== 1 || v.wave.arcs !== 0 || !/^Voz apagada/.test(v.listenAria)) problems.push(where + ': no crossed-out speaker');
        if (v.say.gn === w.gn) problems.push(where + ': the word is written before the speaker is tapped');
        v.listen(); v = c.renderVals();
        if (v.say.gn !== w.gn || !/^Voz apagada/.test(v.say.es)) problems.push(where + ': the crossed-out speaker writes «' + v.say.gn + '», not the word');
        /* a wrong letter: «Eha'ã jey» for a moment, and then the word again, for the grown-up to say once more */
        const was = c.state.miss; now += 1000; v.keys[0].tap(); v = c.renderVals();
        if (c.state.miss > was) {
          const told = v.say.gn; missedLetters++; flush(); v = c.renderVals();
          if (told !== "Eha'ã jey" || v.say.gn !== w.gn) problems.push(where + ': after a wrong letter he writes «' + told + '», and then «' + v.say.gn + '», not the word');
        }
      } else if (v.canHear || !v.noHear) problems.push(where + ': a speaker shows for a child who reads, with the voice off');
      now += 1000; v.keys.forEach((k) => k.tap()); flush(); v = c.renderVals();
    }
    if (!v.finished) problems.push(s.id + ' ' + track + ' letters, voice off: not finished');
  });
}
if (!missedLetters) problems.push('no wrong letter with the voice off: the check found nothing to check');
if (!quietLetters) problems.push('no letter game by ear with the voice off: the check found nothing to check');

/* The big star's letters with the voice off: the word written would be the answer, so nothing writes it by itself. By
   ear its crossed-out speaker does, once tapped (for a grown-up to say), until the question is answered; a child who
   reads has the picture, and no speaker */
let quietStars = 0;
C.ORDER().forEach((g) => C.sessions(g).forEach((s, at) => ['L1', 'L2', 'BI'].forEach((track) => {
  if (s.kind !== 'check' || !s.ready) return;
  for (let k = 0; k < 4; k++) {
    window.__tpSalt = 'q' + k;
    const c = new B.Check({ app: C.view(Object.assign(C.sample(g, track, at), { cur: s.id, game: null, voice: false })), act }), oral = C.isOral(s, track);
    let v = c.renderVals();
    if (c.componentDidMount) c.componentDidMount();
    for (let r = 0; r < 12 && !v.finished; r++) {
      flush(); v = c.renderVals();
      const q = v.target, say = (what) => bad(s, track, 'check', 'the voice off, a letter of «' + q.gn + '»: ' + what);
      if (q.kind === 'letter') {
        quietStars++;
        const spelled = () => { const now = c.renderVals(); return now.bubble.on || (now.gap.on && !!now.gap.b); };
        if (spelled()) say('its word is written by itself');
        if ((v.earVis === 'hidden') !== !oral) say('its speaker is ' + v.earVis + ' for a child who ' + (oral ? 'does not read' : 'reads'));
        if (oral) {
          if (v.wave.mute !== 1 || v.wave.arcs !== 0 || !/^Voz apagada/.test(v.listenAria)) say('its speaker is not crossed out: ' + v.listenAria);
          v.listen(); flush();
          if (!c.renderVals().bubble.on || C.fold(c.renderVals().bubble.text) !== C.fold(q.gn)) say('its speaker does not write the word once tapped');
        }
        now += 1000; v = c.renderVals(); v.options.find((o) => o.gn === q.letter.right || o.text === q.letter.right).pick();
        if (c.renderVals().bubble.on) say('its word stays in the bubble once it is answered');
      }
      now += 1000; c.renderVals().options.forEach((o) => o.pick()); flush(); v = c.renderVals();
    }
    if (!v.finished) bad(s, track, 'check', 'the voice off: not finished');
  }
})));
window.__tpSalt = '';
if (quietStars < 40) problems.push('only ' + quietStars + ' letters of the big stars with the voice off were tried');
if (letters < 8) problems.push('only ' + letters + ' letters of the big stars were asked by ear');

/* No speaker looks live on a key that has no clip at all (held until a listener approves it, or never voiced: the
   voice index does not list it, so no sound file will ever bring it). On every night and big star of every grade
   and track, in every game that can be opened there (the rotation's on any track, or the earlier rotation's: a game
   kept from before), with the voice on, over a few plays: Meet, the story and the catch game cross such a speaker
   out, as with the voice off, labelled so («Sin voz todavía»; a tap writes the word, or a grown-up reads the page);
   the others leave it out (Say, Build, the order game, the letter game for a child who reads, tonight's words), or
   never ask such a word by ear (Pick and the big star read it, the pairs and ¿sí o no? take only words that can be
   heard). A key whose clip is only on its way (its grade's sound file on a slow line) keeps a live speaker: it plays
   when it comes. */
let crossed = 0;
{
  const E = { preventDefault() {} };
  /* the games each night had before, under the name it has now */
  const v1 = {};
  Object.entries(JSON.parse(fs.readFileSync('tests/games-v1.json', 'utf8'))).forEach(([name, games]) => { const s = C.keptStep(name, 'night'); if (s) v1[C.keptName(s)] = games; });
  const has = (k) => !!window.__tpVoiced[k];
  const W = (gn) => 'w:' + C.fold(gn);
  /* once every word has its clip there is nothing to cross out: then one night's words lose theirs for this check */
  const nights = C.grades().flatMap((g) => C.sessions(g.code)).filter((s) => s.ready && s.kind === 'night');
  const lent = nights.some((s) => (s.data.words || []).some((w) => !has(W(w.gn)))) ? [] : C.session('preu04n1').data.words.map((w) => W(w.gn));
  lent.forEach((k) => { delete window.__tpVoiced[k]; });
  const SIN = /^Sin voz todavía\. Mostrar la palabra escrita: /;
  /* one board, round by round, card by card or page by page, as it deals them */
  const look = (game, s, track, app, kept) => {
    const say = (g, what) => { if (problems.length < 200) problems.push(s.id + ' ' + track + ' ' + g + (kept ? ' (kept from before)' : '') + ': ' + what); };
    const scr = game === 'check' ? 'Check' : C.GAMES[game].screen;
    const c = new B[scr]({ app, act });
    let v = c.renderVals();
    for (let i = 0; i < 60 && !v.finished; i++) {
      const st = c.state;
      if (scr === 'Meet' && v.card.gn && !has(W(v.card.gn))) {
        crossed++;
        if (v.wave.mute !== 1 || v.wave.arcs !== 0 || !SIN.test(v.card.listenAria)) say(game, 'the speaker on «' + v.card.gn + '», which has no clip, is not crossed out (' + v.card.listenAria + ')');
        v.listen(); v = c.renderVals();
        if (!v.bubble.on || v.bubble.text !== v.card.gn) say(game, 'a tap on the crossed-out speaker does not write «' + v.card.gn + '» in his bubble');
      } else if (scr === 'Meet' && v.card.gn && (v.wave.mute !== 0 || SIN.test(v.card.listenAria))) say(game, 'the speaker on «' + v.card.gn + '», which has a clip, is crossed out');
      if (scr === 'Story') {
        /* a tale's screens (3.º grado's unit 2): its pages, and its guess after the page it follows */
        const tale = C.taleOf(s), all = tale ? tale.pages.map((x) => x.key) : [], g = tale && tale.guess;
        if (g) all.splice(g.after, 0, g.key);
        const ask = !!g && (st.p || 0) === g.after;
        const key = tale ? all[st.p || 0] : 's:' + ((s.data && s.data.story) || 'rape') + ':' + ((st.p || 0) + 1);
        if (!has(key)) { crossed++; if (v.wave.mute !== 1 || v.wave.arcs !== 0 || v.listenAria !== 'Sin voz todavía: un grande lee la ' + (ask ? 'pregunta' : 'página') + ' en voz alta') say(game, 'the speaker of ' + key + ', which has no clip, is not crossed out (' + v.listenAria + ')'); }
        else if (v.wave.mute !== 0 || v.listenAria !== 'Ehendu: escuchá ' + (ask ? 'la pregunta' : 'esta página')) say(game, 'the speaker of ' + key + ', which has a clip, is crossed out');
      }
      /* the questions of a tale, and the child's own tale or poem: what the big speaker says */
      if (scr === 'Map') {
        const t = C.talesOf(s)[st.t], a = t.asks.filter((x) => x.wh === C.kindsOf(t)[st.q])[0], key = a.key, no = !has(key);
        if (no) crossed++;
        if ((v.wave.mute === 1) !== no || (v.wave.arcs === 0) !== no || /^Sin voz todavía/.test(v.listenAria) !== no) say(game, 'the speaker of ' + key + (no ? ', which has no clip, is not crossed out' : ', which has a clip, is crossed out') + ' (' + v.listenAria + ')');
        v.look(); v = c.renderVals();
        if (/^Sin voz todavía/.test(v.page.aria) === has(t.pages[a.page - 1].key)) say(game, 'the page that tells it is labelled «' + v.page.aria + '»');
      }
      if (scr === 'Make' || scr === 'Verse') {
        const m = C.makeOf(s), p = C.verseOf(s), lines = v.making ? [m ? m.ask[C.MAKE[st.i]] : p.ask[['who', 'a', 'b'][st.i]]] : m ? C.madeTale(m, st.pick)[st.p].lines : C.madeVerse(p, st.pick), no = !lines.some((x) => has(x.key));
        if (no) crossed++;
        if ((v.wave.mute === 1) !== no || (v.wave.arcs === 0) !== no || /^Sin voz todavía/.test(v.listenAria) !== no) say(game, 'the speaker of ' + lines.map((x) => x.key).join(' and ') + (no ? ', without a clip, is not crossed out' : ', with a clip, is crossed out') + ' (' + v.listenAria + ')');
      }
      if (scr === 'Catch') {
        const R = c.plan(app).rounds[st.r || 0];
        if (R && v.ear.on && !has(W(R.target.gn))) { crossed++; if (v.ear.mute !== 1 || v.ear.arcs !== 0 || !/^Sin voz todavía/.test(v.askAria)) say(game, 'the speaker on «' + R.target.gn + '», which has no clip, is not crossed out'); }
      }
      /* (a line of a text, or an instruction of 3.º grado's unit 1, is asked by its own clip, not by the word of the
         card found) */
      const ln = scr === 'Check' && ((c.qList || [])[st.r || 0] || {}).line;
      if ((scr === 'Pick' || scr === 'Check') && (v.listenMode || v.target.kind === 'letter') && !has(ln ? ln.key : W(v.target.gn))) say(game, 'a speaker asks «' + (ln || v.target).gn + '», which has no clip');
      if (scr === 'Say' && v.ear.vis !== 'hidden' && !has(W(v.item.gn))) say(game, '«Ehendu» on «' + v.item.gn + '», which has no clip');
      if (scr === 'Build' && v.earVis !== 'hidden' && !has(W(v.word.gn))) say(game, '«Ehendu» on «' + v.word.gn + '», which has no clip');
      if (scr === 'Letters' && v.canHear && v.wave.mute !== 1 && !has(W(v.word.gn))) say(game, '«Ehendu» on «' + v.word.gn + '», which has no clip');
      if (scr === 'YesNo') { const q = c.plan()[st.r || 0]; if (q && !has(W(q.said.gn))) say(game, 'names «' + q.said.gn + '», which has no clip'); }
      if (scr === 'Pairs') v.cards.forEach((x) => { if (x.kind === 'sound' && !has(W(x.gn || (x.w && x.w.gn) || ''))) say(game, 'a sound card with no clip'); });
      /* a story's page, or a step of the recipe (3.º grado unit 1): each card's own clip */
      if (scr === 'Order') { const P = c.plan(); const deck = P.decks[Math.min(st.r || 0, P.decks.length - 1)] || []; v.cards.forEach((x, k) => { const t = game === 'steps' ? null : C.taleOf(s), key = game === 'steps' ? W(C.word(s.data.words[deck[k]]).gn) : t ? t.pages[deck[k]].key : 's:' + P.storyId + ':' + (deck[k] + 1); if (x.ear.vis !== 'hidden' && !has(key)) say(game, 'a speaker on ' + key + ', which has no clip'); }); }
      /* the house at night: an instruction with no clip is written, its speaker crossed out */
      if (scr === 'House') { const a = c.plan().asks[st.q || 0]; if (a && !has(W(a.word.gn)) && (v.wave.mute !== 1 || v.order.gn !== a.word.gn + '.')) say(game, 'asks «' + a.word.gn + '», which has no clip, by ear'); }
      /* the fireflies: a word with no clip is written, with a space for its letters, and its speaker crossed out */
      if (scr === 'Jars') { const a = c.plan().asks[st.q || 0]; if (a && !has(W(a.word.gn)) && (v.wave.mute !== 1 || !v.word.on || v.word.a !== a.a || v.word.c !== a.c)) say(game, 'asks «' + a.word.gn + '», which has no clip, by ear'); }
      /* the day: a sentence with no clip is written, and its speaker crossed out */
      if (scr === 'Day') { const a = c.plan().asks[st.q || 0]; if (a && !has(W(a.word.gn)) && (v.wave.mute !== 1 || v.order.a !== a.word.gn)) say(game, 'asks «' + a.word.gn + '», which has no clip, by ear'); }
      /* the rhea in the sky: so is a question with none */
      if (scr === 'Stars') { const a = c.plan().asks[st.q || 0]; if (a && !has(a.ask.key) && !st.right && !st.waking && (v.wave.mute !== 1 || v.ask.a + v.ask.b + v.ask.c !== C.norm(a.ask.gn))) say(game, 'asks «' + a.ask.gn + '», which has no clip, by ear'); }
      /* why: and so is a deed */
      if (scr === 'Why') { const a = c.plan().asks[st.q || 0]; if (a && !has(a.ask.key) && !st.right && (v.wave.mute !== 1 || v.order.a + v.order.b + v.order.c !== C.norm(a.ask.gn))) say(game, 'asks «' + a.ask.gn + '», which has no clip, by ear'); }
      /* who it is, and a riddle: and so is a clue */
      if (scr === 'Who') { const a = c.at().clue; if (a && !has(a.say.key) && !st.right && (v.wave.mute !== 1 || v.order.a + v.order.b + v.order.c !== C.norm(a.say.gn))) say(game, 'tells «' + a.say.gn + '», which has no clip, by ear'); }
      if (scr === 'Riddle') { const a = c.plan().asks[st.q || 0], l = a && a.lines[st.show || 0]; if (l && v.guessing && st.when === 'ask' && !st.asked && !has(l.key) && (v.wave.mute !== 1 || (v.order.a + v.order.b + v.order.c).indexOf(C.norm(l.gn)) < 0)) say(game, 'gives «' + l.gn + '», which has no clip, by ear'); }
      /* the child's own riddle: a sentence with none has its sign from the start, and its speaker crossed out */
      if (scr === 'Mine') v.rows.forEach((x) => { const no = !has(W(x.gn)); if (no) crossed++; if ((x.mute === 1) !== no || (no && !x.shown)) say(game, 'the speaker on «' + x.gn + '»' + (no ? ', which has no clip, is not crossed out, or has no sign' : ', which has a clip, is crossed out')); });
      now += 1000;
      if (scr === 'Meet' || scr === 'Say') v.next();
      else if (scr === 'Pick' || scr === 'Check') v.options.forEach((o) => o.pick());
      else if (scr === 'Build' || scr === 'Letters') v.keys.forEach((k) => k.tap());
      else if (scr === 'Story') { if (v.last) break; if (v.guessing) { v.guesses[0].pick(); flush(); v = c.renderVals(); } v.forward(E); }
      else if (scr === 'Map') v.options.forEach((o) => o.pick());
      else if (scr === 'Make' || scr === 'Verse') { if (v.making) v.options[(i * 7) % v.options.length].pick(); else v.forward(E); }
      else if (scr === 'YesNo') v.answers.forEach((o) => o.pick());
      else if (scr === 'Catch') v.stars.forEach((o) => o.pick());
      else if (scr === 'Order') v.cards.forEach((o) => o.pick());
      else if (scr === 'House') v.rooms.forEach((m) => { m.lamp.pick(); m.tv.pick(); });
      else if (scr === 'Jars') v.jars.forEach((o) => { now += 1000; o.pick(); });
      else if (scr === 'Day') v.times.forEach((o) => { now += 1000; o.pick(); });
      else if (scr === 'Stars') v.stars.forEach((o) => { now += 1000; o.pick(); });
      else if (scr === 'Why') v.whys.forEach((o) => { now += 1000; o.pick(); });
      else if (scr === 'Who') { v.options.forEach((o) => { now += 1000; o.pick(); }); v.next(); }
      else if (scr === 'Riddle') { if (v.guessing) v.options.forEach((o) => { now += 1000; o.pick(); }); else v.next.tap(); }
      else if (scr === 'Mine') { if (v.paper.on) v.next.go(); else if (v.options.length) v.options[(i * 7) % v.options.length].pick(); }
      else if (scr === 'Pairs') { const n = v.cards.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { v = c.renderVals(); v.cards[a].flip(); v = c.renderVals(); v.cards[b].flip(); flush(); } }
      flush(); v = c.renderVals();
    }
    timers.length = 0;
  };
  for (const g of C.ORDER()) {
    C.sessions(g).forEach((s, at) => {
      if (!s.ready) return;
      for (const track of ['L1', 'L2', 'BI']) {
        if (s.kind === 'check') {
          for (let k = 0; k < 3; k++) { window.__tpSalt = 'none' + k; look('check', s, track, C.view(Object.assign(C.sample(g, track, at), { cur: s.id, game: null })), false); }
          continue;
        }
        const t = new B.Tonight({ app: C.view(Object.assign(C.sample(g, track, at), { cur: s.id })), act }).renderVals();
        (t.words || []).forEach((x) => { if (x.can && !has(W(x.gn))) bad(s, track, 'tonight', 'a speaker on «' + x.gn + '», which has no clip'); });
        const given = C.gamesFor(s, track);
        const could = new Set(given);
        ['L1', 'L2', 'BI'].forEach((x) => C.gamesFor(s, x).forEach((y) => could.add(y)));
        ((v1[C.keptName(s)] || {})[track] || []).forEach((y) => could.add(y));
        could.forEach((game) => {
          if (!C.GAMES[game]) return;
          for (let k = 0; k < 3; k++) {
            window.__tpSalt = 'none' + k;
            const st = Object.assign(C.sample(g, track, at), { cur: s.id, game });
            if (game === 'order') st.done[s.id] = { meet: 1, story: 1, tale: 1 };
            look(game, s, track, C.view(st), !given.includes(game));
            if (game === 'meet' || game === 'story' || game === 'say') break;
          }
        });
      }
    });
  }
  /* a slow line: every clip of the index still on its way (the grade's file is coming), none here yet. A word or page
     that has a clip keeps a live speaker meanwhile, and only one that has none is crossed out */
  const S = window.tpSound, was = { has: S.has, coming: S.coming };
  S.has = () => false; S.coming = (k) => has(k);
  window.__tpSalt = '';
  [['preu03n2', 'meet'], ['preu06n3', 'story'], ['g1u05n3', 'catch']].forEach(([id, game]) => {
    const s = C.session(id), g = s.grade, at = C.sessions(g).findIndex((x) => x.id === id);
    const c = new B[C.GAMES[game].screen]({ app: C.view(Object.assign(C.sample(g, 'L2', at), { cur: id, game })), act });
    const live = [];
    let v = c.renderVals();
    for (let i = 0; i < 12 && !v.finished; i++) {
      if (game === 'meet' && has(W(v.card.gn))) live.push(v.wave.mute === 0 && /^Ehendu, escuchá: /.test(v.card.listenAria));
      if (game === 'story' && has('s:rape:' + (c.state.p + 1))) live.push(v.wave.mute === 0 && v.listenAria === 'Ehendu: escuchá esta página');
      if (game === 'catch') { const R = c.plan(c.props.app).rounds[c.state.r || 0]; if (R && has(W(R.target.gn))) live.push(v.ear.mute === 0 && v.askAria === 'Ehendu, escuchá otra vez'); }
      now += 1000;
      if (game === 'meet') v.next(); else if (game === 'story') { if (v.last) break; v.forward(E); } else v.stars.forEach((o) => o.pick());
      flush(); v = c.renderVals();
    }
    if (!live.length || live.some((x) => !x)) problems.push(id + ' ' + game + ' on a slow line: a speaker whose clip is on its way is crossed out (' + live.join(', ') + ')');
  });
  timers.length = 0;
  Object.assign(S, was);
  lent.forEach((k) => { window.__tpVoiced[k] = 1; });
  if (!crossed) problems.push('no key without a clip met: the check found nothing to check');
}

/* 2.º grado unit 6, its songs, rhymes and tongue twisters, as the boards deal it: on a sound that plays every clip of
   the index, 600 ms each and to its end (the time moving on to each timer as it comes due), and with the voice off.
   - The rhyme game (Pick) by ear (simulated: the unit played by ear, as 1.º grado's first unit is): every word of a
     round has a clip, the cue's word is not written, and as the round opens the cue plays, then each card is named,
     left to right, its border lit while its name plays and its word still hidden; the right card plays the cue and
     the word found again. With the voice off: every card's word written from the start, nothing named, the speaker
     crossed out, a tap on it writes the cue in Mborevi'i's bubble, and each round opens asking to read («Emoñe'ẽ» ·
     «Leé: ¿qué dice?»), not to listen to a voice that is off («Ehendu» · «Escuchá: ¿qué dice Mborevi'i?»).
   - The big star (Check) on every track, over a few attempts: its questions mixed as checkMix says, a rhyme heard on
     every track (the cue, then the three cards named), its words written with the voice off and nothing named; a line
     question read where its line has no clip (today, every line), and with line clips (simulated) heard or read by a
     word's turns (Guarani at home reads; the others hear the first, third and fifth questions), read with the voice
     off; the line heard plays the line, then its question when that has a clip. */
let rhymes = 0, texts6 = 0;
{
  const S = window.tpSound, was = { has: S.has, coming: S.coming, play: S.play, ms: S.ms, at: S.at, over: S.over, stop: S.stop, halt: S.halt, unlock: S.unlock };
  const timeWas = global.setTimeout;
  let queue = [], seq = 0, cur = null, played = [];
  global.setTimeout = (fn, ms) => { queue.push({ fn, at: now + (ms || 0), n: seq++ }); return seq; };
  /* the timers due by then, in the order they come due */
  const run = (ms) => { const until = now + ms; for (let k = 0; k < 20000 && queue.length; k++) { queue.sort((a, b) => a.at - b.at || a.n - b.n); if (queue[0].at > until) break; const t = queue.shift(); now = Math.max(now, t.at); t.fn(); } now = Math.max(now, until); };
  const reset = () => { queue = []; cur = null; played = []; };
  S.has = (k) => S.synthetic() && (!!window.__tpVoiced[k] || /^u:/.test(k));
  S.coming = () => false; S.ms = () => 600; S.unlock = () => true; S.halt = () => {};
  S.play = (k) => { if (!S.has(k)) return false; played.push(k); cur = { k, t: now }; return true; };
  S.at = () => (cur ? Math.min(now - cur.t, 600) : -1);
  S.over = () => (cur && now - cur.t >= 600 ? now - cur.t - 600 : -1);
  S.stop = () => { cur = null; };
  const W = (gn) => 'w:' + C.fold(gn);
  const n1 = C.session('g2u06n1'), sc = C.session('g2u06c'), list = C.sessions('g2');
  const atOf = (id) => list.findIndex((x) => x.id === id);
  const u6 = C.unit('g2', 6);
  for (const [ear, quiet] of [[true, false], [false, true], [true, true]]) {
    if (ear) u6.ear = true;
    for (const track of ['L1', 'L2', 'BI']) {
      for (let k = 0; k < 3; k++) {
        reset();
        window.__tpSalt = 'rhyme' + k;
        const s = C.session('g2u06n1');
        const where = 'rhyme' + (ear ? ' by ear' : '') + (quiet ? ', voice off' : '');
        if (C.isOral(s, track) !== ear) { bad(s, track, where, 'the night is ' + (ear ? 'not ' : '') + 'played by ear'); continue; }
        const st = Object.assign(C.sample('g2', track, atOf(n1.id)), { cur: n1.id, game: 'rhyme' });
        if (quiet) st.voice = false;
        const c = new B.Pick({ app: C.view(st), act });
        /* as React does: drawn, then mounted; each new round drawn, then updated (what plays by itself is set off then) */
        const draw = () => { const x = c.renderVals(); c.componentDidUpdate(); return x; };
        let v = c.renderVals();
        c.componentDidMount();
        for (let r = 0; r < 6 && !v.finished; r++) {
          rhymes++;
          const R = c.roundsList[r];
          const cards = v.options.map((o) => o.key);
          const words = [R.cue].concat(R.options);
          words.forEach((w) => { if (!heard(w.gn)) bad(s, track, where, 'round ' + (r + 1) + ' shows «' + w.gn + '», which has no clip to be named with'); });
          if (v.cue.wordOn === ear) bad(s, track, where, 'round ' + (r + 1) + ': the cue\'s word is ' + (ear ? '' : 'not ') + 'written');
          const ask = quiet ? "Emoñe'ẽ · Leé: ¿qué dice?" : "Ehendu · Escuchá: ¿qué dice Mborevi'i?";
          if (v.say.gn + ' · ' + v.say.es !== ask) bad(s, track, where, 'round ' + (r + 1) + ' opens with «' + v.say.gn + ' · ' + v.say.es + '», not «' + ask + '»');
          if (quiet) {
            /* the voice off: every word written, nothing named, the speaker crossed out and writing the cue */
            run(4000);
            v = c.renderVals();
            if (v.options.some((o) => !o.wordOn || o.head + o.tail !== R.options[cards.indexOf(o.key)].gn)) bad(s, track, where, 'round ' + (r + 1) + ': a card\'s word is not written');
            if (played.some((x) => /^w:/.test(x)) || v.options.some((o) => o.naming)) bad(s, track, where, 'round ' + (r + 1) + ': named ' + played.join(', '));
            if (v.wave.mute !== 1 || v.listenAria !== 'Voz apagada: mostrar la palabra escrita') bad(s, track, where, 'the speaker is not crossed out: ' + v.listenAria);
            v.listen(); v = c.renderVals();
            if (!v.bubble.on || v.bubble.text !== R.cue.gn) bad(s, track, where, 'a tap on the crossed-out speaker writes «' + (v.bubble.on ? v.bubble.text : '') + '», not «' + R.cue.gn + '»');
          } else {
            /* the cue, then each card named left to right, its border lit while its name plays, its word hidden */
            const lit = [];
            for (let t = 0; t < 120 && played.length < cards.length + 1; t++) { run(50); v = c.renderVals(); v.options.forEach((o, j) => { if (o.naming && lit[lit.length - 1] !== j) lit.push(j); }); if (v.options.some((o) => o.wordOn)) { bad(s, track, where, 'round ' + (r + 1) + ': a card\'s word shows while the cards are named'); break; } }
            run(1200); v = c.renderVals();
            const want = words.map((w) => W(w.gn));
            if (played.join() !== want.join() || lit.join() !== cards.map((x, j) => j).join()) bad(s, track, where, 'round ' + (r + 1) + ': played ' + played.join(', ') + ' (borders ' + lit.join(',') + '), not the cue then each card in order: ' + want.join(', '));
            if (v.options.some((o) => o.naming || o.wordOn)) bad(s, track, where, 'round ' + (r + 1) + ': after the naming a border is still lit, or a word shows');
          }
          /* the right card: the cue and the word found heard again (with the voice on), then the next round */
          played.length = 0;
          now += 1000;
          v.options[R.options.findIndex((o) => o.right)].pick();
          run(2500);
          if (!quiet && played.slice(0, 2).join() !== [W(R.cue.gn), W(R.right.gn)].join()) bad(s, track, where, 'round ' + (r + 1) + ': the right card plays ' + played.join(', ') + ', not the cue and the word found');
          if (quiet && played.some((x) => /^w:/.test(x))) bad(s, track, where, 'round ' + (r + 1) + ': the voice off, the right card plays ' + played.join(', '));
          played.length = 0;
          v = draw();
        }
        if (!v.finished) bad(s, track, where, 'not finished after its rounds');
        c.componentWillUnmount();
      }
    }
    delete u6.ear;
  }
  /* a card whose clip cannot play when its name comes (its file failed): its word shows written on it as its turn
     comes, the others stay hidden; and Back while the cards are named stops the word that plays and names nothing
     more */
  {
    reset();
    window.__tpSalt = 'rhyme-held';
    const s = C.session('g2u06n1');
    const c = new B.Pick({ app: C.view(Object.assign(C.sample('g2', 'L2', atOf(n1.id)), { cur: n1.id, game: 'rhyme' })), act });
    let v = c.renderVals();
    c.componentDidMount();
    const held = W(c.roundsList[0].options[0].gn), has = S.has;
    S.has = (k) => k !== held && has(k);
    run(5000);
    v = c.renderVals();
    if (!v.options[0].wordOn || v.options.slice(1).some((o) => o.wordOn) || played.includes(held)) bad(s, 'L2', 'rhyme', 'a card whose clip cannot play: words shown ' + v.options.map((o) => o.wordOn).join(', ') + ', played ' + played.join(', '));
    S.has = has;
    /* the speaker tapped: the cue, then the cards named; Back as the first card's name plays */
    v.listen();
    run(1300);
    v = c.renderVals();
    const before = played.length, sounding = cur;
    c.leave();
    c.componentWillUnmount();
    run(5000);
    if (!sounding || cur || played.length !== before) bad(s, 'L2', 'rhyme', 'Back while the cards are named: ' + (sounding ? (cur ? 'the word plays on' : '') : 'nothing was playing') + (played.length !== before ? ', then ' + played.slice(before).join(', ') : ''));
    rhymes++;
  }
  /* the big star of unit 6 */
  /* the clips the lines (and the questions that have Guarani) will have, simulated in the index */
  const lineKeys = C.sessions('g2').filter((x) => x.unit === 6 && C.textOf(x)).flatMap((x) => C.textLines(x).map((l) => W(l.gn)).concat((C.textOf(x).asks || []).filter((a) => a.gn).map((a) => W(a.gn))));
  for (const lines of [false, true]) {
    const voicedWas = window.__tpVoiced;
    window.__tpVoiced = withLost();
    if (lines) lineKeys.forEach((k) => { window.__tpVoiced[k] = 1; });
    for (const quiet of [false, true]) {
      for (const track of ['L1', 'L2', 'BI']) {
        for (let k = 0; k < 4; k++) {
          reset();
          window.__tpSalt = 'big' + k;
          const where = 'check' + (lines ? ' (line clips simulated)' : '') + (quiet ? ', voice off' : '');
          const st = Object.assign(C.sample('g2', track, atOf(sc.id)), { cur: sc.id, game: null });
          if (quiet) st.voice = false;
          const app = C.view(st);
          const c = new B.Check({ app, act });
          const draw = () => { const x = c.renderVals(); c.componentDidUpdate(); return x; };
          let v = c.renderVals();
          c.componentDidMount();
          checkMix(c, app, sc, track);
          const qs = c.qList;
          if (!qs.some((q) => q.kind === 'rhyme') || qs.filter((q) => q.kind === 'line').length !== 1) bad(sc, track, where, 'asks ' + qs.map((q) => q.kind || 'word').join(', ') + ': not a rhyme and a line');
          for (let r = 0; r < qs.length && !v.finished; r++) {
            texts6++;
            const q = qs[r];
            const at = (x) => 'question ' + (r + 1) + ' (' + (q.kind || 'word') + ' «' + q.gn + '»): ' + x;
            played.length = 0;
            run(4000);
            v = c.renderVals();
            if (q.kind === 'rhyme') {
              const cards = v.options.map((o) => o.key);
              const want = [W(q.rhyme.cue.gn)].concat(v.options.map((o, j) => W(c.qList[r].cards[j].gn)));
              if (!v.rhymeMode || v.listenMode || v.readMode || !v.cue.wordOn || v.cue.aria !== 'Palabra: ' + q.rhyme.cue.gn + ' (' + q.rhyme.cue.es + ')') bad(sc, track, where, at('not the cue on its tile, written under it'));
              if (v.two.es !== C.TEXT_UI.rhymeAsk.es || v.two.gn !== C.TEXT_UI.rhymeAsk.gn) bad(sc, track, where, at('asks «' + v.two.gn + '» «' + v.two.es + '»'));
              if (quiet && (played.some((x) => /^w:/.test(x)) || v.options.some((o) => !o.wordOn) || v.wave.mute !== 1)) bad(sc, track, where, at('the voice off: played ' + played.join(', ') + ', cards written ' + v.options.map((o) => o.wordOn).join(',')));
              if (!quiet && (played.join() !== want.join() || v.options.some((o) => o.wordOn))) bad(sc, track, where, at('played ' + played.join(', ') + ', not the cue then the cards ' + cards.join(', ') + (v.options.some((o) => o.wordOn) ? ' (a card\'s word shows)' : '')));
            } else if (q.kind === 'line') {
              const clip = !!window.__tpVoiced[q.line.key];
              const hear = !quiet && clip && track !== 'L1' && r % 2 === 0;
              if (v.listenMode !== hear || v.lineRead !== !hear || v.rhymeMode || v.readMode) bad(sc, track, where, at((hear ? 'not heard' : 'not read') + ': listen ' + v.listenMode + ', written ' + v.lineRead));
              if (v.lineRead && v.line.gn !== C.norm(q.line.gn)) bad(sc, track, where, at('writes «' + v.line.gn + '»'));
              if (v.two.gn !== q.line.ask.gn || v.two.es !== q.line.ask.es) bad(sc, track, where, at('asks «' + v.two.gn + '» «' + v.two.es + '»'));
              const want = hear ? [q.line.key].concat(q.line.ask.key && window.__tpVoiced[q.line.ask.key] ? [q.line.ask.key] : []) : [];
              if (played.filter((x) => /^w:/.test(x)).join() !== want.join()) bad(sc, track, where, at('played ' + played.join(', ') + ', not ' + (want.join(', ') || 'nothing')));
              if (hear && v.listenAria !== 'Escuchar la línea') bad(sc, track, where, at('the speaker is «' + v.listenAria + '»'));
            }
            played.length = 0;
            now += 1000;
            v.options.forEach((o) => o.pick());
            run(3000);
            v = draw();
          }
          if (!v.finished) bad(sc, track, where, 'not finished after its questions');
          c.componentWillUnmount();
        }
      }
    }
    window.__tpVoiced = voicedWas;
  }
  reset();
  global.setTimeout = timeWas;
  Object.assign(S, was);
  window.__tpSalt = '';
  if (!rhymes || !texts6) problems.push('unit 6: nothing played (' + rhymes + ' rhyme rounds, ' + texts6 + ' big-star questions)');
}

/* The rhyme game's wrong cards over many plays, as Pick deals them (tpCourse.rhymeRounds):
   - beside a right word that begins with a vowel (apyka, aranduka, ype), the wrong cards begin with that vowel too (its
     marks set aside: a-, á-, ã-) wherever the grade has such words left to deal, as they begin with mb- beside
     mbujape, so that the start of a word never gives the answer away;
   - in a round of the poem one of the wrong cards is a word of its other pair (tests/test-guess.js: among words met
     before alone, tonight's picture would be the answer), and what follows is said of the others;
   - what a play's later rounds set aside: the cue and the right word of every earlier round (a word asked, or found as
     its rhyme, never comes back as a wrong card), and a picture that two words of the grade name once a round has
     shown it, so that one picture never shows under two names in one play (the glass, «y» in one round and «Hay'use»
     in another); any other wrong card may come back, and does in some plays;
   - and so the first letter never finds the answer alone: in a round whose cue begins like the right word (apyka and
     aranduka), a wrong card begins so too wherever the grade has such a word (none did in 834 of 8949 such rounds over
     9000 plays, when every picture an earlier round showed was set aside). */
let foilRounds = 0;
{
  const s = C.session('g2u06n1');
  const first = (w) => C.fold(w.gn).normalize('NFD').charAt(0);
  /* the pictures two one-word words of the grade name (the glass: «y» and «Hay'use») */
  const named = {};
  C.units(s.grade).forEach((u) => (u.nights || []).forEach((n) => (n.words || []).forEach((w) => {
    const t = C.fold(w.gn).replace(/[.,;:!?¿¡…"«»]/g, ' ').replace(/\s+/g, ' ').trim();
    if (t && t.indexOf(' ') < 0) (named[w.pic || w.gn] = named[w.pic || w.gn] || new Set()).add(t);
  })));
  const twoNamed = (k) => !!named[k] && named[k].size > 1;
  if (!twoNamed('y')) problems.push('the rhyme game: 2.º grado no longer names the glass «y» and «Hay\'use» (this test\'s case)');
  let vowelRights = 0, alikeRounds = 0, back = 0;
  const voicedWas = window.__tpVoiced;
  window.__tpVoiced = withLost();
  for (let k = 0; k < 1500; k++) {
    const salt = 'foils' + k;
    const rounds = C.rhymeRounds(s, 'L2', salt);
    const aside = {}, asked = {}, dealt = {}, names = {};
    rounds.forEach((r, i) => {
      const where = 'the rhyme game, salt «' + salt + '» round ' + (i + 1);
      const mine = r.taught ? s.data.words.map((w) => w.pic || w.gn) : [], all = r.options.filter((o) => !o.right), foils = all.filter((o) => mine.indexOf(o.picKey) < 0);
      if (r.taught && all.length - foils.length !== 1) bad(s, 'L2', 'rhyme', where + ': ' + (all.length - foils.length) + " wrong cards of the poem's other pair, not one");
      foilRounds++;
      foils.forEach((f) => {
        if (asked[C.fold(f.gn)]) bad(s, 'L2', 'rhyme', where + ': the wrong card «' + f.gn + '» was the cue or the right word of an earlier round');
        if (aside[f.picKey]) bad(s, 'L2', 'rhyme', where + ': the wrong card «' + f.gn + '» shows a picture an earlier round set aside (' + f.picKey + ')');
        if (dealt[C.fold(f.gn)]) back++;
      });
      const letter = first(r.right);
      if ('aeiouy'.indexOf(letter) >= 0) {
        vowelRights++;
        /* every wrong card that round could have had (what the earlier rounds set aside), in the deal's order */
        const could = C.rhymeFoils(r.cue, r.right, s, 99, 'all', Object.keys(aside)).filter((f) => first(f) === letter).length;
        const got = foils.filter((f) => first(f) === letter).length;
        if (got < Math.min(foils.length, could)) bad(s, 'L2', 'rhyme', where + ': beside «' + r.right.gn + '» ' + got + ' of ' + foils.length + ' wrong cards begin with ' + letter + '- (' + foils.map((f) => f.gn).join(', ') + '), though ' + could + ' words of the grade do');
      }
      /* the cue begins like the right word: a wrong card begins so too, wherever the grade has one at all */
      if (C.onset(r.cue) === C.onset(r.right)) {
        alikeRounds++;
        const any = C.rhymeFoils(r.cue, r.right, s, 99, 'all', null).some((f) => C.onset(f) === C.onset(r.right));
        if (any && foils.length && !foils.some((f) => C.onset(f) === C.onset(r.right))) bad(s, 'L2', 'rhyme', where + ': «' + r.cue.gn + '» and «' + r.right.gn + '» begin alike and no wrong card does (' + foils.map((f) => f.gn).join(', ') + '): the first letter finds the answer');
      }
      asked[C.fold(r.cue.gn)] = 1;
      asked[C.fold(r.right.gn)] = 1;
      aside[r.cue.picKey] = 1;
      aside[r.right.picKey] = 1;
      [r.cue].concat(r.options).forEach((w) => { if (twoNamed(w.picKey)) aside[w.picKey] = 1; (names[w.picKey] = names[w.picKey] || new Set()).add(C.fold(w.gn)); });
      all.forEach((f) => { dealt[C.fold(f.gn)] = 1; });
    });
    Object.keys(names).forEach((p) => { if (names[p].size > 1) bad(s, 'L2', 'rhyme', 'the rhyme game, salt «' + salt + '»: the picture ' + p + ' shows as «' + [...names[p]].join('» and «') + '»'); });
  }
  window.__tpVoiced = voicedWas;
  if (!vowelRights) problems.push('the rhyme game: no round over 1500 plays whose right word begins with a vowel');
  if (!alikeRounds) problems.push('the rhyme game: no round over 1500 plays whose cue begins like the right word');
  /* only those are set aside: another wrong card of an earlier round may come back (none did when every picture shown
     was set aside) */
  if (!back) problems.push('the rhyme game: no wrong card came back in a later round over 1500 plays: more is set aside than the cues, the right words and the pictures of two names');
}

console.log(rounds + ' rounds played by ear (' + SALTS + ' plays of every night and big star heard by ear); ' + mixed + ' big-star questions brought back from earlier units; ' + orders + ' order games played to their end; ' + contrasts + ' rounds asking leave, each beside the thing wished; ' + doubles + ' double taps, each one miss; ' + stayed + ' rounds with the voice off, the word written until it is answered; ' + quietLetters + ' letter rounds by ear with the voice off, the word written on the crossed-out speaker, and ' + quietStars + ' letters of the big stars; ' + crossed + ' speakers on a word or page with no clip, crossed out; ' + thin + ' nights and tracks by ear with fewer than two of tonight\'s lines heard, Say filled up as it should; ' + firsts + ' grades\' first nights and tracks by ear with nothing of tonight\'s heard (simulated), Say on the unit\'s words; ' + earlier + ' nights and tracks by ear with one of tonight\'s lines heard (simulated), Say on words of the nights before; ' + rhymes + ' rounds of 2.º grado\'s rhyme game by ear and with the voice off, and ' + texts6 + ' questions of its big star, on a sound that plays and ends');
console.log(problems.length ? 'PROBLEMS:\n' + problems.slice(0, 40).join('\n') + (problems.length > 40 ? '\n… ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

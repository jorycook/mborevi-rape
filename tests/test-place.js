/* 2.º grado's unit 5, «Moõpa?», and its place game («Moõpa oĩ?», a mode of Pick).
   The unit is the settled one, string for string (docs/g2-unit5-check.json, «final»): every title, card, gloss and
   dialogue line, NFC with the ASCII puso; a scene card's picture is its scene obj@rel@ref, of a relation its ref
   allows; every night plays meet, the place game and say, on every track. Then the place game is played as Pick deals
   it, on each night, every track, over several plays: one round per card of the night, in a new order at each play; a
   scene card's pictures are its own scene among the scenes of every relation its ref allows (two with Mborevi'i, three
   otherwise), in a new order; another card's are the night's other pictures, those that are not scenes first (the open
   door always with the closed one); the pictures of a round are distinct and never two look-alikes; a card with a clip
   is asked by ear, one with none is read (every card of the unit has a clip now, so a card is taken out of the voice
   index to try that); the title is the game's (on the night of orders, «Mborevi'i he'i»), and so is the line under it;
   the right picture is the one the board takes as right; the game ends with its star. Fails (exit code 1) on any. */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
['tp-sound.js', 'tp-course.js', 'tp-grades.js', 'tp-pics.js', 'tp-sky.js'].forEach((f) => require('../project/' + f));
const fs = require('fs');
const C = window.tpCourse;
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const timers = []; global.setTimeout = (fn) => { timers.push(fn); return 1; }; global.clearTimeout = () => {};
const flush = () => { let n = 0; while (timers.length && n++ < 10000) timers.shift()(); };
let now = 1e12; Date.now = () => now;
const src = fs.readFileSync('project/Pick.dc.html', 'utf8');
const Pick = new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(src)[1] + '\nreturn Component;')();
const problems = [];
const bad = (what) => { if (problems.length < 200) problems.push(what); };

/* ---------- the unit, as settled ---------- */
const settled = JSON.parse(fs.readFileSync('docs/g2-unit5-check.json', 'utf8')).final;
const unit = C.unit('g2', 5);
const strings = [];
if (!unit) bad('2.º grado has no unit 5');
else {
  const same = (where, a, b) => { if (a !== b) bad(where + ': «' + a + '», settled «' + b + '»'); };
  same('unit 5 title', unit.gn, settled.unit.gn);
  same('unit 5 Spanish', unit.es, settled.unit.es);
  strings.push(unit.gn, unit.es);
  if ((unit.nights || []).length !== settled.nights.length) bad('unit 5 has ' + (unit.nights || []).length + ' nights, settled ' + settled.nights.length);
  settled.nights.forEach((sn, i) => {
    const n = (unit.nights || [])[i] || {};
    const at = 'unit 5 night ' + (i + 1);
    same(at + ' title', n.gn, sn.gn); same(at + ' Spanish', n.es, sn.es);
    strings.push(n.gn, n.es);
    if ((n.words || []).length !== sn.words.length) bad(at + ': ' + (n.words || []).length + ' cards, settled ' + sn.words.length);
    sn.words.forEach((sw, k) => {
      const w = (n.words || [])[k] || {};
      const card = at + ' card ' + (k + 1);
      same(card, w.gn, sw.gn); same(card + ' Spanish', w.es, sw.es);
      strings.push(w.gn, w.es);
      if (sw.pic === 'scene') {
        const sc = { obj: sw.scene.obj, rel: sw.scene.rel, ref: sw.scene.ref.replace(/^new:/, '') };
        if (JSON.stringify(w.scene) !== JSON.stringify(sc)) bad(card + ': scene ' + JSON.stringify(w.scene) + ', settled ' + JSON.stringify(sc));
        same(card + ' picture', w.pic, C.sceneKey(sc));
      } else {
        if (w.scene) bad(card + ': a scene the settled card has not');
        same(card + ' picture', w.pic, sw.pic.replace(/^new:/, ''));
      }
      const syl = (sw.syl || []).length ? sw.syl : undefined;
      if (JSON.stringify(w.syl) !== JSON.stringify(syl)) bad(card + ': syllables ' + JSON.stringify(w.syl) + ', settled ' + JSON.stringify(syl));
    });
    if ((n.say || []).length !== sn.say.length) bad(at + ': ' + (n.say || []).length + ' lines, settled ' + sn.say.length);
    sn.say.forEach((sl, k) => {
      const l = (n.say || [])[k] || {};
      same(at + ' line ' + (k + 1), l.gn, sl.gn); same(at + ' line ' + (k + 1) + ' Spanish', l.es, sl.es); same(at + ' line ' + (k + 1) + ' speaker', l.who, sl.who);
      strings.push(l.gn, l.es);
    });
    if (JSON.stringify(n.games) !== JSON.stringify({ all: ['meet', 'place', 'say'] })) bad(at + ': games ' + JSON.stringify(n.games));
  });
}
strings.forEach((s) => {
  if (typeof s !== 'string') return;
  if (s.normalize('NFC') !== s) bad('not NFC: «' + s + '»');
  if (/[’‘ʼ´`ʹʻ]/.test(s)) bad('a puso that is not the ASCII apostrophe: «' + s + '»');
});
const P = C.GAMES.place;
if (!P || P.gn !== 'Moõpa oĩ?' || P.es !== '¿Dónde está?' || P.screen !== 'Pick' || P.skill !== 'ahendu') bad('GAMES.place is ' + JSON.stringify(P));
const nights = C.sessions('g2').filter((s) => s.kind === 'night' && s.unit === 5);
nights.forEach((s) => ['L1', 'L2', 'BI'].forEach((t) => {
  const gs = C.gamesFor(s, t);
  if (gs.join('+') !== 'meet+place+say') bad(s.id + ' ' + t + ': plays ' + gs.join('+'));
  if (C.skillOf('place', s, t) !== 'ahendu' || C.skillOf('place', s, t, { place: 1, eye: 1 }) !== 'ahendu') bad(s.id + ' ' + t + ': the place game does not count as listening');
}));
/* a listening game: on a night with fewer than two pictures that can be heard it gives way, as Pick does */
{
  const was = window.__tpVoiced;
  const s = nights[0];
  window.__tpVoiced = {};
  if (C.gamesFor(s, 'L2').includes('place')) bad(s.id + ': the place game is given with no word that can be heard');
  window.__tpVoiced = was;
}

/* ---------- the place game, played as Pick deals it ---------- */
const GROUPS = C.LOOKALIKE;
const finished = [];
const act = Object.assign({}, C.handlers(() => ({}), () => {}), { finish: (k) => finished.push(k), checked() {}, go() {}, open() {} });
const E = { preventDefault() {} };
const SALTS = 6;
/* one night's place game on every track, SALTS plays each, as Pick deals it; tag names the play in its problems;
   the rounds are added to n (rounds, by ear, read, rung after two misses) and each card read to n.readCards */
function playNight(s, tag, n) {
  const words = (s.data.words || []).map(C.word);
  const own = words.filter((w) => !w.scene).map((w) => w.picKey);
  ['L1', 'L2', 'BI'].forEach((track) => {
    const orders = new Set(), places = {};
    for (let k = 0; k < SALTS; k++) {
      window.__tpSalt = 'place' + k;
      const at = C.sessions('g2').findIndex((x) => x.id === s.id);
      const app = C.view(Object.assign(C.sample('g2', track, at), { cur: s.id, game: 'place' }));
      const c = new Pick({ app, act });
      let v = c.renderVals();
      const where = s.id + ' ' + track + ' play ' + (k + 1) + tag;
      /* (the night that is all orders, «Epu'ã, eguapy», asks for nothing's place: its game is «Mborevi'i he'i») */
      const T = s.id === 'g2u05n1' ? { gn: "Mborevi'i he'i", es: "Mborevi'i dice" } : P;
      if (v.titleGn !== T.gn || v.titleEs !== T.es) bad(where + ': titled «' + v.titleGn + ' / ' + v.titleEs + '»');
      if (!v.askTwo || v.askOne) bad(where + ': not the place game\'s line under the title');
      const order = [];
      for (let i = 0; i < 12 && !v.finished; i++) {
        const target = c.wordsList[Math.min(c.state.r, c.wordsList.length - 1)];
        order.push(target.gn);
        n.rounds++;
        const r = where + ' round ' + (i + 1) + ' «' + target.gn + '»';
        const toRead = !C.voiced(target);
        if (toRead) { n.read++; n.readCards.push(target.gn); } else n.byEar++;
        if (v.readMode !== toRead || v.listenMode === toRead) bad(r + ': ' + (v.readMode ? 'read' : 'by ear') + ', though it ' + (toRead ? 'has no clip' : 'has a clip'));
        const ask = toRead ? C.GAMES.read : C.GAMES.pick;
        if (v.ask.gn !== ask.gn || v.ask.es !== ask.es) bad(r + ': «' + v.ask.gn + ' / ' + v.ask.es + '» under the title');
        const keys = v.options.map((o) => o.key);
        if (new Set(keys).size !== keys.length) bad(r + ': the same picture twice: ' + keys.join(', '));
        keys.forEach((a, x) => keys.forEach((b, y) => {
          if (x < y && (C.alike(a, b) || GROUPS.some((g) => g.indexOf(a) >= 0 && g.indexOf(b) >= 0))) bad(r + ': look-alike pictures side by side: ' + a + ', ' + b);
        }));
        keys.forEach((key) => { if (!window.__tpPics[key]) bad(r + ': no picture ' + key); });
        const sc = target.scene;
        if (sc) {
          const rels = C.sceneRels(sc.ref);
          const want = rels.map((rel) => C.sceneKey({ obj: sc.obj, rel, ref: sc.ref })).sort();
          if (keys.slice().sort().join() !== want.join()) bad(r + ': shows ' + keys.join(', ') + ', not the scenes of every relation ' + sc.ref + ' allows (' + want.join(', ') + ')');
          if (keys.length !== (sc.ref === 'mborevi' ? 2 : 3)) bad(r + ': ' + keys.length + ' pictures');
          (places[target.gn] = places[target.gn] || new Set()).add(keys.indexOf(target.picKey));
          v.options.forEach((o) => {
            const x = C.sceneOf(o.key), said = C.sceneEs(x);
            if (o.aria !== (toRead ? said.charAt(0).toUpperCase() + said.slice(1) : 'Dibujo: ' + said)) bad(r + ': the picture ' + o.key + ' is said «' + o.aria + '»');
            if (!/(sobre|debajo de|dentro de|al lado de|cerca de|lejos de) /.test(o.aria)) bad(r + ': «' + o.aria + '» does not say where');
          });
        } else {
          if (keys.length !== 3 || keys.indexOf(target.picKey) < 0) bad(r + ': shows ' + keys.join(', '));
          own.filter((p) => p !== target.picKey).forEach((p) => { if (keys.indexOf(p) < 0) bad(r + ': ' + p + ' (another card of the night that is not a scene) is not among ' + keys.join(', ')); });
        }
        /* the picture the board takes as right is the card's own; after two misses it rings */
        let right = null, misses = 0;
        /* (heard first: a tap before it would only put it) */
        if (!toRead) v.listen();
        now += 1000;
        for (let x = 0; x < v.options.length && right === null; x++) {
          v.options[x].pick();
          v = c.renderVals();
          if (c.state.right) right = v.options[x].key;
          else if (++misses === 2) {
            n.rings++;
            const ring = v.options.filter((o) => o.hint).map((o) => o.key);
            if (ring.join() !== target.picKey) bad(r + ': after two misses the ring is on ' + (ring.join(', ') || 'nothing'));
          }
        }
        if (right !== target.picKey) bad(r + ': the board takes ' + right + ' as right, not ' + target.picKey);
        /* what is written under it: where the thing is, or, on the night of orders, the order it answers («sentate») */
        const under = (v.options.find((o) => o.key === right) || {}).label, orders = s.data.orders;
        if (orders ? under !== target.es : !(sc ? /^(sobre|debajo de|dentro de|al lado de|cerca de|lejos de) / : /./).test(under)) bad(r + ': the right card is labelled «' + under + '»');
        flush();
        v = c.renderVals();
      }
      if (!v.finished) bad(where + ': the game does not end');
      const want = words.map((w) => w.gn).sort().join('|');
      if (order.slice().sort().join('|') !== want) bad(where + ': the rounds asked ' + order.join(', ') + ', not each card of the night once');
      orders.add(order.join('|'));
      finished.length = 0;
      v.done(E);
      if (finished.join() !== 'place') bad(where + ': its end gives the star of ' + (finished.join() || 'nothing'));
    }
    if (orders.size < 2) bad(s.id + ' ' + track + tag + ': the same order of rounds at every play');
    Object.keys(places).forEach((gn) => { if (places[gn].size < 2) bad(s.id + ' ' + track + tag + ' «' + gn + '»: its scene is always in the same place'); });
  });
}
const all = { rounds: 0, byEar: 0, read: 0, rings: 0, readCards: [] };
nights.forEach((s) => playNight(s, '', all));
/* the cards with no clip in this unit: none since the held clips round's fourth pass gave «Jagua oĩ tupa ykére» its
   clip (the voice had said tupã for tupa until then). So that the place game is still tried with a card it must read,
   that card is taken out of the voice index (simulated) and its night played again, every track, SALTS plays each: the
   card is read in each play, never asked by ear, and the night's other cards are heard */
const held = nights.map((s) => s.data.words || []).reduce((a, b) => a.concat(b), []).filter((w) => !C.voiced(w)).map((w) => w.gn);
const SIM = 'Jagua oĩ tupa ykére';
const sim = { rounds: 0, byEar: 0, read: 0, rings: 0, readCards: [] };
{
  const was = window.__tpVoiced;
  const s = nights.find((x) => (x.data.words || []).some((w) => C.fold(w.gn) === C.fold(SIM)));
  if (!s) bad('no night of unit 5 has the card «' + SIM + '»');
  else if (!was || typeof was !== 'object') bad('the voice index is not there: nothing to take «' + SIM + '» out of');
  else {
    /* the night's other cards voiced, whatever a listener has taken out since */
    const fewer = Object.assign({}, was);
    s.data.words.forEach((w) => { fewer['w:' + C.fold(w.gn)] = 1; });
    delete fewer['w:' + C.fold(SIM)];
    window.__tpVoiced = fewer;
    try { playNight(s, ' (simulated: «' + SIM + '» with no clip)', sim); } finally { window.__tpVoiced = was; }
    const want = 3 * SALTS;
    if (sim.read !== want || sim.readCards.some((gn) => gn !== SIM)) bad('with «' + SIM + '» taken out of the voice index, ' + sim.read + ' rounds were read (' + (sim.readCards.join(', ') || 'none') + '), not its ' + want + ' rounds alone');
  }
}
console.log(all.rounds + ' rounds of the place game (' + all.byEar + ' by ear, ' + all.read + ' to read: ' + (held.join(', ') || 'none') + '), ' + all.rings + ' of them answered after two misses; ' +
  sim.rounds + ' more with «' + SIM + '» taken out of the voice index (simulated): ' + sim.read + ' read, ' + sim.byEar + ' by ear');
console.log(problems.length ? 'PROBLEMS:\n' + problems.slice(0, 40).join('\n') + (problems.length > 40 ? '\n… ' + (problems.length - 40) + ' more' : '') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

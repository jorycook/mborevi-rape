/* 3.º grado's game «Mávapa?» (Who, unit 6): the lessons' rules, and the game as a child plays it, on every track, over
   many deals (salts), with the voice on, off, and with no clip at all.
   - The lessons: a night with animals to guess (data.who) has six, each with its picture; what is said of them is true
     of some and false of others, never both, with a sign and a clip; every animal can be told from the other five in
     two or three sentences, each of which puts out one light at least; and whoever goes out has something to say of
     itself in that matter that is not the clue. The first evening's three animals are told in the night's own cards.
   - The deal (C.whoPlan): three animals, no two the same, in windows that change at every play; no sentence is a
     clue of the same animal twice; now a yes begins, now a no.
   - The game (Who): «Mávapa?» and then the clue are said by themselves; the clue stands on the card as it is said (with
     Guarani at home before that; at once where it cannot be heard, with its sign), its Spanish only by the help or once
     it is done with. Who cannot be it goes to sleep at once and says why, which stands on its blind until the next
     clue. Who may still be it hops, and the clue is said again: one miss, a double tap too, and a step of the help;
     after two, rings on all who must go. The help comes to who does nothing, too, and by the speaker. One light left:
     its name, and all that was said of it in Spanish. «Upéi» lights the windows again; the third animal ends the game.
   - On the first evening Mborevi'i shows how, once; the rhea tries to fly, once; and the signs come by themselves.
   - No voice is cut but by a tap, and a clue not even then, the first time it is heard.
   - Nothing on the screen, and nothing a screen reader is told, says who must go or how many before the child finds
     out: the windows still lit look the same, and who taps by a habit finds no more than one animal in five.
   - The end: the star's own line, then the game's; the sky with this child's stars; «Jaha!», which has the focus, the
     close button and Back. A hand that goes on tapping puts nothing off.
   - The drawing shows what the board works out, its Guarani marked as such.
   - A slow line, a voice file that failed, a page put aside, an older engine, the board on its own.
   Usage: node tests/test-who.js */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const { C, S, load, open, run, hand, reader, said, ended, kept, beeps, cuts, page, comes, lasts, now, E, TRACKS } = require('./child.js');
const [SHUT, STARS] = load('Who', '[SHUT, STARS]');
const problems = [];
const bad = (where, what) => { const x = where + ': ' + what; if (problems.length < 60 && problems.indexOf(x) < 0) problems.push(x); };
const list = (xs) => xs.join(', ') || 'nothing';
const same = (a, b) => a.slice().sort().join() === b.slice().sort().join();
const PLAYS = 40, WHO = 'w:' + C.fold('Mávapa?'), OUT = 'w:' + C.fold('Embogue tesape');
const MODES = [{ tag: '', on: true }, { tag: ', voice off', voice: false }, { tag: ', no clips', clips: false }];
const nights = C.ORDER().flatMap((g) => C.sessions(g)).filter((s) => s.kind === 'night' && s.ready && C.whoOf(s));
if (!nights.length) { console.log('PROBLEMS:\n  no night asks who it is'); process.exit(1); }
const night = nights[0], W = C.whoOf(night), names = W.list.map((a) => C.fold(a.gn)), byName = {};
W.list.forEach((a) => { byName[C.fold(a.gn)] = a; });
const key = (gn) => 'w:' + C.fold(gn), bare = (x) => C.norm(x).replace(/\.$/, ''), cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);

/* ---------- the lessons ---------- */
nights.forEach((s) => {
  const w = C.whoOf(s), all = w.list.map((a) => C.fold(a.gn)), cards = s.data.words.map((x) => C.fold(x.gn));
  if (all.length !== 6 || new Set(all).size !== 6) bad(s.id, 'has ' + list(all) + ' at its windows, not six animals');
  w.list.forEach((a) => {
    if (!a.pic.has || !a.es || !SHUT[a.picKey] && a.picKey !== 'panambi') bad(s.id, '«' + a.gn + '» «' + a.es + '» has no picture, or no shut eyes on the board');
  });
  w.says.forEach((x) => {
    const at = s.id + ' «' + x.gn + '»', other = w.says.filter((y) => y.pair === x.pair && y !== x);
    if (!/^[^.]+\.$/.test(x.gn) || !/^[A-ZÁÉÍÓÚ][^.]+\.$/.test(x.es) || !x.pic.has || x.key !== key(x.gn)) bad(at, 'is «' + x.es + '», with the clip ' + x.key + (x.pic.has ? '' : ' and no sign'));
    if (!x.yes.length || !x.no.length || x.yes.concat(x.no).some((n, i, l) => all.indexOf(n) < 0 || l.indexOf(n) !== i)) bad(at, 'is true of ' + list(x.yes) + ' and false of ' + list(x.no));
    other.forEach((y) => { if (y.yes.some((n) => x.yes.indexOf(n) >= 0)) bad(at, '«' + y.gn + '» is true of the same one'); });
    if (x.not !== /^No |^No$/.test(x.es)) bad(at, 'is «' + x.es + '», its sign ' + (x.not ? '' : 'not ') + 'crossed out');
  });
  all.forEach((name) => {
    const ways = C.whoChains(w, name);
    if (!ways.length) bad(s.id, 'nothing tells «' + name + '» from the others');
    ways.forEach((way) => {
      const at = s.id + ' ' + name + ' by ' + way.map((c) => c.say.gn).join(' '), last = way[way.length - 1];
      if (way.length < 2 || way.length > 3 || last.lit.length - last.out.length !== 1) bad(at, 'takes ' + way.length + ' sentences and leaves ' + (last.lit.length - last.out.length));
      way.forEach((c) => {
        if (!c.out.length || c.out.indexOf(name) >= 0 || c.say.yes.indexOf(name) < 0) bad(at, '«' + c.say.gn + '» puts out ' + list(c.out));
        c.out.forEach((n) => { const own = C.whoSays(w, n, c.say); if (own && (own.gn === c.say.gn || own.yes.indexOf(n) < 0)) bad(at, '«' + n + '» goes out saying «' + own.gn + '»'); });
      });
    });
  });
  if (w.first.length !== C.WHO) bad(s.id, 'its first evening asks ' + w.first.length);
  const P = C.whoPlan(s, 'x', true);
  w.first.forEach((f, i) => {
    const got = P.asks[i];
    if (!got || C.fold(got.who.gn) !== C.fold(f.who) || got.clues.map((c) => c.say.gn).join() !== f.says.join()) bad(s.id, 'its first evening tells «' + f.who + '» by ' + list(got ? got.clues.map((c) => c.say.gn) : []) + ', not ' + list(f.says));
  });
  if (w.first.filter((f) => f.says.some((x) => cards.indexOf(C.fold(x)) >= 0)).length !== C.WHO) bad(s.id, 'an animal of its first evening is told in none of the night\'s cards');
  TRACKS.forEach((t) => { if (C.gamesFor(s, t).indexOf('who') < 0) bad(s.id + ' ' + t, 'plays ' + list(C.gamesFor(s, t)) + ', not «Mávapa?»'); });
});

/* ---------- a child at the board ---------- */
/* a voice stopped by nobody's tap: a list that begins stops the one before it first, which child.js does not call a
   cut */
let touched = -1;
const hushed = [], tried = [], stop = S.stop;
S.stop = () => { if (S.at() >= 0 && S.over() < 0 && now() !== touched && page.state === 'visible') hushed.push(said[said.length - 1]); stop(); };
const tap = (ms, at) => { hand(ms, at); touched = now(); };
/* the board on the night, in a mode (voice, clips, lost, late), for the first time or (again) with its star */
const start = (t, m, salt, again, more) => {
  const b = open('Who', night, t, Object.assign({ game: 'who', salt, done: { [night.id]: again ? { meet: 1, who: 1 } : { meet: 1 } } }, m, more));
  hushed.length = tried.length = 0;
  if (b.c.props.act) b.c.props.act.tried = (w, ok) => tried.push(w + ' ' + ok);
  return b;
};
/* the board drawn, and once more where that itself changed something, until it stands still */
const show = (b, each) => { let v, was, n = 0; do { was = b.c.state; v = b.draw(); if (each) each(v); } while (b.c.state !== was && ++n < 20); return v; };
/* time goes by, the board drawn again after each change (each: told of every drawing): for so many ms (what is on the
   screen then), or until something is so (after how many ms, -1: never) */
const pass = (b, most, each, f) => {
  let v = show(b, each), was = b.c.state;
  for (let ms = 0; ; ms += 100) {
    if (f && f(v)) return ms;
    if (ms >= most) return f ? -1 : v;
    run(100);
    if (b.c.state !== was) { v = show(b, each); was = b.c.state; }
  }
};
const until = (b, most, f, each) => pass(b, most, each, f);
const win = (v, name) => v.options.filter((o) => o.key === name)[0];
const dark = (v) => v.options.filter((o) => o.off === 'true').map((o) => o.key);
const hints = (v) => v.options.filter((o) => o.hint).map((o) => o.key);
const card = (v) => v.order.a + v.order.b + v.order.c;
const read = (v) => (v.praise + v.announce + v.readGn + v.readEs).replace(/\s+/g, ' ').trim();
const aria = (name, more) => byName[name].es + ': ' + C.norm(byName[name].gn) + (more || '');
/* what a lit window shows, without who stands at it */
const look = (o) => JSON.stringify([o.off, o.hint, o.tries, o.body, o.moves, o.anim, o.blind, o.zz, o.note, o.ring, o.glow,
  o.halo, o.shine, o.z, o.shut.line]);
/* What holds at every drawing of a game: the windows stay where they are; those still lit, whom nobody touched, all
   look the same until the help rings; a light out has its star, its blind, its Zz and its name for who does not see;
   what is written, and what a screen reader is told, is what the child has got so far, and nothing of who must go; and
   which of the three it is, is told once, not again over the voice of its clue */
const watch = (b, where, on) => {
  let row = null, told = '', count = -1;
  return (v) => {
    const st = b.c.state, now1 = b.c.at(), out = dark(v), line = read(v);
    if (v.finished) return;
    if (on && line !== told && /\d de 3/.test(line)) {
      if (count === st.q) bad(where, 'a screen reader is told once more which one it is: «' + told + '», then «' + line + '»');
      count = st.q;
    }
    told = line;
    if (!on && (v.wave.on || v.talk)) bad(where, 'somebody is seen to speak where no voice can be heard');
    row = row || v.options.map((o) => o.key).join();
    if (v.options.map((o) => o.key).join() !== row || v.options.length !== 6) bad(where, 'its windows change places: ' + list(v.options.map((o) => o.key)));
    const quiet = v.options.filter((o) => o.off === 'false' && !o.hint && [st.hop.name, st.look, st.frame].indexOf(o.key) < 0 && !st.right)
      .map((o) => look(o).replace(/tp-nudge[^"]*/, ''));
    if (new Set(quiet).size > 1) bad(where, 'one of the windows still lit is not like the others: ' + [...new Set(quiet)].join(' '));
    if (hints(v).length && !st.point && !st.rings) bad(where, 'rings on ' + list(hints(v)) + ' with no help');
    if (hints(v).some((n) => now1.left.indexOf(n) < 0)) bad(where, 'rings on ' + list(hints(v)) + ', who may stay');
    v.options.forEach((o) => {
      const off = o.off === 'true', told = aria(o.key, (off ? ', duerme' : '') + (o.hint ? ', brilla' : ''));
      if (o.aria !== told) bad(where, 'a window is called «' + o.aria + '», not «' + told + '»');
      if (off !== (o.zz || o.tries) || (off && !o.tries) !== (o.blind === 'none')) bad(where, '«' + o.key + '» ' + (off ? 'sleeps' : 'is awake') + ' with its blind ' + (o.blind === 'none' ? 'down' : 'up'));
      if (o.spill !== (off && !o.tries ? 'hidden' : 'visible')) bad(where, '«' + o.key + '» ' + (off ? 'looks over its blind as it yawns' : 'is cut off as it moves'));
      if ((o.shut.fill !== 'none') !== (off && !!SHUT[byName[o.key].picKey])) bad(where, '«' + o.key + '» ' + (off ? 'goes to sleep with its eyes open' : 'is awake with its eyes shut'));
    });
    if (v.lights.length !== out.length - (st.tries ? 1 : 0) || v.lights.length > STARS.length) bad(where, v.lights.length + ' stars over the roof for ' + out.length + ' lights out');
    if (!v.dotsAria.match(/^Animal \d de 3$/) || v.dots.length !== 3) bad(where, 'its three are told as «' + v.dotsAria + '»');
    if (/\d/.test(read(v).replace(/^\d de 3\. ?/, '')) || /qued|falt|sobr/i.test(read(v) + v.say.es + v.order.es)) bad(where, 'it tells how many are left: «' + read(v) + '» «' + v.say.es + '»');
    /* (his row under the house is kept as high as the task needs: a longer line would push the house up) */
    if (['gn', 'es'].some((k) => C.chars(v.say[k]).length > C.chars(v.task[k]).length)) bad(where, 'Mborevi\'i\'s line «' + v.say.gn + '» «' + v.say.es + '» is longer than the one its row is kept open for');
    if (!now1.clue) return;
    const x = now1.clue.say;
    if (v.sign.on && v.sign.pic !== (st.right ? now1.ask.who.pic : x.pic)) bad(where, 'the sign beside «' + card(v) + '» is that of something else');
    if (!st.put && on && (card(v) !== 'Mávapa?' || v.sign.on)) bad(where, 'the clue stands on the card before it comes: «' + card(v) + '»');
    if (on && !st.clear && !st.right && read(v).indexOf(C.norm(x.gn)) >= 0) bad(where, 'a screen reader is told a clue that is said: «' + read(v) + '»');
    if (!st.es && !st.clear && !st.right && (v.order.es === x.es || read(v).indexOf(x.es) >= 0)) bad(where, 'the Spanish of «' + x.gn + '» stands before the help or the end of it');
  };
};
/* the texts of the moment: what the card, Mborevi'i and a screen reader say. (got: how far the help is) */
const expect = (where, v, on, want) => {
  const is = { card: card(v), es: v.order.es, line: v.say.gn, lineEs: v.say.es, sign: v.sign.on ? (v.sign.not ? 'crossed' : 'plain') : '', reader: read(v) };
  const what = { card: 'the card says', es: 'the card\'s Spanish is', line: 'Mborevi\'i\'s line is', lineEs: 'his Spanish is', sign: 'the sign is', reader: 'a screen reader is told' };
  Object.keys(want).forEach((k) => { if (is[k] !== want[k]) bad(where, what[k] + ' «' + is[k] + '», not «' + want[k] + '»'); });
};

/* who is seen to speak: the speaker rings while the clue or a name is said, and Mborevi'i's mouth moves with it; neither
   while an animal speaks for itself, or nobody does */
const speaks = (where, v, yes, what) => { if (v.wave.on !== yes || v.talk !== yes) bad(where, 'as ' + what + ' the speaker ' + (v.wave.on ? 'rings' : 'is still') + ' and Mborevi\'i ' + (v.talk ? 'talks' : 'is silent')); };

/* ---------- whole plays ---------- */
let found = 0, steps = 0;
const seconds = [], deals = {}, places = {}, begun = { yes: 0, no: 0 };
/* one play from the first drawing to «Jaha!». how: 'calm' (waits for every voice, no mistake), 'miss' (one who may
   stay, tapped twice, at every clue), 'two' (two misses at every clue), 'once' (one miss, at the very first clue),
   'quick' (a tap every 650 ms) */
const play = (t, m, salt, again, how) => {
  const where = t + m.tag + (again ? ' later ' : ' first ') + how + ' ' + salt, on = !!m.on, b = start(t, m, salt, again), P = b.c.plan(), L1 = t === 'L1', each = watch(b, where, on);
  const heard = [], t0 = now(), seen = [];
  if (P.asks.length !== C.WHO || new Set(P.asks.map((a) => a.who.gn)).size !== C.WHO || !same(P.cards.map((a) => C.fold(a.gn)), names)) {
    bad(where, 'deals ' + list(P.asks.map((a) => a.who.gn)));
    return b.close();
  }
  if (on) {
    deals[again + P.asks.map((a) => C.fold(a.who.gn) + a.clues.map((c) => c.say.gn)).join()] = 1;
    places[P.cards.map((a) => a.gn).join()] = 1;
    begun[P.asks[0].clues[0].say.not ? 'no' : 'yes']++;
  }
  let v = show(b), slips = 0, silent = false;
  each(v);
  v.options.forEach((o, i) => {
    if (o.key !== C.fold(P.cards[i].gn) || o.gn !== byName[o.key].gn || JSON.stringify(o.pic) !== JSON.stringify(C.pic(byName[o.key].picKey))) bad(where, 'at the window of «' + o.gn + '» stands another animal');
  });
  if (![v.rhea.a, v.rhea.b, v.rhea.wings].every((x) => x.has)) bad(where, 'the rhea has no picture to fly by');
  const go = (ms) => { v = pass(b, ms, each); };
  /* until nobody speaks */
  const rest = () => {
    if (until(b, 4000, () => !b.c.seq && !(S.at() >= 0 && S.over() < 0)) < 0) bad(where, 'somebody speaks for ever');
    v = show(b);
  };
  const errors = problems.length;
  P.asks.forEach((a, q) => {
    let slip = false;
    /* (one thing wrong brings many others with it) */
    if (problems.length > errors + 3) return;
    if (on && v.options.some((o) => o.off !== 'false')) bad(where, 'animal ' + (q + 1) + ' comes with ' + list(dark(v)) + ' asleep');
    a.clues.forEach((c, k) => {
      if (problems.length > errors + 3) return;
      const x = c.say, at = where + ' «' + x.gn + '»', stay = c.lit.filter((n) => c.out.indexOf(n) < 0), first = !again && !q && !k;
      const fresh = !P.asks.some((y, i) => y.clues.some((z, j) => (i < q || (i === q && j < k)) && z.say.key === x.key)), known = night.data.words.some((w) => C.fold(w.gn) === C.fold(x.gn));
      /* what comes by itself */
      if (!on && !k) expect(at, show(b), on, { card: C.norm(x.gn), sign: x.not ? 'crossed' : 'plain', es: '' });
      const came = until(b, 6000, (y) => { v = y; return b.c.state.q === q && b.c.state.k === k && b.c.state.put; }, each);
      if (came < 0) { bad(at, 'does not come'); return; }
      if (on && !k) heard.push(WHO);
      if (on && !L1) heard.push(x.key);
      if (on && said.join() !== heard.join()) bad(at, 'comes with ' + list(said.slice(-3)) + ' said, not ' + list(heard.slice(-3)));
      /* (an animal is asked for once the blinds are up again) */
      if (came > (k ? (how === 'quick' ? 1700 : 1000) : on ? 2400 : 900) || came < (k ? 500 : on && q ? 1300 : 0)) bad(at, 'comes after ' + came + ' ms');
      if (on && !L1) speaks(at, v, true, 'it is said');
      expect(at, v, on, { card: C.norm(x.gn), es: '', line: 'Embogue tesape', lineEs: 'Apagá la luz de quien no puede ser.' });
      if (on !== !v.wave.mute || (on ? v.listenAria !== 'Escuchar la pista' : v.listenAria.indexOf('está escrita') < 0))
        bad(at, 'its speaker is ' + (v.wave.mute ? '' : 'not ') + 'crossed out, and called «' + v.listenAria + '»');
      if (v.order.before.map((y) => y.gn + y.es).join() !== a.clues.slice(0, k).map((y) => bare(y.say.gn) + bare(y.say.es).toLowerCase()).join())
        bad(at, 'the clues before it stand as ' + list(v.order.before.map((y) => y.gn + ' ' + y.es)));
      if (!on) expect(at, v, on, { sign: x.not ? 'crossed' : 'plain' });
      go(500);
      expect(at, v, on, { reader: (k ? 'Otra pista' : (q && !on ? q + 1 + ' de 3. ' : '') + 'Pista') + (on ? '.' : ': ' + C.norm(x.gn)) });
      /* its voice to the end; its sign by itself 1.5 s later on the first evening, or where the sentence is new and no
         card; with Guarani at home the clue is said now, unless the child answers first */
      if (on && !L1) {
        rest();
        speaks(at, v, false, 'it has been said');
        const own = !again || (!known && fresh);
        if (v.sign.on) bad(at, 'its sign stands there as it is said');
        go(first ? 800 : 1700);
        if (v.sign.on !== own) bad(at, 'its sign ' + (own ? 'does not come' : 'comes') + ' by itself');
        if (own) expect(at, v, on, { sign: x.not ? 'crossed' : 'plain' });
      } else if (on && how !== 'calm') {
        go(2600); rest(); heard.push(x.key);
        /* (on the first evening he shows how now, after a second of nothing) */
        go(first ? 800 : 1700);
        if (v.sign.on) bad(at, 'its sign comes by itself to who has Guarani at home');
        if (said.join() !== heard.join()) bad(at, 'is not said to who has Guarani at home after a while: ' + list(said.slice(-3)));
      }
      if (hints(v).length) bad(at, 'rings on ' + list(hints(v)) + ' before anything was touched');
      /* who may still be it */
      const wrong = how === 'miss' || (how === 'once' && !q && !k) ? 1 : how === 'two' ? 2 : 0;
      for (let i = 0; i < wrong; i++) {
        const name = stay[(i + q) % stay.length], was = v.sign.on, had = !!v.order.es, rang = beeps.length;
        tap(500); win(show(b), name).pick(); v = show(b); each(v);
        if (win(v, name).ring !== '#5FD9D1' || !/^tp-hop-[ab] /.test(win(v, name).moves) || dark(v).indexOf(name) >= 0) bad(at, '«' + name + '», who may stay, gets the ring «' + win(v, name).ring + '» and moves by «' + win(v, name).moves + '»');
        expect(at, v, on, { line: bare(x.gn) + '!', lineEs: '¡Sí puede ser! Buscá a quien no.', 
          reader: cap(byName[name].es) + ' sí puede ser. Probá otra vez' + (i ? ': la respuesta brilla.' : '.') + (v.order.es && !had ? ' Pista: ' + x.es : '') });
        if (on) { heard.push(x.key); speaks(at, v, true, 'it is said again'); }
        if (said.join() !== heard.join()) bad(at, 'after a miss it says ' + list(said.slice(-3)));
        tap(120, 7); win(show(b), name).pick(); v = show(b);
        if (b.c.state.miss !== i + 1) bad(at, 'a double tap makes ' + b.c.state.miss + ' misses of ' + (i + 1));
        if (beeps.length !== rang) bad(at, 'a miss is heard: ' + list(beeps.slice(rang)));
        if (i ? !same(hints(v), c.out) : hints(v).length) bad(at, 'after ' + (i + 1) + ' misses rings on ' + list(hints(v)) + '; ' + list(c.out) + ' must go');
        if (!(was || i ? v.order.es === x.es : v.sign.on && !v.order.es)) bad(at, 'a miss is no step of the help: sign ' + v.sign.on + ', Spanish «' + v.order.es + '»');
        go(1700);
        if (win(v, name).ring) bad(at, '«' + name + '» keeps its frame');
        rest();
        slip = true;
      }
      if (wrong) {
        const word = night.data.words.filter((w) => C.fold(w.gn) === C.fold(x.word))[0];
        if (tried.join() !== (word ? Array(wrong).fill(word.gn + ' false').join() : '')) bad(at, 'keeps for another evening ' + list(tried) + ', not «' + x.word + '»');
        tried.length = 0;
      }
      if (first && !wrong && on && !L1) silent = true;
      /* who must go: first those in the middle of the row, then the others */
      c.out.forEach((name, i) => {
        const own = C.whoSays(W, name, x), rang = beeps.length;
        const rhea = !again && byName[name].picKey === 'ñandu guasu' && own && own.not && own.pair === 'fly' && seen.indexOf('rhea') < 0;
        tap(how === 'quick' ? 650 : 400); win(show(b), name).pick(); v = show(b); each(v);
        if (dark(v).indexOf(name) < 0 || beeps.slice(rang).join() !== 'pair') bad(at, '«' + name + '» does not go at a tap');
        if (rhea) {
          seen.push('rhea');
          if (!win(v, name).tries || win(v, name).body) bad(at, 'the rhea does not try to fly');
        } else if (win(v, name).tries || win(v, name).moves.indexOf('tp-stretch ') !== 0)
          bad(at, '«' + name + '» goes by «' + win(v, name).moves + '»' + (win(v, name).tries ? ' and tries to fly' : ''));
        if (on && own) { heard.push(own.key); speaks(at, v, false, '«' + name + '» speaks'); }
        if (on && said.join() !== heard.join()) bad(at, '«' + name + '» goes, and what is said is ' + list(said.slice(-3)) + ', not ' + list(heard.slice(-3)));
        const last = i === c.out.length - 1;
        expect(at, v, on, { reader: cap(byName[name].es) + ' se duerme' + (own && !on ? ': ' + C.norm(own.gn) : '.') + (last ? ' ¡Muy bien! ' + x.es : '') });
        if (how !== 'quick') {
          go(rhea ? 1100 : 300); rest();
          if (own && !last && win(v, name).note !== C.norm(own.gn)) bad(at, 'on the blind of «' + name + '» stands «' + win(v, name).note + '»');
          if (win(v, name).tries) bad(at, 'the rhea tries to fly for ever');
        }
        steps++;
        if (!last && (v.order.card !== '#FFF7EC' || v.say.gn === 'Iporãite!')) bad(at, 'is over before all of them sleep');
      });
      expect(at, show(b), on, { card: C.norm(x.gn), es: x.es, line: 'Iporãite!', lineEs: '¡Muy bien!', sign: x.not ? 'crossed' : 'plain' });
    });
    /* one light left: who it was */
    const name = C.fold(a.who.gn), at = where + ' ' + name, wait = until(b, 4000, () => b.c.state.right);
    v = show(b); each(v);
    if (wait < 0) { bad(at, 'is not found with one light left'); return; }
    if (on) { heard.push(key(a.who.gn)); speaks(at, v, true, 'its name is said'); }
    if (said.join() !== heard.join() || beeps[beeps.length - 1] !== 'right') bad(at, 'found, it says ' + list(said.slice(-2)) + ' after ' + beeps[beeps.length - 1]);
    if (win(v, name).ring !== '#FFD34E' || win(v, name).moves !== 'tp-hop2-a 900ms' || dark(v).length !== 5)
      bad(at, 'found, its window has the ring «' + win(v, name).ring + '» and moves by «' + win(v, name).moves + '»');
    expect(at, v, on, { card: cap(C.norm(a.who.gn)) + '!', es: a.clues.map((c) => c.say.es).join(' '), line: 'Iporãite!', sign: 'plain',
      reader: '¡Muy bien! Es ' + a.who.es + (on ? '.' : ': ' + cap(C.norm(a.who.gn)) + '.') });
    const gold = v.dots.filter((d) => d.bg === '#FFD34E').length;
    if (gold !== q + 1 || v.onward !== q + 1 < C.WHO) bad(at, 'found, ' + gold + ' of the three are gold, «Upéi» ' + (v.onward ? 'stands' : 'does not stand'));
    found++;
    if (slip) slips++;
    if (q + 1 === C.WHO) return;
    go(700); if (how !== 'quick') rest();
    tap(200); v.next(); v = show(b); each(v);
    if (b.c.state.q !== q + 1) bad(at, '«Upéi» does not go on');
    if (on) expect(at, v, on, { reader: q + 2 + ' de 3.' });
    if (how === 'quick') go(200);
  });
  if (problems.length > errors + 3) return b.close();
  /* the end */
  const over = until(b, 5000, (y) => y.finished), line = again ? C.VOICE.good : C.VOICE.star, END = C.GAME_END.who;
  v = show(b);
  if (over < 0) { bad(where, 'does not end'); return b.close(); }
  if (over < 1000) bad(where, 'ends ' + over + ' ms after the last one is found, over its name');
  if (on) seconds.push([(now() - t0) / 1000, again, how]);
  const got = C.WHO - slips, count = got ? 'Encontraste a ' + got + ' de 3 sin equivocarte.' : 'Encontraste a los 3.';
  expect(where, v, on, { reader: 'Iporãite! ' + (again ? '' : 'Rehupyty peteĩ mbyja. ') + count });
  if (v.doneLine !== count || v.fresh !== !again || v.bye.on || kept.join() !== 'won' || beeps[beeps.length - 1] !== 'star')
    bad(where, 'ends with «' + v.doneLine + '», ' + (v.fresh ? 'a new star' : 'no new star') + ' and the sound of «' + beeps[beeps.length - 1] + '», keeping ' + list(kept));
  if (on) heard.push('u:' + C.fold(line));
  if (said.join() !== (on ? heard.join() : '')) bad(where, 'its end says ' + list(said.slice(-2)) + ', not ' + list(heard.slice(-1)));
  const pale = v.sky.outlineO;
  if (until(b, 6000, (y) => y.bye.on) < 1500) bad(where, 'the last line does not wait for the star\'s');
  v = pass(b, 2000);
  if (!(v.sky.outlineO > pale)) bad(where, 'the last line asks who is in the sky, and nobody shines there');
  if (on) heard.push(key(END.gn));
  if (said.join() !== (on ? heard.join() : '')) bad(where, 'its last line says ' + list(said.slice(-2)));
  if (v.bye.gn !== END.gn || v.doneLine.replace(/\u00a0/g, ' ') !== END.es || v.fresh || read(v) !== END.gn + ' ' + END.es)
    bad(where, 'its last line is «' + v.bye.gn + '» «' + v.doneLine + '», and a screen reader is told «' + read(v) + '»');
  if (v.sky.aria.indexOf('La casa duerme.') !== 0 || kept.length !== 1) bad(where, 'at the end one sees «' + v.sky.aria + '», with ' + kept.length + ' stars kept');
  const app = b.c.view(), sky = C.figure(app.meta.sky, app.progress.lit);
  if (!app.progress.lit || v.sky.on !== sky.on || v.sky.off !== sky.off || v.sky.linesOn !== sky.linesOn) bad(where, 'over the sleeping house stand other stars than the ' + app.progress.lit + ' this child has');
  v.done(E);
  if (ended.join() !== 'who') bad(where, '«Jaha!» ends ' + list(ended));
  if (cuts.length || hushed.length) bad(where, 'a voice is cut by itself: ' + list(cuts.concat(hushed)));
  b.close();
};
/* (every fourth play is a first one; of the later ones some are quick) */
TRACKS.forEach((t) => MODES.forEach((m) => {
  for (let k = 0; k < (m.on ? PLAYS : 8); k++) {
    const four = Math.floor(k / 4);
    play(t, m, 'who' + k, k % 4 !== 0, four % 5 === 3 && k % 4 ? 'quick' : ['calm', 'miss', 'two', 'once'][(k + four) % 4]);
  }
}));
const [later, firsts] = ['true', 'false'].map((x) => Object.keys(deals).filter((y) => !y.indexOf(x)).length);
if (Object.keys(places).length < 25 || later < 25 || firsts !== 1) bad('the deals', Object.keys(places).length + ' orders of windows, ' + later + ' ways of asking, ' + firsts + ' of a first evening over ' + PLAYS + ' plays');
if (begun.yes < 20 || begun.no < 20) bad('the deals', 'begin ' + begun.yes + ' times with what is so and ' + begun.no + ' with what is not');
/* (two minutes at most, for who waits for every voice and is quick to touch) */
if (seconds.some((x) => x[0] > 120)) bad('the plays', 'last up to ' + Math.max(...seconds.map((x) => x[0])).toFixed(0) + ' s');

/* ---------- every way to tell every animal ---------- */
{
  const plan = C.whoPlan, ways = names.flatMap((n) => C.whoChains(W, n).map((clues) => ({ who: byName[n], clues })));
  for (let i = 0; i < ways.length; i++) {
    /* (that one first, then the first way of two other animals) */
    const others = names.filter((n) => n !== C.fold(ways[i].who.gn)).slice(i % 4, i % 4 + 2);
    const asks = [ways[i]].concat(others.map((n) => ways.filter((w) => C.fold(w.who.gn) === n)[0]));
    C.whoPlan = (s, seed) => ({ who: W, cards: C.shuffle(W.list, seed + i), asks });
    play(TRACKS[i % 3], MODES[i % 4 ? 0 : 1], 'way' + i, true, 'calm');
  }
  C.whoPlan = plan;
}

/* ---------- the first evening: he shows how, and nothing more ---------- */
TRACKS.forEach((t) => MODES.forEach((m) => {
  const where = t + m.tag + ' shown', on = !!m.on, b = start(t, m, '', false), P = b.c.plan(), c = P.asks[0].clues[0], each = watch(b, where, on);
  const next = C.fold(P.asks[1].who.gn);
  let v = show(b);
  const ms = until(b, 9000, (y) => { v = y; return b.c.state.look; }, each), one = b.c.state.look;
  if (ms < 0) { bad(where, 'nobody looks about'); return b.close(); }
  if (c.out.indexOf(one) < 0 || byName[one].picKey !== 'mbói' || !/^tp-look /.test(win(v, one).moves) || dark(v).length)
    bad(where, '«' + one + '» looks about, with ' + list(dark(v)) + ' asleep');
  if (on && said.join() !== [WHO, c.say.key].join()) bad(where, 'he shows how after ' + list(said));
  v = pass(b, 900, each);
  if (dark(v).join() !== one || (on && said[said.length - 1] !== OUT)) bad(where, 'he puts out ' + list(dark(v)) + ' and says ' + list(said.slice(2)));
  expect(where, v, on, { line: 'Embogue tesape', reader: cap(byName[one].es) + ' se duerme' + (on ? '.' : ': ' + C.norm(C.whoSays(W, one, c.say).gn)) });
  if (win(v, one).note !== C.norm(C.whoSays(W, one, c.say).gn)) bad(where, 'on its blind stands «' + win(v, one).note + '»');
  v = pass(b, 1500, each);
  const other = hints(v)[0];
  if (hints(v).length !== 1 || c.out.indexOf(other) < 0 || other === next || byName[other].picKey === 'ñandu guasu' || other === one)
    bad(where, 'he shows ' + list(hints(v)) + ', and ' + next + ' is asked for next');
  if (v.sign.on === (on && t === 'L1')) bad(where, 'the sign of the first clue ' + (v.sign.on ? 'comes' : 'does not come') + ' by itself');
  const n = said.length;
  tap(500); win(v, c.out.filter((x) => x !== one && x !== other)[0]).pick(); v = pass(b, 900, each);
  if (hints(v).join() !== other) bad(where, 'the ring goes from ' + other + ' to ' + list(hints(v)) + ' as another one goes');
  tap(500); win(v, other).pick(); v = pass(b, 900, each);
  if (hints(v).length || dark(v).length !== 3 || (on && said.length !== n + 2))
    bad(where, 'after his help: rings on ' + list(hints(v)) + ', ' + list(dark(v)) + ' asleep, said ' + list(said.slice(n)));
  v = pass(b, 20000, each);
  if (hints(v).length !== 1 || hints(v)[0] === other) bad(where, 'whom he showed sleeps, and after a while of nothing the rings are on ' + list(hints(v)));
  if (cuts.length || hushed.length) bad(where, 'a voice is cut by itself: ' + list(cuts.concat(hushed)));
  b.close();
  /* a light put out by the child is no longer his to show; a miss is */
  [c.out[0], c.lit.filter((x) => c.out.indexOf(x) < 0)[0]].forEach((name, i) => {
    const d = start(t, m, '', false);
    until(d, 6000, () => d.c.state.put); pass(d, on ? 1000 : 700); if (d.c.state.look) bad(where, 'he does not wait for the child');
    tap(20); win(show(d), name).pick(); let shown = false;
    pass(d, 7000, () => { shown = shown || !!d.c.state.look || !!d.c.state.point; });
    if (shown !== !!i) bad(where, 'after ' + (i ? 'a miss he shows nobody' : 'a light put out by the child he shows another'));
    if (cuts.length || hushed.length) bad(where, 'as he shows how, a voice is cut by itself: ' + list(cuts.concat(hushed)));
    d.close();
  });
}));
/* later he shows nothing, the rhea goes as the others do, and the deal is as before if the star comes meanwhile */
TRACKS.forEach((t) => {
  const b = start(t, MODES[0], 'later', true); let look = 0;
  until(b, 6000, () => b.c.state.put); pass(b, 6000, () => { look += b.c.state.look || b.c.state.point ? 1 : 0; });
  if (look || dark(show(b)).length) bad(t + ' later', 'he shows how again');
  b.close();
  const d = start(t, MODES[0], 'x', false), P = d.c.plan();
  d.c.view().done[night.id].who = 1; show(d);
  if (!d.c.had() || d.c.plan() !== P) bad(t, 'is dealt anew as its star comes from elsewhere');
  d.close();
});

/* ---------- help ---------- */
/* a child who touches nothing: at 8 s the clue again, and a step; at 16 s the Spanish and one ring; then nothing */
TRACKS.forEach((t) => MODES.forEach((m) => {
  const on = !!m.on, where = t + m.tag + ' alone', b = start(t, m, 'idle', true), each = watch(b, where, on), marks = [], t0 = now();
  let v = show(b), n = 0, last = null;
  for (let ms = 0; ms < 60000; ms += 100) {
    if (b.c.state !== last) { last = b.c.state; v = show(b); each(v); }
    /* (since the last voice was over, or since the game opened where there is none) */
    const since = S.at() >= 0 ? now() - Math.max(0, S.over()) : t0;
    run(100);
    if (b.c.state.help !== n) {
      n = b.c.state.help; v = show(b);
      marks.push({ after: now() - since, sign: v.sign.on, es: v.order.es, hints: hints(v), ear: v.earAnim, all: v.options.map((o) => o.anim), reader: read(v) });
    }
    if (!n && /tp-nudge/.test(JSON.stringify([v.earAnim, v.options.map((o) => o.anim)]))) bad(where, 'something bounces before the help');
  }
  const c = b.c.at(), key1 = c.clue.say.key, [one, two] = marks, whole = 'Pista: ' + (on ? '' : C.norm(c.clue.say.gn) + ' ') + c.clue.say.es;
  if (marks.length !== 2) bad(where, 'helps ' + marks.length + ' times in a minute');
  else {
    if (Math.abs(one.after - 8000) > 700 || Math.abs(two.after - (on ? 8000 : 16000)) > 700) bad(where, 'helps ' + marks.map((x) => x.after).join(' and ') + ' ms after ' + (on ? 'the last voice' : 'it opened'));
    if (!/^tp-nudge-/.test(one.ear) || !/^tp-nudge-/.test(two.ear) || one.ear === two.ear) bad(where, 'its speaker does not bounce at each help');
    if (one.hints.length || one.all.some((x) => (x === 'none') !== on)) bad(where, 'the first help rings ' + list(one.hints) + ', the windows moving by ' + list(one.all));
    if (two.hints.length !== 1 || c.left.indexOf(two.hints[0]) < 0 || two.all.some((x) => !/^tp-nudge-/.test(x))) bad(where, 'the second help rings ' + list(two.hints) + '; ' + list(c.left) + ' must go');
    if (!one.sign || one.es !== (on ? '' : c.clue.say.es) || two.es !== c.clue.say.es) bad(where, 'the help gives the sign ' + one.sign + ' and «' + one.es + '», then «' + two.es + '»');
    if (one.reader !== (on ? 'Pista.' : whole) || two.reader !== whole) bad(where, 'with the help a screen reader is told «' + one.reader + '», then «' + two.reader + '», not «' + whole + '»');
  }
  if (said.join() !== (on ? [WHO, key1, key1, key1] : []).join()) bad(where, 'in a minute of nothing it says ' + list(said));
  if (cuts.length || hushed.length) bad(where, 'a voice is cut by itself: ' + list(cuts.concat(hushed)));
  b.close();
  /* found, and nobody goes on: its name again, twice, and «Upéi» bounces */
  const d = start(t, m, 'idle', true), P = d.c.plan(); let u = show(d);
  P.asks[0].clues.forEach((x, k) => {
    until(d, 6000, () => d.c.state.k === k && d.c.state.put && !d.c.seq);
    /* (help that came at one clue is over with it) */
    if (k) { u = show(d); if (/tp-nudge/.test(JSON.stringify([u.earAnim, u.options.map((o) => o.anim)]))) bad(where, 'something still bounces at the clue after the help'); }
    else if (until(d, 20000, () => d.c.state.help) < 0) bad(where, 'the help does not come');
    x.out.forEach((name) => { tap(700); win(show(d), name).pick(); pass(d, 1000); });
  });
  until(d, 4000, () => d.c.state.right);
  const was = said.length, name = key(P.asks[0].who.gn);
  u = pass(d, 40000);
  if (!/^tp-nudge-/.test(u.nextAnim) || said.slice(was).join() !== (on ? [name, name] : []).join())
    bad(where, 'with the first one found and nobody going on it says ' + list(said.slice(was)) + ', and «Upéi» moves by «' + u.nextAnim + '»');
  /* its window and the speaker say its name; the others, asleep, what is true of them */
  if (on) {
    const him = C.fold(P.asks[0].who.gn), n = said.length;
    tap(500); win(show(d), him).pick(); tap(150, 5); win(show(d), him).pick();
    if (said.length !== n + 1 || !/^tp-hop-[ab] /.test(win(show(d), him).moves)) bad(where, 'a double tap on the one found says ' + list(said.slice(n)) + ', and it moves by «' + win(show(d), him).moves + '»');
    pass(d, 900); tap(500); show(d).listen(); pass(d, 900);
    if (said.slice(n).join() !== [name, name].join()) bad(where, 'the one found says ' + list(said.slice(n)));
    if (show(d).listenAria !== 'Escuchar quién es') bad(where, 'its speaker is called «' + show(d).listenAria + '» once it is found');
  }
  d.close();
}));
/* the speaker: the clue; its sign with the second touch, its Spanish with the third, never a ring; a double touch is one,
   and a touch while the clue is said gives nothing more */
TRACKS.forEach((t) => {
  const where = t + ' speaker', b = start(t, MODES[0], 'ear', true), steps1 = [];
  until(b, 6000, () => b.c.state.put); pass(b, t === 'L1' ? 3500 : 900);
  const k1 = b.c.at().clue.say.key;
  for (let i = 0; i < 4; i++) {
    const n = said.length;
    tap(700, 5); show(b).listen(); tap(150, 5); show(b).listen();
    const v = pass(b, 1100);
    steps1.push([v.sign.on ? 'sign' : '', v.order.es ? 'es' : '', hints(v).length, said.slice(n).join()].join(' ').trim());
  }
  if (steps1.join('|') !== ['0 ' + k1, 'sign  0 ' + k1, 'sign es 0 ' + k1, 'sign es 0 ' + k1].join('|')) bad(where, 'gives, touch by touch: ' + steps1.join(' | '));
  b.close();
  const h = start(t, MODES[0], 'ear', true);
  until(h, 6000, () => h.c.state.put); pass(h, t === 'L1' ? 3500 : 900);
  tap(700, 5); show(h).listen(); pass(h, 500); tap(20, 5); show(h).listen();
  if (pass(h, 900).sign.on) bad(where, 'touched again while the clue is said it already gives the sign');
  h.close();
  /* before the clue has come: it comes at once */
  const d = start(t, MODES[0], 'ear', true); tap(100); show(d).listen(); show(d);
  if (said.join() !== k1 || !d.c.state.put) bad(where, 'touched before the clue it says ' + list(said));
  d.close();
  /* the Spanish it brings is told as it comes, with what was told before it, and not again with the next one who goes
     (a clue whose sign does not come by itself) */
  let g = null, y = null;
  for (let k = 0; !g && k < 60; k++) { g = start(t, MODES[0], 'ear' + k, true); y = g.c.at().clue; if (y.out.length < 3 || g.c.signed(g.c.at())) { g.close(); g = null; } }
  if (!g) { bad(where, 'of sixty plays none begins with a clue whose sign waits until it is asked for'); return; }
  until(g, 6000, () => g.c.state.put); pass(g, t === 'L1' ? 3500 : 900);
  const goes = y.out.map((n) => cap(byName[n].es) + ' se duerme.'), tells = [];
  tap(700); win(show(g), y.out[0]).pick(); pass(g, 900);
  for (let i = 0; i < 4; i++) { tap(700); show(g).listen(); tells.push(read(pass(g, 900))); }
  tap(700); win(show(g), y.out[1]).pick(); tells.push(read(show(g)));
  if (tells.join('|') !== [goes[0], goes[0], goes[0] + ' Pista: ' + y.say.es, goes[0] + ' Pista: ' + y.say.es, goes[1]].join('|')) bad(where, 'a screen reader is told, touch by touch: ' + tells.join(' | '));
  g.close();
  /* once all are out, or found: on it goes */
  const f = start(t, MODES[0], 'ear', true), c = f.c.at();
  until(f, 6000, () => f.c.state.put); pass(f, 900);
  c.clue.out.forEach((n) => { tap(700); win(show(f), n).pick(); show(f); });
  tap(500); show(f).listen(); show(f);
  if (f.c.at().k !== 1) bad(where, 'touched once all are out, it does not go on');
  f.close();
});

/* ---------- a tap at the wrong moment ---------- */
TRACKS.forEach((t) => {
  const where = t + ' taps', b = start(t, MODES[0], 'tap', true), c = b.c.at().clue, L1 = t === 'L1', says = c.out.filter((n) => C.whoSays(W, n, c.say)).pop();
  /* in the first moment, and before the clue: whoever is touched hops, and no answer counts */
  tap(200); win(show(b), c.out[0]).pick(); let v = show(b);
  if (!/^tp-hop-/.test(win(v, c.out[0]).moves) || dark(v).length || said.length) bad(where, 'a tap in the first moment puts out ' + list(dark(v)) + ' and says ' + list(said));
  tap(500); win(show(b), c.out[0]).pick(); v = show(b);
  if (dark(v).length || b.c.state.miss || !b.c.state.put || (L1 ? said.indexOf(c.say.key) >= 0 : said[said.length - 1] !== c.say.key))
    bad(where, 'a tap before the clue puts out ' + list(dark(v)) + ' and says ' + list(said));
  /* while the clue is heard for the first time: the light goes out at once, and what the animal says comes after it */
  if (!L1) {
    const own = C.whoSays(W, says, c.say).key, d = start(t, MODES[0], 'tap', true);
    until(d, 6000, () => d.c.state.put); d.c.askedAt -= 1000; tap(50);
    const n = said.length;
    win(show(d), says).pick(); v = show(d);
    if (dark(v).join() !== says || said.length !== n) bad(where, 'a tap as the clue is said puts out ' + list(dark(v)) + ' and says ' + list(said.slice(n)));
    pass(d, 1500);
    if (said.slice(n - 1).join() !== [c.say.key, own].join()) bad(where, 'what «' + says + '» says does not follow the clue: ' + list(said.slice(n - 1)));
    d.close();
  }
  b.close();
  /* one who sleeps: its sentence again, if nobody speaks */
  const d = start(t, MODES[0], 'tap', true), name = c.out.filter((n) => C.whoSays(W, n, c.say))[0], own = C.whoSays(W, name, c.say).key;
  const how = () => { const x = d.c.state; return JSON.stringify([x.dark, x.miss, x.sign, x.es]); };
  until(d, 6000, () => d.c.state.put); pass(d, 900);
  tap(700); win(show(d), name).pick();
  let n = said.length;
  tap(120, 9); win(show(d), name).pick(); show(d);
  if (said.length !== n || dark(show(d)).length !== 1) bad(where, 'a double tap on who must go says ' + list(said.slice(n - 1)));
  pass(d, 1500);
  const was = how();
  n = said.length;
  tap(700); win(show(d), name).pick(); v = show(d);
  if (said.slice(n).join() !== own || !/^tp-hop-/.test(win(v, name).snore) || how() !== was) bad(where, 'a touch on who sleeps says ' + list(said.slice(n)));
  if (win(v, name).off !== 'true' || !win(v, name).pick) bad(where, 'who sleeps cannot be touched');
  d.close();
  /* the last one's name, and a hand that goes on, at its window, at the speaker, at those who sleep: whoever is touched
     hops, nobody says anything over the name, and the game ends when it would have ended anyway */
  const f = start(t, MODES[0], 'tap', true);
  f.c.plan().asks.forEach((a, q) => {
    const one = C.fold(a.who.gn);
    a.clues.forEach((x, k) => {
      until(f, 6000, () => f.c.state.k === k && f.c.state.put); pass(f, 700);
      x.out.forEach((y) => { tap(650); win(show(f), y).pick(); show(f); });
      if (x !== a.clues[a.clues.length - 1]) { until(f, 4000, () => !f.c.state.clear); return; }
      tap(300); win(show(f), one).pick(); show(f);
      if (!f.c.state.right) bad(where, 'the light left over does not say at once that it was found');
    });
    if (q < 2) { pass(f, 700); tap(100); show(f).next(); show(f); }
  });
  const last = C.fold(f.c.at().ask.who.gn), n9 = said.length, t9 = now();
  for (let i = 0; i < 40 && !pass(f, 300).finished; i++) {
    tap(20, i % 3); v = show(f);
    const who = i % 3 === 2 ? dark(v)[i % 5] : last;
    if (i % 3 === 1) v.listen(); else win(v, who).pick();
    v = show(f);
    if (!/^tp-hop-[ab] /.test(who === last ? win(v, who).moves : win(v, who).snore)) bad(where, '«' + who + '», touched after the end, does not hop');
  }
  if (!show(f).finished || now() - t9 > 3000 || said.slice(n9).join() !== 'u:' + C.fold(C.VOICE.good))
    bad(where, 'with a hand that goes on after the last one is found it ' + (show(f).finished ? 'ends after ' + (now() - t9) + ' ms' : 'does not end') + ', saying ' + list(said.slice(n9)));
  if (cuts.length || hushed.length) bad(where, 'a voice is cut by itself: ' + list(cuts.concat(hushed)));
  f.close();
  /* with long words: everybody put out while the clue is first heard, and on by the speaker: the next clue is the last
     thing said, not what the last one to go had to say before it */
  lasts(1500);
  if (!L1) {
    const r = start(t, MODES[0], 'tap', true);
    until(r, 6000, () => r.c.state.put); pass(r, 700);
    const next = r.c.at().ask.clues[1].say.key;
    r.c.at().clue.out.forEach((n) => { tap(60); win(show(r), n).pick(); show(r); });
    tap(60); show(r).listen(); pass(r, 5000);
    if (r.c.state.k !== 1 || said[said.length - 1] !== next) bad(where, 'after the clue that the speaker brought, «' + next + '», comes ' + list(said.slice(-2)));
    r.close();
  }
  /* «Upéi» while a long name is being said: the tap ends it, not «Mávapa?» later on */
  const u = start(t, MODES[0], 'tap', true);
  u.c.setState({ right: true }); show(u); u.c.say('name'); pass(u, 800);
  tap(50); show(u).next(); show(u);
  if (u.c.state.q !== 1 || (S.at() >= 0 && S.over() < 0)) bad(where, '«Upéi» ' + (u.c.state.q ? 'leaves the name being said' : 'does not go on while the name is said'));
  u.close();
  lasts();
});
/* a hand that taps anything at any time, and then the right ones: nothing breaks, nothing hangs, no voice is cut by
   itself */
TRACKS.forEach((t) => MODES.forEach((m) => {
  for (let k = 0; k < 6; k++) {
    const rnd = C.rng(t + m.tag + k), where = t + m.tag + ' any tap ' + k, b = start(t, m, 'any' + k, k % 2 === 1), each = watch(b, where, !!m.on);
    let v = show(b);
    for (let i = 0; i < 70 && !v.finished; i++) {
      tap(Math.floor(rnd() * rnd() * 2500), rnd() < 0.3 ? 3 : undefined); v = show(b);
      const r = rnd();
      if (r < 0.12) v.listen(); else if (v.onward && r < 0.4) v.next(); else v.options[Math.floor(rnd() * 6)].pick();
      v = show(b); each(v);
      v = pass(b, Math.floor(rnd() * 900), each);
    }
    for (let i = 0; i < 60 && !v.finished; i++) {
      until(b, 9000, (y) => b.c.state.put || y.onward || y.finished || b.c.state.right); v = show(b);
      tap(700);
      if (v.onward) v.next(); else if (b.c.at().left.length) win(v, b.c.at().left[0]).pick();
      v = pass(b, 900, each);
    }
    v = pass(b, 6000);
    if (!v.finished || kept.join() !== 'won') bad(where, 'does not come to its end: animal ' + (b.c.state.q + 1) + ', ' + list(dark(v)) + ' asleep');
    if (cuts.length || hushed.length) bad(where, 'a voice is cut by itself: ' + list(cuts.concat(hushed)));
    b.close();
  }
}));

/* ---------- a habit is worth little: who taps the windows in a row, hearing nothing ---------- */
{
  /* the windows in their order, the last one first, always the same animals first, and those who fly first or last */
  const flies = W.says.filter((x) => x.pair === 'fly' && !x.not)[0].yes, by = (f) => (row) => row.slice().sort((a, b) => f(a) - f(b));
  const habits = [(row) => row, (row) => row.slice().reverse(), by((n) => names.indexOf(n)), by((n) => -flies.indexOf(n)), by((n) => flies.indexOf(n))];
  const best = habits.map((habit) => {
    let won = 0, of = 0;
    for (let k = 0; k < 400; k++) {
      const P = C.whoPlan(night, 'habit' + k, false), row = habit(P.cards.map((a) => C.fold(a.gn)));
      P.asks.forEach((a) => { of++; if (a.clues.every((c) => row.filter((n) => c.lit.indexOf(n) >= 0).slice(0, c.out.length).every((n) => c.out.indexOf(n) >= 0))) won++; });
    }
    return won / of;
  });
  if (Math.max(...best) > 0.25) bad('habits', 'find ' + best.map((x) => Math.round(100 * x)).join(', ') + ' % of the animals without a mistake');
  /* (and the board counts them so) */
  const b = start('L2', MODES[0], 'habit3', true), P = b.c.plan(), row = P.cards.map((a) => C.fold(a.gn));
  let clean = 0;
  P.asks.forEach((a, q) => {
    let slip = false;
    a.clues.forEach((c, k) => {
      until(b, 6000, () => b.c.state.k === k && b.c.state.put); pass(b, 900);
      row.forEach((n) => {
        if (b.c.state.clear || dark(show(b)).indexOf(n) >= 0) return;
        if (c.out.indexOf(n) < 0) slip = true;
        tap(700); win(show(b), n).pick(); pass(b, 700);
      });
      until(b, 4000, () => !b.c.state.clear || b.c.state.right);
    });
    if (!slip) clean++;
    if (q < 2) { pass(b, 700); tap(100); show(b).next(); show(b); }
  });
  until(b, 6000, (y) => y.finished);
  if (b.c.state.first !== clean) bad('habits', 'the board counts ' + b.c.state.first + ' found without a mistake, of ' + clean);
  b.close();
}

/* ---------- the drawing: what the board works out for it stands in it, and nothing it asks for is missing; what is
   Guarani is marked so, or a screen reader would read it with a Spanish voice ---------- */
{
  const html = fs.readFileSync('project/Who.dc.html', 'utf8').split('<script type="text/x-dc"')[0];
  const asks = [...new Set([...html.matchAll(/\{\{ (?!true|false)([\w.]+) \}\}/g)].map((m) => m[1]))], lists = { w: 'options', l: 'lights', d: 'dots', b: 'order.before' };
  const of = (v, path) => path.split('.').reduce((x, k) => (x === undefined || x === null ? undefined : x[k]), v);
  /* the second clue, with lights out, one that sleeps and the one before it on the card: every list has something in it */
  const b = start('L2', MODES[0], 'draw', true);
  until(b, 6000, () => b.c.state.put); pass(b, 900);
  b.c.at().clue.out.forEach((n) => { tap(700); win(show(b), n).pick(); pass(b, 900); });
  until(b, 6000, () => b.c.state.k === 1 && b.c.state.put);
  const v = show(b);
  asks.forEach((x) => { const [one, ...more] = x.split('.'), from = lists[one] ? of(v, lists[one])[0] : v; if (of(from, (lists[one] ? more : [one, ...more]).join('.')) === undefined) bad('the drawing', 'asks for {{ ' + x + ' }}, which nobody works out'); });
  /* (key, gn, hint: what the tests read; line and the like: parts of a picture, drawn as one) */
  const made = Object.keys(v).filter((k) => ['options', 'rhea', 'field', 'order', 'sign', 'wave', 'sky', 'bye', 'say', 'lights', 'dots'].indexOf(k) < 0)
    .concat(...['order', 'sign', 'wave', 'sky', 'bye', 'say'].map((k) => Object.keys(v[k]).map((x) => k + '.' + x)), Object.keys(v.options[0]).filter((k) => ['gn', 'hint'].indexOf(k) < 0).map((k) => 'w.' + k));
  /* (a yes or no only says whether something stands there; anything else has to stand there itself) */
  const drawn = html.replace(/<sc-if value="[^"]*"/g, ''), stands = (x, there) => new RegExp('\\{\\{ ' + x.replace('.', '\\.') + '[ .]').test(there);
  made.forEach((x) => { if (!stands(x, typeof (x.indexOf('w.') ? of(v, x) : v.options[0][x.slice(2)]) === 'boolean' ? html : drawn)) bad('the drawing', 'has no {{ ' + x + ' }}, which the board works out for it'); });
  ['titleGn', 'order.a', 'b.gn', 'bye.gn', 'w.note', 'say.gn', 'praise', 'readGn'].forEach((x) => { if (!new RegExp('lang="gn"[^>]*>\\{\\{ ' + x.replace('.', '\\.') + ' \\}\\}').test(html)) bad('the drawing', 'does not mark {{ ' + x + ' }} as Guarani'); });
  /* (the task, unseen, keeps Mborevi'i's row open: it has to break as his own lines do) */
  const under = /<div aria-hidden="true" style="[^"]*visibility: hidden">\n<div lang="gn" style="([^"]*)">\{\{ task\.gn \}\}<\/div>\n<div style="([^"]*)">\{\{ task\.es \}\}/.exec(html);
  const his = /<div lang="gn" style="([^"]*); color: \{\{ say\.ink \}\}">\{\{ say\.gn \}\}<\/div>\n<div style="([^"]*); color: [^";]*">\{\{ say\.es \}\}/.exec(html);
  if (!under || !his || under[1] !== his[1] || under[2] !== his[2]) bad('the drawing', 'keeps Mborevi\'i\'s row open by ' + (under ? 'other letters than his: ' + under.slice(1).join(' | ') : 'nothing, or by something one sees'));
  b.close();
}

/* ---------- the focus of who moves by keys, or hears the screen read ---------- */
{
  /* on the speaker once «Upéi» has gone, on «Jaha!» at the end; never taken from where it is */
  document.body = {};
  let at = '';
  const el = (name) => ({ focus() { at = name; document.activeElement = this; } }), own = { focus() {} };
  const b = start('L2', MODES[0], 'keys', true), v = show(b);
  v.earRef(el('the speaker')); v.doneRef(el('«Jaha!»'));
  [document.body, own].forEach((on, q) => {
    b.c.setState({ q, right: true }); show(b); document.activeElement = on; at = '';
    tap(1000); show(b).next(); show(b);
    if (at !== (q ? '' : 'the speaker')) bad('by keys', 'after «Upéi» the focus ' + (at ? 'goes to ' + at : 'is lost'));
  });
  b.c.setState({ finished: true }); show(b);
  if (at !== '«Jaha!»') bad('by keys', 'at the end the focus is not on «Jaha!»');
  b.close();
  delete document.body; delete document.activeElement;
}

/* ---------- Back, a slow line, a page put aside, an older engine, the board on its own ---------- */
TRACKS.forEach((t) => {
  const b = start(t, MODES[0], 'back', true); show(b).close(E);
  if (ended.join() !== 'go Tonight' || kept.length) bad(t, 'Back in the middle ends ' + list(ended) + ', keeping ' + list(kept));
  b.c.setState({ q: 2, right: true }); show(b); ended.length = 0; b.c.leave();
  if (ended.join() !== 'who') bad(t, 'Back with the third one found ends ' + list(ended));
  b.c.setState({ finished: true }); show(b); ended.length = 0; b.c.leave();
  if (ended.join() !== 'who') bad(t, 'Back at the end ends ' + list(ended));
  if ((b.c.props.act.leave || {}).board !== b.c) bad(t, 'the phone\'s Back does not ask the board');
  b.close();
  if (b.c.props.act.leave) bad(t, 'the phone\'s Back still asks the board once it is gone');
  const z = start(t, MODES[0], 'back', true); pass(z, 200); z.close(); run(9000);
  if (said.length) bad(t, 'left at once, it says ' + list(said) + ' on the next screen');
  /* the voice file on its way: a tap brings the clue, written at once, with its sign; said if it comes while it stands */
  const d = start(t, MODES[0], 'slow', true, { late: true }), c = d.c.at().clue; let v = pass(d, 6000);
  if (d.c.state.put || said.length || card(v) !== 'Mávapa?') bad(t + ' slow line', 'does not wait for its voice: «' + card(v) + '»');
  tap(100); win(v, c.out[0]).pick(); v = show(d);
  if (!d.c.state.put && t === 'L1') bad(t + ' slow line', 'a tap does not bring the clue');
  v = pass(d, 2800);
  if (card(v) !== C.norm(c.say.gn) || (t !== 'L1' && !v.sign.on) || dark(v).length) bad(t + ' slow line', 'after a tap the clue is «' + card(v) + '», its sign ' + v.sign.on);
  if (t !== 'L1' && read(v) !== 'Pista: ' + C.norm(c.say.gn)) bad(t + ' slow line', 'the clue stands there unsaid, and a screen reader is told «' + read(v) + '»');
  comes(); v = pass(d, 1500);
  if (t !== 'L1' && (said.join() !== c.say.key || read(v) !== 'Pista.')) bad(t + ' slow line', 'its voice comes and says ' + list(said) + ', and a screen reader is told «' + read(v) + '»');
  d.close();
  /* nobody taps: the clue comes all the same */
  const e = start(t, MODES[0], 'slow', true, { late: true });
  if (until(e, 14000, () => e.c.state.put) < 0) bad(t + ' slow line', 'the clue waits for its voice for ever');
  e.close();
  /* the file failed: written, crossed out, said by nobody, and played to its end */
  const f = start(t, MODES[0], 'lost', true, { lost: true }); v = show(f);
  if (!v.wave.mute || !v.sign.on || card(v) !== C.norm(f.c.at().clue.say.gn) || !/^Sin voz todavía/.test(v.listenAria))
    bad(t + ' lost voice', 'the clue is «' + card(v) + '», its speaker «' + v.listenAria + '»');
  f.close();
  /* the page put aside: what nobody heard is said again */
  [600, 1700].forEach((ms) => {
    const h = start(t, MODES[0], 'aside', true), x = h.c.at().clue.say;
    pass(h, ms); page.put('hidden'); pass(h, 9000);
    const n = said.length;
    page.put('visible'); v = pass(h, 6000);
    const again = said.slice(n);
    if (!h.c.state.put || again.indexOf(x.key) < 0 && said.indexOf(x.key) < n - (ms < 1000 ? 0 : 1)) bad(t + ' page put aside', 'after ' + ms + ' ms, and back, it says ' + list(again) + ', the card «' + card(v) + '»');
    if (h.c.state.help) bad(t + ' page put aside', 'it helped nobody meanwhile');
    h.close();
  });
  /* …and nothing goes on meanwhile: the next clue waits for whoever comes back */
  const i = start(t, MODES[0], 'aside', true);
  until(i, 6000, () => i.c.state.put); pass(i, 900);
  i.c.at().clue.out.forEach((n) => { tap(700); win(show(i), n).pick(); show(i); });
  page.put('hidden'); pass(i, 9000);
  if (i.c.state.k) bad(t + ' page put aside', 'it goes on to the next clue with nobody there');
  page.put('visible'); if (until(i, 3000, () => i.c.state.k === 1) < 0) bad(t + ' page put aside', 'it does not go on once the child is back');
  i.close();
  /* an engine from before the game: its end card, empty, and no star by itself */
  const NEW = ['whoPlan', 'LINES', 'whoSays', 'whoChains', 'whoOf', 'WHO'], had = NEW.map((x) => C[x]); NEW.forEach((x) => { C[x] = undefined; });
  try {
    const g = start(t, MODES[0], '', false);
    v = pass(g, 5000);
    if (!v.finished || v.doneLine || v.options.length || said.length || kept.length || v.announce) bad(t + ' older engine', 'ends ' + v.finished + ' with «' + v.doneLine + '», saying ' + list(said));
    g.c.leave();
    if (ended.join() !== 'who') bad(t + ' older engine', 'is left by ' + list(ended));
    g.close();
  } catch (err) { bad(t + ' older engine', String(err.message)); }
  NEW.forEach((x, i) => { C[x] = had[i]; });
  /* …and one without each thing the boards ask for first */
  ['sampleOf', 'listenSeq', 'told', 'idle', 'hasty', 'lost', 'sized', 'GAME_END'].forEach((x) => {
    const was = C[x]; C[x] = undefined;
    try {
      const g = start(t, MODES[0], '', false);
      g.c.plan().asks.forEach((a, q) => {
        a.clues.forEach((y, k) => {
          until(g, 9000, () => g.c.state.k === k && g.c.state.put); pass(g, 700);
          y.out.forEach((n) => { tap(700); if (dark(show(g)).indexOf(n) < 0) win(show(g), n).pick(); pass(g, 900); });
          until(g, 5000, () => !g.c.state.clear || g.c.state.right);
        });
        if (q < 2) { pass(g, 700); tap(100); show(g).next(); show(g); }
      });
      if (until(g, 9000, (y) => y.finished) < 0) bad(t + ' without ' + x, 'does not end');
      g.close();
    } catch (err) { bad(t + ' without ' + x, String(err.message)); }
    C[x] = was;
  });
});
/* on its own: silent, the clue written at once, and it can be played */
{
  const b = open('Who', night, 'L2', { alone: true }), P = b.c.plan(); let v = pass(b, 12000);
  if (said.length || card(v) !== C.norm(P.asks[0].clues[0].say.gn) || !v.sign.on || dark(v).length || hints(v).length) bad('on its own', 'it says ' + list(said) + ', with «' + card(v) + '»');
  P.asks[0].clues[0].out.forEach((n) => { tap(700); win(show(b), n).pick(); pass(b, 900); });
  pass(b, 2500);
  if (b.c.at().k !== 1) bad('on its own', 'it does not go on');
  b.close();
}

const time = (again) => {
  const x = seconds.filter((y) => y[1] === again && y[2] === 'calm').map((y) => y[0]);
  return Math.round(x.reduce((a, b) => a + b, 0) / (x.length || 1));
};
console.log(nights.length + ' night that asks who it is: ' + found + ' animals found with ' + steps + ' lights put out on ' + TRACKS.length + ' tracks; a play without a pause takes ' + time(false) + ' s, a later one ' + time(true) + ' s');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exit(problems.length ? 1 : 0);

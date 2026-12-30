/* What each screen shows and says is so, beside what is right and wrong: small things that a slip of the hand turns
   round, which a child or a parent would meet at once while every other test goes on saying «no problems».
   - The games: every card to choose from shows its own picture and is called by its own name; two cards that are no
     pair can be looked at before they turn back, and one face down does not tell what
     it hides; the tick is on «Héẽ»; the boxes of a word read it from its start; the ordered cards stand in their places,
     each with its number; each line of a poem has the picture of what it speaks of, and whom the poem speaks of stays
     behind its window until a tap; who says a line; which way Mborevi'i walks; each window of the map, and the picture of a tale
     made up, has what was chosen; a lamp or a television is drawn, and told, as it is.
   - The other screens: the first one says hello, and how far the app goes; the grades that can be played look it; the
     stars of the figure and of the sky, and the place of the one just lit; the path's numbers, its walk and its
     press-and-hold; whose each line of a talk is, and a riddle told whole; the grown-ups' switch, stars and date; from which side a screen comes
     in, that it opens at its top, and that whoever listens to it is on its title.
   - The lessons: a word means here what it means on the listening page, and is cut in syllables; a page of the sky
     story is what its clip says; each voice file is in the player's list; the sound of right is above that of wrong.
   Each of these was first put wrong, and no test saw it (tests/faults.js puts them wrong again).
   Usage: node tests/test-shown.js [PART…]   (the parts: cards poem pairs yesno build order story say map make house, welcome grade
   ready main sky shine words grownups app, lessons sound) */
process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
const fs = require('fs');
const K = require('./child.js');
const { C, E, TRACKS, open, pass, hand, run, load, said, cuts } = K;
const problems = [];
let looked = 0;
const check = (what, ok, got) => { looked++; if (!ok && problems.length < 100) problems.push(what + (got === undefined ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)))); return !!ok; };
const args = process.argv.slice(2), part = (name, f) => { if (!args.length || args.indexOf(name) >= 0) f(); };
const nights = K.steps().filter((s) => s.kind === 'night');
/* the nights that have a game, each on the first track that has it */
const on = (game) => nights.flatMap((s) => TRACKS.filter((t) => K.games(s, t).indexOf(game) >= 0).slice(0, 1).map((t) => [s, t]));
const px = (x) => parseFloat(x);

/* ---------- the games ---------- */
/* who does not read chooses by the picture: each card shows that of its own word, and a screen reader calls it by it
   (the picking and the catching games, the big star, the map; why: its faces, and whoever each reason keeps; the
   windows of who it is, the answers of a riddle, whoever hides, and what a poem is made of) */
part('cards', () => {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), seen = {};
  const card = (name, where, gn, pic, key) => { seen[name] = (seen[name] || 0) + 1; check(where + ': «' + gn + '» shows its own picture', !!pic && same(pic, C.pic(key)), key); };
  K.steps().forEach((s) => TRACKS.forEach((t) => (s.kind === 'night' ? K.games(s, t) : ['check']).forEach((game) => {
    const name = game === 'check' ? 'Check' : C.screenOf(game, s);
    if (['Pick', 'Catch', 'Check', 'Map', 'Why', 'Who', 'Riddle', 'Mine', 'Verse'].indexOf(name) < 0) return;
    [0, 1, 2].forEach((k) => {
      const b = open(name, s, t, { game: game === 'check' ? null : game, salt: 'own' + k }), where = s.id + ' ' + t + ' ' + game;
      const at = (st) => { b.c.setState(st); return b.draw(); };
      b.draw();
      if (name === 'Who' || name === 'Mine') {
        const all = {}, kind = name === 'Who' ? 'a window' : 'whoever hides'; C.mineOf(s).list.forEach((w) => { all[C.fold(w.gn)] = w; });
        for (let q = 0; q < (name === 'Who' ? b.c.at().P.asks.length : 1); q++) at(name === 'Who' ? { q, k: 0, dark: [], right: false } : { r: 0, part: 'hide', who: '' }).options.forEach((o) => {
          const w = all[o.key]; card(kind, where, o.gn, o.pic, w.picKey);
          check(where + ': ' + kind + ' of «' + o.gn + '» is called by its name', o.gn === w.gn && o.aria.indexOf(w.gn) >= 0 && o.aria.indexOf(w.es) >= 0, o.aria);
        });
      } else if (name === 'Riddle') {
        b.c.plan().asks.forEach((a, q) => at({ q, when: 'ask', given: 1, show: 0, up: true, down: [] }).options.forEach((o, i) => {
          card('an answer to a riddle', where, o.gn, o.pic, a.cards[i].picKey); check(where + ': the answer «' + o.gn + '» is called by its name', o.aria.indexOf(a.cards[i].es) === 0, o.aria);
        }));
      } else if (name === 'Verse') {
        const P = s.data.verse;
        ['who', 'a', 'b'].forEach((x, i) => at({ part: 'make', i, pick: Object.assign({}, i ? { who: P.who[0].id } : {}, i > 1 ? { a: P.a[0].id } : {}) }).options.forEach((o) => {
          const w = P[x].filter((y) => (y.id || y.gn) === o.key)[0] || {}; card('a part of a poem', where, o.gn, o.pic, w.picKey || w.pic || w.gn);
          check(where + ': «' + o.gn + '» is called by its name', o.aria.indexOf(w.gn) >= 0 && o.aria.indexOf(w.es) >= 0, o.aria);
        }));
      } else if (name === 'Why') {
        const P = b.c.plan();
        P.asks.forEach((a, q) => at({ q, right: true }).whys.forEach((w) => {
          card('a reason', where, w.gn, w.face, P.words.find((x) => x.gn === w.gn).picKey);
          P.asks.slice(0, q + 1).filter((x) => x.word.gn === w.gn).forEach((x, i) => card('whoever a reason keeps', where + ', ' + w.gn, x.by, w.kept[i].pic, x.who));
        }));
      } else if (name === 'Map') {
        C.talesOf(s).forEach((tale, x) => C.kindsOf(tale).forEach((wh, q, all) => {
          const v = at({ t: x, q, right: false, wrong: [] });
          v.options.forEach((o) => { card('an answer', where, o.gn, o.pic, o.key); check(where + ': «' + o.gn + '» is called by its name', o.aria.indexOf(o.gn + ': ' + o.es) === 0, o.aria); });
          v.windows.forEach((w, i) => { const word = C.whOf(s, all[i]); check(where + ': window ' + (i + 1) + ' asks its own question', w.word === word.gn && (i < q || same(w.pic, word.pic)), w.word); });
        }));
      } else if (name === 'Catch') {
        b.c.plan(b.c.view()).rounds.forEach((R, r) => {
          const v = at({ r, right: false, wrong: [] });
          R.stars.forEach((w, i) => { if (!w) return; card('a star to catch', where, w.gn, v.stars[i].pic, w.picKey); check(where + ': the star of «' + w.gn + '» is called by its name', v.stars[i].aria.indexOf('Dibujo: ' + w.es) === 0, v.stars[i].aria); });
        });
      } else for (let r = 0; r < b.draw().dots.length; r++) (at({ r, right: false, wrong: [] }).options || []).forEach((o) => { if (o.key && o.pic && o.picOn !== false) card(name === 'Pick' ? 'a card to pick' : 'an answer of the big star', where, o.aria, o.pic, o.key); });
      b.close();
    });
  })));
  ['a card to pick', 'a star to catch', 'an answer of the big star', 'an answer', 'a reason', 'whoever a reason keeps', 'a window', 'an answer to a riddle', 'whoever hides', 'a part of a poem'].forEach((x) => check('cards: ' + x + ' was looked at', seen[x] > 40, seen[x] || 0));
});
/* the pairs: two that are no pair stay up for 0.8 s at least, then lie down again; a pair found by ear shows its
   picture on both; and a card face down says its place and no more */
part('poem', () => {
  const all = nights.filter((s) => C.textOf(s) && C.textOf(s).who);
  check('there is a poem that asks whom it speaks of', all.length > 0, nights.length);
  all.forEach((s) => TRACKS.forEach((t) => ['', 'off'].forEach((voice) => {
    const him = C.textOf(s).who, lines = C.textLines(s), where = s.id + ' ' + t + (voice ? ', voice off' : ''), key = 'w:' + C.fold(him.name);
    const b = open('Meet', s, t, { game: 'meet', voice: !voice });
    let v = b.draw(), shut = 0, i = 0;
    for (; i < 400 && !v.textCard; i++) { pass(b, 700); v = b.draw(); if (v.next && String(v.nextOff) !== 'true') v.next(); v = b.draw(); }
    if (!check(where + ': its card comes', v.textCard, i)) return;
    check(where + ': each line has the picture of what it speaks of', v.text.rows.length === lines.length && v.text.rows.every((r, k) => r.parts.map((p) => p.t).join('') === C.norm(lines[k].gn).trim() && !!r.pic.has && JSON.stringify(r.pic) === JSON.stringify(C.pic(lines[k].pic))), v.text.rows.map((r) => [r.parts.map((p) => p.t).join(''), r.pic.has]));
    if (!voice) check(where + ': the window is not there before the lines have been heard', !v.text.who.on);
    for (i = 0; i < 300 && !v.text.who.on; i++) v = pass(b, 200);
    const tells = (w) => [w.gn, w.es, w.aria].join(' ').indexOf(him.name) >= 0 || [w.gn, w.es, w.aria].join(' ').indexOf(him.nameEs) >= 0;
    if (!check(where + ': the window comes once they have', v.text.who.on, i)) return;
    pass(b, 6000); v = b.draw();
    check(where + ': shut, it asks and does not tell', v.text.who.shut && !v.text.who.open && v.text.who.gn === him.gn && v.text.who.es.indexOf(him.es) === 0 && !tells(v.text.who) && said.indexOf(key) < 0, [v.text.who.gn, v.text.who.es, v.text.who.aria, said.slice(-3)]);
    v.text.who.tap(); v = b.draw();
    check(where + ': a tap opens it on whom the poem speaks of', v.text.who.open && !v.text.who.shut && v.text.who.gn === him.name && v.text.who.es === him.nameEs && !!v.text.who.pic.has && JSON.stringify(v.text.who.pic) === JSON.stringify(C.pic(him.pic)), [v.text.who.gn, v.text.who.es]);
    run(200);
    if (!voice) check(where + ': …and says it', said[said.length - 1] === key, said.slice(-2));
    else check(where + ': nothing is said', !said.length, said.slice());
    b.close();
  })));
});
part('pairs', () => {
  on('pairs').forEach(([s, t]) => {
    const where = s.id + ' ' + t, b = open('Pairs', s, t, { game: 'pairs', salt: 'shown' });
    const down = (v, k) => /boca abajo/.test(v.cards[k].aria);
    b.draw().cards.forEach((c, k) => check(where + ', card ' + (k + 1) + ', face down: its place, and nothing of what it hides', c.aria === 'Carta ' + (k + 1) + ', boca abajo', c.aria));
    for (let k = 1; k < b.draw().cards.length; k++) {
      hand(700); b.draw().cards[0].flip(); hand(700); b.draw().cards[k].flip();
      let v = b.draw();
      if (/Par encontrado/.test(v.cards[k].aria)) {
        const two = [v.cards[0], v.cards[k]];
        check(where + ': a pair found by ear shows its picture on both cards', two.some((c) => c.kind === 'word') || two.every((c) => c.showPic), two.map((c) => c.kind));
        break;
      }
      run(800); v = b.draw();
      check(where + ': two cards that are no pair can be looked at for 0.8 s', !down(v, 0) && !down(v, k));
      run(1500); v = b.draw();
      check(where + ': and then lie face down', down(v, 0) && down(v, k));
    }
    b.close();
  });
});
/* «¿Sí o no?»: which answer is which; and owning up to a slip, he names what is in the picture */
part('yesno', () => {
  const TICK = 'M5 12.5l4.5', CROSS = 'M6.5 6.5l11 11';
  on('yesno').forEach(([s, t]) => {
    const where = s.id + ' ' + t, b = open('YesNo', s, t, { game: 'yesno', salt: 'shown' }), a = b.draw().answers;
    check(where + ': the tick and «Sí» are on «Héẽ», the cross and «No» on «Nahániri»', a.map((x) => x.gn + ' ' + x.es).join(', ') === 'Héẽ Sí, Nahániri No' && a[0].icon.indexOf(TICK) === 0 && a[1].icon.indexOf(CROSS) === 0, a.map((x) => [x.gn, x.es, x.icon]));
    let owned = 0;
    for (let k = 0; k < 40 && !b.draw().finished; k++) {
      pass(b, 1500); hand(700); b.draw().answers[1].pick(E);
      const v = b.draw(), m = /Era «(.*?)»/.exec(v.say.es);
      if (m) { owned++; check(where + ': he says what it was', m[1] === v.say.gn, v.say); }
      if (!b.c.state.right) { hand(1500); b.draw().answers[0].pick(E); }
      pass(b, 9000);
    }
    check(where + ': he owned up to a slip', owned > 0);
    b.close();
  });
});
/* a word, or a sentence, put together: the boxes read it from its start, and no key has the capital that would give the
   first one away */
part('build', () => {
  ['build', 'sentence'].forEach((game) => on(game).forEach(([s, t]) => {
    const where = s.id + ' ' + t, b = open('Build', s, t, { game, salt: 'shown' });
    check(where + ': what is put together, and of what', b.draw().titleEs === (game === 'build' ? 'Armá la palabra, sílaba por sílaba' : 'Armá la oración, palabra por palabra'), b.draw().titleEs);
    for (let k = 0; k < 60 && !b.draw().finished; k++) {
      let v = b.draw();
      const parts = v.word.parts, at = v.slots.filter((x) => x.t).length;
      if (at >= parts.length) { pass(b, 600); continue; }
      if (game === 'build') check(where + ', «' + v.word.gn + '»: no key has a capital', v.keys.every((x) => x.t === x.t.toLowerCase()), v.keys.map((x) => x.t));
      const key = v.keys.find((x) => x.t === (game === 'build' ? parts[at].toLowerCase() : parts[at]) && x.off !== 'true');
      if (!check(where + ', «' + v.word.gn + '»: a key for «' + parts[at] + '»', !!key, v.keys.map((x) => x.t))) break;
      hand(700); key.tap(); v = b.draw();
      const now = v.slots.map((x) => x.t), want = v.word.parts.map((x, i) => (i <= at ? x : ''));
      if (now.filter(Boolean).length === at + 1) check(where + ', «' + v.word.gn + '»: its boxes read it from the start', now.join('|') === want.join('|'), [now, want]);
    }
    b.close();
  }));
});
/* the cards put in order: each flies to the place of its number; and on them he looks the way he walks */
part('order', () => {
  const SCENES = load('Order', 'SCENES');
  ['order', 'steps'].forEach((game) => on(game).forEach(([s, t]) => {
    const where = s.id + ' ' + t + ', ' + game, b = open('Order', s, t, { game, salt: 'shown' });
    for (let k = 0; k < 60 && !b.draw().finished; k++) {
      const was = b.draw().badges.length;
      if (was >= b.draw().slots.length) { pass(b, 1000); continue; }
      let card = -1;
      for (let c = 0; c < b.draw().cards.length && b.draw().badges.length === was; c++) { hand(700); b.draw().cards[c].pick(); card = c; pass(b, 500); }
      const v = b.draw();
      if (v.badges.length <= was) break;
      check(where + ': each number is on its place', v.badges.every((x, i) => x.n === String(i + 1) && Math.abs(px(x.x) + 8 - px(v.slots[i].x)) < 1), v.badges.map((x) => [x.n, x.x]));
      const c = v.cards[card], to = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(c.fly) || [];
      check(where + ': the card tapped goes to place ' + (was + 1), Math.abs(px(c.x) + px(to[1]) - px(v.slots[was].x)) < 1 && Math.abs(px(c.y) + px(to[2])) < 1, [c.x, c.y, c.fly, v.slots[was].x]);
    }
    const P = b.c.made, x = (i) => (SCENES[P.pages[i].scene] || SCENES.forest).tap.left;
    if (!P.recipe && !P.tale) P.pages.forEach((p, i) => { if (i && x(i) !== x(i - 1)) check(where + ', page ' + (i + 1) + ': he looks the way he walks', P.flips[i] === x(i) < x(i - 1), P.flips); });
    b.close();
  }));
});
/* the tales: who tells each is said at its end; and in the one of the sky, where he walks, he looks the way he walks */
part('story', () => {
  ['story', 'tale'].forEach((game) => on(game).forEach(([s, t]) => {
    const where = s.id + ' ' + t, b = open('Story', s, t, { game, salt: 'shown' });
    let v = b.draw(), walks = 0;
    check(where + ': who tells it', !!v.credit, v.credit);
    for (let k = 0; k < 14 && !v.finished; k++) {
      const was = px(v.tap.left), p = b.c.state.p;
      pass(b, 1500); hand(700); v.forward(E); v = b.draw();
      const dx = px(v.tap.left) - was;
      if (b.c.state.p !== p && v.tap.pose === 'walk' && dx) { walks++; check(where + ', page ' + (p + 2) + ': he looks the way he walks', v.tap.flip === (dx < 0 ? 'true' : 'false'), [dx, v.tap.flip]); }
    }
    check(where + ': he walked', walks > 0 || game === 'tale');
    b.close();
  }));
});
/* the talk: who says each line that is not the child's */
part('say', () => {
  const SAYS = { "mbo'ehára": 'La maestra dice:', 'irũ': 'Tu amiga dice:' };
  let lines = 0;
  on('say').forEach(([s, t]) => {
    const b = open('Say', s, t, { game: 'say' }), of = (s.data.say || []).filter((l) => SAYS[l.who]);
    let v = b.draw();
    for (let k = 0; k < 14 && !v.finished; k++) {
      const text = JSON.stringify(v), l = of.find((x) => text.indexOf(JSON.stringify(C.norm(x.gn)).slice(1, -1)) >= 0), now = /(La maestra|Tu amiga) dice:/.exec(text);
      if (l && now) { lines++; check(s.id + ', «' + l.gn + '»: who says it', now[0] === SAYS[l.who], now[0]); }
      pass(b, 6000); hand(600); if (v.next) v.next(E); v = b.draw();
    }
    b.close();
  });
  check('there were lines of the teacher and of the friend', lines > 5, lines);
  /* …and after the child has spoken, «Iporãite!» (or, where the line hid a word of its own, the line with it) */
  {
    const good = 'u:' + C.fold(C.VOICE.good);
    let spoke = 0;
    on('say').forEach(([s, t]) => {
      const b = open('Say', s, t, { game: 'say' });
      let v = b.draw();
      for (let k = 0, did = 0; k < 12 && !v.finished && !did; k++) {
        v = pass(b, 6000);
        const mic = v.mic && (v.mic.tap || v.mic.go || v.mic.start);
        hand(700);
        if (mic) mic(E);
        if (b.c.state.step === 'listening') { K.hush(); pass(b, 9000); did = 1; spoke++; check(s.id + ' ' + t + ': after the child has spoken he says «' + C.VOICE.good + '»', said.indexOf(good) >= 0 || !!b.c.state.reveal && /^w:/.test(said[0]), said.slice()); } else if (v.next) v.next(E);
        v = b.draw();
      }
      b.close();
    });
    check('the child spoke on most nights', spoke > on('say').length / 2, spoke);
  }
});
/* the map: a window keeps the picture of its own answer */
part('map', () => {
  on('wh').forEach(([s, t]) => {
    const b = open('Map', s, t, { game: 'wh', salt: 'shown' }), tales = C.talesOf(s);
    for (let k = 0; k < 400 && !b.draw().finished; k++) {
      const st = b.c.state, v = b.draw(), asks = C.kindsOf(tales[st.t]).map((x) => tales[st.t].asks.find((a) => a.wh === x));
      v.windows.forEach((w, i) => { if (i < st.q && asks[i]) check(s.id + ' ' + t + ': window ' + (i + 1) + ' keeps its answer while question ' + (st.q + 1) + ' is asked', JSON.stringify(w.pic) === JSON.stringify(asks[i].right.pic), asks[i].right.gn); });
      if (st.right) { pass(b, 1000); continue; }
      hand(700); v.options.find((x) => x.gn === asks[st.q].right.gn).pick();
    }
    b.close();
  });
});
/* a tale made up: it is drawn at the hour, and in the place, that were chosen, whichever they are */
part('make', () => {
  on('make').forEach(([s, t]) => [0, 1, 2].forEach((c) => {
    const b = open('Make', s, t, { game: 'make', salt: 'shown' }), chose = [];
    for (let k = 0; k < 4; k++) { const v = b.draw(), o = v.options[c % v.options.length]; chose.push(o); hand(700); o.pick(); pass(b, 6000); }
    const stage = b.draw().stage, bare = (x) => C.fold(x).normalize('NFD').replace(/\u0301/g, ''), has = (w) => chose.some((o) => bare(o.gn).indexOf(bare(w)) >= 0);
    check(s.id + ' ' + t + ': the tale is drawn where and when the child put it', has(stage.when) && has(stage.at), [stage.when, stage.at, chose.map((o) => o.gn)]);
    b.close();
  }));
});
/* the house: a television that is on is drawn on; and of a thing that is as asked already, the line says how it is */
part('house', () => {
  on('house').forEach(([s, t]) => {
    const where = s.id + ' ' + t, b = open('House', s, t, { game: 'house', salt: 'shown' });
    let so = 0;
    for (let k = 0; k < 30 && !b.draw().finished; k++) {
      b.draw().rooms.forEach((m) => check(where + ': a television is drawn as it is', !!m.tv.face === /prendido(, brilla)?$/.test(m.tv.aria), [m.tv.aria, m.tv.face]));
      for (let i = 0; i < 4 && !b.c.state.right; i++) {
        const m = b.draw().rooms.flatMap((x) => [x.lamp, x.tv])[i];
        hand(900); m.pick(E);
        const l = / ya está (prendid|apagad)/.exec(b.draw().say.es);
        if (l && !b.c.state.right) { so++; check(where + ': what is so already is told as it is', l[1] === (/(prendid|apagad)[ao](, brilla)?$/.exec(m.aria) || [])[1], [b.draw().say.es, m.aria]); }
      }
      pass(b, 9000);
    }
    check(where + ': something was so already', so > 0);
    b.close();
  });
});

/* ---------- the other screens ---------- */
const board = (name, app, act) => new (load(name))({ app, act: Object.assign({ go() {} }, act) });
const labels = C.grades().filter((g) => g.ready).map((g) => g.label);
part('welcome', () => {
  K.hush();
  const w = board('Welcome', C.fresh());
  check('the first screen: how far the app goes', w.renderVals().written === 'Por ahora, de ' + labels[0] + ' a ' + labels[labels.length - 1] + '.', w.renderVals().written);
  w.renderVals().main(E);
  check("the first tap wakes Mborevi'i, who says hello", said.join() === 'u:' + C.fold(C.VOICE.hello), said.slice());
});
/* the grades: those that can be played on paper, the others on the night and «en preparación» */
part('grade', () => {
  const v = board('Grade', C.fresh()).renderVals(), items = v.groups.flatMap((g) => g.items);
  items.forEach((it, i) => {
    const g = C.grades()[i];
    check(g.label + ': whether it can be played', it.code === g.code && g.ready === !/en preparación/.test(it.aria) && g.ready === (it.bg === '#FFF7EC') && g.ready === /solid/.test(it.border), [it.aria, it.bg, it.border]);
  });
  check('the grades were looked at', items.length === 10, items.length);
});
/* the grade before the path: the units whose star is lit already */
part('ready', () => {
  C.ORDER().filter((g) => C.writtenUnits(g).now.length).forEach((g) => {
    /* (two lit, or one, in a grade whose first unit alone is written) */
    const all = C.sessions(g), big = all.filter((s) => s.kind === 'check' && s.ready).slice(0, 2), st = C.sample(g, 'L2', all.indexOf(big[big.length - 1]) + 1);
    st.home = g; st.checks = {}; big.forEach((s) => { st.checks[s.id] = { stars: 2 }; });
    const lit = C.progress(C.view(st), g).lit, units = board('Ready', C.view(st)).renderVals().units;
    check(g + ': the units lit have the star\'s own yellow', lit === big.length && units.every((u, i) => (u.dot === '#FFD34E') === i < lit), [lit, units.map((u) => u.dot)]);
  });
});
/* the path: each star has its night's number; he walks the way he looks; and the grown-ups' button opens once it has
   been held, not before */
part('main', () => {
  C.ORDER().filter((g) => C.writtenUnits(g).now.length).forEach((g) => {
    const stops = board('Main', C.view(Object.assign(C.sample(g, 'L2', 1), { home: g }))).renderVals().stops.filter((x) => x.hasNum);
    check(g + ": the numbers on the path are the nights'", stops.length > 0 && stops.every((x) => new RegExp('^Noche ' + x.num + ' de la unidad').test(x.aria)), stops.map((x) => [x.num, x.aria]));
  });
  const went = [], st = Object.assign(C.sample('g1', 'L2', 5), { home: 'g1', screen: 'Main', walk: { from: 'g1u02n1', to: 'g1u02n2', at: 7 } });
  const m = board('Main', C.view(st), { go: (to) => went.push(to), walked() {} }), at = () => px(/translate\((-?[\d.]+)px/.exec(m.renderVals().tap.t)[1]);
  m.renderVals(); m.walk();
  let was = at(), steps = 0;
  for (let k = 0; k < 60; k++) {
    run(100);
    const x = at(), v = m.renderVals();
    if (v.tap.pose === 'walk' && Math.abs(x - was) > 3) { steps++; check('on the path he looks the way he walks', v.tap.flip === (x < was), [was, x, v.tap.flip]); }
    was = x;
  }
  check('he walked along the path', steps > 0, steps);
  const p = Object.assign({ button: 0, isPrimary: true, pointerId: 1, pointerType: 'touch', currentTarget: { setPointerCapture() {} } }, E), gate = () => m.renderVals().gate;
  gate().down(p); run(1200); gate().up(p);
  check("the grown-ups' button, let go after 1.2 s, opens nothing", !went.length && gate().label !== 'Soltá para abrir', went);
  run(3000); gate().down(p); run(1600);
  check('held for 1.6 s it says to let go', gate().label === 'Soltá para abrir', gate().label);
  gate().up(p);
  check('and opens their screen', went.join() === 'Grownups', went);
});
/* the sky: «tu grado» is the child's own; the one picked is the one that opens, and its units open in it */
part('sky', () => {
  const G = C.grades().map((g) => g.code), Sky = load('Sky');
  ['pre', 'g2'].forEach((home) => [1, 3].forEach((to) => {
    const st = C.sample('g1', 'L2', 5), did = [];
    st.home = home; st.screen = 'Sky';
    G.slice(0, 4).forEach((g) => C.sessions(g).filter((s) => s.kind === 'check').slice(0, 2).forEach((s) => { st.checks[s.id] = { stars: 2 }; }));
    const b = new Sky({ app: C.view(st), act: { go() {}, grade: (c) => did.push('grade ' + c), view: (u, g) => did.push('view ' + u + ' ' + g) } });
    let v = b.renderVals();
    check('the sky, home ' + home + ': «tu grado»', v.stops.every((x, i) => x.mine === (G[i] === home)), v.stops.map((x) => x.mine));
    v.stops[to].pick(); v = b.renderVals();
    if (check('the sky: ' + G[to] + ' has units to play again', !!v.sheet.units[0])) { v.sheet.units[0].open(); check('its first unit opens in it', did.pop() === 'view 1 ' + G[to], did); }
    did.length = 0; v.sel.go(E);
    for (let k = 0; k < 40; k++) { run(200); b.renderVals(); }
    check('the sky: the grade picked is the one that opens', did.join() === 'grade ' + G[to], [G[to], did]);
  }));
});
/* a big star lights: those lit before are there, it flies to its own place, and he cheers */
part('shine', () => {
  C.ORDER().filter((g) => C.writtenUnits(g).now.length).forEach((g) => C.sessions(g).filter((s) => s.kind === 'check' && s.ready).forEach((s, i) => {
    const st = Object.assign(C.sample(g, 'L2', C.sessions(g).findIndex((x) => x.id === s.id)), { home: g, screen: 'Shine', earned: s.id, cur: s.id });
    st.checks = Object.assign({}, st.checks, { [s.id]: { stars: 3 } });
    const sky = C.meta(g).sky, place = C.sky(sky).stars[i], b = board('Shine', C.view(st));
    K.hush();
    const v = b.renderVals();
    if (b.componentDidMount) b.componentDidMount();
    check(g + ', star ' + (i + 1) + ': it lands on its place', Math.abs(px(v.fresh.left) + 20 - place[0] * 3) < 1 && Math.abs(px(v.fresh.top) + 20 - place[1] * 3) < 1, [v.fresh.left, v.fresh.top, place]);
    check(g + ', star ' + (i + 1) + ': before it lands ' + i + ' are lit', v.stars.on === C.figure(sky, i).on);
    run(3000);
    check(g + ', star ' + (i + 1) + ': he cheers', said.indexOf('u:' + C.fold(C.VOICE.joy)) >= 0, said.slice());
    if (b.componentWillUnmount) b.componentWillUnmount();
  }));
});
/* the words of a unit: whose each line of a talk is */
part('words', () => {
  const PART = { mborevi: "Vos, de Mborevi'i", "mbo'ehára": 'Vos, de maestra o maestro', 'irũ': 'Vos, de amiga o amigo' };
  let parts = 0;
  nights.forEach((s) => {
    /* (after a poem that does not say whom it speaks of, that is asked, by the grown-up, and told, by the child) */
    const him = (C.textOf(s) || {}).who, say = (s.data.say || []).concat(him ? [{ gn: him.gn, who: 'mborevi' }, { gn: him.name }] : []), items = board('Words', C.view(C.sample('g1', 'L2', 5))).lists({ grade: s.grade, words: s.unit, done: {} }).groups.flatMap((g) => g.items).filter((x) => String(x.id).indexOf(s.id + ' ') === 0 && /^\d+$/.test(String(x.id).split(' ')[1]));
    items.forEach((it) => {
      const l = say[+String(it.id).split(' ')[1]], his = !!PART[l.who];
      parts++;
      check(s.id + ', «' + l.gn + '»: whose line it is', it.child === !his && (his ? it.role === PART[l.who] : !Object.values(PART).includes(it.role)), [l.who, it.role, it.child]);
    });
  });
  check('there were talks among the words', parts > 20, parts);
  /* a riddle told whole by its button: every line in its order, none cut, none twice; another button, or the way back,
     ends it */
  let told = 0;
  nights.filter((s) => C.riddlesOf(s).length).forEach((s) => {
    const list = C.riddlesOf(s), bare = (keys) => C.fold(keys.join(' ').replace(/w:/g, '')).replace(/[.,;:!?\s]+/g, ' ').trim();
    const page = (o) => open('Words', s, 'L2', Object.assign({ words: s.unit, cur: null, screen: 'Words' }, o)), rows = (v) => v.parts.flatMap((p) => p.items || []);
    const row = (v, i) => rows(v).filter((r) => r.no === String(i + 1))[0];
    list.forEach((r, i) => {
      const b = page(), want = bare(r.lines.map((l) => l.gn));
      row(b.draw(), i).listen();
      told++;
      const lit = rows(b.draw()).filter((x) => x.bg !== '#FFFFFF').map((x) => x.no), v = pass(b, 12000);
      check(s.id + ', riddle ' + (i + 1) + ': its row alone is lit while it is said', lit.join() === String(i + 1), lit);
      check(s.id + ', riddle ' + (i + 1) + ': its button says it whole, once', bare(said) === want, said.slice());
      check(s.id + ', riddle ' + (i + 1) + ': no line cuts another', !cuts.length, cuts.slice());
      check(s.id + ', riddle ' + (i + 1) + ': nothing stays lit after it', rows(v).every((x) => x.bg === '#FFFFFF'));
      b.close();
    });
    const long = list.findIndex((r) => r.lines.length > 2);
    if (!check(s.id + ': a riddle of three lines', long >= 0)) return;
    [['another button', (b) => { const w = rows(b.draw())[0]; w.listen(); return 1; }], ['the way back', (b) => { b.close(); return 0; }]].forEach(([how, go]) => {
      const b = page();
      row(b.draw(), long).listen(); pass(b, 300);
      const n = said.length, more = go(b);
      if (!more) check(s.id + ': …and the line that sounds', K.S.at() < 0, K.S.at());
      run(9000);
      check(s.id + ': ' + how + ' ends a riddle being said', n === 1 && said.length === n + more, said.slice());
      if (more) b.close();
    });
  });
  check('riddles were told', told >= 8, told);
});
/* for grown-ups: the voice's switch, the small stars of each big star, the day the page is of */
part('grownups', () => {
  const big = C.sessions('g1').filter((s) => s.kind === 'check'), many = (d) => (d === 'M0 0' ? 0 : (d.match(/M/g) || []).length);
  [true, false].forEach((voice) => {
    const st = Object.assign(C.sample('g1', 'L2', 20), { home: 'g1', screen: 'Grownups', voice });
    big.slice(0, 3).forEach((s, i) => { st.checks[s.id] = { stars: i + 1 }; });
    const v = board('Grownups', C.view(st)).renderVals();
    check('the voice\'s switch says how it is', v.voice.label === (voice ? 'sí' : 'no') && v.voice.pressed === String(voice), v.voice.label);
    [1, 2, 3].forEach((n) => check('a big star of ' + n + ' shows as many', many(v.units[n - 1].won) === n && many(v.units[n - 1].left) === 3 - n, [many(v.units[n - 1].won), many(v.units[n - 1].left)]));
  });
  window.__tpSite = {}; document.lastModified = '03/09/2026 10:00:00';
  const day = load('Grownups', 'published')();
  delete window.__tpSite; delete document.lastModified;
  check('the day the page was put out', day === '9 de marzo de 2026', day);
});
/* a screen comes in from the right when the child goes deeper and from the left on the way back; it opens at its top;
   and the focus goes to its title */
part('app', () => {
  const App = load('App'), a = Object.create(App.prototype), way = (screen) => a.entrance(Object.assign(C.sample('g1', 'L2', 5), { screen }));
  way('Main'); way('Tonight');
  check('into a game: forward', /^tp-enter-fwd/.test(way('Pick')), a.enterAnim);
  check('out of it: back', /^tp-enter-back/.test(way('Tonight')), a.enterAnim);
  const did = [], title = { hasAttribute: () => true, focus: () => did.push('focus') }, b = Object.create(App.prototype);
  const was = [document.activeElement, window.scrollTo, window.__tpSite];
  document.activeElement = null; window.scrollTo = (x, y) => did.push('top ' + x + ' ' + y); window.__tpSite = {};
  Object.assign(b, { state: { screen: 'Main' }, shown: 'Ready', screenEl: { querySelector: () => title, contains: () => false }, tell() {}, keep() {}, sync() {} });
  b.componentDidUpdate();
  [document.activeElement, window.scrollTo, window.__tpSite] = was;
  if (was[2] === undefined) delete window.__tpSite;
  check('a new screen opens at its top, with the focus on its title', did.join() === 'top 0 0,focus', did);
  /* a voice that fails with a game open: what he says is written from then on, and the page is told the screen again, so
     that it asks how much room that one needs now */
  const told = [], site = window.__tpSite, had = [window.addEventListener, window.removeEventListener], c = new App({});
  window.addEventListener = window.removeEventListener = () => {};
  window.__tpSite = { key: 'x', shows: (name) => told.push(name) };
  c.setState = (x, then) => { c.state = Object.assign({}, c.state, typeof x === 'function' ? x(c.state) : x); if (then) then(); };
  c.componentDidMount();
  c.state.screen = 'YesNo'; told.length = 0;
  K.tell('tplost');
  check('a voice file that fails: the page is told of the screen again', told.join() === 'YesNo', told);
  c.componentWillUnmount(); told.length = 0;
  K.tell('tplost');
  check('…and no more once the app is gone', !told.length, told);
  [window.addEventListener, window.removeEventListener] = had;
  if (site === undefined) delete window.__tpSite; else window.__tpSite = site;
});

/* ---------- the lessons ---------- */
part('lessons', () => {
  const page = JSON.parse(fs.readFileSync('voces/clips.json', 'utf8')), clip = {};
  page.filter((x) => x.status !== 'alt').forEach((x) => { clip[x.key] = x; });
  /* a word's Spanish, here and on the listening page (there with a note after « · » now and then): a slip in one of
     them would teach another word. Those that are two words, or are said in two ways, on purpose: */
  const TWO = { po: 'cinco | mano', "mba'éichapa": '¿Cómo estás? | ¡Hola! ¿Cómo estás?', tesa: 'Ojos | ojo', pyhare: 'la noche | noche', 'akaru pyhare': 'Ceno a la noche. | Ceno', ipepo: 'tiene alas | su ala', 'mávapa': '¿Quién es? | ¿Quién?' };
  {
    const plain = (t) => String(t || '').split(' · ')[0].split(/[;(,]/)[0].replace(/[.!?¡¿…]/g, '').trim().toLowerCase(), odd = {};
    let words = 0;
    nights.forEach((s) => [].concat(s.data.words || [], s.data.steps || [], s.data.sentences || [], s.data.day || [], s.data.more || [], s.data.say || []).forEach((w) => {
      const k = C.fold(w.gn || ''), c = clip['w:' + k];
      if (!w.es || !c) return;
      words++;
      if (plain(w.es) === plain(c.es)) return;
      odd[k] = 1;
      check(s.id + ', «' + w.gn + '»: its Spanish is that of the listening page', TWO[k] === w.es + ' | ' + String(c.es).split(' · ')[0].split('; ')[0], w.es + ' | ' + c.es);
    }));
    check('the words were compared', words > 300, words);
    check('those with two are still so', Object.keys(TWO).every((k) => odd[k]), Object.keys(TWO).filter((k) => !odd[k]));
  }
  /* a piece of a word is one syllable: its vowels stand together */
  {
    const vowel = /[aeiouy]/, bare = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let cut = 0;
    nights.forEach((s) => (s.data.words || []).concat(s.data.more || []).forEach((w) => {
      if (!w.syl || /\s/.test(w.gn)) return;
      cut++;
      check(s.id + ', «' + w.gn + '»: cut in syllables', w.syl.every((x) => vowel.test(bare(x)) && !/[aeiouy][^aeiouy]+[aeiouy]/.test(bare(x))), w.syl);
    }));
    check('words were cut', cut > 100, cut);
  }
  /* a page of the sky story is what its clip says (the clip is known by the page's number, not by its words) */
  Object.keys(window.__tpStories).forEach((id) => window.__tpStories[id].pages.forEach((p, i) => {
    const c = clip['s:' + id + ':' + (i + 1)];
    if (c) check('«' + id + '», page ' + (i + 1) + ': its clip says it', C.fold(c.text) === C.fold(p.gn), [p.gn, c.text]);
  }));
  /* a word counts as learnt once its night is done, not after the first game of it */
  {
    const s = nights.find((x) => x.grade === 'g1'), st = Object.assign(C.sample('g1', 'L2', 0), { done: {} }), games = K.games(s, 'L2');
    st.done[s.id] = { [games[0]]: 1 };
    check('one game played: no word is learnt yet', !C.learned(st, 'g1').length, C.learned(st, 'g1'));
    games.forEach((k) => { st.done[s.id][k] = 1; });
    check('the night done: its words are', C.learned(st, 'g1').length === s.data.words.length, C.learned(st, 'g1'));
  }
});
/* the player: every voice file there is, in its list; and right sounds high and rising, wrong low */
part('sound', () => {
  const player = fs.readFileSync('project/tp-sound.js', 'utf8'), list = JSON.parse(/__tpSoundFiles \|\| (\[[^\]]*\])/.exec(player)[1]).sort();
  const there = fs.readdirSync('project').filter((f) => /^tp-sound-\w+\.js$/.test(f)).sort();
  check('every voice file is in the player\'s list', list.join() === there.join(), [list, there]);
  const tones = (name) => JSON.parse('[' + new RegExp('\\b' + name + ': \\[(.*)\\],?$', 'm').exec(player)[1].replace(/'/g, '"') + ']').map((x) => x[0]);
  const right = tones('right'), wrong = tones('wrong');
  check('right rises, and wrong is far below it', right[right.length - 1] > right[0] && Math.max(...wrong) < right[0] / 2, [right, wrong]);
});

console.log(looked + ' things looked at on ' + nights.length + ' nights');
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'no problems');
process.exitCode = problems.length ? 1 : 0;

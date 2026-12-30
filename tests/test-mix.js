process.chdir(require('path').join(__dirname, '..')); // paths below are from the repository root
/* Two versions of the site mixed on a phone. The service worker (sw.js) answers a request the line drops with the copy
   it kept of that one file, so the first visit after a deploy can run one file of the version before beside the others
   of this one. This plays the app's screens as the App board draws them (each board's logic given the app and its
   handlers, drawn, mounted, its timers run) with such mixes, and fails on any screen that throws:
   - main's engine (ed00032's project/tp-course.js) beside this version's boards and lessons: every board draws as
     main's did, asking the engine for what it may lack; and 2.º grado's unit 6 and 3.º grado's unit 1, whose games and
     texts that engine cannot play, show as being written («Noches en preparación» after 2.º grado's unit 5, its title
     and Spanish as they are), as they did on main;
   - the same with the lessons run before main's engine (no engine to ask yet, so both units stay written): the boards'
     own checks alone, Meet on a unit 6 night among them, and Tonight leaves out a game the engine does not know;
   - this version's engine beside main's lessons (ed00032's project/tp-grades.js): both being written, as on main;
   - this version beside main's pictures (ed00032's project/tp-pics.js): a word drawn since then with a picture of its
     own has the one it had, and a unit with a word that has none shows as being written (tpCourse.fitPics), so that no
     night deals a card with nothing on it;
   - main's engine and pictures together beside this version's boards and lessons: the two biggest files, the last to
     come on a slow line. A word drawn since then has the picture it had (window.__tpHad, tp-grades.js) here too, and
     its unit can be played;
   - the same five with the version just before 3.º grado (4a58ba0: BEFORE), which plays unit 6; with the one just
     before 3.º grado's unit 2 (25adc67: TOLD), which plays its unit 1 and shows unit 2, whose nights have tales, as
     being written; with the one just before its units 3 and 4 (0533a50: SPELT), which plays the first two and shows
     those, whose nights have jars and a day, as being written; with the one just before its unit 5 (c5c5b29: SAID),
     which plays the first four and shows that one, whose nights have the rhea in the sky, as being written; and with the
     one just before its unit 6 (7dfc407: LAST), which plays the first five and shows that one, whose nights have
     riddles, as being written: the mixes a phone meets on the day each is put on the site;
   - this version as it is.
   And an App board of another version beside this engine and these lessons, every night played through: each game
   opens on a screen that App has (the one before 3.º grado has no House, the one before its unit 2 no Map and no Make,
   the one before its unit 3 no Jars and no Day, the one before its unit 5 no Stars and no Why, the one before its unit 6
   no Who, no Riddle, no Mine and no Verse; the App tells its screens, tpCourse.screens), and its star is kept under its own name, whatever its screen calls it (Pick in the House's place, or a board of the
   version before, which knows only the game it had then), so that the night has its own three games again next time.
   And the record of a child of Preescolar, whose family was not asked for the language of home, read by the engine of
   each of those versions but the last three, which asked for it from the start: it opens on its first screen, and
   neither that nor going through the start again there loses a night; here the record opens on the path, before and
   after.
   Every step that can be played in Preescolar and 1.º to 3.º grado, on every track: the path (Main) on it; on a night,
   tonight's list (Tonight) and each of its games' screens (Meet, Pick, Say…); on a big star, the big star (Check) and
   the star it lights (Shine); each grade played through, and as far as it is written: the path, the sky, Shine, the
   grown-ups' screen and their words. Each mix runs in a process of its own (a fresh window). The older files come from
   git; without the history (a copy of the files alone) those mixes are skipped.
   Main's engine lacks every name this version's engine added, and so opens none of the modes they bring: some of the
   boards' checks for those names are never reached beside it (Check's and Pick's hear() without listenSeq, Pick's
   rhyme game without rhymeRounds, the lessons' unit with a text where the engine has no textOf). So each name the
   boards feature-detect also gets an engine of its own: this version's, with that one name deleted (SYNTH), in a
   process of its own, and the boards drawn in the modes that reach that check, played through where the check sits
   further in (the big star's questions, the rhyme game's rounds), with what each check falls back to checked against
   this version's whole engine in the same window. Every other name main's engine lacks that a board reads is read
   only where one of those opened the way (BEHIND), or by the lessons alone, to tell apart the engines before this one,
   each of them tried here itself (TELLS); with the history, a name a board reads that is none of these fails. */
const fs = require('fs');
const vm = require('vm');
const { execFileSync, spawn } = require('child_process');
const MAIN = 'ed00032';
const BEFORE = '4a58ba0';
const TOLD = '25adc67';
const SPELT = '0533a50';
const SAID = 'c5c5b29';
const LAST = '7dfc407';
const THIS = [['tp-sound.js'], ['tp-course.js'], ['tp-grades.js'], ['tp-pics.js'], ['tp-sky.js']];
/* unit6, g3, tales, jars, day, legends, riddles: 2.º grado's unit 6 and 3.º grado's units 1 to 6 written (they can be
   played), or shown as being written */
const ALL = { unit6: true, g3: true, tales: true, jars: true, day: true, legends: true, riddles: true };
const MIXES = { this: Object.assign({ what: 'this version', files: THIS }, ALL) };
const VERSIONS = [[MAIN, "main's", 'main', { unit6: false, g3: false, tales: false, jars: false, day: false, legends: false }],
  [BEFORE, "the version's before 3.º grado", 'before', { g3: false, tales: false, jars: false, day: false, legends: false }],
  [TOLD, "the version's before its unit 2", 'told', { tales: false, jars: false, day: false, legends: false }],
  [SPELT, "the version's before its units 3 and 4", 'spelt', { jars: false, day: false, legends: false }],
  [SAID, "the last but one version's", 'said', { legends: false }], [LAST, "the last version's", 'last', {}]];
VERSIONS.forEach(([rev, whose, name, lacks]) => {
  const old = Object.assign({}, ALL, lacks, { riddles: false });
  MIXES[name + '-engine'] = Object.assign({ what: whose + ' engine (' + rev + ') beside these boards and lessons', files: [['tp-sound.js'], ['tp-course.js', rev], ['tp-grades.js'], ['tp-pics.js'], ['tp-sky.js']] }, old);
  MIXES[name + '-lessons-first'] = Object.assign({ what: whose + ' engine (' + rev + '), the lessons run before it', files: [['tp-sound.js'], ['tp-grades.js'], ['tp-course.js', rev], ['tp-pics.js'], ['tp-sky.js']] }, ALL);
  MIXES[name + '-pictures'] = Object.assign({ what: 'this version beside ' + whose + ' pictures (' + rev + ')', files: [['tp-sound.js'], ['tp-course.js'], ['tp-grades.js'], ['tp-pics.js', rev], ['tp-sky.js']] }, old);
  MIXES[name + '-engine-pictures'] = Object.assign({ what: whose + ' engine and pictures (' + rev + ') beside these boards and lessons', files: [['tp-sound.js'], ['tp-course.js', rev], ['tp-grades.js'], ['tp-pics.js', rev], ['tp-sky.js']] }, old);
  MIXES[name + '-lessons'] = Object.assign({ what: 'this engine beside ' + whose + ' lessons (' + rev + ')', files: [['tp-sound.js'], ['tp-course.js'], ['tp-grades.js', rev], ['tp-pics.js'], ['tp-sky.js']] }, old);
});
/* The names the boards (and the lessons) feature-detect, each deleted from this version's engine in turn: where each
   check is, the modes that reach it (probe: h holds the helpers below), and what it falls back to. walk: every step
   is drawn as for the mixes above (where every board reaches the name only behind its own check); first: the lessons
   run before the engine (no engine to ask yet). Some of these names are read in more places, each only where another
   name opened the way, as for the names in BEHIND: listenSeq by Meet's text card and the speaking game's tongue
   twister and song (textOf); TEXT_UI by the big star's rhyme (rhymeQuestion), the rhyme game (rhymeRounds), the
   tongue twister and the song (textOf); textParts by Meet's poem card, the tongue twister and the song (textOf). */
/* the games that an engine before this one does not know, and the units whose nights play each (by their marks in ALL) */
const GAMES_NEW = {
  rhyme: ['unit6'], twister: ['unit6'], song: ['unit6'],
  use: ['g3'], house: ['g3'], steps: ['g3', 'day'], sentence: ['g3', 'day', 'riddles'],
  tale: ['tales', 'legends'], wh: ['tales', 'legends'], make: ['tales'],
  jars: ['jars'], day: ['day'], why: ['legends'], stars: ['legends'],
  who: ['riddles'], riddle: ['riddles'], mine: ['riddles'], verse: ['riddles']
};
const UNIT = { unit6: "2.º grado's unit 6", g3: "3.º grado's unit 1", tales: "3.º grado's unit 2", jars: "3.º grado's unit 3", day: "3.º grado's unit 4", legends: "3.º grado's unit 5", riddles: "3.º grado's unit 6" };
const SYNTH = [
  { drop: 'sampleOf', does: 'each board on its own (Check, Meet, Pick, Say, Shine) draws its own sample, as when no step is asked',
    probe: (h) => ['Check', 'Meet', 'Pick', 'Say', 'Shine'].forEach((b) => {
      const got = h.draw(b, {}, 'on its own', { own: true });
      const want = h.whole(() => h.draw(b, {}, 'on its own (the whole engine)', { own: true }));
      if (got && want && h.snap(got.v) !== h.snap(want.v)) h.fail(b + ' on its own does not draw its own sample');
    }) },
  { drop: 'listenSeq', does: "the big star's rhyme and lines and the rhyme game play nothing (hear() returns), and go on to their end",
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => [['Check', 'g2u06c'], ['Pick', 'g2u06n1', 'rhyme']].forEach(([b, id, game]) => {
      const c = h.play(b, h.step('g2', t, id, { game: game || null, voice: true }), id + ' ' + t);
      if (!c) return;
      if (!c.heard) h.fail(b + ' at ' + id + ' ' + t + ' never calls hear(): its check is not reached');
      if (!c.state.finished) h.fail(b + ' at ' + id + ' ' + t + ' does not reach its end card');
    })) },
  { drop: 'textOf', walk: true, unit6: false, riddles: false, does: "the lessons write 2.º grado's unit 6 and 3.º grado's, whose nights have texts, as being written" },
  /* a game main's engine does not know (tpCourse.GAMES[k]): the lessons write a unit whose nights play it as being
     written (Tonight leaves such a game out when the lessons ran first: the mix with main's engine above) */
  ...Object.keys(GAMES_NEW).map((k) => GAMES_NEW[k].reduce((x, unit) => { x[unit] = false; return x; },
    { drop: 'GAMES.' + k, does: 'the lessons write ' + GAMES_NEW[k].map((unit) => UNIT[unit]).join(' and ') + ', whose nights play it, as being written' })),
  { drop: 'textOf', first: true, walk: true, does: "the big star asks words, the first game has no text card, the speaking game plays its say game",
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const ch = h.draw('Check', h.step('g2', t, 'g2u06c'), 'g2u06c ' + t);
      if (ch && ch.c.qList.some((q) => q.kind)) h.fail('the big star at g2u06c ' + t + ' asks about the texts');
      ['g2u06n1', 'g2u06n2', 'g2u06n3'].forEach((id) => {
        const m = h.draw('Meet', h.step('g2', t, id, { game: 'meet' }), id + ' ' + t + ' after its words', { state: { i: 99 } });
        if (m && (m.v.textCard || !m.v.wordCard)) h.fail('Meet at ' + id + ' ' + t + ' shows a text card');
        h.C.gamesFor(h.C.sessions('g2')[h.at('g2', id)], t).filter((k) => k === 'twister' || k === 'song').forEach((k) => {
          const s = h.draw('Say', h.step('g2', t, id, { game: k }), id + ' ' + t + ' ' + k);
          if (s && s.v.mode !== 'say') h.fail('the speaking game at ' + id + ' ' + t + ' plays its ' + s.v.mode);
        });
      });
    }) },
  ...['rhymeQuestion', 'lineQuestion'].map((drop) => ({ drop, does: 'every big star asks words, as beside an engine that knows no texts',
    probe: (h) => h.steps((s, st, where) => {
      if (s.kind !== 'check') return;
      const ch = h.draw('Check', st, where);
      if (ch && ch.c.qList.some((q) => q.kind && q.kind !== 'letter')) h.fail('the big star at ' + where + ' asks about the texts');
    }) })),
  { drop: 'letterQuestion', does: 'every big star asks about words, and none about a letter',
    probe: (h) => {
      let n = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'check') return;
        const letters = (d) => d.c.qList.filter((q) => q.kind === 'letter').length, d = h.draw('Check', st, where), w = h.whole(() => h.draw('Check', st, where + ' (the whole engine)'));
        if (d && (letters(d) || d.v.dots.length !== (w ? w.v.dots.length : 0))) h.fail('the big star at ' + where + ' asks ' + letters(d) + ' letters, ' + d.v.dots.length + ' questions');
        if (w) n += letters(w);
      });
      if (n < 12) h.fail('only ' + n + ' letters are asked beside the whole engine: the check is not reached');
    } },
  { drop: 'twice', does: 'the picking and the catching game ask each word once, in the order dealt',
    probe: (h) => {
      let more = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'night') return;
        h.C.gamesFor(s, st.track).filter((k) => /^(pick|read|catch)$/.test(k)).forEach((k) => {
          const at = where + ' ' + k, step = Object.assign({}, st, { game: k }), b = k === 'catch' ? 'Catch' : 'Pick';
          const d = h.draw(b, step, at), w = h.whole(() => h.draw(b, step, at + ' (the whole engine)'));
          if (!d || !w) return;
          const words = d.c.plan ? d.c.plan(d.c.view()).rounds.map((r) => r.target.gn) : d.c.wordsList.map((x) => x.gn);
          /* (the catching game goes on to three with a word again, as it did, where a night has two it can ask) */
          const once = new Set(words).size, fills = k === 'catch' && once < 3 && words.length === 3;
          if (words.length !== d.v.dots.length || (once !== words.length && !fills)) h.fail(at + ' asks ' + words.join(', '));
          if (w.v.dots.length > d.v.dots.length) more++;
        });
      });
      if (more < 30) h.fail('only ' + more + ' games ask a word twice beside the whole engine: the check is not reached');
    } },
  { drop: 'nasalKeys', does: 'the missing nasal vowel has the three keys it had: its own, its plain one and another',
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const d = h.draw('Letters', h.step('g1', t, 'g1u02n2', { game: 'letters' }), 'g1u02n2 ' + t + ' letters');
      if (d && (d.v.keys.length !== 3 || new Set(d.v.keys.map((k) => k.t)).size !== 3)) h.fail('g1u02n2 ' + t + ' letters: its keys are ' + d.v.keys.map((k) => k.t).join(', '));
    }) },
  { drop: 'LETTER_ASK', does: "the letter games ask in Spanish, with each night's own question",
    probe: (h) => {
      let n = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'night' || h.C.gamesFor(s, st.track).indexOf('letters') < 0) return;
        const step = Object.assign({}, st, { game: 'letters' }), d = h.draw('Letters', step, where + ' letters'), w = h.whole(() => h.draw('Letters', step, where + ' letters (the whole engine)'));
        if (d && (d.v.ask.lang !== 'es' || !/^¿.+\?$/.test(d.v.ask.text))) h.fail(where + ' letters asks «' + d.v.ask.text + '» (' + d.v.ask.lang + ')');
        if (w && w.v.ask.lang === 'gn') n++;
      });
      if (n < 10) h.fail('only ' + n + ' letter games ask in Guarani beside the whole engine: the check is not reached');
    } },
  { drop: 'nameOf', does: 'the night of orders names its game as every place game is named',
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const st = h.step('g2', t, 'g2u05n1', { game: 'place' }), where = 'g2u05n1 ' + t;
      const title = (d) => d && d.v.titleGn, d = h.draw('Pick', st, where + ' place'), w = h.whole(() => h.draw('Pick', st, where + ' place (the whole engine)'));
      if (title(d) !== h.C.GAMES.place.gn) h.fail(where + ': its game is titled «' + title(d) + '»');
      if (title(w) !== h.C.GAMES.house.gn) h.fail(where + ': beside the whole engine its game is titled «' + title(w) + '»: the check is not reached');
      const n = h.draw('Tonight', h.step('g2', t, 'g2u05n1', { screen: 'Tonight' }), where + ' tonight');
      if (n && !JSON.stringify(n.v).includes(h.C.GAMES.place.gn)) h.fail(where + ': tonight does not name the place game');
    }) },
  { drop: 'TEXT_UI', does: "the first game takes its text card's own words from the board's table (none): every night, its words and its text card",
    probe: (h) => h.steps((s, st, where) => {
      if (s.kind !== 'night') return;
      [0, 99].forEach((i) => {
        const m = h.draw('Meet', Object.assign({}, st, { game: 'meet' }), where + ' meet, card ' + i, { state: { i } });
        if (!m) return;
        if (m.v.text.allGn || m.v.you) h.fail('Meet at ' + where + ' shows a word of TEXT_UI');
        if (i && h.C.textOf(s) && !m.v.textCard) h.fail('Meet at ' + where + ' has no text card');
      });
    }) },
  { drop: 'textParts', does: "the speaking game says each line whole: no word of the poem's lines hidden",
    probe: (h) => {
      h.steps((s, st, where) => {
        if (s.kind !== 'night' || h.C.gamesFor(s, st.track).indexOf('say') < 0) return;
        const d = h.draw('Say', Object.assign({}, st, { game: 'say' }), where + ' say');
        if (d && d.c.linesList.some((l) => l.cloze)) h.fail('the speaking game at ' + where + ' hides a word');
      });
      const ref = h.whole(() => h.draw('Say', h.step('g2', 'L2', 'g2u06n1', { game: 'say' }), 'g2u06n1 L2 say (the whole engine)'));
      if (ref && !ref.c.linesList.some((l) => l.cloze)) h.fail('the whole engine hides no word at g2u06n1: the check is not reached');
    } },
  { drop: 'rhymeRounds', does: 'the rhyme game is the pick game',
    probe: (h) => {
      let n = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'night' || h.C.gamesFor(s, st.track).indexOf('rhyme') < 0) return;
        [true, false].forEach((voice) => {
          n++;
          const got = h.draw('Pick', Object.assign({}, st, { game: 'rhyme', voice }), where + ' rhyme' + (voice ? '' : ' off'));
          const want = h.whole(() => h.draw('Pick', Object.assign({}, st, { game: 'pick', voice }), where + ' pick (the whole engine)'));
          if (got && want && h.snap(got.v) !== h.snap(want.v)) h.fail('the rhyme game at ' + where + (voice ? '' : ' off') + ' is not the pick game');
        });
      });
      if (!n) h.fail('no night plays the rhyme game: the check is not reached');
    } },
  { drop: 'gradeReady', does: 'Shine asks the grades whether the next one can be played: every lit star and every grade played through draw the same',
    probe: (h) => {
      const same = (st, where) => {
        const got = h.draw('Shine', st, where), want = h.whole(() => h.draw('Shine', st, where + ' (the whole engine)'));
        if (got && want && h.snap(got.v) !== h.snap(want.v)) h.fail('Shine at ' + where + ' does not draw as with gradeReady');
      };
      h.steps((s, st, where) => { if (s.kind === 'check') same(Object.assign({}, st, { cur: null, checks: Object.assign({}, st.checks, { [s.id]: RESULT }) }), where + ' lit'); });
      ['L1', 'L2', 'BI'].forEach((t) => ['pre', 'g1', 'g2'].forEach((g) => same(Object.assign(h.C.sample(g, t, h.C.sessions(g).length), { home: g }), g + ' played through ' + t)));
    } },
  /* 3.º grado's unit 1, its instructions: each name its boards ask for */
  { drop: 'usesOf', does: "«Mba'épa reikotevẽ?» is the pick game",
    probe: (h) => h.instead('use', 'Pick', 'pick') },
  { drop: 'stepsOf', does: 'the recipe in order is the story in order',
    probe: (h) => h.instead('steps', 'Order', 'order') },
  { drop: 'sentencesOf', does: 'the sentence game is the building game',
    probe: (h) => h.instead('sentence', 'Build', 'build') },
  { drop: 'housePlan', does: 'the house at night has nothing to ask: its end card, at once',
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const d = h.draw('House', h.step('g3', t, 'g3u01n2', { game: 'house' }), 'g3u01n2 ' + t);
      if (d && !d.v.finished) h.fail('the house at g3u01n2 ' + t + ' asks something without a plan');
    }) },
  { drop: 'endingOf', does: "a thing's task is written whole, its ending not marked",
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const w = h.C.usesOf(h.C.session('g3u01n1'))[0], m = h.draw('Meet', h.step('g3', t, 'g3u01n1', { game: 'meet' }), 'g3u01n1 ' + t);
      if (m && (!m.v.use.on || m.v.use.head !== w.use.full || m.v.use.tail)) h.fail('Meet at g3u01n1 ' + t + ' writes «' + m.v.use.head + '|' + m.v.use.tail + '», not «' + w.use.full + '» whole');
      const p = h.draw('Pick', h.step('g3', t, 'g3u01n1', { game: 'use' }), 'g3u01n1 ' + t + ' answered', { state: { right: 'x' } });
      if (p && (!p.v.taskOn || p.v.task.tail || !h.C.usesOf(h.C.session('g3u01n1')).some((x) => x.use.full === p.v.task.head))) h.fail('Pick at g3u01n1 ' + t + ', answered, writes «' + p.v.task.head + '|' + p.v.task.tail + '»');
    }) },
  { drop: 'asksOf', does: "the big star asks about a text's lines as it did, and in 3.º grado of nothing else but words, where its units have more to ask about",
    probe: (h) => {
      let n = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'check') return;
        const got = h.draw('Check', st, where), want = h.whole(() => h.draw('Check', st, where + ' (the whole engine)'));
        const asks = (d) => d.c.qList.map((q) => (q.kind || 'word') + ' ' + q.gn).join(', '), more = (d) => d.c.qList.some((q) => q.kind && q.kind !== 'letter');
        if (!got || !want) return;
        const has = h.whole(() => h.C.sessions(s.grade).some((x) => x.unit === s.unit && !!h.C.asksOf(x)));
        const text = h.C.sessions(s.grade).some((x) => x.unit === s.unit && !!h.C.textOf(x));
        if (s.grade === 'g3') { if (has) n++; if (more(got) !== text || got.c.qList.some((q) => q.kind && q.kind !== 'letter' && q.kind !== 'line') || more(want) !== has) h.fail('the big star at ' + where + ' asks ' + asks(got) + '; with asksOf, ' + asks(want)); }
        else if (asks(got) !== asks(want)) h.fail('the big star at ' + where + ' asks ' + asks(got) + ', not ' + asks(want));
      });
      if (n < 15) h.fail('of the big stars of 3.º grado, ' + n + ' have more than words to ask about on the three tracks: all its units but the third have');
    } },
  { drop: 'missedOf', does: 'the big star asks as it does when no word was missed',
    probe: (h) => {
      let n = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'check') return;
        const missed = { [s.grade]: h.C.unitWords(s.grade, s.unit).slice(-3).map((w) => h.C.fold(w.gn)) };
        const list = (d) => d.c.qList.map((q) => q.gn).join(', ');
        const got = h.draw('Check', Object.assign({}, st, { missed }), where + ' with words missed');
        const plain = h.whole(() => h.draw('Check', st, where + ' (the whole engine, none missed)')), want = h.whole(() => h.draw('Check', Object.assign({}, st, { missed }), where + ' (the whole engine)'));
        if (got && plain && list(got) !== list(plain)) h.fail('the big star at ' + where + ' asks ' + list(got) + ', not ' + list(plain));
        if (plain && want && list(plain) !== list(want)) n++;
      });
      if (n < 20) h.fail('with missedOf only ' + n + ' big stars ask otherwise: the check is not reached');
    } },
  /* what a screen reader is told of a game, and the help that comes by itself */
  { drop: 'told', does: "a game's status line says what Mborevi'i's line does, or nothing, and the rest of the screen is the same",
    probe: (h) => h.asWhole((v) => Object.assign({}, v, { announce: '', readGn: '' })) },
  { drop: 'idle', does: 'no help comes by itself, and every game is the same', probe: (h) => h.asWhole((v) => v) },
  { drop: 'hasty', does: 'every game is the same, and a tap answers from the first moment of a question on, as before',
    probe: (h) => {
      h.asWhole((v) => v);
      const cards = { pick: 'options', read: 'options', recall: 'options', place: 'options', use: 'options', rhyme: 'options', letters: 'keys', catch: 'stars', yesno: 'answers', house: 'rooms', jars: 'jars', day: 'times', stars: 'stars', why: 'whys', wh: 'options', make: 'options', who: 'options', riddle: 'options', mine: 'options', verse: 'options', check: 'options' };
      const tried = {};
      h.steps((s, st, where) => (s.kind === 'night' ? h.C.gamesFor(s, st.track) : ['check']).forEach((k) => {
        if (!cards[k] || tried[k]) return;
        const d = h.draw(k === 'check' ? 'Check' : h.C.GAMES[k].screen, Object.assign({}, st, { game: k === 'check' ? null : k }), where + ' ' + k);
        if (!d || d.v.finished) return;
        /* (a riddle's pictures lie face down until its first clue: as they are once its timers have run) */
        const was = JSON.stringify(d.c.state), card = (k === 'riddle' ? d.c.renderVals() : d.v)[cards[k]].filter((x) => x.off !== 'true')[0];
        try { (card.pick || card.tap || card.lamp.pick)(); } catch (e) { h.fail(k + ' at ' + where + ' throws as a card is tapped: ' + e.message); }
        tried[k] = 1;
        if (JSON.stringify(d.c.state) === was) h.fail(k + ' at ' + where + ' does not answer a tap');
      }));
      const none = Object.keys(cards).filter((k) => k !== 'recall' && !tried[k]);
      if (none.length) h.fail('no card was tapped in ' + none.join(', ') + ': the check is not reached');
    } },
  { drop: 'firstTry', does: "a game's end card counts the answers right at the first try, a nought too, and the rest is the same",
    probe: (h) => {
      let n = 0;
      h.asWhole((v) => {
        const out = Object.assign({}, v);
        ['scoreLine', 'doneLine', 'resultLine'].forEach((k) => { if (/^(¡Muy bien! )?0 de \d+ a la primera\./.test(out[k] || '')) n++; if (out[k]) out[k] = ''; });
        return out;
      });
      if (n < 100) h.fail('with firstTry only ' + n + ' end cards count a nought: the check is not reached');
    } },
  /* the pairs, and what the grown-ups read of a record */
  { drop: 'holds', does: 'the pairs are dealt without asking whether a word holds another: a deck to play every time',
    probe: (h) => {
      let n = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'night' || h.C.gamesFor(s, st.track).indexOf('pairs') < 0) return;
        const d = h.draw('Pairs', Object.assign({}, st, { game: 'pairs' }), where + ' pairs');
        if (d && d.v.cards.length < 4) h.fail('the pairs at ' + where + ' have ' + d.v.cards.length + ' cards');
        if (d) n++;
      });
      if (!n) h.fail('no night plays the pairs: the check is not reached');
    } },
  { drop: 'newerKept', does: "the grown-ups' screen, the path and the last start screen say nothing of a newer version's record, and the rest is the same",
    probe: (h) => ['pre', 'g1', 'g2', 'g3'].forEach((g) => {
      ['Main', 'Ready'].forEach((name) => {
        const st = Object.assign(h.C.sample(g, 'L2', 2), { screen: name });
        const got = h.draw(name, st, g + ', ' + name), want = h.whole(() => h.draw(name, st, g + ', ' + name + ' (the whole engine)'));
        if (got && (name === 'Main' ? got.v.sign.on : got.v.unkept)) h.fail(name + ' of ' + g + ' says that nothing is kept');
        if (got && want && h.snap(got.v) !== h.snap(want.v)) h.fail(name + ' of ' + g + ' is not the same');
      });
      const st = Object.assign(h.C.sample(g, 'L2', 2), { screen: 'Grownups' });
      const got = h.draw('Grownups', st, g + ", the grown-ups' screen"), want = h.whole(() => h.draw('Grownups', st, g + ", the grown-ups' screen (the whole engine)"));
      if (got && got.v.kept.newer) h.fail("the grown-ups' screen of " + g + ' speaks of a newer record');
      if (got && want && h.snap(got.v) !== h.snap(want.v)) h.fail("the grown-ups' screen of " + g + ' is not the same');
    }) },
  /* the words from before (an engine that has none never opens them) */
  { drop: 'recallWords', does: "the picking game asks the night's own words",
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const st = h.step('g1', t, 'g1u02n3', { game: 'recall' }), where = 'g1u02n3 ' + t + ' recall';
      const d = h.draw('Pick', st, where), w = h.whole(() => h.draw('Pick', st, where + ' (the whole engine)'));
      /* the night's three words, or those of them that have a voice, when it asks by ear: as the whole engine's own */
      const own = h.whole(() => h.draw('Pick', h.step('g1', t, 'g1u02n3', { game: 'pick' }), where + ' (the whole engine, the night\'s picking game)'));
      if (d && own && (d.v.titleGn !== h.C.GAMES.pick.gn || d.v.finished || d.v.dots.length !== own.v.dots.length || d.v.dots.length < 2)) h.fail(where + ' shows «' + d.v.titleGn + '», ' + d.v.dots.length + ' rounds');
      if (!w || w.v.titleGn !== h.C.RECALL.gn) h.fail(where + ' does not open the words from before beside the whole engine: the check is not reached');
    }) },
  { drop: 'recalls', does: "the night's button names the night's first game",
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const st = h.step('g1', t, 'g1u02n3', { screen: 'Tonight' }), where = 'g1u02n3 ' + t + ' tonight';
      const d = h.draw('Tonight', st, where), w = h.whole(() => h.draw('Tonight', st, where + ' (the whole engine)'));
      if (d && d.v.cta.es !== h.C.GAMES.meet.es) h.fail(where + ': the button says «' + d.v.cta.es + '»');
      if (!w || w.v.cta.es !== h.C.RECALL.es) h.fail(where + ': the button does not name the words from before beside the whole engine: the check is not reached');
    }) },
  /* a grade played through, and new nights above the grade a child was sent to */
  { drop: 'repaso', does: 'a grade played through asks none of its words again: its path has one button, which leads to a grade with nights left or to its own nights again, as before',
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const ready = (g) => h.C.sessions(g).map((x) => x.ready).lastIndexOf(true) + 1, grades = ['pre', 'g1', 'g2', 'g3'];
      grades.forEach((g) => {
        if (ready(g) < h.C.sessions(g).length) return;
        const st = Object.assign(h.C.sample(g, t, ready(g)), { home: g });
        grades.forEach((x) => { const w = h.C.sample(x, t, ready(x)); Object.assign(st.done, w.done); Object.assign(st.checks, w.checks); });
        const where = g + ' ' + t + ', every grade played', asks = (d) => !!d && h.snap(d.v).indexOf(h.C.RECALL.gn) >= 0;
        const got = h.draw('Main', st, where), want = h.whole(() => h.draw('Main', st, where + ' (the whole engine)'));
        if (got && (asks(got) || got.v.card.btn !== 'Jaha!')) h.fail('the path at ' + where + ' has the button «' + got.v.card.btn + '»');
        if (!asks(want)) h.fail('the path at ' + where + ' does not ask the words again beside the whole engine: the check is not reached');
        h.draw('Sky', st, where); h.draw('Grownups', st, where);
      });
    }) },
  { drop: 'ahead', does: 'a child sent to a lower grade hears of new nights in their own grade alone, not of those of a grade above it, as before',
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => {
      const own = h.C.sample('g2', t, h.C.sessions('g2').length), st = Object.assign(h.C.sample('g1', t, 4), { home: 'g2', sent: 'g1' });
      Object.assign(st.done, own.done); Object.assign(st.checks, own.checks);
      const where = '1.º grado ' + t + ', sent there from 2.º grado, which is all played', news = (d) => !!d && h.snap(d.v).indexOf('noches nuevas') >= 0;
      if (news(h.draw('Main', st, where))) h.fail('the path at ' + where + ' tells of nights of 3.º grado');
      if (!news(h.whole(() => h.draw('Main', st, where + ' (the whole engine)')))) h.fail('the path at ' + where + ' tells of no new nights beside the whole engine: the check is not reached');
      h.draw('Sky', st, where);
    }) },
  { drop: 'longAgo', does: 'the big star brings back words of earlier units as it did, in a new order at every play',
    probe: (h) => {
      let n = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'check' || s.unit < 2) return;
        const asked = { [s.grade]: {} };
        h.C.unitWords(s.grade, 1).forEach((w) => { asked[s.grade][h.C.fold(w.gn)] = 1; });
        const list = (d) => d.c.qList.map((q) => q.gn).join(', ');
        const got = h.draw('Check', Object.assign({}, st, { asked }), where + ' with words asked');
        const plain = h.whole(() => h.draw('Check', st, where + ' (the whole engine, none asked)')), want = h.whole(() => h.draw('Check', Object.assign({}, st, { asked }), where + ' (the whole engine)'));
        if (got && plain && list(got) !== list(plain)) h.fail('the big star at ' + where + ' asks ' + list(got) + ', not ' + list(plain));
        if (plain && want && list(plain) !== list(want)) n++;
      });
      if (!n) h.fail('no big star asks anything else beside the whole engine: the check is not reached');
    } },
  { drop: 'unpointed', does: "the grown-ups' gate opens only when it is held, as before",
    probe: (h) => {
      const m = h.draw('Main', h.step('g1', 'L2', 'g1u01n2'), 'the path');
      if (!m) return;
      const tap = { detail: 0, type: 'click', preventDefault() {} };
      m.v.gate.click(tap); m.v.gate.click(tap);
      if (m.c.state.again) h.fail("the path's gate answers a click nothing holds");
    } },
  /* several children on one phone */
  { drop: 'PLAYERS', does: "the board that asks who plays has no words for the question, and its cards are the same",
    probe: (h) => {
      const got = h.draw('Players', {}, 'on its own', { own: true }), want = h.whole(() => h.draw('Players', {}, 'on its own (the whole engine)', { own: true }));
      if (!got || !want) return;
      if (got.v.head.title || got.v.head.line) h.fail('Players writes «' + got.v.head.title + '», «' + got.v.head.line + '»');
      if (!want.v.head.title || got.v.kids.length !== 3) h.fail('Players on its own has ' + got.v.kids.length + ' children: the check is not reached');
      if (h.snap(got.v.kids) !== h.snap(want.v.kids)) h.fail('the cards of Players are not the same');
    } },
  { drop: 'hears', does: "what another copy of the app keeps is added when it is under the page's own key, as before",
    probe: (h) => {
      /* the App as on the site: what it does with each key another copy may write */
      const asked = (key) => {
        let on = null, n = 0;
        const add = window.addEventListener, had = h.C.withKept;
        window.__tpSite = { key: 'kept', shows() {}, build: () => 'one' };
        window.addEventListener = (name, fn) => { if (name === 'storage') on = fn; };
        h.C.withKept = () => { n++; return null; };
        try { const app = new (board('App'))({}); app.componentDidMount(); on({ key }); } catch (e) { h.fail('App throws: ' + e.message); }
        h.C.withKept = had;
        window.addEventListener = add;
        delete window.__tpSite;
        return n;
      };
      const say = (f) => ['kept', 'kept-2', 'kept-players', 'kept-aside', 'other'].filter((k) => f(() => asked(k)));
      const got = say((f) => f()), want = say((f) => h.whole(f));
      if (got.join() !== 'kept') h.fail('the App adds what is kept under ' + got.join(', '));
      if (want.join() !== 'kept,kept-2,kept-players') h.fail('with hears the App adds what is kept under ' + want.join(', '));
    } },
  /* a grade's voice file that failed (the sound engine beside it says so) */
  { drop: 'lost', does: 'a voice file that failed is not told from one that is there: every game and list as with no failure',
    probe: (h) => {
      const S = window.tpSound, was = S.lost, other = new Set(), index = window.__tpVoiced;
      /* (every word and page with a voice, so that no speaker is crossed out for want of one) */
      window.__tpVoiced = new Proxy({}, { get: () => 1, has: () => true });
      const as = (failed, fn) => { S.lost = () => failed; try { return fn(); } finally { S.lost = was; } };
      const each = (b, st, where) => {
        const go = () => h.draw(b, st, where);
        const got = as(true, go), want = as(false, () => h.whole(go)), knows = as(true, () => h.whole(go));
        if (got && want && h.snap(got.v) !== h.snap(want.v)) h.fail(b + ' at ' + where + ' is not as with no failure');
        if (knows && want && h.snap(knows.v) !== h.snap(want.v)) other.add(b);
      };
      h.steps((s, st, where) => {
        (s.kind === 'night' ? h.C.gamesFor(s, st.track) : ['check']).forEach((k) => each(k === 'check' ? 'Check' : h.C.GAMES[k].screen, Object.assign({}, st, { game: k === 'check' ? null : k }), where + ' ' + k));
        if (s.kind === 'night' && st.track === 'L2') ['Tonight', 'Words'].forEach((b) => each(b, st, where));
      });
      window.__tpVoiced = index;
      const reach = ['Build', 'Catch', 'Check', 'Day', 'House', 'Jars', 'Letters', 'Make', 'Map', 'Meet', 'Mine', 'Order', 'Pairs', 'Pick', 'Riddle', 'Say', 'Stars', 'Story', 'Tonight', 'Verse', 'Who', 'Why', 'Words', 'YesNo'].filter((b) => !other.has(b));
      if (reach.length) h.fail('with tpCourse.lost ' + reach.join(', ') + ' draw nothing else after a failure: the check is not reached');
    } },
  /* 3.º grado's unit 2, its tales */
  { drop: 'taleOf', walk: true, tales: false, legends: false, does: "the lessons write 3.º grado's units 2 and 5, whose nights have tales, as being written" },
  { drop: 'taleOf', first: true, walk: true, does: "a tale's night tells the story of the sky, and orders it",
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => [['Story', 'tale'], ['Order', 'order']].forEach(([b, game]) => {
      const d = h.draw(b, h.step('g3', t, 'g3u02n1', { game }), 'g3u02n1 ' + t + ' ' + game);
      const sky = window.__tpStories.rape.pages.map((x) => x.gn);
      if (d && (b === 'Story' ? d.v.guessing || d.v.page.gn !== sky[0] : d.c.plan().storyId !== 'rape')) h.fail(b + ' at g3u02n1 ' + t + ' does not show the story of the sky');
    })) },
  { drop: 'talesOf', does: 'the questions of a tale: none to ask, its end card at once',
    probe: (h) => h.over('wh', 'Map') },
  { drop: 'makeOf', does: "the child's own tale: nothing to choose from, its end card at once",
    probe: (h) => h.over('make', 'Make') },
  { drop: 'whOf', does: "the windows of a tale's questions, and of the child's own, carry no word",
    probe: (h) => ['L1', 'L2', 'BI'].forEach((t) => [['Map', 'g3u02n2', 'wh', 'windows'], ['Make', 'g3u02n3', 'make', 'parts']].forEach(([b, id, game, list]) => {
      const d = h.draw(b, h.step('g3', t, id, { game }), id + ' ' + t + ' ' + game), want = h.whole(() => h.draw(b, h.step('g3', t, id, { game }), id + ' ' + t + ' ' + game + ' (the whole engine)'));
      if (d && (d.v.finished || d.v[list].length !== 4 || d.v[list].some((x) => x.word))) h.fail(b + ' at ' + id + ' ' + t + ' shows ' + JSON.stringify(d.v[list].map((x) => x.word)));
      if (want && want.v[list].some((x) => !x.word)) h.fail('with whOf ' + b + ' at ' + id + ' ' + t + ' has a window without its word: the check is not reached');
    })) },
  /* 3.º grado's unit 3, its letters of two */
  { drop: 'jarsPlan', does: "the fireflies' game: nothing to catch, its end card at once",
    probe: (h) => h.over('jars', 'Jars') },
  /* and its unit 4, the day */
  { drop: 'dayPlan', does: 'the day game: nothing to hear, its end card at once',
    probe: (h) => h.over('day', 'Day') },
  /* and its unit 5: tales that ask why and how someone feels, the rhea in the sky, what somebody does and why */
  { drop: 'kindsOf', walk: true, legends: false, does: "the lessons write 3.º grado's unit 5, whose tales ask why and how someone feels, as being written" },
  { drop: 'knows', does: 'the scenes and the question map say to nobody what they know: a copy of another version of them is drawn as it is',
    probe: (h) => { h.draw('Scene', {}, 'on its own', { own: true }); ['L1', 'L2', 'BI'].forEach((t) => h.draw('Map', h.step('g3', t, 'g3u05n2', { game: 'wh' }), 'g3u05n2 ' + t + ' wh')); } },
  { drop: 'starsPlan', does: 'the rhea in the sky: no star to touch, its end card at once',
    probe: (h) => h.over('stars', 'Stars') },
  { drop: 'whysPlan', does: 'why: nothing to hear, its end card at once',
    probe: (h) => h.over('why', 'Why') },
  /* and its unit 6: who it is, the riddles, and those and the poem a child makes */
  { drop: 'whoPlan', does: 'who it is: nobody at the windows, its end card at once',
    probe: (h) => h.over('who', 'Who') },
  { drop: 'riddlePlan', does: 'the riddles: nothing to guess, its end card at once',
    probe: (h) => h.over('riddle', 'Riddle') },
  { drop: 'mineOf', does: "the child's own riddle: nobody to hide, its end card at once",
    probe: (h) => h.over('mine', 'Mine') },
  ...['verseOf', 'madeVerse'].map((drop) => ({ drop, does: "the child's own poem: nothing to choose from, its end card at once",
    probe: (h) => h.over('verse', 'Verse') })),
  { drop: 'riddlesOf', does: "the family's page of a unit tells none of its riddles, and the rest of it is the same",
    probe: (h) => {
      let n = 0;
      ['L1', 'L2', 'BI'].forEach((t) => {
        const go = () => h.draw('Words', Object.assign(h.C.sample('g3', t, 1), { screen: 'Words', words: 6 }), "the family's page of 3.º grado's unit 6, " + t), d = go(), w = h.whole(go);
        if (!d || !w) return;
        const rows = (x) => x.v.parts.flatMap((p) => p.items), ofRiddle = (x) => !!x.no || /^\d/.test(x.role) || /adivinanza/i.test(x.headText), said = (x) => x.gn + ' · ' + x.es;
        if (rows(d).some(ofRiddle)) h.fail("the family's page tells a riddle to " + t);
        if (rows(d).map(said).join('\n') !== rows(w).filter((x) => !ofRiddle(x)).map(said).join('\n')) h.fail("the family's page has other words for " + t);
        n += rows(w).filter((x) => x.no).length;
      });
      if (n < 24) h.fail('beside the whole engine the page tells ' + n + ' riddles on the three tracks: the check is not reached');
    } },
  /* a phone with larger letters: how large a long word may be in its box */
  { drop: 'sized', does: 'a long word is as large as its board says, on a phone with larger letters too',
    probe: (h) => [['Tonight', 'g1', 'g1u05n3', null], ['Pick', 'g1', 'g1u05n3', 'read'], ['Check', 'g2', 'g2u05c', null], ['Catch', 'g1', 'g1u05n3', 'catch'], ['Make', 'g3', 'g3u02n3', 'make'], ['Map', 'g3', 'g3u02n2', 'wh']].forEach(([b, g, id, game]) => {
      const st = h.step(g, 'L1', id, { game }), got = h.draw(b, st, id + ' ' + b), want = h.whole(() => h.draw(b, st, id + ' ' + b + ' (the whole engine)'));
      if (!got || !want) return;
      const now = h.snap(got.v), whole = h.snap(want.v), plain = whole.replace(/min\((\d+px), calc\([\d.]+px \/ var\(--letters, 1\)\)\)/g, '$1');
      if (plain === whole) h.fail('with sized ' + b + ' at ' + id + ' holds no word to its box: the check is not reached');
      if (now !== plain) h.fail(b + ' at ' + id + ' does not write its words as large as it says');
    }) },
  { drop: 'jarOf', does: "a word's letter of two is not marked on its card",
    probe: (h) => {
      let n = 0;
      h.steps((s, st, where) => {
        if (s.kind !== 'night' || !(s.data || {}).jars) return;
        const go = () => h.draw('Meet', Object.assign({}, st, { game: 'meet' }), where + ' meet'), d = go(), w = h.whole(go);
        if (d && (d.v.card.cut || !d.v.card.gn)) h.fail('Meet at ' + where + ' marks «' + d.v.card.b + '» in «' + d.v.card.gn + '»');
        if (w && w.v.card.cut) n++;
      });
      if (!n) h.fail('no word is marked beside the whole engine: the check is not reached');
    } }
];
SYNTH.forEach((x) => {
  MIXES['without-' + x.drop + (x.first ? '-first' : '')] = {
    what: 'this engine without ' + x.drop + (x.first ? ', the lessons run before it' : '') + ': ' + x.does,
    files: x.first ? [['tp-sound.js'], ['tp-grades.js'], ['tp-course.js'], ['tp-pics.js'], ['tp-sky.js']] : THIS,
    drop: x.drop, walk: !!x.walk, unit6: x.unit6 !== false, g3: x.g3 !== false, tales: x.tales !== false, jars: x.jars !== false, day: x.day !== false, legends: x.legends !== false, riddles: x.riddles !== false, probe: x.probe
  };
});
/* the names main's engine lacks that the boards read only where a name in SYNTH opened the way, and which one */
const BEHIND = { GAME_END: 'jarsPlan', letterName: 'jarsPlan', textLines: 'textOf', tempo: 'textOf', TEMPO: 'textOf', beats: 'textOf', textHeard: 'textOf', MAKE: 'makeOf', madeTale: 'makeOf', JARS: 'jarOf', missedFirst: 'missedOf', missedWords: 'missedOf', RECALL: 'recallWords',
  LINES: 'whoPlan', whoOf: 'whoPlan', whoSays: 'whoPlan', cameLate: 'riddlePlan', mineAsk: 'mineOf', mineGuess: 'mineOf', mineLast: 'mineOf', mineLeft: 'mineOf', mineRows: 'mineOf', lastVowel: 'verseOf' };
/* the names by which the lessons tell apart the engines before this one (the pictures a word had, __tpHad): both ways
   are taken by those engines themselves, beside their own pictures and these */
const TELLS = ['fitPics', 'shows'];
const RESULT = { score: 5, of: 5, stars: 3 };
const source = (f, rev) => (rev ? execFileSync('git', ['show', rev + ':project/' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64e6 }) : fs.readFileSync('project/' + f, 'utf8'));

if (!process.env.TP_MIX) {
  /* the parent: each mix in a process of its own, all at once */
  let history = true;
  const REVS = VERSIONS.map((x) => x[0]);
  REVS.forEach((rev) => { try { execFileSync('git', ['cat-file', '-e', rev + ':project/tp-course.js'], { stdio: 'ignore' }); } catch (e) { history = false; } });
  if (!history) console.log('(the git history is not here: the mixes with ' + REVS.join(', ') + ' are skipped)');
  const problems = [];
  /* every name a board or the lessons read that main's engine lacks: one the boards feature-detect (SYNTH), one read
     only behind such a name (BEHIND) or one that tells the engines apart (TELLS) */
  if (history) {
    const engine = (src) => {
      const ctx = { console, setTimeout() {}, clearTimeout() {}, document: { addEventListener() {} }, navigator: {} };
      ctx.window = ctx;
      vm.createContext(ctx);
      vm.runInContext(source('tp-sound.js'), ctx);
      vm.runInContext(src, ctx);
      return ctx.tpCourse;
    };
    const old = engine(source('tp-course.js', MAIN)), now = engine(source('tp-course.js'));
    const lacks = Object.keys(now).filter((k) => !(k in old));
    const known = new Set(SYNTH.map((x) => x.drop).concat(Object.keys(BEHIND), TELLS));
    const read = {};
    fs.readdirSync('project').filter((f) => /\.dc\.html$/.test(f)).concat(['tp-grades.js']).forEach((f) => {
      for (const m of fs.readFileSync('project/' + f, 'utf8').matchAll(/(?:\bC|tpCourse)\s*\.\s*([A-Za-z_$][\w$]*)/g)) if (lacks.indexOf(m[1]) >= 0) (read[m[1]] = read[m[1]] || new Set()).add(f);
    });
    Object.keys(read).filter((k) => !known.has(k)).forEach((k) => problems.push([...read[k]].join(', ') + ' read tpCourse.' + k + ', which main\'s engine lacks: check for it and add an engine without it to SYNTH, or say in BEHIND which name opens the way to it'));
    const games = Object.keys(now.GAMES).filter((k) => !old.GAMES[k]);
    const table = Object.keys(GAMES_NEW);
    if (games.join() !== table.join()) problems.push('the games main\'s engine lacks are ' + games.join(', ') + ', not ' + table.join(', ') + ' (GAMES_NEW)');
    const behind = Object.keys(read).filter((k) => BEHIND[k]).sort();
    console.log(lacks.length + ' names this engine has and main\'s lacks, ' + Object.keys(read).length + ' read by the boards: ' + Object.keys(read).filter((k) => !BEHIND[k] && !TELLS.includes(k)).sort().join(', ') +
      ' with a check of their own; ' + TELLS.join(', ') + ' to tell the engines apart; ' + behind.map((k) => k + ' (behind ' + BEHIND[k] + ')').join(', ') + '; and the games ' + games.join(', '));
  }
  /* The App of another version: every night that can be played, on every track, played through as that App opens it */
  {
    const screensOf = (src) => JSON.parse(/\nconst SCREENS = (\[[^\]]*\]);/.exec(src)[1].replace(/'/g, '"'));
    const onSite = (app) => {
      const ctx = { console, setTimeout() {}, clearTimeout() {}, document: { addEventListener() {} }, navigator: {}, __tpSite: { key: '' } };
      ctx.window = ctx;
      ctx.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState() {} };
      vm.createContext(ctx);
      /* each tap a second after the one before (a double tap is held back) */
      vm.runInContext('(function (t) { Date.now = function () { return (t += 1000); }; })(1e12)', ctx);
      ['tp-sound.js', 'tp-course.js', 'tp-grades.js'].forEach((f) => vm.runInContext(source(f), ctx));
      if (app) vm.runInContext('new (function () {' + /<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(app)[1] + '\nreturn Component; }())({});', ctx);
      return ctx.tpCourse;
    };
    /* the names a screen can call its game by: every game that opens on it */
    const namesOf = (C, screen) => Object.keys(C.GAMES).filter((k) => C.GAMES[k].screen === screen);
    const play = (C, has, whose) => {
      let n = 0, moved = 0;
      C.ORDER().forEach((g) => C.sessions(g).filter((x) => x.kind === 'night' && x.ready).forEach((x) => ['L1', 'L2', 'BI'].forEach((t) => {
        const own = C.gamesFor(x, t), at = x.id + ' ' + t + ': ' + own.join(', ');
        if (own.length !== 3 || new Set(own).size !== 3) problems.push('not three different games at ' + at);
        /* the night played through, each screen calling its game by its first name and then by its last */
        [0, -1].forEach((which) => {
          let st = Object.assign(C.fresh(), { screen: 'Main', started: true, grade: g, home: g, track: t });
          const act = C.handlers(() => st, (fn) => { st = Object.assign({}, st, fn(st) || {}); });
          act.open(x.id);
          own.forEach((k) => {
            act.open(x.id, k);
            n++;
            const its = C.GAMES[k].screen;
            if (has.indexOf(st.screen) < 0) problems.push(whose + ' has no ' + st.screen + ' for ' + k + ' at ' + at);
            else if (has.indexOf(its) >= 0 && st.screen !== its) problems.push(whose + ' has ' + its + ', but ' + k + ' opens on ' + st.screen + ' at ' + at);
            if (st.screen !== its) moved++;
            act.finish(namesOf(C, st.screen).slice(which)[0]);
          });
          const had = Object.keys((st.done || {})[x.id] || {}).filter((k) => C.GAMES[k]);
          if (had.sort().join() !== own.slice().sort().join()) problems.push(whose + ' keeps ' + had.join(', ') + ' for ' + at);
          else if (!C.complete(st, x) || st.screen !== 'Main') problems.push('beside ' + whose + ', the night is not over once played at ' + at);
          if (C.gamesFor(x, t, st.done[x.id]).join() !== own.join()) problems.push('after ' + whose + ' the night has ' + C.gamesFor(x, t, st.done[x.id]).join(', ') + ', not ' + at);
        });
      })));
      return { n, moved };
    };
    const here = source('App.dc.html'), all = screensOf(here), C = onSite(here), notes = [];
    if (JSON.stringify(C.screens) !== JSON.stringify(all)) problems.push('the App does not tell the engine its screens (tpCourse.screens): ' + JSON.stringify(C.screens));
    const own = play(C, all, 'this App');
    if (own.moved) problems.push('beside this App ' + own.moved + ' games open on another screen than their own');
    notes.push('this one, ' + own.n + ' games');
    if (history) {
      /* (the one before 3.º grado does not tell its screens, those after it do) */
      [[BEFORE, false], [TOLD, true], [SPELT, true], [SAID, true], [LAST, true]].forEach(([rev, tells]) => {
        const app = source('App.dc.html', rev), old = onSite(app), has = screensOf(app);
        if (!!old.screens !== tells) problems.push('the App of ' + rev + (tells ? ' does not tell' : ' tells') + ' its screens');
        const r = play(old, has, 'the App of ' + rev);
        if (!r.moved) problems.push('beside the App of ' + rev + ' no game opens on another screen: the check is not reached');
        notes.push('that of ' + rev + ', ' + r.moved + ' of them on another screen');
      });
    }
    /* and beside an App without one of the other games' screens, as an older App beside a later board */
    const lack = ['House', 'Map', 'Make', 'Jars', 'Day', 'Stars', 'Why', 'Who', 'Riddle', 'Mine', 'Verse', 'Order', 'YesNo', 'Catch', 'Letters', 'Story', 'Build'];
    lack.forEach((name) => {
      C.screens = all.filter((x) => x !== name);
      if (!play(C, C.screens, 'an App without ' + name).moved) problems.push('no night opens ' + name + ': the check is not reached');
    });
    notes.push('one without each of ' + lack.join(', '));
    console.log('an App of another version beside this engine: ' + notes.join('; '));
  }
  /* A Preescolar record with no language of home, and the engines that asked for it from the start: one phone's
     storage, opened by this version, by another and by this one again */
  if (history) {
    const seen = [];
    /* (all but the last three, which do not ask for it in Preescolar either) */
    REVS.filter((rev) => rev !== SPELT && rev !== SAID && rev !== LAST).forEach((rev) => {
      const kept = {};
      const on = (r) => {
        const ctx = { console, setTimeout() {}, clearTimeout() {}, document: { addEventListener() {} }, navigator: {}, __tpSite: { key: 'kid', build: () => r || 'now' },
          localStorage: { getItem: (k) => (k in kept ? kept[k] : null), setItem: (k, v) => { kept[k] = String(v); }, removeItem: (k) => { delete kept[k]; } } };
        ctx.window = ctx;
        vm.createContext(ctx);
        vm.runInContext('(function (t) { Date.now = function () { return (t += 1000); }; })(1e12)', ctx);
        [['tp-sound.js'], ['tp-course.js', r], ['tp-grades.js', r]].forEach(([f, of]) => vm.runInContext(source(f, of), ctx));
        const C = ctx.tpCourse;
        let st = C.restore() || Object.assign(C.fresh(), { screen: 'Welcome' });
        const act = C.handlers(() => st, (fn) => { st = Object.assign({}, st, fn(st) || {}); C.store(st); });
        const night = (id) => { act.open(id); for (let i = 0; i < 9 && st.screen === 'Tonight'; i++) act.finish(C.view(st).game); act.walked(); };
        return { C, act, night, now: () => st, stars: () => C.stars(st), next: () => (C.next(st, 'pre') || {}).id };
      };
      const where = 'a Preescolar record with no language of home, read by the engine of ' + rev;
      let here = on();
      here.act.go('Grade'); here.act.startGrade('pre'); here.act.go('Main'); here.night('preu01n1'); here.night('preu01n2');
      if (here.now().track || here.next() !== 'preu01n3') problems.push(where + ': it has ' + here.now().track + ' and is on ' + here.next());
      const stars = here.stars();
      let old = on(rev);
      if (old.now().screen !== 'Welcome' || old.stars() !== stars) problems.push(where + ' opens on ' + old.now().screen + ' with ' + old.stars() + ' stars, not ' + stars);
      /* closed there at once, whatever that engine kept, it opens here as it was */
      old.C.store(old.now());
      here = on();
      if (here.now().screen !== 'Main' || here.now().grade !== 'pre' || here.now().track || here.stars() !== stars || here.next() !== 'preu01n3') problems.push(where + ' and closed: here it opens on ' + [here.now().screen, here.now().grade, here.now().track, here.next()].join(', ') + ' with ' + here.stars() + ' stars');
      /* the start gone through again there, the language chosen, a night played */
      old = on(rev);
      old.act.go('Grade'); old.act.startGrade('pre'); old.act.track('L1'); old.act.go('Main'); old.night('preu01n3');
      const more = old.stars();
      here = on();
      if (more !== stars + 3 || here.now().screen !== 'Main' || here.now().track !== 'L1' || here.stars() !== more || here.next() !== 'preu01c') problems.push(where + ' and played on: here it opens on ' + [here.now().screen, here.now().track, here.next()].join(', ') + ' with ' + here.stars() + ' stars of ' + more);
      seen.push(rev + ' (' + stars + ' stars, then ' + more + ')');
    });
    console.log('a Preescolar record with no language of home, through the engines of ' + seen.join(', '));
  }
  const names = Object.keys(MIXES).filter((m) => history || !MIXES[m].files.some((f) => f[1]));
  const runs = names.map((m) => new Promise((done) => {
    const p = spawn(process.execPath, [__filename], { env: Object.assign({}, process.env, { TP_MIX: m }), stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', () => done({ m, out, err }));
  }));
  Promise.all(runs).then((all) => {
    all.forEach(({ m, out, err }) => {
      const lines = out.trim().split('\n');
      let got = null;
      try { got = JSON.parse(lines[lines.length - 1]); } catch (e) { got = null; }
      if (!got) { problems.push(MIXES[m].what + ': the run did not end (' + err.trim().split('\n').slice(-3).join(' | ') + ')'); return; }
      console.log(MIXES[m].what + ': ' + got.drawn + ' screens drawn, ' + got.problems.length + ' problems' + (got.notes.length ? ' (' + got.notes.join('; ') + ')' : ''));
      got.problems.forEach((p) => problems.push(MIXES[m].what.split(':')[0] + ': ' + p));
    });
    console.log(problems.length ? 'PROBLEMS:\n  ' + problems.slice(0, 40).join('\n  ') + (problems.length > 40 ? '\n  … ' + (problems.length - 40) + ' more' : '') : 'no problems');
    process.exitCode = problems.length ? 1 : 0;
  });
  return;
}

/* ---------- a child: one mix ---------- */
const MIX = MIXES[process.env.TP_MIX];
global.window = global; global.document = { addEventListener() {} }; global.navigator = {};
window.__tpSalt = '';
/* the name this engine goes without, a name of tpCourse or of one of its tables (GAMES.rhyme), kept aside: whole() puts
   it back for a moment */
let kept = null;
MIX.files.forEach(([f, rev]) => {
  vm.runInThisContext(source(f, rev), { filename: (rev ? rev + ':' : '') + 'project/' + f });
  if (f === 'tp-course.js' && MIX.drop) {
    const path = MIX.drop.split('.'), key = path.pop(), at = path.reduce((o, k) => o[k], window.tpCourse);
    kept = { at, key, value: at[key] };
    delete at[key];
  }
});
const C = window.tpCourse;
/* as the app starts (App.dc.html asks for what was kept: the lessons are fitted to the pictures there are then) */
C.restore();
let now = 1e12; Date.now = () => now;
let timers = [];
global.setTimeout = (fn, ms) => { timers.push({ fn, at: now + Math.max(0, +ms || 0) }); return timers.length; }; global.clearTimeout = () => {};
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { this.state = Object.assign({}, this.state, typeof x === 'function' ? x(this.state) : x); } };
const classes = {};
const board = (name) => {
  if (!classes[name]) {
    const s = fs.readFileSync('project/' + name + '.dc.html', 'utf8');
    classes[name] = new Function(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/.exec(s)[1] + '\nreturn Component;')();
  }
  return classes[name];
};
const problems = [], notes = [];
const seen = new Set();
let drawn = 0;
const said = (e) => String((e && e.stack) || e).split('\n').slice(0, 2).map((x) => x.trim()).join(' ');
const threw = (name, where, e) => {
  timers = [];
  const k = name + '|' + String(e && e.message);
  if (!seen.has(k)) { seen.add(k); problems.push(name + ' throws at ' + where + ': ' + said(e)); }
  return null;
};
/* a screen as the App draws it: the board given the app (tpCourse.view) and its handlers, drawn, mounted (what it
   plays by itself is scheduled), its timers run, drawn again; whatever it throws is a problem (once per board and
   message). own: the board on its own (no app); state: the board's own state to start from */
const draw = (name, state, where, opt) => {
  const o = opt || {};
  let st = Object.assign({}, state, { screen: name });
  const act = o.own ? undefined : C.handlers(() => st, (fn) => { st = Object.assign({}, st, fn(st)); });
  let v = null, c = null;
  try {
    c = new (board(name))(o.own ? {} : { app: C.view(st), act });
    if (o.state) c.state = Object.assign({}, c.state, o.state);
    c.renderVals();
    if (c.componentDidMount) c.componentDidMount();
    v = c.renderVals();
    for (let i = 0; i < 400 && timers.length; i++) { now += 100; timers.shift().fn(); }
    timers = [];
    c.renderVals();
    if (c.componentWillUnmount) c.componentWillUnmount();
    drawn++;
  } catch (e) { return threw(name, where, e); }
  return { v, c };
};
/* a big star or the rhyme game played through as by a child who taps the right card each time: mounted, its timers
   run in their order as the clock moves on (what it plays by itself as a question or round opens, the next one after
   an answer), drawn again after each change as the App would, until its end card; each hear() counted (heard) */
const play = (name, state, where) => {
  let st = Object.assign({}, state, { screen: name });
  const act = C.handlers(() => st, (fn) => { st = Object.assign({}, st, fn(st)); });
  const settle = (ms) => {
    const until = now + ms;
    for (let i = 0; i < 2000 && timers.length; i++) {
      timers.sort((a, b) => a.at - b.at);
      if (timers[0].at > until) break;
      const t = timers.shift();
      now = Math.max(now, t.at);
      t.fn();
    }
    now = until;
  };
  try {
    const c = new (board(name))({ app: C.view(st), act });
    const hear = c.hear;
    c.heard = 0;
    c.hear = function () { c.heard++; return hear.apply(c, arguments); };
    const update = () => { const v = c.renderVals(); if (c.componentDidUpdate) c.componentDidUpdate(); return v; };
    c.renderVals();
    if (c.componentDidMount) c.componentDidMount();
    for (let k = 0; k < 12 && !c.state.finished; k++) {
      update();
      settle(2500);
      const v = update();
      if (c.state.finished) break;
      const q = name === 'Check' ? c.qList[c.state.r] : null, R = name === 'Check' ? null : c.roundsList[c.state.r];
      const right = q ? (q.kind === 'rhyme' ? q.rhyme.right : q.kind === 'line' ? q.line.right : q).picKey : R.options.filter((x) => x.right)[0].picKey;
      v.options.filter((x) => x.key === right)[0].pick();
      update();
      settle(3500);
    }
    update();
    timers = [];
    if (c.componentWillUnmount) c.componentWillUnmount();
    drawn++;
    return c;
  } catch (e) { return threw(name, where, e); }
};
/* the helpers a synthetic engine's probe uses */
const h = {
  C, draw, play, RESULT,
  fail: (m) => problems.push(m),
  /* the values a board draws, its handlers left out (a card that names the cards it belongs to: once) */
  snap: (v) => {
    const above = [];
    return JSON.stringify(v, function (k, x) {
      if (typeof x === 'function') return undefined;
      while (above.length && above[above.length - 1] !== this) above.pop();
      if (x && typeof x === 'object') { if (above.indexOf(x) >= 0) return '(again)'; above.push(x); }
      return x;
    });
  },
  /* fn run with this version's whole engine: the name put back for that moment */
  whole: (fn) => { kept.at[kept.key] = kept.value; try { return fn(); } finally { delete kept.at[kept.key]; } },
  at: (g, id) => C.sessions(g).findIndex((x) => x.id === id),
  /* the app on a step: every step before it done (tpCourse.sample), the child's own grade, the step open */
  step: (g, track, id, more) => Object.assign(C.sample(g, track, h.at(g, id)), { home: g, cur: id }, more || {}),
  /* each step that can be played in Preescolar and 1.º to 3.º grado, on every track */
  steps: (fn) => ['L1', 'L2', 'BI'].forEach((track) => ['pre', 'g1', 'g2', 'g3'].forEach((g) => C.sessions(g).forEach((s, i) => {
    if (s.ready) fn(s, Object.assign(C.sample(g, track, i), { home: g, cur: s.id, track }), s.id + ' ' + track);
  }))),
  /* asWhole: every game and big star drawn as with the whole engine, but for what trim leaves out; each runs its timers
     to their end (help comes after a while), and throws nothing.
     over: a game with nothing to ask: its end card, at once.
     instead: a game that is a mode of a board, with its name gone: on every night that plays it, voice on and off, the
     board draws what it draws for its own game with the whole engine */
  asWhole: (trim) => h.steps((s, st, where) => (s.kind === 'night' ? C.gamesFor(s, st.track).map((k) => [C.GAMES[k].screen, k]) : [['Check', null]]).forEach(([b, game]) => {
    const got = draw(b, Object.assign({}, st, { game }), where + ' ' + (game || 'big star'));
    const want = h.whole(() => draw(b, Object.assign({}, st, { game }), where + ' ' + (game || 'big star') + ' (the whole engine)'));
    if (got && want && h.snap(trim(got.v)) !== h.snap(trim(want.v))) problems.push(b + ' at ' + where + ' ' + (game || 'big star') + ' is not the same');
  })),
  over: (game, name) => {
    let n = 0;
    h.steps((s, st, where) => {
      if (s.kind !== 'night' || C.gamesFor(s, st.track).indexOf(game) < 0) return;
      n++;
      const d = draw(name, Object.assign({}, st, { game }), where + ' ' + game);
      if (d && !d.v.finished) problems.push(name + ' at ' + where + ' asks something without what it asks about');
    });
    if (!n) problems.push('no night plays ' + game + ': the check is not reached');
  },
  instead: (game, name, own) => {
    let n = 0;
    h.steps((s, st, where) => {
      if (s.kind !== 'night' || C.gamesFor(s, st.track).indexOf(game) < 0) return;
      [true, false].forEach((voice) => {
        n++;
        const got = draw(name, Object.assign({}, st, { game, voice }), where + ' ' + game + (voice ? '' : ' off'));
        const want = h.whole(() => draw(name, Object.assign({}, st, { game: own, voice }), where + ' ' + own + ' (the whole engine)'));
        if (got && want && h.snap(got.v) !== h.snap(want.v)) problems.push(name + ' at ' + where + ' ' + game + (voice ? '' : ' off') + ' does not draw its ' + own + ' game');
      });
    });
    if (!n) problems.push('no night plays ' + game + ': the check is not reached');
  }
};
if (MIX.walk !== false) {
  ['L1', 'L2', 'BI'].forEach((track) => {
    ['pre', 'g1', 'g2', 'g3'].forEach((g) => {
      const list = C.sessions(g);
      list.forEach((s, i) => {
        /* every step that can be played (a step being written is never opened: 2.º grado's unit 6, beside main's
           engine) */
        if (!s.ready) return;
        const st = Object.assign(C.sample(g, track, i), { home: g, cur: s.id });
        const where = s.id + ' ' + track;
        draw('Main', st, where);
        if (s.kind === 'night') {
          const tonight = draw('Tonight', st, where);
          const keys = C.gamesFor(s, track);
          /* a game the engine does not know cannot be opened; Tonight leaves it out */
          if (tonight && tonight.v.games && tonight.v.games.length !== keys.filter((k) => C.GAMES[k]).length) problems.push('Tonight at ' + where + ' lists ' + tonight.v.games.length + ' games, of ' + keys.join(', '));
          keys.forEach((k) => { if (C.GAMES[k]) draw(C.GAMES[k].screen, Object.assign({}, st, { game: k }), where + ' ' + k); });
        } else {
          draw('Check', st, where);
          draw('Shine', Object.assign({}, st, { cur: null, checks: Object.assign({}, st.checks, { [s.id]: RESULT }) }), where + ' lit');
        }
      });
      /* the grade played through, and as far as it is written: the path, the sky, the last star; the grown-ups' screen
         and their words */
      const written = list.filter((s) => s.ready).length;
      [list.length].concat(written && written < list.length ? [written] : []).forEach((k) => {
        const all = Object.assign(C.sample(g, track, k), { home: g });
        ['Main', 'Sky', 'Shine', 'Grownups', 'Words'].forEach((n) => draw(n, all, g + (k < list.length ? ' as far as it is written ' : ' played through ') + track));
      });
    });
  });
}
if (MIX.probe) MIX.probe(h);

/* 2.º grado's unit 6: written where the engine can play it; else being written, as on main (its title and Spanish as
   they are, no night written), and a child with units 1 to 5 done finds «Noches en preparación» on the path */
{
  const u = C.units('g2').filter((x) => x.n === 6)[0];
  const written = !!u && (u.nights || []).some((n) => n.words && n.words.length);
  if (!u || C.norm(u.gn) !== 'Purahéi ha kũjererã' || u.es !== 'Canciones, rimas y trabalenguas') problems.push('unit 6 is «' + (u && u.gn) + '», «' + (u && u.es) + '»');
  if (written !== MIX.unit6) problems.push('unit 6 is ' + (written ? 'written' : 'being written') + ', not ' + (MIX.unit6 ? 'written' : 'being written'));
  const at = C.sessions('g2').findIndex((x) => x.unit === 6);
  const card = draw('Main', Object.assign(C.sample('g2', 'L2', at), { home: 'g2' }), 'g2 units 1 to 5 done');
  const title = card && card.v.card ? card.v.card.title : '?';
  if (!MIX.unit6 && title !== 'Noches en preparación') problems.push('with units 1 to 5 done, the path shows «' + title + '», not «Noches en preparación»');
  notes.push('unit 6 ' + (written ? 'written' : 'being written') + ', the path after unit 5: ' + title);
  /* 3.º grado's units, the same way: written where the engine knows their games; else being written, with their title
     (the lessons of the versions before had another for units 3, 4 and 5, as they announced them, until each was
     written) */
  const from = (MIX.files.find(([f, rev]) => f === 'tp-grades.js' && rev) || [])[1], old = !!from && from !== LAST, before = old && from !== SAID;
  [[1, "Mba'éichapa ojeporu?", MIX.g3], [2, "Mombe'u", MIX.tales], [3, before ? 'Pundiekõi' : 'Pundiekõi ha g̃', MIX.jars],
    [4, before ? 'Che ára' : 'Ára ha ára', MIX.day], [5, old ? "Mombe'ugua'u" : "Mombe'upy", MIX.legends], [6, "Ñe'ẽpoty ha maravichu", MIX.riddles]].forEach(([n, title, can]) => {
    const v = C.units('g3').filter((x) => x.n === n)[0];
    const open = !!v && (v.nights || []).some((x) => x.words && x.words.length);
    if (!v || C.norm(v.gn) !== title) problems.push('3.º grado unit ' + n + ' is «' + (v && v.gn) + '»');
    if (open !== can) problems.push('3.º grado unit ' + n + ' is ' + (open ? 'written' : 'being written') + ', not ' + (can ? 'written' : 'being written'));
    notes.push((n > 1 ? '' : '3.º grado ') + 'unit ' + n + ' ' + (open ? 'written' : 'being written'));
  });
}
/* every other unit has as many nights written as the lesson file this mix runs gives it (read alone, with no engine to
   ask what it can play). A unit added later that an older engine cannot play, or that lacks a picture of an older
   version, is being written there: it needs a mark of its own in MIXES, as these eight have */
{
  const alone = {};
  vm.runInNewContext(source('tp-grades.js', MIX.files.find(([f]) => f === 'tp-grades.js')[1]), { window: alone });
  const mark = { 'g2 6': MIX.unit6, 'g3 1': MIX.g3, 'g3 2': MIX.tales, 'g3 3': MIX.jars, 'g3 4': MIX.day, 'g3 5': MIX.legends, 'g3 6': MIX.riddles };
  const nights = (g) => (alone.__tpGrades[g].units || []).filter((u) => mark[g + ' ' + u.n] !== false).flatMap((u) => u.nights || []).filter((n) => n.words && n.words.length).length;
  const has = C.grades().map((g) => g.written).join(), want = C.ORDER().map(nights).join();
  if (has !== want) problems.push('the grades have ' + has + ' nights written, not ' + want + ', as the lesson file has');
}
/* no card with nothing on it: every word of a night that can be played has its picture, and so has every line of a talk
   that names one */
{
  const blank = [];
  C.ORDER().forEach((g) => C.sessions(g).filter((s) => s.kind === 'night' && s.ready).forEach((s) => {
    (s.data.words || []).filter((w) => !C.word(w).pic.has).forEach((w) => blank.push(s.id + ' ' + w.gn));
    (s.data.say || []).filter((p) => p.pic && !C.pic(p.pic).has).forEach((p) => blank.push(s.id + ' «' + p.gn + '»'));
  }));
  if (blank.length) problems.push(blank.length + ' cards have nothing on them: ' + blank.slice(0, 6).join(', '));
}
console.log(JSON.stringify({ drawn, problems, notes }));

# Adding a unit

The units that are planned and not written are the `soon(…)` lines of `project/tp-grades.js`: a number, a title and its
Spanish. The app shows them as «Noches en preparación». To write one, here 4.º grado's unit 1:

1. **Settle its Guarani first,** each string from a source (`tests/test-strings.js` names those in no record), and keep
   how it was settled in `docs/g4-unit1-check.json`: `made_by`, the strings as they stay (`final`), the verdict on each
   draft (`verdicts`) and on the finished text (`rechecks`), what those readers changed (`changed`), what was turned
   down and why (`rejected`), what a later review changed (`revised`), what is left for a teacher (`left`), and the
   voice (step 5). `docs/g3-unit6-check.json` is the newest to follow; an empty list says that there was none. The tests
   of a grade's units read the records of all of them, so a clip that no record tells of fails.
2. **Write the lessons.** The unit takes the place of its `soon(…)` line: `nights`, each with its title, its Spanish,
   three to six `words` (the word, its Spanish, its picture, its syllables), the `say` lines, and `games` when a night
   does not play the usual three. `care` is a line for grown-ups, shown on their screen, and `mec` the points of the
   MEC's program it covers, with their pages as [MEC.md](../MEC.md) has them, shown under the title of its words. A
   grade's last unit can have `home`, a line for the card that says the grade is played through, and any unit `old`, a
   poem by somebody of long ago, with the name and the year, which that page shows to be read aloud. Its line in the
   grade's `canBy` (`window.__tpMeta`) is what the screens then say that the child can do. What a game reads of its
   night beyond that (`letters`, `text`, `tale`, `steps`…) is told at the head of that game's board and in
   `project/tp-course.js`; the file's head comment tells what the MEC asks of each grade, and the units written are the
   examples.
3. **Draw its pictures** in `tools/art/pics.js`, and write the app's file again ([Pictures](pictures.md)).
4. **Write its names down,** under which a phone keeps a child's progress: `node tests/test-names.js --write`. A night
   whose name changes later needs a line in `window.__tpRenamed`.
5. **Give it its voice.** The keys it needs, and those of them that another grade says already:

   ```bash
   node tools/audio/unit_keys.js project g4 1 tools/audio/unit.json
   ```

   ```bash
   node -p "JSON.stringify(require('./tools/audio/unit.json').map((x) => x.key))" > tools/audio/keys.json
   ```

   The clips go into the grade's own voice file, here `project/tp-sound-g4.js`, and the tools below add to what it has.
   Only a grade that has none yet, as 4.º grado, needs an empty one made first: another grade's file under the new name,
   with its head and the few lines round the clips, and no clip.

   ```bash
   sed -e '/^  c\[/d' -e 's/(g3), [0-9]* clips/(g4), 0 clips/' project/tp-sound-g3.js > project/tp-sound-g4.js
   ```

   Then the clips that another grade has:

   ```bash
   python3 tools/audio/copy_clips.py project g4 tools/audio/keys.json tools/audio/out-copy
   ```

   ```bash
   python3 tools/audio/merge_clips.py tools/audio/out-copy project g4
   ```

   `copy_clips.py` ends with the keys found in no file: those clips are still to be made ([Making the voice
   clips](voice.md#making-the-clips)). A key that cannot be made stays silent, and the screens allow for it: the
   listening page holds its best take (`merge_review.py`), and the record names it in `still_held`, with its id there
   and what the recognizer heard. The new record lists the copied keys (`copied`) and how each new clip was made
   (`voice`), and a record that lists where a copied clip is (`files`) gets the new file. Then the index of the voice is
   written again, and with it the list of the voice files (`window.__tpSoundFiles` in `project/tp-sound.js`): the player
   asks for none that is not in it, so without this a new grade would be silent in all its nights.

   ```bash
   node tools/audio/voiced.js
   ```

6. **Take its snapshots:** what it shows and says, `node tests/test-lessons.js --write`; if it brings scenes, once they
   have been looked at, `node tests/test-pics.js --write`; and, once the questions of its big star have been read, `node
   tests/test-bigstar.js --write`. Each says what is new, and what of the older units changed (nothing should).
7. **Test it.** First `node tools/files.js`: the lessons have changed, and it writes the new version of each file into
   `index.html`, by which every phone knows what to ask for ([Without a connection](offline.md)). A new game's board
   goes into `BOARDS` there too, after the first nine, which are all that the start waits for. Then every
   `tests/test-*.js`, with a test of its own like `tests/test-g3-unit6.js`, one line that holds it to its record
   (`tests/settled.js`), and `python3 tools/audio/test_make_sound.py`, which holds the unit's list of clips to its
   grade's. If the unit has a game that the version before cannot play, or a picture that it lacks,
   `tests/test-mix.js` has to say so in `MIXES`: that version shows it as being written. Then its screens with `fits.js`
   and `overflow.js`, again after any change of a string (a question one word longer takes a row more), and the site
   with `site-checks.js` ([Previewing locally](preview.md)).
8. **Say it:** its section in [MEC.md](../MEC.md), with its nights and the source of what the screens say of it
   (`tests/test-mec.js` holds that page to the lessons), what a teacher should look at first in
   [PREGUNTAS.md](../PREGUNTAS.md), [What is written](../README.md#what-is-written) in README.md, and the share picture,
   which counts the grades (`tools/render/site-images.js`). The screens that say what is written (the grades at the
   start, the sky, «Para grandes») read it from the lessons.

## Adding a game

A game is a board of its own, or a way to play one that is there (`steps` is the order game with a recipe). Here the
fireflies, `jars`, whose board is `project/Jars.dc.html`:

1. **The engine** (`project/tp-course.js`): its line in `C.GAMES`, with its two titles (settled first, as a unit's words
   are), its board (`screen`), the ability it trains (`skill`) and its picture (`pic`); what it deals, by a seed
   (`C.jarsPlan`), so that a test plays the rounds the child gets; in `C.LINES`, what it says that is no line of a
   lesson (as the games of 3.º grado's unit 6 have it); its board's place in `C.UP`, by which the phone's Back leads
   from it to tonight's list; in `gamesFor`, what is played in its place where too little can be heard; in `C.sampleOf`,
   the night its board shows by itself.
2. **The board.** It listens with `C.listen`, tells a screen reader how it goes with `C.told`, helps with `C.idle`,
   takes no tap for an answer that was meant for the question before (`C.hasty`), and ends with the star and «Jaha!»,
   when its state is `finished` (`fits.js` looks there that the end fits as well, and fails for a game whose end it does
   not find). Its root says how short it can be drawn (`data-need`), and its animations are those of
   `tests/keyframes.css`, word for word; a new one goes there and into `App.dc.html` too. What it takes from the engine
   that an older version lacks, it checks for first.
3. **Where the app finds it:** `SCREENS` and its `dc-import` in `project/App.dc.html`; `BOARDS`, and `GROUND` (the
   colour beside the drawing), in `index.html`; its place in `project/canvas.json`.
4. **Its picture,** `g:jars`, in `tools/art/pics.js` ([Pictures](pictures.md)), and the words it says besides the
   night's own (`others` in `tools/audio/inventory.js` and in `unit_keys.js`), so that the grade's voice file has them.
5. **Its tests:** one of its own that plays every deal (`tests/test-jars.js`), and its way to be played in the tests
   that play every game: `tests/answers.js` (which taps are right, for `test-games.js` and `test-heard.js`),
   `test-help.js` (what bounces), `test-ear.js`, `test-engine.js`, `test-mix.js` (what an older version does without it)
   and `test-players.js`; `test-guess.js` too, where a child could answer by a rule. And a few faults of it in
   `tests/faults.js`, so that it is known that those tests see them.
6. **Its looks:** a pass of its own in `tools/render/overflow.js`, `fits.js` to find its `data-need`, its steps in
   `parity.js`, and its row in [The games](games.md).

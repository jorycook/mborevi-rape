# Where everything is

[README.md](../README.md) tells what the app is. Beside this page, one file for each thing it leaves out: the
[games](games.md), the [public site](site.md), the app [without a connection](offline.md), [adding a unit](units.md),
the [voice](voice.md), the [pictures](pictures.md), the [tests](tests.md) and [previewing locally](preview.md).

The `.json` files here are the records of how the app's Guarani, its claims about the MEC and its clips were settled:
each string, the sentences it rests on, what every reading said of it and what is still open. Every draft, reading,
check and verdict in them was made by artificial intelligence programs working from written sources, not by people.

The records say how each unit was settled. 2.º grado's unit 6, its three games' names among it (`C.GAMES` and
`C.TEXT_UI` in `project/tp-course.js`, the unit in `project/tp-grades.js`), was drafted and then checked string by
string (`docs/g2-unit6-check.json`). 3.º grado's unit 1, its four games' names among it, had one draft and one reading
of every string (`docs/g3-unit1-check.json`): fewer than 2.º grado's units had. Its unit 2, the names of its three games
among it, had two drafts, a merge, three readings of every string, one more of the whole once it was settled, and
another once it was built (`docs/g3-unit2-check.json`); so had units 3, 4 and 5 with their new games, but for the last
reading (`docs/g3-unit3-check.json`, `docs/g3-unit4-check.json`, `docs/g3-unit5-check.json`). Its unit 6 was written
from three searches of what is in print (how an animal is described, riddles, poems), each gone over by another program;
then came three readings of every string, one more of the whole once it was settled, and two of each string that came in
after it (`docs/g3-unit6-check.json`).

```
project/          the app as published on the canvas
  *.dc.html       one board per screen (App.dc.html runs them all)
  tp-course.js    the engine: state, games per night, tracks, sounds
  tp-grades.js    grades, units, nights and words; MEC texts per grade
  tp-sky.js       the constellations and the sky stories
  tp-pics.js      the drawings (but those that only the scenes of the tales show: Scene.dc.html has them)
  tp-sound*.js    the voice player and the clips (MP3, base64)
  canvas.json     where each board sits on the canvas (a Claude Design canvas of the project's owner)
tests/            the app's logic run in Node, no browser (all.js runs every test), the lesson names the site has used,
                  every unit's big star as it is dealt, and what the sky shows and says (test-clips.js decodes every
                  voice clip in Chromium)
index.html        the public site's start page (and manifest.webmanifest, for the home screen)
sw.js             the site's service worker: the app opens without a connection after one visit
runtime/          the runtime that plays the boards in any browser (dc.js, board.html, vendor/, fonts/)
site/             the site's icons and share picture
tools/files.js    writes the version of each of the app's files into index.html (window.__tpFiles)
tools/render/     screenshots and layout checks with Playwright
tools/audio/      makes the voice clips
tools/art/        draws the word pictures and the scenes (pics.js writes project/tp-pics.js, and into Scene.dc.html;
                  paths.js reads, moves and joins their shapes)
tools/fonts/      cuts the font Nunito to the characters the app needs
voces/            the listening page, its clips (clips.json) and the ids they have had (ids.json)
.github/          the checks GitHub runs on every push, but for one whose last commit says «[skip ci]»
MEC.md            what the app says about the MEC's program, with the document and page, and what each unit leaves open
PREGUNTAS.md      the open questions for a Guarani teacher, in Spanish, numbered
docs/
  games.md, site.md, offline.md, units.md, voice.md, pictures.md, tests.md, preview.md
                  what README.md leaves out, a file for each thing
  screens/        app.png and games.png, the pictures in README.md; and, numbered, screenshots of the app as it was
                  on 18 November 2026 (older than the app: 1.º grado had 7 units)
  mec-check.json  claim-by-claim check against the Priorización curricular 2021
  guarani-audit.json  review of every Guarani string the app had on 18 November 2026 (what was written since has its own
                    record, below)
  games-guarani-check.json  the same for the titles of «Ehendu porã» and «Ejapyhy mbyja», and the first one's
                    «Nahániri»
  unit5-check.json  how the Guarani of 1.º grado's unit «Ikatúpa?» (unit 5 then, unit 6 now) was drafted and checked
  g2-unit3-check.json  the same for 2.º grado, unit 3 («Aikotevẽ»)
  g2-unit4-check.json  the same for 2.º grado, unit 4 («Pundie»: the letters, the tilde and the nasal mark)
  strings6-check.json  the same for 1.º grado's grade line, 3.º grado's unit titles, the new games' prompts and the
                    tips of «Palabras para practicar»
  strings7-check.json  the same for the questions on letters that the big stars ask, the words that the letter nights
                    ask besides their own, the rules above those nights, and a few lines more (26 December 2026)
  g2-unit5-check.json  the same for 2.º grado, unit 5 («Moõpa?»), with the re-checks of what was changed
  g2-unit6-check.json  the same for 2.º grado, unit 6 («Purahéi ha kũjererã»: songs, rhymes and tongue twisters),
                    with the re-checks of what was changed and, dated, the voice clips made or replaced since, and
                    one a listener let into the app («voice»)
  g3-unit1-check.json  the same for 3.º grado, unit 1 («Mba'éichapa ojeporu?»: instructions for using things), with
                    how each of its voice clips was made («voice») and the word still held («havõ»)
  g3-unit2-check.json  the same for 3.º grado, unit 2 («Mombe'u»: tales), its two tales page by page and everything the
                    child's own story can say among it
  g3-unit3-check.json  the same for 3.º grado, unit 3 («Pundiekõi ha g̃»: the double letters and the g̃)
  g3-unit4-check.json  the same for 3.º grado, unit 4 («Ára ha ára»: a child's day, wishes and needs)
  g3-unit5-check.json  the same for 3.º grado, unit 5 («Mombe'upy»: legends), with who told each and what is ours in it
  g3-unit6-check.json  the same for 3.º grado, unit 6 («Ñe'ẽpoty ha maravichu»: poems, riddles and what an animal is
                    like), with where each riddle is told and the word still held («michĩ»)
  greetings-check.json  the same for the greetings and partings, the names of the grades and a few lines of the app's
                    own, with the sentences each rests on
  held-voice-check.json  the held clips round of 2026-12-13: how each of the 33 keys the listening page held back was
                    made again («rule», «search»), the clips installed («voice») and the keys still held, with why
```

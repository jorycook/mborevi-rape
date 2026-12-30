# Tests

From the repository root (made with Node 22), before a push:

```bash
node tests/all.js
```

`all.js` runs everything here that Node does alone, as many at once as the computer has processors (about five minutes
with four): every `tests/test-*.js`, each grade played from end to end in each track, and every board's logic. Each is
told as it ends; what those that failed have said comes at the end. With words it runs only those whose name has one of
them (`node tests/all.js jars day`), and `--list` tells the names. Two more runs need a browser (see [Previewing
locally](preview.md)): `node tests/all.js --screens`, everything that is measured on the screens, and `node tests/all.js
--site`, every part of `site-checks.js`, some at a time. Each opens the site on servers of its own, one folder down, as
GitHub serves it.

Each test also runs by itself:

```bash
node tests/test-engine.js
```

```bash
node tests/flow-test.js L2 g1
```

`flow-test.js` plays a whole grade like a child would: every night, every game, with replays (also the big star of a
unit reopened on the path, which brings back words of the units before it and ends on that unit again) and a change of
home language, which must change neither the progress nor how the games played count (the grown-ups' bars of the four
abilities, tonight's list). Tracks: `L1`, `L2`, `BI`. Grades: `pre`, `g1`, `g2`, `g3`. Preescolar is played with no
language of home, and the track is the one chosen at its end, when 1.º grado is picked in the sky. It prints `no
problems` when all is well. `flow-test2.js` plays chosen nights and games one by one and lists any game that does not
reach its end. It also plays 2.º grado's letter nights, and 1.º grado's vowels, round by round, over a few plays, as the
board deals them: the night's keys in their order, the right key the word's first letter (ch is one; ó is o), the
Spanish that waits for it (shown nowhere and said by no label before it), the ring after two misses, and on «Mba'éichapa
ojehai?» exactly the word and its wrong spelling, each said with its marks, the right one not always the one that has a
mark; after the right key, Mborevi'i's praise with the word's meaning quoted («¡Muy bien! «Ayudame».», never as his own
words). It also draws the path's and the sky's big buttons where a grade shines or the child's own grade is above the
one in play. They never lead round in a circle: a grade played through, with nothing after it to play, asks its words
again, and its second button offers a grade with nights left, or, with nothing left anywhere, the sky opened on its
sheet of units (that one alone while the grade's voice is missing, or beside an engine that has no words to ask again).
A child's own grade with nights to play, or a later one when theirs is played through, is offered beside tonight's night
or big star to a child in a lower one: as new nights to a child who was sent there («Ir a…», or the sky's first pick),
or who went there with nothing left to play above; only whose grade it is to one who left nights of their own for it.

```bash
node tests/runlogic.js project/Home.dc.html
```

`runlogic.js` runs one board's logic and lists the holes of its template that the logic leaves empty; a hole inside a
list is looked up on the list's first item, and a list inside a list on the first item of the one around it. Every
test here exits with code 1 when it finds a problem (and 0 when all is well), so a script or a CI can tell. With
`TP_SAMPLE`, the board shows a step of the app instead of its own sample, as `window.__tpSample` asks every board that
looks for it (`tpCourse.sampleOf`: a written step, the game opened there, the language of home, and the voice off with
`"voice": false`); a step the app does not have, a game its night does not play on that track, or a step another
board shows (the game's screen; Check for a big star; Meet or Tonight for a night with no game asked) fails the run,
so that the board's own sample, or another of its modes, is never checked unnoticed in its place:

```bash
TP_SAMPLE='{"id":"g2u06n2","game":"twister","track":"L1","voice":false}' node tests/runlogic.js project/Say.dc.html
```

```bash
node tests/test-boards.js
```

`test-boards.js` checks that the boards `index.html` asks for (`BOARDS`) are the boards `App.dc.html` imports, directly
or through another: a board added to the app must be added there too. The start waits for the first nine alone (the app,
its screens up to tonight's games, Mborevi'i), and none of them may show one that comes later; of those, the two that a
night opens on (its first game, and the words from before) head the list. It checks that the order game's cards draw the
story's scenes as `Story.dc.html` does (`Order.dc.html` repeats that art, smaller): the same scenes, drawing, stars and
Milky Way. And that `index.html`'s two descriptions (search results, a shared link) say what can be played as the
lessons have it (each grade written in full by name, a grade written in part as «parte de» it, no count of units), that
no screen calls the app «código abierto» while the repository has no licence, that every page says it is UTF-8 within
its first 1024 bytes, and that every plain link and picture of a board leads to a file that is there, read from the
board's own folder as the runtime reads it. It also holds three things settled for 2.º grado's unit 6: the grown-ups'
screen's line on the songs and tongue twisters, word for word (the synthetic voice neither sings nor keeps the beat; it
says the text while the app marks the beat, and a grown-up says it too, with the child); the rhyme game's end card,
whose line is drawn at 15 px; and each board whose header has a line under its title: the keyboard's ring goes round
both (`data-ring="head"`), and its rule must lift the header above what is drawn after it and let taps through while the
ring shows (z-index 2, pointer-events none). A small control whose 64 px tap area reaches over what is beside it (Back,
close, «Para grandes», a word's speaker) has that ring round what is drawn of it, by a rule in `App.dc.html`, the sky's
«Jugar otra vez» has it round its pill, and a button that draws a dark edge of its own has it round that edge (on it
nobody could tell the ring). What answers a tap though it is no button (a picture that says its word again, a grade's
name in the sky) says so with `data-tap`, by which `index.html` hears a child's finger on it as on a button. Every
screen of the app has one heading, its title, where the focus goes as the screen opens. On the site App's rule and
Main's both apply, so `overflow.js --heads`, which looks at the ring as drawn, would not see the rule gone from one of
them. The share picture's chips (`tools/render/site-images.js`) must name what can be played by the descriptions' rule
(«Parte de» a grade written in part). And it runs three boards' logic with a page's measures stood in for (a word's
width at a size, the fonts' events, a ResizeObserver), as `overflow.js --words` and `--heads` see them drawn: the sky's
sheet of units writes a unit's name whole (it wraps only at its spaces, and a word wider than its star draws the name
smaller, half a pixel at a time from 13 px down to 12 px, never below; a word still wider at 12 px widens the name, up
to 80 px), measured again as each font comes in; the path measures its header again as each font face comes in and when
the header's box changes size, and its title again at the size it draws it at, a quarter pixel smaller at a time until
its one line fits (never under 18 px) with at least 1 px to spare in the header, as a hinted font's line does not follow
its size in proportion (held with stand-in rulers whose lines are 6, 4.6 or 12 px wider than in proportion under 28 px,
down to 19 or 18 px: one quarter pixel smaller, or three); the pairs game writes a word card's word whole (it wraps only
at its spaces, at 32 px, or half a pixel smaller at a time until its widest word fits the card, never under 12 px),
measured in the card's own font and again as each font comes in. Then the site's files and its runtime. No address in
them begins at the root of the server («/sw.js») or goes one folder above the site («../sw.js»): GitHub serves the site
from a folder, and there it would lead nowhere. Four rules of `runtime/dc.js` are tried, taken from its text: a value
that is false or true writes nothing on the screen; the screens that App shows one at a time have the size (`hint-size`)
by which the runtime tells a whole screen from a piece of one (what it then draws when one cannot be had, a line that
says so and the way back, or nothing for a piece, only a browser shows: part 65 of `site-checks.js`, at every push too);
where the phone has an older copy of the scenes, a legend is not told over another tale's pictures while its own are on
their way, but a tale that the copies know is told meanwhile; and the letters that a board asks of Google are the site's
own. Who gathered a tale is drawn under its last page and, for the rhea of stars, on the end card, as README.md says;
and no size of letters is multiplied by how much larger the phone makes them (`--letters`), or it would grow twice.

```bash
node tests/test-mix.js
```

`test-mix.js` plays the app's screens with two versions mixed, as a phone's copy of the site can run them when a request
drops on the first visit after a deploy (`sw.js` answers it with the copy it kept). It runs six older engines
(`tp-course.js` as it was at `ed00032`, before 2.º grado's unit 6, at `4a58ba0`, before 3.º grado's unit 1, at
`25adc67`, before its unit 2, at `0533a50`, before its units 3 and 4, at `c5c5b29`, before its unit 5, and at `7dfc407`,
before its unit 6, read from git) beside these boards and lessons, the same with the lessons run first, this engine
beside the lessons of each, this version beside the pictures of each (`tp-pics.js`), and this version, each in a process
of its own. On every step of Preescolar and 1.º to 3.º grado that can be played, on every track, it draws the path,
tonight's list and each game, or the big star and Shine; for each grade played through, or as far as it is written, the
path, the sky, Shine, the grown-ups' screen and their words. A screen that throws fails it. So does a unit written
beside an engine that cannot play it (2.º grado's unit 6 at `ed00032`, 3.º grado's unit 1 at the first two, its unit 2
at the first three, its units 3 and 4 at the first four, its unit 5 at the first five, its unit 6 at all six), when the
engine runs before the lessons as on every page: it must show as being written («Noches en preparación» after 2.º
grado's unit 5), as it did there. With the lessons run first (no engine to ask yet) it stays written, and its screens
must draw all the same. Beside older pictures a unit with a word that has none must show as being written too, and no
word of a night that can be played may be without a picture, in any of these. An App board of another version beside
this engine is checked apart: every night, on every track, is played through, each of its three games must open on a
screen that App has (`4a58ba0`'s has no House, `25adc67`'s no Map and no Make, `0533a50`'s no Jars and no Day,
`c5c5b29`'s no Stars and no Why, `7dfc407`'s no Who, no Riddle, no Mine and no Verse, and an App without each of the
other games' screens is tried too), and, whichever of its games' names the screen gives, the night must keep its own
three and have them again the next time. The record of a child of Preescolar, kept with no language of home, goes
through the first three of those engines too (the last three ask nothing of it that this version does not): one opens it
on its first screen, the start is gone through again there, and nothing played may be lost; this version opens it on the
path, before and after. Without the git history the mixes with the older versions are skipped. An older engine lacks
every name added since, so beside it some of the boards' checks for those names are never reached; so it also runs this
engine with one name deleted, for each name the boards check for (`sampleOf`, `listenSeq`, `textOf` and `taleOf` with
the lessons after them and before them, the eighteen games of those seven units, `rhymeQuestion`, `lineQuestion`,
`TEXT_UI`, `textParts`, `rhymeRounds`, `gradeReady`, `usesOf`, `stepsOf`, `sentencesOf`, `housePlan`, `endingOf`,
`asksOf`, `missedOf`, `told`, `idle`, `firstTry`, `holds`, `hasty`, `newerKept`, `recallWords`, `recalls`, `longAgo`,
`unpointed`, `PLAYERS`, `hears`, `lost`, `talesOf`, `makeOf`, `whOf`, `letterQuestion`, `twice`, `nasalKeys`,
`LETTER_ASK`, `nameOf`, `jarOf`, `jarsPlan`, `dayPlan`, `kindsOf`, `knows`, `starsPlan`, `whysPlan`, `sized`, `whoPlan`,
`riddlePlan`, `mineOf`, `verseOf`, `madeVerse`, `riddlesOf`), each in a process of its own (these need no history). It
draws the boards in the modes that reach that check, plays the big star and the rhyme game through where the check sits
further in, and holds what each check falls back to against the whole engine: each board on its own draws its own
sample; nothing is heard and the game goes on to its end; the unit shows as being written; the big star asks words; the
first game has no text card; the speaking game plays its say game and says each line whole; the rhyme game and «Mba'épa
reikotevẽ?» are the pick game, the recipe the story's order game, the sentence the word's building game; the house at
night goes to its end card; Shine draws as before; a tale's night tells the story of the sky and orders it, and a tale's
questions, the child's own tale, the fireflies, the day, the rhea of stars, the reasons, who lives at each window, the
riddles and the riddle and the poem of the child's own go to their end cards; the family's page of a unit tells none of
its riddles, and the rest of it is the same; the big star, the pairs, the picking game, the games' status lines, their
help and the grown-ups' gate are as they were before those names; the alphabet's big stars ask words, a picking or a
catching game each word once, the letter game in Spanish, and the night of orders has the place game's own name; nothing
is said of a newer version's record; a voice file that failed is not told from one that is there; the board that asks
who plays draws its cards without the question, and the App hears only of what is kept under the page's own key. With
the history it also fails on a name a board reads that an older engine lacks, unless the boards check for it or read it
only behind another (`textLines`, `tempo`, `TEMPO`, `beats` and `textHeard` behind `textOf`, `MAKE` and `madeTale`
behind `makeOf`, `JARS` behind `jarOf`, `missedFirst` and `missedWords` behind `missedOf`, `RECALL` behind
`recallWords`, `GAME_END` and `letterName` behind `jarsPlan`, `LINES`, `whoOf` and `whoSays` behind `whoPlan`,
`cameLate` behind `riddlePlan`, `mineAsk`, `mineGuess`, `mineLast`, `mineLeft` and `mineRows` behind `mineOf`,
`lastVowel` behind `verseOf`), and when the games the older engines lack are not those it goes without. The runs go side
by side (about a minute of a processor's time in all).

```bash
node tests/test-ignore.js
```

`test-ignore.js` asks git which rule of the repository's own `.gitignore` ignores the lists the voice tools write in
`tools/audio` (`unit.json`, `unit-alt.json`, `inventory.json`, `retake.json`) and the `walk.log` that CI's walk
writes at the root: each must be ignored, by the repository's own rule. No file the repository tracks may be ignored, so
that no rule is wide enough to hide a change to one. Without git it says so and passes.

```bash
node tests/test-names.js
```

`test-names.js` checks that every lesson name the site has used (`tests/lesson-names.json`) is still in the lessons, or
written in `window.__tpRenamed`, since the progress a device keeps is filed under those names. After adding lessons,
`node tests/test-names.js --write` adds their names to the list (it never takes any away).

```bash
node tests/test-keyframes.js
```

`test-keyframes.js` checks that every animation a board uses is defined in its own helmet (and App's), as in
`tests/keyframes.css`. `test-engine.js` also checks the voice index, and the list of the sound files, against the files
there are (and that a word in the sound files of two grades is one clip, on the listening page as the app plays it), the
words of oral nights still without a voice (`tests/unvoiced.json`; `--write` updates it once clips are approved), the
rotation of games, that a game which its night calls by a name of its own (the question map of the legends' night asks
why) keeps its screen, its ability and its picture, and that no round puts look-alike pictures side by side (against a
list of its own, so a group taken out of `C.LOOKALIKE` is caught), nor a scene beside a picture it shows (the dog beside
the bed, and the dog), nor as a wrong picture one that shows what is asked too (`C.SHOWS`, and `C.ALONE` for a picture
with a word said of it: against lists of its own, both ways, so that nothing is in one and not in the other, and by
measuring the pictures: one of which half or more is of a colour is never a wrong picture for that colour's word), with
three wrong ones left for every word, while no contrast a lesson teaches is kept apart (the open and the closed door),
that a request for permission is asked beside the same thing wished, and the wish never beside its request
(`C.CONTRAST`), and that the light, or the television, is asked with both its pictures there, on and off, whichever of
the two is asked, as are two feelings, two parts of the rhea that are next to each other, and the two question words
that begin alike. It checks that one of a word's wrong pictures is from an earlier night, wherever there is one that may
stand there, and one only while tonight has others, and none from a night still to come; that the games which ask each
word twice do (`C.twice`); that on the letter nights the words brought back (`more`) were met before, can be heard, and
have no mark where the wrong spelling beside them has one; and that a question on a letter of the big star has two or
three keys, one right and each read otherwise (of two spellings, by the marks that one has and the other has not), the
word whole again with the letter in its place, and never a word or a picture the attempt has already. It checks 1.º
grado's order too: the alphabet unit second, nothing to read before it on any track, progress kept from before the move
still on the same lessons, and the tapir walking past steps already done once the moved unit's big star lights, on to
the next one left and never back past the one just played while there is one after it, as a night ends and as a big star
does; that BI builds words as often as L2; that how a night was played (by ear or reading) is kept with it and counted
by it; that a night kept as played whole stays so, whatever its games are now; that where two copies of the app come
together the better result of a big star stays; that the words learnt are those of the nights played whole, and in a
grade's count that grade's alone; that the letter game is never given by ear with fewer than two words heard; 2.º
grado's letter nights (every word starts with one of the night's keys and every key starts a word; every wrong spelling
is its word with a tilde or nasal mark changed; the rule's example is never a word of its night; the strings are NFC
with the ASCII puso; each night is read, with its dialogue); 1.º grado's grade card, right after the age, and its
question and answer; the big star's review words (also on a big star played again with every unit lit: only words of the
units before it, never one the unit teaches too); «Mientras tanto» (the child's own grade while it has nights left, else
the nearest one below it that has); a unit of another grade reopened from the sky (Back and «¡Vamos! A la noche de hoy»
lead back to the grade in play, which is the one kept); a word due while its voice file is still coming (kept written
however long, then played); and the order game on the two story nights: after the story on every track, a listening game
whatever the track, never on a night without a story, and a night half played before it came keeps its game and its
story (a night played through stays done). And `tpCourse.sampleOf` opens a game only on a night that plays it on that
track, and `runlogic.js` fails such a step, or one another board shows.

```bash
node tests/test-ear.js
```

`test-ear.js` plays Pick, the big star, YesNo, Catch, Say and the letter game as the boards deal them, on every night
heard by ear and over a few plays, and checks that every round asked by ear has a clip, that a child who does not read
yet is never given a round to read while a word of the night can be heard, that Say's listen button shows only on a line
with a clip, that Say by ear, where fewer than two of tonight's lines can be heard, says those first and then words that
can be heard, three lines at most and two wherever two already met or with tonight's pictures can be heard, never a word
met only on a later night but for one with tonight's picture (and says exactly tonight's lines where two or more can be
heard), that «Upéi» does not turn off under the child's finger while a line's clip is still coming, and that the big
star brings back one or two words of the grade's earlier units, never a picture already asked, among pictures of the
word's own unit, never only pictures this unit shows too. A letter the big star asks is of a word that can be heard,
written nowhere before it is answered; with the voice off a crossed-out speaker writes it, once tapped, for a child who
plays by ear, and a child who reads has none. It also plays the order game of the story nights as the board deals it, on
every track and over a few plays, and deals it 600 times over, so that a set of pages that seldom comes up is looked at
too: two rounds (three cards, then four) that differ from play to play, no two pictures alike nor three pages in a row
in a round, the story's first and last page in a round, never dealt in the story's order; a card's speaker only on a
page with a clip; a double tap on a wrong card is one miss, two misses make the right card ring; the end card's star
given once (by Back on it too), and none when the game is played again. With its clips there, it checks what Mborevi'i
says: his question once as the game opens, each page as its card goes in, and «Iporãite!» once a round is put together;
with the voice off, each page written as its card goes in. It also plays the rounds that ask leave («Ikatúpa hay'u?»,
«Ikatúpa akaru?») as Pick, the big star and the catch game deal them, on every track: the same thing wished is always
beside them, and YesNo never names it for them, nor says of any picture a word it shows too and wants «no» (the star's
word over the night). A double tap on a wrong key of the building game, or on the wrong answer of ¿sí o no?, is one miss
(the key that goes there rings only after a second), and the word built is praised with its meaning quoted. The letter
game with the voice off: by ear, its speaker is crossed out and a tap writes the round's word in Mborevi'i's line; for a
child who reads, it is not there. And on every night, track and game that can be opened there (also a game kept from
before), with the voice on, no speaker looks live on a word or page that has no clip: the night's first game, the story
and the catch game cross it out, labelled «Sin voz todavía», the others leave it out or never ask such a word by ear; on
a slow line, one whose clip is still on its way keeps its speaker. Say's last fallback, the unit's words on a grade's
very first night where nothing of tonight's can be heard, is tried with those clips taken out of the index, since no
night reaches it with today's clips. With the voice off, the rhyme game opens each round asking to read («Emoñe'ẽ» ·
«Leé: ¿qué dice?»), not to listen. Over 1500 plays, its wrong cards beside a right word that begins with a vowel (apyka,
aranduka, ype) begin with that vowel wherever the grade has such words left to deal; in a round whose word begins like
the right one (apyka and aranduka, mbyja and mbarakaja) a wrong card begins so too wherever the grade has one, so that
the first letter never finds the answer alone; no wrong card is a word an earlier round of the play asked or found, one
picture shows under one name only (the glass is «y» or «Hay'use», never both), and in some plays a wrong card comes back
in a later round, so that no more than that is set aside.

```bash
node tests/test-lost.js
```

`test-lost.js` holds what happens when a grade's voice file fails. The loader (`tp-sound.js`) runs on a page, a network
and a clock of its own: `tpSound.lost` says yes once a download failed, never while it is only slow, and no again as
soon as a later one is answered; a screen drawn again does not ask for the file again for 3 seconds; the phone back
online asks at once. An older copy that the service worker answers with in the network's place is played, and the file
counts as lost all the same until the site's own is in, also while that comes: a word that the copy has does not wait
for it. The site is asked again once the phone is back online, or two minutes later, and ten minutes later after a line
that was silent or a second such copy, since the worker may still be bringing the file; meanwhile the phone is looked
through for it, every ten seconds at most, and once it is found there it is asked for, once. Of such a copy only the
words that it does not know count as lost, and the nights and the lists for «Para grandes» that have one of them. It
holds too where the file is asked for: on the site, on the design canvas and by a board opened alone; and that a grade's
file is asked for there as the least urgent of all, which the lines of the first screens are not. Then every game of
every night and every big star, on every track, is played with the file failed and with the voice off, the same cards
dealt: both draw the same all the way, but for the words that tell why, and count the same first tries. A word that
plays by itself waits for a file that is only slow, and not for one that failed. And the path's card says it, with the
grade's own name, only on the site, and on a unit a grown-up opened keeps the way back to the child's own path beside
it. So do the words of «Para grandes», where only a word with no clip is counted as one with no voice yet; the two
screens that list them say that there are talks for the two to say only where there is one, on each of the 26 units
written, and the words to practise, with no night played yet, that there are none, before the tips on saying them. Last,
the file is still on its way: in every game and big star that asks by ear, a tap that comes before the word is no
answer, neither right nor wrong; the word is put at that tap, written, and said once its file is in, and the right tap
after it is a first try; a question to be read or seen is answered at once. After a wrong answer, in those games and in
the letters' and the building games, the word is said once, whenever its file comes, and not over «Eha'ã jey»; with the
phone put away it is said once the child is back; and the question of the order game, which is on the phone already, is
put at once. A new word, and a page of a story, are not passed by unheard: «Upéi» waits for the file, 9 s at most, and
at the next card no more (nor at the lines of a poem, a twister or a song), whatever the child does meanwhile: one who
taps «Upéi» as it lights up and one who sits still are both held once and not again, in a night's words, in a story and
at the questions of a game (`node tests/test-lost.js late` tries that part alone, about 20 seconds).

```bash
node tests/test-place.js
```

`test-place.js` checks 2.º grado's unit 5 («Moõpa?») against its settled text (`docs/g2-unit5-check.json`, string for
string, NFC with the ASCII puso) and plays its place game as Pick deals it, on each night, every track, over several
plays: each card once, in a new order at each play; a scene card's own scene among the scenes of every relation its
thing of reference allows (two with Mborevi'i, three otherwise), in a new order; beside a card that is not a scene, the
night's other cards that are not scenes; never two pictures that look alike; a card with no voice read, the others
heard (every card of the unit has a clip since the held clips round, so the test takes «Jagua oĩ tupa ykére» out of the
voice index and plays its night again: it is read in every play); the right picture the one the board takes as right,
and the ring after two misses.

```bash
node tests/test-pics.js
```

`test-pics.js` checks the pictures as the app draws them: at most six outlined fills each (`tpCourse.pic` drops a
seventh without a word); a picture for every word, for every scene a card shows and each scene the place game shows
beside it, and for all else a night names, wherever its games keep it (who may be meant at a window, what a riddle is
about, what a poem is made of): with one missing the app would show the whole unit as being written
(`tpCourse.fitPics`); `project/tp-pics.js` as `tools/art/pics.js` writes it now, and the scenes' own pictures in their
board, which nothing but the scenes names, with nobody in a scene left an empty box; asking leave («Ikatúpa hay'u?»,
«Ikatúpa akaru?») drawn apart from the thing and the wish; and a word written the same drawn the same in every grade
(Preescolar's «Mba'éichapa?» is 1.º grado's question picture; «Mba'éichapa nde réra?» has its own); a word that has a
picture under its own name shows that one, and two words show one picture only where one is said in the other («juru»,
«Che juru») or is another form of it; and a picture of its own for every game, the one tonight's list shows. And each
scene of the tales and of the why game is what `tests/scenes.json` has: the place and the hour, who and what is seen in
it, where, how large and what they do, what a bubble shows and a word as it is written there. So the yerba mate grows
before the door on the page that tells of it, and nobody leaves a page unseen. After a change that is meant, `node
tests/test-pics.js --write` takes that snapshot again, and says which scenes are new, changed or gone: look at those,
then commit it with the change. And whoever walks or runs from one scene to the next goes the way they face.

```bash
node tests/test-texts.js
```

`test-texts.js` checks the texts of the lessons (2.º grado's unit 6: a poem with two rhymes, a tongue twister, a
greeting song) and what the engine makes of them. Each line's syllables spell it, word for word, with one stressed
syllable in each word (where its written accent says, else the last) and a card's own syllables in a word that is a
card; no written accent on a word's last vowel, on every line and on every card of the texts' nights and of their rhyme
bank (the Academia's rule, by the vowel: purahéi, pu·ra·héi, has its accent on the é before its last vowel); who says
it; the speaking game says the text's lines, and a hidden word is on the child's line and shows one of tonight's
pictures. Each kind has its rules: the poem's four lines rhyme two by two on stressed last syllables; the tongue
twister's two lines are in mb, the second the first's words in another order (and so are its alternate lines); the
song's second and fourth lines are its refrain, with three stresses a line. The rhymes end the same, and their words
have pictures, clips and the glosses the app teaches; the big star's questions about a line, and those that go with the
alternate lines, have pictures and no look-alikes. 2.º grado's unit 6 must be its settled text, string for string
(`docs/g2-unit6-check.json`, as `test-place.js` does for unit 5): its titles, cards, lines, rhymes, alternate lines
and their question, questions and rhyme bank, and the strings of its games (`C.GAMES`, `C.TEXT_UI`), but for two: the
kickers' Spanish, kept in mixed case («Poesía»), is compared in capitals, as the boards show it, and the child's chip
in the song keeps the app's Spanish for the child's part, «Tu parte», where the record glosses nde «Vos». Every string
of the unit and of its games is NFC, with the ASCII puso. Then the engine: the syllables cut into chips and stress
groups; the beat (every stressed syllable on a beat and no other, the lights one after the other, the count-in, a song
line four beats) and the tempos; the rhyme game's rounds and wrong cards over many plays (with what each play's earlier
rounds set aside: the words they asked and found, and a picture that two words name; another wrong card may come
back); the big star's rhyme and line questions; the lines heard one after another (`tpCourse.listenSeq`:
their order and gaps, a line shown written while it cannot play); the unit's games, and what is played instead where one
cannot be; `tpCourse.sampleOf`.

```bash
node tests/test-bigstar.js
```

`test-bigstar.js` deals the big star of every unit but 2.º grado's unit 6 as `Check.dc.html` does, on every track, three
attempts each, with the units before it lit and with none, and compares it with `tests/bigstar.json`: every unit must
ask the same words in the same order, heard or read as before, with the same pictures. A change meant to change them (a
held clip approved: what is asked by ear follows the voice index) takes the snapshot again with `node
tests/test-bigstar.js --write`: last on 26 December 2026, for the letters that the alphabet's big stars ask and for the
fourth picture that a word has from 1.º grado on (Preescolar's stayed as they were), and for the letters that 3.º
grado's unit 3 asks, which stand in their own order now; before, for the wrong pictures of every question, which came
from the last night of its unit first and now come from all of them alike, and for the ones that would be right too
(`C.SHOWS`). A unit that is not in it fails, so that its questions are read before they are taken in. It then counts how
often a child who knows no word could tell the right picture, as the only one that is not of the unit's last night: no
more than 30 times in 100 at any big star (it was up to 68). Then unit 6's big star: a rhyme, a question about a line of
each other night's text and two words brought back, the same with the voice off, no picture twice and attempts that
differ. Then the clips it depends on, taken out of the voice index or put in whatever the app has: with the poem's words
held (no clip), no rhyme, and a word of night 1 in its place; by ear with no clip for the lines, no question on a line,
and words of nights 2 and 3 that can be heard in their place; by ear with every line's clip and its question's, the
question on a line of night 2 and of night 3.

```bash
node tests/test-tune.js
```

`test-tune.js` plays the beat of the songs and tongue twisters (`tpSound.tune` in `project/tp-sound.js`: short tones
scheduled on the audio clock, never the voice) on a stand-in for the browser's audio, with timers and a clock of its
own: every tick scheduled at once, 50 ms after the output runs, with the synthetic voice off too, and the phone asked
for media playback (the iPhone's silent switch); an output that starts late (the ticks wait for it) or not within
1.5 s (the run is silent, and nothing sounds late); a clock that stands still; a word played during a run, which never
stops it; and every way a run ends (by itself, its handle, `stop()`, the page put aside, an output replaced at the next
tap), each tone stopped and disconnected. It also holds that a word is heard at all: its clip has its sound in it, is
started, once, and is joined to the output, which is woken first if it sleeps, with the phone asked for media playback;
and so each tone of the short sounds that are no voice (right, wrong, a pair, a star), which is loud enough and long
enough to be heard.

```bash
node tests/test-u6-say.js
```

`test-u6-say.js` plays 2.º grado's unit 6 in the speaking game and the night's first game (`Say.dc.html`,
`Meet.dc.html`) on a harness of its own: timers the test moves on, an act that records what a board asks, and a stand-in
for the sound player whose audio clock the test moves on, stops or lets go silent. It plays the poem's lines whose last
word is hidden (its picture and a blank, no model before the child has said the line, then the word written in and the
model, and «Upéi»; «Ehendu raẽ» named without the hidden word; with the voice off, the hint to say the line aloud); the
tongue twister at its three tempos (a run started in the tap with the ticks of `C.beats`, the count-in in the
microphone, each stress group lit when the audio clock, less the output's latency, reaches it, a run stopped by a tap,
Back or the page put aside, a double tap that starts one run, and the lights by the wall clock where there is no audio
clock, an output that never starts or a clock that stands still; the tempo row, only the tempo in play a pill; a tap on
the grey «Upéi» that plays the model); the song's three rounds (Mborevi'i's lines said with the beat silent while the
microphone rests, a tap on it doing nothing, his lines written for max(3000 ms, 130 ms a letter) when they cannot play
and kept through the child's count-in, the child's refrain on the beat, then the swap: «Ndeháma!» said once as it opens,
not over a child who taps at once; each greeting started by a tap, the second waiting for one, said with no beat and
ended by a tap or after max(3500 ms, twice its clip)); in both, «Ehendu raẽ» resting while a round is under way (dimmed,
a tap on it in any phase doing nothing to the round, which goes on to its star) and playing the model once the round is
over; and the first game's text card (the whole text heard line by line, the line playing marked, each line heard marked
with a mint edge, the song's rows named with who says them, «Upéi» waiting for it, or working at once where no line can
play, and a tap on it meanwhile playing the lines not heard yet). It checks unit 6's small text at 15 px. It starts from
a voice index without unit 6's lines, whether or not the app has their clips (it has them all now), so that each path
decides: the paths with clips are played with clips the test pretends are there, the paths without with none. And the
speaking game and the first game of every other night give, tap for tap, the values the boards gave before unit 6
(`main` at ed00032, read from git), but for the picture each of the child's lines has got since, which must be the one
its lesson gives it. Beside main's engine (ed00032's `tp-course.js`, which a phone's service worker can serve with the
new boards) the two boards give the values main's boards gave, on every night of every grade: with the engine run before
the lessons, as every page runs it (unit 6 is then being written), and after them (unit 6's nights too).

```bash
node tests/test-g3-unit1.js
```

`test-g3-unit1.js` holds 3.º grado's unit 1 to its settled text (`docs/g3-unit1-check.json`, «final», string for string:
its titles, cards and syllables, what each thing is used for, its lines and who says them, its games' names and its big
star's two questions), every Guarani string of it read by the reader who had not written it (found right, or changed to
what that reader gave). And it holds the unit's clips to the record's «voice»: the same MP3 in the sound file and on the
listening page, under the id and heard as recorded, each made by the take the record gives, at the rate and with the
seed `make_sound.py`'s schedule gives that take; and the word still held is on the page and in no sound file.

```bash
node tests/test-instructions.js
```

`test-instructions.js` plays that unit's games and its big star as the boards deal them, on every track, forty plays of
each, on a stand-in for the sound player: with the clips, with the voice off, and with no clip at all. In «Mba'épa
reikotevẽ?» every task is heard, not written, until a miss, and is said and written whole once its thing is found; two
of its four things come back before the last is asked, and beside each stand those not needed yet. In
«Mborevi'i he'i», in every house, one thing only does what is said, and the same thing in the other room is so already,
so that what to do must be understood; a wrong tap changes nothing in the house and says why, a double tap is one miss,
two misses ring the right thing alone, and the last house ends dark. The recipe is dealt in three steps, its first and
its last among them, and then four, never in order nor three in a row, each of its six steps in one round or the other,
and is told once it is put together. A sentence is one of the night's, with its capital, its full stop and one word more
that ends another; one order only is right. The big star asks what a task needs, what comes after a step, and three
words, no answer twice; beside the step that comes next stands no other that could: none still to come, nor the hands to
wash.

```bash
node tests/test-g3-unit2.js
```

`test-g3-unit2.js` holds 3.º grado's unit 2 the same way to its settled text (`docs/g3-unit2-check.json`): its titles
and cards, its two tales page by page with who told them, their guess and their questions, its dialogue, and every piece
of the story a child makes. Every Guarani string of it was read by a reader who had not written it, every doubt of the
first readers is answered in the record, and what was changed, then or by the review of the unit once built (`revised`),
is in the app no more. Its clips are held to the record's «voice», those copied from an earlier grade to that grade's.

```bash
node tests/test-tales.js
```

`test-tales.js` plays that unit's games as the boards deal them, on every track, with the voice, with it off and with no
clip at all, and unit 5's legends in the same way. A page of a tale is heard to its end before the next one comes,
however quick the taps; the guess waits for a picture, and the end card never says that the child was wrong; a legend's
says what to do with it at home, and is made lower for that line. A tale is asked three or four questions, each of
another kind: who, where, when, what, why, how somebody feels. The map has a window for each question of its tale, side
by side, and a title that asks with the words its questions begin with. Its right card says what the whole answer and
the tale's page say (a reason, with the ending that says «because»), a card with a word that a night teaches shows that
word's picture (an hour's, that hour), one of the two wrong answers is the right one to a question of the tale asked
before it (never to one still to come, which a wrong card that comes back would give away; nor a feeling where a reason
is asked, nor a reason where a feeling is: both could be right), and the tale's first question has two wrong ones of its
own, the Spanish waits until a card is tapped, a miss opens the page that tells the answer, two misses ring the right
card alone, and looking at the page first is no miss. Beside older copies of the scenes and of the map, which know
nothing of the legends, unit 5's tales, map and reasons are the only ones that do not fit (`tpCourse.fits`). Each of the
144 stories a child can make is told in the words the lesson has for it, with nobody in its picture on top of another or
out of it, and the star is won once, however many stories are made; a hand that never stops choosing comes to the end of
its story too, a line whose voice came late is said to its end before the next question, a page whose telling breaks off
twice lets the child go on all the same, and a finger that goes on over «Upéi» turns none of its pages unseen. Then a
child in a hurry, one who keeps tapping the picture, one who is interrupted, and one who moves by keys or hears the
screen read.

```bash
node tests/test-g3-unit3.js
```

```bash
node tests/test-g3-unit4.js
```

```bash
node tests/test-g3-unit5.js
```

`test-g3-unit3.js`, `test-g3-unit4.js` and `test-g3-unit5.js` hold 3.º grado's units 3 to 5 the same way to their
records (`docs/g3-unit3-check.json`, `docs/g3-unit4-check.json`, `docs/g3-unit5-check.json`), with the names of the
games each brings. What is looked at is in `tests/settled.js`, which `test-g3-unit2.js` uses too.

```bash
node tests/test-jars.js
```

`test-jars.js` plays the games of the unit of letters of two, on every track, forty plays of each, with the voice, with
it off and with no clip at all. In the lessons every word has one of the jars' letters, once, and there are enough for
each jar. A firefly's word is heard, and written, with a space for its letter, after two misses or where it cannot be
heard; a wrong jar says so, sends the firefly back and lights nothing; the right one keeps the light, so that at every
moment each jar has as many lights as words were found for it, and at the end every light is in the sky, clear of the
end card. To a screen reader each jar has its letter's name (the g̃ is «g nasal»), and a word is in Guarani only once it
is whole. On the night of the missing letter one key alone is right, every key is right for some word, a screen reader
is told of a space, never of the letter, and the night's rule stands under its letters.

```bash
node tests/test-day.js
```

`test-day.js` plays the day's game in the same way. Six sentences are dealt, three for one part of the day, two for
another and one for the third, never two with one picture, and the last thing of the day is always among them. A
sentence is asked at midday, whatever came before it; it is heard, and written after a miss or where it cannot be heard,
the word that tells the hour marked; a wrong part of the day says which one it was and moves nothing in the sky; the
right one brings its hour, the sky always turning onward, and keeps the picture. What the sky shows is worked out from
the drawing: the sun low in the east in the morning, high at midday, low in the west in the afternoon, and at night the
moon alone. At the end the day goes by with its pictures in order. The big star's question on the day is held too: a
sentence, «Araka'épa?» and three parts to choose among.

```bash
node tests/test-stars.js
```

`test-stars.js` plays the rhea of stars (3.º grado's unit 5) in the same way. Its six stars are those of the grade's
figure in the sky (`project/tp-sky.js`), each on the part it is called by and on no other, and far enough apart for a
finger; each star and each drawn piece answers for its own part, and a tap anywhere in the sky for the part drawn there,
or the nearest star, or nothing (the belly), as the board says. Nine parts are asked: five, no two alike; then the sixth
star lights by itself and the bird wakes; then four more, never one twice running, and each lights one of the four stars
of the Southern Cross, which are faint until then. The question is heard, and written after a miss or where it cannot be
heard, the part's word marked; another star says which part it is and lights nothing; two misses ring the right one
alone; the right one lights its part, joins it to those lit beside it, says its word and writes it beside the star, not
on it, and once the bird is awake it moves that part and no other. At the end the rhea's head is at the water while the
legend's first line stands, five seconds at least where it is only written, and those four stars hold it up with the
second; each is said once, and the card says who tells it and when the rhea can be seen.

```bash
node tests/test-why.js
```

`test-why.js` plays the reasons (the same unit) in the same way. In the lessons a night with them has three reasons,
each a word of the night with its picture and one way to say it, and three deeds for each; whoever does something does
one thing for each reason, and all three begin with the same picture, so that what is heard tells, not who it is about
nor what is seen. Six deeds are asked, one to three for a reason; each of the three animals comes twice, never twice
running. Before the answer the picture above shows only who it is about, and a question mark; after a miss, what is
done; with the reason found, what it comes from too. A deed is heard, and written after a miss or where it cannot be
heard, what is done marked; another reason says which one that was; the right one is said, and written with the deed,
the ending that says «because» marked, and their Spanish in one sentence; and at every moment each reason keeps as many
as were found for it, one with none an empty place that does not tell how many are to come. At the end Mborevi'i comes
home, climbs on his bed, says that he is tired too, once, and sleeps; where the night's tale is still to come he lies
awake, and a screen reader is told which.

```bash
node tests/test-who.js
```

`test-who.js` plays who it is (3.º grado's unit 6, «Mávapa?») in the same way. In the lessons a night with it has six
animals; what is said of them is true of some and false of the others, with its sign and its clip, any one of them can
be told from the other five in two or three sentences, and each of those puts out one light at least. Three animals are
asked, no two alike, at windows that change at every play. The clue stands on its card as it is said (before that where
Guarani is spoken at home, at once where it cannot be heard), and its Spanish comes only with the help. Whoever cannot
be it goes to sleep and says why; whoever may still be it only hops, and that is the one mistake there is, a double tap
too; after two, all who must go are ringed. No voice is cut but by a tap, and a clue heard for the first time not even
by that. Nothing on the screen, and nothing a screen reader is told, says who must go, or how many. On the first evening
Mborevi'i shows how, once, and the rhea tries to fly, once. And a hand that goes on tapping once the third animal is
found puts nothing off: the star comes all the same.

```bash
node tests/test-riddle.js
```

`test-riddle.js` plays the riddles (the same unit) in the same way. A night with them has eight, each told as its
sources tell it, with a drawing for each clue and three moments of its answer; beside a riddle lie only pictures that
some clue rules out. Six pictures lie face down until the first clue has been said. The right one is right at any
moment; one that no clue so far rules out is no mistake, and brings the next clue; one that a clue rules out is turned
down, and that clue comes back. Help comes in its order, the drawing, the Spanish, the ring, and by itself to a child
who does nothing; after the last clue «Ndaikuaái» gives it, a step at a time. Nothing tells the answer before it is
found, nor how many clues there are: not a word on the screen, not what a screen reader is told, not the looks of a
picture. Solved, the riddle is told again whole while the window shows what each line meant, and the answer is named
last. With every clip as long as it is in the app, a child who hears every clue and is wrong once in each riddle has no
word cut off, and is done in less than three minutes. No touch goes without an answer, for the eye or the ear, and no
word of a riddle goes on over the next screen.

```bash
node tests/test-mine.js
```

`test-mine.js` plays the child's own riddle (the same unit) in the same way, with each of the thirty pairs of animals
one can hide, and with children of every habit: who gives the vaguest clue each time, or tries a false one first, who
says yes to everything, who does not wait. A false clue is no mistake: the animal says what is true of it, and the clue
is struck through. In Mborevi'i's cloud are, at every moment, those whom the clues still fit and he has not named, so
that he is never told anything false; he asks about one of them, never the right one while there is another, so that he
is wrong once at least, or gives up, and the child has won. The paper has the clues, all of them true, and exactly one
of the six animals fits them; the answer is under a flap, and no voice and no screen reader tells it before the flap is
lifted. Whichever true clues are given, the riddle comes to its paper, with four at most.

```bash
node tests/test-verse.js
```

`test-verse.js` plays the child's own poem (the same unit) in the same way. A night with it asks who it is about and
what they do, twice, each with three answers; of the lines to choose some pairs end alike and some do not, so that there
is something to find. Each of the twenty-seven poems can be made, is told as it was chosen, each line said, lit and done
on its stage in its turn, and is then said by the child, with four pictures to remember it by, before the star is won,
once. What each line says shows in how they stand, with motion off too, and no two lines look the same. A line whose
voice comes late is said to its end before the next question comes.

```bash
node tests/test-seen.js
```

`test-seen.js` holds what a child sees besides right and wrong: a word that is written in pieces (so that one can be
marked, or left out) has them all, in their order, on every board; every button and every link answers a tap; tonight's
games have each their own picture; the letters of two of 3.º grado keep one colour on the word, on their jar's lid and
in the word found, a firefly goes into the jar of its own word, and each light is inside the glass; and in the star
catching no star lies over another nor over the title, and the one caught ends in Mborevi'i's jar, in a low window and
in a high one.

```bash
node tests/test-shown.js
```

`test-shown.js` holds small things that a slip of the hand turns round, which a child or a parent would meet at once
while every other test goes on saying «no problems»: the tick on «Héẽ» and the cross on «Nahániri»; two cards that are
no pair stay up long enough to be looked at; the ordered cards stand in their places, each with its number; who says
each line of a talk; every card to choose from (the picking and the catching game, the question map and its windows, the
why game's faces and whom each reason keeps, who lives at each window, a riddle's answers, whoever hides in the child's
own riddle, what a poem is made of, the big star) shows its own picture and is called by its own name; Mborevi'i looks
the way he walks; a television that is on is drawn on; a screen comes in from the side the child is going, and opens at
its top; the grown-ups' button opens only once it has been held; the star that lights lands on its own place of the
figure; a word's Spanish is that of the listening page, and its pieces are syllables; every grade's voice file is in the
player's list. A review put some hundred and fifty such slips into the app: 47 of them no test saw, and this one was
written for those. With words after it, it looks at those parts only (`node tests/test-shown.js pairs sky`), as
`tests/faults.js`, which holds each of the 47, has it do.

```bash
node tests/test-guess.js
```

`test-guess.js` plays children who listen to nothing and answer by a rule, thousands of times over, as the boards deal
the games: in the picking and the catching games one who keeps off the pictures already right, or takes the one right
longest ago, and so with what a task needs; in the rhyme game one who takes one of tonight's pictures, who keeps off the
words heard or found before, or who does both; in the warm-ups of a whole grade (whose pictures must all be of words the
child has met, also where nights were left out or played in another order, and a word of a pair, the lamp turned on or
turned off, is asked with both) one who keeps off the pictures right before in that warm-up, or takes one seen in it and
not right yet; among the fireflies' jars and the parts of the day one who takes another each time, the one with the
fewest in it, or the one right longest ago; at the why game, besides, one who knows every picture of it by heart; at the
rhea of stars one who takes a star not lit yet; on the question map one who sees what kind of answer is asked for, who
keeps off the pictures already in its windows, or who takes a card that was a wrong one before; at the windows of who it
is, one who puts the animals out in an order of their own, always the same (all 720 are tried), or by who can fly, or by
who was found before; at the riddles, one who knows the eight answers by heart and takes the one asked least, or most,
or not yet, or always an animal, or never one. It prints how often each is right at the first try, and fails where that
is much more often than by chance: such a rule would win a star without the Guarani.

```bash
node tests/test-yesno.js
```

`test-yesno.js` plays ¿sí o no? on every night that has it, and listens: «Héẽ» or «Nahániri» is heard as it is tapped,
and what Mborevi'i says of it comes after it, never over it («Iporãite!», the picture's own word, or «Eha'ã jey» and his
word again), and the next round after that. A miss mended at once is not told «Eha'ã jey» any more, nor is the word cut
when it is asked for again. With the voice off, no clip of the two words or an engine that does not know them, the game
goes as it did before it said them.

```bash
node tests/test-strings.js
```

`test-strings.js` holds every Guarani string of the app to a check on record: it was in the app's first version, which a
review read whole (`docs/guarani-audit.json`, «read»), or a later record settled it («final»). It looks at the lessons,
the sky, the engine and what is written in the boards' own code, and names any string that no record tells of, with its
place. A letter, a tilde or a puso that is not the recorded one fails too. So nothing new gets into the app unread: it
goes into a record first.

```bash
node tests/test-lessons.js
```

`test-lessons.js` holds all that the lessons show and say to a snapshot of it, `tests/lessons.json`: every grade, unit
and night, and each thing of a night (a word, a line, a card, a page of a tale, a rule, its games) with its Guarani, its
Spanish, its picture and the rest. Other tests ask that each has its words, its picture and its voice; this one, that
they are its own: it sees two cards that change pictures, a night that takes another's name, or a rule that says the
contrary. After a change that is meant, `node tests/test-lessons.js --write` takes the snapshot again, and says what is
new, changed or gone.

```bash
node tests/test-sky.js
```

`test-sky.js` holds the sky (`project/tp-sky.js`). Each grade's figure has a star for each of the grade's units, whole
inside its card, and its lines join stars that are there and are drawn from one to the other, dark and lit. And what
every figure and every page of the sky's story shows and says (a page's picture beside its words, when a figure is seen,
who tells of it) is what `tests/sky.json` has, so that two pages cannot change places, nor the Pleiades their month,
unseen. After a change that is meant, `node tests/test-sky.js --write` takes that snapshot again, and says what is new,
changed or gone.

```bash
node tests/test-greetings.js
```

`test-greetings.js` holds the greetings and partings, the names of the grades and a few lines of the app's own to their
settled text (`docs/greetings-check.json`), each where it is said. The greetings they took the place of, Spanish ones in
Guarani words («Ko'ẽ porã», «Ka'aru porã», «Pyhare porã»), must be nowhere in the app, not even as a clip; a string
settled but on no screen yet must be on none. Their clips are held to the record too.

```bash
node tests/test-links.js
```

`test-links.js` follows the links of README.md, MEC.md, PREGUNTAS.md and the pages of `docs/`: each one that stays in
the repository leads to a file that is there and, when it names a heading, to one of that file; every page of `docs/` is
led to from README.md; and README.md stays under 1800 words, a page to read at one sitting.

```bash
node tests/test-questions.js
```

`test-questions.js` holds [PREGUNTAS.md](../PREGUNTAS.md) to the app and the records: each text in bold is one the app
says today, letter for letter, and each other way, in italics, one that MEC.md or a record in `docs/` gives. So a string
that changes, or a question that gets its answer, changes the page too. «Para grandes» and the listening page lead to
it.

```bash
node tests/test-mec.js
```

`test-mec.js` holds [MEC.md](../MEC.md) to the app in the same way: in the table that gives each statement's source,
each text of the app is one that the app says, and each part of what «En la app» says of 3.º grado has its source; in
the units' tables a night has its name, its cards, its talk and its question on the letters as the app has them; and 3.º
grado's outline has its units. So a unit that is written, or a string that changes, changes that page too. What the page
quotes of the ministry's documents is on record in `docs/mec-check.json`.

```bash
node tests/test-lines.js
```

`test-lines.js` holds what a child who does not read yet can hold on to, on every night of every grade and every track:
a picture over each line of their own in the speaking game, and in Mborevi'i's bubble, which plays the line when tapped,
the same picture for the same line everywhere; asking leave drawn apart from the thing, and the two side by side where
the child picks; the big picture of the first game, the story, the building and the letter game, which says its word or
page; and 1.º grado's vowels, each of which plays a word of the night that starts with it. And it holds the Spanish of
all that the nights say, words, lines, answers and cards, to what the listening page gives the same clip
(`voces/clips.json`), but for a few that say it otherwise on purpose (`OTHERWISE`, each with its reason). After a change
of it in the lessons that is meant, `node tests/test-lines.js --write` makes it on the listening page too; where a
record in `docs/` gives that clip its Spanish, `test-docs.js` names the record. And each of Mborevi'i's own lines has
one Spanish on every board: «Eha'ã jey» is «Probá otra vez» in every game.

```bash
node tests/test-games.js
```

`test-games.js` plays every game of every night and track to its end, with right answers and wrong ones, and works the
right answer out by itself, from what the child hears or reads and from the lesson: it never asks the board. A wrong
answer keeps the round: it sounds as one, «Eha'ã jey» is said, then what the picture tapped is called, its card alone
lit and its name under it, and then the word asked, that and no more, in that order; a second one rings the right card
and no other. A right one sounds as one. A question on a letter is answered by the letter that belongs in the place left
empty in the word just heard, and the word then stands there whole. Every answer right at the first try gives as many «a
la primera», and one star; with none right at the first try the end card counts no nought («Te salieron las 4.»). A game
left halfway goes quiet and gives none; one left after its last answer keeps its star. It also holds what a big star's
small stars count, a finger that goes on tapping the right card, or the last piece of a word or a story (quickly or once
in a while, evenly or not, in every game and in the big stars: it answers no question by it until that is 4 seconds old,
while a tap elsewhere does, and its own first one after a rest), how far a finger may slip and still be there, two cards
struck at once, a deck of pairs whose words do not hold one another, what a screen reader is told of a question that is
read, a phone whose clock is put back an hour, and a voice file that comes a moment after an answer: the clock cuts no
line that has begun. With the names of games after it (`node tests/test-games.js pick catch`; `check` for the big stars)
it plays those alone, which is quicker for who works on one.

```bash
node tests/test-heard.js
```

`test-heard.js` holds that a word is heard to its end: in every game, the words from before and every big star, with
each clip as long as it is in the app (the longest takes 2.6 seconds), nothing that comes by itself begins over a word
still being said, not the praise of an answer, nor the word again after a mistake, nor the end card. The games that wait
for the word itself are played once more with every word 3.2 seconds long.

```bash
node tests/test-help.js
```

`test-help.js` plays every game as three children would. One touches nothing: the question comes again after 8 seconds
and something bounces, once more after 16, and then no more; of a story or a recipe half put in order, the last card is
said again, and «Ha upéi?» is written under it. One hurries: a new word, or a page of a story, is heard to its end
before «Upéi» turns to the next. One taps with no finger (a screen reader, a keyboard): no help is sprung on them, and a
clip waits until the screen reader has said what the tap did. The speaking games show their microphone before they go on
(«Ndeháma!», your turn, is said the first time it bounces, and once in a game), and their end card says «practicaste»
only to a child who used it.

```bash
node tests/test-recall.js
```

`test-recall.js` holds the words a night opens with («Nemandu'ápa?»): three, five from 3.º grado on, each of an earlier
night, never one the night teaches nor its picture, by ear only what can be heard, a word missed before the others and
then the one asked longest ago; and the last words of the grade before, one to a night until all have come back, by ear
only while that grade's voice file is there, each kept in its own grade's record. On the site the night opens on them
too where the board that asks them is still on its way, and not where one from before they were there has come. It plays
that game on every night and track, checks that the phone keeps when each word was last asked, that a word missed at the
first try in a game that asks each word twice is still one to go over when the game ends, and counts what it is for: of
the words with eight days of their grade after them, how many a child who plays every step once is never asked again,
and how many not a week later. And a grade played through, evening after evening: its path asks its words again (never
with a night left), three or five of them, every word of the grade in turn, the last night's too, others when it is
played twice in an evening; no star is won; and its end card, its × and the phone's Back lead to the path, beside an
older copy of the board as well.

```bash
node tests/test-path.js
```

`test-path.js` holds what a big star leaves on the path: the small stars of its best result beside it, one to three,
said in its name for a screen reader too, and what its end card says of them when it is played again. And, with
everything written played, which grade «Jugar otra vez» opens, and that each unit of a grade can be reopened there, its
last one too (but tonight's, while it has a night left). The path has a title on each of the 61 units: the unit's in
Guarani or, where it has none yet, its Spanish, marked as such.

```bash
node tests/test-shine.js
```

`test-shine.js` holds the celebration of a big star (Shine), on each one and every track, with motion and without: its
title, its line and its count are of that grade, its button waits until the star has landed, and it names the next grade
only when that one can be played. The rhea of 3.º grado wakes with its last star, never before it has landed, nor on
another star or grade; it is drawn with the star game's own shapes, and the line under the button says in which months
the sky has all of it, never that it is there tonight. And the grown-ups' card of a grade played through: on that grade
alone (not with every star lit and a night left), with the next grade's name, what the path asks again and the way to
the last unit's words.

```bash
node tests/test-star.js
```

`test-star.js` holds when a star is kept: as the card that gives it comes up, on every board that has one, once, and
what is then on the phone is what leaving the card writes. Leaving it does what it did before: the star lands on the
night's list, Mborevi'i walks on, a big star lights, also when another copy of the app wrote meanwhile; the card goes on
saying what it came with, and the app drawn again while it is up puts nothing back as it was. A game played again lands
nothing, and the words from before, which have no star, keep none. One tap too many does not take the card away before
it has been seen, nor the star just lit: no tap does in its first 0.6 seconds, nor a finger that drums where its button
is in its first second and a half; any other does, and the phone's Back at any moment. Leaving it cuts nothing that is
being said.

```bash
node tests/test-grownups.js
```

`test-grownups.js` plays the grown-ups' screen on the engine's own handlers: any written unit of any grade opened on the
path (all its nights and its big star open, in any order; the path stays on it, and the app opens on it again, until
«Volver al camino» or until all of it is played; Back leaves it open; the list says so and marks it), the grade changed
with everything played kept, and what the screen says of the child (each unit's state, the words learnt in the grade in
play and in no other, a bar only for an ability the grade has games of on this track, never more played than there are,
and 3.º grado's line on the scissors and the fire). The switch of the voice turns it off and on. A grade's last big star
lit before its unit's nights must leave the grade open: what Shine says and where its button leads, the sky, and the
unit's line. Beside an engine that cannot open a unit, the units must be a list to read. And «Palabras para practicar»:
the night last played first, each word once, each dialogue once, whole and in its order, with whose each line is, each
speaker saying the words beside it (in the words to go over too), the voice of every grade it lists asked for as it
opens, the tips on saying the words after all of them; and a unit's own words, played or not, with how many have no
voice yet, and the points of the MEC's program it covers, each with its pages as MEC.md has them. With another grade in
play the screen says how the child's own goes. On Android, in a tab, it says how to have the app on the home screen,
with a button only while the browser offers it, and asks once; the keys that make the app large on a class's screen show
in a wide window with a mouse, and «Imprimir» wherever there is one. It also holds the language of home that Preescolar
does not ask for (its path opens with none; a later grade asks for it before it is put in play, and until it is chosen
nothing changes; what its screen says of each choice), what is said where nothing can be kept, or over a newer version's
record (on the grown-ups' screen, the path and the last start screen; nothing on the canvas), what the first screen and
the grown-ups' say of working without a connection, with the iPhone's two steps in Safari, and the text about a mistake
that can be copied, which names the unit the path shows.

```bash
node tests/test-players.js
```

`test-players.js` holds several children on one phone, and the unit a grown-up opened: that what is kept of each child
is never lost nor mixed with another's. It plays the real App on the real engine, each copy of the app that is open in a
window of its own, all over one phone's storage; a copy hears of what another kept only when the phone tells it, as a
tab that sleeps. With one child, what is kept is compared letter for letter with what the version before kept, no other
key is written and no screen asks who plays. Then: a child added (the two animals, the grade, Back at each step, six at
most; on a phone with no room, or that keeps nothing, it says so and nothing has changed); two copies playing two
children, or the same one, or two games of one night, each kept; a child taken away or started over in one copy, and not
written back by the other, told or not, even when another child has that place, and that animal, since, on a phone whose
clock was put back in between; what a copy that was not told can still be asked (to add a child, to take one away,
«Empezar de cero», the error screen's «Abrir sin lo jugado»), with nothing of whoever is there now written over, wiped
or set aside (a «Sí» meant for a child who is gone is not taken for the one who has that animal now: the question is
asked again), and that a child who starts there has the phone's language of home and voice switch, not that copy's old
ones; the first child taken away, and down to one again, who goes on in every copy, with the night they were on, under
another animal too; a child taken away whole, or not at all, whichever of its writes is refused, and nobody else harmed
where the page is closed in the middle; what the error screen set aside coming back to its own child, or staying where
it is, and the page going on without it, where it cannot be set aside (what of it was not kept yet goes in with the next
thing that is), and that the page closed in the middle of that, or of «Empezar de cero», loses nothing that was played
and brings nothing back to a child who started over; a phone that fills up (what it did not keep goes with that child;
the language of home and the voice hold for whoever plays next as they were chosen last, in whichever copy, as do the
grade and the words to go over, and what was changed back is owed to nobody), or that comes to write nothing, where
nothing is taken away; storage that cannot be read for a moment, or that loses what it had while a child plays, whose
games are written again, whichever child of them it is; a list that is damaged, which leaves nobody out, nor gives one
the animal of another whose line is whole. A list or a record that a newer version wrote is left as it is, neither taken
away nor started over (that nothing is kept is said of that child alone), and a child added takes no number under which
anything is kept; the version before (`25adc67`, read from git; skipped without the history) reads and writes the first
child's record and leaves the others alone; beside an App with no board to choose on, and on the canvas, there is one
child, as before. Two children in Preescolar are asked no language of home; the first later grade that either of them
picks asks for it, once for both, and one is never taken from a child who has it. The unit opened is found again after a
reload, by its name when it was moved or renamed, also after a visit beside an older pictures' file that could not show
it, in its grade, each child's own, until it is put away or all played; another unit's words, read meanwhile, leave it
open, and are nobody else's. A child sent to a lower grade is told of new nights in their own, one who went there by
themselves only whose grade it is. And the screens: the nine animals (none like another, and a star for one that this
version does not know), picked only once their question has been there a second, the board drawn on its own, how high
its rows are in a short window, «QUIÉN JUEGA» with its two questions, where a double tap answers nothing, and what came
of them, what is set aside of a child and what a newer version keeps, another animal for one, whose the other screens
say they are, «Volver al camino», which is held, and what is said of the copied text about a mistake, which goes with
the child it was about. Chance is the same at every run.

```bash
node tests/test-docs.js
```

`test-docs.js` reads the records in `docs/`, which the site serves as they are: each is JSON and names no local folder
(no «/home/», «/tmp/», «/root/» or «scratchpad»: a checking run's own files are named by their file names, and said to
be the checking run's scratch files, not kept). Each says, in the same words, that programs made it and that no Guarani
speaker has approved it, as README.md and MEC.md do. And it holds `docs/g2-unit6-check.json`'s «voice» list, the voice
clips made or replaced for unit 6, to what ships: each entry dated, with how its clip was made, what was heard in its
MP3, its margins and the clip it replaced (or, for a held clip a listener let into the app, the mark that did); its clip
the same MP3 in every sound file that has the key, and the app's entry on the listening page, with the clip it replaced
after it as an alternate. It holds the page's ids too, since a listener's mark is kept under one: no two entries share
an id; the app's entry of a clip that replaced another has its audio's id, and the clip it replaced keeps the id it had,
which the record gives; a clip a listener let in keeps its own, and says when it was approved. Each clip made or
replaced for the unit since, and the one a listener let in, must have its entry (sa'yju, apyka, avati, Jajotopáta, ka'i,
«Che tĩ», the poem's «Oĩ peteĩ ype,», mbarakaja, mbyja, nambi and ryguasu), and each clip it replaced (`before`, and the
older ones in `earlier`, the oldest first: Jajotopáta's and avati's first clips) is found by its id: an alternate of the
key on the page, with that audio, which says after the gloss, word for word, that the app had it, by its age as the
record gives it, not as the page lists it: «la toma que la app tenía antes» for the one clip replaced, else «la primera
toma que tuvo la app», «la segunda…», …, and a take listed to compare (sa'yju's take 3) after its own words. So undoing
an install (the old clip back in the sound files and on the page, its entry gone from the record) fails it. Each entry
whose clip is in the app by the rule says in `firm_heard` what each of the four small changes was heard as, each the
entry's word as the check reads letters (the puso written ', case folded, *c* as *k*, every mark but the nasal one
dropped: óga is heard «oga»; and a puso the recognizer writes for a vowel's glottal onset, which the check forgives
where the word has none: «he'ẽ ikatu» is «Héẽ, ikatu.»), and its `firm` names each change with that form and quotes no
other but the word and its rivals: so an entry put back to a clip that was not firm (Jajotopáta's entry of 87d1604,
heard «jajotopãta» with 30 ms more silence before it) fails it. «Che tĩ», which a listener let in, is the exception, and
its entry says so. And the app's entry on the page says after its gloss what the entry's `page_note` says, word for
word: a cut names the phrase its `made` gives it is cut from, and «la de antes» is said only of one clip replaced. And
where its prose gives a margin as «the largest smallest margin (+X)» in `made`, X is the least of its `margins` and
`pre`; as «over «rival» +X» or «beat «rival» by +X» in `found` (the clip it replaced), X is that rival's margin in
`before`, and «its smallest margin +X» there is the least of those (the margins themselves are the recognizer's, which
`takes.py --installed` measures again). It holds `docs/held-voice-check.json`, the record of the held clips round of
2026-12-13, the same way: each of the 29 held keys whose new clip is in the app must have its entry, whose clip is in
every sound file that has the key and is the app's entry on the page, with its audio's id, and whose `before`, the held
take it replaced, is the page's `key#antes` entry with that take's id and audio, saying after the gloss «la toma
retenida de antes», with the held take's `why` and the marks made on it (each under that id); the eleven held takes a
listener marked «Suena mal» on 2026-12-03 have that one mark each, the others none. For both records, a clip an entry
replaced is heard, and is as long, as the page's entry for it says, and an entry is as long as the sound files' clip; a
page note that says the old clip is below («la de antes está debajo», «las de antes están debajo») has the clips it
replaced right under the new one, the latest first; and a clip cut from one of its own takes says so in its note
(«recortada de una toma suya»), and where the voice's sound was left out (al comienzo, al final), as its `made` gives
the cut's start and end. The record must account for exactly the 33 keys the page held that day: each is in its «voice»
or in its «still_held», where a key is still held on the page, under the id the record gives, and in no sound file, with
what was searched, its best take and why none was installed; and the page shows at most one alternate for such a key,
the one its record names (`key#nueva`), heard as the record says and saying after the gloss why it is not in the app
(«no es firme», or «su margen es menor de +2», as its best take is), and is the record's best take: made as it, heard as
it and as the word, as long as the record says, its cut.py command (`again`, the whole of it) the cut its `made` gives,
of the key's word (where it starts and where it ends, each where its `made` gives it: a cut from a phrase's start gives
only its end). A still-held key's best take has its own figures (its smallest margin, its first sign, firm exactly when
each of the four changes is heard as the word); the counts its `searched` gives (its takes, its phrases' cuts, the sixth
pass's, those past take 192, its own takes' cuts) and the count its `why_not` gives are its `counts`, no part more than
its whole, its phrases are those its `searched` lists, the routes of its sixth pass hold each of them and each phrase
and item its sixth clause names at the phrase rate or by its key, and those of its takes past 192 run over as many takes
as they count (and the search's figures for the sixth pass and for the takes past 192 are its keys' sums). Its takes and
cuts heard right are listed (`right`, the largest smallest margin first), as many as its `counts` give, each heard as
the word with its first sign, its smallest margin the least of its two, made as make_sound.py's schedule makes that take
of that phrase (its rate, its seed, the pause first or not; so is every take either voice record gives by its seed
(«seed» or «seeds», in any case, and its digits, with up to four other signs, or «no.», between them), in any text of
its entries: an installed clip's `made`, which gives one take, its clip's, an earlier clip's note, a still-held key's
best and its alternate; a carrier cut at the kind it, or its own cut.py command, names (unit 6's three carrier cuts,
from list runs of cut.py, name neither and are held at either kind's rate), a key's own take at the kind of its first
item in the inventory, as the tools take it, avati's factors a phrase's and its take's, and unit 6's sa'yju, a take made
off the schedule before the rule, with a seed of its key's schedule, a phrase's rate where its text has a space, and
that take's factor and pause; a take given in no form the check reads, or outside the entries, fails; and each cut an
installed clip's `made` says its clip is («cut from take T of «P» (…)», at a rate it names or not, or «cut from its own
take T (…)», however the sentence begins, with its ends, «, from X ms» and «, to Y ms», right after) is made again by at
most one cut.py command in it, of the key as cut.py reads its argument, the phrase or `--own`, the rate it names, the
take and each end, every one of the held clips' record giving one, and a clip that says there «The clip is take T of
make_sound.py's schedule (…)» saying `takes.py` makes it again, as that take: a clip that said it in other words, as
unit 6's avati's does, or gave an end in others, would not be asked for its command, its end or `takes.py`, and none of
the held clips does; and a record whose JSON is not an object stops the test with an error that names none), firm
exactly when each change is heard as the word, the first its best take field for field, and as many past take 192 and of
the sixth pass as those counts give. Its `why_not`, the clause of its `searched` on the takes past 192, and the search's
sentence on them are word for word what the builder of the record writes from those figures: a change under which each
one is heard otherwise, and what each was heard as under it, how many of a rate are heard as the word under three of the
four changes («5 of the 8»), the one phrase whose cuts had been heard exactly, and for a key with none, the forms heard
most and, for story page 3, the note on the voice (no sign for g̃'s tilde) the check holds word for word; so a claim the
figures do not make cannot be added or reworded (a test of the check's own makes a cut firm under the bar, which no key
has now, and holds the why_not written for it to the same checks; another holds the schedule's check to own takes of a
word of one kind, a phrase and a key the inventory gives two kinds, at their schedule and at the other kind's, to a
pause said wrong, a key the inventory lacks, each form the records use, the bound of sa'yju's search, an alternate's
ends, an installed clip's commands and the inventory's failures; and each record is checked again four ways: every seed
it gives made one more and a take put outside its entries, each text that gives a take said to be wrong and the outside
take said; the takes taken out of each `made` and of each best `right` does not hold, each said; each command that makes
an installed clip again made to make another take, each said; and in the held clips' record each cut.py command taken
out, each said; these last two ways pass over the three commands whose phrase holds a full stop, w:jagua oĩ tupa
ykére's, w:héẽ, roipytyvõta's and s:rape:5's, which the check itself holds). The forms its `why_not` says were heard
most are its `heard_most`, which the record cannot recount (the search's rows were not kept). Every entry's `first` is
the first sign of what it was heard as, its date the record's, and «the least under them» in its `firm` the least margin
it gives. And every id of the listening page is in `voces/ids.json`, the ids the page has had, with the audio it holds;
and `voces/ids.json`, read against git (the rule's first commit, `b0458cd` of 2026-12-03, and every commit that descends
from it), has every id their pages gave, each with the audio that came first along every line of the history that gave
the id (a page that gave it another audio descends from one that gave it this one: by ancestry, whatever order a merge
lists its parents in), and every entry of every ledger committed there, with its audio (a ledger only grows). It is
skipped, and says so, where that history is not all there: an archive, a shallow clone, a tree that is not its
repository's root, a repository without `b0458cd` (an unrelated history, or a rewritten branch fetched alone), or no
git; but in CI, which checks out all of it, a skip fails, and anywhere a history where `b0458cd` is there but not under
the tip (rewritten), a git that cannot read the repository, and a tree with `voces/ids.json` whose history lacks the
ledger's first commit, `c98c8bd` (squashed, rebased or rewritten), fail. It sees only what is committed: a squash made
after `c98c8bd`, of a branch whose commits gave an id one audio and then another, keeps only the last, and is not seen.

```bash
node tests/test-roles.js
```

`test-roles.js` recounts from the engine the counts each «voice» entry of `docs/g2-unit6-check.json` gives in `counts`
and says in its `role` (the held clips' record has none): in how many of 9000 plays of unit 6's first night (3000 salts
on each of L1, L2 and BI) the rhyme game deals the word as one of a round's two words or as a wrong card, and in how
many of 9000 attempts the unit's big star (`Check.dc.html`'s own `questions()`, every earlier unit lit) deals it as a
wrong card or the cue or right card of its rhyme question, a card of a line question, a word asked (by ear), or a card
beside another word asked; and, for an entry whose clip no sound file of 2.º grado has («Che tĩ», a word of Preescolar,
which unit 6 never deals), in how many attempts each big star of its own grade that asks it does (`other_big_stars`:
Preescolar's units 2 to 6, which the entry must give). Each track is counted in full, in a worker thread of its own
(about 45 s here on four cores, 70 s on two); each recount must equal the entry's count, and each count that is not 0
must be written in its role. So an entry's role put back to an earlier engine's (Jajotopáta's «19 of 2470»), or a count
changed, fails it.

```bash
node tests/test-voces.js
```

`test-voces.js` holds what the listening page (`voces/voces.html`) says under each clip, from the page's own `why()` and
`WHY` (its words for each finding of the recognizer), run on their own: in every case word for word, a listener's mark
first (an approved clip of the app «Alguien lo escuchó y lo marcó «Suena bien».», with «; su marca vale más que el
reconocedor, que …» when the recognizer found something; a clip marked «Suena mal» «No suena en la app porque alguien lo
escuchó y lo marcó «Suena mal».» when held, «Alguien lo escuchó…» when not, then « Además, el reconocedor …»), then the
recognizer's findings as before. Every code the page's clips carry and the voice tools write must have its words, and
every held clip's line must say why. A row says that the recognizer «lo oyó igual» only when the text it heard has every
letter of the clip's, marks too; «lo oyó casi igual» when only what it does not always write changed (an accent, a puso
before a vowel, the mark of a g̃). The page opens on the clips the app says, and the line over the list says how many of
the grade chosen wait for a person (one marked «Suena mal» waits for nobody), leads to them and there says what their
marks do. Every grade with clips must have its name on the page and its button in the filter of grades, and every clip
its Spanish. It also holds the marks' export at the page's foot: folded away, a read-only box with every mark as one
JSON array (`{id, data: {verdict, note, grade, key, text, at}}`, by id), «Copiar», and «No hay marcas.» with none; and
the page writes nothing but a mark. «Copiar» says beside it what happened, on every route a browser may take: «Copiado.»
when the clipboard took the text or the browser's own copy of the selection worked, «No se pudo copiar: el texto quedó
seleccionado.» when neither did; the text stays selected either way, and the line goes at each tap (so that a second
«Copiado.» is said again) and when the marks change.

```bash
node tests/test-sw.js
```

`test-sw.js` runs the service worker (`sw.js`) in Node, beside a network, a cache and a clock of the test's own. A file
the phone is sure to have (its address names its version, or it is React or a font) is answered by the copy at once,
which says which version it is, and nothing is asked, whatever mark a deploy gave it and however full the phone is; a
copy that is another version than the address names, or cannot be read, is asked for, and the next visit is right. The
start page is the one the site has today, never one that the browser kept, whatever the phone's clock says. Once after
each deploy the site is asked for the size of each file whose copy is from before it, and a copy of another size, which
the page's list did not tell of, is asked for at the next visit. On the days that follow no size is asked for, whichever
of the site's servers answers (their `ETag`s for one deploy are seconds apart); a look taken minutes after a deploy is
taken once more at the next visit, for a server may have been behind. With a connection every other file comes from the
network and its copy is kept; without one, with a request dropped, or where the site is in trouble, the copy answers; on
a line that is up and answers nothing the copy answers after six seconds, and the next files at once for a minute.
Whatever breaks a visit off (a full phone, a browser closed at any step of the writing, an answer cut in the middle),
every file keeps a copy, so that the app still opens without a connection; so do the copies an earlier worker kept, as
this one takes over, on a phone with room for one file more or for none, and its mark is there from the moment it
begins, so that no later visit sets them aside again. And on a phone with no room for every file it tries which one
gives way to which, in what order, that no more go than it takes, and that what went for nothing comes back.

```bash
node tests/test-files.js
```

`test-files.js` holds the files that never change under their names, React and the fonts, which a phone that has them
does not ask for again: each is what it was, by its SHA-1, when its name was first used, and a new version of one takes
a new name. Which files those are it reads from `sw.js` itself; and it checks that whatever asks for them does so by
names that are there (`runtime/fonts/fonts.css` for the fonts; for React three places of `index.html`,
`runtime/board.html` and `tools/render/site-images.js`, all by the same two names). It holds the list of the app's files
in `index.html` as well (`window.__tpFiles`), by which a phone knows what has changed: every board, the scripts the
boards list, the runtime and the list of the letters, each with the version it has. Where that fails,
`node tools/files.js` writes the list again, and the commit takes `index.html` along. What that tool overlooks, the test
finds: it looks for the files itself, by every name of a file that the page and its boards have, and works out each
version again. And it checks that a file's version is the same where Git, or an editor, writes the line ends of Windows
(`.gitattributes`).

Six files there are no tests of their own. `tests/child.js` plays the boards on a clock and a sound of its own for the
tests that play as a child does, `tests/answers.js` tells four of them which answer is right, from what a child hears
or reads and from the lesson, never from the board, and `tests/records.js` holds a record's clips for test-g3-unit1.js,
`tests/settled.js`, test-greetings.js and test-docs.js, and tells the tests of the lessons which words a listener has
taken the clip of since (`marks.py`, further on); `tests/test-records.js` tries it on small trees of its own, with a
mark applied, taken back or left half applied. `tests/settled.js` holds a unit to the record of how its Guarani was
settled, for test-g3-unit2.js and the tests of the units after it. `tests/snapshot.js` takes the snapshots of
test-lessons.js, test-sky.js and test-pics.js and tells what is no longer as they have it.

```bash
node tests/faults.js --site
```

`tests/faults.js` tries the tests themselves. It puts small faults into a copy of the app, one at a time (a picture that
is another word's, a mistake that sounds like a right answer, a sun that rises in the west), and the test named beside
each must fail: one that says «no problems» with its fault in place does not hold what it says it holds. The project
itself is not touched. It takes about ten minutes; the faults that only a browser shows, most of those of `index.html`
and some of the runtime's, are tried only with `--site`, one after another, more than an hour more. To run before a
release, and after a change to a test or to what one holds: with words after it, it tries the faults that have one of
them (`node tests/faults.js jars`), `--share=1/3` tries the first of three parts of them (GitHub gives each part a
machine of its own), and `--list` names them all. A fault whose text is no longer in its file is told too, to be written
again, and so is one that sets its test going without end: such a test is ended after ten minutes.

```bash
node tests/test-clips.js
```

`test-clips.js` decodes every clip of every sound file (and of the listening page) with the Web Audio API in Chromium,
and checks each clip's length against the one written beside it, so that a clip damaged on its way into a file never
ships. It needs Playwright's Chromium, as the tools in `tools/render/` do, but no server. Playwright is not in the
repository (there is no `package.json`); from its root, this gets it, and the Chromium it drives:

```bash
npm install --no-save playwright@1.63.0 && npx playwright install chromium
```

GitHub runs `.github/workflows/ci.yml` on every push (`main`'s too) and every pull request, but for one whose last
commit says «[skip ci]»: nobody checks that one, though the site goes live all the same. So the last commit pushed to
`main` never says it.

It runs `node tests/all.js`; the voice check's 175 tests (`tools/audio/test_make_sound.py`, once
numpy and scipy are installed at `tools/audio/requirements.txt`'s versions: its tests on waves run
there, and the MP3 step's only where ffmpeg has LAME; GitHub's Ubuntu images list no ffmpeg, so that
one test is skipped there, saying so); and, in Chromium, `node tests/all.js --screens`: five nights
played through the site's start page (`walk-site.js`: 1.º grado's first, the first
of 2.º grado's unit 6, 3.º grado's second and the last two of its tales), every pass of `overflow.js`, every game of
every written night drawn as short as its board says it can be, with the voice on and off, nothing past its floor or
over another thing (`fits.js`), that `site/og.png` is the picture `site-images.js` draws now, and `test-clips.js`. The
flow tests are all twelve, and besides its own sample a board is run on the steps that `all.js` lists: the games, texts
and big stars of 2.º grado's unit 6 and of 3.º grado's units, and the words a night opens with.

Last come eleven short parts of `site-checks.js`, those that hold what the start page promises to small fingers and
worried parents (`node tests/all.js --site 'part 9'` and so on; two minutes here, two at once): the share tags and the
icons (9), «Abrir sin lo jugado» (25), what is said when a file is missing from the site (28), the grown-ups' door that
no tap opens (38), the space bar (51), a finger that slides, or another that rests on the glass (57), the button that
shows the whole of an enlarged page again (58), a screen that has not come to the phone, which says so, with the way
back, while the rest plays (65), the grown-ups' screen on paper and its button for the home screen (69), the «de 1 a 3
megas» of a first visit, and the app without a connection after it (72), and the browser asked to keep the stars (73).

GitHub's runner lays text out as Chromium does here with `--font-render-hinting` `medium` or `full`: headless Chromium
hints in full unless told otherwise, and nothing tells it otherwise there (here, a launcher script passed it `none`). It
also draws that text with colour fringes, which Chromium here does not (see «Sharing the link»), but they move no line's
width. So its first run of `--heads` found 3.º and 4.º grado's unit 6 titles on two lines in the path's header (which
now measures its title again at the size it draws it at), and `HINTING=full node tools/render/overflow.js --heads` shows
here what CI sees (`HINTING=full` for `fits.js` and `site-checks.js` too).

On demand (Actions, «CI», «Run workflow», each with its box ticked, `site_checks` and `mix_check`), each in a job of its
own, all at the same time: `tests/faults.js --site` in three shares (about 40 minutes each) and `node tests/all.js
--site` (about 20 minutes), both by the first box, and `tools/render/mix-check.js` (about half an hour), the phone
having `main`'s files. Canvas parity cannot run there, since the canvas's runtime is not in the repository. The
workflow's actions (`actions/checkout`, `actions/setup-node`, `actions/setup-python`) are v7, which run on Node 24. The
workflow publishes nothing: GitHub Pages serves the branch as it is, so a check that fails never keeps the site from
going live.

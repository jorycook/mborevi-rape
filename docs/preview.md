# Previewing locally

Serve the repository and open it in a browser:

```bash
python3 -m http.server 8766
```

- http://127.0.0.1:8766/ is the whole app, as on the public site.
- http://127.0.0.1:8766/runtime/board.html?b=Meet.dc.html is one board on its own.

After any change to a board, a script of `project/`, `runtime/dc.js` or `runtime/fonts/fonts.css`, `node tools/files.js`
writes the file's new version into `index.html`, and `node tools/files.js --check` says whether the list there is right
([Without a connection](offline.md) tells what it is for). On this server a change shows at the next reload even before
that: it gives its files no `ETag`, and such a server is asked for every one of them.

The screenshot tools in `tools/render/` use Playwright (see [Tests](tests.md) for how to get it), open the boards with
this project's runtime, and write to `render/`. Their Python helpers, `parity_diff.py` and `site_icons.py`, need Pillow
(`pip install pillow`).

- `node tools/render/render-one.js Home.dc.html` takes a screenshot of one board.
- `node tools/render/overflow.js` reports anything a board clips; then, in two phone windows smaller than the drawing
  (360×560 and 390×664), each screen's scale, its smallest text and the controls whose tap area is under 64 px of the
  drawing (the screens around the path, the last start screen and the path also where nothing can be kept, the order
  game on 1.º grado's story night, the games with a listen button under the picture: Meet, Letters, Build, Say and
  Story; then the path on a unit a grown-up opened, whose card has two buttons, and on a grade whose voice could not
  come, and, with several children on the phone, the animals asked for as one is added, the grade asked for that one,
  the board that asks who plays with six of them, the path with the button that leads to it, the grade, the language of
  home and the words, with whose they are, and the grown-ups' screen as «Quitar» asks once more, and the figure of each
  grade with the list of its units, each of these again with its text 1.3 times larger). On these it also looks for a
  line of the title on Mborevi'i, or on the animal beside it, for tonight's star under the path's card, and for a line
  of text cut by its own box or by one around it (the tail of a «y»). On every board and screen it also looks for a star
  of the sky on a line of text (a dot by a letter reads as one more mark; the path and the sky of grades, whose Milky
  Way carries its dust under their labels, are left out), for a line Mborevi'i says that something is drawn over (his
  bubble in the catch game, on a night to read and by ear with the voice off), and for anything drawn past the sides of
  the card it stands in. A screen is measured at rest, the motions that end put at their end first. Then 2.º grado's
  unit 6, in those two windows and in one of the drawing's own size, with the voice on and off, screen by screen as a
  child gets through them (the rhyme game's rounds, the poem's hidden word and then the word written in, a run of the
  tongue twister, Mborevi'i's turn in the song and the child's greetings in its third round, each game's end card, the
  first game's text card, every question of the big star and its end card, Shine on the grade's last star); there it
  also looks for anything the screen clips, text under 12 px (the size of the line under every game's title), a line of
  syllable chips on more than two rows, a row of the text card whose Guarani takes more than two lines and «Ehendu raẽ»
  live while a round of the tongue twister or the song is under way (it rests then, dimmed), and keeps each screen in
  `render/overflow/`. Then 3.º grado's unit 1 in the same way, in the same three windows: a thing's card with its task
  under it, what a task needs, the house at night, the recipe in order, the sentence and every question of the big star,
  each as it opens, after a miss, answered and at its end, each of the night's sentences whole in its boxes, then its
  star on Shine and the path once all that is written is played. Then 3.º grado's unit 2, the same way: the words from
  before that open a night, every page of its two tales, the guess, the pictures in order, each question of the map with
  its page open, the story a child makes and tells, and the big star. Then its unit 3 (its cards, each firefly and the
  jars with one light more, the missing letter in each word, every line of its dialogues, the big star), its unit 4 (the
  morning's steps, every sentence of the day and its sky, each sentence to build, the dialogues, the big star and the
  path after it), its unit 5 (every page of its two legends, their guesses and their end cards, why somebody does what
  it does as each deed is asked, missed and answered, the rhea put together star by star, awake and at its end, the map
  of both legends, the talk, the big star and the path after it) and its unit 6 (the poem with its window shut and open,
  every clue of who lives at each window, the eight riddles with each clue, their help, their answer told and named, the
  riddle a child makes of each of the six animals up to its paper, the poem a child makes, the big star, and Shine and
  the path with the whole grade played). Then every big star that can be played (the 26 of Preescolar and 1.º to 3.º
  grado), with the voice off, played to its end card in the two phone windows: a star of the sky on the card's lines, a
  line Mborevi'i says covered, anything the screen clips. Then the path's header (the unit's place in its grade, its
  title, its Spanish, or that alone where it has no title in Guarani yet) with each of the 61 units, those of the grades
  still being written too, in the three windows of the unit 6 pass: each unit is shown reopened by its big star, where
  Mborevi'i stands closest to the header, and no line of the header may reach what is drawn of him (raised by the 4 px
  of his bob or by his hop, whichever is more: the rise of the path's hop keyframes, read from `Main.dc.html`), a star
  of the path or another control; each title in Guarani is on one line, at 18 px or more. The small stars each lit big
  star keeps must show whole, also those of the star that begins the path, right above the night's card, with the card
  of the unit's first night, the tallest. In the window of the drawing's own size it also focuses the title as the
  keyboard does, on each unit whose ring meets Mborevi'i (1.º grado's units 1, 2 and 8, 2.º grado's unit 4): where the
  ring's line crosses his drawing it must be drawn over him (the pixels with the ring, without it, and without it and
  him), and a tap where the header meets his tap area must reach him. And it holds every font file back from the first
  request and lets the fonts in one family at a time (Nunito, then Baloo 2 while Andika is still loading, then Andika)
  on 2.º grado's unit 6 and 3.º grado's unit 1, whose headers change most as they come in: after each, the measure the
  path keeps (the title's size, where Mborevi'i waits by the big star) must be the one a fresh measure gives. Then the
  sky's sheet of units of every grade with nights, every unit lit, in those three windows: no unit's name broken, each
  at 12 px or more; and the sky itself with that grade the child's own, its letters as they are and 1.3 times larger: no
  grade's name on another's, none behind the card or under the header, nor its figure. Then the pairs game's word cards,
  in those three windows: every word of every night that has the game on some track (43 of them), face up three to a
  game on a reader's night, none broken, none past its card, each drawn at 12 px or more (the least font size of it, its
  first letter and its first line, as the transforms it is drawn through scale it, so that a word an animation's frame
  shrinks counts at the size it is drawn: in 3D where a box keeps its children's 3D, `preserve-3d` with nothing that
  draws it flat, and not drawn at all through a transform that cannot be inverted, such as a scale of 0 on any axis),
  whole (opacity and ink, 0.9 or more; the ink's alpha the strongest of its fill's and of what else draws its letters, a
  shadow's or a stroke's colour, or its background, counted whole), at a contrast of 3 or more to its card (WCAG's bar
  for large text; read from its pixels where its colours alone do not give it, its ink, where the word drawn and the
  word hidden differ, against what is behind it, in each eighth of it across that holds a twentieth of that ink (each at
  least 8 px wide: a narrow word has fewer parts), so that a part of it drawn near the colour behind it counts where it
  fills about as much: a filter that changes colours, a backdrop filter, a blend mode, a background image on the card or
  inside it, a face that lets what is behind it through, what its card draws itself, its `::before` or `::after`, its
  letters drawn with their background, a shadow or a stroke, or a box drawn over it; and then shown, its ink at least
  six tenths of the pixels its letters cover drawn plain, in black and in white (without a box drawn over it), and four
  tenths in each eighth of it across, so that a part of it drawn in the colour behind it counts), neither mirrored nor
  turned (by more than 5°, written down the card, or turned along an offset path, a `path()`'s way read where the word
  is on it), blurred, cut by a clip-path or a mask (one that leaves its letters as they are drawn without it, as rounded
  corners do, is not counted), nor covered (what the page's hit test finds at the middle of each of its lines must be
  the word or inside it, the word made to take taps while it is asked: not its own card's face, a box inside the card or
  one over it, unless the word shows through it, three quarters of its ink or more in all and in each eighth of it
  across, as its pixels with that box and without it say), no card on another, and nothing clipped (past the screen's
  clip on any side, or past its padded content box at the bottom), measured as a child who asked for less motion sees
  the game (each word card focused too, as a tap leaves it and as the keyboard does, every card measured then, and the
  pairs found, every card matched), and as one who did not sees it held: dealt with motion on and turned face up twice,
  at once and again once the deal is at rest, what ends within a minute ended (so that what a deal and a turn start,
  their animations and the transitions of a card's colours, are there to hold), every animation that ends at its end (an
  end frame it keeps), each endless one at each point of its cycle (eight, and each of its keyframes, its delay counted,
  a negative one too, whichever way it runs; one a script made with an easing of its own or an iterationStart, where its
  progress crosses each point, and at its least and most, its way back too where it alternates), a first frame an
  animation holds through a delay (which may be drawn faint through a wait of a second or less, a card waiting to come
  in: a missed pair turns back after a second, so that a word faint through a longer wait would not be seen at all on a
  miss), the frame a second after the turn, on the page's clock (so that a word that comes in more slowly, not whole
  when a missed pair turns back, counts, and what began before the turn is held where it is then, while what the turn
  starts, a frame or two after it, counts from it), one longer than a minute at its end, and what a card focused (both
  ways) and the pairs found start, held the same way (its first frames through a delay, each point of an endless one's
  cycle, its end). Before each window's games it reads afresh two words of known colours on fixture cards of its own, on
  a page laid out as the app's, one drawn by its fill and one by a shadow alone, each within a tenth of the contrast
  their colours give, nine tenths of their letters' pixels or more shown, so that every run, CI's too, reads pixels,
  which none of the app's words needs. Not measured: the frames in the middle of an animation that ends but the one a
  second after the turn, perspective, a word's own `::before` and `::after` (the hit test finds the word there), a box
  of the card's own drawn under the word in its colour where nothing else calls for its pixels, a shadow that doubles
  the word in a near colour (each copy of its letters contrasts), what a tap itself draws (`:active`, `:hover`, a class
  it adds: the cards are turned through the board's state), a box drawn over a word that lets taps through
  (pointer-events none), which the page's hit test does not see, a box over a word away from the middle of its lines, a
  part of a word drawn behind its own card's face (as a card tilted in 3D can draw it), a focus style that applies only
  with motion and starts nothing, and what the page itself starts after the turn (from a timer, or at another
  animation's end), unless it has started when the frame a second after the turn is held: a few frames after the turn on
  an idle machine, later on a busy one, so that what is said of such a page can depend on the machine. And the limits of
  the pixels, which none of the app's words needs read: a part of a word drawn near the colour behind it is not caught
  where it fills less than about an eighth of the word across (one pale letter of a long word) or lies under another
  line's dark letters; thin strokes read low in contrast, the thinner and the smaller the lower (of 14.95, Inter 300 at
  12 px reads 7.6 and Inter 100 at 20 px 3.5), so that a dark word in thin type can be said low in contrast (Andika, the
  app's, reads exactly at 16 to 26 px); a shadow counts as whole ink however blurred, so that a word drawn by a glow
  beside a faint fill is not said faint; a word drawn by a shadow set off from its letters is held to its letters where
  its fill would draw them, so that one set off by more than a few px is said partly not shown; a word whose style a
  script sets again while its pixels are read is said low in contrast; a card tilted in 3D is measured less its borders
  whole, so that a word a px or two inside it can be said past it; and a reading ends a CSS transition held at that
  frame on a box it touches, which then shows its end. In the one game that leaves exactly two cards face up and none
  matched, purahéi alone, Mborevi'i recoils at the miss (380 ms), and his box goes up to 4.5 px past the screen's padded
  content box at the bottom, more than a px past it for about a quarter of a second at most and past it at all for up to
  370 ms of the recoil, as the phase of his bob falls, and up to 10.7 px past it on the left (inside the 16 px of
  padding there), more than a px past it for about 0.3 s and past it all through the recoil, but never past the screen's
  clip (5.3 px inside it at its closest): nothing is cut off in play. On every board and screen it visits it also looks
  for a word broken inside a line (a run of letters, with ' or ’ inside it, whose boxes, as a Range gives them, lie on
  two lines: «Mymbakué / ra»). It exits with code 1 when it finds anything clipped, a tap area under 64 px, a star on a
  line, a line covered, something past its card, a word broken, text too small, a line on too many rows, «Ehendu raẽ»
  live during a round, a header on Mborevi'i, a star or a control, a title in Guarani on two lines or under 18 px, a
  screen's title on who stands by it, tonight's star under the card, a grade of the sky behind its card, under its
  header or on another, a line of text cut by its own box or by one around it, the title's ring drawn under him or a tap
  there not reaching him, a header's measure kept stale as a font comes in, a big star's small stars covered, a word
  card's word not drawn, past its card, under 12 px, faint, low in contrast, partly not shown, mirrored, turned,
  blurred, cut or covered, a card on another, a game's word cards face up not one for each of its words, an animation it
  cannot hold, its pixel reader reading its fixture cards wrong, a long phone's window that the drawing does not fit, a
  screen or an end card it cannot reach, or an error the page throws in those last ten passes. `--boards`, `--screens`,
  `--unit6`, `--g3`, `--tales`, `--jars`, `--day`, `--legends`, `--riddles`, `--ends`, `--heads` or `--words` runs only
  that pass: every board on its own, the app's screens in the two phone windows (and whether the drawing fits a long
  phone's), 2.º grado's unit 6, 3.º grado's units 1 to 6, one pass each, the big stars' end cards, the path's headers,
  or the sky's sheets of units and the pairs game's word cards; several commands with a pass each make the whole, at
  once. A name after it looks at that screen of the unit alone (`--jars Check+two`), and a name with no pass at that
  board (`Jars.dc.html`); a name that is not there is said, with exit code 2. CI runs every pass on every push but one
  that says «[skip ci]» (`node tests/all.js --screens`). `HINTING=none`, `slight`, `medium` or `full` launches its
  Chromium with `--font-render-hinting=` that value (unset, nothing is passed; any other value stops the run, with exit
  code 2). Where fonts are hinted, a line's width does not follow its size in proportion: GitHub's runner lays text out
  as `medium` or `full` do here (headless Chromium hints in full unless told otherwise; the colour fringes it also draws
  move no width), so `HINTING=full node tools/render/overflow.js --heads` shows what CI sees.
- `node tools/render/fits.js` opens every game of every written night on a board as short as it says it can be drawn
  (`data-need` on its root, what a small phone's window makes of it; see [The public site](site.md)): each round as it
  opens, after a miss, answered, and the end card, with the voice on and with it off, when a hint or a written line
  needs more room; and so tonight's list, with nothing played yet and with all of it, and the screen of a night's star.
  It tells, for each game, the least room left above its floor, and exits with code 1 when something goes past it, when
  something lies over another thing (a button that a tap in its middle does not reach, a text under his bubble), when a
  text goes past the side of the drawing, when the end of a game was not looked at (its board calls it by a name that is
  not known there) or the page throws an error. `node tools/render/fits.js g2:L1,g3:L1 pick,say` does only those grades,
  tracks and games (`g2:L1:off` with the voice off), and `HEIGHT=780` measures all of them at that height: how the
  number on a new board, or a changed one, is found. What a game asks changes at every play, so each is opened with
  three deals, always the same; `DEALS=30` opens it with thirty, which is to be done once for a new game, or new
  lessons.
- `node tools/render/walk-app.js` plays a night of the App board like a child would. `SITE=1 node
  tools/render/walk-site.js` does the same through the site's start page, then plays four more nights there: the first
  of 2.º grado's unit 6, from the path with units 1 to 5 lit (kept on the device as a child's would be), with the text
  card after the words, the rhyme game and the poem with its hidden word; 3.º grado's second, with the things that turn
  on and off, the house at night, whose instructions it does, and the evening's talk; the second of its tales, with the
  monkey and the jaguar page by page, the guess before the end and the map; and the third, with the race told in turns
  and a story made, told and told again, and then the unit's big star. `PART=1` to `5` (with `SITE=1`) walks one of the
  five alone, so that they can go side by side. Both exit with code 1 when the walk stops (or cannot start) or the page
  throws an error. Through the site it stops, too, at a night of which nothing was heard (no clip with a sound in it
  started, joined to the loudspeaker), and when the app's own letters (`runtime/fonts/`) have not come.
- `node tools/render/site-checks.js` checks what the site adds: progress kept (also across lessons put in, taken out and
  renamed, with two copies of the app open, and in a browser that keeps nothing), the phone's Back (also with Chrome's
  own Back button, through a small test extension), short windows and phones held sideways, a screen that fails to load
  or breaks, «Abrir sin lo jugado», a slow connection (also one that sends the boards one after another, over HTTP/2),
  what a phone that has the site asks for on an ordinary day (the start page alone) and after a deploy (that page, and
  of all the rest what has changed; also where the site is caught between two versions, where somebody changed a board
  and did not renew the list of the files, and with no list at all), the first screens first (the first one there while
  the boards of the games are still on their way; a game tapped before its board says «Ya viene…» and then opens by
  itself; one whose board does not come, or is broken, says so), who goes first after that (those boards and `sw.js`
  before the voice of the grade; the worker asked for again where the line dropped it; each board read while nobody
  touches the screen), no connection at all (a second visit, a reload, a deploy, the start page under either address, a
  new `sw.js` whose copies go under another name, the kill switch, «Probar de nuevo», also tapped twice, or in a visit
  that broke off; and the visit that brings a new worker, closed as it sets the copies aside, broken off at the runtime
  or at the boards, or on a phone with little room, or none), a start page that breaks off halfway or goes silent (on a
  first visit too), a request dropped while the worker is in charge (its copy marked and asked for again: dropped twice,
  the deployed engine runs; every time, the copy is taken and the version mark says so; offline, or once the line is
  down, the copies are taken at once; a new legend beside older copies of the scenes, of the question map and of the
  voice), a line that answers nothing, a voice file late (in Meet, Build and Letters), stalled (also with the service
  worker in charge), failed (its words written, the path saying why, and all of it gone once the file comes) or with a
  damaged clip, the loading screen and its bar, the fonts a first visit loads, no JavaScript, the iPhone's silent switch
  (simulated), the share tags (and that the share picture names what can be played, at an address with a version, and is
  the picture `site-images.js` draws now), the grown-ups' press-and-hold (also held by touch, with the browser's own
  Back, with reduced motion, and by the keyboard, whose hold let go elsewhere opens nothing), «Voz apagada» (a hold
  opens, filling its own ring, also with reduced motion; a tap does not) and the crossed-out speakers, the child's own
  grade and the sky's pick then «Jaha!», a grade still being written, a grade played through (it offers a grade with
  nights left, and with everything written played the sky opened on its sheet of units; one still being written offers
  its nights again), a child sent to a grade below their own while their own has nights to play (the line and the second
  button on the path, and the sky's pick; one who went there by themselves reads no such line), the beat of a tongue
  twister (with the voice off its tap still sets the iPhone's media playback, and a page put aside stops its ticks and
  its lights), a unit reopened from the sky's sheet and Back from it (also a unit of another grade), the language of
  home and the grade changed from the grown-ups' screen (what was played is kept; Back changes nothing), a unit opened
  from it (all its nights open; a reload keeps it, Back leaves with it open, a tap on «Volver al camino» only says to
  hold it, and held it puts the unit away, by the keyboard and by a screen reader's second tap too, the focus then on
  the path's title), small and long phones' windows (the path whole with nothing to scroll, the grown-ups' lists as wide
  as the window lets them; in one shorter than the drawing its empty edges cut, nothing cut that scrolls, and each game
  as large as its board can be; its ground, which goes on beside a narrower drawing with no edge to be seen), the note
  beside a phone held sideways, the grown-ups' screen and the words to practise on paper, the button that puts the app
  on the home screen, «Palabras para practicar», the iPhone advice (its two steps, in five windows, Mborevi'i asleep and
  awake, and that it covers nothing), what the family is told where nothing can be kept (the last start screen's line,
  the path's chip, which opens the grown-ups' screen when held), what a first visit in each grade downloads, against «de
  1 a 3 megas», and that each opens offline then, when the browser is asked to keep the data (in a tab only a browser
  made on Chromium, from the first star on), what the family reads with letters 1.3 times larger (the first screen, the
  chip, the last start screen and the long titles, nothing over anything), what a game shows with its letters made
  larger while it is open (all of it, no word smaller than before, a picture to see on every card, a sentence on its own
  card, and what is written in Mborevi'i's bubble over no picture there is to choose), the three answers to what is
  spoken at home, all in sight with them (in a family of several children too), what letters twice as large leave in its
  place (the syllables on their stars, the numbers on their discs, the button after a big star, the lists' titles, each
  grade's figure in the sky), a screen's title clear of the status bar that a phone draws over the page, the newer games
  played to their end with Back keeping their star (¿sí o no?, the catch, and the order game, whose question Mborevi'i
  asks as it opens), the app in a high-contrast theme, by the space bar, and in a browser whose zoom is on as it opens,
  a page two fingers enlarged (a round button shows the whole screen again), a tap heard while a thumb rests on the
  glass or as the finger slides, the grown-ups' door for a screen reader's tap, the keyboard kept in the sky's sheet, a
  star that does not open yet and shakes when touched, the words from before that open a night, a child who listens,
  taps ahead or does nothing (a word heard to its end before «Upéi», the next one said to a screen reader, a question
  asked again twice and then silence), the listening page (its marks kept, copied, and sent nowhere), a deploy cut
  halfway on a phone in the charge of today's worker and of the one before, several children on one phone (one added by
  the animals, with Back at each step; each on a path of their own; the button on the path and the board that asks who
  plays, aloud; a reload, Back and no connection; «Quitar» and «Empezar de cero» asked once more, with no «Sí» under the
  finger that asks, and nothing to tap under it where the answer was; two taps half a second apart on what brings the
  animals, which pick none; away from «Para grandes» and back to the same button; the cards of the board cut through in
  a short window; the first child taken away while another page is open on them; a phone with no room), a deploy on a
  phone with hardly any room left, a finger that goes on tapping through a big star, a second one that taps a corner of
  it all the while, a palm laid on two of its cards (it chooses neither), and the path where all of these meet (its top
  with two children and something to say there, and the words of its card's two buttons, with larger letters too; a
  second child in Preescolar, asked no language either; the words of one unit read while another is open: they and its
  card say that the voice could not come, and the card keeps «Volver al camino»). Its checks, more than 350, take about
  50 minutes; `ONLY=1-12,40` runs those of its numbered parts alone, so that the whole can be split over several
  commands at once. It runs them without a connection on a server of its own, which serves the repository as GitHub
  Pages does.
- `node tools/render/mix-check.js` (on demand, about half an hour; in CI, «Run workflow» with `mix_check` ticked) checks
  old and new files mixed on a returning child's phone, as the service worker mixes them when a request drops after a
  deploy. `main`'s files and the working tree's are served one after the other under `/mborevi-rape/`, on a server of
  its own; a phone visits `main` first (its worker, and a copy of every file); then, for each file the site loads (every
  board, every engine script and voice file, the runtime, the start page), it visits the new files while the server
  drops that file's requests, so that the worker answers with `main`'s copy, and walks the steps where that file counts
  (a board, those that draw it; a script or a voice file, those that ask for it: a visit with nothing failing tells
  which, and `STEPS=all` walks every step for every file): a 1.º grado path, tonight and its first game, the first game
  of a night of Preescolar and of 2.º grado, every game of 2.º grado's unit 6 and its big star played to its end, each
  game that 3.º grado's units 1 to 6 bring and their big stars (which no path offers beside an engine that has none of
  their games), and Shine. Also with the engine and the lessons failing together, and offline after a visit where the
  engine failed. It exits with code 1 on «Algo no salió bien», «No se pudo abrir la app», a page error or a screen that
  does not become usable within 25 s. A file that the version before did not have is another case: the phone has no copy
  of it. While a new board's requests fail the app must open all the same, and the game that is that board say that it
  has not come to this phone; once the line is back «Probar de nuevo» must draw it there. While a new engine script's
  fail the page must say it could not open, and once the line is back «Probar de nuevo» must open the path. `OLD` and
  `NEW` (a git ref or a folder; `OLD=origin/main` where the checkout's own `main` is behind the site's), `WORKER=new`
  (the new `sw.js` in charge first), `DROP=1500` (the requests fail only in the first 1.5 s of each page load), `ONLY`,
  `JOBS` and `PORT` change what it runs.

The tools expect the server on port 8766; `BASE=http://127.0.0.1:8768/` points them at another. On the site the boards
of the games come once the first screen is there: a tool that opens a game by itself, faster than a finger would, waits
for all of them first (`boards` in `tools/render/url.js`).

With `CANVAS=1`, the tools open the boards the way the design canvas does instead. That needs the canvas's own runtime
saved locally as `project/support.js`. It belongs to claude.ai and is not in this repository: without it, leave out
`CANVAS=1` and `parity.js` (CI runs neither). `parity.js`, then `parity_diff.py`, use it to render every board on both
runtimes and compare them pixel by pixel, then the screens of 2.º grado's unit 6, each board showing that step
(`window.__tpSample`) after the same taps on both (the rhyme game, the poem's hidden word, the tongue twister and the
song with their end cards, the three text cards and the five questions of the big star), those of 3.º grado's unit 1 (a
thing's card with its use, what a task needs, the house at night, the recipe, the sentence, the evening's talk and the
five questions of its big star), those of its unit 2 (a tale and its guess, its pictures in order, the map, the story
maker, the race in turns and the big star), those of its units 3 and 4 (a card whose letter is marked, the fireflies,
the missing letter, a dialogue, a card with a sentence, the morning's steps, the day, a sentence to build and the big
star), those of its unit 5 (a legend and its guess, why somebody does something, with the voice on and off, the map with
why and how somebody feels, a part's card, the rhea of stars asleep and awake, and the big star), those of its unit 6
(the poem's card and its window, who lives at each window, a riddle guessed, a riddle and a poem of the child's own, and
the big star) and the words a night opens with. `parity.js` exits with code 1 when a board throws on this project's
runtime; `parity_diff.py` when a pair differs by more than 1 % of its pixels (sub-pixel text alone differs by up to
about 0.3 %), when its two screenshots differ in size, or when the board threw.

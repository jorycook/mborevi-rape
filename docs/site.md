# Play it online

**https://jorycook.github.io/mborevi-rape/** opens the whole app, on a phone or a computer. GitHub Pages serves the
repository's `main` branch as it is, with no build step:

- `index.html` starts the App board and scales it to fit the screen. The drawing is 390×844. In a window shorter than
  that for its width, most phones' in a browser, the room goes first that the drawing keeps for a phone's own bars (36
  px above, 20 below, less what the phone itself draws over the page); then a board that says how short it can be drawn
  (`data-need` on its root) is made that short, its pictures a little smaller where they must be, so that it is drawn
  wider: at 360×640 a night's first game fills the width, where a tenth of it was left empty on either side. («¿Sí o
  no?» asks for more height with the voice off, when his word is written in his bubble: it would lie on the two
  answers.) On a phone set to larger letters a game gets the height that its lines need as well (below). A board that
  says nothing is drawn whole, and there larger letters keep those edges (but for the lists below, which scroll by
  themselves). Beside a drawing narrower than its window the page goes on with the screen's own ground, at the same
  height (`--ground`), and the bands of the sky fade away at the drawing's sides (`--edge`). (`tools/render/fits.js`
  opens every game that short, and sees that everything has its place and nothing lies over another thing.) A phone held
  sideways shows the whole screen, smaller, with a note beside it to turn the phone (a tap on the note, for whoever
  cannot turn it, draws the app at its own size, and the page scrolls). Any other window too short to show it at a size
  that can still be read (a split screen, a big zoom) scrolls instead, and each new screen starts at its top. The
  grown-ups' two screens and the three a grown-up reads before the first night, whose text is a list that scrolls by
  itself, fill a short window's width instead, up to their own size, so that their text can be read on a small phone; so
  does the board that asks who plays (where its cards do not all fit, the last ones in sight are cut through, which
  shows that there are more). A phone narrower than the drawing gives its window as large as the drawing until the page
  is fitted, so on a touch screen the width is read from the page itself: taken at its word, the window of a long phone
  with the app on its home screen (360×800) was never fitted, and the app was cut at its right edge. After a change of
  size it is measured once more, since the scroll bars of a touch laptop take room for a moment as its window is made
  smaller. The browser's own zoom (Ctrl +) enlarges it, made while the app is open or in force as it opens. The screen
  is the page's main area (`role="main"`), so a screen reader can go straight to it.
- **Small fingers, keys and eyes.** A tap is heard while a thumb rests on the glass, when two fingers land on one button
  (as one tap), and when the finger slides as it taps, as a small child's does; on what is no button too, a picture that
  says its word again or a grade's name in the sky (`data-tap` on it says so), though not a swipe across it, as one
  turns a page. Fingers that come down together on different buttons are a palm laid on the screen, and press none;
  beside a button, one on such a picture counts for nothing. Two fingers that slide apart enlarge the page, for whoever
  sees little; a round button in the corner then shows the whole screen again, since a child who did it by chance would
  have no other button in view. The space bar presses the app's links, which are drawn as keys, as it does its buttons.
  A high-contrast theme of the system leaves the app its own colours: with the theme's, the close and back keys, the
  speaker and the option chosen were lost.
- `runtime/dc.js` is this project's own runtime for the `.dc.html` boards, written from the format's specification.
- React 18.3.1 runs it (`runtime/vendor/`, MIT licence in `LICENSE-react.txt`). The fonts are served by the site too
  (`runtime/fonts/`), so a visit asks nothing of any other server. A phone that has these files does not ask for them
  again, so a new version of one takes a new name ([Without a connection](offline.md); `tests/test-files.js`).
- `index.html` has a list of the files the app is made of, each with its version (`window.__tpFiles`), so that a phone
  asks only for what has changed since its last visit. After any change to a board, a script of `project/`,
  `runtime/dc.js` or `runtime/fonts/fonts.css`, `node tools/files.js` writes the list again ([Without a
  connection](offline.md) tells what happens where it is not right; `tests/test-files.js` fails).
- `sw.js` keeps the site's files on the phone, so that after one visit the app opens without a connection too (see
  [Without a connection](offline.md)).
- A phone may also be set to larger letters (on Android), and a browser may then make the text alone larger. With
  letters 1.3 times larger what a grown-up reads still has its place: the first screen leaves out the lines it has no
  room for, each shown whole or not at all, the path's chip grows with its words, the two buttons of the path's card
  keep theirs inside them, and a long title takes a second line, as the question of the board that asks who plays does,
  under Mborevi'i, and as a unit's name does in the list under a grade's figure (parts 74 and 75 of `site-checks.js`,
  and `overflow.js --screens`). A game is measured then, and again when the letters change while it is open: its drawing
  is as tall as its lines need (`--tall`), from its first question on, so that it keeps its size from one to the next;
  its pictures get what the lines leave of that (`--list-h`), and never less than what can still be seen; and its words
  are larger on the glass too, by a tenth to a quarter. A long word is only as large as its box is wide
  (`tpCourse.sized`, by how many times larger the letters are, `--letters`), what is written in Mborevi'i's bubble
  takes a second line, a sentence put together is no wider than its card, the card of the day game and of the house has
  room from the start for the sentence that it shows once answered, and the cards of tonight's list and of the question
  map are taller where they say a whole sentence.
  What needs more than the whole height (the four lines of a song on their card, a tongue twister) is all there, the
  button that goes on included (parts 67 and 87). Up to letters twice as large what is written on a star or on a disc
  stays at its middle, the word of each window of the question map stays inside it (its picture gives way), and the
  button after a big star, the path's header over its big star, the titles of the lists and the header and the card of
  the grades' sky grow only as far as their room goes (part 91).
- **Browsers.** The tools here drive Chromium. On 24 December 2026 the walks of `tools/render/` were played in others
  too: Firefox 162, WebKitGTK 2.52 (the engine of Safari, on Linux) and Chromium 119, 106 and 95, where the Chrome of a
  phone with Android 7, 6 or 5 stops. Each walk went to its end, with no error, and the screens compared looked as they
  do in today's Chromium. In Firefox and in WebKit `overflow.js --screens` found nothing, the voice sounded after the
  first tap, and the app opened without a connection, as in Chromium 119. Chromium 81 plays it all too, but draws the
  things of a row close together (it knows no `gap` between them; Chrome does since 84, Safari since 14.1). No phone was
  among these, nor a screen reader.

What the site adds to the boards:

- **Progress is kept on the device.** The grade (and whether the app sent the child to it), the child's own grade, the
  language of home, the nights and big stars done, two lists of words by grade (those missed at the first try, to go
  over; and those asked, in the order they were last asked, with how often each came back), the unit a grown-up opened
  and the voice switch are saved in the browser (`localStorage`, under `mborevi-rape`) as they happen, each night with
  how it was played (by ear or reading), and a star as the card that gives it comes up, so that a page closed on that
  card has it; a child who comes back starts on their path. Nothing is sent anywhere. Clearing the site's data in the
  browser starts again from the Moon. A browser that keeps nothing (site data blocked, a full phone) is found out: the
  page writes a test entry once at the start, and every write of the progress is checked (`C.keeps()` false,
  `C.cannotKeep()` true), so the grown-ups' screen says that this browser cannot keep what is played, and what to do,
  instead of saying that it is kept. The family is told before the first night too, by a line over the last start
  screen's button («Lo que se juegue acá no se guarda…»), and while the child plays, by the path's chip. All three say
  so as well over a record a newer version of the app wrote, which this one leaves as it is (`C.newerKept()`).
  - Each step is saved under its grade and the name of its lesson, never its number, so a unit put in between, taken
    out or replaced later does not move the stars onto other lessons. A lesson renamed, or moved to another grade, is
    written in `window.__tpRenamed` (`project/tp-grades.js`); `tests/test-names.js` fails when a name the site has used
    disappears without that.
  - Progress is only ever added: two copies of the app open at once (an old tab, the app on the home screen) do not wipe
    what the other saved, and a step one copy does not have (an older or newer version of the app) is kept as it is. The
    grade, the child's own grade, the language of home, the voice, the unit a grown-up opened and the two lists of words
    (a word leaves the first once it is got right) are saved by the copy that last changed them.
  - Several children on one phone have a record each, and all of this holds for each. The first child's stays where an
    only child's is, so that an older copy of the app reads and writes it; the others' are under `mborevi-rape-2`,
    `-3`…, and who they are (a number and an animal each) is a list of its own, `mborevi-rape-players`, there only while
    they are two or more. With one child no other key is written, and the record is as it was before there could be
    more. When the first child is taken away the next one comes to that place, with all that is theirs. A child is taken
    away whole or not at all: where the phone refuses a part of it, what was there is put back, and the screen says so.
    Each record has a number that no other child's has (`wipes`; another one each time the child starts over), by which
    a copy of the app knows the child it plays, whatever the phone's clock says: two copies open at once can play two
    children; one left open on a child who was taken away, or started over, in the other writes nothing of them back,
    wipes nothing of whoever has that place since, and asks who plays; one left open on the child who came to the first
    place goes on with them there. What a full phone does not keep stays with its child while the page is open, and is
    kept as soon as there is room, whoever plays by then (what another copy has changed since, the grade in play or the
    words to go over, stays as it is there). What a newer version wrote is left alone, neither taken away nor started
    over: beside its list the first child plays, and beside a child's record that child's games are not kept. A list
    that is damaged leaves nobody out: a child whose line is still whole keeps their animal, and one whose record is
    there, and whom no line names, gets one that nobody has. A phone with no room for another child says so, and stays
    as it was.
  - A child of Preescolar is kept with no language of home, and opens on the path all the same. (An engine from before,
    which asked for it from the start, opens such a record on its first screen; going through the start again there
    loses nothing that was played.)
  - On iPhone and iPad, Safari erases a site's saved data after about 7 days of Safari use without opening it, and an
    app added to the home screen keeps its own data apart from Safari's. In Safari there, the first screen tells parents
    to add the app to the home screen before the child starts, and to open it from there, with the two things to tap, by
    the names the phone gives them: «Compartir» (behind «•••» where it does not show), then «Agregar a inicio», which
    older versions of iOS call «Agregar a pantalla de inicio»; opened from the icon, the grown-ups' screen says its
    progress is kept there.
  - On Android, a phone short of space may clear what a site keeps. In a browser's tab the grown-ups' screen says how to
    have the app on the home screen, from the browser's menu, and the browser is asked to keep its data (see
    [Without a connection](offline.md)).
- **The phone's Back does what the screen's own back or close button does**: a game → tonight's games → the path, and a
  game or big star that is over keeps its star (a big star lit for the first time shows Shine, its celebration, first).
  A unit reopened on the path goes back to tonight's (in the grade in play, for a unit of another grade), and the grade
  and the language of home changed from the grown-ups' screen go back there, as a unit's words do. The language of home
  asked for a later grade goes back to where that grade was picked. While a child is added it goes back one animal, then
  to the grown-ups' screen, and from the new child's first grade to the board that asks who plays. On the path (also on
  a unit a grown-up opened, until it is put away or all played), on that board and on the first screen it leaves the
  site. The page keeps one browser history entry per step back (the big star has two, so that Back on its end stops on
  Shine), added only by a tap, because Chrome's Back skips entries a page adds without one.
- **When something fails**, the page says so in Spanish and offers to try again.
  - On a first visit, one of the first screens that cannot load (up to the path and tonight's games) stops the start
    with «No se pudo abrir la app»: «Revisá la conexión a internet» when a request did not come through, «Probá de nuevo
    en un rato» when the fault is the app's own (a file the site answers with an error, a mistake in the code). «Probar
    de nuevo» loads the page again; without a connection, where a reload would land on the browser's own error page, it
    waits for the connection and then tries again in place (once, also when the slow note's button and the failure's
    were both tapped). (On a phone that has copies of the site it loads the page again from those first, once a minute
    at most: what a visit that broke off took away is put back as the page loads.)
  - Every other screen (a game, the sky, the grown-ups') comes once the first one is there, and stops nothing. Opened
    before its board has come it says «Ya viene…», with «Volver» after some seconds, and the game opens in that place as
    soon as the board is in. Where the board could not come the place says «Esta pantalla todavía no llegó a este
    aparato» or, when the fault is the app's own, «Esta pantalla no se pudo abrir», with «Probar de nuevo» and «Volver»;
    it is asked for again now and then and when the connection is back. So it says, too, where the phone has the board,
    or the board of its scenes, only in an earlier version that lacks something the night asks of it, a scene or a kind
    of question (`docs/offline.md`). The same goes for a first screen that no answer brings to a phone that has opened
    the app before (one a deploy has added, on a visit cut before it came). A screen reader and the keys are on the
    title of whatever shows there, also after «Volver»; «Probar de nuevo» keeps them while it looks, and a screen reader
    is told when it still did not come (`runtime/dc.js`). A child who goes on tapping while «Ya viene…» shows chooses
    nothing on the screen that comes: its first moment takes no tap, nor does it take those of a finger that has not
    rested since (`index.html`; `tpCourse.hasty`).
  - A screen that breaks while playing shows «Algo no salió bien»; «Abrir otra vez» draws the app again from what is
    already loaded (offline too) and goes back to the path. If it breaks again at once, «Abrir sin lo jugado» is
    offered. It does not erase the saved progress: it sets it aside (under `mborevi-rape-aside`) and the app starts from
    the Moon. The progress comes back the first time the app opens after it has been updated, which may have mended what
    broke; with the same version it stays aside. (The page tells the version by its list of the files, and by the text
    of any that it started with in another version than the list has; a visit that cannot tell, because a download did
    not come through, leaves the progress where it is.) Any other copy of the app open at the time starts over too (its
    own «Abrir sin lo jugado» then sets nothing more aside). With several children all of this is about the one who was
    playing: the app goes back to that child's path, and only their progress is set aside; the app then asks who plays,
    and that child's row in «Para grandes» says what is kept apart. Where it cannot be set aside (nothing can be
    written, or a newer version's record is in the way) it stays as it is, and that page goes on without it.
  - A slow connection is told apart from a failure: a download is only given up after 45 s in which nothing arrives for
    any of the page's downloads (on a slow line they come one after another, and a weak signal can pause), and after
    25 s the page says it is still loading. A download of the page's own files that breaks off is asked for again. The
    runtime's own check for a newer version is given up the same way, so a line that answers nothing at all ends in the
    message above, or in the app from what the browser keeps, not in an endless «cargando».
  - Meanwhile the page shows Mborevi'i asleep on the moon, as on the first screen, with a bar that fills as the files
    that the start waits for come, a step each. Of the boards those are the first nine of the list `BOARDS` in
    `index.html`: the app, its screens up to the path and tonight's games, and Mborevi'i. They are asked for at once, as
    soon as the runtime runs.
  - The boards of the games, the sky and the grown-ups (`LATER`, the rest of that list) weigh almost seven times as
    much, and nobody sees one before a few taps. They come by themselves once the app is on the page, four at a time and
    in the list's order, the first game of every night at its head; a screen that is opened goes ahead of the others.
    Each is read while the phone has nothing else to do and nobody has touched it for a moment, or as its screen opens:
    read one after another as the path shows, they kept a slow phone from answering the first tap for a second. The
    voice of the grade, by far the largest file, is asked for once they have come, so that none of them waits behind it:
    thirty seconds later at most, and at once where the phone has it already. (`tests/test-boards.js` checks that the
    list is the boards `App.dc.html` imports, and that the two that a night opens on head the later ones.)
  - A grade's voice file (`project/tp-sound-<grade>.js`) is fetched with its version in its address (`?v=`, written by
    `tools/audio/voiced.js`), so a copy the browser keeps never lags behind the index of the clips, and a phone that has
    that version does not bring it down again after a deploy that changed other files. A download of it that brings
    nothing for a minute is given up and asked for again, and one that failed is asked for again as soon as the phone is
    back online, each time at an address of its own (`&r=2`…), which a download still hanging in the service worker
    cannot hold up. (The design canvas gives each board copies of its scripts, at addresses that say no folder: there
    the file is fetched from the canvas's own folder, out of the copy the browser already holds. A board opened alone,
    `runtime/board.html`, loads it by name, as a plain script.)
- **On iPhones the silent switch does not mute the voice**: the page says it plays media (`navigator.audioSession`, or a
  silent `<audio>` on older iPhones), only once a clip can actually be heard, or when the child starts the beat of a
  song or a tongue twister (with the voice off too), since media playback stops other music.
- **Sharing the link** shows a picture of the app (`site/og.png`), and the browser tab and the home screen get its icon
  (`site/icon-*.png`, `manifest.webmanifest`). Both are made from the boards: `node tools/render/site-images.js`, then
  `python3 tools/render/site_icons.py`. The share tags name the address above; change them in `index.html` if the site
  moves. The picture's chips name what can be played, as the two descriptions do (`test-boards.js` holds them to the
  lessons), and a new picture needs a new address (`og:image`'s `?v=`, now 4): messaging apps keep a link's picture by
  its address. `site-checks.js` checks both, and that `site/og.png` is the picture `site-images.js` draws now, pixel for
  pixel but for anti-aliasing: a chip changed, or the Welcome screen, needs the picture drawn again, at a new address.
  `node tools/render/site-images.js --check` makes that comparison alone (in about two seconds, writing nothing), and CI
  makes it at each push it checks. Letters are drawn differently from one browser set-up to another: the tool sets its
  own (its header says which, and why), so that the picture comes out the same everywhere. The pictures of the app in
  README.md and docs/games.md are drawn from it too, whenever its screens have changed enough: `node
  tools/render/readme-screens.js`, then `python3 tools/render/site_icons.py --screens`.

Every push to `main` updates the site within a minute or two. To turn the site on, or back on: in the repository's
Settings, open Pages, choose «Deploy from a branch», then the branch `main` and the folder `/ (root)`, and save.

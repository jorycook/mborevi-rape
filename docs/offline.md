# Without a connection

After one visit with a connection, the app opens without one: from the home-screen icon, a bookmark or a shared link, on
the path where the child left off (with several children, on the board that asks who plays), with the voice of the grade
in play. `sw.js`, a service worker, does it:

- **What the phone is sure to have is not asked for again.** At each deploy GitHub Pages gives every file of the site
  another `ETag`, also those that have not changed, so a browser would bring them all down once more, the voice of the
  grade in play (up to 1.8 MB) among them. The copy answers at once, and the site is not asked, where it is beyond doubt
  the file that is meant:
  - One whose address names its version, `?v=` and the first ten signs of its SHA-1. Every file of the app has one: the
    boards, their scripts, the runtime and the list of the letters (`window.__tpFiles` in `index.html`), and each
    grade's voice (`window.__tpSoundHashes` in `project/tp-sound.js`). The worker works out which version its copy is
    each time, and does not take the address's word for it: a site caught between two versions, for the minutes a deploy
    takes to reach all of its servers, may give the version before under the new one's address. That one serves the
    visit, and the next visit asks again. (A browser that cannot work it out asks for the file, as for any other. So
    does every browser where the site gives its files no `ETag`, as `python3 -m http.server` does: on a computer where
    the app is being changed, a change shows at the next reload.)
  - React and the letters (`runtime/vendor/*.js`, `runtime/fonts/*.woff2`), which never change under their names. **A
    new version of one of them takes a new name**: under the old one, every phone that knows the site would keep the
    file it has for good. `tests/test-files.js` fails when one changes under its name, and says what to add to its list
    for a new one. The letters are asked for in `runtime/fonts/fonts.css`; React in three places of `index.html` (its
    two `<script>` tags, `held` and `vendor`), in `runtime/board.html` and in `tools/render/site-images.js`, and the
    test fails too where one of them is left with the old name. The old file can then go from the site: a phone that
    still opens on the page from before has its copy.
  - A new React has a price, which no other change of the app has: no phone has a copy under the new name. One whose
    next visit breaks off before React has come does not open without a connection until another visit brings it, and
    one with no room for every file lets go of as many others as it takes (further on). So it is for a deploy of its
    own, and only for a fault that has to go. (React 19 no longer comes as a script that a page can load as it is.)
- **The start page is asked for first, and it names the version of all the rest.** So a visit with a good connection
  runs what `main` has now: **a deploy reaches everyone at their next visit with a good connection**, and brings down
  the page and the files that have changed. On an ordinary day the page alone is asked for, and it is the same. (A
  browser keeps a page for ten minutes, since GitHub Pages lets it, and one whose tab is opened again for as long as it
  likes. Such a page would name the files of the version before. The worker tells it by its date, and asks the site once
  more. A phone's clock may be minutes from the site's: how far it is, the worker learns from the site's answers.)
- **The list in `index.html` has to be right: `node tools/files.js` writes it.** Run it after any change to a board, a
  script of `project/`, `runtime/dc.js` or `runtime/fonts/fonts.css`, and after a merge. (`tools/audio/voiced.js` and
  `tools/art/pics.js` run it themselves.) `tests/test-files.js` fails while the list is not right, and CI with it. A
  version is the same on every computer: `.gitattributes` has Git write each text file with the line ends it has here,
  also where it is set to write those of Windows, and the tool takes the one for the other.
  Should somebody change a board and not renew the list, on GitHub's own page say, the site still works, and nobody
  stays behind for good:
  - A phone that has no copy of the board, or one that is not as the list says, gets the new one at once. It asks for it
    at every visit until the list is renewed.
  - A phone whose copy is as the list says shows the board as it was, for that visit. Once after each deploy, when the
    app has started, the worker asks the site for the size of each file whose copy is from before it, and for nothing of
    the file itself (a `HEAD` request: the `ETag` that GitHub Pages gives ends with the size). A copy of another size
    answers no more while there is a connection, so the new board is there at the next visit. The worker knows a deploy
    by the time that the page's `ETag` begins with, give or take two minutes: the site's servers have the same deploy
    with times some seconds apart, and now one of them answers, now another. In the first quarter of an hour some of
    them may still have the file of before, so a look taken then is taken once more at the next visit, and the new board
    is there at the one after.
  - A change that leaves the file exactly as long as it was goes unseen there. Those phones get it once the list is
    renewed, at their next visit.
  - A file that is not in the list is asked for by its name alone, from the network first, at every visit; and so is
    every file when a page has no list at all.
- Every other request for a file of the site goes to the network first too.
- It keeps a copy of each good answer (one per file, in the browser's Cache Storage; two for a while, when the browser
  is closed as one is replaced), and answers with the copy when the network does not: at once when the request fails, or
  when the site answers that it is in trouble (500 or more, or 429; not 404, which is an answer), and after 6 s when no
  answer has begun to come or, for a page, when not all of it has (on a slow line those seconds count a request's wait
  for its turn too). For the minute after that, or until the network answers something, every file that has a copy is
  answered with it at once, while its request still goes out. So on a very slow line a visit may run the earlier version
  once; what comes late is kept for the next one (a page is asked for once more where that takes it: Chromium drops a
  page's own request, and what has come of it, once the copy has answered). A page is given once all of it has come: one
  that cannot be reached, breaks off halfway, goes silent or takes longer than those 6 s gets its copy too (half of it
  would stay on the screen, saying «cargando» for ever). The start page (`./`, which the icon opens, or `index.html`) is
  kept under both addresses at once, so either opens the same version as the rest.
- **A file's copy never goes before the next one is there.** A browser asked to write over a copy lets go of it first
  (Chromium does), so a phone switched off at that moment would have none, and the app would not open without a
  connection. So a file that has not changed (the site's `ETag` for it is the same) is not written at all, as on most
  days; a new one is read to its end, written beside the copy the phone has (its address with `next` in the query), and
  only then does the older one go. They are written one at a time, so that each counts on the room there really is; and
  a copy that is only looked at, for its `ETag`, is let go of at once, for Chromium keeps its room on the disk for as
  long as somebody holds it unread, also once the copy has gone. (Not so on a phone with no room for every file: there a
  grade's voice is written in the place of its version before, and what gives way to another file, as the next paragraph
  says, is gone while that one is written.)
- **On a phone with no room for every file, what the app does without best gives way first,** one file after another,
  until the one that is to be kept has room. First the listening page's files (`voces/`), where somebody has opened it
  on that phone. Then the letters' files, `runtime/fonts/`: the screens are then written in the phone's own letters
  (tried with another common font in their place: no text is cut). Then the grades' voices, the biggest first, whose
  words are then written: for a file of the app, so that all of it is of one version, and for the voice of a grade that
  has none there, since that is the one being played. And for a file the app does not start without, where the phone has
  none, a screen or two (never the path): each says that it has not come yet. As much of all that as has room comes back
  as soon as no file waits to be written (at a deploy on a slow line more than once, between one file and the next), and
  at once where the file found no room even so. Until then it is in the worker's memory alone: a browser closed at that
  moment (half a second of a visit after a deploy, on a fast line) loses it. That, and what has no room, comes when it
  is asked for again and there is: the letters at the next visit, the voice of another child's grade when that child
  next plays with a connection. The listening page's files take nobody's place, and the letters' files only theirs: what
  gave way is back in its own before one of them is written. A file of the app bigger than all the room there is with
  the voices and the letters gone keeps its earlier copy, beside the new ones; and so does a voice whose new version
  does not fit in the place of the one before. On a phone almost out of space a browser may let a site keep what it has
  and write nothing more, whatever is let go of; there everything stays as it is, the version before with its voices,
  unless one of the files the app starts with has no copy at all, for then the rest is no use. (So no deploy should
  bring a new file of that kind, a script like `project/tp-course.js` or one in `runtime/`: such a phone would let go of
  its letters, its voices and nearly all its screens for it, and get nothing. New code has its place in the files there
  are.) Where it is the phone's disk itself that is full, the browser takes part of what is let go of for a cache of its
  own: some letters, or a voice, may then be missing until a visit finds room. (Tried on a small disk with 300 KB to 2
  MB free: the voice of the grade in play was there after each of 32 deploys.) With nothing left at all the browser may
  even lose this worker (it did after 2 of them): the copies stay, and the app needs a connection to open until a visit
  can register it again.
- A copy that answers because the network did not says so (`X-Mborevi-Copy: 1`), and the page asks the network again,
  0.8 s later and then 2 s after that, before it takes one (`runtime/dc.js` for the boards and their scripts,
  `index.html` for the runtime): after a deploy, a request dropped on a weak line would otherwise run the earlier
  version's file beside the new ones. (A copy that is the very version the page names is no such answer: it says which
  version it is, `X-Mborevi-Version`, and is taken as it comes.) Without a connection the copies are taken at once; on a
  line that is down (the phone online, the site not answering) only the runtime's own file waits for its asks. The
  version mark, by which the app knows whether it has changed since a record was set aside (`DC.build()`), is made from
  the list; a file that came in another version than the list has counts as what it is.
- A worker from before 2026-12-03 does not mark its copies, and where one is still in charge it answers the whole start
  of the first visit after a deploy (the browser takes the new one about two seconds in); and a copy that is marked is
  taken too, in the end. So the boards and the lessons also work beside an older engine: the boards ask the engine for
  what they use and do without what it lacks, and a unit whose games or text the engine that runs before the lessons
  does not know shows as being written, as it did before. In an App board that stayed older than the engine, a game
  whose screen it does not have opens on the listening game's (`tpCourse.screenOf`: a new App tells the engine its
  screens, an older one tells none). The star is for the night's own game whatever its screen calls it, so that a board
  that stayed older, which knows only the game it had, does not put that one in the new one's place for good. A picking
  board that stayed older cannot play the words from before that open a night: the night then opens on its first game.
  An App board that stayed older has no board that asks who plays either: the first child plays, for that visit. And
  beside a pictures' file that stayed older than the lessons (`tpCourse.fitPics`), a word drawn since then with a
  picture of its own has the one it had (the lessons say which, `window.__tpHad`, and put it there themselves when the
  engine too is one that would not look), and a unit with a word that has none shows as being written for that visit,
  never as a card with nothing on it (`tests/test-mix.js`); one that a grown-up had opened is open again at the next
  visit. `tools/render/mix-check.js` checks every file mixed that way.
- The boards of the games come once the app is there, so a visit cut in between leaves a phone with the new lessons and,
  of those boards, its copies of the version before. A game keeps its rules from one version to the next; but new
  lessons may name scenes, or ask kinds of question, that an older board does not know, and a legend would be told over
  the pictures of another tale. So the two boards that draw or ask what the lessons name say, as they are read, what
  they know (`tpCourse.knows`: `Scene` its scenes, `Map` its kinds of question). Where a part of a screen is a copy of
  another version than the page lists, and lacks something the night asks of it (`tpCourse.fits`, handed to the runtime
  as `fits` in `index.html`), the screen says that it has not come to this phone yet, as for a board that is missing,
  and the right one is asked for in the copy's place: at once, by «Probar de nuevo», when the connection is back, and
  when the game itself, missing until then, has come. Until the right one is there, the copy is drawn wherever it will
  do, and a game that is open as the right one comes stays as it is until it is closed: it would begin again. What the
  copy knows it shows as ever (`tests/test-tales.js`; part 92 of `site-checks.js`).
- The grade's voice, which comes last, may stay the version before's in the same way, without the words of a new unit
  (`tests/test-lost.js`; part 93). What the copy has plays, also while the file itself is on its way; the words it lacks
  are written, their speakers crossed out, as where the file has failed (below), and the path says that the voice is
  missing on the nights that have such words, and on no other. On a line that was only slow the worker goes on bringing
  the file, and keeps it: so while the child plays, the page looks for it among the phone's copies, every ten seconds at
  most, and takes it from there. The site itself is asked again when the phone is back online, or by the first screen
  drawn two minutes later, for an ask that failed; but ten minutes later where the line had been silent, or where it was
  not the first ask: each is a whole download (up to 1.8 MB), and beside one that is still on its way it would only make
  both slower.
- The worker of the site's earlier versions let a file's copy go as soon as the new one began to come, so a visit right
  after a deploy that broke off halfway left the phone with no copy of those files, and the app did not open without a
  connection. This `sw.js` does not; but the visit that brings it, still in the earlier worker's charge, is guarded by
  `index.html`: at its very top, while the mark this worker leaves (`sw-2`) is not among the copies, it sets them aside
  under a second name before the app asks for anything, and a start that finds that name puts back what has gone since
  (and goes on where one closed halfway had stopped). It sets aside all of them, with a megabyte still to spare for the
  new files, or none: on a phone with little room left, those copies would be what keeps the new ones from being
  written. This worker, as soon as it is in charge, leaves the mark, so it happens once, and brings along what is
  missing, one file at a time, each let go of under the second name once it is here; what a full phone has no room for
  stays there and answers from there, and the next visit tries again. Once all have come, that name goes (`test-sw.js`;
  parts 66 and 77 of `site-checks.js`). (It cannot help a visit that breaks off while the start page itself is coming.
  And on a phone with less room than the new version adds, about half a megabyte when this worker came, nothing is set
  aside and the earlier worker loses what it cannot write: this one then brings back first what the app needs to open,
  and the rest, letters, voice or a screen, as there is room for it. Where the phone's disk has nothing left at all, the
  browser may not even take this worker in: then the app may need a connection to open, until it does.)
- **To withdraw a version,** put right, or put back, the file at fault alone, **and renew the list** (`node
  tools/files.js`; `node tools/audio/voiced.js` for a grade's voice): each file of the version before works beside the
  new ones, as a phone's copy brings them anyway (`mix-check.js` tries every one). Without the list's new line the
  phones that have the version at fault would go on with it for a visit more, or for good where the two are of one
  length. Leave `sw.js`, the rest of `index.html`, `project/tp-course.js` and `project/tp-grades.js` as they are, unless
  the fault is theirs. Should every file have to go back (a version from before the list has none, and its files are
  asked for by their names alone), nothing a child has won is erased, and all of it shows again once the newer version
  returns. Until then (tried with the version before several children could share a phone): a night renamed since counts
  as not played, three stars fewer, and its grade's path goes back to it (unless `project/tp-grades.js`, put back, is
  given the rename the other way round in `window.__tpRenamed`: the new name first, then the old); a child who began in
  Preescolar, which no longer asks for the language of home, sees the first screen, as if nothing were kept; of several
  children only the first one's path shows. And since the mark `sw-2` stays, the next deploy's first visit is not
  guarded as above: if it breaks off, the app may not open without a connection until a visit ends well.
- **The games, the sky and the grown-ups' screens come once the first screen is there** ([The public site](site.md)):
  a visit has brought all of the app some seconds after it opens.
  - One closed before that is like any other that breaks off: what has come is kept, and the rest has the copy it had.
    Without a connection the phone then opens on the new first screens, with games of the version before beside them
    (`mix-check.js` tries each). After a first visit those games say that they have not come to this phone. The next
    visit with a connection brings what is missing.
  - They are asked for four at a time, so that the six seconds above are each file's own. Asked for all at once on a
    slow line, the last ones would be answered with the version before, for having waited behind the others.
  - The grade's voice is by far the largest file, and no word of it plays until all of it is in. It is asked for once
    they have come (or will not), and the worker's own file with them, after thirty seconds at the latest: most servers
    send the files one after another, so whatever is asked for after the voice waits for all of it. A visit closed after
    some seconds so brings the new games, and one that lasts the voice too. A phone that has that very version of the
    voice, under whatever address, asks for it at once, and its copy answers. (Not on the visit that brings this worker
    to a phone, still in the charge of the one before, which would bring the voice down again: there it waits for this
    one too.)
  - Where a file that the app starts with is an older copy (the line fell once the start page of a deploy had come), the
    app waits for them before it opens, five seconds at most: they come from the same copies, all at once, so that no
    game of the new version runs beside an engine of the one before, and the version mark counts them as they are. (A
    board that the deploy added has no copy, and says so when it is opened.)
- A first visit has no copies yet. A start page of which only a part has come then loads itself again ten seconds later,
  once a minute at most, and opens if the line is back (its first script waits for its last line). While the phone says
  it has no connection it waits: the browser's own error page would take its place.
- `index.html` registers the worker only once the app has started, so it never slows a start, and hands it the files the
  first visit loaded before it was in charge, and again to each new worker that takes charge. Where the worker's file
  does not come (the line dropped just then), it is asked for again once the phone is back online, or four seconds
  later, then eight, and so on: a first visit without it would leave nothing on the phone, however long it went on. (A
  new worker waits while the one before it is at something, and a browser may look again only half a minute later: the
  page has it ask for its turn each second.) A new `sw.js` whose copies go under another name carries the earlier copies
  over before that name goes. Opened from the home screen, the page also asks the browser to keep the site's data when
  the phone runs short of space (`navigator.storage.persist()`). In a browser's tab it asks once the child has a star,
  and only a browser made on Chromium, which answers by itself: another one might put a question to the child.
- The family is told, where the browser can do all this. The first screen says «La primera vez baja de 1 a 3 megas.
  Después anda sin internet; cada grado pide internet una vez, para su voz.» (in Safari on an iPhone, the steps to the
  home screen are there instead), and so does the grown-ups' screen. The figure is measured: a first visit in one grade,
  its voice in it, downloads 1.1 to 2.6 MB, compressed as the site sends it, no file twice (3.º grado the most: its five
  units have 276 clips), and a new unit's clips add up to 0.6 MB to its grade's. Part 72 of `site-checks.js` fails once
  they take one past 3.5 MB: both sentences change then.
- A file never loaded with a connection (another grade's voice) is not there offline. Once its download has failed
  (`tpSound.lost`; one that is only slow is waited for, however long), every game on that grade is as with the voice
  off, its words written and their speakers crossed out (`tpCourse.lost`), and tonight's card on the path tells the
  grown-ups why: «Falta la voz de Preescolar: abrilo una vez con internet.» (on a unit a grown-up opened, in the place
  of the line that says so, «Volver al camino» still beside it); so do their screen, under the voice switch, and
  «Palabras para practicar», over its list, in more words. The file is asked for again at the next screen, and as soon
  as the phone is back online; when it comes, all of that goes by itself. (On a phone where it does not fit even in the
  place of the others, it is heard with a connection alone.) No grade is fetched ahead: a family's data is spent on the
  grade in play.

**Never delete `sw.js`**: a browser keeps a service worker whose file has gone. If it ever misbehaves, publish this
kill switch as `sw.js` instead; at each phone's next visit with a connection it deletes the copies and unregisters
itself, and pages load from the network as if it had never been there (`index.html` may keep registering it: it
removes itself again each time). `tools/render/site-checks.js` tests this very text.

```js
/* Mborevi Rape's service worker, turned off: it deletes the copies it kept and unregisters itself; the site's pages
   load from the network again, as before it existed. (Where the one before it is still at something, index.html has it
   ask for its turn again.) */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('message', function (e) { if (e.data && e.data.turn) self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('mborevi-rape-') === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.registration.unregister(); }));
});
```

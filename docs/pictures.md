# Pictures

The word pictures are drawn in code, in `tools/art/pics.js`, as layers in a 100×100 box: at most six outlined fills,
then cheeks, highlights, solid ink and ink lines above them all (`tpCourse.pic` drops a seventh fill without a word, so
the export refuses one and `tests/test-pics.js` fails on it). After adding or changing one, write the app's files again
(this renews their versions in `index.html` too, as `tools/files.js` does):

```bash
node -e "require('./tools/art/pics.js').exportJs('project/tp-pics.js')"
```

`node tools/art/pics.js` writes a preview sheet, `tools/art/pics.html`, drawn as the app draws (through `tpCourse.pic`).
With `--sizes 196,84,64,48` and some keys (or the start of one, `jagua@`), it draws those at the sizes the screens use
(Meet, Pick, Catch, tonight's list), each with that board's outline; `node tools/render/shot.js tools/art/pics.html
out.png 1400 1000` takes its picture.

When a word that had another word's picture gets one of its own, write the one it had into `window.__tpHad`, in
`project/tp-grades.js`: a phone may keep the pictures' file of the version before for a visit ([Without a
connection](offline.md)), and the word then goes back to it. `tests/test-mix.js` tries the lessons beside the
files of earlier versions.

- **Scenes.** A card that says where something is shows a scene: its thing (obj) put by a relation (on, under, in,
  beside, near, far) to another thing (ref), keyed obj@rel@ref (`aranduka@on@apyka`, the book on the chair; in
  `project/tp-grades.js`, `scene(…)`). `compose()` makes the two one picture: each moved and scaled into its place and
  layered as the relation asks (the cat behind the chair's legs, the orange behind the basket's front rim), a part's
  details hidden where a part in front of it covers them (the blanket's lines under the dog), fills of one colour joined
  in one layer where that changes nothing that shows. The child on and under the chair, near and far from Mborevi'i, is
  drawn for each scene (`POSE`): it sits, crawls, runs to him or stands far off, and he calls it; beside the chair it is
  mitã as it stands. Each ref allows the relations that the check of the unit's Guarani found to read clearly
  (`SCENE_RELS`, exported as `window.__tpScenes`): on, under and beside the chair (apyka); in, on and beside the basket
  (ajaka; on is on the basket turned upside down, so the thing sits plainly on top, never on the rim, where it would
  read as in); beside, on and under the bed (tupa, its legs drawn longer so that the thing fits wholly under the frame);
  near and far from Mborevi'i (mborevi, who stands for the one who speaks; far is small and away at the top right). For
  every scene a card uses, the scene of every relation its ref allows is drawn, since the place game shows them side by
  side.
- **Made of the mascot.** `jaha` («Jaha mbo'ehaópe!») is composed the same way: the walking mascot's own shapes from
  `project/Mborevi.dc.html`, frozen mid-stride, his body, head and ear one silhouette (`union` in
  `tools/art/paths.js`), mitã's child drawn whole a step behind him, and a small school at the end of the path, in six
  fills.
- **A tale's people and animals.** A tale's scenes (`project/Scene.dc.html`) put the bank's own pictures on a painted
  ground, so whoever is in one is drawn whole, with no ground or frame of its own, its feet near the lower edge of the
  box (`FEET` says where, when they are not at 0.93 of it). What somebody does is another picture of the same person, in
  the same clothes (`tujami`, `tujami-ikane'õ`, `tujami-okaru`), so that a child knows them from page to page; and one
  who walks or runs has a second drawing, its name and `~2` (`tujami~2`), and the two take turns.
- **With the scenes, not with the words.** The first screen waits for `project/tp-pics.js`. So a picture that nothing
  but a tale's scenes draws is written into their own board instead (`OWN` in `project/Scene.dc.html`), which comes once
  the app is there: put its name into `STAGE`, at the end of `tools/art/pics.js`, and export. `tests/test-pics.js` says
  which belong there, and which no longer do, for a lesson, the engine or another board names them.
- **One child, one face at a time.** The cards for how somebody is or feels (3.º grado's unit 5: tired, hungry, afraid,
  sad, glad, angry) show the same child in the same shirt: only the face, what the hands do or what the child thinks of
  tells them apart, each on a colour of its own.
- **A part of a whole.** Each part of the rhea's body, in the same unit, is the whole bird, pale, with the part that is
  named in its own colours and a little larger than it is: a wing or a foot alone would not be known at 58 px.
- **The sign of a clue.** What is said of an animal in 3.º grado's unit 6 («Oveve.», it flies; «Hetyma puku.», it has
  long legs) is helped by a picture that shows the part or the deed and never the animal that is meant: `clue:wing`,
  `clue:fly`, `clue:foot`, `clue:four` and `clue:tail`, and the words' own pictures of *hetyma puku*, *hetyma mbyky*,
  *tuicha* and *michĩ*. What is meant is orange and far too large, all the rest of the animal pale: so the part is seen
  before anybody asks whose it is. (Feet and legs alone, as in a photograph taken from close by, were taken for a dead
  hen and for somebody squatting.) The animals of the signs (a hen, a cow, a fox, a heron, a sausage dog, an elephant
  and a mouse) are none of the game's six: one of them beside a clue would say who is meant; that is why the wing stands
  alone. They are drawn for a tile of 40 to 60 px. Where the sentence says no, the board lays a red cross over the
  corner of the sign, as the pictures of *ndaipepói*, *ndovevéi* and *ndaha'éi* have it.
- **What a riddle says, and what it means.** `tools/art/riddles.js` draws each riddle of that unit twice: what its clues
  say, word for word, in a dark window, one drawing for each clue (whoever does what the line says is friendly and
  laughs, and nothing hurts anybody: the scissors' «eyes» that take fingers are those of a toy robot, and what bursts is
  a shirt; what a line denies stands beside it with the red cross); and what they mean, in three moments on a stage, one
  after the other. A drawing there is a list of layers, each with its fill and its line, more of them than a picture's
  six: at most 22 in a window, 10 behind a stage and 20 in each of its moments, as many as the board has places for.
  `exportJs` writes them into the board that draws them (`LOOKS` in `project/Riddle.dc.html`), which comes once the app
  is there, so that the first screen does not wait for them. `node tools/art/riddles.js render/riddles.html` writes a
  sheet of them all.
- **The games' own.** Each game has a picture, `g:` and its name in `C.GAMES` (`g:jars`, the fireflies' jar), which its
  `pic` there names. Tonight's list shows it beside the game's title in a tile of 58 px, so that a child who does not
  read knows which game comes; so it is drawn with few, large shapes. A new game needs one of its own:
  `tests/test-pics.js` fails without it.

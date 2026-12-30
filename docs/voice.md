# The voice

## Listen to the clips

**https://jorycook.github.io/mborevi-rape/voces/voces.html** plays every clip. It opens on those the app says, and a
line over the list leads to the ones the app does not say yet, since a person has to hear them first. A Guarani speaker
can mark each one «Suena bien» or «Suena mal» and write how it should be, and the marks decide which clips enter the app
(`tools/audio/marks.py` applies them). They stay in the listener's own browser, so that one can go on another day; the
foot of the page copies them all at once, to be left in the project's
[issues](https://github.com/jorycook/mborevi-rape/issues) or, by whoever has no account there, sent to whoever passed
the page on. A mistake in the written Guarani, or an answer to one of the questions of [PREGUNTAS.md](../PREGUNTAS.md)
or of [MEC.md](../MEC.md), can be left there too.

## The clips the app has

There are 508 voice clips, made with a synthetic Guarani voice and each checked by speech recognition from its MP3, the
sound the app plays (see [Making the voice clips](#making-the-clips)). Each grade loads only its own sound file, so a
clip is in the file of every grade whose nights ask for it: Preescolar's has 54 clips, 1.º grado's 95, 2.º grado's 93
and 3.º grado's 338, and Mborevi'i's own 13 lines, most of them said in every grade, are in a file every grade loads
(`tp-sound-ui.js`): 593 in all, 508 different. No person has listened yet to the clips made since 2026-12-13.

- **Held back** until a person approves one on the listening page, whose marks decide what enters the app: six. Four are
  left of the 33 that the page held back on 2026-12-13, when each was made again by the re-take rule and 29 entered the
  app (`docs/held-voice-check.json`): *pytã*, *hũ*, *tĩ* and page 3 of the sky story. The fifth is *havõ* (soap), of 3.º
  grado's unit 1, whose nasal vowel the voice does not say in any take of the word alone or cut from a phrase, though
  «Ejepohéi havõme» is said right. The sixth is *michĩ* (small), of its unit 6, for the same reason: right in none of
  192 takes of the word alone, and in one of 228 cut out of a sentence, which is not firm. The page has that one too,
  beside the held one, and until one of them is approved no game asks for it by ear nor offers it as a clue.
  Preescolar's «Che tĩ», which the check had held (the recognizer still hears it «chete»), is in the app because a
  listener approved it there.
- **2.º grado's unit 6:** twelve clips were made for it once its Guarani was settled: its new word *purahéi*, the nine
  different lines of its three texts and the big star's two questions about them (the song's third line, «Tandepyhare
  porãite, mbyja!», was made again with the new greetings). Its other words had all been taught before, in Preescolar,
  in 1.º grado or in 2.º grado's own first units, and had their clips already (those of the other grades copied from
  their files); every word, line and question it plays has its clip. Every word the rhyme game can name aloud (its rhyme
  words and every wrong card it can deal) was heard again from its MP3 with the word as its end: apyka (heard «apyha»),
  avati («ava'i») and Jajotopáta («ñajotopáta») failed, and were made again in the file of every grade that has them.
  ka'i, whose last syllable beat «kai» by less than +2, was made again, and so was avati, whose first new clip had the
  thinnest margins, now cut from «avati ha kumanda» (`docs/g2-unit6-check.json`, «voice»). A third round measured each
  of the app's 38 clips with an end (those the rhyme game says, and the poem's rhyming lines: the check also asks that
  their last word be heard as it is) from its MP3 and under four small changes of it: six were not firm (Jajotopáta,
  mbarakaja, mbyja, nambi, ryguasu and the poem's «Oĩ peteĩ ype,»), and each was made again by the rule of [Making the
  voice clips](#making-the-clips); every clip of the app with an end is now firm, and so are the ten held words
  with an end whose new clips entered the app on 2026-12-13.
- **3.º grado:** 26 clips and the recipe's question were made for its unit 1 (`docs/g3-unit1-check.json`), and 84 for
  its unit 2 (`docs/g3-unit2-check.json`), which plays seven words of earlier grades too, copied from their files; 34
  for its unit 3 and 42 for its unit 4 (`docs/g3-unit3-check.json`, `docs/g3-unit4-check.json`), which play eight more;
  75 for its unit 5 (`docs/g3-unit5-check.json`); and 58 for its unit 6 (`docs/g3-unit6-check.json`), which plays four
  more (*guasu*, *jasy*, *chipa* and *kuarahy*). All 209 of the last four units are heard as they are written, a g̃ as
  [a g̃ is measured](#making-the-clips). Fourteen of them are cut from a phrase, as the voice does not say them right
  alone: *angu'a*, *karréta*, *arro*, *karameg̃ua*, *apu'ã*, *ajahu* and *ake*, five words for the parts of the rhea in
  the sky, *iñakã*, *ipepo*, *huguái*, *hetyma* and *ipy*, then *okaru*, and *héẽ*, the same audio as the answer below.
  Each record's «voice» gives the take, its rate, its seed and how many threads made it: two, or, for twenty-seven of
  unit 6's, three ([why that matters](#making-the-clips)).
- **The greetings:** twelve clips were made on 2026-12-23 for what the app says now, «Mba'éichapa neko'ẽ?», «Tandepyhare
  porãite» and «Ndeháma!» among it (`docs/greetings-check.json`, «voice»). The clips of the five phrases it no longer
  says are gone.
- **«Héẽ» and «Nahániri»**, the two answers of ¿sí o no?, were made on 2026-12-26, so that a child who does not read yet
  hears what they tap (the same record). «Nahániri» is, of forty takes, the one with the widest margins, and the
  recognizer writes its accent where it is. The voice does not say «Héẽ» right alone: it is cut from «Che sy he'i: héẽ,
  roipytyvõta.», where a pause comes after it. The check forgives a puso that the recognizer writes between two vowels,
  and «he'ẽ» is another word («dulce»): a cut that it heard so, with wider margins, was turned down for its loudness,
  which falls by 39 dB between the two vowels, where the voice closes. In the one the app has it falls by 10.

The listening page (`voces/`) has 574 clips: the 508, the 6 held, and 60 alternates that are not in the app, for a
listener to compare with those that are (unit 6's alternate tongue twister and its question, 12 other takes of *sa'yju*,
the clips apyka, ka'i, mbarakaja, mbyja, nambi, ryguasu and the poem's «Oĩ peteĩ ype,» had before they were made again,
the two Jajotopáta had and the two avati had, another take of avati, the 29 held takes the new clips replaced, a new
take of three keys still held, heard right but not firm, and the clip «Tereguahẽ porãite» had before it was written and
said with its g̃). Of the clips the app says, the sixteen with a g̃ come first there, with a note that asks the listener
for that letter: it is the one the check is least sure of.

## Making the clips

`tools/audio` speaks every word, phrase and story page with Meta's MMS-TTS Guarani voice (`facebook/mms-tts-grn`). It
then transcribes each clip back with MMS speech recognition (`facebook/mms-1b-all`, Guarani adapter) and keeps the
take that comes back closest to the text. Needs Python 3 (made with 3.13), ffmpeg and about 4 GB for the models,
which go in `tools/hf/` (git ignores it).

The check (`judge` in `make_sound.py`) judges each word of a clip on its own, against the limit for its length (none
wrong up to 4 letters, a fifth up to 12, a quarter beyond), so a short word inside a phrase (*Che akã*) counts as much
as alone. The nasal vowels (ã ẽ ĩ õ ũ ỹ) are letters of their own (*pytũ* heard «pytu» fails), and so is g̃ (see below),
and a word of up to 6 letters must keep them (*tapỹi* heard «tapýi» fails, though one letter in five is within its
limit); every puso of the text must be heard; a word of up to 6 letters must keep its first letter (*kamby* heard
«hamby» fails). A line of a poem must end with its last word, said whole, which carries the rhyme (`end`, which
`unit_keys.js` and `inventory.js` give a poem's lines, and every rhyme word, the text's rhymes and the rhyme bank's, as
itself, and `inventory.js` every wrong card the rhyme game can deal, as a rhyme word, in every grade that lists it): a
take whose last syllable the voice cut short fails, though a letter lost is within the word's limit (*mbujape* heard
«mbujap»), and so does one with anything after it.

What the check forgives is the recognizer's own spelling: the acute accent, its spacing (a break where the text has a
puso stands for it), *c* for *k*, a puso before a vowel at the start of a word or between two vowels («po'apy» for
*poapy*, «he'ẽ» for *Héẽ*), and one vowel for the same vowel ending a word and starting the next («ikatúpa guapy»). A
clip gets three takes, and up to six (the last three with a pause first) when it is a word of up to 6 letters that
fails, or when its best take lost a nasal letter, a word's first letter or its end. The takes stop at the first that
passes with nothing wrong, or, for a text of more than 12 letters, at the first that passes with its nasal letters and a
score (the share of the text's letters that came back wrong) of 0.12 or less, which lets one letter of a long word come
back wrong (for a tongue twister's line or a rhyme word, see below). `report.json` says why a take was held (`why`) and
keeps every take tried (`tries`: its transcript, its verdict and its MP3).

A **g̃** needs a measure of its own. The voice has no such letter (it reads it as g), and the recognizer seldom writes
it, even for people: of the 92 in the sentences that 29 people read for Mozilla Common Voice's Guarani set it wrote 15,
and put the mark on a vowel beside another 48. So the check asks how much better the recognizer explains the sound with
that g nasal than with it plain (`g_nasal`, natural log). People's own g̃ come out at −6 or above in 88 of the 92, and
their plain g in 10 of 176. From −6 up, the «g» the recognizer writes is taken for the letter, and so is the mark it
puts on the vowels of that syllable; below, the letter counts as a nasal lost, and the clip is held.

That bar proves nothing by itself: of 225 takes of six phrases with a plain g, which the recognizer heard right, 22 pass
it too, 20 of them takes of two single words (*oguata* 7, *jaguarete* 13). So the clips with a g̃ are the most nasal of
the takes heard right, and they go first on the listening page, after the held ones.

The check runs without the models, and is tested (175 tests) on the transcripts the recognizer gave for the app's clips
(and the g̃'s measure and its bar with stand-ins for the recognizer, `unit_keys.js` and `inventory.js` on lessons with
texts and a rhyme bank, `inventory.js`'s ends for the wrong cards the project's own rhyme games deal, the held words
among them (the deal looks ahead: a word taken out of the voice index keeps its end), the takes of `--exact`,
`merge_review.py`'s alternates, the listening page's ids as `review.py`, `merge_review.py` and `build_review.py` give
them (an id once given to one audio, in the ledger `voces/ids.json`, never given to another, and a page the ledger does
not hold, or with no ledger at all, left as it is, unless `--record-page` takes its ids in), its words for the clips the
app had, and the note after a new clip's gloss, which the page keeps when a run brings the same audio again and when
`merge_review.py` builds it again with nothing to merge (the repository's own page comes back byte for byte), `marks.py`
on a project of its own (a folder of marks, or the page's export, one file), the approvals `recheck.py` keeps, and the
re-take rule's `takes.py` and `cut.py` in every part that needs no model: the take numbers, the rival spellings, the
rule and its bar, the candidate with the largest smallest margin (never the first over the bar), the chosen take as a
run's report, which `recheck.py --run --pick` installs, the measures, firmness and the survey of the installed clips
with stand-ins for the recognizer (one hears each of the four small changes as it is set: a clip heard otherwise under
any one of them is not firm), what the check reads as the text never a rival of it (óga heard «oga») and what it passes
with a letter wrong always one, a clip measured over rival texts (`--against`, a change it passes with a letter wrong
not heard exactly), the folders `takes.py` and `cut.py` write into, made when they are not there, and a held key with no
end in the inventory made and measured with its text's last word as its end, by `takes.py` (the chosen take's report has
that end) and by `cut.py`, a key with no end that a sound file has a clip of refused, and `--pick`'s bar of +2 for a
held key; where `cut.py` finds a word in what was heard in a take (once, as the check reads it: joined to the word
before or after it, with the acute, *c* for *k*; never starting or ending inside any of the six digraphs, nor before a
letter's mark; not a take heard as the word alone or with it twice), a carrier's takes and a word's own takes cut
through its `main()`, which take is a word's own, one cut made again from its recorded point (`--own`, and `--own` with
`--phrase` refused), and another item's own takes by its key (`{"item": KEY}`, `--item`; with `--own` or `--phrase`, or
a key not in the inventory, refused); with numpy, the four small changes and a cut on sample arrays, and with ffmpeg's
LAME and scipy, the MP3 step, each skipped where its library is missing: 6 tests without numpy, 1 without scipy or
ffmpeg's LAME):

```bash
python3 tools/audio/test_make_sound.py
```

```bash
python3 -m venv tools/venv && tools/venv/bin/pip install -r tools/audio/requirements.txt
```

```bash
node tools/audio/inventory.js > tools/audio/inventory.json
```

```bash
tools/venv/bin/python tools/audio/make_sound.py tools/audio/inventory.json tools/audio/out
```

```bash
python3 tools/audio/install.py tools/audio/out
```

`make_sound.py` reads the models from `tools/hf/` and does not download them: fetch `facebook/mms-tts-grn` and
`facebook/mms-1b-all` (with `adapter.grn.safetensors`) into that folder first, for example with `huggingface_hub`'s
`snapshot_download(..., cache_dir='tools/hf')`. If a download stalls behind a proxy, set `HF_HUB_DISABLE_XET=1`.

`install.py` and `merge_clips.py` then run `node tools/audio/voiced.js`, which writes the index of the clips the
screens can count on (`window.__tpVoiced` in `project/tp-sound.js`) and the version of each sound file beside it, and
then that file's own version into `index.html` (as `tools/files.js` does): the phones ask for what has another version
than theirs, and for nothing else ([Without a connection](offline.md)).

A listener marks each clip on the listening page «Suena bien» or «Suena mal», and the marks decide what enters the app.
The site's page keeps them in the listener's browser; the owner's copy of it on claude.ai, in its database's `marks`
collection, one document per clip, under the clip's id. Both hand them over at the foot («Mandar tus marcas»; «Para
quien cuida la app: exportar las marcas» on the owner's), which opens on every mark as one JSON array (each document as
the database lists it, `{id, data: {verdict, note, grade, key, text, at}}`, by id) and «Copiar», which says beside it
whether it copied («Copiado.»), or that the text is left selected to be copied by hand. Save that as a `.json` file (a
folder of exported marks works too: one JSON file per mark, the document as the database lists it or its data alone, in
a file named by its id), and run `marks.py` on it: it says what it would do, `--apply` does it, and `--check` fails
while a mark is still to be applied. A held clip marked «Suena bien» enters the app in the sound file of every grade
whose nights ask for its key (as `merge_clips.py` adds a clip, and `voiced.js` after it), and its page entry says when
it was approved: `recheck.py`, which may still fail it, reports it apart and never makes it again (a clip of the app
marked «Suena bien» is approved the same way). A clip of the app marked «Suena mal» is taken out of every sound file, as
`swap_clips.py --hold` does, so its word is shown written, and it is held, its `why` saying so (`marked_bad`). An
alternate marked «Suena bien» is only reported, and so is a mark made on a clip of the app that a re-take has since
replaced: its entry, the same take under the same id, is now the alternate `key#antes…` (or `w:sa'yju#3`), and the mark,
which names the key it had then, is that alternate's. A mark whose entry is gone, or has another key, is reported as not
found. A mark once applied is taken back by marking the clip the other way and applying that: a clip marked «Suena mal»
and then «Suena bien» is again in the files it was in, and its entry over its other takes. Then run `node
tests/test-engine.js --write`, so that `tests/unvoiced.json` lists the silent words as they now are, and `node
tests/test-bigstar.js --write`, since a word that can now be heard changes what the big star asks by ear. The records in
`docs/` stay as they are: they tell how a clip was chosen, and their tests undo a mark applied since before they compare
(`tests/records.js`), and hold that it was applied whole. A word whose clip a listener took out is left out of what the
tests of the lessons expect to be heard, and the rules of the rhyme game and of the big star of 2.º grado's unit 6 are
tried with it put back; a test that still fails after a «Suena mal» tells what its night has lost with that clip. The
marks of 2026-12-03 were all on held clips: eleven «Suena mal», which stayed held, and «Suena bien» on Preescolar's «Che
tĩ», which entered the app; its night («Che akã») then had two words that can be heard, and plays the listening game
again (since 2026-12-13 all three). On 2026-12-13 the re-take rule gave all eleven keys marked «Suena mal» new clips
(jagua, vaka, kavaju, pira, kururu, jasy, akã, tesa, «Che akã», «Che juru» and the story's page 5): each mark stays with
the take it was made on, now the alternate `key#antes` under the same id, which `marks.py` reports and leaves as it is.
Exported with the page's ids, the twelve marks leave `marks.py --check` nothing to apply.

```bash
python3 tools/audio/marks.py path/to/marks --apply
```

`build_review.py` makes the listening page's `voces/clips.json` from a run's `report.json` and the inventory with its
Spanish glosses. Since a mark is kept under an entry's id, an id names one audio (`tools/audio/review.py`): a key's
first clip has its key's id (the CRC-32 of the key, as every id had before); a clip that replaces another gets an id of
its own (the CRC-32 of the key, «#» and the first 10 hex digits of the SHA-1 of its base64), and the entry it replaces
keeps its id, and with it its marks, as the alternate `key#antes` (`#antes2`, … when that is taken), right after it; an
alternate whose audio becomes the app's clip brings its id along. `merge_review.py` and `build_review.py` give ids so;
`build_review.py`, built again over a page that is there, keeps the entries it replaces, not the page's other
alternates. The ids the page has had are kept beside it, in `voces/ids.json`, each with its audio (the first 10 hex
digits of the SHA-1 of its base64), from the first page this rule made (2026-12-03) on: a key's id goes to a clip only
when no page gave it to another audio, so a page built again from an older one cannot give a take an id another take had
(the held clips round built its page again from the round's base each pass, and when its sixth pass made tĩ's alternate
take 160 of «tesa ha tĩ», not take 22, the new take was given take 22's id, `cb4c8c1ab`, which take 22 had had on seven
commits of the held clips' branch (three versions of the page, none on main); it has its audio's, `c8dca0341`), and the
take that had its key's id, back, has it again, and so its marks. Both tools add the ids of the page they write and
write nothing when the page would give an id another audio than the ledger names; nor do they change a page the ledger
beside it does not hold: one whose ids it gives other audios, one with ids it lacks, or one with no ledger beside it at
all, even an empty page or none yet (a ledger lost, or never made: a new one, started from the page alone, would not
know the ids the pages before it gave), unless `--record-page` takes the lacking ids in, as the page gives them, or
starts the ledger (only for a page whose ids no page before it gave other audios). A page that is not there, or is an
empty list (`[]`), beside a ledger with ids in it was there and is lost: `merge_review.py` refuses it, with
`--record-page` or without, and writes nothing (git checkout or git restore gives it back); `build_review.py` builds a
page from its report alone there (over a page that is there it also keeps each entry its report replaces, as key#antes),
the ledger keeping the ids its entries had, and none of the lost page's other entries comes back. A page or a ledger
that is not one (not JSON, nested deeper than Python reads, not a list of entries each with its key, id, audio and
status, not a map of ids to audios) both tools refuse, writing nothing, and `marks.py` a page that is not one or not
there. `test-docs.js` checks the repository's page against the ledger, and the ledger, against git, with every page and
every ledger of `b0458cd` and the commits that descend from it (each id with the audio that came first along every line
of the history; each entry of a committed ledger kept). So a branch that changes the page's ids goes to `main` by a
fast-forward or a merge commit (GitHub's «Create a merge commit»), never «Squash and merge» or «Rebase and merge»: a
squashed or rebased history puts new commits in place of the pages that first gave an id its audio and the ledgers
committed before it, and the check fails it (its tree has `voces/ids.json` and its history lacks `c98c8bd`, the ledger's
first commit). A squash of a branch made after `c98c8bd` would keep only its last page, which the check cannot tell from
a page made so. The clips replaced so far keep the ids they had in the app: `w:sa'yju#3`, `w:apyka#antes`,
`w:avati#antes`, `w:jajotopáta#antes` and `w:ka'i#antes`, and from the third round `w:jajotopáta#antes2` (the first fix
round's clip, with its audio's id), `w:mbarakaja#antes`, `w:mbyja#antes`, `w:nambi#antes`, `w:ryguasu#antes` and `w:oĩ
peteĩ ype#antes`; `w:avati#antes2`, the first cut, which no published page has shown in the app, has its audio's own id.
After the gloss, the page says which clips the app had before: one, «la toma que la app tenía antes»; more, by age, «la
primera toma que tuvo la app» (the oldest, the lowest of them on the page), «la segunda…», up to «la décima», then «la
toma 11.ª que tuvo la app»; a take listed among a key's alternates that the app had (sa'yju's take 3) says so after its
own words, and holds the id the clip had in the app. A held take a new clip replaces keeps its id the same way, as
`key#antes`, and says after the gloss «la toma retenida de antes» (`review.WAS['held']`): the 29 held takes the held
clips round replaced on 2026-12-13 (`w:jagua#antes`, `w:kavaju#antes`, …), eleven of them with a listener's «Suena mal».
A new clip stays in the grade the page lists its key in.

For a new unit, voice only its own words and phrases, then add them without touching the clips already made. A tale
gives its pages, its guess and its questions with their whole answers, and the story a child makes every line it can say
(`C.taleOf`, `C.makeOf`); a night with a story of the sky, the story's pages. A night with a text (a poem, a tongue
twister, a song: `night.text`) gives its lines too, and the questions the big star asks about it; the alternate lines of
a tongue twister (`night.text.alt`, approved in case a line's clip is held) are listed apart, in
`tools/audio/unit-alt.json`, with the questions that go with them (`night.text.altAsks`, which take the place of the
night's questions once the alternate is swapped in), so that a swap has every clip it needs: make them with
`make_sound.py` into a folder of their own, and merge that folder (`merge_clips.py`, as below) only once the lessons
swap the alternate in. `inventory.js` lists what the app asks for, so the active lines and questions, not the
alternates, and each night's rhyme bank (`night.rhymeBank`) for its grade, since the rhyme game names its words aloud
(apyka and aranduka, 1.º grado's words, are in 2.º grado's file). For 2.º grado's unit 6 (`unit_keys.js project g2 6
keys.json`) the main list has 27 keys (its 11 cards, the rhyme bank's 5 other words, the poem's 4 lines, the tongue
twister's 2, the song's 3 different lines and the big star's 2 questions), and the alternates' list 3: the two «ombojy»
lines and «Mba'épa ombojy?», which are made and on the listening page, not in the app.

```bash
node tools/audio/unit_keys.js project g1 5 tools/audio/unit.json
```

```bash
tools/venv/bin/python tools/audio/make_sound.py tools/audio/unit.json tools/audio/out-unit
```

Before merging a new unit's clips, hear every take of the run again from its MP3, the sound the app plays: a take that
passed from the voice's own samples can fail from its MP3 (unit 6's «Oĩ peteĩ ype,» passed heard «oĩ peteĩ ype», and
its MP3 was heard «oẽ peteĩ ype»). A clip whose MP3 fails is made again in a re-take run (`--takes 12 --mp3`, below),
whose take is the one to merge.

```bash
tools/venv/bin/python tools/audio/recheck.py tools/audio/out-unit/takes.json --run tools/audio/out-unit/report.json
```

That re-check only reports what each take's MP3 is heard as; with `--pick DIR`, as in the re-take run below, it also
writes the take of each clip to install, for `swap_clips.py`, `merge_clips.py` and `merge_review.py`.

A tongue twister drills one sound, which may be the one letter a long text is allowed to get wrong: unit 6's
«Mborevi ha mbarakaja ho'u mbeju.» was first kept heard «marakaja». So a twister's lines, like a rhyme word, are made
again until a take is heard exactly, from its MP3: `make_sound.py --exact` (with `--mp3`; without it the option is
refused) keeps a take only when its MP3 is heard exactly as its text, with its end, takes until one is, up to
`--takes`, and holds a clip none of whose takes is; its report says so, and `recheck.py --run --pick` then installs
only a take heard exactly. That line was made before the option, by running `make_sound.py`'s own code with its
stopping rule (`done`) asking for a take with nothing wrong, and `--mp3`. Its fourth take was heard exactly, after two
heard «marakaja» and one «meju»; `recheck.py --run --pick` chose it and `swap_clips.py` put it in the app.

```bash
tools/venv/bin/python tools/audio/make_sound.py tools/audio/retake.json tools/audio/out-retake --takes 24 --mp3 --exact
```

```bash
python3 tools/audio/merge_clips.py tools/audio/out-unit project g1
```

```bash
python3 tools/audio/merge_review.py tools/audio/out-unit/report.json tools/audio/unit.json voces/clips.json
```

`merge_review.py` lists the held clips first on the listening page, then the clips of the run, each with what the check
found wrong with its take (`why`), which the page says to the listener. The page also lists clips that are not in the
app, to be compared with those that are (status `alt`, labelled «Otra toma: no está en la app», with a filter of their
own): unit 6's alternate tongue twister and its question; after the clip the app has, 12 other takes of *sa'yju*, all
the takes of its first re-take run, the clip the app had before among them as take 3; and, after their new clips, the
clips apyka, ka'i, mbarakaja, mbyja, nambi, ryguasu and «Oĩ peteĩ ype,» had before (`w:apyka#antes`, …), the two
Jajotopáta had (`w:jajotopáta#antes2`, the first fix round's clip, and `w:jajotopáta#antes`), the two avati had
(`w:avati#antes2`, the cut that was its first new clip, and `w:avati#antes`) and avati's whole take 6 (`w:avati#6`);
after the held clips round's new clips, the 29 held takes they replaced (`w:jagua#antes`, …, «la toma retenida de
antes»); and, right after the held clips, a new take of two keys still held, heard exactly but not firm (`w:tĩ#nueva`
and `w:hũ#nueva`, «toma nueva, no está en la app: no es firme»: `merge_review.py --alt --tag nueva`). A run's clip that
replaces the app's puts the old one there by itself, as above. `merge_review.py --alt` puts a run's clips there as
alternates: a clip of a key the app has goes under that key with «#» and its take number, or «#» and `--tag`'s word,
right after it and never in its place; a clip of a key the app does not have (an alternate line) keeps its key. `--note`
adds Spanish after the gloss (it works without `--alt` too; `--tag` without it is refused). Each clip that replaced
another the page keeps says so after its gloss: «toma nueva (la de antes está debajo)», «(las de antes están debajo)»
when it replaced more than one, and a clip cut from a phrase «toma nueva, recortada de la frase «…»» (avati's «avati ha
kumanda», mbarakaja's «Ko'ã mbarakaja», mbyja's «mbyja ha jasy», ryguasu's «ryguasu ha guyra», and twenty-five of the
held clips round's, kavaju's «che kavaju» and «Che juru»'s «Ahechuka che juru» among them; sa'yju's «toma recortada de
la frase «mbyja sa'yju»»), a clip cut from one of its own takes «toma nueva, recortada de una toma suya, sin el sonido
que la voz agregó al comienzo» (or «al final», or both: one of the held clips round's, «Ñandu Pysã»), as
`docs/g2-unit6-check.json` and `docs/held-voice-check.json` give each in its `page_note`. A run that brings the same
audio again without `--note` keeps the note; with one, the new note replaces it. `merge_review.py` keeps the alternates
as it keeps every entry, beside their key; `build_review.py`, which writes the page from a report, does not, so a page
made again from scratch with it would lose them.

When the check changes, the clips already in the app are checked again with `recheck.py`. It decodes every clip of
`project/tp-sound-*.js`, transcribes it with the same recognizer, fed as `make_sound.py` feeds it, and judges it against
its text from the inventory (it runs `inventory.js`; `--items` adds the strings of lessons still being written). A clip
whose key the inventory no longer lists is reported as unused, not taken out. For a text with a nasal vowel it adds a
second signal, `nasal`: for each nasal letter, how much better the recognizer explains the text as written than with
that letter said oral (above 0 the nasal is heard; *pytã* heard «pyta» scores about −4, *mokõi* about +12). The judge
decides. A word of up to 6 letters that lost a nasal vowel fails it outright: *ovetã* («oveta», −7). (A g̃ has its own
measure, above: story page 3 is held for its *hag̃ua*, −7.55 at best.) In a longer word, which may lose one letter in
five, a clip the judge passes whose nasal vowel both signals find oral (lost, and a ratio below 0) is held all the same
until a listener approves it. The re-check hears the MP3, the sound the app plays, while `make_sound.py` hears a take
before it becomes an MP3: the two transcripts differ for about one clip in eight (*óga* «oga» and «ola»), unless
`make_sound.py` runs with `--mp3`, which judges each take by its MP3.

```bash
tools/venv/bin/python tools/audio/recheck.py tools/audio/out-recheck/installed.json --retake tools/audio/retake.json
```

The clips that fail, those held because both signals find a nasal vowel oral, and those the lessons ask for that no
sound file has yet are then made again in a re-take run (`--retake` writes them to `tools/audio/retake.json`, one item
per key, as the inventory lists it; never a clip a listener let into the app, whose page entry says approved, which the
re-check reports apart): with `--takes 12`, a clip that still fails, or whose best take lost a nasal vowel,
gets up to twelve takes (past the sixth, the same three rates come back with new seeds, every other three after a
pause). `recheck.py --run` re-checks every take of the run and gives its nasal ratio; with `--pick`, it writes for each
clip the take to install: of the takes that pass (not one whose nasal vowel both signals find oral), one that kept every
nasal vowel, then the judge's own order, then the clearest nasal (a ratio of 2 or more). A clip with no such take is
listed in `held.json`. Its `report.json` says what the re-check found, not what the run had found: a chosen take is in
the app, and a held clip comes with its closest take, as the listener will hear it.

```bash
tools/venv/bin/python tools/audio/make_sound.py tools/audio/retake.json tools/audio/out-retake --takes 12 --mp3
```

```bash
tools/venv/bin/python tools/audio/recheck.py tools/audio/out-retake/takes.json --run tools/audio/out-retake/report.json --pick tools/audio/out-pick
```

`swap_clips.py` then does the two steps `merge_clips.py` (which only adds) does not: a clip made again replaces the old
one in every sound file that has its key, and the keys of a JSON list (the clips that still fail after every take, and
those held as above) are taken out of every file, so their words are shown written until a listener approves a clip.
`merge_clips.py` adds the new ones, `copy_clips.py` copies them into the other grades that ask for them, and
`merge_review.py` puts the run on the listening page.

```bash
python3 tools/audio/swap_clips.py project --clips tools/audio/out-pick --hold tools/audio/out-pick/held.json
```

```bash
python3 tools/audio/merge_review.py tools/audio/out-pick/report.json tools/audio/inventory.json voces/clips.json
```

A word whose last syllable carries a rhyme (a word of the rhyme game) has itself as its `end`, as a poem's line has its
last word: `inventory.js` and `unit_keys.js` give it to the text's rhymes and to the rhyme bank's words. The rhyme game
names its wrong cards aloud too, so `inventory.js` gives the same end to every word `C.rhymeFoils` can deal beside a
heard pair, on any night or big star: for each ordered pair and each picture, the cards it deals with every other
picture set aside (a deal can only set pictures aside, so the list holds whatever a game's rounds set aside); for 2.º
grado's unit 6, 32 words. The game deals only words that have a clip, so the deal looks ahead: it runs as if every key
the lessons ask for had one, and a held word it would deal once voiced has its end already, which its re-take is made
and judged with (none today: of the ten held so on 2026-12-13, jagua, kavaju, kururu, jasy, so'o, tatu, guasu, chipa and
kamby got their clips that day, made and judged with it, and narã in the held clips round's fifth pass). A key has the
end in every grade that lists it, and `recheck.py` judges a key with the end any grade gives it (apyka, 1.º grado's
chair, is 2.º grado's rhyme word too). A word can also be made again as an item with its own `end` (in a re-take run's
list: `{"grade": "pre", "key": "w:sa'yju", "text": "sa'yju", "kind": "word", "es": "amarillo", "end": "sa'yju"}`): the
check then passes a take only when the whole word is heard last, and with `--exact` the run goes on, up to `--takes`,
until a take is heard exactly. For *sa'yju* none was.

When unit 6 was reviewed, every word its rhyme game can name aloud (its 12 rhyme words, and the 22 other words
`C.rhymeFoils` can deal as wrong cards on the poem's night) was heard again from its MP3, with the word as its end:
apyka (heard «apyha»), avati («ava'i») and Jajotopáta («ñajotopáta») failed. apyka and Jajotopáta were made again
with `--exact --takes 24`: their takes 11 and 7 are heard exactly. Alone, the voice says avati «ava'i» (2 of 96
takes heard «avati», neither firm at its start), so its clip was then cut from a take with the pause first, where its
a starts. `docs/g2-unit6-check.json` lists each in «voice»: how it was made, what was heard, its margins, the clip it
replaced.

A second round held each of these words to its end in `recheck.py` itself (none failed) and measured each last syllable
like for like, the word and its rival spelled alike: óga beats «ova» by +2.28 (with the accent on both sides or on
neither; an earlier measure that set «óga» against «ova» gave −1.31) and was kept. A weak or failing clip is made again
by a rule, which `tools/audio/takes.py` applies (`--exact` stops at the first take heard exactly, so it is not the
rule's tool). `takes.py` makes takes of a key's `make_sound.py` schedule from any number to any other, byte for byte as
`make_sound.py` makes them (its own `Voice` and `mp3`), and measures each from its MP3 with `recheck.py`'s recognizer:
heard exactly with the end and the right first sign (*c* for *k* counts), its last syllable's margin like for like and
nothing before it, and whether it is firm, still so after four small changes (30 ms more silence before it, peak 0.7,
its MP3 encoded again, an MP3 at 64 kbps). The last syllable's rivals are the text with that syllable's consonant
changed into each of `takes.CONS` (h, k, g, t, d, j, p, b, m, n, r, l, s, v, ch, mb, nd, ng, nt, ñ and x), dropped or
made a puso, and what the clip was heard as when the check counts a letter of it wrong; nothing before it is the text
with one of `takes.BEFORE` before it. *y* is not among those consonants: before a vowel the recognizer writes *y* for
*j*, as Spanish spells the same sound («mbaracaya» for mbarakaja), as it writes *c* for *k*, and a rival is another
sound. The check is no less strict for that: it reads the *c* as *k* but counts the *y* a wrong letter, so a clip heard
«mbaracaya» is not heard exactly, and one heard so under a change is not firm and is made again, as mbarakaja's was
(heard «mbaracaya» at peak 0.7). Its new clip beats «mbarakaya» by +2.93 from its MP3 and by +1.69, the least, under the
changes (at 64 kbps), heard «mbarakaja» exactly under each; the record notes it. With `--pick` it applies the rule
against the installed clip, read from the sound files: the firm candidate with the largest smallest margin is installed
when that margin is at least +2 and beats the installed clip's by at least +1, or, when the installed clip is not firm,
+2 alone, as for a held key, which no sound file has a clip of, and so has none to beat; it writes the take as a run's
`report.json`, which goes on as a re-take run's does: `recheck.py --run --pick` hears it again, then `swap_clips.py` and
`merge_review.py` install it. The rule is for a word the rhyme game names aloud (a key with an end) and for a held key:
one with no end in the inventory (a phrase, a story page, a word no rhyme game deals) is made and measured with its
text's last word as its end (`takes.item_end`: *juru* for *Che juru*), and its report has that end, which `recheck.py
--run --pick` judges it with too; a key with no end that a sound file has a clip of is refused. `--installed` measures
every installed clip with an end (a clip a listener let into the app is listed, not measured), and names apart a key
with an end that no sound file has a clip of (a held word the game would deal once voiced). `tools/audio/cut.py` cuts a
word out of takes of carrier phrases where the recognizer's alignment puts it, for a word the voice does not say right
alone, and measures each cut the same way (a held word's with the word as its end), so that `takes.py --pick --rows`
ranks cuts and takes together; given a recorded cut's phrase, take and point, it makes that clip again and compares it
with the sound files'. It cuts where the check hears the word once in what was heard, with something before or after it:
the shortest run of the transcript that `judge` hears as the word exactly, with its end, the recognizer's own spelling
forgiven as `judge` forgives it, its spacing too, so a word heard joined to the one before it («tesa hatĩ» for *tesa ha
tĩ*) or with the acute («ypíra») is found, and so is one whose g̃ is heard as a g, for the recognizer seldom writes that
mark (how nasal it sounds is measured on the cut); never inside a digraph (*ch*, *mb*, *nd*, *ng*, *nt*, *rr*) or before
a letter's mark, and not in a take heard as the word alone or with it twice. A phrase (a key of several words) is found
so too, its words one after another, and a word or a phrase is cut out of its own takes too (`{"own": true}` in the list
of phrases, `--own` for one cut), where the voice said something before or after it («peche akã» for «Che akã»), as
avati's first new clip was cut from its take 71 where its a starts. ka'i beat «kai» by only +1.59: of its 48 takes, its
take 7 (+4.77) replaced it, and `takes.py` makes it again byte for byte. avati, a wrong card in more than half the plays
of the rhyme game, had the thinnest margins (+1.82): every route was tried, 144 more takes of its schedule (more takes
are the only other seeds `make_sound.py` has; it has no option for other rates) and cuts from six carrier phrases, and
its clip is now cut from «avati ha kumanda» where avati ends (+5.12), which `cut.py` makes again byte for byte. A third
round measured every installed clip with an end (38): none was under +2, and six were not firm (Jajotopáta, heard
«jajotopãta» with 30 ms more silence before it, mbarakaja, mbyja, nambi, ryguasu and the poem's «Oĩ peteĩ ype,»). Each
was made again by the rule over takes 1 to 96 of its schedule and, for a word, cuts from carrier phrases: Jajotopáta's
take 61, nambi's take 39 and the line's take 69 were chosen, and mbarakaja, mbyja and ryguasu are cut from «Ko'ã
mbarakaja», «mbyja ha jasy» and «ryguasu ha guyra». Every installed clip with an end is now firm, the smallest margin
óga's +2.28. Where the quietest point still leaves a sound of the word before, the cut can be tried a few hundredths of
a second to either side with `--from` or `--to`: *angu'a*, heard «ãngu'a» from «peteĩ angu'a» as it is cut by itself, is
right from 20 ms later (+4.20).

On 2026-12-13 the rule made every held key again (the held clips round, `docs/held-voice-check.json`): of the 33 clips
the listening page held back, takes 1 to 96 of each key's schedule and, for the 25 single words, cuts of takes 1 to 24
of carrier phrases, then takes 97 to 192 of each key with no candidate at +2, all with two threads; a key with no end in
the inventory (23 of them) was measured with its text's last word as its end. Then each of those 5568 takes was heard
again from its wave, and where a key was heard there with a sound before or after it, it was cut out of its own take
(`cut.py`, `{"own": true}`). Then `cut.py` was made to find a key where the check hears it once (above), and every take
of a carrier phrase or of a key's own it had not cut was cut again where it now finds the key: 342 more cuts («tesa
hatĩ», «porundy hapa», «chipaso'o», «ypíra», «ryguasu acã»), every cut made before at the same letters. And for the keys
of several words, carrier phrases were drafted, checked and refuted as the words' were (the 41 that stood after both
checkers, takes 1 to 24 of each), and then the three the first checker had dropped for their sound alone were cut too,
takes 1 to 24. Last, for every key still held after all that, takes 25 to 192 of each of its carrier phrases were cut,
the depth of its own takes (4704 more takes). And for the five keys still held after that (story page 3 aside), every
other text that holds the key's word as a word of its own and whose Guarani stands was cut too (but «pa mitã», drafted
for pa: see below), takes 1 to 192: the course's own («Narã oĩ ajaka ryepýpe», a place card of 2.º grado, cut as the
word it is in the inventory, so from its own takes; two of Preescolar's night titles, a line it has the child say and a
card), the one carrier phrase of another key that holds one («Mitã oke ha jagua oĩ tupa ykére.») and the four phrases
the first checker had replaced for their sound alone («peteĩ narã», «mokõi narã», «peteĩ mitã», «mokõi mitã») (1920 more
takes). And for the four keys still held after that, every phrase the round had cut at the phrase rate (0.92) was cut at
the word rate too (0.85, the rate of the app's word clips: `"kind": "word"`), with «pa mitã» (which the first checker
had replaced for pa, since pa came first) at both rates, «Che tĩ» at the phrase rate, and the Say line «Akã, tesa, tĩ,
juru!»'s own takes, by its key (`{"item": …}`) (4416 more takes). Then, for tĩ and hũ, takes 193 to 384 of the one
phrase of each whose cuts had been heard exactly, at the word rate («tesa ha tĩ», «Morotĩ ha hũ»: 384 more takes, 5 cuts
heard exactly, none firm). 29 keys reached the bar of +2 (a held key has no installed clip to beat): 25 cuts from
phrases (among them «Che juru», from «Ahechuka che juru», +10.82, the story's page 5, from «Kuehe jasy ombohesape tape,
…», +8.78, «Héẽ, roipytyvõta.», from «Che sy he'i: héẽ, roipytyvõta.», +7.66, and «Jagua oĩ tupa ykére», from take 172
of «Ko pyhare jagua oĩ tupa ykére.», +8.00, which no take had given, «Che akã», from «Kóva che akã», +9.46, ovetã and
okẽ, from takes 53 and 175 of «eipe'amína ovetã» and «emboty okẽ», +7.60 and +4.13, which their phrases' first 24 takes
had not given, narã, from take 17 of the place card, +8.51, which its carrier phrases had not given, and mitã, from take
156 of «mokõi mitã» at the word rate, +2.45, which no phrase had given at the phrase rate), 1 cut from a key's own take
(«Ñandu Pysã», +7.56) and 3 takes; the thinnest margins are vaka's (+2.28, from «peteĩ vaka»), mitã's (+2.45, its
nearest rival «imitã»: the cut starts in connected speech, right after mokõi's i) and irũ's (+2.61, cut from a take of
«che irũ» heard as one word). Each was heard again by `recheck.py --run --pick`, added to the sound file of every grade
whose nights ask for its key (`merge_clips.py`, `copy_clips.py`) and put on the listening page by `merge_review.py`, the
held take right under it as `key#antes`, and each is made again byte for byte by `takes.py` or `cut.py` from what its
entry gives (`takes.py` refuses a key with no end that a sound file has a clip of, so for such a key it is run with
`--project` naming sound files without it). 4 keys stay held: none of their takes and cuts was heard exactly, or, for tĩ
and hũ, the ones that were are not firm (each of tĩ's 22 is heard otherwise with 30 ms more silence before, 21 as «ti»
and one as «i»; of hũ's 2, one fails peak 0.7 and the other that silence), and each of these two has its best such take
on the page as an alternate, `key#nueva`, for a listener to compare. Story page 3 reaches the voice as «… hagua.», since
it has no letter for g̃; measured again on 2026-12-23 as a g̃ is measured now, none of its 144 takes says that g through
the nose (the best −7.55, under the bar of −6). `test-docs.js` holds the record as it holds unit 6's, and holds it to
account for all 33 keys.

```bash
tools/venv/bin/python tools/audio/takes.py --installed tools/audio/out-takes/installed.json
```

```bash
tools/venv/bin/python tools/audio/takes.py w:mbyja --takes 1-96 --out tools/audio/out-takes/mbyja.jsonl
```

```bash
tools/venv/bin/python tools/audio/cut.py mbyja tools/audio/phrases.json 1-24 tools/audio/out-takes/mbyja-cuts.jsonl
```

```bash
tools/venv/bin/python tools/audio/takes.py w:mbyja --pick tools/audio/out-takes/mbyja --rows tools/audio/out-takes/mbyja.jsonl tools/audio/out-takes/mbyja-cuts.jsonl
```

```bash
tools/venv/bin/python tools/audio/recheck.py tools/audio/out-takes/mbyja/takes.json --run tools/audio/out-takes/mbyja/report.json --pick tools/audio/out-pick
```

(`phrases.json`: `[{"text": "mbyja ha jasy", "kind": "phrase"}, …]`, and `{"own": true}` for the word's own takes;
`cut.py` takes the word as written or its key, `"w:héẽ, ikatu"`, whose comma the written word loses; `takes.py` and
`cut.py` make the folders they write into. `cut.py avati --phrase "avati ha kumanda" --take 14 --to 649` makes avati's
clip again. A course text that is a word of the inventory is cut as that word, `"kind": "word"` (one cut again: `--kind
word`), so that its takes are its own: `cut.py narã --phrase "Narã oĩ ajaka ryepýpe" --kind word --take 17 --to 650`
makes narã's, and any phrase can be cut at a word's rate so: `cut.py mitã --phrase "mokõi mitã" --kind word --take 156
--from 716` makes mitã's. Any item of the inventory is cut from its own takes by its key, `{"item": "w:akã, tesa, tĩ,
juru"}` (one cut again: `--item`): a line whose key keeps what its written form loses, as this one keeps its commas, has
takes no phrase gives.) Then `swap_clips.py` puts the chosen take in every sound file that has the key (and `voiced.js`
writes the index again), and `merge_review.py`, which needs the inventory, written as above, puts it on the listening
page with a note that says it is new, the clip it replaced right under it as an alternate, with its id:

```bash
python3 tools/audio/swap_clips.py project --clips tools/audio/out-pick --hold tools/audio/out-pick/held.json
```

```bash
node tools/audio/inventory.js > tools/audio/inventory.json
```

```bash
python3 tools/audio/merge_review.py tools/audio/out-pick/report.json tools/audio/inventory.json voces/clips.json --note "toma nueva, recortada de la frase «mbyja ha jasy» (la de antes está debajo)"
```

Last, the clip gets its entry in `docs/g2-unit6-check.json`'s «voice», as `test-docs.js` and `test-roles.js` ask (dated,
how it was made, what was heard in its MP3, its margins, `firm` and `firm_heard`, `page_note`, the clip it replaced, and
`counts` and its `role`: `node tests/test-roles.js` prints the counts of an entry that has none, `other_big_stars` among
them for a clip no sound file of 2.º grado has), and its key goes into `test-docs.js`'s `INSTALLED` for that record (a
held key's clip goes in `docs/held-voice-check.json`'s «voice», with no `counts` or `role`, its held take in `before`
with the marks on it, and the key leaves its «still_held»). The sequence was run so, end to end, on a key no round had
made again, óga, in a scratch copy of the repository: of its takes 1 to 96 and the cuts of takes 1 to 24 of «peteĩ óga»
and «óga guasu», `--pick` chose a cut from take 7 of «peteĩ óga» (+5.22, +5.11 under the changes; the bar +3.28, since
the installed clip, take 3 of its schedule, is firm at +2.28), `recheck.py` heard it again, `swap_clips.py` put it in
1.º and 2.º grado's sound files, `merge_review.py` on the page with the old clip right under it, and with its entry
every test passed. That copy is gone: óga's clip in the app is the one it was.

`takes.py KEY --against TEXT …` measures one clip over rival texts given on the command line, from its MP3 and under
each of the four changes: the key's installed clip, or a listening page entry's (a key with «#», from `--page`,
`voces/clips.json` by default), each rival read as the check reads a text, so given with the text's marks, like for
like. MEC.md's figures for «Oĩ peteĩ ype,» come from it: its clip beats «oĩ peteĩ hype» by +5.62 and «oĩ peteĩ vype» by
+4.23 from its MP3 (+3.05 and +2.00 the least under the changes, with 30 ms more silence before it), its first clip
(`w:oĩ peteĩ ype#antes`) by +1.71 and +3.50 (with 30 ms more silence before it, it is heard «oĩ peteĩ hype»), the card
ype's clip by +7.34 and +9.91; and so does mbarakaja's margin over «mbarakaya».

```bash
tools/venv/bin/python tools/audio/takes.py "w:oĩ peteĩ ype" --against "oĩ peteĩ hype" "oĩ peteĩ vype"
```

*Sa'yju* (Preescolar's colour, and the rhyme game's pair of *mbeju*) is cut from a phrase, as avati's now is: none of
128 takes of the word alone (several rates, seeds and noise settings, pauses, and the spelling «sa'yjú») is heard
right, its last syllable heard «du», «tu», «hu» or another, or, where it is «ju», a sound before the s, while «mbyja
sa'yju» is said right. Its clip is a take of «mbyja sa'yju» (the voice as `make_sound.py` sets it, rate 0.92 × 1.06,
seed 539900288) from where the s of *sa'yju* starts (from the loudest point of the s's noise in the frames the
recognizer's alignment gives the s, back to where the sound above 4 kHz no longer outweighs the sound below 1 kHz),
faded in over 10 ms, then trimmed, padded and made an MP3 as `make_sound.py` makes a take; to make it again, cut takes
of the phrase so until one's MP3 is heard exactly «sa'yju», with *sa'yju* as its `end` and nothing heard before the s.

On a machine shared with other work, `OMP_NUM_THREADS=2` keeps `make_sound.py`, `recheck.py`, `takes.py` and
`cut.py` to two cores. A run makes the same clips byte for byte only with as many threads as they were made with: the
voice's samples differ in their last bits from one number of threads to another (by 3e-5 at most), and so do their MP3s.
With two threads, a default run makes unit 6's purahéi and «Mba'épa ho'u?» again byte for byte; with one, it makes other
bytes. `make_sound.py` from before `--exact` gives the same bytes as today's with each: with two threads the clips the
app has, with one the same other bytes.

## A melody, or a person's voice, later

The song of 2.º grado's unit 6 is said in turns, not sung: nobody has written it a melody, and the synthetic voice
cannot sing. No text has a person's recording either. Either can come later without changing what is there (a text
is `{ kind, lines, … }` in `project/tp-grades.js`, and a field can be added to it):

- **A melody** needs a person to write one for the settled words: their own, not a known tune, with their written
  consent to publish it under the licence the app will have (it has none yet: see [Licences and
  credits](../README.md#licences-and-credits)), and their credit here and on the grown-ups' screen. Then the text gets
  its notes (for each line, one note for each syllable, its pitch and length, every stressed syllable on a beat) and its
  tempo; `tpSound.tune` plays them as it plays the ticks now; the song game lights each syllable at its note, and its
  title, hints and grown-up notes say that it is sung; `tests/test-texts.js` checks that the notes fit the syllables and
  their stresses.
- **A person's recording** of a poem, a tongue twister or a song needs the written consent of whoever says or sings it
  (a parent's or guardian's for a child, who is credited by first name only), the licence and the credit. It goes in a
  sound file of its own, loaded only where a text has one, as a clip of kind `human` (the voice switch already leaves
  those alone), with where each line starts and ends, so that the screens can play one line at a time (`tpSound.play`
  can start a clip partway, but not stop it at the end of a line). The sound tools must learn to keep it:
  `install.py` writes the list of sound files and of voices from a run of the synthetic voice, `merge_clips.py`,
  `copy_clips.py` and `swap_clips.py` read only that voice's clips, and `tests/test-engine.js` accepts a clip only as
  they write it.

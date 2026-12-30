# Mborevi Rape

A Guarani app for children, organised by the grades of Paraguay's Ministry of Education (MEC). Mborevi'i, a little
tapir, walks along the Milky Way (*Mborevi Rape*, "the tapir's path") from one lesson to the next. Each grade is a
figure of the Guarani sky, from the Moon (Preescolar) to the Sun (9.º grado). It is an independent project that follows
the MEC's programs, not an app of the MEC.

**Play it: https://jorycook.github.io/mborevi-rape/**, on a phone or a computer, with nothing to install and no account.
What a child has played stays on that phone ([more about that](docs/site.md)).

![Five of the app's screens: Mborevi'i asleep on the moon; the path, with tonight's lesson; a word to find among three pictures; a page of a tale; and the sky, with its grades](docs/screens/app.png)

- **Grades, not CEFR levels:** Preescolar, then 1.º to 9.º grado of the Educación Escolar Básica, in the MEC's three
  cycles.
- **Three home-language tracks** («¿Qué se habla en casa?», asked from 1.º grado on: Preescolar is the same in every
  home), following the MEC's three bilingual proposals:
  - Más guaraní: Guarani as mother tongue (Propuesta A).
  - Más castellano: Guarani as second language (Propuesta B).
  - Las dos: both languages as mother tongues (Propuesta C).
- **Four abilities:** the games train the four abilities of the MEC programs: *Ahendu* (listen), *Añe'ẽ* (speak),
  *Amoñe'ẽ* (read) and *Ahai* (write).

Every claim the app makes about the MEC, with the document and page behind it, is in [MEC.md](MEC.md).

## A night on the path

Each night has three short games. The first, «Ehecha ha ehendu», shows the night's words one by one, each with its
picture and its voice; the other two change from night to night. Three nights make a unit, and a unit ends with its big
star, a quiz of up to five questions. A wrong answer costs nothing: Mborevi'i says the word again, and after two misses
the right picture glows. From a grade's second night on, a night opens with a few words of the nights before.

![Ten of the games: the floating stars, the syllables, the song, the house at night, a tale of the child's own, the fireflies and their jars, the hours of the day, the great rhea of stars, the windows of «Mávapa?», where who cannot be meant goes to sleep, and a riddle with what it meant](docs/screens/games.png)

The 30 games, the ability each one trains and how a night is put together are in [docs/games.md](docs/games.md).

## What is written

| Grade | Units | Status |
| --- | --- | --- |
| Preescolar | 6 | All written, all played by ear |
| 1.º grado | 8 | All written |
| 2.º grado | 6 | All written |
| 3.º grado | 6 | All written |
| 4.º–9.º grado | 5–6 each | Outlined: titles, what the MEC's program asks and what the app will do with it |

Mborevi'i's voice is synthetic: 508 clips, each checked by speech recognition. Six more wait for a person who approves
them ([docs/voice.md](docs/voice.md)).

**Who has checked the Guarani: programs, not people.** It was drafted and checked by artificial intelligence working
from written sources: corpora, dictionaries, grammars and the MEC's documents. Where this file, MEC.md and the records
in `docs/` speak of a draft, a reader, a check or a judge, they mean a run of such a program. Only the «listener» who
marked clips on the listening page is a person. No Guarani speaker and no teacher has approved the texts yet: the
questions for one, in Spanish and on one page, are in [PREGUNTAS.md](PREGUNTAS.md), all that is open in each unit is in
[MEC.md](MEC.md), and the [listening page](docs/voice.md#listen-to-the-clips) is where to answer.

## You can help

- **You speak Guarani, or teach it.** [PREGUNTAS.md](PREGUNTAS.md) has the open questions, in Spanish and numbered. On
  the [listening page](https://jorycook.github.io/mborevi-rape/voces/voces.html) you can mark each clip «Suena bien» or
  «Suena mal».
- **You found a mistake.** Say it in the [issues](https://github.com/jorycook/mborevi-rape/issues).
- **You program.** The app is plain HTML and JavaScript, with no build step: what is in this repository is what the
  site serves. After any change to a board or a script, run `node tools/files.js`: it writes the file's new version into
  `index.html`, by which a phone knows what to ask for ([more](docs/offline.md)). [docs/units.md](docs/units.md) tells
  how a unit is added.

## On your computer

```bash
python3 -m http.server 8766
```

Then http://127.0.0.1:8766/ is the whole app, as on the public site. The logic's tests run in Node, all of them at once:

```bash
node tests/all.js
```

## To read more

| File | What it tells |
| --- | --- |
| [MEC.md](MEC.md) | what the app says about the MEC's program, with the document and the page, and what each unit leaves open |
| [PREGUNTAS.md](PREGUNTAS.md) | the open questions for a Guarani teacher, in Spanish |
| [docs/games.md](docs/games.md) | every game, how a night is put together, the sky, the grown-ups' screens, several children on one phone |
| [docs/site.md](docs/site.md) | the public site: screens and letters of every size, browsers, what is kept on the phone, sharing the link |
| [docs/offline.md](docs/offline.md) | how the app opens without a connection, and how to take a version back |
| [docs/units.md](docs/units.md) | adding a unit, step by step |
| [docs/voice.md](docs/voice.md) | the listening page, the clips, how they are made and checked, a melody or a person's voice later |
| [docs/pictures.md](docs/pictures.md) | how the pictures are drawn |
| [docs/tests.md](docs/tests.md) | what each test looks at, what GitHub runs at a push, and when it runs nothing |
| [docs/preview.md](docs/preview.md) | the tools that open, measure and photograph the screens |
| [docs/README.md](docs/README.md) | every folder and file, and the records of how the Guarani was settled |

## Licences and credits

- **Voice:** the clips in `project/tp-sound-*.js` and `voces/clips.json` were made with MMS-TTS Guarani by Meta AI
  (Pratap et al., 2023). It is licensed **CC BY-NC 4.0**, so the clips are for **non-commercial use only**. The
  grown-ups' screen says so too («Sobre Mborevi Rape»), with a link to the licence.
- **Recognizer:** the transcripts on the listening page (`voces/clips.json`, `heard`) come from MMS speech recognition
  by Meta AI (`facebook/mms-1b-all`, Guarani adapter), CC BY-NC 4.0; it is a tool of `tools/audio` and is not part of
  the app.
- **Mozilla Common Voice, Guarani** (version 15, CC0): sentences read by 48 people were measured once, to set the bar
  for a g̃ in the voice check. None of the recordings is in the repository.
- **Written sources:** the records in `docs/` quote single sentences as evidence, each marked with where it was read:
  the Guarani Wikipedia (CC BY-SA), Tatoeba (CC BY 2.0 FR), Mozilla Common Voice (CC0), SMOL (CC BY 4.0), MADLAD-400
  (ODC-BY) and other collections of web pages, Jojajovai, the AmericasNLP data, the Guarani Bible. Those sentences are
  their authors'; none of the collections is in the repository.
- **Tales and legends:** 3.º grado's are told in the app's own words, and the last page of each (of the rhea of stars,
  the end card) says who gathered it or tells it: Domingo Aguilera Jiménez; Feliciano Acosta and Domingo Aguilera; David
  Galeano Olivera (the legends of the yerba mate and of the stars, the Moon's children); and Germano Bruno Afonso, who
  wrote down what Guarani people of Brazil tell of the great rhea in the sky. Their texts are not in the repository: the
  records quote single sentences.
- **Riddles and poems:** the eight riddles of 3.º grado's unit 6 are quoted as they are told. Five of them were told in
  Paraguay before 1911 (Robert Lehmann-Nitsche, «Adivinanzas rioplatenses», Buenos Aires, 1911); for the others
  [MEC.md](MEC.md) says where each was read, and that the moon's was found only where Domingo Aguilera tells it. The
  poem that the child says there is the app's own; the four lines for the family, the refrain of «Che luséro Aguai'y»,
  are by Juan Manuel Ávalos (1870).
- **React** 18.3.1 by Meta is included in `runtime/vendor/` under the MIT licence, which is in `LICENSE-react.txt` next
  to it. The runtime that plays the boards (`runtime/dc.js`) is this project's own code.
- **Fonts** (`runtime/fonts/`), all under the SIL Open Font License 1.1, whose texts are next to them: Andika by SIL
  International (its licence reserves the names "Andika" and "SIL", so its files are Google's, unmodified), Baloo 2 by
  Ek Type, and Nunito by The Nunito Project Authors (cut to the characters the app needs, by
  `tools/fonts/subset-nunito.sh`).
- **MEC documents:** they are not included. MEC.md cites them by title and page.
- **App code and content:** no licence has been chosen yet. Until there is one, ask before reusing them, in the
  [issues](https://github.com/jorycook/mborevi-rape/issues).

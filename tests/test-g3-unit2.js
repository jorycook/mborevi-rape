/* 3.º grado's unit 2, «Mombe'u», is the settled one (docs/g3-unit2-check.json).
   - «final», string for string: the unit's title, its nights, their cards and syllables, the two tales (who told them,
     their pages, the guess, the questions with their answers and the other choices), the dialogue and who says each
     line, the pieces of the story the child makes, the games of each night and the titles of the new games; NFC, with
     the ASCII puso.
   - Every Guarani string in «final» was read by a reader who had not written it («rechecks»: a verdict «ok» on that
     string), or is a word an earlier unit teaches as it is, or one of a sentence that was read.
   - Every verdict of the first three checks that is not «ok» was answered: its string is in «changed», or «rejected»
     says why it stayed; and what was changed is not in the app any more.
   - «revised»: what a review of the unit once built changed is in the app as it says, and the old words with their
     Spanish are not.
   - «voice»: each clip of the unit is the recorded one, on the listening page as recorded, and made as its words say;
     «copied» and «still_held» as they say (tests/records.js). Everything of 3.º grado that the app says aloud
     (tools/audio/inventory.js) is accounted for by one of its units' records.
   Fails (exit code 1) on any. Usage: node tests/test-g3-unit2.js */
require('./settled.js')('g3', 2, ['tale', 'wh', 'make']);

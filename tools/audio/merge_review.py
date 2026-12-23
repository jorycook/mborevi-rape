# Adds the clips of a partial make_sound.py run to the listening page's data (voces/clips.json), keeping every entry
# already there. Spanish glosses come from an inventory with «es» (e.g. the unit's own words and say phrases).
# A mark made on the page stays with its clip, not with its key (review.py): the same audio keeps its entry's id (and
# the note after its gloss, unless --note gives another); a key new to the page gets the id of its key, unless the ids
# the page has had (the ledger beside it, voces/ids.json) give that id to another audio: then the id of its audio; a
# clip that replaces the one its key had gets an id of its own, and the entry it replaces keeps its id, and so its
# marks, as an alternate right after it, key#antes (#antes2, … when that is taken), «la toma que la app tenía antes»
# (or, when it was listed already among the key's alternates, as sa'yju's take 3, that entry says so after its own
# words). So a re-take needs no step of its own to keep the clip it replaces. The ledger gets the ids of the page
# written; a page that gives an id another audio than the ledger names is not written (nor the ledger). Nor is a page
# changed that the ledger does not hold (review.take_in): one whose ids it gives other audios, one with ids it lacks,
# or one with no ledger beside it at all, even an empty page or none yet (a ledger started from the page alone would
# not know the ids the pages before it gave), unless --record-page takes the lacking ids in, as the page gives them, or
# starts the ledger (only for a page whose ids no page before it gave other audios). A page that is not there, or is an
# empty list ([]), beside a ledger with ids in it is lost (git gives it back), and is not started again. A page or a
# ledger that is not one (not JSON, nested deeper than Python reads, not a list of entries each with its key, id, audio
# and status, not a map of ids to audios) is refused, nothing written (review.read_page, review.read_ledger).
# A key whose clips the app had before are more than one names them by age: «la primera toma que tuvo la app», «la
# segunda…», … (review.name_old, on every key of the page each time, so a run with an empty report names them anew).
# The page then lists first what most needs a listener: the held clips, then the clips of this run, then the rest; the
# alternates of a key (below) stay with it.
# Each entry keeps what the check found wrong with its take (why: lost_nasal, lost_first, lost_puso), which the page
# says.
# With --alt, the run's clips go on the page as alternates (status «alt», «Alternativa: no está en la app»), to be
# compared with the app's, which they never replace: a clip of a key the app has (an entry on the page that is not an
# alternate) is listed under that key, «#» and its take number (`w:sa'yju#3`, «toma 3»), or «#» and --tag's word,
# right after the entries of its key; a clip of a key the app does not have (an alternate line of a text) keeps its
# key, and takes the place of the alternate of that key, which stays beside it by the rule above. --note adds its
# Spanish after the gloss, with « · » (the page shows it under the text).
# Usage: python3 merge_review.py OUT_DIR/report.json inventory.json path/to/clips.json [--alt [--tag WORD]] [--note ES]
#        [--record-page]
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from review import base, broken, keep_ids, name_old, place, read_ledger, read_page, take_in, write_ledger  # noqa: E402

ap = argparse.ArgumentParser(description="Put a run's clips on the listening page.")
ap.add_argument('report')
ap.add_argument('inventory')
ap.add_argument('clips')
ap.add_argument('--alt', action='store_true', help="the run's clips are alternates, not in the app")
ap.add_argument('--tag', help="with --alt: the word after «#» in the key of an alternate of the app's clip (default: "
                "its take number)")
ap.add_argument('--note', help='Spanish added after the gloss on the page')
ap.add_argument('--record-page', action='store_true', help="the page's ids the ledger beside it lacks (all, when it "
                "has none) go into it as the page gives them: only for a page whose ids no page before it gave other "
                "audios")
a = ap.parse_args()
if a.tag and not a.alt:
    ap.error('--tag names an alternate: use it with --alt')

with open(a.report, encoding='utf-8') as fh:
    report = json.load(fh)
with open(a.inventory, encoding='utf-8') as fh:
    inv = {x['key']: x for x in json.load(fh)}
path = a.clips
ledger = read_ledger(path)
# a page that is not there yet is an empty one (take_in then refuses it with no ledger beside it, or --record-page
# starts it); but beside a ledger with ids in it the page was there, and is lost, missing or emptied: a page started
# again would hold only this run's clips
clips = read_page(path)
if ledger and not clips:
    ids = f'{len(ledger)} id is' if len(ledger) == 1 else f'{len(ledger)} ids are'
    gone = 'empty' if os.path.exists(path) else 'not there'
    sys.exit(f'{path}: {gone}, and {ids} in the ledger beside it: the page is lost (git checkout or git restore '
             f'gives it back); a page started again would hold only this run\'s clips; nothing written')
wrong = take_in(ledger, clips, path, a.record_page)
if wrong:
    sys.exit(wrong)

in_app = {c['key'] for c in clips if c['status'] != 'alt'}
done = {}
run = set()
for r in report:
    item = inv.get(r['key'], {})
    key = r['key']
    if a.alt and key in in_app:
        key += '#' + (a.tag or str(r.get('takes', 1)))
    es = item.get('es', '')
    if a.note:
        es = (es + ' · ' if es else '') + a.note
    status = 'alt' if a.alt else 'held' if r.get('excluded') else 'app'
    entry = {'grade': r['grade'], 'kind': item.get('kind', ''), 'key': key, 'text': r['text'], 'es': es,
             'heard': r['heard'], 'cer': r['cer'], 'status': status, 'why': r.get('why', []), 'ms': r.get('ms', 0),
             'b64': r['b64']}
    what = place(clips, entry, ledger)
    for w in what.split('+'):
        done[w] = done.get(w, 0) + 1
    print(f'{key}: {what}')
    run.add(base(key))
# the clips each key's app had before, named by age
for k in sorted({base(c['key']) for c in clips}):
    name_old(clips, k)
# the held clips first, right after them the alternates of a key still held, then this run's; stable: each group keeps
# its order, and a key's alternates come with it
still = {base(c['key']) for c in clips if c['status'] == 'held'}
clips.sort(key=lambda c: (0 if c['status'] == 'held' else 1 if base(c['key']) in still else
                          2 if base(c['key']) in run else 3))
wrong = broken(ledger, clips, path)
if wrong:
    sys.exit(wrong)
keep_ids(ledger, clips)
with open(path, 'w', encoding='utf-8') as fh:
    json.dump(clips, fh, ensure_ascii=False)
write_ledger(path, ledger)
held = sum(1 for c in clips if c['status'] == 'held')
print(f'{done.get("added", 0)} added, {done.get("replaced", 0)} replaced (each kept beside it as an alternate), '
      f'{done.get("same", 0)} the same audio, {len(clips)} clips; {held} held, '
      f'{sum(1 for c in clips if c["status"] == "alt")} alternates')

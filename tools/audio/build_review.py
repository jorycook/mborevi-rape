# Builds the listening page's data (voces/clips.json) from a make_sound.py report and the inventory with glosses:
# one entry per clip key (a story page shared by two grades appears once). The held clips come first, each with what
# the check found wrong with its take (why), which the page says.
# A mark made on the page stays with its clip, not with its key (review.py): a page built for the first time gives each
# entry the id of its key. Built again over a page that is there, an entry whose key had the same audio keeps that
# entry's id; one whose key had another audio gets an id of its own, and the entry it replaces keeps its id, and so its
# marks, as an alternate right after it (key#antes, …), «la toma que la app tenía antes» (review.name_old, as
# merge_review.py names it); a key the old page lacks gets its key's id unless the ids the page has had (the ledger
# beside it, voces/ids.json) give it to another audio: then its audio's. The old page's other entries (its alternates,
# keys the report lacks) are left out: merge_review.py, which keeps every entry, is the tool for a page that is there.
# A page that is not there, or is an empty list ([]), is built from the report alone, beside a ledger too: the ledger
# keeps the ids its entries had, but none of a lost page's other entries comes back (git checkout or git restore gives
# the page back; beside a ledger with ids, merge_review.py refuses to start a page again). A page or a ledger that is
# not one (not JSON, nested deeper than Python reads, not a list of entries each with its key, id, audio and status, not
# a map of ids to audios) is refused, nothing written (review.read_page, review.read_ledger).
# The ledger gets the ids of the page written; a page that gives an id another audio than it names is not written.
# Nor is a page built over one the ledger does not hold (review.take_in): one whose ids it gives other audios, one with
# ids it lacks, or one with no ledger beside it at all, even where there is no page yet (a ledger started from the page
# alone would not know the ids the pages before it gave), unless --record-page takes the lacking ids in, as the page
# gives them, so that the ids of the entries the build leaves out stay in it, or starts the ledger (a first build).
# Usage: python3 build_review.py OUT_DIR/report.json inventory-es.json ../../voces/clips.json [--record-page]
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from review import broken, keep_ids, key_id, read_ledger, read_page, reconcile, take_in, write_ledger  # noqa: E402

ap = argparse.ArgumentParser(description="Build the listening page from a run's report.")
ap.add_argument('report')
ap.add_argument('inventory')
ap.add_argument('clips')
ap.add_argument('--record-page', action='store_true', help="the ids of the page that is there that the ledger beside "
                "it lacks (all, when it has none) go into it as the page gives them: only for a page whose ids no page "
                "before it gave other audios")
a = ap.parse_args()
with open(a.report, encoding='utf-8') as fh:
    report = json.load(fh)
with open(a.inventory, encoding='utf-8') as fh:
    inv = json.load(fh)
path = a.clips
gloss = {(x['grade'], x['key']): x for x in inv}
ORDER = ['pre', *(f'g{n}' for n in range(1, 10)), 'ui']   # the lessons' order, every grade of the school
out, seen = [], {}
for r in sorted(report, key=lambda r: ORDER.index(r['grade'])):
    if r['key'] in seen:
        continue
    item = gloss.get((r['grade'], r['key']), {})
    seen[r['key']] = 1
    out.append({'id': key_id(r['key']), 'grade': r['grade'], 'kind': item.get('kind', ''), 'key': r['key'], 'text': r['text'],
                'es': item.get('es', ''), 'heard': r['heard'], 'cer': r['cer'],
                'status': 'held' if r.get('excluded') else 'app', 'why': r.get('why', []), 'ms': r.get('ms', 0), 'b64': r['b64']})
out.sort(key=lambda c: c['status'] != 'held')   # stable: the held clips first, each group in the lessons' order
old = read_page(path)
ledger = read_ledger(path)
wrong = take_in(ledger, old, path, a.record_page)
if wrong:
    sys.exit(wrong)
out = reconcile(old, out, ledger)
wrong = broken(ledger, out, path)
if wrong:
    sys.exit(wrong)
keep_ids(ledger, out)
with open(path, 'w', encoding='utf-8') as fh:
    json.dump(out, fh, ensure_ascii=False)
write_ledger(path, ledger)
print(len(out), 'clips;', sum(1 for x in out if x['status'] == 'held'), 'held;', sum(1 for x in out if x['status'] == 'alt'),
      'kept beside the clip that replaced them;', round(len(json.dumps(out)) / 1e6, 2), 'MB')

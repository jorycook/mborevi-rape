# Adds the clips of a partial make_sound.py run to the listening page's data (voces/clips.json), keeping every entry
# already there (a mark made on the page stays with its clip id), and replacing an entry only when its key was
# voiced again. Spanish glosses come from an inventory with «es» (e.g. the unit's own words and say phrases).
# The page then lists first what most needs a listener: the held clips, then the clips of this run, then the rest; the
# alternates of a key (below) stay with it.
# Each entry keeps what the check found wrong with its take (why: lost_nasal, lost_first, lost_puso), which the page says.
# With --alt, the run's clips go on the page as alternates (status «alt», «Alternativa: no está en la app»), to be
# compared with the app's, which they never replace: a clip of a key the app has (an entry on the page that is not an
# alternate) is listed under that key, «#» and its take number (`w:sa'yju#3`, «toma 3»), or «#» and --tag's word
# (`w:apyka#antes`, the clip the app had before a re-take), right after the entries of its key; a clip of a key the app
# does not have (an alternate line of a text) keeps its key, and replaces the alternate of that key. --note adds its
# Spanish after the gloss, with « · » (the page shows it under the text).
# Usage: python3 merge_review.py OUT_DIR/report.json inventory.json path/to/clips.json [--alt [--tag WORD]] [--note ES]
import argparse, json, zlib

ap = argparse.ArgumentParser(description="Put a run's clips on the listening page.")
ap.add_argument('report')
ap.add_argument('inventory')
ap.add_argument('clips')
ap.add_argument('--alt', action='store_true', help="the run's clips are alternates, not in the app")
ap.add_argument('--tag', help="with --alt: the word after «#» in the key of an alternate of the app's clip (default: "
                "its take number)")
ap.add_argument('--note', help='Spanish added after the gloss on the page')
a = ap.parse_args()
if a.tag and not a.alt:
    ap.error('--tag names an alternate: use it with --alt')

report = json.load(open(a.report, encoding='utf-8'))
inv = {x['key']: x for x in json.load(open(a.inventory, encoding='utf-8'))}
path = a.clips
clips = json.load(open(path, encoding='utf-8'))


def base(key):
    """the key of the clip an entry is an alternate of (its own when it is none)"""
    return key.split('#')[0]


in_app = {c['key'] for c in clips if c['status'] != 'alt'}
added = replaced = 0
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
    entry = {'id': 'c' + format(zlib.crc32(key.encode('utf-8')), '08x'), 'grade': r['grade'], 'kind': item.get('kind', ''),
             'key': key, 'text': r['text'], 'es': es, 'heard': r['heard'], 'cer': r['cer'],
             'status': status, 'why': r.get('why', []), 'ms': r.get('ms', 0), 'b64': r['b64']}
    at = next((i for i, c in enumerate(clips) if c['key'] == key), None)
    if at is not None:
        clips[at] = entry; replaced += 1
    else:
        # after the entries of its key (an alternate beside the app's clip), or last
        at = max((i for i, c in enumerate(clips) if base(c['key']) == base(key)), default=len(clips) - 1) + 1
        clips.insert(at, entry); added += 1
    run.add(base(key))
# stable: each group keeps its order, and a key's alternates come with it
clips.sort(key=lambda c: 0 if c['status'] == 'held' else 1 if base(c['key']) in run else 2)
json.dump(clips, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
print(f'{added} added, {replaced} replaced, {len(clips)} clips; {sum(1 for c in clips if c["status"] == "held")} held, '
      f'{sum(1 for c in clips if c["status"] == "alt")} alternates')

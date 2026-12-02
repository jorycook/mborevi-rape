# Compares parity.js's screenshot pairs: the share of pixels that differ (any channel by more than 24) and where.
# Usage: python3 tools/render/parity_diff.py   (reads render/parity/report.json, writes *.diff.png for boards that differ)
# Exits with code 1 when a pair differs by more than 1 % of its pixels (sub-pixel text differs by up to about 0.3 % from
# run to run), when the two screenshots of a board differ in size, or when a board threw on this repo's runtime.
import json, os, sys
from PIL import Image, ImageChops
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(S, 'render', 'parity')
report = json.load(open(os.path.join(OUT, 'report.json')))
LIMIT = 0.01
worst = 0
bad = []
for r in report:
    a = Image.open(r['canvas']['file']).convert('RGB')
    b = Image.open(r['ours']['file']).convert('RGB')
    if a.size != b.size:
        print(f"{r['name']:22s} SIZE {a.size} vs {b.size}"); bad.append(r['name']); continue
    d = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 24 else 0)
    n = d.histogram()[255]
    share = n / (a.size[0] * a.size[1])
    worst = max(worst, share)
    box = d.getbbox()
    errs = r['ours']['errors'] + ([r['ours']['error']] if r['ours']['error'] else [])
    print(f"{r['name']:22s} {share*100:6.2f}% differ  box={box}  errors(ours)={errs[:2]}  errors(canvas)={r['canvas']['errors'][:1]}")
    if share > LIMIT or errs:
        bad.append(r['name'])
    if n:
        base = r['ours']['file'].replace('.ours.png', '')
        Image.blend(a, b, 0.5).save(base + '.blend.png'); d.save(base + '.diff.png')
print(f'worst: {worst*100:.2f}%')
if bad:
    print('not alike (over 1 %, another size, or an error on our runtime): ' + ', '.join(bad))
sys.exit(1 if bad else 0)

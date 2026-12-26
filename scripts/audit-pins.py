#!/usr/bin/env python3
"""
Cross-check every map pin and emit a full audit table (CSV + PDF).

Inputs:
  --original  JSON snapshot of pre-audit pin tuples (optional; defaults
              to the current generated data, i.e. no corrections)
  --places    GTA6Help places.json used for the import
  --repo      repo root (tiles + generated data)
  --out-dir   where pin-audit-all.pdf / .csv are written

Checks per pin: source-record match, coordinate conversion
(logical = (game+16384)/32, (16384-game)/32), approx flag vs
verification level, county vs explicit source area text, duplicate
proximity (same category <=16 m), tile land/water sampling with
distance-to-land, category plausibility, bounds/outliers.
Coordinates are never fabricated: approximate pins stay approximate,
uncertain pins are listed as Uncertain.
"""
import argparse, collections, csv, json, math, os, re, sys, unicodedata
from collections import defaultdict, deque

COUNTY_NAMES = {
    'keys': 'Leonida Keys', 'port-gellhorn': 'Port Gellhorn',
    'kelly': 'Kelly County', 'balsero': 'Balsero', 'vice-city': 'Vice City',
    'ambrosia': 'Ambrosia', 'moreau': 'Moreau / Lummox',
}
COUNTY_RULES = [
    (r'balsero', 'balsero'),
    (r'port gellhorn|gellhorn international', 'port-gellhorn'),
    (r'ambrosia|leonard county', 'ambrosia'),
    (r'moreau|lummox', 'moreau'),
    (r'mariana|key lento|hamlet|watson bay|capri|leonida keys|gloriana key|catalan key', 'keys'),
    (r'kelly county', 'kelly'),
    (r'vice-dale|vice city|vice beach', 'vice-city'),
]
WATER_CATS = {'underwater', 'doubloon', 'treasure', 'fishing', 'meteorite'}
WATER_WORDS = re.compile(
    r'whale|shark|shipwreck|sunken|underwater|scuba|yacht|boat|jetski|jet ski|'
    r'lighthouse|ocean|sea\b|strait|sound\b|raft|freighter|kraken|leviathan|'
    r'atlantis|ruins|debris|drowning|streamer|finbuster|island|key\b|bay\b|'
    r'marina|dock|pier|beach|coast|swamp|river|lake|canal|bridge|facility|'
    r'cocaine bricks|plane wreck|container|bracelet|hat\b|gear', re.I)


def js_round3(n):
    return math.floor(n * 1000 + 0.5) / 1000


def norm(s):
    s = unicodedata.normalize('NFD', (s or '').lower())
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def load_tuples(path):
    t = open(path).read()
    return json.loads(t[t.index('const TUPLES'):].split('=', 1)[1].split(';\n')[0])


def load_aliases(path):
    t = open(path).read()
    m = re.search(r'PIN_ID_ALIASES[^=]*= (\{.*?\});', t, re.S)
    return json.loads(m.group(1)) if m else {}


def category_map(repo):
    """Parse CATEGORY_MAP from the import script so audit matches import."""
    t = open(os.path.join(repo, 'scripts/import-gta6help.mjs')).read()
    block = t[t.index('const CATEGORY_MAP'):t.index('};', t.index('const CATEGORY_MAP'))]
    pairs = re.findall(r"(?:'([^']+)'|(\w[\w-]*)):\s*'([^']+)'", block)
    return {(a or b): c for a, b, c in pairs}


def map_category(slug, cmap):
    if slug.startswith('cards-'):
        return 'card'
    return cmap.get(slug, slug)


def land_water(repo):
    """Stitch z3 gtadb tiles (1 px per logical unit) and BFS distance to land."""
    from PIL import Image
    img = Image.new('RGB', (768, 1024), (0, 0, 0))
    for row in range(32):
        for col in range(24):
            p = os.path.join(repo, f'public/map/gtadb/3/3,{row},{col}.jpg')
            if os.path.exists(p):
                img.paste(Image.open(p).convert('RGB').resize((32, 32)), (col * 32, row * 32))

    def is_water(x, y):
        r, g, b = img.getpixel((max(0, min(767, int(x))), max(0, min(1023, int(y)))))
        if (r, g, b) == (0, 0, 0):
            return True
        return b > g + 12 and g > r + 35

    W, H = 768, 1024
    water = [[is_water(x, y) for x in range(W)] for y in range(H)]
    dist = [[-1] * W for _ in range(H)]
    dq = deque()
    for y in range(H):
        for x in range(W):
            if not water[y][x]:
                dist[y][x] = 0
                dq.append((x, y))
    while dq:
        x, y = dq.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < W and 0 <= ny < H and dist[ny][nx] < 0:
                dist[ny][nx] = dist[y][x] + 1
                dq.append((nx, ny))
    return is_water, dist


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--original')
    ap.add_argument('--places', required=True)
    ap.add_argument('--repo', default='.')
    ap.add_argument('--out-dir', default='.')
    args = ap.parse_args()
    repo = os.path.abspath(args.repo)

    final_tuples = load_tuples(os.path.join(repo, 'src/data/gta6helpPins.ts'))
    aliases = load_aliases(os.path.join(repo, 'src/data/gta6helpPins.ts'))
    original_tuples = (json.load(open(args.original)) if args.original else final_tuples)

    def to_pin(a):
        return dict(id=a[0], title=a[1], cat=a[2], x=a[3], y=a[4], county=a[5],
                    region=a[6], approx=a[7], check=a[8], sub=a[9], trophy=a[10],
                    notes=a[11], legacy=a[12])

    original = [to_pin(a) for a in original_tuples]
    final_by_id = {a[0]: to_pin(a) for a in final_tuples}

    places_doc = json.load(open(args.places))
    places = places_doc['items']
    cmap = category_map(repo)
    by_coord = defaultdict(list)
    for pl in places:
        by_coord[(js_round3((pl['x'] + 16384) / 32), js_round3((16384 - pl['y']) / 32))].append(pl)

    is_water, dist = land_water(repo)

    # Same-category near-duplicate proximity (<=16 m) on original pins.
    grid = defaultdict(list)
    for i, p in enumerate(original):
        grid[(int(p['x']), int(p['y']))].append(i)
    near_dup = {}
    for i, p in enumerate(original):
        best = None
        for gx in range(int(p['x']) - 1, int(p['x']) + 2):
            for gy in range(int(p['y']) - 1, int(p['y']) + 2):
                for j in grid.get((gx, gy), []):
                    if j == i:
                        continue
                    q = original[j]
                    if q['cat'] != p['cat']:
                        continue
                    d = math.hypot(p['x'] - q['x'], p['y'] - q['y'])
                    if d <= 0.5 and (best is None or d < best[0]):
                        best = (d, q)
        if best:
            near_dup[p['id']] = best

    rows = []
    for p in original:
        issues, corrections = [], []
        hard = False
        uncertain = False

        final = final_by_id.get(p['id'])
        merged_into = None
        if final is None:
            survivor_id = aliases.get(p['id'])
            final = final_by_id.get(survivor_id) if survivor_id else None
            merged_into = survivor_id
            if final:
                issues.append('Duplicate pin')
                corrections.append(f"Merged into {survivor_id} ({final['title']}); found-tick alias preserved")
                hard = True
            else:
                issues.append('Pin missing after audit with no alias')
                corrections.append('NONE - investigate')
                hard = True
                final = p

        # Source record match (non-legacy pins).
        source, verification, game_x, game_y = 'legacy', 'legacy', None, None
        if not p['legacy']:
            cands = by_coord.get((p['x'], p['y']), [])
            exact = [c for c in cands if norm(c['name']) == norm(p['title'])]
            cat_match = [c for c in cands if map_category(c['category'], cmap) == p['cat']]
            chosen = (exact or cat_match or cands)
            if len(chosen) == 1:
                pl = chosen[0]
                source, verification = pl['source'], pl['verification']
                game_x, game_y = pl['x'], pl['y']
                # Conversion re-derivation.
                cx, cy = js_round3((pl['x'] + 16384) / 32), js_round3((16384 - pl['y']) / 32)
                if (cx, cy) != (p['x'], p['y']):
                    issues.append(f"Conversion mismatch: source converts to {cx},{cy}")
                    corrections.append('Regenerated from source coordinates')
                    hard = True
                if bool(p['approx']) != (verification != 'game_files'):
                    issues.append('Approximate flag did not match verification level')
                    corrections.append('Approximate flag corrected on regeneration')
                    hard = True
            elif len(chosen) > 1:
                pl = chosen[0]
                source, verification = pl['source'], pl['verification']
                game_x, game_y = pl['x'], pl['y']
                issues.append(f"{len(chosen)} source records share this coordinate/title; matched first")
                uncertain = True
            else:
                source, verification = 'gta6help (unmatched)', 'unknown'
                issues.append('No source record at converted coordinate')
                uncertain = True

        # County: explicit area/region text vs original assignment.
        explicit_county = None
        for pat, cid in COUNTY_RULES:
            if re.search(pat, p['region'] or '', re.I):
                explicit_county = cid
                break
        if final['county'] != p['county']:
            if explicit_county == final['county']:
                issues.append(
                    f"County was {COUNTY_NAMES.get(p['county'], p['county'])}; "
                    f"source area '{p['region']}' is {COUNTY_NAMES.get(final['county'], final['county'])}")
                corrections.append(f"County corrected to {COUNTY_NAMES.get(final['county'], final['county'])}")
                hard = True
            else:
                issues.append(
                    f"County {COUNTY_NAMES.get(p['county'], p['county'])} -> "
                    f"{COUNTY_NAMES.get(final['county'], final['county'])} by polygon (border area)")
                corrections.append('County reassigned by smallest containing polygon; verify in game')
                uncertain = True
        elif explicit_county and explicit_county != p['county']:
            issues.append(
                f"Region '{p['region']}' suggests {COUNTY_NAMES[explicit_county]} "
                f"but county kept as {COUNTY_NAMES.get(p['county'], p['county'])} (polygon/near guard)")
            uncertain = True

        if final['cat'] != p['cat'] and not merged_into:
            issues.append(f"Category was {p['cat']}")
            corrections.append(f"Category corrected to {final['cat']}")
            hard = True
        if final['title'] != p['title'] and not merged_into:
            corrections.append(f"Renamed to '{final['title']}'")
            hard = True

        # Land/water plausibility on original position.
        water = is_water(p['x'], p['y'])
        d_land = dist[max(0, min(1023, int(p['y'])))][max(0, min(767, int(p['x'])))]
        if p['cat'] in ('underwater', 'doubloon') and not water:
            issues.append('Underwater-category pin samples as land (coastal/islet or wrong position)')
            uncertain = True
        elif p['cat'] not in WATER_CATS and water and d_land > 3:
            if WATER_WORDS.search(p['title'] + ' ' + (p['notes'] or '')):
                issues.append(f"In water {d_land * 32} m from land; title/notes indicate water content (legit)")
            else:
                issues.append(f"Land-category pin in water {d_land * 32} m from land; no water indication in title")
                uncertain = True
        elif p['cat'] not in WATER_CATS and water:
            issues.append('Samples as water at coast (within 96 m of land)')

        # Unresolved near-duplicate.
        if p['id'] in near_dup and not merged_into:
            d, q = near_dup[p['id']]
            if norm(q['title']) != norm(p['title']):
                issues.append(
                    f"Same-category pin {round(d * 32)} m away: '{q['title']}' "
                    f"(distinct item or duplicate - kept, verify in game)")
                uncertain = True

        # Bounds / outliers.
        if not (0 <= p['x'] <= 768 and 0 <= p['y'] <= 1024):
            issues.append('Outside logical map bounds')
            uncertain = True

        if hard:
            status = 'No'
        elif uncertain:
            status = 'Uncertain'
        elif p['approx'] or p['legacy']:
            status = 'Approximate'
        else:
            status = 'Yes'

        if not issues:
            issues.append('None found' if status == 'Yes' else
                          'Position is approximate by source declaration; no other issue found')
        if not corrections:
            corrections.append('None' if status in ('Yes', 'Approximate') else
                               'Kept as-is; verify in game')

        final_game_x = round(final['x'] * 32 - 16384)
        final_game_y = round(16384 - final['y'] * 32)
        rows.append({
            'id': p['id'], 'name': p['title'], 'category': p['cat'],
            'county_original': p['county'], 'county_final': final['county'],
            'region': p['region'], 'source': source, 'verification': verification,
            'originally_correct': status,
            'issue': '; '.join(issues), 'correction': '; '.join(corrections),
            'final_game_x': final_game_x, 'final_game_y': final_game_y,
            'logical_x': p['x'], 'logical_y': p['y'],
            'water': 'water' if water else 'land', 'dist_to_land_m': d_land * 32,
            'merged_into': merged_into or '',
        })

    rows.sort(key=lambda r: (r['category'], r['name'].lower(), r['id']))
    os.makedirs(args.out_dir, exist_ok=True)
    csv_path = os.path.join(args.out_dir, 'pin-audit-all.csv')
    with open(csv_path, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)

    summary = build_summary(rows, original, final_tuples, places_doc)
    pdf_path = os.path.join(args.out_dir, 'pin-audit-all.pdf')
    write_pdf(pdf_path, summary, rows)
    print(json.dumps(summary['totals'], indent=1))
    print('Wrote', csv_path, 'and', pdf_path, f"({len(rows)} rows)")
    return summary


def build_summary(rows, original, final_tuples, places_doc):
    status = collections.Counter(r['originally_correct'] for r in rows)
    by_cat = collections.defaultdict(collections.Counter)
    by_county = collections.defaultdict(collections.Counter)
    for r in rows:
        by_cat[r['category']][r['originally_correct']] += 1
        by_cat[r['category']]['total'] += 1
        by_county[r['county_final']][r['originally_correct']] += 1
        by_county[r['county_final']]['total'] += 1
    corrections = {
        'duplicate_merges': sum(1 for r in rows if r['merged_into']),
        'county_corrections': sum(1 for r in rows if 'County corrected' in r['correction']),
        'county_polygon_reassigned': sum(1 for r in rows if 'polygon' in r['correction']),
        'renames': sum(1 for r in rows if 'Renamed to' in r['correction']),
    }
    return {
        'totals': {
            'original_pins': len(rows), 'final_pins': len(final_tuples),
            'status': dict(status), 'corrections': corrections,
            'source_updated': places_doc.get('updated'),
            'source_places': places_doc.get('count'),
        },
        'by_cat': {k: dict(v) for k, v in sorted(by_cat.items())},
        'by_county': {k: dict(v) for k, v in sorted(by_county.items())},
    }


# ---------------------------------------------------------------- PDF --
def esc(s):
    s = str(s).encode('latin-1', 'replace').decode('latin-1')
    return s.replace('\\', r'\\').replace('(', r'\(').replace(')', r'\)')


def wrap(text, width_chars):
    words, lines, cur = str(text).split(), [], ''
    for w in words:
        if len(cur) + len(w) + 1 > width_chars and cur:
            lines.append(cur)
            cur = w
        else:
            cur = f'{cur} {w}'.strip()
    if cur:
        lines.append(cur)
    return lines or ['']


class Pdf:
    """Minimal searchable PDF: A3 landscape, repeated table headers."""

    W, H, M = 1191, 842, 24

    def __init__(self):
        self.pages = []
        self.ops = []
        self.y = self.H - self.M

    def text(self, x, y, s, size=8, bold=False):
        font = 'F2' if bold else 'F1'
        self.ops.append(f'BT /{font} {size} Tf {x:.1f} {y:.1f} Td ({esc(s)}) Tj ET')

    def line(self, x1, y1, x2, y2, gray=0.75):
        self.ops.append(f'{gray} G 0.4 w {x1:.1f} {y1:.1f} m {x2:.1f} {y2:.1f} l S')

    def new_page(self):
        self.pages.append(self.ops)
        self.ops = []
        self.y = self.H - self.M

    def heading(self, s, size=16):
        if self.y < self.M + 40:
            self.new_page()
        self.text(self.M, self.y, s, size, bold=True)
        self.y -= size + 8

    def para(self, s, size=9, width=175):
        for ln in wrap(s, width):
            if self.y < self.M + 14:
                self.new_page()
            self.text(self.M, self.y, ln, size)
            self.y -= size + 3
        self.y -= 4

    def save(self, path):
        if self.ops:
            self.pages.append(self.ops)
        objects = []
        # 1 catalog, 2 pages, 3 font F1, 4 font F2, then page/content pairs
        page_ids = [5 + 2 * i for i in range(len(self.pages))]
        objects.append('<< /Type /Catalog /Pages 2 0 R >>')
        kids = ' '.join(f'{i} 0 R' for i in page_ids)
        objects.append(f'<< /Type /Pages /Kids [{kids}] /Count {len(self.pages)} >>')
        objects.append('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
        objects.append('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
        for i, ops in enumerate(self.pages):
            footer = f'BT /F1 7 Tf {self.M} 14 Td (GTA 6 Tracker pin audit - page {i + 1} of {len(self.pages)}) Tj ET'
            stream = '\n'.join(ops + [footer])
            objects.append(
                f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {self.W} {self.H}] '
                f'/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents {page_ids[i] + 1} 0 R >>')
            objects.append(f'<< /Length {len(stream.encode("latin-1"))} >>\nstream\n{stream}\nendstream')
        out = bytearray(b'%PDF-1.4\n')
        offsets = []
        for n, obj in enumerate(objects, start=1):
            offsets.append(len(out))
            out += f'{n} 0 obj\n{obj}\nendobj\n'.encode('latin-1')
        xref = len(out)
        out += f'xref\n0 {len(objects) + 1}\n0000000000 65535 f \n'.encode()
        for off in offsets:
            out += f'{off:010d} 00000 n \n'.encode()
        out += (f'trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n'
                f'startxref\n{xref}\n%%EOF\n').encode()
        open(path, 'wb').write(out)


def write_pdf(path, summary, rows):
    pdf = Pdf()
    t = summary['totals']
    pdf.heading('GTA 6 Tracker - Every Pin Cross-Checked', 20)
    pdf.para(
        f"Original pins audited: {t['original_pins']}. Final pins after corrections: "
        f"{t['final_pins']}. Source: GTA6Help places.json version {t['source_updated']} "
        f"({t['source_places']} places) plus kept legacy pins. Every original pin has one "
        f"row in the table that follows, including merged duplicates.")
    pdf.para(
        'Originally correct?  Yes = game-files position, conversion exact, county and '
        'land/water plausible, no duplicate conflict.  Approximate = position is '
        'approximate by source declaration (external dataset, screenshot/description '
        'derived, or legacy) with no other issue found.  Uncertain = a plausible issue '
        'that needs an in-game check; kept as-is, never fabricated.  No = a definite '
        'error that was corrected (duplicate merged, county/category/label corrected).')
    pdf.para(
        'Method: source-record match and conversion re-derivation for every non-legacy '
        'pin; approximate flag vs verification level; county vs explicit source area '
        'text; same-category duplicate proximity within 16 m; land/water sampling '
        'against stitched gtadb z3 tiles with distance-to-land; category plausibility '
        '(underwater on land, land categories far in water); bounds/outliers; icon '
        'anchor is the glyph centre. Co-located distinct items are common, so only '
        'strong duplicates were merged, always with a found-tick alias.')
    pdf.heading('Totals by status', 13)
    for k in ('Yes', 'Approximate', 'Uncertain', 'No'):
        pdf.para(f"{k}: {t['status'].get(k, 0)}", 10)
    pdf.heading('Corrections made', 13)
    for k, v in t['corrections'].items():
        pdf.para(f"{k.replace('_', ' ')}: {v}", 10)
    pdf.para(
        'County corrections trust explicit source area text over the coarse overlapping '
        'app polygons (Capri/Hamlet/Watson Bay are Mariana County towns shown under '
        'Leonida Keys; Ambrosia is Leonard County; Balsero is its own app county). '
        'Runtime county resolution now trusts the stored county for the same reason.')

    for title, data in (('Totals by category', summary['by_cat']),
                        ('Totals by final county', summary['by_county'])):
        pdf.heading(title, 13)
        cols = [('Name', 260), ('Total', 70), ('Yes', 70), ('Approximate', 110),
                ('Uncertain', 90), ('No', 70)]
        x = pdf.M
        for name, w in cols:
            pdf.text(x, pdf.y, name, 8, bold=True)
            x += w
        pdf.y -= 12
        for name, counts in data.items():
            if pdf.y < pdf.M + 16:
                pdf.new_page()
            vals = [name, counts.get('total', 0), counts.get('Yes', 0),
                    counts.get('Approximate', 0), counts.get('Uncertain', 0),
                    counts.get('No', 0)]
            x = pdf.M
            for (cname, w), v in zip(cols, vals):
                pdf.text(x, pdf.y, str(v), 8)
                x += w
            pdf.y -= 11
        pdf.y -= 8

    pdf.new_page()
    pdf.heading('Every pin', 16)
    cols = [
        ('ID', 148, 42), ('Name', 168, 48), ('Category', 72, 20),
        ('County orig->final', 96, 27), ('Source', 62, 17),
        ('Verification', 72, 20), ('Correct?', 52, 14),
        ('Issue', 196, 56), ('Correction', 196, 56), ('Final game x,y (m)', 82, 23),
    ]

    def header():
        x = pdf.M
        for name, w, _ in cols:
            pdf.text(x, pdf.y, name, 7, bold=True)
            x += w
        pdf.y -= 4
        pdf.line(pdf.M, pdf.y, pdf.W - pdf.M, pdf.y)
        pdf.y -= 9

    header()
    for r in rows:
        cells = [
            r['id'], r['name'], r['category'],
            f"{r['county_original']}->{r['county_final']}" if r['county_original'] != r['county_final']
            else r['county_final'],
            r['source'], r['verification'], r['originally_correct'],
            r['issue'], r['correction'],
            f"{r['final_game_x']}, {r['final_game_y']}",
        ]
        wrapped = [wrap(c, wchars) for c, (_, _, wchars) in zip(cells, cols)]
        height = max(len(w) for w in wrapped) * 6.4 + 3
        if pdf.y - height < pdf.M + 8:
            pdf.new_page()
            header()
        x = pdf.M
        for lines, (_, w, _) in zip(wrapped, cols):
            for li, ln in enumerate(lines):
                pdf.text(x, pdf.y - li * 6.4, ln, 5.4,
                         bold=(ln in ('No', 'Uncertain') and w == 52))
            x += w
        pdf.y -= height
        pdf.line(pdf.M, pdf.y + 2, pdf.W - pdf.M, pdf.y + 2, gray=0.88)
    pdf.save(path)


if __name__ == '__main__':
    main()

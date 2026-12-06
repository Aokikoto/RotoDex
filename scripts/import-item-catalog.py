"""Import documented item locations and verify newer bag sprites from Serebii.

Run with a cache directory, for example:
    python scripts/import-item-catalog.py /tmp/rotodex-item-sources
"""
import json
import re
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen

from lxml.html import parse

SEREBII = 'https://www.serebii.net'
GAMES = {
    'rb': 'rby', 'yellow': 'rby', 'gs': 'gsc', 'crystal': 'gsc',
    'rubysapphire': 'rs', 'emerald': 'emerald', 'fireredleafgreen': 'frlg',
    'diamondpearl': 'dp', 'platinum': 'platinum', 'heartgoldsoulsilver': 'hgss',
    'blackwhite': 'bw', 'black2white2': 'b2w2', 'xy': 'xy',
    'omegarubyalphasapphire': 'oras', 'sunmoon': 'sm', 'ultrasunultramoon': 'usum',
    'letsgopikachueevee': 'lgpe', 'swordshield': 'swsh', 'brilliantdiamondshiningpearl': 'bdsp',
    'legendsarceus': 'pla', 'scarletviolet': 'sv', 'legendsz-a': 'za',
}
EARLY_GAMES = {'rb':'red blue', 'yellow':'yellow', 'gs':'gold silver', 'crystal':'crystal'}
IMAGE_PRIORITY = {'za': 3, 'sv': 2, 'pla': 1}
EDITION_LOCATIONS = {
    ('sv', 'naranjaacademy'): 'scarlet', ('sv', 'uvaacademy'): 'violet',
    ('b2w2', 'blackcity'): 'black-2', ('b2w2', 'whiteforest'): 'white-2',
    ('bw', 'blackcity'): 'black', ('bw', 'whiteforest'): 'white',
}
METHODS = {'Shop': 'Shop', 'Wild Encounter': 'Wild held item', 'Raid Battles': 'Raid reward'}
ARMOR_TRADES = {
    'auspicious-armor': ('scarlet', '10 Bronzor Fragments'),
    'malicious-armor': ('violet', '10 Sinistea Chips'),
}


def fetch(url):
    with urlopen(Request(url, headers={'User-Agent': 'RotoDex item catalog'}), timeout=15) as response:
        return response.read()


def cached(cache, name, url):
    target = cache / name
    if not target.exists():
        target.write_bytes(fetch(url))
    return target


def clean(value):
    return ' '.join(value.split()).strip(' ,;')


def item_key(value):
    folded = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]', '', folded)


def location_lines(cell):
    line = [cell.text or '']
    for child in cell:
        if child.tag == 'br':
            yield line
            line = []
        else:
            line.append(child)
        line.append(child.tail or '')
    yield line


def expansion_for(bundle, url, text):
    if bundle == 'swsh':
        if re.search(r'Isle of Armor|Master Dojo|Cram-o-Matic', text, re.I):
            return 'The Isle of Armor'
        if re.search(r'Crown Tundra|Dynamax Adventure', text, re.I):
            return 'The Crown Tundra'
    if bundle == 'sv':
        if '/kitakami/' in url or re.search(r'Ogre Oustin|Kitakami Pokédex', text, re.I):
            return 'The Teal Mask'
        if '/terarium/' in url or '/itemprinter.shtml' in url or 'Blueberry PokéDex' in text:
            return 'The Indigo Disk'
    mission = re.match(r'Side Mission (\d+):', text) if bundle == 'za' else None
    if bundle == 'za' and ('Hyperspace' in text or mission and int(mission[1]) >= 120):
        return 'Mega Dimension'
    return ''


def acquisitions(cell, bundle, key):
    method = 'Location'
    for pieces in location_lines(cell):
        text = clean(''.join(piece if isinstance(piece, str) else piece.text_content() for piece in pieces))
        if not text or text.lower() in ('-', 'n/a', 'none') or re.match(r'^(?:unavailable|unobtainable|not available)\b', text, re.I):
            continue
        if text.startswith('N/A - Requires Nintendo Mystery Gift Event'):
            yield 'Event distribution', 'Mystery Gift', '', ''
            continue
        if text in METHODS:
            method = METHODS[text]
            if method == 'Raid reward':
                yield method, 'Raid battles', '', ''
            continue
        if method == 'Raid reward':
            continue
        anchors = [(index, piece) for index, piece in enumerate(pieces)
                   if not isinstance(piece, str) and piece.tag == 'a' and piece.get('href', '').startswith('/pokearth/')]
        if anchors:
            for index, anchor in anchors:
                url = anchor.get('href')
                tail = pieces[index + 1:]
                subtitle = ''
                if tail and isinstance(tail[0], str):
                    qualifier = re.match(r'\s*(\([^()]+\))', tail[0])
                    subtitle = ' ' + qualifier[1] if qualifier else ''
                if len(tail) > 1 and not isinstance(tail[1], str) and tail[1].tag == 'i':
                    subtitle += ' ' + clean(tail[1].text_content())
                place = clean(anchor.text_content() + subtitle)
                location_key = Path(url).stem
                edition = EDITION_LOCATIONS.get((bundle, location_key), '')
                if place:
                    if bundle == 'sv' and location_key == 'zapapico' and key in ARMOR_TRADES:
                        edition, cost = ARMOR_TRADES[key]
                        yield 'Exchange ' + cost, place, '', edition
                    else:
                        yield method, place, expansion_for(bundle, url, place), edition
            continue
        if len(text) > 180 or re.search(r'\b(?:cannot be obtained|not obtainable)\b', text, re.I):
            continue
        urls = [p.get('href', '') for p in pieces if not isinstance(p, str) and p.tag == 'a']
        expansion = expansion_for(bundle, ' '.join(urls), text)
        if bundle == 'sv' and '/scarletviolet/itemprinter.shtml' in urls:
            yield 'Item Printer output', text, expansion, ''
        elif bundle == 'swsh' and text == 'Cram-o-Matic':
            yield 'Cram-o-Matic output', text, expansion, ''
        elif method == 'Location' and re.search(r'\breward\b|^Side Mission \d+:|^Gift for', text, re.I):
            yield 'Reward', text, expansion, ''
        else:
            yield method, text, expansion, ''


def read_game(file, bundle, names):
    doc = parse(str(file))
    if bundle in ('rby', 'gsc'):
        for table in doc.xpath('//tr[td[normalize-space(.)="Found" or normalize-space(.)="Location"] and td[normalize-space(.)="Name"]]/ancestor::table[1]'):
            for row in table.xpath('./tr|./tbody/tr')[1:]:
                cells = row.xpath('./td')
                if len(cells) < 3:
                    continue
                key = names.get(item_key(cells[0].text_content()))
                if key and cells[0].text_content().strip():
                    yield key, list(acquisitions(cells[2], bundle, key)), ''
        return
    for table in doc.xpath('//tr[td[normalize-space(.)="Picture"] and td[normalize-space(.)="Name"]]/ancestor::table[1]'):
        lines = table.xpath('./tr|./tbody/tr')
        headers = [clean(td.text_content()) for td in lines[0].xpath('./td')]
        if 'Location' not in headers and bundle != 'b2w2':
            continue
        for line in lines[1:]:
            cells = line.xpath('./td')
            if len(cells) < 4:
                continue
            token = item_key(cells[1].text_content())
            if bundle == 'pla' and token.endswith('ball') and 'la' + token in names:
                token = 'la' + token
            if token not in names:
                continue
            location_index = headers.index('Location') if 'Location' in headers else 3
            if location_index >= len(cells):
                continue
            sources = cells[0].xpath('.//img/@src')
            candidate = sources[0] if sources else ''
            key = names[token]
            yield key, list(acquisitions(cells[location_index], bundle, key)), candidate


def sprite_candidate(bundle, path):
    stem = Path(path).name
    if bundle == 'za' and path.startswith('/itemdex/sprites/za/'):
        return '/itemdex/sprites/za/' + stem
    if bundle == 'sv' and path.startswith('/itemdex/sprites/'):
        return '/itemdex/sprites/sv/' + stem
    if bundle == 'pla' and path.startswith('/itemdex/sprites/legends/'):
        return path
    return ''


def verified_sprite(path):
    try:
        picture = fetch(SEREBII + path)
    except OSError:
        return False
    return (picture.startswith(b'\x89PNG\r\n\x1a\n') and len(picture) >= 24
            and int.from_bytes(picture[16:20], 'big') >= 96 and int.from_bytes(picture[20:24], 'big') >= 96)


def main(cache):
    cache.mkdir(parents=True, exist_ok=True)
    items = cached(cache, 'pokeapi-items.json', 'https://pokeapi.co/api/v2/item/?limit=10000&offset=0')
    keys = [row['name'] for row in json.loads(items.read_text())['results']]
    names = {item_key(key): key for key in keys}
    records, candidates = {}, {}
    for game, bundle in GAMES.items():
        file = cached(cache, game + '_items.shtml', f'{SEREBII}/{game}/items.shtml')
        matched = 0
        for key, locations, image in read_game(file, bundle, names):
            if locations:
                matched += 1
                records.setdefault(key, {}).setdefault('bundle-' + bundle, set()).update(
                    (method, location, expansion, edition or EARLY_GAMES.get(game, ''))
                    for method, location, expansion, edition in locations)
            path = sprite_candidate(bundle, image)
            if path:
                candidates.setdefault(key, []).append((IMAGE_PRIORITY[bundle], bundle, path))
        if not matched:
            raise ValueError(f'No item locations matched for {game}')
        print(f'{game}: {matched} item rows', flush=True)

    cache_file = cache / 'verified-images.json'
    verified = json.loads(cache_file.read_text()) if cache_file.exists() else {}
    paths = sorted({path for entries in candidates.values() for _, _, path in entries} - verified.keys())
    with ThreadPoolExecutor(max_workers=10) as threads:
        verified.update(zip(paths, threads.map(verified_sprite, paths)))
    cache_file.write_text(json.dumps(verified))
    art = {}
    for key, options in candidates.items():
        selected = next(((bundle, path) for _, bundle, path in sorted(options, reverse=True) if verified[path]), None)
        if selected:
            bundle, path = selected
            art[key] = [bundle, path]
    if not art:
        raise ValueError('No newer bag sprites could be verified')

    compact = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    texts = sorted({word for item in records.values() for group in item.values() for row in group for word in row})
    dictionary = {word: index for index, word in enumerate(texts)}
    output = Path(__file__).resolve().parents[1] / 'src/item-catalog-data.js'
    with output.open('w', encoding='utf-8') as file:
        file.write('// Generated by scripts/import-item-catalog.py from Serebii item lists and PokéAPI item names.\n')
        file.write('export const itemLocationText='+compact(texts)+';\n')
        file.write('export const itemCatalog = {\n')
        for key in sorted(records.keys() | art.keys()):
            places = {bundle: [[dictionary[word] for word in row] for row in sorted(entries)]
                      for bundle, entries in records.get(key, {}).items()}
            file.write(f'{compact(key)}:{compact([art.get(key), compact(places)])},\n')
        file.write('};\n')
    print(f'{len(records)} items with locations, {len(art)} verified newer bag sprites')


if __name__ == '__main__':
    main(Path(sys.argv[1]))

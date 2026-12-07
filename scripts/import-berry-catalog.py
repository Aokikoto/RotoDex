"""Import main-series Berry descriptions, acquisition methods and growing/contest data."""
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote, unquote
from urllib.request import Request, urlopen

from lxml.html import parse

ROOT = Path(__file__).resolve().parents[1]
WIKI = 'https://bulbapedia.bulbagarden.net'
ZA = 'https://www.serebii.net/legendsz-a/items.shtml'
ORAS = 'https://www.serebii.net/omegarubyalphasapphire/berries.shtml'
GROUPS = {
    'GS': ('gsc', 'gold silver'), 'C': ('gsc', 'crystal'),
    'RS': ('rs', 'ruby sapphire'), 'E': ('emerald', 'emerald'),
    'FRLG': ('frlg', 'firered leafgreen'), 'DP': ('dp', 'diamond pearl'),
    'Pt': ('platinum', 'platinum'), 'HGSS': ('hgss', 'heartgold soulsilver'),
    'BW': ('bw', 'black white'), 'B2W2': ('b2w2', 'black-2 white-2'),
    'XY': ('xy', 'x y'), 'ORAS': ('oras', 'omega-ruby alpha-sapphire'),
    'SM': ('sm', 'sun moon'), 'USUM': ('usum', 'ultra-sun ultra-moon'),
    'PE': ('lgpe', 'lets-go-pikachu lets-go-eevee'),
    'SwSh': ('swsh', 'sword shield'), 'BDSP': ('bdsp', 'brilliant-diamond shining-pearl'),
    'LA': ('pla', 'legends-arceus'), 'SV': ('sv', 'scarlet violet'), 'ZA': ('za', 'legends-za'),
    'IA': ('swsh', 'the-isle-of-armor-sword the-isle-of-armor-shield'),
    'CT': ('swsh', 'the-crown-tundra-sword the-crown-tundra-shield'),
    'TM': ('sv', 'the-teal-mask-scarlet the-teal-mask-violet'),
    'ID': ('sv', 'the-indigo-disk-scarlet the-indigo-disk-violet'),
    'MD': ('za', 'mega-dimension'),
}
PLANTING = {
    'Generation III': ['rs', 'emerald'], 'Generation IV': ['dp', 'platinum', 'hgss'],
    'Generation VI': ['xy'], 'Generation VII': ['sm', 'usum'], 'Generation VIII': ['bdsp'],
}
E_READER = {'Pumkin', 'Drash', 'Eggant', 'Strib', 'Nutpea', 'Ginema', 'Kuo', 'Yago', 'Touga', 'Niniku', 'Topo'}
LEGACY = {'Berry_(item)': 'Berry', 'PRZCureBerry': 'PRZCureBerry', 'PSNCureBerry': 'PSNCureBerry',
          'MysteryBerry': 'MysteryBerry', 'MiracleBerry': 'MiracleBerry'}


def cache_file(cache, name, url):
    file = cache / name
    if not file.exists():
        with urlopen(Request(url, headers={'User-Agent': 'RotoDex main-series Berry catalog'}), timeout=25) as response:
            file.write_bytes(response.read())
    return file


def wiki(cache, slug):
    return parse(str(cache_file(cache, 'wiki-' + slug + '.html', WIKI + '/wiki/' + quote(slug, safe='()_'))))


def clean(text):
    return re.sub(r'\s+([,.!?])', r'\1', ' '.join(text.replace('\u00ad', '').split())).strip()


def key_for(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')


def heading(doc, id):
    return next(iter(doc.xpath(f'//*[@id="{id}"]/parent::*')), None)


def section(doc, id, end=('h2', 'h3')):
    head = heading(doc, id)
    if head is not None:
        for node in head.itersiblings():
            if node.tag in end:
                break
            yield node


def core_names(doc):
    names = {}
    for block in section(doc, 'In_the_core_series_games', end=('h2',)):
        for link in block.xpath('.//a[@href]'):
            url = unquote(link.get('href'))
            if not url.startswith('/wiki/'):
                continue
            slug = url[6:]
            if slug.endswith('_Berry') or slug in LEGACY:
                names[slug] = LEGACY.get(slug, slug.replace('_', ' '))
    return sorted(names.items())


def game_tags(cell):
    tags = []
    for link in cell.xpath('.//a'):
        tag = clean(link.text_content())
        if tag in GROUPS and tag not in tags:
            tags.append(tag)
    return tags


def make_record(record, bundle):
    return record['games'].setdefault(bundle, {})


def add_games(record, tags, field, value):
    selection = {}
    for tag in tags:
        bundle, editions = GROUPS[tag]
        selection.setdefault(bundle, []).extend(editions.split())
    for bundle, editions in selection.items():
        rows = make_record(record, bundle).setdefault(field, [])
        entry = [value, ' '.join(dict.fromkeys(editions))]
        if entry not in rows:
            rows.append(entry)


def table_rows(block, heads):
    for table in block.xpath('self::table|.//table'):
        rows = table.xpath('./tbody/tr|./tr')
        if not rows or [clean(cell.text_content()) for cell in rows[0].xpath('./th')][:len(heads)] != heads:
            continue
        for row in rows[1:]:
            yield row.xpath('./th|./td')


def lines(node):
    parts = []
    for value in node.xpath('.//text()[not(ancestor::sup[@class="reference"] or ancestor::sup[@class="noexcerpt"])] | .//br | .//li'):
        if getattr(value, 'tag', None) in ('br', 'li'):
            parts.append('\n')
        else:
            parts.append(re.sub(r'\s+', ' ', str(value)))
    return [clean(part) for part in ''.join(parts).split('\n') if clean(part)]


def located_lines(cell, tags):
    # Version superscripts stay visible as names even inside a shared table cell.
    for sup in cell.xpath('.//sup[contains(@class,"noexcerpt")]'):
        names = [link.get('title', '') for link in sup.xpath('.//a')]
        labels = []
        for name in names:
            if 'Pokémon Emerald Version' == name:
                labels.append('Emerald')
            elif 'Pokémon Crystal Version' == name:
                labels.append('Crystal')
            elif 'Pokémon Gold and Silver Versions' == name:
                labels.append('Gold/Silver')
            elif any(group in name for group in ('Dream World', 'Pokéwalker', 'Pokémon Colosseum', 'Gale of Darkness')):
                labels.append(name)
            else:
                label = re.sub(r'^Pokémon | Versions?$', '', name).strip()
                if label:
                    labels.append(label)
        for child in list(sup):
            sup.remove(child)
        sup.attrib.pop('class', None)
        sup.text = ' (' + '/'.join(labels) + ')' if labels else ''
    for line in lines(cell):
        if line in ('—', '-', 'None', 'N/A') or re.search(r'Pokémon Dream World|Colosseum|Battle Revolution|My Pokémon Ranch', line):
            continue
        only = {'E': 'Emerald', 'C': 'Crystal', 'GS': 'Gold/Silver'}
        restricted = next(((tag, region) for tag, region in only.items() if line.endswith(' (' + region + ')') and tag in tags), None)
        if restricted:
            tag, region = restricted
            yield line.removesuffix(' (' + region + ')'), [tag]
        else:
            yield line, tags


def acquire(doc, record):
    for block in section(doc, 'Acquisition', end=('h2', 'h3', 'h4')):
        for cells in table_rows(block, ['Games']):
            if not cells:
                continue
            tags = game_tags(cells[0])
            if not tags:
                continue
            for index, cell in enumerate(cells[1:3]):
                method = 'Repeatable' if index else 'Pickup or gift'
                for line, allowed in located_lines(cell, tags):
                    if line and not re.fullmatch(r'[-—–]+', line):
                        if 'Dream World' in line:
                            add_games(record, allowed, 'locations', ['Historical', line + ' (service ended)'])
                        else:
                            add_games(record, allowed, 'locations', [method, line])


def descriptions(doc, record):
    for block in section(doc, 'Description', end=('h2', 'h3', 'h4')):
        for cells in table_rows(block, ['Games', 'Description']):
            if len(cells) == 2:
                text = clean(' '.join(lines(cells[1])))
                if text and text not in ('N/A', '—', '-'):
                    add_games(record, game_tags(cells[0]), 'description', text)


def growth(doc, record):
    for block in section(doc, 'Growth'):
        for group in block.xpath('./div[./div[2]/div]'):
            title = clean(group.xpath('./div[1]')[0].text_content())
            time = clean(' '.join(group.xpath('./div[2]/div[last()]/text()')))
            harvest = clean(' '.join(group.xpath('./div[3]/text()')))
            if not time or not re.fullmatch(r'\d+ (?:hours?|days?)', time):
                continue
            bundles = next((values for label, values in PLANTING.items() if re.match(re.escape(label) + r'(?:Pokémon|$)', title)), [])
            first = harvest.split('. ')[0].rstrip('.')
            first = re.sub(r'^.*?will yield\s*', '', first)
            for bundle in bundles:
                if bundle in record['games']:
                    record['games'][bundle]['growth'] = [time, first if re.match(r'^\d', first) else '']


def ingredients(doc, record):
    sections = {'Berry Blending': 'contest', 'Poffin Cooking': 'contest', 'Berry Crush': 'field',
                'Crafting': 'field', 'Juice Shoppe': 'field', 'Composting': 'field',
                'Dye Houses': 'field', 'Curry': 'field', 'Cram-o-matic': 'field'}
    for block in section(doc, 'Ingredient', end=('h2', 'h3', 'h4')):
        for table in block.xpath('self::table|.//table'):
            topic = ''
            for row in table.xpath('./tbody/tr|./tr'):
                cells = row.xpath('./th|./td')
                if len(cells) == 1:
                    topic = clean(cells[0].text_content())
                if len(cells) != 2 or topic not in sections:
                    continue
                tags = game_tags(cells[0])
                if not tags:
                    continue
                text = clean(cells[1].text_content())
                if cells[1].xpath('./table'):
                    text = clean(''.join(cells[1].xpath('./text()|./a//text()|./b//text()')))
                if topic == 'Berry Blending' and 'RS' in tags:
                    sample = cells[1].xpath('./table//tr[td][1]/td')
                    if len(sample) >= 4:
                        ingredients = [a.get('title') for a in sample[1].xpath('.//a[@title]')]
                        taste, feel = [clean(c.text_content()) for c in sample[2:4]]
                        partner = clean(sample[0].text_content()).replace('1 NPC', 'one NPC')
                        if ingredients and taste and feel:
                            text = f'With {partner} at 100 RPM, blend with {", ".join(dict.fromkeys(ingredients))}. Result gives {taste.lower()} with feel {feel}.'
                    if not text or text.endswith(':'):
                        text = 'Blend this Berry into Pokéblocks for contest condition.'
                if topic == 'Berry Blending':
                    topic_name = 'Pokéblocks'
                else:
                    topic_name = topic
                if text and len(text) <= 550:
                    add_games(record, tags, sections[topic], [topic_name, text])


def standard_berry(cache, source):
    slug, name = source
    doc = wiki(cache, slug)
    key = key_for(name)
    record = {'name': name, 'games': {}}
    acquire(doc, record)
    if name.removesuffix(' Berry') in E_READER and 'rs' not in record['games']:
        card = 'Japanese Pokémon Battle e: Series 2' if name.split()[0] in {'Ginema', 'Kuo', 'Yago', 'Touga', 'Niniku', 'Topo'} else 'Pokémon Battle e: Series 1'
        add_games(record, ['RS'], 'locations', ['e-Reader', f'Scan the {card} card, then speak to Norman at Petalburg Gym.'])
    descriptions(doc, record)
    ingredients(doc, record)
    for bundle in list(record['games']):
        if not record['games'][bundle].get('locations'):
            del record['games'][bundle]
    growth(doc, record)
    return key, record


def za_berries(cache, berries):
    path = cache_file(cache, 'za-items.html', ZA)
    for row in parse(str(path)).xpath('//tr[./td[2]/a[starts-with(@href,"/itemdex/")]]'):
        cells = row.xpath('./td')
        if len(cells) != 4:
            continue
        name = clean(cells[1].text_content())
        if not name.endswith(' Berry'):
            continue
        key = key_for(name)
        hyper = name.startswith('Hyper ')
        tag = 'MD' if hyper else 'ZA'
        record = berries.setdefault(key, {'name': name, 'games': {}})
        acquisition = lines(cells[3])
        if not acquisition:
            continue
        details = make_record(record, 'za')
        if not details.get('locations'):
            method = 'Mega Dimension' if hyper else 'Location'
            for text in acquisition:
                if text not in ('Shop', '—', '-'):
                    add_games(record, [tag], 'locations', [method, text])
        if not details.get('description'):
            add_games(record, [tag], 'description', clean(cells[2].text_content()))


def oras_growth(cache, berries):
    doc = parse(str(cache_file(cache, 'oras-berries.html', ORAS)))
    for row in doc.xpath('//tr[./td[2]/a[starts-with(@href,"/itemdex/")]]'):
        cells = row.xpath('./td')
        if len(cells) != 8:
            continue
        key = key_for(clean(cells[1].text_content()))
        details = berries.get(key, {}).get('games', {}).get('oras')
        hours, minimum, maximum = [clean(cell.text_content()) for cell in cells[4:7]]
        if details and re.fullmatch(r'\d+ hours?', hours) and minimum.isdigit() and maximum.isdigit():
            details['growth'] = [hours, f'{minimum}–{maximum} Berries', 'cycle']


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    names = core_names(wiki(cache, 'Berry'))
    with ThreadPoolExecutor(max_workers=10) as pool:
        berries = dict(pool.map(lambda source: standard_berry(cache, source), names))
    za_berries(cache, berries)
    oras_growth(cache, berries)
    berries = {key: record for key, record in sorted(berries.items()) if record['games']}
    encyclopedia = json.loads((ROOT / 'public/discord-catalog.json').read_text())
    berry_ids = {slug + '-berry': identifier for slug, identifier, *_ in encyclopedia['berry']}
    item_keys = {slug for slug, *_ in encyclopedia['item']}
    for key, record in berries.items():
        if key in berry_ids:
            record['id'] = berry_ids[key]
        if key in item_keys:
            record['item'] = key
    (ROOT / 'public/discord-berries.json').write_text(json.dumps(berries, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    games = {bundle for record in berries.values() for bundle in record['games']}
    print(f'{len(berries)} berries across {len(games)} main-series game bundles.')


if __name__ == '__main__':
    build(Path(sys.argv[1]))

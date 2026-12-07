"""Build the Discord move catalog from pinned PokéAPI tables and machine guides."""
import csv
import json
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path
from urllib.request import Request, urlopen

POKEAPI = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/'
SEREBII = 'https://www.serebii.net'
BULBA = 'https://bulbapedia.bulbagarden.net/wiki/List_of_TM_and_HM_locations_in_Generation_'
SKIP_GROUPS = {'colosseum', 'xd', 'champions'}
SKIP_METHODS = {5, 7, 8, 9}  # Stadium and Orre game mechanics
# FireRed/LeafGreen retain Dive compatibility but provide no obtainable HM08.
UNAVAILABLE_MACHINES = {('firered-leafgreen', 291)}
SEREBII_GUIDES = {
    'rb-tmhm': 'red-blue', 'yellow-tmhm': 'yellow', 'diamondpearl-tmhm': 'diamond-pearl',
    'platinum-tmhm': 'platinum', 'heartgoldsoulsilver-tmhm': 'heartgold-soulsilver',
    'blackwhite-tmhm': 'black-white', 'black2white2-tmhm': 'black-2-white-2', 'xy-tmhm': 'x-y',
    'omegarubyalphasapphire-tmhm': 'omega-ruby-alpha-sapphire', 'sunmoon-tm': 'sun-moon',
    'ultrasunultramoon-tm': 'ultra-sun-ultra-moon', 'letsgopikachueevee-tms': 'lets-go-pikachu-lets-go-eevee',
    'swordshield-tm': 'sword-shield', 'swordshield-tr': 'sword-shield',
    'brilliantdiamondshiningpearl-tms': 'brilliant-diamond-shining-pearl',
    'scarletviolet-tm': 'scarlet-violet', 'legendsz-a-tm': 'legends-za',
}
GROUP_FOR_NEW_TM = {
    'scarlet-violet': [(202, 'the-indigo-disk'), (172, 'the-teal-mask')],
    'legends-za': [(108, 'mega-dimension')],
}

# Exact acquisition details supplement the broad game tables for these machines.
# https://github.com/pret/pokegold/blob/master/maps/DragonsDenB1F.asm
# https://github.com/pret/pokecrystal/blob/master/maps/DragonsDenB1F.asm
# https://bulbapedia.bulbagarden.net/wiki/Ecruteak_City#Ecruteak_Dance_Theater
# https://bulbapedia.bulbagarden.net/wiki/TR08
VERIFIED_MACHINE_LOCATIONS = {
    ('gold-silver', 'TM24'): ['Dragon’s Den · From Clair after finding the Dragon Fang.'],
    ('crystal', 'TM24'): ['Dragon’s Den · From Clair after passing the Dragon Shrine elder’s test.'],
    ('firered-leafgreen', 'TM24'): ['Celadon City · Rocket Game Corner prize exchange for 4,000 Coins.'],
    ('gold-silver', 'HM03'): ['Ecruteak Dance Theater · Speak to the man after defeating the five Kimono Girls.'],
    ('crystal', 'HM03'): ['Ecruteak Dance Theater · Speak to the man after defeating the five Kimono Girls.'],
    ('heartgold-soulsilver', 'HM03'): ['Ecruteak Dance Theater · Speak to the man after defeating the Team Rocket Grunt.'],
    ('sword-shield', 'TR08'): [
        'Wild Area · Watt Traders, 5,000 W when in stock.',
        '3★–5★ Max Raid Battles · Giant’s Mirror, Lake of Outrage and Motostoke Riverbank.',
        'The Isle of Armor · 3★–5★ Max Raid Battles in Fields of Honor, Forest of Focus, Challenge Beach and Honeycalm Sea, or Cram-o-matic with 112–120 Electric points.',
        'The Crown Tundra · Snowslide Slope Watt Trader or 3★–5★ Max Raid Battles in Frostpoint Field, Giant’s Bed, Frigid Sea, Three-Point Pass and Ballimere Lake.',
    ],
}


def cached(cache, filename, url):
    target = cache / filename
    if not target.exists():
        with urlopen(Request(url, headers={'User-Agent': 'RotoDex move catalog'}), timeout=20) as response:
            target.write_bytes(response.read())
    return target


def csv_rows(cache, name):
    path = cached(cache, name + '.csv', POKEAPI + name + '.csv')
    with path.open(encoding='utf-8', newline='') as file:
        yield from csv.DictReader(file)


def clean(value):
    return ' '.join(value.split()).strip()


def token(value):
    folded = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]', '', folded)


def parts(cell):
    text = []
    for fragment in cell.xpath('.//text()[not(ancestor::sup)] | .//br'):
        text.append('\n' if getattr(fragment, 'tag', None) == 'br' else re.sub(r'\s+', ' ', str(fragment)))
    lines = [clean(line) for line in ''.join(text).splitlines()]
    return [line for line in lines if line and line not in {'-', '—', '--', 'N/A', 'None'}]


def groups_for_guide(group, number, kind):
    if kind == 'TM':
        for start, expansion in GROUP_FOR_NEW_TM.get(group, []):
            if number >= start:
                return [expansion]
    return [group, 'the-teal-mask', 'the-indigo-disk'] if group == 'scarlet-violet' else [group]


def paldea_locations(row):
    expansion_for_path = {'/pokearth/kitakami/': 'The Teal Mask', '/pokearth/terarium/': 'The Indigo Disk'}
    expansions = {clean(link.text_content()): expansion for link in row.xpath('.//a[@href]')
                  for path, expansion in expansion_for_path.items() if link.get('href').startswith(path)}
    locations = []
    for line in parts(row):
        if line.startswith('Location:'):
            for place in re.split(r',\s*(?![^()]*\))', line.removeprefix('Location:').strip()):
                if place:
                    locations.append(place + (' · ' + expansions[place] if place in expansions else ''))
        else:
            locations.append(line)
    return locations


def add_locations(machine_index, aliases, groups, name, identifier, locations, extra=None):
    if not re.fullmatch(r'(TM|HM|TR)\d{1,3}', identifier):
        return False
    kind, number = identifier[:2], int(identifier[2:])
    move_id = aliases.get(token(name))
    for group in groups:
        if (machine := machine_index.get((group, kind, number))) and machine[0] == move_id:
            entry = machine[1]
            entry[1] = locations
            if extra:
                entry.append(extra)
            return True
    return False


def serebii_locations(cache, machines, aliases):
    from lxml.html import parse

    for page, group in SEREBII_GUIDES.items():
        game, section = page.rsplit('-', 1)
        doc = parse(str(cached(cache, page + '.html', f'{SEREBII}/{game}/{section}.shtml')))
        imported = 0
        for row in doc.xpath('//tr[./td[1][starts-with(normalize-space(.), "TM") or starts-with(normalize-space(.), "HM") or starts-with(normalize-space(.), "TR")]]'):
            cells = row.xpath('./td')
            if len(cells) < 3:
                continue
            identifier = clean(cells[0].text_content())
            if not re.fullmatch(r'(TM|HM|TR)\d{1,3}', identifier):
                continue
            name = clean(cells[1].text_content())
            extra = None
            if group == 'scarlet-violet':
                if len(cells) != 8 or row.getnext() is None or row.getnext().getnext() is None:
                    continue
                location_row = row.getnext().getnext()
                locations = paldea_locations(location_row)
                recipe = [clean(td.text_content()).replace(' * ', ' × ') for td in cells[-1].xpath('.//td')]
                if recipe:
                    locations.append('TM Machine · ' + ', '.join(recipe))
            else:
                locations = [s.removeprefix('Location: ').replace(' - Click Here for Full Details', '') for s in parts(cells[-1])]
                if group == 'legends-za' and len(cells) == 8 and cells[4].text_content().strip().isdigit():
                    power = cells[5].text_content().strip()
                    extra = [int(cells[4].text_content().strip()), int(power) if power.isdigit() else None]
            groups = groups_for_guide(group, int(identifier[2:]), identifier[:2])
            if locations and add_locations(machines, aliases, groups, name, identifier, locations, extra):
                imported += 1
        print(f'{page}: {imported} machine locations')


def bulba_locations(cache, machines, aliases):
    from lxml.html import parse

    for suffix, groups in [('I', ['red-blue', 'yellow', 'red-green-japan', 'blue-japan']),
                           ('II', ['gold-silver', 'crystal']),
                           ('III', ['ruby-sapphire', 'emerald', 'firered-leafgreen'])]:
        doc = parse(str(cached(cache, f'gen{len(suffix)}-tm-bulba.html', BULBA + suffix)))
        tables = doc.xpath('//table[./tbody/tr[./th[normalize-space(.)="Locations" or normalize-space(.)="Location"]]]')
        # Generation III lists Hoenn/Kanto TMs and HMs before its separate Orre table.
        for row in [row for table in tables[:2] for row in table.xpath('./tbody/tr')]:
            cells = row.xpath('./th|./td')
            if len(cells) < 5:
                continue
            identifier = clean(cells[0].text_content())
            name = clean(cells[1].text_content())
            for sup in cells[3].xpath('.//sup[normalize-space(.)="E"]'):
                sup.text = ' [E]'
                for child in list(sup):
                    sup.remove(child)
            for group in groups:
                location = cells[4] if group == 'firered-leafgreen' else cells[3]
                if identifier == 'TM03' and group in ('ruby-sapphire', 'emerald'):
                    where = ['Sootopolis Gym · Defeat ' + ('Wallace' if group == 'ruby-sapphire' else 'Juan')]
                elif identifier == 'HM07' and group in ('ruby-sapphire', 'emerald'):
                    where = ['Cave of Origin' if group == 'ruby-sapphire' else 'Sootopolis City']
                else:
                    variants = re.split(r',\s*(?![^()]*\))', clean(location.text_content()))
                    where = []
                    for variant in variants:
                        if '[E]' in variant and group != 'emerald':
                            continue
                        value = clean(variant.replace(' [E]', ''))
                        if value and value not in {'—', '-'}:
                            where.append(value)
                if where:
                    add_locations(machines, aliases, [group], name, identifier, where)


def pokemon_names(cache):
    species = {row['pokemon_species_id']: row['name'] for row in csv_rows(cache, 'pokemon_species_names')
               if row['local_language_id'] == '9'}
    forms = {row['pokemon_form_id']: row['pokemon_name'] for row in csv_rows(cache, 'pokemon_form_names')
             if row['local_language_id'] == '9' and row['pokemon_name']}
    named_forms = {row['pokemon_id']: forms[row['id']] for row in csv_rows(cache, 'pokemon_forms')
                   if row['is_default'] == '1' and row['id'] in forms}
    names = {}
    for row in csv_rows(cache, 'pokemon'):
        iid = row['id']
        name = species.get(row['species_id'], row['identifier'].replace('-', ' ').title())
        names[iid] = name if row['is_default'] == '1' else named_forms.get(iid, row['identifier'].replace('-', ' ').title())
    return names


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    groups = {row['id']: row['identifier'] for row in csv_rows(cache, 'version_groups') if row['identifier'] not in SKIP_GROUPS}
    aliases = {token(row['identifier']): int(row['id']) for row in csv_rows(cache, 'moves')}
    aliases.update({token(row['name']): int(row['move_id']) for row in csv_rows(cache, 'move_names') if row['local_language_id'] == '9'})
    names = pokemon_names(cache)
    items = {row['id']: row['identifier'] for row in csv_rows(cache, 'items')}
    moves = defaultdict(dict)
    machines = {}
    for row in csv_rows(cache, 'machines'):
        group = groups.get(row['version_group_id'])
        if not group:
            continue
        move = int(row['move_id'])
        if (group, move) in UNAVAILABLE_MACHINES:
            continue
        code = items[row['item_id']].upper()
        if code.startswith('TM') and groups_for_guide(group, int(code[2:]), 'TM')[0] != group:
            continue  # These numbers were introduced in an expansion.
        if group in ('scarlet-violet', 'the-teal-mask', 'the-indigo-disk', 'legends-za', 'mega-dimension'):
            code = code[:2] + code[2:].zfill(3)
        entry = [code, []]
        moves[move].setdefault(group, [[], []])[0].append(entry)
        machines[group, code[:2], int(code[2:])] = (move, entry)

    serebii_locations(cache, machines, aliases)
    bulba_locations(cache, machines, aliases)
    for (group, code), locations in VERIFIED_MACHINE_LOCATIONS.items():
        _, entry = machines[group, code[:2], int(code[2:])]
        entry[1] = locations

    for row in csv_rows(cache, 'pokemon_moves'):
        group = groups.get(row['version_group_id'])
        method = int(row['pokemon_move_method_id'])
        move = int(row['move_id'])
        if not group or method in SKIP_METHODS or method == 4 and (group, move) in UNAVAILABLE_MACHINES:
            continue
        level, enhancement = int(row['level'] or 0), row['enhancement_level']
        details = [int(row['pokemon_id']), method, level]
        if enhancement:
            details.append(int(enhancement))
        moves[move].setdefault(group, [[], []])[1].append(details)

    output = Path(__file__).resolve().parents[1] / 'public/move-data'
    output.mkdir(exist_ok=True)
    buckets = [{'pokemon': {}, 'moves': {}} for _ in range(16)]
    for move, records in sorted(moves.items()):
        bucket = buckets[move % len(buckets)]
        bucket['moves'][move] = records
        for _, learners in records.values():
            for row in learners:
                key = str(row[0])
                bucket['pokemon'][key] = names[key]
    for index, bucket in enumerate(buckets):
        (output / f'{index}.json').write_text(json.dumps(bucket, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f'{len(moves)} moves and {sum(bool(record[1][1]) for record in machines.values())} machine assignments with locations')


if __name__ == '__main__':
    build(Path(sys.argv[1]))

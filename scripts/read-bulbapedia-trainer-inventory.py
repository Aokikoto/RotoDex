"""Read edition-scoped trainer tables from cached Bulbapedia location pages.

The manifest contains [title, local HTML filename, Pokéarth paths, status] per
location. Unreadable pages, ambiguous game sections, and unsupported rows are
reported separately so an incomplete inventory cannot pass as complete.
"""

import argparse
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import quote

from lxml.html import parse


GAMES = {
    'red and blue': 'red blue', 'red and green': 'red-japan green-japan', 'blue (japanese)': 'blue-japan',
    'red, green, and blue': 'red blue red-japan green-japan blue-japan', 'yellow': 'yellow',
    'gold and silver': 'gold silver', 'gold, silver, and crystal': 'gold silver crystal', 'crystal': 'crystal',
    'ruby and sapphire': 'ruby sapphire', 'emerald': 'emerald', 'firered and leafgreen': 'firered leafgreen',
    'diamond and pearl': 'diamond pearl', 'platinum': 'platinum', 'heartgold and soulsilver': 'heartgold soulsilver',
    'black and white': 'black white', 'black 2 and white 2': 'black-2 white-2', 'x and y': 'x y',
    'omega ruby and alpha sapphire': 'omega-ruby alpha-sapphire', 'sun and moon': 'sun moon',
    'ultra sun and ultra moon': 'ultra-sun ultra-moon', 'let\'s go, pikachu! and let\'s go, eevee!': 'lets-go-pikachu lets-go-eevee',
    'sword and shield': 'sword shield', 'brilliant diamond and shining pearl': 'brilliant-diamond shining-pearl',
    'legends: arceus': 'legends-arceus', 'scarlet and violet': 'scarlet violet', 'legends: z-a': 'legends-za',
    'the isle of armor': 'the-isle-of-armor-sword the-isle-of-armor-shield',
    'the crown tundra': 'the-crown-tundra-sword the-crown-tundra-shield',
    'the teal mask': 'the-teal-mask-scarlet the-teal-mask-violet',
    'the indigo disk': 'the-indigo-disk-scarlet the-indigo-disk-violet', 'mega dimension': 'mega-dimension',
}

REGION_DEFAULTS = {
    'kalos': 'x y', 'galar': 'sword shield', 'hisui': 'legends-arceus',
    'paldea': 'scarlet violet', 'kitakami': 'the-teal-mask-scarlet the-teal-mask-violet',
    'terarium': 'the-indigo-disk-scarlet the-indigo-disk-violet', 'lumiosecity': 'legends-za',
}

GENERATION_REGIONS = {
    ('generation ii', 'johto'): 'gold silver crystal', ('generation ii', 'kanto'): 'gold silver crystal',
    ('generation iii', 'kanto'): 'firered leafgreen', ('generation iv', 'johto'): 'heartgold soulsilver',
    ('generation iv', 'kanto'): 'heartgold soulsilver', ('generation vii', 'kanto'): 'lets-go-pikachu lets-go-eevee',
}

EDITION_MARKS = {
    'R':'red', 'B':'blue', 'Y':'yellow', 'G':'gold', 'S':'silver', 'C':'crystal',
    'Ru':'ruby', 'Sa':'sapphire', 'E':'emerald', 'FR':'firered', 'LG':'leafgreen',
    'D':'diamond', 'P':'pearl', 'Pt':'platinum', 'HG':'heartgold', 'SS':'soulsilver',
    'B2':'black-2', 'W2':'white-2', 'X':'x', 'OR':'omega-ruby', 'AS':'alpha-sapphire',
    'US':'ultra-sun', 'UM':'ultra-moon', 'Sw':'sword', 'Sh':'shield', 'BD':'brilliant-diamond',
    'SP':'shining-pearl', 'LA':'legends-arceus', 'Sc':'scarlet', 'V':'violet', 'ZA':'legends-za',
}


def text(node):
    return ' '.join(node.text_content().split())


def direct_rows(table):
    return table.xpath('./tr | ./tbody/tr')


def encounter_rows(table, issues):
    remaining = 0
    name, party = '', []
    edition_marks = []
    for row in direct_rows(table)[1:]:
        cells = row.xpath('./td')
        if not cells:
            continue
        if remaining == 0:
            if len(cells) != 2:
                issues['unsupported trainer table row'] += 1
                continue
            heading = cells[0].xpath('./table//td/b[1]')
            name = ''
            edition_marks = []
            if heading:
                edition_marks = [text(mark) for mark in heading[0].xpath('.//sup[contains(@class,"noexcerpt")]/a')]
                for mark in heading[0].xpath('.//sup'):
                    mark.drop_tree()
                name = text(heading[0]).rstrip('*')
            rowspan = cells[0].get('rowspan', '1')
            if not rowspan.isdecimal():
                issues['unsupported trainer rowspan'] += 1
                continue
            remaining = int(rowspan)
            party = []
        mon = cells[-1]
        species = mon.xpath('./table//a[contains(@title," (Pokémon)") and not(.//img)]')
        level = re.search(r'\bLv\.\s*(\d{1,3})\b', text(mon))
        if len(species) == 1 and level:
            party.append([text(species[0]), int(level[1])])
        else:
            issues['unsupported Pokémon slot'] += 1
            name = ''
        remaining -= 1
        if remaining == 0 and name and 1 <= len(party) <= 6 and all(1 <= n <= 100 for _,n in party):
            yield name, party, edition_marks


def read_location(file, title, paths, issues):
    region = paths[0].split('/')[2]
    source = 'https://bulbapedia.bulbagarden.net/wiki/' + quote(title, safe='()_,!:-') + '#Trainers'
    document = parse(str(file))
    encounter_headings = document.xpath('//*[@id="Trainers"]/parent::*')
    if not encounter_headings:
        issues['page without a Trainers heading'] += 1
        return
    for heading in encounter_headings:
        directory = REGION_DEFAULTS.get(region)
        rank = int(heading.tag[1:])
        area = title.replace('_', ' ')
        for element in heading.itersiblings():
            if element.tag in ('h2','h3','h4','h5','h6'):
                if int(element.tag[1:]) <= rank:
                    break
                section = text(element).lower().removeprefix('pokémon ')
                if section.startswith('generation '):
                    directory = GENERATION_REGIONS.get((section, region))
                elif section in GAMES:
                    directory = GAMES[section]
                continue
            if element.tag != 'table':
                continue
            first = direct_rows(element)
            if not first or [text(cell) for cell in first[0].xpath('./th')] != ['Trainer', 'Pokémon']:
                continue
            for trainer, party, marks in encounter_rows(element, issues):
                if not directory:
                    issues['trainer team without explicit edition'] += 1
                    continue
                games=directory.split()
                if marks:
                    exact=[game for game in games if game in {EDITION_MARKS.get(mark) for mark in marks}]
                    if not exact:
                        issues['unsupported edition marker'] += 1
                        continue
                    games=exact
                for game in games:
                    yield [game, area, trainer, party, source]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    issues = Counter()
    unreadable = []
    rows = []
    catalog = json.loads(args.manifest.read_text(encoding='utf-8'))
    for title, filename, paths, status in catalog:
        if status != 'ok':
            unreadable.append({'location':title,'status':status})
            continue
        rows.extend(read_location(args.manifest.parent / filename, title, paths, issues))
    report = {'pages':len(catalog),'unreadable':unreadable,'parseIssues':dict(issues),'battles':rows}
    args.output.write_text(json.dumps(report, ensure_ascii=False, separators=(',',':')), encoding='utf-8')
    print(f'{len(rows)} edition-specific party rows from {len(catalog)-len(unreadable)} readable pages')
    print(dict(issues))


if __name__ == '__main__':
    main()

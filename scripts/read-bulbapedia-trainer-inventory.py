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
from trainer_sevii import SEVII_LOCATIONS


GAMES = {
    'red and blue': 'red blue', 'red and green': 'red-japan green-japan', 'blue (japanese)': 'blue-japan',
    'red, green, and blue': 'red blue red-japan green-japan blue-japan', 'yellow': 'yellow',
    'red, blue, and yellow': 'red blue yellow',
    'rgby': 'red blue yellow red-japan green-japan blue-japan',
    'gold and silver': 'gold silver', 'gold, silver, and crystal': 'gold silver crystal', 'crystal': 'crystal',
    'ruby and sapphire': 'ruby sapphire', 'ruby': 'ruby', 'sapphire': 'sapphire', 'emerald': 'emerald',
    'sapphire and emerald': 'sapphire emerald',
    'ruby, sapphire, and emerald': 'ruby sapphire emerald', 'firered and leafgreen': 'firered leafgreen',
    'diamond and pearl': 'diamond pearl', 'platinum': 'platinum', 'heartgold and soulsilver': 'heartgold soulsilver',
    'black and white': 'black white', 'black': 'black', 'white': 'white',
    'black 2 and white 2': 'black-2 white-2', 'black 2': 'black-2', 'white 2': 'white-2', 'x and y': 'x y',
    'omega ruby and alpha sapphire': 'omega-ruby alpha-sapphire', 'omega ruby': 'omega-ruby', 'alpha sapphire': 'alpha-sapphire',
    'sun and moon': 'sun moon', 'sun': 'sun', 'moon': 'moon',
    'sun and pokémon moon special demo version': 'sun-moon-special-demo', 'sm special demo version': 'sun-moon-special-demo',
    'ultra sun and ultra moon': 'ultra-sun ultra-moon', 'let\'s go, pikachu! and let\'s go, eevee!': 'lets-go-pikachu lets-go-eevee',
    'ultra sun': 'ultra-sun', 'ultra moon': 'ultra-moon',
    'let\'s go, pikachu!': 'lets-go-pikachu', 'let\'s go, eevee!': 'lets-go-eevee',
    'sword and shield': 'sword shield', 'sword': 'sword', 'shield': 'shield',
    'brilliant diamond and shining pearl': 'brilliant-diamond shining-pearl',
    'legends: arceus': 'legends-arceus', 'scarlet and violet': 'scarlet violet', 'legends: z-a': 'legends-za',
    'scarlet': 'scarlet', 'violet': 'violet',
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

# These shared Lumiose articles put their unqualified trainer tables under X and Y.
KALOS_LUMIOSE_TABLES = {'North_Boulevard', 'South_Boulevard', 'Lysandre_Labs'}

GALAR_DLC_AREAS = {
    'Fields_of_Honor':'the-isle-of-armor', 'Master_Dojo':'the-isle-of-armor',
    'Tower_of_Darkness':'the-isle-of-armor', 'Tower_of_Waters':'the-isle-of-armor', 'Warm-Up_Tunnel':'the-isle-of-armor',
    'Max_Lair':'the-crown-tundra', 'Slippery_Slope':'the-crown-tundra',
}
GALAR_SPLIT_GYMS = {'Stow-on-Side_Stadium', 'Circhester_Stadium'}

GENERATION_REGIONS = {
    ('generation i', 'kanto'): 'red blue red-japan green-japan blue-japan yellow',
    ('generation ii', 'johto'): 'gold silver crystal', ('generation ii', 'kanto'): 'gold silver crystal',
    ('generation iii', 'kanto'): 'firered leafgreen', ('generation iii', 'hoenn'): 'ruby sapphire emerald',
    ('generation iv', 'johto'): 'heartgold soulsilver', ('generation vi', 'hoenn'): 'omega-ruby alpha-sapphire',
    ('generation iv', 'kanto'): 'heartgold soulsilver', ('generation vii', 'kanto'): 'lets-go-pikachu lets-go-eevee',
}

UNOVA_EXCLUSIVE_AREAS = {
    **dict.fromkeys(('Unova_Route_10', 'Cold_Storage', "Challenger's_Cave"), 'black white'),
    **dict.fromkeys((
        'Unova_Route_20', 'Unova_Route_21', 'Unova_Route_22', 'Unova_Route_23',
        'Castelia_Sewers', 'Clay_Tunnel', 'Floccesy_Town', 'Floccesy_Ranch', 'Plasma_Frigate',
        'Reversal_Mountain', 'Relic_Passage', 'Seaside_Cave', 'Strange_House', 'Virbank_City', 'Virbank_Complex',
    ), 'black-2 white-2'),
}
ALOLA_AREA_EDITIONS = {'Big_Wave_Beach':'ultra-sun ultra-moon', 'Ultra_Forest':'ultra-sun'}
HOENN_FRONTIER_BRAINS = {'Greta', 'Tucker', 'Spenser', 'Lucy', 'Brandon', 'Anabel'}
HOENN_GRUNT_CLASSES = {'Team_Aqua_Grunt_(Trainer_class)', 'Team_Magma_Grunt_(Trainer_class)'}

EDITION_MARKS = {
    'R':'red', 'B':'blue', 'Y':'yellow', 'G':'gold', 'S':'silver', 'C':'crystal',
    'Ru':'ruby', 'Sa':'sapphire', 'E':'emerald', 'FR':'firered', 'LG':'leafgreen',
    'D':'diamond', 'P':'pearl', 'Pt':'platinum', 'HG':'heartgold', 'SS':'soulsilver',
    'B2':'black-2', 'W2':'white-2', 'X':'x', 'OR':'omega-ruby', 'AS':'alpha-sapphire',
    'US':'ultra-sun', 'UM':'ultra-moon', 'Sw':'sword', 'Sh':'shield', 'BD':'brilliant-diamond',
    'SP':'shining-pearl', 'LA':'legends-arceus', 'Sc':'scarlet', 'V':'violet', 'ZA':'legends-za',
}
COMBINED_MARKS = {
    'RB':'red blue', 'RG':'red-japan green-japan', 'GS':'gold silver',
    'FRLG':'firered leafgreen', 'HGSS':'heartgold soulsilver', 'DP':'diamond pearl',
    'PE':'lets-go-pikachu lets-go-eevee', 'BDSP':'brilliant-diamond shining-pearl',
    'RS':'ruby sapphire', 'ORAS':'omega-ruby alpha-sapphire',
}


def text(node):
    return ' '.join(node.text_content().split())


def direct_rows(table):
    return table.xpath('./tr | ./tbody/tr')


def by_class(node, cls):
    return node.xpath('.//*[contains(concat(" ",normalize-space(@class)," "),$token)]', token=f' {cls} ')


def detailed_encounter(element, region, area_title):
    names = [text(node) for node in by_class(element, 'partyname')]
    releases = [text(node).lower() for node in by_class(element, 'partygame')]
    if not names or len(releases) != 1 or releases[0] not in GAMES:
        return None
    party, moves = [], []
    for box in by_class(element, 'PKMNbox'):
        labels = by_class(box, 'PKMNnamebox')
        levels = by_class(box, 'PKMNlevel')
        links = labels[0].xpath('.//a[not(.//img)]') if labels else []
        if links and region == 'galar':
            # Gigantamax is a separate link preceding the species in this table.
            links = [link for link in links if link.get('title') != 'Gigantamax']
        # A stat boost can be annotated separately below the level in the same slot.
        level_text = ' '.join(levels[0].xpath('.//text()[not(ancestor::small) and not(ancestor::a[@title="List of Pokémon with form differences"])]')).strip() if len(levels) == 1 else ''
        level = re.fullmatch(r'Lv\.\s*(\d{1,3}(?:\s*/\s*\d{1,3})*)', level_text)
        if not links or not level:
            return None
        options = tuple(int(n) for n in level[1].split('/'))
        if not all(1 <= n <= 100 for n in options):
            return None
        species = text(links[0])
        picture = box.xpath('.//a[contains(@href,"File:")]/img/@src')
        form = next(filter(None, (re.search(r'-(Alola|Galar|Hisui|Paldea)\.png', url) for url in picture)), None)
        if form:
            label = {'Alola':'Alolan', 'Galar':'Galarian', 'Hisui':'Hisuian', 'Paldea':'Paldean'}[form[1]]
            species += f' ({label})'
        if species == 'Wormadam':
            types = {text(node) for node in by_class(box, 'PKMNtypebox')}
            cloak = next((form for type_name,form in {'Grass':'Plant','Ground':'Sandy','Steel':'Trash'}.items() if type_name in types),None)
            if cloak:
                species += f' ({cloak})'
        if region == 'galar' and species == 'Urshifu':
            form = next((variant for variant in ('Rapid_Strike','Single_Strike') if any(variant in url for url in picture)), None)
            if form:
                species += f' ({form.replace("_", " ")})'
        party.append([species, options])
        moves.append([text(move) for move in by_class(box, 'PKMNmovename') if text(move)])
    if not 1 <= len(party) <= 6:
        return None
    roles = [text(node).strip("' ") for node in by_class(element, 'partyclass')]
    if len(names) == 1 and roles and roles[0] and roles[0].lower() != names[0].lower():
        names[0] = roles[0] + ' ' + names[0]
    games = GAMES[releases[0]].split()
    if games == ['scarlet', 'violet'] and region in ('kitakami', 'terarium'):
        games = REGION_DEFAULTS[region].split()
    expansion = GALAR_DLC_AREAS.get(area_title)
    if expansion:
        games = [f'{expansion}-{game}' if game in ('sword', 'shield') else game for game in games]
    variants = max(len(levels) for _, levels in party)
    if any(len(levels) not in (1, variants) for _, levels in party):
        return None
    parties = [[[species, levels[i] if len(levels) > 1 else levels[0]] for species, levels in party]
               for i in range(variants)]
    return games, ' & '.join(names), parties, moves


def trainer_details(cell, region):
    labels = list(dict.fromkeys(cell.xpath('.//span[contains(@class,"explain")]/@title')))
    rematches = [label for label in labels if re.fullmatch(r'\w+ rematch(?: onwards?)?', label, re.I)]
    conditions = cell.xpath('.//small[starts-with(normalize-space(.),"After ")]')
    days = cell.xpath('.//a[@title="Days of the week"]//span/@title')
    periods = cell.xpath('.//a[@title="Time"]//span/text()')
    condition = ' '.join(' '.join(conditions[0].xpath('.//text()[not(ancestor::sup)]')).split()) if conditions else None
    if region in ('hoenn', 'sinnoh'):
        rematches = [label for label in labels if re.search(r'\brematch(?: onwards?)?$', label, re.I)]
        restrictions = [text(node) for node in cell.xpath('.//small') if text(node).startswith(('Requires ', 'Potential Double Battle ', 'Potential Multi or Double Battle '))]
        condition = ' • '.join(filter(None, [condition, *restrictions])) or None
    partners = cell.xpath('.//sup[a[@title="Double Battle"]] | .//small[a[@title="Double Battle"]]') if region in ('sinnoh','alola') else []
    return {'unused':'Unused' in labels,'rematches':rematches,'condition':condition,
            'callWindow':' '.join((days[0],periods[0])) if days and periods else None,
            'partner':text(partners[0]).removeprefix('Double Battle with ') if partners else None}


def mode_numbers(node):
    for label in node.xpath('.//*[@title]/@title'):
        result = re.match(r'([\d,]+) in Easy Mode, ([\d,]+) in Challenge Mode', label, re.I)
        if result:
            return [int(value.replace(',', '')) for value in result.groups()]
    return None


def encounter_rows(table, issues, region):
    remaining = 0
    name, party = '', []
    edition_marks = []
    details = {}
    day = None
    room = None
    section_stage = None
    section_edition = None
    prizes = None
    levels_by_mode = []
    stages_by_slot = []
    for row in direct_rows(table)[1:]:
        cells = row.xpath('./td')
        if not cells:
            heading = text(row)
            if region == 'sinnoh' and heading in ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'):
                day = heading
            if region == 'sinnoh' and heading in ('1 FL 1','1 FL 2','1 FL 3'):
                room = ('first room','second room','third room')[int(heading[-1]) - 1]
            if region == 'johto' and re.fullmatch(r'(First|Second|Third) (room|platform)', heading):
                room = heading.lower()
            if region == 'alola' and not remaining and row.xpath('./th[@colspan="2"]'):
                room = heading or None
            if region == 'sevii' and heading in ('Rematch', 'Rematches'):
                section_stage = 'Rematch'
            if region == 'unova' and heading in ('Black 2','White 2'):
                section_edition = 'B2' if heading == 'Black 2' else 'W2'
            continue
        if remaining == 0:
            if len(cells) == 1 and cells[0].get('colspan') == '2':
                caption = text(cells[0])
                if (not caption and not cells[0].xpath('.//img')) or caption.startswith((
                    'Trainers with a Vs. Seeker by their names,',
                    'Trainers with a telephone symbol by their names',
                    'Trainers with a PokéNav by their names will be registered',
                )):
                    continue
            if len(cells) != 2:
                issues['unsupported trainer table row'] += 1
                continue
            heading = cells[0].xpath('./table//td/b[1]')
            name = ''
            edition_marks = []
            if heading:
                edition_marks = [(text(mark), mark.get('title', '')) for mark in heading[0].xpath('.//sup[contains(@class,"noexcerpt")]/a')]
                details = trainer_details(cells[0], region) if region in ('johto', 'hoenn', 'sinnoh', 'alola', 'sevii') else {}
                if region == 'kanto':
                    localization = next((text(note) for note in cells[0].xpath('.//small')
                                         if text(note) in ('Western version', 'Japanese and Korean versions')), None)
                    if localization:
                        details['localization'] = localization
                for mark in heading[0].xpath('.//sup'):
                    mark.drop_tree()
                name = text(heading[0]).rstrip('*')
            if section_edition and not edition_marks:
                edition_marks = [(section_edition, 'Edition section')]
            rowspan = cells[0].get('rowspan', '1')
            if not rowspan.isdecimal():
                issues['unsupported trainer rowspan'] += 1
                continue
            remaining = int(rowspan)
            party = []
            levels_by_mode = []
            stages_by_slot = []
            prizes = mode_numbers(cells[0]) if region == 'unova' else None
            if region == 'unova' and (reward := re.search(r'Reward:\s*\$([\d,]+)', text(cells[0]))):
                details['prize'] = int(reward[1].replace(',', ''))
        mon = cells[-1]
        species = mon.xpath('./table//a[contains(@title," (Pokémon)") and not(.//img)]')
        slot_text = text(mon)
        level = re.search(r'\bLv\.\s*(\d{1,3}(?:/\d{1,3})*)\b', slot_text)
        edition_level = re.search(r'\bLv\.\s*(\d{1,3})GS\s*/\s*(\d{1,3})C\b', slot_text) if region == 'kanto' else None
        if len(species) == 1 and edition_level:
            gold_silver, crystal = map(int, edition_level.groups())
            details.setdefault('editionLevels', {})[len(party)] = {'gold':gold_silver,'silver':gold_silver,'crystal':crystal}
            level = edition_level
        if len(species) == 1 and level:
            name_with_form = text(species[0])
            if region == 'kalos' and name_with_form == 'Wormadam':
                cloak = re.search(r'\b(Plant|Sandy|Trash) Cloak\b', slot_text)
                if cloak:
                    name_with_form += f' ({cloak[1]})'
            if region == 'alola':
                if 'Alolan form' in slot_text:
                    name_with_form += ' (Alolan)'
                if name_with_form == 'Lycanroc':
                    form = re.search(r'\b(Midnight|Dusk) Form\b', slot_text)
                    if form:
                        name_with_form += f' ({form[1]})'
            if region == 'galar' and 'Galarian form' in slot_text:
                name_with_form += ' (Galarian)'
            if region == 'hoenn' and name_with_form == 'Gastrodon' and 'East Sea' in slot_text:
                name_with_form += ' (East Sea)'
            if region == 'sinnoh' and name_with_form in ('Shellos','Gastrodon'):
                sea = re.search(r'\b(West|East) Sea\b', slot_text)
                if sea:
                    name_with_form += f' ({sea[1]} Sea)'
            if region == 'unova' and name_with_form == 'Basculin':
                stripe = re.search(r'\b(Red|Blue)-Striped Form\b', slot_text)
                if stripe:
                    name_with_form += f' ({stripe[1]}-Striped)'
            if region == 'paldea':
                if name_with_form == 'Tauros' and 'Combat Breed' in slot_text:
                    name_with_form += ' (Paldean Combat Breed)'
                if name_with_form == 'Toxtricity' and 'Amped Form' in slot_text:
                    name_with_form += ' (Amped)'
                if name_with_form == 'Florges' and mon.xpath('.//img[contains(@src,"0671-White.png")]'):
                    name_with_form += ' (White Flower)'
            party.append([name_with_form, [int(value) for value in level[1].split('/')]])
            if region == 'unova':
                levels_by_mode.append(mode_numbers(mon))
            if region in ('hoenn', 'sinnoh'):
                stages_by_slot.append(tuple(node.get('title') for node in mon.xpath('.//span[contains(@class,"explain")][@title]')
                                            if text(node).isdecimal() and (
                                                re.search(r'\brematch(?: onwards?)?$', node.get('title'), re.I)
                                                or region == 'sinnoh' and node.get('title') == 'Initial battle')))
        else:
            issues['unsupported Pokémon slot'] += 1
            name = ''
        remaining -= 1
        if remaining == 0 and name and 1 <= len(party) <= 6 and all(1 <= n <= 100 for _, levels in party for n in levels):
            variants = max(len(levels) for _, levels in party) if region in ('johto', 'hoenn', 'sinnoh') else 1
            stages = details.get('rematches', [])
            explicit_stages = {labels for labels in stages_by_slot if len(labels) == variants}
            if variants > 1 and len(explicit_stages) == 1:
                stages = list(explicit_stages.pop())
            if region in ('hoenn', 'sinnoh') and variants > 1 and len(stages) != variants and stages:
                shared_stage = stages[0].lower()
                ordinals = re.findall(r'\b(?:first|second|third|fourth)\b', shared_stage)
                if len(ordinals) == variants:
                    stages = [f'{ordinal.title()} rematch' for ordinal in ordinals]
                    if shared_stage.endswith('onwards'):
                        stages[-1] += ' onwards'
            if variants > 1 and (len(stages) != variants or any(len(levels) not in (1, variants) for _, levels in party)):
                issues[f'unsupported {region} rematch level variants'] += 1
                continue
            for variant in range(variants):
                roster = [[species, levels[variant] if len(levels)>1 else levels[0]] for species, levels in party]
                stage = stages[variant] if variant < len(stages) else section_stage
                modes = list(zip(*levels_by_mode)) if levels_by_mode and all(levels_by_mode) else None
                yield name, roster, edition_marks, {**details,'stage':stage,'day':day,'room':room,'modeLevels':modes,'modePrizes':prizes if modes else None}


def frontier_brain_parties(document, title, issues):
    for rank in ('Silver', 'Gold'):
        anchor = rank + '_Symbol_challenge'
        boxes = document.xpath('//*[@id=$anchor]/parent::*/following-sibling::div[contains(@class,"partycontainer")][1]', anchor=anchor)
        if len(boxes) != 1:
            issues['missing Frontier Brain Symbol table'] += 1
            continue
        box = boxes[0]
        titles = box.xpath('.//div[@class="partyclass"][1]/b')
        names = box.xpath('.//div[@class="partyname"]/b')
        venues = box.xpath('.//div[@class="partylocation"]/b')
        rows = [cells for row in box.xpath('.//table//tr') if len(cells := row.xpath('./td')) == 15]
        if len(titles) != 1 or len(names) != 1 or text(names[0]) != title or len(venues) != 1 or len(rows) != 3:
            issues['unsupported Frontier Brain Symbol table'] += 1
            continue
        trainer = f'{text(titles[0])} {title}'
        moves = [[text(cell) for cell in row[4:8]] for row in rows]
        roster = [[text(row[2]), None] for row in rows]
        source = 'https://bulbapedia.bulbagarden.net/wiki/' + title + '#' + anchor
        yield ['emerald', text(venues[0]), trainer, roster, source, {'moves':moves}]


def hoenn_grunt_parties(document, title, issues):
    for heading in document.xpath('//h4[span[@class="mw-headline"]]'):
        games = GAMES.get(text(heading).lower().removeprefix('pokémon '))
        if not games or len(games.split()) != 1:
            continue
        tables = heading.xpath('following-sibling::table[1]')
        if not tables:
            issues['missing Hoenn Grunt class table'] += 1
            continue
        source = ('https://bulbapedia.bulbagarden.net/wiki/' + title + '#' +
                  quote(heading.xpath('./span[@class="mw-headline"]/@id')[0], safe='_'))
        for row in direct_rows(tables[0]):
            slots = row.xpath('./td')
            if len(slots) < 4:
                continue
            venues = slots[0].xpath('./a/@title')
            party = []
            for slot in slots[3:]:
                names = slot.xpath('.//a[contains(@href,"_(Pok%C3%A9mon)")]/@title')
                level = re.search(r'Lv\.\s*(\d+)', text(slot))
                if len(names) == 1 and level:
                    party.append([names[0], int(level[1])])
            if len(venues) != 1 or not party:
                issues['unsupported Hoenn Grunt class row'] += 1
                continue
            trainer = re.sub(r'\s*[♀♂]\*?$', '', text(slots[0]))
            yield [games, venues[0], trainer, party, source]


def nimbasa_sport_parties(document, source, games, issues):
    venues = {'List_of_Trainers_of_Big_Stadium': 'Big Stadium',
              'List_of_Trainers_of_Small_Court': 'Small Court',
              'Additional_Trainers': 'Big Stadium or Small Court'}
    for anchor, venue in venues.items():
        headings = document.xpath('//*[@id=$anchor]/parent::*', anchor=anchor)
        if not headings:
            issues['missing Nimbasa sports section'] += 1
            continue
        section = headings[0]
        rank = int(section.tag[1:])
        stage = None
        weekday = None
        for element in section.itersiblings():
            if element.tag in ('h2','h3','h4','h5','h6'):
                if int(element.tag[1:]) <= rank:
                    break
                heading = text(element)
                if re.fullmatch(r'After .* Badges?|Post-game', heading):
                    stage, weekday = heading, None
                elif '/' in heading:
                    weekday = heading
            rows = direct_rows(element) if element.tag == 'table' else []
            if not rows or text(rows[0]) != 'Trainer Pokémon':
                continue
            for name, party, _, details in encounter_rows(element, issues, 'unova'):
                if stage:
                    details['stadiumStage'] = stage
                if weekday:
                    details['stadiumDays'] = weekday
                for game in games:
                    yield [game, venue, name, party, source + '#' + anchor, details]


def read_location(file, title, paths, issues):
    region = paths[0].split('/')[2]
    anchor = 'Trainers_2' if title == 'Spikemuth_Gym' else 'Trainers'
    hoenn_league = title == 'Pokémon_League_(Hoenn)'
    kalos_league = title == 'Pokémon_League_(Kalos)'
    if hoenn_league:
        anchor = 'Elite_Four_and_Champion'
    source_page = 'https://bulbapedia.bulbagarden.net/wiki/' + quote(title, safe='()_,!:-')
    source = source_page + '#' + anchor
    document = parse(str(file))
    if title in ('Big_Stadium_and_Small_Court', 'Big_Stadium_and_Small_Court/Black_and_White'):
        games = ('black', 'white') if '/' in title else ('black-2', 'white-2')
        yield from nimbasa_sport_parties(document, source_page.replace('%2F', '/'), games, issues)
        return
    if title == 'Battle_Buffet':
        tables = document.xpath('//table[./tr[1]/th[1][normalize-space(.)="Trainer"] or '
                                './tbody/tr[1]/th[1][normalize-space(.)="Trainer"]]')
        if len(tables) != 4:
            issues['unexpected Battle Buffet table count'] += 1
            return
        for index, table in enumerate(tables):
            games = ('sun', 'moon') if index < 2 else ('ultra-sun', 'ultra-moon')
            for trainer, party, _, _ in encounter_rows(table, issues, 'alola'):
                for game in games:
                    yield [game, 'Battle Buffet', trainer, party, source]
        return
    if region == 'hoenn' and title in HOENN_FRONTIER_BRAINS:
        yield from frontier_brain_parties(document, title, issues)
        return
    if region == 'hoenn' and title in HOENN_GRUNT_CLASSES:
        yield from hoenn_grunt_parties(document, title, issues)
        return
    trick_house = title == 'Trick_House'
    encounter_headings = (document.xpath('//h5[span[starts-with(@id,"Trainers")]]') if trick_house else
                          document.xpath('//*[@id=$anchor]/parent::*', anchor=anchor))
    if kalos_league:
        encounter_headings = document.xpath('//h3[span[contains(@id,"_Chamber")]]')
    if not encounter_headings:
        issues['page without a Trainers heading'] += 1
        return
    for heading in encounter_headings:
        default_games = UNOVA_EXCLUSIVE_AREAS.get(title) if region == 'unova' else REGION_DEFAULTS.get(region)
        if region == 'alola':
            default_games = ALOLA_AREA_EDITIONS.get(title)
        if region == 'johto' and title == 'Johto_Route_47':
            default_games = 'heartgold soulsilver'
        if region == 'hoenn' and title in ('Battle_Resort','Sea_Mauville'):
            default_games = 'omega-ruby alpha-sapphire'
        if region == 'hoenn' and title == 'Magma_Hideout_(Jagged_Pass)':
            default_games = 'emerald'
        if region == 'lumiosecity' and title in KALOS_LUMIOSE_TABLES:
            default_games = 'x y'
        sevii = region == 'kanto' and title in SEVII_LOCATIONS
        if sevii:
            default_games = 'firered leafgreen'
        rocket_castle = title == "Team_Rocket's_Castle"
        if rocket_castle:
            default_games = 'ultra-sun ultra-moon'
        directories = {0: default_games}
        floors = {}
        voyages = {}
        segments = {}
        inactive_sections = set()
        rank = int(heading.tag[1:])
        area = 'Pokémon League, Ever Grande City' if hoenn_league else title.replace('_', ' ')
        if title == 'Victory_Road_(Sinnoh)':
            area = 'Victory Road'
        if kalos_league:
            area = text(heading)
            source = source_page + '#' + area.replace(' ', '_')
        if trick_house:
            puzzle = text(heading.xpath('preceding-sibling::h4[1]')[0])
            area = f'Trick House, {puzzle}'
            source = 'https://bulbapedia.bulbagarden.net/wiki/Trick_House#' + puzzle.replace(' ', '_')
        gym_tables = 0
        cafe_city = None
        for element in heading.itersiblings():
            if element.tag in ('h2','h3','h4','h5','h6'):
                depth = int(element.tag[1:])
                if depth <= rank:
                    break
                directories = {level: games for level, games in directories.items() if level < depth}
                floors = {level: label for level, label in floors.items() if level < depth}
                voyages = {level: label for level, label in voyages.items() if level < depth}
                segments = {level: label for level, label in segments.items() if level < depth}
                inactive_sections = {level for level in inactive_sections if level < depth}
                section = re.sub(r'^pokémon[: ]+', '', text(element).lower())
                if title == 'Battle_Café' and section in ('motostoke', 'hammerlocke', 'wyndon'):
                    cafe_city = section.title()
                if region == 'lumiosecity' and (
                    section.startswith('hyperspace mission ') or
                    ((side := re.match(r'^side mission (\d+)', section)) and int(side[1]) >= 120)
                ):
                    directories[depth] = 'mega-dimension'
                if re.fullmatch(r'(?:demo-only|unused)(?: trainers)?', section) or GAMES.get(section) == 'sun-moon-special-demo':
                    inactive_sections.add(depth)
                if section.startswith('generation '):
                    directories[depth] = GENERATION_REGIONS.get((section, region))
                elif section in GAMES:
                    directories[depth] = GAMES[section]
                if title == 'P2_Laboratory' and section == 'event':
                    directories[depth] = 'black white black-2 white-2'
                if re.fullmatch(r'(?:B?\d+F(?: \d+)?|Deck)', text(element)):
                    floors[depth] = text(element)
                if title == 'Lysandre_Labs' and re.fullmatch(r'B\d+',text(element)):
                    floors[depth] = text(element)+'F'
                if title == 'Team_Flare_Secret_HQ' and text(element) in ('Walkway','Legendary Pokémon Room'):
                    segments[depth] = text(element)
                if title == 'Plasma_Frigate':
                    hall = re.fullmatch(r'(B1F)(B2|W2) (\([^)]+\))', text(element))
                    if hall:
                        directories[depth] = EDITION_MARKS[hall[2]]
                        floors[depth] = hall[1]+' '+hall[3]
                    elif depth == rank+1:
                        segments[depth] = text(element)
                    elif depth == rank+2 and depth not in floors:
                        floors[depth] = text(element)
                if title == 'Team_Galactic_HQ' and text(element) in ('Team Galactic HQ', 'Galactic Warehouse'):
                    segments[depth] = text(element)
                if title == 'Lake_Valor' and text(element) == 'Valor Cavern':
                    segments[depth] = text(element)
                if title == 'Victory_Road_(Sinnoh)' and section == 'back':
                    segments[depth] = 'Victory Road, 1F (back)'
                if (rocket_castle and depth == rank+1) or (title == 'Aether_Paradise' and depth == rank+2):
                    segments[depth] = text(element)
                if area == 'SS Aqua' and section in ('first voyage','olivine city to vermilion city','vermilion city to olivine city'):
                    voyages[depth] = text(element)
                continue
            floor = floors[max(floors)] if floors else None
            segment = segments[max(segments)] if segments else None
            battle_area = segment if title in ('Team_Galactic_HQ', 'Lake_Valor', 'Victory_Road_(Sinnoh)') and segment else area
            if cafe_city:
                battle_area = f'{cafe_city}, Battle Café'
            if title == 'Hammerlocke_Stadium':
                battle_area = 'Hammerlocke Vault'
            if 'partycontainer' in element.get('class', '').split():
                result = detailed_encounter(element, region, title)
                if result:
                    games, trainer, parties, moves = result
                    if region == 'lumiosecity' and directories[max(directories)] == 'mega-dimension':
                        games = ['mega-dimension' if game == 'legends-za' else game for game in games]
                    for game in games:
                        for party in parties:
                            yield [game, battle_area, trainer, party, source, {
                                'floor':floor,'moves':moves,'unused':bool(inactive_sections),
                            }]
                else:
                    issues['unsupported detailed party'] += 1
                continue
            if element.tag != 'table':
                continue
            first = direct_rows(element)
            if not first or [text(cell) for cell in first[0].xpath('./th')] != ['Trainer', 'Pokémon']:
                continue
            if title == 'Motostoke_Stadium':
                # Darren, Chaka and Elle are allies in competitive wild encounters.
                issues['allied trainer party shown as context'] += sum(
                    bool(row.xpath('./td[1]//b[starts-with(normalize-space(.), "Gym Trainer ")]')) for row in direct_rows(element))
                continue
            for trainer, party, marks, details in encounter_rows(element, issues, 'sevii' if sevii else region):
                directory = directories[max(directories)]
                if title in GALAR_SPLIT_GYMS:
                    # These paired tables are ordered Sword, then Shield, in the game section.
                    directory = ('sword', 'shield')[gym_tables] if gym_tables < 2 else None
                if not directory:
                    issues['trainer team without explicit edition'] += 1
                    continue
                games=directory.split()
                if marks:
                    marked = {
                        game for mark, title in marks if title != 'Time'
                        for game in ('blue-japan' if mark == 'B' and '(Japanese)' in title
                                     else {'R':'ruby','S':'sapphire'}[mark] if mark in ('R','S') and 'Ruby and Sapphire' in title
                                     else COMBINED_MARKS.get(mark, EDITION_MARKS.get(mark, ''))).split()
                    }
                    exact=[game for game in games if game in marked] if any(title != 'Time' for _, title in marks) else games
                    if not exact:
                        issues['unsupported edition marker'] += 1
                        continue
                    games=exact
                for game in games:
                    voyage = voyages[max(voyages)] if voyages else None
                    name = trainer
                    if trick_house and trainer in ('Battle Girl Jill/Paula', 'Cooltrainer Elaine/Keira'):
                        original, emerald = trainer.split('/')
                        name = original.rsplit(' ', 1)[0] + ' ' + emerald if game == 'emerald' else original
                    edition_levels = details.get('editionLevels', {})
                    roster = [[species, edition_levels.get(i, {}).get(game, level)] for i, (species, level) in enumerate(party)] if edition_levels else party
                    detail = {k:v for k,v in {'floor':floor,'voyage':voyage,'segment':segment,**details}.items() if v and k not in ('rematches','editionLevels')}
                    if inactive_sections:
                        detail['unused'] = True
                    yield [game, battle_area, name, roster, source, detail] if detail else [game, battle_area, name, roster, source]
            gym_tables += 1


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--region')
    args = parser.parse_args()
    issues = Counter()
    issue_locations = []
    unreadable = []
    rows = []
    unused = []
    catalog = json.loads(args.manifest.read_text(encoding='utf-8'))
    if args.region:
        catalog = [
            (title, filename, selected, status)
            for title, filename, paths, status in catalog
            if (selected := [path for path in paths if path.split('/')[2] == args.region])
        ]
    for title, filename, paths, status in catalog:
        if title == 'Galactic_Warehouse' and any(name=='Team_Galactic_HQ' and status=='ok' for name,_,_,status in catalog):
            continue  # This redirects to the same article and repeats both venues.
        if title == 'Rocket_Hideout' and paths[0].split('/')[2] == 'johto':
            # This article covers the Celadon hideout. Johto's Mahogany base has its own Team_Rocket_HQ entry.
            continue
        if status != 'ok':
            unreadable.append({'location':title,'status':status})
            continue
        location_issues = Counter()
        for row in read_location(args.manifest.parent / filename, title, paths, location_issues):
            if title == 'Southern_Island' and row[0] in {'omega-ruby', 'alpha-sapphire'} and row[2] == 'Steven':
                issues['allied trainer party shown as context'] += 1
                continue
            if title in ('Jubilife_City','Veilstone_City') and re.fullmatch(r'(?:Pokémon|PKMN) Trainer (?:Dawn|Lucas)', row[2]):
                issues['allied trainer party shown as context'] += 1
                continue
            if title == 'Spear_Pillar' and re.fullmatch(r'(?:Pokémon|PKMN) Trainer Barry', row[2]):
                issues['allied trainer party shown as context'] += 1
                continue
            if title == 'Team_Flare_Secret_HQ' and row[2] in ('Pokémon Trainer Calem','Pokémon Trainer Serena'):
                issues['allied trainer party shown as context'] += 1
                continue
            if len(row)>5 and row[5].get('unused'):
                unused.append(row)
            else:
                rows.append(row)
        issues.update(location_issues)
        if location_issues:
            source = 'https://bulbapedia.bulbagarden.net/wiki/' + quote(title, safe='()_,!:-') + '#Trainers'
            issue_locations.append({'location':title,'source':source,'issues':dict(location_issues)})
    report = {'pages':len(catalog),'unreadable':unreadable,'parseIssues':dict(issues),
              'parseIssueLocations':issue_locations,'battles':rows,'unused':unused}
    args.output.write_text(json.dumps(report, ensure_ascii=False, separators=(',',':')), encoding='utf-8')
    print(f'{len(rows)} edition-specific party rows from {len(catalog)-len(unreadable)} readable pages')
    print(dict(issues))


if __name__ == '__main__':
    main()

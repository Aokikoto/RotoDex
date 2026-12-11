"""Read the published FireRed/LeafGreen e-Reader parties from cached card articles."""

import argparse
import json
import re
from pathlib import Path

from lxml.html import parse


def text(element):
    return ' '.join(element.text_content().split())


def parts(element, css_class):
    return element.xpath('.//*[contains(concat(" ",normalize-space(@class)," "),$token)]',
                         token=f' {css_class} ')


def display_role(value):
    return value.replace('PKMN ', 'Pokémon ').rstrip('♀♂').strip()


def read_team(element):
    team = []
    for slot in parts(element, 'PKMNbox'):
        species, = parts(slot, 'PKMNnamebox')[0].xpath('.//a[not(.//img) and contains(@title,"(Pokémon)")]')
        ability = text(parts(slot, 'PKMNability')[0])
        item = text(parts(slot, 'PKMNheld')[0])
        moves = [text(move) for move in parts(slot, 'PKMNmovename') if text(move) not in ('', '-', '—', '?', '???')]
        team.append([text(species), None if ability in ('None', '?', '???') else ability,
                     None if item in ('None', 'No item', '?', '???') else item, '|'.join(moves)])
    return team


def read_card(cache, card_id, path, title):
    document = parse(str(cache / f'{card_id}.html'))
    mode_index = (int(card_id[-3:]) - 1) % 8
    mode = 'Single' if mode_index < 3 else 'Double' if mode_index < 6 else 'Knockout'
    opponents = title.replace('PKMN ', 'Pokémon ')
    expected = re.split(r', | & ', opponents) if mode == 'Knockout' else [opponents]
    overview = ' '.join(text(p) for p in document.xpath('//p[contains(.,"international versions") and contains(.,"e-Reader")]'))
    international = re.findall(r'([1-8]F) of (Single|Double|Knockout|Mixed) Mode', overview)
    if card_id == '15-A029':
        # The international floor table and Pokéarth's facility guide both put Axe and Ren on 7F.
        # https://www.serebii.net/fireredleafgreen/trainertowerdouble.shtml#floor7
        international = [('7F', 'Double')]
    floors, gaps = [], []
    for floor in (f'{number}F' for number in range(1, 9)):
        heading, = document.xpath('//h3[span[@id=$floor]]', floor=floor)
        parties = []
        for element in heading.itersiblings():
            if element.tag in ('h2', 'h3', 'h4'):
                break
            if element.tag != 'div' or 'partycontainer' not in (element.get('class') or '').split():
                continue
            name, = map(text, parts(element, 'partyname'))
            role, = (display_role(text(v)) for v in parts(element, 'partyclass') if text(v) != "'")
            team = read_team(element)
            if team:
                party_size = 1 if mode == 'Knockout' else 2
                assert len(team) <= party_size, (card_id, floor, name)
                if len(team) < party_size:
                    gaps.append([card_id, floor, role + ' ' + name, f'Only {len(team)} of {party_size} Pokémon published', path])
                parties.append([name, role, team])
                for species, _, _, moves in team:
                    if not moves:
                        gaps.append([card_id, floor, role + ' ' + name, f'{species} moves unpublished', path])
        if parties:
            floors.append([floor, parties])
        seen = {role + ' ' + name for name, role, _ in parties}
        for trainer in expected:
            if trainer not in seen:
                gaps.append([card_id, floor, trainer, 'No published party for this floor', path])
    return [card_id, path, mode, international, floors], gaps


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path, help='Directory with cards-index.json and one HTML file per card ID')
    parser.add_argument('output', type=Path, help='Generated JavaScript catalog')
    parser.add_argument('gaps', type=Path, help='Unpublished rows with source paths')
    args = parser.parse_args()
    index = json.loads((args.cache / 'cards-index.json').read_text(encoding='utf-8'))
    cards, gaps = [], []
    for card_id, (path, title) in sorted(index.items()):
        card, missing = read_card(args.cache, card_id, path, title)
        cards.append(card)
        gaps.extend(missing)
    compact = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    lines = ['// Published e-Reader parties from the individual Battle e card tables.',
             'export const seviiTrainerTowerCards=[']
    for card_id, path, mode, international, floors in cards:
        lines.append(' '+compact([card_id, path, mode, international])[:-1]+',[')
        lines.extend('  '+compact(floor)+',' for floor in floors)
        lines.append(' ]],')
    lines.append('];')
    args.output.write_text('\n'.join(lines)+'\n', encoding='utf-8')
    args.gaps.write_text(json.dumps(gaps, ensure_ascii=False, indent=1)+'\n', encoding='utf-8')
    print(f'{len(cards)} cards, {sum(len(parties) for card in cards for _, parties in card[-1])} published parties, {len(gaps)} gaps')


if __name__ == '__main__':
    main()

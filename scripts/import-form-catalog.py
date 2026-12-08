"""Index main-series Pokémon forms and documented form-specific Pokédex entries."""
import csv
import json
import re
import subprocess
import sys
from pathlib import Path

from lxml.html import parse

ROOT = Path(__file__).resolve().parents[1]
API = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/'
BULBAPEDIA = 'https://bulbapedia.bulbagarden.net/wiki/'
DEX_FAMILIES = ('Rotom', 'Deoxys', 'Oricorio', 'Ogerpon', 'Vivillon', 'Zygarde', 'Charizard')
SPECIAL_RELEASES = {"Let's Go, Pikachu!": 'lets-go-pikachu', "Let's Go, Eevee!": 'lets-go-eevee',
                    'Legends: Arceus': 'legends-arceus', 'Legends: Z-A': 'legends-za'}
NO_PLAYER_ACCESS = {'arceus-unknown', 'pichu-spiky-eared-female', 'floette-eternal-unreleased'}


def cached(cache, filename, url):
    path = cache / filename
    if not path.exists():
        subprocess.run(['curl', '-fsSL', '--retry', '2', '-o', path, url], check=True)
    return path


def rows(cache, name):
    with cached(cache, name + '.csv', API + name + '.csv').open(encoding='utf-8', newline='') as file:
        yield from csv.DictReader(file)


def fold(value):
    return re.sub('[^a-z0-9]', '', value.lower())


def plain(node):
    return ' '.join(node.text_content().split())


def registry():
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
        import {mapGameBundles} from './src/map-game-bundles.js';
        import {versionGroupVersions} from './src/game-versions.js';
        const versions=mapGameBundles.flatMap(bundle=>bundle.versions);
        console.log(JSON.stringify({bundles:mapGameBundles,groups:versionGroupVersions,versions}));
    """], cwd=ROOT))


def form_entries(cache, family, names, releases):
    page = family + '_(Pok%C3%A9mon)'
    file = cached(cache, 'wiki-' + page + '.html', BULBAPEDIA + page)
    heading = parse(str(file)).xpath('//h3[span[@id="Pokédex_entries"]]')
    if not heading:
        raise ValueError('Missing Pokédex table for ' + family)
    table = heading[0].xpath('following-sibling::*[1]')[0]
    entries = {}
    section = None
    last = None
    previous_table = None
    for row in table.xpath('.//tr[not(.//table)]'):
        current_table = row.getparent()
        if current_table is not previous_table:
            previous_table = current_table
            section, last = None, None
        cells = row.xpath('./th|./td')
        if not cells:
            continue
        key = fold(plain(cells[0]))
        tag = releases.get(key)
        if len(cells) == 1 and not tag:
            section = names.get(key)
            last = None
        elif len(cells) == 2 and tag and section:
            last = plain(cells[1])
            if len(last) <= 450:
                entries.setdefault(section, {})[tag] = last
        elif len(cells) == 1 and tag and section and last:
            entries.setdefault(section, {})[tag] = last
    return entries


def documented_bundles(form, groups, games, bundles):
    key = form['identifier']
    pid = int(form['pokemon_id'])
    debut = groups[form['introduced_in_version_group_id']]
    supported = []
    for bundle, latest_order in bundles:
        current = games.get(bundle['id'])
        if not current:
            continue
        generation, roster = current
        if generation < int(debut['generation_id']):
            continue
        if key.endswith('-gmax'):
            # Max Soup also covers eligible Pokémon which lack a separate learnset table.
            if bundle['key'] == 'swsh':
                supported.append(bundle['id'])
            continue
        if pid not in roster:
            continue
        if int(debut['generation_id']) == generation and latest_order < int(debut['order']):
            continue
        if key == 'pichu-spiky-eared' and bundle['key'] != 'hgss':
            continue
        supported.append(bundle['id'])
    return supported


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    games = {key: (gen, {row[0] for row in pokemon}) for key, (gen, pokemon, _) in
             json.loads((ROOT / 'public/discord-types.json').read_text())['games'].items()}
    repo = registry()
    releases = {fold(key): key for key in repo['versions']}
    releases.update({fold(key): value for key, value in SPECIAL_RELEASES.items()})
    groups = {row['id']: row for row in rows(cache, 'version_groups')}
    bundles = [(bundle, max(int(group['order']) for group in groups.values()
                            if set(repo['groups'].get(group['identifier'], ())).intersection(bundle['versions'])))
               for bundle in repo['bundles'] if bundle['id'] in games]
    mons = {row['id']: row for row in rows(cache, 'pokemon')}
    species = {row['id']: row['identifier'] for row in rows(cache, 'pokemon_species')}
    names = {row['pokemon_form_id']: row for row in rows(cache, 'pokemon_form_names')
             if row['local_language_id'] == '9'}
    entries, dex_names = {}, {family: {} for family in DEX_FAMILIES}
    for form in rows(cache, 'pokemon_forms'):
        fid, key, pid = (form[field] for field in ('id', 'identifier', 'pokemon_id'))
        sid = mons[pid]['species_id']
        debut = groups[form['introduced_in_version_group_id']]['identifier']
        if debut not in repo['groups'] or key in NO_PLAYER_ACCESS:
            continue
        supported = documented_bundles(form, groups, games, bundles)
        form_name = names.get(fid, {})
        class_name = 'mega' if form['is_mega'] == '1' else 'gmax' if key.endswith('-gmax') else 'battle' if form['is_battle_only'] == '1' else ''
        entries[key] = [int(fid), int(pid), species[sid], mons[pid]['identifier'], supported, class_name,
                        form_name.get('pokemon_name') or form_name.get('form_name') or '']
        family = species[sid].capitalize()
        if family in dex_names and form['form_identifier']:
            for name in (form_name.get('pokemon_name'), form_name.get('form_name'), form['form_identifier']):
                if name:
                    dex_names[family][fold(name)] = key
    dex = {}
    for family, form_names in dex_names.items():
        dex.update(form_entries(cache, family, form_names, releases))
    asset = {'forms': entries, 'dex': dex, 'generations': {key: generation for key, (generation, _) in games.items()}}
    (ROOT / 'public/discord-forms.json').write_text(json.dumps(asset, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'{len(entries)} form records, {sum(bool(row[4]) for row in entries.values())} with game evidence, '
          f'{sum(map(len, dex.values()))} form-specific Pokédex entries')


if __name__ == '__main__':
    build(Path(sys.argv[1]))

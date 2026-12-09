"""Build the /type catalog for the game's type chart, Pokémon and battle moves."""
import csv
import json
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

from lxml.html import parse

ROOT = Path(__file__).resolve().parents[1]
POKEAPI = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/'
BULBA = 'https://bulbapedia.bulbagarden.net/wiki/List_of_moves_by_availability_in_Generation_'
SEREBII = 'https://www.serebii.net/'
CATEGORIES = {'other': 1, 'physical': 2, 'special': 3}
SKIP_METHODS = {5, 7, 8, 9}  # Stadium and the Orre games


def cached(cache, filename, url):
    path = cache / filename
    if not path.exists():
        subprocess.run(['curl', '-fsSL', '--retry', '2', '-o', path, url], check=True)
    return path


def rows(cache, table):
    with cached(cache, table + '.csv', POKEAPI + table + '.csv').open(encoding='utf-8', newline='') as file:
        yield from csv.DictReader(file)


def english(cache, table, id_column, name='name'):
    return {int(row[id_column]): row[name] for row in rows(cache, table)
            if row['local_language_id'] == '9' and row[name]}


def type_charts(cache):
    chart = {(int(row['damage_type_id']), int(row['target_type_id'])): int(row['damage_factor'])
             for row in rows(cache, 'type_efficacy')}
    past = list(rows(cache, 'type_efficacy_past'))
    charts = {}
    for generation in (1, 5, 9):
        result = chart.copy()
        for row in sorted(past, key=lambda row: int(row['generation_id']), reverse=True):
            if int(row['generation_id']) >= generation:
                key = (int(row['damage_type_id']), int(row['target_type_id']))
                result[key] = int(row['damage_factor'])
        charts[generation] = [[source, target, factor] for (source, target), factor in sorted(result.items())
                              if source <= 18 and target <= 18 and factor != 100]
    return charts


def game_bundles(groups):
    registry = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
        import {mapGameBundles} from './src/map-game-bundles.js';
        import {versionGroupVersions} from './src/game-versions.js';
        console.log(JSON.stringify({bundles:mapGameBundles,versions:versionGroupVersions}));
    """], cwd=ROOT))
    for bundle in registry['bundles']:
        relevant = [group for group in groups.values()
                    if set(registry['versions'].get(group['identifier'], ())).intersection(bundle['versions'])]
        yield bundle['id'], sorted(relevant, key=lambda group: int(group['order']))


def pokemon_catalog(cache):
    species = english(cache, 'pokemon_species_names', 'pokemon_species_id')
    form_names = english(cache, 'pokemon_form_names', 'pokemon_form_id', 'pokemon_name')
    forms = {int(r['pokemon_id']): form_names[int(r['id'])] for r in rows(cache, 'pokemon_forms')
             if r['is_default'] == '1' and int(r['id']) in form_names}
    catalog = {}
    for row in rows(cache, 'pokemon'):
        key, pokemon_id = row['identifier'], int(row['id'])
        fallback = key.replace('-', ' ').title()
        name = species.get(int(row['species_id']), fallback) if row['is_default'] == '1' else forms.get(pokemon_id, fallback)
        catalog[pokemon_id] = [name, key]
    return catalog


def pokemon_types(cache):
    current = defaultdict(dict)
    past = defaultdict(lambda: defaultdict(dict))
    for row in rows(cache, 'pokemon_types'):
        current[int(row['pokemon_id'])][int(row['slot'])] = int(row['type_id'])
    for row in rows(cache, 'pokemon_types_past'):
        past[int(row['pokemon_id'])][int(row['generation_id'])][int(row['slot'])] = int(row['type_id'])
    return current, past


def write_battle_typing(cache, types, games, groups, current, past):
    def slots(typing):
        return [typing[slot] for slot in sorted(typing)]

    species = {int(row['id']): row['identifier'] for row in rows(cache, 'pokemon_species')}
    debut = {int(row['pokemon_id']): int(groups[row['introduced_in_version_group_id']]['generation_id'])
             for row in rows(cache, 'pokemon_forms') if row['is_default'] == '1'}
    aliases, forms = {}, defaultdict(list)
    for row in rows(cache, 'pokemon'):
        pokemon, family = int(row['id']), int(row['species_id'])
        if row['is_default'] == '1':
            if species[family] != row['identifier']:
                aliases[species[family]] = pokemon
        elif pokemon in current and pokemon in debut:
            forms[family].append([pokemon, debut[pokemon]])

    lookup = {
        'names': {value[0]: key for key, value in types.items() if value[0] <= 18},
        'generations': {bundle: data[0] for bundle, data in games.items()},
        'aliases': aliases,
        'forms': forms,
        'current': {pokemon: slots(typing) for pokemon, typing in sorted(current.items())},
        'past': {pokemon: [[generation, *slots(typing)] for generation, typing in sorted(history.items())]
                 for pokemon, history in sorted(past.items()) if history},
    }
    output = '// Generated from the pinned PokéAPI type tables by scripts/import-type-catalog.py.\n'
    output += 'export default ' + json.dumps(lookup, separators=(',', ':')) + ';\n'
    (ROOT / 'src/pokemon-battle-typing-data.js').write_text(output)


def group_learnsets(cache):
    pokemon, moves = defaultdict(set), defaultdict(set)
    for row in rows(cache, 'pokemon_moves'):
        group, method = row['version_group_id'], int(row['pokemon_move_method_id'])
        if method in SKIP_METHODS:
            continue
        pokemon[group].add(int(row['pokemon_id']))
        moves[group].add(int(row['move_id']))
    return pokemon, moves


def move_availability(cache, gen, columns):
    path = cached(cache, f'wiki-List_of_moves_by_availability_(Generation_{gen}).html', BULBA + gen)
    tables = parse(str(path)).xpath('//table[contains(@class,"sortable")]')
    table = max(tables, key=lambda node: len(node.xpath('./tbody/tr|./tr')))
    records = {group: set() for group in columns}
    table_rows = table.xpath('./tbody/tr|./tr')
    header = [' '.join(cell.text_content().split()) for cell in table_rows[0]]
    for row in table_rows[1:]:
        move_id = int(row[0].text_content().strip())
        for group, column in columns.items():
            if row[header.index(column)].text_content().strip().startswith('✔'):
                records[group].add(move_id)
    return records


def normalize(text):
    return re.sub(r'[^a-z0-9]', '', text.lower())


def legends_moves(cache, game, moves, type_ids):
    path = cached(cache, 'serebii-' + game + '-attacks.html', SEREBII + game + '/attacks.shtml')
    attacks = parse(str(path)).xpath('//tr[td[2]/img[contains(@src,"/pokedex-bw/type/")]]')
    by_name = {normalize(move[0]): move_id for move_id, move in moves.items()}
    records = {}
    for row in attacks:
        name = normalize(row[0].text_content())
        type_name = Path(row[1].xpath('./img/@src')[0]).stem
        category = Path(row[2].xpath('./img/@src')[0]).stem
        records[by_name[name]] = (type_ids[type_name], CATEGORIES[category])
    return records


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    types = {r['identifier']: [int(r['id']), int(r['generation_id'])] for r in rows(cache, 'types')
             if int(r['id']) <= 19 or r['identifier'] == 'unknown'}
    type_ids = {key: info[0] for key, info in types.items()}
    groups = {r['id']: r for r in rows(cache, 'version_groups')}
    pokemon = pokemon_catalog(cache)
    current_types, past_types = pokemon_types(cache)
    group_pokemon, group_moves = group_learnsets(cache)
    names = english(cache, 'move_names', 'move_id')
    moves, move_types = {}, {}
    for row in rows(cache, 'moves'):
        move_id, type_id = int(row['id']), int(row['type_id'])
        if type_id not in type_ids.values() or move_id >= 10000:
            continue
        key = row['identifier']
        moves[move_id] = [names.get(move_id, key.replace('-', ' ').title()), key, int(row['damage_class_id'])]
        move_types[move_id] = type_id
    past_moves = defaultdict(list)
    for row in rows(cache, 'move_changelog'):
        if row['type_id']:
            past_moves[int(row['move_id'])].append((int(groups[row['changed_in_version_group_id']]['order']), int(row['type_id'])))

    available = move_availability(cache, 'VII', {'sun-moon': 'SM', 'ultra-sun-ultra-moon': 'USUM', 'lets-go-pikachu-lets-go-eevee': 'PE'})
    available.update(move_availability(cache, 'VIII', {'sword-shield': 'SwSh', 'brilliant-diamond-shining-pearl': 'BDSP'}))
    available.update(move_availability(cache, 'IX', {'scarlet-violet': 'SV'}))
    legends = {group: legends_moves(cache, directory, moves, type_ids) for group, directory in [
        ('legends-za', 'legendsz-a'), ('legends-arceus', 'legendsarceus'),
    ]}

    games = {}
    for bundle, bundle_groups in game_bundles(groups):
        generation = int(bundle_groups[0]['generation_id'])
        scopes = [group for group in bundle_groups if group_pokemon[group['id']]]
        pokemon_list = []
        for mon in sorted(set().union(*(group_pokemon[group['id']] for group in scopes))):
            history = past_types[mon]
            snapshot = min((g for g in history if g >= generation), default=None)
            typing = history.get(snapshot, current_types[mon])
            if typing:
                pokemon_list.append([mon, *(typing[slot] for slot in sorted(typing))])

        found = defaultdict(list)
        for group in scopes:
            key = group['identifier']
            order = int(group['order'])
            recorded = available.get(key, group_moves[group['id']] | {165})
            if key in legends:
                recorded = legends[key]
            for move_id in sorted(recorded):
                if move_id not in moves or (move_id == 617 and key != 'legends-za'):
                    continue  # Light of Ruin was unobtainable before Legends: Z-A.
                _, slug, category = moves[move_id]
                if slug.endswith('--special') and 622 <= move_id <= 657:
                    continue  # Generic Z-Moves use their source move's category.
                type_id = min((value for value in past_moves[move_id] if value[0] > order),
                              default=(order, move_types[move_id]))[1]
                if key in legends:
                    type_id, category = legends[key][move_id]
                found[move_id, type_id, category].append(key)
        move_list = []
        for (move_id, type_id, category), releases in sorted(found.items()):
            move_list.append([move_id, type_id, category, *([releases] if len(releases) < len(scopes) else [])])
        games[bundle] = [generation, pokemon_list, move_list]
        if not pokemon_list or not move_list:
            raise ValueError('Missing type records for ' + bundle)
        print(bundle, len(pokemon_list), len(move_list))

    used_pokemon = {row[0] for _, entries, _ in games.values() for row in entries}
    used_moves = {row[0] for _, _, entries in games.values() for row in entries}
    output = {'types': types, 'charts': type_charts(cache), 'games': games,
              'pokemon': {id: pokemon[id] for id in sorted(used_pokemon)},
              'moves': {id: [*moves[id][:2], move_types[id], moves[id][2]] for id in sorted(used_moves)}}
    (ROOT / 'public/discord-types.json').write_text(json.dumps(output, ensure_ascii=False, separators=(',', ':')) + '\n')
    write_battle_typing(cache, types, games, groups, current_types, past_types)


if __name__ == '__main__':
    build(Path(sys.argv[1]))

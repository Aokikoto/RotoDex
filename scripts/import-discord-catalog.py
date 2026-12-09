"""Generate the Discord autocomplete and ability holder indexes from PokéAPI."""
import csv
import json
import re
import subprocess
import sys
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
API = 'https://pokeapi.co/api/v2/'
CSV = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/'
SPINOFF = {'colosseum', 'xd', 'champions'}
ABILITY_INACTIVE = {'lets-go-pikachu-lets-go-eevee', 'legends-arceus', 'legends-za', 'mega-dimension'}

# Item classes documented as held in the core games.
# https://bulbapedia.bulbagarden.net/wiki/Held_item#List_of_held_items
HELD_ITEM_CATEGORIES = {
    'effort-drop', 'medicine', 'other', 'in-a-pinch', 'picky-healing', 'type-protection', 'baking-only',
    'held-items', 'choice', 'effort-training', 'bad-held-items', 'training', 'plates', 'species-specific',
    'type-enhancement', 'all-mail', 'scarves', 'jewels', 'mega-stones', 'memories', 'z-crystals',
}
# PokéAPI groups these with consumables or Key Items, but they work when held in documented games.
HELD_ITEM_ADDITIONS = {'berry-juice', 'adamant-crystal', 'lustrous-globe', 'griseous-core'}
HELD_ITEM_EXCLUSIONS = {
    'blank-plate', 'legend-plate', 'fairy-gem', 'pass-orb',
    'red-nectar', 'yellow-nectar', 'pink-nectar', 'purple-nectar',
}
# Ultra Sun and Ultra Moon added these Z-Crystals to the Alola item pool.
# https://bulbapedia.bulbagarden.net/wiki/Z-Crystal#Pok%C3%A9mon-specific_Z-Crystals
ULTRA_Z_CRYSTALS = {'kommonium', 'lycanium', 'mimikium', 'solganium', 'lunalium', 'ultranecrozium'}
# Documented Generation II items missing from the acquisition rows or the modern item index.
# https://bulbapedia.bulbagarden.net/wiki/List_of_items_by_index_number_in_Generation_II
GSC_HELD_ITEMS = {
    'bright-powder', 'light-ball', 'lucky-egg', 'lucky-punch', 'metal-powder', 'scope-lens',
    'silver-powder', 'soft-sand', 'stick', 'thick-club', 'twisted-spoon',
}
GSC_EXTRA_ITEMS = [['berserk-gene', '', 'Berserk Gene'], ['pink-bow', '', 'Pink Bow'], ['polkadot-bow', '', 'Polkadot Bow']]


def cached(cache, filename, url):
    target = cache / filename
    if not target.exists():
        with urlopen(Request(url, headers={'User-Agent': 'RotoDex Discord catalog'}), timeout=25) as response:
            target.write_bytes(response.read())
    return target


def csv_rows(cache, table):
    with cached(cache, table + '.csv', CSV + table + '.csv').open(encoding='utf-8', newline='') as file:
        yield from csv.DictReader(file)


def english(cache, table, key, name='name'):
    return {row[key]: row[name] for row in csv_rows(cache, table)
            if row['local_language_id'] == '9' and row[name]}


def write_asset(filename, data):
    path = ROOT / 'public' / filename
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')


def listings(cache, category):
    path = cached(cache, category + '-list.json', f'{API}{category}/?limit=10000&offset=0')
    data = json.loads(path.read_text())
    if data['next']:
        raise ValueError(f'The {category} list needs pagination')
    kinds = []
    for row in data['results']:
        identifier = row['url'].rstrip('/').rsplit('/', 1)[1]
        kinds.append((row.get('name') or identifier, identifier))
    return kinds


def named_pokemon(cache):
    species = english(cache, 'pokemon_species_names', 'pokemon_species_id')
    forms = english(cache, 'pokemon_form_names', 'pokemon_form_id', 'pokemon_name')
    pokemon = {}
    for row in csv_rows(cache, 'pokemon_forms'):
        if row['is_default'] == '1' and row['id'] in forms:
            pokemon[row['pokemon_id']] = forms[row['id']]
    for row in csv_rows(cache, 'pokemon'):
        if row['is_default'] == '1':
            pokemon[row['id']] = species[row['species_id']]
        else:
            slug = row['identifier']
            pokemon.setdefault(row['id'], slug.replace('-', ' ').title())
    return species, forms, pokemon


def machine_names(cache, moves, groups):
    items = {row['id']: row['identifier'] for row in csv_rows(cache, 'items')}
    names = {}
    # PokéAPI identifies machines by their 1-based row number in this snapshot.
    for index, row in enumerate(csv_rows(cache, 'machines'), 1):
        group = groups[row['version_group_id']]
        game = group['identifier']
        code = items[row['item_id']].upper()
        if game in SPINOFF or (game, code) == ('firered-leafgreen', 'HM08'):
            names[str(index)] = None
            continue
        if game in ('scarlet-violet', 'the-indigo-disk', 'the-teal-mask', 'legends-za', 'mega-dimension'):
            number = int(code[2:])
            expansion = {'scarlet-violet': 'the-indigo-disk' if number >= 202 else 'the-teal-mask' if number >= 172 else '',
                         'legends-za': 'mega-dimension' if number >= 108 else ''}.get(game)
            if code.startswith('TM') and expansion:
                # The base CSV rows also list machines introduced by their DLC.
                names[str(index)] = None
                continue
            code = code[:2] + str(number).zfill(3)
        names[str(index)] = [code, moves[row['move_id']], game, int(row['move_id']), int(row['item_id'])]
    return names


def team_held_items(cache, item_rows):
    categories = {row['id']: row['identifier'] for row in csv_rows(cache, 'item_categories')}
    evolution_items = {row['held_item_id'] for row in csv_rows(cache, 'pokemon_evolution') if row['held_item_id']}
    eligible = HELD_ITEM_ADDITIONS | {
        row['identifier'] for row in csv_rows(cache, 'items')
        if categories[row['category_id']] in HELD_ITEM_CATEGORIES
        or (categories[row['category_id']] == 'evolution' and row['id'] in evolution_items)
    }
    eligible.update(crystal + '-z--held' for crystal in ULTRA_Z_CRYSTALS)
    eligible -= HELD_ITEM_EXCLUSIONS
    return list(dict.fromkeys(key for key, *_ in item_rows if key in eligible))


def team_games(cache, groups, held_items, legacy_items):
    registry = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', '''
        import {readFileSync} from 'node:fs';
        import {mapGameBundles} from './src/map-game-bundles.js';
        import {versionGroupVersions} from './src/game-versions.js';
        import {itemCatalog} from './src/item-catalog-data.js';
        const keys=JSON.parse(readFileSync(0,'utf8'));
        const items=Object.fromEntries(keys.map(key=>[key,Object.keys(JSON.parse(itemCatalog[key]?.[1]??'{}'))]));
        console.log(JSON.stringify({bundles:mapGameBundles,versions:versionGroupVersions,items}));
    '''], cwd=ROOT, input=json.dumps(held_items), text=True))
    item_keys = {row['id']: row['identifier'] for row in csv_rows(cache, 'items')}
    editions = {row['id']: row['identifier'] for row in csv_rows(cache, 'versions')}
    group_ids = {row['identifier']: group_id for group_id, row in groups.items()}
    wild = defaultdict(set)
    for row in csv_rows(cache, 'pokemon_items'):
        if int(row['rarity']) > 0:
            wild[editions[row['version_id']]].add(item_keys[row['item_id']])
    descriptions = defaultdict(set)
    category_ids = {row['id'] for row in csv_rows(cache, 'item_categories') if row['identifier'] == 'all-mail'}
    mail_ids = {row['id'] for row in csv_rows(cache, 'items') if row['category_id'] in category_ids}
    for row in csv_rows(cache, 'item_flavor_text'):
        group = row['version_group_id']
        # The original Hoenn and Kanto remake acquisition lists have gaps. Their bag
        # entries supply evidence for held items supported by those games via trade.
        if (row['item_id'] in mail_ids or groups.get(group, {}).get('generation_id') == '3') \
                and row['language_id'] == '9' and row['flavor_text'].strip(' -\n').lower() not in {'', 'n/a'}:
            descriptions[group].add(item_keys[row['item_id']])

    result = {}
    for bundle in registry['bundles']:
        key, bundle_id = bundle['key'], bundle['id']
        versions = set(bundle['versions'])
        release_groups = [group for group, editions in registry['versions'].items() if versions.intersection(editions)]
        generation = min(int(groups[group_ids[group]]['generation_id']) for group in release_groups if group in group_ids)
        can_hold = generation >= 2 and key not in {'lgpe', 'pla'}
        items = set()
        if can_hold:
            items.update(item for item, locations in registry['items'].items() if bundle_id in locations)
            for edition in versions:
                items.update(wild[edition])
            for group in release_groups:
                items.update(descriptions[group_ids.get(group)])
            if key == 'gsc':
                items.update(GSC_HELD_ITEMS)
                items.update(item[0] for item in legacy_items)
            if key in {'sm', 'usum'}:
                items.update(item for item in held_items if item.endswith('-z--held')
                             and (key == 'usum' or item.removesuffix('-z--held') not in ULTRA_Z_CRYSTALS))
            # Shell Bells are made at Shoal Cave in the original Hoenn releases.
            # https://bulbapedia.bulbagarden.net/wiki/Shell_Bell#Acquisition
            if key in {'rs', 'emerald'}:
                items.add('shell-bell')
            if generation >= 6:
                items.discard('exp-share')  # The later Exp. Share is a Key Item.
            if key != 'oras':
                items.difference_update({'red-orb', 'blue-orb'})
        result[bundle_id] = {
            'name': bundle['name'], 'groups': release_groups, 'generation': generation,
            'abilities': generation >= 3 and any(group not in ABILITY_INACTIVE for group in release_groups),
            'canHoldItems': can_hold, 'items': [item for item in [*held_items, *(row[0] for row in legacy_items)] if item in items],
        }
    return result


def search_catalog(cache, groups, species, forms, pokemon):
    categories = subprocess.check_output(['node', '--input-type=module', '-e',
        "import {categories} from './public/catalog.js'; console.log(JSON.stringify(categories));"], cwd=ROOT)
    categories = json.loads(categories)
    names = {
        'ability': english(cache, 'ability_names', 'ability_id'),
        'item': english(cache, 'item_names', 'item_id'),
        'move': english(cache, 'move_names', 'move_id'),
        'nature': english(cache, 'nature_names', 'nature_id'),
        'pokemon': pokemon, 'pokemon-species': species, 'pokemon-form': forms,
    }
    machines = machine_names(cache, names['move'], groups)
    chains, roots = defaultdict(list), {}
    for row in csv_rows(cache, 'pokemon_species'):
        chain, name = row['evolution_chain_id'], species[row['id']]
        if chain:
            chains[chain].append(name)
            if not row['evolves_from_species_id']:
                roots[chain] = name

    with ThreadPoolExecutor(max_workers=10) as pool:
        lists = dict(zip(categories, pool.map(lambda category: listings(cache, category), categories)))
    output = {}
    for category, records in lists.items():
        rows = []
        for key, identifier in records:
            if category == 'machine':
                descriptor = machines.get(identifier)
                if descriptor:
                    rows.append([identifier, '', descriptor])
                continue
            if category == 'evolution-chain' and identifier in roots:
                rows.append([identifier, '', roots[identifier] + ' Evolution Chain', ' '.join(chains[identifier])])
                continue
            display = names.get(category, {}).get(identifier)
            id_alias = identifier if key != identifier else ''
            rows.append([key, id_alias, display] if display else [key, id_alias])
        output[category] = rows
    print(f"Autocomplete covers {sum(map(len, output.values()))} entries across {len(categories)} upstream categories.")
    output['team-held-items'] = team_held_items(cache, output['item'])
    berries = json.loads((ROOT / 'public/discord-berries.json').read_text())
    legacy_items = GSC_EXTRA_ITEMS + [[key, '', row['name']] for key, row in berries.items() if 'gsc' in row['games']]
    output['team-legacy-items'] = legacy_items
    output['team-games'] = team_games(cache, groups, output['team-held-items'], legacy_items)
    write_asset('discord-catalog.json', output)


def ability_catalog(cache, groups, pokemon):
    native = defaultdict(dict)
    history = defaultdict(list)
    slots = defaultdict(set)
    for row in csv_rows(cache, 'pokemon_abilities'):
        native[row['pokemon_id']][row['slot']] = row['ability_id'], int(row['is_hidden'])
        slots[row['pokemon_id']].add(row['slot'])
    for row in csv_rows(cache, 'pokemon_abilities_past'):
        history[row['pokemon_id'], row['slot']].append(
            (int(row['generation_id']), row['ability_id'], int(row['is_hidden'])))
        slots[row['pokemon_id']].add(row['slot'])
    for entries in history.values():
        entries.sort()
    members = defaultdict(set)
    for row in csv_rows(cache, 'pokemon_moves'):
        group = groups[row['version_group_id']]
        if int(group['generation_id'])>=3 and group['identifier'] not in SPINOFF | ABILITY_INACTIVE:
            members[group['id']].add(row['pokemon_id'])
    holders = defaultdict(dict)
    seen_names = {}
    for group_id, ids in members.items():
        group = groups[group_id]
        name, generation = group['identifier'], int(group['generation_id'])
        for pokemon_id in sorted(ids, key=int):
            for slot in sorted(slots[pokemon_id]):
                current = native[pokemon_id].get(slot, ('', 0))
                past = next((row[1:] for row in history[pokemon_id, slot] if row[0] >= generation), current)
                ability, hidden = past
                if not ability:
                    continue
                holders[ability].setdefault(name, [[], []])[hidden].append(int(pokemon_id))
                seen_names[pokemon_id] = pokemon[pokemon_id]
    write_asset('discord-abilities.json', {'pokemon': seen_names, 'abilities': holders})
    print(f"Ability holders cover {len(holders)} abilities and {len(members)} version groups with active Abilities.")


def main(cache):
    cache.mkdir(parents=True, exist_ok=True)
    groups = {row['id']: row for row in csv_rows(cache, 'version_groups')}
    species, forms, pokemon = named_pokemon(cache)
    ability_catalog(cache, groups, pokemon)
    search_catalog(cache, groups, species, forms, pokemon)


if __name__ == '__main__':
    main(Path(sys.argv[1]))

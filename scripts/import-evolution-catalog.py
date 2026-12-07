"""Build the Discord evolution catalog from pinned PokéAPI tables and game guides."""
import csv
import json
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/'
SPRITE_TREES = {
    'home': 'd609294f35b037e289a98d2511d88dced28578dd',
    'official-artwork': 'b8351f2ecfc0986b072ef0175fbde18689685849',
}
FIELDS = {
    'minimum_level': 'min_level', 'gender_id': 'gender', 'minimum_happiness': 'min_happiness',
    'minimum_beauty': 'min_beauty', 'minimum_affection': 'min_affection',
    'relative_physical_stats': 'relative_physical_stats', 'minimum_move_count': 'min_move_count',
    'minimum_steps': 'min_steps', 'minimum_damage_taken': 'min_damage_taken',
}
REFERENCES = {
    'evolution_trigger_id': ('evolution_triggers', 'trigger'), 'trigger_item_id': ('items', 'item'),
    'location_id': ('locations', 'location'), 'held_item_id': ('items', 'held_item'),
    'known_move_id': ('moves', 'known_move'), 'used_move_id': ('moves', 'used_move'),
    'known_move_type_id': ('types', 'known_move_type'), 'party_type_id': ('types', 'party_type'),
    'party_species_id': ('pokemon_species', 'party_species'), 'trade_species_id': ('pokemon_species', 'trade_species'),
}
FLAGS = ['needs_overworld_rain', 'turn_upside_down', 'needs_multiplayer', 'near_special_rock']
BRANCH_ONLY_GROUPS = {'brilliant-diamond-shining-pearl', 'lets-go-pikachu-lets-go-eevee', 'legends-za'}
ALOLA = {'sm', 'usum'}
HISUI_ONLY = {'ursaluna'}
# Regional evolutions depend on where the move is performed. An imported regional form can still
# evolve by its usual method where both the starting and resulting form are supported.
ALOLAN_SPLITS = {'raichu-alola', 'exeggutor-alola', 'marowak-alola'}
MOSS_ICE = {
    'leafeon': 'the-heartwood',
    'glaceon': 'bonechill-wastes',
}
CREAM_CONDITIONS = (
    'Spin while Milcery holds a Sweet. The Sweet sets the decoration.',
    'Day · Clockwise under 5 s for Vanilla Cream, or over 5 s for Caramel Swirl. '
    'Counterclockwise under 5 s for Ruby Cream, or over 5 s for Ruby Swirl.',
    'Night · Clockwise under 5 s for Matcha Cream, or over 5 s for Lemon Cream. '
    'Counterclockwise under 5 s for Salted Cream, or over 5 s for Mint Cream.',
    'Evening · Spin either way for over 10 s for Rainbow Swirl.',
)


def cached(cache, filename, url):
    path = cache / filename
    if not path.exists():
        subprocess.run(['curl', '-fsSL', '--retry', '2', '-o', path, url], check=True)
    return path


def rows(cache, table):
    with cached(cache, table + '.csv', API + table + '.csv').open(encoding='utf-8', newline='') as file:
        yield from csv.DictReader(file)


def indexed(cache, table):
    return {row['id']: row for row in rows(cache, table)}


def english(cache, table, id_column, value):
    return {row[id_column]: row[value] for row in rows(cache, table)
            if row['local_language_id'] == '9' and row[value]}


def available_art(cache):
    result = {}
    for folder, sha in reversed(list(SPRITE_TREES.items())):
        url = 'https://api.github.com/repos/PokeAPI/sprites/git/trees/' + sha
        tree = json.loads(cached(cache, 'sprites-' + folder + '.json', url).read_text())['tree']
        for file in tree:
            if re.fullmatch(r'\d+\.png', file['path']):
                result[file['path'][:-4]] = folder
    return result


def rules_for(row, tables, natures):
    conditions = {field: tables[table][row[column]]['identifier'] for column, (table, field) in REFERENCES.items() if row[column]}
    conditions.update({field: int(row[column]) for column, field in FIELDS.items() if row[column]})
    conditions.update({field: True for field in FLAGS if row[field] == '1'})
    if row['time_of_day']:
        conditions['time_of_day'] = row['time_of_day']
    if row['percentage_chance']:
        conditions['condition_expression'] = {'percentage_chance': int(row['percentage_chance'])}
    if row['nature_bitmask']:
        bitmask = int(row['nature_bitmask'])
        conditions['allowed_natures'] = [name for bit, name in natures if bitmask & (1 << bit)]
    return conditions


def game_metadata(groups):
    registry = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
        import {mapGameBundles} from './src/map-game-bundles.js';
        import {versionGroupVersions} from './src/game-versions.js';
        console.log(JSON.stringify({bundles:mapGameBundles,versions:versionGroupVersions}));
    """], cwd=ROOT))
    for bundle in registry['bundles']:
        supported = [group for group in groups.values()
                     if set(registry['versions'].get(group['identifier'], ())).intersection(bundle['versions'])]
        yield bundle, sorted(supported, key=lambda row: int(row['order']))


def compatible_rule(bundle, versions, rule, target_key):
    group, (source, target, condition, region) = rule
    trigger = condition['trigger']
    if target_key in HISUI_ONLY and bundle != 'pla':
        return False
    if target_key == 'kleavor' and bundle not in {'pla', 'za'}:
        return False
    if group in BRANCH_ONLY_GROUPS and group not in versions:
        return False
    if region == '9' and bundle != 'pla' or region == '7' and bundle not in ALOLA:
        return False
    if trigger in {'strong-style-move', 'agile-style-move'} and bundle != 'pla':
        return False
    if trigger in {'tower-of-darkness', 'tower-of-waters', 'three-critical-hits'} and bundle != 'swsh':
        return False
    if group == 'legends-arceus' and bundle != 'pla':
        if bundle == 'za' and target_key == 'kleavor' or bundle == 'sv' and trigger == 'recoil-damage':
            return True
        return region == '' and trigger in {'use-item', 'level-up'} and condition.get('item') in {None, 'fire-stone', 'leaf-stone'}
    if bundle == 'pla' and condition.get('held_item'):
        return False
    if bundle == 'frlg' and condition.get('time_of_day'):
        return False
    if trigger == 'meltan-candies':
        return False
    if target_key == 'milotic' and bundle == 'bdsp' and trigger == 'trade':
        return False  # The upstream item ID here points to Meteorite. Prism Scale is absent in BDSP.
    if condition.get('location') and trigger == 'level-up' and bundle in {'hgss', 'pla', 'sv', 'za'}:
        return False
    return True


def adjust_rule(source, target, condition, bundle, generation):
    # See docs/evolution-coverage.md for the game guides behind these cases.
    detail = condition.copy()
    if 'min_happiness' in detail:
        detail['min_happiness'] = 220 if generation <= 7 else 160
    if target == 'shedinja':
        detail['note'] = 'Leave an empty party slot when Nincada evolves'
        if generation >= 4:
            detail['note'] += ' and keep a spare regular Poké Ball in the Bag'
    if source == 'rockruff-own-tempo':
        detail['note'] = 'Level up an Own Tempo Rockruff at Lv. 25+ at dusk'
    if target.startswith('lycanroc-') and bundle == 'sm':
        detail['editions'] = {'lycanroc-midday': ['sun'], 'lycanroc-midnight': ['moon']}.get(target, [])
    if target in ALOLAN_SPLITS:
        detail['region'] = 'alola'
    if target == 'runerigus' and bundle == 'za':
        detail['note'] = 'Take at least 49 HP of damage without fainting, then walk under the bridge between Wild Zones 11 and 17'
    if target == 'annihilape':
        detail['note'] = 'Use Rage Fist 20 times, then level up'
    if target == 'overqwil' and bundle == 'za':
        detail['note'] = 'Use Barb Barrage 20 times, then select Evolve'
    if target == 'gholdengo' and bundle == 'za':
        detail['note'] = 'Collect 999 Gimmighoul Coins, then select Evolve'
    if target == 'kleavor' and bundle == 'za':
        detail['note'] = 'Use a Black Augurite from Mega Dimension'
    if target in {'espeon', 'umbreon'} and bundle in {'swsh', 'sv', 'pla', 'za'}:
        detail['extra'] = 'Forget any Fairy-type moves first'
    if target == 'basculegion-male' or target == 'basculegion-female':
        detail['note'] = 'Take at least 294 total recoil damage without fainting'+(' and select Evolve' if bundle == 'pla' else ', then level up')
    return detail


def pick_rules(methods, bundle, groups, generation, forms, form_ids):
    versions = {group['identifier'] for group in groups}
    order = int(groups[-1]['order'])
    selected = []
    for (source, target), entries in methods.items():
        if source not in form_ids or target not in form_ids:
            continue
        source_key, target_key = forms[source][0], forms[target][0]
        if bundle['key'] == 'sm' and source_key == 'rockruff-own-tempo':
            continue
        if bundle['key'] == 'lgpe' and source_key in {'eevee-starter', 'pikachu-starter'}:
            continue
        candidates = [entry for entry in entries if (entry[0] <= order or generation == entry[1] == 1) and
                      compatible_rule(bundle['key'], versions, entry[2:], target_key)]
        if not candidates:
            continue
        # Alolan stone evolutions replace their original outcomes in Alola.
        if bundle['key'] in ALOLA and source_key in {'pikachu', 'exeggcute', 'cubone'} and target_key not in ALOLAN_SPLITS:
            if bundle['key'] == 'usum':
                latest = max(candidates, key=lambda entry: entry[0])
                result = adjust_rule(source_key, target_key, latest[3][2], bundle['key'], generation)
                result['location'] = 'ultra-space'
                selected.append((source, target, result))
            continue
        recent = max(entry[0] for entry in candidates)
        for entry in candidates:
            _, _, group, (_, _, condition, _) = entry
            permanent = target_key == 'milotic' and (condition.get('min_beauty') or condition.get('held_item') == 'prism-scale')
            linking_cord_trade = bundle['key'] == 'pla' and condition['trigger'] == 'trade' and target_key in {'alakazam', 'golem', 'golem-alola', 'gengar', 'machamp'}
            if group in versions or entry[0] == recent or permanent or linking_cord_trade:
                detail = adjust_rule(source_key, target_key, condition, bundle['key'], generation)
                if bundle['key'] == 'frlg' and forms[target][-1] > 151:
                    detail['extra'] = 'Requires the National Pokédex'
                selected.append((source, target, detail))
                if bundle['key'] == 'pla' and target_key in MOSS_ICE and detail.get('trigger') == 'use-item':
                    selected.append((source, target, {'trigger': 'level-up', 'location': MOSS_ICE[target_key],
                                                       'near_special_rock': True}))
    if bundle['key'] in {'swsh', 'sv'} and any(row[2]['trigger'] == 'spin' for row in selected):
        source, target, _ = next(row for row in selected if forms[row[1]][0] == 'alcremie')
        selected = [(source, target, {'trigger': 'spin', 'note': '\n'.join(CREAM_CONDITIONS)})]
    return selected


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    groups, species, pokemon = (indexed(cache, table) for table in ('version_groups', 'pokemon_species', 'pokemon'))
    tables = {table: species if table == 'pokemon_species' else indexed(cache, table) for table, _ in REFERENCES.values()}
    artwork = available_art(cache)
    species_names = english(cache, 'pokemon_species_names', 'pokemon_species_id', 'name')
    form_names = english(cache, 'pokemon_form_names', 'pokemon_form_id', 'pokemon_name')
    forms, defaults, aliases = {}, {}, {}
    for row in rows(cache, 'pokemon_forms'):
        form, pid = row['id'], row['pokemon_id']
        mon = pokemon[pid]
        sid, key = mon['species_id'], row['identifier']
        if row['is_battle_only'] == '1':
            continue
        title = form_names.get(form) or (species_names.get(sid) if mon['is_default'] == '1' else None)
        identity = mon['identifier'] if row['is_default'] == '1' else key
        forms[form] = [identity, title or key.replace('-', ' ').title(), int(pid), artwork.get(pid), int(sid)]
        if row['is_default'] == '1':
            aliases[mon['identifier']] = species[sid]['evolution_chain_id']
            if mon['is_default'] == '1':
                defaults[sid] = form
                aliases[species[sid]['identifier']] = species[sid]['evolution_chain_id']

    natures = [(int(row['id'])-1, row['identifier']) for row in rows(cache, 'natures')]
    entries = defaultdict(lambda: defaultdict(list))
    for row in rows(cache, 'pokemon_evolution'):
        sid, group = row['evolved_species_id'], groups[row['version_group_id']]
        parent = species[sid]['evolves_from_species_id']
        source = row['required_pokemon_form_id'] or defaults.get(parent)
        target = row['evolved_pokemon_form_id'] or defaults.get(sid)
        if source not in forms or target not in forms:
            continue
        rule = rules_for(row, tables, natures)
        entries[species[sid]['evolution_chain_id']][source, target].append(
            (int(group['order']), int(group['generation_id']), group['identifier'], (source, target, rule, row['region_id'])))
    game_types = json.loads((ROOT / 'public/discord-types.json').read_text())['games']
    chains = {row['evolution_chain_id']: [defaults[sid], {}, []] for sid, row in species.items()
              if sid in defaults and row['evolution_chain_id'] and not row['evolves_from_species_id']}
    for bundle, supported in game_metadata(groups):
        generation, supported_pokemon, _ = game_types[bundle['id']]
        pids = {row[0] for row in supported_pokemon}
        form_ids = {key for key, form in forms.items() if form[2] in pids}
        present = {species[str(forms[key][-1])]['evolution_chain_id'] for key in form_ids}
        for chain in present.intersection(chains):
            root, games, all_rules = chains[chain]
            index = []
            seen = set()
            for source, target, rule in pick_rules(entries[chain], bundle, supported, generation, forms, form_ids):
                # Cosmetic varieties of one species share a Pokédex sprite and one evolution row.
                identity = (forms[source][2], forms[target][2], json.dumps(rule, sort_keys=True))
                if identity in seen:
                    continue
                seen.add(identity)
                record = [source, target, rule]
                if record not in all_rules:
                    all_rules.append(record)
                index.append(all_rules.index(record))
            games[bundle['id']] = index
    included = {form for root, _, rules in chains.values() for form in [root, *(key for row in rules for key in row[:2])]}
    data = {'aliases': {key: chain for key, chain in aliases.items() if chain in chains},
            'pokemon': {key: forms[key] for key in sorted(included, key=int)}, 'chains': chains}
    (ROOT / 'public/discord-evolutions.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'{len(chains)} families and {sum(len(rules) for _, _, rules in chains.values())} evolution rules')


if __name__ == '__main__':
    build(Path(sys.argv[1]))

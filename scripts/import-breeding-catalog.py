"""Build game-compatible Egg Group rosters from PokéAPI's pinned tables."""
import csv
import json
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/'
# These families gained a second group in Generation VIII.
# https://bulbapedia.bulbagarden.net/wiki/List_of_Pokémon_by_breeding_attributes
GROUPS_ADDED_IN_VIII = {
    'ralts': 8, 'kirlia': 8, 'gardevoir': 8, 'gallade': 8,
    'trapinch': 14, 'vibrava': 14, 'flygon': 14,
    'hawlucha': 4, 'bergmite': 10, 'avalugg': 10, 'noibat': 14, 'noivern': 14,
}


def rows(cache, table):
    file = cache / (table + '.csv')
    if not file.exists():
        subprocess.run(['curl', '-fsSL', '--retry', '2', '-o', file, API + file.name], check=True)
    with file.open(encoding='utf-8', newline='') as source:
        yield from csv.DictReader(source)


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    names = {row['pokemon_species_id']: row['name'] for row in rows(cache, 'pokemon_species_names') if row['local_language_id'] == '9'}
    groups = defaultdict(list)
    for row in rows(cache, 'pokemon_egg_groups'):
        groups[row['species_id']].append(int(row['egg_group_id']))
    pokemon = {int(row['id']): int(row['species_id']) for row in rows(cache, 'pokemon')}
    species = {int(row['id']): [row['identifier'], names[row['id']], sorted(groups[row['id']]), int(row['gender_rate'])]
               for row in rows(cache, 'pokemon_species')}
    type_games = json.loads((ROOT / 'public/discord-types.json').read_text())['games']
    games = {}
    for bundle, (generation, roster, _) in type_games.items():
        if generation < 2 or bundle in {'bundle-lgpe', 'bundle-pla', 'bundle-za'}:
            continue
        games[bundle] = [generation, sorted({pokemon[mon] for mon, *_ in roster})]
    for _, _, egg_groups, _ in species.values():
        if len(egg_groups) not in {1, 2} or any(not 1 <= group <= 15 for group in egg_groups):
            raise ValueError('Missing or invalid Egg Group data')
    data = {'species': species, 'games': games, 'addedInVIII': GROUPS_ADDED_IN_VIII}
    (ROOT / 'public/discord-breeding.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'{len(species)} species with Egg Group records across {len(games)} breeding game bundles')


if __name__ == '__main__':
    build(Path(sys.argv[1]))

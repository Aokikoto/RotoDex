"""Save the public reference pages used to build the modern encounter archive."""
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from time import sleep
from urllib.error import URLError
from urllib.parse import unquote
from urllib.request import Request, urlopen

from lxml.html import parse

SEREBII = 'https://www.serebii.net'
POKEMON_CSV = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon.csv'
REGIONS = ('sinnoh', 'hisui', 'paldea', 'kitakami', 'terarium', 'lumiosecity')
HYPERSPACE = '/legendsz-a/hyperspacelumiose.shtml'
SUPPLEMENTARY = {
    'brilliantdiamondshiningpearl': ('gift', 'ingametrades', 'legendary', 'ramanaspark'),
    'legendsarceus': ('giftpokemon', 'legendary', 'massoutbreaks', 'massivemassoutbreaks', 'space-timedistortions'),
    'scarletviolet': ('exclusives', 'giftpokemon', 'ingametrades', 'leagueclubtrades', 'legendary',
                      'massoutbreaks', 'snacksworthlegendary', *(f'teraraidbattles/{rank}star' for rank in range(1, 7))),
    'legendsz-a': ('giftpokemon', 'ingametrades', 'legendary'),
}


def fetch(url, destination):
    if destination.is_file() and destination.stat().st_size:
        return destination
    request = Request(url, headers={'User-Agent': 'RotoDex encounter research'})
    for attempt in range(3):
        try:
            with urlopen(request, timeout=20) as response:
                destination.write_bytes(response.read())
            return destination
        except (URLError, TimeoutError) as exc:
            if attempt == 2 or getattr(exc, 'code', None) == 404:
                raise RuntimeError(f'Could not download {url}') from exc
            sleep(attempt + 1)


def area_catalog(cache):
    catalog = {}
    for region in REGIONS:
        directory = f'/pokearth/{region}/'
        index = parse(str(fetch(SEREBII + directory, cache / f'{region}.html')))
        for option in index.xpath('//option[@value]'):
            path = option.get('value')
            if re.fullmatch(re.escape(directory) + r'[^/]+\.shtml', path) and not path.endswith('/index.shtml'):
                catalog[path] = ' '.join(option.text_content().split())
    index = parse(str(fetch(SEREBII + HYPERSPACE, cache / 'hyperspace.html')))
    for link in index.xpath('//a[starts-with(@href,"/legendsz-a/hyperspacewildzone/")]'):
        catalog[link.get('href')] = ' '.join(link.text_content().split())
    return catalog


def main(cache):
    cache.mkdir(parents=True, exist_ok=True)
    catalog = area_catalog(cache)
    paths = [*catalog, *(f'/{game}/{page}.shtml' for game, pages in SUPPLEMENTARY.items() for page in pages)]
    with ThreadPoolExecutor(max_workers=5) as pool:
        downloads = {path: pool.submit(fetch, SEREBII + path,
                     cache / (unquote(path).strip('/').replace('/', '__') + '.html')) for path in paths}
        for result in downloads.values():
            result.result()
    fetch(POKEMON_CSV, cache / 'pokemon.csv')
    (cache / 'catalog.json').write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'Saved {len(paths)} source pages and the Pokémon naming table in {cache}')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Usage: python scripts/fetch-modern-encounters.py CACHE_DIRECTORY')
    main(Path(sys.argv[1]))

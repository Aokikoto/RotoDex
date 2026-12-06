"""Cache location and facility pages used by the trainer reference importer."""
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from time import sleep
from urllib.error import URLError
from urllib.parse import quote, unquote
from urllib.request import Request, urlopen

from lxml.html import parse

SEREBII = 'https://www.serebii.net'
BULBA = 'https://bulbapedia.bulbagarden.net/wiki/'
REGIONS = ('kanto','johto','hoenn','sinnoh','unova','kalos','alola','galar','hisui','paldea','kitakami','terarium','lumiosecity')
FACILITIES = (
    '/legendsarceus/ingobattles.shtml', '/legendsarceus/pathoftenacity.shtml', '/legendsarceus/pathofsolitude.shtml',
    '/scarletviolet/academyacetournament.shtml', '/swordshield/galarianstartournament.shtml',
    *(f'/brilliantdiamondshiningpearl/battletower/singles/palmer-{mode}.shtml' for mode in ('singles21','singles49','masters')),
    *(f'/legendsz-a/z-aroyale/rank{rank}.shtml' for rank in ('z','y','x','w','v','u','g','f','e','d','c','b','infinity')),
)
WIKI = {'za-missions.html':'Mission_(Legends:_Z-A)/Trainers','bulba-blueberry.html':'League_Club_Room/Trainers'}
BDSP_TOWER = '/brilliantdiamondshiningpearl/battletower/'
POOL_CATALOGS = {
    'bw':'/blackwhite/subway/', 'b2w2':'/black2white2/subway/',
    'sm':'/sunmoon/battletree/', 'usum':'/ultrasunultramoon/battle/',
    'swsh':'/swordshield/battletower/',
}
WIKI_POOL_CATALOGS = {
    'emerald-frontier':'List_of_Battle_Frontier_Trainers_in_Generation_III',
    'rs-tower':'List_of_Battle_Tower_Trainers_in_Pok%C3%A9mon_Ruby_and_Sapphire',
    'dp-tower':'List_of_Battle_Tower_Trainers_in_Pok%C3%A9mon_Diamond_and_Pearl',
    'gen4-frontier':'List_of_Battle_Frontier_Trainers_in_Generation_IV',
    'maison':'List_of_Battle_Maison_Trainers',
}
CRYSTAL_REVISION = '96e5274b540c3b7f82be6622c18b6c419ea81f72'
FACILITY_BOSS_PAGES = ('Battle_Subway','Battle_Maison','Battle_Tree','Battle_Tower_(Sinnoh)','Battle_Arcade','Battle_Castle','Trainer_Tower')


def save(url, destination):
    if destination.is_file() and destination.stat().st_size:
        return destination
    request = Request(url,headers={'User-Agent':'RotoDex trainer data verification'})
    for attempt in range(3):
        try:
            with urlopen(request,timeout=20) as response:
                destination.write_bytes(response.read())
            return destination
        except (URLError,TimeoutError) as exc:
            if attempt==2 or getattr(exc,'code',None)==404:
                raise RuntimeError(f'Could not download {url}') from exc
            sleep(attempt+1)


def fetch_paths(cache, paths):
    def retrieve(path):
        filename = unquote(path).strip('/').replace('/','__')+'.html'
        return save(SEREBII+quote(path,safe="/%'-_"),cache/filename)
    with ThreadPoolExecutor(max_workers=7) as pool:
        return dict(zip(paths,pool.map(retrieve,paths),strict=True))


def fetch_pools(cache):
    cache.mkdir(parents=True,exist_ok=True)
    catalogs = {}
    for family,directory in POOL_CATALOGS.items():
        document=parse(str(save(SEREBII+directory,cache/(family+'-index.html'))))
        pages = {
            option.get('value'):' '.join(option.text_content().split())
            for option in document.xpath('//option[@value]')
            if option.get('value').startswith(directory) and option.get('value').endswith('.shtml')
        }
        if not pages:
            raise RuntimeError(f'No trainer profiles in {directory}')
        catalogs[family]=pages
        fetch_paths(cache,list(pages))
        print(f'Saved {len(pages)} profiles from {directory}',flush=True)
    (cache/'pool-catalogs.json').write_text(json.dumps(catalogs,ensure_ascii=False,indent=2),encoding='utf-8')
    save('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon.csv',cache/'pokemon.csv')
    save(BULBA+'List_of_Battle_Tree_Trainers',cache/'tree-index.html')
    wiki_catalogs={}
    for family,page in WIKI_POOL_CATALOGS.items():
        index=parse(str(save(BULBA+page,cache/(family+'-wiki.html'))))
        prefix='/wiki/'+unquote(page)+'/'
        paths=sorted({url.split('#',1)[0] for url in index.xpath('//table[contains(@class,"sortable")]//a/@href')
                      if unquote(url).startswith(prefix)})
        if not paths:
            raise RuntimeError(f'No trainer assignments in {page}')
        wiki_catalogs[family]={'index':page,'paths':paths}
        def retrieve(path):
            title=path.removeprefix('/wiki/')
            file='wiki__'+unquote(title).replace('/','__')+'.html'
            return save(BULBA+title,cache/file)
        with ThreadPoolExecutor(max_workers=6) as pool:
            list(pool.map(retrieve,paths))
        print(f'Saved {len(paths)} class tables from {page}',flush=True)
    (cache/'pool-wiki-catalogs.json').write_text(json.dumps(wiki_catalogs,ensure_ascii=False,indent=2),encoding='utf-8')
    for page in FACILITY_BOSS_PAGES:
        save(BULBA+page,cache/f'wiki__{page}.html')
    for name in ('classes','parties'):
        source=f'https://raw.githubusercontent.com/pret/pokecrystal/{CRYSTAL_REVISION}/data/battle_tower/{name}.asm'
        save(source,cache/f'crystal-{name}.asm')
    save('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/moves.csv',cache/'moves.csv')


def main(cache):
    cache.mkdir(parents=True,exist_ok=True)
    catalog={}
    for region in REGIONS:
        directory = f'/pokearth/{region}/'
        document = parse(str(save(SEREBII+directory,cache/(region+'-index.html'))))
        for option in document.xpath('//option[@value]'):
            path = option.get('value')
            if path.startswith(directory) and path.endswith('.shtml') and not path.endswith('/index.shtml'):
                catalog[path] = ' '.join(option.text_content().split())
    area_files = fetch_paths(cache,list(catalog))
    previous_releases = {}
    for path, file in area_files.items():
        if not re.fullmatch(r'/pokearth/(johto|hoenn|sinnoh)/[^/]+\.shtml',path):
            continue
        document=parse(str(file))
        for link in document.xpath('//main//a[@href]/@href'):
            if re.fullmatch(r'/pokearth/(?:johto/2nd|hoenn/3rd|sinnoh/4th)/[^/]+\.shtml',link):
                previous_releases[link] = catalog[path]
    fetch_paths(cache,[*previous_releases,*FACILITIES])
    catalog.update(previous_releases)
    tower = parse(str(save(SEREBII+BDSP_TOWER,cache/'bdsp-battle-tower.html')))
    tower_paths = sorted({
        path for path in tower.xpath('//option/@value')
        if path.startswith(BDSP_TOWER) and path.endswith('.shtml')
    })
    fetch_paths(cache,tower_paths)
    (cache/'bdsp-battle-tower.json').write_text(json.dumps(tower_paths),encoding='utf-8')
    for filename,page in WIKI.items():
        save(BULBA+page,cache/filename)
    save('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon.csv',cache/'pokemon.csv')
    (cache/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding='utf-8')
    print(f'Saved {len(catalog)+len(set(FACILITIES)|set(tower_paths))+len(WIKI)} trainer reference pages in {cache}')


if __name__=='__main__':
    if len(sys.argv)==2:
        main(Path(sys.argv[1]))
    elif len(sys.argv)==3 and sys.argv[1]=='--pools':
        fetch_pools(Path(sys.argv[2]))
    else:
        sys.exit('Usage: python scripts/fetch-trainer-references.py [--pools] CACHE_DIRECTORY')

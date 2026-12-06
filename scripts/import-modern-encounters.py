"""Normalize Serebii encounter facts from a directory of saved source pages.

Prepare the cache with scripts/fetch-modern-encounters.py. See
docs/modern-encounter-sources.md for the sources and import procedure.
"""
import csv
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import unquote

from lxml.html import parse

cache = Path(sys.argv[1])
pokemon = {int(row['id']):row for row in csv.DictReader((cache/'pokemon.csv').open())}
ids = {row['identifier']:i for i,row in pokemon.items()}
for name in ('tornadus','thundurus','landorus','enamorus'):
    ids[name] = ids[name+'-incarnate']
areas = {}
sources = {}
outcomes = Counter()
games = 'brilliant-diamond shining-pearl legends-arceus scarlet violet the-teal-mask-scarlet the-teal-mask-violet the-indigo-disk-scarlet the-indigo-disk-violet legends-za mega-dimension'.split()
game_sets = {
    'sinnoh': games[:2], 'hisui': games[2:3], 'paldea':games[3:5],
    'kitakami':games[5:7], 'terarium':games[7:9], 'lumiosecity':games[9:10],
    'hyperspace':games[10:],
}
aliases = {
    'mt-coronet':'mount-coronet','mt-coronet-peak':'mount-coronet',
    'pokemon-mansion':'sinnoh-pokemon-mansion','distortion-world':'distortion-world',
    'pokemon-league':'sinnoh-pokemon-league','pokemon-league-paldea':'pokemon-league-paldea',
    'cafe-lysover':'cafe-lysover','academie-etoile':'academie-etoile',
}
second_versions = dict(zip(games[3:9:2],games[4:9:2]))
first_versions = {value:key for key,value in second_versions.items()}
hisui_regions = ['Obsidian Fieldlands','Crimson Mirelands','Cobalt Coastlands','Coronet Highlands','Alabaster Icelands']


def text(element):
    return ' '.join(element.text_content().split())


def slug(value):
    value = unicodedata.normalize('NFKD', value).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',re.sub(r"['’]",'',value)).strip('-')


def rows(table):
    return table.xpath('./tr|./tbody/tr')


def cells(row):
    return row.xpath('./td|./th')


def top_tables(doc):
    return doc.xpath('//main//table[not(ancestor::table)]')


def read(path):
    return parse(str(cache/(unquote(path).strip('/').replace('/','__')+'.html')))


def area_key(name, region):
    key = slug(name)
    if region == 'sinnoh' and (key.startswith('route-') or key in ('victory-road','pokemon-league','pokemon-mansion')):
        key = 'sinnoh-'+key
    if '-province-' in key or (region in ('paldea','terarium') and key in ('pokemon-league','pokemon-league-paldea')):
        key = 'paldea-'+key.removesuffix('-paldea')
    if region == 'lumiosecity' and key == 'sewers':
        key = 'lumiose-sewers'
    return aliases.get(key,key)+'-area'


def add(path, region, place, mon, method, versions=None, level=(None,None), rate=None, conditions=()):
    if mon not in pokemon:
        outcomes['unresolved Pokemon ids'] += 1
        return
    key = area_key(place,region)
    source = sources.setdefault(path,len(sources))
    area = areas.setdefault(key, [place, set()])
    versions = game_sets[region] if versions is None else versions
    mask = sum(1<<games.index(v) for v in versions)
    record = (mon,mask,method,*level,rate,tuple(c for c in conditions if c),source)
    area[1].add(record)


def form_id(number, suffix, game):
    base = pokemon.get(number, {}).get('identifier','')
    family = re.sub(r'-(normal|standard|altered|incarnate|red-striped|amped|male|two-segment|family-of-four)$','',base)
    specific = {
        (26,'a'):'raichu-alola',(128,'p'):'tauros-paldea-combat-breed',
        (128,'pb'):'tauros-paldea-blaze-breed',(128,'pa'):'tauros-paldea-aqua-breed',
        (479,'h'):'rotom-heat',(479,'w'):'rotom-wash',(479,'f'):'rotom-frost',
        (479,'s'):'rotom-fan',(479,'c'):'rotom-mow',(550,'w'):'basculin-white-striped',
        (550,'b'):'basculin-blue-striped',(849,'l'):'toxtricity-low-key',
        (422,'e'):'shellos-east',(423,'e'):'gastrodon-east',(670,'e'):'floette-eternal',
        (1017,'w'):'ogerpon-wellspring-mask',(1017,'h'):'ogerpon-hearthflame-mask',
        (1017,'c'):'ogerpon-cornerstone-mask',(964,'h'):'palafin-hero',
    }
    if not suffix:
        return number
    identifier = specific.get((number,suffix))
    if identifier:
        return ids.get(identifier,number)
    suffixes={'a':'alola','g':'galar','h':'hisui','p':'paldea','f':'female'}
    if suffix in suffixes:
        return ids.get(family+'-'+suffixes[suffix],number)
    return number


def sprite(element, game=''):
    for img in element.xpath('.//img[@src]'):
        src=img.get('src')
        if not re.search(r'/(?:pokemon/(?:small/|new/small/|icons/)?|pokedex-sv/icon/|icon/)',src):
            continue
        m=re.search(r'/(\d{1,4})(?:-([a-z0-9-]+))?\.(?:png|gif|jpg)$',src,re.I)
        if m:
            return form_id(int(m[1]),m[2],game)
    return None


def level(value):
    m=re.search(r'(?<![\d.])(\d{1,3})(?:\s*[–-]\s*(\d{1,3}))?\s*(?:\+)?\s*$',value)
    if not m: return None,None
    lo,hi=int(m[1]),int(m[2] or m[1])
    return (lo,hi) if 1<=lo<=hi<=100 else (None,None)


def pct(value):
    m=re.fullmatch(r'(\d+(?:\.\d+)?)%',value)
    return float(m[1]) if m and float(m[1])<=100 else None


def columns(table, region):
    rr = rows(table)
    for index,row in enumerate(rr):
        columns = cells(row)
        mons = [sprite(cell,region) for cell in columns]
        if not any(mons) or not columns or any(cell.xpath('./table') for cell in columns):
            continue
        block = []
        for next_row in rr[index+1:index+8]:
            values = cells(next_row)
            if len(values)!=len(mons) or any(sprite(cell,region) for cell in values):
                break
            block.append(values)
        for pos,mon in enumerate(mons):
            if mon:
                yield row,mon,[fields[pos] for fields in block]


bd_methods={
    'random-encounter':'walk','encounters':'walk','surfing':'surf',
    'fishing-old-rod':'old-rod','fishing-good-rod':'good-rod','fishing-super-rod':'super-rod',
    'pokeradar':'poke-radar','swarm':'swarm','honey-tree':'honey-tree',
    'honey-tree-rare':'honey-tree','honey-tree-very-rare':'honey-tree',
    'underground-encounters':'underground','interactable':'static','interactable-pokemon':'static',
    'roaming-pokemon':'roaming','gift-pokemon':'gift',
}


def preceding_section(table):
    sections = table.xpath('preceding::h2[ancestor::main][1]')
    return text(sections[0]) if sections else ''


def bdsp(doc,path,place):
    method = None
    conditions = ()
    for table in top_tables(doc):
        if table.get('class') not in ('extradextable','dextable'):continue
        title = ''
        versions={}
        for row in rows(table):
            fields=cells(row)
            if len(fields)!=1: continue
            cell=fields[0]
            title=text(cell)
            if title in ('Pokémon Brilliant Diamond','Pokémon Shining Pearl'):
                editions=games[:1] if title.endswith('Diamond') else games[1:2]
                versions[row]=editions
                continue
            kind=slug(title)
            match=re.match(r'random-encounter-(morning|day|night)$',kind)
            if kind in bd_methods or match:
                method='walk' if match else bd_methods[kind]
                conditions=(('time-'+match[1],) if match else
                            (kind,) if kind.startswith('honey-tree-') else ())
            elif method=='underground' and kind in ('beginning','rare-spawn','strength-obtained','defog-obtained','icicle-badge-obtained','waterfall-obtained','national-pokedex'):
                conditions=(kind,)
        if not method: continue
        # A version label may be inherited by the second half of the same game table.
        editions=next(iter(versions.values()),None)
        if editions is None: continue
        section=preceding_section(table)
        location=place
        if place=='Grand Underground' and (section.endswith(' Cave') or section.endswith(' Cavern')):
            location=section
        subarea=(slug(section),) if section and slug(section)!=slug(location) and len(section)<=70 and section not in ('Main Area','Pokémon','Wild Pokémon') else ()
        for _row,mon,fields in columns(table,'sinnoh'):
            levels = next((level(text(f)) for f in fields if f.get('class')=='level' and level(text(f))[0] is not None),(None,None))
            rate = next((pct(text(f)) for f in fields if f.get('class')=='rate' and pct(text(f)) is not None),None)
            if rate is None and levels[0] is None and method not in ('gift','static','roaming'):continue
            caps=(*conditions,*subarea)
            if method=='gift' and place=='Lake Verity' and mon in (387,390,393): method_for_mon='starter'
            else: method_for_mon=method
            add(path,'sinnoh',location,mon,method_for_mon,editions,levels,rate,caps)


hisui_methods = {
    'Standard Spawn':'overworld','Alpha Spawn':'alpha','Standard Spawn - In Air':'flying',
    'Shaking Tree':'shaking-tree','Shaking Ore Deposits':'shaking-ore',
    'Space-time Distortion':'space-time-distortion','Swimming':'overworld-water','Flying':'flying',
    'Mass Outbreak':'mass-outbreak','Unown Spawn':'static','Event Spawn':'static',
    'Interactable Pokémon':'static',
}


def hisui(doc,path,place):
    method=None
    for table in top_tables(doc):
        if table.get('class') not in ('extradextable','dextable'):continue
        rr=rows(table)
        if not rr:continue
        head=text(rr[0])
        if head in hisui_methods:method=hisui_methods[head]
        if not method:continue
        if not any(r.xpath('./td[@class="name"]') for r in rr):continue
        conditions=[]
        m=re.search(r'^(Morning|Day|Evening|Night|All Day) - (.+)$',head)
        if m:
            if m[1]!='All Day':conditions.append('hisui-time-'+m[1].lower())
            if m[2]!='All Weather':conditions.append('weather-'+slug(m[2]))
        for _row,mon,fields in columns(table,'hisui'):
            span=next((level(text(f)) for f in fields if f.get('class')=='level'),(None,None))
            if span[0] is None and method not in ('static','space-time-distortion'):continue
            add(path,'hisui',place,mon,method,level=span,conditions=conditions)


def additional_hisui(doc,path,method):
    for table in doc.xpath('//table[@class="trainer" and not(ancestor::table)]'):
        rr=rows(table)
        if not rr or text(rr[0]) not in hisui_regions:continue
        place=text(rr[0])
        for cell in table.xpath('.//img[@src]'):
            parent=cell.getparent()
            if (mon:=sprite(parent,'hisui')):add(path,'hisui',place,mon,method)


sv_layers = {
    'layPokeball':('overworld',None),'layScarlet':('overworld',0),'layViolet':('overworld',1),
    'laySymbol':('static',None),'layTera':('wild-tera',None),'layStellar':('wild-tera',None),
    'layChest':('static',None),'layMeloetta':('static',None),'layOgerpon':('static',None),
    'layOkidogi':('static',None),'layMunkidori':('static',None),'layFezandipiti':('static',None),
    'laytinglu':('static',None),'laywochien':('static',None),'laychienpao':('static',None),'laychiyu':('static',None),
}


def paldea(doc,path,region,place):
    raw=Path(doc.docinfo.URL).read_bytes().decode('utf-8','replace')
    layers=defaultdict(set)
    for table_id,layer in re.findall(r'tableID:\s*(\d+),\s*layer:\s*(\w+)',raw):
        if layer in sv_layers:layers[int(table_id)].add(layer)
    marker_sets={int(num):{int(i) for i in re.findall(r'\d+',values)}
                 for num,values in re.findall(r'(\d+):\s*\{\s*tableIDs:\s*\[([^\]]*)\]',raw)}
    for anchor in doc.xpath('//*[@id="pokefilter"]//a[starts-with(@href,"#id=")]'):
        if not (mon:=sprite(anchor,region)): continue
        table_ids=marker_sets.get(int(anchor.get('href').split('=')[1]),set())
        for layer in set().union(*(layers[tid] for tid in table_ids)):
            method,edition=sv_layers[layer]
            versions=None if edition is None else [game_sets[region][edition]]
            add(path,region,place,mon,method,versions)
    for table in top_tables(doc):
        rr=rows(table)
        if not rr:continue
        header=text(rr[0])
        if header not in ('Fixed Spawns','Wild Tera Type Battles','Stellar Tera Type Battles'):continue
        method='static' if header=='Fixed Spawns' else 'wild-tera'
        for _row,mon,fields in columns(table,region):
            span=next((level(text(f)) for f in fields if re.match(r'^Level',text(f)) and level(text(f))[0]),(None,None))
            # Retain edition eligibility from the matching map layers. Unknown fixed
            # exclusivity is left to the source record instead of assuming both.
            existing=[record for record in areas.get(area_key(place,region),('',set()))[1]
                      if record[0]==mon and record[2]==method]
            for mask in {record[1] for record in existing}:
                versions=[v for i,v in enumerate(games) if mask&(1<<i)]
                if span[0]:add(path,region,place,mon,method,versions,span)


def za(doc,path,place,hyperspace=False):
    region='hyperspace' if hyperspace or place.startswith('Hyperspace ') else 'lumiosecity'
    tables=doc.xpath('//main//table[@class="extradextable"]')
    for table in tables:
        if not any(r.xpath('./td[@class="name"]') for r in rows(table)):continue
        rank=preceding_section(table) if hyperspace else ''
        for _row,mon,fields in columns(table,region):
            span=next((level(text(f)) for f in fields if re.search(r'^(?:Base )?Level\s*\d',text(f))),(None,None))
            if span[0] is None:continue
            conditions=(slug(rank),) if hyperspace and re.fullmatch(r'[1-5] Star',rank) else ()
            add(path,region,place,mon,'hyperspace-wild-zone' if hyperspace else 'overworld',level=span,conditions=conditions)
            alpha=next((level(text(f)) for f in fields if 'Alpha Chance' in text(f)),(None,None))
            if alpha[0] is not None:
                add(path,region,place,mon,'alpha',level=alpha,conditions=conditions)


def raids(doc,path,rank):
    for table in top_tables(doc):
        if table.get('class')!='trainer' or not rows(table):continue
        heading=text(rows(table)[0])
        region=next((r for r in ('paldea','kitakami','terarium') if r in heading.lower()),None)
        if not region:continue
        for _row,mon,fields in columns(table,region):
            editions=next((text(f).removeprefix('Game?').strip() for f in fields if text(f).startswith('Game?')),None)
            if editions not in ('Both','Scarlet','Violet'):continue
            versions=None if editions=='Both' else [game_sets[region][int(editions=='Violet')]]
            levels=next((level(text(f)) for f in fields if re.match(r'^Level',text(f)) and level(text(f))[0]),(None,None))
            add(path,region,region.title()+' Tera Raid Battles',mon,'tera-raid',versions,levels,conditions=(str(rank)+'-star',))

def sv_outbreaks(path):
    exclusives = {}
    for table in top_tables(read('/scarletviolet/exclusives.shtml')):
        heading = table.getprevious()
        if heading is None or not text(heading).startswith('Exclusive to Pokémon '): continue
        edition = int(text(heading).endswith('Violet'))
        for row in rows(table):
            if (mon := sprite(row)):
                exclusives[mon] = edition
    for table in read(path).xpath('//main//table'):
        entries = rows(table)
        if len(entries) < 3 or text(entries[1]) != 'Picture Name Type Biome': continue
        region = text(entries[0]).lower()
        if region not in ('paldea','kitakami','terarium'): continue
        for row in entries[2:]:
            fields = cells(row)
            if len(fields) != 4: continue
            biomes = [slug(value) for value in fields[-1].itertext() if value.strip()]
            for icon in fields[0].xpath('.//td[@class="pkmn"]'):
                if not (mon := sprite(icon)): continue
                versions = [game_sets[region][exclusives[mon]]] if mon in exclusives else None
                conditions = ('biome-'+'-or-'.join(biomes),) if biomes else ()
                add(path,region,region.title()+' Mass Outbreaks',mon,'mass-outbreak',versions,conditions=conditions)


catalog = json.loads((cache/'catalog.json').read_text())
for path,name in catalog.items():
    if not path.startswith(('/pokearth/','/legendsz-a/hyperspacewildzone/')):continue
    if path.endswith('/index.shtml'):continue
    doc=read(path)
    if path.startswith('/legendsz-a/'):
        za(doc,path,'Hyperspace Lumiose · '+name.removesuffix(' Wild Zones'),hyperspace=True)
    else:
        region=path.split('/')[2]
        if region=='sinnoh':bdsp(doc,path,name)
        elif region=='hisui':hisui(doc,path,name)
        elif region in ('paldea','kitakami','terarium'):paldea(doc,path,region,name)
        elif region=='lumiosecity':za(doc,path,name)
    outcomes[region if path.startswith('/pokearth/') else 'hyperspace']+=1

for slug_path,method in [('massoutbreaks','mass-outbreak'),('massivemassoutbreaks','massive-mass-outbreak'),('space-timedistortions','space-time-distortion')]:
    path='/legendsarceus/'+slug_path+'.shtml'
    additional_hisui(read(path),path,method)
for rank in range(1,7):
    path=f'/scarletviolet/teraraidbattles/{rank}star.shtml'
    raids(read(path),path,rank)
sv_outbreaks('/scarletviolet/massoutbreaks.shtml')

# Starter and in-game gift records whose source is a story or gift table.
# Verify locations with the cited pages. The records represent in-game acquisition.
def gifts(path,region,place,numbers,levels,method='gift',conditions=(),versions=None):
    for mon,lvl in zip(numbers,levels):
        add(path,region,place,mon,method,versions,(lvl,lvl),100,conditions)

gifts('/scarletviolet/giftpokemon.shtml','paldea','Cabo Poco',(906,909,912),(5,5,5),'starter')
gifts('/scarletviolet/giftpokemon.shtml','paldea','Academy Art Room',(ids['meowth-galar'],),(5,),conditions=('complete-salvatores-friendship',))
gifts('/scarletviolet/giftpokemon.shtml','kitakami','Mossui Town',(387,390,393),(1,1,1),'gift-egg',('jacqs-egg',))
gifts('/scarletviolet/giftpokemon.shtml','kitakami','Mossui Town',(ids['growlithe-hisui'],),(15,),conditions=('complete-perrins-photo-request',))
gifts('/scarletviolet/giftpokemon.shtml','kitakami','Kitakami Ogre Oustin’',(446,),(1,),conditions=('clear-hard-difficulty',))
gifts('/legendsarceus/giftpokemon.shtml','hisui','Galaxy Hall',(722,155,501),(5,5,5),'starter')
gifts('/brilliantdiamondshiningpearl/gift.shtml','sinnoh','Lake Verity',(387,390,393),(5,5,5),'starter')
gifts('/brilliantdiamondshiningpearl/gift.shtml','sinnoh','Floaroma Town',(151,),(1,),conditions=('lets-go-save-data',))
gifts('/brilliantdiamondshiningpearl/gift.shtml','sinnoh','Floaroma Town',(385,),(5,),conditions=('sword-or-shield-save-data',))
gifts('/brilliantdiamondshiningpearl/gift.shtml','sinnoh','Hearthome City',(440,),(1,),'gift-egg')
gifts('/brilliantdiamondshiningpearl/gift.shtml','sinnoh','Iron Island',(447,),(1,),'gift-egg')
gifts('/brilliantdiamondshiningpearl/gift.shtml','sinnoh','Hearthome City',(133,),(5,),conditions=('national-pokedex',))
gifts('/legendsz-a/giftpokemon.shtml','lumiosecity','Lumiose City',(152,498,158),(5,5,5),'starter')
gifts('/legendsz-a/giftpokemon.shtml','lumiosecity','Lumiose City',(359,),(30,),conditions=('complete-main-mission-9',))
gifts('/legendsz-a/giftpokemon.shtml','lumiosecity','Académie Étoile',(650,),(14,))
gifts('/legendsz-a/giftpokemon.shtml','lumiosecity','Magenta Sector 2',(653,),(14,))
gifts('/legendsz-a/giftpokemon.shtml','lumiosecity','North Boulevard',(656,),(14,))
gifts('/legendsz-a/giftpokemon.shtml','lumiosecity','Lumiose Museum',(665,),(9,))
gifts('/legendsz-a/giftpokemon.shtml','lumiosecity','Pokémon Research Lab',(1,4,7,696,698,142),(5,5,5,20,20,20))
gifts('/legendsz-a/giftpokemon.shtml','lumiosecity','Wild Zone 11',(618,),(38,))
gifts('/legendsz-a/giftpokemon.shtml','hyperspace','Hotel Z',(448,),(50,))
gifts('/legendsz-a/giftpokemon.shtml','hyperspace','Lumiose City',(ids['floette-eternal'],),(72,))
gifts('/legendsz-a/giftpokemon.shtml','hyperspace','Rouge Sector 1',(999,),(5,))
gifts('/legendsz-a/giftpokemon.shtml','hyperspace','Hyperspace Lumiose',(809,),(80,))
gifts('/legendsz-a/giftpokemon.shtml','hyperspace','Quasartico Inc.',(801,),(80,))

def special_records(path,region,records,condition=()):
    for name,place,lvl,*options in records:
        method,extra,versions=options or ('static',(),None)
        add(path,region,place,ids[name],method,versions,(lvl,lvl),100 if method=='gift' else None,(*condition,*extra))

def trades(path,region,records):
    for name,place,lvl,requirement in records:
        add(path,region,place,ids[name],'in-game-trade',level=(lvl,lvl),rate=100,conditions=(requirement,))

trades('/brilliantdiamondshiningpearl/ingametrades.shtml','sinnoh',[
    ('abra','Oreburgh City',9,'trade-machop'),('chatot','Eterna City',15,'trade-buizel'),
    ('haunter','Snowpoint City',33,'trade-medicham'),('magikarp','Route 226',45,'trade-finneon'),
])
trades('/scarletviolet/ingametrades.shtml','paldea',[
    ('snom','Cortondo',10,'trade-flabebe'),('wooper','Cascarrafa',18,'trade-paldean-wooper'),
    ('gengar','Levincia',25,'trade-pincurchin-for-haunter-which-evolves'),
])
trades('/legendsz-a/ingametrades.shtml','lumiosecity',[
    ('heracross','Rouge Street',12,'trade-pikachu'),('riolu','Académie Étoile',25,'trade-abra'),
    ('slowpoke-galar','South Boulevard',30,'trade-slowpoke'),
    ('raichu-alola','Quasartico Inc.',64,'trade-raichu'),
])
trades('/legendsz-a/ingametrades.shtml','hyperspace',[
    ('porygon2','Bleu Sector 6',50,'trade-porygon-for-porygon-which-evolves'),
])
path = '/scarletviolet/leagueclubtrades.shtml'
for table in top_tables(read(path)):
    if table.get('class') != 'dextable': continue
    details = text(table)
    mon = sprite(table)
    if mon is None and re.match(r'^Blitzle\b',details): mon = ids['blitzle']
    info = re.search(r'Level (\d+) OT:(.+?) ID:',details)
    if mon and info:
        lvl = int(info[1])
        add(path,'terarium','Blueberry Academy League Club Room',mon,'in-game-trade',
            level=(lvl,lvl),rate=100,conditions=('trade-with-'+slug(info[2]),))

special_records('/scarletviolet/legendary.shtml','paldea',[
    ('koraidon','Poco Path',68,'gift',('finish-the-way-home',),games[3:4]),
    ('miraidon','Poco Path',68,'gift',('finish-the-way-home',),games[4:5]),
    ('koraidon','Area Zero',72,'static',('after-the-main-story',),games[3:4]),
    ('miraidon','Area Zero',72,'static',('after-the-main-story',),games[4:5]),
    ('ting-lu','Socarrat Trail',60,'static',('remove-all-eight-green-stakes',),None),
    ('chien-pao','West Province Area One',60,'static',('remove-all-eight-yellow-stakes',),None),
    ('chi-yu','North Province Area Two',60,'static',('remove-all-eight-blue-stakes',),None),
])
special_records('https://bulbapedia.bulbagarden.net/wiki/Grasswither_Shrine','paldea',[
    ('wo-chien','South Province Area One',60,'static',('remove-all-eight-purple-stakes',),None),
])
add('https://bulbapedia.bulbagarden.net/wiki/Artazon','paldea','Artazon',25,'overworld')
special_records('/scarletviolet/legendary.shtml','kitakami',[
    ('ogerpon','Dreaded Den',20,'static',('before-the-way-home',),None),
    ('ogerpon','Dreaded Den',70,'static',('after-the-way-home',),None),
    ('okidogi','Paradise Barrens',70),('munkidori','Wistful Fields',70),('fezandipiti','Oni Mountain',70),
])
special_records('/scarletviolet/legendary.shtml','terarium',[
    ('terapagos','Area Zero Underdepths',85),('meloetta-aria','Coastal Biome',70),
    ('pecharunt','Loyalty Plaza',88,'static',('mochi-mayhem-epilogue',),None),
])

def encounter_cards(path,region,choose_place,choose_record):
    for card in read(path).xpath('//main//table[@class="eventpoke"]'):
        details=text(card)
        mon=re.match(r'^(.+?)\s+(?:[♂♀/]+\s+)?Level\s+(\d+)',details)
        if not mon:continue
        name=slug(mon[1]);place=choose_place(card,details)
        record=choose_record(name,place)
        if place and record and name in ids:
            method,conditions,versions=record
            lvl=int(mon[2]);add(path,region,place,ids[name],method,versions,(lvl,lvl),conditions=conditions)

def met_place(_card,details):
    match=re.search(r'Date of Receiving\s+(.+?)\s*\.+\s*(?:Apparently had an encounter|Met at Lv\.)',details)
    return match[1].strip() if match else ''

def snacksworth_place(card,details):
    return met_place(card,details).replace('East Province Area 3','East Province Area Three')

encounter_cards('/scarletviolet/snacksworthlegendary.shtml','terarium',snacksworth_place,
                lambda name,place:('static',('snacksworth-treat',),None))

special_records('/legendsarceus/legendary.shtml','hisui',[
    ('dialga','Temple of Sinnoh',65),('palkia','Temple of Sinnoh',65),('manaphy','Seabreak Hollow',50),('phione','Seabreak Hollow',34),
    ('uxie','Lake Acuity',70),('mesprit','Lake Verity',70),('azelf','Lake Valor',70),('heatran','Firespit Island',70),
    ('regigigas','Snowpoint Temple',70),('cresselia','Moonbreak Arena',70),('giratina-altered','Turnback Cave',70),
    ('tornadus','Bonechill Wastes',70,'static',('snowstorm',),None),
    ('thundurus','Cobalt Coastlands',70,'static',('rainstorm',),None),
    ('landorus','Ramanas Island',70),('enamorus-incarnate','Scarlet Bog',70),
    ('darkrai','Clamberclaw Cliffs',70,'static',('brilliant-diamond-or-shining-pearl-save-data',),None),
    ('shaymin-land','Floaro Gardens',70,'static',('sword-or-shield-save-data',),None),('arceus','Hall of Origin',75),
])

special_records('/brilliantdiamondshiningpearl/legendary.shtml','sinnoh',[
    ('dialga','Spear Pillar',47,'static',(),games[:1]),('palkia','Spear Pillar',47,'static',(),games[1:2]),
    ('uxie','Lake Acuity',50),('mesprit','Sinnoh',50,'roaming',('released-at-lake-verity',),None),('azelf','Lake Valor',50),
    ('heatran','Stark Mountain',70),('regigigas','Snowpoint Temple',70),('giratina-altered','Turnback Cave',70),
    ('cresselia','Sinnoh',50,'roaming',('released-at-fullmoon-island',),None),
    ('shaymin-land','Flower Paradise',30,'static',('oaks-letter-required',),None),
    ('darkrai','Newmoon Island',50,'static',('member-card-required',),None),
    ('arceus','Hall of Origin',80,'static',('completed-legends-arceus-save-data',),None),
])
ramanas_versions={
    'raikou':games[:1],'entei':games[:1],'suicune':games[:1],'ho-oh':games[:1],
    'articuno':games[1:2],'zapdos':games[1:2],'moltres':games[1:2],'lugia':games[1:2],
}
special_records('/brilliantdiamondshiningpearl/ramanaspark.shtml','sinnoh',[
    (name,'Ramanas Park',70,'static',('corresponding-slate-required',),ramanas_versions.get(name))
    for name in (*ramanas_versions,'regirock','regice','registeel','latias','latios','kyogre','groudon','rayquaza','mewtwo')
])
special_records('/legendsz-a/legendary.shtml','lumiosecity',[
    ('xerneas','Wild Zone 11',75),('yveltal','Rouge Sector 2',75),('zygarde-50','Wild Zone 20',84),
    ('diancie','Magenta Sector 8',70,'static',('diancite-mystery-gift-required',),None),
    ('mewtwo','Lysandre Labs',70,'static',('mewtwonite-mystery-gift-required',),None),
])
special_records('/legendsz-a/legendary.shtml','hyperspace',[
    ('heatran','Hyperspace Infernal Arena',80),('darkrai','Hyperspace Newmoon Nightmare',85),
    ('groudon','Hyperspace Desolate Land',80),('kyogre','Hyperspace Primordial Sea',80),('rayquaza','Hyperspace Sky Pillar',85),
    ('meltan','Rouge Sector 1',70),('hoopa','Hyperspace Lumiose',80),('volcanion','Pokémon Research Lab',80),
    ('genesect','Hyperspace Lumiose',60),('marshadow','Rouge Sector 1',80),('zeraora','Hyperspace Lumiose',85),
])

# Prefer fixed-spawn levels where verified. Remove an unlevelled row only
# when measured rows cover every edition documented for that same method.
for label,records in areas.values():
    with_levels=defaultdict(int)
    for mon,mask,method,lo,hi,rate,conditions,source in records:
        if lo is not None:with_levels[(mon,method,conditions)] |= mask
    records.difference_update(r for r in list(records)
                              if r[3] is None and r[4] is None and
                              r[1]&with_levels[(r[0],r[2],r[6])]==r[1])

by_pokemon=defaultdict(set)
archive={}
mons={}
counts={game:[0,set(),set()] for game in games}
for i,(key,(name,records)) in enumerate(sorted(areas.items())):
    final=sorted(records,key=lambda r:(r[0],r[1],r[2],r[3] or 0,r[4] or 0,r[5] or 0,r[6],r[7]))
    area_mask=0
    for mon,mask,*facts in final:
        area_mask |= mask
        mons[mon]=[pokemon[mon]['identifier'],int(pokemon[mon]['species_id'])]
        species_id=mons[mon][1]
        mons.setdefault(species_id,[pokemon[species_id]['identifier'],species_id])
        by_pokemon[mon].add(i)
        by_pokemon[species_id].add(i)
        for j,game in enumerate(games):
            if mask&(1<<j):
                counts[game][0]+=1
                counts[game][1].add(mons[mon][1])
                counts[game][2].add(key)
    archive[key]=[name,area_mask,final]
pack={'games':games,'sources':list(sources),'pokemon':mons,
      'byPokemon':{k:sorted(v) for k,v in sorted(by_pokemon.items())}}
def compact(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':'))
with Path('src/modern-encounter-data.js').open('w') as output:
    output.write('// Generated by scripts/import-modern-encounters.py from the documented source tables.\n')
    output.write('export const catalog='+compact(pack)+';\n')
    output.write('export const encounterAreas={\n')
    for k,v in archive.items():output.write(' '+compact(k)+':'+compact(v)+',\n')
    output.write('};\n')
print('Source pages attempted',dict(outcomes))
for game,(records,species,places) in counts.items():
    print(game,records,'records',len(species),'species',len(places),'areas')

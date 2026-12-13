"""Normalize the documented sets and opponent assignments for battle facilities."""
import hashlib
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import unquote

from lxml.html import parse
from trainer_wiki_facilities import boss_sources, roster_sources, trainer_tower_sources
from trainer_crystal_tower import crystal_profiles

SEREBII = 'https://www.serebii.net'
FACILITIES = {
    'bw':('Battle Subway',('black','white')),
    'b2w2':('Battle Subway',('black-2','white-2')),
    'sm':('Battle Tree',('sun','moon')),
    'usum':('Battle Tree',('ultra-sun','ultra-moon')),
    'swsh':('Battle Tower',('sword','shield')),
}
TYPE_NAMES = set('normal fire water electric grass ice fighting poison ground flying psychic bug rock ghost dragon dark steel fairy'.split())
FORM_NAMES = {10008:'Heat Rotom',10009:'Wash Rotom',10010:'Frost Rotom',10011:'Fan Rotom',10012:'Mow Rotom',
              10177:'Galarian Darmanitan'}
EV_STATS = ('HP', 'Atk', 'Def', 'Sp. Atk', 'Sp. Def', 'Spe')
EV_INDEX = {name.lower().replace('.','').replace(' ',''):index for index,name in enumerate(EV_STATS)}
EV_INDEX.update({'spd':5,'satk':3,'sdef':4})


def text(element):
    return ' '.join(element.text_content().split())


def rows(table):
    return table.xpath('./tr|./tbody/tr')


def cells(row):
    return row.xpath('./td|./th')


def first_text(element, xpath):
    return next((value for node in element.xpath(xpath) if (value:=text(node))), '')


def effort_values(value):
    values = [0]*len(EV_STATS)
    found = False
    for name, amount in re.findall(r'(HP|Atk|Def|S\.?\s*Atk|S\.?\s*Def|Spd|Spe|Sp\.?\s*Atk|Sp\.?\s*Def)\s*:\s*(\d+)', value, re.I):
        index = EV_INDEX.get(name.lower().replace('.','').replace(' ',''))
        if index is not None:
            values[index] = int(amount)
            found = True
    return values if found else None


def document_sets(table, mon_id, field, issues):
    for card in table.xpath('./tr/td/table | ./tbody/tr/td/table'):
        image = next(iter(card.xpath('./tr[1]//img/@src | ./tbody/tr[1]//img/@src')), '')
        sprite = re.search(r'/(\d{1,4})(?:-?([a-z][a-z0-9-]*))?\.(?:png|gif|jpg)',image,re.I)
        name = first_text(card,'.//a[contains(@href,"/pokedex-")]')
        moves = [value for a in card.xpath('.//a[contains(@href,"/attackdex")]') if (value:=field(text(a)))]
        if not name or not moves:
            issues['unreadable Pokémon set'] += 1
            continue
        dex_id = mon_id(int(sprite[1]),sprite[2],name) if sprite else mon_id(0,None,name)
        if not dex_id:
            issues['unmapped Pokémon sprite'] += 1
            continue
        name = FORM_NAMES.get(dex_id,name)
        types = [type_name for path in card.xpath('.//img[contains(@src,"/type/")]/@src')
                 if (type_name:=path.rsplit('/',1)[-1].split('.')[0]) in TYPE_NAMES]
        ability = field(first_text(card,'.//a[contains(@href,"/abilitydex/")]'))
        held = first_text(card,'.//a[contains(@href,"/itemdex/")]')
        if not held:
            held = first_text(card,'.//td[@class="bor"][starts-with(normalize-space(.),"Hold Item")]').partition(':')[2]
        nature = first_text(card,'.//td[@class="bor"][starts-with(normalize-space(.),"Nature")]').partition(':')[2]
        evs = effort_values(first_text(card,'.//td[@class="bor"][starts-with(normalize-space(.),"Effort Values")]'))
        yield [name,dex_id,ability,field(held),types,moves,field(nature),evs]


def trainer_title(title, path, family, trainer, slug):
    title = re.sub(r'\s*\([^)]*\)\s*$', '', title).strip()
    if family=='swsh' and re.match(r'^Leon .+Tier$',title):
        return 'Leon','Champion',title.removeprefix('Leon ').replace('Poke Ball','Poké Ball')
    if title.startswith('Captain '):
        return title.removeprefix('Captain '),'Trial Captain',''
    if title.startswith('Battle Legend '):
        return title.removeprefix('Battle Legend '),'Battle Legend',''
    if title=='Team Rainbow Rocket Grunt':
        return title,'',''
    name, role = trainer(title,'','','')
    filename = slug(unquote(path.rsplit('/',1)[-1]).removesuffix('.shtml'))
    if not role and slug(name)!=filename and ' ' in name and slug(name.split()[-1])==filename:
        role,name = name.rsplit(' ',1)
    return name,role,''


def tree_exclusives(cache, slug):
    document = parse(str(cache/'tree-index.html'))
    versions = {'Sun and Ultra Sun':('sun','ultra-sun'), 'Moon and Ultra Moon':('moon','ultra-moon'),
                'Ultra Sun and Ultra Moon':('ultra-sun','ultra-moon')}
    exclusives = {}
    heading = ''
    for element in document.xpath('//div[contains(@class,"mw-parser-output")]/*'):
        if element.tag=='h3':
            heading = slug(text(element))
        if element.get('class')!='partycontainer' or not heading:
            continue
        caption=first_text(element,'.//div[@class="partytop"]')
        for label,games in versions.items():
            if f'Battle Tree {label} Reward:' in caption:
                exclusives[heading] = games
    return exclusives


def profiles(cache, family, path, title, exclusives, ordinary, trainer, slug, mon_id, field, issues):
    file=cache/(unquote(path).strip('/').replace('/','__')+'.html')
    doc=parse(str(file))
    tables=doc.xpath('//main/table[@class="trainer"]')
    venue, games=FACILITIES[family]
    if not tables:
        issues['missing trainer table'] += 1
        return
    if family in ('bw','b2w2'):
        shown_title=first_text(tables[0],'.//font[@size="2"]') or title
    else:
        shown_title=text(tables[0])
    name,role,rank=trainer_title(shown_title or title,path,family,trainer,slug)
    name_key=slug(name)
    if family=='usum' and name_key=='lillie':
        issues['partner-only roster'] += 1
        return
    source=SEREBII+path
    sets_by_course=defaultdict(list)
    for table in tables:
        course=first_text(table,'./tr/td/i | ./tbody/tr/td/i') if family in ('bw','b2w2') else ''
        sets_by_course[course or rank].extend(document_sets(table,mon_id,field,issues))
    for course, sets in sets_by_course.items():
        if not sets:
            continue
        extra=''
        if family=='sm' and name_key=='anabel':
            extra='After reaching the Guzzlord chapter of the Looker episode'
        if family=='usum' and name_key in ('sophocles','giovanni','team-rainbow-rocket-grunt'):
            stage={'sophocles':'Boss before Episode RR','giovanni':'Boss during and after Episode RR',
                   'team-rainbow-rocket-grunt':'Festival Plaza takeover in the Episode RR prologue'}
            yield games,name,role,'Battle Agency',stage[name_key],None,sets,source,''
            continue
        valid=tuple(game for game in games if game in exclusives.get(name_key,games)) if family in ('sm','usum') else games
        if valid:
            yield valid,name,role,venue,course,50,sets,source,extra
        if family=='usum' and name_key in ordinary:
            yield games,name,role,'Battle Agency','Level scales with the current grade',None,sets,source,''


def ordinary_tree_names(cache, slug):
    document = parse(str(cache/'tree-index.html'))
    names = set()
    for table in document.xpath('//div[contains(@class,"mw-parser-output")]/table[contains(@class,"sortable")]'):
        for row in rows(table):
            parts=cells(row)
            if len(parts)>=3 and text(parts[0]).isdigit():
                names.add(slug(text(parts[2])))
    return names


def write_pools(cache, trainer, slug, mon_id, field):
    ordinary=ordinary_tree_names(cache,slug)
    catalogs=json.loads((cache/'pool-catalogs.json').read_text())
    exclusives=tree_exclusives(cache,slug)
    issues, counts=Counter(),Counter()
    sets_by_value, rosters_by_value, rows_out={},{},[]

    def add(family,games,name,role,venue,course,level,sets,source,extra,fixed=False):
        indices=dict.fromkeys(sets_by_value.setdefault(compact(value),len(sets_by_value)) for value in sets)
        roster=rosters_by_value.setdefault(compact(list(indices)),len(rosters_by_value))
        path=source.removeprefix(SEREBII)
        identity_parts=[games,path,venue,course]
        if fixed or family in ('crystal','bosses'):
            identity_parts.append(name)
        identity=hashlib.sha256(compact(identity_parts).encode()).hexdigest()[:16]
        row=[identity,games,name,role,venue,course,level,roster,source,extra]
        rows_out.append(row+[True] if fixed else row)
        counts[(family,venue)]+=1

    for family, paths in catalogs.items():
        for path, title in paths.items():
            for profile in profiles(
                cache,family,path,title,exclusives,ordinary,trainer,slug,mon_id,field,issues
            ):
                add(family,*profile)
    for profile in roster_sources(cache,mon_id,field,issues):
        add(*profile)
    for profile in boss_sources(cache,mon_id,field):
        add('bosses',*profile)
    for profile in trainer_tower_sources(cache,trainer,mon_id,field):
        add('trainer-tower',*profile)
    if (cache/'crystal-classes.asm').is_file():
        for profile in crystal_profiles(cache):
            add('crystal',*profile)
    with Path('src/trainer-facility-data.js').open('w',encoding='utf-8') as output:
        output.write('// Generated from the documented facility catalogs. See docs/trainer-coverage.md.\n')
        output.write('export const facilitySetData=[\n'+',\n'.join(map(compact,sets_by_value))+'\n];\n')
        output.write('export const facilityRosters=[\n'+',\n'.join(rosters_by_value)+'\n];\n')
        output.write('export const facilityOpponents=[\n'+',\n'.join(map(compact,rows_out))+'\n];\n')
    print('Opponent entries by release family and venue',dict(counts))
    print(len(rows_out),'opponent entries;',len(sets_by_value),'distinct sets;',dict(issues))


def compact(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':'))

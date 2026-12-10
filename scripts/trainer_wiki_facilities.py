"""Read opponent assignments and sets from Bulbapedia's facility indexes."""
import json
import re
from urllib.parse import unquote

from lxml.html import parse

WIKI = 'https://bulbapedia.bulbagarden.net'
CONFIG = {
    'emerald-frontier':(('emerald',),'Battle Frontier',None),
    'rs-tower':(('ruby','sapphire'),'Battle Tower',None),
    'dp-tower':(('diamond','pearl'),'Battle Tower',50),
    'gen4-frontier':(('platinum','heartgold','soulsilver'),'Battle Frontier',50),
    'maison':(('x','y','omega-ruby','alpha-sapphire'),'Battle Maison',50),
}


def text(element):
    return ' '.join(element.text_content().split())


def direct_rows(table):
    return table.xpath('./tr | ./tbody/tr')


def cells(row):
    return row.xpath('./td | ./th')


def wiki_body(document):
    return document.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," mw-parser-output ")]')[0]


def plain_anchor(value):
    return unquote(value).replace(' ','_')


def sets_from_table(table, mon_id, field, edition=None):
    for row in direct_rows(table):
        parts = cells(row)
        if len(parts)<15 or not text(parts[0]).isdigit():
            continue
        markers = parts[2].xpath('.//sup[contains(@class,"noexcerpt")]')
        if edition and markers and edition not in {text(marker) for marker in markers}:
            continue
        name = text(parts[2]).removesuffix(text(markers[0])).strip() if markers else text(parts[2])
        base = int(text(parts[0]))
        dex_id = mon_id(base,None,name)
        if not name or not dex_id:
            continue
        moves = [move for part in parts[4:8] if (move:=field(text(part)))]
        if not moves:
            continue
        evs = [int(value) if (value:=text(part)).isdigit() else 0 for part in parts[9:15]]
        yield [name,dex_id,None,field(text(parts[3])),[],moves,field(text(parts[8])),evs]


def assignments(cache, path, mon_id, field):
    file = cache/('wiki__'+unquote(path).removeprefix('/wiki/').replace('/','__')+'.html')
    state = {}
    if not file.is_file():
        return state
    document = parse(str(file))
    aliases = set()
    for element in wiki_body(document):
        if element.tag in ('h3','h4'):
            # Ruby/Sapphire attach individual mode anchors immediately before the heading.
            if element.getprevious() is None or element.getprevious().tag!='p':
                aliases.clear()
            aliases.update(plain_anchor(value) for value in element.xpath('.//span/@id'))
        elif element.tag=='p':
            aliases.update(plain_anchor(value) for value in element.xpath('.//span/@id'))
        elif element.tag=='table' and 'sortable' in element.get('class',''):
            sets = list(sets_from_table(element,mon_id,field))
            if sets:
                for alias in aliases:
                    state[alias] = sets
                aliases.clear()
    return state


def streak_notes(family, ranges, marks):
    regular, finale = [], []
    for label, marker in zip(ranges,marks,strict=True):
        if text(marker) not in ('✔','✓','✓︎'):
            continue
        style = marker.get('style','').lower()
        selected = finale if any(color in style for color in ('#e7c46e','#df6f7c')) else regular
        selected.append(label.replace('-','–'))
    regular_note = 'Battle numbers '+', '.join(regular) if regular else ''
    final_note = ('Battle Tower round finales ' if family=='emerald-frontier' else 'Round finales ')+', '.join(finale) if finale else ''
    return ' · '.join(note for note in (regular_note,final_note) if note)


def linked_profiles(family, names, role, run, venue, games, level, notes):
    if family=='maison':
        only_same = len(names)==1 or names[0] is names[-1]
        candidates = [(games,names[0])] if only_same else list(zip((games[:2],games[2:]),names))
        for editions,cell in candidates:
            for link in cell.xpath('./a[@href]'):
                yield editions,text(link),role,venue,run,level,link.get('href'),notes
        return
    name = text(names[0])
    modes = names[1] if family=='rs-tower' else names[0]
    for link in modes.xpath('./a[@href]'):
        href = link.get('href')
        if family=='rs-tower':
            match = re.search(r'(50|100)$',href)
            if not match:
                continue
            level = int(match[1])
            run = 'Level '+str(level)+' mode'
        yield games,name,role,venue,run,level,href,notes


def roster_sources(cache, mon_id, field, issues):
    path = cache/'pool-wiki-catalogs.json'
    if not path.is_file():
        return
    catalogs = json.loads(path.read_text(encoding='utf-8'))
    for family, entry in catalogs.items():
        games,venue,level = CONFIG[family]
        document = parse(str(cache/(family+'-wiki.html')))
        lookup = {path:assignments(cache,path,mon_id,field) for path in entry['paths']}
        tables = wiki_body(document).xpath('./table[contains(@class,"sortable")]')
        for table_index,table in enumerate(tables):
            _, ranges, *data = direct_rows(table)
            slots = [text(cell) for cell in cells(ranges) if re.fullmatch(r'\d+(?:-\d+|\+)',text(cell))]
            run = ('Normal Course','Super Course')[table_index] if family=='maison' else ''
            for row in data:
                parts = cells(row)
                if len(parts)<=len(slots) or not text(parts[0]).isdigit():
                    continue
                role = text(parts[1])
                detail = parts[2:-len(slots)]
                notes = streak_notes(family,slots,parts[-len(slots):])
                if family=='rs-tower' and len(detail)==3:
                    notes += ' · IVs '+text(detail[2])+' across all stats'
                if family=='gen4-frontier':
                    notes += ' · Battle Tower, Battle Castle and Battle Arcade'
                if family=='emerald-frontier':
                    notes += ' · Level 50 and Open Level'
                for editions,name,role,place,course,mon_level,href,condition in linked_profiles(
                    family, detail, role, run, venue, games, level, notes.strip(' · ')
                ):
                    profile, _, anchor = href.partition('#')
                    sets = lookup.get(profile,{}).get(plain_anchor(anchor))
                    if not sets:
                        issues[f'{family}: unmatched roster assignment'] += 1
                        continue
                    yield family,editions,name,role,place,course,mon_level,sets,WIKI+href,condition


def boss_sources(cache, mon_id, field):
    labels = {
        'Battle_Subway':('Battle Subway',('black','white','black-2','white-2'),'Subway Boss'),
        'Battle_Maison':('Battle Maison',('x','y','omega-ruby','alpha-sapphire'),'Battle Chatelaine'),
        'Battle_Tree':('Battle Tree',('sun','moon','ultra-sun','ultra-moon'),'Battle Legend'),
        'Battle_Tower_(Sinnoh)':('Battle Tower',('diamond','pearl','platinum','heartgold','soulsilver'),'Tower Tycoon'),
        'Battle_Arcade':('Battle Arcade',('platinum','heartgold','soulsilver'),'Arcade Star'),
        'Battle_Castle':('Battle Castle',('platinum','heartgold','soulsilver'),'Castle Valet'),
    }
    for page,(venue,games,role) in labels.items():
        file=cache/f'wiki__{page}.html'
        if not file.is_file():
            continue
        headings={}
        for element in wiki_body(parse(str(file))):
            if element.tag in ('h3','h4','h5'):
                anchor=element.xpath('.//span[@class="mw-headline"]/@id')
                headings[element.tag]=(text(element),anchor[0] if anchor else '')
            if element.get('class')!='partycontainer':
                continue
            name=' & '.join(text(node) for node in element.xpath('.//div[@class="partyname"]'))
            roles=element.xpath('.//div[@class="partyclass"]')
            if not name or not any(text(node)==role for node in roles):
                continue
            table=element.xpath('.//table[contains(@class,"sortable")]')
            if len(table)!=1:
                continue
            title,anchor=headings.get('h5' if page=='Battle_Tower_(Sinnoh)' else 'h4',('',''))
            if not title:
                continue
            reward=element.xpath('.//div[contains(@class,"partyreward")]')
            value=re.search(r'(\d+)\s*BP',text(reward[0])) if reward else None
            reward_note=(value[1]+' BP for winning') if value else ''
            link=WIKI+'/wiki/'+page+('#'+anchor if anchor else '')
            if page=='Battle_Tree':
                for editions, marker in [(games[:2],'SM'),(games[2:],'USUM')]:
                    pool=list(sets_from_table(table[0],mon_id,field,marker))
                    if pool:
                        yield editions,name,role,venue,title,50,pool,link,reward_note,False
                continue
            if page=='Battle_Tower_(Sinnoh)':
                edition=element.xpath('.//div[@class="partygame"]')
                releases=games[:2] if edition and text(edition[0])=='Diamond and Pearl' else games[2:]
            else:
                releases=games
            party=list(sets_from_table(table[0],mon_id,field))
            fixed=page!='Battle_Castle'
            if party and (not fixed or len(party)<=6):
                yield releases,name,role,venue,title,50,party,link,reward_note,fixed


def trainer_tower_sources(cache, trainer, mon_id, field):
    file=cache/'wiki__Trainer_Tower.html'
    if not file.is_file():
        return
    edition_section=''
    mode=''
    for element in wiki_body(parse(str(file))):
        if element.tag=='h2':
            edition_section=text(element)
            mode='Japanese default' if edition_section=='Japanese versions (Default)' else ''
        japanese=edition_section=='Japanese versions (Default)'
        if edition_section!='International versions' and not japanese:
            continue
        if element.tag=='h3':
            mode=text(element)
        if element.tag!='table' or (not japanese and not mode.endswith(' Mode')):
            continue
        source=WIKI+'/wiki/Trainer_Tower#'+(edition_section if japanese else mode).replace(' ','_')
        floor=''
        teams=[]
        for row in direct_rows(element):
            parts=cells(row)
            if not parts:
                continue
            if parts[0].tag=='th':
                if re.fullmatch(r'\d+F',text(parts[0])):
                    floor=text(parts[0])
                continue
            if len(parts)==2:
                names=parts[0].xpath('.//td/b[1]')
                if not names:
                    continue
                romanized=names[0].getparent().xpath('./small/i[1]') if japanese else []
                if romanized:
                    role,name=text(names[0]),text(romanized[0]).replace(' and ',' & ')
                else:
                    name,role=trainer(text(names[0]),'kanto','','Trainer Tower')
                teams.append((floor,name,role,[]))
            if not teams:
                continue
            slot=parts[-1]
            names=slot.xpath('.//a[contains(@title,"(Pokémon)")]')
            name=next((text(link) for link in names if text(link)),'')
            images=slot.xpath('.//img/@src')
            symbol=re.search(r'/(\d{3,4})[^/]*\.(?:png|gif)',images[0],re.I) if images else None
            if not name:
                continue
            dex_id=mon_id(int(symbol[1]),None,name) if symbol else mon_id(0,None,name)
            items=slot.xpath('.//small//a[@title and not(contains(@href,"/wiki/File:"))]')
            held=field(text(items[-1])) if items else None
            teams[-1][3].append([name,dex_id,None,held,[],[],None,None])
        for floor,name,role,party in teams:
            if floor and party and len(party)<=6 and all(mon[1] for mon in party):
                region='Japanese default course' if japanese else 'International course'
                yield (('firered','leafgreen'),name,role,'Trainer Tower',mode+' · '+floor,None,party,source,
                       region+' · Opponent levels match your highest-level Pokémon',True)

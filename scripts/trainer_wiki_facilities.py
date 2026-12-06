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


def sets_from_table(table, mon_id, field):
    for row in direct_rows(table):
        parts = cells(row)
        if len(parts)<15 or not text(parts[0]).isdigit():
            continue
        name = text(parts[2])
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

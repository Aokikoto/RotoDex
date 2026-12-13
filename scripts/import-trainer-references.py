"""Import documented battle facts from cached Pokéarth and Bulbapedia pages."""
import csv
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

from lxml.html import parse
from trainer_sevii import SEVII_LOCATIONS

ROOT = Path(sys.argv[-1])
SEREBII = 'https://www.serebii.net'
BULBA = 'https://bulbapedia.bulbagarden.net/wiki/'
SEVII_POKEARTH_PAGES = {title.replace('_','').lower()+'.shtml' for title in SEVII_LOCATIONS}
VERSIONS = {
    'Red, Blue & Green': 'red blue red-japan green-japan blue-japan', 'Yellow': 'yellow',
    'Gold & Silver': 'gold silver', 'Crystal': 'crystal',
    'Ruby & Sapphire': 'ruby sapphire', 'Emerald': 'emerald',
    'FireRed & LeafGreen': 'firered leafgreen', 'Diamond/Pearl': 'diamond pearl',
    'Platinum': 'platinum', 'HeartGold & SoulSilver': 'heartgold soulsilver',
    'Black & White': 'black white', 'Black 2 & White 2': 'black-2 white-2',
    'X & Y': 'x y', 'Omega Ruby & Alpha Sapphire': 'omega-ruby alpha-sapphire',
    'Sun / Moon': 'sun moon', 'Ultra Sun / Ultra Moon': 'ultra-sun ultra-moon',
    "Let's Go, Pikachu! & Eevee!": 'lets-go-pikachu lets-go-eevee',
    'Sword / Shield': 'sword shield', 'Brilliant Diamond/Shining Pearl': 'brilliant-diamond shining-pearl',
    'Legends: Arceus': 'legends-arceus', 'Scarlet / Violet': 'scarlet violet',
    'Legends: Z-A': 'legends-za', 'Mega Dimension': 'mega-dimension',
}
EDITION_NOTES = {
    'Sword Only': 'sword', 'Shield Only': 'shield', 'Scarlet Only': 'scarlet', 'Violet Only': 'violet',
    'Ruby': 'omega-ruby', 'Sapphire': 'alpha-sapphire', 'Red': 'red', 'Blue': 'blue',
    "Let's Go, Pikachu!": 'lets-go-pikachu', "Let's Go, Eevee!": 'lets-go-eevee',
    'Omega Ruby Only':'omega-ruby','Alpha Sapphire Only':'alpha-sapphire',
}
AREA_DEFAULTS = {
    '1st':'Red, Blue & Green','2nd':'Gold & Silver','3rd':'FireRed & LeafGreen','4th':'HeartGold & SoulSilver',
    'kanto':"Let's Go, Pikachu! & Eevee!",'johto':'HeartGold & SoulSilver',
    'hoenn':'Omega Ruby & Alpha Sapphire','sinnoh':'Brilliant Diamond/Shining Pearl',
    'unova':'Black & White','kalos':'X & Y','alola':'Sun / Moon',
    'galar':'Sword / Shield','hisui':'Legends: Arceus','paldea':'Scarlet / Violet',
    'kitakami':'Scarlet / Violet','terarium':'Scarlet / Violet','lumiosecity':'Legends: Z-A',
}
ISLE = {
    "Brawlers' Cave", 'Challenge Beach', 'Challenge Road', 'Courageous Cavern', 'Fields of Honor',
    'Forest of Focus', 'Honeycalm Island', 'Honeycalm Sea', 'Insular Sea', 'Loop Lagoon', 'Master Dojo',
    'Potbottom Desert', 'Soothing Wetlands', 'Stepping-Stone Sea', 'Tower of Darkness', 'Tower of Waters',
    'Training Lowlands', 'Warm-Up Tunnel', 'Workout Sea', 'Isle of Armor',
}
CROWN = {
    'Ballimere Lake', 'Crown Shrine', 'Freezington', 'Frigid Sea', 'Frostpoint Field',
    'Giant’s Bed', "Giant's Bed", "Giant's Foot", 'Lakeside Cave', 'Old Cemetery',
    'Path to the Peak', 'Roaring-Sea Caves', 'Slippery Slope', 'Snowslide Slope',
    'Three-Point Pass', 'Tunnel to the Top', 'Max Lair', 'Crown Tundra',
}
ROLES = '''Ace Trainer|Aether Branch Chief|Aether Foundation Employee|Aether President|Aether Scientist|Alola Champion|Artist|Backers|Backpacker|Baker|Beauty|Biker|Black Belt|Boarder|Breeder|Bug Catcher|Bug Maniac|Burglar|Cabbie|Café Master|Camper|Champion|Chef|Challenger|Channeler|Clerk|Coach Trainer|Collector|Cook|Cowgirl|Crush Girl|Cyclist|Dancer|Daring Couple|Depot Agent|Detective|Director|Doctor|Dragon Tamer|Driver|Elder|Elite Four|Engineer|Expert|Fairy Tale Girl|Family|Farmer|Fashionista|Festival Boy|Festival Girl|Firebreather|Fisherman|Fisher|Fisherwoman|Fraternity|Furisode Girl|Game Freak|Gardener|Gentleman|Glitterati|Golfer|Grade-Schooler|Grass Trainer|Guitarist|Gym Challenger|Gym Leader|Hiker|Hunter|Hex Maniac|Idol|Interviewer|Island Kahuna|Janitor|Juggler|Jogger|Kindler|Lady|Lass|Linebacker|Magician|Master Trainer|Magma Admin|Aqua Admin|Magma Leader|Aqua Leader|Masked Woman|Master Dojo Student|Marco Cosmos's|Macro Cosmos's|Mechanic|Medium|Model|Mountaineer|Musician|Ninja Boy|Nurse|Office Worker|Officer|Painter|Parasol Lady|Picnicker|Pilot|Player|Poké Fan|Poké Kid|Poké Maniac|Pokéfan|Pokémon Breeder|Pokémon Collector|Pokémon Ranger|Pokémon Trainer|Pokémon Professor|Pokémon League Staff|Police Officer|Postman|Preschooler|Psychic|Punk Couple|Punk Girl|Punk Guy|Rancher|Reporter|Researcher|Rider|Rising Star|Roller Skater|Roughneck|Ruin Maniac|Sage|Sailor|School Kid|Schoolboy|Schoolgirl|Schoolkid|Scientist|Senior and Junior|Sightseer|Skier|Sky Trainer|Socialite|Sr. and Jr.|Street Thug|Student|Super Nerd|Swimmer|Tamer|Team MZ|Team Flare Nouveau|Team Flare Admin|Team Flare Grunt|Team Galactic Admin|Team Galactic Grunt|Team Magma Admin|Team Aqua Admin|Team Plasma Grunt|Team Rocket Admin|Team Rocket Grunt|Team Skull Admin|Team Skull Grunt|Team Star Boss|Team Star Grunt|Team Yell Grunt|Team Flare|Team Galactic|Team Plasma|Team Rainbow Rocket|Team Rocket|Team Skull|Team Yell|Tourist|Trial Captain|Triathlete|Tuber|Twins|Veteran|Waiter|Waitress|Warden|Worker|Young Couple|Youngster'''.split('|')
ROLES = sorted(set(ROLES + ['Leader','Pokémon Wielder','Policeman','SBC','SBC\'s','Unstoppable Forces',
                           'Necessity','DYN4MO','Fist of Justice','Rust Syndicate','Salon Maiden',
                           'Dome Ace','Palace Maven','Arena Tycoon','Factory Head','Pike Queen',
                           'Pyramid King','League Club','Tower Tycoon','Aroma Lady']), key=lambda role: (-len(role),role))
ROLES_BY_GYM = {'Brock','Misty','Lt. Surge','Erika','Koga','Janine','Sabrina','Blaine','Giovanni','Falkner','Bugsy','Whitney','Morty','Chuck','Jasmine','Pryce','Clair','Roxanne','Brawly','Wattson','Flannery','Norman','Winona','Tate & Liza','Juan','Roark','Gardenia','Maylene','Crasher Wake','Fantina','Byron','Candice','Volkner','Cilan','Chili','Cress','Lenora','Burgh','Elesa','Clay','Skyla','Brycen','Drayden','Viola','Grant','Korrina','Ramos','Clemont','Valerie','Olympia','Wulfric','Milo','Nessa','Kabu','Bea','Allister','Opal','Gordie','Melony','Piers','Raihan','Katy','Brassius','Iono','Kofu','Larry','Ryme','Tulip','Grusha'}
GAME_NAMES = list(dict.fromkeys(game for group in VERSIONS.values() for game in group.split()))
GAME_NAMES += [f'{dlc}-{game}' for dlc, pairs in [('the-isle-of-armor',('sword','shield')),('the-crown-tundra',('sword','shield')),('the-teal-mask',('scarlet','violet')),('the-indigo-disk',('scarlet','violet'))] for game in pairs]
with (ROOT/'pokemon.csv').open(encoding='utf-8') as pokemon_file:
    POKEMON = {int(row['id']): row['identifier'] for row in csv.DictReader(pokemon_file)}
IDS = {name: number for number, name in POKEMON.items()}
records = {}
issues = Counter()


def text(element):
    return ' '.join(element.text_content().split())


def slug(value):
    folded = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r"['’]", '', folded)).strip('-')


def direct_rows(table):
    return table.xpath('./tr|./tbody/tr')


def cells(row):
    return row.xpath('./td|./th')


def by_class(element, cls):
    return element.xpath('.//*[contains(concat(" ",normalize-space(@class)," "),$token)]', token=f' {cls} ')


def read(file):
    return parse(str(ROOT/file))


def read_path(path):
    return read(unquote(path).strip('/').replace('/', '__')+'.html')


def field(value):
    val = value.strip()
    return slug(val) if val and val.lower() not in ('none', 'no item', 'no ability', 'random ability', 'unknown', '-') else None


def trainer(title, region, group, place):
    title = title.replace('PKMN Trainer ', 'Pokémon Trainer ').replace('Pkmn Trainer ', 'Pokémon Trainer ')
    title = re.sub(r'\s*[♀♂]\s*', ' ', title).strip()
    if group == 'FireRed & LeafGreen' and title == 'Rival Blue':
        return 'Blue', 'Rival'
    prefix = next((r for r in ROLES if title.startswith(r+' ')), '')
    if prefix:
        name = title[len(prefix)+1:]
        role = {'Leader':'Gym Leader',"SBC's":'SBC'}.get(prefix,prefix)
        if re.fullmatch(r'[♀♂]?(?:Grunt|Member)?\s*\d*',name):
            name, role = title, ''
    elif title in ROLES:
        name, role = title, ''
    elif "Corps' " in title or "Team's " in title:
        role, name = title.split("'", 1)
        role = role.removeprefix('The ')
        name = name.strip()
    elif title.startswith(('Magma Grunt', 'Aqua Grunt', 'Galactic Grunt', 'Rocket Grunt', 'Plasma Grunt')):
        name, role = re.sub(r'\s+\d+$', '', title), ''
    else:
        name, role = title, ''
    if name.lower() == 'rival':
        rival = {"Let's Go, Pikachu! & Eevee!":'Trace','Red, Blue & Green':'Blue','Yellow':'Blue',
                 'FireRed & LeafGreen':'Blue','Diamond/Pearl':'Barry','Platinum':'Barry',
                 'Brilliant Diamond/Shining Pearl':'Barry','Gold & Silver':'Silver','Crystal':'Silver',
                 'HeartGold & SoulSilver':'Silver','Black 2 & White 2':'Hugh'}.get(group)
        if rival:
            name = rival
    if name in ('Taunie/Urbain','Urbain/Taunie'):
        name = 'Taunie / Urbain'
    if name in ROLES_BY_GYM and ((region=='galar' and place in ('Turffield','Hulbury','Motostoke','Stow-on-Side','Ballonlea','Circhester','Spikemuth','Hammerlocke')) or ' Gym' in place):
        role = role or 'Gym Leader'
    return name, role


def mon_id(base, suffix, name):
    if not base:
        return IDS.get(slug(name), 0)
    family = slug(name)
    if base not in POKEMON:
        return IDS.get(family, 0)
    if suffix:
        suffixes = {'a':'alola','g':'galar','h':'hisui','p':'paldea','m':'mega','mx':'mega-x','my':'mega-y',
                    'e':'east','f':'female','w':'wash','s':'sky','o':'origin','gmax':'gmax'}
        form = suffixes.get(suffix,suffix)
        if base == 128 and suffix in ('p','pa','pb'):
            return IDS.get('tauros-paldea-'+{'p':'combat','pa':'aqua','pb':'blaze'}[suffix]+'-breed',base)
        if base == 678 and suffix == 'm':
            return base
        if base == 555 and suffix == 'g':
            return IDS.get('darmanitan-galar-standard',base)
        if base == 479:
            form = {'h':'heat','w':'wash','f':'frost','s':'fan','c':'mow','m':'mow'}.get(suffix,form)
        found = IDS.get(family+'-'+form)
        if found:
            return found
    return base


def parse_conditions(element):
    if re.match(r'^(?:Hold Item|Nature|Items|Ability)\s*:',text(element)):
        return []
    flags = [' '.join(v.split()) for v in element.itertext() if v.strip()]
    flags = [v for v in flags if len(v) < 160 and not v.startswith(('Hold Item','Nature:','Items','Ability:'))]
    return list(dict.fromkeys(flags))


def emit(versions, name, role, area, kind, note, starter, reward, party, source):
    if not party or not versions or not name or len(slug(name)) > 79:
        issues['missing trainer, edition or team'] += 1
        return
    species = [(mon[1],mon[2]) for mon in party]
    key = (slug(name), role, area, kind, note, starter, tuple(species), tuple(versions))
    # Duplicate references often recur on the ranking page and its venue page.
    payload = [name,role,area,kind,note,starter,reward,party,source]
    score = sum(len(m[6]) + bool(m[3]) + bool(m[4]) for m in party)
    old = records.get(key)
    if old and old[0] >= score:
        return
    records[key] = (score, payload)


def editions_for(group, region, area, flags):
    versions = VERSIONS[group].split()
    original_hoenn = group=='Ruby & Sapphire'
    exact = [flag.lower() if original_hoenn and flag in ('Ruby','Sapphire') else EDITION_NOTES[flag]
             for flag in flags if flag in EDITION_NOTES]
    if exact:
        versions = [version for version in versions if version in exact]
    prefix = {'kitakami':'the-teal-mask','terarium':'the-indigo-disk'}.get(region)
    if region == 'galar':
        if area in ISLE:
            prefix = 'the-isle-of-armor'
        elif area in CROWN:
            prefix = 'the-crown-tundra'
    return [prefix+'-'+version for version in versions] if prefix else versions


def serebii_party(table, opponent=None, variable_levels=False):
    rows = [cells(row) for row in direct_rows(table)]
    if len(rows) < 4 or len(rows[1]) < 2 or not rows[2] or 'Battle Type' not in text(rows[2][0]):
        return None
    title = opponent or text(rows[1][0])
    if not title or len(title) > 115:
        return None
    cols = rows[1][1:]
    if len(rows[0]) != len(cols)+1 or len(rows[2]) != len(cols)+1 or len(cols) > 6:
        issues['unsupported party table'] += 1
        return None
    party = []
    for index, mon in enumerate(cols,1):
        name = re.sub(r'\s*[♂♀]\s*$', '', text(mon)).strip()
        match = re.fullmatch(r'(?:Lv\.?\s*|Level\s*)(\d+)', text(rows[2][index]), re.I)
        images = rows[0][index].xpath('.//img/@src')
        pattern=r'/(\d{1,4})(?:-?([a-z][a-z0-9-]*))?\.(?:png|gif|jpg)'
        sprite = next((result for image in images if (result:=re.search(pattern,image,re.I))),None)
        if not name and not sprite and not match:
            continue
        if not sprite or not name or (not match and not variable_levels) or name == 'Random':
            issues['unresolved party member'] += 1
            return None
        n, suffix = int(sprite[1]), sprite[2]
        level = int(match[1]) if match else None
        if level is not None and not 1 <= level <= 100:
            return None
        types, moves, item, ability = [], [], None, None
        for row in rows[3:]:
            table_cells = row[1:] if len(row) == len(cols)+1 else row
            if len(table_cells) != len(cols):
                continue
            c = table_cells[index-1]
            t = text(c)
            types = types or [a.split('/')[-1].removesuffix('.gif') for a in c.xpath('.//img[contains(@src,"/type/")]/@src')]
            a = c.xpath('.//a[contains(@href,"/abilitydex/")]')
            if a and len(a)==1 and field(text(a[0])):
                ability = field(text(a[0]))
            if t.startswith('Hold Item:'):
                item = field(t.split(':',1)[1])
            if t.startswith(('Attacks:', 'Moves:')):
                moves = [field(text(a)) for a in c.xpath('.//a[contains(@href,"attackdex")]') if field(text(a))]
        if n == 29:
            name = 'Nidoran♀'
        elif n == 32:
            name = 'Nidoran♂'
        party.append([name,mon_id(n,suffix,name),level,ability,item,types,moves])
    format_text = re.sub(r'^Battle Type\s*|\s*Items\s*$', '', text(rows[2][0])).strip()
    flags = parse_conditions(rows[-1][0]) if len(rows[-1]) == 1 and rows[-1][0].get('valign')=='top' else []
    return title, party, format_text, flags


def battle_kind(flags, format_text, role, place):
    if any(flag in ('VS Seeker', 'VS Seeker Rematch') for flag in flags):
        return 'Vs. Seeker Rematch'
    if 'PokéGear' in flags:
        return 'Pokégear Rematch'
    if 'Rematch' in flags:
        return 'Rematch'
    if 'Master Trainer' in flags:
        return 'Master Trainer Battle'
    if role == 'Coach Trainer':
        return 'Coach Trainer Battle'
    if role == 'Gym Leader' or (role and ' Gym' in place):
        return 'Gym Battle'
    return format_text if format_text and format_text != 'Single Battle' else 'Battle'


def import_area(path, place):
    parts = path.split('/')
    region = parts[2]
    branch = parts[3] if len(parts) == 5 else ''
    if region == 'kanto' and not branch and parts[-1] in SEVII_POKEARTH_PAGES:
        return  # The numbered FireRed and LeafGreen branch owns these records.
    legacy_branch = {('johto','2nd'):'Gold & Silver',('hoenn','3rd'):'Ruby & Sapphire',
                     ('sinnoh','4th'):'Diamond/Pearl'}
    group = legacy_branch.get((region,branch),AREA_DEFAULTS[branch if region=='kanto' and branch else region])
    # The modern Kanto pages and separate numbered generation pages have different scopes.
    if region == 'lumiosecity' and place.startswith('Hyperspace'):
        group = 'Mega Dimension'
    doc = read_path(path)
    region_label = region.title()
    area = place if not place.startswith('Route ') else f'{region_label} {place}'
    active = False
    seen_rematches = Counter()
    for element in doc.xpath('//main/*'):
        if element.tag in ('p','h2','h3','h4'):
            heading = text(element)
            if heading == 'Trainers':
                active = True
            elif active and heading in VERSIONS:
                group = heading
            elif active and element.tag in ('h2','h3') and re.match(r'^(?:items|shops|wild pokémon|music)\b',heading,re.I):
                active = False
        if not active or element.tag != 'table' or element.get('class') != 'trainer':
            continue
        frontier = region=='hoenn' and place=='Battle Frontier' and group=='Emerald'
        diana = region=='unova' and place=='Accumula Town' and group=='Black 2 & White 2'
        record = serebii_party(element,variable_levels=frontier or diana)
        if not record:
            continue
        title, party, format_text, flags = record
        # The partner's team is not an opponent roster in this battle.
        if any(re.search(r'(?:battle|raid) partner', flag, re.I) for flag in flags):
            continue
        name, role = trainer(title,region,group,area)
        if region == 'johto' and place == 'Rocket Hideout' and name == 'Lance':
            continue # Lance partners with the player in the Rocket HQ battle.
        versions = editions_for(group,region,place,flags)
        if region == 'galar' and name in ('Bea','Gordie','Allister','Melony'):
            native_version = 'sword' if name in ('Bea','Gordie') else 'shield'
            # Pokéarth's Wyndon list reverses some of the game-specific labels.
            versions = [version for version in VERSIONS[group].split() if version == native_version]
        kind = battle_kind(flags,format_text,role,area)
        if frontier:
            kind = 'Frontier Brain Battle'
            flags.append('Level 50 or Open Level')
        if diana and name=='Diana':
            kind = 'Post-trade Battle'
            flags.append('Uses the '+party[0][0]+' you traded her')
        if region == 'lumiosecity':
            if 'Infinite Royale Match' in flags:
                continue # The dedicated Royale pages identify streak tiers.
        if region == 'lumiosecity' and place == 'Battle Zone':
            kind = 'Z-A Royale Battle'
            if name != 'Brigitte':
                continue # Rank-specific records come from the dedicated Royale pages.
        flags = [flag for flag in flags if flag not in EDITION_NOTES and flag not in ('Rematch','VS Seeker','VS Seeker Rematch','PokéGear','Master Trainer')]
        starter = next((flag[:-7] for flag in flags if flag.endswith(' Chosen')),None)
        flags = [flag for flag in flags if not flag.endswith(' Chosen')]
        if 'Rematch' in kind:
            rematch_key = (name, kind, tuple(versions))
            seen_rematches[rematch_key] += 1
            if seen_rematches[rematch_key]>1:
                kind += ' '+str(seen_rematches[rematch_key])
        note = ' · '.join(flags)
        emit(versions,name,role,area,kind,note,starter,None,party,SEREBII+path)


def import_facility(path, games, area, fixed_kind):
    doc = read_path(path)
    kind, section = fixed_kind, ''
    for element in doc.xpath('//main/*'):
        if element.tag in ('h2','h3','h4'):
            heading=text(element)
            if heading.startswith(('List of Promotion','List of Reward','List of Standard')):
                section = ''
                kind = 'Promotion Match' if 'Promotion' in heading else ('Infinite Z-A Royale Reward Match' if 'Reward' in heading else fixed_kind)
            elif heading in ('After Mega Dimension','After Zygarde','Original'):
                section = heading
            elif heading in ('Galaxy Team','Diamond Clan','Pearl Clan'):
                section = heading
            elif re.match(r'^(Streak |After Catching |List of Academy Ace)',heading):
                section = heading.replace('List of Academy Ace Tournament Opponents After Catching','After catching')
        if element.tag!='table' or element.get('class')!='trainer':
            continue
        record=serebii_party(element)
        if not record:
            continue
        title, party, _, flags=record
        name,role=trainer(title,'','','')
        if not name:
            continue
        starter=next((flag[:-7] for flag in flags if flag.endswith(' Chosen')),None)
        flags=[flag for flag in flags if not flag.endswith(' Chosen')]
        note=' · '.join([value for value in (section,*flags) if value])
        versions = games
        if 'Terapagos' in section:
            versions = ['the-indigo-disk-'+g for g in games]
        elif section == 'After Mega Dimension':
            versions = ['mega-dimension']
        emit(versions,name,role,area,kind,note,starter,None,party,SEREBII+path)


def import_solitude():
    path = '/legendsarceus/pathofsolitude.shtml'
    for table in read_path(path).xpath('//main/table[@class="dextable"]'):
        rows = direct_rows(table)
        if len(rows)!=2:
            continue
        title = re.sub(r'^#\d+\s*','',text(rows[0]))
        nested = rows[1].xpath('.//table[@class="trainer"]')
        if not title or len(nested)!=1:
            continue
        record = serebii_party(nested[0],opponent='Ingo')
        if record:
            emit(['legends-arceus'],'Ingo','Warden','Jubilife Village — Training Grounds','Path of Solitude',
                 f'Use {title}',None,None,record[1],SEREBII+path)


def import_tower(path):
    mode = 'Doubles' if '/doubles/' in path else 'Singles'
    known = {'palmer-singles21':'21st Battle','palmer-singles49':'49th Battle','palmer-masters':'Master Class'}
    palmer = known.get(path.rsplit('/',1)[-1].removesuffix('.shtml'))
    name, role, variant = '', '', ''
    seen = set()
    for element in read_path(path).xpath('//main/*'):
        if element.tag=='h3':
            variant = text(element)
        if element.tag!='table' or element.get('class')!='trainer':
            continue
        rows=direct_rows(element)
        if len(rows)==2 and not name:
            title=re.sub(r'\s*\((?:Singles \d+|Masters)\)$','',text(element))
            name,role=trainer(title,'sinnoh','','Battle Tower')
            continue
        if len(rows)!=1 or not name:
            continue
        slots=cells(rows[0])
        party=[]
        for slot in slots:
            images=slot.xpath('.//img[contains(@src,"/pokemon/small/")]/@src')
            sprite=re.search(r'/(\d{1,4})(?:-([a-z0-9-]+))?\.png',images[0]) if images else None
            names=[text(a) for a in slot.xpath('.//a[contains(@href,"/pokedex-swsh/")]') if text(a)]
            if not sprite or not names:
                continue
            mon_name=names[0]
            types=[a.split('/')[-1].removesuffix('.gif') for a in slot.xpath('.//img[contains(@src,"/type/")]/@src')]
            ability=next((field(text(a)) for a in slot.xpath('.//a[contains(@href,"/abilitydex/")]') if text(a)),None)
            item=next((field(text(a)) for a in slot.xpath('.//a[contains(@href,"/itemdex/")]') if text(a)),None)
            moves=[field(text(a)) for a in slot.xpath('.//a[contains(@href,"/attackdex-")]') if text(a)]
            party.append([mon_name,mon_id(int(sprite[1]),sprite[2],mon_name),50,ability,item,types,moves])
        if len(party)!=len(slots) or len(party) not in ((2,4) if mode=='Doubles' else (3,)):
            continue
        matched_pair = ' & ' in variant
        opponent = ' & '.join(trainer(title,'sinnoh','','')[0] for title in variant.split(' & ')) if matched_pair else name
        signature=(opponent,json.dumps(sorted(party),ensure_ascii=False))
        if signature in seen:
            continue
        seen.add(signature)
        if palmer:
            note=palmer+(f' · Possible team {len(seen)}' if palmer=='Master Class' else '')
        elif matched_pair:
            note='Possible paired team'
        elif len(party)==2:
            note='Possible team for this opponent · Double Battle'
        else:
            note='Possible '+(variant.lower() if variant.startswith('Team ') else 'team '+str(len(seen)))
        emit(['brilliant-diamond','shining-pearl'],opponent,'' if matched_pair else role,'Battle Tower',
             'Battle Tower '+mode,note,None,None,party,SEREBII+path)


def bulba_party(grid):
    party = []
    for box in by_class(grid,'PKMNbox'):
        label = by_class(box,'PKMNnamebox')[0]
        links = label.xpath('.//a[not(ancestor::*[contains(@class,"PKMNlevel")])]')
        level = re.search(r'\d+',text(by_class(box,'PKMNlevel')[0]))
        art = by_class(box,'PKMNartbox')[0].xpath('.//a/@href')
        match = re.search(r':(\d{4})', art[0]) if art else None
        if not level or not links or not (match or IDS.get(slug(text(links[0])))):
            return []
        name = text(links[0])
        types = [slug(text(elem)) for elem in by_class(box,'PKMNtypebox') if text(elem) and 'PKMNnone' not in elem.get('class','')][:2]
        id = int(match[1]) if match else IDS[slug(name)]
        ability = next((field(text(e)) for e in by_class(box,'PKMNability') if field(text(e))), None)
        item = next((field(text(e)) for e in by_class(box,'PKMNheld') if field(text(e))), None)
        moves = [field(text(e)) for e in by_class(box,'PKMNmovename') if field(text(e))]
        party.append([name,id,int(level[0]),ability,item,types,moves])
    return party if 0 < len(party) <= 6 and all(0 < p[2] <= 100 for p in party) else []


def import_za_missions():
    page='Mission_(Legends:_Z-A)/Trainers'
    d=read('za-missions.html')
    heading, title, reward = '', '', None
    for e in d.xpath('//div[contains(@class,"mw-parser-output")]/*'):
        value=text(e)
        if e.tag=='h3':
            heading, title, reward = value, '', None
        elif e.tag=='dl' and heading.startswith('#'):
            title = value.split(' (',1)[0]
            reward = None
        elif e.tag=='ul' and title:
            val=re.search(r'\$([\d,]+)',value)
            reward=int(val[1].replace(',','')) if val else None
        elif e.get('class')=='PKMNgrid' and title and re.match(r'^#\d+:',heading):
            number = int(heading[1:heading.index(':')])
            name, role = trainer(title,'lumiosecity','','')
            if ' the ' in name:
                name, role = name.split(' the ',1)
            game = 'legends-za' if number < 120 else 'mega-dimension'
            emit([game],name,role,'Lumiose City','Side Mission '+str(number),heading.split(': ',1)[-1],None,reward,bulba_party(e),BULBA+page)


def import_coaches():
    d=read('bulba-blueberry.html')
    heading=''
    for e in d.xpath('//div[contains(@class,"mw-parser-output")]/*'):
        if e.tag=='h3':
            heading=text(e)
        if e.get('class')!='partycontainer' or not heading:
            continue
        details = by_class(e,'partytop')
        header = text(details[0]) if details else ''
        if 'Blueberry Academy' not in header:
            continue
        match = re.search(r'Reward:\s*\$([\d,]+)',header)
        reward = int(match[1].replace(',','')) if match else None
        name,role = trainer(header.split(' Blueberry Academy',1)[0].strip(" '"),'','','')
        emit(['the-indigo-disk-scarlet','the-indigo-disk-violet'],name or heading,role,'League Club Room',
             'Special Coach Battle','Blueberry Academy',None,reward,bulba_party(e),BULBA+'League_Club_Room/Trainers')


def display_identity(versions, name, role):
    if 'legends-arceus' in versions:
        if role == 'Galaxy Team' and name.startswith('s '):
            return name[2:], 'Galaxy Team’s'
        if name == 'Ginko Guild Member Volo':
            return 'Volo', 'Ginko Guild Member'
        if name == 'PokÃ©mon Wielder Volo':
            return 'Volo', 'Pokémon Wielder'
    if any(game.startswith('the-teal-mask-') for game in versions) and name == 'Photographer Perrin':
        return 'Perrin', 'Photographer'
    if any(game.startswith('the-indigo-disk-') for game in versions):
        match = re.fullmatch(r'BB (?:League )?Elite Four (Amarys|Crispin|Drayton|Lacey)|(Amarys|Crispin|Drayton|Lacey) of the BB League Elite Four', name)
        if match:
            return match[1] or match[2], 'BB League Elite Four'
    return name, role


def pack():
    paths, parties, archive = {}, {}, []
    counts = Counter()
    for key, (_, payload) in sorted(records.items(),key=lambda entry: json.dumps(entry[0],ensure_ascii=False)):
        versions = key[-1]
        name, role, area, kind, note, starter, reward, party, source = payload
        # A battle with explicitly documented starter branches keeps one selector ID.
        battle_key = (*key[:5],versions) if starter else key
        identity = hashlib.sha256(json.dumps(battle_key,ensure_ascii=False).encode()).hexdigest()[:16]
        # Correct display names after assigning IDs so existing battle selections still resolve.
        name, role = display_identity(versions, name, role)
        if name == 'Volo' and 'legends-arceus' in versions and area == 'Temple of Sinnoh':
            party = [['Arcanine (Hisuian)', *mon[1:]] if mon[1] == 10230 else mon for mon in party]
        path = paths.setdefault(source,len(paths))
        team = parties.setdefault(json.dumps(party,ensure_ascii=False,separators=(',',':')),len(parties))
        archive.append([identity,versions,name,role,area,kind,note,starter,reward,team,path])
        counts.update(versions)
    out=Path('src/trainer-reference-data.js')
    with out.open('w',encoding='utf-8') as f:
        dump=lambda value:json.dumps(value,ensure_ascii=False,separators=(',',':'))
        f.write('// Generated by scripts/import-trainer-references.py. See docs/trainer-coverage.md.\n')
        f.write('export const trainerSources='+dump(list(paths))+';\n')
        f.write('export const trainerPartyData=[\n'+',\n'.join(map(dump,parties))+'\n];\n')
        encounter_json=',\n'.join(map(dump,archive)).replace('`',r'\u0060').replace('${',r'\u0024{')
        f.write('const packedEncounters=String.raw`[\n'+encounter_json+'\n]`;\n')
        f.write('let encounters;\nexport const getTrainerEncounters=()=>encounters??=JSON.parse(packedEncounters);\n')
    for game in GAME_NAMES:
        print(game, counts[game], 'edition records')
    print(len(archive),'distinct encounters;',len(paths),'source pages;',dict(issues))


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--pools':
        from trainer_facility_pools import write_pools
        write_pools(ROOT,trainer,slug,mon_id,field)
        sys.exit()
    catalog = json.loads((ROOT/'catalog.json').read_text())
    for path, place in catalog.items():
        if path.startswith('/pokearth/'):
            import_area(path,place)
    import_facility('/legendsarceus/ingobattles.shtml',['legends-arceus'],'Jubilife Village — Training Grounds','Training Grounds Battle')
    import_facility('/legendsarceus/pathoftenacity.shtml',['legends-arceus'],'Jubilife Village — Training Grounds','Path of Tenacity')
    import_solitude()
    for path in json.loads((ROOT/'bdsp-battle-tower.json').read_text()):
        import_tower(path)
    import_facility('/scarletviolet/academyacetournament.shtml',['scarlet','violet'],'Mesagoza — Academy','Academy Ace Tournament')
    import_facility('/swordshield/galarianstartournament.shtml',['the-crown-tundra-sword','the-crown-tundra-shield'],'Wyndon Stadium','Galarian Star Tournament')
    for rank in ('z','y','x','w','v','u','g','f','e','d','c','b','infinity'):
        area = 'Lumiose City — Battle Zone' if rank!='infinity' else 'Lumiose City — Infinite Z-A Royale'
        kind = 'Rank '+rank.upper()+' Battle' if rank!='infinity' else 'Infinite Z-A Royale Battle'
        import_facility(f'/legendsz-a/z-aroyale/rank{rank}.shtml',['legends-za'],area,kind)
    import_za_missions()
    import_coaches()
    pack()

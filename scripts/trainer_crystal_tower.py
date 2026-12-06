"""Reproduce the named opponent and shared level pools from international Crystal."""
import csv
import re
from collections import defaultdict

SOURCE = 'https://github.com/pret/pokecrystal/blob/96e5274b540c3b7f82be6622c18b6c419ea81f72/data/battle_tower/'
CLASSES = {
    'FISHER':'Fisher','POKEMANIAC':'Poké Maniac','POKEFANM':'Pokéfan','POKEFANF':'Pokéfan',
    'BLACKBELT_T':'Black Belt','PSYCHIC_T':'Psychic','SWIMMERM':'Swimmer','SWIMMERF':'Swimmer',
    'COOLTRAINERF':'Cooltrainer','COOLTRAINERM':'Cooltrainer',
}
ITEMS = {
    'BRIGHTPOWDER':'bright-powder','BITTER_BERRY':'bitter-berry','MINT_BERRY':'mint-berry',
    'MIRACLEBERRY':'miracle-berry','QUICK_CLAW':'quick-claw','TWISTEDSPOON':'twisted-spoon',
    'BLACKBELT_I':'black-belt','NEVERMELTICE':'never-melt-ice','PARLYZ_HEAL':'paralyze-heal',
}


def key(value):
    return re.sub(r'[^a-z0-9]','',value.lower())


def crystal_profiles(cache):
    classes = (cache/'crystal-classes.asm').read_text(encoding='utf-8')
    parties = (cache/'crystal-parties.asm').read_text(encoding='utf-8')
    with (cache/'pokemon.csv').open(encoding='utf-8') as file:
        dex = {key(row['identifier']):(row['identifier'],int(row['id'])) for row in csv.DictReader(file) if int(row['id'])<=251}
    with (cache/'moves.csv').open(encoding='utf-8') as file:
        moves_by_key = {key(row['identifier']):row['identifier'] for row in csv.DictReader(file)}
    moves_by_key.update(psychicm='psychic',faintattack='faint-attack',hijumpkick='hi-jump-kick',vicegrip='vice-grip')
    groups = defaultdict(list)
    for party in parties.split('dname ')[:-1]:
        rows = re.findall(r'^\s*db ([A-Z0-9_, ?]+)$',party,re.M)
        if len(rows)<3:
            continue
        pokemon,item,move_list=rows[:3]
        name,dex_id=dex[key(pokemon)]
        name={'mime':'Mr. Mime','mrmime':'Mr. Mime','nidoranf':'Nidoran♀','nidoranm':'Nidoran♂',
              'farfetchd':"Farfetch'd",'hooh':'Ho-Oh'}.get(key(name),name.replace('-',' ').title())
        held=None if item=='NO_ITEM' else ITEMS.get(item,item.lower().replace('_','-'))
        moves=[moves_by_key.get(key(move),move.strip().lower().replace('_','-')) for move in move_list.split(',') if move.strip() not in ('0','NO_MOVE')]
        level=int(re.search(r'\bdb (\d+) ; Level\b',party)[1])
        dvs=[int(value) for value in re.search(r'\bdn ([\d, ]+) ; DVs\b',party)[1].split(',')]
        stat_exp=[int(value) for value in re.findall(r'^\s*bigdw (\d+)\s*$',party,re.M)[:5]]
        groups[level].append([name,dex_id,None,held,[],moves,None,None,dvs,stat_exp])
    if sorted(groups)!=list(range(10,101,10)) or any(len(group)!=21 for group in groups.values()):
        raise ValueError('Crystal Battle Tower level pools must contain 21 sets each')
    trainers=re.findall(r'^\s*bt_trainer ([A-Z_]+),\s*"([^"]+)"',classes,re.M)
    for index,(category,name) in enumerate(trainers):
        display='McMahill' if name.lower()=='mcmahill' else "O'Brien" if name=='OBRIEN' else name.title()
        role=CLASSES.get(category,category.replace('_',' ').title())
        revision='International Crystal 1.1' if index>=21 else 'International Crystal 1.0 and 1.1'
        note=revision+' · Opponent names and Pokémon are drawn independently'
        if index<21:
            note+=' · Class in revision 1.1: '+role
        for level,sets in sorted(groups.items()):
            yield ('crystal',),display,role if index>=21 else '', 'Battle Tower', 'Level '+str(level)+' room',level,sets,SOURCE+'classes.asm',note

// Selected independently structured game facts. Each starter alternative is a separate battle record.
// Sources identify the specific game's battle tables; this is not a complete rival archive.
const bulb='https://bulbapedia.bulbagarden.net/wiki/';
const ids={"Lotad":270,"Torkoal":324,"Pelipper":279,"Ludicolo":272,"Tropius":357,"Wingull":278,"Lombre":271,"Slugma":218,"Combusken":256,"Marshtomp":259,"Grovyle":253,"Starly":396,"Purrloin":509,"Pidove":519,"Timburr":532,"Tympole":535,"Eevee":133,"Pikachu":25,"Wooloo":831,"Bulbasaur":1,"Charmander":4,"Squirtle":7,"Chikorita":152,"Cyndaquil":155,"Totodile":158,"Treecko":252,"Torchic":255,"Mudkip":258,"Turtwig":387,"Chimchar":390,"Piplup":393,"Snivy":495,"Tepig":498,"Oshawott":501,"Rowlet":722,"Litten":725,"Popplio":728,"Grookey":810,"Scorbunny":813,"Sobble":816,"Sprigatito":906,"Fuecoco":909,"Quaxly":912};
const m=(name,level,ability,moves)=>({name,id:ids[name],level,...(ability?{ability}:{}),...(moves?{moves:moves.split('|').map(name=>({name}))}:{})});
const records=[];
const add=(games,location,area,name,order,reward,source,team,starter=null,condition=null,extra={})=>{
 records.push({games:games.split(' '),location,area,name,order,reward,source:bulb+source,team,starter,condition:[starter?'Player chose '+starter:null,condition].filter(Boolean).join(' • ')||null,kind:'rival',...extra});
};
const strong=(starters)=>starters.map((s,i)=>[s,starters[(i+1)%3]]);
const weak=(starters)=>starters.map((s,i)=>[s,starters[(i+2)%3]]);
const abilities={Bulbasaur:'Overgrow',Charmander:'Blaze',Squirtle:'Torrent',Chikorita:'Overgrow',Cyndaquil:'Blaze',Totodile:'Torrent',Treecko:'Overgrow',Torchic:'Blaze',Mudkip:'Torrent',Turtwig:'Overgrow',Chimchar:'Blaze',Piplup:'Torrent',Snivy:'Overgrow',Tepig:'Blaze',Oshawott:'Torrent',Rowlet:'Overgrow',Litten:'Blaze',Popplio:'Torrent',Grookey:'Overgrow',Scorbunny:'Blaze',Sobble:'Torrent',Sprigatito:'Overgrow',Fuecoco:'Blaze',Quaxly:'Torrent'};
const starter=(name,level,modern=true)=>m(name,level,modern?abilities[name]:null);
const frlgLabMoves={Bulbasaur:'Tackle|Growl',Charmander:'Scratch|Growl',Squirtle:'Tackle|Tail Whip'};
for(const [player,opponent] of strong(['Bulbasaur','Charmander','Squirtle'])){
 add('red blue red-japan green-japan blue-japan','pallet-town','Professor Oak’s Laboratory','Blue',1,175,'Blue_(game)/Red,_Green,_and_Blue',[starter(opponent,5,false)],player);
 add('firered leafgreen','pallet-town','Professor Oak’s Laboratory','Blue',1,80,'Blue_(game)/FireRed_and_LeafGreen',[m(opponent,5,abilities[opponent],frlgLabMoves[opponent])],player);
}
for(const [player,opponent] of strong(['Chikorita','Cyndaquil','Totodile'])){
 add('gold silver crystal','cherrygrove-city','Town outskirts','Silver',1,300,'Silver_(game)/Gold,_Silver,_and_Crystal',[starter(opponent,5,false)],player);
 add('heartgold soulsilver','cherrygrove-city','Town outskirts','Silver',1,500,'Silver_(game)/HeartGold_and_SoulSilver',[starter(opponent,5)],player);
}
for(const rival of ['May','Brendan']){
 const source=rival+'_(game)',role=rival==='May'?'Male player character':'Female player character';
 for(const [player,opponent] of strong(['Treecko','Torchic','Mudkip'])){
  add('ruby sapphire emerald','hoenn-route-103','Route 103',rival,1,300,source,[starter(opponent,5)],player,role);
 }
 const wingull=m('Wingull',18,'Keen Eye','Growl|Water Gun|Supersonic|Wing Attack'),lombre=m('Lombre',18,'Swift Swim','Astonish|Growl|Absorb|Nature Power'),slugma=m('Slugma',18,'Magma Armor','Yawn|Smog|Ember|Rock Throw');
 const variants=[
 ['Treecko',[wingull,lombre,m('Combusken',20,'Blaze','Focus Energy|Ember|Double Kick|Peck')]],
 ['Torchic',[lombre,slugma,m('Marshtomp',20,'Torrent','Water Gun|Bide|Mud Shot|Foresight')]],
 ['Mudkip',[...(rival==='May'?[wingull,slugma]:[slugma,wingull]),m('Grovyle',20,'Overgrow','Absorb|Quick Attack|Fury Cutter|Pursuit')]]
 ];
 for(const [player,team] of variants)add('emerald','hoenn-route-110','Route 110',rival,3,1200,source,team,player,role);

 // Emerald's optional second fight has two possible locations, but is one story battle.
 const rustboro=[
  ['Treecko',[m('Lotad',13,'Swift Swim','Astonish|Growl|Absorb|Nature Power'),m('Torchic',15,'Blaze','Scratch|Growl|Focus Energy|Ember')]],
  ['Torchic',[rival==='May'?m('Torkoal',13,'White Smoke','Ember|Smog|Curse'):m('Slugma',13,'Magma Armor','Yawn|Smog|Ember'),m('Mudkip',15,'Torrent','Growl|Mud-Slap|Water Gun|Bide')]],
  ['Mudkip',[m('Wingull',13,'Keen Eye','Growl|Water Gun|Supersonic|Wing Attack'),m('Treecko',15,'Overgrow','Pound|Leer|Absorb|Quick Attack')]]
 ];
 for(const [player,team] of rustboro)add('emerald','rustboro-city','Rustboro City / Route 104 (optional)',rival,2,900,source,team,player,role+' • Optional after rescuing Peeko; alternate encounter on Route 104 if the Rustboro Pokémon Center was never used and the player blacks out or Teleports before meeting the rival.',{alternateLocations:['hoenn-route-104']});
 const pelipper=level=>m('Pelipper',level,'Keen Eye','Wing Attack|Supersonic|Mist|Protect');
 const lateLombre=m('Lombre',29,'Swift Swim','Absorb|Nature Power|Fake Out|Fury Swipes');
 const lateSlugma=level=>m('Slugma',level,'Magma Armor','Ember|Rock Throw|Harden|Amnesia');
 const lateCombusken=level=>m('Combusken',level,'Blaze',level===34?'Peck|Sand-Attack|Bulk Up|Quick Attack':'Double Kick|Peck|Sand-Attack|Bulk Up');
 const lateMarshtomp=level=>m('Marshtomp',level,'Torrent','Mud Shot|Foresight|Mud Sport|Take Down');
 const lateGrovyle=level=>m('Grovyle',level,'Overgrow','Fury Cutter|Pursuit|Screech|Leaf Blade');
 const lateLudicolo=m('Ludicolo',32,'Swift Swim','Astonish|Growl|Absorb|Nature Power');
 const tropius=m('Tropius',31,'Chlorophyll','Stomp|Sweet Scent|Whirlwind|Magical Leaf');
 const route119=[
  ['Treecko',[pelipper(29),lateLombre,lateCombusken(31)]],
  ['Torchic',[lateLombre,lateSlugma(29),lateMarshtomp(31)]],
  ['Mudkip',[lateSlugma(29),rival==='May'?lateLombre:pelipper(29),lateGrovyle(31)]]
 ];
 const lilycove=[
  ['Treecko',[tropius,pelipper(32),lateLudicolo,lateCombusken(34)]],
  ['Torchic',[tropius,lateLudicolo,lateSlugma(32),lateMarshtomp(34)]],
  ['Mudkip',[tropius,lateSlugma(32),pelipper(32),lateGrovyle(34)]]
 ];
 for(const [player,team] of route119)add('emerald','hoenn-route-119','Route 119',rival,4,1860,source,team,player,role);
 for(const [player,team] of lilycove)add('emerald','lilycove-city','Lilycove City (optional)',rival,5,2040,source,team,player,role+' • Optional outside the department store');

}
for(const [player,opponent] of strong(['Turtwig','Chimchar','Piplup'])){
 add('diamond pearl','sinnoh-route-203','Route 203','Barry',1,900,'Barry_(game)/Diamond_and_Pearl',[m('Starly',7,'Keen Eye','Quick Attack|Growl'),starter(opponent,9)],player);
 add('platinum','sinnoh-route-201','Route 201','Barry',1,500,'Barry_(game)/Platinum',[starter(opponent,5)],player);
 add('platinum','sinnoh-route-203','Route 203','Barry',2,900,'Sinnoh_Route_203#Trainers',[m('Starly',7,'Keen Eye','Quick Attack|Growl'),starter(opponent,9)],player);
}
// Barry fights alongside the player here. The three parties vary with the player's starter.
{
 const lead=[m('Munchlax',42,'Thick Fat','Lick|Covet|Bite|Body Slam'),m('Staraptor',41,'Intimidate','Close Combat|Quick Attack|Double Team|Pluck')];
 const buizel=m('Buizel',42,'Swift Swim','Tail Whip|Bite|Swift|Brine');
 const heracross=m('Heracross',43,'Swarm','Leer|Brick Break|Pin Missile|Thief');
 const ponyta=move=>m('Ponyta',42,'Flash Fire',move+'|Agility|Flame Wheel|Stomp');
 const variants=[
  ['Turtwig',buizel,m('Roselia',42,'Poison Point','Sweet Scent|Giga Drain|Toxic|Grass Knot'),m('Infernape',45,'Blaze','Close Combat|Flame Wheel|U-turn|Shadow Claw')],
  ['Chimchar',m('Roselia',42,'Natural Cure','Growth|Stun Spore|Leech Seed|Giga Drain'),ponyta('Growl'),m('Empoleon',45,'Torrent','Metal Claw|Charm|Grass Knot|Brine')],
  ['Piplup',buizel,ponyta('Tail Whip'),m('Torterra',45,'Overgrow','Razor Leaf|Bite|Leech Seed|Stealth Rock')],
 ];
 for(const [player,third,fifth,last] of variants)add('brilliant-diamond shining-pearl','spear-pillar','Multi Battle Partner','Barry',5,null,
  'Barry_(game)#Multi_Battle_with_the_player',[...lead,third,heracross,fifth,last],player,'Partner against Mars and Jupiter');
}
const unovaStarter=name=>m(name,5,abilities[name],name==='Snivy'?'Tackle|Leer':name==='Tepig'?'Tackle|Tail Whip':'Tackle|Tail Whip');
for(const [player,opponent] of strong(['Snivy','Tepig','Oshawott'])){
 add('black white','nuvema-town','Player’s house','Cheren',1,500,'Cheren',[unovaStarter(opponent)],player);
 add('black-2 white-2','aspertia-city','Aspertia City','Hugh',1,500,'Hugh',[unovaStarter(opponent)],player);
}
for(const [player,opponent] of weak(['Snivy','Tepig','Oshawott']))add('black white','nuvema-town','Player’s house','Bianca',1,500,'Bianca_(game)',[unovaStarter(opponent)],player);
add('black white','accumula-town','Town square','N',1,700,'N',[m('Purrloin',7,'Unburden','Scratch|Growl')]);
add('black white','nacrene-city','Outside the museum','N',2,1300,'N',[m('Pidove',13,'Big Pecks','Gust|Quick Attack|Leer|Growl'),m('Timburr',13,'Sheer Force','Low Kick|Focus Energy|Bide|Leer'),m('Tympole',13,'Swift Swim','Supersonic|Bubble Beam|Growl|Round')]);
for(const [player,opponent] of weak(['Rowlet','Litten','Popplio'])){
 add('sun moon','iki-town','Iki Town','Hau',1,100,'Hau',[starter(opponent,5)],player);
 add('ultra-sun ultra-moon','alola-route-1','Route 1','Hau',1,100,'Hau',[starter(opponent,5)],player);
}
add('lets-go-pikachu','pallet-town','Professor Oak’s Laboratory','Trace',1,120,'Trace_(game)',[m('Eevee',6,null,'Tackle|Growl')]);
add('lets-go-eevee','pallet-town','Professor Oak’s Laboratory','Trace',1,120,'Trace_(game)',[m('Pikachu',6)]);
for(const [player,opponent] of weak(['Grookey','Scorbunny','Sobble']))add('sword shield','postwick','Hop’s house','Hop',1,400,'Hop/Sword_and_Shield',[m('Wooloo',3,'Run Away','Tackle'),starter(opponent,5)],player);
for(const [player,opponent] of weak(['Sprigatito','Fuecoco','Quaxly']))add('scarlet violet','cabo-poco','Beach battle court','Nemona',1,300,'Nemona',[starter(opponent,5)],player);
// Isle of Armor story and daily rematches. Parties scale at the Darkest Day.
const armorRivals = [
  ["Klara", "sword", [
    [[1440, 7200], [
      ["Venipede", [10, 58], "Poison Point", "Poison Tail"],
      ["Galarian Slowpoke", [12, 60], "Gluttony", "Confusion|Acid", 10164],
    ]],
    [[2280, 7560], [
      ["Galarian Slowpoke", [18, 62], "Gluttony", "Confusion|Acid", 10164],
      ["Koffing", [18, 62], "Levitate", "Clear Smog|Assurance"],
      ["Whirlipede", [19, 63], "Poison Point", "Poison Tail|Bug Bite"],
    ]],
    [[3000, 8040], [
      ["Skorupi", [23, 65], "Battle Armor", "Bite|Poison Fang"],
      ["Galarian Weezing", [24, 66], "Levitate", "Clear Smog|Assurance", 10167],
      ["Whirlipede", [24, 66], "Poison Point", "Poison Tail|Bug Bite"],
      ["Galarian Slowbro", [25, 67], "Quick Draw", "Water Pulse|Shell Side Arm|Confusion", 10165],
    ]],
    [[8040], [
      ["Drapion", [65], "Battle Armor", "X-Scissor|Poison Fang|Crunch|Ice Fang"],
      ["Galarian Weezing", [66], "Levitate", "Toxic|Heat Wave|Protect|Strange Steam", 10167],
      ["Scolipede", [66], "Poison Point", "Smart Strike|Poison Jab|Megahorn|Protect"],
      ["Galarian Slowbro", [67], "Quick Draw", "Scald|Shell Side Arm|Focus Blast|Psychic", 10165],
    ]],
    [[11200], [
      ["Galarian Slowking", [68], "Curious Medicine", "Scald|Eerie Spell|Power Gem|Blizzard", 10172],
      ["Galarian Weezing", [68], "Levitate", "Toxic|Heat Wave|Protect|Strange Steam", 10167],
      ["Drapion", [68], "Battle Armor", "X-Scissor|Poison Fang|Crunch|Ice Fang"],
      ["Scolipede", [69], "Poison Point", "Smart Strike|Poison Jab|Megahorn|Protect"],
      ["Galarian Slowbro", [70], "Quick Draw", "Scald|Shell Side Arm|Focus Blast|Psychic", 10165],
    ]],
  ]],
  ["Avery", "shield", [
    [[1440, 7200], [
      ["Abra", [10, 58], "Synchronize", "Confusion"],
      ["Galarian Slowpoke", [12, 60], "Gluttony", "Confusion|Acid", 10164],
    ]],
    [[2280, 7560], [
      ["Galarian Slowpoke", [18, 62], "Gluttony", "Acid|Confusion", 10164],
      ["Woobat", [18, 62], "Unaware", "Confusion|Air Cutter"],
      ["Kadabra", [19, 63], "Synchronize", "Psybeam|Swift"],
    ]],
    [[3000, 8040], [
      ["Galarian Ponyta", [23, 65], "Run Away", "Psybeam|Fairy Wind", 10162],
      ["Swoobat", [24, 66], "Unaware", "Confusion|Air Cutter"],
      ["Kadabra", [24, 66], "Synchronize", "Psybeam|Swift"],
      ["Galarian Slowbro", [25, 67], "Quick Draw", "Water Pulse|Shell Side Arm|Confusion", 10165],
    ]],
    [[8040], [
      ["Galarian Rapidash", [65], "Run Away", "Psychic|Mystical Fire|Quick Attack|Dazzling Gleam", 10163],
      ["Swoobat", [66], "Unaware", "Psychic|Air Slash|Energy Ball|Future Sight"],
      ["Alakazam", [66], "Synchronize", "Psychic|Shadow Ball|Tri Attack|Reflect"],
      ["Galarian Slowbro", [67], "Quick Draw", "Scald|Shell Side Arm|Focus Blast|Psychic", 10165],
    ]],
    [[11200], [
      ["Galarian Slowbro", [68], "Quick Draw", "Scald|Shell Side Arm|Focus Blast|Psychic", 10165],
      ["Galarian Rapidash", [68], "Run Away", "Psychic|Mystical Fire|Quick Attack|Dazzling Gleam", 10163],
      ["Swoobat", [68], "Unaware", "Psychic|Air Slash|Energy Ball|Future Sight"],
      ["Alakazam", [69], "Synchronize", "Psychic|Shadow Ball|Tri Attack|Reflect"],
      ["Galarian Slowking", [70], "Curious Medicine", "Scald|Eerie Spell|Power Gem|Blizzard", 10172],
    ]],
  ]],
];

const armorStages = [
  ['fields-of-honor', 'Fields of Honor', 'First_battle'],
  ['warm-up-tunnel', 'Warm-Up Tunnel', 'Second_battle'],
  ['master-dojo', 'Battle Court', 'Third_battle'],
  ['master-dojo', 'Battle Court rematch', 'Rematches'],
  ['master-dojo', 'Battle Court rematch', 'After_completing_the_Galarian_Star_Tournament'],
];
for (const [trainer, game, battles] of armorRivals) {
  for (const [i, [rewards, party]] of battles.entries()) {
    const [location, area, anchor] = armorStages[i];
    for (const [variant, reward] of rewards.entries()) {
      const team = party.map(([name, levels, ability, moves, id]) => ({
        ...m(name, levels[variant], ability, moves),
        ...(id ? {id} : {}),
      }));
      const conditions = rewards.length === 2
        ? [variant === 0 ? 'Before the Darkest Day' : 'After the Darkest Day']
        : [i === 3 ? 'Daily rematch after obtaining the rare League Card' : 'Daily rematch after completing the Galarian Star Tournament'];
      if (i === 2) conditions.push(game === 'sword' ? 'Two layers of Toxic Spikes on the player’s side' : 'Psychic Terrain at battle start');
      if (i === 2 || i === 3) conditions.push('Dynamax: Galarian Slowbro');
      if (i === 4 && game === 'shield') conditions.push('Dynamax: Galarian Slowking');
      add('the-isle-of-armor-' + game, location, area, trainer, i + 1, reward, trainer + '#' + anchor,
        team, null, conditions.join(' • '), {
          role: i === 4 ? 'Gym Leader' : 'Rival',
          extraSources: ['https://www.serebii.net/swordshield/klaraavery.shtml'],
        });
    }
  }
}

export const rivalBattles=Object.freeze(records);
export const rivalsAt=(location,game)=>records.filter(r=>(r.location===location||r.alternateLocations?.includes(location))&&r.games.includes(game));
export const rivalGamesAt=location=>[...new Set(records.filter(r=>r.location===location||r.alternateLocations?.includes(location)).flatMap(r=>r.games))];

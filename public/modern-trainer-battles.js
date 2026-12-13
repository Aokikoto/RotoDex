// Independently structured battle facts; source URLs are kept per encounter.
// No inferred abilities, items, rewards or moves.
const records=[];
const sv=['scarlet','violet'],sw=['sword','shield'],xy=['x','y'],la=['legends-arceus'];
const S='https://www.serebii.net/';
const mon=(line)=>{const [name,level,ability,moves,heldItem,teraType,id]=line.split('|');return {name,level:Number(level),...(ability?{ability}:{}),...(moves?{moves:moves.split(';').map(name=>({name}))}:{}),heldItem:heldItem||null,...(teraType?{teraType}:{}),...(id?{id:Number(id)}:{})};};
function add(games,location,area,name,order,source,lines,condition='',reward=null,extraSources=[]){
 records.push({games,location,area,name,order,source:S+source,extraSources,team:lines.trim().split('\n').map(mon),condition,reward});
}
const gym=(loc,name,order,team,condition='',reward=null,extra=[])=>add(sv,loc,'Gym battle',name,order,'scarletviolet/gyms.shtml',team,condition,reward,extra);
gym('cortondo','Katy',1,`Nymble|14|Swarm|Struggle Bug;Double Kick
Tarountula|14|Insomnia|Bug Bite;Assurance
Teddiursa|15|Pickup|Fury Cutter;Fury Swipes||Bug`,'',2700,['https://bulbapedia.bulbagarden.net/wiki/Katy']);
gym('artazon','Brassius',1,`Petilil|16|Own Tempo|Sleep Powder;Mega Drain
Smoliv|16|Early Bird|Tackle;Razor Leaf
Sudowoodo|17|Sturdy|Trailblaze;Rock Throw||Grass`,'',3060,['https://bulbapedia.bulbagarden.net/wiki/Brassius']);
gym('levincia','Iono',1,`Wattrel|23|Wind Power|Pluck;Quick Attack;Spark
Bellibolt|23|Electromorphosis|Water Gun;Spark
Luxio|23|Intimidate|Spark;Bite
Mismagius|24|Levitate|Charge Beam;Hex;Confuse Ray||Electric`);
gym('cascarrafa','Kofu',1,`Veluza|29|Mold Breaker|Slash;Pluck;Aqua Cutter
Wugtrio|29|Gooey|Mud-Slap;Water Pulse;Headbutt
Crabominable|30|Iron Fist|Crabhammer;Rock Smash;Slam||Water`);
gym('medali','Larry',1,`Komala|35|Comatose|Yawn;Sucker Punch;Slam
Dudunsparce|35|Serene Grace|Hyper Drill;Drill Run;Glare
Staraptor|36|Intimidate|Facade;Aerial Ace||Normal`);
gym('montenevera','Ryme',1,`Banette|41|Insomnia|Icy Wind;Sucker Punch;Shadow Sneak
Mimikyu|41|Disguise|Light Screen;Shadow Sneak;Slash
Houndstone|41|Sand Rush|Play Rough;Crunch;Phantom Force
Toxtricity|42|Punk Rock|Discharge;Hex;Hyper Voice||Ghost`,'Double battle');
gym('alfornada','Tulip',1,`Farigiraf|44|Armor Tail|Crunch;Zen Headbutt;Reflect
Gardevoir|44|Synchronize|Psychic;Dazzling Gleam;Energy Ball
Espathra|44|Opportunist|Psychic;Quick Attack;Shadow Ball
Florges|45|Flower Veil|Psychic;Moonblast;Petal Blizzard||Psychic`);
gym('glaseado-mountain','Grusha',1,`Frosmoth|47|Shield Dust|Blizzard;Bug Buzz;Tailwind
Beartic|47|Snow Cloak|Aqua Jet;Icicle Crash;Earthquake
Cetitan|47|Thick Fat|Ice Spinner;Liquidation;Ice Shard
Altaria|48|Natural Cure|Ice Beam;Dragon Pulse;Moonblast;Hurricane||Ice`);
function pal(name,order,team,area='Elite Four'){
 add(sv,'pokemon-league',area,name,order,'scarletviolet/elitefour.shtml',team);
 if(name==='Hassel')Object.assign(records.at(-1),{
  battleKind:'Elite Four Battle',encounterLocation:'Pokémon League',sourcedRival:true,
 });
}
pal('Rika',1,`Whiscash|57|Oblivious|Muddy Water;Earth Power;Blizzard;Future Sight
Camerupt|57|Magma Armor|Earth Power;Fire Blast;Flash Cannon;Yawn
Donphan|57|Sturdy|Earthquake;Stone Edge;Iron Head;Poison Jab
Dugtrio|57|Sand Veil|Earthquake;Rock Slide;Sucker Punch;Sandstorm
Clodsire|58|Water Absorb|Earthquake;Liquidation;Toxic;Protect||Ground`);
pal('Poppy',1,`Copperajah|58|Sheer Force|High Horsepower;Play Rough;Heavy Slam;Stealth Rock
Magnezone|58|Sturdy|Discharge;Flash Cannon;Light Screen;Tri Attack
Bronzong|58|Levitate|Iron Head;Zen Headbutt;Rock Blast;Earthquake
Corviknight|58|Pressure|Brave Bird;Iron Head;Body Press;Iron Defense
Tinkaton|59|Mold Breaker|Play Rough;Gigaton Hammer;Brick Break;Stone Edge||Steel`);
pal('Larry',2,`Tropius|59|Chlorophyll|Air Slash;Solar Beam;Dragon Pulse;Sunny Day
Oricorio|59|Dancer|Revelation Dance;Air Slash;Teeter Dance;Icy Wind
Altaria|59|Natural Cure|Moonblast;Flamethrower;Ice Beam;Dragon Pulse
Staraptor|59|Intimidate|Facade;Brave Bird;Close Combat;Thief
Flamigo|60|Scrappy|Brave Bird;Close Combat;Throat Chop;Liquidation||Flying`);
pal('Hassel',1,`Noivern|60|Infiltrator|Air Slash;Dragon Pulse;Super Fang;Hyper Voice
Haxorus|60|Mold Breaker|Dragon Claw;Crunch;Iron Head;Rock Tomb
Dragalge|60|Poison Point|Sludge Bomb;Dragon Pulse;Hydro Pump;Thunderbolt
Flapple|60|Ripen|Dragon Rush;Seed Bomb;Aerial Ace;Leech Seed
Baxcalibur|61|Thermal Exchange|Icicle Crash;Brick Break;Glaive Rush||Dragon`);
pal('Geeta',1,`Espathra|61|Opportunist|Lumina Crash;Dazzling Gleam;Quick Attack;Reflect
Gogoat|61|Sap Sipper|Horn Leech;Zen Headbutt;Play Rough;Bulk Up
Veluza|61|Mold Breaker|Aqua Jet;Liquidation;Psycho Cut;Ice Fang
Avalugg|61|Own Tempo|Avalanche;Crunch;Earthquake;Body Press
Kingambit|61|Supreme Overlord|Iron Head;Kowtow Cleave;Zen Headbutt;Stone Edge
Glimmora|62|Toxic Debris|Tera Blast;Sludge Wave;Earth Power;Dazzling Gleam||Rock`,'Champion Assessment');
const gal=(loc,name,team,condition='',games=sw)=>add(games,loc,'Gym battle',name,1,'swordshield/gyms.shtml',team,condition);
gal('turffield','Milo',`Gossifleur|19||Magical Leaf;Round;Rapid Spin
Eldegoss|20||Magical Leaf;Leafage;Round`,'Dynamax: Eldegoss');
gal('hulbury','Nessa',`Goldeen|22||Water Pulse;Whirlpool;Horn Attack;Agility
Arrokuda|23||Aqua Jet;Bite;Whirlpool;Fury Attack
Drednaw|24||Razor Shell;Water Gun;Bite;Headbutt`,'Dynamax: Drednaw');
gal('motostoke','Kabu',`Ninetales|25||Will-O-Wisp;Fire Spin;Quick Attack;Ember
Arcanine|25||Will-O-Wisp;Flame Wheel;Bite;Agility
Centiskorch|27||Flame Wheel;Coil;Bug Bite;Smokescreen`,'Gigantamax: Centiskorch');
gal('stow-on-side','Bea',`Hitmontop|34||Triple Kick;Quick Attack;Counter;Revenge
Pangoro|34||Bullet Punch;Circle Throw;Night Slash;Work Up
Sirfetch'd|35||Detect;Swords Dance;Brutal Swing;Revenge
Machamp|36||Scary Face;Revenge;Knock Off;Strength`,'Gigantamax: Machamp',['sword']);
gal('stow-on-side','Allister',`Yamask (Galarian)|34||Brutal Swing;Hex;Disable|||10179
Mimikyu|34||Shadow Sneak;Baby-Doll Eyes;Hone Claws;Slash
Cursola|35||Ancient Power;Curse;Hex
Gengar|36||Venoshock;Hex;Hypnosis;Payback`,'Gigantamax: Gengar',['shield']);
gal('ballonlea','Opal',`Weezing (Galarian)|36||Sludge;Fairy Wind;Tackle|||10167
Mawile|36||Draining Kiss;Crunch;Iron Defense;Astonish
Togekiss|37||Air Slash;Draining Kiss;Ancient Power
Alcremie|38||Draining Kiss;Acid Armor;Sweet Kiss`,'Gigantamax: Alcremie');
gal('circhester','Gordie',`Barbaracle|40||Shell Smash;Rock Tomb;Razor Shell
Shuckle|40||Power Split;Stone Edge;Struggle Bug;Rock Tomb
Stonjourner|41||Stealth Rock;Rock Tomb;Body Slam;Wonder Room
Coalossal|42||Tar Shot;Stealth Rock;Heat Crash;Rock Tomb`,'Gigantamax: Coalossal',['sword']);
gal('circhester','Melony',`Frosmoth|40||Icy Wind;Feather Dance;Bug Buzz;Hail
Darmanitan (Galarian)|40||Icicle Crash;Headbutt;Taunt;Fire Fang|||10177
Eiscue|41||Amnesia;Freeze-Dry;Hail;Icy Wind
Lapras|42||Icy Wind;Ice Beam;Surf;Sing`,'Gigantamax: Lapras',['shield']);
gal('spikemuth','Piers',`Scrafty|44||Fake Out;Sand Attack;Brick Break;Payback
Malamar|45||Night Slash;Foul Play;Psycho Cut;Payback
Skuntank|45||Sucker Punch;Screech;Toxic;Snarl
Obstagoon|46||Obstruct;Throat Chop;Counter;Shadow Claw`,'No Dynamax');
gal('hammerlocke','Raihan',`Gigalith|46||Stealth Rock;Sand Tomb;Rock Blast;Body Press
Flygon|47||Thunder Punch;Breaking Swipe;Crunch;Steel Wing
Sandaconda|46||Protect;Glare;Fire Fang;Earth Power
Duraludon|48||Breaking Swipe;Body Press;Stone Edge;Iron Head`,'Double battle • Gigantamax: Duraludon');
function kalosEliteFour(name,chamber,team){
 add(xy,'kalos-pokemon-league','Elite Four',name,1,'xy/elitefour.shtml',team,
  'Challenge the Elite Four in any order. The same team returns on subsequent League challenges.',13000,
  ['https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_League_(Kalos)#'+chamber.replace(' ','_')]);
 Object.assign(records.at(-1),{
  battleKind:'Elite Four Battle',encounterLocation:chamber,alternateLocations:['Pokémon League'],storyOrder:1,
 });
}
kalosEliteFour('Malva','Blazing Chamber',`Pyroar|63|Rivalry|Hyper Voice;Noble Roar;Flamethrower;Wild Charge
Torkoal|63|White Smoke|Curse;Flame Wheel;Stone Edge;Earthquake
Chandelure|63|Flame Body|Flamethrower;Confuse Ray;Confide;Shadow Ball
Talonflame|65|Flame Body|Quick Attack;Brave Bird;Flare Blitz;Flail`);
kalosEliteFour('Wikstrom','Ironworks Chamber',`Klefki|63|Prankster|Spikes;Torment;Dazzling Gleam;Flash Cannon
Probopass|63|Sturdy|Power Gem;Earth Power;Flash Cannon;Discharge
Scizor|63|Technician|X-Scissor;Iron Head;Bullet Punch;Night Slash
Aegislash|65|Stance Change|Sacred Sword;Iron Head;King's Shield;Shadow Claw`);
kalosEliteFour('Drasna','Dragonmark Chamber',`Dragalge|63|Poison Point|Sludge Bomb;Surf;Thunderbolt;Dragon Pulse
Altaria|63|Natural Cure|Dragon Pulse;Moonblast;Sing;Cotton Guard
Druddigon|63|Rough Skin|Dragon Tail;Revenge;Retaliate;Chip Away
Noivern|65|Frisk|Air Slash;Dragon Pulse;Flamethrower;Super Fang`);
records.at(-1).extraSources.push('https://wiki.pokemonwiki.com/wiki/ドラセナ','https://www.pokewiki.de/Dracena');
kalosEliteFour('Siebold','Flood Chamber',`Clawitzer|63|Mega Launcher|Dragon Pulse;Water Pulse;Aura Sphere;Dark Pulse
Starmie|63|Illuminate|Psychic;Light Screen;Surf;Dazzling Gleam
Gyarados|63|Intimidate|Waterfall;Ice Fang;Dragon Dance;Earthquake
Barbaracle|65|Tough Claws|Stone Edge;Razor Shell;Cross Chop;X-Scissor`);
add(xy,'kalos-pokemon-league','Champion','Diantha',1,'xy/elitefour.shtml',`Hawlucha|64|Limber|Poison Jab;Flying Press;Swords Dance;X-Scissor
Tyrantrum|65|Strong Jaw|Head Smash;Dragon Claw;Earthquake;Crunch
Aurorus|65|Refrigerate|Thunder;Blizzard;Reflect;Light Screen
Gourgeist|65|Pickup|Trick-or-Treat;Phantom Force;Seed Bomb;Shadow Sneak
Goodra|66|Sap Sipper|Focus Blast;Dragon Pulse;Fire Blast;Muddy Water
Gardevoir|68|Synchronize|Thunderbolt;Moonblast;Psychic;Shadow Ball|Gardevoirite`,'Mega Gardevoir gains Pixilate');
function volo(loc,area,order,team,condition=''){
 add(la,loc,area,'Volo',order,'legendsarceus/volo.shtml',team,condition,null,['https://bulbapedia.bulbagarden.net/wiki/Volo']);
 const battle=records.at(-1);
 battle.role=order<3?'Ginkgo Guild Member':'Pokémon Wielder';
 battle.encounterLocation=['Jubilife Village','Solaceon Ruins','Temple of Sinnoh'][Math.min(order,3)-1];
 battle.battleKind=['First Battle','Second Battle','Final Battle (Volo’s Team)',
  'Final Battle (Giratina Altered Forme)','Final Battle (Giratina Origin Forme)'][order-1];
 battle.sourcedRival=true;
}
volo('jubilife-village','First encounter',1,`Togepi|5||Tackle`);
volo('hisui-solaceon-ruins','Solaceon Ruins',2,`Togepi|22||Calm Mind;Draining Kiss;Tackle
Gible|22||Twister;Bulldoze`);
volo('temple-of-sinnoh','Final battle — party',3,`Spiritomb|68||Hypnosis;Dark Pulse;Extrasensory;Shadow Ball
Roserade|68||Poison Jab;Petal Dance;Spikes
Togekiss|68||Calm Mind;Moonblast;Extrasensory;Air Slash
Arcanine (Hisuian)|68||Raging Fury;Crunch;Rock Slide|||10230
Lucario|68||Close Combat;Crunch;Bulk Up;Bullet Punch
Garchomp|68||Dragon Claw;Earth Power;Slash;Iron Head`,'Phase 1 of 3 • No healing between phases');
volo('temple-of-sinnoh','Final battle — Giratina Altered Forme',4,`Giratina|70||Aura Sphere;Dragon Claw;Earth Power;Shadow Force|||487`,'Phase 2 of 3 • Immediately after Volo’s party');
volo('temple-of-sinnoh','Final battle — Giratina Origin Forme',5,`Giratina (Origin Forme)|70||Aura Sphere;Dragon Claw;Earth Power;Shadow Force|||10007`,'Phase 3 of 3 • Immediately after Altered Forme');
export const modernBattles=Object.freeze(records);

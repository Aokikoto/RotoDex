import {frlgLeagueInitial,frlgLeagueUpgrade,frlgLeagueGuide} from '../public/kanto-league-access.js';

const guide='https://bulbapedia.bulbagarden.net/wiki/Blue_(game)/FireRed_and_LeafGreen';
const walkthrough='https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/';
const publishedStages={
 'pallet-town':{publishedSource:guide+'#First_battle',sources:[walkthrough+'Part_1#Rival_Battle_1']},
 329:{
  publishedSource:guide+'#Second_battle_(optional)',
  sources:[walkthrough+'Part_2#Rival_Battle_2','https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_22#Optional_battle_3'],
 },
 'cerulean-city':{
  publishedSource:guide+'#Third_battle',
  sources:[walkthrough+'Part_5#Rival_Battle_3','https://www.pokepedia.fr/Azuria#Troisième_génération_3'],
  abilities:{2:'Guts'},
 },
 'ss-anne':{
  publishedSource:guide+'#Fourth_battle',
  sources:[walkthrough+'Part_6#S.S._Anne','https://www.pokepedia.fr/L%27Oc%C3%A9ane#Troisième_génération_2','https://bulbapedia.bulbagarden.net/wiki/S.S._Anne#In_the_core_series_games'],
  abilities:{1:'Guts'},
 },
 'pokemon-tower':{
  publishedSource:guide+'#Fifth_battle',
  sources:[walkthrough+'Part_8#Rival_Battle_5','https://bulbapedia.bulbagarden.net/wiki/Pokémon_Tower#2F_2'],
 },
 'silph-co':{publishedSource:guide+'#Sixth_battle',sources:[walkthrough+'Part_11#Silph_Co.']},
 435:{publishedSource:guide+'#Seventh_battle',sources:['https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_22#Mandatory_battle_3']},
 438:{publishedSource:guide+'#Eighth_battle_(Champion)',sources:[frlgLeagueGuide]},
 739:{publishedSource:guide+'#Ninth_battle_(Champion,_post-Sevii)',sources:[frlgLeagueGuide,'https://bulbapedia.bulbagarden.net/wiki/Celio']},
};
const pokearth='https://www.serebii.net/pokearth/kanto/3rd/';
// Each group starts with the battle where Blue chose Squirtle.
const stages=[
 [326,'pallet-town','Professor Oak’s Laboratory','First Battle','pallettown',5,
  'After choosing your starter, Blue challenges you in the lab. The story continues whether you win or lose.'],
 [329,'kanto-route-22','Kanto Route 22','Optional Early Battle','route22',9,
  'West of Viridian City. Available after delivering Oak’s Parcel, before the Boulder Badge, and even after earning it until you battle Blue in Cerulean City.'],
 [332,'cerulean-city','Cerulean City','North Exit Battle','route24',18,
  'Blue challenges you at the north exit before Nugget Bridge. After the battle, he gives you the Fame Checker.'],
 [426,'ss-anne','S.S. Anne, 2F','Rival Battle','ssanne',20,
  'Get the S.S. Ticket from Bill at Sea Cottage on Route 25. Blue waits outside the captain’s quarters on 2F. This fight becomes unavailable if you reach Lavender Town before battling Blue here.'],
 [429,'pokemon-tower','Pokémon Tower, 2F','Rival Battle','pokemontower',25,
  'Battle Blue on 2F when you first reach Lavender Town, or return later when you are ready to clear Pokémon Tower.'],
 [432,'silph-co','Silph Co., 7F','Rival Battle','silphco',40,
  'Rescue Mr. Fuji in Pokémon Tower. Use the Card Key to unlock the central room on 3F and take its warp panel to Blue on 7F.'],
 [435,'kanto-route-22','Kanto Route 22','Mandatory Battle (after the Earth Badge)','route22',53,
  'West of Viridian City. Required on the way to the Pokémon League after you defeat Giovanni at Viridian Gym.'],
 [438,'indigo-plateau','Indigo Plateau','Champion Battle','indigoplateau',63,
  'Defeat the Elite Four to challenge Blue in the Champion’s room. '+frlgLeagueInitial],
 [739,'indigo-plateau','Indigo Plateau','Champion Rematch','indigoplateau',75,
  frlgLeagueUpgrade+' • Defeat the Elite Four to challenge Blue in the Champion’s room.'],
];

export const isFrlg=game=>game==='firered'||game==='leafgreen';
const starters=['Charmander','Squirtle','Bulbasaur'];
const bySlot=new Map();
const byReference=new Map();
for(const [first,key,area,kind,page,level,note] of stages){
 const source=pokearth+page+'.shtml';
 const role=kind.startsWith('Champion')?'Champion':'Pokémon Trainer';
 const published=publishedStages[first]??publishedStages[key];
 const common={key,area,kind,role,note,...published,sources:[...published.sources,source]};
 byReference.set(source+'|'+level,common);
 for(const [offset,starter] of starters.entries()){
  const condition=['Player chose '+starter,note].filter(Boolean).join(' • ');
  bySlot.set(String(first+offset),{...common,condition,starter,alias:'Blue',encounterLocation:area,verified:true});
 }
}

export const frlgBlueArchiveBattle=id=>bySlot.get(String(id));
export const frlgBlueReferenceBattle=(source,team)=>byReference.get(source+'|'+Math.max(...team.map(mon=>mon.level)));

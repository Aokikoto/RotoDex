import {frlgLeagueInitial,frlgLeagueUpgrade,frlgLeagueGuide} from '../public/kanto-league-access.js';

// Each row starts at the Squirtle-opponent slot in pret/pokefirered's opponents.h.
const scripts='https://github.com/pret/pokefirered/blob/ce6406d8c2eaf46d543c8a2606de0c3cb1951982/data/maps/';
const guide='https://bulbapedia.bulbagarden.net/wiki/Blue_(game)/FireRed_and_LeafGreen';
const walkthrough='https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/';
const publishedStages={
 'ss-anne':{
  publishedSource:guide+'#Fourth_battle',
  sources:[walkthrough+'Part_6#S.S._Anne','https://www.pokepedia.fr/L%27Oc%C3%A9ane#Troisième_génération_2','https://bulbapedia.bulbagarden.net/wiki/S.S._Anne#In_the_core_series_games'],
  abilities:{1:'Guts'},
 },
 'silph-co':{publishedSource:guide+'#Sixth_battle',sources:[walkthrough+'Part_11#Silph_Co.']},
 438:{publishedSource:guide+'#Eighth_battle_(Champion)',sources:[frlgLeagueGuide]},
 739:{publishedSource:guide+'#Ninth_battle_(Champion,_post-Sevii)',sources:[frlgLeagueGuide,'https://bulbapedia.bulbagarden.net/wiki/Celio']},
};
const pokearth='https://www.serebii.net/pokearth/kanto/3rd/';
const stages=[
 [326,'PalletTown_ProfessorOaksLab','pallet-town','Professor Oak’s Laboratory','First Battle','pallettown',5],
 [329,'Route22','kanto-route-22','Kanto Route 22','Optional Early Battle','route22',9,
  'West of Viridian City. Available before the Boulder Badge and until you battle Blue in Cerulean City.'],
 [332,'CeruleanCity','cerulean-city','Cerulean City','Nugget Bridge Battle','route24',18],
 [426,'SSAnne_2F_Corridor','ss-anne','S.S. Anne, 2F','Rival Battle','ssanne',20,
  'Get the S.S. Ticket from Bill at Sea Cottage on Route 25. Blue waits outside the captain’s quarters on 2F. This fight becomes unavailable if you reach Lavender Town before battling Blue here.'],
 [429,'PokemonTower_2F','pokemon-tower','Pokémon Tower, 2F','Rival Battle','pokemontower',25],
 [432,'SilphCo_7F','silph-co','Silph Co., 7F','Rival Battle','silphco',40,
  'Rescue Mr. Fuji in Pokémon Tower. Use the Card Key to unlock the central room on 3F and take its warp panel to Blue on 7F.'],
 [435,'Route22','kanto-route-22','Kanto Route 22','Mandatory Battle (after the Earth Badge)','route22',53,
  'West of Viridian City. Required on the way to the Pokémon League after you defeat Giovanni at Viridian Gym.'],
 [438,'PokemonLeague_ChampionsRoom','indigo-plateau','Indigo Plateau','Champion Battle','indigoplateau',63,
  'Defeat the Elite Four to challenge Blue in the Champion’s room. '+frlgLeagueInitial],
 [739,'PokemonLeague_ChampionsRoom','indigo-plateau','Indigo Plateau','Champion Rematch','indigoplateau',75,
  frlgLeagueUpgrade+' • Defeat the Elite Four to challenge Blue in the Champion’s room.'],
];

export const isFrlg=game=>game==='firered'||game==='leafgreen';
const starters=['Charmander','Squirtle','Bulbasaur'];
const bySlot=new Map();
const byReference=new Map();
for(const [first,map,key,area,kind,page,level,note] of stages){
 const source=pokearth+page+'.shtml';
 const role=kind.startsWith('Champion')?'Champion':'Pokémon Trainer';
 const published=publishedStages[first]??publishedStages[key];
 const provenance=published?
  {...published,sources:[...published.sources,source]}:
  {sources:[scripts+map+'/scripts.inc',guide,source]};
 const common={key,area,kind,role,note,...provenance};
 byReference.set(source+'|'+level,common);
 for(const [offset,starter] of starters.entries()){
  const condition=['Player chose '+starter,note].filter(Boolean).join(' • ');
  bySlot.set(String(first+offset),{...common,condition,starter,alias:'Blue',encounterLocation:area,verified:true});
 }
}

export const frlgBlueArchiveBattle=id=>bySlot.get(String(id));
export const frlgBlueReferenceBattle=(source,team)=>byReference.get(source+'|'+Math.max(...team.map(mon=>mon.level)));

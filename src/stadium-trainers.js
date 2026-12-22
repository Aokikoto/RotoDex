import {stadiumGames} from './game-covers.js';
import {titledTrainer,trainerLookupKey} from './trainer-roles.js';
import {stadiumTrainerData} from './stadium-trainer-data.js';

const sharedRoles=new Set(['Gym Leader','Elite Four','Champion','Rival']);
const slug=value=>String(value).normalize('NFKD').replace(/\p{M}/gu,'')
 .replace(/♀/g,' female').replace(/♂/g,' male').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const games=new Map(Object.entries(stadiumGames).map(([game,{name}])=>[game,{
 version:{key:game,name},opponents:new Map(),aliases:new Map(),
}]));

for(const [game,mode,venue,round,division,match,name,role,source,party,starter] of stadiumTrainerData){
 const {version,opponents,aliases}=games.get(game);
 const title=titledTrainer(name,role);
 const shared=sharedRoles.has(role)||name==='Red'&&role==='Pokémon Trainer'||
  role==='Team Rocket Executive'&&['Ariana','Archer'].includes(name);
 const lookup=shared?trainerLookupKey(name):game+'-'+slug(title);
 const key=slug(venue||mode);
 const stage=[round&&'Round '+round,division,match].filter(Boolean).join(' · ');
 const battleLabel=[stage,venue||mode].filter(Boolean).join(' — ');
 const encounter='stadium:'+game+':'+slug([mode,venue,stage].filter(Boolean).join(' '))+':'+lookup;
 const battle=starter?encounter+':'+slug(starter):encounter;
 const scaling=mode==='Gym Leader Castle'?'Base levels shown. Opponent levels can scale to the highest level on your team.':null;
 const condition=mode==='Challenge Cup'?'This opponent’s team is generated for the challenge.'
  :[starter?'Player chose '+starter:null,scaling].filter(Boolean).join(' · ');
 const team=party.map(([name,id,level,heldItem,moves])=>({name,id,level,heldItem,moves:moves.split('|').filter(Boolean)}));
 const location=venue&&!venue.includes(mode)?mode+' · '+venue:venue??mode;
 const t={name,role,source,condition,team,starter,encounterLocation:location,stadium:true};
 const record={key,v:version,t,battle,battleLabel,choiceLabel:battleLabel,headerLabel:battleLabel,verified:true,
  ...(starter?{encounterKey:encounter}:{})};
 if(!opponents.has(lookup)){
  opponents.set(lookup,[]);
  if(!shared)aliases.set(slug(title),lookup);
 }
 opponents.get(lookup).push(record);
}

export const stadiumTrainerNames=game=>[...(games.get(game)?.opponents.keys()??[])];
export function stadiumTrainerBattles(name,game){
 const directory=games.get(game);
 if(!directory)return [];
 const lookup=trainerLookupKey(name);
 return directory.opponents.get(lookup)??directory.opponents.get(directory.aliases.get(slug(name)))??[];
}

export function stadiumTrainerTitle(name,game){
 const opponent=stadiumTrainerBattles(name,game)[0]?.t;
 if(!opponent)return;
 const title=titledTrainer(opponent.name,opponent.role);
 return name.startsWith(game+'-')?title+' ('+(game==='stadium'?'Stadium':'Stadium 2')+')':title;
}

import {seviiTrainerTowerCards} from '../public/sevii-trainer-tower-cards.js';
import {titledTrainer} from './trainer-roles.js';

const editions=['firered','leafgreen'];
const sourceHost='https://bulbapedia.bulbagarden.net';
const tower='Trainer Tower';
const scale='Opponent levels match your highest-level Pokémon.';
const exactKey=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9♀♂]/g,'');
const slotKey=mon=>exactKey(mon.name)+'|'+exactKey(mon.heldItem);
const signature=team=>JSON.stringify(team.map(slotKey).sort());
const internationalParties=new Map();

export const trainerTowerCardOpponents=[];
for(const [card,path,mode,international,floors] of seviiTrainerTowerCards){
 for(const [floor,parties] of floors)for(const [name,role,party] of parties){
  const source=sourceHost+path+'#'+floor;
  const team=party.map(([name,ability,heldItem,moves])=>({
   name,level:null,ability,heldItem,moves:moves?moves.split('|').map(name=>({name})):[],
  }));
  const incomplete=mode!=='Knockout'&&team.length<2?'One of two Pokémon documented.':'';
  const condition=[`Japanese e-Reader card ${card}. Scan the card into this floor.`,scale,incomplete].filter(Boolean).join(' ');
  trainerTowerCardOpponents.push([`${card}:${floor}:${name}`,editions,name,role,tower,
   `Japanese e-Reader ${mode} · ${floor}`,null,null,source,condition,true,team]);
  for(const [internationalFloor,internationalMode] of international){
   if(internationalFloor!==floor)continue;
   const key=[exactKey(titledTrainer(name,role)),internationalMode+' Mode · '+floor,signature(team)].join('|');
   if(!internationalParties.has(key))internationalParties.set(key,[]);
   internationalParties.get(key).push({team,source});
  }
 }
}

export function internationalTowerDetails(name,role,course,team){
 const key=[exactKey(titledTrainer(name,role)),course,signature(team)].join('|');
 const matches=internationalParties.get(key)??[];
 if(matches.length!==1)return null;
 const [match]=matches;
 const bySlot=new Map(match.team.map(mon=>[slotKey(mon),mon]));
 if(bySlot.size!==team.length)return null;
 return {source:match.source,team:team.map(mon=>bySlot.get(slotKey(mon)))};
}

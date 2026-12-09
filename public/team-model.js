export const emptySlot=()=>({pokemon:null,level:50,ability:'',item:'',nature:'',moves:['','','','']});
export function moveOptions(pokemon,game){
 const groups=typeof game==='string'?new Set([game]):game?.groups;
 return (pokemon?.moves??[]).filter(row=>
  (!groups||row.version_group_details?.some(detail=>groups.has(detail.version_group?.name)))&&
  (!game?.moves||game.moves.has(row.move.name)),
 ).map(row=>row.move.name).sort();
}
export function formatName(s){return String(s??'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());}

const searchKey=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/♀/g,'f').replace(/♂/g,'m').replace(/[^\p{L}\p{N}]/gu,'');

export function teamChoices(rows){
 return rows.map(([value,id,name,aliases])=>({
  value,name:name??formatName(value),keys:[value,id,name,...(aliases?.split(' ')??[])].map(searchKey).filter(Boolean),
 })).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}));
}

export function teamHeldItemChoices(catalog){
 const legacy=catalog['team-legacy-items']??[];
 const keys=new Set([...(catalog['team-held-items']??[]),...legacy.map(([key])=>key)]);
 const items=[...catalog.item,...legacy].filter(([key])=>keys.delete(key));
 const [noItem]=teamChoices([['',null,'No held item','none']]);
 return [noItem,...teamChoices(items)];
}

export function teamGameId(games,version){
 if(Object.hasOwn(games,version))return version;
 return Object.keys(games).find(key=>games[key].groups.includes(version))??'';
}

export function teamGameScope(key,game,types,abilityData,catalog){
 const [,roster,moveRows]=types.games[key];
 const typeNames=Object.fromEntries(Object.entries(types.types).map(([name,[id]])=>[id,name]));
 const pokemon=new Map(roster.map(([id,...ids])=>[types.pokemon[id][1],ids.map(type=>({type:{name:typeNames[type]}}))]));
 const groups=new Set(game.groups);
 const moves=new Set(moveRows.map(([id])=>types.moves[id][1]));
 const abilities=new Map();
 if(game.abilities){
  const names=new Map(catalog.ability.map(([name,id])=>[id,name]));
  for(const [id,records] of Object.entries(abilityData.abilities)){
   const name=names.get(id);
   if(!name)continue;
   for(const group of groups)for(const pokemonId of records[group]?.flat()??[]){
    if(!abilities.has(pokemonId))abilities.set(pokemonId,new Set());
    abilities.get(pokemonId).add(name);
   }
  }
 }
 const itemKeys=new Set(game.items);
 const items=catalog.itemChoices.filter(choice=>!choice.value||itemKeys.has(choice.value));
 return {...game,pokemon,groups,moves,abilityByPokemon:abilities,items,natures:new Set(catalog.nature.map(choice=>choice.value))};
}

export function abilityOptions(pokemon,game){
 if(game)return [...(game.abilityByPokemon.get(Number(pokemon.id))??[])].sort();
 return (pokemon.abilities??[]).map(row=>row.ability.name);
}

export function gameTeamSlot(slot,game){
 if(!game||!slot.pokemon)return slot;
 const types=game.pokemon.get(slot.pokemon.name);
 if(!types)return {...slot,pokemon:null};
 const moves=new Set(moveOptions(slot.pokemon,game));
 const itemKey=searchKey(slot.item);
 const item=itemKey&&game.items.find(choice=>choice.value&&[choice.value,choice.name].some(value=>searchKey(value)===itemKey));
 return {
  ...slot,pokemon:{...slot.pokemon,types},
  ability:abilityOptions(slot.pokemon,game).includes(slot.ability)?slot.ability:'',
  item:item?.name??'',nature:game.generation>=3&&game.natures.has(searchKey(slot.nature))?searchKey(slot.nature):'',
  moves:slot.moves.map(move=>moves.has(move)?move:''),
 };
}

export function searchTeamChoices(choices,input){
 const query=searchKey(input);
 if(!query)return choices;
 const exact=[],prefix=[],partial=[];
 for(const choice of choices){
  if(choice.keys.includes(query))exact.push(choice);
  else if(choice.keys.some(key=>key.startsWith(query)))prefix.push(choice);
  else if(choice.keys.some(key=>key.includes(query)))partial.push(choice);
 }
 return [...exact,...prefix,...partial];
}

export function exportTeam(slots){return slots.filter(s=>s.pokemon).map(s=>[formatName(s.pokemon.name)+(s.item?' @ '+s.item:''),s.ability?'Ability: '+formatName(s.ability):'', 'Level: '+s.level,s.nature?formatName(s.nature)+' Nature':'',...s.moves.filter(Boolean).map(m=>'- '+formatName(m))].filter(Boolean).join('\n')).join('\n\n');}
export function teamTypes(slots){const counts={};for(const s of slots)for(const t of s.pokemon?.types??[]){const key=t.type.name;counts[key]=(counts[key]??0)+1;}return counts;}

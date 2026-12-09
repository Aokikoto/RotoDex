export const emptySlot=()=>({pokemon:null,level:50,ability:'',item:'',nature:'',moves:['','','','']});
export function moveOptions(pokemon,game){return (pokemon?.moves??[]).filter(x=>!game||x.version_group_details?.some(v=>v.version_group?.name===game)).map(x=>x.move.name).sort();}
export function formatName(s){return String(s??'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());}

const searchKey=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/♀/g,'f').replace(/♂/g,'m').replace(/[^\p{L}\p{N}]/gu,'');

export function teamChoices(rows){
 return rows.map(([value,id,name,aliases])=>({
  value,name:name??formatName(value),keys:[value,id,name,...(aliases?.split(' ')??[])].map(searchKey).filter(Boolean),
 })).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}));
}

export function teamHeldItemChoices(catalog){
 const keys=new Set(catalog['team-held-items']);
 const items=catalog.item.filter(([key])=>keys.delete(key));
 const [noItem]=teamChoices([['',null,'No held item','none']]);
 return [noItem,...teamChoices(items)];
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

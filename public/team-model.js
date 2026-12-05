export const emptySlot=()=>({pokemon:null,level:50,ability:'',item:'',nature:'',moves:['','','','']});
export function moveOptions(pokemon,game){return (pokemon?.moves??[]).filter(x=>!game||x.version_group_details?.some(v=>v.version_group?.name===game)).map(x=>x.move.name).sort();}
export function formatName(s){return String(s??'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());}
export function exportTeam(slots){return slots.filter(s=>s.pokemon).map(s=>[formatName(s.pokemon.name)+(s.item?' @ '+s.item:''),s.ability?'Ability: '+formatName(s.ability):'', 'Level: '+s.level,s.nature?formatName(s.nature)+' Nature':'',...s.moves.filter(Boolean).map(m=>'- '+formatName(m))].filter(Boolean).join('\n')).join('\n\n');}
export function teamTypes(slots){const counts={};for(const s of slots)for(const t of s.pokemon?.types??[]){const key=t.type.name;counts[key]=(counts[key]??0)+1;}return counts;}

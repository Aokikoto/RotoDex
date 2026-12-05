// Factual fields from PokeFeur's English vanilla exports (pinned snapshot).
// Archive slots can be unused, allies, or version-inapplicable. Locations are not generally supplied.
// Verified Alola encounters below are cross-referenced to Serebii and Bulbapedia.
import {titledTrainer} from './trainer-roles.js';
import data0 from './modern-archive/x.js';
import data1 from './modern-archive/y.js';
import data2 from './modern-archive/omega-ruby.js';
import data3 from './modern-archive/alpha-sapphire.js';
import data4 from './modern-archive/sun.js';
import data5 from './modern-archive/moon.js';
import data6 from './modern-archive/ultra-sun.js';
import data7 from './modern-archive/ultra-moon.js';
import data8 from './modern-archive/sword.js';
import data9 from './modern-archive/shield.js';
import data10 from './modern-archive/scarlet.js';
import data11 from './modern-archive/violet.js';
const datasets={"x":data0,"y":data1,"omega-ruby":data2,"alpha-sapphire":data3,"sun":data4,"moon":data5,"ultra-sun":data6,"ultra-moon":data7,"sword":data8,"shield":data9,"scarlet":data10,"violet":data11};
const files={"x":"pokemon_x_usa_en_ja_fr_de_es_it_ko_decrypted","y":"pokemon_y_usa_en_ja_fr_de_es_it_ko","omega-ruby":"pokemon_omega_ruby_usa_en_ja_fr_de_es_it_ko_rev_2","alpha-sapphire":"pokemon_alpha_sapphire_usa_en_ja_fr_de_es_it_ko_rev_2","sun":"pokemon_sun_usa_en_ja_fr_de_es_it_zh_ko","moon":"pokemon_moon_usa_en_ja_fr_de_es_it_zh_ko","ultra-sun":"pokemon_ultra_sun_usa_en_ja_fr_de_es_it_zh_ko","ultra-moon":"pokemon_ultra_moon_usa_en_ja_fr_de_es_it_zh_ko","sword":"pokemon_sword_global_en","shield":"pokemon_shield_global_en","scarlet":"pokemon_scarlet_global_en","violet":"pokemon_violet_global_en"};
const slug=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.'’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const index=new Map(),canonical=new Map();
for(const [game,rows] of Object.entries(datasets)){
 const map=new Map(),names=new Set();index.set(game,map);canonical.set(game,names);
 for(const row of rows){
  // Both ROMs retain opponent slots for the opposite version's exclusive gyms.
  if(game==='sword'&&['allister','melony'].includes(row[0]))continue;
  if(game==='shield'&&['bea','gordie'].includes(row[0]))continue;
  if(game==='omega-ruby'&&['archie','shelly','matt'].includes(row[0])&&/^Team Aqua/.test(row[4]||''))continue;
  if(game==='alpha-sapphire'&&['maxie','tabitha','courtney'].includes(row[0])&&/^Team Magma/.test(row[4]||''))continue;
  const key=row[4]?row[0]:slug(row[2]);
  names.add(key);
  for(const alias of new Set([key,row[0]])){if(!alias||alias.length>79)continue;const list=map.get(alias)||[];list.push(row);map.set(alias,list);}
 }
}
export function modernArchiveNames(game){return [...(canonical.get(game)||[])].filter(n=>n.length<=79);}
export function modernArchiveTitle(name,game){
 const rows=index.get(game)?.get(slug(name));if(!rows?.length)return null;
 const roles=[...new Set(rows.map(r=>r[4]).filter(Boolean))],r=rows[0];
 return roles.length>1?r[1]+' — '+roles.join(' / '):titledTrainer(r[4]?r[1]:r[2],r[4]);
}
// Keys match the extracted teams, not an assumed order of ROM entries.
const common={23:['First Battle','Iki Town'],90:['First Battle','Ruins of Life'],154:['First Battle','Malie City']};
const sm={...common,155:['First Battle','Vast Poni Canyon'],359:['Title Defense','Pokémon League'],403:['Rematch','Seafolk Village'],149:['First Battle','Pokémon League'],152:['First Battle','Pokémon League'],153:['First Battle','Pokémon League'],349:['Rematch','Pokémon League'],350:['Rematch','Pokémon League'],351:['Rematch','Pokémon League']};
const us={...common,497:['First Battle','Exeggutor Island'],359:['Title Defense','Pokémon League'],650:['Rematch','Iki Town'],149:['First Battle','Pokémon League'],153:['First Battle','Pokémon League'],350:['Rematch','Pokémon League'],351:['Rematch','Pokémon League']};
const kahunaSource='https://bulbapedia.bulbagarden.net/wiki/';
// ORAS story encounter locations, matched by ROM slot and party against
// https://www.serebii.net/omegarubyalphasapphire/aquamagma.shtml
// and the respective Bulbapedia character battle tables. Multi-battle rows
// describe this trainer's own party, not the partner's separate ROM slot.
const oras={
 'omega-ruby':{
  235:['Rematch','Seafloor Cavern'],236:['First Battle','Mt. Chimney'],
  691:['Double Battle with Team Magma Grunt','Meteor Falls'],692:['Rematch','Mt. Chimney'],693:['Rematch','Weather Institute'],
  694:['Double Battle with Team Magma Grunt','Southern Island'],695:['Rematch','Mt. Pyre'],696:['Rematch','Team Magma Hideout'],697:['Rematch','Petalburg City'],698:['Double Battle with Team Magma Grunt','Mossdeep Space Center']
 },
 'alpha-sapphire':{
  178:['Rematch','Seafloor Cavern'],231:['First Battle','Mt. Chimney'],
  683:['Double Battle with Team Aqua Grunt','Southern Island'],684:['Rematch','Mt. Pyre'],685:['Rematch','Team Aqua Hideout'],686:['Rematch','Petalburg City'],687:['Double Battle with Team Aqua Grunt','Mossdeep Space Center'],
  688:['Double Battle with Team Aqua Grunt','Meteor Falls'],689:['Rematch','Mt. Chimney'],690:['Rematch','Weather Institute']
 }
};
function knownEncounter(game,id,name,role){
 if(oras[game]?.[id])return oras[game][id];
 const ultra=game==='ultra-sun'||game==='ultra-moon',alola=ultra||game==='sun'||game==='moon';
 if(!alola)return null;
 if(id==='508'&&name==='Nanu')return game==='ultra-moon'?['Rematch','Aether House']:false;
 if(!['Hala','Olivia','Nanu','Hapu','Acerola'].includes(name))return null;
 return (ultra?us:sm)[id]||null;
}
export function modernArchivedBattles(name,game){
 const rows=index.get(game)?.get(slug(name))||[];
 const source='https://github.com/JonatanUHC/PokeFeur/blob/012259145f9f29fb33d64ecc218dff1c966bb1fd/vanilla_exports/'+files[game]+'.js';
 const results=[];
 const seen=new Set();
 for(const r of rows){
  const [,name,display,cls,role,location,party,id,format]=r;
  const verified=knownEncounter(game,id,name,role);
  if(verified===false)continue;
  const area=verified?.[1]||location||'Location unverified';
  const team=party.map(([name,level,ability,heldItem,moves,id,types,possibleAbilities,learnset,form])=>({name,level,ability,heldItem,moves:moves.map(name=>({name})),types,possibleAbilities,learnset:!!learnset,form,...(id?{id}:{})}));
  const signature=JSON.stringify([name,role,area,team]);
  if(seen.has(signature))continue;seen.add(signature);
  const levels=team.map(p=>p.level),range=Math.min(...levels)===Math.max(...levels)?'Lv. '+levels[0]:'Lv. '+Math.min(...levels)+'–'+Math.max(...levels);
  const kind=verified?.[0]||format||'Battle';
  const label=kind+' — '+area;
  const t={name:role?name:display,role,team,source,archive:true,condition:[verified&&role==='Island Kahuna'&&kind==='First Battle'?'Grand Trial':null,verified?null:'Imported game data • Encounter availability not independently verified',team.some(p=>p.learnset)?'Some moves derived from level-up learnsets':null].filter(Boolean).join(' • '),...(verified?{extraSources:[kahunaSource+name,oras[game]?'https://www.serebii.net/omegarubyalphasapphire/aquamagma.shtml':'https://www.serebii.net/'+(game.startsWith('ultra')?'ultrasunultramoon':'sunmoon')+'/grandtrials.shtml']}: {})};
  results.push({key:slug(area),v:{key:game,name:game},t,battle:'modern:'+game+':'+id,battleLabel:label,choiceLabel:verified?label:kind+' ('+range+') — '+area,verified:!!verified,priority:kind==='First Battle'?0:kind==='Rematch'?1:kind==='Title Defense'?2:3});
 }
 return results.sort((a,b)=>a.priority-b.priority);
}

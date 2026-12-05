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
// Encounter labels use exact ROM slots, not trainer name or level heuristics.
const first=(area)=>['First Battle',area],rematch=(area)=>['Rematch',area];
const gym=(area)=>['Gym Battle',area], league=(area)=>['Pokémon League Battle',area];
const tournament=(kind,area)=>[kind,area];
const xy={
 6:gym('Santalune Gym'),76:gym('Cyllage Gym'),21:gym('Shalour Gym'),22:gym('Coumarine Gym'),23:gym('Lumiose Gym'),24:gym('Laverre Gym'),25:gym('Anistar Gym'),26:gym('Snowbelle Gym'),
 613:first('Geosenge Town'),187:league('Pokémon League'),269:league('Pokémon League'),270:league('Pokémon League'),271:league('Pokémon League'),276:league('Pokémon League')
};
const hoenn={
 561:gym('Rustboro Gym'),563:gym('Dewford Gym'),567:gym('Mauville Gym'),569:gym('Lavaridge Gym'),570:gym('Petalburg Gym'),571:gym('Fortree Gym'),572:gym('Sootopolis Gym'),
 553:league('Ever Grande City — Pokémon League'),554:league('Ever Grande City — Pokémon League'),555:league('Ever Grande City — Pokémon League'),556:league('Ever Grande City — Pokémon League'),557:league('Ever Grande City — Pokémon League'),
 909:rematch('Ever Grande City — Pokémon League'),910:rematch('Ever Grande City — Pokémon League'),911:rematch('Ever Grande City — Pokémon League'),912:rematch('Ever Grande City — Pokémon League'),913:rematch('Ever Grande City — Pokémon League')
};
const galar={
 32:gym('Turffield Stadium'),36:gym('Hulbury Stadium'),37:gym('Motostoke Stadium'),77:gym('Stow-on-Side Stadium'),78:gym('Stow-on-Side Stadium'),107:gym('Spikemuth'),108:gym('Ballonlea Stadium'),135:gym('Circhester Stadium'),136:gym('Circhester Stadium'),144:['Double Battle — Gym Battle','Hammerlocke Stadium'],
 134:tournament('Champion Cup — Finals','Wyndon Stadium'),149:tournament('Championship Battle','Wyndon Stadium'),189:tournament('Championship Battle','Wyndon Stadium'),190:tournament('Championship Battle','Wyndon Stadium'),210:tournament('Champion Cup — Finals','Wyndon Stadium'),211:tournament('Champion Cup — Finals','Wyndon Stadium'),212:tournament('Champion Cup — Finals','Wyndon Stadium'),213:tournament('Champion Cup — Finals','Wyndon Stadium'),
 231:rematch('Ballonlea Stadium')
};
for(const id of [258,259,260,261,262,264,265,267,268,269,289,387,388,389,390,391,392,393,395,396,397,413])galar[id]=tournament('Champion Cup Rematch','Wyndon Stadium');
for(const id of [341,342,344,345,347,348,349,357,358,359,360,363,365])galar[id]=tournament('Galarian Star Tournament — Multi Battle','Wyndon Stadium');
const paldea={359:league('Pokémon League'),360:tournament('Academy Ace Tournament','Mesagoza — Academy'),361:tournament('Academy Ace Tournament','Mesagoza — Academy')};
for(const [id,area] of [[395,'Levincia Gym'],[399,'Alfornada Gym'],[404,'Montenevera Gym'],[406,'Glaseado Gym'],[408,'Artazon Gym'],[411,'Cascarrafa Gym'],[416,'Cortondo Gym'],[421,'Medali Gym']]){
 paldea[id]=gym(area);paldea[id+1]=rematch(area);
}
const alolaLeague={156:league('Pokémon League'),352:rematch('Pokémon League')};
const ultraLeague={...alolaLeague,489:league('Pokémon League'),490:rematch('Pokémon League')};
function encounterSources(game,name){
 const root=game==='x'||game==='y'?'xy':game==='omega-ruby'||game==='alpha-sapphire'?'omegarubyalphasapphire':game.startsWith('ultra')?'ultrasunultramoon':game==='sun'||game==='moon'?'sunmoon':game==='sword'||game==='shield'?'swordshield':'scarletviolet';
 const pages=root==='swordshield'?['gyms','championcup','championcuprematch','galarianstartournament']:root==='scarletviolet'?['gyms','gymrematches','elitefour','academyacetournament']:root==='omegarubyalphasapphire'?['gyms','elitefour','team']:root==='xy'?['gyms','elitefour']:['grandtrials','elitefour'];
 return ['https://bulbapedia.bulbagarden.net/wiki/'+encodeURIComponent(name.replaceAll(' ','_')),...pages.map(p=>'https://www.serebii.net/'+root+'/'+p+'.shtml')];
}
function knownEncounter(game,id,name,role){
 const map=game==='x'||game==='y'?xy:game==='omega-ruby'||game==='alpha-sapphire'?hoenn:game==='sword'||game==='shield'?galar:game==='scarlet'||game==='violet'?paldea:game.startsWith('ultra')?ultraLeague:alolaLeague;
 if(map[id])return map[id];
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
  const signature=JSON.stringify([name,role,area,verified?.[0]||format||'Battle',team]);
  if(seen.has(signature))continue;seen.add(signature);
  const levels=team.map(p=>p.level),range=Math.min(...levels)===Math.max(...levels)?'Lv. '+levels[0]:'Lv. '+Math.min(...levels)+'–'+Math.max(...levels);
  const kind=verified?.[0]||format||'Battle';
  const label=kind+' — '+area;
  const t={name:role?name:display,role,team,source,archive:true,condition:[verified&&role==='Island Kahuna'&&kind==='First Battle'?'Grand Trial':null,verified?null:'Imported game data • Encounter availability not independently verified',team.some(p=>p.learnset)?'Some moves derived from level-up learnsets':null].filter(Boolean).join(' • '),...(verified?{extraSources:encounterSources(game,name)}: {})};
  results.push({key:slug(area),v:{key:game,name:game},t,battle:'modern:'+game+':'+id,battleLabel:label,choiceLabel:verified?label:kind+' ('+range+') — '+area,verified:!!verified,priority:kind==='First Battle'?0:kind==='Rematch'?1:kind==='Title Defense'?2:3});
 }
 return results.sort((a,b)=>a.priority-b.priority);
}

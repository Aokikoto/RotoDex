import {sourceInventory} from './trainer-source-inventory.js';
import {reconcileInventory} from './trainer-source-reconcile.js';
// Factual fields from PokeFeur's English vanilla exports (pinned snapshot).
// Archive slots can be unused, allies, or version-inapplicable. Locations are not generally supplied.
// Verified Alola encounters below are cross-referenced to Serebii and Bulbapedia.
import {titledTrainer} from './trainer-roles.js';
import {mapExpansions} from './map-game-bundles.js';
import {trainerBattleKind} from './trainer-battle-labels.js';
import {paldeaTrainerIdentities} from './paldea-trainer-identities.js';
import {excludedHoennArchive,hoennTrainerReview} from '../public/hoenn-trainer-review.js';
import {isHoennGruntAlias} from '../public/sourced-hoenn-grunts.js';
import {hoennNamedTrainerKey} from './hoenn-trainer-identities.js';
import {excludedKalosArchive,kalosArchiveLookup,kalosTrainerReview} from '../public/kalos-trainer-review.js';
import {alolaTrainerReview,excludedAlolaArchive} from '../public/alola-trainer-review.js';
import {excludedGalarArchive,galarTrainerReview} from '../public/galar-trainer-review.js';
import {excludedPaldeaArchive,paldeanTaurosBreed} from '../public/paldea-trainer-review.js';
import {terariumReferenceTrial,terariumStudent,terariumTrainerLookup} from '../public/terarium-trainer-profiles.js';
import {battlePokemonName} from './pokemon-battle-typing.js';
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
const index=new Map(),canonical=new Map(),unlisted=new Map(),identityCounts=new Map();
const indexed=new Set();
const kitakamiLegacySlots=new Set(['493','596','598','609','610','611','612','613','614','615','616']);
// Published Blueberry coach profiles replace these entries, which lacked DLC membership.
const blueberryCoachSlots=new Set(['709','717','719','720','721','722','725','726','728','729','743']);
const archiveGame=game=>mapExpansions[game]?.[0]??game;
const internalPaldea=row=>/^(?:area\d+-dlc[12]-|(?:dragon|fairy|hono)challenge-|s2-side-villager|trainer-\d+$)/.test(row[0])||
 Number(row[7])>=529&&/^(?:suguri|sazare|nea|zeiyu|kakitubata|taro|nerine|akamatu|gfather|ggmother)$/.test(row[0]);
function indexTrainers(edition){
 const game=archiveGame(edition);
 if(indexed.has(game)||!Object.hasOwn(datasets,game))return;
 const rows=datasets[game];
 for(const row of rows){
  if(isHoennGruntAlias(game,row[0])||excludedHoennArchive(game,row[7])||excludedKalosArchive(game,row[7])||
   excludedAlolaArchive(game,row[7])||excludedGalarArchive(game,row[7])||excludedPaldeaArchive(game,row[7]))continue;
  // Both ROMs retain opponent slots for the opposite version's exclusive gyms.
  if(game==='sword'&&['allister','melony'].includes(row[0]))continue;
  if(game==='shield'&&['bea','gordie'].includes(row[0]))continue;
  if(game==='omega-ruby'&&['archie','shelly','matt'].includes(row[0])&&/^Team Aqua/.test(row[4]||''))continue;
  if(game==='alpha-sapphire'&&['maxie','tabitha','courtney'].includes(row[0])&&/^Team Magma/.test(row[4]||''))continue;
  if(game.startsWith('ultra-')&&row[0]==='grunt'&&!row[4]&&row[6].every(([,level])=>level===61||level===62))continue;
  if(Object.hasOwn(paldeaTrainerIdentities,game)&&
   (/^raid-partner-\d{2}$/.test(row[0])||kitakamiLegacySlots.has(row[7])||blueberryCoachSlots.has(row[7])))continue;
  const identity=paldeaTrainerIdentities[game]?.[row[7]];
  const galar=galarTrainerReview(game,row[7]);
  const edition=identity?.[6]??galar?.edition??game;
  if(!index.has(edition))index.set(edition,new Map());
  if(!canonical.has(edition))canonical.set(edition,new Set());
  const map=index.get(edition);
  const hoenn=hoennTrainerReview(game,'modern:'+row[7]);
  const review=hoenn??kalosTrainerReview(game,row[7])??alolaTrainerReview(game,row[7])??galar;
  const hoennLookup=hoenn?.lookup??hoennNamedTrainerKey(game,hoenn?.area,hoenn?.alias??titledTrainer(row[1],row[3]));
  const original=row[4]?row[0]:slug(row[2]);
  const terariumLookup=terariumTrainerLookup(edition,identity?.[8]);
  const key=identity?(terariumLookup??slug(identity[0])):hoennLookup??review?.lookup??kalosArchiveLookup(game,row[7],row[4])??original;
  if(!identity&&paldeaTrainerIdentities[game]&&internalPaldea(row)){
   if(!unlisted.has(edition))unlisted.set(edition,new Set());
   unlisted.get(edition).add(key);
  }else canonical.get(edition).add(key);
  if(identity)identityCounts.set(edition,(identityCounts.get(edition)??0)+1);
  const aliases=new Set(hoennLookup?[key]:[key,original,row[0],...(review?.aliases??[])]);
  if(identity){
   aliases.add(slug(titledTrainer(identity[0],identity[1])));
   if(!terariumLookup&&terariumStudent(edition,identity[8]))aliases.add(slug(titledTrainer(identity[0],'Student')));
  }
  if(review?.alias&&!hoennLookup)aliases.add(slug(review.alias));
  for(const alias of aliases){if(!alias||alias.length>79)continue;const list=map.get(alias)||[];list.push(row);map.set(alias,list);}
 }
 indexed.add(game);
}
export function modernArchiveNames(game,{includeInternal=false}={}){
 indexTrainers(game);
 const names=canonical.get(game)??[];
 return (includeInternal?[...new Set([...names,...(unlisted.get(game)??[])])]:[...names]).filter(n=>n.length<=79);
}
export function modernArchiveTitle(name,game){
 indexTrainers(game);
 const query=slug(name),rows=index.get(game)?.get(query);if(!rows?.length)return null;
 const roles=[...new Set(rows.map(r=>r[4]).filter(Boolean))],r=rows[0];
 const identity=paldeaTrainerIdentities[archiveGame(game)]?.[r[7]];
 if(identity){
  const role=terariumStudent(game,identity[8])?'Student':identity[1];
  if(query===terariumTrainerLookup(game,identity[8])||
   [identity[0],titledTrainer(identity[0],identity[1]),titledTrainer(identity[0],role)].some(name=>query===slug(name))){
   return titledTrainer(identity[0],role);
  }
 }
 const hoenn=hoennTrainerReview(game,'modern:'+r[7]);
 if(hoenn)return hoenn.alias;
 const regional=kalosTrainerReview(game,r[7])??alolaTrainerReview(game,r[7])??galarTrainerReview(archiveGame(game),r[7]);
 if(regional?.alias)return regional.alias;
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
const gymInspectionSource='https://www.serebii.net/scarletviolet/gymrematches.shtml';
const gymInspectionCondition='Complete the main story and talk to Geeta at the academy. Battle the eight Gym Leaders on her behalf before entering the Academy Ace Tournament.';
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
// Trainer's Eye location cross-reference: Serebii AreaNav and Bulbapedia
// List of Trainer's Eye Trainers. Ordered IDs are matched to the imported
// named teams; paired opponents are double battles, not two independent NPCs.
const trainerEyeRows=[["amy-liv","Route 103",[12,55,368,596,597],1],["anna-meg","Route 117",[585,623,624,625,626],1],["arzu","Route 124",[750,759,760]],["benjamin","Route 110",[274,377,378,379,380]],["bernie","Route 114",[366,405,406,407,408]],["brandon","Route 120",[125,441,442,443]],["brooke","Route 111",[311,393,394,395,396]],["calvin","Route 102",[7,195,196,197,198]],["cameron","Route 123",[321,445,446,447]],["catherine","Route 119",[110,433,434,435,436]],["cindy","Route 104",[640,655,656,657,559]],["cyndy","Route 115",[98,409,410,411,412]],["dalton","Route 118",[367,425,426,427,428]],["diana","Jagged Pass",[281,473,474,475,476]],["dusty","Route 111",[577,602,603,604,605]],["dylan","Route 117",[492,494,495,496,497]],["edwin","Route 110",[53,385,386,387,388]],["elliot","Route 106",[32,369,370,371,372]],["ernest","Route 125",[194,453,454]],["ethan","Jagged Pass",[280,469,470,471,472]],["gomez","Route 120",[791,794,795,796]],["graeme","Route 106",[720,725,726,727,728]],["haley","Route 104",[17,199,200,201,202]],["isaac","Route 117",[126,523,524,525,526]],["isabel","Route 110",[650,661,662,663,664]],["isaiah","Route 128",[165,484,485,486]],["jackson","Route 119",[109,429,430,431,432]],["jael-kael","Route 119",[731,733,734,735,736],1],["james","Petalburg Woods",[302,477,478,479,480]],["jenny","Route 124",[143,507,508]],["jerry","Route 116",[18,413,414,415,416]],["jessica","Route 121",[593,627,628,629]],["john-jay","Meteor Falls",[634,635],1],["jude-rory","Victory Road",[830,831],1],["karen","Route 116",[19,417,418,419,420]],["kylan","Route 124",[737,746,747]],["lao","Route 113",[591,914,915,916,917]],["lois-hal","Sea Mauville",[364,465,466,467,468],1],["lola","Route 109",[48,373,374,375,376]],["lydia","Route 117",[89,519,520,521,522]],["madeline","Route 113",[579,619,620,621,622]],["miguel","Route 103",[644,651,652,653,654]],["momo","Mt. Pyre",[768,770,771,772]],["neville","Route 108",[806,810,811,812,813]],["nicolas","Meteor Falls",[129,481]],["nob","Route 115",[97,203,204,205,643]],["portia","Route 109",[815,819,820,821,822]],["ricky","Route 109",[564,598,599,600,601]],["rita-sam","Route 124",[545,546,547,548],1],["robert","Route 120",[120,437,438,439]],["rose","Route 118",[100,421,422,423,424]],["scall-ion","Sea Mauville",[780,782,783,784,785],1],["sharlene","Route 120",[800,802,803,804]],["shelby","Jagged Pass",[365,457,458,459,460]],["steve","Route 114",[94,401,402,403,404]],["timothy","Route 115",[95,606,607,608,609]],["tony","Route 107",[37,511,512,513,514]],["trent","Route 112",[78,397,398,399,400]],["valerie","Mt. Pyre",[330,461,462,463]],["walter","Route 121",[327,444,610,611]],["wilton","Route 111",[310,389,390,391,392]],["winston","Route 104",[639,658,659,660,560]]];
const trainerEye=new Map();
for(const [name,area,ids,double] of trainerEyeRows)ids.forEach((id,i)=>{
 trainerEye.set(String(id),{name,label:[double?(i?'Double Battle Rematch':'Double Battle'):(i?'Rematch':'First Battle'),area]});
});
const trainerEyeSources=['https://www.serebii.net/omegarubyalphasapphire/trainer/','https://bulbapedia.bulbagarden.net/wiki/List_of_Trainer%27s_Eye_Trainers'];
// Route tables checked against both reference sites. Expected trainer slug guards against ID drift.
const kalosRouteGroups=[[2,[[37,"austin"]]],[3,[[55,"oliver"],[57,"ella"],[52,"bridget"],[49,"brighton"]]],[4,[[70,"wheaton"],[71,"fabian"],[72,"grover"],[459,"roland"],[460,"calida"],[68,"agnes"],[56,"adrian"],[58,"mia"],[67,"gabe"]]],[5,[[573,"tierno","First Battle"],[88,"faith-joy","Double Battle"],[60,"hamish"],[164,"winnie"],[165,"florin"],[603,"tyson"],[85,"heike"],[41,"keita"],[42,"anthony"]]],[6,[[80,"hiroko"],[79,"eriko"],[86,"jerome"],[77,"takemi"],[78,"mari"],[43,"jacob"],[69,"jan-erin","Double Battle"],[89,"brigitte"],[44,"tyler"],[87,"roderick"]]],[7,[[91,"georgia"],[92,"mona-paolo","Double Battle"],[90,"pierre"],[438,"tierno","Multi Battle with Trevor"],[439,"trevor","Multi Battle with Tierno"]]],[8,[[481,"paulette"],[480,"rhys"],[104,"cadoc"],[20,"howe","Sky Battle"],[99,"genevieve"],[119,"aveza","Sky Battle"],[96,"wharton"],[97,"shad"],[100,"marissa"],[117,"colm","Sky Battle"],[102,"estaban"],[101,"ramses"]]]];
const kalosRoutes=new Map();
for(const [route,entries] of kalosRouteGroups)for(const [id,name,kind] of entries){
 kalosRoutes.set(String(id),{name,label:[kind||'First Battle','Route '+route],sources:[
 'https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_'+route,
 'https://www.serebii.net/pokearth/kalos/route'+route+'.shtml'
 ]});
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
const reconciled=new Map();
function reconciliationFor(game){
 if(!Object.hasOwn(datasets,game))return null;
 if(!reconciled.has(game))reconciled.set(game,reconcileInventory(sourceInventory,game,
  datasets[game].map(row=>({id:row[7],trainer:row[0],party:row[6]}))));
 return reconciled.get(game);
}
export function modernSourceCoverage(game){
 indexTrainers(game);
 const result=reconciliationFor(game);
 return {matched:(result?.matches.size??0)+(identityCounts.get(game)??0),issues:result?.issues||[]};
}
export function modernArchivedBattles(name,game){
 indexTrainers(game);
 const rows=index.get(game)?.get(slug(name))||[];
 const parent=archiveGame(game);
 const matches=rows.length?reconciliationFor(game)?.matches:null;
 const source='https://github.com/JonatanUHC/PokeFeur/blob/012259145f9f29fb33d64ecc218dff1c966bb1fd/vanilla_exports/'+files[parent]+'.js';
 const results=[];
 const seen=new Set();
 for(const r of rows){
  const [,rawName,display,,rawRole,location,party,id,format]=r;
  const identity=paldeaTrainerIdentities[parent]?.[id];
  const hoenn=hoennTrainerReview(game,'modern:'+id);
  const eye=(game==='omega-ruby'||game==='alpha-sapphire')&&trainerEye.get(id)?.name===r[0]?trainerEye.get(id):null;
  const kalos=(game==='x'||game==='y')&&kalosRoutes.get(id)?.name===r[0]?kalosRoutes.get(id):null;
  const sourced=matches?.get(id);
  const named=identity?.[0]??rawName;
  const knownRole=terariumStudent(game,identity?.[8])?'Student':identity?.[1]??rawRole;
  const trial=terariumReferenceTrial(game,identity?.[8]);
  const existing=(identity?[identity[3],identity[2]]:null)||(sourced?[sourced.kind,sourced.location]:null)||
   kalos?.label||eye?.label||knownEncounter(game,id,named,knownRole);
  const kalosReview=kalosTrainerReview(game,id);
  const alolaReview=alolaTrainerReview(game,id);
  const galarReview=galarTrainerReview(parent,id);
  const regional=kalosReview??alolaReview??galarReview;
  const useRegional=!existing||kalosReview||alolaReview||galarReview;
  const reviewed=hoenn??(trial?{...trial,publishedSource:trial.source,sources:[trial.source,identity[5]]}:
   useRegional?regional:null);
  const name=reviewed?.alias??named,role=reviewed?.alias?null:knownRole;
  const verified=reviewed?[reviewed.kind,reviewed.area]:existing;
  if(verified===false)continue;
  const area=verified?.[1]||location||'Location unverified';
  const toTeam=(party,review,trainer)=>(review?.partyOrder?.map(index=>party[index])??party)
   .map(([name,level,ability,heldItem,moves,id,types,possibleAbilities,learnset,form],index)=>{
    const breedId=Object.hasOwn(paldeaTrainerIdentities,parent)&&name==='Tauros'&&form>=1&&form<=3?10249+form:null;
    const pokemonId=review?.pokemonIds?.[index]??breedId??id;
    const publishedMoves=review?.moves?.[index];
    return {
     name:review?.partyNames?.[index]??paldeanTaurosBreed[breedId]??battlePokemonName(name),
     level:review?.variableLevels?null:review?.levels?.[index]??level,
     ability:review?.abilities?.[index]??ability,heldItem:review?.heldItems?review.heldItems[index]:heldItem,
     moves:(publishedMoves??moves).map(name=>({name})),
     ...(review?.partyDisputedMoves?.[index]?{disputedMoves:review.partyDisputedMoves[index]}:{}),
     ...(review?.partySprites?.[index]?{sprite:review.partySprites[index]}:{}),
     types,possibleAbilities,learnset:!publishedMoves&&!!learnset,form,...(pokemonId?{id:pokemonId}:{}),...(trainer?{trainer}:{}),
    };
   });
  const partnership=reviewed?.partner;
  const partner=partnership&&datasets[parent].find(row=>row[7]===partnership[0]);
  const team=toTeam(party,reviewed,partner?partnership[1]:null);
  if(partner)team.push(...toTeam(partner[6],kalosTrainerReview(game,partner[7]),partnership[2]));
  const signature=JSON.stringify([name,role,area,verified?.[0]||format||'Battle',team,identity?.[8]]);
  if(seen.has(signature))continue;seen.add(signature);
  const levels=team.map(p=>p.level),range=Math.min(...levels)===Math.max(...levels)?'Lv. '+levels[0]:'Lv. '+Math.min(...levels)+'–'+Math.max(...levels);
  const kind=verified?.[0]||format||'Battle';
  const label=trainerBattleKind(kind,reviewed?.condition??sourced?.condition??identity?.[4])+' — '+area;
  const keepPublishedContext=kalosReview||alolaReview||galarReview;
  const conditions=keepPublishedContext?[...new Set([reviewed.condition,sourced?.condition?.split('; Pokéarth')[0]].filter(Boolean))]:reviewed?[reviewed.condition]:[identity?.[4],sourced?.condition];
  const existingSources=sourced?.sources??kalos?.sources??[];
  const additionalSources=keepPublishedContext?existingSources.filter(url=>!reviewed.sources.some(source=>source.split('#')[0]===url.split('#')[0])):[];
  const sources=reviewed?[...reviewed.sources,...additionalSources,...(eye?[trainerEyeSources[0]]:[])]:identity?[identity[5]]:sourced?.sources||kalos?.sources||(eye?trainerEyeSources:encounterSources(game,name));
  const gymInspection=Object.hasOwn(paldeaTrainerIdentities,game)&&paldea[id]?.[0]==='Rematch';
  if(gymInspection)conditions.push(gymInspectionCondition);
  const publishedSource=reviewed?.publishedSource??(gymInspection?gymInspectionSource:null);
  const t={name:reviewed?.alias||identity||role?name:display,role,team,source:publishedSource??source,archive:!publishedSource,condition:[...conditions,verified&&role==='Island Kahuna'&&kind==='First Battle'?'Grand Trial':null,verified?null:'Imported game data • Encounter availability not independently verified',team.some(p=>p.learnset)?'Some moves derived from level-up learnsets':null].filter(Boolean).join(' • '),...(identity?.[7]?{starter:identity[7]}:{}),...(reviewed?{encounterLocation:area}:{}),...(verified?{extraSources:sources}: {}),...(reviewed?.alternateLocations?{alternateLocations:reviewed.alternateLocations}:{})};
  if(reviewed?.reward!=null)t.reward=reviewed.reward;
  if(reviewed?.variableLevels)t.variableLevels=true;
  const lineup=reviewed?.showTeamInChoice?team.map(mon=>mon.name).join(' / '):null;
  const choiceLabel=verified?[label,identity?.[6]?identity[4]:null,lineup].filter(Boolean).join(' · '):kind+' ('+range+') — '+area;
  results.push({key:reviewed?.key??slug(area),v:{key:game,name:game},t,battle:'modern:'+parent+':'+id,battleLabel:label,choiceLabel,verified:!!verified,
   ...(reviewed?.order?{battleOrder:reviewed.order}:{}),
   ...(reviewed?.battleAliases?{battleAliases:reviewed.battleAliases}:{}),
   ...(reviewed?.sharedBattle?{sharedBattle:reviewed.sharedBattle}:{}),
   ...(identity?.[8]?{reference:'reference:'+identity[8]}:{}),priority:kind==='First Battle'||kind==='Double Battle'?0:kind==='Rematch'||kind==='Double Battle Rematch'?1:kind==='Title Defense'?2:reviewed?.key==='battle-chateau'?4:3});
 }
 return results.sort((a,b)=>(a.battleOrder??Infinity)-(b.battleOrder??Infinity)||a.priority-b.priority);
}

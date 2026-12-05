// ROM-derived factual battle records, normalized from the cited upstream snapshot.
// https://github.com/Scotts-Thoughts/pokemon-data/tree/96107bb60fc031b699602483ce67fe201443af1d/trainers
// Upstream includes raw ROM slots (some unused), combined game pairs and missing locations.
// PWT name assignments are tentative upstream; rosters are pools, not guaranteed parties.
// Gen VI+ and specialized facility pools are not in this snapshot.
import red_blue from './trainer-archive/red_blue.js';
import yellow from './trainer-archive/yellow.js';
import gold_silver from './trainer-archive/gold_silver.js';
import crystal from './trainer-archive/crystal.js';
import ruby from './trainer-archive/ruby.js';
import sapphire from './trainer-archive/sapphire.js';
import emerald from './trainer-archive/emerald.js';
import firered_leafgreen from './trainer-archive/firered_leafgreen.js';
import diamond_pearl from './trainer-archive/diamond_pearl.js';
import platinum from './trainer-archive/platinum.js';
import heartgold_soulsilver from './trainer-archive/heartgold_soulsilver.js';
import black_white from './trainer-archive/black_white.js';
import black2_white2 from './trainer-archive/black2_white2.js';
import black2_white2_pwt from './trainer-archive/black2_white2_pwt.js';
import black2_white2_challenge from './trainer-archive/black2_white2_challenge.js';
const datasets=[["red_blue",["red","blue"],red_blue],["yellow",["yellow"],yellow],["gold_silver",["gold","silver"],gold_silver],["crystal",["crystal"],crystal],["ruby",["ruby"],ruby],["sapphire",["sapphire"],sapphire],["emerald",["emerald"],emerald],["firered_leafgreen",["firered","leafgreen"],firered_leafgreen],["diamond_pearl",["diamond","pearl"],diamond_pearl],["platinum",["platinum"],platinum],["heartgold_soulsilver",["heartgold","soulsilver"],heartgold_soulsilver],["black_white",["black","white"],black_white],["black2_white2",["black-2","white-2"],black2_white2],["black2_white2_pwt",["black-2","white-2"],black2_white2_pwt],["black2_white2_challenge",["black-2","white-2"],black2_white2_challenge]];
const slug=s=>String(s??'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const index=new Map();
for(const [file,games,rows] of datasets)for(const game of games){
 const names=index.get(game)||new Map();index.set(game,names);
 for(const row of rows){const key=row[0],list=names.get(key)||[];list.push({file,row});names.set(key,list);}
}
export function archiveNames(game){return [...(index.get(game)?.keys()||[])];}
export function archivedBattles(name,game){
 const results=index.get(game)?.get(slug(name))||[];
 return results.map(({file,row})=>{
  const [key,display,rawName,trainerClass,location,reward,party,id,battleType]=row;
  const pwt=file.endsWith('_pwt'),challenge=file.endsWith('_challenge');
  const area=location||'Location not mapped';
  const tag=pwt?'PWT roster (tentative name match)':challenge?'Challenge Mode':'ROM archive';
  const source='https://github.com/Scotts-Thoughts/pokemon-data/blob/96107bb60fc031b699602483ce67fe201443af1d/trainers/'+file+'.js';
  const t={name:display,reward,team:party.slice(0,6).map(([name,level,ability,heldItem,moves,id])=>({name,level,ability,heldItem,moves:moves.map(name=>({name})),...(id?{id}:{})})),condition:[tag+' • '+(trainerClass||rawName),rawName!==display?rawName:null,battleType&&battleType!=='single'?'Format: '+battleType:null,pwt?'Pool, not a fixed party; trainer attribution provisional':null,!pwt&&['red_blue','gold_silver','firered_leafgreen','diamond_pearl','heartgold_soulsilver','black_white','black2_white2','black2_white2_challenge'].includes(file)?'Combined-version data; individual version availability not confirmed':null,!pwt&&!location?'Exact encounter location / availability not confirmed':null].filter(Boolean).join(' • '),source,archive:true};
  return {key:slug(area)||'unknown',v:{key:game,name:game},t,battle:'archive:'+file+':'+id,battleLabel:(pwt?'PWT roster':challenge?'Challenge Mode':'Record '+id)+' — '+area};
 });
}

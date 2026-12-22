import {guideFor,guides} from '../public/guide-registry.js';
import {mapsFor} from '../public/map-assets.js';
import {mapDisplayTitle,mapImageCredit} from '../public/map-gallery.js';
export {encounterMessage} from './discord-area-encounters.js';
import {label} from '../public/catalog.js';
import {renderPlace,ROTOM_ORANGE,trainerTeamEmbeds} from './discord-place-view.js';
import {normalize,LookupError} from './pokeapi.js';
import {trainerSprite} from './trainer-sprites.js';
import {archivedBattles} from './trainer-archive.js';
import {modernArchivedBattles} from './modern-trainer-archive.js';
import {reconcileTrainerReferences,referenceTrainerBattles} from './trainer-references.js';
import {facilityTrainerBattles} from './trainer-facilities.js';
import {curatedRole,curatedTrainerKey,titledTrainer,trainerBattlesInEdition,trainerLookupKey} from './trainer-roles.js';
import {johtoGymTrainerKey} from '../public/sourced-johto-gyms.js';
import {mapBundleFor,mapEditionName,mapExpansions,releaseName} from './map-game-bundles.js';
import {gameTags} from './discord-game-tags.js';
import {trainerBattleKind} from './trainer-battle-labels.js';
import {pageSpanLabel} from './discord-page-menu.js';
import {restoreTrainerMoves,trainerMoves} from './trainer-team-moves.js';
import {trainerBundleFor,trainerReleaseName} from './trainer-games.js';
import {stadiumTrainerBattles} from './stadium-trainers.js';
import {stadiumGames} from './game-covers.js';
const clip=(s,n)=>String(s).length>n?String(s).slice(0,n-1)+'…':String(s);
const href=(origin,c,k)=>origin+'/?'+new URLSearchParams({category:c,key:k});
const groups={oras:['oras','omega-ruby','alpha-sapphire','omega-ruby-alpha-sapphire'],rse:['rse','ruby','sapphire','emerald','ruby-sapphire'],hgss:['hgss','heartgold','soulsilver','heartgold-soulsilver'],frlg:['frlg','firered','leafgreen','firered-leafgreen']};
export const group=g=>Object.keys(groups).find(k=>groups[k].includes(g))||g;
const field=(name,value)=>({name:clip(name,256),value:clip(value,800)});
function response(title,description,fields=[],extra={}){return {embeds:[{title:clip(title,256),description:clip(description,2000),color:ROTOM_ORANGE,fields:fields.slice(0,4),footer:{text:'RotoDex • Main-series video games'},...extra}],allowed_mentions:{parse:[]}};}
export function mapSupportsGame(a,g){if(a.versions)return a.versions.includes(g)||g===a.version;return a.game.split(' / ').map(normalize).includes(g)||g===a.version&&['oras','hgss','frlg','rse'].includes(g);}
export function mapMatchesSelection(asset,game){
 const bundle=mapBundleFor(game);
 return bundle?bundle.versions.some(version=>mapSupportsGame(asset,version)):mapSupportsGame(asset,game);
}
export function mapsForGame(location,game){
 const g=game?normalize(game):'';
 return mapsFor(location).filter(asset=>!g||mapMatchesSelection(asset,g));
}
export function mapAssetEditions(asset,game){
 const bundle=mapBundleFor(game);
 if(!bundle)return [];
 const supported=new Set(bundle.versions.filter(version=>mapSupportsGame(asset,version)).map(version=>mapExpansions[version]?.[0]??version));
 return supported.size<bundle.editions.length?bundle.editions.filter(edition=>supported.has(edition)):[];
}
export function mapMessage(entry,game,origin,page=1,mapId,emojiIds){
 const key=entry.data.name||entry.key,maps=mapsForGame(key,game);
 if(!maps.length)return response(entry.name+' — Maps','No map matches this selection.',[],{url:href(origin,'location',key)});
 const i=mapId?maps.findIndex(asset=>asset.id===mapId):Math.max(0,Math.min(maps.length-1,Math.floor(Number(page)||1)-1));
 if(i<0)throw new LookupError('That map is no longer available for this location and game.',404);
 const a=maps[i];
 const bundle=mapBundleFor(game);
 const expansions=bundle?.editions.some(version=>mapSupportsGame(a,version))?[]:
  bundle?.versions.filter(version=>mapExpansions[version]&&mapSupportsGame(a,version)).map(version=>mapExpansions[version][1]);
 const editions=mapAssetEditions(a,game);
 const editionLabel=[editions.map(mapEditionName).join(' / '),gameTags(editions,emojiIds)].filter(Boolean).join(' ');
 const caption=bundle?[bundle.name,editionLabel,...new Set(expansions)].filter(Boolean).join(' • '):a.game;
 return response(mapDisplayTitle(a),caption+' • '+a.note+'\nMap '+(i+1)+' of '+maps.length+'.',[],{image:{url:a.src},url:href(origin,'location',key),footer:{text:'Game imagery © respective rights holders • '+mapImageCredit(a)}});
}
export function guideMessage(entry,game,origin,page=1,emojiIds){const key=entry.data.name||entry.key,g=guideFor(key),v=g?.versions.find(v=>v.key===game)||g?.versions.find(v=>v.key===group(game?normalize(game):''))||(!game?g?.versions[0]:null);const maps=mapsFor(key).filter(a=>!game||mapSupportsGame(a,game));return renderPlace(entry,game,origin,page,g,v,maps,emojiIds);}
let curatedTrainerIndex;
function curatedTrainerEntries(name){
 if(!curatedTrainerIndex){
  const index=new Map();
  for(const [key,guide] of Object.entries(guides))for(const version of guide.versions)for(const area of version.areas)for(const trainer of area.trainers??[]){
   if(trainer.facilityBattle||trainer.location&&trainer.location!==key)continue;
   for(const alias of new Set([curatedTrainerKey(trainer),...(trainer.alternateTrainers??[])])){
    if(!index.has(alias))index.set(alias,[]);
    index.get(alias).push([key,version,area,trainer]);
   }
  }
  curatedTrainerIndex=index;
 }
 return curatedTrainerIndex.get(name)??[];
}
// Keep battle identity separate from team alternatives and pagination.
export function trainerRecords(name,game){
 if(Object.hasOwn(stadiumGames,game))return stadiumTrainerBattles(name,game);
 const bundle=trainerBundleFor(game);
 if(bundle){
  const records=new Map();
  for(const edition of bundle.versions)for(const record of trainerRecords(name,edition)){
   const sharedReference=record.verified&&record.battle.startsWith('modern:')&&record.reference;
   const sharedKantoBattle=record.verified&&record.battle.startsWith('archive:red_blue:');
   const sharedBattle=record.sharedBattle||sharedReference;
   const {source,extraSources,...trainer}=record.t;
   const identity=JSON.stringify([sharedBattle||record.battle,record.key,record.battleLabel,record.choiceLabel,
    sharedBattle||sharedKantoBattle?trainer:record.t,trainerSprite(record.t.name,edition)]);
   const prior=records.get(identity);
   if(!prior){records.set(identity,{...record,editions:[edition]});continue;}
   if(!prior.editions.includes(edition))prior.editions.push(edition);
   if(prior.battle!==record.battle||record.battleAliases?.length){
    const alternateBattle=prior.battle===record.battle?[]:[record.battle];
    prior.battleAliases=[...new Set([...(prior.battleAliases??[]),...alternateBattle,...(record.battleAliases??[])])];
   }
   if(prior.battle!==record.battle||sharedKantoBattle){
    prior.t={...prior.t,extraSources:[...new Set([...(prior.t.extraSources??[]),source,...(extraSources??[])])].filter(url=>url&&url!==prior.t.source)};
   }
  }
  const battleOrder=row=>row.t.storyOrder??(row.sharedBattle&&row.battleOrder||Infinity);
  return [...records.values()].sort((a,b)=>battleOrder(a)-battleOrder(b));
 }
 const q=johtoGymTrainerKey(game,name)??trainerLookupKey(name),g=game?group(normalize(game)):'',matches=[];
 if(!trainerBattlesInEdition(q,game))return [];
 for(const [key,v,a,t] of curatedTrainerEntries(q)){
  if(g&&g!==v.key&&game!==v.key)continue;
  const areaSlug=String(a.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const battle=[key,String(t.order??0),areaSlug].join(':');
  const battleLabel=(t.order!=null?'Battle '+t.order+' — ':'')+a.name+(areaSlug.startsWith(normalize(key))||areaSlug===normalize(label(key).replace(/^(Hoenn|Sinnoh|Unova|Kanto|Johto|Alola|Kalos|Galar|Paldea) /i,''))?'':' · '+label(key));
  const loc=t.encounterLocation||(/^gym(?: battle)?$/i.test(a.name)?label(key)+' Gym':
   /^(?:Town|First Battle|Rematch)$/i.test(a.name)?label(key):a.name.replace(/ rematch$/i,''));
  const phase=/phase\s*\d|Giratina/i.test(t.condition||'')||/Giratina/i.test(a.name);
  const kind=t.battleKind??(phase?'Special Battle':/double battle/i.test(t.condition||'')?'Double Battle':/rematch/i.test(a.name)?'Rematch':t.order===1||t.order==null?'First Battle':'Rematch');
  const partner=(t.condition||'').match(/double battle with (?:a )?([^;•]+)/i)?.[1];
  const hallOfFame=t.sourcedRival&&kind==='Weekend Rematch'&&t.condition.includes('20 times');
  const labelKind=hallOfFame||kind==='Postgame Rematch'?kind:trainerBattleKind(partner?'Double Battle with '+partner:kind,t.condition);
  const choiceLabel=labelKind+' — '+loc+(hallOfFame?' (20 Hall of Fame entries)':'');
  matches.push({key,v,t:{...t,role:curatedRole(t,a.name,game||v.key)},battle,battleLabel,choiceLabel,headerLabel:choiceLabel,
   ...(t.battleAliases?{battleAliases:t.battleAliases}:{}),...(t.sourcedRival?{verified:true}:{})});
 }
 const curated=matches.sort((a,b)=>(a.t.storyOrder??a.t.order??0)-(b.t.storyOrder??b.t.order??0)||a.key.localeCompare(b.key)||a.battle.localeCompare(b.battle));
 if(!game)return curated;
 const sourced=curated.filter(record=>record.t.sourcedRival&&!record.t.supplementsArchive&&record.v.key===game);
 if(sourced.length){
  const {name,role}=sourced[0].t;
  const title=titledTrainer(name,role);
  const pairs=referenceTrainerBattles(q,game).filter(({t})=>t.name!==name&&titledTrainer(t.name,t.role)!==title&&
   trainerLookupKey(t.name)!==q&&trainerLookupKey(titledTrainer(t.name,t.role))!==q);
  return [...sourced,...pairs,...facilityTrainerBattles(q,game)];
 }
 const signature=t=>t.team.map(p=>String(p.name).toLowerCase().replace(/[^a-z0-9]+/g,'-')+':'+p.level).sort().join('|');
 const curatedTeams=new Set(curated.map(r=>signature(r.t)));
 const archive=[...archivedBattles(q,game),...modernArchivedBattles(q,game)];
 const withMoves=curated.map(record=>{
  if(record.t.team.every(mon=>trainerMoves(mon).length))return record;
  const party=signature(record.t);
  const matching=archive.filter(row=>signature(row.t)===party&&
   (!record.t.starter||!row.t.starter||record.t.starter===row.t.starter));
  const samePlace=matching.filter(row=>row.key===record.key);
  const sources=samePlace.length?samePlace:matching.filter(row=>row.key==='location-unverified'||row.key==='unknown'||
   row.key===record.key.replace(/^(?:kanto|johto|hoenn|sinnoh|unova|alola)-/,''));
  const team=restoreTrainerMoves(record.t.team,sources.map(row=>row.t.team));
  return {...record,t:{...record.t,team}};
 });
 const extra=archive.filter(r=>{
  if(r.battle.startsWith('archive:black2_white2_pwt:')||r.battle.startsWith('archive:black2_white2_challenge:'))return true;
  return !curatedTeams.has(signature(r.t));
 });
 return [...reconcileTrainerReferences([...withMoves,...extra],referenceTrainerBattles(q,game)),...facilityTrainerBattles(q,game)];
}
export function selectedTrainerRecords(name,game,battle,starter){
 let records=trainerRecords(name,game);
 if(battle&&battle!=='all')records=records.filter(r=>r.battle===battle||r.reference===battle||r.battleAliases?.includes(battle));
 if(starter&&starter!=='all')records=records.filter(r=>r.t.starter&&normalize(r.t.starter)===normalize(starter));
 return records;
}
export function trainerMessage(name,game,origin,page=1,filters={}){
 const matches=selectedTrainerRecords(name,game,filters.battle,filters.starter);
 if(!matches.length)throw new LookupError('No recorded trainer battle matches this selection. Choose a battle and starter from the suggestions, or leave them blank.',404);
 return renderTrainerRecords(matches,game,origin,page,filters.emojiIds);
}

export function renderTrainerRecords(matches,game,origin,page,emojiIds){
 const index=Math.min(matches.length-1,Math.max(0,Math.floor(Number(page)||1)-1));
 const current=matches[index],{key,v,t,battleLabel,editions,callWindow}=current;
 const gameLabel=[editions?.map(trainerReleaseName).join(' / ')||stadiumGames[game]?.name||label(game||v.name),
  gameTags(editions??[game],emojiIds)].filter(Boolean).join(' ');
 const shownLabel=current.headerLabel??(t.encounterLocation&&!current.reference&&!current.battle.startsWith('reference:')?current.choiceLabel??battleLabel:battleLabel);
 const pageLabel=t.roster?'Page':'Battle';
 const callTime=callWindow?'**Pokégear call window** · '+callWindow.day+' '+callWindow.period+' ('+callWindow.hours+' in-game)':'';
 const learned=t.team.some(mon=>mon.learnset)&&!t.condition?.includes('derived from level-up learnsets')?'Some moves derived from level-up learnsets':null;
 const location=t.sourcedRival&&key.startsWith('hoenn-route-')&&/^Route /i.test(t.encounterLocation)?'Hoenn '+t.encounterLocation:
  t.encounterLocation||(t.archive?(battleLabel.split(' — ').slice(1).join(' — ')||'Archive record'):label(key));
 const description=[gameLabel+' • '+location,'**'+shownLabel+'**',callTime,t.reward!=null?'Prize money: ₽'+Number(t.reward).toLocaleString('en-US'):'',t.condition,learned,pageLabel+' '+(index+1)+' of '+matches.length].filter(Boolean).join('\n');
 const result=response(titledTrainer(t.name,t.role),description,[],{url:t.stadium?origin+'/':href(origin,'location',key),
  footer:{text:(t.roster?'RotoDex • Trainer rosters':'RotoDex • Trainer battles')+(t.archive?' • ROM archive':'')}});
 if(t.roster)result.trainerRoster=true;
 if(matches.length>1){
  const species=r=>pageSpanLabel(r.t.team[0].name,r.t.team.at(-1).name);
  const titles=matches.map(r=>r.t.roster?species(r)+' · '+r.battleLabel:r.choiceLabel||r.battleLabel);
  const counts=new Map();
  for(const title of titles)counts.set(title,(counts.get(title)??0)+1);
  result.pageLabels=matches.map((r,i)=>{
   const title=titles[i];
   if(counts.get(title)===1)return title;
   const editions=r.editions?.map(releaseName).join(' / ');
   const lead=r.t.team[0];
   const detail=r.t.starter?r.t.starter+' starter':r.editions?.length===1?editions:
    r.t.roster?lead.heldItem&&label(lead.heldItem):lead&&[lead.name,lead.level!=null?'Lv. '+lead.level:null].filter(Boolean).join(' ');
   return detail?title+' · '+detail:title;
  });
 }
 const battleGame=editions?.[0]||game||v.key;
 const portrait=t.portrait??trainerSprite(t.name,battleGame);
 if(portrait)result.embeds[0].thumbnail={url:portrait};
 delete result.embeds[0].fields;
 result.embeds.push(...trainerTeamEmbeds(t.team,emojiIds,battleGame));
 return result;
}

import {categories,unnamed,aliases,label,resourceRef} from '../public/catalog.js';
import {fossilRevivals} from '../public/fossil-revival.js';
import {characters} from './characters.js';
import {supplementalPlaces} from '../public/location-supplement.js';
import {normalize,LookupError} from './pokeapi.js';
import {modernEncounterArea,modernEncounterAreaKeys,modernEncounterAreaName} from './modern-encounters.js';
import {pokegearKey} from './pokegear-data.js';
import {moveStats} from './move-mechanics.js';
const all=[...categories,'character'];
// The upstream geography and release catalogues also contain spin-off records.
const orreLocations=new Set(('outskirt-stand phenac-city snagem-hideout shadow-pokemon-lab pyrite-town pyrite-bldg '+
 'pyrite-cave realgam-tower agate-village the-under mt-battle pokemon-hq-lab gateon-port cipher-lab pokespot '+
 'onbs cipher-key-lair citadark-isle').split(' '));
const spinoffVersions=new Set(['colosseum','xd','champions']);
const releaseScope={
 location:name=>orreLocations.has(name),
 'location-area':name=>[...orreLocations].some(location=>name?.startsWith(location+'-')),
 region:name=>name==='orre',
 version:name=>spinoffVersions.has(name),
 'version-group':name=>spinoffVersions.has(name),
};
export const outsideReleaseScope=(category,name)=>Object.hasOwn(releaseScope,category)&&releaseScope[category](name);
const fullListPath=category=>category+'/?limit=10000&offset=0';
const missingResource=category=>new LookupError('No matching '+label(category).toLowerCase()+' found.',404);
export function categoryOf(value){const c=aliases[value]||value;if(!all.includes(c))throw new LookupError('Choose a supported resource category.',400);return c;}
function queryOf(value){return normalize(value);}
const keyOf=r=>r.name||resourceRef(r.url)?.key;
const row=(category,r)=>({category,key:keyOf(r),name:r.name?label(r.name):label(category)+' #'+keyOf(r)});
const score=(name,q)=>{const n=name.toLowerCase();return n===q?0:n.startsWith(q)?1:n.includes(q)?2:99;};
export function createEncyclopedia(get){
 async function list(category,limit=50,offset=0){const c=categoryOf(category);limit=Math.min(100,Math.max(1,Number(limit)||50));offset=Math.max(0,Math.min(100000,Math.floor(Number(offset)||0)));
 if(c==='character')return {category:c,count:characters.length,results:characters.slice(offset,offset+limit).map(r=>row(c,r)),offset,limit,source:'Curated official sources'};
 if(Object.hasOwn(releaseScope,c)){
  const data=await get(fullListPath(c));
  const allowed=data.results.filter(r=>!outsideReleaseScope(c,r.name));
  if(c==='location-area'){
   const names=new Set(allowed.map(r=>r.name));
   allowed.push(...modernEncounterAreaKeys().filter(name=>!names.has(name)).map(name=>({name})));
  }
  return {category:c,count:allowed.length,results:allowed.slice(offset,offset+limit).map(r=>row(c,r)),offset,limit,source:'PokéAPI'};
 }
 const data=await get(c+'/?limit='+limit+'&offset='+offset);return {category:c,count:data.count,results:data.results.map(r=>row(c,r)).filter(r=>r.key),offset,limit,source:'PokéAPI'};}
 async function lookup(category,key){const c=categoryOf(category),q=queryOf(key);
 if(c==='character'){const d=characters.find(x=>x.name===q);if(!d)throw new LookupError('Character not in the curated directory yet.',404);return {category:c,key:q,name:label(d.name),data:d,source:d.source,coverage:'Starter directory; not exhaustive.'};}
 if(c==='item'&&pokegearKey(key))return {category:c,key:'pokegear',name:'Pokégear',data:{name:'pokegear',descriptions:[{language:{name:'en'},description:'The Johto Pokégear provides a phone, a map and a radio. Mom gives it to you at home in New Bark Town.'}]},source:'https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9gear',coverage:'Gold, Silver, Crystal, HeartGold and SoulSilver.'};
 if(outsideReleaseScope(c,q))throw missingResource(c);
 if(c==='location'&&Object.hasOwn(supplementalPlaces,q)){
 const place=supplementalPlaces[q];
 return {category:c,key:q,name:place.names.en,data:{name:q,region:{name:place.region},areas:[]},source:place.source,coverage:'Documented location. Maps and encounter records may be incomplete.'};}
 if(unnamed.has(c)&&!/^\d+$/.test(q))throw new LookupError('This resource uses a numeric ID. Browse its category to find entries.',400);
 let d;try{d=await get(c+'/'+q+'/');}catch(e){
  if(c==='location-area'&&[404,503].includes(e.status)){
   const archived=modernEncounterArea(q);
   if(archived)return archived;
  }
  if(e.status===404&&c!=='pokemon')throw missingResource(c);throw e;
 }
 if(outsideReleaseScope(c,d.name))throw missingResource(c);
 if(c==='location-area'){
  const archived=modernEncounterArea(d.name,d);
  if(archived)return archived;
 }
 let machineDetails;
 if(c==='machine'||(c==='item'&&d.machines?.length)){
 const rows=c==='machine'?[d]:[];
 if(c==='item')for(let i=0;i<Math.min(d.machines.length,20);i+=4)rows.push(...await Promise.all(d.machines.slice(i,i+4).map(async x=>{try{return await get(x.machine.url);}catch{return null;}})));
 const moves=new Map();machineDetails=[];const valid=rows.filter(Boolean);
 for(let i=0;i<valid.length;i+=4)machineDetails.push(...await Promise.all(valid.slice(i,i+4).map(async x=>{
  const game=x.version_group?.name;
  let type=null;
  try{
   if(!moves.has(x.move.url))moves.set(x.move.url,get(x.move.url));
   type=moveStats(await moves.get(x.move.url),game).type?.name??null;
  }catch{}
  return {id:x.id,item:x.item?.name,move:x.move?.name,game,type};
 })));
 }
 return {category:c,key:d.name||String(d.id??q),name:d.name?label(d.name):label(c)+' #'+(d.id??q),data:d,machineDetails,source:'https://pokeapi.co/api/v2/'+c+'/'+q+'/',coverage:'Data may vary by game; fields reflect the upstream resource.'};}
 async function search(value,category=null){const q=queryOf(value);const selected=category?[categoryOf(category)]:all.filter(c=>!unnamed.has(c));const matches=[],unavailable=[];let incomplete=false;
 if(/^\d+$/.test(q)){if(!category){return {results:[{category:'pokemon',key:q,name:'Pokémon #'+q}],unavailable:[],incomplete:false};}try{const e=await lookup(selected[0],q);return {results:[{category:e.category,key:e.key,name:e.name}],unavailable:[],incomplete:false};}catch(e){if(e.status===404)return {results:[],unavailable:[],incomplete:false};throw e;}}
 if(selected.includes('item')){
  const rank=score('pokegear',q.replaceAll('-',''));
  if(rank<99)matches.push({category:'item',key:'pokegear',name:'Pokégear',rank});
 }
 if(selected.includes('location'))for(const [key,place] of Object.entries(supplementalPlaces)){
  const name=place.names.en;
  const rank=Math.min(score(normalize(name),q),score(key,q));
  if(rank<99)matches.push({category:'location',key,name,rank});
 }
 if(selected.includes('location-area'))for(const key of modernEncounterAreaKeys()){
  const rank=score(key,q);
  if(rank<99)matches.push({category:'location-area',key,name:modernEncounterAreaName(key),rank});
 }
 // Keep concurrent upstream connections under the Worker limit. Each list is edge-cached.
 for(let i=0;i<selected.length;i+=5)await Promise.all(selected.slice(i,i+5).map(async c=>{
  try{if(unnamed.has(c))return;const d=c==='character'?{results:characters,count:characters.length}:await get(fullListPath(c),3000);if(d.count>d.results.length)incomplete=true;
   for(const r of d.results){if(!r.name||outsideReleaseScope(c,r.name)||(c==='location'&&Object.hasOwn(supplementalPlaces,r.name))||(c==='location-area'&&modernEncounterAreaName(r.name)))continue;const rank=score(r.name,q);if(rank<99)matches.push({...row(c,r),rank});}
  }catch{unavailable.push(c);}
 }));
 matches.sort((a,b)=>a.rank-b.rank||a.name.localeCompare(b.name)||a.category.localeCompare(b.category));
 return {results:matches.slice(0,100).map(({rank,...r})=>r),total:matches.length,unavailable,incomplete:incomplete||unavailable.length>0||matches.length>100};}
 return {list,lookup,search};
}
export function fossilRevivalField(key){
 const revivals=fossilRevivals(key);
 if(!revivals.length)return null;
 const value=revivals.map(({pokemon,partner})=>label(pokemon)+(partner?' · with '+label(partner):'')).join('\n');
 return {name:'Revives',value};
}

export function summary(entry){
 const d=entry.data;const english=a=>(a||[]).filter(x=>x.language?.name==='en');const effect=english(d.effect_entries).find(x=>x.short_effect||x.effect);const flavor=english(d.flavor_text_entries).at(-1);
 const desc=effect?.short_effect||effect?.effect||flavor?.flavor_text||english(d.descriptions)[0]?.description||d.role||'';
 const revival=entry.category==='item'?fossilRevivalField(entry.key):null;
 const fields=revival?[revival]:[];for(const k of ['type','damage_class','power','accuracy','pp','priority','cost','category','generation','region','location','role','specialty','increased_stat','decreased_stat','move','item','version_group','main_generation','growth_rate','size','firmness','natural_gift_power']){
 const v=d[k];if(v===null||v===undefined)continue;const value=typeof v==='object'?v.name: v;if(value!==undefined)fields.push({name:label(k),value:typeof value==='string'?label(value):String(value)});}
 return {description:String(desc).replace(/\s+/g,' '),fields};
}

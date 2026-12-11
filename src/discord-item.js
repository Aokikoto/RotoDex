import {guides} from '../public/guide-registry.js';
import {label} from '../public/catalog.js';
import {machineSprite} from '../public/item-art.js';
import {fossilRevivalField,summary} from './encyclopedia.js';
import {versionGroupVersions} from './game-versions.js';
import {mapBundleFor,mapGameBundles,releaseName} from './map-game-bundles.js';
import {gameOptionEmoji,gameTags} from './discord-game-tags.js';
import {typeTags} from './discord-type-tags.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {itemCatalog,itemLocationText} from './item-catalog-data.js';

const views={details:'Details',locations:'Where to Obtain'};
const versions=mapGameBundles.flatMap(bundle=>bundle.versions);
const source='https://www.serebii.net';
const clip=(text,max)=>text.length>max?text.slice(0,max-1)+'…':text;
const select=(custom_id,placeholder,options)=>({type:1,components:[{type:3,custom_id,placeholder,min_values:1,max_values:1,options}]});

function bagDescription(item,game){
 const selected=mapBundleFor(game);
 const candidates=(item.flavor_text_entries??[]).flatMap(entry=>{
  const group=entry.version_group?.name;
  const games=versionGroupVersions[group];
  if(entry.language?.name!=='en'||!entry.text?.trim()||!Array.isArray(games))return [];
  return [{group,games,text:entry.text.replace(/\s+/g,' ').trim(),rank:Math.max(...games.map(game=>versions.indexOf(game)))}];
 }).sort((a,b)=>b.rank-a.rank);
 return candidates.find(entry=>entry.games.some(edition=>selected?.versions.includes(edition)))??candidates[0];
}

export function itemArtwork(entry){
 const modern=itemCatalog[entry.key]?.[0];
 if(modern)return {url:source+modern[1],label:mapBundleFor('bundle-'+modern[0]).name};
 const {sprites}=entry.data;
 if(sprites?.default)return {url:sprites.default,label:'PokéAPI sprite'};
 const machine=entry.machineDetails?.find(value=>value.type);
 const url=machineSprite(entry.key,machine?.type);
 return url?{url,label:'PokéAPI sprite'}:null;
}

function guideLocations(key,byGame){
 for(const [place,guide] of Object.entries(guides))for(const version of guide.versions){
  const bundles=mapGameBundles.filter(bundle=>bundle.key===version.key||bundle.versions.includes(version.key)||
   version.key==='rse'&&['rs','emerald'].includes(bundle.key));
  for(const area of version.areas){
   const items=(area.items??[]).filter(item=>item.key===key);
   const shops=(area.shops??[]).flatMap(shop=>shop.items.filter(item=>item.key===key).map(item=>({...item,shop:shop.name})));
   for(const item of [...items,...shops])for(const bundle of bundles){
    if(!byGame.has(bundle.id))byGame.set(bundle.id,[]);
    const rows=byGame.get(bundle.id),location=label(place)+' · '+area.name;
    const method=item.shop?'Shop · '+item.shop:'Location';
    const edition=bundle.versions.includes(version.key)?version.key:null;
    const existing=rows.find(row=>row.location===location&&row.method===method&&row.detail===item.detail);
    if(existing&&edition&&!existing.editions.includes(edition))existing.editions.push(edition);
    if(!existing)rows.push({location,method,detail:item.detail,editions:edition?[edition]:[]});
   }
  }
 }
}

export function itemLocations(key){
 const index=JSON.parse(itemCatalog[key]?.[1]??'{}');
 const byGame=new Map();
 for(const [bundle,rows] of Object.entries(index)){
  const locations=new Map();
  for(const [methodId,locationId,expansionId,editionId] of rows){
   const id=[methodId,locationId,expansionId].join(':');
   const method=itemLocationText[methodId],location=itemLocationText[locationId];
   const expansion=itemLocationText[expansionId],edition=itemLocationText[editionId];
   if(!locations.has(id))locations.set(id,{method,location,expansion,editions:[]});
   if(edition)locations.get(id).editions.push(...edition.split(' '));
  }
  byGame.set(bundle,[...locations.values()]);
 }
 guideLocations(key,byGame);
 return byGame;
}

export function itemMessage(entry,origin,owner,{view='details',game=null,page=1,emojiIds}={}){
 const name=entry.data.names?.find(name=>name.language?.name==='en')?.name??entry.name;
 const item=entry.data.id;
 const url=origin+'/?'+new URLSearchParams({category:'item',key:entry.key});
 const image=itemArtwork(entry);
 const locations=view==='locations'?itemLocations(entry.key):null;
 const bundles=locations?mapGameBundles.filter(bundle=>locations.has(bundle.id)):[];
 const selected=bundles.find(bundle=>bundle.id===game)??bundles.at(-1);
 const id=action=>['rditem',action,item,owner,selected?.id??game??'all'].join(':');
 const interactive=owner&&/^\d{1,10}$/.test(String(item));
 const components=interactive?[select(id('view'),'Choose an item view',Object.entries(views).map(([value,label])=>({value,label,default:value===view})))]:[];
 const sources=view==='locations'&&selected?' · Serebii and RotoDex location guides':image&&image.label!=='PokéAPI sprite'?' · Serebii':'';
 const embed={title:clip(name,256),url,color:0x27C7E8,footer:{text:'RotoDex · PokéAPI'+sources}};
 if(image)embed.thumbnail={url:image.url};
 if(view==='locations'){
  embed.title=clip(name+' — Where to Obtain',256);
  embed.description=selected?selected.name+'\nDocumented locations and methods. Coverage varies by game.':'No documented acquisition records in the current catalog.';
  if(selected){
   const records=locations.get(selected.id).map(row=>({
    name:clip(row.location,256),menuLabel:row.location,
    value:clip([row.method,row.detail,row.expansion,row.editions.map(releaseName).join(' / '),gameTags(row.editions,emojiIds)].filter(Boolean).join(' · '),1024),
   }));
   const result=fieldPage(records,game===selected.id?page:1,8);
   embed.fields=result.fields;
   if(interactive){
    components.push(select(id('game'),'Choose a game bundle',bundles.map(bundle=>({label:bundle.name,value:bundle.id,default:bundle===selected,...gameOptionEmoji(bundle.id,emojiIds)}))));
    components.push(...pageMenuRows(result.index,result.labels,kind=>id('locations-'+kind),'Choose a location or method'));
   }
  }
  const revival=fossilRevivalField(entry.key);
  if(revival)embed.fields=[revival,...(embed.fields??[])];
 }else{
  const bag=bagDescription(entry.data,game);
  const details=summary(entry);
  embed.description=bag?'**Bag description · '+bag.games.map(releaseName).join(' / ')+'**\n'+clip(bag.text,3000):clip(details.description||'No recorded bag description.',3000);
  embed.fields=details.fields.slice(0,12).map(field=>({name:clip(field.name,256),value:clip(field.value,200)||'Unknown',inline:field.name!=='Revives'}));
  const types=[...new Set((entry.machineDetails??[]).filter(machine=>!bag||machine.game===bag.group).map(machine=>machine.type).filter(Boolean))];
  for(let offset=0;offset<types.length;offset+=7){
   embed.fields.push({name:offset?'\u200b':types.length===1?'Move Type':'Move Types',value:typeTags(types.slice(offset,offset+7),emojiIds),inline:types.length===1});
  }
  if(image)embed.fields.push({name:'Item image',value:image.label,inline:true});
 }
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readItemControl(data,owner){
 const parts=String(data?.custom_id??'').split(':');
 if(parts.length!==5||parts[0]!=='rditem')return null;
 const [,action,itemId,expectedOwner,game]=parts;
 if(!/^\d{1,10}$/.test(itemId)||!/^\d{1,22}$/.test(expectedOwner)||(game!=='all'&&!mapBundleFor(game)))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const selected=game==='all'?null:game;
 if(action==='view'&&Object.hasOwn(views,value))return {itemId,view:value,game:selected,page:1};
 if(action==='game'&&mapBundleFor(value))return {itemId,view:'locations',game:value,page:1};
 const page=selectedPage(data);
 if((action==='locations-page'||action==='locations-range')&&selected&&page)return {itemId,view:'locations',game:selected,page};
 return null;
}

export async function itemResult(api,query,origin,owner,options){
 return itemMessage(await api.dex.lookup('item',query),origin,owner,options);
}

import { LookupError } from './pokeapi.js';
import {summary} from './encyclopedia.js';
import {label} from '../public/catalog.js';
import {locationMessage,locationPicker,readLocationControl} from './discord-locations.js';
import {guideCommands,readGuideControl,withGuideControls,guideResult,filteredGuidePicker} from './discord-game-picker.js';
import {nativeCommands,nativeOptions,nativeChoices} from './discord-autocomplete.js';
import {berryOptions,lookupChoices,machineOptions,shortcuts} from './discord-catalog.js';
import {mapBundleFor,mapGameSelection,releaseName} from './map-game-bundles.js';
import {gameCover,stadiumGameFor} from './game-covers.js';
import {pokemonResult,readPokemonControl} from './discord-pokemon.js';
import {itemResult,readItemControl} from './discord-item.js';
import {moveResult,readMoveControl} from './discord-move.js';
import {abilityResult,readAbilityControl} from './discord-ability.js';
import {machineResult,readMachineControl} from './discord-machine.js';
import {berryResult,readBerryControl} from './discord-berry.js';
import {natureResult,readNatureControl} from './discord-nature.js';
import {regionChoices,regionResult,readRegionControl} from './discord-region.js';
import {typeResult,readTypeControl} from './discord-type.js';
import {evolutionResult,readEvolutionControl} from './discord-evolution.js';
import {breedingResult,readBreedingControl} from './discord-breeding.js';
import {formResult,readFormControl} from './discord-form.js';
import {pokegearMessage,readPokegearControl} from './discord-pokegear.js';
import {pokegearKey} from './pokegear-data.js';
import {gameTag} from './discord-game-tags.js';
import {clipTypeText,typeBadge,typeReferences,typeTag,typeTags} from './discord-type-tags.js';
import {readEditionEmojiIds} from './discord-edition-emojis.js';
import {readTrainerDirectory,trainerBundlesFor} from './discord-trainer-directory.js';
import {isRadioPrivateResponse,radioCommand,radioDashboardMessage,radioPlayChoices,radioPlayCommand,radioQueueCommand,radioResult,readRadioControl} from './discord-radio.js';
import {isDiscordId} from './radio.js';
export {locationMessage};
export {pokemonMessage} from './discord-pokemon.js';
export const commands=[{name:'pokemon',description:'Look up a main-series Pokémon by name or National Dex ID',type:1,options:[{name:'name',description:'Pokémon name or ID',type:3,required:true}]},...['location','events'].map(name=>({name,description:name==='location'?'Find Pokémon encounters by game':'Find historical Pokémon events by game',type:1,options:[{name:'pokemon',description:'Pokémon name or ID',type:3,required:true}]}))];
commands.push({name:'search',description:'Search Pokémon encyclopedia names across categories',type:1,options:[{name:'query',description:'Name or partial name',type:3,required:true}]},{name:'lookup',description:'Look up any supported resource by category and name or ID',type:1,options:[{name:'category',description:'Resource category, e.g. item or evolution-chain',type:3,required:true},{name:'name',description:'Name or numeric ID',type:3,required:true}]},...Object.keys(shortcuts).filter(name=>name!=='game').map(name=>({name,description:'Look up '+label(shortcuts[name])+' data by name or ID',type:1,options:[{name:'name',description:'Name or numeric ID',type:3,required:true}]})));
commands.push(...['map','place','encounters','trainer'].map(name=>({name,description:({map:'View an in-game map',place:'Read a game location guide',encounters:'View wild encounters in a location area',trainer:'Look up a trainer and browse their battles'})[name],type:1,options:[{name:'name',description:'Location, area or trainer name',type:3,required:true}]})),{name:'game',description:'Choose a game to view its encyclopedia record',type:1},{name:'team',description:'Open the RotoDex team builder',type:1});
commands.push(radioCommand,radioPlayCommand,radioQueueCommand);
for(const command of commands){
  command.integration_types=[0,1];
  command.contexts=[0,1,2];
  if(nativeCommands.includes(command.name))command.options=nativeOptions(command.name);
  else if(command.name==='tm'){
    command.description='Look up a TM, HM or TR in a Pokémon game bundle';
    command.options=machineOptions;
  }
  else if(command.name==='berry'){
    command.description='Look up a Berry and its uses in a Pokémon game bundle';
    command.options=berryOptions;
  }
  else {
    if(command.name==='region'){
      command.description='Browse a Pokémon region, its games, and their maps';
      command.options[0].description='Region or expansion area';
    }
    for(const option of command.options??[])if(option.type===3)option.autocomplete=true;
  }
}
const encoder=new TextEncoder();
function hex(s,n) {
  if(typeof s!=='string'||s.length!==n*2||!/^[0-9a-f]+$/i.test(s)) throw new Error('Invalid hex');
  return Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
}
export async function verify(request,body,key) {
  try {
    const stamp=request.headers.get('X-Signature-Timestamp');
    if(!stamp || !/^\d+$/.test(stamp) || Math.abs(Date.now()/1000-Number(stamp))>300) return false;
    const publicKey=await crypto.subtle.importKey('raw',hex(key,32),{name:'Ed25519'},false,['verify']);
    return await crypto.subtle.verify('Ed25519',publicKey,hex(request.headers.get('X-Signature-Ed25519'),64),encoder.encode(stamp+body));
  } catch { return false; }
}
const clip=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
export async function handleDiscord(request,env,ctx,api) {
  if(request.method!=='POST') return new Response('Method not allowed',{status:405});
  if(!env.DISCORD_PUBLIC_KEY) return new Response('Not configured',{status:503});
  const raw=await request.text();
  if(!await verify(request,raw,env.DISCORD_PUBLIC_KEY)) return new Response('Invalid signature',{status:401});
  let i;
  try { i=JSON.parse(raw); } catch { return new Response('Invalid JSON',{status:400}); }
  if(!i || typeof i!=='object')return new Response('Invalid interaction',{status:400});
  const owner=i.member?.user?.id??i.user?.id;
  if(isDiscordId(env.DALE_USER_ID)&&owner===env.DALE_USER_ID){
    if(i.type===4)return Response.json({type:8,data:{choices:[]}});
    return Response.json({type:4,data:{content:'You are not authorized to use RotoDex.',flags:64,allowed_mentions:{parse:[]}}});
  }
  if(i.type===1) return Response.json({type:1});
  if(i.type===4){
    const command=i.data?.name,options=i.data?.options;
    if(command==='play'||command==='radio')return Response.json({type:8,data:{choices:await radioPlayChoices(i,env)}});
    const usesTrainerDirectory=command==='trainer'&&options?.some(option=>option.focused&&option.name==='name')&&!options.some(option=>option.name==='game');
    const directory=usesTrainerDirectory?await readTrainerDirectory(env.ASSETS):undefined;
    const choices=command==='region'?regionChoices(options?.find(option=>option.focused)?.value)
     :nativeCommands.includes(command)?nativeChoices(command,options,directory):await lookupChoices(command,options,env.ASSETS,new URL(request.url).origin);
    return Response.json({type:8,data:{choices}});
  }
  let control=null;
  const radioControl=i.type===3?readRadioControl(i.data):undefined;
  if(i.type===3){
    try {control=radioControl||readPokemonControl(i.data,owner)||readItemControl(i.data,owner)||readMoveControl(i.data,owner)||readAbilityControl(i.data,owner)||readMachineControl(i.data,owner)||readBerryControl(i.data,owner)||readNatureControl(i.data,owner)||readRegionControl(i.data,owner)||readTypeControl(i.data,owner)||readEvolutionControl(i.data,owner)||readBreedingControl(i.data,owner)||readFormControl(i.data,owner)||readPokegearControl(i.data,owner)||readLocationControl(i.data,owner)||readGuideControl(i.data,owner,i.message,new URL(request.url).origin);}catch{return Response.json({type:4,data:{content:'Invalid game selection.',flags:64}});}
    if(control?.forbidden)return Response.json({type:4,data:{content:'Run your own command to browse.',flags:64}});
    if(!control)return Response.json({type:4,data:{content:'Unknown control.',flags:64}});
  }else if(i.type!==2 || !commands.some(c=>c.name===i.data?.name)) return Response.json({type:4,data:{content:'Unknown command.',flags:64}});
  if(i.type===2&&i.data.name==='radio'){
    const dashboard=radioDashboardMessage(i,new URL(request.url).origin);
    if(dashboard)return Response.json({type:4,data:dashboard});
  }
  const name=i.data.options?.find(o=>o.name==='name'||o.name==='pokemon'||o.name==='query')?.value;
  const game=i.data.options?.find(o=>o.name==='game')?.value;
  const page=i.data.options?.find(o=>o.name==='page')?.value;
  const radio=['radio','play','queue'].includes(i.data.name)||radioControl;
  ctx.waitUntil((async()=>{
    let payload;
    try { const origin=new URL(request.url).origin; const cmd=i.data.name;
    const needsEmojis=!radio&&(control||guideCommands.includes(cmd)||['pokemon','item','move','ability','tm','berry','nature','region','type','evolution','breeding','form','location','events','lookup'].includes(cmd));
    const trainerName=control?.cmd==='trainer'?control.name:cmd==='trainer'?name:null;
    const [emojiIds,directory]=await Promise.all([
     needsEmojis?readEditionEmojiIds(env,i.application_id):undefined,
     trainerName?readTrainerDirectory(env.ASSETS):undefined,
    ]);
    const filters={battle:i.data.options?.find(o=>o.name==='battle')?.value,starter:i.data.options?.find(o=>o.name==='starter')?.value,...control?.filters,emojiIds,
     trainerBundles:trainerBundlesFor(directory,trainerName)};
    const itemLookup=cmd==='item'||cmd==='lookup'&&i.data.options?.find(o=>o.name==='category')?.value==='item';
    if(radio)payload=await radioResult(i,env,owner,origin,radioControl);
    else if(control?.pokegear||itemLookup&&pokegearKey(name))payload=pokegearMessage(origin,owner,{...control,emojiIds});
    else if(control?.itemId)payload=await itemResult(api,control.itemId,origin,owner,{...control,emojiIds});
    else if(control?.moveId)payload=await moveResult(api,env.ASSETS,control.moveId,origin,owner,{...control,emojiIds});
    else if(control?.abilityId)payload=await abilityResult(api,env.ASSETS,control.abilityId,origin,owner,{...control,emojiIds});
    else if(control?.machineId)payload=await machineResult(api,env.ASSETS,control.machineId,origin,owner,{...control,emojiIds});
    else if(control?.berryKey)payload=await berryResult(env.ASSETS,control.berryKey,origin,owner,{...control,emojiIds});
    else if(control?.natureId)payload=await natureResult(api,control.natureId,origin,owner,{...control,emojiIds});
    else if(control?.regionKey||cmd==='region')payload=regionResult(control?.regionKey??name,owner,{...control,emojiIds});
    else if(control?.typeKey)payload=await typeResult(env.ASSETS,control.typeKey,origin,owner,{...control,emojiIds});
    else if(control?.evolutionId)payload=await evolutionResult(env.ASSETS,control.evolutionId,origin,owner,{...control,emojiIds});
    else if(control?.eggGroup)payload=await breedingResult(env.ASSETS,control.eggGroup,origin,owner,{...control,emojiIds});
    else if(control?.formId)payload=await formResult(api,env.ASSETS,control.formId,origin,owner,{...control,emojiIds});
    else if(control?.view)payload=await pokemonResult(api,control.id,origin,owner,{...control,emojiIds,assets:env.ASSETS});
    else if(control?.cmd){if(control.action==='menu')payload=await filteredGuidePicker(api,control.cmd,control.name,owner,origin,emojiIds);else {const result=control.cmd==='game'?await gameResult(api,control.game,origin,filters.edition,emojiIds):await guideResult(api,control.cmd,control.name,control.game,origin,control.page,filters);payload=withGuideControls(result,control.cmd,control.name,control.game,owner,origin,filters);}}
    else if(control){const p=await locationsForSelection(api,control.id,control.action==='menu'?null:control.game);payload=control.action==='menu'?locationPicker(p,control.eventOnly,owner,emojiIds):{content:null,...locationMessage(p,origin,control.eventOnly,control.page,owner,emojiIds)};}
    else if(cmd==='pokemon')payload=await pokemonResult(api,name,origin,owner,{emojiIds});
    else if(cmd==='item')payload=await itemResult(api,name,origin,owner,{emojiIds});
    else if(cmd==='move')payload=await moveResult(api,env.ASSETS,name,origin,owner,{emojiIds});
    else if(cmd==='ability')payload=await abilityResult(api,env.ASSETS,name,origin,owner,{emojiIds});
    else if(cmd==='tm')payload=await machineResult(api,env.ASSETS,name,origin,owner,{game,emojiIds});
    else if(cmd==='berry')payload=await berryResult(env.ASSETS,name,origin,owner,{game,emojiIds});
    else if(cmd==='nature')payload=await natureResult(api,name,origin,owner,{emojiIds});
    else if(cmd==='type')payload=await typeResult(env.ASSETS,name,origin,owner,{emojiIds});
    else if(cmd==='evolution')payload=await evolutionResult(env.ASSETS,name,origin,owner,{emojiIds});
    else if(cmd==='breeding')payload=await breedingResult(env.ASSETS,name,origin,owner,{emojiIds});
    else if(cmd==='form')payload=await formResult(api,env.ASSETS,name,origin,owner,{emojiIds});
    else if(cmd==='location'||cmd==='events'){
      const selected=mapGameSelection(game);
      if(cmd==='location'&&!selected)throw new LookupError('Choose a game bundle with recorded locations.',400);
      const p=await locationsForSelection(api,name,selected);
      payload=locationMessage(p,origin,cmd==='events',page,owner,emojiIds);
    }
    else if(cmd==='game'){
      const stadium=stadiumGameFor(game||name);
      if(stadium)payload=stadiumGameResult(stadium);
      else {
        const selected=mapGameSelection(game||name);
        if(!selected)throw new LookupError('Choose a Pokémon game in the slash command.',400);
        const result=await gameResult(api,selected,origin,undefined,emojiIds);
        payload=withGuideControls(result,cmd,'game',selected,owner,origin,filters);
      }
    }
    else if(guideCommands.includes(cmd)){const selected=mapGameSelection(game);if(!selected&&cmd!=='trainer')throw new LookupError('Choose a game bundle in the slash command.',400);const result=await guideResult(api,cmd,name,selected,origin,page,filters);payload=withGuideControls(result,cmd,name,selected,owner,origin,filters);}
    else if(cmd==='team')payload={embeds:[{title:'RotoDex Team Builder',description:'Plan six Pokémon, their moves, abilities, items and natures.',url:origin+'/team.html',color:0x27C7E8}],allowed_mentions:{parse:[]}};
    else if(cmd==='search')payload=searchMessage(await api.dex.search(name),name,origin);
    else {const category=cmd==='lookup'?i.data.options.find(o=>o.name==='category')?.value:shortcuts[cmd];payload=resourceMessage(await api.dex.lookup(category,name),origin,emojiIds);} }
    catch(e){ const message=e instanceof LookupError?e.message:'Unable to retrieve that entry right now.'; if((control?.cmd||control?.evolutionId)&&(i.message?.flags&32768)){payload={flags:32768,content:null,embeds:null,components:[{type:17,accent_color:0xF08030,components:[{type:10,content:message}]}],allowed_mentions:{parse:[]}};}else payload={content:message,allowed_mentions:{parse:[]}}; }
    try {
      const r=await fetch('https://discord.com/api/v10/webhooks/'+encodeURIComponent(i.application_id)+'/'+encodeURIComponent(i.token)+'/messages/@original',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(6000)});
      if(!r.ok) console.error('Discord response failed:',r.status);
    } catch { console.error('Discord response could not be delivered'); }
  })());
  const privateRadio=radioControl?.voiceAction==='queue'||radio&&isRadioPrivateResponse(i);
  return Response.json(privateRadio?{type:5,data:{flags:64}}:control?{type:6}:{type:5});
}

async function locationsForSelection(api,name,game){
 const bundle=mapBundleFor(game);
 if(!bundle)return api.locations(name,game);
 const pokemon=await api.locations(name);
 const versions=new Set(bundle.versions);
 return {
  ...pokemon,game,
  locations:pokemon.locations.filter(encounter=>versions.has(encounter.game)),
  events:pokemon.events.map(event=>({...event,games:event.games.filter(version=>versions.has(version))})).filter(event=>event.games.length),
 };
}

async function gameResult(api,game,origin,edition,emojiIds){
 const bundle=mapBundleFor(game);
 const selectedEdition=edition??(bundle?(bundle.versions.length===1?bundle.versions[0]:undefined):game);
 if(selectedEdition){
  const payload=resourceMessage(await api.dex.lookup('version',selectedEdition),origin);
  const cover=gameCover(selectedEdition);
  if(cover)payload.embeds[0].thumbnail={url:cover};
  if(!bundle)return payload;
  payload.embeds[0].title=bundle.name+' — '+releaseName(selectedEdition);
  payload.embeds[0].description=gameTag(selectedEdition,emojiIds)+'\n'+payload.embeds[0].description;
  return {...payload,editionOptions:bundle.versions,selectedEdition};
 }
 const description=bundle.versions.map(version=>'- '+gameTag(version,emojiIds)+' ['+releaseName(version)+']('+origin+'/?'+new URLSearchParams({category:'version',key:version})+')').join('\n');
 const cover=gameCover(bundle.editions[0]);
 const thumbnail=cover?{url:cover}:undefined;
 return {embeds:[{title:bundle.name,description,thumbnail,color:0x27C7E8}],allowed_mentions:{parse:[]},editionOptions:bundle.versions};
}

function stadiumGameResult({name,source,cover,northAmerica}){
 return {embeds:[{
  title:name,url:source,thumbnail:{url:cover},color:0x27C7E8,
  fields:[{name:'Platform',value:'Nintendo 64',inline:true},{name:'North American release',value:northAmerica,inline:true}],
  footer:{text:'RotoDex · Bulbapedia · Bulbagarden Archives'},
 }],allowed_mentions:{parse:[]}};
}

export function resourceMessage(entry,origin,emojiIds){
 const s=summary(entry),url=origin+'/?'+new URLSearchParams({category:entry.category,key:entry.key});
 const {type,types,natural_gift_type}=entry.data;
 const singleType=type?.name??(typeof type==='string'?type:null);
 const fields=s.fields.map(field=>field.name==='Type'&&singleType?{...field,value:typeTag(singleType,emojiIds)}:field);
 const typings=Array.isArray(types)?types.map(row=>row.type?.name).filter(Boolean):[];
 if(typings.length)fields.unshift({name:'Types',value:typeTags(typings,emojiIds)});
 if(natural_gift_type?.name)fields.unshift({name:'Natural Gift Type',value:typeTag(natural_gift_type.name,emojiIds)});
 const machineType=entry.category==='machine'&&entry.machineDetails?.[0]?.type;
 if(machineType)fields.unshift({name:'Move Type',value:typeTag(machineType,emojiIds)});
 const badge=entry.category==='type'&&typeBadge(entry.key,emojiIds);
 return {embeds:[{title:badge?'Type':clip(entry.name,256),url,description:clipTypeText([badge,typeReferences(s.description,emojiIds),entry.coverage,'[Full record and related entries]('+url+')'].filter(Boolean).join('\n\n'),3500),fields:fields.slice(0,12).map(f=>({name:clip(f.name,256),value:clipTypeText(f.value,512)||'Unknown',inline:true})),color:0x27C7E8,footer:{text:'RotoDex • '+label(entry.category)}}],allowed_mentions:{parse:[]}};
}
export function searchMessage(data,q,origin){
 const lines=data.results.slice(0,15).map(r=>'['+r.name+']('+origin+'/?'+new URLSearchParams({category:r.category,key:r.key})+') — '+label(r.category));
 return {embeds:[{title:clip('Search: '+q,256),description:clip((lines.join('\n')||'No matching names.')+(data.incomplete?'\nSome sources or results were unavailable or limited.':''),3500),url:origin+'/?'+new URLSearchParams({q}),color:0x27C7E8,footer:{text:'RotoDex • Open the website for more results'}}],allowed_mentions:{parse:[]}};
}

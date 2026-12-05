import {gameVersions,gameName,encounterGame} from './discord-locations.js';
import {normalize,LookupError,pretty} from './pokeapi.js';
import {mapMessage,guideMessage,encounterMessage,trainerMessage} from './discord-guides.js';
export const guideCommands=['map','place','encounters','trainer','game'];
const regions=[
 ['kanto','red blue yellow red-japan green-japan blue-japan firered leafgreen lets-go-pikachu lets-go-eevee'],
 ['johto','gold silver crystal heartgold soulsilver'],
 ['hoenn','ruby sapphire emerald omega-ruby alpha-sapphire'],
 ['sinnoh','diamond pearl platinum brilliant-diamond shining-pearl'],
 ['unova','black white black-2 white-2'],
 ['kalos','x y legends-za mega-dimension'],
 ['alola','sun moon ultra-sun ultra-moon'],
 ['galar','sword shield the-isle-of-armor-sword the-isle-of-armor-shield the-crown-tundra-sword the-crown-tundra-shield'],
 ['hisui','legends-arceus'],
 ['paldea','scarlet violet the-teal-mask-scarlet the-teal-mask-violet the-indigo-disk-scarlet the-indigo-disk-violet']
];
export const regionForGame=game=>regions.find(([,games])=>games.split(' ').includes(game))?.[0];
export async function resolvePlace(dex,category,name,game){
 const q=normalize(name),region=regionForGame(game),numbered=/^route-\d+(?:-[a-z0-9-]+)?$/.test(q);
 if(numbered&&!region)throw new LookupError('Choose a specific game to identify which region this route belongs to.',400);
 const route=numbered?region+'-'+q:q;
 const keys=category==='location-area'?[route,route+'-area']:numbered?[route]:[q,...(region?[region+'-'+q]:[])];
 for(const key of [...new Set(keys)]){
  try{return await dex.lookup(category,key);}catch(e){if(e.status!==404)throw e;}
 }
 if(category==='location-area'){
  try{
   const parent=await resolvePlace(dex,'location',name,game),areas=parent.data.areas||[];
   if(areas.length===1)return await dex.lookup(category,areas[0].name);
   if(areas.length>1)throw new LookupError('Multiple encounter areas: '+areas.map(a=>pretty(a.name)).join(', ')+'. Enter an area name in /encounters.',400);
  }catch(e){if(e.status!==404)throw e;}
 }
 throw new LookupError('No matching '+(category==='location-area'?'encounter area':'location')+' found for '+pretty(q)+(game?' in '+gameName(game):'')+'.',404);
}
// Keep the query in the bot-authored embed URL, leaving custom IDs below Discord's 100-character limit.
function stateUrl(origin,cmd,name,game,page,base){
 const u=new URL(base||origin+'/',origin);
 u.searchParams.set('rdcmd',cmd);u.searchParams.set('rdname',name);u.searchParams.set('rdgame',game||'all');u.searchParams.set('rdpage',String(page));
 return u.href;
}
const cid=(cmd,owner,action,page=1)=>['rdguide',cmd,owner,action,page].join(':');
const btn=(label,custom_id,disabled=false)=>({type:2,style:2,label,custom_id,disabled});
export function guidePicker(cmd,name,owner,origin){
 const choices=[...(cmd==='game'?[]:[{label:'All games',value:'all'}]),...gameVersions.map(value=>({label:gameName(value),value}))];
 const components=[];
 for(let start=0;start<choices.length;start+=25)components.push({type:1,components:[{type:3,custom_id:cid(cmd,owner,'pick'+start),placeholder:'Select a game ('+(Math.floor(start/25)+1)+'/'+Math.ceil(choices.length/25)+')',min_values:1,max_values:1,options:choices.slice(start,start+25)}]});
 return {content:null,embeds:[{title:cmd==='game'?'Game encyclopedia':pretty(name),description:'Choose a game from the dropdown menus.',url:stateUrl(origin,cmd,name,null,1),color:0x27C7E8}],components,allowed_mentions:{parse:[]}};
}
export function readGuideControl(data,owner,message,origin){
 const parts=String(data?.custom_id||'').split(':');
 if(parts.length!==5||parts[0]!=='rdguide')return null;
 const [,cmd,expectedOwner,action,page]=parts;
 if(!guideCommands.includes(cmd)||!/^\d{1,22}$/.test(expectedOwner)||!/^(menu|prev|next|pick\d+)$/.test(action))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const url=new URL(message?.embeds?.[0]?.url||'/',origin);
 if(url.origin!==origin||url.searchParams.get('rdcmd')!==cmd)return null;
 const name=normalize(url.searchParams.get('rdname'));
 const game=encounterGame(action.startsWith('pick')?data.values?.[0]:url.searchParams.get('rdgame'));
 if(action.startsWith('pick')&&!data.values?.[0])return null;
 return {cmd,name,action,game,page:action==='prev'||action==='next'?Math.max(1,Math.min(10000,Number(page)||1)):1};
}
export function withGuideControls(payload,cmd,name,game,owner,origin){
 const embed=payload.embeds[0],match=embed.description?.match(/(?:Map|Guide page|Battle|Page)\s+(\d+)\s*(?:of|\/)\s*(\d+)/i),page=Number(match?.[1]||1),total=Number(match?.[2]||1);
 embed.url=stateUrl(origin,cmd,name,game,page,embed.url);
 const buttons=[...(total>1?[btn('Previous',cid(cmd,owner,'prev',page-1),page<=1),btn('Next',cid(cmd,owner,'next',page+1),page>=total)]:[]),btn('Change game',cid(cmd,owner,'menu'))];
 return {...payload,content:null,components:[{type:1,components:buttons}]};
}
export async function guideResult(api,cmd,name,game,origin,page=1){
 if(cmd==='trainer')return trainerMessage(name,game,origin,page);
 const category=cmd==='encounters'?'location-area':'location';
 const entry=await resolvePlace(api.dex,category,name,game);
 return (cmd==='map'?mapMessage:cmd==='place'?guideMessage:encounterMessage)(entry,game,origin,page);
}

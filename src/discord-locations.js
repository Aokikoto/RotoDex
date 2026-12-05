import {pretty,normalize,LookupError} from './pokeapi.js';

// Core game version identifiers from the PokéAPI versions catalog; DLC and Japanese releases included.
const ids='red blue yellow gold silver crystal ruby sapphire emerald firered leafgreen diamond pearl platinum heartgold soulsilver black white black-2 white-2 x y omega-ruby alpha-sapphire sun moon ultra-sun ultra-moon lets-go-pikachu lets-go-eevee sword shield the-isle-of-armor-sword the-isle-of-armor-shield the-crown-tundra-sword the-crown-tundra-shield brilliant-diamond shining-pearl legends-arceus scarlet violet the-teal-mask-scarlet the-teal-mask-violet the-indigo-disk-scarlet the-indigo-disk-violet red-japan green-japan blue-japan legends-za mega-dimension'.split(' ');
const names={firered:'FireRed',leafgreen:'LeafGreen',heartgold:'HeartGold',soulsilver:'SoulSilver','lets-go-pikachu':"Let's Go, Pikachu!",'lets-go-eevee':"Let's Go, Eevee!",'legends-arceus':'Legends: Arceus','legends-za':'Legends: Z-A','mega-dimension':'Mega Dimension (Legends: Z-A)'};
export const gameName=id=>names[id]||pretty(id);
const searchKey=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]/g,'');
export function gameChoices(query=''){
 const q=searchKey(query),all=[{name:'All games',value:'all'},...ids.slice().reverse().map(value=>({name:gameName(value),value}))];
 return all.filter(c=>searchKey(c.name).includes(q)||searchKey(c.value).includes(q)).sort((a,b)=>Number(searchKey(b.name).startsWith(q))-Number(searchKey(a.name).startsWith(q))).slice(0,25);
}
export function encounterGame(value){
 if(!value)return null;
 const key=searchKey(value);
 if(key==='all'||key==='allgames')return null;
 const match=ids.find(id=>searchKey(id)===key||searchKey(gameName(id))===key);
 if(!match)throw new LookupError('Unknown game. Choose a version from the game suggestions.',400);
 return match;
}
const levelText=r=>String(r.minLevel)+(r.minLevel===r.maxLevel?'':'–'+r.maxLevel);
const locationName=s=>pretty(s).replace(/ Area$/,'');
const methodName=s=>({walk:'Walking','poke-radar':'Poké Radar','old-rod':'Old Rod','good-rod':'Good Rod','super-rod':'Super Rod'}[s]||pretty(s));
export function groupedEncounterFields(rows,selectedGame){
 const groups=new Map();
 for(const r of rows){
  const key=JSON.stringify([r.game,r.location]);
  if(!groups.has(key))groups.set(key,{game:r.game,location:r.location,records:new Map()});
  const g=groups.get(key),conditions=[...r.conditions].sort(),rk=JSON.stringify([r.method,r.chance,conditions]);
  if(!g.records.has(rk))g.records.set(rk,{method:r.method,chance:r.chance,conditions,levels:new Map()});
  const record=g.records.get(rk),level=levelText(r);record.levels.set(level,(record.levels.get(level)||0)+1);
 }
 const fields=[];
 for(const g of groups.values()){
  const name=(selectedGame?'':gameName(g.game)+' • ')+locationName(g.location);
  let lines=[];
  for(const r of g.records.values()){
   // Keep per-slot chances and conditions intact; duplicate slots are counted, not added.
   const prefix=methodName(r.method)+' • '+r.chance+'% per slot'+(r.conditions.length?' • '+r.conditions.map(pretty).join(', '):'');
   let levels=[];
   for(const [level,count] of r.levels){
    const part=level+(count>1?' (×'+count+' slots)':'');
    if(levels.length&&(prefix.length+levels.join(', ').length+part.length+10>850)){lines.push(prefix+' • Lv. '+levels.join(', '));levels=[];}
    levels.push(part);
   }
   if(levels.length)lines.push(prefix+' • Lv. '+levels.join(', '));
  }
  let chunk='';
  for(const line of lines){
   if(chunk&&chunk.length+line.length+1>950){fields.push({name:name.slice(0,256),value:chunk});chunk='';}
   chunk+=(chunk?'\n':'')+line;
  }
  if(chunk)fields.push({name:name.slice(0,256),value:chunk});
 }
 return fields;
}
export function locationMessage(p,origin,eventOnly=false,page=1){
 const q=new URLSearchParams({pokemon:p.name,tab:eventOnly?'events':'all'});if(p.game)q.set('game',p.game);
 const fields=eventOnly?p.events.flatMap(e=>{
  const title=(e.games.map(gameName).join(' / ')+' — '+e.title).slice(0,256);
  const body=e.status+' • '+e.location+'\n'+e.details;
  const out=[];for(let i=0;i<body.length;i+=900)out.push({name:title,value:body.slice(i,i+900)});return out;
 }):groupedEncounterFields(p.locations,p.game);
 const pages=[];let current=[],length=0;
 for(const field of fields){
  const size=field.name.length+field.value.length;
  if(current.length&&(current.length>=5||length+size>4300)){pages.push(current);current=[];length=0;}
  current.push(field);length+=size;
 }
 if(current.length)pages.push(current);
 const total=Math.max(1,pages.length),index=Math.max(1,Math.min(total,Math.floor(Number(page)||1)));
 const description=(p.game?gameName(p.game):'All games')+' • '+(eventOnly?p.events.length+' recorded events':new Set(p.locations.map(r=>JSON.stringify([r.game,r.location]))).size+' game/location combinations')+(fields.length?'\nPage '+index+' of '+total+(total>1?' • Use the page option for more.':''):'\nNo records in the selected data.');
 const embed={title:p.displayName+' — '+(eventOnly?'Events':'Locations'),url:origin+'/?'+q,description,color:0x27C7E8,fields:pages[index-1]||[],footer:{text:'RotoDex • Partial coverage; missing records do not mean unavailable.'}};
 if(p.artwork)embed.thumbnail={url:p.artwork};
 return {embeds:[embed],allowed_mentions:{parse:[]}};
}

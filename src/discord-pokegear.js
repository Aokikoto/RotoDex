import {gameOptionEmoji} from './discord-game-tags.js';
import {mapBundleFor} from './map-game-bundles.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {hgssCallHours,hgssCallPeriod,hgssGymRematches,hgssNumberUnlock,hgssRematchUnlock} from './hgss-gym-rematches.js';
import {gearCards,gearRadio,pokegearContacts} from './pokegear-data.js';

const games=['bundle-gsc','bundle-hgss'];
const views={cards:'Cards and Unlocks',contacts:'Phone Contacts',radio:'Radio Stations',gyms:'Gym Leader Numbers'};
const editions={gs:'Gold / Silver',crystal:'Crystal'};
const thumbnails={
 gsc:'https://archives.bulbagarden.net/media/upload/3/36/Pok%C3%A9gear_GSC.png',
 hgss:'https://archives.bulbagarden.net/media/upload/thumb/f/f2/Pok%C3%A9gear_HGSS_m.png/200px-Pok%C3%A9gear_HGSS_m.png',
};
const select=(custom_id,placeholder,options)=>({type:1,components:[{type:3,custom_id,placeholder,min_values:1,max_values:1,options}]});
const selectedLeader=name=>hgssGymRematches.find(row=>row[2]===name)??hgssGymRematches[0];

export function pokegearMessage(origin,owner,{game='bundle-hgss',view='cards',edition='gs',leader='Falkner',page=1,emojiIds}={}){
 const bundle=mapBundleFor(game),hgss=bundle.key==='hgss';
 if(!hgss&&view==='gyms')view='cards';
 const activeLeader=selectedLeader(leader);
 const id=action=>['pokegear',action,owner,game,view,edition].join(':');
 const embed={title:'Pokégear — '+views[view],description:bundle.name,url:origin+'/?category=item&key=pokegear',
  color:0x27C7E8,footer:{text:'RotoDex · Bulbapedia · Serebii · Pokémon Database'}};
 if(view==='cards'){
  embed.thumbnail={url:thumbnails[bundle.key]};
  embed.footer.text+=' · Bulbagarden Archives';
 }
 const components=owner?[
  select(id('view'),'Choose a Pokégear feature',Object.entries(views).filter(([value])=>hgss||value!=='gyms').map(([value,label])=>({value,label,default:value===view}))),
  select(id('game'),'Choose a game bundle',games.map(value=>({value,label:mapBundleFor(value).name,default:value===game,...gameOptionEmoji(value,emojiIds)}))),
 ]:[];
 if(view==='gyms'){
  const [,,name,,,day,period,registration]=activeLeader;
  embed.title='Pokégear — '+name;
  embed.description+='\n\n'+hgssNumberUnlock+' Accepted rematches are held at the Fighting Dojo in Saffron City.';
  embed.fields=[
   {name:'Get the number',value:registration},
   {name:'Call for a rematch',value:day+' '+hgssCallPeriod[period]+' · '+hgssCallHours[period]+' in-game\n'+hgssRematchUnlock},
  ];
  if(owner)components.push(select(id('leader'),'Choose a Gym Leader',hgssGymRematches.map(([,,name])=>({label:name,value:name,default:name===activeLeader[2]}))));
 }else{
  const records=view==='contacts'?pokegearContacts(bundle.key,edition):view==='radio'?gearRadio[bundle.key]:gearCards[bundle.key];
  const result=fieldPage(records.map(([name,value])=>({name,value})),page,view==='contacts'?8:7);
  embed.fields=result.fields;
  if(view==='radio')embed.description+='\nTune using the '+(hgss?'station buttons or touch-screen dial. Broadcast times follow the in-game clock.':'listed frequencies. Broadcast times follow the in-game clock.');
  if(view==='contacts'){
   embed.description+='\n'+(hgss?'Call a Trainer during their listed in-game rematch window.':
    editions[edition]+' · The phone holds 10 entries, including Mom and Professor Elm. Trainers may call to request a rematch.');
   if(owner&&!hgss)components.push(select(id('edition'),'Choose a contact list',Object.entries(editions).map(([value,label])=>({value,label,default:value===edition}))));
  }
  if(owner)components.push(...pageMenuRows(result.index,result.labels,id,view==='contacts'?'Choose a contact range':'Choose a station range'));
 }
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readPokegearControl(data,owner){
 const [prefix,action,expectedOwner,game,view,edition,...rest]=String(data?.custom_id??'').split(':');
 if(prefix!=='pokegear'||rest.length||!/^\d{1,22}$/.test(expectedOwner)||!games.includes(game)||!Object.hasOwn(views,view)||!Object.hasOwn(editions,edition))return null;
 if(expectedOwner!==owner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const state={pokegear:true,game,view,edition,page:1};
 if(action==='view'&&Object.hasOwn(views,value))return {...state,view:value};
 if(action==='game'&&games.includes(value))return {...state,game:value};
 if(action==='edition'&&Object.hasOwn(editions,value))return {...state,edition:value};
 if(action==='leader'&&hgssGymRematches.some(row=>row[2]===value))return {...state,leader:value,view:'gyms'};
 const page=selectedPage(data);
 if((action==='page'||action==='range')&&page)return {...state,page};
 return null;
}

import {teamStorageKey,emptySlot,moveOptions,formatName,exportTeam,teamChoices,teamHeldItemChoices,
 teamGameId,teamGameScope,gameTeamSlot,abilityOptions} from './team-model.js';
import {teamPicker} from './team-picker.js';
import {colors} from './item-art.js';
import {teamMatchups} from './team-matchups.js';
import {renderTeamMatchups} from './team-matchups-view.js';

const $=selector=>document.querySelector(selector);
const root=$('#slots'),game=$('#game'),message=$('#message'),matchups=$('#matchups');
const clear=$('#clear'),copy=$('#copy');
const levels=Array.from({length:100},(_,index)=>String(index+1));
const clampLevel=value=>Math.max(1,Math.min(100,Math.round(Number(value)||50)));
let slots=Array.from({length:6},emptySlot),version='',tokens=Array(6).fill(0),catalogData,typeCatalog,scope,abilityRequest,gameRevision=0,exportText='';
try{
 const saved=JSON.parse(localStorage.getItem(teamStorageKey)||'null');
 if(saved?.slots?.length===6){
  slots=saved.slots.map(slot=>({
   ...emptySlot(),...slot,level:clampLevel(slot?.level),moves:Array.from({length:4},(_,i)=>slot?.moves?.[i]||''),
  }));
  version=saved.version||'';
 }
}catch{}

function el(tag,text,cls){
 const node=document.createElement(tag);
 if(text!=null)node.textContent=text;
 if(cls)node.className=cls;
 return node;
}

function badge(type){
 const chip=el('span',formatName(type),'type-chip');
 chip.dataset.type=type;
 chip.style.backgroundColor=colors[type]||'#8296ad';
 return chip;
}

function persist(){
 try{localStorage.setItem(teamStorageKey,JSON.stringify({slots,version}));}
 catch{message.textContent='Browser storage unavailable. Export your team before leaving.';}
 const team=slots.map(slot=>gameTeamSlot(slot,scope));
 exportText=exportTeam(team);
 copy.disabled=!exportText;
 renderTeamMatchups(matchups,teamMatchups(team,typeCatalog,version),{el,badge});
}

function option(value,name){
 const node=el('option',name);
 node.value=value;
 return node;
}

function fillSelect(control,choices,current,placeholder){
 const selected=current==null?'':String(current);
 const match=choices.find(choice=>choice.value===selected||choice.name.toLowerCase()===selected.toLowerCase());
 const entries=choices.map(choice=>option(choice.value,choice.name));
 if(placeholder)entries.unshift(option('',placeholder));
 if(selected&&!match)entries.push(option(selected,formatName(selected)));
 control.replaceChildren(...entries);
 control.value=match?.value??selected;
}

function selectField(parent,label,choices,current,placeholder,change){
 const field=el('label',label);
 const control=el('select');
 control.setAttribute('aria-label',label);
 fillSelect(control,choices,current,placeholder);
 control.addEventListener('change',()=>{change(control.value);persist();});
 field.append(control);
 parent.append(field);
 return control;
}

const namedOptions=values=>values.map(value=>({value,name:formatName(value)}));

async function asset(filename){
 const response=await fetch('/'+filename);
 if(!response.ok)throw Error('Team choices unavailable');
 return response.json();
}

async function api(path,params){
 const response=await fetch('/api/'+path+'?'+new URLSearchParams(params));
 const data=await response.json();
 if(!response.ok)throw Error(data.error||'Lookup failed');
 return data;
}

function draw(i,focus=false){
 const slot=slots[i],card=root.children[i],activeGame=scope;
 const active=gameTeamSlot(slot,activeGame);
 card.replaceChildren(el('h2','Slot '+(i+1)));
 const note=el('p',null,'team-slot-status');
 note.setAttribute('role','status');
 const pokemon=active.pokemon;
 const picker=teamPicker({
  el,label:'Pokémon in slot '+(i+1),value:slot.pokemon?'Change Pokémon':'Choose a Pokémon',searchLabel:'Search Pokémon or ID',
  load:async()=>activeGame?catalogData.pokemon.filter(choice=>activeGame.pokemon.has(choice.value)):catalogData.pokemon,
  onChoose:async({value})=>{
   // Selecting the current Pokémon also invalidates an earlier in-flight replacement.
   const token=++tokens[i];
   if(value===pokemon?.name){note.textContent='';return;}
   note.textContent='Loading Pokémon…';
   try{
    const {data}=await api('resource',{category:'pokemon',key:value});
    if(token!==tokens[i])return;
    const {name,id,types,abilities,moves,sprites}=data;
    slots[i]={...emptySlot(),pokemon:{name,id,types,abilities,moves,sprite:sprites?.other?.['official-artwork']?.front_default||sprites?.front_default}};
    draw(i,card.contains(document.activeElement));
    persist();
   }catch(error){if(token===tokens[i])note.textContent=error.message;}
  },
 });
 card.append(picker.node,note);
 if(focus)picker.trigger.focus({preventScroll:true});
 if(!slot.pokemon)return;
 const remove=el('button','Remove Pokémon','secondary');
 remove.type='button';
 remove.addEventListener('click',()=>{
  tokens[i]++;
  slots[i]=emptySlot();
  draw(i,true);
  persist();
 });
 if(!pokemon){
  note.textContent='No '+activeGame.name+' record for '+formatName(slot.pokemon.name)+'.';
  card.append(remove);
  return;
 }

 const hero=el('div',null,'team-hero');
 if(pokemon.sprite){
  const image=el('img');
  image.src=pokemon.sprite;
  image.alt=formatName(pokemon.name);
  hero.append(image);
 }
 const info=el('div');
 const profile=el('a',formatName(pokemon.name));
 profile.href='/?pokemon='+encodeURIComponent(pokemon.name);
 const types=el('div');
 for(const {type} of pokemon.types??[])types.append(badge(type.name));
 info.append(profile,types);
 hero.append(info);
 card.append(hero);

 selectField(card,'Level',namedOptions(levels),slot.level,'',value=>{slot.level=Number(value);});
 if(!activeGame||activeGame.abilities){
  selectField(card,'Ability',namedOptions(abilityOptions(pokemon,activeGame)),active.ability,'Choose an ability',value=>{slot.ability=value;});
 }

 if(!activeGame||activeGame.canHoldItems){
  const itemField=el('div',null,'team-field');
  const item=teamPicker({
   el,label:'Held item',value:active.item||'No held item',searchLabel:'Search held items',load:async()=>activeGame?.items??catalogData.itemChoices,
   onChoose:choice=>{
    slot.item=choice.value?choice.name:'';
    item.setValue(choice.name);
    persist();
   },
  });
  itemField.append(el('span','Held item'),item.node);
  card.append(itemField);
 }

 if(!activeGame||activeGame.generation>=3){
  selectField(card,'Nature',catalogData.nature,active.nature,'Choose a nature',value=>{slot.nature=value;});
 }
 const options=namedOptions(moveOptions(pokemon,activeGame));
 active.moves.forEach((move,index)=>selectField(card,'Move '+(index+1),options,move,'Choose a move',value=>{slot.moves[index]=value;}));
 if((slot.item&&!active.item)||(slot.ability&&!active.ability)||(slot.nature&&!active.nature)||slot.moves.some((move,index)=>move&&!active.moves[index])){
  card.append(el('p','Some saved choices are hidden for this game.'));
 }
 card.append(remove);
}

async function selectGame(next){
 const revision=++gameRevision;
 const key=teamGameId(catalogData.games,next);
 const selected=catalogData.games[key];
 version=key;
 game.value=key;
 tokens=tokens.map(token=>token+1);
 root.hidden=true;
 clear.disabled=copy.disabled=true;
 exportText='';
 matchups.replaceChildren();
 if(selected)message.textContent='Loading game choices…';
 try{
  let nextScope;
  if(selected){
   let abilities;
   if(selected.abilities){
    abilityRequest??=asset('discord-abilities.json').catch(error=>{
     abilityRequest=undefined;
     throw error;
    });
    abilities=await abilityRequest;
   }
   if(revision!==gameRevision)return;
   nextScope=teamGameScope(key,selected,typeCatalog,abilities,catalogData);
  }
  scope=nextScope;
  slots.forEach((_,i)=>draw(i));
  root.hidden=false;
  clear.disabled=copy.disabled=false;
  message.textContent='';
  persist();
 }catch{
  if(revision===gameRevision)message.textContent='Could not load choices for this game.';
 }
}

for(let i=0;i<6;i++)root.append(el('article',null,'team-slot'));
game.disabled=true;
root.hidden=true;
clear.disabled=copy.disabled=true;
Promise.all([asset('discord-catalog.json'),asset('discord-types.json')]).then(([data,types])=>{
 typeCatalog=types;
 catalogData={games:data['team-games'],pokemon:teamChoices(data.pokemon),itemChoices:teamHeldItemChoices(data),
  nature:teamChoices(data.nature),ability:data.ability};
 fillSelect(game,Object.entries(catalogData.games).map(([value,entry])=>({value,name:entry.name})),teamGameId(catalogData.games,version),'All recorded games');
 game.disabled=false;
 return selectGame(version);
}).catch(()=>{message.textContent='Could not load team choices.';});

document.addEventListener('pointerdown',event=>{
 const open=root.querySelector('.team-picker[open]');
 if(open&&!open.contains(event.target))open.open=false;
});

game.addEventListener('change',()=>selectGame(game.value));

clear.addEventListener('click',()=>{
 if(!confirm('Clear all six team slots?'))return;
 slots=Array.from({length:6},emptySlot);
 tokens=tokens.map(token=>token+1);
 slots.forEach((_,i)=>draw(i));
 persist();
});

copy.addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(exportText);message.textContent='Team export copied.';}
 catch{
  const dialog=$('#copy-export');
  const text=$('#export-fallback');
  text.value=exportText;
  dialog.showModal();
  text.select();
 }
});

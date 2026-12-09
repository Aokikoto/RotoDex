import {emptySlot,moveOptions,formatName,exportTeam,teamTypes,teamChoices,searchTeamChoices} from './team-model.js';
import {teamPicker} from './team-picker.js';
import {colors} from './item-art.js';

const $=selector=>document.querySelector(selector);
const root=$('#slots'),game=$('#game'),message=$('#message'),out=$('#export');
const store='rotodex-team-v1';
const levels=Array.from({length:100},(_,index)=>String(index+1));
const clampLevel=value=>Math.max(1,Math.min(100,Math.round(Number(value)||50)));
let slots=Array.from({length:6},emptySlot),version='',tokens=Array(6).fill(0),catalogRequest;
try{
 const saved=JSON.parse(localStorage.getItem(store)||'null');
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

function badge(type,count){
 const chip=el('span',formatName(type)+(count?' × '+count:''),'type-chip');
 chip.style.backgroundColor=colors[type]||'#8296ad';
 return chip;
}

function persist(){
 try{localStorage.setItem(store,JSON.stringify({slots,version}));}
 catch{message.textContent='Browser storage unavailable. Export your team before leaving.';}
 out.value=exportTeam(slots);
 const types=$('#types');
 types.replaceChildren(...Object.entries(teamTypes(slots)).sort().map(([type,count])=>badge(type,count)));
 if(!slots.some(slot=>slot.pokemon))types.append(el('p','Add Pokémon to see their types.'));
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

function catalog(){
 if(!catalogRequest)catalogRequest=fetch('/discord-catalog.json').then(async response=>{
  if(!response.ok)throw Error('Team choices unavailable');
  const data=await response.json();
  const [noItem]=teamChoices([['',null,'No held item','none']]);
  return {pokemon:teamChoices(data.pokemon),item:[noItem,...teamChoices(data.item)],nature:teamChoices(data.nature)};
 }).catch(error=>{catalogRequest=undefined;throw error;});
 return catalogRequest;
}

async function api(path,params){
 const response=await fetch('/api/'+path+'?'+new URLSearchParams(params));
 const data=await response.json();
 if(!response.ok)throw Error(data.error||'Lookup failed');
 return data;
}

function draw(i,focus=false){
 const slot=slots[i],card=root.children[i];
 card.replaceChildren(el('h2','Slot '+(i+1)));
 const note=el('p',null,'team-slot-status');
 note.setAttribute('role','status');
 const pokemon=slot.pokemon;
 const picker=teamPicker({
  el,label:'Pokémon in slot '+(i+1),value:pokemon?'Change Pokémon':'Choose a Pokémon',searchLabel:'Search Pokémon or ID',
  load:async()=>(await catalog()).pokemon,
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
 if(!pokemon)return;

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
 selectField(card,'Ability',namedOptions((pokemon.abilities??[]).map(row=>row.ability.name)),slot.ability,'Choose an ability',value=>{slot.ability=value;});

 const itemField=el('div',null,'team-field');
 const item=teamPicker({
  el,label:'Held item',value:slot.item||'No held item',searchLabel:'Search held items',load:async()=>(await catalog()).item,
  onChoose:choice=>{
   slot.item=choice.value?choice.name:'';
   item.setValue(choice.name);
   persist();
  },
 });
 itemField.append(el('span','Held item'),item.node);
 card.append(itemField);

 const nature=selectField(card,'Nature',[],slot.nature,'Choose a nature',value=>{slot.nature=value;});
 catalog().then(({nature:choices})=>{
  if(nature.isConnected)fillSelect(nature,choices,slot.nature,'Choose a nature');
 }).catch(()=>{if(nature.isConnected)note.textContent='Could not load the nature list.';});

 const moves=moveOptions(pokemon,version);
 const options=namedOptions(moves);
 slot.moves.forEach((move,index)=>selectField(card,'Move '+(index+1),options,move,'Choose a move',value=>{slot.moves[index]=value;}));
 if(slot.moves.some(move=>move&&!moves.includes(move)))card.append(el('p','Some selected moves are not recorded for this version group.'));
 const remove=el('button','Remove Pokémon','secondary');
 remove.type='button';
 remove.addEventListener('click',()=>{
  tokens[i]++;
  slots[i]=emptySlot();
  draw(i,true);
  persist();
 });
 card.append(remove);
}

for(let i=0;i<6;i++){
 root.append(el('article',null,'team-slot'));
 draw(i);
}
persist();

document.addEventListener('pointerdown',event=>{
 const open=root.querySelector('.team-picker[open]');
 if(open&&!open.contains(event.target))open.open=false;
});

api('browse',{category:'version-group',limit:100}).then(({results})=>{
 fillSelect(game,results.map(row=>({value:row.key,name:row.name})),version,'All recorded games');
}).catch(error=>{message.textContent='Version list unavailable: '+error.message;});

game.addEventListener('change',()=>{
 version=game.value;
 slots.forEach((_,i)=>{tokens[i]++;draw(i);});
 persist();
});

$('#clear').addEventListener('click',()=>{
 if(!confirm('Clear all six team slots?'))return;
 slots=Array.from({length:6},emptySlot);
 tokens=tokens.map(token=>token+1);
 slots.forEach((_,i)=>draw(i));
 persist();
});

$('#copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(out.value);message.textContent='Team export copied.';}
 catch{out.select();message.textContent='Select and copy the export below.';}
});

import {formatName,teamChoices,teamGameId,teamStorageKey} from './team-model.js';
import {teamPicker} from './team-picker.js';
import {cardFileName,cardName,cardPokemon,cardRoster,cardState,cardStorageKey,defaultPortrait,themes} from './trainer-card-model.js';
import {drawTrainerCard} from './trainer-card-renderer.js';

const $=selector=>document.querySelector(selector);
const canvas=$('#trainer-preview'),roster=$('#card-roster'),status=$('#card-status'),download=$('#card-download');
const nameInput=$('#trainer-name'),themeInput=$('#card-style');
const importButton=$('#import-team');
const sprites='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const spriteCache=new Map();
const portraitCache=new Map();
const saved=readStorage(cardStorageKey);
const card=cardState(saved);
let renderRevision=0,rosterRevision=0,catalogRequest,typesRequest,portraitsRequest;

function readStorage(key){
 try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}
}

function saveCard(){
 try{localStorage.setItem(cardStorageKey,JSON.stringify(card));}
 catch{status.textContent='Browser storage is unavailable. You can still download this card.';}
}

function el(tag,text,cls){
 const node=document.createElement(tag);
 if(text!=null)node.textContent=text;
 if(cls)node.className=cls;
 return node;
}

async function asset(filename){
 const response=await fetch('/'+filename);
 if(!response.ok)throw Error('Pokémon data unavailable');
 return response.json();
}

function catalog(){
 catalogRequest??=asset('discord-catalog.json').then(data=>({
  games:data['team-games'],choices:teamChoices(data.pokemon),
  pokemon:new Map(data.pokemon.map(([key,id,name])=>[key,cardPokemon({key,id,name:name??formatName(key)})])),
 })).catch(error=>{catalogRequest=undefined;throw error;});
 return catalogRequest;
}

function loadImage(src){
 return new Promise(resolve=>{
  const image=new Image();
  image.crossOrigin='anonymous';
  const finish=result=>{
   clearTimeout(timer);
   image.onload=image.onerror=null;
   resolve(result);
  };
  const timer=setTimeout(()=>finish(null),4000);
  image.onload=()=>finish(image.naturalWidth&&image.naturalHeight?image:null);
  image.onerror=()=>finish(null);
  image.src=src;
 });
}

function pokemonSprite(member){
 if(!member)return null;
 const {id}=member;
 if(!spriteCache.has(id)){
  const image=(async()=>{
   for(const prefix of ['', 'other/home/', 'other/official-artwork/']){
    const result=await loadImage(sprites+prefix+id+'.png');
    if(result)return result;
   }
   return null;
  })();
  spriteCache.set(id,image);
 }
 return spriteCache.get(id);
}

function mastersPortraits(){
 portraitsRequest??=asset('masters-portraits.json').then(rows=>({
  choices:teamChoices(rows.map(([key,name])=>[key,'',name])),
  byKey:new Map(rows.map(([key,name,path])=>[key,{key,name,path}])),
 })).catch(error=>{portraitsRequest=undefined;throw error;});
 return portraitsRequest;
}

async function portraitImage(key){
 const {byKey}=await mastersPortraits();
 const entry=byKey.get(key)??byKey.get(defaultPortrait);
 if(!portraitCache.has(entry.key)){
  portraitCache.set(entry.key,loadImage('/masters-portraits/'+entry.key+'.webp').then(image=>{
   if(!image)portraitCache.delete(entry.key);
   return image;
  }));
 }
 return {entry,image:await portraitCache.get(entry.key)};
}

const portraitPicker=teamPicker({
 el,label:'Trainer portrait',value:'Choose a trainer portrait',searchLabel:'Search Pokémon Masters EX trainers',
 load:async()=>(await mastersPortraits()).choices,
 onChoose:({value,name})=>{
  card.portrait=value;
  portraitPicker.setValue(name);
  status.textContent='';
  update();
 },
});
$('#card-portrait').append(portraitPicker.node);

async function render(){
 const revision=++renderRevision;
 const pokemonNames=card.team.filter(Boolean).map(member=>member.name);
 canvas.setAttribute('aria-label',cardName(card.name)+'’s trainer card'+(pokemonNames.length?' with '+pokemonNames.join(', '):' with an empty team'));
 download.disabled=true;
 const [art,portrait]=await Promise.all([Promise.all(card.team.map(pokemonSprite)),portraitImage(card.portrait).catch(()=>null)]);
 if(revision!==renderRevision)return;
 drawTrainerCard(canvas,card,art,portrait?.image);
 if(portrait){
  card.portrait=portrait.entry.key;
  portraitPicker.setValue(portrait.entry.name);
 }
 if(!portrait?.image)status.textContent='Could not load the trainer portrait. Choose a portrait to try again.';
 download.disabled=!portrait?.image;
}

function update(){
 saveCard();
 void render();
}

function drawRoster(){
 const slots=card.team.map((member,index)=>{
  const slot=el('li',null,'card-roster-slot');
  const picker=teamPicker({
   el,label:'Pokémon in slot '+(index+1),value:member?.name??'Choose a Pokémon',searchLabel:'Search Pokémon or ID',
   load:async()=>(await catalog()).choices,
   onChoose:async choice=>{
    const reference=++rosterRevision;
    const entry=(await catalog()).pokemon.get(choice.value);
    if(reference!==rosterRevision||!entry)return;
    card.team[index]=entry;
    picker.setValue(entry.name);
    remove.hidden=false;
    update();
   },
  });
  const remove=el('button','Remove','card-roster-remove');
  remove.type='button';
  remove.hidden=!member;
  remove.setAttribute('aria-label','Remove Pokémon from slot '+(index+1));
  remove.addEventListener('click',()=>{
   rosterRevision++;
   card.team[index]=null;
   remove.hidden=true;
   picker.setValue('Choose a Pokémon');
   picker.trigger.focus({preventScroll:true});
   update();
  });
  slot.append(picker.node,remove);
  return slot;
 });
 roster.replaceChildren(...slots);
}

async function importTeam(initial=false){
 const reference=++rosterRevision;
 const team=readStorage(teamStorageKey);
 const members=cardRoster(team?.slots?.map(slot=>slot?.pokemon));
 if(!members.some(Boolean)){
  if(!initial)status.textContent='Add Pokémon in Team Builder to bring a roster into this card.';
  return;
 }
 try{
  const data=await catalog();
  const game=teamGameId(data.games,team.version);
  let available;
  if(game){
   typesRequest??=asset('discord-types.json').catch(error=>{typesRequest=undefined;throw error;});
   const types=await typesRequest;
   available=new Set(types.games[game][1].map(([id])=>id));
  }
  if(reference!==rosterRevision)return;
  const filtered=members.map(member=>member&&(!available||available.has(member.id))?(data.pokemon.get(member.key)??member):null);
  if(!filtered.some(Boolean)){
   if(!initial)status.textContent='The saved team has no Pokémon listed for its selected game.';
   return;
  }
  card.team=filtered;
  drawRoster();
  update();
  if(!initial)status.textContent='Team Builder roster added to the card.';
 }catch{
  if(reference===rosterRevision)status.textContent='Could not load the Team Builder roster.';
 }
}

for(const [value,{name}] of Object.entries(themes)){
 const opt=el('option',name);
 opt.value=value;
 themeInput.append(opt);
}
nameInput.value=card.name;
themeInput.value=card.theme;
nameInput.addEventListener('input',()=>{card.name=nameInput.value;update();});
themeInput.addEventListener('change',()=>{card.theme=themeInput.value;update();});
importButton.addEventListener('click',()=>importTeam());

download.addEventListener('click',()=>{
 const name=cardFileName(card.name);
 canvas.toBlob(blob=>{
  if(!blob){status.textContent='Could not create the PNG. Try downloading again.';return;}
  const link=el('a');
  link.href=URL.createObjectURL(blob);
  link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),20000);
  status.textContent='Trainer card PNG ready.';
 },'image/png');
});

document.addEventListener('pointerdown',event=>{
 const open=$('.trainer-page .team-picker[open]');
 if(open&&!open.contains(event.target))open.open=false;
});

drawRoster();
void render();
if(!saved)void importTeam(true);

import {formatName} from './team-model.js';

export const cardStorageKey='rotodex-trainer-card-v1';
export const themes={
 midnight:{name:'Midnight',top:'#183258',bottom:'#0a1327',panel:'#152744',tile:'#203958',accent:'#59ddff',text:'#f0fbff',muted:'#b1cadc'},
 evergreen:{name:'Evergreen',top:'#18493f',bottom:'#101e21',panel:'#183833',tile:'#255346',accent:'#9ce6b4',text:'#f1fff0',muted:'#c0e1cc'},
 sunset:{name:'Sunset',top:'#57354a',bottom:'#25172b',panel:'#3c2942',tile:'#523750',accent:'#ffbe87',text:'#fff5ec',muted:'#ebcbd1'},
};
export const defaultPortrait='red-sygna';

export function cardPokemon(data){
 const id=Number(data?.id);
 const key=data?.key??data?.name;
 return Number.isSafeInteger(id)&&id>0&&typeof key==='string'&&/^[a-z0-9-]+$/.test(key)?
  {id,key,name:String(data.displayName??(data.key?data.name:null)??formatName(key)).slice(0,80)}:null;
}

export function cardRoster(slots){
 return Array.from({length:6},(_,index)=>cardPokemon(slots?.[index]));
}

export function cardState(saved){
 const name=typeof saved?.name==='string'?saved.name.slice(0,32):'';
 const theme=Object.hasOwn(themes,saved?.theme)?saved.theme:'midnight';
 const portrait=typeof saved?.portrait==='string'&&/^[a-z0-9-]+$/.test(saved.portrait)?saved.portrait:defaultPortrait;
 return {name,theme,portrait,team:cardRoster(saved?.team)};
}

export function cardName(value){return value.trim()||'Trainer';}

export function cardFileName(name){
 const slug=name.trim().normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 return (slug||'rotodex')+'-trainer-card.png';
}

import typing from './pokemon-battle-typing-data.js';
import {spriteIds} from './pokemon-sprite-ids.js';
import {mapGameBundles} from './map-game-bundles.js';

const generationByGame=new Map(mapGameBundles.flatMap(({id,key,versions})=>
 [id,key,...versions].map(game=>[game,typing.generations[id]])));
generationByGame.set('stadium',1);
generationByGame.set('stadium-2',2);
generationByGame.set('bundle-stadium',1);
generationByGame.set('bundle-stadium-2',2);
const knownTypes=new Set(Object.values(typing.names));
const speciesByForm=new Map(Object.entries(typing.forms).flatMap(([species,forms])=>
 forms.map(([id])=>[id,Number(species)])));
const speciesKey=name=>String(name??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/♀/g,'-f').replace(/♂/g,'-m').replace(/[.’']/g,'')
 .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const regionForms={alolan:'alola',galarian:'galar',hisuian:'hisui',paldean:'paldea'};
const archiveForms={'basculin-b':'Basculin (Blue-Striped)','meowstic-f':'Meowstic (Female)',
 'pumpkaboo-s':'Pumpkaboo (Small)','pumpkaboo-m':'Pumpkaboo (Average)','pumpkaboo-l':'Pumpkaboo (Large)','pumpkaboo-xl':'Pumpkaboo (Super)',
 'gourgeist-s':'Gourgeist (Small)','gourgeist-m':'Gourgeist (Average)','gourgeist-l':'Gourgeist (Large)','gourgeist-xl':'Gourgeist (Super)',
 'oricorio-e':'Oricorio (Pom-Pom)','oricorio-p':'Oricorio (Pa’u)','oricorio-g':'Oricorio (Sensu)','minior-c':'Minior (Core)',
 'darmanitan-galar':'Galarian Darmanitan','toxtricity-low-key-form':'Toxtricity (Low Key)',
 'urshifu-single-strike-style':'Urshifu (Single Strike)','urshifu-rapid-strike-style':'Urshifu (Rapid Strike)'};
const defaultForms={'minior-core':'minior-red','darmanitan-galar':'darmanitan-galar-standard','pyroar-female':'pyroar'};
export const battlePokemonName=name=>archiveForms[speciesKey(name)]??name;
function nameId(name){
 const key=speciesKey(battlePokemonName(name))
  .replace(/^(alolan|galarian|hisuian|paldean)-(.+)$/,(match,region,species)=>species+'-'+regionForms[region])
  .replace(/-(alolan|galarian|hisuian|paldean)$/,(match,region)=>'-'+regionForms[region]);
 const form=defaultForms[key]??key;
 return spriteIds[form]??typing.aliases[form];
}
const family=id=>speciesByForm.get(id)??id;
export function battlePokemonId(name,id){
 const named=nameId(name),supplied=Number(id);
 // Some tables supply local Pokédex numbers instead of National Pokédex IDs.
 const matchingId=typing.current[supplied]&&(!named||family(supplied)===family(named));
 return speciesByForm.has(named)||!matchingId?named:supplied;
}
function typeSnapshot(id,generation){
 const historical=typing.past[id]?.find(([lastGeneration])=>lastGeneration>=generation)?.slice(1);
 return (historical??typing.current[id]??[]).map(type=>typing.names[type]).filter(Boolean);
}

export function battlePokemonTypes(mon,game){
 const recorded=[...new Set((mon.types??[]).flatMap(type=>String(type).split('/')).map(speciesKey).filter(type=>knownTypes.has(type)))];
 if(mon.id===spriteIds.revavroom&&speciesKey(mon.name).endsWith('-starmobile')&&recorded.length)return recorded;
 const generation=generationByGame.get(game);
 if(!generation&&recorded.length)return recorded;
 const id=battlePokemonId(mon.name,mon.id);
 if(family(id)===spriteIds.silvally){
  const memory=speciesKey(mon.heldItem).match(/^([a-z]+)-memory$/)?.[1];
  if(knownTypes.has(memory))return [memory];
 }
 const types=typeSnapshot(id,generation);
 if(!types.length)return recorded;
 const sameTyping=recorded.length===types.length&&recorded.every(type=>types.includes(type));
 if(speciesByForm.has(id)||mon.form===0||!recorded.length||sameTyping)return types;
 // Some sources name the species with its form's typing but omit a form ID.
 for(const [form,debut] of typing.forms[family(id)]??[]){
  const alternate=typeSnapshot(form,generation);
  if(debut<=generation&&alternate.length===recorded.length&&alternate.every(type=>recorded.includes(type)))return alternate;
 }
 return types;
}

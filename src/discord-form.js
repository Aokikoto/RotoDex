import {label} from '../public/catalog.js';
import {loadDiscordAsset} from './discord-catalog.js';
import {evolutionMethods} from './discord-evolution-view.js';
import {gameOptionEmoji,gameTags} from './discord-game-tags.js';
import {clipTypeText,typeReferences,typeTags} from './discord-type-tags.js';
import {formAcquisition} from './form-acquisition.js';
import {mapBundleFor,mapGameBundles,releaseName} from './map-game-bundles.js';
import {LookupError,normalize} from './pokeapi.js';

const generations=['generation-i','generation-ii','generation-iii','generation-iv','generation-v','generation-vi','generation-vii','generation-viii','generation-ix'];
const statNames={hp:'HP',attack:'Attack',defense:'Defense','special-attack':'Sp. Atk','special-defense':'Sp. Def',speed:'Speed',special:'Special'};
const statKeys=Object.keys(statNames).slice(0,6);
const classicStats=['hp','attack','defense','special','speed'];
const clip=(value,limit)=>value.length>limit?value.slice(0,limit-1)+'…':value;
const english=rows=>rows?.find(row=>row.language?.name==='en')?.name;
const clean=text=>String(text??'').replace(/\s+/g,' ').trim();
const fold=value=>value?.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const changesThrough=(changes,generation)=> (changes??[]).map(row=>[generations.indexOf(row.generation?.name)+1,row])
 .filter(([last])=>last>=generation).sort(([a],[b])=>b-a).map(([,row])=>row);

function formStats(pokemon,generation){
 const values=new Map((pokemon.stats??[]).map(row=>[row.stat.name,row.base_stat]));
 for(const row of changesThrough(pokemon.past_stats,generation)){
  for(const stat of row.stats??[])values.set(stat.stat.name,stat.base_stat);
 }
 const keys=generation===1?classicStats:statKeys;
 const stats=keys.filter(key=>values.has(key)).map(key=>[statNames[key],values.get(key)]);
 const lines=[stats.slice(0,3),stats.slice(3)].filter(line=>line.length).map(rows=>rows.map(([name,value])=>'**'+name+'** '+value).join(' · '));
 const total=stats.reduce((sum,[,value])=>sum+value,0);
 return {name:'Base Stats'+(stats.length===keys.length?' · '+total+' total':''),value:lines.join('\n')||'Base stats unavailable.'};
}

function formAbilities(pokemon,generation){
 const slots=new Map((pokemon.abilities??[]).map(row=>[row.slot,row]));
 for(const row of changesThrough(pokemon.past_abilities,generation)){
  for(const value of row.abilities??[]){
   if(value.ability)slots.set(value.slot,value);
   else slots.delete(value.slot);
  }
 }
 const listed=[...slots.values()].sort((a,b)=>a.slot-b.slot).filter(row=>row.ability&&(generation>=5||!row.is_hidden));
 return listed.map(row=>label(row.ability.name)+(row.is_hidden?' (Hidden)':'')).join(' / ');
}

function dexField(form,species,bundle,archive,emojiIds){
 if(!bundle)return {name:'Pokédex Entries',value:'This form has no game-specific entry in the current catalog.'};
 const byText=new Map();
 const fromApi=rows=>new Map((rows??[]).filter(row=>row.language?.name==='en').map(row=>[row.version?.name,clean(row.flavor_text)]));
 const byForm=fromApi(form.flavor_text_entries),bySpecies=fromApi(species.flavor_text_entries);
 let hasForm=false;
 for(const version of bundle.versions){
  const specific=archive?.[version]??byForm.get(version);
  const text=specific||bySpecies.get(version);
  if(!text)continue;
  if(specific)hasForm=true;
  const key=JSON.stringify([text,Boolean(specific)]);
  if(!byText.has(key))byText.set(key,{text,specific,versions:[]});
  byText.get(key).versions.push(version);
 }
 const value=[...byText.values()].map(({text,specific,versions})=>{
  const editions=versions.map(releaseName).join(' / ');
  return '**'+editions+(specific||!hasForm?'':' · Species entry')+'** '+gameTags(versions,emojiIds)+'\n'+text;
 }).join('\n\n');
 return {name:hasForm?'Pokédex Entries':'Pokédex Entries · Species',value:clip(value||'No Pokédex entry is recorded for this game bundle.',1024)};
}

async function recordedAcquisition(api,assets,origin,formKey,pokemonKey,pokemonId,bundle,kind,emojiIds){
 // A cosmetic form with a shared Pokémon record needs a form-specific source.
 if(kind||formKey!==pokemonKey)return '';
 const [encounters,evolution]=await Promise.all([
  api.locations(pokemonId).catch(()=>null),
  loadDiscordAsset(assets,origin,'discord-evolutions.json'),
 ]);
 const found=new Map();
 for(const row of encounters?.locations??[]){
  if(!bundle.versions.includes(row.game))continue;
  const name=row.locationName??label(row.location).replace(/ Area$/,'');
  const method={walk:'Walking',surf:'Surfing','in-game-trade':'In-game trade'}[row.method]??label(row.method);
  const key=name+' · '+method;
  if(!found.has(key))found.set(key,new Set());
  found.get(key).add(row.game);
 }
 const locations=[...found].slice(0,4).map(([name,editions])=>{
  const scope=bundle.editions.every(edition=>editions.has(edition))?'':gameTags([...editions],emojiIds);
  return '- '+[name,scope].filter(Boolean).join(' · ');
 });
 const chainId=evolution?.aliases[pokemonKey];
 const methods=[];
 if(chainId&&evolution.chains[chainId]){
  const [,games,rules]=evolution.chains[chainId];
  for(const index of games[bundle.id]??[]){
   const [source,target,condition]=rules[index];
   const [targetKey]=evolution.pokemon[target];
   if(targetKey!==pokemonKey)continue;
   const [sourceKey,sourceName]=evolution.pokemon[source];
   const [method]=evolutionMethods(sourceKey,targetKey,[condition],{manual:['pla','za'].includes(bundle.key)});
   if(method)methods.push('- Evolve '+sourceName+' · '+method);
  }
 }
 return [...new Set([...methods,...locations])].join('\n');
}

function formMessage(form,pokemon,species,origin,owner,{record,bundles,selected,generation,archive,acquisition,emojiIds}){
 const types=changesThrough(pokemon.past_types,generation).at(-1)?.types??(form.types?.length?form.types:pokemon.types);
 const displayName=english(form.names)||record[6]||label(form.name);
 const kind=record[5];
 const category={mega:'Mega Evolution · Temporary battle form',gmax:'Gigantamax · Temporary battle form',battle:'Temporary battle form'}[kind];
 const [sprite,home,official]=[form.sprites?.front_default,form.sprites?.other?.home?.front_default,form.sprites?.other?.['official-artwork']?.front_default];
 const artwork=home??official??sprite??(form.name===pokemon.name?
  pokemon.sprites?.other?.home?.front_default??pokemon.sprites?.other?.['official-artwork']?.front_default??pokemon.sprites?.front_default:null);
 const embed={
  title:'#'+String(species.id).padStart(4,'0')+' — '+displayName,
  description:[selected?.name??'Game availability unavailable',category].filter(Boolean).join('\n'),
  url:origin+'/?'+new URLSearchParams({category:'pokemon-form',key:form.name}),
  color:0x27C7E8,footer:{text:'RotoDex · PokéAPI · Bulbapedia · Serebii'},
  fields:[
   {name:'Typing',value:typeTags([...(types??[])].sort((a,b)=>a.slot-b.slot).map(row=>row.type.name),emojiIds)||'Unknown',inline:true},
   ...(pokemon.height>0&&pokemon.weight>0?[{name:'Size',value:pokemon.height/10+' m · '+pokemon.weight/10+' kg',inline:true}]:[]),
   formStats(pokemon,generation),dexField(form,species,selected,archive,emojiIds),
   {name:'How to Get This Form',value:clipTypeText(typeReferences(acquisition?.how||'No acquisition method is documented for this form in the selected game.',emojiIds),1024)},
  ],
 };
 if(generation>=3&&!['lgpe','pla','za'].includes(selected?.key)){
  const abilities=formAbilities(pokemon,generation);
  if(abilities)embed.fields.splice(2,0,{name:'Abilities',value:abilities,inline:true});
 }
 if(acquisition?.extra)embed.fields.push(acquisition.extra);
 if(artwork)embed.thumbnail={url:artwork};
 const components=owner&&bundles.length?[{type:1,components:[{
  type:3,custom_id:'rdform:'+form.id+':'+owner,placeholder:'Choose a game bundle',min_values:1,max_values:1,
  options:bundles.map(bundle=>({value:bundle.id,label:bundle.name,default:bundle.id===selected?.id,...gameOptionEmoji(bundle.id,emojiIds)})),
 }]}]:[];
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readFormControl(data,owner){
 const match=/^rdform:(\d{1,10}):(\d{1,22})$/.exec(data?.custom_id??'');
 if(!match)return null;
 if(owner!==match[2])return {forbidden:true};
 const game=data.values?.[0];
 if(data.values?.length!==1||!mapBundleFor(game))return null;
 return {formId:match[1],game};
}

export async function formResult(api,assets,query,origin,owner,{game,emojiIds}={}){
 const catalog=await loadDiscordAsset(assets,origin,'discord-forms.json');
 if(!catalog)throw new LookupError('The form catalog is temporarily unavailable.',503);
 const input=normalize(String(query??'').replace(/%/g,''));
 const queryKey=fold(input);
 const formKey=Object.hasOwn(catalog.forms,input)?input:Object.keys(catalog.forms).find(key=>{
  const [id,,,,,,name]=catalog.forms[key];
  return /^\d+$/.test(input)?id===Number(input):name&&fold(name)===queryKey;
 });
 if(!formKey)throw new LookupError('Choose a main-series Pokémon form from the suggestions.',404);
 const record=catalog.forms[formKey];
 const [,pokemonId,speciesKey,pokemonKey,available,kind]=record;
 const bundles=mapGameBundles.filter(bundle=>available.includes(bundle.id));
 const selected=bundles.find(bundle=>bundle.id===game)??bundles.at(-1);
 const known=formAcquisition(formKey,speciesKey,kind,selected?.key);
 const [{data:form},pokemon,species,acquisition]=await Promise.all([
  api.dex.lookup('pokemon-form',formKey),api.get('pokemon/'+pokemonId+'/'),api.get('pokemon-species/'+speciesKey+'/'),
  selected&&!known?.how?recordedAcquisition(api,assets,origin,formKey,pokemonKey,pokemonId,selected,kind,emojiIds):'',
 ]);
 return formMessage(form,pokemon,species,origin,owner,{
  record,bundles,selected,generation:catalog.generations[selected?.id]??9,
  archive:catalog.dex[formKey],acquisition:known?.how?known:{how:acquisition},emojiIds,
 });
}

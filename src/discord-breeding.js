import {everstoneRule} from './breeding-mechanics.js';
import {loadDiscordAsset} from './discord-catalog.js';
import {gameOptionEmoji} from './discord-game-tags.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {eggGroups} from './egg-groups.js';
import {mapBundleFor,mapGameBundles} from './map-game-bundles.js';
import {LookupError} from './pokeapi.js';

const views={guide:'Breeding Guide',pokemon:'Pokémon in This Group'};
const locations={
 gsc:'Route 34 Day Care, south of Goldenrod City.',
 rs:'Route 117 Day Care, between Mauville City and Verdanturf Town.',
 emerald:'Route 117 Day Care, between Mauville City and Verdanturf Town.',
 frlg:'Four Island Day Care in the Sevii Islands, accessible with the Rainbow Pass.',
 dp:'Solaceon Town Day Care.',
 platinum:'Solaceon Town Day Care.',
 hgss:'Route 34 Day Care, south of Goldenrod City.',
 bw:'Route 3 Day Care. You can leave a second Pokémon after receiving the Bicycle in Nimbasa City.',
 b2w2:'Route 3 Day Care. It becomes accessible after entering the Hall of Fame.',
 xy:'Route 7 Day Care, west of Camphrier Town.',
 oras:'Route 117 Day Care or the Battle Resort Day Care.',
 sm:'Pokémon Nursery at Paniola Ranch on Akala Island.',
 usum:'Pokémon Nursery at Paniola Ranch on Akala Island.',
 swsh:'Pokémon Nursery on Route 5 or in Bridge Field in the Wild Area.',
 bdsp:'Pokémon Nursery in Solaceon Town.',
 sv:'Start a picnic with a compatible pair and check the basket by the table for Eggs. Egg Power helps Eggs appear and hatch sooner.',
};
const field=(name,value)=>({name,value});
const select=(custom_id,placeholder,options)=>({type:1,components:[{type:3,custom_id,placeholder,min_values:1,max_values:1,options}]});
const fold=value=>String(value??'').toLowerCase().replace(/[^a-z0-9]/g,'');

function groupCompatibility(group,generation){
 if(group.key==='no-eggs')return 'Pokémon in the Undiscovered Egg Group are ineligible to breed, even with Ditto. Many baby Pokémon join a breedable group when they evolve.';
 const pairing=group.key==='ditto'?
  'A Ditto can pair with a Pokémon in another breedable group regardless of gender, including Pokémon of unknown gender.':
  'Pair two Pokémon of opposite genders that share this Egg Group, or pair an eligible Pokémon with Ditto. Pokémon of unknown gender need Ditto.';
 const genTwo=generation===2?' In these games, matching Defense DVs and identical Special DVs or Special DVs that differ by 8 also prevent breeding.':'';
 return pairing+genTwo;
}

function guideFields(group,bundle,generation){
 const key=bundle.key;
 const fields=[field('Compatibility',groupCompatibility(group,generation))];
 if(group.key==='no-eggs')return fields;
 const pickup=key==='sv'?'':' Leave the pair there and check with the attendant for an Egg.';
 fields.push(field(key==='sv'?'Where to Picnic':'Where to Breed',locations[key]+pickup));
 const incense=generation>=3&&generation<=8?' Some baby Pokémon require a parent to hold the matching Incense.':'';
 fields.push(field('What Hatches',
  'The Egg usually hatches into the first stage of the female parent’s family, or of the other parent when paired with Ditto.'+incense));
 const ability=key==='swsh'?'Flame Body or Steam Engine':key==='sv'?'Flame Body, Magma Armor, or Steam Engine':'Flame Body or Magma Armor';
 const faster=generation>=4||key==='emerald'?' A party Pokémon with '+ability+' helps Eggs hatch faster.':'';
 fields.push(field('How to Hatch','Keep the Egg in your party as you travel. It hatches at Lv. '+(generation<=3?'5':'1')+'.'+faster));
 const eggMoves=key==='sv'?'During a picnic, a Pokémon holding a Mirror Herb with an empty move slot can learn one of its eligible Egg Moves from a Pokémon that knows it. This works across Egg Groups and keeps the herb intact.':
  ['swsh','bdsp'].includes(key)?'Either parent can pass eligible Egg Moves to the baby. At the Nursery, an eligible Egg Move can also pass between two Pokémon of the same species when the recipient has an empty move slot.':
   generation>=6?'Either parent can pass eligible Egg Moves to the baby.':'The father can pass eligible Egg Moves to the baby.';
 fields.push(field('Egg Moves',eggMoves));
 const traits=[everstoneRule(key),generation>=6?'A Destiny Knot makes the Egg inherit five of its six IVs, drawn from both parents.':''].filter(Boolean);
 if(traits.length)fields.push(field(generation>=6?'Inheriting Natures and IVs':'Inheriting Natures',traits.join('\n')));
 return fields;
}

function roster(catalog,speciesIds,group,generation,origin){
 return speciesIds.flatMap(id=>{
  const [key,name,current,gender]=catalog.species[id];
  const added=catalog.addedInVIII[key];
  const memberships=generation<8?current.filter(value=>value!==added):current;
  if(!memberships.includes(group.id))return [];
  const genderNote=gender===-1&&group.key!=='ditto'&&group.key!=='no-eggs'?' · Ditto only':
   gender===0?' · Male only':gender===8?' · Female only':'';
  const link=origin+'/?'+new URLSearchParams({pokemon:key});
  return [{name,value:'['+name+']('+link+') · '+memberships.map(id=>eggGroups[id-1].name).join(' / ')+genderNote}];
 }).sort((a,b)=>a.name.localeCompare(b.name,'en'));
}

export function breedingMessage(catalog,group,origin,owner,{game,view='guide',page=1,emojiIds}={}){
 const bundles=mapGameBundles.filter(bundle=>Object.hasOwn(locations,bundle.key)&&catalog.games[bundle.id]);
 const bundle=bundles.find(choice=>choice.id===game)??bundles.at(-1);
 if(!bundle)throw new LookupError('Breeding game data is temporarily unavailable.',503);
 const [generation,speciesIds]=catalog.games[bundle.id];
 const entries=roster(catalog,speciesIds,group,generation,origin);
 const count=entries.length+' recorded Pokémon';
 const embed={
  title:group.name+' Egg Group'+(view==='pokemon'?' — Pokémon':''),
  description:bundle.name+' · '+count,
  url:origin+'/?'+new URLSearchParams({category:'egg-group',key:group.key}),
  color:0x27C7E8,footer:{text:'RotoDex · PokéAPI · Bulbapedia · Serebii'},
 };
 const id=action=>['rdbreeding',action,group.id,owner,bundle.id,view].join(':');
 const components=owner?[
  select(id('view'),'Choose a breeding view',Object.entries(views).map(([value,label])=>({value,label,default:value===view}))),
  select(id('game'),'Choose a game bundle',bundles.map(choice=>({
   value:choice.id,label:choice.name,default:choice.id===bundle.id,...gameOptionEmoji(choice.id,emojiIds),
  }))),
 ]:[];
 if(view==='pokemon'){
  const result=fieldPage(entries,page,14);
  embed.description+='\n\n'+(result.fields.map(row=>row.value).join('\n')||'No Pokémon in this group are recorded for this bundle.');
  if(owner)components.push(...pageMenuRows(result.index,result.labels,id,'Choose a Pokémon range'));
 }else embed.fields=guideFields(group,bundle,generation);
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readBreedingControl(data,owner){
 const [prefix,action,eggGroup,expectedOwner,game,view,...rest]=String(data?.custom_id??'').split(':');
 if(prefix!=='rdbreeding'||rest.length||!/^\d{1,2}$/.test(eggGroup)||!eggGroups[Number(eggGroup)-1]||
  !/^\d{1,22}$/.test(expectedOwner)||!mapBundleFor(game)||!Object.hasOwn(views,view))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const state={eggGroup,game,view,page:1};
 if(action==='view'&&Object.hasOwn(views,value))return {...state,view:value};
 if(action==='game'&&mapBundleFor(value))return {...state,game:value};
 const page=selectedPage(data);
 if((action==='page'||action==='range')&&view==='pokemon'&&page)return {...state,page};
 return null;
}

export async function breedingResult(assets,query,origin,owner,options){
 const input=fold(query).replace(/egggroup$/,'');
 const group=eggGroups.find(group=>[group.name,group.key,group.id,...group.aliases].some(value=>fold(value)===input));
 if(!group)throw new LookupError('Choose an Egg Group from the suggestions.',404);
 const catalog=await loadDiscordAsset(assets,origin,'discord-breeding.json');
 if(!catalog)throw new LookupError('The breeding catalog is temporarily unavailable.',503);
 return breedingMessage(catalog,group,origin,owner,options);
}

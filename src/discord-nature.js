import {label} from '../public/catalog.js';
import {abilityFieldEffect} from './ability-effects.js';
import {gameOptionEmoji} from './discord-game-tags.js';
import {itemLocations} from './discord-item.js';
import {mapGameBundles} from './map-game-bundles.js';

const statNames={attack:'Attack',defense:'Defense','special-attack':'Sp. Atk','special-defense':'Sp. Def',speed:'Speed'};
const games=mapGameBundles.filter(bundle=>!['rby','rbg-jp','gsc'].includes(bundle.key));
const synchronizeGames=['emerald','dp','platinum','hgss','bw','b2w2','xy','oras','sm','usum','swsh','bdsp'];

// https://bulbapedia.bulbagarden.net/wiki/Everstone
const breeding=[
 {games:['emerald','dp','platinum'],text:'A female parent or Ditto holding an Everstone has a 50% chance to pass on its Nature.'},
 {games:['hgss','bw'],text:'Either parent holding an Everstone has a 50% chance to pass on its Nature.'},
 {games:['b2w2','xy','oras','sm','usum','swsh','bdsp','sv'],text:'Give an Everstone to the parent with the desired Nature to guarantee it passes on. If both parents hold one, each has an equal chance.'},
];
const mintSources={
 swsh:'Buy it at the Wyndon Battle Tower for 50 BP.',
 bdsp:'Buy it at the Battle Park for 50 BP.',
 pla:'Request a random Mint Harvest at the Jubilife Village farm for ₽10,000 after completing Request 60.',
 sv:'Buy it at Chansey Supply for ₽20,000 after earning six Gym Badges.',
};
const mintEffect='Mints apply their stat modifiers. The original Nature still determines flavor preferences and is the one passed down when breeding.';

// Flower choices use a stat on both questions, even for the five neutral Natures.
// https://bulbapedia.bulbagarden.net/wiki/Nature#In_Pokémon:_Let's_Go,_Pikachu!_and_Let's_Go,_Eevee!
const flowers={attack:'Red',defense:'Yellow','special-attack':'Blue','special-defense':'Green',speed:'Pink'};
const neutralStats={hardy:'attack',docile:'defense',bashful:'special-attack',quirky:'special-defense',serious:'speed'};
const ampedNatures=new Set('hardy brave adamant naughty docile impish lax hasty jolly naive rash sassy quirky'.split(' '));

function field(name,value){
 return {name,value};
}

function gameFields(entry,name,bundle,origin){
 const {key}=bundle;
 const nature=entry.data;
 const increased=nature.increased_stat?.name;
 const decreased=nature.decreased_stat?.name;
 const fields=[];
 if(key==='rs'||key==='emerald')fields.push(field('Safari Zone Pokéblock Feeders',
  'A feeder can favor wild Pokémon with Natures that like the Pokéblock you leave in it. The result depends on the Pokéblock’s flavor mix.'));
 if(key==='frlg')fields.push(field('Catching and Hatching','Check the Pokémon’s summary after catching it or hatching its Egg.'));
 if(synchronizeGames.includes(key))fields.push(field('Synchronize',abilityFieldEffect('synchronize',key)));
 const rule=breeding.find(rule=>rule.games.includes(key));
 if(rule)fields.push(field('Breeding with an Everstone',rule.text+
  (['dp','platinum','hgss'].includes(key)?' In these games, the effect requires parents from games in the same language.':'')));
 if(key==='lgpe'){
  const first=flowers[increased??neutralStats[entry.key]];
  const second=flowers[decreased??neutralStats[entry.key]];
  fields.push(field('Madam Celadon',
   'Pay ₽10,000 at the Celadon Pokémon Center to set the Nature for eligible encounters and gifts until midnight. Choose **'+first+'** first and **'+second+'** second.'));
 }
 if(key==='emerald'&&nature.move_battle_style_preferences?.length===3){
  const preferences=nature.move_battle_style_preferences;
  const style=hp=>preferences.map(row=>label(row.move_battle_style.name)+' '+row[hp+'_hp_preference']+'%').join(' · ');
  fields.push(field('Battle Palace','This Nature influences the move category the Pokémon chooses on its own.\n**Higher HP** · '+style('high')+'\n**Low HP** · '+style('low')));
 }
 if(mintSources[key]||key==='za'){
  const mintKey=(increased&&decreased?entry.key:'serious')+'-mint';
  const mintName=increased&&decreased?name+' Mint':'Serious Mint';
  const mintUrl=origin+'/?'+new URLSearchParams({category:'item',key:mintKey});
  const shops=key==='za'?(itemLocations(mintKey).get(bundle.id)??[]).filter(row=>row.method==='Shop').map(row=>row.location):[];
  const availability=mintSources[key]??(shops.length?'Shops in Lumiose City · '+shops.join(', ')+'.':'');
  fields.push(field('Matching Mint','['+mintName+']('+mintUrl+')\n'+[availability,mintEffect].filter(Boolean).join('\n')));
 }
 if(['swsh','sv','za'].includes(key)){
  const form=ampedNatures.has(entry.key)?'Amped':'Low Key';
  fields.push(field(key==='za'?'Toxel Evolution · Mega Dimension':'Toxel Evolution',
   'A Toxel with this original Nature evolves into **'+form+' Form Toxtricity** at Lv. 30.'));
 }
 return fields;
}

export function readNatureControl(data,owner){
 const match=/^rdnature:(\d{1,10}):(\d{1,22})$/.exec(data?.custom_id??'');
 if(!match)return null;
 const [,natureId,expectedOwner]=match;
 if(owner!==expectedOwner)return {forbidden:true};
 const game=data.values?.[0];
 if(data.values?.length!==1||(game!=='overview'&&!games.some(bundle=>bundle.id===game)))return null;
 return {natureId,game};
}

export async function natureResult(api,query,origin,owner,{game='overview',emojiIds}={}){
 const entry=await api.dex.lookup('nature',query);
 const data=entry.data;
 const name=data.names?.find(row=>row.language?.name==='en')?.name??entry.name;
 const bundle=games.find(gameBundle=>gameBundle.id===game);
 const increased=statNames[data.increased_stat?.name];
 const decreased=statNames[data.decreased_stat?.name];
 const statText=increased&&decreased&&increased!==decreased?'**+10% '+increased+'** · **−10% '+decreased+'**':'Neutral stat modifiers';
 const flavorText=data.likes_flavor?.name&&data.hates_flavor?.name
  ?'**Likes** '+label(data.likes_flavor.name)+' · **Dislikes** '+label(data.hates_flavor.name):'Neutral flavor preferences';
 const overview=field('Mints in Sword/Shield and Later',mintEffect);
 const embed={
  title:name+' Nature',
  url:origin+'/?'+new URLSearchParams({category:'nature',key:entry.key}),
  description:bundle?.name,
  fields:[field('Stat Effects',statText),field('Flavor Preferences',flavorText),...(bundle?gameFields(entry,name,bundle,origin):[overview])],
  color:0x27C7E8,footer:{text:'RotoDex · PokéAPI · Bulbapedia · Serebii'},
 };
 const options=[{value:'overview',label:'Overview'},...games.map(bundle=>({
  value:bundle.id,label:bundle.name,...gameOptionEmoji(bundle.id,emojiIds),
 }))];
 const components=owner&&/^\d{1,10}$/.test(String(data.id))?[{type:1,components:[{
  type:3,custom_id:'rdnature:'+data.id+':'+owner,placeholder:'Choose a game for Nature methods',min_values:1,max_values:1,
  options:options.map(option=>({...option,default:option.value===game})),
 }]}]:[];
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

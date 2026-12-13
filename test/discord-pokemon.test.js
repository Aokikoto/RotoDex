import test from 'node:test';
import assert from 'node:assert/strict';
import {pokemonMessage,pokemonResult,readPokemonControl} from '../src/discord-pokemon.js';
import {gameTag} from '../src/discord-game-tags.js';
import {mapGameBundles} from '../src/map-game-bundles.js';
import {createPokeAPI} from '../src/pokeapi.js';
import images from '../public/discord-game-badge-images.json' with {type:'json'};

const origin='https://example.com',owner='123456789012345678';
const mon={id:133,speciesId:133,name:'eevee',displayName:'Eevee',types:['normal'],abilities:[],
 stats:[{name:'hp',value:55}],baseStatTotal:55,heightM:.3,weightKg:6.5,
 artwork:'https://example.com/official/133.png',homeArtwork:'https://example.com/home/133.png',
};
const slot={game:'legends-arceus',location:'obsidian-fieldlands',method:'walk',minLevel:4,maxLevel:4,chance:20,conditions:[]};
const menus=result=>result.components.map(row=>row.components[0]);
const child=(name,...conditions)=>({name,conditions,children:[]});

test('Pokémon views use HOME artwork with the official art fallback',()=>{
 const message=pokemonMessage(mon,origin,owner);
 assert.equal(message.embeds[0].thumbnail.url,mon.homeArtwork);
 assert.deepEqual(menus(message)[0].options.map(o=>o.label),['Stats','Locations','Evolutions','Level-up Moves']);
 assert.match(message.embeds[0].fields.find(f=>f.name.startsWith('Base stats')).value,/\*\*HP\*\* 55/);
 assert.equal(pokemonMessage({...mon,homeArtwork:null},origin,owner).embeds[0].thumbnail.url,mon.artwork);
});

test('Pokémon locations include colored full edition names and combine compatible slots',()=>{
 const p={...mon,locations:[slot,{...slot,minLevel:5,maxLevel:5,chance:10},
  {...slot,game:'legends-za',location:'lumiose-city'},
  {...slot,game:'mega-dimension',location:'hyperspace-lumiose'},
  {...slot,game:'xd',location:'agate-village'},
 ]};
 const initial=pokemonMessage(p,origin,owner,{view:'locations'});
 assert.equal(initial.embeds[0].thumbnail.url,mon.homeArtwork);
 assert.deepEqual(initial.embeds[0].fields.map(f=>f.name),['🟦 Legends: Arceus · Obsidian Fieldlands']);
 assert.match(initial.embeds[0].fields[0].value,/Lv\. 4–5 · 30% chance/);
 const [viewMenu,gameMenu]=menus(initial);
 assert.deepEqual(gameMenu.options.map(o=>[o.value,o.default]),[['bundle-pla',true],['bundle-za',false]]);
 assert.equal(readPokemonControl({custom_id:viewMenu.custom_id,values:['evolutions']},owner).game,'bundle-pla');
 const selection=readPokemonControl({custom_id:gameMenu.custom_id,values:['bundle-za']},owner);
 assert.equal(selection.view,'locations');
 const filtered=pokemonMessage(p,origin,owner,selection);
 assert.deepEqual(filtered.embeds[0].fields.map(f=>f.name),[
  '🟩 Legends: Z-A · Lumiose City','🟪 Mega Dimension (Legends: Z-A) · Hyperspace Lumiose',
 ]);
 assert.equal(gameTag('legends-arceus'),'🟦 **LA**');
 assert.equal(gameTag('legends-za'),'🟩 **ZA**');
});

test('an outdated game choice reopens the first recorded bundle and empty records have no game picker',()=>{
 const p={...mon,locations:[{...slot,game:'mega-dimension'}]};
 const old=pokemonMessage(p,origin,owner,{view:'locations',game:'bundle-rby',page:42});
 const [,games]=menus(old);
 assert.deepEqual(games.options.map(o=>[o.value,o.default]),[['bundle-za',true]]);
 assert.match(old.embeds[0].description,/Page 1 of 1/);
 const empty=pokemonMessage({...p,locations:[{...slot,game:'xd'}]},origin,owner,{view:'locations'});
 assert.deepEqual(empty.embeds[0].fields,[]);
 assert.equal(empty.embeds[0].description,'No recorded locations for this Pokémon.');
 assert.equal(menus(empty).length,1);
});

test('all location game choices carry a registered custom emoji or a fallback square',()=>{
 const p={...mon,locations:mapGameBundles.map(bundle=>({...slot,game:bundle.editions.at(-1)}))};
 const emojiIds=Object.fromEntries(Object.keys(images).map((game,index)=>[game,String(index+1000)]));
 const options=menus(pokemonMessage(p,origin,owner,{view:'locations',emojiIds}))[1].options;
 assert.equal(options.length,mapGameBundles.length);
 for(const [index,bundle] of mapGameBundles.entries()){
  const key=bundle.editions.length>1?bundle.id:bundle.editions[0];
  assert.deepEqual(options[index].emoji,{id:emojiIds[key],name:'rd_'+key.replaceAll('-','_')});
 }
 const fallback=menus(pokemonMessage(p,origin,owner,{view:'locations'}))[1].options;
 assert.ok(fallback.every(option=>option.emoji?.name));
});

test('Eevee has all eight evolutions in one view with readable alternatives',()=>{
 const p={...mon,evolution:child('eevee')};
 p.evolution.children=[
  child('vaporeon',{trigger:'use-item',item:'water-stone',is_default:true,version_group:'red-blue',required_pokemon_form:'eevee'}),
  child('jolteon',{trigger:'use-item',item:'thunder-stone'}),
  child('flareon',{trigger:'use-item',item:'fire-stone'}),
  child('espeon',{trigger:'level-up',min_happiness:160,time_of_day:'day'}),
  child('umbreon',{trigger:'level-up',min_happiness:160,time_of_day:'night'}),
  child('leafeon',{trigger:'level-up',near_special_rock:true,location:'eterna-forest'},
   {trigger:'level-up',near_special_rock:true,location:'pinwheel-forest'},{trigger:'use-item',item:'leaf-stone'}),
  child('glaceon',{trigger:'use-item',item:'ice-stone'}),
  child('sylveon',{trigger:'level-up',min_happiness:160,known_move_type:'fairy'}),
 ];
 const result=pokemonMessage(p,origin,owner,{view:'evolutions'});
 assert.equal(menus(result).length,1);
 assert.equal(result.embeds[0].fields.length,8);
 assert.deepEqual(result.embeds[0].fields[0],{name:'Vaporeon',value:'Use Water Stone'});
 assert.match(result.embeds[0].fields[5].value,/Moss Rock \(Eterna Forest, Pinwheel Forest\).*\n.*Leaf Stone/);
 assert.match(result.embeds[0].fields[7].value,/Fairy-type move/);
});

test('Pokémon pagination uses location and evolution names',()=>{
 const locations=['obsidian-fieldlands','crimson-mirelands','cobalt-coastlands','coronet-highlands','alabaster-icelands','jubilife-village'];
 const [, ,locationMenu]=menus(pokemonMessage({...mon,locations:locations.map(location=>({...slot,location}))},origin,owner,{view:'locations'}));
 assert.equal(locationMenu.placeholder,'Choose a location');
 assert.match(locationMenu.options[0].label,/Alabaster Icelands.*Jubilife Village/);
 assert.match(locationMenu.options[1].label,/Obsidian Fieldlands/);
 const forms=Array.from({length:9},(_,i)=>child('form-'+(i+1),{trigger:'level-up',min_level:20}));
 const p={...mon,evolution:{...child('eevee'),children:forms}};
 const [,evolutionMenu]=menus(pokemonMessage(p,origin,owner,{view:'evolutions'}));
 assert.deepEqual(evolutionMenu.options.map(option=>option.label),['Form 1 – Form 8','Form 9']);
 const selection=readPokemonControl({custom_id:evolutionMenu.custom_id,values:['2']},owner);
 assert.equal(pokemonMessage(p,origin,owner,selection).embeds[0].fields[0].name,'Form 9');
});

test('level-up moves switch game bundles and show edition-specific levels',()=>{
 const p={...mon,levelUpMoves:[
  {move:'quick-attack',group:'red-blue',level:16},
  {move:'quick-attack',group:'yellow',level:11},
  {move:'growl',group:'red-blue',level:1},
  {move:'growl',group:'yellow',level:1},
  {move:'thunderbolt',group:'legends-arceus',level:29,enhancement:40},
  {move:'thunderbolt',group:'legends-za',level:25,enhancement:28},
  {move:'thunderbolt',group:'xd',level:20},
 ]};
 const [views]=menus(pokemonMessage(p,origin,owner));
 const moves=readPokemonControl({custom_id:views.custom_id,values:['moves']},owner);
 const current=pokemonMessage(p,origin,owner,moves);
 assert.equal(current.embeds[0].thumbnail.url,mon.homeArtwork);
 assert.match(current.embeds[0].description,/Thunderbolt\*\* · Lv\. 25 \(\+ Move Lv\. 28\)/);
 const [,games]=menus(current);
 assert.deepEqual(games.options.map(option=>option.value),['bundle-rby','bundle-pla','bundle-za']);
 const red=readPokemonControl({custom_id:games.custom_id,values:['bundle-rby']},owner);
 const {description}=pokemonMessage(p,origin,owner,red).embeds[0];
 assert.match(description,/Growl\*\* · Lv\. 1\n/);
 assert.match(description,/Quick Attack\*\* · Lv\. 11 · Yellow.*\n.*Quick Attack\*\* · Lv\. 16 · Red \/ Blue/);
 assert.doesNotMatch(description,/Thunderbolt/);
 const arceus=readPokemonControl({custom_id:games.custom_id,values:['bundle-pla']},owner);
 assert.match(pokemonMessage(p,origin,owner,arceus).embeds[0].description,/Lv\. 29 \(Mastery Lv\. 40\)/);
});

test('long learnsets use named ranges and an empty learnset omits the game menu',()=>{
 const p={...mon,levelUpMoves:Array.from({length:21},(_,level)=>({
  move:'move-'+level,group:'scarlet-violet',level,
 }))};
 const initial=pokemonMessage(p,origin,owner,{view:'moves'});
 const [,,range]=menus(initial);
 assert.equal(range.placeholder,'Choose a move range');
 assert.match(range.options[0].label,/On evolution · Move 0.*Lv\. 15/);
 const selection=readPokemonControl({custom_id:range.custom_id,values:['2']},owner);
 assert.match(pokemonMessage(p,origin,owner,selection).embeds[0].description,/Move 16\*\* · Lv\. 16/);
 const empty=pokemonMessage({...mon,levelUpMoves:[]},origin,owner,{view:'moves'});
 assert.equal(menus(empty).length,1);
 assert.equal(empty.embeds[0].description,'No recorded level-up moves for this Pokémon.');
});

test('the level-up command uses the selected form and filters out machines and Egg moves',async()=>{
 const group='scarlet-violet';
 const details=(method,level)=>({move_learn_method:{name:method},version_group:{name:group},level_learned_at:level});
 const p={id:10080,name:'pikachu-rock-star',species:{url:'https://pokeapi.co/api/v2/pokemon-species/25/'},
  moves:[
   {move:{name:'u-turn'},version_group_details:[details('level-up',20),details('machine',0)]},
   {move:{name:'volt-tackle'},version_group_details:[details('egg',0)]},
   {move:{name:'thunderbolt'},version_group_details:[details('level-up',36)]},
  ],height:4,weight:60,types:[{type:{name:'electric'}}],stats:[],abilities:[],sprites:{}};
 const api=createPokeAPI(async url=>Response.json(url.includes('pokemon-species')?{id:25}:p));
 const assets={fetch:async()=>Response.json({move:[['u-turn','369','U-turn']]})};
 const {embeds}=await pokemonResult(api,'10080',origin,owner,{view:'moves',assets});
 assert.match(embeds[0].description,/U-turn\*\* · Lv\. 20\n.*Thunderbolt\*\* · Lv\. 36/);
 assert.doesNotMatch(embeds[0].description,/Volt Tackle|On evolution/);
 assert.match(embeds[0].title,/Pikachu Rock Star/);
});

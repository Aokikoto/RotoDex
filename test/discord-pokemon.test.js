import test from 'node:test';
import assert from 'node:assert/strict';
import {pokemonMessage,readPokemonControl} from '../src/discord-pokemon.js';
import {gameTag} from '../src/discord-game-tags.js';
import {mapGameBundles} from '../src/map-game-bundles.js';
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
 assert.deepEqual(menus(message)[0].options.map(o=>o.label),['Stats','Locations','Evolutions']);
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

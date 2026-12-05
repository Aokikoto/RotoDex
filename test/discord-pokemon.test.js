import test from 'node:test';
import assert from 'node:assert/strict';
import {pokemonMessage,readPokemonControl} from '../src/discord-pokemon.js';
import {gameTag} from '../src/discord-game-tags.js';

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
 const all=pokemonMessage(p,origin,owner,{view:'locations'});
 assert.equal(all.embeds[0].thumbnail.url,mon.homeArtwork);
 assert.deepEqual(all.embeds[0].fields.map(f=>f.name),[
  '🟦 Legends: Arceus · Obsidian Fieldlands','🟩 Legends: Z-A · Lumiose City','🟪 Mega Dimension (Legends: Z-A) · Hyperspace Lumiose',
 ]);
 assert.match(all.embeds[0].fields[0].value,/Lv\. 4–5 · 30% chance/);
 const [,gameMenu]=menus(all);
 assert.ok(gameMenu.options.length<=25);
 const selection=readPokemonControl({custom_id:gameMenu.custom_id,values:['bundle-za']},owner);
 assert.equal(selection.view,'locations');
 const filtered=pokemonMessage(p,origin,owner,selection);
 assert.deepEqual(filtered.embeds[0].fields,all.embeds[0].fields.slice(1));
 assert.equal(gameTag('legends-arceus'),'🟦 **LA**');
 assert.equal(gameTag('legends-za'),'🟩 **ZA**');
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

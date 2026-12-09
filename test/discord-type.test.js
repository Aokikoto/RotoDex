import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {typeMessage} from '../src/discord-type.js';
import {mapGameBundles} from '../src/map-game-bundles.js';
import tiles from '../src/discord-swsh-type-badge-tiles.js';

const catalog=JSON.parse(await readFile(new URL('../public/discord-types.json',import.meta.url),'utf8'));
const render=(type,game,options)=>typeMessage(catalog,type,'https://example.com','12345',{game,...options});
const ranked=(type,game,view,options)=>{
 const message=render(type,game,{view,...options});
 const menus=message.components.flatMap(row=>row.components);
 const pages=menus.find(menu=>menu.placeholder.endsWith(' range'))?.options.map(option=>Number(option.value))??[1];
 return pages.map(page=>render(type,game,{view,page,...options}).embeds[0].description).join('\n');
};

test('every main-series bundle has a populated Pokémon and move catalog',()=>{
 assert.deepEqual(Object.keys(catalog.games),mapGameBundles.map(bundle=>bundle.id));
 for(const [,pokemon,moves] of Object.values(catalog.games)){
  assert.ok(pokemon.length>=151&&moves.length>=164);
  for(const [id,...types] of pokemon){
   assert.ok(catalog.pokemon[id]);
   assert.ok(types.every(type=>type>=1&&type<=18));
  }
  for(const [id,type,category] of moves){
   assert.ok(catalog.moves[id]);
   assert.ok(type>=1&&type<=18||type===10001);
   assert.ok([1,2,3].includes(category));
  }
 }
});

test('type charts follow the chosen release and special types only list compatible games',()=>{
 let fields=render('ghost','bundle-rby').embeds[0].fields;
 assert.match(fields[0].value,/Has no effect on · 0×\*\* Normal, Psychic/);
 fields=render('steel','bundle-bw').embeds[0].fields;
 assert.match(fields[1].value,/Resists · ½×.*Dark.*Ghost/);
 fields=render('steel','bundle-xy').embeds[0].fields;
 assert.doesNotMatch(fields[1].value,/Dark|Ghost/);
 const fairy=render('fairy','bundle-xy');
 assert.match(fairy.embeds[0].fields[0].value,/2×\*\* Dark, Dragon, Fighting/);
 assert.match(fairy.embeds[0].fields[1].value,/Weak to · 2×\*\* Poison, Steel.*\n(?:.*\n)*.*Immune to · 0×\*\* Dragon/);
 const menu=message=>message.components[1].components[0].options.map(option=>option.value);
 assert.equal(menu(fairy)[0],'bundle-xy');
 assert.deepEqual(menu(render('stellar','bundle-sv')),['bundle-sv']);
 assert.match(ranked('unknown','bundle-rs','moves'),/\[Curse\].*· Status/);
});

test('proportional type badges fit in every main-series chart and preserve all type matchups',()=>{
 const emojiIds=Object.fromEntries(Object.keys(tiles).map((key,index)=>[key,String(1234567890123456789000n+BigInt(index))]));
 for(const [type,[id,introduced]] of Object.entries(catalog.types)){
  if(id>18)continue;
  for(const [game,[generation]] of Object.entries(catalog.games)){
   if(generation<introduced)continue;
   const {fields}=render(type,game,{emojiIds}).embeds[0];
   assert.ok(fields.every(field=>field.value.length<=1024),`${type} in ${game}`);
   for(const {value} of fields){
    const badges=[...value.matchAll(/<:rd_t_swsh_([a-z]+)([1-3]):\d+>/g)];
    for(let i=0;i<badges.length;i+=3){
     assert.deepEqual(badges.slice(i,i+3).map(match=>[match[1],match[2]]),['1','2','3'].map(part=>[badges[i][1],part]));
    }
   }
  }
 }
 const contents=render('steel','bundle-bw',{emojiIds}).embeds[0].fields.map(field=>field.value).join('\n');
 assert.match(contents,/Resists · ½×/);
 assert.match(contents,/<:rd_t_swsh_ghost1:\d+>/);
 assert.doesNotMatch(contents,/\bGhost\b/);
});

test('Pokémon lists apply historical typing and selected game compatibility',()=>{
 assert.match(ranked('normal','bundle-rby','pokemon'),/\[Clefairy\].*· Normal/);
 assert.match(ranked('fairy','bundle-xy','pokemon'),/\[Clefairy\].*· Fairy/);
 assert.doesNotMatch(ranked('normal','bundle-xy','pokemon'),/\[Clefairy\]/);
 assert.match(ranked('fire','bundle-sv','pokemon'),/\[Fuecoco\].*· Fire/);
 assert.doesNotMatch(ranked('fire','bundle-swsh','pokemon'),/\[Fuecoco\]/);
});

test('move lists reflect historical types, damage categories and Legends overrides',()=>{
 const moves=(type,game,filter)=>ranked(type,game,'moves',{filter});
 assert.match(moves('normal','bundle-rby'),/\[Bite\].*· Physical/);
 assert.match(moves('dark','bundle-gsc'),/\[Bite\].*· Special/);
 assert.match(moves('dark','bundle-gsc','physical'),/\[Beat Up\].*· Physical/);
 assert.doesNotMatch(moves('dark','bundle-gsc','physical'),/\[Bite\]/);
 assert.match(moves('dark','bundle-hgss','physical'),/\[Bite\].*· Physical/);
 assert.match(moves('water','bundle-xy'),/\[Water Shuriken\].*· Physical/);
 assert.match(moves('water','bundle-sm'),/\[Water Shuriken\].*· Special/);
 assert.match(moves('normal','bundle-emerald'),/\[Weather Ball\].*· Physical \/ Special/);
 assert.match(moves('rock','bundle-pla'),/\[Stealth Rock\].*· Physical/);
 assert.match(moves('dark','bundle-za','special'),/\[Dark Void\].*· Special/);
 assert.match(moves('grass','bundle-za','status'),/\[Growth\].*· Status/);
 assert.doesNotMatch(moves('dark','bundle-swsh'),/\[Pursuit\]/);
 assert.match(moves('stellar','bundle-sv'),/\[Tera Starstorm\].*· Special/);
});

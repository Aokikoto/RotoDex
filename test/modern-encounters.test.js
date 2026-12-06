import test from 'node:test';
import assert from 'node:assert/strict';
import {createPokeAPI,LookupError} from '../src/pokeapi.js';
import {createEncyclopedia} from '../src/encyclopedia.js';
import {gamesForPokemon,namesFor} from '../src/discord-autocomplete.js';
import {guideResult} from '../src/discord-game-picker.js';
import {pokemonMessage} from '../src/discord-pokemon.js';
import {catalog,encounterAreas} from '../src/modern-encounter-data.js';
import {modernEncounterLocations} from '../src/modern-encounters.js';

const origin='https://www.example.com';

test('the modern catalog contains documented locations across every supported release and expansion',()=>{
 const covered=new Set();
 for(const [key,[name,mask,rows]] of Object.entries(encounterAreas)){
  assert.ok(name&&rows.length,key);
  let editions=0;
  for(const [id,versions,method,min,max,rate,conditions,source] of rows){
   assert.ok(catalog.pokemon[id]&&method&&Array.isArray(conditions)&&catalog.sources[source],key);
   assert.ok(min===null&&max===null||min>=1&&min<=max&&max<=100,key);
   assert.ok(rate===null||rate>=0&&rate<=100,key);
   editions|=versions;
  }
  assert.equal(mask,editions,key);
  for(const [index,game] of catalog.games.entries())if(mask&(1<<index))covered.add(game);
 }
 assert.deepEqual([...covered].sort(),[...catalog.games].sort());
});

test('Pikachu has late-game locations and DLC records while Sprigatito shows its starter in Cabo Poco',async()=>{
 const api=createPokeAPI(async url=>Response.json(url.endsWith('/encounters')?[]:
  url.includes('/sprigatito/')?{id:906,name:'sprigatito'}:{id:25,name:'pikachu'}));
 const pikachu=await api.locations('pikachu');
 const message=pokemonMessage(pikachu,origin,'123',{view:'locations'});
 const options=message.components[1].components[0].options;
 assert.deepEqual(options.map(choice=>choice.value),['bundle-bdsp','bundle-pla','bundle-sv','bundle-za']);
 assert.ok(options.every(choice=>choice.emoji));
 const trophy=pikachu.locations.find(row=>row.game==='brilliant-diamond'&&row.location==='trophy-garden-area');
 assert.deepEqual([trophy.minLevel,trophy.maxLevel,trophy.chance],[18,18,10]);
 assert.ok(pikachu.locations.some(row=>row.game==='legends-arceus'&&row.location==='natures-pantry-area'));
 assert.ok(pikachu.locations.some(row=>row.game==='the-teal-mask-scarlet'&&row.location==='apple-hills-area'));
 assert.ok(pikachu.locations.some(row=>row.game==='legends-za'&&row.location==='wild-zone-3-area'));
 assert.ok(pikachu.locations.some(row=>row.game==='mega-dimension'&&row.method==='hyperspace-wild-zone'));
 assert.deepEqual(gamesForPokemon('sprigatito'),['scarlet','violet']);
 const starter=pokemonMessage(await api.locations('sprigatito'),origin,'123',{view:'locations'});
 assert.equal(starter.embeds[0].fields.length,2);
 assert.ok(starter.embeds[0].fields.every(field=>field.name.endsWith('Cabo Poco')&&field.value==='Starter · Lv. 5'));
});

test('new area records are searchable and existing area records retain edition differences',async()=>{
 assert.ok(namesFor('encounters','bundle-sv').includes('cabo-poco-area'));
 const dex=createEncyclopedia(async()=>{throw new LookupError('Upstream area is missing',404);});
 const result=await guideResult({dex},'encounters','cabo-poco-area','bundle-sv',origin,1,{method:'starter'});
 assert.deepEqual(result.encounterRows.map(row=>row.name),['Fuecoco','Quaxly','Sprigatito']);
 const details=modernEncounterLocations(1007);
 assert.ok(details.some(row=>row.game==='scarlet'&&row.location==='area-zero-area'&&row.minLevel===72));
 assert.ok(details.every(row=>!row.game.includes('violet')));
});

test('Paldea outbreaks preserve version exclusives and Indigo Disk NPC trades are separate acquisitions',()=>{
 const outbreaks=modernEncounterLocations(200).filter(row=>row.location==='paldea-mass-outbreaks-area');
 assert.deepEqual(outbreaks.map(row=>[row.game,row.method,row.conditions]),[
  ['violet','mass-outbreak',['biome-lake-or-mountain']],
 ]);
 const trades=modernEncounterLocations(316).filter(row=>row.location==='blueberry-academy-league-club-room-area');
 assert.deepEqual(trades.map(row=>[row.game,row.method,row.minLevel]),[
  ['the-indigo-disk-scarlet','in-game-trade',17],['the-indigo-disk-violet','in-game-trade',17],
 ]);
});

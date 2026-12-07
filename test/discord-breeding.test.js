import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {breedingMessage,breedingResult} from '../src/discord-breeding.js';
import {eggGroups} from '../src/egg-groups.js';

const catalog=JSON.parse(await readFile(new URL('../public/discord-breeding.json',import.meta.url),'utf8'));
const origin='https://example.com';
const owner='12345';
const render=(key,game,options)=>breedingMessage(catalog,eggGroups.find(group=>group.key===key),origin,owner,{game,...options});
const fields=message=>Object.fromEntries(message.embeds[0].fields.map(field=>[field.name,field.value]));

function roster(key,game){
 const message=render(key,game,{view:'pokemon'});
 const pages=message.components[2]?.components[0].options.map(option=>Number(option.value))??[1];
 return pages.map(page=>render(key,game,{view:'pokemon',page}).embeds[0].description).join('\n');
}

test('the breeding guide changes location, hatching and Egg Moves with the game bundle',()=>{
 const modern=render('dragon');
 assert.equal(modern.embeds[0].title,'Dragon Egg Group');
 assert.match(modern.embeds[0].description,/Pokémon Scarlet\/Violet/);
 assert.equal(modern.components[1].components[0].options.length,16);
 assert.ok(modern.components[1].components[0].options.every(option=>
  !['bundle-rby','bundle-rbg-jp','bundle-lgpe','bundle-pla','bundle-za'].includes(option.value)));
 assert.match(fields(modern)['Where to Picnic'],/basket.*Egg Power/);
 assert.match(fields(modern)['Egg Moves'],/Mirror Herb.*empty move slot.*across Egg Groups/);
 assert.match(fields(modern)['Inheriting Natures and IVs'],/Everstone.*\n.*Destiny Knot.*five/);
 const genTwo=fields(render('dragon','bundle-gsc'));
 assert.match(genTwo.Compatibility,/Defense DVs.*Special DVs/);
 assert.match(genTwo['Where to Breed'],/Route 34 Day Care/);
 assert.match(genTwo['How to Hatch'],/Lv\. 5/);
 assert.equal(genTwo['Inheriting Natures and IVs'],undefined);
 assert.match(fields(render('dragon','bundle-frlg'))['Where to Breed'],/Four Island/);
 assert.match(fields(render('dragon','bundle-bw'))['Where to Breed'],/Route 3.*Bicycle/);
 assert.match(fields(render('dragon','bundle-b2w2'))['Where to Breed'],/Route 3.*Hall of Fame/);
 assert.match(fields(render('dragon','bundle-swsh'))['Egg Moves'],/Nursery.*same species.*empty move slot/);
 assert.match(fields(render('dragon','bundle-bdsp'))['Where to Breed'],/Nursery in Solaceon Town/);
});

test('the roster shows both Egg Groups and applies historical memberships',()=>{
 assert.match(roster('dragon','bundle-sv'),/\[Charmander\].*· Monster \/ Dragon/);
 assert.match(roster('dragon','bundle-sv'),/\[Flygon\].*· Bug \/ Dragon/);
 assert.doesNotMatch(roster('dragon','bundle-oras'),/\[Flygon\]/);
 assert.match(roster('bug','bundle-oras'),/\[Flygon\].*· Bug(?:\n|$)/);
 assert.match(roster('mineral','bundle-sv'),/\[Magnemite\].*· Mineral · Ditto only/);
 assert.match(roster('no-eggs','bundle-sv'),/\[Pichu\].*· Undiscovered/);
 assert.match(roster('ditto','bundle-sv'),/1 recorded Pokémon.*\n.*\n\[Ditto\]/);
 assert.match(fields(render('ditto')).Compatibility,/another breedable group regardless of gender/);
 assert.match(fields(render('no-eggs')).Compatibility,/ineligible to breed, even with Ditto/);
});

test('the command accepts the English name, the upstream key and the numeric ID',async()=>{
 const assets={fetch:async()=>Response.json(catalog)};
 for(const query of ['Field','ground','5'])assert.equal((await breedingResult(assets,query,origin,owner)).embeds[0].title,'Field Egg Group');
});

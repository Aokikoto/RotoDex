import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {emptySlot,moveOptions,exportTeam,teamTypes,teamChoices,teamHeldItemChoices,searchTeamChoices,teamGameId,teamGameScope,gameTeamSlot,abilityOptions} from '../public/team-model.js';
test('team slots are independent',()=>{const a=emptySlot(),b=emptySlot();a.moves[0]='surf';assert.equal(b.moves[0],'');});
test('game filtered moves and export',()=>{const s=emptySlot();s.pokemon={name:'rotom',types:[{type:{name:'electric'}},{type:{name:'ghost'}}],moves:[{move:{name:'thunderbolt'},version_group_details:[{version_group:{name:'platinum'}}]},{move:{name:'protect'},version_group_details:[{version_group:{name:'scarlet-violet'}}]}]};s.moves[0]='thunderbolt';assert.deepEqual(moveOptions(s.pokemon,'platinum'),['thunderbolt']);assert.deepEqual(teamTypes([s]),{electric:1,ghost:1});assert.match(exportTeam([s]),/Rotom\nLevel: 50\n- Thunderbolt/);});

test('team dropdown search matches display names, IDs and canonical names',()=>{
 const options=teamChoices([
  ['pikachu','25','Pikachu'],['rotom-fan','10011','Fan Rotom'],['rotom','479','Rotom'],
  ['poke-ball','4','Poké Ball'],['nidoran-f','29','Nidoran♀'],['',null,'No held item','none'],
 ]);
 for(const [query,value] of [['25','pikachu'],['ROTOM FAN','rotom-fan'],['Rotom','rotom'],['poke ball','poke-ball'],['nidoran♀','nidoran-f'],['none','']]){
  assert.equal(searchTeamChoices(options,query)[0]?.value,value);
 }
 assert.deepEqual(searchTeamChoices(options,'unlisted'),[]);
});

test('the team held-item menu excludes event crystals and keeps documented held items',()=>{
 const catalog=JSON.parse(readFileSync(new URL('../public/discord-catalog.json',import.meta.url),'utf8'));
 const options=teamHeldItemChoices(catalog);
 const keys=new Set(options.map(choice=>choice.value));
 assert.equal(options[0].name,'No held item');
 assert.equal(keys.size,options.length);
 assert.ok(catalog.item.some(([key])=>key==='dynamax-crystal-aur2095'));
 for(const query of ['Aur2095','Boo5235','dynamax crystal','rotom catalog','legend plate','ability patch']){
  assert.deepEqual(searchTeamChoices(options,query),[],query);
 }
 for(const key of ['light-ball','leftovers','oran-berry','roseli-berry','booster-energy','covert-cloak','reaper-cloth','pikanium-z--held','raichunite-x','griseous-core']){
  assert.ok(keys.has(key),key);
 }
});

const readCatalog=file=>JSON.parse(readFileSync(new URL('../public/'+file,import.meta.url),'utf8'));

test('game bundles show documented Pokémon, game mechanics and held items',()=>{
 const raw=readCatalog('discord-catalog.json');
 const types=readCatalog('discord-types.json');
 const abilities=readCatalog('discord-abilities.json');
 const catalog={ability:raw.ability,nature:teamChoices(raw.nature),itemChoices:teamHeldItemChoices(raw)};
 const games=raw['team-games'];
 assert.deepEqual(Object.keys(games),Object.keys(types.games));
 assert.equal(teamGameId(games,'platinum'),'bundle-platinum');
 assert.equal(teamGameId(games,'the-indigo-disk'),'bundle-sv');
 assert.equal(teamGameId(games,'colosseum'),'');
 const scope=key=>teamGameScope(key,games[key],types,abilities,catalog);
 const legacy=scope('bundle-rby'),johto=scope('bundle-gsc'),hoenn=scope('bundle-rs'),paldea=scope('bundle-sv');
 assert.deepEqual(legacy.pokemon.get('clefairy'),[{type:{name:'normal'}}]);
 assert.deepEqual(paldea.pokemon.get('clefairy'),[{type:{name:'fairy'}}]);
 assert.equal(legacy.pokemon.has('sprigatito'),false);
 assert.equal(paldea.pokemon.has('sprigatito'),true);
 assert.deepEqual(abilityOptions({id:25},hoenn),['static']);
 assert.deepEqual(abilityOptions({id:25},paldea),['lightning-rod','static']);
 assert.ok(hoenn.items.some(row=>row.value==='shell-bell'));
 assert.ok(johto.items.some(row=>row.value==='gold-berry'));
 assert.ok(!johto.items.some(row=>row.value==='oran-berry'));
 assert.ok(!hoenn.items.some(row=>row.value==='booster-energy'));
 assert.ok(paldea.items.some(row=>row.value==='booster-energy'));
 assert.ok(!paldea.items.some(row=>row.value==='exp-share'));
 assert.ok(!scope('bundle-sm').items.some(row=>row.value==='mimikium-z--held'));
 assert.ok(scope('bundle-usum').items.some(row=>row.value==='mimikium-z--held'));
 for(const key of ['bundle-lgpe','bundle-pla','bundle-za'])assert.equal(scope(key).abilities,false,key);
 assert.equal(scope('bundle-lgpe').canHoldItems,false);
 assert.equal(scope('bundle-pla').canHoldItems,false);
 assert.equal(scope('bundle-za').canHoldItems,true);
});

test('switching games filters saved slots and their exports without erasing choices',()=>{
 const raw=readCatalog('discord-catalog.json');
 const types=readCatalog('discord-types.json');
 const abilities=readCatalog('discord-abilities.json');
 const catalog={ability:raw.ability,nature:teamChoices(raw.nature),itemChoices:teamHeldItemChoices(raw)};
 const scope=key=>teamGameScope(key,raw['team-games'][key],types,abilities,catalog);
 const row=(name,...games)=>({move:{name},version_group_details:games.map(game=>({version_group:{name:game}}))});
 const slot={...emptySlot(),ability:'lightning-rod',item:'Light Ball',nature:'Adamant',moves:['grass-knot','thunderbolt','dig',''],pokemon:{
  id:25,name:'pikachu',moves:[row('grass-knot','scarlet-violet'),row('thunderbolt','red-blue','scarlet-violet'),row('dig','scarlet-violet')],
 }};
 const kanto=gameTeamSlot(slot,scope('bundle-rby'));
 assert.deepEqual(kanto.moves,['','thunderbolt','','']);
 assert.equal(exportTeam([kanto]),'Pikachu\nLevel: 50\n- Thunderbolt');
 const paldea=gameTeamSlot(slot,scope('bundle-sv'));
 assert.deepEqual(paldea.moves,slot.moves);
 assert.match(exportTeam([paldea]),/Pikachu @ Light Ball\nAbility: Lightning Rod\nLevel: 50\nAdamant Nature\n- Grass Knot/);
 assert.equal(slot.ability,'lightning-rod');
 const unavailable={...slot,pokemon:{id:906,name:'sprigatito',moves:[]}};
 assert.equal(exportTeam([gameTeamSlot(unavailable,scope('bundle-rby'))]),'');
 assert.equal(unavailable.pokemon.name,'sprigatito');
});

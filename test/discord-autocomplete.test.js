import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeChoices,namesFor,gamesForPokemon} from '../src/discord-autocomplete.js';
import {handleDiscord} from '../src/discord.js';
import {gameVersions} from '../src/discord-locations.js';
import {mapGameBundles} from '../src/map-game-bundles.js';
test('native game-first Route 4 suggestions use exact game evidence',()=>{
 const options=game=>[{name:'game',value:game},{name:'name',value:'route 4',focused:true}];
 assert.ok(nativeChoices('place',options('black')).some(c=>c.value==='unova-route-4'));
 assert.ok(!namesFor('place','emerald').includes('unova-route-4'));
 assert.ok(!nativeChoices('place',options('platinum')).some(c=>c.value==='unova-route-4'));
 assert.deepEqual(nativeChoices('place',[{name:'name',value:'route',focused:true}]),[]);
});
test('curated maps and trainers do not offer unsupported games',()=>{
 assert.ok(namesFor('map','emerald').includes('mauville-city'));
 assert.ok(namesFor('map','ruby').includes('mauville-city'));
 assert.ok(!namesFor('map','platinum').includes('mauville-city'));
 assert.ok(namesFor('trainer','omega-ruby').includes('wattson'));
 assert.ok(!namesFor('trainer','black').includes('wattson'));
});

test('map game suggestions list the 21 bundles in release order and group every supported version',()=>{
 const bundles=nativeChoices('map',[{name:'game',value:'',focused:true}]);
 assert.equal(bundles.length,21);
 assert.deepEqual(bundles.map(choice=>choice.name),[
  'Pokémon Red/Blue/Yellow','Pokémon Red/Blue/Green (JP)','Pokémon Gold/Silver/Crystal','Pokémon Ruby/Sapphire',
  'Pokémon Emerald','Pokémon FireRed/LeafGreen','Pokémon Diamond/Pearl','Pokémon Platinum','Pokémon HeartGold/SoulSilver',
  'Pokémon Black/White','Pokémon Black 2/White 2','Pokémon X/Y','Pokémon Omega Ruby/Alpha Sapphire','Pokémon Sun/Moon',
  'Pokémon Ultra Sun/Ultra Moon','Pokémon Let’s Go Pikachu/Let’s Go Eevee','Pokémon Sword/Shield',
  'Pokémon Brilliant Diamond/Shining Pearl','Pokémon Legends Arceus','Pokémon Scarlet/Violet','Pokémon Legends: Z-A',
 ]);
 assert.deepEqual(mapGameBundles.flatMap(bundle=>bundle.versions).sort(),[...gameVersions].sort());
 assert.deepEqual(nativeChoices('map',[{name:'game',value:'FRLG',focused:true}]),[bundles[5]]);
});

test('map location suggestions label verified exclusives and avoid inferring them from image gaps',()=>{
 const choices=(game,value)=>nativeChoices('map',[{name:'game',value:game},{name:'name',value,focused:true}]);
 assert.deepEqual(choices('bundle-rs','hideout'),[
  {name:'Team Aqua Hideout (Sapphire)',value:'team-aqua-hideout'},
  {name:'Team Magma Hideout (Ruby)',value:'team-magma-hideout'},
 ]);
 assert.deepEqual(choices('bundle-oras','hideout'),[
  {name:'Team Aqua Hideout (Alpha Sapphire)',value:'team-aqua-hideout'},
  {name:'Team Magma Hideout (Omega Ruby)',value:'team-magma-hideout'},
 ]);
 assert.equal(choices('bundle-bw','black city')[0].name,'Black City (Black)');
 assert.equal(choices('bundle-b2w2','black city')[0].name,'Black City');
 assert.equal(choices('bundle-sm','altar of the sunne')[0].name,'Altar of the Sunne');
});
test('native game suggestions only include documented Pokemon encounters or events',()=>{
 assert.ok(gamesForPokemon('ralts').includes('emerald'));
 assert.ok(!gamesForPokemon('ralts').includes('red'));
 assert.deepEqual(gamesForPokemon('mew',true),['scarlet','violet']);
 const c=nativeChoices('events',[{name:'pokemon',value:'mew'},{name:'game',value:'',focused:true}]);
 assert.deepEqual(new Set(c.map(x=>x.value)),new Set(['all','bundle-sv']));
 const locations=nativeChoices('location',[{name:'pokemon',value:'ralts'},{name:'game',value:'',focused:true}]);
 assert.ok(locations.some(choice=>choice.value==='bundle-emerald'));
 assert.ok(locations.every(choice=>!['all','bundle-rby'].includes(choice.value)));
 assert.ok(nativeChoices('game',[{name:'game',value:'',focused:true}]).length<=25);
});

test('game and trainer pickers include Stadium without adding the titles to geography',()=>{
 const expected=mapGameBundles.map(bundle=>bundle.id);
 for(const command of ['map','place','encounters','trainer','game','location','events']){
  const choices=nativeChoices(command,[{name:'game',value:'',focused:true}]);
  const stadium=command==='game'?['stadium','stadium-2']:command==='trainer'?['bundle-stadium','bundle-stadium-2']:[];
  const values=[...(command==='events'?['all']:[]),...expected,...stadium];
  assert.deepEqual(choices.map(choice=>choice.value),values,command);
  assert.ok(choices.filter(choice=>choice.value!=='all').every(choice=>choice.name.startsWith('Pokémon ')),command);
 }
 const filter=[{name:'game',value:'bundle-hgss'},{name:'name',value:'route 31',focused:true}];
 assert.ok(nativeChoices('encounters',filter).some(choice=>choice.value==='johto-route-31-area'));
});
test('trainer aliases with the same battles produce one suggestion without dropping rematches',()=>{
 const game={name:'game',value:'bundle-hgss'};
 const [joey,...duplicates]=nativeChoices('trainer',[game,{name:'name',value:'joey',focused:true}]);
 assert.deepEqual(joey,{name:'Youngster Joey',value:'youngster-joey'});
 assert.deepEqual(duplicates,[]);
 const battles=nativeChoices('trainer',[game,{name:'name',value:joey.value},{name:'battle',value:'',focused:true}]);
 assert.deepEqual(battles.map(choice=>choice.name),[
  'First Battle','Rematch (after earning seven badges and clearing the Goldenrod Radio Tower)',
  'Rematch (after entering the Hall of Fame)','Rematch (after earning all 16 badges)',
 ].map(kind=>kind+' — Johto Route 30'));
 assert.deepEqual(nativeChoices('trainer',[{name:'game',value:'HeartGold',focused:true}]),
  [{name:'Pokémon HeartGold/SoulSilver',value:'bundle-hgss'}]);
});
test('signed Discord autocomplete receives native type 8 response',async()=>{
 const pair=await crypto.subtle.generateKey('Ed25519',true,['sign','verify']),hex=x=>Buffer.from(x).toString('hex'),key=hex(await crypto.subtle.exportKey('raw',pair.publicKey)),stamp=String(Math.floor(Date.now()/1000));
 const body=JSON.stringify({type:4,data:{name:'place',options:[{name:'game',value:'black'},{name:'name',value:'route 4',focused:true}]}});
 const signature=hex(await crypto.subtle.sign('Ed25519',pair.privateKey,new TextEncoder().encode(stamp+body)));
 const req=new Request('https://example.com/discord/interactions',{method:'POST',headers:{'X-Signature-Ed25519':signature,'X-Signature-Timestamp':stamp},body});
 const response=await (await handleDiscord(req,{DISCORD_PUBLIC_KEY:key},{},{})).json();
 assert.equal(response.type,8);assert.ok(response.data.choices.some(c=>c.value==='unova-route-4'));
});

test('Black exposes all 18 routes and non-encounter cities through native categories',()=>{
 const options=category=>[{name:'game',value:'black'},{name:'category',value:category},{name:'name',value:'',focused:true}];
 const routes=nativeChoices('place',options('routes'));
 assert.equal(routes.length,18);assert.ok(routes.some(c=>c.value==='unova-route-18'));
 const towns=nativeChoices('place',options('towns'));
 for(const city of ['nimbasa-city','mistralton-city','opelucid-city','accumula-town','black-city'])assert.ok(towns.some(c=>c.value===city),city);
 assert.ok(!towns.some(c=>c.value==='white-forest'));assert.ok(!namesFor('place','black').includes('team-flare-secret-hq'));
 assert.ok(!namesFor('place','white').includes('black-city'));
});

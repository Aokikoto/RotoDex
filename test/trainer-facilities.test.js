import test from 'node:test';
import assert from 'node:assert/strict';
import {trainerMessage,trainerRecords,selectedTrainerRecords} from '../src/discord-guides.js';
import {namesFor,nativeChoices} from '../src/discord-autocomplete.js';
import {readGuideControl,withGuideControls} from '../src/discord-game-picker.js';
import {facilityOpponents,facilityRosters,facilitySetData} from '../src/trainer-facility-data.js';
import {facilityTrainerBattles,facilityTrainerNames} from '../src/trainer-facilities.js';
import {battlePokemonId,battlePokemonTypes} from '../src/pokemon-battle-typing.js';
import {gameVersions} from '../src/game-versions.js';
import {trainerBattles,trainerPickerResult} from '../src/discord-trainer-picker.js';

const origin='https://example.com';
const owner='123456789012345678';

test('documented facilities expose one roster choice with page navigation',()=>{
 const choices=nativeChoices('trainer',[
  {name:'game',value:'bundle-bw'},{name:'name',value:'Dylan'},{name:'battle',value:'subway',focused:true},
 ]);
 assert.equal(choices.length,1);
 assert.equal(choices[0].name,'Battle Subway roster · Super Line');
 const battle=choices[0].value;
 const options={battle};
 const message=trainerMessage('dylan','bundle-bw',origin,1,options);
 assert.equal(message.trainerRoster,true);
 assert.match(message.embeds[0].description,/possible Pokémon sets/);
 assert.match(message.embeds[1].description,/Custap Berry/);
 const discord=withGuideControls(message,'trainer','dylan','bundle-bw',owner,origin,options);
 assert.equal(discord.flags,32768);
 const picker=discord.components[0].components.at(-1).components[0];
 assert.equal(picker.placeholder,'Choose Pokémon sets');
 assert.equal(picker.options[0].label,'Blastoise – Tauros · Battle Subway roster · Super Line');
 const selection=readGuideControl({custom_id:picker.custom_id,values:['2']},owner,discord,origin);
 assert.equal(selection.page,2);
 assert.equal(selection.filters.battle,battle);
 const sequel=trainerRecords('dylan','black-2').find(row=>row.t.roster);
 assert.match(sequel.t.source,/black2white2\/subway\/dylan/);
});

test('Alola roster availability preserves edition exclusives, partner status and Agency scaling',()=>{
 const entries=(name,game)=>trainerRecords(name,game).filter(row=>row.t.roster);
 for(const game of ['sun','ultra-sun'])assert.ok(entries('kiawe',game).length);
 for(const game of ['moon','ultra-moon'])assert.equal(entries('kiawe',game).length,0);
 assert.equal(entries('lillie','ultra-sun').length,0);
 const opponents=entries('florian','ultra-moon');
 assert.ok(opponents.some(row=>row.key==='battle-tree'&&row.t.team.every(mon=>mon.level===50)));
 assert.ok(opponents.some(row=>row.key==='battle-agency'&&row.t.team.every(mon=>mon.level===null)));
 assert.ok(entries('giovanni','ultra-moon').every(row=>row.key==='battle-agency'));
});

test('the Battle Royal Dome exposes every published ranked roster and its Pokémon sets',()=>{
 for(const game of ['sun','moon','ultra-sun','ultra-moon']){
  const lookups=facilityTrainerNames(game).filter(key=>key.startsWith('battle-royal-'));
  assert.equal(lookups.length,50);
  const rosters=[...lookups,'kukui'].flatMap(key=>facilityTrainerBattles(key,game)).filter(row=>row.key==='battle-royal-dome');
  assert.equal(new Set(rosters.map(row=>row.battle)).size,51);
  assert.equal(rosters.flatMap(row=>row.t.team).length,2751);
  assert.ok(rosters.every(row=>row.verified&&row.t.roster&&row.t.extraSources.some(url=>url.startsWith('https://www.serebii.net/sunmoon/battleroyal/'))));
  assert.ok(rosters.every(row=>row.t.team.every(mon=>mon.level===50&&mon.nature&&mon.effortValues.length&&
   mon.moves.length&&battlePokemonTypes(mon,game).length)));
 }
 const result=trainerPickerResult('battle-royal-jayden','bundle-sm',origin,{});
 assert.equal(result.trainerSelection.rosterOnly,true);
 assert.deepEqual(result.trainerSelection.games,['bundle-sm','bundle-usum']);
 assert.ok(result.trainerSelection.battles.every(label=>label.startsWith('Normal Rank · ')&&label.includes(' – ')));
 const jill=trainerRecords('battle-royal-jill','bundle-usum').flatMap(row=>row.t.team);
 assert.ok(jill.some(mon=>mon.id===738&&mon.moves.some(move=>move.name==='Bug Buzz')));
 assert.ok(jill.some(mon=>mon.id===604&&mon.moves.some(move=>move.name==='Coil')));
 assert.ok(jill.some(mon=>mon.id===448&&mon.heldItem==='Lucarionite'));
 assert.equal(trainerRecords('battle-royal-jill','bundle-dp').length,0);
});

test('Kukui and the Masked Royal share a lookup with separate Dome, League, and Tree battles',()=>{
 const sm=trainerRecords('kukui','bundle-sm');
 const usum=trainerRecords('kukui','bundle-usum');
 assert.deepEqual(trainerRecords('the-royal','bundle-sm'),sm);
 assert.deepEqual(trainerRecords('masked-royal','bundle-usum'),usum);
 for(const [list,level] of [[sm,19],[usum,20]]){
  const [intro,master]=list.filter(row=>row.key==='battle-royal-dome');
  assert.equal(intro.t.name,'The Royal');
  assert.equal(intro.t.role,'Pro Wrestler');
  assert.deepEqual(intro.t.team.map(mon=>[mon.name,mon.level,mon.ability]),[['Rockruff',level,'Vital Spirit']]);
  assert.equal(master.t.team.length,6);
  assert.match(master.t.condition,/five consecutive Master Rank wins.*red corner/);
  assert.ok(list.every(row=>!row.t.archive));
 }
 const smLeague=sm.filter(row=>row.key==='alola-pokemon-league');
 const ultraLeague=usum.filter(row=>row.key==='alola-pokemon-league');
 assert.deepEqual(smLeague.map(row=>row.t.team.at(-1).name),['Incineroar','Primarina','Decidueye','Incineroar','Primarina','Decidueye']);
 assert.equal(ultraLeague.length,3);
 assert.ok(smLeague.every(row=>row.t.team.every(mon=>mon.moves.length===4)));
 assert.equal(selectedTrainerRecords('kukui','bundle-sm','modern:moon:413')[0].t.starter,'Litten');
 assert.equal(selectedTrainerRecords('kukui','bundle-usum','reference:f4455329dcee286a')[0].t.starter,'Popplio');
 const tree=usum.filter(row=>row.key==='battle-tree');
 assert.equal(sm.filter(row=>row.key==='battle-tree').length,0);
 assert.equal(tree.flatMap(row=>row.t.team).length,18);
 assert.ok(tree.every(row=>row.t.role==='Pokémon Professor'&&row.battle==='pool:844241818e367a63'));
 const selection=trainerPickerResult('kukui','bundle-sm',origin,{}).trainerSelection;
 assert.deepEqual(selection.battles.map(label=>label.split(' — ')[0]),
  ['Introductory Battle Royal','Champion Battle','Title Defense','Master Rank Battle']);
 assert.deepEqual(selection.starters,[]);
 assert.deepEqual(trainerPickerResult('kukui','bundle-sm',origin,{trainerBattle:2}).trainerSelection.starters.map(starter=>starter.label),
  ['Rowlet','Litten','Popplio']);
});

test('Galar rank rosters retain moves, items, natures and documented EVs',()=>{
 assert.ok(namesFor('trainer','shield').includes('adrienne'));
 const sets=trainerRecords('leon','sword').filter(row=>row.t.roster&&row.battleLabel.includes('Beginner Tier'));
 assert.ok(sets.length);
 const charizard=sets.flatMap(row=>row.t.team).find(mon=>mon.name==='Charizard');
 assert.equal(charizard.nature,'lax');
 assert.deepEqual(charizard.effortValues,['HP 252','Sp. Atk 252']);
 assert.equal(charizard.heldItem,'charti-berry');
 assert.ok(charizard.moves.some(move=>move.name==='dragon-pulse'));
});

test('Galar Tower assigns the published Rotom appliances and Galarian Darmanitan sets',()=>{
 const formIds=[479,10008,10009,10010,10011,10012];
 for(const game of ['sword','shield']){
  for(const name of ['civaro','desmond','townsend','walker']){
   const rows=facilityTrainerBattles(name,game);
   const team=rows.flatMap(row=>row.t.team);
   const rotom=team.filter(mon=>mon.name.endsWith('Rotom'));
   assert.deepEqual(rotom.map(mon=>mon.id).sort((a,b)=>a-b),formIds.flatMap(id=>[id,id]));
   const mower=rotom.filter(mon=>mon.name==='Mow Rotom');
   assert.deepEqual(mower.map(mon=>mon.heldItem),['leftovers','white-herb']);
   assert.ok(mower.every(mon=>mon.moves.some(move=>move.name==='leaf-storm')&&
    battlePokemonId(mon.name,mon.id)===10012&&battlePokemonTypes(mon,game).join(',')==='electric,grass'));
   const choices=trainerBattles(rows).map(row=>row.label);
   assert.equal(new Set(choices).size,choices.length);
  }
  const albie=facilityTrainerBattles('albie',game).flatMap(row=>row.t.team).filter(mon=>mon.name==='Galarian Darmanitan');
  const brodo=facilityTrainerBattles('brodo',game).flatMap(row=>row.t.team).filter(mon=>mon.name==='Galarian Darmanitan');
  assert.equal(albie.length,2);
  assert.deepEqual(brodo.map(mon=>mon.heldItem),['eject-button','charti-berry','kings-rock','expert-belt']);
  assert.ok(brodo.every(mon=>mon.id===10177&&battlePokemonTypes(mon,game).join(',')==='ice'));
 }
});

test('facility archive references only supported editions and valid sets',()=>{
 const ids=new Set();
 for(const [id,games,name,,venue,,level,roster,source] of facilityOpponents){
  assert.ok(id&&name&&venue&&games.length&&games.every(game=>gameVersions.includes(game)));
  assert.ok(!ids.has(id),id);
  ids.add(id);
  assert.ok(level===null||Number.isInteger(level)&&level>=1&&level<=100);
  const sets=facilityRosters[roster];
  assert.ok(sets.length&&sets.every(index=>facilitySetData[index]));
  assert.match(source,/^https:\/\/(?:(?:www\.serebii\.net|bulbapedia\.bulbagarden\.net)\/|github\.com\/pret\/pokecrystal\/)/);
 }
});

test('Ruby and Sapphire Tower modes preserve their level-specific sets and opponent IVs',()=>{
 const records=trainerRecords('alvin','sapphire').filter(row=>row.t.roster);
 const level50=records.find(row=>row.battleLabel.includes('Level 50 mode'));
 const level100=records.find(row=>row.battleLabel.includes('Level 100 mode'));
 assert.ok(level50&&level100);
 assert.ok(level50.t.team.every(mon=>mon.level===50));
 assert.ok(level100.t.team.every(mon=>mon.level===100));
 assert.match(level50.t.condition,/IVs 6 across all stats/);
 assert.ok(!trainerRecords('brady','ruby').some(row=>row.t.roster));
 assert.ok(trainerRecords('brady','emerald').some(row=>row.t.roster&&row.t.team.every(mon=>mon.level===null)));
});

test('Hoenn facility trainers named Emma have separate lookups and preserve legacy roster selections',()=>{
 const suggestions=nativeChoices('trainer',[{name:'name',value:'Emma',focused:true}]);
 for(const value of ['emma','beauty-emma','expert-emma'])assert.ok(suggestions.some(choice=>choice.value===value),value);
 const detective=trainerPickerResult('emma',null,origin,{});
 assert.deepEqual(detective.trainerSelection.games,['bundle-xy','bundle-za']);
 const groups=[
  ['beauty-emma','bundle-rs',['ruby','sapphire'],[['pool:8fad4fdc84d5b239',20],['pool:eaefc5cef9b71017',22]]],
  ['expert-emma','bundle-emerald',['emerald'],[['pool:92d299a2d52c73aa',100]]],
 ];
 for(const [key,bundle,editions,rosters] of groups){
  const picker=trainerPickerResult(key,null,origin,{});
  assert.deepEqual(picker.trainerSelection.games,[bundle]);
  assert.equal(picker.trainerSelection.rosterOnly,true);
  for(const game of editions){
   const records=trainerRecords(key,game);
   assert.deepEqual(records,trainerRecords('emma',game));
   assert.deepEqual([...Map.groupBy(records,row=>row.battle)].map(([id,pages])=>[id,pages.flatMap(row=>row.t.team).length]),rosters);
  }
  const previous=trainerPickerResult('emma',bundle,origin,{trainerBundles:['bundle-xy','bundle-za'],trainerEncounterKey:rosters[0][0]});
  assert.deepEqual(previous.trainerSelection.games,[bundle]);
  assert.equal(previous.trainerSelection.encounterKey,rosters[0][0]);
 }
});

test('the original Sinnoh Tower and later Frontier have distinct rosters',()=>{
 assert.ok(trainerRecords('lloyd','diamond').some(row=>row.t.roster&&row.key==='battle-tower'));
 assert.ok(!trainerRecords('lloyd','platinum').some(row=>row.t.roster));
 for(const game of ['platinum','heartgold','soulsilver']){
  const jim=trainerRecords('jim',game).find(row=>row.t.roster);
  assert.match(jim.t.condition,/Battle Tower, Battle Castle and Battle Arcade/);
  assert.match(jim.t.team[0].nature,/modest/);
 }
});

test('the Battle Maison uses edition-specific trainer names for the same roster',()=>{
 const owen=trainerRecords('owen','x').find(row=>row.t.roster);
 const tancred=trainerRecords('tancred','omega-ruby').find(row=>row.t.roster);
 assert.ok(owen&&tancred);
 assert.match(tancred.battleLabel,/Normal Course/);
 assert.deepEqual(owen.t.team,tancred.t.team);
 assert.ok(!trainerRecords('tancred','x').some(row=>row.t.roster));
 assert.ok(trainerRecords('amarnath','alpha-sapphire').some(row=>row.t.roster&&row.battleLabel.endsWith('Super Course')));
});

test('X/Y Maison rosters show the published streaks, IVs and ability choices',()=>{
 const owen=trainerRecords('owen','bundle-xy').filter(row=>row.t.roster);
 assert.equal(owen.length,11);
 assert.ok(owen.every(row=>row.editions.join('/')==='x/y'));
 assert.match(owen[0].t.condition,/66 possible Pokémon sets.*Battle numbers 1–5.*3 IVs in each stat.*Kiloude City/);
 assert.deepEqual(owen[0].t.team[0].possibleAbilities,['Run Away','Guts','Hustle']);
 const mallorca=trainerRecords('mallorca','y').find(row=>row.t.roster);
 assert.equal(mallorca.t.role,'Tourist♀');
 assert.match(mallorca.t.condition,/Older female/);
 const pablo=trainerRecords('pablo','x').find(row=>row.t.roster);
 assert.match(pablo.t.condition,/Battle numbers 1–10.*19 IVs in each stat.*Win the Normal Course/);
 const nita=trainerRecords('battle-chatelaine-nita','y');
 assert.match(nita[0].t.condition,/15 IVs in each stat/);
 assert.match(nita[1].t.condition,/31 IVs in each stat/);
 const message=trainerPickerResult('owen','bundle-xy',origin,{});
 const card=withGuideControls(message,'trainer','owen','bundle-xy',owner,origin);
 const menus=card.components[0].components.filter(component=>component.type===1).map(row=>row.components[0]);
 assert.deepEqual(menus.map(menu=>menu.placeholder),['Choose a game','Choose Pokémon sets']);
 const sets=menus[1];
 assert.deepEqual(sets.options.slice(0,2).map(option=>option.label),['Normal Course · Rattata – Geodude','Normal Course · Oddish – Solosis']);
 const next=readGuideControl({custom_id:sets.custom_id,values:['2']},owner,card,origin);
 assert.match(trainerPickerResult('owen','bundle-xy',origin,next.filters).embeds[1].title,/Oddish/);
});

test('Hoenn Maison rosters identify the Resort and preserve same-name route fights',()=>{
 const tancred=trainerRecords('tancred','bundle-oras').find(row=>row.t.roster);
 assert.deepEqual(tancred.editions,['omega-ruby','alpha-sapphire']);
 assert.equal(tancred.t.encounterLocation,'Battle Maison, Battle Resort');
 assert.match(tancred.t.condition,/Battle numbers 1–5.*3 IVs in each stat.*Delta Episode.*S\.S\. Tidal/);
 assert.deepEqual(tancred.t.team[0].possibleAbilities,['Run Away','Guts','Hustle']);
 for(const [name,count] of [['carol',1],['gwen',1],['ivan',1],['lola',5],['rose',5]]){
  const route=trainerRecords(name,'bundle-oras');
  const resort=trainerRecords('battle-maison-'+name,'bundle-oras');
  assert.equal(route.length,count);
  assert.ok(route.every(row=>!row.t.roster&&row.t.encounterLocation.startsWith('Hoenn Route ')));
  assert.ok(resort.length&&resort.every(row=>row.t.roster&&row.t.encounterLocation==='Battle Maison, Battle Resort'));
 }
 const isolated=trainerRecords('battle-maison-victoria','bundle-oras');
 assert.ok(isolated.length&&isolated.every(row=>row.verified&&row.t.roster));
 assert.ok(trainerRecords('victoria','bundle-oras').every(row=>!row.verified&&!row.t.roster));
 for(const game of ['omega-ruby','alpha-sapphire']){
  const nita=trainerRecords('battle-chatelaine-nita',game);
  assert.match(nita[0].t.condition,/15 IVs in each stat/);
  assert.match(nita[1].t.condition,/31 IVs in each stat/);
 }
});

test('international Crystal keeps shared level pools and revision-specific opponents',()=>{
 const hanson=trainerRecords('hanson','crystal').filter(row=>row.t.roster);
 assert.equal(new Set(hanson.map(row=>row.battle)).size,10);
 const jolteon=hanson[0].t.team[0];
 assert.deepEqual([jolteon.name,jolteon.level,jolteon.heldItem],['Jolteon',10,'miracle-berry']);
 assert.deepEqual(jolteon.dvs,[13,13,11,13]);
 assert.deepEqual(jolteon.statExp,[50000,40000,40000,35000,40000]);
 const obrien=trainerRecords('obrien','crystal').find(row=>row.t.roster);
 assert.match(obrien.t.condition,/International Crystal 1\.1 ·/);
 assert.match(hanson[0].t.condition,/drawn independently/);
});

test('facility boss teams and FRLG Trainer Tower remain selectable as actual battles',()=>{
 const ingo=trainerRecords('ingo','black-2').find(row=>row.battleLabel==='21st Single Train battle — Battle Subway');
 assert.deepEqual(ingo.t.team.map(mon=>mon.name),['Crustle','Klinklang','Garbodor']);
 assert.equal(ingo.t.roster,false);
 const multi=trainerRecords('emmet','white').find(row=>row.battleLabel==='49th Super Multi Train battle — Battle Subway');
 assert.equal(multi.t.name,'Ingo & Emmet');
 assert.equal(multi.t.team.length,4);
 const nita=trainerRecords('nita','alpha-sapphire').find(row=>row.battleLabel.startsWith('Single Battle'));
 assert.equal(nita.t.team.length,3);
 assert.match(nita.t.condition,/20 BP/);
 const alberto=trainerRecords('sailor-alberto','leafgreen').find(row=>row.key==='trainer-tower');
 assert.equal(alberto.battleLabel,'Single Mode · 1F — Trainer Tower');
 assert.deepEqual(alberto.t.team.map(mon=>[mon.name,mon.level,mon.heldItem]),[
  ['Feraligatr',null,'focus-band'],['Kangaskhan',null,'quick-claw'],
 ]);
});

test('Trainer Tower preserves international teams and includes the published Japanese card battles',()=>{
 for(const game of ['firered','leafgreen']){
  const tower=[...new Map(facilityTrainerNames(game).flatMap(name=>facilityTrainerBattles(name,game))
   .filter(row=>row.key==='trainer-tower').map(row=>[row.battle,row])).values()];
  assert.equal(tower.length,312);
  const international=tower.filter(row=>row.t.condition.startsWith('International course'));
  const japanese=tower.filter(row=>row.battle.startsWith('facility:15-A'));
  assert.equal(international.length,52);
  assert.equal(japanese.length,254);
  assert.equal(new Set(japanese.map(row=>row.battle.split(':')[1])).size,32);
  assert.ok(tower.every(row=>row.t.team.every(mon=>mon.level===null&&battlePokemonId(mon.name,mon.id)&&battlePokemonTypes(mon,game).length)));
  assert.deepEqual(international.filter(row=>row.t.team.some(mon=>!mon.moves.length)).map(row=>row.t.name),['Maura']);
  assert.deepEqual(japanese.filter(row=>row.t.team.some(mon=>!mon.moves.length)).map(row=>row.battle),[
   'facility:15-A003:2F:Mily','facility:15-A003:8F:Mily',
  ]);
  const [partial]=japanese.filter(row=>row.t.condition.includes('One of two Pokémon documented.'));
  assert.equal(partial.battle,'facility:15-A017:2F:Braden');
  assert.equal(partial.t.team.length,1);
 }
 const axe=trainerRecords('sis-and-bro-axe-ren','bundle-frlg').find(row=>row.battleLabel.startsWith('Double Mode'));
 assert.deepEqual(axe.t.team.map(mon=>[mon.name,mon.moves[0].name]),[['Lanturn','Rain Dance'],['Dragonair','Thunder']]);
 assert.ok(axe.t.extraSources.some(source=>source.endsWith('#7F')));
 const ernest=trainerRecords('biker-ernest','bundle-frlg');
 assert.ok(ernest.some(row=>row.key==='kanto-route-15'));
 assert.ok(ernest.some(row=>row.battleLabel.startsWith('Knockout Mode · 1F')));
 assert.ok(ernest.some(row=>row.battle==='facility:15-A007:1F:Ernest'));
 assert.ok(trainerRecords('ernest','firered').every(row=>row.key!=='trainer-tower'&&row.key!=='kanto-route-15'));
 assert.ok(trainerRecords('flint','firered').every(row=>row.key!=='trainer-tower'));
 assert.ok(trainerRecords('engineer-flint','firered').every(row=>row.key==='trainer-tower'));
});

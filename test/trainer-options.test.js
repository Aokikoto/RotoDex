import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/discord.js';
import {namesFor,nativeChoices} from '../src/discord-autocomplete.js';
import {guideResult,withGuideControls,readGuideControl} from '../src/discord-game-picker.js';
import {pokegearMessage} from '../src/discord-pokegear.js';
import {guideMessage,trainerMessage,trainerRecords,selectedTrainerRecords,renderTrainerRecords} from '../src/discord-guides.js';
import {trainerSprite} from '../src/trainer-sprites.js';
import {battlePokemonTypes} from '../src/pokemon-battle-typing.js';
import {trainerBattles,trainerPickerResult} from '../src/discord-trainer-picker.js';
import {unovaTrainerModes} from '../src/discord-trainer-conditions.js';
import {sourcedRivalBattles} from '../public/sourced-rival-battles.js';
import {sourcedRocketBattles} from '../public/sourced-rocket-battles.js';
import {sourcedHoennAdminBattles} from '../public/sourced-hoenn-admin-battles.js';
import {sourcedGalacticBattles} from '../public/sourced-galactic-battles.js';
import {sourcedSinnohVictoryRoadBattles} from '../public/sourced-sinnoh-victory-road.js';
import {guideFor} from '../public/guide-registry.js';
const origin='https://example.com',owner='123456789012345678';
const base=[{name:'game',value:'emerald'},{name:'name',value:'may'}];
const choices=(options,name,value='')=>nativeChoices('trainer',[...options,{name,value,focused:true}]);
test('trainer registers only the required trainer name and searches across games',()=>{
 const opts=commands.find(c=>c.name==='trainer').options;
 assert.deepEqual(opts.map(o=>[o.name,o.required,o.autocomplete]),[['name',true,true]]);
 assert.deepEqual(choices([],'name','may')[0],{name:'Rival May',value:'may'});
 for(const [name,title] of [['steven','Champion Steven'],['koga','Gym Leader Koga'],['blue','Pokémon Trainer Blue']]){
  assert.deepEqual(choices([],'name',name)[0],{name:title,value:name});
 }
 const joey=choices([],'name','joey');
 assert.equal(joey.filter(choice=>choice.name==='Youngster Joey').length,1);
});
test('battle choices deduplicate starter variants and depend on game and trainer',()=>{
 const battles=choices(base,'battle');
 assert.equal(battles.length,5);
 assert.deepEqual(battles.map(c=>c.name.split(' — ')[0]),['First Battle','Rematch (after rescuing Peeko)','Rematch','Rematch','Optional Rematch']);
 assert.ok(battles.every(c=>c.name.length<=100&&c.value.length<=100));
 assert.equal(choices(base,'battle','110').length,1);
 assert.deepEqual(choices([{name:'game',value:'black'},{name:'name',value:'may'}],'battle'),[]);
 assert.deepEqual(choices([],'battle'),[]);
});
test('starter choices follow selected battle and direct result selects the correct team',async()=>{
 const battle=choices(base,'battle','110')[0].value;
 const starters=choices([...base,{name:'battle',value:battle}],'starter');
 assert.deepEqual(starters.map(c=>c.value).sort(),['mudkip','torchic','treecko']);
 const filters={battle,starter:'torchic'};
 const result=await guideResult({},'trainer','may','emerald',origin,1,filters);
 const e=result.embeds[0];
 assert.match(e.description,/Hoenn Route 110/);
 assert.match(e.description,/Player chose Torchic/);
 assert.match(e.description,/Battle 1 of 1/);
 assert.ok(result.embeds.some(f=>f.title.includes('Marshtomp')));
 assert.ok(!result.embeds.some(f=>f.title.includes('Combusken')));
 assert.throws(()=>trainerMessage('may','emerald',origin,1,{battle,starter:'pikachu'}),/No recorded trainer battle/);
 assert.deepEqual(choices([{name:'game',value:'black'},{name:'name',value:'n'}],'starter'),[]);
});
test('the battle dropdown preserves the selected encounter when browsing starter alternatives',async()=>{
 const battle=choices(base,'battle','110')[0].value,filters={battle};
 const raw=await guideResult({},'trainer','may','emerald',origin,1,filters);
 assert.match(raw.embeds[0].description,/Battle 1 of 3/);
 const payload=withGuideControls(raw,'trainer','may','emerald',owner,origin,filters);
 assert.match(payload.components[0].components.at(-2).content,/Battle 1 of 3/);
 const [menu]=payload.components[0].components.at(-1).components;
 assert.equal(menu.type,3);
 assert.deepEqual(new Set(menu.options.map(option=>option.label)),new Set(
  ['Mudkip','Torchic','Treecko'].map(starter=>'Rematch — Route 110 · '+starter+' starter')));
 const data={custom_id:menu.custom_id,values:['2']};
 const ctrl=readGuideControl(data,owner,payload,origin);
 assert.deepEqual(ctrl.filters,filters);
 const next=await guideResult({},ctrl.cmd,ctrl.name,ctrl.game,origin,ctrl.page,ctrl.filters);
 assert.match(next.embeds[0].description,/Hoenn Route 110/);
 assert.match(next.embeds[0].description,/Battle 2 of 3/);
 assert.deepEqual(readGuideControl(data,'1',payload,origin),{forbidden:true});
});

const trainerMenus=payload=>payload.components[0].components.filter(row=>row.type===1).map(row=>row.components[0]);
const trainerMenu=(payload,placeholder)=>trainerMenus(payload).find(menu=>menu.placeholder===placeholder);
const headline=payload=>{
 const [header]=payload.components[0].components;
 return header.components?.[0].content??header.content;
};
async function browseTrainer(name,game=null,filters={},page=1){
 const result=await guideResult({},'trainer',name,game,origin,page,filters);
 return withGuideControls(result,'trainer',name,game,owner,origin,filters);
}
async function chooseTrainerOption(payload,placeholder,value){
 const menu=trainerMenu(payload,placeholder);
 const control=readGuideControl({custom_id:menu.custom_id,values:[value]},owner,payload,origin);
 return browseTrainer(control.name,control.game,control.filters,control.page);
}

test('the two Roxannes are separate and the skier uses her localized names across Johto',async()=>{
 assert.deepEqual(choices([],'name','roxanne'),[
  {name:'Gym Leader Roxanne',value:'roxanne'},{name:'Skier Roxanne',value:'skier-roxanne'},
 ]);
 const gymLeader=await browseTrainer('gym-leader-roxanne');
 assert.deepEqual(trainerMenu(gymLeader,'Choose a game').options.map(option=>option.value),
  ['bundle-rs','bundle-emerald','bundle-b2w2','bundle-oras']);
 assert.match(headline(gymLeader),/Gym Leader Roxanne/);
 const skier=await browseTrainer('skier-roxanne');
 assert.deepEqual(trainerMenu(skier,'Choose a game').options.map(option=>option.value),['bundle-gsc','bundle-hgss']);
 assert.equal(trainerMenu(skier,'Choose a battle'),undefined);
 assert.match(headline(skier),/Skier Roxanne[\s\S]*Mahogany Gym/);
 const parties=trainerRecords('skier-roxanne','bundle-gsc');
 assert.equal(parties.length,1);
 assert.deepEqual(parties[0].editions,['gold','silver','crystal']);
 assert.deepEqual(parties[0].t.team.map(mon=>[mon.name,mon.level]),[['Jynx',28]]);
 assert.deepEqual(trainerRecords('roxanne','bundle-gsc'),[]);
 const remake=await chooseTrainerOption(skier,'Choose a game','bundle-hgss');
 assert.match(headline(remake),/Skier Diana[\s\S]*Mahogany Gym, second room/);
 assert.equal(trainerMenu(remake,'Choose a battle'),undefined);
 assert.deepEqual(trainerRecords('roxanne','bundle-hgss'),[]);
});

test('Kanto route trainers have separate lookups from other characters with the same name',async()=>{
 const encounters=[
  ['flint','camper-flint-kanto','Camper Flint (Kanto)','bundle-frlg','kanto-route-25',['Rattata','Ekans']],
  ['olivia','beauty-olivia-kanto','Beauty Olivia (Kanto)','bundle-frlg','kanto-route-15',['Bulbasaur','Ivysaur']],
  ['milo','bug-catcher-milo','Bug Catcher Milo','bundle-lgpe','kanto-route-13',['Scyther','Pinsir']],
  ['sidney','hiker-sidney','Hiker Sidney','bundle-gsc','kanto-route-9',['Dugtrio','Onix']],
 ];
 for(const [name,key,title,bundle,venue,team] of encounters){
  assert.ok(choices([],'name',name).some(row=>row.value===key&&row.name===title),title);
  assert.ok(!trainerRecords(name,bundle).some(row=>row.key===venue),title);
  const card=await browseTrainer(key);
  assert.deepEqual(trainerMenu(card,'Choose a game').options.map(option=>option.value),[bundle]);
  const records=trainerRecords(key,bundle);
  assert.deepEqual(records.map(row=>[row.key,row.t.team.map(mon=>mon.name)]),[[venue,team]]);
  assert.ok(records[0].t.team.every(mon=>mon.moves.length>0),title);
 }
 const [sidney]=trainerRecords('hiker-sidney','bundle-gsc');
 assert.deepEqual(sidney.editions,['gold','silver','crystal']);
 assert.deepEqual(sidney.t.team.map(mon=>mon.level),[34,32]);
 const [milo]=trainerRecords('bug-catcher-milo','bundle-lgpe');
 assert.equal(milo.t.reward,432);
 assert.match(milo.t.condition,/three Poké Balls/);
});

test('Kanto coastal lookups retain distinct characters, rematches and language variants',async()=>{
 for(const [query,value,title] of [
  ['cameron','swimmer-cameron','Swimmer Cameron'],['harold','swimmer-harold','Swimmer Harold'],
  ['ruben','biker-ruben','Biker Ruben'],['kyle','fisherman-kyle','Fisherman Kyle'],
 ]){
  assert.deepEqual(choices([],'name',query).filter(choice=>choice.name===title),[{name:title,value}]);
 }
 assert.ok(choices([],'name','cameron').some(choice=>choice.name==='Psychic Cameron'));
 assert.ok(!choices([],'name','ruben').some(choice=>choice.value==='camper-ruben'));
 const [harold]=trainerRecords('swimmer-harold','bundle-gsc');
 assert.equal(trainerRecords('swimmer-harold','bundle-gsc').length,1);
 assert.deepEqual(harold.editions,['gold','silver','crystal']);
 assert.deepEqual(harold.t.team.map(mon=>mon.moves.length),[4,4]);
 const [cameron]=trainerRecords('swimmer-cameron','bundle-gsc');
 assert.deepEqual(cameron.t.team.map(mon=>[mon.name,mon.level,mon.moves.length]),[['Marill',34,4]]);
 const [western,localized]=trainerRecords('pokefan-alex','bundle-gsc');
 assert.equal(trainerRecords('pokefan-alex','bundle-gsc').length,2);
 assert.match(western.battleLabel,/Western Versions/);
 assert.equal(western.t.team.at(-1).name,'Seaking');
 assert.match(localized.choiceLabel,/Japanese and Korean Versions/);
 assert.equal(localized.t.reward,4640);
 assert.deepEqual(localized.t.team.at(-1),{name:'Magikarp',level:58,ability:null,heldItem:null,
  moves:['Splash','Tackle','Flail'].map(name=>({name}))});
 const ruben=await browseTrainer('biker-ruben');
 assert.deepEqual(trainerMenu(ruben,'Choose a game').options.map(option=>option.value),['bundle-frlg','bundle-lgpe']);
 assert.deepEqual(trainerMenu(ruben,'Choose a battle').options.map(option=>option.label),[
  'First Battle — Kanto Route 16','Vs. Seeker Rematch (after becoming Champion) — Kanto Route 16',
 ]);
 assert.match(headline(await chooseTrainerOption(ruben,'Choose a game','bundle-lgpe')),/Camper Ruben/);
 for(const [key,title] of [['fisherman-kyle','Fisher Kyle'],['school-kid-billy','Schoolboy Billy']]){
  const card=await browseTrainer(key);
  assert.deepEqual(trainerMenu(card,'Choose a game').options.map(option=>option.value),['bundle-gsc','bundle-hgss']);
  assert.match(headline(card),new RegExp(title));
 }
});

test('Kanto Pokégear opponents have three ordered rematches with the published call windows',async()=>{
 for(const [name,route,day,period] of [
  ['fisherman-kyle',12,'Wednesday','daytime'],['fisherman-kyler',12,'Thursday','daytime'],
  ['camper-tanner',13,'Monday','night'],['school-kid-billy',15,'Friday','night'],['biker-reese',17,'Sunday','night'],
  ['biker-aiden',17,'Monday','morning'],['biker-ernest-route-17',17,'Sunday','daytime'],
 ]){
  const card=await browseTrainer(name);
  const result=await chooseTrainerOption(card,'Choose a game','bundle-hgss');
  assert.deepEqual(trainerMenus(result).map(menu=>menu.placeholder),['Choose a game','Choose a battle']);
  const battles=trainerMenu(result,'Choose a battle').options;
  assert.deepEqual(battles.map(option=>option.label),[
   'First Battle — Kanto Route '+route,
   ...['First','Second','Third'].map((order,i)=>order+' Pokégear Rematch'+(i===2?' Onward':'')+
    ' — Kanto Route '+route+' · '+day+' '+period),
  ]);
  const selected=await chooseTrainerOption(result,'Choose a battle',battles[2].value);
  assert.match(headline(selected),new RegExp('Pokégear call window.*'+day+' '+period));
  const records=trainerRecords(name,'bundle-hgss');
  assert.ok(records.every(row=>row.editions.length===2&&row.t.team.every(mon=>mon.moves.length>0)));
 }
 const lastBilly=trainerRecords('school-kid-billy','bundle-hgss').at(-1).t.team;
 assert.deepEqual(lastBilly[0].moves.map(move=>move.name),['Trick Room','Psychic','Substitute','Safeguard']);
 assert.deepEqual(lastBilly.at(-1).moves,[{name:'Transform'}]);
});

test('Kanto preserves the edition and starter differences in reviewed battle tables',()=>{
 for(const game of ['gold','silver','crystal']){
  const silver=trainerRecords('silver',game);
  const victoryRoad=silver.filter(row=>row.key==='kanto-victory-road-2');
  assert.deepEqual(Object.fromEntries(victoryRoad.map(row=>[row.t.starter,row.t.team.find(mon=>mon.name==='Magneton').level])),
   {Chikorita:35,Cyndaquil:34,Totodile:35});
  for(const key of ['kanto-victory-road-2','mt-moon']){
   const row=silver.find(row=>row.key===key&&row.t.starter==='Cyndaquil');
   assert.deepEqual(row.t.team.at(-1).moves.map(move=>move.name),['Rage','Water Gun','Scary Face','Slash']);
  }
  const [janine]=trainerRecords('janine',game);
  assert.equal(janine.t.encounterLocation,'Fuchsia Gym');
  assert.deepEqual(janine.t.team.at(-1).moves.map(move=>move.name),['Foresight','Psychic','Double Team','Toxic']);
 }
 const yellowBlue=trainerRecords('blue','yellow').find(row=>row.key==='cerulean-city');
 assert.deepEqual(yellowBlue.t.team.at(-1).moves.map(move=>move.name),['Tackle','Tail Whip','Sand-Attack','Growl']);
 for(const game of ['heartgold','soulsilver']){
  const battles=trainerRecords('janine',game);
  assert.deepEqual(battles.map(row=>row.key),['fuchsia-city','saffron-city']);
  const [battle]=battles;
  const [first,second]=battle.t.team.filter(mon=>mon.name==='Ariados');
  assert.ok(first.moves.some(move=>move.name==='Swagger'));
  assert.ok(second.moves.some(move=>move.name==='Scary Face'));
 }
});

test('Kanto Douglas keeps both remake venues and their rewards in one lookup',()=>{
 assert.equal(choices([],'name','douglas').filter(choice=>choice.value==='swimmer-douglas-kanto').length,1);
 for(const game of ['lets-go-pikachu','lets-go-eevee']){
  const records=trainerRecords('swimmer-douglas-kanto',game);
  assert.equal(records.length,1);
  const [row]=records;
  assert.equal(row.key,'kanto-sea-route-20');
  assert.equal(row.t.encounterLocation,'Kanto Route 20');
  assert.deepEqual(row.t.team.map(mon=>[mon.name,mon.level]),[['Gyarados',42]]);
  assert.equal(row.t.reward,820);
  assert.match(row.t.condition,/East of the Seafoam Islands.*three Poké Balls/);
 }
 const [frlg,...copies]=trainerRecords('swimmer-douglas-kanto','bundle-frlg');
 assert.equal(copies.length,0);
 assert.equal(frlg.t.encounterLocation,'Kanto Route 19');
 assert.deepEqual(frlg.editions,['firered','leafgreen']);
 assert.equal(trainerRecords('swimmer-m-douglas','firered').length,0);
});

test('Hoenn keeps Trainer identities, Gym venues and published rematch stages by game',async()=>{
 const lookups=name=>choices([],'name',name).map(choice=>choice.value);
 assert.ok(lookups('flint').includes('camper-terrell'));
 assert.deepEqual(lookups('karen').filter(key=>key.includes('school')),['school-kid-karen']);
 const bundles=['bundle-rs','bundle-emerald','bundle-oras'];
 for(const [index,bundle] of bundles.entries()){
  const [camper]=trainerRecords('camper-terrell',bundle);
  const [olivia]=trainerRecords('beauty-olivia-hoenn',bundle);
  const karen=trainerRecords('school-kid-karen',bundle);
  assert.equal(camper.t.name,index===1?'Camper Flint':'Camper Terrell');
  assert.equal(camper.t.encounterLocation,'Fortree Gym');
  assert.equal(olivia.t.encounterLocation,'Sootopolis Gym');
  assert.equal(karen.length,5);
  assert.ok(karen.every(row=>row.key==='hoenn-route-116'));
  for(const name of ['flint','olivia','karen'])assert.deepEqual(trainerRecords(name,bundle),[]);
 }
 assert.match(trainerRecords('camper-flint','emerald')[0].t.condition,/Double Battle with Edwardo/);
 assert.equal(trainerRecords('picnicker-ashley','emerald').length,1);
 const rematches=trainerRecords('juan','emerald');
 assert.equal(rematches.length,5);
 assert.ok(rematches.slice(1).every(row=>row.battleLabel.includes('Double Battle Rematch — Sootopolis Gym')));
 const karen=await browseTrainer('schoolkid-karen');
 assert.deepEqual(trainerMenu(karen,'Choose a game').options.map(option=>option.value),bundles);
});

test('Hoenn route trainers have one lookup with their full set of battles',()=>{
 const lookups=name=>choices([],'name',name).map(choice=>choice.value);
 assert.deepEqual(lookups('jerry').filter(key=>key.includes('school')),['school-kid-jerry']);
 assert.ok(lookups('darrin').includes('swimmer-darrin-hoenn'));
 assert.ok(lookups('barry').includes('swimmer-barry-hoenn'));
 for(const game of ['ruby','sapphire','emerald','omega-ruby','alpha-sapphire']){
  for(const [name,route] of [['schoolkid-jerry',116],['ninja-boy-lao',113]]){
   const battles=trainerRecords(name,game);
   assert.equal(battles.length,5);
   assert.ok(battles.every(row=>row.key===`hoenn-route-${route}`));
  }
  assert.deepEqual(trainerRecords('swimmer-barry-hoenn',game).map(row=>row.key),['hoenn-route-126']);
  for(const name of ['barry','jerry','lao'])assert.deepEqual(trainerRecords(name,game),[]);
 }
 const darrin=trainerRecords('swimmer-darrin-hoenn','ruby');
 assert.deepEqual(darrin.map(row=>[row.t.encounterLocation,row.t.team[0].name]),[['Hoenn Route 107','Tentacool']]);
 assert.deepEqual(trainerRecords('swimmer-m-darrin','firered').map(row=>row.key),['kanto-route-20','kanto-route-20']);
 for(const game of ['omega-ruby','alpha-sapphire']){
  for(const [name,puzzle] of [['school-kid-ted',3],['pokemon-ranger-sebastian',2],['pokemon-ranger-sophia',2]]){
   const battles=trainerRecords(name,game);
   assert.equal(battles.length,1);
   assert.equal(battles[0].t.encounterLocation,`Trick House, Puzzle ${puzzle}`);
   assert.ok(battles[0].t.team.every(mon=>mon.moves.length));
  }
  for(const [name,size] of [['Poké Fan Marissa',1],['Poké Fan Colton',3]]){
   const [battle,...duplicates]=trainerRecords(name,game);
   assert.equal(duplicates.length,0);
   assert.equal(battle.t.team.length,size);
   assert.ok(battle.t.team.every(mon=>mon.moves.length));
  }
 }
});

test('Trick House lookups preserve edition names and exact puzzle requirements',async()=>{
 const [jill]=trainerRecords('battle-girl-paula','bundle-rs');
 const [paula]=trainerRecords('battle-girl-paula','emerald');
 assert.equal(jill.t.name,'Battle Girl Jill');
 assert.equal(paula.t.name,'Battle Girl Paula');
 assert.equal(paula.t.encounterLocation,'Trick House, Puzzle 4');
 assert.match(paula.t.condition,/Balance Badge.*Strength/);
 assert.equal(trainerRecords('cooltrainer-keira','ruby')[0].t.name,'Cooltrainer Elaine');
 assert.equal(trainerRecords('cooltrainer-keira','emerald')[0].t.name,'Cooltrainer Keira');
 assert.match(trainerRecords('cooltrainer-keira','emerald')[0].t.condition,/defeat the Champion/);
 const [martha]=trainerRecords('picnicker-martha-trick-house','emerald');
 assert.equal(martha.t.encounterLocation,'Trick House, Puzzle 3');
 assert.deepEqual(trainerRecords('picnicker-martha','omega-ruby').map(row=>row.key),['hoenn-route-123']);
 assert.deepEqual(trainerRecords('picnicker-martha-trick-house','omega-ruby'),[]);
 const [duo]=trainerRecords('ace-duo-pike-shiel','bundle-oras');
 assert.equal(duo.battleLabel,'Double Battle — Trick House, Puzzle 3');
 assert.deepEqual(duo.t.team.map(mon=>[mon.name,mon.level]),[['Carvanha',21],['Numel',21]]);
 const joshua=await browseTrainer('psychic-joshua');
 assert.deepEqual(trainerMenu(joshua,'Choose a game').options.map(option=>option.value),['bundle-rs','bundle-emerald','bundle-oras']);
 assert.equal(trainerRecords('psychic-joshua','omega-ruby')[0].t.encounterLocation,'Mossdeep Gym');
 assert.match(trainerRecords('psychic-virgil','emerald')[0].t.condition,/Double Battle with Nate or Sylvia/);
 const leaders=trainerRecords('tate-and-liza','emerald');
 assert.deepEqual(leaders.map(row=>row.t.battleKind),['Double Battle','First Double Battle Rematch','Second Double Battle Rematch',
  'Third Double Battle Rematch','Fourth Double Battle Rematch']);
 assert.match(leaders[1].t.condition,/Match Call after entering the Hall of Fame/);
 assert.equal(trainerRecords('tate-and-liza','omega-ruby')[0].t.name,'Liza & Tate');
});

test('Emerald Frontier Brains expose both Symbol challenges and their published teams',async()=>{
 const challenges=[
  ['factory-head-noland','Knowledge','Battle Factory'],['arena-tycoon-greta','Guts','Battle Arena'],
  ['dome-ace-tucker','Tactics','Battle Dome'],['palace-maven-spenser','Spirits','Battle Palace'],
  ['pike-queen-lucy','Luck','Battle Pike'],['pyramid-king-brandon','Brave','Battle Pyramid'],
  ['salon-maiden-anabel','Ability','Battle Tower'],
 ];
 for(const [name,symbol,facility] of challenges){
  const records=trainerRecords(name,'bundle-emerald');
  assert.deepEqual(records.map(row=>row.battleLabel),['Silver','Gold'].map(rank=>`${rank} ${symbol} Symbol — ${facility}`));
  for(const row of records){
   assert.equal(row.key,'hoenn-battle-frontier');
   assert.equal(row.t.encounterLocation,facility);
   assert.equal(row.t.team.length,name==='factory-head-noland'?0:3);
   assert.ok(row.t.team.every(mon=>mon.level==null&&mon.moves.length===4&&mon.heldItem&&mon.nature));
  }
 }
 const noland=await browseTrainer('factory-head-noland');
 const gold=trainerMenu(noland,'Choose a battle').options[1];
 const next=await chooseTrainerOption(noland,'Choose a battle',gold.value);
 assert.match(headline(next),/42nd Single Battle.+random Pokémon.+31 IVs/);
 assert.doesNotMatch(JSON.stringify(next),/Beldum/);
 assert.equal(trainerMenu(next,'Choose your starter'),undefined);
 const [tucker]=trainerRecords('dome-ace-tucker','emerald');
 assert.match(tucker.t.condition,/fifth consecutive Singles tournament.+chooses two Pokémon/);
 const [,anabel]=trainerRecords('anabel','emerald');
 assert.deepEqual(anabel.t.team.find(mon=>mon.name==='Latios').moves.map(move=>move.name),['Psychic','Dragon Claw','Calm Mind','Recover']);
 assert.ok(trainerRecords('anabel','sun').some(row=>row.t.name==='Anabel'));
 assert.equal(selectedTrainerRecords('arena-tycoon-greta','emerald','reference:75a87d72422caa04')[0].battleLabel,
  'Silver Guts Symbol — Battle Arena');
 assert.deepEqual(trainerRecords('brandon','emerald'),[]);
});

test('Sinnoh gives Palmer exactly two original Battle Tower challenges per edition',()=>{
 for(const game of ['diamond','pearl','platinum']){
  const records=trainerRecords('palmer',game);
  assert.equal(records.length,2);
  assert.ok(records.every(row=>row.key==='sinnoh-battle-tower'&&row.t.role==='Tower Tycoon'));
  assert.deepEqual(records.map(row=>row.t.team.map(mon=>mon.name)),[
   ['Milotic','Rhyperior','Dragonite'],['Regigigas','Heatran','Cresselia'],
  ]);
  assert.ok(records.every(row=>row.t.team.every(mon=>mon.level===50&&mon.nature&&mon.effortValues.length&&mon.moves.length===4)));
  assert.match(records[0].t.condition,/21st consecutive Single Battle.*20 BP/);
  assert.match(records[1].t.condition,/49th consecutive Single Battle.*20 BP/);
  assert.equal(records[0].t.team[0].heldItem,game==='platinum'?'Shell Bell':'Salac Berry');
 }
 assert.equal(selectedTrainerRecords('palmer','diamond','reference:b4150585f7fd3ad5')[0].key,'sinnoh-battle-tower');
});

test('Platinum exposes Thorton and Argenta with their actual variable parties and streaks',async()=>{
 for(const [name,facility,streaks] of [['thorton','Battle Factory',[21,49]],['argenta','Battle Hall',[50,170]]]){
  const records=trainerRecords(name,'platinum');
  assert.deepEqual(records.map(row=>row.choiceLabel),['Silver','Gold'].map(rank=>`${rank} Print challenge — ${facility}`));
  for(const [index,row] of records.entries()){
   assert.ok(row.t.condition.startsWith(String(streaks[index])));
   assert.match(row.t.condition,/Published Pokémon sets/);
   assert.ok(row.t.variableParty);
   assert.deepEqual(row.t.team,[]);
  }
  assert.equal(trainerRecords(name,'diamond').length,0);
 }
 const [silver,gold]=trainerRecords('thorton','platinum');
 assert.match(silver.t.condition,/12 IVs.+use the Gold pool.+Open Level/);
 assert.match(gold.t.condition,/31 IVs.+use the Silver pool.+Level 50/);
 const argenta=await browseTrainer('argenta');
 const goldChoice=trainerMenu(argenta,'Choose a battle').options[1];
 const next=await chooseTrainerOption(argenta,'Choose a battle',goldChoice.value);
 assert.match(headline(next),/170th consecutive Single Battle.+500 or higher/);
 assert.equal(trainerMenu(next,'Choose your starter'),undefined);
});

test('Platinum keeps Darach’s two move sets on one team card per Print challenge',async()=>{
 const castle=trainerRecords('darach','platinum');
 assert.deepEqual(castle.map(row=>row.choiceLabel),['Silver','Gold'].map(rank=>`${rank} Print challenge — Battle Castle`));
 assert.ok(castle.every(row=>!row.t.roster&&row.t.team.length===3&&row.t.team.every(mon=>mon.alternateMoves.length===4)));
 assert.deepEqual(castle[0].t.team[0].alternateMoves.map(move=>move.name),['Fire Fang','Thunder Fang','Reversal','Endure']);
 assert.equal(selectedTrainerRecords('darach','platinum','pool:4af271fcee46ebfe')[0].battle,castle[0].battle);
 const payload=await browseTrainer('darach');
 assert.equal(trainerMenu(payload,'Choose a battle').options.length,2);
 const card=JSON.stringify(payload.components);
 assert.match(card,/Alternate moves.+Thunder Fang/);
 assert.match(card,/Castle Valet Darach/);
 const arcade=trainerRecords('dahlia','platinum');
 assert.ok(arcade.every(row=>row.t.team.every(mon=>mon.heldItem===null&&mon.nature)));
});

test('Johto Frontier Brains have two shared Print choices and the postgame access requirement',()=>{
 const brains=[
  ['palmer','Tower Tycoon','Battle Tower',[21,49]],['dahlia','Arcade Star','Battle Arcade',[21,49]],
  ['darach','Castle Valet','Battle Castle',[21,49]],['thorton','Factory Head','Battle Factory',[21,49]],
  ['argenta','Hall Matron','Battle Hall',[50,170]],
 ];
 for(const [name,title,venue,streaks] of brains){
  const bundled=trainerRecords(name,'bundle-hgss');
  assert.deepEqual(bundled.map(record=>record.choiceLabel),['Silver','Gold'].map(rank=>`${rank} Print challenge — ${venue}`));
  assert.equal(trainerBattles(bundled).length,2);
  for(const [index,record] of bundled.entries()){
   assert.deepEqual(record.editions,['heartgold','soulsilver']);
   assert.equal(record.key,'frontier-access');
   assert.equal(record.t.role,title);
   assert.match(record.t.condition,/Hall of Fame.+Frontier Access west of Olivine City/);
   assert.ok(record.t.condition.includes(`${streaks[index]}${streaks[index]===21?'st':'th'} consecutive Single Battle.`));
   assert.ok(record.t.extraSources[0].startsWith('https://www.serebii.net/heartgoldsoulsilver/'));
   assert.match(record.t.portrait,/archives\.bulbagarden\.net\/media\/upload\/.+\.png$/);
  }
 }
 assert.equal(trainerRecords('palmer','heartgold')[0].t.team[0].heldItem,'Shell Bell');
 assert.ok(choices([],'name','thorton').some(choice=>choice.value==='thorton'));
});

test('HeartGold and SoulSilver show Darach’s alternate movesets and the edition-specific rental rules',()=>{
 for(const game of ['heartgold','soulsilver']){
  const [silver,gold]=trainerRecords('darach',game);
  assert.ok([silver,gold].every(record=>record.t.team.length===3&&record.t.team.every(mon=>mon.alternateMoves.length===4)));
  assert.equal(gold.t.team.find(mon=>mon.name==='Empoleon').alternateMoves[0].name,'Hydro Cannon');
  assert.equal(selectedTrainerRecords('darach',game,'pool:112dc68bfb713a19')[0].battle,gold.battle);
  const [silverRental,goldRental]=trainerRecords('thorton',game);
  assert.match(silverRental.t.condition,/first set.+12 IVs/);
  assert.match(goldRental.t.condition,/fourth set.+31 IVs/);
  for(const record of [silverRental,goldRental,...trainerRecords('argenta',game)]){
   assert.ok(record.t.variableParty);
   assert.equal(record.t.team.length,0);
   assert.match(record.t.condition,/\[Published Pokémon sets\]/);
   assert.doesNotMatch(record.t.condition,/Japanese and English versions of Platinum/);
  }
  assert.deepEqual(trainerRecords('caitlin',game),[]);
 }
});

test('Remake Palmer lists both version-dependent Doubles teams under either opponent',()=>{
 for(const game of ['brilliant-diamond','shining-pearl']){
  const palmer=trainerRecords('palmer',game);
  assert.equal(palmer.length,10);
  assert.deepEqual(palmer.slice(0,2).map(row=>row.choiceLabel),['21st Singles Battle — Battle Tower','49th Singles Battle — Battle Tower']);
  const doubles=palmer.filter(row=>row.t.name==='Barry & Palmer');
  assert.equal(doubles.length,5);
  assert.equal(doubles.filter(row=>row.t.condition.includes('versions 1.0.0 through 1.1.0')).length,2);
  assert.equal(doubles.filter(row=>row.t.condition.includes('both documented patch groups')).length,1);
  assert.ok(doubles.every(row=>row.t.team.map(mon=>mon.trainer).join('|')===
   'Pokémon Trainer Barry|Pokémon Trainer Barry|Tower Tycoon Palmer|Tower Tycoon Palmer'));
  assert.deepEqual(trainerRecords('barry',game).filter(row=>row.t.name==='Barry & Palmer'),doubles);
  const original=doubles.find(row=>row.choiceLabel.includes('Team 2 (v1.0.0'));
  assert.equal(original.t.team[0].heldItem,'Expert Belt');
  assert.ok(original.t.team[0].moves.some(move=>move.name==='Megahorn'));
  assert.equal(selectedTrainerRecords('palmer',game,'reference:cd04626f259a8ba6')[0].t.team[0].heldItem,'Choice Scarf');
 }
});

test('Ruby and Sapphire rival lookups combine old aliases and group the playable battles',async()=>{
 const suggest=name=>choices([],'name',name).filter(option=>['brendan','may','wally'].includes(option.value)||/^3 /.test(option.name));
 for(const name of ['brendan','may','wally']){
  assert.deepEqual(suggest('3 '+name),[{name:'Rival '+name[0].toUpperCase()+name.slice(1),value:name}]);
  const rows=trainerRecords('3-'+name,'bundle-rs');
  assert.equal(rows.length,name==='wally'?6:12);
  assert.ok(rows.every(row=>row.editions.join('/')==='ruby/sapphire'&&row.t.team.every(mon=>mon.moves.length)));
  const card=await chooseTrainerOption(await browseTrainer(name),'Choose a game','bundle-rs');
  assert.equal(trainerMenu(card,'Choose a battle').options.length,name==='wally'?6:4);
  assert.equal(trainerMenu(card,'Choose your starter')?.options.length,name==='wally'?undefined:3);
 }
 assert.ok(!choices([],'name','brendan').some(option=>/^rs-protag|^pokemon-trainer/.test(option.value)));
});

test('Barry and Cheren menus show story order and one option per battle',async()=>{
 const barry=await browseTrainer('barry');
 const card=await chooseTrainerOption(barry,'Choose a game','bundle-bdsp');
 const options=trainerMenu(card,'Choose a battle').options;
 assert.deepEqual(options.slice(0,8).map(option=>option.label),[
  'First Battle — Route 203','Rematch — Hearthome City','Rematch — Pastoria City','Rematch — Canalave City',
  'Multi Battle Partner — Spear Pillar','Rematch — Pokémon League','Weekend Rematch — Fight Area',
  'Weekend Rematch — Fight Area (20 Hall of Fame entries)',
 ]);
 const partner=await chooseTrainerOption(card,'Choose a battle',options[4].value);
 assert.equal(trainerMenu(partner,'Choose your starter').options.length,3);
 assert.match(JSON.stringify(partner.components),/Munchlax.*Body Slam/);
 const pastoria=await chooseTrainerOption(card,'Choose a battle',options[2].value);
 assert.equal(trainerMenu(pastoria,'Choose your starter').options.length,3);
 const chimchar=await chooseTrainerOption(pastoria,'Choose your starter','chimchar');
 assert.match(JSON.stringify(chimchar.components),/Roselia • Lv\. 26.*Natural Cure/);
 const finalRematch=await chooseTrainerOption(card,'Choose a battle',options[7].value);
 assert.deepEqual(trainerMenu(finalRematch,'Choose your starter').options.map(option=>option.value).sort(),['chimchar','piplup','turtwig']);
 const platinum=await chooseTrainerOption(barry,'Choose a game','bundle-platinum');
 assert.equal(trainerMenu(platinum,'Choose a battle').options.length,10);
 const gateOption=trainerMenu(platinum,'Choose a battle').options.find(option=>option.label==='Rematch — Route 209');
 const gateBattle=await chooseTrainerOption(platinum,'Choose a battle',gateOption.value);
 assert.match(headline(gateBattle),/Inside the Route 209 gate at Hearthome City/);
 assert.match(JSON.stringify(platinum.components),/Chimchar.*\*\*Moves\*\*\\n• Scratch\\n• Leer/);
 const cheren=await chooseTrainerOption(await browseTrainer('cheren'),'Choose a game','bundle-bw');
 const cherenOptions=trainerMenu(cheren,'Choose a battle').options;
 assert.equal(cherenOptions.length,10);
 assert.equal(cherenOptions[1].label,'Rematch — Striaton City');
 assert.ok(cherenOptions.some(option=>option.label==='Multi Battle Partner — Wellspring Cave'));
 assert.ok(cherenOptions.some(option=>option.label==='Multi Battle Partner — Route 5'));
 const routeThree=cherenOptions.filter(option=>option.label==='Rematch — Route 3');
 assert.equal(routeThree.length,1);
 const routeThreeCard=await chooseTrainerOption(cheren,'Choose a battle',routeThree[0].value);
 const tepig=await chooseTrainerOption(routeThreeCard,'Choose your starter','tepig');
 assert.match(JSON.stringify(tepig.components),/Oshawott.*\*\*Moves\*\*\\n• /);
});

test('Memory Link battles use the linked starter and documented teams in all three modes',async()=>{
 const starters=['Snivy','Tepig','Oshawott'];
 const profiles=[
  {name:'cheren',route:5,monkeys:['Simipour','Simisage','Simisear'],aces:['Emboar','Samurott','Serperior'],
   moves:['Surf','Energy Ball','Flamethrower'],levels:[65,63,67],prizes:[8040,7800,8280]},
  {name:'bianca',route:1,monkeys:['Simisear','Simipour','Simisage'],aces:['Samurott','Serperior','Emboar'],
   moves:['Flamethrower','Surf','Energy Ball'],levels:[63,58,68],prizes:[7800,7200,8400]},
 ];
 for(const game of ['black-2','white-2'])for(const profile of profiles){
  const {name,route,monkeys,aces,moves,levels,prizes}=profile;
  const records=trainerRecords(name,game);
  const link=row=>row.key==='unova-route-'+route;
  assert.equal(records.filter(link).length,3);
  const variants=unovaTrainerModes(records,name).records.filter(link);
  for(const [index,mode] of ['regular','easy','challenge'].entries()){
   const rows=variants.filter(row=>row.mode===mode);
   assert.deepEqual(rows.map(row=>row.t.starter),starters);
   for(const [branch,{t}] of rows.entries()){
    assert.equal(t.role,'Pokémon Trainer');
    assert.ok(t.condition.includes('Starter in the linked Black or White save · '+starters[branch]));
    assert.match(t.condition,/One-time battle.*N and Ghetsis.*Full Restore/);
    assert.equal(t.reward,prizes[index]);
    assert.deepEqual(t.team.map(mon=>mon.level),[...Array(5).fill(levels[index]),levels[index]+2]);
    assert.deepEqual([t.team[1].name,t.team.at(-1).name],[monkeys[branch],aces[branch]]);
    assert.ok(t.team[1].moves.some(move=>move.name===moves[branch]));
   }
  }
 }
 let card=await chooseTrainerOption(await browseTrainer('cheren'),'Choose a game','bundle-b2w2');
 const link=trainerMenu(card,'Choose a battle').options.filter(option=>option.label==='Memory Link Battle — Route 5');
 assert.equal(link.length,1);
 card=await chooseTrainerOption(card,'Choose a battle',link[0].value);
 card=await chooseTrainerOption(card,'Choose your starter','oshawott');
 card=await chooseTrainerOption(card,'Choose a mode','easy');
 assert.match(headline(card),/Pokémon Trainer Cheren.*Easy Mode.*linked Black or White save · Oshawott/is);
 assert.match(JSON.stringify(card.components),/Simisear • Lv\. 63/);
 assert.match(JSON.stringify(card.components),/Serperior • Lv\. 65/);
});

const regularTournamentRows=rows=>rows.filter(row=>!row.battle.includes('-download-'));
test('the eight Sinnoh Gym Leaders have distinct Black 2 and White 2 PWT battles',async()=>{
 const leaders=[['roark','Rock'],['gardenia','Grass'],['fantina','Ghost'],['maylene','Fighting'],
  ['crasher-wake','Water'],['byron','Steel'],['candice','Ice'],['volkner','Electric']];
 for(const [name,type] of leaders){
  const rows=regularTournamentRows(trainerRecords(name,'bundle-b2w2'));
  assert.equal(rows.length,4,name);
  assert.deepEqual(rows.map(row=>row.battle),['sinnoh','world','type','rental'].map(cup=>'facility:pwt-'+name+'-'+cup));
  for(const row of rows){
   assert.deepEqual(row.editions,['black-2','white-2']);
   assert.equal(row.t.role,'Pokémon Trainer');
   assert.equal(row.verified,true);
   assert.equal(row.t.archive,undefined);
  }
  assert.ok(rows.slice(0,3).every(({t})=>t.team.length===6&&
   t.team.every(mon=>mon.level===50&&mon.moves.length===4&&mon.heldItem&&battlePokemonTypes(mon,'black-2').length)));
  assert.ok(rows[2].t.team.every(mon=>battlePokemonTypes(mon,'black-2').includes(type.toLowerCase())));
  assert.deepEqual(rows[3].t.team,[]);
  assert.equal(rows[3].t.rentalParty,true);
  assert.deepEqual(unovaTrainerModes(rows,name).modes,[]);
 }
 const wake=choices([],'name','crasher wake').filter(choice=>choice.value==='crasher-wake');
 assert.equal(wake.length,1);
 const legacy=selectedTrainerRecords('wake','bundle-b2w2','archive:black2_white2_pwt:50');
 assert.equal(legacy[0].battle,'facility:pwt-crasher-wake-world');
 let card=await chooseTrainerOption(await browseTrainer('crasher-wake'),'Choose a game','bundle-b2w2');
 const menu=trainerMenu(card,'Choose a battle');
 assert.deepEqual(menu.options.map(option=>option.label.split(' — ')[0]),
  ['Sinnoh Leaders Tournament','World Leaders Tournament','Type Expert Tournament (Water)','Rental Master Tournament']);
 assert.match(headline(card),/Pokémon Trainer Crasher Wake.*Win the Unova Leaders Tournament/is);
 assert.match(JSON.stringify(card.components),/Lumineon • Lv\. 50.*\*\*Moves\*\*\\n• /);
 assert.equal(trainerMenu(card,'Choose your starter'),undefined);
 assert.equal(trainerMenu(card,'Choose a mode'),undefined);
 card=await chooseTrainerOption(card,'Choose a battle',menu.options[2].value);
 assert.match(headline(card),/Win the Unova, Kanto, Johto, Hoenn, and Sinnoh Leaders Tournaments.*Water tournament/s);
 assert.match(JSON.stringify(card.components),/Ludicolo • Lv\. 50/);
 card=await chooseTrainerOption(card,'Choose a battle',menu.options[3].value);
 assert.match(headline(card),/Win the Driftveil and Rental Tournaments.*shared Lv\. 50 rental pool/s);
 assert.doesNotMatch(JSON.stringify(card.components),/Floatzel|Unrecorded/);
 const fan=trainerRecords('volkner','black-2')[1].t.team.find(mon=>mon.id===10011);
 assert.deepEqual(battlePokemonTypes(fan,'black-2'),['electric','flying']);
});

test('Kanto’s PWT visitors keep their published parties and one lookup per trainer',async()=>{
 const leaders=[
  ['brock','Rock',21],['misty','Water',22],['lt-surge','Electric',23],['erika','Grass',24],
  ['janine','Poison',36],['sabrina','Psychic',25],['blaine','Fire',26],['giovanni','Ground',27],
 ];
 for(const [key,type,id] of leaders){
  const rows=regularTournamentRows(trainerRecords(key,'bundle-b2w2'));
  assert.deepEqual(rows.map(row=>row.battle),['kanto','world','type','rental'].map(cup=>'facility:pwt-'+key+'-'+cup));
  assert.ok(rows.every(row=>row.verified&&row.editions.join(' ')==='black-2 white-2'&&row.key==='driftveil-city'));
  assert.ok(rows.slice(0,3).every(({t})=>t.team.length===6&&t.team.every(mon=>mon.moves.length===4&&mon.level===50&&mon.heldItem)));
  assert.ok(rows[2].t.team.every(mon=>battlePokemonTypes(mon,'black-2').includes(type.toLowerCase())));
  assert.equal(rows[3].t.rentalParty,true);
  assert.deepEqual(rows[3].t.team,[]);
  assert.deepEqual(unovaTrainerModes(rows,key).modes,[]);
  assert.equal(selectedTrainerRecords(key,'bundle-b2w2','archive:black2_white2_pwt:'+id)[0].battle,rows[1].battle);
 }
 const names=trainerRecords('janine','white-2')[0].t.team.map(mon=>mon.name);
 assert.deepEqual(names,['Venomoth','Weezing','Ariados','Crobat','Arbok','Tentacruel']);
 const rotom=trainerRecords('blaine','black-2')[1].t.team.at(-1);
 assert.equal(rotom.name,'Heat Rotom');
 assert.deepEqual(battlePokemonTypes(rotom,'black-2'),['electric','fire']);

 const oldCards=['driftveil-city:1:pok-mon-world-tournament','driftveil-city:2:pok-mon-world-tournament'];
 for(const [i,old] of oldCards.entries()){
  const [row]=selectedTrainerRecords('giovanni','bundle-b2w2',old);
  assert.equal(row.battle,'facility:pwt-giovanni-'+['kanto','world'][i]);
 }
 let card=await chooseTrainerOption(await browseTrainer('giovanni'),'Choose a game','bundle-b2w2');
 const menu=trainerMenu(card,'Choose a battle');
 assert.deepEqual(menu.options.map(option=>option.label.split(' — ')[0]),
  ['Kanto Leaders Tournament','World Leaders Tournament','Type Expert Tournament (Ground)','Rental Master Tournament']);
 assert.match(headline(card),/Pokémon Trainer Giovanni.*Win the Unova Leaders Tournament/is);
 assert.match(JSON.stringify(card.components),/Marowak • Lv\. 50.*ThunderPunch/);
 card=await chooseTrainerOption(card,'Choose a battle',menu.options[2].value);
 assert.match(headline(card),/Ground tournament/);
 assert.deepEqual(trainerMenus(card).map(menu=>menu.placeholder),['Choose a game','Choose a battle']);

 const driftveil=guideFor('driftveil-city').versions.find(version=>version.key==='black-2');
 const locationRows=driftveil.areas.flatMap(area=>area.trainers).filter(t=>t.name==='Giovanni');
 assert.deepEqual(locationRows.map(t=>t.menuLabel),menu.options.slice(0,3).map(option=>'Giovanni · '+option.label.split(' — ')[0]));
 assert.deepEqual(locationRows.map(t=>t.team),trainerRecords('giovanni','black-2').slice(0,3).map(({t})=>t.team));
});

test('Johto’s PWT visitors preserve their published leads, rosters, and location',async()=>{
 const leaders=[
  ['falkner','flying','Pidgeot'],['bugsy','bug','Scizor'],['whitney','normal','Miltank'],['morty','ghost','Gengar'],
  ['chuck','fighting','Poliwrath'],['jasmine','steel','Steelix'],['pryce','ice','Mamoswine'],['clair','dragon','Kingdra'],
 ];
 for(const [index,[key,type,lead]] of leaders.entries()){
  const rows=regularTournamentRows(trainerRecords(key,'bundle-b2w2'));
  assert.deepEqual(rows.map(row=>row.battle),['johto','world','type','rental'].map(cup=>'facility:pwt-'+key+'-'+cup));
  for(const row of rows){
   assert.deepEqual(row.editions,['black-2','white-2']);
   assert.equal(row.key,'driftveil-city');
   assert.equal(row.verified,true);
  }
  assert.ok(rows.slice(0,3).every(({t})=>t.team.length===6&&t.team[0].name===lead&&
   t.condition.includes('Leads with '+lead+'.')&&t.team.every(mon=>mon.level===50&&mon.moves.length===4&&mon.heldItem)));
  assert.ok(rows[2].t.team.every(mon=>battlePokemonTypes(mon,'black-2').includes(type)));
  assert.deepEqual(rows[3].t.team,[]);
  assert.equal(rows[3].t.rentalParty,true);
  assert.doesNotMatch(rows[3].t.condition,/Leads with/);
  assert.deepEqual(unovaTrainerModes(rows,key).modes,[]);
  assert.equal(selectedTrainerRecords(key,'bundle-b2w2','archive:black2_white2_pwt:'+(28+index))[0].battle,rows[1].battle);
 }
 const chuck=trainerRecords('chuck','white-2');
 assert.deepEqual(chuck[0].t.team.map(mon=>mon.name),['Poliwrath','Machamp','Hitmontop','Hitmonchan','Hitmonlee','Primeape']);
 assert.equal(chuck[1].t.team.at(-1).name,'Conkeldurr');

 let card=await chooseTrainerOption(await browseTrainer('clair'),'Choose a game','bundle-b2w2');
 const menu=trainerMenu(card,'Choose a battle');
 assert.deepEqual(menu.options.map(option=>option.label.split(' — ')[0]),
  ['Johto Leaders Tournament','World Leaders Tournament','Type Expert Tournament (Dragon)','Rental Master Tournament']);
 assert.match(headline(card),/Pokémon Trainer Clair.*Win the Unova Leaders Tournament.*Leads with Kingdra/is);
 assert.match(JSON.stringify(card.components),/Kingdra • Lv\. 50.*Hydro Pump.*Dragonite • Lv\. 50/);
 card=await chooseTrainerOption(card,'Choose a battle',menu.options[1].value);
 assert.match(JSON.stringify(card.components),/Kingdra • Lv\. 50.*Waterfall.*Dragonite • Lv\. 50/);
 assert.deepEqual(trainerMenus(card).map(menu=>menu.placeholder),['Choose a game','Choose a battle']);
 const zone=guideFor('driftveil-city').versions.find(version=>version.key==='black-2');
 const clair=zone.areas.flatMap(area=>area.trainers).filter(t=>t.name==='Clair');
 assert.equal(clair.length,3);
 assert.ok(clair.every(row=>row.team[0].name==='Kingdra'));
});

test('Hoenn’s PWT visitors have their own published rosters and tournament choices',()=>{
 const leaders=[
  ['roxanne','rock','Probopass'],['brawly','fighting','Hariyama'],['wattson','electric','Manectric'],
  ['flannery','fire','Torkoal'],['norman','normal','Slaking'],['winona','flying','Altaria'],
  ['tate','psychic','Solrock'],['liza','psychic','Lunatone'],['juan','water','Kingdra'],
 ];
 for(const [index,[key,type,lead]] of leaders.entries()){
  const rows=regularTournamentRows(trainerRecords(key,'bundle-b2w2'));
  assert.deepEqual(rows.map(row=>row.battle),['hoenn','world','type','rental'].map(cup=>'facility:pwt-'+key+'-'+cup));
  assert.ok(rows.every(row=>row.verified&&row.editions.join(' ')==='black-2 white-2'&&row.key==='driftveil-city'));
  assert.ok(rows.slice(0,3).every(({t})=>t.team.length===6&&t.team[0].name===lead&&
   t.team.every(mon=>mon.moves.length===4&&mon.level===50&&mon.heldItem)));
  assert.ok(rows[2].t.team.every(mon=>battlePokemonTypes(mon,'black-2').includes(type)));
  assert.deepEqual(rows[3].t.team,[]);
  assert.equal(rows[3].t.rentalParty,true);
  assert.deepEqual(unovaTrainerModes(rows,key).modes,[]);
  assert.equal(selectedTrainerRecords(key,'bundle-b2w2','archive:black2_white2_pwt:'+(37+index))[0].battle,rows[1].battle);
 }
 const wash=trainerRecords('wattson','black-2')[1].t.team.find(mon=>mon.name==='Wash Rotom');
 assert.equal(wash.id,10009);
 assert.deepEqual(battlePokemonTypes(wash,'black-2'),['electric','water']);
});

test('Tate, Liza, their Mossdeep team, and the Sinnoh Pokéfan keep the right lookups',async()=>{
 assert.deepEqual(choices([],'name','Tate'),[
  {name:'Gym Leader Tate',value:'tate'},
  {name:'Gym Leader Tate & Liza',value:'tate-and-liza'},
  {name:'Pokéfan♂ Tate',value:'tate-other-trainers'},
 ]);
 assert.deepEqual(choices([],'name','Pokéfan♂ Tate'),[{name:'Pokéfan♂ Tate',value:'tate-other-trainers'}]);
 assert.deepEqual(choices([],'name','Leaders Liza & Tate'),[{name:'Gym Leader Tate & Liza',value:'tate-and-liza'}]);
 for(const [name,lead,suffix] of [['tate','Solrock',''],['liza','Lunatone','_2']]){
  const card=await browseTrainer(name);
  assert.deepEqual(trainerMenu(card,'Choose a game').options.map(option=>option.value),['bundle-b2w2']);
  assert.deepEqual(trainerMenu(card,'Choose a battle').options.map(option=>option.label.split(' — ')[0]),
   ['Hoenn Leaders Tournament','World Leaders Tournament','Type Expert Tournament (Psychic)','Rental Master Tournament']);
  assert.ok(headline(card).includes('Leads with '+lead));
  const rows=trainerRecords(name,'white-2');
  assert.equal(rows[0].t.source,'https://bulbapedia.bulbagarden.net/wiki/Tate_and_Liza#Hoenn_Leaders_Tournament'+suffix);
  assert.equal(rows[2].t.source,'https://bulbapedia.bulbagarden.net/wiki/Tate_and_Liza#Type_Expert/World_Leaders_Tournament'+suffix);
 }

 const pokefan=await browseTrainer('tate-other-trainers');
 assert.deepEqual(trainerMenu(pokefan,'Choose a game').options.map(option=>option.value),['bundle-dp','bundle-bdsp']);
 const [section]=pokefan.components[0].components;
 const heading=section.components?.[0]??section;
 assert.match(heading.content,/rdname=tate-other-trainers/);
 heading.content=heading.content.replace('rdname=tate-other-trainers','rdname=tate');
 const migrated=await chooseTrainerOption(pokefan,'Choose a game','bundle-bdsp');
 assert.match(headline(migrated),/Poké Fan Tate/);

 const pair=await browseTrainer('Leaders Liza & Tate');
 assert.deepEqual(trainerMenu(pair,'Choose a game').options.map(option=>option.value),['bundle-rs','bundle-emerald','bundle-oras']);
 const [row]=trainerRecords('tate-and-liza','bundle-oras');
 assert.equal(trainerRecords('Leaders Liza & Tate','bundle-oras').length,1);
 assert.equal(row.t.encounterLocation,'Mossdeep Gym');
 assert.match(row.t.condition,/Mind Badge and TM04 Calm Mind/);
 assert.equal(selectedTrainerRecords('Leaders Liza & Tate','bundle-oras','reference:c5e3f3c97584c5fd')[0].battle,row.battle);
 assert.equal(trainerRecords('tate-and-liza','bundle-emerald').length,5);
});

test('the Unova PWT leader cards distinguish eligible tournaments and source disagreements',async()=>{
 const leaders=[
  ['cheren','normal',1],['cilan','grass',12],['chili','fire',10],['cress','water',11],['lenora','normal',13],
  ['roxie','poison',2],['burgh','bug',3],['elesa','electric',4],['clay','ground',5],['skyla','flying',6],
  ['brycen','ice',14],['drayden','dragon',7],['marlon','water',8],
 ];
 for(const [name,type,legacy] of leaders){
  const records=trainerRecords(name,'bundle-b2w2');
  const cards=records.filter(row=>row.battle.startsWith('facility:pwt-'));
  const cups=legacy<=8?['unova','world','type','mix-master','rental']:['unova','world','type','rental'];
  assert.deepEqual(cards.map(row=>row.battle),cups.map(cup=>'facility:pwt-'+name+'-'+cup));
  assert.ok(cards.every(row=>row.verified&&row.editions.join(' ')==='black-2 white-2'&&row.key==='driftveil-city'));
  assert.ok(cards.slice(0,-1).every(({t})=>t.team.length===6&&
   t.team.every(mon=>mon.level===50&&mon.heldItem&&mon.moves.length+(mon.disputedMoves?1:0)===4)));
  assert.ok(cards[2].t.team.every(mon=>battlePokemonTypes(mon,'black-2').includes(type)));
  assert.match(cards[0].t.condition,/Defeat the Elite Four and Champion/);
  assert.equal(cards.at(-1).t.rentalParty,true);
  assert.deepEqual(cards.at(-1).t.team,[]);
  assert.equal(selectedTrainerRecords(name,'bundle-b2w2','archive:black2_white2_pwt:'+legacy)[0].battle,cards[1].battle);
  if(legacy>8)continue;
  assert.deepEqual(cards[3].t.team,cards[1].t.team);
  assert.match(cards[3].t.condition,/Win the Mix Tournament.*Roster before the swap/);
  assert.doesNotMatch(cards[3].t.condition,/Leads with/);
 }
 const known=(trainer,cup,species)=>trainerRecords(trainer,'black-2').find(row=>row.battle==='facility:pwt-'+trainer+'-'+cup)
  .t.team.find(mon=>mon.name===species).moves.map(move=>move.name);
 assert.ok(known('cilan','unova','Jumpluff').includes('Giga Drain'));
 assert.ok(known('clay','mix-master','Krookodile').includes('Rock Slide'));
 assert.ok(known('lenora','unova','Clefable').includes('ThunderPunch'));
 const [lenora]=selectedTrainerRecords('lenora','bundle-b2w2','facility:pwt-lenora-world');
 const sawsbuck=lenora.t.team.find(mon=>mon.name==='Sawsbuck');
 assert.deepEqual(sawsbuck.moves.map(move=>move.name),['Wild Charge','Horn Leech','Megahorn']);
 assert.deepEqual(sawsbuck.disputedMoves,['Jump Kick','Return']);
 assert.match(lenora.t.condition,/Sawsbuck.*Jump Kick or Return/);
 const card=await browseTrainer('lenora','bundle-b2w2',{trainerBattle:2});
 assert.match(headline(card),/Published guides disagree.*Jump Kick or Return/);
 assert.doesNotMatch(JSON.stringify(card.components),/• (Jump Kick|Return)/);
 const cheren=trainerRecords('cheren','bundle-b2w2');
 assert.ok(cheren.some(row=>row.choiceLabel==='Driftveil Tournament — Pokémon World Tournament'));
 assert.ok(cheren.some(row=>row.choiceLabel==='Mix Tournament — Pokémon World Tournament'));
 assert.equal(selectedTrainerRecords('cheren','bundle-b2w2','driftveil-city:9:pok-mon-world-tournament')[0].battle,'facility:pwt-cheren-unova');
 assert.equal(selectedTrainerRecords('cheren','bundle-b2w2','driftveil-city:10:pok-mon-world-tournament')[0].battle,'facility:pwt-cheren-world');
 assert.ok(unovaTrainerModes(cheren,'cheren').records.filter(row=>row.battle.startsWith('facility:pwt-')).every(row=>row.mode==='all'));
});

test('the seven PWT Champions retain their published rosters, old links, and opening notes',async()=>{
 const champions=[['red',54],['blue',15],['lance',16,'Dragonite'],['steven',17,'Metagross'],
  ['wallace',18,'Milotic'],['cynthia',19,'Garchomp'],['alder',20,'Volcarona']];
 for(const [key,archive,lead] of champions){
  const records=trainerRecords(key,'bundle-b2w2');
  const pwt=regularTournamentRows(records).filter(row=>row.battle.includes('pwt'));
  assert.equal(pwt.length,1,key);
  const [row]=pwt;
  assert.equal(row.battle,'facility:pwt-'+key+'-champions');
  assert.equal(row.t.role,'Pokémon Trainer');
  assert.equal(row.key,'driftveil-city');
  assert.deepEqual(row.editions,['black-2','white-2']);
  assert.equal(row.verified,true);
  assert.match(row.t.condition,/Win the World Leaders Tournament ten times.*right-hand attendant.*3 Pokémon in Singles.*6 in Triples/);
  assert.equal(row.t.team.length,6);
  assert.ok(row.t.team.every(mon=>mon.level===50&&mon.moves.length===4&&mon.heldItem&&battlePokemonTypes(mon,'black-2').length));
  if(lead){
   assert.equal(row.t.team[0].name,lead);
   assert.ok(row.t.condition.includes('Leads with '+lead+'.'));
  }
  assert.equal(selectedTrainerRecords(key,'bundle-b2w2','archive:black2_white2_pwt:'+archive)[0].battle,row.battle);
  assert.equal(choices([],'name','Pokémon Trainer '+key)[0].value,key);
 }
 const red=await chooseTrainerOption(await browseTrainer('red'),'Choose a game','bundle-b2w2');
 assert.match(headline(red),/Pokémon Trainer Red.*Champions Tournament.*opening Pokémon varies/is);
 assert.doesNotMatch(headline(red),/Leads with Venusaur/);
 assert.equal(trainerMenu(red,'Choose a battle'),undefined);
 const blue=await chooseTrainerOption(await browseTrainer('blue'),'Choose a game','bundle-b2w2');
 assert.match(headline(blue),/Pokémon Trainer Blue.*Aerodactyl.*randomized order/is);
 assert.equal(trainerMenu(blue,'Choose a mode'),undefined);
 const driftveil=guideFor('driftveil-city').versions.find(version=>version.key==='white-2');
 const venue=driftveil.areas.flatMap(area=>area.trainers).filter(row=>row.menuLabel?.endsWith(' · Champions Tournament'));
 assert.deepEqual(venue.map(row=>row.name.toLowerCase()),champions.map(([key])=>key));
});

test('the nine downloadable PWT tournaments resolve all documented parties in both sequels',()=>{
 const expected={japan:[3,6],gathered:[4,4],lance:[4,3],rotation:[2,4],legendary:[4,3],
  junior:[5,6],senior:[4,6],masters:[5,6],league:[4,3]};
 for(const game of ['black-2','white-2']){
  const driftveil=guideFor('driftveil-city').versions.find(version=>version.key===game);
  const downloaded=driftveil.areas.flatMap(area=>area.trainers)
   .filter(row=>row.facilityBattle&&row.condition.includes('Official downloads ended'));
  assert.equal(downloaded.length,35);
  assert.equal(new Set(downloaded.map(row=>row.trainerKey)).size,33);
  const rows=[...new Set(downloaded.map(row=>row.trainerKey))].flatMap(key=>trainerRecords(key,game))
   .filter(row=>row.battle.includes('-download-'));
  assert.equal(rows.length,35);
  for(const [cup,[opponents,size]] of Object.entries(expected)){
   const battles=rows.filter(row=>row.battle.includes('-download-'+cup));
   assert.equal(battles.length,opponents,cup);
   assert.ok(battles.every(row=>row.verified&&row.key==='driftveil-city'&&row.t.team.length===size));
   for(const {t} of battles){
    assert.ok(t.extraSources.includes('https://www.serebii.net/black2white2/pwtdownload.shtml'));
    assert.match(t.condition,/Download Tournament attendant.*Official downloads ended/);
    assert.ok(t.team.every(mon=>mon.level===50&&mon.ability&&mon.heldItem&&mon.moves.length===4&&battlePokemonTypes(mon,game).length));
   }
  }
  assert.deepEqual(rows.filter(row=>row.t.condition.includes('always the finalist')).map(row=>row.t.name),['Misty','Lance']);
  assert.equal(rows.find(row=>row.t.name==='En').t.team.at(-1).name,'Dragonite');
  assert.equal(rows.find(row=>row.t.name==='Madoka').t.team.at(-1).name,'Tyranitar');
  assert.ok(trainerRecords('cameron',game).every(row=>row.t.role==='Depot Agent'));
  assert.equal(trainerRecords('pokemon-trainer-cameron',game)[0].t.team.find(mon=>mon.id===448).moves[3].name,'Copycat');
  assert.equal(trainerRecords('world-champion-ray',game)[0].t.team.find(mon=>mon.id===445).heldItem,'Haban Berry');
 }
 assert.equal(trainerRecords('world-finalist-brendan','bundle-rs').length,0);
 assert.ok(trainerRecords('brendan','bundle-rs').every(row=>row.t.role==='Rival'));
 assert.ok(choices([],'name','brendan').some(choice=>choice.value==='world-finalist-brendan'&&choice.name==='World Finalist Brendan'));
 assert.ok(choices([],'name','cameron').some(choice=>choice.value==='pokemon-trainer-cameron'));
});

test('the downloaded tournament release corrections share a lookup and keep separate battle choices',async()=>{
 const [original,corrected]=trainerRecords('world-finalist-brendan','bundle-b2w2');
 assert.deepEqual([original,corrected].map(row=>row.t.team[0].name),['Politoed','Garchomp']);
 assert.ok([original,corrected].every(row=>row.editions.join(' ')==='black-2 white-2'));
 const initial=await browseTrainer('world-finalist-abel');
 const menu=trainerMenu(initial,'Choose a battle');
 assert.deepEqual(menu.options.map(option=>option.label.split(' — ')[0]),
  ['2012: Masters Division Challenge (original)','2012 Masters Division Challenge (corrected)']);
 assert.deepEqual(trainerMenus(initial).map(option=>option.placeholder),['Choose a game','Choose a battle']);
 const metagross=payload=>payload.components[0].components.flatMap(row=>row.components??[])
  .find(row=>row.content?.startsWith('**Metagross •')).content;
 assert.match(metagross(initial),/\*\*Moves\*\*\n• Meteor Mash\n• Earthquake\n• Ice Beam\n• Bullet Punch/);
 const updated=await chooseTrainerOption(initial,'Choose a battle',menu.options[1].value);
 assert.match(headline(updated),/World Finalist Abel.*Masters Division Challenge \(corrected\)/s);
 assert.match(metagross(updated),/\*\*Moves\*\*\n• Meteor Mash\n• Earthquake\n• Ice Punch\n• Bullet Punch/);
 assert.doesNotMatch(metagross(updated),/Ice Beam/);
});

test('all published rival parties resolve with their complete moves in each documented edition',()=>{
 const versions=new Map();
 for(const source of sourcedRivalBattles)for(const game of source.games){
  const name=source.name.toLowerCase(),key=name+'|'+game;
  if(!versions.has(key))versions.set(key,{name,game,count:0});
  versions.get(key).count++;
 }
 for(const {name,game,count} of versions.values()){
  const rows=trainerRecords(name,game).filter(row=>row.t.name.toLowerCase()===name&&!row.t.roster&&!row.battle.startsWith('facility:'));
  assert.equal(rows.length,count,name+' in '+game);
  assert.ok(rows.every(row=>row.t.sourcedRival&&row.t.source.startsWith('https://bulbapedia.bulbagarden.net/')&&
   row.t.team.every(mon=>mon.moves.length&&mon.moves.every(move=>move.name))),name+' in '+game);
 }
});

test('Silver uses only the documented Johto encounters with one choice per battle',async()=>{
 let card=await browseTrainer('rival-silver');
 const menus=()=>trainerMenus(card).map(menu=>menu.placeholder);
 assert.deepEqual(menus(),['Choose a game','Choose a battle','Choose your starter']);
 assert.equal(trainerMenu(card,'Choose a battle').options.length,7);
 card=await chooseTrainerOption(card,'Choose a game','bundle-hgss');
 const battles=trainerMenu(card,'Choose a battle').options;
 assert.deepEqual(battles.map(option=>option.label),[
  'First Battle — Cherrygrove City','Rival Battle — Azalea Town, west exit','Rival Battle — Burned Tower',
  'Rival Battle — Goldenrod Tunnel, B2F','Rival Battle — Victory Road','Postgame Rematch — Mt. Moon',
  'Multi Battle Partner — Dragon’s Den','League Rematch — Indigo Plateau',
 ]);
 card=await chooseTrainerOption(card,'Choose a battle',battles.at(-1).value);
 card=await chooseTrainerOption(card,'Choose your starter','totodile');
 assert.match(headline(card),/Mondays and Wednesdays/);
 assert.match(JSON.stringify(card.components),/Meganium • Lv\. 60.*\*\*Moves\*\*\\n• /);
 assert.deepEqual(menus(),['Choose a game','Choose a battle','Choose your starter']);
});

test('version-dependent teams can be filtered by edition',async()=>{
 const card=await browseTrainer('trace');
 const menus=trainerMenus(card);
 assert.deepEqual(menus.map(menu=>menu.placeholder),['Choose a game','Choose an edition','Choose a battle']);
 const first=trainerMenu(card,'Choose a battle').options.slice(0,2);
 assert.match(first[0].label,/Laboratory.*Pikachu/);
 assert.match(first[1].label,/Laboratory.*Eevee/);
 const other=await chooseTrainerOption(card,'Choose an edition','lets-go-eevee');
 assert.match(JSON.stringify(other.components),/Pikachu • Lv\. 6/);
 assert.equal(trainerMenu(other,'Choose an edition').options.find(option=>option.default).value,'lets-go-eevee');
 assert.equal(trainerMenu(other,'Choose your starter'),undefined);
});

test('N keeps the selected season while mode and edition change',async()=>{
 let card=await chooseTrainerOption(await browseTrainer('n'),'Choose a game','bundle-b2w2');
 assert.deepEqual(trainerMenu(card,'Choose a mode').options.map(option=>option.value),['regular','challenge','easy']);
 assert.equal(trainerMenu(card,'Choose a season'),undefined);
 const rematch=trainerMenu(card,'Choose a battle').options.find(option=>option.label.startsWith('Seasonal Rematch'));
 card=await chooseTrainerOption(card,'Choose a battle',rematch.value);
 assert.deepEqual(trainerMenu(card,'Choose a season').options.map(option=>option.label),['Spring','Summer','Autumn','Winter']);
 card=await chooseTrainerOption(card,'Choose a season','winter');
 card=await chooseTrainerOption(card,'Choose a mode','challenge');
 assert.match(JSON.stringify(card.components),/Abomasnow • Lv\. 82/);
 card=await chooseTrainerOption(card,'Choose an edition','white-2');
 assert.match(headline(card),/White 2.*Challenge Mode • Winter/is);
 assert.match(headline(card),/Ferris wheel.*Friday/);
 card=await chooseTrainerOption(card,'Choose a mode','easy');
 assert.match(JSON.stringify(card.components),/Abomasnow • Lv\. 72/);
 const first=trainerMenu(card,'Choose a battle').options.find(option=>option.label.startsWith('Postgame Battle'));
 const initial=await chooseTrainerOption(card,'Choose a battle',first.value);
 assert.match(JSON.stringify(initial.components),/Reshiram • Lv\. 65/);
 assert.equal(trainerMenu(initial,'Choose a season'),undefined);
});

test('mode selectors show published regular, easy and challenge parties and rewards',async()=>{
 let roxie=await browseTrainer('roxie',null);
 assert.match(JSON.stringify(roxie.components),/Whirlipede • Lv\. 18/);
 roxie=await chooseTrainerOption(roxie,'Choose a mode','challenge');
 assert.match(headline(roxie),/Gym Battle.*₽2,280/);
 assert.match(JSON.stringify(roxie.components),/Grimer • Lv\. 17/);
 roxie=await chooseTrainerOption(roxie,'Choose a mode','easy');
 assert.match(headline(roxie),/Gym Battle.*₽2,040/);
 assert.match(JSON.stringify(roxie.components),/Whirlipede • Lv\. 17/);
 assert.doesNotMatch(JSON.stringify(roxie.components),/Grimer •/);
 let terrell=await chooseTrainerOption(await browseTrainer('youngster-terrell'),'Choose a game','bundle-b2w2');
 terrell=await chooseTrainerOption(terrell,'Choose a mode','easy');
 assert.match(JSON.stringify(terrell.components),/Patrat • Lv\. 3/);
 assert.match(headline(terrell),/₽48/);
 terrell=await chooseTrainerOption(terrell,'Choose a mode','challenge');
 assert.match(JSON.stringify(terrell.components),/Patrat • Lv\. 5/);
 assert.match(headline(terrell),/₽80/);
});

test('weekday selection updates the documented Pokémon Center location',async()=>{
 let card=await chooseTrainerOption(await browseTrainer('reporter-kinsey'),'Choose a game','bundle-platinum');
 assert.match(headline(card),/Jubilife City Pokémon Center/);
 card=await chooseTrainerOption(card,'Choose a day','saturday');
 assert.match(headline(card),/Fight Area Pokémon Center.*\*\*First Battle\*\*/s);
 assert.match(headline(card),/key=fight-area/);
 assert.match(JSON.stringify(card.components),/Drifloon • Lv\. 22/);
 const raised=await chooseTrainerOption(card,'Choose a battle','2');
 assert.match(headline(raised),/Fight Area Pokémon Center/);
 assert.match(JSON.stringify(raised.components),/Drifloon • Lv\. 33/);
 assert.equal(trainerMenu(raised,'Choose a mode'),undefined);
});

test('Platinum Pokémon Center cards start at the first playable party and show each story milestone',()=>{
 for(const [key,levels] of [
  ['guitarist-arturo',[23,35,47,53,59]],
  ['poke-kid-ariel',[19,31,43,49,55]],
  ['reporter-kinsey',[22,33,45,51,57]],
  ['cameraman-tevin',[22,34,45,51,57]],
  ['idol-grace',[21,32,43,48,53]],
  ['clown-lee',[23,33,44,50,56]],
  ['interviewers-roxy-oli',[23,35,47,53,59]],
 ]){
  const rows=trainerRecords(key,'platinum');
  assert.deepEqual(rows.map(row=>Math.max(...row.t.team.map(mon=>mon.level))),levels,key);
  assert.match(rows[0].t.condition,/After receiving the Vs\. Seeker and Dowsing Machine on Route 207/);
  assert.match(rows[1].battleLabel,/after Celestic Town/);
  assert.match(rows[2].battleLabel,/after Spear Pillar/);
  assert.match(rows[3].battleLabel,/after the Hall of Fame/);
  assert.match(rows[4].battleLabel,/after catching Heatran/);
  assert.ok(rows.every(row=>row.t.team.every(mon=>mon.moves.length)));
 }
 assert.equal(trainerRecords('interviewers-roxy-oli','platinum')[0].t.dayLocations.Thursday,'Veilstone City');
 assert.equal(trainerRecords('idol-grace','platinum')[0].t.dayLocations.Wednesday,undefined);
 assert.equal(trainerRecords('guitarist-arturo','diamond')[0].t.team[0].level,16);
});

test('Sinnoh route lookups keep same-name facility and Iron Island trainers separate',()=>{
 for(const game of ['diamond','pearl','platinum']){
  assert.deepEqual(trainerRecords('youngster-tyler',game).map(row=>row.key),['sinnoh-route-204']);
  assert.deepEqual(trainerRecords('battle-girl-tyler',game).map(row=>row.key),['iron-island']);
  assert.equal(trainerRecords('poke-kid-meghan',game).length,1);
  assert.ok(trainerRecords('poke-kid-meghan',game)[0].t.reward>0);
 }
 assert.equal(trainerRecords('skier-madison','diamond').length,3);
 assert.ok(trainerRecords('madison','diamond').every(row=>row.t.role==='Hiker'));
 assert.equal(trainerRecords('swimmer-vincent','platinum').length,1);
 assert.ok(trainerRecords('vincent','platinum').every(row=>row.t.role==='Ninja Boy'));
 assert.equal(trainerRecords('worker-mason','platinum').length,1);
 assert.ok(trainerRecords('mason','platinum').every(row=>row.t.role==='Black Belt'));
});

test('Sinnoh Victory Road shows each edition’s parties with verified floors and access requirements',()=>{
 for(const game of ['diamond','pearl','platinum','brilliant-diamond','shining-pearl']){
  const battles=sourcedSinnohVictoryRoadBattles.filter(battle=>battle.games.includes(game));
  assert.equal(battles.length,28);
  for(const battle of battles){
   const rows=trainerRecords(battle.trainerKey,game).filter(row=>row.key==='victory-road');
   assert.equal(rows.length,1,battle.trainerKey);
   const [row]=rows;
   assert.equal(row.t.encounterLocation,battle.area);
   assert.ok(row.verified&&row.t.team.every(mon=>mon.moves.length));
  }
  assert.equal(trainerRecords('ace-trainer-omar',game)[0].t.encounterLocation,'Victory Road, 2F');
  assert.equal(trainerRecords('dragon-tamer-ondrej',game)[0].t.encounterLocation,'Victory Road, B1F');
  assert.deepEqual(trainerRecords('dragon-tamer-andre',game),trainerRecords('dragon-tamer-ondrej',game));
  const pair=trainerRecords('double-team-pat-jo',game)[0];
  assert.match(pair.choiceLabel,/Double Battle — Victory Road, B1F/);
  assert.deepEqual(pair.t.team.map(mon=>mon.name),game==='platinum'?['Lumineon','Rapidash']:['Gyarados','Medicham']);
  const autumn=trainerRecords('bird-keeper-autumn',game)[0];
  assert.equal(autumn.t.encounterLocation,'Victory Road, 1F (back)');
  assert.match(autumn.t.condition,/Hall of Fame.*National Pokédex/);
  assert.deepEqual(autumn.t.team.map(mon=>mon.name),game==='platinum'?['Murkrow','Xatu']:['Murkrow','Honchkrow']);
  const arthur=trainerRecords('ace-trainer-arthur',game)[0];
  assert.match(arthur.t.condition,/Requires Surf.*Clarice/);
  assert.ok(arthur.t.team.some(mon=>mon.name==='Gastrodon (West Sea)'&&mon.id===423));
 }
});

test('Sinnoh Gym cards separate the puzzle rooms, initial teams and retail rematches',()=>{
 for(const game of ['diamond','pearl','platinum','brilliant-diamond','shining-pearl']){
  const [catherine]=trainerRecords('ace-trainer-catherine',game);
  assert.equal(trainerRecords('ace-trainer-catherine',game).length,1);
  assert.equal(catherine.t.encounterLocation,game==='platinum'?'Hearthome Gym, third room':'Hearthome Gym, 5F');
  assert.deepEqual(catherine.t.team.map(mon=>mon.name),game==='platinum'?['Haunter','Misdreavus']:['Misdreavus','Drifblim']);
  assert.ok(catherine.t.team.every(mon=>mon.moves.length));
  assert.equal(trainerRecords('beauty-lindsay',game).length,game==='platinum'?0:1);
 }
 for(const game of ['brilliant-diamond','shining-pearl']){
  for(const [name,lead,levels] of [
   ['gardenia','Jumpluff',[66,70,69,68,68,72]],
   ['fantina','Drifblim',[68,65,70,70,72,72]],
  ]){
   const rows=trainerRecords(name,game);
   assert.deepEqual(rows.slice(0,2).map(row=>row.t.team.length),[3,6]);
   assert.equal(rows[1].t.team[0].name,lead);
   assert.deepEqual(rows[1].t.team.map(mon=>mon.level),levels);
   assert.equal(rows[1].t.reward,8928);
   assert.match(rows[1].t.condition,/once per day.*Hall of Fame.*National Pokédex/);
   assert.ok(rows.slice(2).some(row=>row.key==='battle-tower'));
  }
 }
});

test('Sinnoh retail lookups exclude demo rosters and group both Iron Island opponents',()=>{
 for(const game of ['diamond','pearl','platinum','brilliant-diamond','shining-pearl']){
  for(const name of ['youngster-roland','lass-carrie','youngster-norman'])assert.equal(trainerRecords(name,game).length,0);
  const grunts=trainerRecords('team-galactic-grunt',game);
  const floaroma=grunts.filter(row=>row.key==='floaroma-meadow');
  assert.deepEqual(floaroma.map(row=>row.choiceLabel),['First Battle — Floaroma Meadow','Second Battle — Floaroma Meadow']);
  const iron=grunts.filter(row=>row.key==='iron-island');
  assert.equal(iron.length,1);
  assert.equal(iron[0].t.encounterLocation,'Iron Island, B2F 2');
  assert.deepEqual(iron[0].t.team.map(mon=>mon.trainer),[
   ...Array(3).fill('First Galactic Grunt'),...Array(3).fill('Second Galactic Grunt'),
  ]);
  assert.equal(iron[0].t.reward,game==='platinum'?2720:['diamond','pearl'].includes(game)?2640:3168);
 }
});

test('published profiles replace duplicate aliases and exclude opposing-version boss fights',async()=>{
 assert.deepEqual(trainerRecords('rival-gary','red'),trainerRecords('blue','red'));
 assert.equal(trainerRecords('blue','red').length,24);
 assert.equal(trainerRecords('blue','yellow').length,16);
 assert.ok(trainerRecords('blue','yellow').every(row=>!row.t.starter));
 assert.deepEqual(trainerRecords('dianthe','x'),trainerRecords('diantha','x'));
 assert.equal(trainerRecords('diantha','x').length,6);
 assert.deepEqual(trainerRecords('archie','ruby'),[]);
 assert.deepEqual(trainerRecords('maxie','sapphire'),[]);
 assert.equal(trainerRecords('archie','sapphire').length,2);
 assert.equal(trainerRecords('maxie','ruby').length,2);
 const tateAndLiza=await browseTrainer('Tate & Liza');
 assert.match(headline(tateAndLiza),/Tate & Liza/);
 assert.equal(trainerMenu(tateAndLiza,'Choose your starter'),undefined);
});

test('location references retain recorded moves and missing moves get an explicit label',()=>{
 const falkner=trainerRecords('falkner','gold').find(row=>row.reference&&row.key==='violet-city');
 assert.deepEqual(falkner.t.team[0].moves.map(move=>move.name),['Tackle','Mud-Slap']);
 const lise=trainerRecords('lise','x').find(row=>row.key==='santalune-forest');
 assert.deepEqual(lise.t.team[0].moves.map(move=>move.name),['Poison Sting','String Shot']);
 const unrecorded={...lise,t:{...lise.t,team:lise.t.team.map(mon=>({...mon,moves:[]}))}};
 const result=renderTrainerRecords([unrecorded],'x',origin,1);
 assert.match(result.embeds[1].description,/\*\*Moves:\*\* Unrecorded/);
});

test('the trainer card filters by game, then battle, then the player’s starter',async()=>{
 let card=await browseTrainer('may');
 assert.deepEqual(trainerMenu(card,'Choose a game').options.map(o=>o.value),['bundle-rs','bundle-emerald','bundle-oras']);
 card=await chooseTrainerOption(card,'Choose a game','bundle-emerald');
 const battle=trainerMenu(card,'Choose a battle').options.find(option=>option.label==='Rematch — Route 110');
 card=await chooseTrainerOption(card,'Choose a battle',battle.value);
 assert.deepEqual(trainerMenu(card,'Choose your starter').options.map(o=>o.value),['treecko','torchic','mudkip']);
 card=await chooseTrainerOption(card,'Choose your starter','torchic');
 assert.match(headline(card),/Hoenn Route 110[\s\S]+Player chose Torchic/);
 assert.match(JSON.stringify(card.components[0].components),/Marshtomp/);
 assert.doesNotMatch(JSON.stringify(card.components[0].components),/Combusken/);
 assert.equal(trainerMenu(card,'Choose a battle').options.find(o=>o.default).value,battle.value);
 assert.equal(trainerMenu(card,'Choose your starter').options.find(o=>o.default).value,'torchic');
 card=await chooseTrainerOption(card,'Choose a game','bundle-oras');
 assert.match(headline(card),/Hoenn Route 103/);
 const route103=trainerMenu(card,'Choose a battle').options.filter(o=>o.label.includes('Route 103'));
 assert.deepEqual(route103.map(o=>o.label),['First Battle — Route 103','Rematch (after the credits) — Route 103']);
 assert.ok(route103.every(o=>!o.label.includes('starter')));
});

test('battle headers use the selected role and autocomplete keeps the usual title',async()=>{
 let blue=await browseTrainer('rival-blue');
 assert.match(headline(blue),/^## \[Rival Blue\]/);
 assert.ok(trainerMenu(blue,'Choose your starter'));
 blue=await chooseTrainerOption(blue,'Choose a game','bundle-hgss');
 assert.match(headline(blue),/^## \[Gym Leader Blue\]/);
 assert.equal(trainerMenu(blue,'Choose your starter'),undefined);
 const battle=trainerMenu(blue,'Choose a battle').options.find(o=>o.label.includes('Fighting Dojo'));
 blue=await chooseTrainerOption(blue,'Choose a battle',battle.value);
 assert.match(headline(blue),/Pokégear call window.*Sunday night/);
 assert.equal(trainerMenu(blue,'Choose your starter'),undefined);
 const steven=await chooseTrainerOption(await browseTrainer('champion-steven'),'Choose a game','bundle-emerald');
 assert.match(headline(steven),/^## \[Pokémon Trainer Steven\]/);
 const koga=await chooseTrainerOption(await browseTrainer('koga'),'Choose a game','bundle-hgss');
 assert.match(headline(koga),/^## \[Elite Four Koga\]/);
 let larry=await browseTrainer('larry');
 assert.deepEqual(trainerMenu(larry,'Choose a game').options.map(o=>o.value),['bundle-sv']);
 assert.match(headline(larry),/^## \[Gym Leader Larry\]/);
 const eliteFour=trainerMenu(larry,'Choose a battle').options.find(o=>o.label.includes('Elite Four'));
 larry=await chooseTrainerOption(larry,'Choose a battle',eliteFour.value);
 assert.match(headline(larry),/^## \[Elite Four Larry\]/);
 assert.equal(trainerMenu(larry,'Choose your starter'),undefined);
 const facilityTrace=choices([],'name','trace').find(option=>option.value==='trace-other-trainers');
 const trace=await browseTrainer(facilityTrace.value);
 assert.deepEqual(trainerMenu(trace,'Choose a game').options.map(o=>o.value),['bundle-dp','bundle-bdsp']);
});

test('large battle lists navigate inside the single battle dropdown',async()=>{
 const first=await chooseTrainerOption(await browseTrainer('ingo'),'Choose a game','bundle-pla');
 const range=trainerMenu(first,'Choose a battle').options.find(option=>option.label==='More battles');
 const last=await chooseTrainerOption(first,'Choose a battle',range.value);
 const battles=trainerMenu(last,'Choose a battle').options;
 assert.equal(battles.find(option=>option.default).value,range.value);
 assert.ok(battles.some(option=>option.label==='Earlier battles'));
 assert.ok(battles.every(option=>option.label.length<=100&&!/^Page \d/.test(option.label)));
 assert.deepEqual(trainerMenus(last).map(menu=>menu.placeholder),['Choose a game','Choose a battle']);
});

test('FRLG Blue exposes nine distinct fights in order, each with all three starter teams',async()=>{
 const locations=['pallet-town','kanto-route-22','cerulean-city','ss-anne','pokemon-tower','silph-co','kanto-route-22','indigo-plateau','indigo-plateau'];
 const starters={Bulbasaur:['Charmander','Charmeleon','Charizard'],Charmander:['Squirtle','Wartortle','Blastoise'],Squirtle:['Bulbasaur','Ivysaur','Venusaur']};
 for(const game of ['firered','leafgreen','bundle-frlg']){
  const records=trainerRecords('blue',game);
  assert.equal(records.length,27,game);
  assert.ok(records.every(row=>row.t.name==='Blue'&&row.reference));
  for(const [starter,[first,middle,last]] of Object.entries(starters)){
   const route=records.filter(row=>row.t.starter===starter);
   assert.deepEqual(route.map(row=>row.key),locations);
   assert.deepEqual(route.map(row=>row.t.team.at(-1).name),[first,first,first,middle,middle,last,last,last,last]);
   assert.deepEqual(route.map(row=>row.t.reward),[80,144,288,720,900,1440,1908,6300,7500]);
   assert.ok(route.every(row=>row.t.source.startsWith('https://bulbapedia.bulbagarden.net/wiki/Blue_(game)/FireRed_and_LeafGreen#')));
   assert.match(route[0].t.condition,/whether you win or lose/);
   assert.match(route[1].t.condition,/Oak’s Parcel.*until you battle Blue in Cerulean City/);
   assert.match(route[2].t.condition,/before Nugget Bridge.*Fame Checker/);
   assert.equal(route[2].t.team.find(mon=>mon.name==='Rattata').ability,'Guts');
   assert.match(route[4].t.condition,/2F.*Lavender Town/);
  }
 }
 let card=await chooseTrainerOption(await browseTrainer('blue'),'Choose a game','bundle-frlg');
 const options=trainerMenu(card,'Choose a battle').options;
 assert.deepEqual(options.map(o=>o.label),[
  'First Battle — Professor Oak’s Laboratory','Optional Early Battle — Kanto Route 22','North Exit Battle — Cerulean City',
  'Rival Battle — S.S. Anne, 2F','Rival Battle — Pokémon Tower, 2F','Rival Battle — Silph Co., 7F',
  'Mandatory Battle (after the Earth Badge) — Kanto Route 22','Champion Battle — Indigo Plateau',
  'Champion Rematch (after completing Celio’s Network Machine on the Sevii Islands) — Indigo Plateau',
 ]);
 card=await chooseTrainerOption(card,'Choose a battle',options[1].value);
 assert.match(headline(card),/^## \[Pokémon Trainer Blue\]/);
 assert.match(headline(card),/Optional Early Battle[\s\S]+West of Viridian City[\s\S]+Boulder Badge/);
 card=await chooseTrainerOption(card,'Choose your starter','squirtle');
 assert.match(JSON.stringify(card.components[0].components),/Bulbasaur • Lv. 9/);
 card=await chooseTrainerOption(card,'Choose a battle',options[6].value);
 assert.match(headline(card),/Mandatory Battle \(after the Earth Badge\)/);
 assert.equal(trainerMenu(card,'Choose your starter').options.find(o=>o.default).value,'squirtle');
 assert.match(JSON.stringify(card.components[0].components),/Venusaur • Lv. 53/);
 for(const battle of options.slice(7)){
  card=await chooseTrainerOption(card,'Choose a battle',battle.value);
  assert.match(headline(card),/^## \[Champion Blue\]/);
  assert.equal(trainerMenu(card,'Choose your starter').options.find(o=>o.default).value,'squirtle');
 }
});

test('BDSP Cynthia opens at the League and retains both rematches and all three Tower teams',async()=>{
 const bundles=['brilliant-diamond','shining-pearl','bundle-bdsp'];
 const levels=[66,78,88,50,50,50];
 for(const game of bundles){
  const rows=trainerRecords('cynthia',game);
  assert.deepEqual(rows.map(row=>Math.max(...row.t.team.map(mon=>mon.level))),levels);
  assert.ok(rows.every(row=>row.t.team.every(mon=>mon.moves.length)));
 }
 let card=await chooseTrainerOption(await browseTrainer('cynthia'),'Choose a game','bundle-bdsp');
 const options=trainerMenu(card,'Choose a battle').options;
 assert.deepEqual(options.map(row=>row.label),[
  'Champion Battle — Pokémon League','First Rematch — Pokémon League','Second Rematch — Pokémon League',
  'Rank 9 Singles — Battle Tower · Team 1','Rank 9 Singles — Battle Tower · Team 2','Rank 9 Singles — Battle Tower · Team 3',
 ]);
 assert.equal(options[0].default,true);
 assert.match(headline(card),/^## \[Champion Cynthia\][\s\S]+• Pokémon League\n\*\*Champion Battle\*\*/);
 const headings=[/Champion Battle/,/After entering the Hall of Fame/,/catching Heatran at Stark Mountain/,
  /Possible team 1/,/Possible team 2/,/Possible team 3/];
 for(const [i,battle] of options.entries()){
  card=await chooseTrainerOption(card,'Choose a battle',battle.value);
  assert.match(headline(card),headings[i]);
  assert.match(JSON.stringify(card.components),new RegExp('Garchomp • Lv\\. '+levels[i]));
  assert.deepEqual(trainerMenus(card).map(menu=>menu.placeholder),['Choose a game','Choose a battle']);
 }
 assert.deepEqual(choices([],'name','lucaian'),[{name:'Elite Four Lucian',value:'lucian'}]);
 for(const trainer of ['aaron','bertha','flint','lucian']){
  const result=await chooseTrainerOption(await browseTrainer(trainer),'Choose a game','bundle-bdsp');
  assert.deepEqual(trainerMenu(result,'Choose a battle').options.slice(0,3).map(row=>row.label),[
   'First Battle — Pokémon League','First Rematch — Pokémon League','Second Rematch — Pokémon League',
  ]);
 }
});

test('XY Shauna shows two battles and the player starter controls each lineup',async()=>{
 const first=await browseTrainer('shauna');
 assert.deepEqual(trainerMenu(first,'Choose a game').options.map(row=>row.value),['bundle-xy']);
 const battles=trainerMenu(first,'Choose a battle').options;
 assert.deepEqual(battles.map(row=>row.label),['First Battle — Aquacorde Town','Rematch — Route 19']);
 for(const [key,party,move] of [['chespin',['Froakie','Greninja'],'Water Shuriken'],
  ['fennekin',['Chespin','Chesnaught'],'Spiky Shield'],['froakie',['Fennekin','Delphox'],'Mystical Fire']]){
  for(const [i,battle] of battles.entries()){
   let card=await chooseTrainerOption(first,'Choose a battle',battle.value);
   assert.deepEqual(trainerMenus(card).map(menu=>menu.placeholder),['Choose a game','Choose a battle','Choose your starter']);
   card=await chooseTrainerOption(card,'Choose your starter',key);
   assert.match(headline(card),new RegExp('Player chose '+key,'i'));
   const rendered=JSON.stringify(card.components);
   assert.match(rendered,new RegExp(party[i]+' • Lv\\. '+(i===0?5:51)));
   assert.match(rendered,/\*\*Moves\*\*\\n• /);
   if(i===1)assert.ok(rendered.includes(move),key);
  }
 }
});

test('Giovanni has one autocomplete entry and includes the HGSS Celebi event',async()=>{
 for(const query of ['giov','boss-giovanni','rocket-boss-giovanni','Team Rocket Boss Giovanni']){
  assert.deepEqual(choices([],'name',query),[{name:'Team Rocket Boss Giovanni',value:'giovanni'}]);
 }
 const card=await browseTrainer('giovanni');
 assert.deepEqual(trainerMenu(card,'Choose a game').options.map(row=>row.value),[
  'bundle-rby','bundle-rbg-jp','bundle-frlg','bundle-hgss','bundle-b2w2','bundle-usum','bundle-lgpe','bundle-stadium',
 ]);
 const rby=trainerMenu(card,'Choose a battle').options;
 assert.equal(rby.length,6);
 assert.ok(rby[0].label.endsWith(' · Red / Blue'));
 const hgss=await chooseTrainerOption(card,'Choose a game','bundle-hgss');
 assert.match(headline(hgss),/^## \[Team Rocket Boss Giovanni\][\s\S]+• Tohjo Falls\n\*\*Celebi Event Battle\*\*[\s\S]+shrine in Ilex Forest/);
 assert.deepEqual(trainerMenus(hgss).map(menu=>menu.placeholder),['Choose a game']);
 for(const game of ['heartgold','soulsilver']){
  const rows=trainerRecords('rocket-boss-giovanni',game);
  assert.equal(rows.length,1);
  assert.deepEqual(rows[0].t.team.map(mon=>[mon.name,mon.level]),[
   ['Nidoking',42],['Honchkrow',43],['Nidoqueen',46],['Kangaskhan',40],
  ]);
  assert.ok(rows[0].t.team.every(mon=>mon.moves.length===4));
 }
 const frlg=await chooseTrainerOption(card,'Choose a game','bundle-frlg');
 const gym=trainerMenu(frlg,'Choose a battle').options.at(-1);
 assert.match(headline(await chooseTrainerOption(frlg,'Choose a battle',gym.value)),/^## \[Gym Leader Giovanni\]/);
 const lgpe=await chooseTrainerOption(card,'Choose a game','bundle-lgpe');
 assert.equal(trainerMenu(lgpe,'Choose a battle').options.length,3);
 const usum=await chooseTrainerOption(card,'Choose a game','bundle-usum');
 for(const [edition,stone] of [['Ultra Sun','X'],['Ultra Moon','Y']]){
  const option=trainerMenu(usum,'Choose a battle').options.find(row=>row.label.startsWith('Episode RR')&&row.label.endsWith(edition));
  const chosen=await chooseTrainerOption(usum,'Choose a battle',option.value);
  assert.match(headline(chosen),/^## \[Team Rainbow Rocket Boss Giovanni\]/);
  assert.match(JSON.stringify(chosen.components),new RegExp('Mewtwonite '+stone));
  assert.equal(trainerMenu(chosen,'Choose your starter'),undefined);
 }
});

test('Team Rocket executives show the original Johto fights and remake fights in story order',async()=>{
 const expected={
  archer:[['Goldenrod Radio Tower, 5F'],['Goldenrod Radio Tower, Observation Deck']],
  ariana:[['Team Rocket HQ, B2F','Goldenrod Radio Tower, 5F'],['Team Rocket HQ, B2F','Goldenrod Radio Tower, 5F']],
  petrel:[['Team Rocket HQ, B3F','Goldenrod Radio Tower, 5F'],['Team Rocket HQ, B3F','Goldenrod Radio Tower, 5F']],
  proton:[['Slowpoke Well, B1F','Goldenrod Radio Tower, 4F'],['Slowpoke Well, B1F','Goldenrod Radio Tower, 4F']],
 };
 for(const [name,[original,remake]] of Object.entries(expected)){
  const suggestion=choices([],'name',name)[0];
  assert.equal(suggestion.value,name);
  assert.equal(suggestion.name,'Team Rocket Executive '+name[0].toUpperCase()+name.slice(1));
  for(const [games,locations] of [[['gold','silver','crystal','bundle-gsc'],original],[['heartgold','soulsilver','bundle-hgss'],remake]]){
   for(const game of games){
    const records=trainerRecords('executive-'+name,game);
    assert.deepEqual(records.map(row=>row.t.encounterLocation),locations);
    assert.ok(records.every(row=>row.t.team.every(mon=>mon.moves.length)&&row.t.portrait&&row.verified));
   }
  }
  const originalCard=await browseTrainer(name);
  assert.match(headline(originalCard),name==='proton'?/^## \[Team Rocket Grunt\]/:/^## \[Team Rocket Executive\]/);
  assert.match(headline(originalCard),/The original game leaves this opponent unnamed/);
  const remakeCard=await chooseTrainerOption(originalCard,'Choose a game','bundle-hgss');
  assert.match(headline(remakeCard),new RegExp('^## \\[Team Rocket Executive '+name+'\\]','i'));
  assert.deepEqual(trainerMenus(remakeCard).map(menu=>menu.placeholder),remake.length===1?['Choose a game']:['Choose a game','Choose a battle']);
 }
 const proton=trainerRecords('proton','bundle-gsc');
 assert.deepEqual(proton.map(row=>row.t.team.map(mon=>[mon.name,mon.level])),[[['Koffing',14]],[['Golbat',36]]]);
 for(const row of trainerRecords('petrel','bundle-gsc')){
  assert.match(row.t.condition,/office|Radio Director/);
 }
 assert.equal(trainerRecords('executivem','crystal').length,0);
 assert.equal(trainerRecords('executivef','silver').length,0);
 assert.equal(trainerRecords('rocket-executive','gold').length,0);
 const gymAriana=await browseTrainer('ariana-other-trainers');
 assert.ok(!trainerMenu(gymAriana,'Choose a game').options.some(option=>option.value==='bundle-hgss'));
});

test('Rocket Warehouse admins and Archer’s three Kanto fights have accurate roles and teams',async()=>{
 const warehouse=await browseTrainer('team-rocket-admin');
 assert.deepEqual(trainerMenu(warehouse,'Choose a game').options.map(x=>x.value),['bundle-frlg']);
 const battles=trainerMenu(warehouse,'Choose a battle').options;
 assert.deepEqual(battles.map(x=>x.label),['First Admin Battle — Rocket Warehouse','Second Admin Battle — Rocket Warehouse']);
 assert.match(headline(warehouse),/unnamed female Admin may be Ariana/);
 assert.match(headline(await chooseTrainerOption(warehouse,'Choose a battle',battles[1].value)),/unnamed male Admin may be Archer/);
 const johto=await browseTrainer('executive-archer');
 const lgpe=await chooseTrainerOption(johto,'Choose a game','bundle-lgpe');
 const archer=trainerMenu(lgpe,'Choose a battle').options;
 assert.deepEqual(archer.map(x=>x.label),[
  'First Battle — Team Rocket Hideout, B4F','Multi Battle — Silph Co., 5F','Postgame Rematch — Team Rocket Hideout, B4F',
 ]);
 assert.match(headline(lgpe),/^## \[Team Rocket Admin Archer\]/);
 const silph=await chooseTrainerOption(lgpe,'Choose a battle',archer[1].value);
 assert.match(headline(silph),/Trace partners with the player/);
 assert.match(JSON.stringify(silph.components),/Muk • Lv\. 34.*\*\*Trainer:\*\* Team Rocket Grunt.*\*\*Moves\*\*\\n• /);
 const final=await chooseTrainerOption(lgpe,'Choose a battle',archer[2].value);
 assert.match(headline(final),/^## \[Pokémon Trainer Archer\][\s\S]+After becoming Champion/);
 assert.ok(!trainerMenu(final,'Choose your starter'));
 const ariana=await chooseTrainerOption(await browseTrainer('ariana'),'Choose a game','bundle-hgss');
 assert.match(headline(ariana),/Lance partners with the player/);
 assert.match(JSON.stringify(ariana.components),/Drowzee • Lv\. 18.*\*\*Trainer:\*\* Team Rocket Grunt/);
 for(const battle of sourcedRocketBattles)for(const game of battle.games){
  const records=trainerRecords(battle.trainerKey,game);
  assert.equal(records.filter(r=>r.t.order===battle.order&&r.key===battle.location).length,1);
 }
});

test('Archie and Maxie have one lookup each, with their teams and titles for every applicable edition',async()=>{
 const editions=['ruby','sapphire','emerald','omega-ruby','alpha-sapphire','ultra-sun','ultra-moon'];
 const expectations=[
  ['archie','Aqua',[0,2,1,0,3,1,1],'Kyogre','Sharpedonite'],
  ['maxie','Magma',[2,0,3,3,0,1,1],'Groudon','Cameruptite'],
 ];
 for(const [key,faction,counts,legendary,stone] of expectations){
  const shortTitle='Team '+faction+' '+key[0].toUpperCase()+key.slice(1);
  const bossTitle=shortTitle.replace(faction+' ',faction+' Boss ');
  for(const query of [key,shortTitle,bossTitle]){
   assert.deepEqual(choices([],'name',query),[{name:bossTitle,value:key}]);
   for(const [i,game] of editions.entries())assert.equal(trainerRecords(query,game).length,counts[i],game+' '+query);
  }
  const result=await browseTrainer(shortTitle);
  assert.deepEqual(trainerMenu(result,'Choose a game').options.map(row=>row.value),
   ['bundle-rs','bundle-emerald','bundle-oras','bundle-usum']);
  const remake=await chooseTrainerOption(result,'Choose a game','bundle-oras');
  const remakeBattles=trainerMenu(remake,'Choose a battle').options;
  assert.deepEqual(remakeBattles.map(row=>row.label),[
   'First Battle — Mt. Chimney','Second Battle — Seafloor Cavern','Multi Battle Partner — Battle Maison',
  ]);
  const second=await chooseTrainerOption(remake,'Choose a battle',remakeBattles[1].value);
  assert.match(JSON.stringify(second.components),new RegExp(stone));
  const rainbow=await chooseTrainerOption(result,'Choose a game','bundle-usum');
  assert.ok(headline(rainbow).startsWith('## ['+shortTitle+']'));
  assert.equal(trainerMenu(rainbow,'Choose a battle'),undefined);
  assert.equal(trainerMenu(rainbow,'Choose your starter'),undefined);
  assert.match(JSON.stringify(rainbow.components),new RegExp(legendary+' • Lv\\. 66'));
  const records=trainerRecords(key,'bundle-usum');
  assert.deepEqual(records[0].editions,['ultra-sun','ultra-moon']);
  assert.match(renderTrainerRecords(records,'bundle-usum',origin,1).embeds[0].thumbnail.url,/bulbagarden/);
 }
});

test('Emerald Pokémon Ranger Jackson uses the Route 119 rematch teams under one lookup',()=>{
 const matches=choices([],'name','jackson').filter(row=>/ranger/i.test(row.name));
 assert.deepEqual(matches,[{name:'Pokémon Ranger Jackson',value:'pokemon-ranger-jackson'}]);
 const records=trainerRecords(matches[0].value,'emerald');
 assert.deepEqual(records.map(row=>row.t.team.map(mon=>mon.level)),[[27],[31],[34],[37],[39,39]]);
 assert.ok(records.every(row=>row.verified&&row.t.encounterLocation==='Hoenn Route 119'&&row.t.team.every(mon=>mon.moves.length)));
});

test('Kanto groups Jessie and James and keeps unrelated trainers named James searchable',async()=>{
 assert.deepEqual(choices([],'name','jessie'),[{name:'Jessie & James',value:'jessie-james'}]);
 assert.ok(choices([],'name','james').some(row=>row.name==='Bug Catcher James'));
 assert.ok(trainerRecords('jessie','bundle-rby').every(row=>row.editions.join(',')==='yellow'));
 const locations=['Mt. Moon, B2F','Team Rocket Hideout, B4F','Pokémon Tower, 7F','Silph Co., 11F','Route 17'];
 for(const game of ['lets-go-pikachu','lets-go-eevee']){
  const rows=trainerRecords('team-rocket-james',game);
  assert.deepEqual(rows.map(row=>row.t.encounterLocation),locations);
  assert.ok(rows.every(row=>row.t.team.length===2&&row.t.team[0].trainer==='Jessie'&&row.t.team[1].trainer==='James'));
 }
 const initial=await browseTrainer('jessie','bundle-lgpe');
 const options=trainerMenu(initial,'Choose a battle').options;
 assert.equal(options.length,5);
 const rematch=await chooseTrainerOption(initial,'Choose a battle',options[4].value);
 assert.match(headline(rematch),/Route 17[\s\S]+Enter the Hall of Fame/);
 assert.match(JSON.stringify(rematch.components),/Weezing • Lv\. 52.*\*\*Trainer:\*\* James/);
 assert.equal(trainerMenu(rematch,'Choose your starter'),undefined);
});

test('Kanto Gym venues and variant requirements follow the published battles',()=>{
 assert.equal(trainerRecords('camper-liam','firered')[0].t.encounterLocation,'Pewter Gym');
 assert.deepEqual(trainerRecords('cooltrainer-mary','firered').map(row=>row.t.encounterLocation),['Celadon Gym']);
 assert.equal(trainerRecords('gentleman-tucker','lets-go-eevee')[0].t.encounterLocation,'Vermilion Gym');
 assert.deepEqual(trainerRecords('blue','bundle-lgpe').map(row=>[row.t.role,row.t.encounterLocation]),[
  ['Pokémon Trainer','Silph Co., 1F'],['Gym Leader','Viridian Gym'],
 ]);
 const mina=trainerRecords('mina','bundle-lgpe');
 assert.equal(mina[1].t.team[2].name,'Ninetales (Alolan)');
 assert.ok(mina[0].t.team[1].moves.some(move=>move.name==='Reflect'));
 const yellow=trainerRecords('blue','yellow').slice(-3);
 assert.deepEqual(yellow.map(row=>row.t.team.at(-1).name),['Vaporeon','Jolteon','Flareon']);
 assert.match(yellow[0].t.condition,/Lose to Blue at Professor Oak’s Laboratory/);
 assert.match(yellow[1].t.condition,/Win at both/);
 assert.match(yellow[2].t.condition,/lose or skip the optional Route 22 battle/);
});

test('Let’s Go field battles show the published moves, floors, and Lift Key stages',()=>{
 for(const game of ['lets-go-pikachu','lets-go-eevee']){
  const grunts=trainerRecords('team-rocket-grunt',game).filter(row=>row.key==='rocket-hideout');
  assert.equal(grunts.length,9);
  assert.deepEqual(grunts.filter(row=>row.t.team[0].name==='Golbat').map(row=>row.t.encounterLocation),[
   'Team Rocket Hideout, B1F','Team Rocket Hideout, B3F',
  ]);
  const shortcut=grunts.find(row=>row.t.team[0].name==='Zubat');
  const cases=[
   [trainerRecords('poké maniac mark',game)[0],'Kanto Route 10',[
    ['Rhyhorn',['Rock Throw','Drill Run','Take Down','Megahorn']],['Lickitung',['Bind','Slam','Screech','Thrash']],
   ]],
   [trainerRecords('swimmer-jack',game)[0],'Kanto Route 21',[
    ['Tentacool',['Surf','Barrier','Poison Jab','Screech']],['Golduck',['Disable','Psybeam','Screech','Surf']],
    ['Tentacruel',['Bubble Beam','Wrap','Surf','Barrier']],
   ]],
   [shortcut,'Team Rocket Hideout, B1F',[
    ['Zubat',['Confuse Ray','Haze','Leech Life','Toxic']],['Gastly',['Sucker Punch','Toxic','Shadow Ball','Dark Pulse']],
   ]],
  ];
  for(const [row,location,team] of cases){
   assert.equal(row.t.encounterLocation,location);
   assert.deepEqual(row.t.team.map(mon=>[mon.name,mon.moves.map(move=>move.name)]),team);
  }
  assert.match(shortcut.t.condition,/Use the Lift Key.*open the shortcut/);
  assert.match(grunts.at(-1).choiceLabel,/Lift Key Guard.*B4F/);
  assert.equal(grunts.at(-1).t.team[0].name,'Grimer');
  const [giovanni]=trainerRecords('giovanni',game);
  assert.match(giovanni.choiceLabel,/First Battle.*B4F/);
  assert.match(giovanni.t.condition,/After defeating Archer/);
  assert.deepEqual(choices([{name:'game',value:game}],'name','prita'),[{name:'Beauty Prita',value:'beauty-prita'}]);
 }
 const grouped=trainerBattles(trainerRecords('team-rocket-grunt','bundle-lgpe')).filter(x=>x.records[0].key==='rocket-hideout');
 assert.equal(grouped.length,9);
 assert.ok(grouped.every(x=>x.records.length===1&&x.records[0].editions.length===2));
 assert.equal(new Set(grouped.map(x=>x.label)).size,9);
 const place=guideMessage({key:'rocket-hideout',name:'Team Rocket Hideout',data:{}},'lets-go-pikachu',origin);
 const gruntLabels=place.pageLabels.filter(label=>label.startsWith('Team Rocket Grunt'));
 assert.equal(new Set(gruntLabels).size,9);
 assert.ok(place.pageLabels.some(label=>label.startsWith('Adam · Team Rocket Hideout, B1F')));
 assert.ok(place.pageLabels.some(label=>label.startsWith('Shawn · Team Rocket Hideout, B4F')));
});

test('FireRed and LeafGreen keep the published indoor battles, floors, and triggers',()=>{
 for(const game of ['firered','leafgreen']){
  for(const [trainer,area] of [
   ['channeler-hope','Pokémon Tower, 3F'],['channeler-tammy','Pokémon Tower, 5F'],
   ['channeler-angelica','Pokémon Tower, 6F'],['burglar-arnie','Pokémon Mansion, 2F'],
   ['scientist-ted','Pokémon Mansion, 1F'],['scientist-ivan','Pokémon Mansion, B1F'],
  ]){
   const [battle,...duplicates]=trainerRecords(trainer,game);
   assert.equal(duplicates.length,0,trainer);
   assert.equal(battle.t.encounterLocation,area);
  }
  const tower=trainerRecords('team-rocket-grunt',game).filter(row=>row.key==='pokemon-tower');
  assert.deepEqual(tower.map(row=>row.choiceLabel??row.battleLabel),[
   'First Grunt Battle — Pokémon Tower, 7F','Second Grunt Battle — Pokémon Tower, 7F','Third Grunt Battle — Pokémon Tower, 7F',
  ]);
  assert.ok(tower.every(row=>row.t.condition.includes('Silph Scope')));
  const raticate=tower[2].t.team.find(mon=>mon.name==='Raticate');
  assert.deepEqual(raticate.moves.map(move=>move.name),['Tail Whip','Quick Attack','Hyper Fang','Scary Face']);
  const hideout=trainerRecords('team-rocket-grunt',game).filter(row=>row.key==='rocket-hideout');
  assert.equal(hideout.length,11);
  assert.equal(hideout.find(row=>row.t.encounterLocation==='Rocket Hideout, B2F').t.team.length,5);
  const keyGuard=hideout.find(row=>(row.choiceLabel??row.battleLabel).startsWith('Lift Key Guard'));
  assert.equal(keyGuard.t.encounterLocation,'Rocket Hideout, B4F');
  assert.match(keyGuard.t.condition,/get the Lift Key/);
  const ted=trainerRecords('scientist-ted',game)[0];
  assert.match(ted.t.condition,/left opening.*3F/);
  const giovanni=trainerRecords('giovanni',game)[0];
  assert.equal(giovanni.t.encounterLocation,'Rocket Hideout, B4F');
  assert.match(giovanni.t.condition,/drops the Silph Scope/);
 }
});

test('Silph Co. keeps unique FireRed and LeafGreen battles on their published floors',()=>{
 for(const game of ['firered','leafgreen']){
  const battles=name=>trainerRecords(name,game).filter(row=>row.key==='silph-co');
  const grunts=battles('team-rocket-grunt');
  assert.equal(grunts.length,19);
  assert.equal(new Set(grunts.map(row=>row.choiceLabel??row.battleLabel)).size,19);
  assert.ok(grunts.every(row=>/available until you defeat Giovanni/.test(row.t.condition)));
  assert.deepEqual(grunts.filter(row=>(row.choiceLabel??row.battleLabel).startsWith('Rocket Brother'))
   .map(row=>row.t.encounterLocation).sort(),['Silph Co., 6F','Silph Co., 7F','Silph Co., 8F','Silph Co., 9F']);
  const aRaticate=grunts.find(row=>row.t.encounterLocation==='Silph Co., 3F').t.team[0];
  assert.deepEqual(aRaticate.moves.map(move=>move.name),['Tail Whip','Quick Attack','Hyper Fang','Scary Face']);
  const mixedTeam=grunts.find(row=>row.t.encounterLocation==='Silph Co., 8F'&&row.t.team[0].name==='Raticate').t.team;
  assert.deepEqual(mixedTeam.map(mon=>mon.name),['Raticate','Golbat','Arbok','Koffing']);
  assert.equal(mixedTeam[1].ability,'Inner Focus');
  const [connor]=battles('scientist-connor');
  assert.equal(connor.t.encounterLocation,'Silph Co., 2F');
  assert.match(connor.t.condition,/Card Key or a warp panel.*Speak to Connor/);
  assert.equal(battles('juggler-dalton').length,1);
  assert.equal(battles('juggler-dalton')[0].t.encounterLocation,'Silph Co., 5F');
  const blue=battles('blue');
  assert.deepEqual(blue.map(row=>row.t.starter).sort(),['Bulbasaur','Charmander','Squirtle']);
  assert.ok(blue.every(row=>row.t.encounterLocation==='Silph Co., 7F'&&/central room on 3F/.test(row.t.condition)));
  const [giovanni,...duplicates]=battles('giovanni');
  assert.equal(duplicates.length,0);
  assert.equal(giovanni.choiceLabel??giovanni.battleLabel,'Second Battle — Silph Co., 11F');
  assert.match(giovanni.t.condition,/Card Key.*Master Ball/);
 }
});

test('FireRed and LeafGreen Victory Road shows one sourced fight per published trainer',()=>{
 const floors={
  '1F':['cooltrainer-naomi','cooltrainer-rolando'],
  '2F':['black-belt-daisuke','juggler-nelson','tamer-vincent','juggler-gregory','pokemaniac-dawson'],
  '3F':['cooltrainer-george','cooltrainer-alexa','cooltrainer-colby','cooltrainer-caroline','cool-couple-ray-tyra'],
 };
 for(const game of ['firered','leafgreen']){
  const battle=name=>trainerRecords(name,game).filter(row=>row.key==='victory-road');
  for(const [floor,trainers] of Object.entries(floors))for(const trainer of trainers){
   const [row,...duplicates]=battle(trainer);
   assert.equal(duplicates.length,0,trainer);
   assert.equal(row.t.encounterLocation,'Victory Road, '+floor);
   assert.match(row.t.condition,/eight Kanto Badges.*Strength/);
   assert.ok(row.t.team.every(mon=>mon.moves.length===4&&mon.ability));
  }
  const daisuke=battle('black-belt-daisuke')[0].t;
  assert.equal(daisuke.reward,1032);
  assert.deepEqual(daisuke.team.map(mon=>[mon.name,mon.ability,mon.heldItem]),[
   ['Machoke','Guts','Black Belt'],['Machop','Guts','Black Belt'],['Machoke','Guts','Black Belt'],
  ]);
  const dawson=battle('pokemaniac-dawson')[0].t;
  assert.equal(dawson.name,'PokéManiac Dawson');
  assert.match(dawson.condition,/ladder.*3F.*separate part of 2F/);
  const pair=battle('cool-couple-ray-tyra')[0];
  assert.equal(pair.battleLabel,'Double Battle — Victory Road, 3F');
  assert.deepEqual(pair.t.team.map(mon=>mon.name),['Nidoqueen','Nidoking']);
 }
 const bundled=trainerRecords('black-belt-daisuke','bundle-frlg').filter(row=>row.key==='victory-road');
 assert.equal(bundled.length,1);
 assert.deepEqual(bundled[0].editions,['firered','leafgreen']);
});

test('FireRed and LeafGreen S.S. Anne shows the published floors and departure restrictions',()=>{
 const floors={
  Deck:['sailor-trevor','sailor-edmond'],
  B1F:['fisherman-barny','sailor-phillip','sailor-huey','sailor-dylan','sailor-duncan','sailor-leonard'],
  '1F':['gentleman-thomas','gentleman-arthur','lass-ann','youngster-tyler'],
  '2F':['fisherman-dale','gentleman-brooks','lass-dawn','gentleman-lamar'],
 };
 for(const game of ['firered','leafgreen']){
  const aboard=name=>trainerRecords(name,game).filter(row=>row.key==='ss-anne');
  for(const [floor,trainers] of Object.entries(floors))for(const name of trainers){
   const [record,...copies]=aboard(name);
   assert.equal(copies.length,0,name);
   assert.equal(record.t.encounterLocation,'S.S. Anne, '+floor);
   assert.match(record.t.condition,/S\.S\. Ticket.*dock.*HM01 Cut/);
   assert.ok(record.t.team.every(mon=>mon.ability&&mon.moves.length));
  }
  assert.deepEqual(aboard('fisherman-dale')[0].t.team.map(mon=>[mon.name,mon.ability]),[
   ['Goldeen','Swift Swim'],['Tentacool','Clear Body'],['Goldeen','Swift Swim'],
  ]);
  const blue=aboard('blue');
  assert.deepEqual(blue.map(row=>row.t.starter).sort(),['Bulbasaur','Charmander','Squirtle']);
  assert.ok(blue.every(row=>row.t.encounterLocation==='S.S. Anne, 2F'&&row.t.reward===720));
  assert.ok(blue.every(row=>/captain’s quarters.*Lavender Town/.test(row.t.condition)&&row.t.source.endsWith('#Fourth_battle')));
  assert.ok(blue.every(row=>row.t.team[1].name==='Raticate'&&row.t.team[1].ability==='Guts'));
  assert.ok(blue.every(row=>row.t.team[2].moves.some(move=>move.name==='Teleport')));
  assert.equal(aboard('gentleman-walter').length,0);
 }
 const [lamar,...copies]=trainerRecords('gentleman-lamar','bundle-frlg').filter(row=>row.key==='ss-anne');
 assert.equal(copies.length,0);
 assert.deepEqual(lamar.editions,['firered','leafgreen']);
});

test('FireRed and LeafGreen Mt. Moon and Rock Tunnel use published parties and cave floors',()=>{
 const mtMoon=['bug-catcher-kent','lass-iris','super-nerd-jovan','bug-catcher-robby','lass-miriam','youngster-josh','hiker-marcos'];
 const rockTunnel={
  '1F':['pokemaniac-ashton','hiker-lenny','hiker-oliver','hiker-lucas','picnicker-leah','picnicker-ariana','picnicker-dana'],
  B1F:['pokemaniac-winston','picnicker-martha','pokemaniac-steve','hiker-allen','hiker-eric','picnicker-sofia','hiker-dudley','pokemaniac-cooper'],
 };
 for(const game of ['firered','leafgreen']){
  const battles=(name,key)=>trainerRecords(name,game).filter(row=>row.key===key);
  for(const trainer of mtMoon){
   const [row,...copies]=battles(trainer,'mt-moon');
   assert.equal(copies.length,0,trainer);
   assert.equal(row.t.encounterLocation,'Mt. Moon, 1F');
  }
  for(const trainer of ['bug-catcher-kent','bug-catcher-robby']){
   const member=battles(trainer,'mt-moon')[0].t.team[1];
   assert.deepEqual(member.moves.map(move=>move.name),['Harden']);
   assert.equal(member.ability,'Shed Skin');
  }
  const grunts=battles('team-rocket-grunt','mt-moon');
  assert.equal(grunts.length,4);
  assert.equal(new Set(grunts.map(row=>row.battleLabel)).size,4);
  assert.ok(grunts.every(row=>row.t.encounterLocation==='Mt. Moon, B2F'));
  const [miguel,...copies]=battles('super-nerd-miguel','mt-moon');
  assert.equal(copies.length,0);
  assert.equal(miguel.t.encounterLocation,'Mt. Moon, B2F');
  assert.match(miguel.t.condition,/Dome Fossil or Helix Fossil/);
  for(const [floor,trainers] of Object.entries(rockTunnel))for(const trainer of trainers){
   const [row,...duplicates]=battles(trainer,'rock-tunnel');
   assert.equal(duplicates.length,0,trainer);
   assert.equal(row.t.encounterLocation,'Rock Tunnel, '+floor);
   assert.match(row.t.condition,/Flash can illuminate the cave/);
   assert.ok(row.t.team.every(mon=>mon.ability&&mon.moves.length));
  }
  const [lenny]=battles('hiker-lenny','rock-tunnel');
  assert.equal(lenny.t.reward,684);
  assert.deepEqual(lenny.t.team.map(mon=>mon.name),['Geodude','Machop','Geodude','Geodude']);
 }
});

test('FireRed and LeafGreen Gym cards preserve the verified leaders, order and access requirements',()=>{
 const leaders=[
  ['brock','Pewter Gym','Boulder','TM39',1400],['misty','Cerulean Gym','Cascade','TM03',2100],
  ['lt-surge','Vermilion Gym','Thunder','TM34',2400],['erika','Celadon Gym','Rainbow','TM19',2900],
  ['koga','Fuchsia Gym','Soul','TM06',4300],['sabrina','Saffron Gym','Marsh','TM04',4300],
  ['blaine','Cinnabar Gym','Volcano','TM38',4700],['giovanni','Viridian Gym','Earth','TM26',5000],
 ];
 for(const game of ['firered','leafgreen']){
  for(const [name,area,badge,tm,reward] of leaders){
   const [row,...copies]=trainerRecords(name,game).filter(row=>row.t.encounterLocation===area);
   assert.equal(copies.length,0,name);
   assert.equal(row.t.role,'Gym Leader');
   assert.equal(row.t.reward,reward);
   assert.match(row.t.condition,new RegExp(badge+' Badge and '+tm));
   assert.ok(row.t.team.every(mon=>mon.ability&&mon.moves.length));
  }
  for(const [name,area,team] of [
   ['beauty-bridget','Celadon Gym',['Oddish','Oddish','Bellsprout','Bellsprout']],
   ['tamer-edgar','Fuchsia Gym',['Arbok','Arbok','Sandslash']],
   ['psychic-johan','Saffron Gym',['Kadabra','Mr. Mime','Slowpoke','Kadabra']],
  ]){
   const [row,...copies]=trainerRecords(name,game).filter(row=>row.t.encounterLocation===area);
   assert.equal(copies.length,0,name);
   assert.deepEqual(row.t.team.map(mon=>mon.name),team);
  }
  const [quinn]=trainerRecords('burglar-quinn',game);
  assert.equal(quinn.battleLabel,'Optional Gym Trainer Battle — Cinnabar Gym');
  assert.match(quinn.t.condition,/Secret Key.*Correct quiz answers/);
  assert.equal(trainerRecords('rocker-randall',game).length,0);
 }
});

test('Swimmer Luis keeps the Cerulean and Hoenn battles distinct from the Route 20 trainer',()=>{
 const matches=choices([],'name','swimmer luis');
 assert.deepEqual(matches.map(({value})=>value).sort(),['swimmer-luis','swimmer-luis-route-20']);
 for(const game of ['firered','leafgreen']){
  const [luis,...duplicates]=trainerRecords('swimmer-luis',game);
  assert.equal(duplicates.length,0);
  assert.equal(luis.t.name,'Swimmer Luis');
  assert.equal(luis.t.encounterLocation,'Cerulean Gym');
  assert.equal(trainerRecords('swimmer-m-luis',game)[0].battle,luis.battle);
 }
 for(const game of ['ruby','sapphire','emerald','omega-ruby','alpha-sapphire']){
  assert.equal(trainerRecords('swimmer-luis',game)[0].key,'hoenn-route-105');
 }
 for(const game of ['heartgold','soulsilver']){
  assert.equal(trainerRecords('swimmer-luis',game).length,0);
  assert.equal(trainerRecords('swimmer-luis-route-20',game)[0].t.encounterLocation,'Kanto Route 20');
 }
});

test('FireRed and LeafGreen early routes keep distinct Vs. Seeker stages and verified moves',()=>{
 for(const [name,route,stages] of [
  ['lass-janice',3,['getting the Vs. Seeker','reaching Fuchsia City']],
  ['bug-catcher-colton',3,['getting the Vs. Seeker','reaching Fuchsia City','delivering the Sapphire to Celio']],
  ['youngster-ben',3,['getting the Vs. Seeker','reaching Fuchsia City','becoming Champion']],
  ['youngster-timmy',24,['getting the Vs. Seeker','reaching Fuchsia City','delivering the Sapphire to Celio']],
  ['lass-reli',24,['getting the Vs. Seeker','reaching Fuchsia City']],
  ['hiker-franklin',25,['reaching Celadon City']],
  ['picnicker-kelsey',25,['getting the Vs. Seeker','reaching Fuchsia City','becoming Champion']],
  ['youngster-chad',25,['getting the Vs. Seeker','reaching Fuchsia City','becoming Champion']],
 ]){
  const battles=trainerBattles(trainerRecords(name,'bundle-frlg'));
  assert.equal(battles.length,stages.length+1,name);
  assert.equal(battles[0].label,'First Battle — Kanto Route '+route);
  for(const [i,gate] of stages.entries())assert.ok(battles[i+1].label.includes('(after '+gate+')'),name);
  for(const {records:[row]} of battles){
   assert.deepEqual(row.editions,['firered','leafgreen']);
   assert.ok(row.t.team.every(mon=>mon.ability&&mon.moves.length));
  }
 }
 for(const game of ['firered','leafgreen']){
  const [,first,second]=trainerRecords('youngster-timmy',game);
  assert.deepEqual(first.t.team[0].moves.map(move=>move.name),['Tackle','Tail Whip','Quick Attack','Hyper Fang']);
  assert.deepEqual(second.t.team[0].moves.map(move=>move.name),['Tail Whip','Quick Attack','Hyper Fang','Scary Face']);
  assert.deepEqual(trainerRecords('picnicker-kelsey',game).map(row=>row.t.reward),[300,420,580,980]);
  const [grunt,...copies]=trainerRecords('team-rocket-grunt',game).filter(row=>row.key==='kanto-route-24');
  assert.equal(copies.length,0);
  assert.equal(grunt.battleLabel,'Nugget Bridge Battle — Kanto Route 24');
  assert.match(grunt.t.condition,/five Trainers.*Nugget/);
 }
});

test('trainer search separates the same English names on Route 25, Route 30 and Viridian Forest',()=>{
 const sameNames=[
  ['joey','youngster-joey','youngster-joey-route-25','Youngster Joey (Kanto Route 25)','johto-route-30','kanto-route-25'],
  ['bug catcher doug','bug-catcher-doug','bug-catcher-doug-viridian-forest','Bug Catcher Doug (Viridian Forest)','kanto-route-2','viridian-forest'],
 ];
 for(const [query,other,frlg,title,otherArea,frlgArea] of sameNames){
  assert.ok(choices([],'name',query).some(choice=>choice.value===frlg&&choice.name===title));
  assert.deepEqual(trainerRecords(other,'bundle-frlg'),[]);
  assert.deepEqual(trainerRecords(frlg,'heartgold'),[]);
  const old=trainerRecords(other,'heartgold');
  assert.ok(old.length&&old.every(row=>row.key===otherArea));
  const [row,...copies]=trainerRecords(frlg,'bundle-frlg');
  assert.equal(copies.length,0);
  assert.equal(row.key,frlgArea);
 }
 assert.equal(trainerRecords('bug-catcher-doug-viridian-forest','bundle-lgpe').length,1);
 assert.deepEqual(trainerRecords('bug-catcher-doug-viridian-forest','firered')[0].t.team[1].moves.map(move=>move.name),['Harden']);
});

test('FireRed and LeafGreen Routes 6, 8 and 9 show all published rematches in order',()=>{
 const fights=trainerBattles(trainerRecords('picnicker-isabelle','bundle-frlg'));
 assert.deepEqual(fights.map(fight=>fight.label),[
  'First Battle — Kanto Route 6',
  'First Rematch (after getting the Vs. Seeker) — Kanto Route 6',
  'Second Rematch (after reaching Fuchsia City) — Kanto Route 6',
  'Third Rematch (after becoming Champion) — Kanto Route 6',
 ]);
 assert.deepEqual(fights.map(({records:[row]})=>row.t.team.map(mon=>mon.level)),[[16,16,16],[21,21,18],[29,29,26],[47,47,50]]);
 for(const {records:[row]} of fights)assert.deepEqual(row.editions,['firered','leafgreen']);
 for(const game of ['firered','leafgreen']){
  const twins=trainerBattles(trainerRecords('eli-anne',game));
  assert.deepEqual(twins.map(fight=>fight.label),[
   'First Double Battle — Kanto Route 8','Double Battle Rematch (after reaching Fuchsia City) — Kanto Route 8',
  ]);
  assert.deepEqual(twins.map(({records:[row]})=>row.t.reward),[528,672]);
  assert.ok(twins.every(({records:[row]})=>row.t.condition.includes('Format: double')));
  const jeff=trainerRecords('camper-jeff',game)[2];
  assert.equal(jeff.t.reward,580);
  assert.deepEqual(jeff.t.team[0].moves.map(move=>move.name),['Growl','Leer','Fury Attack','Pursuit']);
  const alicia=trainerBattles(trainerRecords('picnicker-alicia',game));
  assert.deepEqual(alicia.map(fight=>fight.label),[
   'First Battle — Kanto Route 9','First Rematch (after reaching Celadon City) — Kanto Route 9',
   'Second Rematch (after reaching Fuchsia City) — Kanto Route 9',
   'Third Rematch (after delivering the Sapphire to Celio) — Kanto Route 9',
  ]);
 }
 assert.deepEqual(choices([],'name','eli anne'),[{name:'Twins Eli & Anne',value:'eli-anne'}]);
});

test('Kanto trainer lookups retain remake class changes and separate unrelated names',()=>{
 for(const [key,oldName,newRole] of [
  ['camper-chris','Camper Chris','Youngster'],
  ['hiker-brice','Hiker Brice','Black Belt'],
  ['super-nerd-glenn','Super Nerd Glenn','Rocker'],
 ]){
  assert.equal(trainerRecords(key,'firered')[0].t.name,oldName);
  const [remake,...copies]=trainerRecords(key,'bundle-lgpe');
  assert.equal(copies.length,0);
  assert.match(remake.t.role||remake.t.name,new RegExp('^'+newRole));
 }
 assert.equal(trainerRecords('hiker-jeremy-kanto','bundle-frlg').length,2);
 assert.equal(trainerRecords('hiker-jeremy-kanto','bundle-lgpe').length,1);
 assert.equal(trainerRecords('hiker-jeremy-kanto','black-2').length,0);
 assert.ok(trainerRecords('hiker-jeremy','black-2').length);
 assert.equal(trainerRecords('camper-drew-route-9','bundle-bdsp').length,0);
 for(const key of ['picnicker-alicia','picnicker-caitlin']){
  assert.ok(trainerRecords(key,'bundle-frlg').length);
  assert.equal(trainerRecords(key,'bundle-lgpe').length,0);
  assert.equal(trainerRecords(key+'-lgpe','bundle-lgpe').length,1);
 }
});

test('FireRed and LeafGreen Routes 10–12 identify access and ordered rematches',()=>{
 for(const game of ['firered','leafgreen']){
  const mark=trainerBattles(trainerRecords('pokemaniac-mark',game));
  assert.deepEqual(mark.map(({label})=>label),[
   'First Battle — Kanto Route 10','First Rematch (after reaching Fuchsia City) — Kanto Route 10',
   'Second Rematch (after delivering the Sapphire to Celio) — Kanto Route 10',
  ]);
  assert.ok(mark.every(({records:[row]})=>row.t.condition.includes('Use Surf to reach the shore southwest of the Power Plant.')));
  const [herman]=trainerRecords('pokemaniac-herman',game).filter(row=>row.t.reward===2592);
  assert.match(herman.t.condition,/Sapphire to Celio.*Lavender Town side/);
  const bernie=trainerRecords('engineer-bernie',game);
  assert.deepEqual(bernie[0].t.team[2].moves.map(move=>move.name),['Tackle','Thunder Shock','Supersonic','Sonic Boom']);
  const couple=trainerBattles(trainerRecords('gia-jes',game));
  assert.equal(couple.length,3);
  assert.deepEqual(couple[1].records[0].t.team.map(mon=>mon.name),['Nidorino','Nidorina']);
  assert.match(couple[2].label,/^Second Double Battle Rematch.*Sapphire to Celio/);
  assert.ok(couple.every(({records:[row]})=>row.t.condition.includes('North of the sleeping Snorlax')));
  assert.match(trainerRecords('camper-justin',game)[0].t.condition,/South of the sleeping Snorlax.*Use Cut/);
 }
 assert.ok(choices([],'name','gia jes').some(choice=>choice.value==='gia-jes'));
});

test('Kanto route identities keep Heidi’s HGSS fight on Route 9 and retain Trent’s remake class',()=>{
 const heidi=trainerRecords('picnicker-heidi','bundle-hgss');
 assert.equal(heidi.length,1);
 assert.equal(heidi[0].t.encounterLocation,'Kanto Route 9');
 assert.equal(heidi[0].t.reward,688);
 assert.deepEqual(heidi[0].t.team.map(mon=>[mon.name,mon.level,mon.ability]),[['Skiploom',43,'Leaf Guard'],['Skiploom',43,'Leaf Guard']]);
 assert.equal(trainerRecords('picnicker-heidi-route-10','bundle-frlg').length,1);
 assert.equal(trainerRecords('picnicker-heidi-route-10','bundle-hgss').length,0);
 assert.equal(trainerRecords('hiker-trent','bundle-lgpe')[0].t.role,'Camper');
 assert.equal(trainerRecords('fisherman-andrew-kanto','bundle-lgpe').length,1);
 assert.equal(trainerRecords('fisherman-andrew-kanto','bundle-dp').length,0);
 assert.equal(trainerRecords('fisherman-andrew-kanto','bundle-bw').length,0);
});

test('FireRed and LeafGreen Routes 13–15 keep the published rematches and Double Battles',()=>{
 const ron=trainerBattles(trainerRecords('crush-kin-ron-mya','bundle-frlg'));
 assert.deepEqual(ron.map(fight=>fight.label),[
  'First Double Battle — Kanto Route 15',
  'First Double Battle Rematch (after reaching Fuchsia City) — Kanto Route 15',
  'Second Double Battle Rematch (after becoming Champion) — Kanto Route 15',
  'Third Double Battle Rematch (after delivering the Sapphire to Celio) — Kanto Route 15',
 ]);
 assert.deepEqual(ron.map(({records:[row]})=>row.t.reward),[1392,1584,2448,2688]);
 for(const {records:[row]} of ron){
  assert.deepEqual(row.editions,['firered','leafgreen']);
  assert.deepEqual(row.t.team.map(mon=>[mon.name,mon.heldItem]),[['Hitmonchan','Black Belt'],['Hitmonlee','Black Belt']]);
 }
 const [twins,...copies]=trainerRecords('twins-kiri-jan','bundle-frlg');
 assert.equal(copies.length,0);
 assert.equal(twins.battleLabel,'Double Battle — Kanto Route 14');
 assert.deepEqual(twins.t.team.map(mon=>mon.name),['Charmander','Squirtle']);
 for(const game of ['firered','leafgreen']){
  assert.equal(trainerRecords('beauty-sheila',game)[0].t.reward,2088);
  const susie=trainerRecords('picnicker-susie',game);
  assert.deepEqual(susie[3].t.team.map(mon=>mon.level),[52,52,52,52,52]);
  const robert=trainerRecords('bird-keeper-robert',game);
  assert.deepEqual(robert[0].t.team[3].moves.map(move=>move.name),['Growl','Leer','Fury Attack','Pursuit']);
  assert.deepEqual(trainerRecords('bird-keeper-chester',game)[1].t.team.map(mon=>mon.name),['Dodrio','Dodrio','Doduo']);
 }
});

test('Kanto coastal lookups preserve remake classes and distinguish the two Ernests and Perrys',()=>{
 assert.equal(trainerRecords('biker-ernest','bundle-lgpe')[0].t.role,'Punk Guy');
 assert.equal(trainerRecords('biker-ernest','bundle-hgss').length,0);
 assert.equal(trainerRecords('biker-ernest-route-17','bundle-hgss').length,4);
 assert.equal(trainerRecords('biker-ernest-route-17','bundle-frlg').length,0);
 assert.equal(trainerRecords('bird-keeper-beck','bundle-lgpe')[0].t.role,'Camper');
 assert.equal(trainerRecords('bird-keeper-perry','bundle-lgpe')[0].t.role,'Camper');
 assert.equal(trainerRecords('bird-keeper-perry','bundle-gsc').length,0);
 const [perry,...copies]=trainerRecords('bird-keeper-perry-johto-games','bundle-gsc');
 assert.equal(copies.length,0);
 assert.deepEqual(perry.editions,['gold','silver','crystal']);
 assert.deepEqual(perry.t.team.map(mon=>[mon.name,mon.level]),[['Farfetch’d',34]]);
 assert.equal(trainerRecords('picnicker-becky-kanto','bundle-frlg').length,4);
 assert.equal(trainerRecords('picnicker-becky-kanto','bundle-oras').length,0);
});

test('FireRed and LeafGreen Cycling Road cards distinguish gates and matching parties',()=>{
 for(const game of ['firered','leafgreen']){
  const northern=trainerRecords('young-couple-lea-jed',game).filter(row=>row.key==='kanto-route-16');
  assert.equal(northern.length,1);
  assert.equal(northern[0].battleLabel,'Double Battle — Kanto Route 16');
  assert.match(northern[0].t.condition,/Use Cut.*Format: double/);
  const [luke,...moreLuke]=trainerRecords('cue-ball-luke',game);
  const [camron,rematch,...moreCamron]=trainerRecords('cue-ball-camron',game);
  assert.equal(moreLuke.length,0);
  assert.equal(moreCamron.length,0);
  assert.deepEqual(luke.t.team,camron.t.team);
  assert.notEqual(luke.battle,camron.battle);
  assert.match(luke.t.condition,/Bicycle.*Poké Flute/);
  assert.deepEqual(rematch.t.team.map(mon=>mon.name),['Primeape','Machoke']);
  const ruben=trainerRecords('biker-ruben',game);
  assert.deepEqual(ruben[1].t.team.map(mon=>mon.name),['Weezing','Weezing','Weezing']);
  assert.match(trainerRecords('biker-jaxon',game)[1].t.condition,/After becoming Champion.*Bicycle/);
  const jacob=trainerBattles(trainerRecords('bird-keeper-jacob',game));
  assert.deepEqual(jacob.map(fight=>fight.label),[
   'First Battle — Kanto Route 18','First Rematch (after reaching Fuchsia City) — Kanto Route 18',
   'Second Rematch (after becoming Champion) — Kanto Route 18',
  ]);
  assert.match(jacob[0].records[0].t.condition,/Fuchsia City side/);
  assert.equal(jacob[1].records[0].t.team[0].moves[0].name,'Growl');
 }
});

test('FireRed and LeafGreen Routes 19–21 preserve the shore battles and ordered water rematches',()=>{
 for(const game of ['firered','leafgreen']){
  assert.equal(trainerRecords('swimmer-m-richard',game)[0].t.condition,'On the beach south of Fuchsia City.');
  assert.match(trainerRecords('swimmer-f-alice',game)[0].t.condition,/Use Surf/);
  const darrin=trainerRecords('swimmer-m-darrin',game);
  assert.ok(darrin.every(row=>row.t.condition.includes('east side of the Seafoam Islands')));
  assert.deepEqual(darrin[0].t.team.map(mon=>mon.name),['Horsea','Horsea','Seadra','Horsea']);
  assert.deepEqual(darrin[0].t.team[2].moves.map(move=>move.name),['Bubble','Smokescreen','Leer','Water Gun']);
  const missy=trainerBattles(trainerRecords('picnicker-missy',game));
  assert.deepEqual(missy.map(({records:[row]})=>row.t.reward),[620,980,1080]);
  assert.ok(missy.every(({records:[row]})=>row.t.condition.includes('west side of the Seafoam Islands')));
  assert.match(missy[1].label,/after becoming Champion/);
  assert.match(missy[2].label,/after delivering the Sapphire to Celio/);
  assert.equal(trainerRecords('sis-and-bro-lia-luc',game)[0].battleLabel,'Double Battle — Kanto Route 19');
  const siblings=trainerBattles(trainerRecords('sis-and-bro-lil-ian',game));
  assert.equal(siblings.length,3);
  assert.ok(siblings.every(({label})=>label.includes('Double Battle')));
  assert.match(siblings[1].label,/after becoming Champion/);
  assert.match(siblings[2].label,/after delivering the Sapphire to Celio/);
 }
});

test('Kanto water-route autocomplete preserves the correct remake trainer identities',()=>{
 for(const [name,key,role] of [
  ['Richard','swimmer-m-richard','Swimmer'],['Alice','swimmer-f-alice','Beauty'],
  ['Melissa','swimmer-f-melissa','Beauty'],['Claude','fisherman-claude','Sailor'],
  ['Jerome','swimmer-m-jerome','Swimmer'],['Spencer','swimmer-spencer-kanto','Swimmer'],
 ]){
  assert.ok(choices([],'name',name).some(choice=>choice.value===key));
  assert.ok(trainerRecords(key,'bundle-frlg').length);
  const [remake,...copies]=trainerRecords(key,'bundle-lgpe');
  assert.equal(copies.length,0);
  assert.equal(remake.t.role,role);
 }
 assert.equal(trainerRecords('fisherman-nolan-kanto','bundle-frlg').length,1);
 assert.equal(trainerRecords('fisherman-nolan-kanto','bundle-lgpe').length,0);
 assert.equal(trainerRecords('fisherman-nolan-lgpe','bundle-frlg').length,0);
 assert.equal(trainerRecords('fisherman-nolan-lgpe','bundle-lgpe').length,1);
 assert.equal(trainerRecords('fisherman-wade-kanto','bundle-xy').length,0);
 assert.equal(trainerRecords('swimmer-m-spencer','firered').length,0);
});

test('Kanto Fighting Dojo keeps one Koichi lookup with each remake’s team, title and prize',()=>{
 const suggestions=choices([],'name','koichi');
 assert.equal(suggestions.filter(row=>row.value==='karate-master-koichi').length,1);
 for(const game of ['firered','leafgreen','lets-go-pikachu','lets-go-eevee']){
  const [master,...copies]=trainerRecords('karate-master-koichi',game);
  const original=game==='firered'||game==='leafgreen';
  assert.equal(copies.length,0);
  assert.equal(master.t.name,original?'Black Belt Koichi':'Karate Master Koichi');
  assert.equal(master.battleLabel,'Dojo Master Battle — Fighting Dojo');
  assert.equal(master.t.reward,original?888:952);
  assert.match(master.t.condition,/Defeat the four Black Belts/);
  assert.ok(master.t.condition.includes(original?'level 25':'level 30'));
  assert.deepEqual(master.t.team.map(mon=>[mon.name,mon.heldItem??null]),original?
   [['Hitmonlee','Black Belt'],['Hitmonchan','Black Belt']]:[['Poliwrath',null]]);
  for(const [key,prize] of [['hideki',768],['hitoshi',744],['aaron',864],['mike',744]]){
   const [pupil,...duplicates]=trainerRecords('black-belt-'+key,game).filter(row=>row.t.encounterLocation==='Fighting Dojo');
   assert.equal(duplicates.length,0);
   assert.equal(pupil.battleLabel,'Dojo Trainer Battle — Fighting Dojo');
   assert.equal(pupil.t.reward,original?prize:868);
   if(original)assert.ok(pupil.t.team.every(mon=>mon.heldItem==='Black Belt'));
   else assert.match(pupil.t.condition,/three Poké Balls/);
  }
 }
 assert.equal(trainerRecords('black-belt-koichi','firered').length,0);
 assert.equal(trainerRecords('black-belt-koichi','bundle-rs')[0].key,'hoenn-route-115');
 assert.equal(trainerRecords('karate-master-koichi','bundle-rs').length,0);
 assert.equal(trainerRecords('karate-master-koichi','heartgold').length,0);
 assert.equal(trainerRecords('black-belt-kiyo','firered').length,0);
 assert.match(trainerRecords('black-belt-kiyo','heartgold')[0].t.encounterLocation,/Mt\. Mortar, B1F/);
 assert.equal(trainerRecords('black-belt-kiyo-viridian','firered')[0].t.team[0].name,'Machoke');
 assert.equal(trainerRecords('black-belt-kiyo-viridian','heartgold').length,0);
});

test('FireRed and LeafGreen city grunts keep the Dig and Game Corner fights distinct',()=>{
 for(const game of ['firered','leafgreen']){
  const grunts=trainerRecords('team-rocket-grunt',game);
  const [cerulean,...ceruleanCopies]=grunts.filter(row=>row.key==='cerulean-city');
  const [celadon,...celadonCopies]=grunts.filter(row=>row.key==='celadon-city');
  assert.equal(ceruleanCopies.length,0);
  assert.equal(celadonCopies.length,0);
  assert.equal(cerulean.battleLabel,'Burglarized House Battle — Cerulean City');
  assert.match(cerulean.t.condition,/S\.S\. Ticket.*TM28 Dig/);
  assert.equal(cerulean.t.reward,544);
  assert.deepEqual(cerulean.t.team.map(mon=>mon.ability),['Guts','Insomnia']);
  assert.equal(celadon.battleLabel,'Poster Guard Battle — Celadon Game Corner');
  assert.equal(celadon.t.reward,640);
  assert.match(celadon.t.condition,/switch behind the poster/);
  assert.deepEqual(celadon.t.team[0].moves.map(move=>move.name),['Tail Whip','Quick Attack','Hyper Fang','Scary Face']);
 }
});

test('Kanto League cards distinguish the initial teams, postgame unlocks, and regional forms',()=>{
 const elite=['lorelei','bruno','agatha','lance'];
 for(const game of ['firered','leafgreen']){
  for(const name of elite){
   const [first,rematch,...copies]=trainerRecords(name,game).filter(row=>row.key==='indigo-plateau');
   assert.equal(copies.length,0,name);
   assert.equal(first.choiceLabel??first.battleLabel,'Elite Four Battle — Indigo Plateau');
   assert.match(rematch.choiceLabel??rematch.battleLabel,/^Elite Four Rematch.*Indigo Plateau$/);
   assert.match(first.t.condition,/National Pokédex.*Icefall Cave/);
   assert.match(rematch.t.condition,/after completing Celio’s Network Machine/i);
   assert.ok([first,rematch].every(row=>row.t.team.every(mon=>mon.ability&&mon.moves.length)));
  }
  const [first,rematch]=trainerRecords('lorelei',game);
  assert.equal(first.t.team.at(-1).ability,'Water Absorb');
  assert.equal(rematch.t.reward,6600);
  assert.ok(trainerRecords('blue',game).filter(row=>row.key==='indigo-plateau').every(row=>row.t.source.includes('FireRed_and_LeafGreen#')));
 }
 const forms=[['Alolan Sandslash',['ice','steel']],['Alolan Golem',['rock','electric']],
  ['Alolan Marowak',['fire','ghost']],['Alolan Exeggutor',['grass','dragon']]];
 for(const game of ['lets-go-pikachu','lets-go-eevee']){
  for(const [i,name] of elite.entries()){
   const [first,rematch,...copies]=trainerRecords(name,game).filter(row=>row.key==='indigo-plateau');
   assert.equal(copies.length,0,name);
   assert.equal(first.choiceLabel,'Elite Four Battle — Pokémon League');
   assert.equal(rematch.choiceLabel,'Elite Four Rematch — Pokémon League');
   assert.match(rematch.t.condition,/Hall of Fame/);
   assert.equal(first.t.reward,10400+i*200);
   assert.equal(rematch.t.reward,12400+i*200);
   const [form,types]=forms[i];
   assert.deepEqual(battlePokemonTypes(rematch.t.team.find(mon=>mon.name===form),game),types);
  }
  const [first,rematch]=trainerRecords('trace',game).filter(row=>row.key==='indigo-plateau');
  assert.equal(first.t.role,'Champion');
  assert.equal(rematch.t.role,'Pokémon Trainer');
  assert.ok([first,rematch].every(row=>row.t.team[0].heldItem==null&&row.t.condition.includes('Mega Evolves Pidgeot')));
  const [,lance]=trainerRecords('lance',game).filter(row=>row.key==='indigo-plateau');
  assert.match(lance.t.condition,/Mega Charizard X \(Fire\/Dragon\)/);
  assert.equal(lance.t.team.find(mon=>mon.name==='Charizard').heldItem,null);
  const [red]=trainerRecords('red',game).filter(row=>row.key==='indigo-plateau');
  assert.match(red.t.condition,/six Master Trainers.*six Pokémon.*Bag items are disabled.*Battle Master title.*defeat the Elite Four again/);
 }
});

test('Johto looks up Eusine, Li, and Tully once and keeps their edition-specific names',()=>{
 const trainerCases=[
  ['eusine','Mystery Man Eusine',['crystal','heartgold','soulsilver'],['Mysticalman','Mystery Man','Mystery Man']],
  ['li','Elder Li',['gold','crystal','heartgold'],['Sage','Sage','Elder']],
 ];
 for(const [key,title,games,roles] of trainerCases){
  assert.deepEqual(choices([],'name',title),[{name:title,value:key}]);
  for(const [index,game] of games.entries()){
   const fights=trainerRecords(key,game);
   assert.equal(fights.length,1);
   assert.equal(fights[0].t.role,roles[index]);
   assert.ok(fights[0].t.portrait&&fights[0].t.team.every(mon=>mon.moves.length));
  }
 }
 assert.deepEqual(trainerRecords('eusine','gold'),[]);
 const tully=choices([],'name','Fisherman Tully');
 assert.deepEqual(tully,[{name:'Fisherman Tully',value:'fisher-tully'}]);
 assert.equal(trainerRecords('fisher-chris','gold')[0].t.name,'Fisher Chris');
 assert.equal(trainerRecords('fisher-chris','crystal')[0].t.name,'Fisher Tully');
 assert.equal(trainerRecords('fisher-chris','heartgold')[0].t.name,'Fisherman Tully');
});

test('HeartGold and SoulSilver show both complete enemy teams in the Dragon’s Den Multi Battle',async()=>{
 for(const game of ['heartgold','soulsilver']){
  const atDen=name=>trainerRecords(name,game).filter(row=>row.key==='dragons-den');
  const clair=atDen('clair');
  const lance=atDen('lance');
  assert.equal(clair.length,1);
  assert.equal(lance.length,1);
  assert.deepEqual(clair[0].t.team,lance[0].t.team);
  assert.deepEqual(lance[0].t.team.map(mon=>[mon.trainer,mon.name,mon.level]),[
   ['Clair','Dragonair',52],['Clair','Kingdra',56],['Clair','Dragonite',60],
   ['Lance','Gyarados',68],['Lance','Charizard',68],['Lance','Dragonite',75],
  ]);
  assert.equal(lance[0].t.reward,22200);
 }
 const result=await browseTrainer('clair','bundle-hgss');
 const choices=trainerMenu(result,'Choose a battle').options;
 const den=choices.find(row=>/Dragon’s Den/.test(row.label));
 const battle=await chooseTrainerOption(result,'Choose a battle',den.value);
 assert.match(headline(battle),/Silver partners with the player/);
 assert.match(JSON.stringify(battle.components),/Dragonite • Lv\. 75.*\*\*Trainer:\*\* Lance/);
 assert.equal(trainerMenu(battle,'Choose your starter'),undefined);
});

test('Crystal fixes the location of the Wise Trio and Mt. Mortar fighters and removes Huey’s duplicate',()=>{
 const encounters=[['sage-masa','Ecruteak City, Barrier Station'],['super-nerd-hugh','Mt. Mortar, 2F'],['pokemaniac-miller','Mt. Mortar, 1F']];
 for(const [name,area] of encounters)assert.equal(trainerRecords(name,'crystal')[0].t.encounterLocation,area);
 const huey=trainerRecords('sailor-huey','crystal');
 assert.equal(huey.length,4);
 assert.deepEqual(huey.at(-1).t.team.map(mon=>mon.level),[38,38]);
 assert.match(huey.at(-1).t.condition,/returning the Machine Part/);
});

test('Hoenn admin records follow the opposing edition and include the complete encounter sequence',async()=>{
 const editions=['ruby','sapphire','emerald','omega-ruby','alpha-sapphire'];
 const expected={tabitha:[2,0,3,3,0],courtney:[2,0,0,5,0],shelly:[0,2,2,0,3],matt:[0,2,1,0,5]};
 for(const [name,counts] of Object.entries(expected)){
  for(const [i,game] of editions.entries()){
   const records=trainerRecords(name,game);
   assert.equal(records.length,counts[i],game+' '+name);
   assert.ok(records.every(record=>record.t.team.every(mon=>mon.moves.length)&&record.t.portrait&&record.verified));
   assert.deepEqual(records.map(record=>record.t.order),Array.from({length:counts[i]},(_,i)=>i+1));
  }
  const role=['tabitha','courtney'].includes(name)?'magma':'aqua';
  assert.deepEqual(choices([],'name',role+'-admin-'+name),[
   {name:'Team '+role[0].toUpperCase()+role.slice(1)+' Admin '+name[0].toUpperCase()+name.slice(1),value:name},
  ]);
 }
 for(const name of ['shelly','matt']){
  const unrelated=await browseTrainer(name+'-other-trainers');
  assert.ok(trainerMenu(unrelated,'Choose a game').options.every(row=>!['bundle-rs','bundle-emerald','bundle-oras'].includes(row.value)));
 }
 for(const battle of sourcedHoennAdminBattles){
  const [game]=battle.games;
  assert.deepEqual(trainerRecords(battle.trainerKey,game)[battle.order-1].t.team,battle.team);
 }
 const courtney=await chooseTrainerOption(await browseTrainer('courtney'),'Choose a game','bundle-oras');
 const battles=trainerMenu(courtney,'Choose a battle').options;
 assert.deepEqual(battles.map(row=>row.label),[
  'Multi Battle — Southern Island','Rematch — Mt. Pyre','Third Battle — Team Magma Hideout',
  'Delta Episode Battle — Petalburg City','Delta Episode Multi Battle — Mossdeep Space Center',
 ]);
 const finale=await chooseTrainerOption(courtney,'Choose a battle',battles.at(-1).value);
 assert.match(headline(finale),/Courtney Mega Evolves Camerupt/);
 assert.match(JSON.stringify(finale.components),/Weezing • Lv\. 51.*\*\*Trainer:\*\* Team Magma Grunt/);
 assert.equal(trainerMenu(finale,'Choose your starter'),undefined);
 const maxie=trainerRecords('maxie','emerald').at(-1);
 const tabitha=trainerRecords('tabitha','emerald').at(-1);
 assert.deepEqual(maxie.t.team,tabitha.t.team);
 assert.deepEqual(tabitha.t.team.map(mon=>mon.trainer),['Maxie','Maxie','Maxie','Tabitha','Tabitha','Tabitha']);
});

test('Hoenn Grunt lookups retain distinct battles and only the opposing factions',()=>{
 const editions=[['ruby',21,0],['sapphire',0,21],['emerald',26,26],['omega-ruby',39,0],['alpha-sapphire',0,39]];
 const estimated=[];
 for(const [game,magma,aqua] of editions){
  assert.deepEqual(trainerRecords('grunt',game),[]);
  for(const [name,count] of [['team-magma-grunt',magma],['team-aqua-grunt',aqua]]){
   const records=trainerRecords(name,game);
   assert.equal(records.length,count);
   assert.equal(new Set(records.map(row=>row.choiceLabel)).size,count);
   assert.ok(records.every(row=>row.verified&&row.t.team.every(mon=>mon.moves.length)));
   estimated.push(...records.filter(row=>row.t.condition?.includes('derived from level-up'))
    .map(row=>[game,row.t.encounterLocation,row.t.team.at(-1).name]));
  }
 }
 assert.deepEqual(estimated,[['omega-ruby','Mt. Pyre','Koffing'],['alpha-sapphire','Mt. Pyre','Golbat']]);
 const ruby=trainerRecords('team-magma-grunt','ruby');
 assert.equal(ruby.filter(row=>row.t.encounterLocation==='Oceanic Museum').length,2);
 const emerald=trainerRecords('team-aqua-grunt','emerald');
 assert.equal(emerald.filter(row=>row.t.encounterLocation==='Team Aqua Hideout'&&row.t.team[0].name==='Carvanha'&&row.t.team[0].level===32).length,3);
 const oras=trainerRecords('team-magma-grunt','bundle-oras');
 assert.ok(oras.every(row=>row.editions.join()==='omega-ruby'));
 const weather=oras.find(row=>row.t.encounterLocation==='Weather Institute'&&row.t.team[0].name==='Mightyena');
 assert.deepEqual(weather.t.team.map(mon=>mon.level),[29,29]);
 assert.equal(weather.t.reward,1160);
 assert.deepEqual(weather.t.team.map(mon=>mon.ability),['Quick Feet','Inner Focus']);
 assert.deepEqual(weather.t.team[1].moves.map(move=>move.name),['Confuse Ray','Air Cutter','Swift','Poison Fang']);
 assert.ok(weather.t.extraSources.includes('https://www.pokewiki.de/Klima-Institut#Trainer_2'));
 for(const [game,faction] of [['ruby','magma'],['sapphire','aqua'],['emerald','aqua'],['omega-ruby','magma'],['alpha-sapphire','aqua']]){
  const atInstitute=trainerRecords(`team-${faction}-grunt`,game).filter(row=>row.t.encounterLocation==='Weather Institute');
  assert.equal(atInstitute.filter(row=>row.t.condition.includes('1F')).length,2);
  assert.equal(atInstitute.filter(row=>row.t.condition.includes('2F')).length,game==='emerald'?3:2);
  assert.equal(atInstitute.filter(row=>row.t.condition.includes('Can form a Double Battle')).length,game==='emerald'?2:0);
 }
 assert.ok(oras.some(row=>row.t.encounterLocation==='Mt. Chimney'&&row.t.team[0].level===22));
 const horde=oras.find(row=>row.t.encounterLocation==='Team Magma Hideout'&&row.t.team.length===5);
 assert.equal(horde.t.name,'Team Magma Grunts');
 assert.ok(horde.t.team.every(mon=>mon.name==='Poochyena'&&mon.level===18));
 const finale=oras.find(row=>row.choiceLabel.startsWith('Delta Episode Multi Battle with Courtney'));
 assert.deepEqual(finale.t.team.map(mon=>mon.trainer),['Courtney','Team Magma Grunt','Team Magma Grunt']);
});

test('Hoenn’s first five Gym Leaders show the original match and Emerald’s ordered Double Battle rematches',()=>{
 for(const [key,venue] of [['roxanne','Rustboro Gym'],['brawly','Dewford Gym'],['wattson','Mauville Gym'],
  ['flannery','Lavaridge Gym'],['norman','Petalburg Gym']]){
  const rows=trainerRecords('gym-leader-'+key,'emerald');
  const kinds=['Gym Battle','First Double Battle Rematch','Second Double Battle Rematch',
   'Third Double Battle Rematch','Fourth Double Battle Rematch'];
  assert.deepEqual(rows.map(row=>row.choiceLabel),kinds.map(kind=>kind+' — '+venue));
  assert.match(rows[1].t.condition,/Match Call.*Hall of Fame/);
  assert.match(rows[2].t.condition,/every Hoenn Gym Leader’s first rematch/);
  for(const game of ['bundle-rs','bundle-oras']){
   const [battle,...extra]=trainerRecords(key,game);
   assert.equal(extra.length,0);
   assert.equal(battle.t.encounterLocation,venue);
   assert.ok(battle.t.team.every(mon=>mon.ability&&mon.moves.length));
  }
  assert.ok(trainerRecords(key,'black-2').some(row=>row.t.role==='Pokémon Trainer'&&row.battle==='facility:pwt-'+key+'-hoenn'));
 }
 assert.match(trainerRecords('wattson','emerald')[1].t.condition,/New Mauville/);
});

test('early Hoenn Gym trainers retain the published names, room conditions and distinct identities',()=>{
 const [kirk]=trainerRecords('guitarist-kirk','bundle-oras');
 assert.equal(kirk.t.encounterLocation,'Mauville Gym');
 assert.equal(kirk.t.reward,448);
 assert.deepEqual(kirk.editions,['omega-ruby','alpha-sapphire']);
 assert.equal(trainerRecords('guitarist-shawn','alpha-sapphire')[0].t.team[1].level,17);
 assert.match(trainerRecords('guitarist-kirk','emerald')[0].t.condition,/Potential Double Battle with Vivian/);
 assert.equal(trainerRecords('battle-girl-tessa','emerald')[0].t.name,'Battle Girl Jocelyn');
 assert.ok(choices([],'name','Jocelyn').some(option=>option.value==='battle-girl-tessa'));
 assert.ok(choices([],'name','Shoji').some(option=>option.value==='kindler-jeff'));
 assert.equal(trainerRecords('battle-girl-sadie','omega-ruby').length,0);
 assert.equal(trainerRecords('battle-girl-sadie-oras','omega-ruby')[0].t.name,'Battle Girl Sadie');
 assert.equal(trainerRecords('cooltrainer-parker','emerald')[0].t.condition,'Confusion Room.');
});

test('Hoenn League cards preserve edition lineups and the Delta Episode rematches',()=>{
 for(const name of ['sidney','phoebe','glacia','drake','steven']){
  const role=name==='steven'?'Champion':'Elite Four';
  const bundle=trainerRecords((role==='Champion'?'champion-':'elite-four-')+name,'bundle-oras');
  assert.deepEqual(bundle.map(row=>row.choiceLabel),[
   role+' Battle — Pokémon League, Ever Grande City',
   role+' Rematch (after completing the Delta Episode) — Pokémon League, Ever Grande City',
  ]);
  assert.ok(bundle.every(row=>row.editions.join()==='omega-ruby,alpha-sapphire'&&row.t.role===role));
  assert.match(bundle[1].t.condition,/Mega Evolves/);
  assert.ok(bundle[1].t.team.at(-1).heldItem);
  const rubySapphire=trainerRecords(name,'bundle-rs');
  assert.equal(rubySapphire.length,1);
  assert.equal(rubySapphire[0].key,'ever-grande-city');
  assert.equal(rubySapphire[0].t.role,role);
 }
 const [sidney]=trainerRecords('sidney','emerald');
 assert.deepEqual(sidney.t.team[0].moves.map(move=>move.name).sort(),['Crunch','Double-Edge','Roar','Sand-Attack'].sort());
 assert.equal(sidney.t.team[0].level,46);
 assert.ok(sidney.t.team.some(mon=>mon.name==='Crawdaunt'));
 const [phoebe]=trainerRecords('phoebe','ruby');
 assert.deepEqual(phoebe.t.team.map(mon=>mon.name),['Dusclops','Banette','Sableye','Banette','Dusclops']);
 assert.ok(phoebe.t.team[1].moves.some(move=>move.name==='Will-O-Wisp'));
 const [steven]=trainerRecords('steven','emerald');
 assert.equal(steven.t.role,'Pokémon Trainer');
 assert.equal(steven.t.encounterLocation,'Meteor Falls');
 assert.match(steven.t.condition,/Hall of Fame/);
 const [wallace]=trainerRecords('wallace','emerald');
 assert.equal(wallace.t.role,'Champion');
 assert.deepEqual(trainerRecords('wallace','omega-ruby').map(row=>row.t.role),['Gym Leader','Sootopolitan']);
 assert.equal(selectedTrainerRecords('steven','black-2','archive:black2_white2_pwt:17')[0].battle,'facility:pwt-steven-champions');
 assert.equal(selectedTrainerRecords('wallace','white-2','archive:black2_white2_pwt:18')[0].battle,'facility:pwt-wallace-champions');
});

test('ORAS merges alternate titles and shows Aarune’s stages and both Delta Episode opponents’ teams',async()=>{
 for(const [name,title] of [['aarune','Secret Base Expert Aarune'],['wallace','Gym Leader Wallace'],['zinnia','Lorekeeper Zinnia']]){
  assert.deepEqual(choices([],'name',name),[{name:title,value:name}]);
  for(const game of ['omega-ruby','alpha-sapphire']){
   const rows=trainerRecords(title,game);
   assert.equal(rows.length,2);
   assert.ok(rows.every(row=>row.verified&&row.t.portrait&&row.t.team.every(mon=>mon.moves.length)));
  }
 }
 const aarune=trainerRecords('secret-base-expert-aarune','bundle-oras');
 assert.deepEqual(aarune.map(row=>row.t.team[0].level),[23,53]);
 assert.match(aarune[0].t.condition,/before entering the Hall of Fame/);
 assert.match(aarune[1].t.condition,/after entering the Hall of Fame/);
 const wallace=await browseTrainer('sootopolitan-wallace','bundle-oras');
 const delta=trainerMenu(wallace,'Choose a battle').options[1];
 assert.match(delta.label,/Delta Episode Battle — Route 131/);
 const rematch=await chooseTrainerOption(wallace,'Choose a battle',delta.value);
 assert.match(headline(rematch),/^## \[Sootopolitan Wallace\]/);
 assert.match(JSON.stringify(rematch.components),/Wailord • Lv\. 55.*Water Spout/);
 const zinnia=await browseTrainer('lorekeeper-zinnia','bundle-oras');
 assert.match(headline(zinnia),/^## \[Pokémon Trainer Zinnia\][\s\S]+Granite Cave/);
 const altar=await chooseTrainerOption(zinnia,'Choose a battle',trainerMenu(zinnia,'Choose a battle').options[1].value);
 assert.match(headline(altar),/^## \[Lorekeeper Zinnia\][\s\S]+Sky Pillar/);
 assert.match(JSON.stringify(altar.components),/Salamencite/);
 assert.equal(trainerMenu(altar,'Choose your starter'),undefined);
});

test('Faba uses one lookup and keeps both opponents in the Aether Paradise Multi Battles',async()=>{
 for(const query of ['faba','aether-branch-chief-faba','aether-foundation-faba']){
  assert.deepEqual(choices([],'name',query),[{name:'Aether Branch Chief Faba',value:'faba'}]);
 }
 const result=await browseTrainer('aether-foundation-faba');
 const options=trainerMenu(result,'Choose a game').options;
 assert.deepEqual(options.map(row=>row.value),['bundle-sm','bundle-usum']);
 const smBattles=trainerMenu(result,'Choose a battle').options;
 assert.deepEqual(smBattles.map(row=>row.label.split(' — ')[0]),['First Battle','Story Multi Battle','Postgame Rematch','Title Defense']);
 const league=await chooseTrainerOption(result,'Choose a battle',smBattles.at(-1).value);
 assert.match(headline(league),/^## \[Aether Foundation Faba\][\s\S]+Mount Lanakila/);
 assert.match(JSON.stringify(league.components),/Raichu \(Alolan\)/);
 const ultra=await chooseTrainerOption(result,'Choose a game','bundle-usum');
 const ultraBattles=trainerMenu(ultra,'Choose a battle').options;
 assert.deepEqual(ultraBattles.map(row=>row.label.split(' — ')[0]),[
  'First Battle','Story Multi Battle','Episode Rainbow Rocket Multi Battle','Postgame Rematch',
 ]);
 const episode=await chooseTrainerOption(ultra,'Choose a battle',ultraBattles[2].value);
 assert.match(headline(episode),/Aether Paradise, Exterior[\s\S]+Lillie partners/);
 assert.match(JSON.stringify(episode.components),/Shiinotic • Lv\. 61.*Trainer:\*\* Aether Foundation Employee/);
 assert.equal(trainerMenu(episode,'Choose your starter'),undefined);
 for(const [game,teamSizes] of [['sun',[1,4,5,5]],['moon',[1,4,5,5]],['ultra-sun',[1,5,6,5]],['ultra-moon',[1,5,6,5]]]){
  assert.deepEqual(trainerRecords('faba',game).map(row=>row.t.team.length),teamSizes);
 }
});

test('Galactic commanders and Cyrus show the right story sequence and separate Tower battles',async()=>{
 const editions=['diamond','pearl','platinum','brilliant-diamond','shining-pearl','ultra-sun','ultra-moon'];
 const expected={mars:[3,3,4,3,3,0,0],jupiter:[2,2,3,2,2,0,0],saturn:[2,2,2,2,2,0,0],cyrus:[2,2,3,2,2,1,1]};
 for(const [name,counts] of Object.entries(expected)){
  for(const [i,game] of editions.entries()){
   const records=trainerRecords(name,game);
   const story=records.filter(row=>row.t.trainerKey===name);
   assert.equal(story.length,counts[i],game+' '+name);
   assert.ok(story.every(row=>row.t.team.every(mon=>mon.moves.length)&&row.t.portrait&&row.verified));
   assert.equal(records.length,counts[i]+(game==='brilliant-diamond'||game==='shining-pearl'?3:0),game+' '+name);
  }
 }
 for(const battle of sourcedGalacticBattles)for(const game of battle.games){
  const [row]=trainerRecords(battle.trainerKey,game).filter(r=>r.t.order===battle.order);
  assert.deepEqual(row.t.team,battle.team);
 }
 const cyrus=await browseTrainer('galactic-boss-cyrus');
 assert.deepEqual(trainerMenu(cyrus,'Choose a game').options.map(x=>x.value),['bundle-dp','bundle-platinum','bundle-usum','bundle-bdsp']);
 const remakes=await chooseTrainerOption(cyrus,'Choose a game','bundle-bdsp');
 assert.deepEqual(trainerMenu(remakes,'Choose a battle').options.slice(0,2).map(x=>x.label),[
  'First Battle — Team Galactic HQ','Final Galactic Battle — Spear Pillar',
 ]);
 const alola=await chooseTrainerOption(cyrus,'Choose a game','bundle-usum');
 for(const [edition,legendary] of [['Ultra Sun','Dialga'],['Ultra Moon','Palkia']]){
  const option=trainerMenu(alola,'Choose a battle').options.find(x=>x.label.endsWith(edition));
  const battle=await chooseTrainerOption(alola,'Choose a battle',option.value);
  assert.match(headline(battle),/^## \[Team Galactic Cyrus\]/);
  assert.ok(JSON.stringify(battle.components).includes(legendary+' • Lv. 67'));
  assert.equal(trainerMenu(battle,'Choose your starter'),undefined);
 }
 const mars=await browseTrainer('commander-mars');
 const spearPillar=trainerMenu(mars,'Choose a battle').options.find(x=>x.label.endsWith('Spear Pillar'));
 const double=await chooseTrainerOption(mars,'Choose a battle',spearPillar.value);
 assert.match(headline(double),/Barry partners with the player against Mars and Jupiter/);
 assert.match(JSON.stringify(double.components),/Skuntank.*\*\*Trainer:\*\* Jupiter/);
 const rangers=choices([],'name','cyrus').filter(x=>x.name.includes('Ranger'));
 assert.deepEqual(rangers,[{name:'Pokémon Ranger♂ Cyrus',value:'pokemon-ranger-cyrus'}]);
 assert.ok(trainerRecords(rangers[0].value,'diamond').every(row=>row.t.roster));
});
test('starter alone preserves the selection across locations',async()=>{
 const filters={starter:'treecko'};
 const raw=await guideResult({},'trainer','may','emerald',origin,1,filters);
 const payload=withGuideControls(raw,'trainer','may','emerald',owner,origin,filters);
 const [menu]=payload.components[0].components.at(-1).components;
 const ctrl=readGuideControl({custom_id:menu.custom_id,values:['2']},owner,payload,origin);
 assert.deepEqual(ctrl.filters,filters);
 const next=await guideResult({},ctrl.cmd,ctrl.name,ctrl.game,origin,ctrl.page,ctrl.filters);
 assert.match(next.embeds[0].description,/Player chose Treecko/);
});

test('trainer delivers one Components V2 card with vertical moves and individual sprites',async()=>{
 const filters={battle:'hoenn-route-110:3:route-110',starter:'mudkip'};
 const raw=await guideResult({},'trainer','brendan','emerald',origin,1,filters);
 const payload=withGuideControls(raw,'trainer','brendan','emerald',owner,origin,filters);
 assert.equal(payload.flags,32768);
 assert.equal(payload.embeds,null);
 assert.equal(payload.content,null);
 assert.equal(payload.components.length,1);
 const card=payload.components[0];
 assert.equal(card.type,17);
 assert.equal(card.accent_color,0xF08030);
 assert.match(card.components[0].components[0].content,/Brendan/);
 assert.match(card.components[0].components[0].content,/Player chose Mudkip/);
 assert.match(card.components[0].components[0].content,/-# Emerald 🟩 \*\*E\*\* • Hoenn Route 110/);
 assert.match(card.components[0].components[0].content,/\*\*Rematch\*\* · \*\*Prize:\*\* ₽1,200/);
 assert.doesNotMatch(card.components[0].components[0].content,/Battle 1 of 1|Battle 3 — Route 110/);
 assert.equal(card.components.filter(c=>c.type===14).length,4);
 assert.ok(card.components.filter(c=>c.type===14).every(c=>c.divider&&c.spacing===1));
 assert.doesNotMatch(card.components.at(-1).content,/Battle 1 of 1/);
 assert.equal(card.components[0].type,9);
 assert.match(card.components[0].accessory.media.url,/brendan-gen3\.png$/);
 const sections=card.components.slice(1).filter(c=>c.type===9);
 assert.equal(sections.length,3);
 assert.deepEqual(sections.map(s=>s.components[0].content.match(/^\*\*([^*]+)\*\*/)[1]),['Slugma • Lv. 18','Wingull • Lv. 18','Grovyle • Lv. 20']);
 assert.ok(sections.every(s=>s.accessory.type===11&&s.accessory.media.url.endsWith('.png')));
 assert.deepEqual(sections.map(s=>s.components[0].content.split('\n')[1]),[
  '**Type:** Fire','**Type:** Water / Flying','**Type:** Grass',
 ]);
 assert.match(sections[0].components[0].content,/\*\*Moves\*\*\n• Yawn\n• Smog\n• Ember\n• Rock Throw/);
 assert.ok(!card.components.some(c=>c.type===1));
});

test('trainer typings follow the selected generation and form, with separate Tera typing',()=>{
 const fire=Object.fromEntries([1,2,3].map(part=>['t-swsh-fire'+part,String(12344+part)]));
 const may=trainerMessage('may','emerald',origin,1,{emojiIds:fire});
 assert.equal(may.embeds[1].description.split('\n')[0],'**Type:** '+[1,2,3].map(part=>`<:rd_t_swsh_fire${part}:${12344+part}>`).join('\u2060'));
 const magnemite={name:'Magnemite',id:81,types:['electric','steel','na']};
 assert.deepEqual(battlePokemonTypes(magnemite,'bundle-rby'),['electric']);
 assert.deepEqual(battlePokemonTypes(magnemite,'crystal'),['electric','steel']);
 assert.deepEqual(battlePokemonTypes({name:'Baxcalibur',id:951},'bundle-sv'),['dragon','ice']);
 assert.deepEqual(battlePokemonTypes({name:'Slowpoke',form:1,types:['Psychic']},'the-indigo-disk-violet'),['psychic']);
 assert.deepEqual(battlePokemonTypes({name:'Ninetales (Alolan)'},'ultra-moon'),['ice','fairy']);
 assert.deepEqual(battlePokemonTypes({name:'Silvally',heldItem:'Water Memory'},'sun'),['water']);
 assert.deepEqual(battlePokemonTypes({name:'Rotom',id:10009},'platinum'),['electric','ghost']);
 assert.deepEqual(battlePokemonTypes({name:'Rotom',id:10009},'brilliant-diamond'),['electric','water']);
 const teddiursa=trainerMessage('katy','scarlet',origin).embeds[3].description;
 assert.match(teddiursa,/^\*\*Type:\*\* Normal\n/);
 assert.match(teddiursa,/\*\*Tera type:\*\* Bug/);
});

test('trainer portrait chooses game variant and omits unknown art',()=>{
 assert.match(trainerSprite('Brendan','ruby'),/brendan-gen3rs\.png$/);
 assert.match(trainerSprite('May','emerald'),/may-gen3\.png$/);
 assert.match(trainerSprite('Blue','firered'),/blue-gen3\.png$/);
 assert.match(trainerSprite('Nemona','violet'),/nemona-v\.png$/);
 assert.equal(trainerSprite('Unmapped trainer','emerald'),null);
 assert.equal(trainerSprite('Brendan','black'),null);
});

test('HGSS leaders reconcile the gym battle and scheduled rematch against city references',()=>{
 const game='bundle-hgss';
 const schedules={falkner:'Saturday morning',bugsy:'Thursday daytime',whitney:'Saturday daytime',morty:'Tuesday night',
  chuck:'Wednesday night',jasmine:'Wednesday daytime',pryce:'Monday morning',clair:'Friday night',
  brock:'Saturday night',misty:'Wednesday morning','lt-surge':'Friday morning',erika:'Sunday morning',janine:'Monday daytime',
  sabrina:'Sunday daytime',blaine:'Tuesday daytime',blue:'Sunday night'};
 for(const [name,schedule] of Object.entries(schedules)){
  const records=trainerRecords(name,game);
  assert.equal(records.length,name==='clair'?3:2,name);
  const [first]=records;
  const rematch=records.at(-1);
  assert.match(first.choiceLabel??first.battleLabel,/^First Battle/);
  assert.ok(!first.callWindow);
  assert.equal(rematch.battleLabel,'Rematch — Fighting Dojo, Saffron City');
  assert.equal(rematch.callWindow.day+' '+rematch.callWindow.period,schedule);
  assert.deepEqual(rematch.editions,['heartgold','soulsilver']);
  assert.ok(first.reference&&rematch.reference);
  assert.ok(rematch.t.extraSources.includes('https://pokemondb.net/heartgold-soulsilver/gym-rematch'));
 }
 const blue=trainerRecords('blue',game);
 assert.deepEqual(trainerRecords('gym-leader-blue',game),blue);
 assert.deepEqual(selectedTrainerRecords('blue',game,'reference:d20e5529246b988c'),[blue[1]]);
 const card=withGuideControls(trainerMessage('blue',game,origin,2),'trainer','blue',game,owner,origin).components[0];
 assert.match(card.components[0].components[0].content,/Pokégear call window\*\* · Sunday night \(00:00–03:59 or 20:00–23:59 in-game\)/);
 const [menu]=card.components.at(-1).components;
 assert.deepEqual(menu.options.map(option=>option.label),['First Battle — Viridian Gym','Rematch — Fighting Dojo, Saffron City · Sunday night']);
});

test('Johto Dojo rematches agree with the Pokégear guide and follow their prerequisites',async()=>{
 const result=await browseTrainer('clair','bundle-hgss');
 const options=trainerMenu(result,'Choose a battle').options;
 assert.deepEqual(options.map(option=>option.label),[
  'First Battle — Blackthorn Gym','Multi Battle with Lance — Dragon’s Den',
  'Rematch — Fighting Dojo, Saffron City · Friday night',
 ]);
 const rematch=await chooseTrainerOption(result,'Choose a battle',options[2].value);
 assert.match(headline(rematch),/Pokégear call window\*\* · Friday night/);
 assert.match(headline(rematch),/Requires the Earth Badge/);
 assert.match(headline(rematch),/First team up with Silver to defeat Clair and Lance/);
 const [gear]=pokegearMessage(origin,owner,{view:'gyms',leader:'Clair'}).embeds;
 assert.match(gear.description,/Enter the Hall of Fame/);
 assert.match(gear.fields[0].value,/First team up with Silver to defeat Clair and Lance/);
 assert.match(gear.fields[1].value,/Friday night[\s\S]*Requires the Earth Badge/);
 for(const game of ['heartgold','soulsilver']){
  const chuck=trainerRecords('chuck',game).find(row=>row.callWindow);
  assert.equal(chuck.t.team.at(-1).ability,'Water Absorb');
  assert.equal(chuck.t.source,'https://bulbapedia.bulbagarden.net/wiki/Chuck#Rematch');
 }
});

test('Johto Gym battles show edition-specific requirements, floors, and complete teams',()=>{
 for(const game of ['gold','silver','crystal','heartgold','soulsilver']){
  const morty=trainerRecords('morty',game)[0];
  assert.equal(morty.t.encounterLocation,'Ecruteak Gym');
  assert.equal(Boolean(morty.t.condition?.includes('Burned Tower')),game!=='gold'&&game!=='silver');
  assert.equal(morty.t.team.length,4);
  assert.ok(morty.t.team.every(mon=>mon.moves.length===4));
 }
 const [classic]=trainerRecords('cooltrainer-cody','crystal');
 assert.equal(classic.t.encounterLocation,'Blackthorn Gym, 2F');
 assert.deepEqual(classic.t.team.map(mon=>[mon.name,mon.level]),[['Horsea',34],['Seadra',36]]);
 const [remake]=trainerRecords('ace-trainer-cody','soulsilver');
 assert.equal(remake.t.encounterLocation,'Blackthorn Gym, second platform');
 assert.equal(remake.t.reward,2220);
 assert.deepEqual(remake.t.team.map(mon=>[mon.name,mon.level]),[['Horsea',35],['Seadra',37]]);
 const [clair]=trainerRecords('clair','heartgold');
 assert.deepEqual(clair.t.team.slice(1,3).map(mon=>mon.moves[1].name),['Fire Blast','Aqua Tail']);
 assert.equal(clair.t.team.at(-1).heldItem,'Sitrus Berry');
 assert.equal(trainerRecords('twins-amy-may','heartgold')[0].t.battleKind,'Double Battle');
 assert.equal(trainerRecords('twins-amy-may','gold')[0].t.battleKind,'Gym Trainer Battle');
});

test('Kanto Dojo rematches show the published progression and retain the initial Gym battles',async()=>{
 for(const game of ['heartgold','soulsilver','bundle-hgss']){
  const [gym,dojo]=trainerRecords('janine',game);
  assert.match(gym.battleLabel,/^First Battle.*Fuchsia Gym/);
  assert.match(dojo.t.condition,/Route 22 entrance/);
  assert.equal(dojo.t.encounterLocation,'Fighting Dojo, Saffron City');
 }
 const blue=await browseTrainer('blue','bundle-hgss');
 const rematch=await chooseTrainerOption(blue,'Choose a battle',trainerMenu(blue,'Choose a battle').options[1].value);
 assert.match(headline(rematch),/Requires the Earth Badge/);
 assert.match(headline(rematch),/Show her a Pokémon with maximum friendship any time/);
 assert.match(headline(rematch),/four Full Restores/);
 const [gear]=pokegearMessage(origin,owner,{view:'gyms',leader:'Blue'}).embeds;
 assert.match(gear.fields[0].value,/seven massages.*15:00 to 16:00/);
 assert.match(gear.fields[1].value,/Sunday night/);
 const sabrina=trainerRecords('sabrina','soulsilver').find(row=>row.callWindow);
 assert.equal(sabrina.t.team[0].ability,'Synchronize');
 assert.equal(sabrina.t.team.find(mon=>mon.name==='Jynx').ability,'Forewarn');
 assert.ok(sabrina.t.team.find(mon=>mon.name==='Mr. Mime').moves.some(move=>move.name==='Skill Swap'));
});

test('Kanto Gym records keep their venue, format and trainer identity across the Johto releases',()=>{
 for(const game of ['gold','silver','crystal','heartgold','soulsilver']){
  const [parker,...duplicates]=trainerRecords('sailor-parker',game);
  assert.equal(duplicates.length,0);
  assert.deepEqual(trainerRecords('swimmer-parker',game),[parker]);
  assert.equal(parker.t.name,game==='heartgold'||game==='soulsilver'?'Sailor Parker':'Swimmer Parker');
  assert.equal(parker.t.encounterLocation,'Cerulean Gym');
  assert.deepEqual(trainerRecords('camper-jerry',game).map(row=>row.t.encounterLocation),['Pewter Gym']);
  assert.deepEqual(trainerRecords('twins-jo-zoe',game).map(row=>row.t.encounterLocation),['Celadon Gym']);
 }
 const [blaine,rematch]=trainerRecords('blaine','heartgold');
 assert.match(blaine.battleLabel,/Cinnabar Gym, Seafoam Islands/);
 assert.match(rematch.choiceLabel,/Fighting Dojo.+Tuesday daytime/);
 const [pair]=trainerRecords('double-team-elan-ida','soulsilver');
 assert.equal(pair.battleLabel,'Double Battle — Viridian Gym');
 assert.deepEqual(pair.t.team.map(mon=>mon.name),['Porygon2','Azumarill']);
 const [ruben]=trainerRecords('camper-ruben','bundle-lgpe');
 assert.equal(ruben.key,'kanto-route-16');
 assert.deepEqual(ruben.t.team.map(mon=>[mon.name,mon.level]),[['Psyduck',35],['Psyduck',35]]);
 assert.ok(ruben.t.team.every(mon=>mon.moves.some(move=>move.name==='Psybeam')));
 for(const [game,levels] of [['gold',[35,37,41]],['crystal',[34,36,40]],['heartgold',[40,44,38,50]]]){
  const jose=trainerRecords('bird-keeper-jose',game);
  assert.deepEqual(jose.map(row=>row.t.team[0].level),levels);
  assert.equal(jose[0].battleLabel,'First Battle — Kanto Route 27');
  assert.match(jose[0].t.condition,/Surf and Whirlpool/);
  assert.ok(jose.slice(1).every(row=>row.t.condition.includes('Saturday night')));
 }
});

test('Johto reconciles the Mahogany headquarters floors and Mt. Mortar’s single Kiyo lookup',()=>{
 for(const game of ['gold','silver','crystal','heartgold','soulsilver']){
  const [kiyo,...duplicates]=trainerRecords('blackbelt-kiyo',game);
  assert.equal(duplicates.length,0);
  assert.match(kiyo.choiceLabel,/Mt. Mortar, B1F/);
  assert.match(kiyo.t.condition,/Tyrogue/);
  assert.deepEqual(kiyo.t.team.map(mon=>mon.moves[0].name),game==='heartgold'||game==='soulsilver'?
   ['Focus Energy','Vacuum Wave']:['Jump Kick','Mach Punch']);
  const guards=trainerRecords('team-rocket-grunt',game).filter(row=>row.key==='team-rocket-hq');
  assert.equal(guards.length,8);
  assert.equal(guards.filter(row=>row.t.condition.includes('Persian statue')).length,2);
  assert.ok(guards.some(row=>row.t.encounterLocation==='Team Rocket HQ, B3F'&&row.t.team[0].name==='Raticate'));
  assert.ok(trainerRecords('scientist-mitch',game).some(row=>row.t.encounterLocation==='Team Rocket HQ, B3F'));
 }
});

test('Sinnoh keeps the published rematch order, trainer aliases and paired restaurant teams',()=>{
 for(const game of ['diamond','pearl','brilliant-diamond','shining-pearl']){
  const william=trainerRecords('artist-william',game);
  assert.equal(william.length,4);
  assert.deepEqual(trainerRecords('artist-kevin',game),william);
  if(!['brilliant-diamond','shining-pearl'].includes(game))continue;
  assert.deepEqual(william.map(row=>row.t.name),['William','Kevin','Kevin','Kevin']);
  assert.deepEqual(william.map(row=>row.t.team[0].level),[17,29,37,57]);
  const helen=trainerRecords('battle-girl-helen',game);
  assert.deepEqual(helen.map(row=>row.t.team[1].name),['Machop','Machop','Machoke','Machamp']);
  assert.equal(trainerRecords('gentleman-jeremy',game).at(-1).t.team[0].level,60);
  assert.equal(trainerRecords('battle-girl-tylor',game)[0].t.encounterLocation,'Iron Island, B2F 2');
  const restaurant=trainerRecords('madame-rebecca',game);
  assert.deepEqual(restaurant,trainerRecords('gentleman-leonardo',game));
  assert.deepEqual(restaurant[0].t.team.map(mon=>mon.trainer),['Madame Rebecca','Madame Rebecca','Gentleman Leonardo','Gentleman Leonardo']);
  const lake=trainerRecords('team-galactic-grunt',game).filter(row=>row.key==='lake-verity');
  assert.ok(lake.some(row=>row.t.team.map(mon=>mon.name).join(',')==='Stunky,Glameow'));
  assert.ok(lake.length>1);
 }
});

test('Sinnoh uses the published rival branches and Galactic moves in both remakes and Platinum',()=>{
 for(const game of ['brilliant-diamond','shining-pearl']){
  const locations=['hearthome-city','pastoria-city','canalave-city'];
  const barry=trainerRecords('barry',game).filter(row=>locations.includes(row.key));
  assert.equal(barry.length,9);
  const targets=barry.filter(row=>row.t.starter==='Chimchar');
  assert.deepEqual(targets.map(row=>row.t.team[1]).map(mon=>[mon.name,mon.level,mon.ability,mon.heldItem,mon.moves.map(move=>move.name)]),[
   ['Roselia',20,'Natural Cure',null,['Growth','Stun Spore','Leech Seed','Magical Leaf']],
   ['Roselia',26,'Natural Cure','Miracle Seed',['Growth','Stun Spore','Leech Seed','Magical Leaf']],
   ['Roselia',33,'Natural Cure','Big Root',['Growth','Stun Spore','Leech Seed','Giga Drain']],
  ]);
  assert.ok(targets.every(row=>row.t.team.find(mon=>mon.name==='Ponyta').moves.some(move=>move.name==='Growl')));
  assert.deepEqual(barry.filter(row=>row.t.starter==='Turtwig').map(row=>row.t.team.find(mon=>mon.name==='Roselia').level),[20,27,34]);
  assert.ok(barry.filter(row=>row.t.starter==='Piplup').every(row=>!row.t.team.some(mon=>mon.name==='Roselia')));
 }
 const cyrus=trainerRecords('cyrus','platinum').find(row=>row.key==='celestic-town');
 assert.deepEqual(cyrus.t.team.find(mon=>mon.name==='Golbat').moves.map(move=>move.name),['Air Cutter','Poison Fang','Supersonic','Bite']);
});

test('Sinnoh route rematches keep the verified team, stage and moves for each edition',()=>{
 for(const game of ['diamond','pearl','platinum','brilliant-diamond','shining-pearl']){
  const maya=trainerRecords('ace-trainer-maya',game);
  assert.deepEqual(trainerRecords('maya',game),maya);
  assert.deepEqual(maya.map(row=>row.t.battleKind),['First Battle','First Rematch','Second Rematch Onward']);
  assert.equal(maya.at(-1).t.team[1].name,game==='platinum'?'Gardevoir':'Alakazam');
  assert.ok(maya.every(row=>row.t.team.every(mon=>mon.moves.length>0)));
  if(!['brilliant-diamond','shining-pearl'].includes(game))continue;
  const helen=trainerRecords('battle-girl-helen',game)[2].t.team;
  assert.deepEqual(helen[0].moves.map(move=>move.name),['Fire Punch','Thunder Punch','Ice Punch','Low Kick']);
  assert.equal(helen[1].ability,'No Guard');
  const kevin=trainerRecords('artist-kevin',game).slice(1);
  assert.ok(kevin.every(row=>row.t.team.every(mon=>mon.moves.length===4)));
  assert.equal(kevin.at(-1).t.team[1].moves.at(-1).name,'Head Smash');
  const jeremy=trainerRecords('gentleman-jeremy',game).at(-1);
  assert.deepEqual(jeremy.t.team[0].moves.map(move=>move.name),['Hyper Voice','Chatter','Confide','Roost']);
  const jennifer=trainerRecords('pokemon-breeder-jennifer',game);
  assert.deepEqual(jennifer.map(row=>row.t.reward),[1088,1624,1976,2756]);
  assert.equal(jennifer[0].t.team.find(mon=>mon.name==='Budew').level,15);
  assert.ok(jennifer.slice(1).every(row=>row.t.condition.includes('Vs. Seeker')));
  const oliver=trainerRecords('youngster-oliver',game);
  assert.equal(oliver.length,1);
  assert.equal(oliver[0].t.encounterLocation,'Lost Tower, 2F');
  assert.equal(oliver[0].t.team.find(mon=>mon.name==='Kricketune').level,16);
 }
});

test('Tuber Jared keeps all three battles and uses the sea forms from each edition',()=>{
 for(const game of ['diamond','pearl','platinum','brilliant-diamond','shining-pearl']){
  const rows=trainerRecords('tuber-jared',game);
  assert.equal(rows.length,3);
  const remakes=game==='brilliant-diamond'||game==='shining-pearl';
  assert.deepEqual(rows.map(row=>row.t.battleKind),['First Battle','First Rematch',remakes?'Second Rematch Onward':'Second Rematch']);
  assert.ok(rows.slice(1).every(row=>row.t.condition.includes('Vs. Seeker')));
  for(const [index,{t}] of rows.entries()){
   const gastrodon=index===2;
   const species=gastrodon?'Gastrodon':'Shellos';
   const eastCount=game==='platinum'||remakes?2:0;
   assert.deepEqual(t.team.map(mon=>mon.name),[0,1,2].map(slot=>species+(slot<eastCount?' (East Sea)':' (West Sea)')));
   assert.ok(t.team.every(mon=>mon.moves.length===4&&mon.id===(gastrodon?423:422)));
   for(const mon of t.team.slice(0,eastCount)){
    assert.match(mon.sprite,gastrodon?/gastrodon-east\.png$/:/shellos-east\.png$/);
   }
  }
 }
});

test('Sinnoh waterway records preserve the localized trainer title and verified partner conditions',()=>{
 assert.equal(choices([],'name','travis').filter(choice=>/^Fisher(?:man)? Travis$/.test(choice.name)).length,1);
 const [travis]=trainerRecords('fisher-travis','shining-pearl');
 assert.equal(travis.t.role,'Fisher');
 assert.equal(travis.t.reward,816);
 assert.equal(travis.t.team[2].name,'Shellos (West Sea)');
 const [classic]=trainerRecords('fisherman-travis','diamond');
 assert.equal(classic.t.role,'Fisherman');
 assert.equal(classic.t.encounterLocation,'Sinnoh Route 212, Southern area');
 const [trenton]=trainerRecords('tuber-trenton','platinum');
 assert.match(trenton.t.condition,/Surf.*Tuber Mariel.*Double Battle/);
 for(const game of ['diamond','pearl','platinum','brilliant-diamond','shining-pearl']){
  for(const [name,route] of [['vincent',220],['dillon',221],['sam',230]]){
   const swimmers=trainerRecords('swimmer-'+name,game).filter(row=>row.key==='sinnoh-route-'+route);
   assert.equal(swimmers.length,1);
   assert.equal(swimmers[0].t.role,'Swimmer');
  }
 }
 const [sam]=trainerRecords('swimmer-sam','shining-pearl');
 assert.deepEqual(sam.t.team.map(mon=>mon.moves.map(move=>move.name)),[
  ['Discharge','Aqua Ring','Hydro Pump','Thunder Wave'],['Discharge','Aqua Ring','Bubble Beam','Stockpile'],
 ]);
 assert.match(sam.t.condition,/National Pokédex.*Battle Tower/);
});

test('Wayward Cave shows the full Platinum Wayne party under one battle',()=>{
 const records=trainerRecords('youngster-wayne','platinum');
 assert.equal(records.length,1);
 assert.equal(records[0].choiceLabel,'First Battle — Wayward Cave, 1F');
 assert.deepEqual(records[0].t.team.map(mon=>[mon.name,mon.level]),[['Staravia',17],['Ponyta',20],['Shellos (West Sea)',20]]);
 assert.match(records[0].t.condition,/Lass Cassidy.*Double Battle.*Mira.*Multi Battle/);
 assert.ok(records[0].t.team.every(mon=>mon.moves.length===4));
});

test('Unova shows the Black 2 bow-room grunt and Nishino’s complete Clefairy set by mode',()=>{
 const bow=trainerRecords('team-plasma-grunt','black-2').find(row=>row.battle==='archive:black2_white2:343');
 assert.equal(bow.key,'plasma-frigate');
 assert.equal(bow.t.role,'Team Plasma Grunt');
 assert.match(bow.battleLabel,/Route 21, B1F \(bow entrance\), bottom left room/);
 assert.deepEqual(bow.t.team.map(mon=>[mon.name,mon.level,mon.ability]),[['Scraggy',46,'Moxie'],['Liepard',46,'Limber']]);
 assert.equal(bow.t.reward,1840);
 assert.equal(trainerRecords('team-plasma-grunt','white-2').some(row=>row.battle===bow.battle),false);
 const bowModes=unovaTrainerModes([bow],'team-plasma-grunt');
 assert.deepEqual(bowModes.modes.map(mode=>mode.value),['regular','challenge','easy']);
 assert.deepEqual(bowModes.records.map(row=>[row.mode,row.t.team[0].level,row.t.reward]),[
  ['regular',46,1840],['easy',42,1680],['challenge',50,2000],
 ]);
 for(const game of ['black-2','white-2']){
  const [nishino]=trainerRecords('nishino',game);
  const {records}=unovaTrainerModes([nishino],'nishino');
  assert.deepEqual(records.map(row=>[row.mode,row.t.team[0].level,row.t.reward]),[
   ['regular',16,1280],['easy',14,1120],['challenge',18,1440],
  ]);
  assert.ok(records.every(row=>row.t.team[0].moves.some(move=>move.name==='Follow Me')));
  assert.ok(records.every(row=>row.t.team[0].heldItem==='Leftovers'));
 }
});

test('Unova keeps story rematches in order, combines both opponents and displays trade scaling by mode',()=>{
 for(const game of ['black','white']){
  const gate=trainerRecords('bianca',game).filter(row=>row.key==='castelia-gate');
  assert.equal(gate.length,3);
  assert.ok(gate.every(row=>row.t.encounterLocation==='Castelia Gate on Route 4'));
 }
 const city=' — Driftveil City, west of the market';
 for(const [game,labels] of [
  ['black',['Rotation Battle'+city]],['white',['Triple Battle'+city]],
  ['black-2',['Rotation Battle — Unova Route 5','Triple Battle'+city]],
  ['white-2',['Triple Battle — Unova Route 5','Rotation Battle'+city]],
 ])assert.deepEqual(trainerRecords('motorcyclist-charles',game).map(row=>row.choiceLabel),labels);
 for(const game of ['black-2','white-2']){
  const zinzolin=trainerRecords('zinzolin',game);
  assert.deepEqual(zinzolin.map(row=>row.key),['lacunosa-town','opelucid-city','plasma-frigate','plasma-frigate']);
  assert.deepEqual(zinzolin[0].t.team.map(mon=>mon.trainer),['Zinzolin','Zinzolin','Team Plasma Grunt','Team Plasma Grunt']);
  assert.equal(zinzolin[2].t.team.length,6);
  assert.match(zinzolin[3].choiceLabel,/Giant Chasm, B2F/);
  const ingo=trainerRecords('ingo',game),emmet=trainerRecords('emmet',game);
  assert.deepEqual(ingo[0],emmet[0]);
  assert.deepEqual(ingo[0].t.team.map(mon=>[mon.name,mon.trainer]),[['Gurdurr','Ingo'],['Boldore','Emmet']]);
  assert.ok(ingo.some(row=>row.key==='battle-subway')&&emmet.some(row=>row.key==='battle-subway'));
  const {records,modes}=unovaTrainerModes(trainerRecords('diana',game),'diana');
  assert.deepEqual(modes.map(mode=>mode.value),['regular','challenge','easy']);
  assert.deepEqual(records.filter(row=>row.mode==='easy').map(row=>row.t.team.map(mon=>mon.level)),[[null],[null,58,58]]);
  assert.ok(records.every(row=>row.t.condition.includes('up to Lv. 100')));
  const cilan=trainerRecords('cilan',game);
  assert.deepEqual(cilan.filter(row=>row.key==='striaton-city').map(row=>row.t.team.map(mon=>mon.trainer)),[
   ['Cilan','Cilan','Cilan','Chili','Chili','Chili'],['Cilan','Cilan','Cilan','Cress','Cress','Cress'],
  ]);
  assert.equal(selectedTrainerRecords('cilan',game,'archive:black2_white2_pwt:12')[0].battle,'facility:pwt-cilan-world');
  assert.deepEqual(trainerRecords('nate',game).map(row=>row.t.starter),['Snivy','Tepig','Oshawott']);
  assert.match(trainerRecords('scientist-dudley',game)[0].t.condition,/fateful encounter Genesect/);
 }
});
test('Hoenn trainer results keep verified venues, rematch stages and faction-exclusive teams',()=>{
 const shelby=trainerRecords('expert-shelby','emerald');
 assert.deepEqual(shelby.map(row=>row.battleLabel),[
  'First Battle — Mt. Chimney','First Rematch — Mt. Chimney','Second Rematch — Mt. Chimney',
  'Third Rematch — Mt. Chimney','Fourth Rematch Onwards — Mt. Chimney',
 ]);
 assert.match(shelby[0].t.condition,/After visiting Lavaridge Town/);
 assert.equal(trainerRecords('fisherman-ronald','ruby')[0].t.encounterLocation,'Hoenn Route 132');
 assert.equal(trainerRecords('gentleman-tucker','emerald')[0].t.name,'Gentleman Micah');
 assert.equal(trainerRecords('micah','emerald').length,0);
 assert.equal(trainerRecords('naomi','emerald').length,0);
 assert.equal(trainerRecords('lady-anette','emerald')[0].t.name,'Lady Naomi');
 assert.equal(trainerRecords('sis-and-bro-rita-sam','sapphire').length,5);
 assert.deepEqual(choices([],'name','Austina').map(option=>option.name),['Cooltrainer Austina','Tuber Austina']);
 for(const [edition,faction,ace] of [['omega-ruby','Magma','Weezing'],['alpha-sapphire','Aqua','Muk']]){
  const key=`team-${faction.toLowerCase()}-grunt`;
  const rows=trainerRecords(key,edition);
  assert.ok(rows.some(row=>row.choiceLabel===`Horde Battle — Team ${faction} Hideout`&&row.t.team.length===5));
  assert.ok(rows.some(row=>row.key==='seafloor-cavern'&&row.t.team.length===1&&row.t.team[0].name===ace));
  assert.ok(rows.every(row=>row.t.name.startsWith(`Team ${faction}`)));
 }
});

test('Hoenn’s Battle Resort offers all seven daily lineups per trainer and Sea Mauville shows its rooms',()=>{
 for(const game of ['omega-ruby','alpha-sapphire']){
  for(const [name,section] of [['aroma-lady-carnation','lower'],['rich-boy-antoin','lower'],['fairy-tale-girl-josephine','lower'],
   ['poke-maniac-kelvin','upper'],['bug-maniac-felix','upper']]){
   const rows=trainerRecords(name,game);
   assert.equal(rows.length,7);
   assert.equal(new Set(rows.map(row=>row.choiceLabel)).size,7);
   assert.ok(rows.every(row=>row.t.encounterLocation===`Battle Resort, ${section} section`&&
    row.t.team.length===4&&row.t.condition.includes('once per day')));
  }
  for(const [name,venue] of [['tuber-charlie','outside'],['sailor-duncan','outside'],['scall-ion','Room 1'],['lois-hal','inside']]){
   const rows=trainerRecords(name,game);
   assert.equal(rows.length,venue==='outside'?1:venue==='Room 1'?4:5);
   assert.ok(rows.every(row=>row.t.encounterLocation===`Sea Mauville, ${venue}`));
  }
 }
});

test('Hoenn remake cards retain only the playable Sea Mauville stages and one battle per swimmer',()=>{
 const party=row=>row.t.team.map(mon=>[mon.name,mon.level]);
 for(const game of ['omega-ruby','alpha-sapphire','bundle-oras']){
  const sisters=trainerRecords('scall-ion',game);
  assert.deepEqual(sisters.map(party),[
   [['Chingling',29],['Kirlia',28]],[['Chimecho',41],['Gardevoir',40]],
   [['Chimecho',45],['Gardevoir',44]],[['Chimecho',51],['Gardevoir',50]],
  ]);
  assert.match(sisters[0].t.condition,/Dive.*Mind Badge/);
  assert.match(sisters[2].choiceLabel,/^Second Double Battle Rematch .*Rain Badge/);
  assert.deepEqual(sisters.map(row=>row.t.reward),[1232,1760,1936,2200]);
  assert.ok(sisters.every(row=>row.t.team.every(mon=>!mon.learnset&&mon.moves.length===4)));
  assert.deepEqual(sisters[2].t.team[1].moves.map(move=>move.name),['Imprison','Future Sight','Psychic','Captivate']);
  assert.match(sisters[2].t.condition,/5% chance to receive a Dawn Stone/);
  const [duncan]=trainerRecords('sailor-duncan',game);
  assert.deepEqual(duncan.t.team[0].moves.map(move=>move.name),['Brine','Haze','Astonish','Water Pulse']);
  const couple=trainerRecords('lois-hal',game);
  assert.deepEqual(couple.map(row=>row.t.reward),[1856,2176,2624,2880,3264]);
  assert.match(couple.at(-1).t.condition,/10% chance to receive a Destiny Knot/);
  for(const [name,route,team] of [
   ['swimmer-david',109,[['Corphish',26],['Carvanha',26]]],
   ['swimmer-franklin',133,[['Whiscash',38],['Seadra',36]]],
   ['swimmer-sheryl',133,[['Luvdisc',36],['Pelipper',38]]],
  ]){
   const rows=trainerRecords(name,game);
   assert.equal(rows.length,1);
   assert.equal(rows[0].t.encounterLocation,`Hoenn Route ${route}`);
   assert.deepEqual(party(rows[0]),team);
   assert.ok(rows[0].t.team.every(mon=>mon.moves.length===4&&!mon.learnset));
  }
 }
});

test('Hoenn Route 133 trainer lookups share their original and remake fights',()=>{
 for(const game of ['ruby','sapphire','emerald','omega-ruby','alpha-sapphire']){
  for(const name of ['swimmer-franklin','swimmer-debra','swimmer-linda','ace-trainer-warren']){
   const rows=trainerRecords(name,game);
   assert.equal(rows.length,1);
   assert.equal(rows[0].key,'hoenn-route-133');
   assert.ok(rows[0].t.team.every(mon=>!mon.learnset&&mon.moves.length===4));
  }
  assert.deepEqual(trainerRecords('cooltrainer-warren',game),[]);
 }
 assert.deepEqual(trainerRecords('linda','emerald'),[]);
 assert.equal(trainerRecords('swimmer-franklin','bundle-oras')[0].t.reward,576);
 assert.deepEqual(trainerRecords('ace-trainer-warren','bundle-oras')[0].t.team.map(mon=>mon.name),['Lairon','Manectric','Alakazam']);
 assert.deepEqual(trainerRecords('cooltrainer-warren','firered').map(row=>row.key),['viridian-city']);
 assert.ok(choices([],'name','franklin').some(choice=>choice.name==='Swimmer Franklin'&&choice.value==='swimmer-franklin'));
});

test('Hoenn rival branches and Sapphire Matt display the published move corrections',()=>{
 for(const [games,key,starter,moves] of [
  [['ruby','sapphire'],'lilycove-city','Treecko',['Double Kick','Bulk Up','Sand-Attack','Peck']],
  [['omega-ruby','alpha-sapphire'],'hoenn-route-110','Torchic',['Mud-Slap','Foresight','Mud Shot','Bide']],
 ])for(const game of games)for(const rival of ['brendan','may']){
  const row=trainerRecords(rival,game).find(r=>r.key===key&&r.t.starter===starter);
  assert.deepEqual(row.t.team.at(-1).moves.map(move=>move.name),moves);
 }
 const [first,rematch]=trainerRecords('matt','sapphire');
 assert.deepEqual(first.t.team[1].moves.map(move=>move.name),['Tackle','Howl','Bite','Odor Sleuth']);
 assert.equal(rematch.t.encounterLocation,'Team Aqua Hideout');
 assert.deepEqual(rematch.t.team.map(mon=>mon.moves.map(move=>move.name)),[
  ['Bite','Focus Energy','Rage','Scary Face'],['Scary Face','Swagger','Bite','Odor Sleuth'],
  ['Crunch','Focus Energy','Rage','Scary Face'],
 ]);
});

test('Weather Institute remake cards show the order, floors and optional Grunt battle',()=>{
 for(const [game,faction,admin] of [['omega-ruby','magma','tabitha'],['alpha-sapphire','aqua','shelly']]){
  const grunts=trainerRecords(`team-${faction}-grunt`,game).filter(row=>row.t.encounterLocation==='Weather Institute');
  assert.equal(grunts.length,4);
  assert.match(grunts[0].t.condition,/east of the beds on 1F/);
  assert.match(grunts[1].t.condition,/north of the first Grunt on 1F/);
  assert.match(grunts[2].t.condition,/south of the stairs on 2F/);
  assert.match(grunts[3].t.condition,/Optional battle on 2F.*south side of the table/);
  assert.deepEqual(grunts[0].t.team.map(mon=>mon.level),game==='omega-ruby'?[29,29]:[28,28]);
  const fight=trainerRecords(admin,game).find(row=>row.key==='hoenn-route-119');
  assert.match(fight.t.condition,/2F during the takeover.*gives you Castform/);
  assert.ok(fight.t.extraSources.some(source=>source.includes('thonky.com')));
  assert.ok(fight.t.extraSources.some(source=>source.includes('serebii.net')));
 }
});

test('Sevii battles distinguish the tower exterior, Japanese course and postgame rematches',()=>{
 for(const name of ['psychic-dario','psychic-rodette']){
  const rows=trainerRecords(name,'bundle-frlg');
  assert.deepEqual(rows.map(row=>row.battleLabel),[
   'First Battle — Trainer Tower, exterior','Rematch (after delivering the Sapphire to Celio) — Trainer Tower, exterior',
  ]);
  assert.ok(rows.every(row=>row.t.team.every(mon=>mon.moves.length)));
  assert.equal(trainerRecords(name,'bundle-lgpe').length,0);
 }
 const [first]=trainerRecords('shokichi','bundle-frlg');
 assert.equal(first.battleLabel,'Japanese default · 1F — Trainer Tower');
 assert.deepEqual(first.t.team.map(mon=>[mon.name,mon.level]),[['Raticate',null],['Golbat',null]]);
 assert.match(first.t.condition,/match your highest-level Pokémon/);
 assert.match(trainerRecords('cool-couple-lex-nya','bundle-frlg')[1].battleLabel,/Double Battle Rematch.*Sevault Canyon/);
 assert.equal(trainerRecords('ruin-maniac-lawson','bundle-frlg')[0].t.encounterLocation,'Lost Cave');
});

test('Sinnoh distinguishes companion teams, weekend opponents and the Fight Area Multi Battle',()=>{
 for(const name of ['dawn','lucas']){
  assert.equal(trainerRecords(name,'diamond').length,0);
  assert.equal(trainerRecords(name,'platinum').length,0);
  const battles=trainerRecords(name,'bundle-bdsp');
  assert.equal(battles.length,6);
  for(const order of [1,2]){
   const stage=battles.filter(row=>row.t.order===order);
   assert.equal(new Set(stage.map(row=>row.battle)).size,1);
   assert.deepEqual(stage.map(row=>row.t.starter),['Turtwig','Chimchar','Piplup']);
   assert.ok(stage.every(row=>row.t.team.length===6&&row.t.team.every(mon=>mon.moves.length)));
  }
  assert.match(battles[3].t.condition,/Hall of Fame 10 times/);
 }
 for(const name of ['flint','volkner']){
  const rows=trainerRecords(name,'platinum');
  const multi=rows.find(row=>row.key==='fight-area');
  assert.match(multi.battleLabel,/Multi Battle/);
  assert.deepEqual([...new Set(multi.t.team.map(mon=>mon.trainer))].sort(),['Flint','Volkner']);
  assert.equal(multi.t.team.length,6);
  assert.ok(multi.t.team.every(mon=>mon.moves.length));
 }
 assert.match(trainerRecords('cheryl','platinum')[0].battleLabel,/Battleground/);
 assert.equal(trainerRecords('team-galactic-grunt','diamond').length,trainerRecords('galactic-grunt','diamond').length);
});

test('Sinnoh Gym Leaders show their first battle and the distinct remake rematch once per edition',()=>{
 const gyms=[
  ['roark','Oreburgh','Stone Sticker A',8928],['maylene','Veilstone','Burning Sticker B',9176],
  ['crasher-wake','Pastoria','Cool Sticker A',8928],['byron','Canalave','Stone Sticker B',8928],
  ['candice','Snowpoint','Cool Sticker B',8928],['volkner','Sunyshore','Spark Sticker C',9300],
 ];
 for(const [name,city,sticker,prize] of gyms){
  for(const game of ['diamond','pearl','platinum','brilliant-diamond','shining-pearl']){
   const remakes=game==='brilliant-diamond'||game==='shining-pearl';
   const records=trainerRecords(name,game).filter(row=>row.key===city.toLowerCase()+'-city');
   assert.equal(records.length,remakes?2:1,`${name} in ${game}`);
   assert.equal(records[0].t.encounterLocation,city+' Gym'+(remakes&&name==='byron'?', 4F':''));
   assert.ok(records.every(row=>row.t.team.every(mon=>mon.ability&&mon.moves.length)));
   if(!remakes)continue;
   const rematch=records[1].t;
   assert.equal(rematch.reward,prize);
   assert.match(rematch.condition,/once per day after entering the Hall of Fame and obtaining the National Pokédex/);
   assert.ok(rematch.condition.includes(sticker));
   assert.ok(rematch.team.length===6&&rematch.team.every(mon=>mon.heldItem));
   if(name==='byron'){
    assert.equal(rematch.team.find(mon=>mon.name==='Aggron').level,71);
    assert.match(rematch.condition,/Lv\. 72 in game version 1\.0\.0/);
   }
  }
 }
});

test('Platinum Gym Leaders keep the initial fight before the daily Battleground rematch',()=>{
 for(const name of ['roark','gardenia','fantina','maylene','crasher-wake','byron','candice','volkner']){
  const battles=trainerBattles(trainerRecords(name,'bundle-platinum'));
  assert.match(battles[0].label,/Gym Battle — .* Gym$/);
  assert.equal(battles.at(-1).label,'Postgame Rematch — Battleground, Survival Area');
  assert.equal(battles.length,name==='volkner'?3:2);
  const [record]=battles.at(-1).records;
  assert.match(record.t.condition,/After completing the Stark Mountain story\. Available once per day/);
  assert.equal(record.t.team.length,5);
  if(name==='volkner')assert.equal(battles[1].label,'Multi Battle with Flint — Fight Area');
 }
 assert.equal(choices([],'name','wake').filter(choice=>choice.value==='crasher-wake').length,1);
});

test('Sinnoh Gym Trainers keep published rooms, prizes, localized titles and Shellos forms',()=>{
 const [tiera]=trainerRecords('school-kid-tiera','platinum');
 assert.equal(tiera.t.encounterLocation,'Sunyshore Gym, first room');
 assert.equal(tiera.t.condition,'Can use a Hyper Potion.');
 assert.equal(trainerRecords('school-kid-forrest','platinum')[0].t.encounterLocation,'Sunyshore Gym, second room');
 for(const [name,game,venue,prize] of [
  ['ace-trainer-savannah','platinum','Snowpoint Gym',2520],
  ['worker-gerardo','brilliant-diamond','Canalave Gym, 3F',1392],
  ['black-belt-david','shining-pearl','Canalave Gym, 3F',1024],
 ]){
  const [record]=trainerRecords(name,game);
  assert.equal(record.t.encounterLocation,venue);
  assert.equal(record.t.reward,prize);
 }
 for(const name of ['walter','erick']){
  const [original]=trainerRecords('fisher-'+name,'diamond');
  const [remake]=trainerRecords('fisherman-'+name,'brilliant-diamond');
  assert.equal(original.t.role,'Fisherman');
  assert.equal(remake.t.role,'Fisher');
  assert.equal(choices([],'name','fisher '+name)[0].value,'fisherman-'+name);
 }
 const [samson]=trainerRecords('sailor-samson','shining-pearl');
 assert.deepEqual(samson.t.team.map(mon=>mon.name),['Shellos (West Sea)','Wingull','Shellos (East Sea)']);
 assert.equal(samson.t.team[0].id,422);
 assert.equal(samson.t.team[2].id,422);
 assert.match(samson.t.team[2].sprite,/shellos-east\.png$/);
});

test('Kalos preserves story order, changing class titles and complete paired opponents',()=>{
 const lysandre=trainerRecords('lysandre','x');
 assert.deepEqual(lysandre.map(row=>row.t.role),['Team Flare','Team Flare','Team Flare Boss']);
 assert.match(lysandre.at(-1).t.condition,/Mega Evolves Gyarados/);
 const korrina=trainerRecords('korrina','x');
 assert.deepEqual(korrina.slice(0,3).map(row=>row.t.role),['Gym Leader','Gym Leader','Successor']);
 assert.match(korrina[2].choiceLabel,/Tower of Mastery/);
 assert.equal(trainerRecords('emma','y').length,8);
 assert.deepEqual(trainerRecords('essentia','y'),trainerRecords('emma','y'));
 const [first,second,last]=trainerRecords('tierno','x');
 assert.match(first.battleLabel,/Route 5/);
 assert.deepEqual(second.t.team.map(mon=>mon.trainer),['Tierno','Trevor','Trevor']);
 assert.match(last.battleLabel,/Route 19/);
 assert.ok(trainerRecords('bryony','x')[0].t.team.some(mon=>mon.trainer==='Celosia'));
 const admins=trainerRecords('team-flare-admin','y');
 assert.equal(admins.length,9);
 assert.equal(admins.filter(row=>row.t.team.some(mon=>mon.trainer==='Team Flare Grunt')).length,3);
});

test('Kalos uses a single lookup for the same trainer and a single card for shared battles',()=>{
 for(const [qualified,alias] of [['youngster-aidan','aidan'],['lass-anna','anna'],['team-flare-grunt','grunt'],
  ['lumiose-gang-member-eris','eris'],['lumiose-gang-member-sedna','sedna'],['lumiose-gang-member-nix','nix']]){
  for(const game of ['x','y']){
   const names=namesFor('trainer',game);
   assert.ok(names.includes(qualified));
   assert.ok(!names.includes(alias));
   assert.deepEqual(trainerRecords(alias,game),trainerRecords(qualified,game));
  }
 }
 for(const [name,levels,reward,ability] of [
  ['sky-trainer-gavin',[37,37,39],3900,'Flame Body'],
  ['sky-trainer-jeremy',[46,47,50],5000,'Unburden'],
 ]){
  const [battle,...copies]=trainerRecords(name,'bundle-xy');
  assert.equal(copies.length,0);
  assert.deepEqual(battle.editions,['x','y']);
  assert.match(battle.battleLabel,/^Sky Battle/);
  assert.deepEqual(battle.t.team.map(mon=>mon.level),levels);
  assert.ok(battle.t.team.some(mon=>mon.ability===ability));
  assert.equal(battle.t.reward,reward);
 }
 const grunts=trainerRecords('team-flare-grunt','bundle-xy');
 const cafe=grunts.filter(row=>row.key==='lysandre-cafe');
 assert.deepEqual(cafe.map(row=>row.t.team[0].name),['Scrafty','Liepard']);
 assert.ok(cafe.every(row=>row.t.reward===1840&&row.t.condition.includes('Psychic Badge')&&row.editions.length===2));
 const golbat=grunts.filter(row=>row.t.encounterLocation==='Lysandre Labs, B1F'&&row.t.team[0].name==='Golbat');
 assert.equal(golbat.length,1);
 assert.equal(golbat[0].t.team[0].ability,'Inner Focus');
 assert.ok(!grunts.some(row=>row.key==='flare-cafe'));
 for(const [name,species] of [['eris',['Pangoro','Bouffalant']],['sedna',['Mandibuzz']],['nix',['Druddigon','Krookodile']]]){
  const [confirmed,...copies]=trainerRecords('lumiose-gang-member-'+name,'bundle-xy')
   .filter(row=>row.verified&&row.t.encounterLocation==='Lysandre Labs, Hidden Floor');
  assert.equal(copies.length,0);
  assert.deepEqual(confirmed.t.team.map(mon=>mon.name),species);
  assert.ok(confirmed.t.team.every(mon=>!mon.learnset&&mon.moves.length===4));
 }
});

test('Kiloude City keeps each rival’s three starters in one daily rematch',()=>{
 for(const [name,player] of [['calem','Serena'],['serena','Calem']]){
  const records=trainerRecords(name,'bundle-xy').filter(row=>row.key==='kiloude-city');
  const [battle,...copies]=trainerBattles(records);
  assert.equal(copies.length,0);
  assert.equal(battle.label,'Daily Rematch — Kiloude City');
  assert.deepEqual(battle.records.map(row=>row.t.starter),['Chespin','Fennekin','Froakie']);
  assert.ok(battle.records.every(row=>row.t.condition.includes('If you play as '+player)&&
   row.t.condition.includes('Battle Maison')&&row.t.condition.includes('Absolite')));
  const vaporeon=battle.records.at(-1).t.team.find(mon=>mon.name==='Vaporeon');
  assert.deepEqual(vaporeon.moves.map(move=>move.name),['Hydro Pump','Aurora Beam','Quick Attack']);
 }
});

test('Kalos Gym Trainers show their rooms, verified teams, and battle requirements',()=>{
 const [arno]=trainerRecords('schoolboy-arno','bundle-xy');
 assert.deepEqual(arno.editions,['x','y']);
 assert.equal(arno.t.encounterLocation,'Lumiose Gym, 2F');
 assert.equal(arno.t.reward,1088);
 assert.match(arno.t.condition,/Bonnie’s quiz.*unavailable/);
 assert.equal(trainerRecords('rising-star-nelly','x')[0].t.encounterLocation,'Lumiose Gym, 3F');
 assert.equal(trainerRecords('furisode-girl-blossom','y')[0].t.encounterLocation,'Laverre Gym, Left room');
 const [brooke]=trainerRecords('pokemon-ranger-brooke','bundle-xy');
 assert.equal(brooke.t.team.at(-1).name,'Wormadam (Plant)');
 assert.deepEqual(brooke.t.team.at(-1).types,['Bug','Grass']);
 assert.equal(brooke.t.team.at(-1).learnset,false);
 assert.deepEqual(trainerRecords('pokemon-ranger-maurice','x')[0].t.team.map(mon=>mon.name),['Ferroseed','Lombre','Carnivine']);
 assert.match(trainerRecords('ace-trainer-imelda','x')[0].t.condition,/Talk to Wulfric in Pokémon Village/);
 const ramos=trainerRecords('ramos','x').find(row=>row.t.encounterLocation==='Coumarine Gym');
 assert.equal(ramos.t.reward,5440);
 assert.deepEqual(ramos.t.team[0].moves.map(move=>move.name),['Grass Knot','Acrobatics','Leech Seed']);
});

test('The Looker Bureau records Chalmers and Emma’s postgame weekly rematch',()=>{
 const [chalmers,...duplicates]=trainerRecords('butler-chalmers','bundle-xy');
 assert.equal(duplicates.length,0);
 assert.match(chalmers.t.condition,/Chapter 5/);
 assert.equal(chalmers.t.team[0].ability,'Keen Eye');
 assert.equal(chalmers.t.reward,4960);
 const emma=trainerRecords('essentia','bundle-xy');
 const [weekly,...copies]=emma.filter(row=>row.key==='looker-bureau');
 assert.equal(copies.length,0);
 assert.equal(emma.filter(row=>row.key!=='looker-bureau').length,7);
 assert.match(weekly.t.condition,/Tuesdays, Thursdays, and Saturdays/);
 assert.deepEqual(weekly.t.team.map(mon=>[mon.name,mon.level]),[['Crobat',73],['Malamar',75]]);
 assert.deepEqual(weekly.t.team[1].moves.map(move=>move.name),['Psycho Cut','Slash','Night Slash','Superpower']);
});

test('The Looker Cases keep the boulevard parties, station rematches and hotel battle in both Kalos editions',()=>{
 const game='bundle-xy';
 const team=row=>row.t.team.map(mon=>[mon.name,mon.level]);
 for(const [name,id,reward,party] of [
  ['preschooler-natalie',496,848,[['Swinub',53],['Bonsly',53]]],
  ['preschooler-lily',497,880,[['Igglybuff',55]]],
  ['schoolgirl-callie',498,1696,[['Rapidash',53],['Leavanny',53],['Kingler',53]]],
  ['schoolboy-macon',499,1792,[['Spiritomb',56]]],
 ]){
  const rows=trainerRecords(name,game),[row]=rows;
  assert.equal(rows.length,1);
  assert.deepEqual(row.editions,['x','y']);
  assert.deepEqual(team(row),party);
  assert.equal(row.t.reward,reward);
  assert.match(row.t.condition,/Chapter 2/);
  assert.match(row.choiceLabel,/South Boulevard, back alleys/);
  assert.ok(row.t.team.every(mon=>mon.ability&&mon.moves.length===4&&!mon.learnset));
  for(const edition of ['x','y'])assert.deepEqual(selectedTrainerRecords(name,game,'modern:'+edition+':'+id),[row]);
 }
 for(const [name,firstId,secondId,party] of [
  ['eris',500,516,[['Pangoro',56],['Bouffalant',56]]],
  ['sedna',501,517,[['Mandibuzz',58]]],
  ['nix',502,518,[['Druddigon',56],['Krookodile',56]]],
 ]){
  const key='lumiose-gang-member-'+name;
  const rows=trainerRecords(key,game),[first,second]=rows;
  assert.equal(rows.length,2);
  assert.deepEqual(team(first),party);
  assert.match(first.choiceLabel,/^First Looker Case Battle — Lumiose Station/);
  assert.match(second.choiceLabel,/^Looker Case Rematch — Lysandre Labs, Hidden Floor/);
  assert.match(first.t.condition,/Chapter 3/);
  assert.match(second.t.condition,/Chapter 5/);
  for(const edition of ['x','y']){
   assert.deepEqual(selectedTrainerRecords(key,game,'modern:'+edition+':'+firstId),[first]);
   assert.deepEqual(selectedTrainerRecords(key,game,'modern:'+edition+':'+secondId),[second]);
  }
 }
 const disguises=trainerRecords('emma',game).slice(0,3);
 assert.deepEqual(disguises.map(row=>row.t.encounterLocation),['North Boulevard','North Boulevard','South Boulevard']);
 for(const [index,row] of disguises.entries()){
  assert.match(row.t.condition,/Chapter 4/);
  assert.deepEqual(selectedTrainerRecords('emma',game,'lumiose-city:'+(index+1)+':lumiose-city'),[row]);
 }
 const malva=trainerRecords('malva',game);
 assert.deepEqual(malva.map(row=>row.key),['kalos-pokemon-league','hotel-richissime','battle-chateau']);
 const [,hotel]=malva;
 assert.equal(hotel.t.name,'Pokémon Trainer Malva');
 assert.deepEqual(team(hotel),[['Pyroar',63]]);
 assert.equal(hotel.t.team[0].ability,'Rivalry');
 assert.deepEqual(hotel.t.team[0].moves.map(move=>move.name),['Hyper Voice','Flamethrower','Wild Charge','Noble Roar']);
 assert.equal(hotel.t.reward,12600);
 assert.deepEqual(selectedTrainerRecords('malva',game,'modern:y:507'),[hotel]);
});

test('Kalos League battles show the published chambers and Route 7 uses one Artist Family lookup',()=>{
 const game='bundle-xy';
 for(const [name,chamber] of [
  ['malva','Blazing Chamber'],['siebold','Flood Chamber'],['wikstrom','Ironworks Chamber'],['drasna','Dragonmark Chamber'],
 ]){
  const [battle]=selectedTrainerRecords(name,game,'kalos-pokemon-league:1:elite-four');
  assert.deepEqual(battle.editions,['x','y']);
  assert.equal(battle.t.encounterLocation,chamber);
  assert.equal(battle.t.reward,13000);
  assert.match(battle.t.condition,/in any order/);
  if(name==='drasna')assert.deepEqual(battle.t.team.at(-1).moves.map(move=>move.name),[
   'Air Slash','Dragon Pulse','Flamethrower','Super Fang',
  ]);
 }
 const [diantha]=selectedTrainerRecords('diantha',game,'kalos-pokemon-league:1:pok-mon-league');
 assert.equal(diantha.t.encounterLocation,'Radiant Chamber');
 assert.match(diantha.t.condition,/Defeat all four Elite Four members/);
 assert.equal(diantha.t.reward,16320);
 const [artists,...copies]=trainerRecords('mona-paolo',game);
 assert.equal(copies.length,0);
 assert.equal(artists.t.name,'Artist Family Mona & Paolo');
 assert.equal(artists.t.reward,1792);
 assert.deepEqual(artists.t.team.map(mon=>mon.moves.map(move=>move.name)),[
  ['Helping Hand','Metal Claw','Gust','Clear Smog'],['Helping Hand','Pursuit','Confusion','Twister'],
 ]);
 assert.deepEqual(trainerRecords('artist-mona-paolo',game),[artists]);
 assert.deepEqual(selectedTrainerRecords('mona-paolo',game,'reference:5c7bcfb0316e75b7'),[artists]);
});

test('Kalos Battle Maison keeps fixed courses and both rosters for each Multi Battle matchup',()=>{
 const fixedTeams={nita:[3,3],evelyn:[4,4],dana:[6,6],morgan:[4,4]};
 for(const [name,sizes] of Object.entries(fixedTeams)){
  const key='battle-chatelaine-'+name;
  for(const game of ['x','y']){
   assert.ok(namesFor('trainer',game).includes(key));
   assert.ok(!namesFor('trainer',game).includes(name));
   assert.deepEqual(trainerRecords(name,game),trainerRecords(key,game));
  }
  const records=trainerRecords(key,'bundle-xy');
  const battles=trainerBattles(records);
  assert.equal(battles.length,6);
  assert.equal(new Set(battles.map(row=>row.label)).size,6);
  assert.ok(battles.every(row=>row.label.length<=100));
  assert.ok(records.every(row=>row.editions.join('/')==='x/y'&&row.verified));
  assert.deepEqual(records.slice(0,2).map(row=>row.t.team.length),sizes);
  assert.ok(records.every(row=>row.t.team.every(mon=>mon.level===50&&mon.moves.length===4)));
 }
 const records=name=>trainerRecords('battle-chatelaine-'+name,'bundle-xy');
 const matchups=[
  ['evelyn','dana','Evelyn & Dana','an AI partner'],
  ['evelyn','morgan','Evelyn & Morgan','a friend'],
  ['nita','morgan','Nita & Morgan','an AI partner'],
  ['nita','dana','Nita & Dana','a friend'],
 ];
 for(const [first,second,pair,partner] of matchups){
  const pools=name=>records(name).filter(row=>row.t.variableParty&&row.t.name.endsWith(pair));
  assert.equal(pools(first).length,2);
  assert.deepEqual(pools(first),pools(second));
  for(const row of pools(first)){
   assert.ok(row.t.condition.includes(partner));
   assert.match(row.t.condition,/Each Chatelaine uses two Pokémon randomly selected/);
   assert.equal(new Set(row.t.team.map(mon=>mon.trainer)).size,1);
  }
 }
 const [evelyn]=records('evelyn');
 assert.deepEqual(evelyn.t.team[0].possibleAbilities,['Vital Spirit','Anger Point']);
 assert.ok(evelyn.t.team[0].moves.some(move=>move.name==='Retaliate'));
 const [,dana]=records('dana');
 assert.equal(dana.t.team.find(mon=>mon.name==='Regice').heldItem,'Zoom Lens');
 assert.equal(dana.t.team.find(mon=>mon.name==='Registeel').moves[0].name,'Rock Polish');
 assert.ok(trainerRecords('morgan','black').every(row=>row.t.role==='Fisherman'));
});

test('Hoenn Battle Maison distinguishes Chatelaine courses and Wally’s two Resort rematches',()=>{
 const games=['omega-ruby','alpha-sapphire'];
 for(const name of ['nita','evelyn','dana','morgan']){
  const key='battle-chatelaine-'+name;
  for(const game of games){
   assert.ok(namesFor('trainer',game).includes(key));
   assert.ok(!namesFor('trainer',game).includes(name));
   assert.deepEqual(trainerRecords(name,game),trainerRecords(key,game));
  }
  const rows=trainerRecords(key,'bundle-oras');
  const kalos=trainerRecords(key,'bundle-xy');
  const battles=trainerBattles(rows);
  assert.equal(battles.length,6);
  assert.equal(new Set(battles.map(row=>row.label)).size,6);
  assert.ok(battles.every(row=>row.label.length<=100));
  assert.deepEqual(rows.map(row=>row.t.team),kalos.map(row=>row.t.team));
  for(const row of rows){
   assert.deepEqual(row.editions,games);
   assert.equal(row.key,'battle-maison');
   assert.equal(row.t.encounterLocation,'Battle Maison, Battle Resort');
   assert.match(row.t.condition,/Delta Episode.*S\.S\. Ticket from Norman.*S\.S\. Tidal/);
   assert.ok(row.verified);
  }
 }
 const wally=trainerRecords('wally','bundle-oras');
 assert.equal(wally.length,4);
 assert.ok(wally.every(row=>row.t.role==='Pokémon Trainer'));
 assert.match(wally[0].t.condition,/HM06 \(Rock Smash\)/);
 assert.match(wally[1].t.condition,/2F.*Dawn Stone/);
 assert.deepEqual(wally.map(row=>row.choiceLabel),['First Battle — Mauville City','Rival Battle — Victory Road',
  'Rematch 1 — Battle Maison','Rematch 2 onward — Battle Maison']);
 const [first,later]=wally.slice(2);
 assert.match(first.t.condition,/battle 50 of any Super Course/);
 assert.match(later.t.condition,/statue on 1F.*1% chance.*Ability Capsule/);
 assert.deepEqual([first,later].map(row=>row.t.team.at(-1).level),[66,81]);
 assert.deepEqual([first,later].map(row=>row.t.reward),[2640,3240]);
 assert.equal(selectedTrainerRecords('wally','bundle-oras','battle-maison:3:battle-maison').length,1);
});

test('Alola uses the published edition, progression, titles and teams for story opponents',()=>{
 for(const game of ['sun','moon','ultra-sun','ultra-moon']){
  const story=name=>trainerRecords(name,game).filter(row=>!row.t.roster);
  const dexio=story('dexio'),sina=story('sina'),lana=story('lana'),lusamine=story('lusamine');
  assert.equal(dexio.some(row=>row.key==='heahea-city'),game.endsWith('sun'));
  assert.equal(sina.some(row=>row.key==='heahea-city'),game.endsWith('moon'));
  const ultra=game.startsWith('ultra-');
  assert.equal(dexio.find(row=>row.key===(ultra?'poni-plains':'ancient-poni-path')).t.team[1].name,'Raichu (Alolan)');
  if(ultra){
   assert.match(dexio.at(-1).choiceLabel,/Route 16, Aether Foundation laboratory/);
   assert.equal(dexio.at(-1).t.team.at(-1).name,'Zygarde (10%)');
   assert.match(lusamine[1].t.condition,/first day of each month/);
   assert.equal(lusamine[1].t.team[0].level,68);
  }else{
   assert.match(lusamine[1].choiceLabel,/Ultra Deep Sea/);
   assert.match(lusamine[1].t.condition,/Sp\. Def \+1/);
  }
  assert.equal(lana.some(row=>row.key==='lush-jungle'),game==='ultra-moon');
  assert.equal(lana.at(-1).key,'brooklet-hill');
  assert.equal(lana.at(-1).t.team.at(-1).heldItem,'Waterium Z');
  assert.ok(lusamine.every(row=>row.t.role==='Aether President'&&row.t.team.every(mon=>mon.moves.length)));
  const gladion=story('gladion');
  assert.equal(gladion[0].t.role,'Team Skull');
  assert.equal(gladion.at(-1).t.role,'Pokémon Trainer');
  const moves=renderTrainerRecords([dexio.at(-1)],game,origin,1).embeds.at(-1).description;
  assert.match(moves,/\*\*Moves\*\*\n• /);
 }
 assert.ok(trainerRecords('sina','sun').some(row=>row.t.roster));
 for(const game of ['sun','moon','ultra-sun','ultra-moon']){
  const twins=trainerRecords('isa',game);
  assert.equal(twins.length,1);
  assert.equal(twins[0].t.name,'Twins Isa & Nico');
  assert.deepEqual(twins[0].t.team.map(mon=>mon.trainer),['Isa','Nico']);
  assert.deepEqual(trainerRecords('nico',game),twins);
  assert.equal(trainerRecords('haruki',game)[0].t.name,'Police Officer Haruki');
 }
});

test('Alola keeps venue fights edition-specific and combines opposing teams under one battle',()=>{
 const story=(name,game)=>trainerRecords(name,game).filter(row=>!row.t.roster);
 const editions=['sun','moon','ultra-sun','ultra-moon'];
 for(const [i,game] of editions.entries()){
  assert.deepEqual(story('kiawe',game).map(row=>row.key),[
   ['royal-avenue'],[],['wela-volcano-park','royal-avenue'],['wela-volcano-park'],
  ][i]);
  assert.equal(story('sophocles',game).some(row=>row.key==='hokulani-observatory'),game==='ultra-sun');
  assert.deepEqual(story('molayne',game).map(row=>row.t.team[0].level),i<2?[29,61]:[56,66]);
  assert.equal(story('kagetora',game)[0].t.team[0].moves.at(-1).name,'Trump Card');
  assert.match(story('morimoto',game)[0].choiceLabel,/Game Freak office \(2F\)/);
  const twins=story('harper',game);
  assert.deepEqual(story('sarah',game),twins);
  assert.deepEqual(twins.map(row=>row.t.team.map(mon=>mon.trainer)),[['Harper','Sarah']]);
  const poTown=story('team-skull-grunt',game).filter(row=>row.choiceLabel==='Double Battle — Po Town');
  assert.deepEqual(poTown.map(row=>row.t.team.map(mon=>mon.name)),[['Raticate (Alolan)','Golbat']]);
  assert.ok(story('team-skull-grunt',game).some(row=>row.t.encounterLocation==='Shady House, 2F (southwest room)'&&
   row.t.team[0].name==='Raticate (Alolan)'));
  if(i<2)continue;
  assert.deepEqual(story('iwao',game),story('morimoto',game));
  assert.deepEqual(story('ghetsis',game).map(row=>row.t.team.at(-1).name),[i===2?'Zekrom':'Reshiram']);
  assert.deepEqual(story('meredith',game).map(row=>row.key),['melemele-meadow','royal-avenue','ulaula-meadow','poni-meadow']);
 }
 const [coast]=trainerRecords('kylie','bundle-usum');
 assert.deepEqual(coast.editions,['ultra-sun','ultra-moon']);
 assert.deepEqual(coast.t.team.map(mon=>mon.trainer),['Kylie','Ashlyn']);
 assert.deepEqual(story('ultra-forest-kartenvoy','ultra-sun').map(row=>row.choiceLabel),[
  'First Battle — Ultra Forest','Second Battle — Ultra Forest',
 ]);
 assert.deepEqual(story('ultra-forest-kartenvoy','ultra-moon'),[]);
 assert.ok(renderTrainerRecords(story('kiawe','sun'),'sun',origin,1).embeds.some(embed=>
  embed.description?.includes('**Moves**\n• Flame Wheel\n• Hex')));
});

test('Galar keeps edition-specific royal battles, progression variants and complete opponent pairs',()=>{
 for(const game of ['sword','shield']){
  const story=name=>trainerRecords(name,game).filter(row=>!row.t.roster);
  const main=story(game==='sword'?'sordward':'shielbert');
  const other=story(game==='sword'?'shielbert':'sordward');
  assert.deepEqual(main.map(row=>row.key),['slumbering-weald','wedgehurst','energy-plant']);
  assert.deepEqual(other.map(row=>row.key),['wedgehurst']);
  assert.deepEqual(main[1].t.team,other[0].t.team);
  assert.deepEqual([...new Set(main[1].t.team.map(mon=>mon.trainer))],['Sordward','Shielbert']);
  const leon=story('leon');
  assert.equal(new Set(leon.map(row=>row.battle)).size,3);
  assert.deepEqual(leon.slice(0,3).map(row=>row.t.starter),['Grookey','Scorbunny','Sobble']);
  assert.ok(leon.slice(0,3).every(row=>row.t.role==='Champion'));
  assert.ok(leon.slice(3).every(row=>row.t.role==='Pokémon Trainer'));
  assert.match(leon.at(-1).choiceLabel,/Galarian Star Tournament/);
  assert.ok(trainerRecords('leon',game).some(row=>row.t.roster));
  const interviewers=story('gillian');
  assert.deepEqual(story('cam'),interviewers);
  assert.deepEqual(interviewers.map(row=>row.t.team.length),[2,4]);
  assert.equal(story('jane').length,1);
  assert.deepEqual(story('jane')[0].t.team.map(mon=>mon.trainer),['Jane','Mateo']);
  assert.equal(story('chloe')[0].t.alternateLocations.length,7);
  assert.deepEqual(story('eric').map(row=>row.t.condition.match(/raise.*by two stages/)[0].split('’s ').at(-1)),
   ['Speed by two stages','Defense and Sp. Def by two stages','Attack and Sp. Atk by two stages']);
 }
});

test('Galar Gym missions keep edition-specific opponents and merge shared Double Battles',()=>{
 const [oliver]=trainerRecords('gym-trainer-oliver','bundle-swsh');
 const [micah]=trainerRecords('gym-trainer-micah','bundle-swsh');
 assert.deepEqual(oliver.editions,['sword']);
 assert.deepEqual(micah.editions,['shield']);
 assert.equal(oliver.t.encounterLocation,'Circhester Stadium');
 assert.equal(oliver.t.condition,'Second maze.');
 assert.equal(oliver.t.reward,3744);
 assert.equal(oliver.t.team[0].name,'Carkol');
 assert.deepEqual(trainerRecords('gym-trainer-claire','shield'),[]);
 assert.deepEqual(trainerRecords('gym-trainer-lynne','sword'),[]);
 const [sebastian]=trainerRecords('gym-trainer-sebastian','bundle-swsh');
 assert.equal(sebastian.choiceLabel,'Gym Mission Double Battle — Hammerlocke Vault');
 assert.deepEqual(sebastian.editions,['sword','shield']);
 const spikemuth=trainerRecords('team-yell-grunt','bundle-swsh').filter(row=>row.key==='spikemuth');
 assert.deepEqual(spikemuth.map(row=>row.t.team.map(mon=>mon.name)),[
  ['Linoone (Galar)'],['Thievul'],['Scrafty'],['Weavile'],['Drapion','Liepard'],
 ]);
 assert.deepEqual(trainerRecords('gym-trainer-joshua','bundle-swsh'),spikemuth.slice(-1));
 const allister=trainerRecords('allister','shield').filter(row=>row.t.team.some(mon=>mon.name==='Polteageist'));
 assert.deepEqual(allister.map(row=>row.choiceLabel),['Champion Cup — Finals — Wyndon Stadium']);
});

test('daily Galar trainers and Champion Cup challengers retain their exact unlocks and forms',()=>{
 assert.deepEqual(choices([],'name','morimoto'),[{name:'GAME FREAK Morimoto',value:'morimoto'}]);
 const galar=trainerRecords('morimoto','bundle-swsh');
 assert.deepEqual(galar,trainerRecords('GAME FREAK’s Morimoto','bundle-swsh'));
 assert.equal(galar.length,1);
 assert.deepEqual(galar[0].editions,['sword','shield']);
 assert.match(galar[0].choiceLabel,/Daily Double Battle.*Hotel Ionia \(West\), 2F, Room 2/);
 assert.match(galar[0].t.condition,/after becoming Champion.*Oval Charm/);
 assert.equal(galar[0].t.team.length,6);
 assert.equal(trainerRecords('morimoto','brilliant-diamond')[0].t.encounterLocation,'Hotel Grand Lake');
 assert.equal(trainerRecords('morimoto','lets-go-pikachu')[0].t.role,'Coach Trainer');
 assert.equal(trainerRecords('morimoto','black-2').length,2);
 assert.ok(choices([],'name','dwight').some(choice=>choice.value==='cafe-master-dwight'));
 const dwight=trainerRecords('cafe-master-dwight','bundle-swsh');
 assert.deepEqual(dwight.map(row=>row.t.team.map(mon=>mon.name)),[['Combee'],['Swirlix','Milcery']]);
 assert.match(dwight[0].t.condition,/Before earning the Water Badge/);
 assert.match(dwight[1].t.condition,/After earning the Water Badge/);
 const isaac=trainerRecords('league-staff-isaac','bundle-swsh');
 assert.deepEqual(isaac.map(row=>row.t.team.map(mon=>mon.name)),[['Rotom (Mow)','Rotom (Wash)','Rotom (Heat)']]);
 for(const name of ['yue','polaire','kent','vega','cher','deneb','icla','wei','izar','dunne','pia','corvin','terry','theemin','phoebus']){
  const cup=trainerRecords('gym-challenger-'+name,'bundle-swsh');
  assert.deepEqual(cup.map(row=>row.t.team.map(mon=>mon.level)),[[56,56,57,57,58],[68,68,69,69,70]],name);
  assert.ok(cup.every(row=>row.editions.join(' ')==='sword shield'&&row.t.team.every(mon=>mon.moves.length>=3)),name);
  assert.match(cup[1].t.condition,/After completing the Galarian Star Tournament/);
 }
});

test('trainer card without an available portrait keeps working navigation',()=>{
 const raw=trainerMessage('may','emerald',origin);
 delete raw.embeds[0].thumbnail;
 const payload=withGuideControls(raw,'trainer','may','emerald',owner,origin);
 const card=payload.components[0];
 assert.equal(card.components[0].type,10);
 const [menu]=card.components.at(-1).components;
 assert.equal(readGuideControl({custom_id:menu.custom_id,values:['2']},owner,payload,origin).page,2);
});

test('held items appear only when recorded, including in the unified trainer card',()=>{
 const raw=trainerMessage('roxanne','emerald',origin);
 assert.equal(raw.embeds.length,4);
 assert.ok(raw.embeds.slice(1,3).every(e=>!e.description.includes('Held item')));
 assert.match(raw.embeds[3].description,/\*\*Held item:\*\* Oran Berry/);
 const payload=withGuideControls(raw,'trainer','roxanne','emerald',owner,origin);
 const rows=payload.components[0].components.slice(1).filter(c=>c.type===9);
 assert.equal(rows.length,3);
 assert.ok(rows.slice(0,2).every(c=>!c.components[0].content.includes('Held item')));
 assert.match(rows[2].components[0].content,/\*\*Held item:\*\* Oran Berry/);
 const unknown=trainerMessage('brendan','emerald',origin);
 assert.ok(unknown.embeds.slice(1).every(e=>!e.description?.includes('Held item')));
});


test('Hugh’s Black 2 and White 2 fights retain their stages, mode, starter and lookup identity',()=>{
 const bundle='bundle-b2w2';
 const records=trainerRecords('hugh',bundle);
 assert.equal(records.length,36);
 assert.deepEqual(trainerRecords('rival',bundle),[]);
 assert.ok(records.every(row=>row.verified&&row.editions.join(',')==='black-2,white-2'&&
  row.t.team.every(mon=>mon.moves.length>0)));
 const {records:variants,modes}=unovaTrainerModes(records,'hugh');
 assert.deepEqual(modes.map(({value})=>value),['regular','challenge','easy']);
 assert.ok(variants.filter(row=>row.choiceLabel.includes('Multi Battle Partner')).every(row=>row.mode==='all'));
 for(const mode of modes.map(({value})=>value)){
  const encounters=trainerBattles(variants.filter(row=>row.mode===mode||row.mode==='all'));
  assert.equal(encounters.length,12);
  assert.ok(encounters.every(({records})=>records.length===3));
  assert.deepEqual(encounters.slice(7,9).map(({label})=>label),[
   'Multi Battle Partner vs. Grunts — Plasma Frigate, Route 21',
   'Multi Battle Partner vs. Zinzolin — Plasma Frigate, Route 21, Kyurem’s Room',
  ]);
  assert.equal(encounters.at(-1).label,'Daily Rematch — Driftveil City');
 }
 const opener=trainerPickerResult('rival',bundle,origin,{trainerEncounterKey:'archive:black2_white2:163'});
 assert.deepEqual(opener.trainerSelection.games,[bundle]);
 assert.equal(opener.trainerSelection.starter,'oshawott');
 assert.equal(opener.embeds[0].title,'Pokémon Trainer Hugh');
 assert.equal(opener.embeds[1].title,'Snivy • Lv. 5');
 const undella=trainerPickerResult('rival',bundle,origin,{trainerEncounterKey:'archive:black2_white2_challenge:379'});
 assert.equal(undella.trainerSelection.mode,'challenge');
 assert.equal(undella.trainerSelection.starter,'tepig');
 assert.match(undella.embeds[0].description,/Story Rival Battle.*Undella Town[\s\S]*4,500/);
 assert.equal(undella.embeds.at(-1).title,'Samurott • Lv. 45');
 const postgame=trainerPickerResult('Rival Hugh',bundle,origin,{trainerEncounterKey:'archive:black2_white2_challenge:693'});
 assert.match(postgame.embeds[0].description,/Postgame Battle.*Undella Town[\s\S]*Hall of Fame/);
 assert.match(postgame.embeds.find(e=>e.title.startsWith('Bouffalant')).description,/Reckless/);
 for(const [lookup,game,title] of [
  ['bird-keeper-hugh','bundle-oras','Bird Keeper Hugh'],['hiker-hugh','bundle-bw','Hiker Hugh'],
  ['sailor-hugh','bundle-bdsp','Sailor Hugh'],['policeman-hugh','bundle-hgss','Policeman Hugh'],
 ]){
  const card=trainerPickerResult(lookup,game,origin,{});
  assert.equal(card.embeds[0].title,title);
  assert.ok(!card.trainerSelection.games.includes(bundle));
 }
 assert.deepEqual(choices([],'name','hugh')[0],{name:'Rival Hugh',value:'hugh'});
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeChoices,namesFor} from '../src/discord-autocomplete.js';
import {guideResult,readGuideControl,withGuideControls} from '../src/discord-game-picker.js';
import {trainerRecords} from '../src/discord-guides.js';
import {trainerPickerResult} from '../src/discord-trainer-picker.js';
import {battlePokemonTypes} from '../src/pokemon-battle-typing.js';
import {stadiumTrainerNames} from '../src/stadium-trainers.js';

const origin='https://example.com',owner='123456789012345678';
const select=(card,action)=>card.components[0].components.flatMap(row=>row.components??[])
 .find(control=>control.custom_id?.split(':')[3]===action);

test('Stadium games are trainer choices and the Discord controls open their Round 2 parties',async()=>{
 assert.ok(nativeChoices('trainer',[{name:'name',value:'bird keeper matt',focused:true}])
  .some(choice=>choice.value==='stadium-2-bird-keeper-matt'));
 assert.ok(namesFor('trainer','bundle-stadium').includes('brock'));
 assert.ok(namesFor('trainer','bundle-stadium-2').includes('stadium-2-bird-keeper-matt'));
 assert.deepEqual(nativeChoices('map',[{name:'game',value:'stadium-2',focused:true}]),[]);
 const original=await guideResult({},'trainer','brock',undefined,origin,1,{});
 const first=withGuideControls(original,'trainer','brock',undefined,owner,origin,{
  emojiIds:{stadium:'12345','stadium-2':'12346'},
 });
 const games=select(first,'trainer-game');
 assert.deepEqual(games.options.find(option=>option.value==='bundle-stadium'),{
  label:'Pokémon Stadium',value:'bundle-stadium',default:false,emoji:{id:'12345',name:'rd_stadium'},
 });
 assert.deepEqual(games.options.find(option=>option.value==='bundle-stadium-2'),{
  label:'Pokémon Stadium 2',value:'bundle-stadium-2',default:false,emoji:{id:'12346',name:'rd_stadium_2'},
 });

 const clicked=readGuideControl({custom_id:games.custom_id,values:['bundle-stadium-2']},owner,first,origin);
 assert.equal(clicked.game,'bundle-stadium-2');
 const second=await guideResult({},clicked.cmd,clicked.name,clicked.game,origin,clicked.page,clicked.filters);
 const castle=withGuideControls(second,clicked.cmd,clicked.name,clicked.game,owner,origin,clicked.filters);
 const battles=select(castle,'trainer-battle');
 const round2=battles.options.find(option=>option.label.startsWith('Round 2'));
 const changed=readGuideControl({custom_id:battles.custom_id,values:[round2.value]},owner,castle,origin);
 const result=await guideResult({},changed.cmd,changed.name,changed.game,origin,changed.page,changed.filters);
 assert.match(result.embeds[0].description,/Pokémon Stadium 2.*Pewter Gym/);
 assert.match(result.embeds[1].title,/Steelix.*Lv. 50/);
 assert.match(result.embeds[1].description,/Scope Lens/);
});

test('Stadium records distinguish Blue’s starters from Yellow lineups and preserve historical typing',()=>{
 const stadium=trainerRecords('blue','bundle-stadium');
 assert.equal(stadium.length,14);
 const starter=stadium.find(record=>record.t.starter==='Bulbasaur'&&record.battleLabel.includes('Round 1'));
 assert.equal(starter.t.team[0].name,'Charizard');
 assert.match(starter.t.source,/Blue_\(game\)\/Stadium/);
 const starterPicker=trainerPickerResult('blue','bundle-stadium',origin,{trainerEncounterKey:starter.encounterKey}).trainerSelection;
 assert.deepEqual(starterPicker.starters.map(row=>row.value).sort(),['bulbasaur','charmander','squirtle']);
 assert.ok(stadium.some(record=>record.battleLabel.includes('Eevee evolved into Vaporeon')));
 assert.deepEqual(battlePokemonTypes({name:'Magnemite'},'stadium'),['electric']);
 assert.deepEqual(battlePokemonTypes({name:'Magnemite'},'bundle-stadium-2'),['electric','steel']);
});

test('Stadium inventory keeps authored teams and generated Challenge Cup opponents distinct',()=>{
 for(const [game,count] of [['stadium',248],['stadium-2',254]]){
  const records=stadiumTrainerNames(game).flatMap(name=>trainerRecords(name,game));
  assert.equal(records.length,count);
  assert.equal(new Set(records.map(row=>row.battle)).size,count);
  for(const {t} of records){
   assert.match(t.source,/^https:\/\//);
   if(t.encounterLocation==='Challenge Cup'){
    assert.deepEqual(t.team,[]);
    assert.match(t.condition,/generated/);
   }else{
    assert.ok(t.team.length>=1&&t.team.length<=6);
    assert.ok(t.team.every(mon=>mon.id>=1&&mon.id<=(game==='stadium'?151:251)&&mon.moves.length));
   }
  }
 }
 assert.equal(trainerRecords('camper cole','stadium-2')[0].t.team[0].name,'Meganium');
 assert.equal(trainerRecords('silver','stadium-2')[0].t.team[0].level,100);
});

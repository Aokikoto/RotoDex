import test from 'node:test';
import assert from 'node:assert/strict';
import {trainerMessage,trainerRecords} from '../src/discord-guides.js';
import {namesFor,nativeChoices} from '../src/discord-autocomplete.js';
import {readGuideControl,withGuideControls} from '../src/discord-game-picker.js';
import {facilityOpponents,facilitySets} from '../src/trainer-facility-data.js';
import {gameVersions} from '../src/game-versions.js';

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
 assert.equal(picker.placeholder,'Choose a page');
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

test('facility archive references only supported editions and valid sets',()=>{
 for(const [id,games,name,,venue,,level,sets,source] of facilityOpponents){
  assert.ok(id&&name&&venue&&games.length&&games.every(game=>gameVersions.includes(game)));
  assert.ok(level===null||Number.isInteger(level)&&level>=1&&level<=100);
  assert.ok(sets.length&&sets.every(index=>facilitySets[index]));
  assert.match(source,/^https:\/\/(?:www\.serebii\.net|bulbapedia\.bulbagarden\.net)\//);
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

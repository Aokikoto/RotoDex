import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/discord.js';
import {nativeChoices} from '../src/discord-autocomplete.js';
import {guideResult,withGuideControls,readGuideControl} from '../src/discord-game-picker.js';
import {trainerMessage} from '../src/discord-guides.js';
const origin='https://example.com',owner='123456789012345678';
const base=[{name:'game',value:'emerald'},{name:'name',value:'may'}];
const choices=(options,name,value='')=>nativeChoices('trainer',[...options,{name,value,focused:true}]);
test('trainer registers two optional native autocomplete options after required game and name',()=>{
 const opts=commands.find(c=>c.name==='trainer').options;
 assert.deepEqual(opts.map(o=>o.name),['game','name','battle','starter']);
 assert.deepEqual(opts.map(o=>o.required),[true,true,false,false]);
 assert.ok(opts.every(o=>o.autocomplete));
});
test('battle choices deduplicate starter variants and depend on game and trainer',()=>{
 const battles=choices(base,'battle');
 assert.equal(battles.length,2);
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
 assert.ok(e.fields.some(f=>f.name.includes('Marshtomp')));
 assert.ok(!e.fields.some(f=>f.name.includes('Combusken')));
 assert.throws(()=>trainerMessage('may','emerald',origin,1,{battle,starter:'pikachu'}),/No recorded trainer battle/);
 assert.deepEqual(choices([{name:'game',value:'black'},{name:'name',value:'n'}],'starter'),[]);
});
test('arrows preserve selected battle when browsing starter alternatives',async()=>{
 const battle=choices(base,'battle','110')[0].value,filters={battle};
 const raw=await guideResult({},'trainer','may','emerald',origin,1,filters);
 assert.match(raw.embeds[0].description,/Battle 1 of 3/);
 const payload=withGuideControls(raw,'trainer','may','emerald',owner,origin,filters);
 const ctrl=readGuideControl(payload.components[0].components[1],owner,payload,origin);
 assert.deepEqual(ctrl.filters,filters);
 const next=await guideResult({},ctrl.cmd,ctrl.name,ctrl.game,origin,ctrl.page,ctrl.filters);
 assert.match(next.embeds[0].description,/Hoenn Route 110/);
 assert.match(next.embeds[0].description,/Battle 2 of 3/);
 assert.deepEqual(readGuideControl(payload.components[0].components[1],'1',payload,origin),{forbidden:true});
});
test('starter alone preserves the selection across locations',async()=>{
 const filters={starter:'treecko'};
 const raw=await guideResult({},'trainer','may','emerald',origin,1,filters);
 const payload=withGuideControls(raw,'trainer','may','emerald',owner,origin,filters);
 const ctrl=readGuideControl(payload.components[0].components[1],owner,payload,origin);
 assert.deepEqual(ctrl.filters,filters);
 const next=await guideResult({},ctrl.cmd,ctrl.name,ctrl.game,origin,ctrl.page,ctrl.filters);
 assert.match(next.embeds[0].description,/Player chose Treecko/);
});

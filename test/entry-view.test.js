import test from 'node:test';import assert from 'node:assert/strict';import {entryView} from '../public/entry-view.js';
test('Mauville guide distinguishes missing encounter data from confirmed absence',()=>{const m=entryView({category:'location',key:'mauville-city',name:'Mauville City',data:{id:572,name:'mauville-city',region:{name:'hoenn'},areas:[]}});assert.equal(m.guide.routes.length,4);assert.ok(m.facts.some(([k,v])=>k==='Gym leader'&&v==='Wattson'));assert.match(m.sections[0].empty,/does not mean/);assert.ok(!m.facts.some(([k])=>k==='id'));});
test('move summary preserves zero and missing values',()=>{const m=entryView({category:'move',data:{power:null,accuracy:null,pp:10,priority:0}});assert.deepEqual(m.facts.find(([k])=>k==='Priority'),['Priority',0]);assert.deepEqual(m.facts.find(([k])=>k==='Power'),['Power','—']);});

test('website fossil entries link to each Pokémon and name the required partner fossil',()=>{
 const revivals=key=>entryView({category:'item',key,data:{}}).sections.find(section=>section.name==='Revives')?.items;
 assert.deepEqual(revivals('old-amber'),[{ref:{name:'aerodactyl',url:'https://pokeapi.co/api/v2/pokemon/aerodactyl/'}}]);
 assert.deepEqual(revivals('fossilized-dino').map(row=>[row.ref.name,row.detail]),[
  ['arctozolt','Combine with Fossilized Bird in Sword and Shield.'],
  ['arctovish','Combine with Fossilized Fish in Sword and Shield.'],
 ]);
 assert.deepEqual(revivals('rare-bone'),[]);
});

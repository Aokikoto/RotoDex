import test from 'node:test';import assert from 'node:assert/strict';import {trainerRecords,mapMessage,guideMessage,encounterMessage,trainerMessage} from '../src/discord-guides.js';import {commands,resourceMessage,locationMessage} from '../src/discord.js';
const origin='https://example.com',entry={name:'Mauville City',category:'location',key:'mauville-city',data:{name:'mauville-city'}};
test('shared maps and trainer moves in Discord',()=>{assert.match(mapMessage(entry,'emerald',origin).embeds[0].image.url,/Mauville/);assert.match(mapMessage(entry,'ruby',origin).embeds[0].image.url,/Mauville_City_RS\.png$/);const rendered=Array.from({length:15},(_,i)=>guideMessage(entry,'oras',origin,i+1)).flatMap(x=>x.embeds);assert.ok(rendered.some(e=>e.title.includes('TM58')));const t=trainerMessage('wattson','oras',origin).embeds;assert.equal(t.length,4);assert.match(t[1].description,/Volt Switch/);assert.match(t[0].url,/mauville-city/);assert.ok(t.slice(1).every(e=>e.thumbnail?.url));});
test('commands and encounter rows',()=>{for(const n of ['map','place','encounters','trainer','team'])assert.ok(commands.some(c=>c.name===n));const e={name:'Route',key:'route',data:{pokemon_encounters:[{pokemon:{name:'pikachu'},version_details:[{version:{name:'emerald'},encounter_details:[{method:{name:'walk'},min_level:5,max_level:6,chance:20}]}]}]}};assert.match(encounterMessage(e,'emerald',origin).embeds[0].description,/20%/);});
test('no third-party source navigation',()=>{const r=resourceMessage({name:'Potion',category:'item',key:'potion',data:{},source:'https://other.example'},origin);assert.doesNotMatch(r.embeds[0].description,/other\.example/);const e=locationMessage({displayName:'Mew',name:'mew',events:[{games:['scarlet'],title:'Gift',status:'Ended',location:'Menu',details:'Gift',source:'https://other.example'}]},origin,true);assert.doesNotMatch(e.embeds[0].description,/other\.example/);});

test('Orre trainers use separate Colosseum and XD teams',()=>{
 const colosseum=trainerRecords('willie','colosseum');
 const xd=trainerRecords('willie','xd');
 assert.equal(colosseum.length,3);
 assert.equal(xd.length,2);
 assert.deepEqual(colosseum[0].t.team.map(p=>p.name),['Zigzagoon','Zigzagoon']);
 assert.deepEqual(xd[0].t.team.map(p=>p.level),[24,24,26,26]);
 assert.match(xd[1].t.condition,/After defeating Greevil/);
 assert.ok(trainerMessage('willie','colosseum',origin).embeds.some(e=>e.thumbnail?.url.endsWith('/263.png')));
});

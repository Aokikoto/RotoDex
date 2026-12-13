import test from 'node:test';
import assert from 'node:assert/strict';
import {guideMessage} from '../src/discord-guides.js';
import {withGuideControls,readGuideControl} from '../src/discord-game-picker.js';
const origin='https://example.com',owner='123456789012345678';
const entry=(key,name,region)=>({key,name,data:{name:key,region:{name:region},areas:[]}});
const city=entry('castelia-city','Castelia City','unova');
const render=(e,g,p=1)=>guideMessage(e,g,origin,p);
const deliver=page=>withGuideControls(page,'place','castelia-city','black',owner,origin);
const sections=message=>message.components[0].components;
const menuOf=message=>sections(message).find(component=>component.type===1).components[0];
function pages(e,g){const first=render(e,g),count=Number(first.embeds[0].description.match(/Page 1 of (\d+)/)[1]);return Array.from({length:count},(_,i)=>render(e,g,i+1));}
test('location renderer has actual separate visual pages instead of mixed field blocks',()=>{
 const all=pages(city,'black');
 assert.ok(all.length>=4);
 assert.equal(all[0].embeds[0].color,0xF08030);
 assert.match(all[0].embeds[0].description,/Overview/);
 assert.ok(!JSON.stringify(all[0]).includes('Whirlipede'));
 const battle=all.find(p=>p.embeds[0].description.includes('Battle: Burgh'));
 const card=deliver(battle);
 assert.equal(card.flags,32768);
 assert.equal(card.embeds,null);
 assert.equal(card.components.length,1);
 const party=sections(card).filter(component=>component.type===9);
 assert.equal(party.length,3);
 assert.ok(party.every(row=>row.accessory.media.url.endsWith('.png')));
 assert.ok(party.some(row=>/Leavanny[^\n]+\n\*\*Type:\*\* Bug \/ Grass/.test(row.components[0].content)));
 const item=all.find(p=>p.embeds[0].description.includes('Obtainable items'));
 assert.ok(sections(deliver(item)).some(row=>row.type===9&&row.components[0].content.includes('Fresh Water')&&row.accessory.media.url.includes('fresh-water')));
 const typed=guideMessage(city,'black',origin,4,{'t-bug-left':'12345','t-bug-right':'12346'});
 assert.ok(sections(deliver(typed)).some(row=>row.type===9&&row.components[0].content.endsWith('**Move type:** <:rd_t_bug_left:12345>\u2060<:rd_t_bug_right:12346>')));
 const maps=all.filter(p=>p.embeds[0].description.includes('Map:'));
 assert.ok(maps.length>0);
 assert.ok(maps.every(p=>p.embeds.length===1&&p.embeds[0].image?.url));
 assert.match(maps[0].embeds[0].image.url,/serebii\.net\/pokearth\/maps\/unova\//);
 assert.ok(maps.some(p=>p.embeds[0].image.url.endsWith('_BW.png')));
 assert.ok(!item.embeds[0].image);
 assert.ok(!battle.embeds[0].image);
});
test('maps are separate, version-specific, and no unsupported data sections are produced',()=>{
 const mauville=entry('mauville-city','Mauville City','hoenn');
 const emerald=pages(mauville,'emerald'),ruby=pages(mauville,'ruby');
 assert.ok(emerald.some(p=>p.embeds[0].image?.url.includes('Mauville')));
 assert.ok(ruby.some(p=>p.embeds[0].image?.url.endsWith('Mauville_City_RS.png')));
 assert.ok(!ruby.some(p=>p.embeds[0].image?.url.endsWith('Mauville_City_E.png')));
 const unknown=render(entry('unrecorded-location','Unrecorded','unova'),'black');
 assert.equal(unknown.embeds.length,1);
 assert.match(unknown.embeds[0].description,/Page 1 of 1/);
 assert.ok(!unknown.embeds[0].fields.some(f=>/battle|item|shop|map/i.test(f.name)));
});
test('the place dropdown names the content and stays within Discord limits',()=>{
 const all=pages(city,'black');
 const flatten=nodes=>nodes.flatMap(node=>[node,...flatten(node.components??[]),...(node.accessory?[node.accessory]:[])]);
 for(const page of all){
  const components=flatten(deliver(page).components);
  assert.ok(components.length<=40);
  assert.ok(components.reduce((sum,c)=>sum+(c.content?.length??0),0)<=4000);
 }
 const first=deliver(all[0]);
 const menu=menuOf(first);
 assert.equal(menu.type,3);
 assert.equal(menu.placeholder,'Choose a section');
 assert.deepEqual(menu.options.slice(0,4).map(option=>option.label),[
  'Overview','Burgh · Castelia Gym — Insect Badge','Wild Pokémon · Zorua','Items · Fresh Water – Lemonade',
 ]);
 assert.equal(menu.options.find(option=>option.default).value,'1');
 assert.equal(readGuideControl({custom_id:menu.custom_id,values:['2']},owner,first,origin).page,2);
 const last=deliver(all.at(-1));
 assert.equal(menuOf(last).options.find(option=>option.default).value,String(all.length));
});

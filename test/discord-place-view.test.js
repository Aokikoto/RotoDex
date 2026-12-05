import test from 'node:test';
import assert from 'node:assert/strict';
import {guideMessage} from '../src/discord-guides.js';
import {withGuideControls,readGuideControl} from '../src/discord-game-picker.js';
const origin='https://example.com',owner='123456789012345678';
const entry=(key,name,region)=>({key,name,data:{name:key,region:{name:region},areas:[]}});
const city=entry('castelia-city','Castelia City','unova');
const render=(e,g,p=1)=>guideMessage(e,g,origin,p);
function pages(e,g){const first=render(e,g),count=Number(first.embeds[0].description.match(/Page 1 of (\d+)/)[1]);return Array.from({length:count},(_,i)=>render(e,g,i+1));}
test('location renderer has actual separate visual pages instead of mixed field blocks',()=>{
 const all=pages(city,'black');
 assert.ok(all.length>=4);
 assert.equal(all[0].embeds[0].color,0xF08030);
 assert.match(all[0].embeds[0].description,/Overview/);
 assert.ok(!JSON.stringify(all[0]).includes('Whirlipede'));
 const battle=all.find(p=>p.embeds[0].description.includes('Battle: Burgh'));
 assert.equal(battle.embeds.length,4);
 assert.ok(battle.embeds.slice(1).every(e=>e.thumbnail.url.endsWith('.png')));
 assert.ok(battle.embeds.some(e=>e.title.includes('Leavanny')));
 const item=all.find(p=>p.embeds[0].description.includes('Obtainable items'));
 assert.ok(item.embeds.some(e=>e.title.includes('Fresh Water')&&e.thumbnail.url.includes('fresh-water')));
 const maps=all.filter(p=>p.embeds[0].description.includes('Map:'));
 assert.ok(maps.length>0);
 assert.ok(maps.every(p=>p.embeds.length===1&&p.embeds[0].image?.url.endsWith('_BW.png')));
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
test('the page dropdown uses the rendered page numbers and stays within Discord limits',()=>{
 const all=pages(city,'black');
 for(const p of all){
  assert.ok(p.embeds.length<=10);
  const size=p.embeds.reduce((n,e)=>n+(e.title||'').length+(e.description||'').length+(e.footer?.text||'').length+(e.fields||[]).reduce((s,f)=>s+f.name.length+f.value.length,0),0);
  assert.ok(size<=6000);
 }
 const first=withGuideControls(all[0],'place','castelia-city','black',owner,origin);
 const [menu]=first.components[0].components;
 assert.equal(menu.type,3);
 assert.equal(menu.options.find(option=>option.default).value,'1');
 assert.equal(readGuideControl({custom_id:menu.custom_id,values:['2']},owner,first,origin).page,2);
 const last=withGuideControls(all.at(-1),'place','castelia-city','black',owner,origin);
 assert.equal(last.components.at(-1).components[0].options.find(option=>option.default).value,String(all.length));
});

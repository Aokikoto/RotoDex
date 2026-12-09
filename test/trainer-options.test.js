import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/discord.js';
import {nativeChoices} from '../src/discord-autocomplete.js';
import {guideResult,withGuideControls,readGuideControl} from '../src/discord-game-picker.js';
import {trainerMessage,trainerRecords,selectedTrainerRecords} from '../src/discord-guides.js';
import {trainerSprite} from '../src/trainer-sprites.js';
import {battlePokemonTypes} from '../src/pokemon-battle-typing.js';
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
 assert.equal(battles.length,5);
 assert.deepEqual(battles.map(c=>c.name.split(' — ')[0]),['First Battle','Rematch (after rescuing Peeko)','Rematch','Rematch','Rematch']);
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

test('trainer delivers one Components V2 card with compact moves and individual sprites',async()=>{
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
 assert.match(sections[0].components[0].content,/\*\*Moves:\*\* Yawn · Smog · Ember · Rock Throw/);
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
  const [first,rematch]=records;
  assert.match(first.battleLabel,/^First Battle/);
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

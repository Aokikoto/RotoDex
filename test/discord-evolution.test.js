import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {evolutionMessage} from '../src/discord-evolution.js';
import {mapGameBundles} from '../src/map-game-bundles.js';

const catalog=JSON.parse(await readFile(new URL('../public/discord-evolutions.json',import.meta.url),'utf8'));
const render=(name,game,options)=>evolutionMessage(catalog,catalog.aliases[name],'https://example.com','12345',{game,...options});
const card=result=>result.components[0].components;
const sections=result=>card(result).filter(component=>component.type===9);
const text=result=>card(result).flatMap(component=>component.type===9?component.components:[component]).map(component=>component.content).filter(Boolean).join('\n');
const gameMenu=result=>card(result).flatMap(row=>row.type===1?row.components:[]).find(menu=>menu.placeholder==='Choose a game bundle');

test('Eevee uses one card with artwork for each of its eight evolutions',()=>{
 const result=render('eevee','bundle-swsh');
 assert.equal(result.flags,32768);
 assert.equal(result.embeds,null);
 assert.equal(result.components.length,1);
 assert.equal(sections(result).length,9);
 assert.equal(gameMenu(result).options.length,mapGameBundles.length);
 assert.match(text(result),/\[Leafeon\].*\nUse Leaf Stone/);
 assert.match(text(result),/\[Glaceon\].*\nUse Ice Stone/);
 assert.match(text(result),/\[Sylveon\].*\nLevel up · with 160\+ friendship · knowing a Fairy-type move/);
 const badges=render('eevee','bundle-swsh',{emojiIds:{'t-fairy1':'12345','t-fairy2':'12346','t-fairy3':'12347'}});
 assert.match(text(badges),/knowing a <:rd_t_fairy1:12345>\u2060<:rd_t_fairy2:12346>\u2060<:rd_t_fairy3:12347>-type move/);
 for(const section of sections(result))assert.match(section.accessory.media.url,/sprites\/pokemon\/other\/(home|official-artwork)\/\d+\.png$/);
});

test('Eevee gets game-specific evolution requirements, including region and game limitations',()=>{
 const red=text(render('eevee','bundle-rby'));
 assert.match(red,/\[Jolteon\].*\nUse Thunder Stone/);
 assert.doesNotMatch(red,/\[Espeon\]|\[Leafeon\]/);
 const diamond=text(render('eevee','bundle-dp'));
 assert.match(diamond,/\[Leafeon\].*\nLevel up · near a Moss Rock \(Eterna Forest\)/);
 assert.match(diamond,/\[Espeon\].*\nLevel up · with 220\+ friendship · during the day/);
 assert.doesNotMatch(diamond,/Leaf Stone|\[Sylveon\]/);
 assert.doesNotMatch(text(render('eevee','bundle-hgss')),/\[Leafeon\]|\[Glaceon\]/);
 assert.match(text(render('eevee','bundle-pla')),/\[Leafeon\].*\n• Use Leaf Stone\n• Evolve · near a Moss Rock \(The Heartwood\)/);
 assert.match(text(render('eevee','bundle-lgpe')),/Your partner Pokémon stays in its original form/);
});

test('regional forms and unusual methods use the selected game and appropriate artwork',()=>{
 assert.match(text(render('pikachu','bundle-sm')),/\[Alolan Raichu\].*\nUse Thunder Stone · in Alola/);
 assert.match(text(render('pikachu','bundle-usum')),/\[Raichu\].*\nUse Thunder Stone · at Ultra Space/);
 assert.doesNotMatch(text(render('pikachu','bundle-sv')),/Alolan Raichu/);
 assert.match(text(render('kadabra','bundle-pla')),/Use Linking Cord/);
 assert.match(text(render('kadabra','bundle-bdsp')),/\[Alakazam\].*\nTrade/);
 assert.match(text(render('nincada','bundle-swsh')),/\[Shedinja\].*\n.*spare regular Poké Ball/);
 assert.match(text(render('scyther','bundle-za')),/\[Kleavor\].*\nUse a Black Augurite from Mega Dimension/);
 assert.doesNotMatch(text(render('scyther','bundle-sv')),/\[Kleavor\]/);
 const alola=text(render('rockruff','bundle-sm'));
 assert.match(alola,/during the day · \*\*Sun\*\*/);
 assert.match(alola,/at night · \*\*Moon\*\*/);
 assert.doesNotMatch(alola,/Own Tempo/);
 assert.match(text(render('rockruff','bundle-usum')),/Own Tempo Rockruff at Lv. 25\+ at dusk/);
 assert.match(text(render('basculegion','bundle-sv')),/294 total recoil damage without fainting, then level up/);
 assert.match(text(render('feebas','bundle-sv')),/Trade · holding Prism Scale/);
 assert.doesNotMatch(text(render('feebas','bundle-bdsp')),/Meteorite|Prism Scale/);
 assert.match(text(render('alcremie','bundle-sv')),/Spin while Milcery holds a Sweet.*\n.*Caramel Swirl/);
});

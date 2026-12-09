import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {cardFileName,cardPokemon,cardRoster,cardState,defaultPortrait} from '../public/trainer-card-model.js';

test('the trainer card can start with saved Pokémon and keeps the six slots independent',()=>{
 const saved=[{id:25,name:'pikachu'},null,{id:10011,name:'rotom-fan'}];
 const roster=cardRoster(saved);
 assert.equal(roster.length,6);
 assert.deepEqual(roster[0],{id:25,key:'pikachu',name:'Pikachu'});
 assert.equal(roster[1],null);
 assert.equal(roster[2].key,'rotom-fan');
 roster[0].name='Partner Pikachu';
 assert.equal(saved[0].name,'pikachu');
 assert.equal(cardPokemon({id:'bad-id',key:'pikachu',name:'Pikachu'}),null);
});

test('saved card settings restore a Masters EX portrait and supported theme',()=>{
 const state=cardState({name:'Sky',theme:'sunset',portrait:'cynthia',team:[{id:906,key:'sprigatito',name:'Sprigatito'}]});
 assert.equal(state.theme,'sunset');
 assert.equal(state.portrait,'cynthia');
 assert.equal(state.team[0].name,'Sprigatito');
 const invalid=cardState({theme:'invalid',portrait:'https://example.com/photo.jpg'});
 assert.equal(invalid.theme,'midnight');
 assert.equal(invalid.portrait,defaultPortrait);
 assert.equal(cardFileName('Sky / East'),'sky-east-trainer-card.png');
 assert.equal(cardFileName(''),'rotodex-trainer-card.png');
});

test('Masters EX portraits have unique picker entries and original archive PNG paths',()=>{
 const rows=JSON.parse(readFileSync(new URL('../public/masters-portraits.json',import.meta.url),'utf8'));
 const entries=new Map(rows.map(([key,name,path])=>[key,{name,path}]));
 assert.ok(entries.size>=200);
 assert.equal(entries.size,rows.length);
 assert.equal(entries.get(defaultPortrait).name,'Red (Sygna Suit)');
 assert.equal(entries.get('cynthia').name,'Cynthia');
 for(const [key,,path] of rows){
  assert.match(path,/^\/media\/upload\/[a-f0-9]\/[a-f0-9]{2}\/Spr_Masters_[^/]+\.png$/);
  assert.ok(existsSync(new URL('../public/masters-portraits/'+key+'.webp',import.meta.url)),key);
 }
 const preview=readFileSync(new URL('../public/masters-portraits/'+defaultPortrait+'.webp',import.meta.url));
 assert.equal(preview.subarray(8,12).toString(),'WEBP');
});

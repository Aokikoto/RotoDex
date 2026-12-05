import test from 'node:test';import assert from 'node:assert/strict';
import {additionalModernBattles} from '../public/additional-modern-battles.js';
import {trainerRecords,trainerMessage} from '../src/discord-guides.js';
import {namesFor,nativeChoices} from '../src/discord-autocomplete.js';
test('ORAS and other modern games expose additional major trainers',()=>{
 assert.equal(additionalModernBattles.length,51);
 for(const game of ['omega-ruby','alpha-sapphire'])for(const n of ['roxanne','brawly','wattson','flannery','norman','winona','tate-and-liza','wallace','sidney','phoebe','glacia','drake','steven','wally'])assert.ok(namesFor('trainer',game).includes(n),game+' '+n);
 for(const [game,names] of [['x',['viola','grant','korrina','ramos','clemont','valerie','olympia','wulfric']],['lets-go-pikachu',['brock','misty','lt-surge','erika','koga','sabrina','blaine','giovanni']],['brilliant-diamond',['roark','gardenia','maylene','crasher-wake','fantina','byron','candice','volkner']],['sun',['hala','olivia','acerola','kahili']],['ultra-moon',['molayne','olivia','acerola','kahili']]])for(const n of names)assert.ok(namesFor('trainer',game).includes(n),game+' '+n);
 assert.ok(namesFor('trainer','omega-ruby').includes('tabitha')&&!namesFor('trainer','alpha-sapphire').includes('tabitha'));
 assert.ok(namesFor('trainer','alpha-sapphire').includes('shelly')&&!namesFor('trainer','omega-ruby').includes('shelly'));
 const steven=trainerRecords('steven','omega-ruby');assert.equal(steven.length,2);assert.equal(steven[1].choiceLabel,'Rematch — Pokémon League, Ever Grande City');
 assert.equal(trainerMessage('steven','omega-ruby','https://example.com',1).embeds[0].title,'Champion Steven');
 assert.match(trainerMessage('steven','alpha-sapphire','https://example.com',2).embeds.at(-1).description,/Metagrossite/);
 assert.ok(nativeChoices('trainer',[{name:'game',value:'omega-ruby'},{name:'name',value:'',focused:true}]).length>2);
});

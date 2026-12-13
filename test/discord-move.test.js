import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {moveMessage,readMoveControl} from '../src/discord-move.js';
import {moveAnimations} from '../src/move-animation-data.js';
import {gameVersions} from '../src/game-versions.js';

const origin='https://example.com',owner='123456789012345678';
const move={
 key:'thunderbolt',name:'Thunderbolt',category:'move',data:{
  id:85,name:'thunderbolt',type:{name:'electric'},damage_class:{name:'special'},
  flavor_text_entries:['red-blue','gold-silver','black-white','scarlet-violet'].map(name=>({
   language:{name:'en'},version_group:{name},flavor_text:'An electric attack.',
  })),
 },
};

test('move details show only the animation corresponding to the selected game bundle',()=>{
 const original=moveMessage(move,origin,owner,null,{game:'bundle-rby'});
 const japan=moveMessage(move,origin,owner,null,{game:'bundle-rbg-jp'});
 const unova=moveMessage(move,origin,owner,null,{game:'bundle-bw'});
 const modern=moveMessage(move,origin,owner,null,{game:'bundle-sv'});
 for(const payload of [original,japan,unova]){
  assert.match(payload.embeds[0].image.url,/^https:\/\/example\.com\/move-animations\/.+\.gif$/);
  assert.match(payload.embeds[0].footer.text,/Bulbagarden Archives/);
 }
 assert.equal(new Set([original,japan,unova].map(payload=>payload.embeds[0].image.url)).size,3);
 assert.equal(modern.embeds[0].image,undefined);
 const picker=original.components[1].components[0];
 const choice=readMoveControl({custom_id:picker.custom_id,values:['bundle-bw']},owner);
 assert.equal(moveMessage(move,origin,owner,null,choice).embeds[0].image.url,unova.embeds[0].image.url);
 const learners=moveMessage(move,origin,owner,null,{game:'bundle-rby',view:'learners'});
 assert.equal(learners.embeds[0].image,undefined);
 assert.match(learners.embeds[0].title,/Who Can Learn It/);
 const flamethrower={...move,key:'flamethrower',name:'Flamethrower',data:{...move.data,id:53}};
 const archived=moveMessage(flamethrower,origin,owner,null,{game:'bundle-bw'});
 assert.equal(archived.embeds[0].image,undefined);
 assert.match(archived.embeds[0].description,/\[Open battle animation\]\(https:\/\/archives\.bulbagarden\.net\/media\/upload\//);
 const rend={...move,key:'spacial-rend',name:'Spacial Rend',data:{...move.data,id:460}};
 const preview=game=>moveMessage(rend,origin,owner,null,{game}).embeds[0].image.url;
 assert.notEqual(preview('bundle-dp'),preview('bundle-platinum'));
 assert.equal(preview('bundle-platinum'),preview('bundle-hgss'));
 assert.notEqual(preview('bundle-bw'),preview('bundle-b2w2'));
});

test('each indexed preview has a GIF asset, documented main-series editions, and an archive citation',()=>{
 const versions=new Set(gameVersions);
 for(const previews of Object.values(moveAnimations)){
  for(const [file,games,source,original] of previews){
   assert.ok(games.length&&games.every(game=>versions.has(game)));
   assert.match(source,/^https:\/\/archives\.bulbagarden\.net\/wiki\/File:/);
   if(file){
    assert.match(file,/^[a-z0-9-]+\.gif$/);
    const asset=readFileSync(new URL('../public/move-animations/'+file,import.meta.url));
    assert.match(asset.toString('ascii',0,6),/^GIF8[79]a$/);
   }else{
    assert.match(original,/^https:\/\/archives\.bulbagarden\.net\/media\/upload\//);
   }
  }
 }
});

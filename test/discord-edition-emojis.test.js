import test from 'node:test';
import assert from 'node:assert/strict';
import images from '../src/discord-game-badge-images.js';
import {DiscordEditionEmojis,readEditionEmojiIds} from '../src/discord-edition-emojis.js';
import {editionBadges,editionEmojiName,gameOptionEmoji,gameTag} from '../src/discord-game-tags.js';

test('every edition has a 128×128 PNG and a valid Discord emoji name',()=>{
 assert.deepEqual(Object.keys(images),Object.keys(editionBadges));
 for(const [game,image] of Object.entries(images)){
  const png=Buffer.from(image,'base64');
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),128);
  assert.equal(png.readUInt32BE(20),128);
  assert.match(editionEmojiName(game),/^[a-z0-9_]{2,32}$/);
 }
});

test('registry reuses existing emojis and records progress when rate limited',async()=>{
 const storage=new Map(),applicationId='12345',calls=[];
 const storageAdapter={get:async key=>storage.get(key),put:async (key,value)=>storage.set(key,value)};
 const fetcher=async(url,options)=>{
  assert.equal(options.headers.Authorization,'Bot fixture');
  calls.push(url);
  if(url.endsWith('/applications/@me'))return Response.json({id:applicationId});
  assert.equal(url,`https://discord.com/api/v10/applications/${applicationId}/emojis`);
  if(options.method==='GET')return Response.json({items:[{name:'rd_red',id:'23456',available:true}]});
  const body=JSON.parse(options.body);
  if(body.name==='rd_blue'){
   assert.equal(body.image,'data:image/png;base64,'+images.blue);
   return Response.json({id:'34567'});
  }
  assert.equal(body.name,'rd_yellow');
  return Response.json({retry_after:30},{status:429});
 };
 const registry=new DiscordEditionEmojis(storageAdapter,'fixture',fetcher);
 await Promise.all([registry.synchronize(),registry.synchronize()]);
 await registry.synchronize();
 assert.equal(calls.length,4);
 const result=await registry.current();
 assert.deepEqual(result.ids,{red:'23456',blue:'34567'});
 assert.equal(result.lastStatus,429);
 assert.equal(gameTag('blue',result.ids),'<:rd_blue:34567>');
 assert.deepEqual(gameOptionEmoji('blue',result.ids),{emoji:{id:'34567',name:'rd_blue'}});
 assert.equal(gameTag('yellow',result.ids),'🟨 **Y**');

 const env={DISCORD_BOT_TOKEN:'fixture',PRESENCE:{idFromName:name=>name,get:()=>({fetch:async()=>Response.json(result)})}};
 assert.deepEqual(await readEditionEmojiIds(env,applicationId),result.ids);
 assert.equal(await readEditionEmojiIds(env,'wrong-app'),undefined);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import images from '../src/discord-game-badge-images.js';
import {DiscordEditionEmojiRegistry,DiscordEditionEmojis,editionEmojiStatus,readEditionEmojiIds,syncEditionEmojis} from '../src/discord-edition-emojis.js';
import {editionBadges,editionEmojiName,gameOptionEmoji,gameTag} from '../src/discord-game-tags.js';
import {mapGameBundles} from '../src/map-game-bundles.js';

test('every edition and multi-edition bundle has a valid 128×128 emoji',()=>{
 const bundles=mapGameBundles.filter(bundle=>bundle.editions.length>1).map(bundle=>bundle.id);
 assert.deepEqual(Object.keys(images),[...Object.keys(editionBadges),...bundles]);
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

 const env={DISCORD_BOT_TOKEN:'fixture',EDITION_EMOJIS:{idFromName:name=>name,get:()=>({fetch:async()=>Response.json(result)})}};
 assert.deepEqual(await readEditionEmojiIds(env,applicationId),result.ids);
 assert.equal(await readEditionEmojiIds(env,'wrong-app'),undefined);
});

test('the Worker uploads missing app emojis and saves their IDs in the durable registry',async t=>{
 const entries=new Map();
 const tx={get:async k=>entries.get(k),put:async (k,v)=>entries.set(k,v),delete:async k=>entries.delete(k)};
 const durable=new DiscordEditionEmojiRegistry({storage:{...tx,transaction:async fn=>fn(tx)}});
 const stub={fetch:(url,options)=>durable.fetch(new Request(url,options))};
 const env={DISCORD_BOT_TOKEN:'fixture',DISCORD_PUBLIC_KEY:'fixture-key',EDITION_EMOJIS:{idFromName:name=>name,get:()=>stub}};
 const games=Object.keys(images);
 const applicationId='12345';
 const existing=games.slice(0,-1).map((game,index)=>({name:editionEmojiName(game),id:String(1000+index)}));
 const discord=t.mock.method(globalThis,'fetch',async (url,options)=>{
  assert.equal(options.headers.Authorization,'Bot fixture');
  if(url.endsWith('/applications/@me'))return Response.json({id:applicationId,verify_key:'fixture-key'});
  if(options.method==='GET')return Response.json({items:existing});
  assert.equal(JSON.parse(options.body).name,editionEmojiName(games.at(-1)));
  return Response.json({id:'9000'});
 });
 await syncEditionEmojis(env);
 await syncEditionEmojis(env);
 assert.equal(discord.mock.callCount(),3);
 assert.equal((await editionEmojiStatus(env)).registered,games.length);
 assert.equal((await readEditionEmojiIds(env,applicationId))[games.at(-1)],'9000');
});

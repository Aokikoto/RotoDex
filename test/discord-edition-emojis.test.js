import test from 'node:test';
import assert from 'node:assert/strict';
import images from '../public/discord-game-badge-images.json' with {type:'json'};
import typeImages from '../src/discord-type-badge-images.js';
import tiles from '../src/discord-type-badge-tiles.js';
import swshTiles from '../src/discord-swsh-type-badge-tiles.js';
import {DiscordEditionEmojiRegistry,DiscordEditionEmojis,editionEmojiStatus,readEditionEmojiIds,syncEditionEmojis} from '../src/discord-edition-emojis.js';
import {editionBadges,editionEmojiName,gameOptionEmoji,gameTag} from '../src/discord-game-tags.js';
import {clipTypeText,typeTag} from '../src/discord-type-tags.js';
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
 let imageReads=0;
 const registry=new DiscordEditionEmojis(storageAdapter,'fixture',fetcher,undefined,async()=>{
  imageReads++;
  return images;
 });
 await Promise.all([registry.synchronize(),registry.synchronize()]);
 await registry.synchronize();
 assert.equal(calls.length,4);
 assert.equal(imageReads,1);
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

test('renamed badges are registered even when the requested emoji count stays the same',async()=>{
 const retired={'pokopia-cover':'pokopia','masters-ex-cover':'masters-ex','anime-cover':'anime'};
 const desired=Object.keys({...images,...typeImages,...tiles,...swshTiles});
 const ids=Object.fromEntries(desired.map((game,index)=>[retired[game]??game,String(index+1000)]));
 const values=new Map([['edition-emojis',{ids,lastStatus:200,refreshAt:Date.now()+86400000}]]);
 const store={get:async key=>values.get(key),put:async(key,value)=>values.set(key,value)};
 const registry=new DiscordEditionEmojiRegistry({storage:{...store,transaction:async fn=>fn(store)}});
 const response=await registry.fetch(new Request('https://edition-emojis.internal/',{method:'POST'}));
 assert.ok((await response.json()).lease);
 const env={DISCORD_BOT_TOKEN:'fixture',EDITION_EMOJIS:{idFromName:name=>name,
  get:()=>({fetch:url=>registry.fetch(new Request(url))})}};
 assert.equal((await editionEmojiStatus(env)).registered,desired.length-3);
});

test('the Worker registers proportional Sword/Shield badge tiles alongside previously registered emojis',async t=>{
 const entries=new Map();
 const tx={get:async k=>entries.get(k),put:async (k,v)=>entries.set(k,v),delete:async k=>entries.delete(k)};
 const durable=new DiscordEditionEmojiRegistry({storage:{...tx,transaction:async fn=>fn(tx)}});
 const stub={fetch:(url,options)=>durable.fetch(new Request(url,options))};
 const env={DISCORD_BOT_TOKEN:'fixture',DISCORD_PUBLIC_KEY:'fixture-key',EDITION_EMOJIS:{idFromName:name=>name,get:()=>stub}};
 const wide=Object.keys(typeImages).flatMap(key=>[1,2,3].map(part=>'t-'+key.slice(5)+part));
 const compact=Object.keys(typeImages).flatMap(key=>['left','right'].map(side=>'t-'+key.slice(5)+'-'+side));
 assert.deepEqual(Object.keys(tiles),[...wide,...compact]);
 const swshCompact=compact.map(key=>'t-swsh-'+key.slice(2));
 const previous=[...Object.keys(images),...Object.keys(typeImages),...Object.keys(tiles),...swshCompact];
 const types=wide.map(key=>'t-swsh-'+key.slice(2));
 assert.equal(types.length,54);
 assert.deepEqual(Object.keys(swshTiles),[...swshCompact,...types]);
 const applicationId='12345';
 const existingIds=Object.fromEntries(previous.map((key,index)=>[key,String(1000+index)]));
 entries.set('edition-emojis',{applicationId,ids:existingIds,lastStatus:200,refreshAt:Date.now()+86400000});
 const typeIds={};
 const discord=t.mock.method(globalThis,'fetch',async (url,options)=>{
  assert.equal(options.headers.Authorization,'Bot fixture');
  if(url.endsWith('/applications/@me'))return Response.json({id:applicationId,verify_key:'fixture-key'});
  if(options.method==='GET')return Response.json({items:Object.entries({...existingIds,...typeIds}).map(([key,id])=>({name:editionEmojiName(key),id}))});
  const badge=types[Object.keys(typeIds).length];
  const body=JSON.parse(options.body);
  assert.equal(body.name,editionEmojiName(badge));
  assert.equal(body.image,'data:image/png;base64,'+swshTiles[badge]);
  const png=Buffer.from(swshTiles[badge],'base64');
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),120);
  assert.equal(png.readUInt32BE(20),120);
  const id=String(9000+Object.keys(typeIds).length);
  typeIds[badge]=id;
  return Response.json({id});
 });
 await syncEditionEmojis(env);
 assert.equal(Object.keys(typeIds).length,25);
 const partial=await readEditionEmojiIds(env,applicationId);
 assert.ok(partial['t-swsh-steel1']);
 assert.equal(typeTag('steel',partial),['left','right'].map(side=>`<:rd_t_swsh_steel_${side}:${existingIds['t-swsh-steel-'+side]}>`).join('\u2060'));
 const legacyWide=Object.fromEntries(wide.map(key=>[key,existingIds[key]]));
 assert.equal(typeTag('electric',legacyWide),[1,2,3].map(part=>`<:rd_t_electric${part}:${existingIds['t-electric'+part]}>`).join('\u2060'));
 assert.equal(typeTag('steel',typeIds),'Steel');
 await syncEditionEmojis(env);
 await syncEditionEmojis(env);
 await syncEditionEmojis(env);
 assert.equal(discord.mock.callCount(),6+types.length);
 assert.equal((await editionEmojiStatus(env)).registered,previous.length+types.length);
 assert.deepEqual(await readEditionEmojiIds(env,applicationId),{...existingIds,...typeIds});
 const water=typeTag('water',{...existingIds,...typeIds});
 assert.equal(water,[1,2,3].map(part=>`<:rd_t_swsh_water${part}:${typeIds['t-swsh-water'+part]}>`).join('\u2060'));
 assert.equal(clipTypeText('Typing '+water,water.length),'Typing…');
 assert.equal(typeTag('stellar',typeIds),'Stellar');
});

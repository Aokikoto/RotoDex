import test from 'node:test';
import assert from 'node:assert/strict';
import {DiscordPresence,identifyPayload,resumeURL} from '../src/discord-presence.js';
test('presence requests minimal intents and online status',()=>{
 const p=identifyPayload('test-secret');assert.equal(p.op,2);assert.equal(p.d.intents,0);assert.equal(p.d.presence.status,'online');assert.equal(p.d.presence.activities[0].name,'Pokémon | /pokemon');
});

test('presence requests guild snapshots and voice-state events when a voice player is configured',()=>{
 assert.equal(identifyPayload('test-secret',true).d.intents,129);
});
test('resume URL is restricted to Discord gateway',()=>{
 assert.equal(resumeURL('wss://gateway-us-east1-b.discord.gg'),'https://gateway-us-east1-b.discord.gg/?v=10&encoding=json');
 assert.equal(resumeURL('wss://example.com'),'https://gateway.discord.gg/?v=10&encoding=json');
});
test('presence remains disabled without a secret',async()=>{
 const d=new DiscordPresence({},{});const r=await d.fetch(new Request('https://presence.internal/ensure',{method:'POST'}));assert.deepEqual(await r.json(),{configured:false,connected:false});
});
test('gateway handles READY and heartbeat acknowledgements',()=>{
 const d=new DiscordPresence({},{DISCORD_BOT_TOKEN:'test'}),sent=[],ws={readyState:1,send:s=>sent.push(JSON.parse(s)),close:()=>{}};d.socket=ws;
 d.message(ws,JSON.stringify({op:0,t:'READY',s:1,d:{session_id:'abc',resume_gateway_url:'wss://gateway.discord.gg'}}));
 assert.equal(d.ready,true);d.heartbeat(ws);assert.deepEqual(sent[0],{op:1,d:1});assert.equal(d.ack,false);d.message(ws,'{"op":11}');assert.equal(d.ack,true);d.disconnected(ws,1006);assert.equal(d.ready,false);assert.equal(d.session,'abc');
});

test('requester voice lookups wait for Discord voice data and reject stale sessions',async()=>{
 const presence=new DiscordPresence({},{DISCORD_BOT_TOKEN:'test'});
 const guildId='111111111111111111',requesterId='222222222222222222',channelId='333333333333333333';
 const status=async()=> (await presence.fetch(new Request('https://presence.internal/radio-voice/control',{
  method:'POST',body:JSON.stringify({action:'requester-voice',guildId,requesterId}),
 }))).json();
 const ws={readyState:1,send(){},close(){}};
 presence.socket=ws;
 const event=(t,d)=>presence.message(ws,JSON.stringify({op:0,t,d}));
 event('READY',{session_id:'test'});
 assert.deepEqual(await status(),{state:'gateway-offline'});
 event('GUILD_CREATE',{id:guildId,voice_states:[]});
 assert.deepEqual(await status(),{state:'not-in-voice'});
 event('VOICE_STATE_UPDATE',{guild_id:guildId,user_id:requesterId,channel_id:channelId});
 assert.deepEqual(await status(),{state:'ready',channelId});
 presence.disconnected(ws,1006);
 assert.deepEqual(await status(),{state:'gateway-offline'});
});

test('status startup is throttled and exposes only safe diagnostics',async()=>{const d=new DiscordPresence({},{DISCORD_BOT_TOKEN:'never-output-this'});let calls=0;d.open=async()=>{calls++;d.phase='upgrade-rejected';d.upgradeStatus=403;d.retryAt=Date.now()+60000;};const req=()=>new Request('https://presence.internal/status');const a=await (await d.fetch(req())).json();await d.fetch(req());assert.equal(calls,1);assert.equal(a.phase,'upgrade-rejected');assert.equal(a.upgradeStatus,403);assert.equal(a.connected,false);assert.ok(!JSON.stringify(a).includes('never-output-this'));});

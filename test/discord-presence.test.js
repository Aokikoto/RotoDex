import test from 'node:test';
import assert from 'node:assert/strict';
import {DiscordPresence,identifyPayload,resumeURL} from '../src/discord-presence.js';
import {commands} from '../src/discord.js';
test('presence requests minimal intents and online status',()=>{
 const p=identifyPayload('test-secret');assert.equal(p.op,2);assert.equal(p.d.intents,0);assert.equal(p.d.presence.status,'online');assert.equal(p.d.presence.activities[0].name,'Pokémon | /pokemon');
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

test('status startup is throttled and exposes only safe diagnostics',async()=>{const d=new DiscordPresence({storage:{get:async()=>undefined}},{DISCORD_BOT_TOKEN:'never-output-this'});let calls=0;d.open=async()=>{calls++;d.phase='upgrade-rejected';d.upgradeStatus=403;d.retryAt=Date.now()+60000;};const req=()=>new Request('https://presence.internal/status');const a=await (await d.fetch(req())).json();await d.fetch(req());assert.equal(calls,1);assert.equal(a.phase,'upgrade-rejected');assert.equal(a.upgradeStatus,403);assert.equal(a.connected,false);assert.ok(!JSON.stringify(a).includes('never-output-this'));});

test('the scheduled registration checkpoint skips future writes after verification',async t=>{
 const applicationId='123456789012345678',key='fixture-key',token='test-token';
 const app={
  id:applicationId,verify_key:key,
  integration_types_config:{0:{},1:{oauth2_install_params:{scopes:['applications.commands'],permissions:'0'}}},
 };
 const fetcher=t.mock.method(globalThis,'fetch',async (url,request)=>{
  assert.equal(request.method,'GET');
  assert.equal(request.headers.Authorization,'Bot '+token);
  return Response.json(url.endsWith('/applications/@me')?app:commands);
 });
 const data=new Map();
 const presence=new DiscordPresence({
  storage:{get:async key=>data.get(key),put:async(key,value)=>{data.set(key,value);}},
 },{DISCORD_BOT_TOKEN:token,DISCORD_PUBLIC_KEY:key});
 presence.ensure=async()=>{};
 const register=()=>presence.fetch(new Request('https://presence.internal/register-user-install',{method:'POST'}));
 const first=await (await register()).json();
 assert.deepEqual(first,{complete:true,applicationId,commandCount:commands.length});
 assert.deepEqual(await (await register()).json(),first);
 assert.equal(fetcher.mock.callCount(),3);
 const status=await (await presence.fetch(new Request('https://presence.internal/status'))).json();
 assert.deepEqual(status.commandRegistration,first);
});

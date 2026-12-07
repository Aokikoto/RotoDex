import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/discord.js';
import {registerDiscordCommands} from '../src/discord-registration.js';
import {DiscordPresence} from '../src/discord-presence.js';

const appId='123456789012345678';
const api='https://discord.com/api/v10';
const commandPath='/applications/'+appId+'/commands';

test('every slash command supports both installation types and all three interaction contexts',()=>{
 for(const command of commands){
  assert.equal(command.type,1,command.name);
  assert.deepEqual(command.integration_types,[0,1],command.name);
  assert.deepEqual(command.contexts,[0,1,2],command.name);
  for(const option of command.options??[])if(option.type===3)assert.ok(option.autocomplete||option.choices?.length,command.name+' '+option.name);
 }
 for(const commandName of ['tm','berry'])assert.deepEqual(
  commands.find(command=>command.name===commandName).options.map(({name,required,autocomplete})=>[name,required,autocomplete]),
  [['game',true,true],['name',true,true]],
 );
});

test('scheduled registration verifies the desired schema once per revision',async t=>{
 const memory=new Map();
 const storage={get:async key=>memory.get(key),put:async(key,value)=>memory.set(key,value)};
 const registered=commands.map((command,index)=>({...command,id:String(index+1)}));
 const fetcher=t.mock.method(globalThis,'fetch',async(url,{method})=>{
  assert.equal(method,'GET');
  if(url===api+'/applications/@me')return Response.json({id:appId,verify_key:'test-key',integration_types_config:{0:{},1:{oauth2_install_params:{scopes:['applications.commands']}}}});
  assert.equal(url,api+commandPath);
  return Response.json(registered);
 });
 const object=new DiscordPresence({storage},{DISCORD_BOT_TOKEN:'test-token',DISCORD_PUBLIC_KEY:'test-key'});
 const invoke=async()=>(await object.fetch(new Request('https://presence.internal/register-commands',{method:'POST'}))).json();
 const [first,concurrent]=await Promise.all([invoke(),invoke()]);
 assert.equal(first.state,'verified');
 assert.equal(first.commandCount,commands.length);
 assert.match(first.revision,/^[0-9a-f]{64}$/);
 assert.deepEqual(concurrent,first);
 assert.deepEqual(await invoke(),first);
 assert.equal(fetcher.mock.callCount(),3);
 const status=await object.fetch(new Request('https://presence.internal/register-commands'));
 assert.deepEqual(await status.json(),first);
});

test('registration retains guild settings and upserts and verifies only global commands',async()=>{
 const guildInstallation={oauth2_install_params:{scopes:['bot','applications.commands'],permissions:'2048'}};
 let application={id:appId,verify_key:'fixture-key',integration_types_config:{0:guildInstallation}};
 const registered=[
  {id:'1',type:1,name:'pokemon',default_member_permissions:'2048',integration_types:[0],contexts:[0,1]},
  {id:'2',type:1,name:'another-command'},
 ];
 const writes=[];
 const fetcher=async(url,request)=>{
  assert.equal(request.headers.Authorization,'Bot test-token');
  assert.ok(url.startsWith(api));
  const path=url.slice(api.length);
  const {method}=request;
  if(method==='GET'){
   if(path==='/applications/@me')return Response.json(application);
   assert.equal(path,commandPath);
   return Response.json(registered.map(entry=>({
    ...entry,
    ...(entry.contexts?{contexts:[...entry.contexts].reverse()}:{}),
    ...(entry.integration_types?{integration_types:[...entry.integration_types].reverse()}:{}),
    ...(entry.options?.length?{options:entry.options.map(({required,...option})=>required?{...option,required}:option)}:{}),
   })));
  }
  const body=JSON.parse(request.body);
  writes.push({method,path});
  if(path==='/applications/@me'){
   assert.equal(method,'PATCH');
   assert.deepEqual(body.integration_types_config,{
    0:guildInstallation,
    1:{oauth2_install_params:{scopes:['applications.commands'],permissions:'0'}},
   });
   application={...application,...body};
   return Response.json(application);
  }
  const command=commands.find(entry=>entry.name===body.name);
  assert.ok(command);
  assert.deepEqual(body.options,command.options??[]);
  assert.deepEqual(body.integration_types,[0,1]);
  assert.deepEqual(body.contexts,[0,1,2]);
  if(path===commandPath+'/1'){
   assert.equal(method,'PATCH');
   registered[0]={...registered[0],...body};
   return Response.json(registered[0]);
  }
  assert.equal(method,'POST');
  assert.equal(path,commandPath);
  const created={...body,id:String(registered.length+1)};
  registered.push(created);
  return Response.json(created);
 };

 const options={applicationId:appId,verifyKey:'fixture-key',fetcher};
 const expected={applicationId:appId,commandCount:commands.length};
 assert.deepEqual(await registerDiscordCommands('test-token',options),expected);
 assert.equal(writes.length,commands.length+1);
 assert.equal(registered[0].default_member_permissions,'2048');
 assert.equal(registered[1].name,'another-command');
 writes.length=0;
 assert.deepEqual(await registerDiscordCommands('test-token',options),expected);
 assert.deepEqual(writes,[]);
});

test('registration checks the target application before writing anything',async()=>{
 const fetcher=async(url,{method})=>{
  assert.equal(method,'GET');
  assert.equal(url,api+'/applications/@me');
  return Response.json({id:appId,verify_key:'different-key'});
 };
 await assert.rejects(registerDiscordCommands('test-token',{verifyKey:'fixture-key',fetcher}),/different Discord application/);
});

import {commands} from './discord.js';

const api='https://discord.com/api/v10';
const commandScope='applications.commands';

export async function discordCommandRevision(){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(commands)));
 return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
}

function hasFields(actual,expected){
 if(Array.isArray(expected)){
  return Array.isArray(actual)&&actual.length===expected.length&&expected.every((value,index)=>hasFields(actual[index],value));
 }
 if(expected&&typeof expected==='object'){
  return actual!=null&&Object.entries(expected).every(([key,value])=>{
   const field=actual[key];
   if(key==='contexts'||key==='integration_types'){
    return Array.isArray(field)&&hasFields([...field].sort(),[...value].sort());
   }
   // Discord can omit false flags on optional command options.
   if(key==='required'||key==='autocomplete')return hasFields(field??false,value);
   return hasFields(field,value);
  });
 }
 return actual===expected;
}

export async function registerDiscordCommands(token,{applicationId,verifyKey,fetcher=globalThis.fetch,onRegistered}={}){
 if(!token)throw new Error('Set DISCORD_BOT_TOKEN in your environment.');
 async function request(path,method='GET',body){
  const headers={Authorization:'Bot '+token,'Content-Type':'application/json'};
  for(let attempt=0;;attempt++){
   const response=await fetcher(api+path,{method,headers,body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
   if(response.status===429&&attempt<8){
    const data=await response.json().catch(()=>({}));
    const delay=Number(data.retry_after??response.headers.get('Retry-After')??5);
    await new Promise(resolve=>setTimeout(resolve,Math.ceil((Number.isFinite(delay)&&delay>=0?delay:5)*1000)+250));
    continue;
   }
   if(!response.ok){
    const data=await response.json().catch(()=>({}));
    const code=Number.isInteger(data.code)?' (Discord code '+data.code+')':'';
    throw new Error(method+' '+path+' failed with HTTP '+response.status+code+'.');
   }
   return response.json();
  }
 }

 const application=await request('/applications/@me');
 const id=application.id;
 if(!/^\d{1,22}$/.test(id)||applicationId&&id!==applicationId||verifyKey&&application.verify_key!==verifyKey){
  throw new Error('The bot token belongs to a different Discord application.');
 }
 const installations=application.integration_types_config??{};
 const userInstallation=installations['1']??{};
 const userParams=userInstallation.oauth2_install_params??{};
 if(!installations['0']||!userParams.scopes?.includes(commandScope)){
  const updated=await request('/applications/@me','PATCH',{
   integration_types_config:{
    ...installations,
    0:installations['0']??{oauth2_install_params:application.install_params??{scopes:['bot',commandScope],permissions:'0'}},
    1:{...userInstallation,oauth2_install_params:{
     ...userParams,scopes:[...new Set([...(userParams.scopes??[]),commandScope])],permissions:'0',
    }},
   },
  });
  if(!updated.integration_types_config?.['0']||!updated.integration_types_config?.['1']?.oauth2_install_params?.scopes?.includes(commandScope)){
   throw new Error('Discord did not confirm both application installation contexts.');
  }
 }

 const path='/applications/'+id+'/commands';
 const existing=await request(path);
 for(const command of commands){
  const {type,...fields}=command;
  const desired={...fields,options:fields.options??[]};
  const previous=existing.find(entry=>entry.type===type&&entry.name===command.name);
  if(previous){
   if(!hasFields({...previous,options:previous.options??[]},desired))await request(path+'/'+previous.id,'PATCH',desired);
  }else await request(path,'POST',{...desired,type});
  onRegistered?.(command.name);
 }

 const registered=await request(path);
 const differences=commands.flatMap(command=>{
  const entry=registered.find(record=>record.type===command.type&&record.name===command.name);
  if(!entry)return ['/'+command.name+' missing'];
  const actual={...entry,options:entry.options??[]};
  const fields=Object.entries({...command,options:command.options??[]})
   .filter(([key,value])=>!hasFields(actual,{[key]:value})).map(([key])=>key);
  return fields.length?['/'+command.name+' ('+fields.join(', ')+')']:[];
 });
 if(differences.length){
  throw new Error('Discord returned different global settings for '+differences.join(', ')+'.');
 }
 return {applicationId:id,commandCount:commands.length};
}

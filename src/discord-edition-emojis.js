import images from './discord-game-badge-images.js';
import {editionEmojiName} from './discord-game-tags.js';

const discord='https://discord.com/api/v10';
const storageKey='edition-emojis';
const editionNames=new Map(Object.keys(images).map(game=>[editionEmojiName(game),game]));
const validId=id=>typeof id==='string'&&/^\d{1,22}$/.test(id);
const total=editionNames.size;

function presenceStub(env){
 return env.PRESENCE?.get(env.PRESENCE.idFromName('rotodex-gateway'));
}

export async function readEditionEmojiIds(env,applicationId){
 if(!env.DISCORD_BOT_TOKEN||!env.PRESENCE)return undefined;
 try{
  const response=await presenceStub(env).fetch('https://presence.internal/edition-emojis',{signal:AbortSignal.timeout(1200)});
  if(!response.ok)return undefined;
  const registry=await response.json();
  if(registry.applicationId===applicationId)return registry.ids;
 }catch{ /* The standard tags remain available while the registry reconnects. */ }
}

class DiscordEmojiError extends Error {
 constructor(status,retryAt){super('Discord emoji request failed');this.status=status;this.retryAt=retryAt;}
}

export class DiscordEditionEmojis {
 constructor(storage,token,fetcher=(url,options)=>fetch(url,options)){
  this.storage=storage;
  this.token=token;
  this.fetcher=fetcher;
  this.syncing=null;
 }

 async current(){return await this.storage?.get(storageKey)??{ids:{}};}

 async status(){
  const {ids,lastStatus,retryAt}=await this.current();
  return {registered:Object.keys(ids).length,total,lastStatus:lastStatus??null,retryAt:retryAt?new Date(retryAt).toISOString():null};
 }

 async request(path,body){
  const response=await this.fetcher(discord+path,{
   redirect:'error',
   method:body?'POST':'GET',
   headers:{Authorization:'Bot '+this.token,...(body?{'Content-Type':'application/json'}:{})},
   ...(body?{body:JSON.stringify(body)}:{}),
   signal:AbortSignal.timeout(6000),
  });
  if(response.ok)return response.json();
  const seconds=response.status===429?(await response.json().catch(()=>({}))).retry_after:undefined;
  const delay=Number.isFinite(seconds)&&seconds>=0?Math.max(1000,seconds*1000):300000;
  throw new DiscordEmojiError(response.status,Date.now()+delay);
 }

 async synchronize(){
  if(!this.token||!this.storage)return;
  if(!this.syncing)this.syncing=this.register().finally(()=>{this.syncing=null;});
  return this.syncing;
 }

 async register(){
  const current=await this.current();
  if(Date.now()<current.retryAt||Date.now()<current.refreshAt&&Object.keys(current.ids).length===total)return;
  let next={...current};
  try{
   const application=await this.request('/applications/@me');
   if(!validId(application.id))throw new DiscordEmojiError(502,Date.now()+300000);
   const path='/applications/'+application.id+'/emojis';
   const {items}=await this.request(path);
   const ids=Object.fromEntries(items.filter(emoji=>editionNames.has(emoji.name)&&validId(emoji.id)&&emoji.available!==false)
    .map(emoji=>[editionNames.get(emoji.name),emoji.id]));
   next={applicationId:application.id,ids,lastStatus:200};
   // Keep registration under the Worker's per-invocation subrequest limit.
   const missing=[...editionNames].filter(([,game])=>!Object.hasOwn(ids,game)).slice(0,25);
   for(const [name,game] of missing){
    const emoji=await this.request(path,{name,image:'data:image/png;base64,'+images[game]});
    if(!validId(emoji.id))throw new DiscordEmojiError(502,Date.now()+300000);
    ids[game]=emoji.id;
   }
   next.refreshAt=Date.now()+86400000;
  }catch(error){
   next.lastStatus=error.status??503;
   next.retryAt=error.retryAt??Date.now()+300000;
   console.warn('Edition emoji sync returned status',next.lastStatus);
  }
  await this.storage.put(storageKey,next);
 }
}

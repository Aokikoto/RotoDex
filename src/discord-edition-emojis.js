import typeImages from './discord-type-badge-images.js';
import typeTiles from './discord-type-badge-tiles.js';
import swshTypeTiles from './discord-swsh-type-badge-tiles.js';
import {editionBadges,editionEmojiName} from './discord-game-tags.js';
import {mapGameBundles} from './map-game-bundles.js';

const discord='https://discord.com/api/v10';
const storageKey='edition-emojis';
const leaseKey='edition-emoji-sync';
const typeBadgeImages={...typeImages,...typeTiles,...swshTypeTiles};
const bundles=mapGameBundles.filter(bundle=>bundle.editions.length>1).map(bundle=>bundle.id);
const keys=[...Object.keys(editionBadges),...bundles,...Object.keys(typeBadgeImages)];
const editionNames=new Map(keys.map(game=>[editionEmojiName(game),game]));
const validId=id=>typeof id==='string'&&/^\d{1,22}$/.test(id);
const total=editionNames.size;

function registryStub(env){
 return env.EDITION_EMOJIS?.get(env.EDITION_EMOJIS.idFromName('rotodex-edition-emojis'));
}

async function readRegistry(env){
 if(!env.DISCORD_BOT_TOKEN||!env.EDITION_EMOJIS)return undefined;
 try{
  const response=await registryStub(env).fetch('https://edition-emojis.internal/',{signal:AbortSignal.timeout(1200)});
  if(response.ok)return await response.json();
 }catch{ /* The standard tags remain available while the registry reconnects. */ }
}

export async function readEditionEmojiIds(env,applicationId){
 const registry=await readRegistry(env);
 if(registry?.applicationId===applicationId)return registry?.ids;
}

const currentEnough=state=>Date.now()<state?.retryAt||
 Date.now()<state?.refreshAt&&keys.every(game=>validId(state.ids?.[game]));

export async function editionEmojiStatus(env){
 const {ids={},lastStatus,lastOperation,errorName,retryAt}=await readRegistry(env)??{};
 return {registered:keys.filter(game=>validId(ids[game])).length,total,lastStatus:lastStatus??null,lastOperation:lastOperation??null,
  errorName:errorName??null,retryAt:retryAt?new Date(retryAt).toISOString():null};
}

export class DiscordEditionEmojiRegistry {
 constructor(state){this.storage=state.storage;}

 async fetch(request){
  if(request.method==='GET')return Response.json(await this.storage.get(storageKey)??{ids:{}});
  if(request.method==='POST'){
   const result=await this.storage.transaction(async tx=>{
    const state=await tx.get(storageKey)??{ids:{}};
    const active=await tx.get(leaseKey);
    if(currentEnough(state)||active?.expiresAt>Date.now())return null;
    const lease={id:crypto.randomUUID(),expiresAt:Date.now()+180000};
    await tx.put(leaseKey,lease);
    return {state,lease:lease.id};
   });
   return Response.json(result);
  }
  if(request.method==='PUT'){
   const {state,lease}=await request.json();
   const stored=await this.storage.transaction(async tx=>{
    const active=await tx.get(leaseKey);
    if(!active||lease!==active.id)return false;
    await tx.put(storageKey,state);
    await tx.delete(leaseKey);
    return true;
   });
   return new Response(null,{status:stored?204:409});
  }
  return new Response('Method not allowed',{status:405});
 }
}

export async function syncEditionEmojis(env){
 const stub=registryStub(env);
 if(!env.DISCORD_BOT_TOKEN||!stub)return;
 const url='https://edition-emojis.internal/';
 const response=await stub.fetch(url,{method:'POST'});
 if(!response.ok)throw new Error('Could not reserve the emoji registry');
 const reserved=await response.json();
 if(!reserved)return;
 const storage={
  get:async()=>reserved.state,
  put:async (_key,state)=>{
   const saved=await stub.fetch(url,{method:'PUT',body:JSON.stringify({state,lease:reserved.lease})});
   if(!saved.ok)throw new Error('Could not save the emoji registry');
  },
 };
 const loadGameImages=async()=>{
  const response=await env.ASSETS.fetch('https://assets.internal/discord-game-badge-images.json');
  if(!response.ok)throw new Error('Could not load game badge images');
  return response.json();
 };
 await new DiscordEditionEmojis(storage,env.DISCORD_BOT_TOKEN,undefined,env.DISCORD_PUBLIC_KEY,loadGameImages).synchronize();
}

class DiscordEmojiError extends Error {
 constructor(status,retryAt){super('Discord emoji request failed');this.status=status;this.retryAt=retryAt;}
}

export class DiscordEditionEmojis {
 constructor(storage,token,fetcher=(url,options)=>fetch(url,options),publicKey,loadGameImages){
  this.storage=storage;
  this.token=token;
  this.fetcher=fetcher;
  this.publicKey=publicKey;
  this.loadGameImages=loadGameImages;
  this.syncing=null;
 }

 async current(){return await this.storage?.get(storageKey)??{ids:{}};}

 async request(path,body){
  const response=await this.fetcher(discord+path,{
   redirect:'manual',
   method:body?'POST':'GET',
   headers:{Authorization:'Bot '+this.token,'Content-Type':'application/json'},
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
  if(currentEnough(current))return;
  let next={...current};
  let operation='identify application';
  try{
   const application=await this.request('/applications/@me');
   if(!validId(application.id))throw new DiscordEmojiError(502,Date.now()+300000);
   if(this.publicKey&&application.verify_key!==this.publicKey)throw new DiscordEmojiError(403,Date.now()+300000);
   const path='/applications/'+application.id+'/emojis';
   operation='list emojis';
   const {items}=await this.request(path);
   if(!Array.isArray(items))throw new DiscordEmojiError(502,Date.now()+60000);
   const ids=Object.fromEntries(items.filter(emoji=>editionNames.has(emoji.name)&&validId(emoji.id)&&emoji.available!==false)
    .map(emoji=>[editionNames.get(emoji.name),emoji.id]));
   next={applicationId:application.id,ids,lastStatus:200};
   // Keep registration under the Worker's per-invocation subrequest limit.
   const missing=[...editionNames].filter(([,game])=>!Object.hasOwn(ids,game)).slice(0,25);
   let gameImages;
   for(const [name,game] of missing){
    operation='load badge image';
    const image=typeBadgeImages[game]??(gameImages??=await this.loadGameImages())[game];
    if(typeof image!=='string'||!image)throw new DiscordEmojiError(502,Date.now()+300000);
    operation='upload emoji';
    const emoji=await this.request(path,{name,image:'data:image/png;base64,'+image});
    if(!validId(emoji.id))throw new DiscordEmojiError(502,Date.now()+300000);
    ids[game]=emoji.id;
   }
   next.refreshAt=Date.now()+86400000;
  }catch(error){
   next.lastStatus=error.status??503;
   next.lastOperation=operation;
   next.errorName=error.name??null;
   next.retryAt=error.retryAt??Date.now()+60000;
   console.warn('Edition emoji sync returned status',next.lastStatus,operation,next.errorName);
  }
  await this.storage.put(storageKey,next);
 }
}

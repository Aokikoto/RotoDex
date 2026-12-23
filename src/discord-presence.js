// One outbound Discord Gateway session, independent of HTTP slash-command processing.
import {discordCommandRevision,registerDiscordCommands} from './discord-registration.js';
import {RadioVoiceBridge,isRadioVoicePath} from './radio-voice.js';
import {createRadioAnnouncer} from './radio-announcement.js';
import {readEditionEmojiIds} from './discord-edition-emojis.js';

const DEFAULT_GATEWAY='https://gateway.discord.gg/?v=10&encoding=json';
const commandStateKey='global-command-registration';
const fatal=new Set([4004,4010,4011,4012,4013,4014]);
const invalidSession=new Set([4007,4009]);
export const identifyPayload=(token,voice=false)=>({op:2,d:{token,intents:voice?129:0,properties:{os:'linux',browser:'RotoDex',device:'RotoDex'},presence:{since:null,activities:[{name:'Pokémon | /pokemon',type:0}],status:'online',afk:false}}});
export function resumeURL(value){
 try{const u=new URL(value);if(u.protocol==='wss:'&&(u.hostname==='gateway.discord.gg'||u.hostname.endsWith('.discord.gg'))){u.protocol='https:';u.search='?v=10&encoding=json';return u.href;}}catch{}
 return DEFAULT_GATEWAY;
}
export class DiscordPresence {
 constructor(state,env){this.state=state;this.env=env;this.socket=null;this.connecting=null;this.seq=null;this.session=null;this.resume=DEFAULT_GATEWAY;this.ready=false;this.ack=true;this.timer=null;this.helloTimer=null;this.retryAt=0;this.failures=0;this.phase='idle';this.closeCode=null;this.upgradeStatus=null;
  const announce=createRadioAnnouncer(state.storage,env.DISCORD_BOT_TOKEN,work=>state.waitUntil?.(work),undefined,async guildId=>{
   const [live,emojiIds]=await Promise.all([
    this.voice.statusWithNextTrack(guildId),
    readEditionEmojiIds(env,this.userId??env.DISCORD_APPLICATION_ID??env.DISCORD_CLIENT_ID),
   ]);
   return {upNext:live.upNext,emojiIds};
  });
  this.voice=new RadioVoiceBridge(env.RADIO_VOICE_PUBLIC_KEY,payload=>Boolean(this.ready&&this.socket&&this.send(this.socket,payload)),announce,
   ()=>this.ready&&this.socket?.readyState===1);
 }
 async fetch(request){
  const path=new URL(request.url).pathname;
  if(isRadioVoicePath(path))return this.voice.fetch(request);
  if(path==='/status'){
   if(this.env.DISCORD_BOT_TOKEN)await this.ensure();
   return Response.json(this.status());
  }
  if(path==='/register-commands'&&request.method==='GET')return Response.json(await this.state.storage.get(commandStateKey)??{state:'pending'});
  if(path==='/register-commands'&&request.method==='POST'){
   if(!this.env.DISCORD_BOT_TOKEN||!this.env.DISCORD_PUBLIC_KEY)return new Response('Not configured',{status:503});
   this.commandSync??=this.registerCommands().finally(()=>{this.commandSync=null;});
   const result=await this.commandSync;
   return Response.json(result,{status:result.state==='verified'?200:503});
  }
  if(path!=='/ensure'||request.method!=='POST')return new Response('Not found',{status:404});
  if(!this.env.DISCORD_BOT_TOKEN)return Response.json({configured:false,connected:false});
  await this.ensure();
  return Response.json(this.status());
 }
 async registerCommands(){
  const revision=await discordCommandRevision();
  const previous=await this.state.storage.get(commandStateKey);
  if(previous?.revision===revision&&(previous.state==='verified'||Date.now()<previous.retryAt))return previous;
  try{
   const result=await registerDiscordCommands(this.env.DISCORD_BOT_TOKEN,{verifyKey:this.env.DISCORD_PUBLIC_KEY});
   const status={state:'verified',revision,commandCount:result.commandCount};
   await this.state.storage.put(commandStateKey,status);
   return status;
  }catch(error){
   console.warn('Discord command registration failed',error.message);
   const status={state:'retrying',revision,retryAt:Date.now()+300000};
   await this.state.storage.put(commandStateKey,status);
   return status;
  }
 }
 status(){return {configured:!!this.env.DISCORD_BOT_TOKEN,connected:!!(this.ready&&this.socket?.readyState===1),phase:this.phase,closeCode:this.closeCode,upgradeStatus:this.upgradeStatus,radioVoiceRouting:'requester',retryAt:this.retryAt?new Date(this.retryAt).toISOString():null,radioVoicePlayerVersion:this.voice.playerVersion,radioAudioBackend:this.voice.audioBackend,radioQueueAvailable:this.voice.queues,radioTimingAvailable:this.voice.timing,radioShuffleAvailable:this.voice.queueShuffle,radioAnyArtistAvailable:this.voice.anyArtist,radioAudioProgressAvailable:this.voice.audioProgress,radioSoundtracksAvailable:this.voice.soundtracks,radioSoundtrackCoversAvailable:this.voice.soundtracks,radioDashboardQueueControls:this.voice.dashboardQueueControls,radioDashboardPlayNext:this.voice.dashboardPlayNext,radioMultiGuildAvailable:this.voice.multiGuild};}
 async ensure(){
  if(this.socket?.readyState===1||Date.now()<this.retryAt)return;
  if(this.connecting)return this.connecting;
  this.connecting=this.open();
  try{await this.connecting;}finally{this.connecting=null;}
 }
 async open(){
  try{
   this.phase='connecting';this.upgradeStatus=null;this.closeCode=null;
   const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);let r;
   try{r=await fetch(this.session?this.resume:DEFAULT_GATEWAY,{headers:{Upgrade:'websocket'},signal:controller.signal});}finally{clearTimeout(timeout);}
   this.upgradeStatus=r.status;
   if(!r.webSocket){this.phase='upgrade-rejected';throw Error('Gateway upgrade failed');}
   const ws=r.webSocket;
   this.socket=ws;this.ready=false;this.ack=true;
   ws.addEventListener('message',event=>{if(this.socket===ws)this.message(ws,event.data);});
   ws.addEventListener('close',event=>{if(this.socket===ws)this.disconnected(ws,event.code);});
   ws.addEventListener('error',()=>{if(this.socket===ws)this.reconnect(ws);});
   this.phase='awaiting-hello';ws.accept();
   this.helloTimer=setTimeout(()=>this.reconnect(ws,'hello-timeout'),15000);
  }catch{if(this.phase!=='upgrade-rejected')this.phase='connection-error';if(this.socket){const ws=this.socket;this.socket=null;try{ws.close(4000,'Connection failed');}catch{}}this.retryAt=Date.now()+Math.min(300000,60000*2**Math.min(this.failures++,3));console.warn('Discord presence:',this.phase,this.upgradeStatus);}
 }
 send(ws,payload){try{ws.send(JSON.stringify(payload));return true;}catch{this.reconnect(ws);return false;}}
 heartbeat(ws){
  if(this.socket!==ws)return;
  if(!this.ack){this.reconnect(ws,'heartbeat-timeout');return;}
  this.ack=false;this.send(ws,{op:1,d:this.seq});
 }
 message(ws,raw){
  let p;try{p=JSON.parse(raw);}catch{return;}
  if(p.s!=null)this.seq=p.s;
  switch(p.op){
   case 10:{
    clearTimeout(this.helloTimer);clearTimeout(this.timer);
    const interval=Number(p.d?.heartbeat_interval);
    if(!Number.isFinite(interval)||interval<1000){this.reconnect(ws);return;}
    const tick=()=>{if(this.socket!==ws)return;this.heartbeat(ws);if(this.socket===ws)this.timer=setTimeout(tick,interval);};
    this.timer=setTimeout(tick,Math.random()*interval);
    this.phase=this.session?'resuming':'identifying';this.send(ws,this.session?{op:6,d:{token:this.env.DISCORD_BOT_TOKEN,session_id:this.session,seq:this.seq}}:identifyPayload(this.env.DISCORD_BOT_TOKEN,Boolean(this.env.RADIO_VOICE_PUBLIC_KEY)));
    break;
   }
   case 0:
    if(p.t==='READY'){this.session=p.d.session_id;this.userId=p.d.user?.id;this.resume=resumeURL(p.d.resume_gateway_url);this.ready=true;this.phase='ready';this.closeCode=null;this.failures=0;this.retryAt=0;}
    if(p.t==='RESUMED'){this.ready=true;this.phase='ready';this.closeCode=null;this.failures=0;this.retryAt=0;}
    if(['READY','GUILD_CREATE','GUILD_DELETE','CHANNEL_CREATE','CHANNEL_UPDATE','CHANNEL_DELETE','VOICE_STATE_UPDATE','VOICE_SERVER_UPDATE'].includes(p.t))this.voice.gatewayEvent(p,this.userId);
    break;
   case 1:this.send(ws,{op:1,d:this.seq});break;
   case 7:this.reconnect(ws);break;
   case 9:if(!p.d){this.session=null;this.seq=null;this.resume=DEFAULT_GATEWAY;}this.reconnect(ws);break;
   case 11:this.ack=true;break;
  }
 }
 disconnected(ws,code){
  if(this.socket!==ws)return;
  clearTimeout(this.timer);clearTimeout(this.helloTimer);this.socket=null;this.ready=false;this.phase='disconnected';this.closeCode=code??null;
  this.voice.finishAll('gateway-offline',true);
  if(invalidSession.has(code)||fatal.has(code)){this.session=null;this.seq=null;this.resume=DEFAULT_GATEWAY;}
  this.retryAt=Date.now()+(fatal.has(code)?600000:Math.min(300000,1000*2**Math.min(this.failures++,8)));
 }
 reconnect(ws,phase='reconnecting'){if(this.socket!==ws)return;this.disconnected(ws,4000);this.phase=phase;try{ws.close(4000,'Reconnect');}catch{}}
}

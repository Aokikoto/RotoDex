// One outbound Discord Gateway session, independent of HTTP slash-command processing.
const DEFAULT_GATEWAY='https://gateway.discord.gg/?v=10&encoding=json';
const fatal=new Set([4004,4010,4011,4012,4013,4014]);
const invalidSession=new Set([4007,4009]);
export const identifyPayload=token=>({op:2,d:{token,intents:0,properties:{os:'linux',browser:'RotoDex',device:'RotoDex'},presence:{since:null,activities:[{name:'Pokémon | /pokemon',type:0}],status:'online',afk:false}}});
export function resumeURL(value){
 try{const u=new URL(value);if(u.protocol==='wss:'&&(u.hostname==='gateway.discord.gg'||u.hostname.endsWith('.discord.gg'))){u.protocol='https:';u.search='?v=10&encoding=json';return u.href;}}catch{}
 return DEFAULT_GATEWAY;
}
export class DiscordPresence {
 constructor(state,env){this.state=state;this.env=env;this.socket=null;this.connecting=null;this.seq=null;this.session=null;this.resume=DEFAULT_GATEWAY;this.ready=false;this.ack=true;this.timer=null;this.helloTimer=null;this.retryAt=0;this.failures=0;}
 async fetch(request){
  const path=new URL(request.url).pathname;
  if(path==='/status')return Response.json({configured:!!this.env.DISCORD_BOT_TOKEN,connected:this.ready&&this.socket?.readyState===1});
  if(path!=='/ensure'||request.method!=='POST')return new Response('Not found',{status:404});
  if(!this.env.DISCORD_BOT_TOKEN)return Response.json({configured:false,connected:false});
  await this.ensure();
  return Response.json({configured:true,connected:this.ready&&this.socket?.readyState===1});
 }
 async ensure(){
  if(this.socket?.readyState===1||Date.now()<this.retryAt)return;
  if(this.connecting)return this.connecting;
  this.connecting=this.open();
  try{await this.connecting;}finally{this.connecting=null;}
 }
 async open(){
  try{
   const r=await fetch(this.session?this.resume:DEFAULT_GATEWAY,{headers:{Upgrade:'websocket'},signal:AbortSignal.timeout(10000)});
   if(!r.webSocket)throw Error('Gateway upgrade failed');
   const ws=r.webSocket;
   this.socket=ws;this.ready=false;this.ack=true;
   ws.addEventListener('message',event=>{if(this.socket===ws)this.message(ws,event.data);});
   ws.addEventListener('close',event=>{if(this.socket===ws)this.disconnected(ws,event.code);});
   ws.addEventListener('error',()=>{if(this.socket===ws)this.reconnect(ws);});
   ws.accept();
   this.helloTimer=setTimeout(()=>this.reconnect(ws),15000);
  }catch{this.retryAt=Date.now()+Math.min(300000,60000*2**Math.min(this.failures++,3));}
 }
 send(ws,payload){try{ws.send(JSON.stringify(payload));return true;}catch{this.reconnect(ws);return false;}}
 heartbeat(ws){
  if(this.socket!==ws)return;
  if(!this.ack){this.reconnect(ws);return;}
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
    this.send(ws,this.session?{op:6,d:{token:this.env.DISCORD_BOT_TOKEN,session_id:this.session,seq:this.seq}}:identifyPayload(this.env.DISCORD_BOT_TOKEN));
    break;
   }
   case 0:
    if(p.t==='READY'){this.session=p.d.session_id;this.resume=resumeURL(p.d.resume_gateway_url);this.ready=true;this.failures=0;this.retryAt=0;}
    if(p.t==='RESUMED'){this.ready=true;this.failures=0;this.retryAt=0;}
    break;
   case 1:this.send(ws,{op:1,d:this.seq});break;
   case 7:this.reconnect(ws);break;
   case 9:if(!p.d){this.session=null;this.seq=null;this.resume=DEFAULT_GATEWAY;}this.reconnect(ws);break;
   case 11:this.ack=true;break;
  }
 }
 disconnected(ws,code){
  if(this.socket!==ws)return;
  clearTimeout(this.timer);clearTimeout(this.helloTimer);this.socket=null;this.ready=false;
  if(invalidSession.has(code)||fatal.has(code)){this.session=null;this.seq=null;this.resume=DEFAULT_GATEWAY;}
  this.retryAt=Date.now()+(fatal.has(code)?600000:Math.min(300000,1000*2**Math.min(this.failures++,8)));
 }
 reconnect(ws){if(this.socket!==ws)return;this.disconnected(ws,4000);try{ws.close(4000,'Reconnect');}catch{}}
}

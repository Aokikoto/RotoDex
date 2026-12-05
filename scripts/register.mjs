import {commands} from '../src/discord.js';
import {setTimeout as sleep} from 'node:timers/promises';
const {DISCORD_APPLICATION_ID:id,DISCORD_BOT_TOKEN:token,DISCORD_GUILD_ID:guild}=process.env;
if(!id||!token) throw new Error('Set DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN in your local environment.');
// POST upserts by command name without deleting other existing commands.
const base='https://discord.com/api/v10/applications/'+id+(guild?'/guilds/'+guild:'')+'/commands';
for(const command of commands) {
  for(let attempt=0;;attempt++) {
    const r=await fetch(base,{method:'POST',headers:{Authorization:'Bot '+token,'Content-Type':'application/json'},body:JSON.stringify(command)});
    if(r.status===429 && attempt<8) {
      const body=await r.json().catch(()=>({}));
      const seconds=Number(body.retry_after??r.headers.get('Retry-After')??5);
      const delay=Number.isFinite(seconds)&&seconds>=0?seconds:5;
      console.log('Rate limited; retrying /'+command.name+' after '+delay+' seconds.');
      await sleep(Math.ceil(delay*1000)+250);
      continue;
    }
    if(!r.ok) throw new Error('Command registration failed: HTTP '+r.status+' '+await r.text());
    console.log('Registered /'+command.name);
    const reset=Number(r.headers.get('X-RateLimit-Reset-After'));
    if(r.headers.get('X-RateLimit-Remaining')==='0' && Number.isFinite(reset)&&reset>0) await sleep(Math.ceil(reset*1000)+250);
    break;
  }
}

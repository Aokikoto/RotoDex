import {commands} from '../src/discord.js';
const {DISCORD_APPLICATION_ID:id,DISCORD_BOT_TOKEN:token,DISCORD_GUILD_ID:guild}=process.env;
if(!id||!token) throw new Error('Set DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN in your local environment.');
// POST upserts by command name without deleting other existing commands.
const base='https://discord.com/api/v10/applications/'+id+(guild?'/guilds/'+guild:'')+'/commands';
for(const command of commands) {
  const r=await fetch(base,{method:'POST',headers:{Authorization:'Bot '+token,'Content-Type':'application/json'},body:JSON.stringify(command)});
  if(!r.ok) throw new Error('Command registration failed: HTTP '+r.status+' '+await r.text());
  console.log('Registered /'+command.name);
}

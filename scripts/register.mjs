import {registerDiscordCommands} from '../src/discord-registration.js';

const {DISCORD_APPLICATION_ID:applicationId,DISCORD_BOT_TOKEN:token}=process.env;
const result=await registerDiscordCommands(token,{
 applicationId,
 onRegistered:name=>console.log('Registered globally: /'+name),
});
console.log('Verified '+result.commandCount+' global commands for Discord application '+result.applicationId+'.');

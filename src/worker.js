import { createPokeAPI, LookupError } from './pokeapi.js';
import { handleDiscord } from './discord.js';
import {createEncyclopedia} from './encyclopedia.js';
export {DiscordPresence} from './discord-presence.js';
export {DiscordEditionEmojiRegistry} from './discord-edition-emojis.js';
export {RotoDexRadio} from './radio.js';
import {editionEmojiStatus,syncEditionEmojis} from './discord-edition-emojis.js';
import {worldDirectory} from '../public/world-directory.js';
import {placesFor} from './discord-autocomplete.js';
import {encounterGame,gameVersions} from './discord-locations.js';
import {worldEncounters} from './world-encounters.js';
import {connectRadioVoice,voiceBridgePath} from './radio-voice.js';
const api=createPokeAPI();
api.dex=createEncyclopedia(api.get);
const commandRegistrar=env=>env.PRESENCE.get(env.PRESENCE.idFromName('rotodex-global-commands'));
export default {
  async scheduled(_event,env,ctx){
    if(env.DISCORD_BOT_TOKEN&&env.PRESENCE){
      const presence=env.PRESENCE.get(env.PRESENCE.idFromName('rotodex-gateway'));
      ctx.waitUntil(presence.fetch('https://presence.internal/status'));
      if(env.DISCORD_PUBLIC_KEY)ctx.waitUntil(commandRegistrar(env).fetch('https://presence.internal/register-commands',{method:'POST'}));
    }
    if(env.DISCORD_BOT_TOKEN&&env.EDITION_EMOJIS)ctx.waitUntil(syncEditionEmojis(env).catch(()=>console.warn('Edition emoji registry unavailable')));
  },
  async fetch(request,env,ctx) {
    const url=new URL(request.url);
    if(url.pathname===voiceBridgePath)return connectRadioVoice(request,env);
    if(url.pathname==='/api/radio/dashboard'||url.pathname.startsWith('/api/radio/dashboard/')){
      const {radioDashboard}=await import('./radio-dashboard.js');
      return radioDashboard(request,env);
    }
    if(url.pathname==='/discord/interactions') return handleDiscord(request,env,ctx,api);
    if(url.pathname==='/api/presence'){
      const headers={'Cache-Control':'no-store'};
      if(!env.DISCORD_BOT_TOKEN||!env.PRESENCE)return Response.json({configured:false,connected:false},{headers});
      try{
        const [r,editionEmojis,commandRegistration]=await Promise.all([
          env.PRESENCE.get(env.PRESENCE.idFromName('rotodex-gateway')).fetch('https://presence.internal/status'),editionEmojiStatus(env),
          commandRegistrar(env).fetch('https://presence.internal/register-commands').then(response=>response.json()).catch(()=>({state:'unavailable'})),
        ]);
        return Response.json({...await r.json(),editionEmojis,commandRegistration},{headers});
      }catch{return Response.json({configured:true,connected:false,phase:'durable-object-error'},{status:503,headers});}
    }
    if(url.pathname==='/api/world'){
      if(request.method!=='GET')return new Response('Method not allowed',{status:405});
      try{const query=url.searchParams,game=encounterGame(query.get('game')),keys=game?placesFor(game):Object.keys(worldDirectory),q=(query.get('q')||'').toLowerCase().trim(),offset=Math.max(0,Math.floor(Number(query.get('offset'))||0)),limit=Math.max(1,Math.min(100,Math.floor(Number(query.get('limit'))||50)));
        const matches=keys.filter(k=>worldDirectory[k]&&(!q||[k,...Object.values(worldDirectory[k].names)].some(n=>n.toLowerCase().includes(q))));
        return Response.json({game,total:matches.length,offset,limit,coverage:game?'Documented game membership; not exhaustive.':'Canonical source directory; generation indices do not establish game membership.',results:matches.slice(offset,offset+limit).map(key=>({key,...worldDirectory[key],...(game?{recordedPokemon:Object.keys(worldEncounters[game]?.[key]||{}).length}:{})}))},{headers:{'Cache-Control':'public,max-age=300'}});
      }catch(e){return Response.json({error:e instanceof LookupError?e.message:'Unable to retrieve directory.'},{status:e instanceof LookupError?e.status:502});}
    }
    if(url.pathname==='/api/health') return Response.json({status:'ok',version:'3.0.0',discordConfigured:!!env.DISCORD_PUBLIC_KEY});
    if(['/api/search','/api/resource','/api/browse'].includes(url.pathname)){
      if(request.method!=='GET')return new Response('Method not allowed',{status:405});
      const p=url.searchParams;
      try{const data=await (url.pathname==='/api/search'?api.dex.search(p.get('q'),p.get('category')):url.pathname==='/api/resource'?api.dex.lookup(p.get('category'),p.get('key')):api.dex.list(p.get('category'),p.get('limit'),p.get('offset')));return Response.json(data,{headers:{'Cache-Control':'public, max-age=300'}});}
      catch(e){return Response.json({error:e instanceof LookupError?e.message:'Unable to retrieve this resource.'},{status:e instanceof LookupError?e.status:502});}
    }
    if(url.pathname==='/api/pokemon'||url.pathname==='/api/locations') {
      if(request.method!=='GET') return new Response('Method not allowed',{status:405});
      try { return Response.json(await (url.pathname==='/api/locations'?api.locations(url.searchParams.get('name'),url.searchParams.get('game')):api.pokemon(url.searchParams.get('name'))),{headers:{'Cache-Control':'public, max-age=300'}}); }
      catch(e) { return Response.json({error:e instanceof LookupError?e.message:'Unexpected lookup error.'},{status:e instanceof LookupError?e.status:502}); }
    }
    if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/discord/')) return new Response('Not found',{status:404});
    return env.ASSETS.fetch(request);
  }
};

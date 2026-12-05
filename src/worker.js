import { createPokeAPI, LookupError } from './pokeapi.js';
import { handleDiscord, verify } from './discord.js';
import {registerDiscordCommands} from './discord-registration.js';
import {createEncyclopedia} from './encyclopedia.js';
export {DiscordPresence} from './discord-presence.js';
import {worldDirectory} from '../public/world-directory.js';
import {placesFor} from './discord-autocomplete.js';
import {encounterGame,gameVersions} from './discord-locations.js';
import {worldEncounters} from './world-encounters.js';
const api=createPokeAPI();
api.dex=createEncyclopedia(api.get);
const installRegistrationKey='6b66b79fa6721cd9730bd83b2f9afd3cfe21807b18977352e79be074876c8e24';
export default {
  async scheduled(_event,env,ctx){if(env.DISCORD_BOT_TOKEN&&env.PRESENCE)ctx.waitUntil(env.PRESENCE.get(env.PRESENCE.idFromName('rotodex-gateway')).fetch('https://presence.internal/ensure',{method:'POST'}));},
  async fetch(request,env,ctx) {
    const url=new URL(request.url);
    if(url.pathname==='/discord/interactions') return handleDiscord(request,env,ctx,api);
    if(url.pathname==='/discord/register-user-install'&&request.method==='POST'){
      const body=await request.text();
      if(body!=='rotodex:user-install' || !await verify(request,body,installRegistrationKey))return new Response('Unauthorized',{status:401});
      if(!env.DISCORD_BOT_TOKEN||!env.DISCORD_PUBLIC_KEY)return new Response('Registration is unavailable',{status:503});
      try{
        const configuration=await registerDiscordCommands(env.DISCORD_BOT_TOKEN,{verifyKey:env.DISCORD_PUBLIC_KEY});
        return Response.json({complete:true,...configuration});
      }catch(error){return Response.json({complete:false,error:error.message},{status:502});}
    }
    if(url.pathname==='/api/presence'){if(!env.DISCORD_BOT_TOKEN||!env.PRESENCE)return Response.json({configured:false,connected:false},{headers:{'Cache-Control':'no-store'}});try{const r=await env.PRESENCE.get(env.PRESENCE.idFromName('rotodex-gateway')).fetch('https://presence.internal/status');return Response.json(await r.json(),{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({configured:true,connected:false,phase:'durable-object-error'},{status:503,headers:{'Cache-Control':'no-store'}});}}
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

import { createPokeAPI, LookupError } from './pokeapi.js';
import { handleDiscord } from './discord.js';
const api=createPokeAPI();
export default {
  async fetch(request,env,ctx) {
    const url=new URL(request.url);
    if(url.pathname==='/discord/interactions') return handleDiscord(request,env,ctx,api);
    if(url.pathname==='/api/health') return Response.json({status:'ok',version:'3.0.0',discordConfigured:!!env.DISCORD_PUBLIC_KEY});
    if(url.pathname==='/api/pokemon'||url.pathname==='/api/locations') {
      if(request.method!=='GET') return new Response('Method not allowed',{status:405});
      try { return Response.json(await (url.pathname==='/api/locations'?api.locations(url.searchParams.get('name'),url.searchParams.get('game')):api.pokemon(url.searchParams.get('name'))),{headers:{'Cache-Control':'public, max-age=300'}}); }
      catch(e) { return Response.json({error:e instanceof LookupError?e.message:'Unexpected lookup error.'},{status:e instanceof LookupError?e.status:502}); }
    }
    if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/discord/')) return new Response('Not found',{status:404});
    return env.ASSETS.fetch(request);
  }
};

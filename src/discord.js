import { pretty, evolutionLines, LookupError } from './pokeapi.js';
export const commands=[{name:'pokemon',description:'Look up a main-series Pokémon by name or National Dex ID',type:1,options:[{name:'name',description:'Pokémon name or ID',type:3,required:true}]}];
const encoder=new TextEncoder();
function hex(s,n) {
  if(typeof s!=='string'||s.length!==n*2||!/^[0-9a-f]+$/i.test(s)) throw new Error('Invalid hex');
  return Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
}
export async function verify(request,body,key) {
  try {
    const stamp=request.headers.get('X-Signature-Timestamp');
    if(!stamp || !/^\d+$/.test(stamp) || Math.abs(Date.now()/1000-Number(stamp))>300) return false;
    const publicKey=await crypto.subtle.importKey('raw',hex(key,32),{name:'Ed25519'},false,['verify']);
    return await crypto.subtle.verify('Ed25519',publicKey,hex(request.headers.get('X-Signature-Ed25519'),64),encoder.encode(stamp+body));
  } catch { return false; }
}
const clip=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
export function pokemonMessage(p,origin) {
  const fields=[
    {name:'Types',value:p.types.map(pretty).join(' / '),inline:true},
    {name:'Abilities',value:p.abilities.map(a=>pretty(a.name)+(a.hidden?' (Hidden)':'')).join(', ')||'Unknown',inline:true},
    {name:'Size',value:p.heightM+' m • '+p.weightKg+' kg',inline:true},
    {name:'Base stats • '+p.baseStatTotal,value:p.stats.map(s=>pretty(s.name)+': '+s.value).join('\n')},
    {name:'Evolution tree',value:clip(p.evolution?evolutionLines(p.evolution).join('\n'):'Not available',1024)}
  ];
  const embed={title:'#'+String(p.speciesId).padStart(4,'0')+' — '+p.displayName,url:origin+'/?pokemon='+encodeURIComponent(p.name),description:clip([p.genus,p.description,p.descriptionVersion?'Entry: '+pretty(p.descriptionVersion):''].filter(Boolean).join('\n\n'),4096)||'Main-series Pokémon',color:0x27C7E8,fields,footer:{text:'RotoDex • PokéAPI • Main series; data may vary by game'}};
  if(p.artwork) embed.thumbnail={url:p.artwork};
  return {embeds:[embed],allowed_mentions:{parse:[]}};
}
export async function handleDiscord(request,env,ctx,api) {
  if(request.method!=='POST') return new Response('Method not allowed',{status:405});
  if(!env.DISCORD_PUBLIC_KEY) return new Response('Not configured',{status:503});
  const raw=await request.text();
  if(!await verify(request,raw,env.DISCORD_PUBLIC_KEY)) return new Response('Invalid signature',{status:401});
  let i;
  try { i=JSON.parse(raw); } catch { return new Response('Invalid JSON',{status:400}); }
  if(i.type===1) return Response.json({type:1});
  if(i.type!==2 || i.data?.name!=='pokemon') return Response.json({type:4,data:{content:'Unknown command.',flags:64}});
  const name=i.data.options?.find(o=>o.name==='name')?.value;
  ctx.waitUntil((async()=>{
    let payload;
    try { payload=pokemonMessage(await api.pokemon(name),new URL(request.url).origin); }
    catch(e){ payload={content:e instanceof LookupError?e.message:'Unable to look up that Pokémon right now.',allowed_mentions:{parse:[]}}; }
    try {
      const r=await fetch('https://discord.com/api/v10/webhooks/'+encodeURIComponent(i.application_id)+'/'+encodeURIComponent(i.token)+'/messages/@original',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(6000)});
      if(!r.ok) console.error('Discord response failed:',r.status);
    } catch { console.error('Discord response could not be delivered'); }
  })());
  return Response.json({type:5});
}

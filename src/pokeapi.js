import {eventsFor} from './events.js';
import {encounterMethod} from '../public/encounter-view.js';
import {modernEncounterLocations} from './modern-encounters.js';
const BASE = 'https://pokeapi.co/api/v2/';
export class LookupError extends Error {
  constructor(message, status = 502) { super(message); this.status = status; }
}
export const pretty = value => String(value ?? '').split('-').map(s => s ? s[0].toUpperCase()+s.slice(1) : '').join(' ');
export function normalize(value) {
  const name = String(value ?? '').trim().toLowerCase().replace(/♀/g,'-f').replace(/♂/g,'-m').replace(/[.'’]/g,'').replace(/é/g,'e').replace(/\s+/g,'-');
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(name)) throw new LookupError('Enter a Pokémon name or ID.',400);
  return name;
}
export function evolutionTree(node) {
  return {name:node.species.name, conditions:(node.evolution_details ?? []).map(d => Object.fromEntries(Object.entries(d).filter(([,v])=>v!==null && v!==false && v!=='' && v!==undefined).map(([k,v])=>[k,typeof v==='object'?v.name??v:v]))), children:(node.evolves_to??[]).map(evolutionTree)};
}
export function conditionText(d) {
  return Object.entries(d).map(([k,v]) => k==='trigger' ? pretty(v) : k==='min_level' ? 'Lv. '+v : pretty(k.replace(/_/g,'-'))+': '+pretty(v)).join(', ');
}
export function evolutionLines(node, depth=0) {
  return [ '  '.repeat(depth)+pretty(node.name)+(node.conditions.length?' ('+node.conditions.map(conditionText).join(' OR ')+')':''), ...node.children.flatMap(child=>evolutionLines(child,depth+1)) ];
}
function levelUpMoves(pokemon) {
  return (pokemon.moves??[]).flatMap(({move,version_group_details:details})=>
    (details??[]).filter(row=>row.move_learn_method?.name==='level-up'&&row.version_group?.name&&
      Number.isInteger(row.level_learned_at)&&row.level_learned_at>=0&&row.level_learned_at<=100)
      .map(row=>({move:move.name,group:row.version_group.name,level:row.level_learned_at,enhancement:row.enhancement_level})));
}
function resourceUrl(path) {
  const url = new URL(path,BASE);
  if (url.origin!=='https://pokeapi.co' || !url.pathname.startsWith('/api/v2/')) throw new LookupError('Unexpected data source.');
  return url.href;
}
export function createPokeAPI(fetcher=globalThis.fetch) {
  async function get(path, timeout=6000) {
    const url = resourceUrl(path);
    let response;
    try { response=await fetcher(url,{headers:{Accept:'application/json'},cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':86400,'404':60,'500-599':0}},signal:AbortSignal.timeout(timeout)}); }
    catch { throw new LookupError('PokéAPI is temporarily unavailable.',503); }
    if(response.status===404) throw new LookupError('Pokémon not found.',404);
    if(!response.ok) throw new LookupError('PokéAPI is temporarily unavailable.',503);
    return response.json();
  }
  return {
    get,
    async locations(query,game=null) {
      const name=normalize(query), version=game?normalize(game):null;
      const p=await get('pokemon/'+name+'/');
      const supplemental=modernEncounterLocations(p.id).filter(row=>!version||row.game===version);
      let encounters;
      try{encounters=await get(p.location_area_encounters||'pokemon/'+p.id+'/encounters');}
      catch(error){if(!supplemental.length||![404,503].includes(error.status))throw error;encounters=[];}
      const locations=flattenEncounters(encounters,p.name).filter(row=>!version||row.game===version);
      const documented=new Set(locations.map(encounterKey));
      locations.push(...supplemental.filter(row=>!documented.has(encounterKey(row))));
      return {id:p.id,name:p.name,displayName:pretty(p.name),artwork:p.sprites?.other?.['official-artwork']?.front_default??p.sprites?.front_default??null,homeArtwork:p.sprites?.other?.home?.front_default??null,game:version,locations,events:eventsFor(p.name,version),coverage:'Partial encounter and event coverage.',source:'PokéAPI, Serebii Pokéarth and cited references'};
    },
    async pokemon(query,{includeEvolution=true,includeLevelUpMoves=false}={}) {
      const p=await get('pokemon/'+normalize(query)+'/');
      const s=await get(p.species.url);
      const chain=includeEvolution&&s.evolution_chain?.url ? await get(s.evolution_chain.url) : null;
      const stats=p.stats.map(x=>({name:x.stat.name,value:x.base_stat}));
      const entries=(s.flavor_text_entries??[]).filter(e=>e.language.name==='en');
      const entry=entries.at(-1);
      return {id:p.id,speciesId:s.id,name:p.name,displayName:pretty(p.name),genus:s.genera?.find(g=>g.language.name==='en')?.genus??'',types:p.types.map(x=>x.type.name),abilities:p.abilities.map(x=>({name:x.ability.name,hidden:x.is_hidden})),heightM:p.height/10,weightKg:p.weight/10,stats,baseStatTotal:stats.reduce((sum,x)=>sum+x.value,0),description:entry?.flavor_text.replace(/\s+/g,' ').trim()??'',descriptionVersion:entry?.version?.name??null,artwork:p.sprites?.other?.['official-artwork']?.front_default??p.sprites?.front_default??null,homeArtwork:p.sprites?.other?.home?.front_default??null,shiny:p.sprites?.other?.['official-artwork']?.front_shiny??p.sprites?.front_shiny??null,evolution:chain?evolutionTree(chain.chain):null,source:'PokéAPI',gameScope:'Main series; values may vary by game',
       ...(includeLevelUpMoves?{levelUpMoves:levelUpMoves(p)}:{})};
    }
  };
}

const special=new Set(['gift','gift-egg','trade','in-game-trade','static','stationary','event','fossil','starter','roaming','only-one']);
const encounterKey=row=>JSON.stringify([row.game,row.location.replace(/-area$/,''),row.method]);
const wild=new Set(['walk','old-rod','good-rod','super-rod','surf','rock-smash','headbutt','dark-grass','grass-spots','cave-spots','bridge-spots','super-rod-spots','surf-spots','yellow-flowers','purple-flowers','red-flowers','rough-terrain','sos-battle','horde','safari','bug-catching-contest','poke-radar','dexnav','sand-spots','seaweed']);
export function flattenEncounters(areas,pokemon){
 return areas.flatMap(({location_area:area,version_details})=>(version_details??[]).flatMap(v=>(v.encounter_details??[]).map(d=>{
  const game=v.version.name,method=encounterMethod(d.method.name,pokemon,game,area.name);
  return {location:area.name,locationId:area.url?.match(/location-area\/(\d+)\/?$/)?.[1]??null,game,method,
   category:special.has(method)?'special':wild.has(method)?'wild':'other',minLevel:d.min_level,maxLevel:d.max_level,
   chance:d.chance,conditions:(d.condition_values??[]).map(c=>c.name)};
 })));
}

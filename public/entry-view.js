// Human-readable encyclopedia summaries; no invented fields for missing upstream data.
import {mauvilleGuide} from './location-guides.js?v=3.0.5';
const en=a=>Array.isArray(a)?a.filter(x=>x.language?.name==='en'):[];
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const guide={
 description:'A central city in Hoenn where four major routes meet. The city was rebuilt as a large indoor complex in Omega Ruby and Alpha Sapphire.',
 facts:[['Gym leader','Wattson'],['Gym specialty','Electric'],['Badge','Dynamo Badge']],
 games:['Ruby','Sapphire','Emerald','Omega Ruby','Alpha Sapphire'],
 classic:['Mauville Gym','Rydel’s Cycles','Mauville Game Corner'],
 remake:['Mauville Gym','Rydel’s Cycles','Mauville Food Court','Mauville Hills'],
 items:[['Rock Smash (HM06)','Ruby / Sapphire / Emerald — from a resident'],['Shock Wave (TM34)','Ruby / Sapphire / Emerald — reward for defeating Wattson']],
 routes:[['North','Route 111'],['East','Route 118'],['South','Route 110'],['West','Route 117']],
 ...mauvilleGuide
};
export function entryView(entry){
 const d=entry.data??{},c=entry.category;
 const effect=en(d.effect_entries)[0],flavor=en(d.flavor_text_entries).at(-1);
 const m={description:clean(effect?.effect||effect?.short_effect||flavor?.flavor_text||en(d.descriptions)[0]?.description||''),facts:[],sections:[],guide:null,artwork:d.sprites?.default??null};
 const add=(n,v)=>{if(v!==null&&v!==undefined&&v!=='')m.facts.push([n,v]);};
 const list=(name,items,empty='No records supplied.')=>m.sections.push({name,items:Array.isArray(items)?items:[],empty});
 switch(c){
 case 'location':
 add('Region',d.region);
 if(d.name==='mauville-city'||entry.key==='mauville-city'){m.guide=guide;m.description=guide.description;m.facts.push(...guide.facts);}
 else list('Recorded generations',(d.game_indices??[]).map(x=>x.generation).filter(Boolean));
 list('Encounter areas',d.areas,'No encounter areas are recorded in PokéAPI. This does not mean the location has no encounters.');break;
 case 'location-area':
 add('Location',d.location);list('Recorded Pokémon encounters',(d.pokemon_encounters??[]).map(x=>({ref:x.pokemon,detail:(x.version_details??[]).map(v=>v.version?.name).filter(Boolean).join(', ')})));break;
 case 'move':
 add('Type',d.type);add('Damage class',d.damage_class);add('Power',d.power??'—');add('Accuracy',d.accuracy==null?'—':d.accuracy+'%');add('PP',d.pp);add('Priority',d.priority);add('Generation introduced',d.generation);list('Pokémon that learn this move',d.learned_by_pokemon);break;
 case 'ability':
 add('Generation introduced',d.generation);list('Pokémon with this ability',(d.pokemon??[]).map(x=>({ref:x.pokemon,detail:x.is_hidden?'Hidden ability':'Standard ability'})));break;
 case 'machine':add('Item',d.item);add('Move',d.move);add('Game version group',d.version_group);m.machineDetails=entry.machineDetails;break;
 case 'item':
 m.machineDetails=entry.machineDetails;add('Category',d.category);add('Purchase price',d.cost);add('Fling power',d.fling_power);list('Attributes',d.attributes);list('Pokémon holding this item',(d.held_by_pokemon??[]).map(x=>({ref:x.pokemon})));break;
 case 'region':
 add('Generation introduced',d.main_generation);list('Locations',d.locations);list('Pokédexes',d.pokedexes);list('Game version groups',d.version_groups);break;
 case 'type':
 for(const [k,v] of Object.entries(d.damage_relations??{}))list(k,v);list('Pokémon of this type',(d.pokemon??[]).map(x=>({ref:x.pokemon})));list('Moves of this type',d.moves);break;
 case 'nature':add('Increased stat',d.increased_stat);add('Decreased stat',d.decreased_stat);add('Likes flavor',d.likes_flavor);add('Dislikes flavor',d.hates_flavor);break;
 case 'berry':add('Growth time (hours)',d.growth_time);add('Maximum harvest',d.max_harvest);add('Size (mm)',d.size);add('Firmness',d.firmness);add('Item',d.item);list('Flavors',(d.flavors??[]).map(x=>({ref:x.flavor,detail:'Potency: '+x.potency})));break;
 case 'character':for(const k of ['role','region','location','specialty'])add(k,d[k]);if(d.games)list('Games',d.games);break;
 case 'version':add('Version group',d.version_group);break;
 case 'egg-group':list('Pokémon species',d.pokemon_species);break;
 default:
 for(const [k,v] of Object.entries(d)){if(['id','name','names','game_indices','order','is_main_series','sprites','effect_entries','flavor_text_entries','descriptions'].includes(k))continue;if(typeof v==='string'||typeof v==='number'||typeof v==='boolean'||(v?.name&&v?.url))add(k,v);else if(Array.isArray(v)&&v.length&&v.every(x=>x?.name&&x?.url))list(k,v);}
 }
 return m;
}

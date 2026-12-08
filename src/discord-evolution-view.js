import {pretty} from './pokeapi.js';
import {typeReferences,typeTag} from './discord-type-tags.js';

const regional={alola:'Alolan',galar:'Galarian',hisui:'Hisuian',paldea:'Paldean'};
const formName=name=>{
 const match=name.match(/^(.*)-(alola|galar|hisui|paldea)$/);
 return match?regional[match[2]]+' '+pretty(match[1]):pretty(name);
};
const timeOfDay={day:'during the day',night:'at night',dusk:'at dusk','full-moon':'during a full moon'};
const statRequirement={'-1':'Defense > Attack',0:'Attack = Defense',1:'Attack > Defense'};
const actions={
 shed:'When Nincada evolves, leave an empty party slot. Some games also require a spare Poké Ball.',
 spin:'Spin in place',
 'tower-of-darkness':'Show Kubfu the Scroll of Darkness at the Tower of Darkness',
 'tower-of-waters':'Show Kubfu the Scroll of Waters at the Tower of Waters',
 'three-critical-hits':'Land 3 critical hits in one battle',
 'three-defeated-bisharp':'Defeat 3 Bisharp holding Leader’s Crests, then level up',
 'gimmighoul-coins':'Level up with 999 Gimmighoul Coins',
 'meltan-candies':'Main-series evolution method unavailable',
};

function methodAction(d,manual){
 switch(d.trigger){
 case 'level-up':
 case 'in-battle-level-up':
  if(manual&&d.trigger==='level-up')return d.min_level!=null?'Reach Lv. '+d.min_level:'Evolve';
  return 'Level up'+(d.min_level!=null?' at Lv. '+d.min_level+'+':'')+(d.trigger==='in-battle-level-up'?' in battle':'');
 case 'use-item':return d.item?'Use '+pretty(d.item):'Use an evolution item';
 case 'trade':return d.trade_species?'Trade for '+formName(d.trade_species):'Trade';
 case 'take-damage':
 case 'recoil-damage':
  return 'Take '+(d.min_damage_taken!=null?d.min_damage_taken+'+ ':'')+(d.trigger==='recoil-damage'?'recoil ':'')+'damage without fainting';
 case 'use-move':
 case 'agile-style-move':
 case 'strong-style-move':{
  const style=d.trigger==='use-move'?'':' in '+pretty(d.trigger.split('-')[0])+' Style';
  return 'Use '+(d.used_move?pretty(d.used_move):'the required move')+style+(d.min_move_count!=null?' '+d.min_move_count+' times':'');
 }
 default:return actions[d.trigger]??'Special evolution method';
 }
}

function expressionText(rule){
 if(!rule)return '';
 if(rule.percentage_chance!=null)return `${rule.percentage_chance}% branch`;
 const spin=rule.expression?.match(/^(?:SPIN_DIR ([01]) == )?SPIN_SEC (\d+) (<|>=)(?: &&)?$/);
 if(!spin)return 'Additional conditions apply';
 const [,direction,seconds,operator]=spin;
 const duration=operator==='<'?'under '+seconds+' seconds':seconds+'+ seconds';
 return direction==null?duration:(direction==='0'?'clockwise':'counterclockwise')+' for '+duration;
}

function methodParts(d,parent,manual,emojiIds){
 return [
  methodAction(d,manual),
  d.required_pokemon_form&&d.required_pokemon_form!==parent&&'from '+formName(d.required_pokemon_form),
  d.held_item&&'holding '+pretty(d.held_item),
  d.min_happiness!=null&&'with '+d.min_happiness+'+ friendship',
  d.min_affection!=null&&'with '+d.min_affection+'+ affection hearts',
  d.min_beauty!=null&&'with '+d.min_beauty+'+ Beauty',
  d.time_of_day&&(timeOfDay[d.time_of_day]??'at '+pretty(d.time_of_day)),
  d.known_move&&'knowing '+pretty(d.known_move),
  d.known_move_type&&'knowing a '+typeTag(d.known_move_type,emojiIds)+'-type move',
  d.min_steps!=null&&'after walking '+d.min_steps.toLocaleString('en-US')+'+ steps together',
  d.needs_multiplayer&&'in multiplayer',
  d.needs_overworld_rain&&'in overworld rain',
  d.turn_upside_down&&'with the console upside down',
  d.party_species&&'with '+formName(d.party_species)+' in the party',
  d.party_type&&'with a '+typeTag(d.party_type,emojiIds)+'-type Pokémon in the party',
  d.relative_physical_stats!=null&&statRequirement[d.relative_physical_stats],
  d.gender===1&&'female only',
  d.gender===2&&'male only',
  d.extra&&typeReferences(d.extra,emojiIds),
  d.allowed_natures?.length&&'nature: '+d.allowed_natures.map(n=>pretty(n.name??n)).join(', '),
  d.region&&'in '+pretty(d.region),
  expressionText(d.condition_expression),
 ].filter(Boolean);
}

export function evolutionMethods(parent,target,conditions,{manual=false,emojiIds}={}){
 const methods=new Map();
 for(const d of conditions){
  const parts=d.note?[typeReferences(d.note,emojiIds),d.gender===1?'female only':d.gender===2?'male only':null].filter(Boolean):methodParts(d,parent,manual,emojiIds);
  const rock=!d.note&&d.near_special_rock?{leafeon:'a Moss Rock',glaceon:'an Ice Rock'}[target]??'a special rock':null;
  const locationAction=d.trigger==='take-damage'?'then visit ':'at ';
  const location=d.note?null:d.location;
  const key=JSON.stringify([parts,rock,Boolean(location),locationAction]);
  if(!methods.has(key))methods.set(key,{parts,rock,locationAction,locations:new Set()});
  if(location)methods.get(key).locations.add(pretty(location.replace(/^(sinnoh|kalos)-route-/,'route-')));
 }
 return [...methods.values()].map(({parts,rock,locationAction,locations})=>{
  const locationList=[...locations].join(', ');
  const where=rock?'near '+rock+(locationList?' ('+locationList+')':''):locationList?locationAction+locationList:'';
  return [...parts,where].filter(Boolean).join(' · ');
 });
}

export function evolutionFields(tree,emojiIds){
 const fields=[];
 function visit(parent){
  for(const child of parent.children){
   const targets=new Map();
   for(const condition of child.conditions){
    const target=condition.evolved_pokemon_form??child.name;
    if(!targets.has(target))targets.set(target,[]);
    targets.get(target).push(condition);
   }
   if(!targets.size)targets.set(child.name,[]);
   for(const [target,conditions] of targets){
    const title=(parent===tree?'':formName(parent.name)+' → ')+formName(target);
    const methods=evolutionMethods(parent.name,child.name,conditions,{emojiIds});
    const lines=methods.length>1?methods.map(method=>'• '+method):methods;
    let value='';
    for(const line of lines.length?lines:['Method unavailable in the source data.']){
     if(value&&value.length+line.length+1>1024){fields.push({name:title,value});value='';}
     value+=(value?'\n':'')+(line.length>1024?line.slice(0,1023)+'…':line);
    }
    fields.push({name:title,value});
   }
  }
  for(const child of parent.children)visit(child);
 }
 if(tree)visit(tree);
 return fields;
}

import { pretty, conditionText } from './format.js';
import {combineEncounterRows,encounterConditionText,encounterSlotText} from './encounter-slots.js';
import {categories,label,resourceRef} from './catalog.js';
import {installEncyclopedia} from './encyclopedia-ui.js?v=3.0.10';
const form=document.querySelector('#search'), input=document.querySelector('#name'), status=document.querySelector('#status'), result=document.querySelector('#result'), button=form.querySelector('button');
function el(tag,text,cls){const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x;}
function tree(node){const li=el('li',pretty(node.name)+(node.conditions.length?' — '+node.conditions.map(conditionText).join(' OR '):''));if(node.children.length){const ul=el('ul');node.children.forEach(c=>ul.append(tree(c)));li.append(ul);}return li;}
function render(p){result.replaceChildren();const top=el('div',null,'entry-top');if(p.artwork){const img=el('img');img.src=p.artwork;img.alt=p.displayName;top.append(img);}const info=el('div');info.append(el('p','#'+String(p.speciesId).padStart(4,'0')),el('h2',p.displayName),el('p',p.genus));p.types.forEach(t=>info.append(el('span',pretty(t),'pill')));info.append(el('p',p.heightM+' m · '+p.weightKg+' kg'));top.append(info);result.append(top,el('p',p.description),el('p',p.descriptionVersion?'Pokédex entry: '+pretty(p.descriptionVersion):''),el('h3','Abilities'),el('p',p.abilities.map(a=>pretty(a.name)+(a.hidden?' (Hidden)':'')).join(' · ')),el('h3','Base stats · '+p.baseStatTotal));p.stats.forEach(s=>{const row=el('div',null,'stat');const bar=el('progress');bar.max=Math.max(255,s.value);bar.value=s.value;bar.setAttribute('aria-label',pretty(s.name));row.append(el('span',pretty(s.name)),bar,el('span',s.value));result.append(row);});result.append(el('h3','Evolution tree'));if(p.evolution){const ul=el('ul');ul.append(tree(p.evolution));result.append(ul);}else result.append(el('p','Not available'));result.append(el('p',p.gameScope));result.hidden=false;loadLocations(p);}
async function search(name){button.disabled=true;result.hidden=true;status.textContent='Looking up Pokémon…';try{const r=await fetch('/api/pokemon?name='+encodeURIComponent(name));const p=await r.json();if(!r.ok)throw Error(p.error||'Lookup failed.');render(p);status.textContent='';const url=new URL(location.href);url.searchParams.set('pokemon',p.name);url.searchParams.delete('q');url.searchParams.delete('category');url.searchParams.delete('key');url.searchParams.delete('offset');history.replaceState(null,'',url);}catch(e){status.textContent=e.message||'Lookup failed.';}finally{button.disabled=false;}}
installEncyclopedia({form,input,status,result,button,el,pokemonSearch:search,categories,label,resourceRef});

async function loadLocations(p){
 const section=el('section',null,'locations');section.append(el('h3','Locations & Availability'));const note=el('p','Loading encounter records…');section.append(note);result.append(section);
 try{
 const r=await fetch('/api/locations?name='+encodeURIComponent(p.name));const data=await r.json();if(!r.ok)throw Error(data.error||'Encounter lookup failed.');
 if(!section.isConnected)return;const locations=combineEncounterRows(data.locations,['game','location','locationId','category']);if(!locations.length&&!data.events.length){section.hidden=true;return;}note.textContent=data.coverage;
 const controls=el('div',null,'location-controls'),game=el('select'),tabs=el('select'),label=el('label','Game version'),typeLabel=el('label','Encounter type');
 const params=new URLSearchParams(location.search);
 const versions=[...new Set([...data.locations.map(x=>x.game),...data.events.flatMap(x=>x.games),...(params.get('game')?[params.get('game')]:[])])].sort();
 const opt=(s,v,n)=>{const o=el('option',n);o.value=v;s.append(o);};
 opt(game,'','All recorded games');versions.forEach(v=>opt(game,v,pretty(v)));
 [['all','All locations'],['wild','Wild encounters'],['special','Special encounters'],['other','Other methods'],['events','Events']].forEach(([v,n])=>opt(tabs,v,n));
 game.value=params.get('game')||'';tabs.value=['wild','special','other','events'].includes(params.get('tab'))?params.get('tab'):'all';
 label.append(game);typeLabel.append(tabs);controls.append(label,typeLabel);section.append(controls);
 const list=el('div');section.append(list);
 function draw(){
 list.replaceChildren();const g=game.value,t=tabs.value;let count=0;
 if(t!=='events')for(const x of locations.filter(x=>(!g||x.game===g)&&(t==='all'||x.category===t))){
 const item=el('article',null,'encounter');const locationLink=el('a',pretty(x.location));locationLink.href='/?category=location-area&key='+encodeURIComponent(x.locationId||x.location);item.append(locationLink,el('p',[pretty(x.game),pretty(x.method),encounterSlotText(x)].filter(Boolean).join(' · ')));if(x.conditions.length)item.append(el('p',x.conditions.map(condition=>encounterConditionText(condition,pretty)).join(' · ')));list.append(item);count++;}
 if(t==='events')for(const x of data.events.filter(x=>!g||x.games.includes(g))){
 const item=el('article',null,'encounter');item.append(el('strong',x.title+' — '+x.status),el('p',x.games.map(pretty).join(' / ')+' · '+x.method+' · '+x.location),el('p',x.details));
 const end=x.endsOn??x.endsAt?.slice(0,10);
 if(end)item.append(el('p',(x.status==='Ended'?'Ended ':'Redeem through ')+end));
 list.append(item);count++;}
 if(!count)list.append(el('p','No records for this selection. Coverage may be incomplete.'));
 const url=new URL(location.href);if(g)url.searchParams.set('game',g);else url.searchParams.delete('game');if(t!=='all')url.searchParams.set('tab',t);else url.searchParams.delete('tab');history.replaceState(null,'',url);
 }
 game.addEventListener('change',draw);tabs.addEventListener('change',draw);draw();
 }catch(e){note.textContent=e.message||'Encounter lookup failed.';}
}

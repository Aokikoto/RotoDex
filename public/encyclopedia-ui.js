import {entryView} from './entry-view.js?v=3.0.8';
import {iconSpec,colors} from './item-art.js?v=3.0.5';
import {mapsFor,mapGameIds} from './map-assets.js?v=3.0.11';
import {mapDisplayTitle,mapPickerTitle} from './map-gallery.js';
import {areaRows,filterRows,distinct} from './encounter-view.js';
import {combineEncounterRows,encounterConditionText} from './encounter-slots.js';
export function installEncyclopedia({form,input,status,result,button,el,pokemonSearch,categories,label,resourceRef}){
 const category=document.querySelector('#category'),browse=document.querySelector('#browse');let requestId=0;
 for(const c of [...categories,'character']){const o=el('option',label(c));o.value=c;category.append(o);}
 function href(params){return '/?'+new URLSearchParams(params);}
 function link(c,k,n){const a=el('a',n);a.href=href(c==='pokemon'?{pokemon:k}:{category:c,key:k});return a;}
 async function api(path,params){const r=await fetch('/api/'+path+'?'+new URLSearchParams(params));const d=await r.json();if(!r.ok)throw Error(d.error||'Lookup failed.');return d;}
 function update(params){history.replaceState(null,'',href(params));}
 function rows(data){const ul=el('ul',null,'catalog-results');for(const r of data.results){const li=el('li');const leading=el('span',null,'result-leading');if(r.category==='item')leading.append(itemIcon(r.key,null));leading.append(link(r.category,r.key,r.name));li.append(leading,el('span',label(r.category),'pill'));ul.append(li);}return ul;}
 function node(v,depth=0){
 if(v===null||v===undefined)return el('span','Not specified');
 if(typeof v!=='object')return el('span',String(v));
 if(Array.isArray(v)){if(!v.length)return el('span','None recorded');const box=el('div');const items=v.filter(x=>!x?.language||x.language.name==='en');let offset=0;const list=el('ul');box.append(list);const more=el('button','Show more');more.type='button';function next(){for(const x of items.slice(offset,offset+40)){const li=el('li');li.append(node(x,depth+1));list.append(li);}offset+=40;more.hidden=offset>=items.length;}more.addEventListener('click',next);box.append(more);next();return box;}
 if(v.url){const ref=resourceRef(v.url);if(ref&&Object.keys(v).every(k=>k==='name'||k==='url'))return link(ref.category,ref.key,v.name?label(v.name):label(ref.category)+' #'+ref.key);}
 const box=el('div',null,'resource-fields');for(const [k,x] of Object.entries(v)){if(k==='language'||x===null||x===undefined)continue;const item=el('details');const simple=typeof x!=='object';item.append(el('summary',label(k)+(Array.isArray(x)?' ('+x.length+')':'')));if(simple){item.open=true;item.append(node(x,depth+1));}else item.addEventListener('toggle',()=>{if(item.open&&!item.dataset.loaded){item.dataset.loaded='1';item.append(node(x,depth+1));}});box.append(item);}return box;
 }
 async function run(work){const id=++requestId;button.disabled=true;browse.disabled=true;result.hidden=true;status.textContent='Searching RotoDex…';try{const render=await work();if(id===requestId){result.replaceChildren();render();result.hidden=false;status.textContent='';}}catch(e){if(id===requestId)status.textContent=e.message;}finally{if(id===requestId){button.disabled=false;browse.disabled=false;}}}
 function refNode(x){if(x&&typeof x==='object'){const r=resourceRef(x.url);if(r)return link(r.category,r.key,label(x.name||r.key));return el('span',label(x.name||'Unknown'));}return el('span',String(x??'Not recorded'));}
 function entryList(name,items,empty){const s=el('section',null,'entry-section');s.append(el('h3',label(name)));if(!items.length){s.hidden=true;return s;}const ul=el('ul',null,'entry-list');let offset=0;const more=el('button','Show more');more.type='button';function next(){for(const x of items.slice(offset,offset+30)){const li=el('li');li.append(refNode(x?.ref??x));if(x?.detail)li.append(el('small',x.detail));ul.append(li);}offset+=30;more.hidden=offset>=items.length;}s.append(ul,more);more.addEventListener('click',next);next();return s;}

 function sprite(url,alt,cls='bag-icon'){const img=el('img',null,cls);img.src=url;img.alt=alt;img.loading='lazy';img.addEventListener('error',()=>{img.hidden=true;});return img;}
 function itemIcon(key,type){const spec=iconSpec(key,type);if(spec.kind==='machine'){if(spec.url){const img=sprite(spec.url,label(type)+'-type machine');img.title=label(type)+'-type machine';return img;}const disc=el('span',null,'machine-disc');disc.style.setProperty('--disc-color',spec.color);disc.title=type?label(type)+'-type machine':'Machine type not determined';disc.setAttribute('aria-label',disc.title);return disc;}return spec.url?sprite(spec.url,''):el('span');}
 function itemTable(title,items){const s=el('section',null,'area-subsection');s.append(el('h4',title));const list=el('div',null,'visual-table');for(const x of items){const r=el('div',null,'visual-row');r.append(itemIcon(x.key,x.type),link('item',x.key,x.name),el('span',x.detail+(x.type?' · '+label(x.type):'')));list.append(r);}s.append(list);return s;}
 function mapGallery(assets){
  const section=el('section',null,'entry-section'),body=el('div');
  section.append(el('h3','Maps and screenshots'));
  const select=el('select');
  if(assets.length>1){
   const field=el('label','Choose a map');
   for(const asset of assets){
    const option=el('option',mapPickerTitle(asset));
    option.value=asset.id;
    select.append(option);
   }
   field.append(select);
   section.append(field);
  }
  section.append(body);
  function draw(){
   const asset=assets.find(row=>row.id===select.value)??assets[0];
   const title=mapDisplayTitle(asset),fig=el('figure',null,'map-figure');
   fig.append(el('h4',title),el('p',asset.game+' · '+asset.note));
   const viewport=el('div',null,'map-viewport'),img=el('img');
   img.src=asset.src;img.alt=title;img.loading='lazy';viewport.append(img);
   const controls=el('div',null,'map-controls'),status=el('span','100%');
   let zoom=1;
   const setZoom=next=>{
    zoom=Math.min(4,Math.max(1,next));
    img.style.setProperty('--map-width',(zoom*100)+'%');
    status.textContent=Math.round(zoom*100)+'%';
   };
   for(const [text,action] of [['−',()=>setZoom(zoom-.5)],['Reset',()=>setZoom(1)],['+',()=>setZoom(zoom+.5)]]){
    const button=el('button',text);
    button.type='button';button.addEventListener('click',action);controls.append(button);
   }
   controls.append(status);
   img.addEventListener('error',()=>{
    viewport.hidden=true;
    controls.hidden=true;
    fig.append(el('p','This image could not load.'));
   });
   const credit=el('figcaption','Game imagery © Pokémon rights holders. Archive: Bulbagarden Archives / '+asset.contributor+'.');
   fig.append(controls,viewport,credit);
   body.replaceChildren(fig);
  }
  select.addEventListener('change',draw);
  draw();
  return section;
 }
 function renderLocationGuide(g,locationKey){const panel=el('section',null,'entry-section'),choose=el('div',null,'version-switch'),content=el('div');panel.append(el('h3','Explore this location'),choose,content);let selected=new URLSearchParams(location.search).get('guide')||g.versions[0].key;
 function draw(){const v=g.versions.find(x=>x.key===selected)||g.versions[0];selected=v.key;content.replaceChildren();if(v.description)content.append(el('p',v.description));const assets=mapsFor(locationKey,v.key);if(assets.length)content.append(mapGallery(assets));const nav=el('div',null,'area-nav');content.append(nav);
 v.areas.filter(a=>a.items?.length||a.shops?.length||a.trainers?.length||a.description&&!/pending|not yet available/i.test(a.description)).forEach((a,i)=>{const card=el('section',null,'area-card');card.id='guide-area-'+i;const jump=el('a',a.name);jump.href='#'+card.id;nav.append(jump);card.append(el('h3',a.name));if(a.description)card.append(el('p',a.description));if(a.items?.length)card.append(itemTable('Items',a.items));for(const shop of a.shops??[])card.append(itemTable(shop.name+' — selected stock',shop.items));if(a.trainers?.length){card.append(el('h4','Trainers'));for(const t of a.trainers){const block=el('div',null,'trainer-card');block.append(el('strong',t.name));if(t.condition)block.append(el('p',t.condition));if(t.reward!=null)block.append(el('p','Prize money: ₽'+t.reward.toLocaleString('en-US')));const team=el('div',null,'trainer-team');for(const p of t.team){const tile=el('div');if(p.id)tile.append(sprite('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+p.id+'.png',p.name,'team-icon'));tile.append(link('pokemon',String(p.id||p.name.toLowerCase().replace(/\s+/g,'-')),p.name),el('small','Lv. '+p.level));tile.className='battle-pokemon';const types=el('div',null,'battle-types');for(const type of p.types??[])types.append(typeBadge(type));tile.append(types);if(p.ability){const info=el('div',null,'battle-meta');info.append(el('small','Ability'),link('ability',p.ability.toLowerCase().replace(/\s+/g,'-'),label(p.ability)));tile.append(info);}if(Object.hasOwn(p,'heldItem')){const info=el('div',null,'battle-meta');info.append(el('small','Held item'));if(p.heldItem)info.append(itemIcon(p.heldItem),link('item',p.heldItem,label(p.heldItem)));else info.append(el('span','None'));tile.append(info);}const moves=el('div',null,'battle-moves');moves.append(el('h4','Moves'));if(p.moves?.length){for(const m of p.moves){const r=el('div',null,'battle-move');r.append(link('move',m.name.toLowerCase().replace(/\s+/g,'-'),label(m.name)));if(m.type)r.append(typeBadge(m.type));if(m.damage)r.append(el('small',label(m.damage)));moves.append(r);}}if(p.moves?.length)tile.append(moves);team.append(tile);}block.append(team);card.append(block);}}content.append(card);});
 for(const b of choose.children)b.setAttribute('aria-pressed',String(b.dataset.key===selected));}
 for(const v of g.versions){const b=el('button',v.name);b.type='button';b.dataset.key=v.key;b.addEventListener('click',()=>{selected=v.key;const u=new URL(location.href);u.searchParams.set('guide',selected);history.replaceState(null,'',u);draw();});choose.append(b);}draw();return panel;}

 function areaEncounters(entry){const section=el('section',null,'entry-section');const refs=entry.category==='location-area'?[{name:entry.key}]:entry.data.areas??[];if(!refs.length){section.hidden=true;return section;}section.append(el('h3','Pokémon encounters'));
 const controls=el('div',null,'location-controls'),area=el('select'),game=el('select'),method=el('select'),query=el('input'),note=el('p'),table=el('div');
 function opt(s,value,name){const o=el('option',name);o.value=value;s.append(o);}function field(name,input){const l=el('label',name);l.append(input);controls.append(l);}
 refs.forEach(r=>opt(area,r.name,label(r.name)));field('Area',area);field('Game',game);field('Encounter method',method);query.placeholder='Filter Pokémon';field('Pokémon',query);section.append(controls,note,table);
 let rows=[],token=0;const cache=new Map();
 function draw(){const filtered=filterRows(rows,{game:game.value,method:method.value,query:query.value});table.replaceChildren();note.textContent=filtered.length+' combined encounter records';if(!filtered.length)return;const t=el('table',null,'encounter-table'),head=el('thead'),hr=el('tr');for(const h of ['Pokémon','Game','Method','Level','Chance','Conditions'])hr.append(el('th',h));head.append(hr);const body=el('tbody');t.append(head,body);let offset=0;const more=el('button','Show more encounters');more.type='button';function next(){for(const r of filtered.slice(offset,offset+50)){const tr=el('tr'),mon=el('td'),lead=el('div',null,'result-leading');if(r.pokemonId)lead.append(sprite('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+r.pokemonId+'.png','','bag-icon'));lead.append(link('pokemon',r.pokemon,label(r.pokemon)));mon.append(lead);tr.append(mon,el('td',label(r.game)),el('td',label(r.method)),el('td',r.levels||'—'),el('td',r.rate||'—'),el('td',r.conditions.map(condition=>encounterConditionText(condition,label)).join(', ')||'—'));body.append(tr);}offset+=50;more.hidden=offset>=filtered.length;}more.addEventListener('click',next);const wrap=el('div',null,'table-scroll');wrap.append(t);table.append(wrap,more);next();}
 async function load(){const id=++token,key=area.value||refs[0].name;note.textContent='Loading encounters…';table.replaceChildren();game.disabled=method.disabled=query.disabled=true;try{if(!cache.has(key)){const d=entry.category==='location-area'?entry.data:(await api('resource',{category:'location-area',key})).data;cache.set(key,combineEncounterRows(areaRows(d),['pokemon','pokemonId','game']));}if(id!==token)return;rows=cache.get(key);if(!rows.length&&refs.length===1){section.hidden=true;return;}game.replaceChildren();method.replaceChildren();opt(game,'','All recorded games');opt(method,'','All recorded methods');distinct(rows,'game').forEach(x=>opt(game,x,label(x)));distinct(rows,'method').forEach(x=>opt(method,x,label(x)));draw();}catch(e){if(id===token)note.textContent='Encounter lookup failed: '+e.message;}finally{if(id===token)game.disabled=method.disabled=query.disabled=false;}}
 area.addEventListener('change',load);game.addEventListener('change',draw);method.addEventListener('change',draw);query.addEventListener('input',draw);load();return section;}
 function genericMaps(key){const assets=mapsFor(key);if(!assets.length)return null;const s=el('section',null,'entry-section'),select=el('select'),l=el('label','Map version'),body=el('div');const games=[...new Set(assets.flatMap(mapGameIds))];for(const v of games){const o=el('option',label(v));o.value=v;select.append(o);}l.append(select);s.append(l,body);function draw(){body.replaceChildren(mapGallery(mapsFor(key,select.value||games[0])));}select.addEventListener('change',draw);draw();return s;}
 function typeBadge(type){const b=el('span',label(type),'battle-type');b.style.background=colors[type]||'#77879a';return b;}
 function machineTable(rows){const s=el('section',null,'entry-section');s.append(el('h3','Machines by game'));for(const x of rows){const r=el('div',null,'visual-row');r.append(itemIcon(x.item,x.type),link('move',x.move,label(x.move)),el('span',label(x.game)+(x.type?' · '+label(x.type):'')));s.append(r);}s.append(el('p','Up to 20 available machine records from PokéAPI. Icons represent the reported move type; gray means unknown. Historical move types may differ.'));return s;}
 function renderEntry(d){
 const m=entryView(d),head=el('div',null,'entry-heading');const title=el('div');title.append(el('p',label(d.category),'eyebrow'),el('h2',m.title||d.name));if(m.description)title.append(el('p',m.description));head.append(title);
 if(d.category==='item'&&/^(tm|hm|tr)\d+$/.test(d.key)){head.append(itemIcon(d.key,null));}else if(typeof m.artwork==='string'&&m.artwork.startsWith('https://')){const img=el('img');img.src=m.artwork;img.alt=d.name;head.append(img);}
 result.append(head);if(m.machineDetails?.length)result.append(machineTable(m.machineDetails));
 if(m.facts.length){const facts=el('dl',null,'entry-facts');for(const [k,v] of m.facts){const cell=el('div');const dt=el('dt',label(k)),dd=el('dd');dd.append(refNode(v));cell.append(dt,dd);facts.append(cell);}result.append(facts);}
 if(m.guide){const g=m.guide;const map=el('section',null,'entry-section');map.append(el('h3','Connecting routes'),el('p','Original schematic · not an in-game map or to scale.'));const grid=el('div',null,'route-map');for(const [direction,name] of g.routes||[]){const a=el('a',name);a.href=href({q:name,category:'location'});a.className='route-'+direction.toLowerCase();grid.append(a);}grid.append(el('strong',d.name,'route-center'));map.append(grid);if(g.routes?.length)result.append(map);result.append(renderLocationGuide(g,d.data.name||d.key));}
 if(d.category==='location'&&!m.guide){const gallery=genericMaps(d.data.name||d.key);if(gallery)result.append(gallery);}
 if(['location','location-area'].includes(d.category))result.append(areaEncounters(d));
 for(const s of m.sections)if(s.items.length&&!(d.category==='location-area'&&s.name==='Recorded Pokémon encounters'))result.append(entryList(s.name,s.items,s.empty));

 const raw=el('details',null,'technical-record');raw.append(el('summary','Technical API data (optional)'));raw.addEventListener('toggle',()=>{if(raw.open&&!raw.dataset.loaded){raw.dataset.loaded='1';raw.append(node(d.data));}});result.append(raw,el('p',d.coverage));const credits=el('p',m.guide?'Data credits: PokéAPI, Bulbapedia and Serebii Pokéarth.':d.category==='character'?'Data credits: official Pokémon video game materials.':'Data credits: PokéAPI.','source-note');result.append(credits);
 }
 async function detail(c,k){if(c==='pokemon'){category.value=c;await pokemonSearch(k);return;}await run(async()=>{const d=await api('resource',{category:c,key:k});return ()=>{renderEntry(d);update({category:c,key:d.key});};});}
 async function search(q,c){if(c==='pokemon'){await pokemonSearch(q);return;}await run(async()=>{const d=await api('search',{q,...(c?{category:c}:{})});return ()=>{result.append(el('h2','Search results'),el('p',d.results.length+' matching entries'),rows(d));if(!d.results.length)result.append(el('p','No matching names. Try browsing a category or looking up a numeric ID.'));if(d.incomplete)result.append(el('p','Some categories or results are incomplete.'+(d.unavailable?.length?' Unavailable: '+d.unavailable.map(label).join(', '):'')));update({q,...(c?{category:c}:{})});};});}
 async function page(c,offset=0){if(!c){status.textContent='Select a category to browse.';return;}await run(async()=>{const d=await api('browse',{category:c,offset,limit:50});return ()=>{result.append(el('h2',label(c)),el('p',d.count+' records'),rows(d));const nav=el('div',null,'catalog-controls');for(const [n,v,disabled] of [['Previous',offset-50,offset===0],['Next',offset+50,offset+50>=d.count]]){const b=el('button',n);b.disabled=disabled;b.addEventListener('click',()=>page(c,v));nav.append(b);}result.append(nav);update({category:c,offset});};});}
 form.addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim(),c=category.value;if(c&&/^\d+$/.test(q))detail(c,q);else if(!c&&/^\d+$/.test(q))pokemonSearch(q);else search(q,c);});
 browse.addEventListener('click',()=>page(category.value));
 const p=new URLSearchParams(location.search),c=p.get('category'),q=p.get('q'),k=p.get('key'),pokemon=p.get('pokemon');if(c&&[...categories,'character'].includes(c))category.value=c;
 if(c&&k){input.value=k;detail(c,k);}else if(q){input.value=q;search(q,c);}else if(pokemon){input.value=pokemon;category.value='pokemon';pokemonSearch(pokemon);}else if(c)page(c,Math.max(0,Number(p.get('offset'))||0));
}

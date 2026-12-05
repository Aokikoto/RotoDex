import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

test('every public JavaScript file parses',()=>{
 const dir=new URL('../public/',import.meta.url);
 for(const file of readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.js'))){
  const check=spawnSync(process.execPath,['--check',fileURLToPath(new URL(file,dir))],{encoding:'utf8'});
  assert.equal(check.status,0,file+': '+check.stderr);
 }
});

test('website initializes categories and submits encyclopedia search',async()=>{
 class Element {
  constructor(tag){this.tagName=tag;this.children=[];this.events={};this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.dataset={};}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  addEventListener(name,fn){this.events[name]=fn;}
  querySelector(){return this.button;}
 }
 const form=new Element('form'),button=new Element('button'),input=new Element('input'),status=new Element('p'),result=new Element('section'),category=new Element('select'),browse=new Element('button');
 form.button=button;const all=new Element('option');all.textContent='All categories';category.append(all);
 const nodes={'#search':form,'#name':input,'#status':status,'#result':result,'#category':category,'#browse':browse};
 const original={document:globalThis.document,location:globalThis.location,history:globalThis.history,fetch:globalThis.fetch};
 const requests=[];
 try{
  globalThis.document={querySelector:s=>nodes[s],createElement:t=>new Element(t)};
  globalThis.location={href:'https://example.com/',search:''};
  globalThis.history={replaceState(){}};
  globalThis.fetch=async url=>{requests.push(url);return Response.json({results:[{category:'location',key:'mauville-city',name:'Mauville City'}],incomplete:false});};
  await import('../public/app.js');
  assert.ok(category.children.length>=50);
  assert.ok(category.children.some(x=>x.value==='item'));
  assert.ok(category.children.some(x=>x.value==='character'));
  assert.equal(typeof form.events.submit,'function');
  assert.equal(typeof browse.events.click,'function');
  input.value='Mauville City';form.events.submit({preventDefault(){}});
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(requests[0],/\/api\/search\?q=Mauville\+City/);
  assert.equal(status.textContent,'');
  assert.equal(result.hidden,false);
  assert.equal(result.children[0].textContent,'Search results');
  assert.equal(button.disabled,false);
 }finally{for(const [k,v] of Object.entries(original)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
});

test('native form fallback uses universal search and selected category',()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert.match(html,/<form id="search" action="\/" method="get">/);
 assert.match(html,/<input id="name" name="q"/);
 assert.match(html,/<select id="category" name="category" form="search">/);
 assert.doesNotMatch(html,/<input[^>]*name="pokemon"/);
});

import {searchTeamChoices} from './team-model.js';

const pageSize=50;

export function teamPicker({el,label,value,searchLabel,load,onChoose}){
 const node=el('details',null,'team-picker');
 node.name='team-pickers';
 const trigger=el('summary');
 const panel=el('div',null,'team-picker-panel');
 const search=el('input');
 search.type='search';
 search.placeholder=searchLabel;
 search.setAttribute('aria-label',searchLabel);
 const status=el('p',null,'team-picker-status');
 status.setAttribute('role','status');
 const options=el('div',null,'team-picker-options');
 panel.append(search,status,options);
 node.append(trigger,panel);
 let choices,limit=pageSize;

 function setValue(text){
  trigger.textContent=text;
  trigger.setAttribute('aria-label',label+': '+text);
 }

 function close(){
  node.open=false;
  trigger.focus({preventScroll:true});
 }

 function render(){
  if(!choices)return;
  const matches=searchTeamChoices(choices,search.value);
  const buttons=matches.slice(0,limit).map(choice=>{
   const button=el('button',choice.name);
   button.type='button';
   button.dataset.choice=choice.value;
   button.addEventListener('click',()=>{close();onChoose(choice);});
   return button;
  });
  if(matches.length>limit){
   const more=el('button','Show more','team-picker-more');
   more.type='button';
   more.addEventListener('click',()=>{
    const next=limit;
    limit+=pageSize;
    render();
    options.children[next]?.focus();
   });
   buttons.push(more);
  }
  status.textContent=matches.length?'':'No matches.';
  options.scrollTop=0;
  options.replaceChildren(...buttons);
 }

 setValue(value);
 node.addEventListener('toggle',async()=>{
  if(!node.open){
   search.value='';
   limit=pageSize;
   options.replaceChildren();
   return;
  }
  search.focus({preventScroll:true});
  if(!choices){
   status.textContent='Loading…';
   try{choices=await load();}
   catch{status.textContent='Could not load choices. Reopen to retry.';return;}
  }
  if(node.open)render();
 });
 search.addEventListener('input',()=>{limit=pageSize;render();});
 node.addEventListener('focusout',event=>{
  if(event.relatedTarget&&!node.contains(event.relatedTarget))node.open=false;
 });
 node.addEventListener('keydown',event=>{
  if(!node.open)return;
  const {key,target}=event;
  if(key==='Escape'){event.preventDefault();close();return;}
  if(key==='Enter'&&target===search&&search.value.trim()){
   event.preventDefault();
   options.querySelector('[data-choice]')?.click();
   return;
  }
  if(key!=='ArrowDown'&&key!=='ArrowUp')return;
  const list=[...options.children];
  if(target!==search&&!list.includes(target))return;
  event.preventDefault();
  const index=list.indexOf(target);
  const next=key==='ArrowDown'?list[Math.min(index+1,list.length-1)]:index===-1?list.at(-1):list[index-1];
  (next??search).focus();
 });
 return {node,trigger,setValue};
}

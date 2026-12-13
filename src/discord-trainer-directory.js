import {trainerLookupKey} from './trainer-roles.js';

export const trainerDirectoryAsset='discord-trainer-directory.json';
export const cleanTrainerQuery=value=>String(value??'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');

const directories=new WeakMap();
export const trainerDirectoryFromRows=rows=>({rows,byKey:new Map(rows.map(row=>[row[0],row]))});

export async function readTrainerDirectory(assets){
 if(!assets?.fetch)return undefined;
 if(!directories.has(assets)){
  const load=async()=>{
   try{
    const response=await assets.fetch(new Request('https://assets.internal/'+trainerDirectoryAsset));
    if(response.ok)return trainerDirectoryFromRows(await response.json());
   }catch{ /* Local fixtures and development can still build the directory on demand. */ }
  };
  const pending=load();
  directories.set(assets,pending);
  pending.then(directory=>{if(!directory)directories.delete(assets);});
 }
 return directories.get(assets);
}

export function trainerBundlesFor(directory,name){
 if(!directory||!name)return undefined;
 try{return directory.byKey.get(trainerLookupKey(name))?.[5];}catch{return undefined;}
}

export function trainerDirectoryChoices(directory,query){
 let lookup=query;
 try{lookup=trainerLookupKey(query);}catch{ /* Partial names can include punctuation. */ }
 const q=cleanTrainerQuery(lookup);
 const named=directory.byKey.get(lookup);
 if(named&&q!==cleanTrainerQuery(query))return [{value:named[0],name:named[1]}];
 const ranks=[new Map(),new Map(),new Map()];
 for(const [value,name,key,label,search] of directory.rows){
  if(!search.includes(q))continue;
  const rank=ranks[key===q?0:label.startsWith(q)?1:2];
  if(rank.size<25&&!rank.has(name))rank.set(name,value);
  if(!q&&ranks[1].size===25)break;
 }
 const result=new Map();
 for(const rank of ranks)for(const [name,value] of rank){
  if(!result.has(name))result.set(name,value);
  if(result.size===25)return [...result].map(([name,value])=>({name,value}));
 }
 return [...result].map(([name,value])=>({name,value}));
}

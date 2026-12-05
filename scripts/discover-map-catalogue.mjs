// Discover candidate map files, not verified location assignments.
// Run from a network-enabled machine: node scripts/discover-map-catalogue.mjs
// Respect source site access policies; no image downloads or auto-publication.
import {writeFile} from 'node:fs/promises';
const categories=[
 'Red, Green, Blue, and Yellow maps','Gold, Silver, and Crystal maps',
 'Ruby, Sapphire, and Emerald maps','FireRed and LeafGreen maps',
 'Diamond, Pearl, and Platinum maps','HeartGold and SoulSilver maps',
 'Black, White, Black 2, and White 2 maps','X and Y maps','Omega Ruby and Alpha Sapphire maps',
 'Sun, Moon, Ultra Sun, and Ultra Moon maps',"Let's Go, Pikachu! and Let's Go, Eevee! maps",
 'Sword and Shield maps','Brilliant Diamond and Shining Pearl maps','Legends: Arceus maps',
 'Scarlet and Violet maps','Legends: Z-A maps'
];
const endpoint='https://archives.bulbagarden.net/w/api.php';
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function request(params){
 const url=new URL(endpoint);
 for(const [k,v] of Object.entries({action:'query',format:'json',formatversion:'2',maxlag:'5',...params}))url.searchParams.set(k,v);
 for(let attempt=0;attempt<3;attempt++){
  const response=await fetch(url,{headers:{'User-Agent':'RotoDex map-catalogue discovery/1.0 (https://github.com/Aokikoto/RotoDex)'},signal:AbortSignal.timeout(30000)});
  if(response.status===429||response.status===503){await pause(Math.max(3000,Number(response.headers.get('Retry-After')||0)*1000));continue;}
  if(!response.ok)throw Error('HTTP '+response.status+' '+url);
  const data=await response.json();
  if(data.error?.code==='maxlag'){await pause(5000);continue;}
  if(data.error)throw Error(JSON.stringify(data.error));
  await pause(750);return data;
 }
 throw Error('Retry limit reached for '+url);
}
async function walk(category,seen,files){
 if(seen.has(category))return;seen.add(category);
 let continuation={};
 do{
  const result=await request({list:'categorymembers',cmtitle:category,cmtype:'file|subcat',cmlimit:'100',...continuation});
  for(const row of result.query?.categorymembers||[]){
   if(row.ns===14)await walk(row.title,seen,files);
   else if(row.ns===6)files.set(row.title,{title:row.title,pageid:row.pageid,category});
  }
  continuation=result.continue;
 }while(continuation);
}
const out={groups:[],errors:[]};
const filter=process.argv.find(x=>x.startsWith('--category='))?.slice(11);
for(const category of categories.filter(x=>!filter||x.toLowerCase().includes(filter.toLowerCase()))){
 try{
  const files=new Map();await walk('Category:'+category,new Set(),files);
  const rows=[...files.values()];
  for(let i=0;i<rows.length;i+=40){
   const chunk=rows.slice(i,i+40);
   const data=await request({pageids:chunk.map(r=>r.pageid).join('|'),prop:'imageinfo',iiprop:'url|size|mime|user'});
   const pages=new Map((data.query?.pages||[]).map(p=>[p.pageid,p.imageinfo?.[0]]));
   for(const row of chunk){const info=pages.get(row.pageid);row.image=info||null;row.reviewStatus='unmapped';}
  }
  out.groups.push({category,files:rows});
  console.log(category,rows.length);
 }catch(error){out.errors.push({category,error:String(error)});console.error(category,String(error));}
 await writeFile('map-catalogue-candidates.json',JSON.stringify(out,null,2)+'\n');
}
if(out.errors.length)process.exitCode=1;

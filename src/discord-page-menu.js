const menuSize=25;

export function pageMenuRows(page,total,customId,unit='Page',labels){
 if(total<=1)return [];
 const range=Math.floor((page-1)/menuSize);
 const start=range*menuSize+1;
 const end=Math.min(start+menuSize-1,total);
 const labelCounts=new Map();
 for(const label of labels??[])labelCounts.set(label,(labelCounts.get(label)??0)+1);
 const row=(kind,placeholder,options)=>({type:1,components:[{
  type:3,custom_id:customId(kind),placeholder,min_values:1,max_values:1,options,
 }]});
 const rows=[];
 if(total>menuSize){
  const ranges=Math.ceil(total/menuSize);
  // Keep the current range and adjacent ranges reachable even in long archives.
  const first=Math.max(0,Math.min(range-Math.floor(menuSize/2),ranges-menuSize));
  rows.push(row('range','Choose a '+unit.toLowerCase()+' range',Array.from({length:Math.min(ranges,menuSize)},(_,index)=>{
   const offset=(first+index)*menuSize;
   const firstPage=offset+1,lastPage=Math.min(offset+menuSize,total);
   const label=firstPage===lastPage?unit+' '+firstPage:unit+'s '+firstPage+'–'+lastPage;
   return {label,value:String(firstPage),default:firstPage===start};
  })));
 }
 rows.push(row('page','Choose a '+unit.toLowerCase(),Array.from({length:end-start+1},(_,index)=>{
  const value=start+index;
  const label=labels?.[value-1]??unit+' '+value;
  const suffix=(labelCounts.get(label)??0)>1?' · '+unit+' '+value:'';
  const limit=100-suffix.length;
  const title=label.length>limit?label.slice(0,limit-1)+'…':label;
  return {label:title+suffix,value:String(value),default:value===page};
 })));
 return rows;
}

export function selectedPage(data){
 const value=data.values?.[0];
 return data.values?.length===1&&typeof value==='string'&&/^[1-9]\d{0,5}$/.test(value)?Number(value):null;
}

export function fieldPage(fields,page,perPage){
 const pages=[];
 let current=[],length=0;
 for(const field of fields){
  const size=field.name.length+field.value.length;
  if(current.length&&(current.length>=perPage||length+size>4300)){
   pages.push(current);
   current=[];
   length=0;
  }
  current.push(field);
  length+=size;
 }
 if(current.length)pages.push(current);
 const total=Math.max(1,pages.length);
 const index=Math.max(1,Math.min(total,Math.floor(Number(page)||1)));
 return {fields:pages[index-1]??[],index,total};
}

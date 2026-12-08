const menuSize=25;
const clip=(label,max)=>label.length>max?label.slice(0,max-1)+'…':label;
const rangeSeparator=' – ';

export function pageSpanLabel(first,last=first){
 if(first===last)return clip(first,100);
 return clip(first,48)+rangeSeparator+clip(last,49);
}

export function pageMenuRows(page,labels,customId,placeholder){
 const total=labels.length;
 if(total<=1)return [];
 const range=Math.floor((page-1)/menuSize);
 const start=range*menuSize+1;
 const end=Math.min(start+menuSize-1,total);
 const row=(kind,placeholder,options)=>({type:1,components:[{
  type:3,custom_id:customId(kind),placeholder,min_values:1,max_values:1,options,
 }]});
 const rows=[];
 if(total>menuSize){
  const ranges=Math.ceil(total/menuSize);
  // Keep the current range and adjacent ranges reachable even in long archives.
  const first=Math.max(0,Math.min(range-Math.floor(menuSize/2),ranges-menuSize));
  rows.push(row('range','Choose a content group',Array.from({length:Math.min(ranges,menuSize)},(_,index)=>{
   const offset=(first+index)*menuSize;
   const firstPage=offset+1,lastPage=Math.min(offset+menuSize,total);
   const firstLabel=labels[firstPage-1],lastLabel=labels[lastPage-1];
   const label=firstPage===lastPage?clip(firstLabel,100):
    pageSpanLabel(firstLabel.split(rangeSeparator)[0],lastLabel.split(rangeSeparator).at(-1));
   return {label,value:String(firstPage),default:firstPage===start};
  })));
 }
 rows.push(row('page',placeholder,Array.from({length:end-start+1},(_,index)=>{
  const value=start+index;
  return {label:clip(labels[value-1],100),value:String(value),default:value===page};
 })));
 return rows;
}

export function selectedPage(data){
 const value=data.values?.[0];
 return data.values?.length===1&&typeof value==='string'&&/^[1-9]\d{0,5}$/.test(value)?Number(value):null;
}

export function fieldPage(fields,page,perPage,maxLength=4300){
 const pages=[];
 let current=[],length=0;
 for(const field of fields){
  const size=field.name.length+field.value.length;
  if(current.length&&(current.length>=perPage||length+size>maxLength)){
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
 const labels=pages.map(group=>pageSpanLabel(group[0].menuLabel??group[0].name,group.at(-1).menuLabel??group.at(-1).name));
 const visible=(pages[index-1]??[]).map(({menuLabel,...field})=>field);
 return {fields:visible,index,total,labels};
}

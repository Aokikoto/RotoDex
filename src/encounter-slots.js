const percentage=new Intl.NumberFormat('en-US',{maximumFractionDigits:6});

export const newSlotTotal=()=>({chance:null,missingRate:false,ranges:[]});

export function addEncounterSlot(total,min,max,chance){
 if(Number.isFinite(chance)&&chance>=0)total.chance=(total.chance??0)+chance;
 else total.missingRate=true;
 max??=min;
 if(Number.isInteger(min)&&Number.isInteger(max)&&max>=min)total.ranges.push([min,max]);
}

function encounterLevels(ranges){
 const merged=[];
 for(const [min,max] of ranges.sort(([a],[b])=>a-b)){
  const previous=merged.at(-1);
  if(previous&&min<=previous[1]+1)previous[1]=Math.max(previous[1],max);
  else merged.push([min,max]);
 }
 if(!merged.length)return '';
 return 'Lv. '+merged.map(([min,max])=>min===max?String(min):`${min}–${max}`).join(', ');
}

function encounterRate({chance,missingRate}){
 if(chance===null||chance>100)return 'Rate unavailable';
 const percent=percentage.format(chance)+'%';
 return missingRate?percent+' recorded · rate incomplete':percent+' chance';
}

export function encounterSlotText(total){
 return [encounterLevels(total.ranges),encounterRate(total)].filter(Boolean).join(' · ');
}

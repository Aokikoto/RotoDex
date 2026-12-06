const percentage=new Intl.NumberFormat('en-US',{maximumFractionDigits:6});
const defaults=new Set(['radio-off','radar-off','swarm-no','slot2-none']);
const times=['time-morning','time-day','time-night'];
const hisuiTimes=['hisui-time-morning','hisui-time-day','hisui-time-evening','hisui-time-night'];
const seasons=['season-spring','season-summer','season-autumn','season-winter'];
const guaranteedMethods=new Set(['starter','gift','gift-egg','in-game-trade']);
const specialConditionNames={
 'radio-hoenn':'Hoenn Sounds (Wednesdays)',
 'radio-sinnoh':'Sinnoh Sounds (Thursdays)',
 'radar-on':'Poké Radar',
 'swarm-yes':'Swarm active',
};

const newSlotTotal=()=>({chance:null,missingRate:false,ranges:[]});

function addEncounterSlot(total,min,max,chance){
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
 return merged.map(([min,max])=>min===max?String(min):`${min}–${max}`).join(', ');
}

function encounterRate({chance,missingRate}){
 if(chance===null||chance>100)return 'Rate unavailable';
 const percent=percentage.format(chance)+'%';
 return missingRate?percent+' recorded · rate incomplete':percent+' chance';
}

export function encounterSlotText({levels,rate}){
 return [levels?'Lv. '+levels:'',rate].filter(Boolean).join(' · ');
}

function scheduleSummary(slots,clock,season,method){
 const total=newSlotTotal();
 let found=false;
 let guaranteed=guaranteedMethods.has(method);
 for(const row of slots){
  if(row.times.length&&!row.times.includes(clock)||row.seasons.length&&!row.seasons.includes(season))continue;
  addEncounterSlot(total,row.min??row.minLevel,row.max??row.maxLevel,row.chance);
  guaranteed&&=row.chance===100;
  found=true;
 }
 return found?{levels:encounterLevels(total.ranges),rate:guaranteed?'':encounterRate(total)}:null;
}

function summarizeSchedules({method,conditions,slots,clockValues}){
 const activeTimes=slots.some(row=>row.times.length)?clockValues:[null];
 const activeSeasons=slots.some(row=>row.seasons.length)?seasons:[null];
 const results=new Map();
 for(const season of activeSeasons){
  const byTime=new Map();
  for(const clock of activeTimes){
   const result=scheduleSummary(slots,clock,season,method);
   if(!result)continue;
   const key=JSON.stringify(result);
   if(!byTime.has(key))byTime.set(key,{...result,clocks:[]});
   if(clock)byTime.get(key).clocks.push(clock);
  }
  for(const {levels,rate,clocks} of byTime.values()){
   const clock=clocks.length===clockValues.length?'':clocks.join('/');
   const key=JSON.stringify([levels,rate,clock]);
   if(!results.has(key))results.set(key,{levels,rate,clock,seasons:[]});
   if(season)results.get(key).seasons.push(season);
  }
 }
 return [...results.values()].map(result=>({method,levels:result.levels,rate:result.rate,
  conditions:[...conditions,result.clock,result.seasons.length===seasons.length?'':result.seasons.join('/')].filter(Boolean),
 }));
}

export function combineEncounterRows(rows,keys){
 const groups=new Map();
 for(const row of rows){
  const clockValues=row.game==='legends-arceus'?hisuiTimes:times;
  const clock=row.conditions.filter(value=>clockValues.includes(value));
  const season=row.conditions.filter(value=>seasons.includes(value));
  const conditions=[...new Set(row.conditions)].filter(value=>!defaults.has(value)&&!clock.includes(value)&&!season.includes(value)).sort();
  const key=JSON.stringify([...keys.map(key=>row[key]),row.method,conditions]);
  if(!groups.has(key))groups.set(key,{method:row.method,conditions,clockValues,identity:Object.fromEntries(keys.map(key=>[key,row[key]])),slots:[]});
  groups.get(key).slots.push({...row,times:clock,seasons:season});
 }
 // Ordinary slots and slots marked with the default radio, radar, swarm, or cartridge
 // setting belong to the same table. Evaluate each time/season before grouping equal
 // outcomes, so rates from mutually exclusive times are never added.
 return [...groups.values()].flatMap(group=>summarizeSchedules(group).map(result=>({...group.identity,...result})));
}

export function encounterConditionText(condition,label){
 return condition.split('/').map(value=>{
  if(times.includes(value)||hisuiTimes.includes(value)||seasons.includes(value))return label(value.split('-').at(-1));
  return specialConditionNames[value]??label(value);
 }).join(' / ');
}

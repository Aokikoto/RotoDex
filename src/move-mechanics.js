import {versionGroupVersions} from './game-versions.js';

const specialTypes=new Set(['fire','water','electric','grass','ice','psychic','dragon','dark']);
const beforeSplit=new Set(['rby','rbg-jp','gsc','rs','emerald','frlg']);
const releaseOrder=Object.keys(versionGroupVersions);

export function moveStats(data,group){
 const currentOrder=releaseOrder.indexOf(group);
 const changes=(data.past_values??[]).map(row=>[releaseOrder.indexOf(row.version_group?.name),row])
  .filter(([order])=>currentOrder>=0&&order>currentOrder).sort(([a],[b])=>b-a);
 const keys=['type','power','accuracy','pp','effect_chance','priority'];
 const stats=Object.fromEntries(keys.map(key=>[key,data[key]]));
 for(const [,row] of changes)for(const key of keys)if(row[key]!=null)stats[key]=row[key];
 return stats;
}

export function moveDamageClass(type,category,bundle,move){
 if(move==='water-shuriken'&&['xy','oras'].includes(bundle))return 'physical';
 if(!beforeSplit.has(bundle)||!type||!category||category==='status')return category;
 // Beat Up used Attack and Defense even when Dark moves ordinarily used Special stats.
 return move==='beat-up'||!specialTypes.has(type)?'physical':'special';
}

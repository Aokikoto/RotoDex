const specialTypes=new Set(['fire','water','electric','grass','ice','psychic','dragon','dark']);
const beforeSplit=new Set(['rby','rbg-jp','gsc','rs','emerald','frlg']);

export function moveDamageClass(type,category,bundle,move){
 if(move==='water-shuriken'&&['xy','oras'].includes(bundle))return 'physical';
 if(!beforeSplit.has(bundle)||!type||!category||category==='status')return category;
 // Beat Up used Attack and Defense even when Dark moves ordinarily used Special stats.
 return move==='beat-up'||!specialTypes.has(type)?'physical':'special';
}

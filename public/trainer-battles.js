// Selected game-specific battle records; independently structured factual data.
const move=(name,type,damage)=>({name,type,damage});
const mon=(name,id,level,types,ability,moves)=>({name,id,level,types,ability,moves,heldItem:null});
const volt=move('volt-switch','electric','special');
export const battles={
 wattsonOras:{name:'Wattson',reward:2520,source:'https://bulbapedia.bulbagarden.net/wiki/Mauville_Gym',team:[
 mon('Magnemite',81,19,['electric','steel'],'sturdy',[move('thunder-wave','electric','status'),move('tackle','normal','physical'),volt]),
 mon('Voltorb',100,19,['electric'],'soundproof',[move('rollout','rock','physical'),move('charge','electric','status'),volt]),
 mon('Magneton',82,21,['electric','steel'],'magnet-pull',[move('supersonic','normal','status'),move('magnet-bomb','steel','physical'),volt])]},
 wallyOras:{name:'Wally',reward:680,source:'https://bulbapedia.bulbagarden.net/wiki/Wally',team:[mon('Ralts',280,17,['psychic','fairy'],'synchronize',[move('teleport','psychic','status'),move('lucky-chant','normal','status'),move('magical-leaf','grass','special'),move('disarming-voice','fairy','special')])]},
 wallyRse:{name:'Wally',reward:960,source:'https://bulbapedia.bulbagarden.net/wiki/Wally',team:[mon('Ralts',280,16,['psychic'],'synchronize',[move('growl','normal','status'),move('confusion','psychic','special'),move('double-team','normal','status'),move('teleport','psychic','status')])]}
};

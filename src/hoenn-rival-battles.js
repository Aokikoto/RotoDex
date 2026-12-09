// Ruby and Sapphire use the same named opponent slots and map scripts.
const decomp='https://github.com/pret/pokeruby/blob/5784633ce4ef7ade1a7f2d2d0c288e3d5e6cdd7f/';
const stages=[
 ['Route103','hoenn-route-103','Route 103','First Battle'],
 ['Route110','hoenn-route-110','Route 110','Rematch'],
 ['Route119','hoenn-route-119','Route 119','Rematch'],
 ['LilycoveCity','lilycove-city','Lilycove City','Optional Rematch','Outside the Lilycove Department Store'],
];
const bySlot=new Map();
function register(id,alias,[map,key,area,kind,note],starter){
 const condition=[starter?'Player chose '+starter:null,note].filter(Boolean).join(' • ');
 const sources=[decomp+'data/maps/'+map+'/scripts.inc',decomp+'include/constants/opponents.h'];
 if(alias==='Wally')sources.push('https://bulbapedia.bulbagarden.net/wiki/Wally#Second_battle_and_rematches');
 if(alias==='Wally'&&id>=657)sources.push(decomp+'src/battle_setup.c');
 bySlot.set(String(id),{alias,key,area,kind,condition,starter,role:'Rival',encounterLocation:area,verified:true,sources});
}
const starters=['Mudkip','Treecko','Torchic'];
for(const [first,last,alias] of [[520,661,'Brendan'],[529,664,'May']]){
 for(const [i,starter] of starters.entries()){
  for(let stage=0;stage<3;stage++)register(first+i*3+stage,alias,stages[stage],starter);
  register(last+i,alias,stages[3],starter);
 }
}
register(656,'Wally',['MauvilleCity','mauville-city','Mauville City','First Battle']);
for(const [id,kind] of [[519,'Rival Battle'],[657,'Rematch 1'],[658,'Rematch 2'],[659,'Rematch 3'],[660,'Rematch 4']]){
 register(id,'Wally',['VictoryRoad_1F','victory-road','Victory Road, 1F',kind,id>=657?'After entering the Hall of Fame':null]);
}

export const hoennRivalBattle=(file,id)=>file==='ruby'||file==='sapphire'?bySlot.get(String(id)):undefined;
export const hoennRivalNames={'Pokemon Trainer Brendan':'Brendan','Pokemon Trainer May':'May','Pokemon Trainer Wally':'Wally'};

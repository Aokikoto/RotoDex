export function publishedTrainerBattles(catalog){
 return catalog.map(([
  trainerKey,editions,order,location,area,name,role,battleKind,condition,reward,party,source,corroboration,portrait
 ])=>({
  trainerKey,games:editions.split(' '),order,location,area,encounterLocation:area,name,role,battleKind,condition,reward,
  source,extraSources:corroboration?[corroboration]:[],portrait,sourcedRival:true,
  team:party.map(([name,level,ability,heldItem,moves,trainer])=>({
   name,level,ability,heldItem,moves:moves?moves.split('|').map(name=>({name})):[],...(trainer?{trainer}:{}),
  })),
 }));
}

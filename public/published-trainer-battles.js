const eastSeaSprite='https://play.pokemonshowdown.com/sprites/gen5/';
const seaForms={
 'Shellos (West Sea)':{id:422},
 'Shellos (East Sea)':{id:422,sprite:eastSeaSprite+'shellos-east.png'},
 'Gastrodon (West Sea)':{id:423},
 'Gastrodon (East Sea)':{id:423,sprite:eastSeaSprite+'gastrodon-east.png'},
};

export function publishedTrainerBattles(catalog){
 return catalog.map(([
  trainerKey,editions,order,location,area,name,role,battleKind,condition,reward,party,source,corroboration,portrait,starter
 ])=>({
  trainerKey,games:editions.split(' '),order,location,area,encounterLocation:area,name,role,battleKind,reward,
  condition:starter?[condition,'Player chose '+starter].filter(Boolean).join(' • '):condition,
  ...(starter?{starter}:{}),
  source,extraSources:[corroboration].flat().filter(Boolean),portrait,sourcedRival:true,
  team:party.map(([name,level,ability,heldItem,moves,trainer])=>({
   name,level,ability,heldItem,moves:moves?moves.split('|').map(name=>({name})):[],...(trainer?{trainer}:{}),...seaForms[name],
  })),
 }));
}

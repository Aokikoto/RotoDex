const key=value=>String(value??'').toLowerCase().replace(/[^a-z0-9]/g,'');

export const trainerMoves=mon=>(mon.moves??[]).map(move=>typeof move==='string'?{name:move}:move).filter(move=>move?.name?.trim());

export function restoreTrainerMoves(team,sourceTeams){
 if(!sourceTeams.length||team.every(mon=>trainerMoves(mon).length))return team;
 const candidates=sourceTeams.flat();
 return team.map(mon=>{
  if(trainerMoves(mon).length)return mon;
  const matches=new Map();
  for(const source of candidates){
   if(key(mon.name)!==key(source.name)||mon.level!==source.level||
    (mon.id&&source.id&&String(mon.id)!==String(source.id))||
    (mon.form&&source.form&&key(mon.form)!==key(source.form)))continue;
   const moves=trainerMoves(source);
   if(moves.length)matches.set(moves.map(move=>key(move.name)).sort().join('|'),{moves,learnset:source.learnset});
  }
  // Same-species repeat slots can have different custom movesets.
  return matches.size===1?{...mon,...matches.values().next().value}:mon;
 });
}

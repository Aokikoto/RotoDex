// Audit archived trainer coverage without equating ROM rows with accessible encounters.
// Run: node scripts/audit-trainer-coverage.mjs [--json] [--strict]
import {archiveNames,archivedBattles,legacySourceCoverage} from '../src/trainer-archive.js';
import {modernArchiveNames,modernArchivedBattles,modernSourceCoverage} from '../src/modern-trainer-archive.js';
import {gameVersions} from '../src/discord-locations.js';
import {group,trainerRecords} from '../src/discord-guides.js';
import {namesFor} from '../src/discord-autocomplete.js';
import {trainerMoves} from '../src/trainer-team-moves.js';
import {guides} from '../public/guide-registry.js';
import {reconcileTrainerReferences,referenceTrainerBattles,referenceTrainerCount} from '../src/trainer-references.js';
import {facilityBattleCount,facilityTrainerCount} from '../src/trainer-facilities.js';
const report=gameVersions.map(game=>{
 const curatedGuideRows=Object.entries(guides).reduce((count,[location,guide])=>count+guide.versions
  .filter(version=>version.key===game||version.key===group(game))
  .flatMap(version=>version.areas.flatMap(area=>area.trainers??[]))
  .filter(trainer=>!trainer.location||trainer.location===location).length,0);
 const records=new Map();
 for(const name of archiveNames(game))for(const r of archivedBattles(name,game))records.set(r.battle,r);
 for(const name of modernArchiveNames(game,{includeInternal:true}))for(const r of modernArchivedBattles(name,game))records.set(r.battle,r);
 const confirmed=new Map();
 for(const name of new Set([...archiveNames(game),...modernArchiveNames(game)])){
  const references=referenceTrainerBattles(name,game);
  if(!references.length)continue;
  const archived=[...archivedBattles(name,game),...modernArchivedBattles(name,game)];
  for(const row of reconcileTrainerReferences(archived,references)){
   if(row.reference&&records.has(row.battle))confirmed.set(row.battle,row);
  }
 }
 const rows=[...records.values()].map(row=>confirmed.get(row.battle)??row);
 const modern=modernSourceCoverage(game),legacy=legacySourceCoverage(game);
 const sourceIssues=[...legacy.issues,...modern.issues];
 const missing=rows.filter(r=>/location unverified|archive record|version dependent/i.test(r.battleLabel||'')||!r.key||r.key==='unknown');
 const unverified=rows.filter(r=>!r.verified);
 const unresolved=rows.filter(r=>missing.includes(r)||!r.verified);
 const visible=new Map();
 for(const name of namesFor('trainer',game))for(const r of trainerRecords(name,game)){
  const key=JSON.stringify([r.battle,r.t.starter,r.t.team.map(mon=>[mon.name,mon.level,mon.form])]);
  const absent=r.t.team.filter(mon=>!trainerMoves(mon).length).length;
  visible.set(key,Math.min(visible.get(key)??Infinity,absent));
 }
 const missingMoves=[...visible.values()].filter(count=>count>0);
 // Independent game/location encounter inventories are not yet implemented.
 // Therefore even 100% verified archive rows cannot certify game completeness.
 return {game,curatedGuideRows,referenceRecords:referenceTrainerCount(game),facilityRosters:facilityTrainerCount(game),facilityBattles:facilityBattleCount(game),archiveRecords:rows.length,referenceMatches:confirmed.size,verified:rows.length-unverified.length,missingLocation:missing.length,unverified:unverified.length,
  scriptRecords:legacy.scriptRecords,unusedArchiveRecords:legacy.unusedArchiveRecords,
  archivePresent:rows.length>0,sourceMatched:modern.matched+legacy.matched,sourceIssues:sourceIssues.length,complete:false,inventoryReconciled:false,
  battleVariantsMissingMoves:missingMoves.length,pokemonSlotsMissingMoves:missingMoves.reduce((sum,count)=>sum+count,0),
  sourceDiscrepancies:sourceIssues,
  unresolved:unresolved.map(r=>({id:r.battle,trainer:r.t.name,label:r.battleLabel,source:r.t.source}))};
});
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else{
 console.table(report.map(({unresolved,sourceDiscrepancies,...summary})=>summary));
 console.log('No game can be certified complete until its independent encounter inventory is reconciled. Use --json for individual unresolved records.');
}
if(process.argv.includes('--strict')&&report.some(r=>!r.complete))process.exitCode=1;

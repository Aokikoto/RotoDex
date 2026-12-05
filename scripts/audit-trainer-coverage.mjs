// Audit archived trainer coverage without equating ROM rows with accessible encounters.
// Run: node scripts/audit-trainer-coverage.mjs [--json] [--strict]
import {archiveNames,archivedBattles} from '../src/trainer-archive.js';
import {modernArchiveNames,modernArchivedBattles,modernSourceCoverage} from '../src/modern-trainer-archive.js';
const games=[
 'red','green','blue','yellow','gold','silver','crystal','ruby','sapphire','emerald','firered','leafgreen',
 'diamond','pearl','platinum','heartgold','soulsilver','black','white','black-2','white-2','x','y','omega-ruby','alpha-sapphire',
 'sun','moon','ultra-sun','ultra-moon','lets-go-pikachu','lets-go-eevee','sword','shield','brilliant-diamond','shining-pearl',
 'legends-arceus','scarlet','violet','legends-z-a'
];
const report=games.map(game=>{
 const records=new Map();
 for(const name of archiveNames(game))for(const r of archivedBattles(name,game))records.set(r.battle,r);
 for(const name of modernArchiveNames(game))for(const r of modernArchivedBattles(name,game))records.set(r.battle,r);
 const rows=[...records.values()];
 const source=modernSourceCoverage(game);
 const missing=rows.filter(r=>/location unverified|archive record|version dependent/i.test(r.battleLabel||'')||!r.key||r.key==='unknown');
 const unverified=rows.filter(r=>!r.verified);
 const unresolved=rows.filter(r=>missing.includes(r)||!r.verified);
 // Independent game/location encounter inventories are not yet implemented.
 // Therefore even 100% verified archive rows cannot certify game completeness.
 return {game,archiveRecords:rows.length,verified:rows.length-unverified.length,missingLocation:missing.length,unverified:unverified.length,
  archivePresent:rows.length>0,sourceMatched:source.matched,sourceIssues:source.issues.length,complete:false,inventoryReconciled:false,
  sourceDiscrepancies:source.issues,
  unresolved:unresolved.map(r=>({id:r.battle,trainer:r.t.name,label:r.battleLabel,source:r.t.source}))};
});
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else{
 console.table(report.map(({unresolved,sourceDiscrepancies,...summary})=>summary));
 console.log('No game can be certified complete until its independent encounter inventory is reconciled. Use --json for individual unresolved records.');
}
if(process.argv.includes('--strict')&&report.some(r=>!r.complete))process.exitCode=1;

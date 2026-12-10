// Attach English trainer names to anonymous vanilla slots only on unique, corroborated matches.
import {writeFileSync} from 'node:fs';
import scarlet from '../src/modern-archive/scarlet.js';
import violet from '../src/modern-archive/violet.js';
import {getTrainerEncounters,trainerPartyData,trainerSources} from '../src/trainer-reference-data.js';
import {partySignature} from '../src/trainer-source-reconcile.js';

const normalize=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const trainerEncounters=getTrainerEncounters();
const encounterKey=(area,party)=>normalize(area.replace(/\s+#\d+$/,''))+'|'+partySignature(party);
const translatedClasses=new Map([
 ['cleaningstaff','janitor'],['schoolboy','student'],['schoolgirl','student'],['preschoolgirl','student'],
 ['preschoolboy','student'],['youngstudent','student'],['taxidriver','cabbie'],['businessman','officeworker'],
 ['chef','cook'],['researcher','scientist'],
]);
const dlcAreas={
 '1:01':['Kitakami Road'],'1:02':['Apple Hills'],'1:03':['Mossfell Confluence',"Reveler's Road"],
 '1:04':['Oni Mountain'],'1:07':['Wistful Fields','Chilling Waterhead','Oni Mountain'],
 '1:08':['Mossfell Confluence'],'1:09':['Fellhorn Gorge'],'1:10':['Paradise Barrens'],
 '2:01':['Savanna Biome'],'2:02':['Coastal Biome'],'2:03':['Canyon Biome'],'2:04':['Polar Biome'],
};
const dlcClasses={
 Festival:'Festival Boy','Festival F':'Festival Girl',Scarybraother:'Ruffian',Scarysister:'Delinquent',
 Pokemaniac:'Poké Maniac',Bbleague:'League Club','Bbleague F':'League Club',
 'Bbleague Strong':'League Club','Bbleague Strong F':'League Club',
};
const trialAreas={dragonchallenge:'Polar Biome',fairychallenge:'Coastal Biome',honochallenge:'Savanna Biome'};
const storyNames={suguri:'Kieran',sazare:'Perrin',nea:"O'Nare",zeiyu:'Carmine',kakitubata:'Drayton',
 taro:'Lacey',nerine:'Amarys',akamatu:'Crispin',gfather:'Yukito',ggmother:'Hideko'};

function dlcScope(row){
 const area=row[2].match(/\bArea(\d+) Dlc([12]) Trainer\b/i);
 if(area)return {expansion:area[2],areas:dlcAreas[area[2]+':'+area[1]]??[],role:dlcClasses[row[3]]??row[3]};
 const trial=row[0].split('-')[0];
 if(trialAreas[trial])return {expansion:'2',areas:[trialAreas[trial]],role:'League Club'};
 if(/^s2-side-villager\d+$/.test(row[0]))return {expansion:'1',areas:['Mossui Town']};
 const name=Number(row[7])>=529?storyNames[row[0]]:null;
 if(name)return {name,coach:/\bBukatu\b/.test(row[3])};
 return null;
}

const groups=(rows,identifier)=>{
 const result=new Map();
 for(const row of rows){
  const key=identifier(row);
  if(!result.has(key))result.set(key,[]);
  result.get(key).push(row);
 }
 return result;
};
const identities={};
for(const [game,archive] of Object.entries({scarlet,violet})){
 const refs=trainerEncounters.filter(([,versions,name,role,area])=>versions.includes(game)&&name&&role&&area);
 const sources=groups(refs,row=>encounterKey(row[4],JSON.parse(trainerPartyData[row[9]]).map(([name,,level])=>[name,level])));
 const candidates=groups(archive.filter(row=>!row[4]&&row[5]),row=>encounterKey(row[5],row[6]));
 const matched={};
 for(const [key,rows] of candidates){
  const matches=sources.get(key);
  if(rows.length!==1||matches?.length!==1)continue;
  const [, ,display,role,area,kind,condition,,,,source]=matches[0];
  const trainerClass=normalize(rows[0][3]);
  if((translatedClasses.get(trainerClass)??trainerClass)!==normalize(role))continue;
  matched[rows[0][7]]=[display,role,area,kind,condition,trainerSources[source]];
 }
 const versions=['the-teal-mask-'+game,'the-indigo-disk-'+game];
 const dlcRefs=trainerEncounters.filter(([,editions])=>versions.some(version=>editions.includes(version)));
 const byParty=groups(dlcRefs,row=>partySignature(JSON.parse(trainerPartyData[row[9]]).map(([name,,level])=>[name,level])));
 const candidatesDlc=archive.flatMap(row=>{
  const scope=dlcScope(row);
  if(!scope)return [];
  const hits=(byParty.get(partySignature(row[6]))??[]).filter(([,editions,display,role,area,kind])=>
   (!scope.expansion||editions.includes(versions[Number(scope.expansion)-1]))&&
   (!scope.areas||scope.areas.includes(area))&&
   (!scope.role||normalize(scope.role)===normalize(role||display.split(' ')[0]))&&
   (!scope.name||normalize(display).endsWith(normalize(scope.name)))&&
   (!scope.coach||kind==='Special Coach Battle'));
  return hits.length===1?[[row,hits[0]]]:[];
 });
 const byReference=groups(candidatesDlc,([,ref])=>ref[0]);
 let dlcCount=0;
 for(const [row,ref] of candidatesDlc){
  if(byReference.get(ref[0]).length!==1)continue;
  const [id,editions,display,role,area,kind,condition,starter,,,source]=ref;
  const edition=versions.find(version=>editions.includes(version));
  matched[row[7]]=[display,role,area,kind,condition,trainerSources[source],edition,starter,id];
  dlcCount++;
 }
 identities[game]=matched;
 console.log(game,Object.keys(matched).length,'trainer identities, including',dlcCount,'DLC records');
}
writeFileSync(new URL('../src/paldea-trainer-identities.js',import.meta.url),
 '// Generated by scripts/reconcile-paldea-trainers.mjs.\nexport const paldeaTrainerIdentities='+JSON.stringify(identities,null,1)+';\n');

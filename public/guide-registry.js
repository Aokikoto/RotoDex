import {mauvilleGuide} from './location-guides.js';
import {casteliaGuide} from './castelia-guide.js';
import {rivalBattles} from './rival-battles.js';
import {modernBattles} from './modern-trainer-battles.js';
import {hisuiTrainerProfiles} from './hisui-trainer-profiles.js';
import {hisuiBanditBattles} from './hisui-bandit-battles.js';
import {paldeaRaidPartnerProfiles,paldeaTrainerProfiles} from './paldea-trainer-profiles.js';
import {kitakamiTrainerProfiles} from './kitakami-trainer-profiles.js';
import {terariumTrainerProfiles} from './terarium-trainer-profiles.js';
import {lumioseTrainerProfiles} from './lumiose-trainer-profiles.js';
import {megaDimensionTrainerProfiles} from './mega-dimension-trainer-profiles.js';
import {additionalModernBattles} from './additional-modern-battles.js';
import {sourcedRocketBattles} from './sourced-rocket-battles.js';
import {sourcedHoennAdminBattles} from './sourced-hoenn-admin-battles.js';
import {sourcedHoennBattles,sourcedHoennGruntBattles,sourcedHoennLeagueBattles} from './sourced-hoenn-battles.js';
import {earlyHoennGymLeaders} from './hoenn-gym-leaders.js';
import {sourcedGalacticBattles} from './sourced-galactic-battles.js';
import {sourcedSinnohBattles} from './sourced-sinnoh-battles.js';
import {sourcedSinnohVictoryRoadBattles} from './sourced-sinnoh-victory-road.js';
import {sourcedSinnohGymBattles} from './sourced-sinnoh-gyms.js';
import {sourcedSinnohWaterwayBattles} from './sourced-sinnoh-waterway-battles.js';
import {sourcedUnovaBattles} from './sourced-unova-battles.js';
import {sourcedAlolaBattles} from './sourced-alola-battles.js';
import {kantoMasterTrainerBattles} from './kanto-master-trainer-battles.js';
import {sourcedKantoBattles} from './sourced-kanto-battles.js';
import {sourcedJohtoBattles} from './sourced-johto-battles.js';
import {sourcedJohtoGymBattles} from './sourced-johto-gyms.js';
import {sourcedKalosBattles} from './sourced-kalos-battles.js';
import {sourcedGalarBattles} from './sourced-galar-battles.js';
import {sourcedGalarRaidBattles} from './sourced-galar-raid-battles.js';
import {sourcedStarTournamentBattles} from './sourced-star-tournament-battles.js';
import {pwtLocationBattles} from './pwt-leader-trainers.js';
const mauville={
 description:'A central city in Hoenn where four major routes meet. The city was rebuilt as a large indoor complex in Omega Ruby and Alpha Sapphire.',
 facts:[['Gym leader','Wattson'],['Gym specialty','Electric'],['Badge','Dynamo Badge']],
 games:['Ruby','Sapphire','Emerald','Omega Ruby','Alpha Sapphire'],
 classic:['Mauville Gym','Rydel’s Cycles','Mauville Game Corner'],
 remake:['Mauville Gym','Rydel’s Cycles','Mauville Food Court','Mauville Hills'],
 items:[['Rock Smash (HM06)','Ruby / Sapphire / Emerald — from a resident'],['Shock Wave (TM34)','Ruby / Sapphire / Emerald — reward for defeating Wattson']],
 routes:[['North','Route 111'],['East','Route 118'],['South','Route 110'],['West','Route 117']],
 ...mauvilleGuide
};
const allGuides={'mauville-city':mauville,'castelia-city':casteliaGuide};
const baseModernBattles=modernBattles.filter(record=>record.name!=='Geeta');
const trainerGuides=[rivalBattles,baseModernBattles,hisuiTrainerProfiles,hisuiBanditBattles,paldeaTrainerProfiles,
 paldeaRaidPartnerProfiles,kitakamiTrainerProfiles,terariumTrainerProfiles,lumioseTrainerProfiles,megaDimensionTrainerProfiles,
 additionalModernBattles,
 sourcedRocketBattles,sourcedHoennAdminBattles,sourcedHoennBattles,sourcedHoennGruntBattles,sourcedHoennLeagueBattles,earlyHoennGymLeaders,sourcedKalosBattles,
 sourcedGalacticBattles,sourcedSinnohBattles,sourcedSinnohGymBattles,sourcedSinnohVictoryRoadBattles,sourcedSinnohWaterwayBattles,
 sourcedUnovaBattles,sourcedAlolaBattles,sourcedGalarBattles,sourcedGalarRaidBattles,
 sourcedStarTournamentBattles,kantoMasterTrainerBattles,sourcedKantoBattles,sourcedJohtoBattles,sourcedJohtoGymBattles,pwtLocationBattles];
for(const records of trainerGuides)for(const record of records){
 for(const location of [record.location,...(record.alternateLocations??[])]){
  const guide=allGuides[location]??={games:[],versions:[],facts:[],routes:[]};
  for(const game of record.games){
   if(!guide.games.includes(game))guide.games.push(game);
   let version=guide.versions.find(version=>version.key===game);
   if(!version){
    version={key:game,name:game.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()),areas:[]};
    guide.versions.push(version);
   }
   let area=version.areas.find(area=>area.name===record.area);
   if(!area){
    area={name:record.area,trainers:[]};
    version.areas.push(area);
   }
   (area.trainers??=[]).push(record);
  }
 }
}
export const guides=Object.freeze(allGuides);
export const guideFor=key=>Object.hasOwn(guides,key)?guides[key]:null;

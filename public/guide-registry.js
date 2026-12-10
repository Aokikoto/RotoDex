import {mauvilleGuide} from './location-guides.js';
import {casteliaGuide} from './castelia-guide.js';
import {rivalBattles} from './rival-battles.js';
import {battles} from './trainer-battles.js';
import {modernBattles} from './modern-trainer-battles.js';
import {hisuiTrainerProfiles} from './hisui-trainer-profiles.js';
import {additionalModernBattles} from './additional-modern-battles.js';
import {sourcedRocketBattles} from './sourced-rocket-battles.js';
import {sourcedHoennAdminBattles} from './sourced-hoenn-admin-battles.js';
import {sourcedGalacticBattles} from './sourced-galactic-battles.js';
import {kantoMasterTrainerBattles} from './kanto-master-trainer-battles.js';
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
for(const r of [...rivalBattles,battles.roxanneEmerald,...modernBattles,...hisuiTrainerProfiles,...additionalModernBattles,...sourcedRocketBattles,...sourcedHoennAdminBattles,...sourcedGalacticBattles,...kantoMasterTrainerBattles])for(const location of [r.location,...(r.alternateLocations||[])]){const guide=allGuides[location]??={games:[],versions:[],facts:[],routes:[]};for(const game of r.games){if(!guide.games.includes(game))guide.games.push(game);let v=guide.versions.find(v=>v.key===game);if(!v){v={key:game,name:game.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()),areas:[]};guide.versions.push(v);}let a=v.areas.find(a=>a.name===r.area);if(!a){a={name:r.area,trainers:[]};v.areas.push(a);}a.trainers??=[];a.trainers.push(r);}}
export const guides=Object.freeze(allGuides);
export const guideFor=key=>Object.hasOwn(guides,key)?guides[key]:null;

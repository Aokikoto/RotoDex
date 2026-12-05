import {mauvilleGuide} from './location-guides.js';
import {casteliaGuide} from './castelia-guide.js';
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
export const guides=Object.freeze({'mauville-city':mauville,'castelia-city':casteliaGuide});
export const guideFor=key=>Object.hasOwn(guides,key)?guides[key]:null;

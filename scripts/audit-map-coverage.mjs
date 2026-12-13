// Report documented game/location pairs by the best available reference.
import {gameVersions} from '../src/discord-locations.js';
import {placesFor} from '../src/discord-autocomplete.js';
import {mapSupportsGame} from '../src/discord-guides.js';
import {isContextLocator,mapAssets,mapLocationKeys} from '../public/map-assets.js';
import {isAreaScreenshot} from '../public/map-gallery.js';
import {worldDirectory} from '../public/world-directory.js';
import {regionForGame} from '../src/discord-game-picker.js';

const regions=[
 'kanto','sevii-islands','johto','hoenn','sinnoh','unova','kalos','alola','ultra-space','galar',
 'isle-of-armor','crown-tundra','hisui','paldea','kitakami','blueberry-academy','hyperspace-lumiose',
];
const seviiLocations=new Set((
 'one-island two-island three-island four-island five-island six-island seven-island kindle-road treasure-beach mt-ember cape-brink '+
 'bond-bridge berry-forest three-isle-port three-isle-path icefall-cave resort-gorgeous water-labyrinth lost-cave five-isle-meadow '+
 'memorial-pillar rocket-warehouse water-path ruin-valley dotted-hole pattern-bush outcast-island kanto-altering-cave trainer-tower '+
 'canyon-entrance sevault-canyon tanoby-ruins tanoby-key monean-chamber liptoo-chamber weepth-chamber dilford-chamber '+
 'scufib-chamber rixy-chamber viapos-chamber navel-rock birth-island'
).split(' '));
const ultraSpaceLocations=new Set(['ultra-space','ultra-megalopolis','ultra-space-wilds']);
function regionOf(game,key){
 if(game.startsWith('the-teal-mask-'))return 'kitakami';
 if(game.startsWith('the-indigo-disk-'))return key==='area-zero-underdepths'?'paldea':'blueberry-academy';
 if(game.startsWith('the-isle-of-armor-'))return 'isle-of-armor';
 if(game.startsWith('the-crown-tundra-'))return 'crown-tundra';
 if(game==='legends-arceus')return 'hisui';
 if(game==='mega-dimension')return 'hyperspace-lumiose';
 if(seviiLocations.has(key)&&['firered','leafgreen','emerald'].includes(game))return 'sevii-islands';
 if(ultraSpaceLocations.has(key))return 'ultra-space';
 if(key==='pokemon-league'&&regionForGame(game)==='sinnoh')return 'sinnoh';
 return worldDirectory[key]?.region||regionForGame(game)||'unassigned';
}

const regional=new Map(regions.map(region=>[region,{
 region,games:new Set(),knownLocations:0,mappedLocations:0,screenshotCount:0,locatorCount:0,contextLocatorOnlyCount:0,locatorOnlyCount:0,viewOnlyCount:0,emptyCount:0,inventoryComplete:false,
}]));

const report=gameVersions.map(game=>{
 const locations=placesFor(game,{includeMaps:false});
 const known=new Set(locations);
 const assets=mapAssets.filter(asset=>mapSupportsGame(asset,game));
 const views=new Set(assets.filter(asset=>asset.kind==='view').flatMap(mapLocationKeys));
 const screenshots=new Set(assets.filter(asset=>asset.areaView).flatMap(asset=>mapLocationKeys(asset).filter(key=>isAreaScreenshot(asset,key))));
 const locatorAssets=assets.filter(asset=>asset.kind==='locator');
 const locators=new Set(locatorAssets.flatMap(mapLocationKeys));
 const exactLocators=new Set(locatorAssets.flatMap(asset=>mapLocationKeys(asset).filter(key=>!isContextLocator(asset,key))));
 const mapped=new Set(assets.filter(asset=>asset.kind!=='locator'&&asset.kind!=='view').flatMap(mapLocationKeys));
 for(const key of locations){
  const region=regionOf(game,key);
  const row=regional.get(region);
  if(!row)throw new Error('Add the documented region to the map audit: '+region+' ('+game+'/'+key+')');
  row.games.add(game);
  row.knownLocations++;
  if(screenshots.has(key))row.screenshotCount++;
  if(exactLocators.has(key))row.locatorCount++;
  else if(locators.has(key))row.contextLocatorOnlyCount++;
  if(mapped.has(key))row.mappedLocations++;
  else if(views.has(key))row.viewOnlyCount++;
  else if(locators.has(key))row.locatorOnlyCount++;
  else row.emptyCount++;
 }
 const missing=locations.filter(key=>!mapped.has(key)).sort();
 const viewOnly=missing.filter(key=>views.has(key));
 const locatorOnly=missing.filter(key=>!views.has(key)&&locators.has(key));
 const empty=missing.filter(key=>!views.has(key)&&!locators.has(key));
 const screenshotMissing=locations.filter(key=>!screenshots.has(key)).sort();
 const locatorMissing=locations.filter(key=>!exactLocators.has(key)).sort();
 const contextLocatorOnly=locatorMissing.filter(key=>locators.has(key));
 return {
  game,
  knownLocations:locations.length,
  mappedLocations:locations.length-missing.length,
  mapOnlyLocations:[...mapped].filter(key=>!known.has(key)).length,
  assets:assets.length,
  missingCount:missing.length,
  locatorOnlyCount:locatorOnly.length,
  viewOnlyCount:viewOnly.length,
  emptyCount:empty.length,
  screenshotCount:locations.length-screenshotMissing.length,
  screenshotMissingCount:screenshotMissing.length,
  locatorCount:locations.length-locatorMissing.length,
  locatorMissingCount:locatorMissing.length,
  contextLocatorOnlyCount:contextLocatorOnly.length,
  missing,
  locatorOnly,
  viewOnly,
  empty,
  screenshotMissing,
  locatorMissing,
  contextLocatorOnly,
  inventoryComplete:false,
 };
});

const byRegion=process.argv.includes('--regions');
const regionReport=[...regional.values()].map(({games,...row})=>({
 ...row,screenshotMissingCount:row.knownLocations-row.screenshotCount,locatorMissingCount:row.knownLocations-row.locatorCount,games:[...games],catalogued:games.size>0,
}));
if(process.argv.includes('--json'))console.log(JSON.stringify(byRegion?regionReport:report,null,2));
else if(byRegion)console.table(regionReport.map(({games,...row})=>({...row,releases:games.length})));
else console.table(report.map(({missing,locatorOnly,viewOnly,empty,screenshotMissing,locatorMissing,contextLocatorOnly,...summary})=>summary));
if(process.argv.includes('--strict')&&report.some(row=>row.missingCount||!row.inventoryComplete))process.exitCode=1;

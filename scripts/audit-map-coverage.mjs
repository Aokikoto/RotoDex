// Report documented game/location pairs and distinguish locators from full layouts.
import {gameVersions} from '../src/discord-locations.js';
import {placesFor} from '../src/discord-autocomplete.js';
import {mapSupportsGame} from '../src/discord-guides.js';
import {mapAssets} from '../public/map-assets.js';

const report=gameVersions.map(game=>{
 const locations=placesFor(game,{includeMaps:false});
 const known=new Set(locations);
 const assets=mapAssets.filter(asset=>mapSupportsGame(asset,game));
 const available=new Set(assets.map(asset=>asset.location));
 const mapped=new Set(assets.filter(asset=>asset.kind!=='locator').map(asset=>asset.location));
 const missing=locations.filter(key=>!mapped.has(key)).sort();
 const locatorOnly=missing.filter(key=>available.has(key));
 const empty=missing.filter(key=>!available.has(key));
 return {
  game,
  knownLocations:locations.length,
  mappedLocations:locations.length-missing.length,
  mapOnlyLocations:[...mapped].filter(key=>!known.has(key)).length,
  assets:assets.length,
  missingCount:missing.length,
  locatorOnlyCount:locatorOnly.length,
  emptyCount:empty.length,
  missing,
  locatorOnly,
  empty,
  inventoryComplete:false,
 };
});

if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else console.table(report.map(({missing,locatorOnly,empty,...summary})=>summary));
if(process.argv.includes('--strict')&&report.some(row=>row.missingCount||!row.inventoryComplete))process.exitCode=1;

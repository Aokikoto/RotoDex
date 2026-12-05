// Report currently documented game/location pairs without pretending the location inventory is complete.
import {gameVersions} from '../src/discord-locations.js';
import {placesFor} from '../src/discord-autocomplete.js';
import {mapSupportsGame} from '../src/discord-guides.js';
import {mapAssets} from '../public/map-assets.js';
const report=gameVersions.map(game=>{
 const locations=placesFor(game);
 const assets=mapAssets.filter(a=>mapSupportsGame(a,game));
 const mapped=new Set(assets.map(a=>a.location));
 const missing=locations.filter(key=>!mapped.has(key)).sort();
 return {game,knownLocations:locations.length,mappedLocations:mapped.size,assets:assets.length,missingCount:missing.length,missing,inventoryComplete:false};
});
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else console.table(report.map(({missing,...r})=>r));
if(process.argv.includes('--strict')&&report.some(r=>r.missingCount||!r.inventoryComplete))process.exitCode=1;

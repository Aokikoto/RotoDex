import {locationMapAssets} from './location-map-assets.js';
import {gameBoyMapAssets} from './game-boy-map-assets.js';
import {regionalMapAssets} from './regional-map-assets.js';
import {unovaMapAssets} from './unova-map-assets.js';
import {hgssMapAssets} from './hgss-map-assets.js';
import {classicMapAssets} from './classic-map-assets.js';
import {sinnohMapAssets} from './sinnoh-map-assets.js';
import {expandedMapAssets} from './expanded-map-assets.js';
import {reviewedMapAssets} from './reviewed-map-assets.js';
import {serebiiMapAssets} from './serebii-map-assets.js';
import {gymVenueForFile} from './battle-venue-index.js';
import {orderMapGallery,sinnohLeagueAsset} from './map-gallery.js';
// Individually selected game illustrations for contextual, noncommercial reference.
// The source archive labels these fair-use game screenshots, not freely licensed images.
// RotoDex's proposed fair-use basis is separate from the archive's own claim.
const source='https://archives.bulbagarden.net/wiki/File:';
const asset=(id,file,path,title,game,note,contributor,location='mauville-city',version=game==='Emerald'?'rse':'oras')=>({id,location,version,file,src:'https://archives.bulbagarden.net/media/upload/'+path+'/'+file,source:source+file,title,game,note,contributor,rights:'Pokémon / respective rights holders',basis:'Contextual game-guide illustration; fair-use assessment, not a license'});
export const mapAssets=[
 asset('mauville-emerald','Mauville_City_E.png','4/4d','Mauville City — town map','Emerald','Use to locate the Gym, Pokémon Center, Game Corner and Poké Mart.', 'Pokeant'),
 asset('mauville-gym-emerald','Mauville_Gym_E.png','b/be','Mauville Gym — interior','Emerald','Shows the electric barrier puzzle and Gym layout.', 'Eridanus'),
 asset('mauville-oras-inside','Mauville_City_1F_inside_ORAS.png','3/3b','Mauville City — ground floor interior','Omega Ruby / Alpha Sapphire','Source map retains its original German labels and numbered markers. The marker legend has not been integrated.', 'SnorlaxMonster'),
 asset('goldenrod-hgss','Goldenrod_City_HGSS.png','6/65','Goldenrod City — city layout','HeartGold / SoulSilver','City layout for navigating the town.','Gabo 2oo','goldenrod-city','hgss'),
 asset('route110-e','Hoenn_Route_110_E.png','4/42','Hoenn Route 110 — route layout','Emerald','Route layout between Slateport and Mauville.','Pokeant','hoenn-route-110','rse'),
 asset('pallet-frlg','Pallet_Town_FRLG.png','7/77','Pallet Town — town layout','FireRed / LeafGreen','Town layout showing the houses and laboratory.','Amiosi','pallet-town','frlg')
 ,...expandedMapAssets,...classicMapAssets,...sinnohMapAssets,...hgssMapAssets,...unovaMapAssets,...regionalMapAssets,...gameBoyMapAssets,...reviewedMapAssets,...serebiiMapAssets,...locationMapAssets
].map(asset=>{
 const gym=gymVenueForFile(asset.file);
 if(!gym||gym===asset.location)return asset;
 const alternateLocations=[...new Set([...(asset.alternateLocations??[]),asset.location])];
 return {...asset,location:gym,alternateLocations:alternateLocations.filter(key=>key!==gym)};
});
export const mapGameIds=a=>a.versions||a.game.split(' / ').map(g=>g.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
const locationAliases={
 'kanto-victory-road-1':'kanto-victory-road-2',
 'kanto-sea-route-21':'kanto-route-21',
 'sinnoh-pokemon-league':'pokemon-league',
 'sinnoh-victory-road':'victory-road',
 'magma-hideout':'team-magma-hideout',
};
const mapParentAreas={
 'lavaridge-gym':'lavaridge-town',
 'cortondo-gym':'cortondo','alfornada-gym':'alfornada','artazon-gym':'artazon','levincia-gym':'levincia',
 'cascarrafa-gym':'cascarrafa','medali-gym':'medali','montenevera-gym':'montenevera','glaseado-gym':'glaseado-mountain',
 'naranja-academy':'mesagoza','uva-academy':'mesagoza','kitakami-hall':'mossui-town',
 'blueberry-cafeteria':'blueberry-academy','league-club-room':'blueberry-academy',
};
// These locators mark a broader area for a facility or nearby landmark.
const nearbyLocatorAreas={
 'Paldea_Great_Crater_of_Paldea_Map.png':['zero-gate','zero-lab'],
 'Kitakami_Mossui_Town_Map.png':['kitakami-hall','loyalty-plaza'],
 'Kitakami_Oni_Mountain_Map.png':['dreaded-den'],
 'Unova_Coastal_Biome_Map.png':['coastal-plaza'],
 'Unova_Canyon_Biome_Map.png':['canyon-plaza'],
 'Unova_Polar_Biome_Map.png':['polar-plaza'],
};
const paldeaGymsByArea=Object.fromEntries(Object.entries(mapParentAreas)
 .filter(([location])=>location.endsWith('-gym')).map(([gym,area])=>[area,gym]));
function locatorNearbyLocations(asset) {
 if(asset.contextOnly)return [];
 const places=nearbyLocatorAreas[asset.file]??[];
 const gym=asset.version==='sv'&&paldeaGymsByArea[asset.location];
 return gym?[...places,gym]:places;
}
export function isContextLocator(asset,location) {
 return asset.kind==='locator'&&(asset.contextOnly||locatorNearbyLocations(asset).includes(location));
}
export function mapLocationKeys(asset){
 const {location,file}=asset;
 const keys=new Set([location,...(asset.alternateLocations??[])]);
 if(locationAliases[location])keys.add(locationAliases[location]);
 if(mapParentAreas[location])keys.add(mapParentAreas[location]);
 if(location==='pokemon-league'&&sinnohLeagueAsset(asset))keys.add('sinnoh-pokemon-league');
 if(location.startsWith('sinnoh-sea-route-'))keys.add(location.replace('sea-route','route'));
 if(/^paldea-(?:north|south|east|west)-province-area-/.test(location))keys.add(location.slice(7));
 if(location==='lake-valor'&&file?.startsWith('Lake_Valor_Cavern_'))keys.add('valor-cavern');
 if(location==='mossdeep-city'&&file?.startsWith('Mossdeep_City_Space_Center_'))keys.add('mossdeep-space-center');
 if(location==='mount-hokulani'&&file?.startsWith('Hokulani_Observatory_'))keys.add('hokulani-observatory');
 if(location==='silph-co')keys.add('saffron-city');
 if(asset.kind==='locator')for(const nearby of locatorNearbyLocations(asset))keys.add(nearby);
 return [...keys];
}
export function mapsFor(location,version=null){
 return orderMapGallery(mapAssets.filter(a=>mapLocationKeys(a).includes(location)&&(!version||a.version===version||mapGameIds(a).includes(version))),location);
}

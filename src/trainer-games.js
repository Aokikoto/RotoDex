import {stadiumGameFor,stadiumGames} from './game-covers.js';
import {gameVersions} from './game-versions.js';
import {mapBundleFor,mapGameBundles,mapGameSelection,releaseName} from './map-game-bundles.js';

const stadiumBundles=Object.entries(stadiumGames).map(([key,{name}])=>({
 id:'bundle-'+key,key,name,editions:[key],versions:[key],
}));

export const trainerGameVersions=[...gameVersions,...Object.keys(stadiumGames)];
export const trainerGameBundles=[...mapGameBundles,...stadiumBundles];
export const trainerBundleFor=id=>mapBundleFor(id)??stadiumBundles.find(bundle=>bundle.id===id);
export const trainerReleaseName=game=>stadiumGames[game]?.name??releaseName(game);
export function trainerGameSelection(value){
 const stadium=stadiumGameFor(value);
 return trainerBundleFor(value)?.id??stadiumBundles.find(bundle=>bundle.name===stadium?.name)?.key??mapGameSelection(value);
}

import {expandedPlaceInventory} from './expanded-place-inventory.js';
// Verified geographic additions independent of wild encounters.
 // Sources: https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pokémon_Black_and_White
 // https://www.serebii.net/pokearth/unova/index.shtml
const towns='nuvema-town accumula-town striaton-city nacrene-city castelia-city nimbasa-city driftveil-city mistralton-city icirrus-city opelucid-city lacunosa-town undella-town anville-town'.split(' ');
const shared=[...towns,...Array.from({length:18},(_,i)=>'unova-route-'+(i+1)),...'unova-pokemon-league royal-unova gear-station battle-subway musical-theater unity-tower skyarrow-bridge tubeline-bridge entr alink'.replace('entr alink','entralink').split(' '),'abyssal-ruins'];
export const verifiedPlaces={...expandedPlaceInventory,black:[...shared,'black-city'],white:[...shared,'white-forest']};
// These named Kanto locations are shared by the original Japanese and international releases.
// https://bulbapedia.bulbagarden.net/wiki/Silph_Co.#Layout
const originalKanto=['pallet-town','viridian-city','pewter-city','cerulean-city','lavender-town','vermilion-city','celadon-city','fuchsia-city','saffron-city','cinnabar-island','indigo-plateau','mt-moon','rock-tunnel','viridian-forest','digletts-cave','seafoam-islands','cerulean-cave','pokemon-tower','pokemon-mansion','kanto-safari-zone','kanto-power-plant','ss-anne','silph-co',...Array.from({length:25},(_,i)=>'kanto-'+([19,20,21].includes(i+1)?'sea-':'')+'route-'+(i+1))];
for(const game of ['red','blue','yellow','red-japan','green-japan','blue-japan'])verifiedPlaces[game]=originalKanto;
export const extraPlaces=game=>verifiedPlaces[game]||[];
export const excludedPlace=(game,key)=>['black','white'].includes(game)&&(key==='team-flare-secret-hq'||(game==='black'&&key==='white-forest')||(game==='white'&&key==='black-city'));
export const placeCategory=key=>/(?:^|-)route-\d+(?:-|$)/.test(key)?'routes':/-(city|town)$/.test(key)?'towns':'landmarks';

// Verified geographic additions independent of wild encounters.
 // Sources: https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pokémon_Black_and_White
 // https://www.serebii.net/pokearth/unova/index.shtml
const towns='nuvema-town accumula-town striaton-city nacrene-city castelia-city nimbasa-city driftveil-city mistralton-city icirrus-city opelucid-city lacunosa-town undella-town anville-town'.split(' ');
const shared=[...towns,...Array.from({length:18},(_,i)=>'unova-route-'+(i+1)),...'unova-pokemon-league royal-unova gear-station battle-subway musical-theater unity-tower skyarrow-bridge tubeline-bridge entr alink'.replace('entr alink','entralink').split(' '),'abyssal-ruins'];
export const verifiedPlaces={black:[...shared,'black-city'],white:[...shared,'white-forest']};
export const extraPlaces=game=>verifiedPlaces[game]||[];
export const excludedPlace=(game,key)=>['black','white'].includes(game)&&(key==='team-flare-secret-hq'||(game==='black'&&key==='white-forest')||(game==='white'&&key==='black-city'));
export const placeCategory=key=>/(?:^|-)route-\d+(?:-|$)/.test(key)?'routes':/-(city|town)$/.test(key)?'towns':'landmarks';

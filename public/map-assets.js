// Individually selected game illustrations for contextual, noncommercial reference.
// The source archive labels these fair-use game screenshots, not freely licensed images.
// RotoDex's proposed fair-use basis is separate from the archive's own claim.
const source='https://archives.bulbagarden.net/wiki/File:';
const asset=(id,file,path,title,game,note,contributor)=>({id,file,src:'https://archives.bulbagarden.net/media/upload/'+path+'/'+file,source:source+file,title,game,note,contributor,rights:'Pokémon / respective rights holders',basis:'Contextual game-guide illustration; fair-use assessment, not a license'});
export const mapAssets=[
 asset('mauville-emerald','Mauville_City_E.png','4/4d','Mauville City — town map','Emerald','Use to locate the Gym, Pokémon Center, Game Corner and Poké Mart.', 'Pokeant'),
 asset('mauville-gym-emerald','Mauville_Gym_E.png','b/be','Mauville Gym — interior','Emerald','Shows the electric barrier puzzle and Gym layout.', 'Eridanus'),
 asset('mauville-oras-inside','Mauville_City_1F_inside_ORAS.png','3/3b','Mauville City — ground floor interior','Omega Ruby / Alpha Sapphire','Source map retains its original German labels and numbered markers. The marker legend has not been integrated.', 'SnorlaxMonster')
];
export function mapsFor(location,version){return location==='mauville-city'?mapAssets.filter(a=>version==='rse'?a.game==='Emerald':version==='oras'?a.game==='Omega Ruby / Alpha Sapphire':false):[];}

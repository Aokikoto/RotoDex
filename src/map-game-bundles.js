import {encounterGame,gameName} from './game-versions.js';

export const mapOptionTitle=asset=>asset.title.replace(/ with Expansion Pass$/i,' — expanded region');

export const mapExpansions = {
 'the-isle-of-armor-sword':['sword','The Isle of Armor'],
 'the-isle-of-armor-shield':['shield','The Isle of Armor'],
 'the-crown-tundra-sword':['sword','The Crown Tundra'],
 'the-crown-tundra-shield':['shield','The Crown Tundra'],
 'the-teal-mask-scarlet':['scarlet','The Teal Mask'],
 'the-teal-mask-violet':['violet','The Teal Mask'],
 'the-indigo-disk-scarlet':['scarlet','The Indigo Disk'],
 'the-indigo-disk-violet':['violet','The Indigo Disk'],
 'mega-dimension':['legends-za','Mega Dimension'],
};

export const mapGameBundles = [
 ['rby','Red/Blue/Yellow','red blue yellow'],
 ['rbg-jp','Red/Blue/Green (JP)','red-japan blue-japan green-japan'],
 ['gsc','Gold/Silver/Crystal','gold silver crystal'],
 ['rs','Ruby/Sapphire','ruby sapphire'],
 ['emerald','Emerald','emerald'],
 ['frlg','FireRed/LeafGreen','firered leafgreen'],
 ['dp','Diamond/Pearl','diamond pearl'],
 ['platinum','Platinum','platinum'],
 ['hgss','HeartGold/SoulSilver','heartgold soulsilver'],
 ['bw','Black/White','black white'],
 ['b2w2','Black 2/White 2','black-2 white-2'],
 ['xy','X/Y','x y'],
 ['oras','Omega Ruby/Alpha Sapphire','omega-ruby alpha-sapphire'],
 ['sm','Sun/Moon','sun moon'],
 ['usum','Ultra Sun/Ultra Moon','ultra-sun ultra-moon'],
 ['lgpe','Let’s Go Pikachu/Let’s Go Eevee','lets-go-pikachu lets-go-eevee'],
 ['swsh','Sword/Shield','sword shield'],
 ['bdsp','Brilliant Diamond/Shining Pearl','brilliant-diamond shining-pearl'],
 ['pla','Legends Arceus','legends-arceus'],
 ['sv','Scarlet/Violet','scarlet violet'],
 ['za','Legends: Z-A','legends-za'],
].map(([key,label,games])=>{
 const editions=games.split(' ');
 const expansions=Object.entries(mapExpansions).filter(([, [base]])=>editions.includes(base)).map(([version])=>version);
 return {id:'bundle-'+key,key,name:'Pokémon '+label,editions,versions:[...editions,...expansions]};
});

const bundlesById=new Map(mapGameBundles.map(bundle=>[bundle.id,bundle]));
export const mapBundleFor=id=>bundlesById.get(id);
export function mapBundlesForVersions(versions){
 const recorded=new Set(versions);
 return mapGameBundles.filter(bundle=>bundle.versions.some(version=>recorded.has(version)));
}
export const mapGameSelection=value=>mapBundleFor(value)?.id??encounterGame(value);
export const mapEditionName=version=>gameName(mapExpansions[version]?.[0]??version).replace(/ \(Japan\)$/,'');
export const selectionVersions=game=>mapBundleFor(game)?.versions??(game?[game]:[]);
export const releaseName=version=>mapExpansions[version]&&version!=='mega-dimension'
 ?gameName(mapExpansions[version][0])+' · '+mapExpansions[version][1]:gameName(version);
export const selectionName=game=>mapBundleFor(game)?.name??releaseName(game);

// Location availability is documented independently of which layouts are in the archive.
const exclusiveLocations={
 // https://bulbapedia.bulbagarden.net/wiki/Team_Aqua_Hideout
 'team-aqua-hideout':['sapphire','emerald','alpha-sapphire'],
 // https://bulbapedia.bulbagarden.net/wiki/Team_Magma_Hideout
 'team-magma-hideout':['ruby','omega-ruby'],
 // https://bulbapedia.bulbagarden.net/wiki/Black_City
 'black-city':['black'],
 // https://bulbapedia.bulbagarden.net/wiki/White_Forest
 'white-forest':['white'],
};

export function mapLocationEditionLabel(location,game){
 const bundle=mapBundleFor(game),available=exclusiveLocations[location];
 if(!bundle||!Array.isArray(available))return '';
 const editions=bundle.editions.filter(edition=>available.includes(edition));
 return editions.length>0&&editions.length<bundle.editions.length?editions.map(mapEditionName).join(' / '):'';
}

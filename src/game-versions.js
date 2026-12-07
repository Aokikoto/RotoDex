import {pretty,LookupError} from './pokeapi.js';

// Core game version identifiers from the PokéAPI versions catalog; DLC and Japanese releases included.
const ids='red blue yellow gold silver crystal ruby sapphire emerald firered leafgreen diamond pearl platinum heartgold soulsilver black white black-2 white-2 x y omega-ruby alpha-sapphire sun moon ultra-sun ultra-moon lets-go-pikachu lets-go-eevee sword shield the-isle-of-armor-sword the-isle-of-armor-shield the-crown-tundra-sword the-crown-tundra-shield brilliant-diamond shining-pearl legends-arceus scarlet violet the-teal-mask-scarlet the-teal-mask-violet the-indigo-disk-scarlet the-indigo-disk-violet red-japan green-japan blue-japan legends-za mega-dimension'.split(' ');
export const gameVersions=Object.freeze([...ids]);
export const versionGroupVersions={
 'red-green-japan':['red-japan','green-japan'],'blue-japan':['blue-japan'],
 'red-blue':['red','blue'],yellow:['yellow'],'gold-silver':['gold','silver'],crystal:['crystal'],'ruby-sapphire':['ruby','sapphire'],emerald:['emerald'],'firered-leafgreen':['firered','leafgreen'],'diamond-pearl':['diamond','pearl'],platinum:['platinum'],'heartgold-soulsilver':['heartgold','soulsilver'],'black-white':['black','white'],'black-2-white-2':['black-2','white-2'],'x-y':['x','y'],'omega-ruby-alpha-sapphire':['omega-ruby','alpha-sapphire'],'sun-moon':['sun','moon'],'ultra-sun-ultra-moon':['ultra-sun','ultra-moon'],'lets-go-pikachu-lets-go-eevee':['lets-go-pikachu','lets-go-eevee'],'sword-shield':['sword','shield'],'the-isle-of-armor':['the-isle-of-armor-sword','the-isle-of-armor-shield'],'the-crown-tundra':['the-crown-tundra-sword','the-crown-tundra-shield'],'brilliant-diamond-shining-pearl':['brilliant-diamond','shining-pearl'],'legends-arceus':['legends-arceus'],'scarlet-violet':['scarlet','violet'],'the-teal-mask':['the-teal-mask-scarlet','the-teal-mask-violet'],'the-indigo-disk':['the-indigo-disk-scarlet','the-indigo-disk-violet'],'red-green':['red-japan','green-japan'],'blue':['blue-japan'],'legends-za':['legends-za'],'mega-dimension':['mega-dimension'],
};
const names={'red-japan':'Red (Japan)','green-japan':'Green (Japan)','blue-japan':'Blue (Japan)',firered:'FireRed',leafgreen:'LeafGreen',heartgold:'HeartGold',soulsilver:'SoulSilver','lets-go-pikachu':"Let's Go, Pikachu!",'lets-go-eevee':"Let's Go, Eevee!",'legends-arceus':'Legends: Arceus','legends-za':'Legends: Z-A','mega-dimension':'Mega Dimension (Legends: Z-A)'};
export const gameName=id=>names[id]||pretty(id);
const searchKey=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]/g,'');
export function gameChoices(query=''){
 const q=searchKey(query),all=[{name:'All games',value:'all'},...ids.slice().reverse().map(value=>({name:gameName(value),value}))];
 return all.filter(c=>searchKey(c.name).includes(q)||searchKey(c.value).includes(q)).sort((a,b)=>Number(searchKey(b.name).startsWith(q))-Number(searchKey(a.name).startsWith(q))).slice(0,25);
}
export function encounterGame(value){
 if(!value)return null;
 const key=searchKey(value);
 if(key==='all'||key==='allgames')return null;
 const match=ids.find(id=>searchKey(id)===key||searchKey(gameName(id))===key);
 if(!match)throw new LookupError('Unknown game. Choose a version from the game suggestions.',400);
 return match;
}

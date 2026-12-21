import {gameName} from './game-versions.js';
import {mapExpansions,mapGameBundles} from './map-game-bundles.js';
import {regionReleases} from './region-releases.js';
import {normalizedGameTitle as normalized,withoutGameSeries as withoutSeries} from '../voice-player/selection.mjs';

const archive = 'https://archives.bulbagarden.net/media/upload/';
const bulbapedia = 'https://bulbapedia.bulbagarden.net/wiki/';
const radioAssets = 'https://rotodex.aokikoto.workers.dev/radio/';
const animeCover = archive + '7/73/Pocket_Monsters_Original_Soundtrack_Best_cover.jpg';
const mastersCover = 'https://jetta.vgmtreasurechest.com/soundtracks/pok-mon-masters-ex-jukebox-soundtrack-android-ios-mobile-gamerip-2019/Cover11.png';
// Soundtrack covers from Bulbapedia and artwork selected for RotoDex Radio.
const soundtrackCovers = Object.fromEntries([
  ['pokopia',radioAssets+'pokopia-cover.jpg'],
  ['red blue red-japan green-japan blue-japan','8/85/Pok%C3%A9mon_Red_and_Green_Super_Music_Collection.png'],
  ['gold silver',radioAssets+'gold-silver-crystal-cover.jpg'],
  ['ruby sapphire','a/a4/Pok%C3%A9mon_Ruby_Pok%C3%A9mon_Sapphire_Super_Music_Collection.jpg'],
  ['firered leafgreen','c/c7/Pok%C3%A9mon_FireRed_Pok%C3%A9mon_LeafGreen_Super_Music_Collection.png'],
  ['diamond pearl','d/d4/Pok%C3%A9mon_Diamond_Pok%C3%A9mon_Pearl_Super_Music_Collection.png'],
  ['brilliant-diamond shining-pearl','https://i1.sndcdn.com/artworks-PgNixONSSXrat9Rk-r4xmAw-t500x500.jpg'],
  ['heartgold soulsilver','7/70/Pok%C3%A9mon_HeartGold_Pok%C3%A9mon_SoulSilver_Super_Music_Collection.jpg'],
  ['black white','e/e5/Pok%C3%A9mon_Black_Pok%C3%A9mon_White_Super_Music_Collection.png'],
  ['black-2 white-2','0/02/Pok%C3%A9mon_Black_2_Pok%C3%A9mon_White_2_Super_Music_Collection.png'],
  ['x y','5/5a/Pok%C3%A9mon_XY_Super_Music_Collection.png'],
  ['omega-ruby alpha-sapphire','8/82/Pok%C3%A9mon_Omega_Ruby_Pok%C3%A9mon_Alpha_Sapphire_Super_Music_Collection.png'],
  ['sun moon','7/70/Pok%C3%A9mon_SM_Super_Music_Collection.png'],
  ['ultra-sun ultra-moon',radioAssets+'ultra-sun-ultra-moon-cover.jpg'],
  ['lets-go-pikachu lets-go-eevee','2/29/LGPE_Super_Music_Collection.png'],
  ['sword shield','4/44/Pok%C3%A9mon_SWSH_Super_Music_Collection_Front.png'],
  ['legends-arceus','a/a7/Pok%C3%A9mon_LA_Super_Music_Collection_Front.png'],
  ['scarlet violet','5/51/Pok%C3%A9mon_SV_Super_Music_Collection_Front.png'],
  ['legends-za','6/61/Pok%C3%A9mon_Legends_Z-A_%2B_Mega_Dimension_Super_Music_Collection.jpg'],
].flatMap(([editions,file]) => editions.split(' ').map(edition => [edition,new URL(file,archive).href])));

export const stadiumGames = {
  stadium:{
    name:'Pokémon Stadium',
    source:bulbapedia + 'Pok%C3%A9mon_Stadium_(English)',
    cover:archive + 'e/e8/Stadium_EN_boxart.jpg',
    northAmerica:'March 6, 2000',
  },
  'stadium-2':{
    name:'Pokémon Stadium 2',
    source:bulbapedia + 'Pok%C3%A9mon_Stadium_2',
    cover:archive + 'a/ac/Stadium_2_EN_boxart.jpg',
    northAmerica:'March 26, 2001',
  },
};

export function stadiumGameFor(value) {
  if (typeof value !== 'string') return;
  const query = withoutSeries(normalized(value)).replace(/ (?:n64|nintendo 64)$/,'');
  const key = query.replace(/ /g,'-');
  if (Object.hasOwn(stadiumGames,key)) return stadiumGames[key];
}

export function gameCover(edition) {
  return regionReleases[edition]?.cover ?? stadiumGames[edition]?.cover ?? regionReleases[mapExpansions[edition]?.[0]]?.cover;
}

const names = [
  ...Object.keys(regionReleases).map(edition => [normalized(gameName(edition)),edition]),
  ...mapGameBundles.map(bundle => [bundle.key,bundle.editions[0]]),
  ...Object.keys(stadiumGames).map(edition => [normalized(edition),edition]),
  ...Object.entries({
    'black and white 2':'black-2','black white 2':'black-2','black2':'black-2','white2':'white-2',
    'fire red':'firered','leaf green':'leafgreen','heart gold':'heartgold','soul silver':'soulsilver',
    'stadium ii':'stadium-2','legends za':'legends-za','lets go':'lets-go-pikachu',pokopia:'pokopia',
    'the isle of armor':'sword','the crown tundra':'sword','the teal mask':'scarlet','the indigo disk':'scarlet',
  }),
].sort((a,b) => b[0].length-a[0].length);

const soundtrackLaunches = {
  stadium:'1999-04-30',
  'stadium-2':'2000-12-14',
  'masters-ex':'2019-08-29',
  pokopia:'2026-03-05',
};
export const soundtrackReleaseDates = [['masters ex','masters-ex'],...names].flatMap(([title,edition]) => {
  const release = edition === 'red' ? 'red-japan' : edition;
  const date = soundtrackLaunches[release] ?? regionReleases[release]?.launch.map(([,day]) => day.slice(0,10)).sort()[0];
  return date ? [[title,date]] : [];
});

export function soundtrackGameCover(folder) {
  if (typeof folder !== 'string' || !folder) return;
  const name = normalized(folder);
  if (/\banime\b|\boriginal soundtrack best\b/.test(name)) return animeCover;
  const title = withoutSeries(name);
  if (/^masters ex(?: |$)/.test(title)) return mastersCover;
  const edition = names.find(([game]) => title === game || title.startsWith(game+' '))?.[1];
  if (edition) return soundtrackCovers[edition] ?? soundtrackCovers[mapExpansions[edition]?.[0]] ?? gameCover(edition);
}

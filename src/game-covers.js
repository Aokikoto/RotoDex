import {gameName} from './game-versions.js';
import {mapExpansions,mapGameBundles} from './map-game-bundles.js';
import {regionReleases} from './region-releases.js';
import {normalizedGameTitle as normalized,withoutGameSeries as withoutSeries} from '../voice-player/selection.mjs';
import radioTrackCovers from './radio-track-covers.json' with {type:'json'};

const archive = 'https://archives.bulbagarden.net/media/upload/';
const bulbapedia = 'https://bulbapedia.bulbagarden.net/wiki/';
const radioAssets = 'https://rotodex.aokikoto.workers.dev/radio/';
// Track IDs match the voice player's library, including tracks with identical titles.
const trackCovers = new Map(Object.entries(radioTrackCovers).flatMap(([file,tracks]) => tracks.map(track => [track,radioAssets+'covers/'+file])));
// Serve the station artwork from RotoDex so browsers can load it directly.
const soundtrackCovers = Object.fromEntries([
  ['pokopia','pokopia-cover.jpg'],
  ['masters-ex','covers/masters-ex.webp'],
  ['anime','covers/anime.webp'],
  ['red blue red-japan green-japan blue-japan','covers/red-green-blue-yellow.webp'],
  ['gold silver','gold-silver-crystal-cover.jpg'],
  ['stadium','covers/stadium.webp'],
  ['stadium-2','covers/stadium-2.webp'],
  ['ruby sapphire','covers/ruby-sapphire.webp'],
  ['firered leafgreen','covers/firered-leafgreen.webp'],
  ['diamond pearl','covers/diamond-pearl-platinum.webp'],
  ['brilliant-diamond shining-pearl','covers/brilliant-diamond-shining-pearl.webp'],
  ['heartgold soulsilver','covers/heartgold-soulsilver.webp'],
  ['black white','covers/black-white.webp'],
  ['black-2 white-2','covers/black-2-white-2.webp'],
  ['x y','covers/x-y.webp'],
  ['omega-ruby alpha-sapphire','covers/omega-ruby-alpha-sapphire.webp'],
  ['sun moon','covers/sun-moon.webp'],
  ['ultra-sun ultra-moon','ultra-sun-ultra-moon-cover.jpg'],
  ['lets-go-pikachu lets-go-eevee','covers/lets-go.webp'],
  ['sword shield','covers/sword-shield.webp'],
  ['legends-arceus','covers/legends-arceus.webp'],
  ['scarlet violet','covers/scarlet-violet.webp'],
  ['legends-za','covers/legends-za.webp'],
].flatMap(([editions,file]) => editions.split(' ').map(edition => [edition,radioAssets+file])));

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
const coverBadges = {pokopia:'pokopia-cover','masters-ex':'masters-ex-cover',anime:'anime-cover'};
export const soundtrackReleaseDates = [['masters ex','masters-ex'],...names].flatMap(([title,edition]) => {
  const release = edition === 'red' ? 'red-japan' : edition;
  const date = soundtrackLaunches[release] ?? regionReleases[release]?.launch.map(([,day]) => day.slice(0,10)).sort()[0];
  return date ? [[title,date]] : [];
});

function soundtrackEdition(folder) {
  if (typeof folder !== 'string' || !folder) return;
  const name = normalized(folder);
  if (/\banime\b|\boriginal soundtrack best\b/.test(name)) return 'anime';
  const title = withoutSeries(name);
  if (/^masters ex(?: |$)/.test(title)) return 'masters-ex';
  return names.find(([game]) => title === game || title.startsWith(game+' '))?.[1];
}

export function soundtrackGameBadge(album) {
  const edition = soundtrackEdition(album);
  return coverBadges[edition] ?? mapGameBundles.find(bundle => bundle.editions.length > 1 && bundle.editions.includes(edition))?.id ?? edition;
}

export function soundtrackGameCover(folder,track) {
  const trackCover = trackCovers.get(track);
  if (trackCover) return trackCover;
  const edition = soundtrackEdition(folder);
  if (edition) return soundtrackCovers[edition] ?? soundtrackCovers[mapExpansions[edition]?.[0]] ?? gameCover(edition);
}

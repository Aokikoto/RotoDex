import {createHash,randomInt} from 'node:crypto';
import {readdir} from 'node:fs/promises';
import {basename,extname,join,relative} from 'node:path';

const audio = /\.(mp3|flac|ogg|opus|wav|m4a)$/i;
const key = (prefix,name) => prefix + '-' + createHash('sha256').update(name).digest('hex').slice(0,32);
const searchable = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
const matches = (entry,value) => entry.id === value || searchable(entry.name) === searchable(value);
const displayName = text => text.replace(/[\x00-\x1f\x7f]/g,' ').trim();
const albumOrder = new Intl.Collator(undefined,{numeric:true});
const gameKey = text => searchable(text).replace(/[^\p{L}\p{N}]+/gu,'');
const folderKey = name => gameKey(name.replace(/(?:\s*\([^()]*\))+$/u,''));
const gameLabels = entry => [entry.name,...(entry.aliases ?? [])];
const matchesGame = (entry,value) => entry.id === value ||
  gameLabels(entry).some(label => gameKey(label) === gameKey(value));

const soundtrackTitles = new Map([
  ['Pokémon Red, Green, Blue & Yellow','Pokémon Red, Green, Blue & Yellow'],
  ['Pokémon Gold, Silver & Crystal','Pokémon Gold, Silver & Crystal'],
  ['Pokémon Ruby & Sapphire Music Super Complete','Pokémon Ruby & Sapphire'],
  ['Pokémon FireRed & Pokémon LeafGreen - Super Music Collection','Pokémon FireRed & LeafGreen'],
  ['PokémonPlatinum3DOST','Pokémon Diamond, Pearl & Platinum'],
  ['Pokémon HeartGold & Pokémon SoulSilver - Super Music Collection','Pokémon HeartGold & SoulSilver'],
  ['Pokémon Black・White Super Music Collection','Pokémon Black & White'],
  ['Pokémon Black 2 & White 2 - Super Music Collection','Pokémon Black 2 & White 2'],
  ['Pokémon X & Pokémon Y - Super Music Collection','Pokémon X & Y'],
  ['Pokémon Omega Ruby & Alpha Sapphire Super Music Complete','Pokémon Omega Ruby & Alpha Sapphire'],
  ['Pokémon Sun & Moon Super Music Complete','Pokémon Sun & Moon'],
  ['Pokémon Ultra Sun and Pokémon Ultra Moon Sound Selection','Pokémon Ultra Sun & Ultra Moon'],
  ["Pokémon - Let's Go, Pikachu!・Let's Go, Eevee! Super Music Complete","Pokémon: Let's Go, Pikachu! & Let's Go, Eevee!"],
  ['Pokémon Sword & Shield - Definitive Soundtrack','Pokémon Sword & Shield'],
  ['Pokémon Brilliant Diamond & Shining Pearl','Pokémon Brilliant Diamond & Shining Pearl'],
  ['Pokémon LEGENDS Arceus Super Music Collection','Pokémon Legends: Arceus'],
  ['Pokémon Scarlet・Violet + The Hidden Treasure of Area Zero Super Music Collection','Pokémon Scarlet & Violet'],
  ['Pokémon Masters EX Jukebox+ Soundtrack','Pokémon Masters EX'],
  ['Pokémon Sound Anime Collection','Pokémon Anime Sound Collection'],
  ['Pokémon Pokopia','Pokémon Pokopia'],
  ['Pokémon Stadium','Pokémon Stadium'],
  ['Pokémon Stadium 2','Pokémon Stadium 2'],
].map(([folder,title]) => [gameKey(folder),title]));

const legendsTitle = 'Pokémon Legends: Z-A';
const legendsMain = gameKey(legendsTitle);
const legendsDlc = gameKey('Pokémon Legends Z-A Mega Dimension DLC');

function trackName(file) {
  const stem = displayName(basename(file,extname(file)));
  return stem.replace(/^\d+(?:[.-]\d+)*\s*[._-](?:\s+|(?=\p{L}))/u,'') || stem || 'Untitled track';
}

function catalogTrack(directory,file) {
  return {id:key('ost',relative(directory,file)),name:trackName(file),file};
}

async function entries(directory) {
  try {
    return await readdir(directory,{withFileTypes:true});
  } catch (error) {
    if (['ENOENT','EACCES','EPERM'].includes(error.code)) return [];
    throw error;
  }
}

async function audioFiles(directory) {
  const files = [];
  const sorted = (await entries(directory)).sort((a,b) => albumOrder.compare(a.name,b.name));
  for (const entry of sorted) {
    if (entry.name.startsWith('.')) continue;
    const path = join(directory,entry.name);
    if (entry.isDirectory()) files.push(...await audioFiles(path));
    else if (entry.isFile() && audio.test(entry.name)) files.push(path);
  }
  return files;
}

export async function soundtrackLibrary(directory) {
  const library = [];
  const files = [];
  const legendsMainSoundtracks = [];
  const legendsDlcSoundtracks = [];
  const sorted = (await entries(directory)).sort((a,b) => albumOrder.compare(a.name,b.name));
  for (const entry of sorted) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isFile() && audio.test(entry.name)) files.push(catalogTrack(directory,join(directory,entry.name)));
    if (!entry.isDirectory()) continue;
    const folder = displayName(entry.name);
    if (!folder) continue;
    const game = folderKey(folder);
    const gameDirectory = join(directory,entry.name);
    const tracks = (await audioFiles(gameDirectory)).map(file => catalogTrack(directory,file));
    if (!tracks.length) continue;
    const edition = {id:key('game',entry.name),name:soundtrackTitles.get(game) ?? folder,aliases:[folder],tracks};
    if (game === legendsMain) legendsMainSoundtracks.push(edition);
    else if (game === legendsDlc) {
      for (const track of tracks) track.section = 'Mega Dimension';
      legendsDlcSoundtracks.push(edition);
    } else library.push(edition);
  }
  const legends = [...legendsMainSoundtracks,...legendsDlcSoundtracks];
  if (legends.length) library.push({
    id:legends[0].id,name:legendsTitle,
    aliases:legends.flatMap(edition => [edition.id,...edition.aliases]),
    tracks:legends.flatMap(edition => edition.tracks),
  });
  library.sort((a,b) => albumOrder.compare(a.name,b.name));
  if (files.length) library.push({name:'',tracks:files});
  return library;
}

// Older installed voice players still import this hook. The Worker renders cover art from the album title.
export async function readSoundtrackCover() {
  return undefined;
}

export function soundtrackChoices(library,{field,game,query}) {
  const search = searchable(query);
  if (field === 'game') {
    const gameSearch = gameKey(query);
    return library.filter(entry => entry.id && gameLabels(entry).some(label => gameKey(label).includes(gameSearch)))
      .slice(0,25).map(entry => ({name:entry.name.slice(0,100),value:entry.id}));
  }

  const choices = [];
  for (const edition of library) {
    if (game !== undefined && !matchesGame(edition,game)) continue;
    for (const track of edition.tracks) {
      if (!searchable(track.name).includes(search) && !searchable(track.section ?? '').includes(search)) continue;
      const details = [track.section,game === undefined ? edition.name : ''].filter(Boolean);
      const name = details.length ? [track.name.slice(0,65),...details].join(' · ') : track.name;
      choices.push({name:name.slice(0,100),value:track.id});
      if (choices.length === 25) return choices;
    }
  }
  return choices;
}

export function selectSoundtracks(library,{game,track},{singleTrack = false} = {}) {
  if (!library.length) return {items:[],empty:'library-empty'};
  const games = game === undefined ? library : library.filter(entry => matchesGame(entry,game));
  if (!games.length) return {items:[],empty:'soundtrack-game-missing'};
  const queueItems = (edition,start = 0,end) => edition.tracks.slice(start,end)
    .map(entry => ({track:entry.id,title:entry.name,album:edition.name,file:entry.file}));

  if (track !== undefined) {
    const starts = [];
    for (const edition of games) {
      edition.tracks.forEach((entry,index) => {
        if (matches(entry,track)) starts.push({edition,index});
      });
    }
    if (starts.length !== 1) return {items:[],empty:starts.length ? 'soundtrack-track-ambiguous' : 'track-missing'};
    const {edition,index} = starts[0];
    return {items:queueItems(edition,index,singleTrack ? index+1 : undefined)};
  }
  if (game !== undefined) {
    if (games.length > 1) return {items:[],empty:'soundtrack-game-ambiguous'};
    return {items:queueItems(games[0])};
  }

  const items = games.flatMap(edition => queueItems(edition));
  for (let index = items.length - 1; index > 0; index--) {
    const next = randomInt(index + 1);
    [items[index],items[next]] = [items[next],items[index]];
  }
  return {items};
}

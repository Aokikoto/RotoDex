import {createHash,randomInt} from 'node:crypto';
import {readdir} from 'node:fs/promises';
import {basename,dirname,extname,join,relative} from 'node:path';

const audio = /\.(mp3|flac|ogg|opus|wav|m4a)$/i;
const key = (prefix,name) => prefix + '-' + createHash('sha256').update(name).digest('hex').slice(0,32);
const searchable = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
const matches = (entry,value) => entry.id === value || searchable(entry.name) === searchable(value);
const displayName = text => text.replace(/[\x00-\x1f\x7f]/g,' ').trim();
const albumOrder = new Intl.Collator(undefined,{numeric:true});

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
  for (const entry of await entries(directory)) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const game = displayName(entry.name);
    if (!game) continue;
    const gameDirectory = join(directory,entry.name);
    const tracks = (await audioFiles(gameDirectory)).map(file => ({
      id:key('ost',relative(directory,file)),
      name:displayName(basename(file,extname(file))) || 'Untitled track',
      subfolder:displayName(relative(gameDirectory,dirname(file))),
      file,
    }));
    if (tracks.length) library.push({id:key('game',entry.name),name:game,tracks});
  }
  return library.sort((a,b) => a.name.localeCompare(b.name));
}

export function soundtrackChoices(library,{field,game,query}) {
  const search = searchable(query);
  if (field === 'game') return library.filter(entry => searchable(entry.name).includes(search))
    .slice(0,25).map(entry => ({name:entry.name.slice(0,100),value:entry.id}));

  const choices = [];
  for (const edition of library) {
    if (game !== undefined && !matches(edition,game)) continue;
    for (const track of edition.tracks) {
      const label = track.subfolder ? track.name + ' · ' + track.subfolder : track.name;
      if (!searchable(label).includes(search)) continue;
      const name = game === undefined ? label.slice(0,65) + ' · ' + edition.name : label;
      choices.push({name:name.slice(0,100),value:track.id});
      if (choices.length === 25) return choices;
    }
  }
  return choices;
}

export function selectSoundtracks(library,{game,track}) {
  if (!library.length) return {items:[],empty:'library-empty'};
  const games = game === undefined ? library : library.filter(entry => matches(entry,game));
  if (!games.length) return {items:[],empty:'soundtrack-game-missing'};
  const queueItems = (edition,start = 0) => edition.tracks.slice(start)
    .map(entry => ({track:entry.id,title:entry.name + ' · ' + edition.name,file:entry.file}));

  if (track !== undefined) {
    const starts = [];
    for (const edition of games) {
      edition.tracks.forEach((entry,index) => {
        if (matches(entry,track)) starts.push({edition,index});
      });
    }
    if (starts.length !== 1) return {items:[],empty:starts.length ? 'soundtrack-track-ambiguous' : 'track-missing'};
    return {items:queueItems(starts[0].edition,starts[0].index),orderedAlbum:true};
  }
  if (game !== undefined) {
    if (games.length > 1) return {items:[],empty:'soundtrack-game-ambiguous'};
    return {items:queueItems(games[0]),orderedAlbum:true};
  }

  const items = games.flatMap(edition => queueItems(edition));
  for (let index = items.length - 1; index > 0; index--) {
    const next = randomInt(index + 1);
    [items[index],items[next]] = [items[next],items[index]];
  }
  return {items};
}

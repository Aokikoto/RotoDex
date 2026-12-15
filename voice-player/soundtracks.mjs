import {createHash,randomInt} from 'node:crypto';
import {readdir} from 'node:fs/promises';
import {basename,extname,join,relative} from 'node:path';

const audio = /\.(mp3|flac|ogg|opus|wav|m4a)$/i;
const key = (prefix,name) => prefix + '-' + createHash('sha256').update(name).digest('hex').slice(0,32);
const searchable = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
const matches = (entry,value) => entry.id === value || searchable(entry.name) === searchable(value);
const displayName = text => text.replace(/[\x00-\x1f\x7f]/g,' ').trim();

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
  for (const entry of await entries(directory)) {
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
    const tracks = (await audioFiles(join(directory,entry.name))).map(file => ({
      id:key('ost',relative(directory,file)),
      name:displayName(basename(file,extname(file))) || 'Untitled track',
      file,
    })).sort((a,b) => a.name.localeCompare(b.name,undefined,{numeric:true}));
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
      if (!searchable(track.name).includes(search)) continue;
      const name = game === undefined ? track.name.slice(0,65) + ' · ' + edition.name : track.name;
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
  const items = games.flatMap(edition => edition.tracks
    .filter(entry => track === undefined || matches(entry,track))
    .map(entry => ({track:entry.id,title:entry.name + ' · ' + edition.name,file:entry.file})));
  if (track !== undefined && items.length !== 1) {
    return {items:[],empty:items.length ? 'soundtrack-track-ambiguous' : 'track-missing'};
  }

  for (let index = items.length - 1; index > 0; index--) {
    const next = randomInt(index + 1);
    [items[index],items[next]] = [items[next],items[index]];
  }
  return {items};
}

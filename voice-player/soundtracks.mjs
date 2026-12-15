import {execFile} from 'node:child_process';
import {createHash,randomInt} from 'node:crypto';
import {lstat,readdir} from 'node:fs/promises';
import {basename,extname,join,relative} from 'node:path';
import {promisify} from 'node:util';
import {soundtrackCoverFilename,soundtrackCoverMaxBytes} from './selection.mjs';

const audio = /\.(mp3|flac|ogg|opus|wav|m4a)$/i;
const key = (prefix,name) => prefix + '-' + createHash('sha256').update(name).digest('hex').slice(0,32);
const searchable = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
const matches = (entry,value) => entry.id === value || searchable(entry.name) === searchable(value);
const displayName = text => text.replace(/[\x00-\x1f\x7f]/g,' ').trim();
const albumOrder = new Intl.Collator(undefined,{numeric:true});
const run = promisify(execFile);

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
  const sorted = (await entries(directory)).sort((a,b) => albumOrder.compare(a.name,b.name));
  for (const entry of sorted) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isFile() && audio.test(entry.name)) files.push(catalogTrack(directory,join(directory,entry.name)));
    if (!entry.isDirectory()) continue;
    const game = displayName(entry.name);
    if (!game) continue;
    const gameDirectory = join(directory,entry.name);
    const tracks = (await audioFiles(gameDirectory)).map(file => catalogTrack(directory,file));
    if (tracks.length) library.push({id:key('game',entry.name),name:game,tracks,coverFile:join(gameDirectory,soundtrackCoverFilename)});
  }
  if (files.length) library.push({name:'',tracks:files});
  return library;
}

export async function readSoundtrackCover(file,signal) {
  if (!file) return;
  try {
    if (!(await lstat(file)).isFile()) return;
    const {stdout} = await run('ffmpeg',[
      '-nostdin','-hide_banner','-loglevel','error','-protocol_whitelist','file','-f','mjpeg','-i',file,
      '-vf','scale=256:256:force_original_aspect_ratio=decrease','-frames:v','1',
      '-threads','1','-c:v','mjpeg','-q:v','5','-f','image2pipe','pipe:1',
    ],{encoding:'buffer',timeout:3000,maxBuffer:soundtrackCoverMaxBytes,signal});
    if (stdout.length && stdout.length <= soundtrackCoverMaxBytes) return stdout.toString('base64');
  } catch {
    // Playback can continue when a folder has missing or unreadable artwork.
  }
}

export function soundtrackChoices(library,{field,game,query}) {
  const search = searchable(query);
  if (field === 'game') return library.filter(entry => entry.id && searchable(entry.name).includes(search))
    .slice(0,25).map(entry => ({name:entry.name.slice(0,100),value:entry.id}));

  const choices = [];
  for (const edition of library) {
    if (game !== undefined && !matches(edition,game)) continue;
    for (const track of edition.tracks) {
      if (!searchable(track.name).includes(search)) continue;
      const name = game === undefined && edition.name ? track.name.slice(0,65) + ' · ' + edition.name : track.name;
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
    .map(entry => ({track:entry.id,title:entry.name,album:edition.name,file:entry.file,coverFile:edition.coverFile}));

  if (track !== undefined) {
    const starts = [];
    for (const edition of games) {
      edition.tracks.forEach((entry,index) => {
        if (matches(entry,track)) starts.push({edition,index});
      });
    }
    if (starts.length !== 1) return {items:[],empty:starts.length ? 'soundtrack-track-ambiguous' : 'track-missing'};
    return {items:queueItems(starts[0].edition,starts[0].index)};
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

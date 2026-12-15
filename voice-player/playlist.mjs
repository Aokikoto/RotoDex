import {randomInt} from 'node:crypto';
import {lstat,readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {linkedPlaylist,radioQueueLimit,voiceTrack} from './selection.mjs';

const audioFile = /^([A-Za-z0-9-]+)\.(ogg|opus|mp3|wav|flac|m4a)$/;

export async function stationLibrary(directory) {
  const tracks = new Map();
  const files = await readdir(directory,{withFileTypes:true});
  for (const file of files.sort((a,b) => a.name.localeCompare(b.name))) {
    const slug = audioFile.exec(file.name)?.[1];
    if (file.isFile() && voiceTrack(slug) && !linkedPlaylist(slug) && slug !== 'test' && !tracks.has(slug)) {
      tracks.set(slug,join(directory,file.name));
    }
  }
  return tracks;
}

export async function playlistTracks(directory,library,selection) {
  if (!linkedPlaylist(selection)) return [];
  const path = join(directory,selection+'.m3u');
  try {
    const file = await lstat(path);
    if (!file.isFile() || file.size > 64 * 1024) return [];
    const lines = (await readFile(path,'utf8')).split(/\r?\n/);
    return [...new Set(lines.map(line => line.trim()).filter(track => library.has(track)))];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

export class RadioPlaylist {
  constructor(tracks,requested,repeat,shuffle = false) {
    const index = requested !== undefined ? tracks.indexOf(requested) : shuffle && tracks.length ? randomInt(tracks.length) : 0;
    this.current = requested ?? tracks[index];
    this.repeat = repeat;
    this.shuffle = shuffle;
    this.remaining = tracks.filter((_,position) => position !== index).slice(0,radioQueueLimit);
  }

  append(tracks) {
    const added = tracks.slice(0,radioQueueLimit - this.remaining.length);
    this.remaining.push(...added);
    return added.length;
  }

  setShuffle(enabled) {
    this.shuffle = enabled;
  }

  advance(skip = false) {
    if (this.repeat && !skip) return this.current;
    if (!this.remaining.length) return;
    const next = this.shuffle ? randomInt(this.remaining.length) : 0;
    this.current = this.remaining.splice(next,1)[0];
    return this.current;
  }
}

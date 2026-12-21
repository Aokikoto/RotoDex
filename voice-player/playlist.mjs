import {randomInt} from 'node:crypto';
import {lstat,readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {linkedPlaylist,voiceTrack} from './selection.mjs';

const audioFile = /^([A-Za-z0-9-]+)\.(ogg|opus|mp3|wav|flac|m4a)$/;
const historyLimit = 200;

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
    this.remaining = tracks.filter((_,position) => position !== index);
    this.history = [];
    this.revision = 0;
    if (shuffle) this.shuffleUpcoming();
  }

  append(tracks,{playNext = false} = {}) {
    if (!tracks.length) return 0;
    if (playNext) this.remaining = tracks.concat(this.remaining);
    else for (const track of tracks) this.remaining.push(track);
    this.revision++;
    return tracks.length;
  }

  clear() {
    this.remaining.length = 0;
    this.revision++;
  }

  shuffleUpcoming() {
    const queue = this.remaining;
    let reordered = false;
    for (let end = queue.length-1; end > 0; end--) {
      const chosen = randomInt(end+1);
      if (chosen === end) continue;
      [queue[end],queue[chosen]] = [queue[chosen],queue[end]];
      reordered = true;
    }
    // A button press should visibly reorder even a two-track queue.
    if (!reordered && queue.length > 1) [queue[0],queue[1]] = [queue[1],queue[0]];
    if (queue.length > 1) this.revision++;
  }

  advance({requeue = true} = {}) {
    const played = this.current;
    if (this.repeat && requeue && played !== undefined) this.remaining.push(played);
    this.current = this.remaining.shift();
    if (this.current !== undefined) this.revision++;
    if (requeue && played !== undefined && played !== this.current) {
      this.history.push(played);
      if (this.history.length > historyLimit) this.history.shift();
    }
    return this.current;
  }

  previous() {
    const previous = this.history.pop();
    if (previous === undefined) return;
    // Repeat may have already put this entry back in the queue.
    const queued = this.remaining.lastIndexOf(previous);
    if (queued !== -1) this.remaining.splice(queued,1);
    if (this.current !== undefined) this.remaining.unshift(this.current);
    this.current = previous;
    this.revision++;
    return previous;
  }
}

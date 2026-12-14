import {randomInt} from 'node:crypto';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';

const audioFile = /^([a-z0-9][a-z0-9-]{0,47})\.(ogg|opus|mp3|wav|flac|m4a)$/;

export async function stationLibrary(directory) {
  const tracks = new Map();
  const files = await readdir(directory,{withFileTypes:true});
  for (const file of files.sort((a,b) => a.name.localeCompare(b.name))) {
    const slug = audioFile.exec(file.name)?.[1];
    if (file.isFile() && slug && slug !== 'test' && !tracks.has(slug)) {
      tracks.set(slug,join(directory,file.name));
    }
  }
  return tracks;
}

export class RadioPlaylist {
  constructor(tracks,requested,repeat) {
    this.tracks = tracks;
    this.current = requested ?? tracks[0];
    this.repeat = repeat;
    this.shuffle = false;
    this.remaining = [];
  }

  setShuffle(enabled) {
    if (this.shuffle === enabled) return;
    this.shuffle = enabled;
    this.remaining = [];
  }

  advance(skip = false) {
    if (this.repeat && !skip) return this.current;
    if (this.tracks.length < 2) return;
    if (this.shuffle) {
      if (!this.remaining.length) this.remaining = this.tracks.filter(track => track !== this.current);
      this.current = this.remaining.splice(randomInt(this.remaining.length),1)[0];
    } else {
      const next = (this.tracks.indexOf(this.current) + 1) % this.tracks.length;
      this.current = this.tracks[next];
    }
    return this.current;
  }
}

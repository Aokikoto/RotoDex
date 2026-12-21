import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {validVideoId,youtubeReference} from './selection.mjs';

const run = promisify(execFile);
const mainChannel = 'UCKKKbeAhjKYJfOy5Opg8lcQ';
const artistChannels = new Set([mainChannel,'UC7Z9E24F2HWiz4EJPHz_XSA']);
const executable = process.env.RADIO_YT_DLP ?? '/opt/rotodex-voice/yt-dlp';
const runtime = 'node:' + process.execPath;
const watchURL = id => 'https://www.youtube.com/watch?v=' + id;
const withoutGame = title => title.replace(/\s*[([]from\b.*$/i,'');

async function lookup(args,signal) {
  const {stdout} = await run(executable,[
    '--ignore-config','--no-cache-dir','--no-warnings','--socket-timeout','7',
    '--retries','0','--extractor-retries','0','--js-runtimes',runtime,
    '--dump-single-json','--skip-download',...args,
  ],{signal,timeout:18000,maxBuffer:8 * 1024 * 1024});
  return JSON.parse(stdout);
}

function playableRow(row) {
  return validVideoId(row?.id) && !['is_live','is_upcoming'].includes(row.live_status);
}

function fullName(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

const artistName = value => fullName(value).replace(/(?:vevo| topic| official)$/,'').trim();
const stationTrack = track => track.stationArtist === true || !track.artists?.length;

export function matchArtistVideo(track,rows) {
  const title = fullName(track.title);
  const core = fullName(withoutGame(track.title));
  const station = stationTrack(track);
  const artists = (track.artists ?? []).map(artistName).filter(Boolean);
  let best;
  let highest = -Infinity;
  for (const row of rows) {
    if (!playableRow(row) || typeof row.title !== 'string') continue;
    const channel = row.author ?? row.uploader ?? row.channel;
    if (station ? !artistChannels.has(row.channel_id) : typeof channel !== 'string' || !artists.includes(artistName(channel))) continue;
    const name = fullName(row.title);
    const exact = name === title;
    const contains = core && (' ' + name + ' ').includes(' ' + core + ' ');
    if (!(exact || contains)) continue;
    const difference = track.seconds && row.duration ? Math.abs(track.seconds - row.duration) : null;
    if (difference !== null && difference > Math.max(20,track.seconds * 0.25)) continue;
    const score = (exact ? 100 : name === core ? 65 : 45) - (difference ?? 10);
    if (score > highest) {
      best = row;
      highest = score;
    }
  }
  return best;
}

export async function buildYoutubeQueue(selection,spotifyTracks,signal,read = lookup,loadLavalinkUploads,loadLavalinkPlaylist) {
  if (spotifyTracks) return new Map(spotifyTracks.map(track => ['spotify-' + track.id,{spotify:track}]));
  const youtube = youtubeReference(selection);
  if (youtube?.kind === 'video') return new Map([[selection,{id:youtube.id}]]);
  let uploads;
  let catalogError;
  const loadPlaylist = youtube && loadLavalinkPlaylist ? () => loadLavalinkPlaylist(youtube.id,signal)
    : !youtube && loadLavalinkUploads ? () => loadLavalinkUploads(mainChannel,signal) : undefined;
  if (loadPlaylist) {
    try {
      uploads = await loadPlaylist();
    } catch (error) {
      if (signal?.aborted) throw error;
      catalogError = error;
    }
  }
  const url = youtube ? 'https://www.youtube.com/playlist?list=' + youtube.id : 'https://www.youtube.com/channel/' + mainChannel + '/videos';
  if (!uploads?.length) {
    try {
      const range = youtube ? [] : ['--playlist-end','50'];
      const result = await read(['--flat-playlist',...range,'--',url],signal);
      uploads = result.entries ?? [];
    } catch (error) {
      throw catalogError?.playbackState ? catalogError : error;
    }
  }
  const playable = uploads.filter(row => playableRow(row) && (youtube || !row.channel_id || artistChannels.has(row.channel_id)));
  const tracks = youtube ? playable : playable.slice(0,50);
  return new Map(tracks.map(row => ['yt-' + row.id,{id:row.id,title:row.title,duration:row.duration}]));
}

export async function resolveYoutubeAudio(entry,signal,read = lookup,openLavalinkStream,loadLavalinkUploads,searchLavalink) {
  let id = entry.id;
  let title = entry.title;
  if (entry.spotify && !id) {
    let match;
    let signIn;
    const station = stationTrack(entry.spotify);
    const artist = station ? 'The Zame' : entry.spotify.artists[0];
    const terms = withoutGame(entry.spotify.title)+' '+artist;
    if (station && loadLavalinkUploads) {
      const catalogues = await Promise.allSettled([...artistChannels].map(channel => loadLavalinkUploads(channel,signal)));
      const rows = catalogues.flatMap(result => result.status === 'fulfilled' ? result.value : []);
      signIn = catalogues.find(result => result.status === 'rejected' && result.reason?.playbackState === 'youtube-sign-in')?.reason;
      match = matchArtistVideo(entry.spotify,rows);
    }
    if (!match && !station && searchLavalink) {
      try {
        match = matchArtistVideo(entry.spotify,await searchLavalink(terms,signal));
      } catch (error) {
        if (signal?.aborted) throw error;
        if (error?.playbackState === 'youtube-sign-in') signIn = error;
      }
    }
    if (!match) {
      try {
        const result = await read(['--flat-playlist','--','ytsearch15:' + terms],signal);
        match = matchArtistVideo(entry.spotify,result.entries ?? []);
      } catch (error) {
        if (signal?.aborted) throw error;
        if (signIn) throw signIn;
        const playbackState = /sign in to confirm|login_required/i.test(error?.stderr ?? '') ? 'youtube-sign-in' : 'youtube-lookup-unavailable';
        throw Object.assign(new Error('Could not search YouTube for this Spotify track.'),{playbackState});
      }
    }
    if (match) {
      id = match.id;
      title = match.title;
      entry.duration = match.duration;
    }
  }
  if (!validVideoId(id)) return;
  if (openLavalinkStream) {
    const body = await openLavalinkStream(id,signal);
    entry.id = id;
    entry.title = title;
    return {body,id,title:typeof title === 'string' ? title.slice(0,140) : undefined};
  }
  const row = await read(['--no-playlist','--format','bestaudio[protocol=https]','--',watchURL(id)],signal);
  if (!playableRow(row) || row.id !== id || typeof row.url !== 'string') return;
  const stream = new URL(row.url);
  if (stream.protocol !== 'https:' || stream.port || stream.username || stream.password ||
    !/(?:^|\.)googlevideo\.com$/.test(stream.hostname)) return;
  const userAgent = row.http_headers?.['User-Agent'];
  entry.id = id;
  entry.duration = row.duration;
  return {
    url:stream.href,id,title:typeof row.title === 'string' ? row.title.slice(0,140) : undefined,
    userAgent:typeof userAgent === 'string' && /^[\x20-\x7e]{1,400}$/.test(userAgent) ? userAgent : undefined,
  };
}

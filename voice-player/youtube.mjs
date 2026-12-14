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
  return validVideoId(row?.id) && !['is_live','is_upcoming'].includes(row.live_status) &&
    (!row.channel_id || artistChannels.has(row.channel_id));
}

function fullName(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

export function matchArtistVideo(track,rows) {
  const title = fullName(track.title);
  const core = fullName(withoutGame(track.title));
  let best;
  let highest = -Infinity;
  for (const row of rows) {
    if (!playableRow(row) || !artistChannels.has(row.channel_id) || typeof row.title !== 'string') continue;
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

export async function buildYoutubeQueue(selection,spotifyTracks,signal,read = lookup) {
  if (spotifyTracks) return new Map(spotifyTracks.map(track => ['spotify-' + track.id,{spotify:track}]));
  const youtube = youtubeReference(selection);
  if (youtube?.kind === 'video') return new Map([[selection,{id:youtube.id}]]);
  const url = youtube ? 'https://www.youtube.com/playlist?list=' + youtube.id : 'https://www.youtube.com/channel/' + mainChannel + '/videos';
  const result = await read(['--flat-playlist','--playlist-end','50','--',url],signal);
  return new Map((result.entries ?? []).filter(playableRow).map(row => ['yt-' + row.id,{
    id:row.id,title:row.title,official:!youtube || artistChannels.has(row.channel_id),
  }]));
}

async function publicVideoTitle(id,signal) {
  const endpoint = 'https://www.youtube.com/oembed?' + new URLSearchParams({url:watchURL(id),format:'json'});
  const deadline = AbortSignal.timeout(8000);
  const response = await fetch(endpoint,{signal:signal ? AbortSignal.any([signal,deadline]) : deadline,redirect:'error'});
  if (!response.ok) return;
  const data = await response.json();
  if (typeof data.author_url !== 'string') return;
  const url = new URL(data.author_url);
  const channel = /^\/channel\/([^/]+)\/?$/.exec(url.pathname)?.[1];
  if (url.origin === 'https://www.youtube.com' &&
    (artistChannels.has(channel) || /^\/@the_zame\/?$/i.test(url.pathname))) return data.title;
}

export async function resolveYoutubeAudio(entry,signal,read = lookup,openLavalinkStream) {
  let id = entry.id;
  let title = entry.title;
  if (entry.spotify && !id) {
    const terms = withoutGame(entry.spotify.title);
    const result = await read(['--flat-playlist','--','ytsearch15:' + terms + ' The Zame'],signal);
    const match = matchArtistVideo(entry.spotify,result.entries ?? []);
    if (match) {
      id = match.id;
      title = match.title;
      entry.official = true;
    }
  }
  if (!validVideoId(id)) return;
  if (openLavalinkStream) {
    if (!entry.official) {
      title = await publicVideoTitle(id,signal);
      if (typeof title !== 'string') return;
      entry.official = true;
    }
    const body = await openLavalinkStream(id,signal);
    entry.id = id;
    entry.title = title;
    return {body,id,title:typeof title === 'string' ? title.slice(0,140) : undefined};
  }
  const row = await read(['--no-playlist','--format','bestaudio[protocol=https]','--',watchURL(id)],signal);
  if (!playableRow(row) || row.id !== id || !artistChannels.has(row.channel_id) || typeof row.url !== 'string') return;
  const stream = new URL(row.url);
  if (stream.protocol !== 'https:' || stream.port || stream.username || stream.password ||
    !/(?:^|\.)googlevideo\.com$/.test(stream.hostname)) return;
  const userAgent = row.http_headers?.['User-Agent'];
  entry.id = id;
  return {
    url:stream.href,id,title:typeof row.title === 'string' ? row.title.slice(0,140) : undefined,
    userAgent:typeof userAgent === 'string' && /^[\x20-\x7e]{1,400}$/.test(userAgent) ? userAgent : undefined,
  };
}

import {radioQueueLimit,validVideoId,youtubeReference} from './selection.mjs';

function playbackError(state,message) {
  return Object.assign(new Error(message),{playbackState:state});
}

export function createLavalinkStream(password,fetcher = globalThis.fetch) {
  if (!password) return;

  return async (id,signal) => {
    if (!validVideoId(id)) throw Error('Invalid YouTube video ID');
    const deadline = new AbortController();
    const timer = setTimeout(() => deadline.abort(),18000);
    let response;
    try {
      try {
        response = await fetcher('http://127.0.0.1:2333/youtube/stream/'+id,{
          headers:{Authorization:password},
          redirect:'error',
          signal:signal ? AbortSignal.any([signal,deadline.signal]) : deadline.signal,
        });
      } catch (error) {
        if (signal?.aborted || deadline.signal.aborted) throw error;
        throw playbackError('lavalink-unavailable','The local Lavalink service could not be reached.');
      }
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        if (/sign in to confirm|login_required/i.test(detail)) {
          throw playbackError('youtube-sign-in','YouTube asked this host to sign in.');
        }
        if (response.status === 401 || response.status === 403 && !detail) {
          throw playbackError('lavalink-unavailable','Lavalink rejected the local connection.');
        }
        throw Error('Lavalink could not open YouTube audio (HTTP '+response.status+')');
      }
    } finally {
      clearTimeout(timer);
    }
    if (!response.body || !/^audio\//i.test(response.headers.get('Content-Type') ?? '')) {
      await response.body?.cancel();
      throw Error('Lavalink could not open YouTube audio (HTTP '+response.status+')');
    }
    return response.body;
  };
}

function createLavalinkLookup(password,fetcher) {
  if (!password) return;
  return async (identifier,signal) => {
    const endpoint = new URL('http://127.0.0.1:2333/v4/loadtracks');
    endpoint.searchParams.set('identifier',identifier);
    const timeout = AbortSignal.timeout(14000);
    const response = await fetcher(endpoint,{
      headers:{Authorization:password},
      redirect:'error',
      signal:signal ? AbortSignal.any([signal,timeout]) : timeout,
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw Error('Lavalink could not load YouTube metadata');
    }
    const result = await response.json();
    if (result.loadType === 'error') {
      if (/sign in to confirm|login_required/i.test(result.data?.message ?? '')) {
        throw playbackError('youtube-sign-in','YouTube asked this host to sign in.');
      }
      throw Error('Lavalink could not load YouTube metadata');
    }
    return result;
  };
}

function youtubeVideo(info) {
  if (info?.sourceName !== 'youtube' || info.isStream || !validVideoId(info.identifier)) return;
  return {id:info.identifier,title:info.title,author:info.author,
    duration:Number.isFinite(info.length) && info.length > 0 ? info.length / 1000 : undefined};
}

export function createLavalinkPlaylists(password,fetcher = globalThis.fetch) {
  const lookup = createLavalinkLookup(password,fetcher);
  if (!lookup) return;
  return async (playlist,signal) => {
    if (typeof playlist !== 'string' || youtubeReference('yt-list-'+playlist)?.id !== playlist) throw Error('Invalid YouTube playlist ID');
    const result = await lookup('https://www.youtube.com/playlist?list='+playlist,signal);
    return (result.loadType === 'playlist' && Array.isArray(result.data?.tracks) ? result.data.tracks : [])
      .map(track => youtubeVideo(track?.info)).filter(Boolean).slice(0,radioQueueLimit+2);
  };
}

export function createLavalinkTrackInfo(password,fetcher = globalThis.fetch) {
  const lookup = createLavalinkLookup(password,fetcher);
  if (!lookup) return;
  return async (id,signal) => {
    if (!validVideoId(id)) return;
    const result = await lookup('https://www.youtube.com/watch?v='+id,signal);
    const video = result.loadType === 'track' ? youtubeVideo(result.data?.info) : undefined;
    return video?.id === id ? video : undefined;
  };
}

export function createLavalinkSearch(password,fetcher = globalThis.fetch) {
  const lookup = createLavalinkLookup(password,fetcher);
  if (!lookup) return;
  return async (query,signal) => {
    const result = await lookup('ytsearch:'+query,signal);
    return result.loadType === 'search' && Array.isArray(result.data)
      ? result.data.slice(0,20).map(track => youtubeVideo(track?.info)).filter(Boolean) : [];
  };
}

export function createLavalinkUploads(password,fetcher = globalThis.fetch) {
  const loadPlaylist = createLavalinkPlaylists(password,fetcher);
  if (!loadPlaylist) return;
  const cache = new Map();
  return async (channel,signal) => {
    if (!/^UC[A-Za-z0-9_-]{22}$/.test(channel)) throw Error('Invalid YouTube channel ID');
    const saved = cache.get(channel);
    if (saved && saved.expires > Date.now()) return saved.rows;
    const uploads = await loadPlaylist('UU'+channel.slice(2),signal);
    const rows = uploads.map(row => ({...row,channel_id:channel}));
    if (rows.length) cache.set(channel,{rows,expires:Date.now()+300000});
    return rows;
  };
}

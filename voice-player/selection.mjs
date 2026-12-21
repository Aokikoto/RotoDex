const localName = /^[a-z0-9][a-z0-9-]{0,47}$/;
const spotifyName = /^spotify-(playlist-)?([A-Za-z0-9]{22})$/;
const videoId = /^[A-Za-z0-9_-]{11}$/;
const playlistId = /^[A-Za-z0-9_-]{12,100}$/;
const youtubeName = /^yt-(list-)?([A-Za-z0-9_-]{11,100})$/;
const youtubeHosts = new Set(['youtube.com','www.youtube.com','music.youtube.com','m.youtube.com','youtu.be']);

export const radioQueueLimit = 200;
export const radioQueuePreview = 10;
export const soundtrackCoverMaxBytes = 64 * 1024;
export const stationSpotifyArtist = '5fG4nxyGNoxSIITDgr4AgM';
export const validVideoId = value => typeof value === 'string' && videoId.test(value);
export const spotifyReference = value => {
  const match = typeof value === 'string' && spotifyName.exec(value);
  if (match) return {kind:match[1] ? 'playlist' : 'track',id:match[2]};
};
export const youtubeReference = value => {
  const match = typeof value === 'string' && youtubeName.exec(value);
  if (match && (match[1] ? playlistId : videoId).test(match[2])) {
    return {kind:match[1] ? 'playlist' : 'video',id:match[2]};
  }
};
export const voiceTrack = value => typeof value === 'string' && (
  value.startsWith('yt-') ? Boolean(youtubeReference(value)) : localName.test(value) || spotifyName.test(value)
);
export const linkedPlaylist = value => (spotifyReference(value) ?? youtubeReference(value))?.kind === 'playlist';

export const normalizedGameTitle = value => value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\bversions?\b/g,' ').replace(/ +/g,' ').trim();
export const withoutGameSeries = value => value.replace(/^.*?\b(?:pokemon|pocket monsters) /,'');

export const soundtrackText = value => typeof value === 'string' && value.length <= 100 && !/[\x00-\x1f\x7f]/.test(value);
export const soundtrackSelection = value => value && typeof value === 'object' && !Array.isArray(value) &&
  [value.game,value.track].every(part => part === undefined || soundtrackText(part) && Boolean(part.trim()));

export function spotifySelection(value) {
  if (typeof value !== 'string') return;
  const text = value.trim();
  let match = /^spotify:(track|playlist):([A-Za-z0-9]{22})$/.exec(text);
  if (!match) {
    let url;
    try { url = new URL(text); } catch { return; }
    if (url.origin !== 'https://open.spotify.com' || url.username || url.password) return;
    match = /^\/(?:intl-[a-z-]+\/)?(track|playlist)\/([A-Za-z0-9]{22})\/?$/.exec(url.pathname);
  }
  if (match) return 'spotify-' + (match[1] === 'playlist' ? 'playlist-' : '') + match[2];
}

export function youtubeSelection(value) {
  if (typeof value !== 'string') return;
  let url;
  try { url = new URL(value.trim()); } catch { return; }
  // Accept shared HTTP links as identifiers. Playback builds its own HTTPS URL.
  if (!['https:','http:'].includes(url.protocol) || url.port || url.username || url.password || !youtubeHosts.has(url.hostname)) return;
  const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.pathname === '/watch' ? url.searchParams.get('v') : null;
  const list = url.searchParams.get('list');
  if (list && playlistId.test(list) && (url.pathname === '/playlist' || validVideoId(id) && !list.startsWith('RD'))) {
    return 'yt-list-' + list;
  }
  if (validVideoId(id)) return 'yt-' + id;
}

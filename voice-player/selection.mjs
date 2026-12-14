const localName = /^[a-z0-9][a-z0-9-]{0,47}$/;
const spotifyName = /^spotify-(?:playlist-)?[A-Za-z0-9]{22}$/;

export const voiceTrack = value => typeof value === 'string' && (localName.test(value) || spotifyName.test(value));
export const linkedPlaylist = value => typeof value === 'string' && /^spotify-playlist-[A-Za-z0-9]{22}$/.test(value);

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

import {spotifyReference,stationSpotifyArtist} from '../voice-player/selection.mjs';

const accounts = 'https://accounts.spotify.com/api/token';
const api = 'https://api.spotify.com/v1';
const defaultArtist = 'The Zame';
const metadataTtl = 5 * 60_000;
const requestTimeout = 4000;
const maxOffset = 10000;
export const releasePageSize = 10;
export const trackPageSize = 8;

export const isSpotifyId = value => typeof value === 'string' && /^[A-Za-z0-9]{22}$/.test(value);

export function spotifyArtistId(value) {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  const id = text.match(/^spotify:artist:([A-Za-z0-9]{22})$/)?.[1] ?? text;
  if (isSpotifyId(id)) return id;
  try {
    const url = new URL(text);
    if (url.origin !== 'https://open.spotify.com' || url.username || url.password) return undefined;
    return url.pathname.match(/^\/(?:intl-[a-z-]+\/)?artist\/([A-Za-z0-9]{22})\/?$/i)?.[1];
  } catch {
    return undefined;
  }
}

export const spotifyLink = (kind, id) => 'https://open.spotify.com/' + kind + '/' + id;

function imageURL(images) {
  for (const image of Array.isArray(images) ? images : []) {
    try {
      const url = new URL(image.url);
      if (url.protocol === 'https:' && /(?:^|\.)(?:scdn\.co|spotifycdn\.com)$/.test(url.hostname)) return url.href;
    } catch { /* An image is optional. */ }
  }
}

export class SpotifyError extends Error {
  constructor(code, {retryAt,status,stage} = {}) {
    super(code);
    this.code = code;
    this.retryAt = retryAt;
    this.status = status;
    this.stage = stage;
  }
}

function item(row, kind) {
  if (!isSpotifyId(row?.id) || typeof row.name !== 'string' || !row.name) return undefined;
  return {id:row.id, name:row.name, url:spotifyLink(kind,row.id), image:imageURL(row.images)};
}

function page(data, offset, limit, map) {
  if (!Array.isArray(data?.items)) throw new SpotifyError('response');
  return {
    items:data.items.map(map).filter(Boolean),
    next:data.next && offset + limit <= maxOffset ? offset + limit : null,
    previous:offset > 0 ? Math.max(0,offset - limit) : null,
  };
}

const normalizeArtist = name => name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();

export class SpotifyCatalog {
  #token;
  #refresh;
  #cache = new Map();
  #inFlight = new Map();
  #backoff;
  #backoffRead;

  // Cloudflare's global fetch must be called with the global receiver.
  constructor(env, storage, fetcher = (url,options) => globalThis.fetch(url,options), now = Date.now) {
    this.env = env;
    this.storage = storage;
    this.fetcher = fetcher;
    this.now = now;
    this.market = /^[A-Z]{2}$/.test(env.SPOTIFY_MARKET ?? '') ? env.SPOTIFY_MARKET : 'US';
  }

  get configured() {
    return Boolean(this.env.SPOTIFY_CLIENT_ID && this.env.SPOTIFY_CLIENT_SECRET);
  }

  async checkAuthentication() {
    await this.#accessToken();
  }

  async #checkBackoff() {
    this.#backoffRead ??= this.storage.get('spotify-backoff')
      .then(value => { this.#backoff = value; })
      .catch(error => { this.#backoffRead = undefined; throw error; });
    await this.#backoffRead;
    if (this.#backoff?.retryAt > this.now()) {
      throw new SpotifyError(this.#backoff.code,{retryAt:this.#backoff.retryAt,status:429});
    }
  }

  async #request(url, options, stage) {
    await this.#checkBackoff();
    let response;
    try {
      response = await this.fetcher(url,{...options,redirect:'manual',signal:AbortSignal.timeout(requestTimeout)});
    } catch (error) {
      throw new SpotifyError(error?.name === 'TimeoutError' ? 'timeout' : 'network',{stage});
    }
    if (response.status === 429) {
      const body = await response.json().catch(() => null);
      const quota = body?.error?.reason === 'QUOTA_EXCEEDED';
      const header = response.headers.get('Retry-After');
      const seconds = header == null ? NaN : Number(header);
      const delay = Number.isFinite(seconds) && seconds >= 0 ? Math.max(seconds,1) : quota ? 3600 : 30;
      const retryAt = this.now() + delay * 1000;
      if (!(this.#backoff?.retryAt > retryAt)) {
        this.#backoff = {code:quota ? 'quota' : 'rate',retryAt};
        await this.storage.put('spotify-backoff',this.#backoff);
      }
      throw new SpotifyError(this.#backoff.code,{retryAt:this.#backoff.retryAt,status:429,stage});
    }
    return response;
  }

  async #accessToken() {
    if (!this.configured) throw new SpotifyError('unconfigured',{stage:'Spotify authentication'});
    if (this.#token?.expires > this.now()) return this.#token;
    this.#refresh ??= this.#authenticate().finally(() => { this.#refresh = undefined; });
    return this.#refresh;
  }

  async #authenticate() {
    const stage = 'Spotify authentication';
    const credentials = btoa(this.env.SPOTIFY_CLIENT_ID + ':' + this.env.SPOTIFY_CLIENT_SECRET);
    const response = await this.#request(accounts,{
      method:'POST',
      headers:{Authorization:'Basic '+credentials,'Content-Type':'application/x-www-form-urlencoded'},
      body:'grant_type=client_credentials',
    },stage);
    if (!response.ok) {
      const code = {400:'auth',401:'auth',403:'forbidden'}[response.status] ?? 'upstream';
      throw new SpotifyError(code,{stage,status:response.status});
    }
    const data = await response.json().catch(() => null);
    if (typeof data?.access_token !== 'string' || !data.access_token || !Number.isFinite(data.expires_in) || data.expires_in <= 0) {
      throw new SpotifyError('response',{stage,status:response.status});
    }
    const lifetime = data.expires_in * 1000;
    this.#token = {value:data.access_token,expires:this.now() + lifetime - Math.min(lifetime / 2,60_000)};
    return this.#token;
  }

  async #api(path) {
    const request = token => this.#request(api + path,{headers:{Authorization:'Bearer '+token.value}});
    const token = await this.#accessToken();
    let response = await request(token);
    if (response.status === 401) {
      if (this.#token === token) this.#token = undefined;
      response = await request(await this.#accessToken());
    }
    if (!response.ok) {
      const code = {400:'bad_request',401:'auth',403:'forbidden',404:'not_found'}[response.status];
      throw new SpotifyError(code ?? 'upstream',{status:response.status});
    }
    return response.json().catch(() => { throw new SpotifyError('response',{status:response.status}); });
  }

  #remember(key, retrieve) {
    const stored = this.#cache.get(key);
    if (stored?.expires > this.now()) return Promise.resolve(stored.data);
    const pending = this.#inFlight.get(key);
    if (pending) return pending;
    const request = retrieve().then(data => {
      this.#cache.delete(key);
      this.#cache.set(key,{data,expires:this.now() + metadataTtl});
      if (this.#cache.size > 96) this.#cache.delete(this.#cache.keys().next().value);
      return data;
    }).finally(() => this.#inFlight.delete(key));
    this.#inFlight.set(key,request);
    return request;
  }

  findDefaultArtist() {
    return this.#remember('default-artist',async () => {
      const search = new URLSearchParams({q:defaultArtist,type:'artist',limit:'10',market:this.market});
      const data = await this.#api('/search?' + search);
      if (!Array.isArray(data?.artists?.items)) throw new SpotifyError('response');
      return [...new Set(data.artists.items.filter(artist =>
        typeof artist?.name === 'string' && normalizeArtist(artist.name) === normalizeArtist(defaultArtist)
        && isSpotifyId(artist.id)).map(artist => artist.id))];
    }).then(matches => {
      if (matches.length !== 1) throw new SpotifyError(matches.length ? 'ambiguous_artist' : 'artist_unresolved');
      return matches[0];
    });
  }

  artist(id) {
    return this.#remember('artist:' + id,async () => {
      const result = item(await this.#api('/artists/' + id),'artist');
      if (!result || result.id !== id) throw new SpotifyError('response');
      return result;
    });
  }

  releases(artistId, offset) {
    return this.#remember('releases:' + artistId + ':' + offset,async () => {
      const query = new URLSearchParams({market:this.market,limit:String(releasePageSize),offset:String(offset)});
      const data = await this.#api('/artists/' + artistId + '/albums?' + query);
      return page(data,offset,releasePageSize,row => {
        const release = item(row,'album');
        if (release) return {...release,date:typeof row.release_date === 'string' ? row.release_date : ''};
      });
    });
  }

  tracks(albumId, offset) {
    return this.#remember('tracks:' + albumId + ':' + offset,async () => {
      const query = new URLSearchParams({market:this.market,limit:String(trackPageSize),offset:String(offset)});
      const data = await this.#api('/albums/' + albumId + '/tracks?' + query);
      return page(data,offset,trackPageSize,row => {
        if (row?.is_local) return undefined;
        const track = item(row,'track');
        if (track) return {...track,durationMs:Number.isSafeInteger(row.duration_ms) && row.duration_ms >= 0 ? row.duration_ms : null};
      });
    });
  }

  playback(selection) {
    const reference = spotifyReference(selection);
    if (!reference) throw new SpotifyError('invalid');
    return this.#remember('playback:' + selection,async () => {
      const tracks = [];
      const seen = new Set();
      const add = row => {
        if (!isSpotifyId(row?.id) || row.is_local || typeof row.name !== 'string' || !row.name.trim() ||
          seen.has(row.id) || !Array.isArray(row.artists)) return;
        const artists = row.artists.slice(0,8).flatMap(artist => {
          const name = typeof artist?.name === 'string' ? artist.name.replace(/[\x00-\x1f]/g,' ').trim().slice(0,100) : '';
          return name ? [name] : [];
        });
        const stationArtist = row.artists.some(artist => artist?.id === stationSpotifyArtist);
        if (!artists.length && !stationArtist) return;
        seen.add(row.id);
        tracks.push({id:row.id,title:row.name.replace(/[\x00-\x1f]/g,' ').trim().slice(0,180),artists,stationArtist,
          seconds:Number.isFinite(row.duration_ms) ? Math.round(row.duration_ms / 1000) : undefined});
      };
      if (reference.kind === 'track') {
        add(await this.#api('/tracks/' + reference.id + '?' + new URLSearchParams({market:this.market})));
      } else {
        const limit = 50;
        for (let offset = 0; offset < 200 && tracks.length < 100; offset += limit) {
          const query = new URLSearchParams({limit:String(limit),offset:String(offset),market:this.market});
          const page = await this.#api('/playlists/' + reference.id + '/items?' + query);
          if (!Array.isArray(page?.items)) throw new SpotifyError('response');
          for (const row of page.items) {
            if (tracks.length === 100) break;
            if (!row?.is_local) add(row?.item ?? row?.track);
          }
          if (!page.next) break;
        }
      }
      return tracks;
    });
  }
}

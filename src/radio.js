import {SpotifyCatalog,SpotifyError,isSpotifyId,spotifyArtistId,releasePageSize,trackPageSize} from './spotify-catalog.js';

export const isDiscordId = value => typeof value === 'string' && /^[1-9]\d{16,19}$/.test(value);
const stationRequest = 'https://radio.internal/station';
const offsetValid = (offset, size) => Number.isInteger(offset) && offset >= 0 && offset <= 10000 && offset % size === 0;

export async function radioRequest(env, action, options = {}) {
  if (!env.RADIO) return {error:'storage'};
  try {
    const stub = env.RADIO.get(env.RADIO.idFromName('rotodex-radio'));
    const response = await stub.fetch(stationRequest,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...options,action}),
    });
    return response.ok ? await response.json() : {error:'storage'};
  } catch {
    return {error:'storage'};
  }
}

export class RotoDexRadio {
  constructor(state, env, catalog = new SpotifyCatalog(env,state.storage)) {
    this.catalog = catalog;
    this.defaultArtistId = spotifyArtistId(env.SPOTIFY_ARTIST_ID);
  }

  async fetch(request) {
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/station') return new Response(null,{status:404});
    const input = await request.json().catch(() => null);
    if (!input) return new Response(null,{status:400});
    try {
      switch (input.action) {
        case 'artist':
          return Response.json(await this.#catalog(input));
        case 'playback':
          return Response.json({tracks:await this.catalog.playback(input.selection)});
        case 'test':
          return Response.json(await this.#test());
        default:
          return new Response(null,{status:400});
      }
    } catch (error) {
      if (!(error instanceof SpotifyError)) return new Response(null,{status:503});
      return Response.json({error:error.code,retryAt:error.retryAt});
    }
  }

  async #catalog({releaseOffset = 0,albumId,trackOffset = 0}) {
    if (!offsetValid(releaseOffset,releasePageSize) || !offsetValid(trackOffset,trackPageSize) ||
      (albumId !== undefined && !isSpotifyId(albumId))) throw new SpotifyError('invalid');
    const id = this.defaultArtistId ?? await this.catalog.findDefaultArtist();
    const artist = await this.catalog.artist(id);
    const releases = await this.catalog.releases(id,releaseOffset);
    const album = albumId ? releases.items.find(item => item.id === albumId) : releases.items[0];
    if (albumId && !album) throw new SpotifyError('stale_release');
    const tracks = album ? await this.catalog.tracks(album.id,trackOffset) : null;
    return {artist,releases,album,tracks,releaseOffset,trackOffset};
  }

  async #test() {
    const steps = [];
    let stage = 'Spotify authentication';
    try {
      await this.catalog.checkAuthentication();
      steps.push(stage);
      let id = this.defaultArtistId;
      if (!id) {
        stage = 'Artist search';
        id = await this.catalog.findDefaultArtist();
        steps.push(stage);
      }
      stage = 'Artist lookup';
      const artist = await this.catalog.artist(id);
      steps.push(stage);
      stage = 'Artist releases';
      const releases = await this.catalog.releases(id,0);
      steps.push(stage);
      const album = releases.items[0];
      if (album) {
        stage = 'Album tracks';
        await this.catalog.tracks(album.id,0);
        steps.push(stage);
      }
      return {steps,artist,albumAvailable:Boolean(album)};
    } catch (error) {
      if (!(error instanceof SpotifyError)) throw error;
      return {steps,failedStage:error.stage ?? stage,status:error.status,error:error.code,retryAt:error.retryAt};
    }
  }
}

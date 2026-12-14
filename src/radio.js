import {SpotifyCatalog,SpotifyError,isSpotifyId,spotifyArtistId,spotifyLink,releasePageSize,trackPageSize} from './spotify-catalog.js';

export const isDiscordId = value => typeof value === 'string' && /^[1-9]\d{16,19}$/.test(value);
const scopePattern = /^(?:guild|user):[1-9]\d{16,19}$/;
const stationRequest = 'https://radio.internal/station';
const playback = 'planned';
const offsetValid = (offset, size) => Number.isInteger(offset) && offset >= 0 && offset <= 10000 && offset % size === 0;

export function radioStationScope(interaction, userId) {
  if (isDiscordId(interaction.guild_id)) return 'guild:' + interaction.guild_id;
  if (isDiscordId(userId)) return 'user:' + userId;
}

export async function radioRequest(env, scope, action, options = {}) {
  if (!env.RADIO || !scope) return {error:'storage'};
  try {
    const stub = env.RADIO.get(env.RADIO.idFromName('rotodex-radio'));
    const response = await stub.fetch(stationRequest,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...options,action,scope}),
    });
    return response.ok ? await response.json() : {error:'storage'};
  } catch {
    return {error:'storage'};
  }
}

export class RotoDexRadio {
  constructor(state, env, catalog = new SpotifyCatalog(env,state.storage)) {
    this.storage = state.storage;
    this.catalog = catalog;
    this.defaultArtistId = spotifyArtistId(env.SPOTIFY_ARTIST_ID);
  }

  async fetch(request) {
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/station') return new Response(null,{status:404});
    const input = await request.json().catch(() => null);
    if (!input || typeof input.scope !== 'string' || !scopePattern.test(input.scope)) return new Response(null,{status:400});
    const key = 'radio-station:' + input.scope;
    const config = await this.storage.get(key) ?? {};
    try {
      switch (input.action) {
        case 'status':
          return Response.json({
            spotifyConfigured:this.catalog.configured,
            artistId:config.artistId ?? this.defaultArtistId,
            voiceChannelId:config.voiceChannelId,
            playback,
          });
        case 'configure':
          return Response.json(await this.#configure(key,input));
        case 'artist':
          return Response.json(await this.#catalog(config,input));
        case 'playback':
          return Response.json({tracks:await this.catalog.playback(input.selection)});
        case 'test':
          return Response.json(await this.#test(config));
        default:
          return new Response(null,{status:400});
      }
    } catch (error) {
      if (!(error instanceof SpotifyError)) return new Response(null,{status:503});
      return Response.json({error:error.code,retryAt:error.retryAt});
    }
  }

  async #configure(key,{scope,artistId,voiceChannelId}) {
    if ((artistId === undefined && voiceChannelId === undefined) ||
      (artistId != null && !isSpotifyId(artistId)) ||
      (voiceChannelId !== undefined && (!scope.startsWith('guild:') || (voiceChannelId !== null && !isDiscordId(voiceChannelId))))) {
      return {error:'invalid'};
    }
    if (artistId) await this.catalog.artist(artistId);
    const saved = await this.storage.transaction(async transaction => {
      const config = await transaction.get(key) ?? {};
      if (artistId === null) delete config.artistId;
      else if (artistId !== undefined) config.artistId = artistId;
      if (voiceChannelId === null) delete config.voiceChannelId;
      else if (voiceChannelId !== undefined) config.voiceChannelId = voiceChannelId;
      if (Object.keys(config).length) await transaction.put(key,config);
      else await transaction.delete(key);
      return config;
    });
    return {artistId:saved.artistId ?? this.defaultArtistId,voiceChannelId:saved.voiceChannelId,playback};
  }

  async #catalog(config,{releaseOffset = 0,albumId,trackOffset = 0}) {
    if (!offsetValid(releaseOffset,releasePageSize) || !offsetValid(trackOffset,trackPageSize) ||
      (albumId !== undefined && !isSpotifyId(albumId))) throw new SpotifyError('invalid');
    const id = config.artistId ?? this.defaultArtistId ?? await this.catalog.findDefaultArtist();
    const artist = await this.catalog.artist(id);
    const releases = await this.catalog.releases(id,releaseOffset);
    const album = albumId ? releases.items.find(item => item.id === albumId) : releases.items[0];
    if (albumId && !album) throw new SpotifyError('stale_release');
    const tracks = album ? await this.catalog.tracks(album.id,trackOffset) : null;
    return {artist,releases,album,tracks,releaseOffset,trackOffset};
  }

  async #test(config) {
    const steps = [];
    let stage = 'Spotify authentication';
    try {
      await this.catalog.checkAuthentication();
      steps.push(stage);
      const configuredId = config.artistId ?? this.defaultArtistId;
      let id = configuredId;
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

export const stationArtistLink = id => isSpotifyId(id) ? spotifyLink('artist',id) : undefined;

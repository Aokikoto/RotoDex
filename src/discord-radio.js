import {isDiscordId,radioRequest,radioStationScope,stationArtistLink} from './radio.js';
import {spotifyArtistId} from './spotify-catalog.js';

const color = 0x27C7E8;
const clip = (text,limit) => text.length > limit ? text.slice(0,limit-1) + '…' : text;
const escape = text => text.replace(/[\\*_~`|[\]()<>]/g,'\\$&');
const errors = {
  auth:'Spotify rejected the application credentials. Check the Spotify Developer Dashboard and the Worker secrets.',
  unconfigured:'Spotify credentials are missing from the Worker.',
  forbidden:'Spotify denied this endpoint for the configured app. Check its Personal Web API access.',
  bad_request:'Spotify could not process the catalog request. Check the artist and market configuration.',
  artist_unresolved:'Spotify did not return an exact match for The Zame. Supply the confirmed artist link in `/radio configure`.',
  ambiguous_artist:'Spotify returned multiple profiles for The Zame. Supply the confirmed artist link in `/radio configure`.',
  not_found:'Spotify could not find that catalog item in the current market.',
  invalid:'Choose a valid Spotify artist and a voice channel in this server.',
  stale_release:'The artist or release list has changed. Open a fresh `/radio artist` card.',
  storage:'Radio configuration is temporarily unavailable.',
  network:'The Worker could not reach Spotify.',
  timeout:'Spotify’s request timed out. Try again in a moment.',
  upstream:'Spotify returned a service error. Try again in a moment.',
  response:'Spotify returned an unexpected response.',
};
const actions = ['status','artist','configure','test'];

export const radioCommand = {
  name:'radio',
  description:'Browse music and configure RotoDex Radio',
  type:1,
  options:[
    {name:'status',description:'Show radio configuration and playback status',type:1},
    {name:'artist',description:'Browse the station artist’s Spotify releases and tracks',type:1},
    {name:'configure',description:'Save the Spotify artist or a future voice channel',type:1,options:[
      {name:'artist',description:'Spotify artist link, URI, ID, or “default” to reset',type:3,max_length:150},
      {name:'voice_channel',description:'Voice channel to save for future playback',type:7,channel_types:[2]},
      {name:'clear_voice',description:'Remove the saved voice channel',type:5},
    ]},
    {name:'test',description:'Check access to Spotify artist, release, and track data',type:1},
  ],
};

function response(title, description, extra = {}, components = []) {
  return {
    embeds:[{title,description,color,footer:{text:'RotoDex • Radio'},...extra}],
    allowed_mentions:{parse:[]},
    components,
  };
}

function spotifyBrand(origin,url) {
  return {
    name:'Spotify',
    url,
    icon_url:origin + '/radio/spotify-icon-white.png',
  };
}

function reason(data) {
  if (data.error === 'quota' || data.error === 'rate') {
    const retry = Number.isFinite(data.retryAt) ? ' Try again <t:' + Math.ceil(data.retryAt / 1000) + ':R>.' : '';
    return (data.error === 'quota' ? 'The Spotify app has reached its request quota.' : 'Spotify is temporarily rate limiting radio requests.') + retry;
  }
  return errors[data.error] ?? 'Spotify’s catalog is temporarily unavailable. Try again in a moment.';
}

const selected = interaction => interaction.data?.options?.find(option => option.type === 1);

export const isRadioPrivateResponse = interaction => ['configure','test'].includes(selected(interaction)?.name);

export function readRadioControl(data) {
  if (typeof data?.custom_id !== 'string' || !data.custom_id.startsWith('rd-radio:')) return undefined;
  const releases = data.custom_id.match(/^rd-radio:releases:(\d{1,5})$/);
  const tracks = data.custom_id.match(/^rd-radio:tracks:(\d{1,5}):([A-Za-z0-9]{22})$/);
  if (data.component_type !== 3 || data.values?.length !== 1) return {invalid:true};
  const value = data.values[0];
  if (releases && typeof value === 'string') {
    if (/^offset-\d{1,5}$/.test(value)) return {releaseOffset:Number(value.slice(7))};
    if (/^[A-Za-z0-9]{22}$/.test(value)) return {releaseOffset:Number(releases[1]),albumId:value};
  }
  if (tracks && typeof value === 'string' && /^offset-\d{1,5}$/.test(value)) {
    return {releaseOffset:Number(tracks[1]),albumId:tracks[2],trackOffset:Number(value.slice(7))};
  }
  return {invalid:true};
}

function dropdown(customId, placeholder, options) {
  return {type:1,components:[{type:3,custom_id:customId,placeholder,min_values:1,max_values:1,options}]};
}

function browseOptions(page, previous, next) {
  return [
    ...(page.previous !== null ? [{label:previous,value:'offset-' + page.previous}] : []),
    ...(page.next !== null ? [{label:next,value:'offset-' + page.next}] : []),
  ];
}

function duration(ms) {
  if (ms === null) return '';
  const seconds = Math.floor(ms / 1000);
  return ' · ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0');
}

function artistCard(data, origin) {
  const {artist,releases,album,tracks,releaseOffset} = data;
  const components = [];
  if (releases.items.length > 1 || releases.next !== null || releases.previous !== null) {
    const options = releases.items.map(release => ({
      label:clip(release.name,100),value:release.id,default:release.id === album?.id,
      ...(release.date ? {description:clip(release.date,100)} : {}),
    }));
    components.push(dropdown('rd-radio:releases:' + releaseOffset,'Choose a release',[
      ...options,...browseOptions(releases,'Earlier releases','More releases'),
    ]));
  }
  const trackOptions = tracks ? browseOptions(tracks,'Earlier tracks','More tracks') : [];
  if (trackOptions.length) {
    components.push(dropdown('rd-radio:tracks:' + releaseOffset + ':' + album.id,'Browse tracks',trackOptions));
  }
  const lines = tracks?.items.map(track => '- [' + escape(clip(track.name,150)) + '](' + track.url + ')' + duration(track.durationMs));
  const description = [
    '[' + escape(clip(artist.name,200)) + '](' + artist.url + ') on Spotify',
    lines?.length ? lines.join('\n') : album ? 'No tracks are available on this release in the configured market.'
      : 'No Spotify releases are available in the configured market.',
  ].join('\n\n');
  const url = album?.url ?? artist.url;
  const image = album?.image ?? artist.image;
  return response(album ? clip(album.name,256) : clip(artist.name,256),description,{
    url,author:spotifyBrand(origin,url),...(image ? {thumbnail:{url:image}} : {}),
  },components);
}

function configuration(data, prefix = '') {
  const artist = stationArtistLink(data.artistId);
  const lines = [
    prefix,
    data.spotifyConfigured === undefined ? '' : '**Spotify credentials** · ' + (data.spotifyConfigured ? 'Configured' : 'Missing'),
    '**Catalog artist** · ' + (artist ? '[Configured Spotify artist](' + artist + ')' : 'The Zame'),
    '**Voice channel** · ' + (data.voiceChannelId ? '<#' + data.voiceChannelId + '>' : 'None saved'),
    '**Voice playback** · Planned',
  ];
  return lines.filter(Boolean).join('\n');
}

function configOptions(interaction, command) {
  const get = name => command.options?.find(option => option.name === name)?.value;
  const artist = get('artist');
  const voice = get('voice_channel');
  const clear = get('clear_voice') === true;
  const artistId = typeof artist === 'string' && artist.trim().toLowerCase() === 'default' ? null : spotifyArtistId(artist);
  if ((artist !== undefined && artistId === undefined) || (clear && voice !== undefined)) return;
  if (voice !== undefined && (!isDiscordId(interaction.guild_id) || !isDiscordId(voice) ||
    interaction.data.resolved?.channels?.[voice]?.type !== 2)) return;
  if (clear && !isDiscordId(interaction.guild_id)) return;
  return {artistId,voiceChannelId:clear ? null : voice};
}

export async function radioResult(interaction, env, userId, origin, control) {
  const command = selected(interaction);
  const action = control ? 'artist' : command?.name;
  if (!actions.includes(action) || control?.invalid) return response('RotoDex Radio','Choose a radio command or open a fresh artist card.');
  const options = action === 'configure' ? configOptions(interaction,command) : control;
  if (action === 'configure' && (!options || (options.artistId === undefined && options.voiceChannelId === undefined))) {
    return response('RotoDex Radio — Configuration','Supply a Spotify artist link or choose a voice channel in this server. Use “default” to restore the station artist.');
  }
  const data = await radioRequest(env,radioStationScope(interaction,userId),action,options);
  if (action === 'test') {
    const title = 'RotoDex Radio — Spotify test';
    const checked = data.steps?.map(step => '- ' + step + ' available').join('\n');
    if (data.error) {
      const status = Number.isInteger(data.status) ? ' · HTTP ' + data.status : '';
      const failed = data.failedStage ? '**Failed check** · ' + data.failedStage + status : '';
      return response(title,[checked,failed,reason(data)].filter(Boolean).join('\n\n'));
    }
    return response(title,[checked,data.albumAvailable ? '' : 'No release is available to test album tracks in this market.'].filter(Boolean).join('\n\n'),{
      url:data.artist.url,author:spotifyBrand(origin,data.artist.url),
    });
  }
  if (data.error) return response('RotoDex Radio',reason(data));
  if (action === 'artist') return artistCard(data,origin);
  return response('RotoDex Radio — ' + (action === 'configure' ? 'Configuration' : 'Status'),
    configuration(data,action === 'configure' ? 'Station settings saved.' : ''));
}

import {isDiscordId,radioRequest} from './radio.js';
import {radioSoundtrackChoices,radioVoiceAction,voiceTrack} from './radio-voice.js';
import {soundtrackGameBadge,soundtrackGameCover} from './game-covers.js';
import {gameTag} from './discord-game-tags.js';
import {readEditionEmojiIds} from './discord-edition-emojis.js';
import {linkedPlaylist,soundtrackSelection,spotifyReference,spotifySelection,youtubeReference,youtubeSelection} from '../voice-player/selection.mjs';

const color = 0x27C7E8;
const clip = (text,limit) => text.length > limit ? text.slice(0,limit-1) + '…' : text;
const escape = text => text.replace(/[\\*_~`|[\]()<>]/g,'\\$&');
const errors = {
  auth:'Spotify rejected the application credentials. Check the Spotify Developer Dashboard and the Worker secrets.',
  unconfigured:'Spotify credentials are missing from the Worker.',
  forbidden:'Spotify denied this endpoint for the configured app. Check its Personal Web API access.',
  bad_request:'Spotify could not process the catalog request. Check the artist and market configuration.',
  artist_unresolved:'Spotify did not return an exact match for The Zame.',
  ambiguous_artist:'Spotify returned multiple profiles for The Zame.',
  not_found:'Spotify could not find that catalog item in the current market.',
  invalid:'Choose a valid Spotify catalog item.',
  stale_release:'The artist or release list has changed. Open a fresh `/radio artist` card.',
  storage:'The radio catalog is temporarily unavailable.',
  network:'The Worker could not reach Spotify.',
  timeout:'Spotify’s request timed out. Try again in a moment.',
  upstream:'Spotify returned a service error. Try again in a moment.',
  response:'Spotify returned an unexpected response.',
};
const actions = ['status','queue','artist','test','play','stop'];
const voiceStatus = {
  offline:'Player offline',
  idle:'Ready',
  connecting:'Preparing playback',
  loading:'Opening the next track',
  playing:'Playing',
  paused:'Paused',
  waiting:'Waiting for a new queue',
  'left-idle':'Left after five minutes without playback',
  'left-alone':'Left after five minutes without listeners',
  'gateway-offline':'Discord Gateway unavailable',
  'join-failed':'Could not join voice',
  'play-failed':'Could not play the audio',
  'track-missing':'Audio file unavailable',
  'playlist-missing':'No recordings are installed for this Spotify playlist',
  'library-empty':'No game soundtrack folders with audio files are installed on the voice player',
  'soundtrack-game-missing':'That game’s soundtrack is unavailable. Choose a game from the suggestions',
  'soundtrack-game-ambiguous':'Several soundtracks have that name. Choose a game from the suggestions',
  'soundtrack-track-ambiguous':'Several soundtrack tracks have that name. Choose a track from the suggestions',
  'youtube-no-match':'No matching playable audio on YouTube',
  'youtube-unavailable':'The voice player could not open the YouTube stream',
  'youtube-sign-in':'YouTube asked the voice host to sign in',
  'youtube-lookup-unavailable':'Could not search YouTube for a matching upload',
  'lavalink-unavailable':'The voice player could not connect to Lavalink',
};

const linkPlayOptions = [
  {name:'track',description:'Track or playlist link from YouTube or Spotify',type:3,max_length:250,autocomplete:true,required:true},
  {name:'repeat',description:'Loop the playback queue',type:5},
];

export const radioPlayCommand = {name:'play',description:'Play a music link or add it to the queue',type:1,options:linkPlayOptions};
export const radioQueueCommand = {name:'queue',description:'Show the track playing and the upcoming radio queue',type:1};

export const radioCommand = {
  name:'radio',
  description:'Play game soundtracks and browse music',
  type:1,
  options:[
    {name:'dashboard',description:'Open the RotoDex Radio dashboard',type:1},
    {name:'status',description:'Show the current track and radio controls',type:1},
    {name:'queue',description:'Show the current track and what’s coming up next',type:1},
    {name:'artist',description:'Browse the radio artist’s Spotify releases and tracks',type:1},
    {name:'test',description:'Check access to Spotify artist, release, and track data',type:1},
    {name:'play',description:'Queue game soundtracks. Leave both options blank to shuffle all games.',type:1,options:[
      {name:'game',description:'Soundtrack to play in album order',type:3,max_length:100,autocomplete:true},
      {name:'track',description:'Start the soundtrack at this track',type:3,max_length:100,autocomplete:true},
    ]},
    {name:'stop',description:'Stop radio playback and leave the voice channel',type:1},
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

const selected = ({data}) => ['play','queue'].includes(data?.name) ? data : data?.options?.find(option => option.type === 1);

export function radioDashboardMessage(interaction,origin) {
  if (interaction.data?.name !== 'radio' || selected(interaction)?.name !== 'dashboard') return;
  return {
    flags:64,
    allowed_mentions:{parse:[]},
    components:[{type:1,components:[
      {type:2,style:5,label:'Open Dashboard',url:origin+'/radio/#radio'},
    ]}],
  };
}

export function radioPlayChoices(interaction,env) {
  const command = selected(interaction);
  const focus = command?.options?.find(option => option.focused);
  if (command?.name !== 'play' || typeof focus?.value !== 'string') return [];
  if (interaction.data.name === 'radio') {
    const game = command.options.find(option => option.name === 'game' && !option.focused)?.value;
    return radioSoundtrackChoices(env,interaction.guild_id,focus.name,focus.value,game);
  }
  const track = focus.value;
  const spotify = spotifySelection(track);
  if (spotify) return [{name:linkedPlaylist(spotify) ? 'Use this Spotify playlist' : 'Use this Spotify track',value:spotify}];
  const youtube = youtubeSelection(track);
  if (youtube && youtube.length <= 100) return [{name:linkedPlaylist(youtube) ? 'Use this YouTube playlist' : 'Use this YouTube track',value:youtube}];
  const prefix = track.trim().toLowerCase();
  return prefix && 'test'.startsWith(prefix) ? [{name:'Test tone',value:'test'}] : [];
}

export const isRadioPrivateResponse = interaction => ['test','play','queue','stop'].includes(selected(interaction)?.name);

export function readRadioControl(data) {
  if (typeof data?.custom_id !== 'string' || !data.custom_id.startsWith('rd-radio:')) return undefined;
  const voice = data.custom_id.match(/^rd-radio:voice:(play|pause|resume|skip|stop|repeat|shuffle|status|queue)(:now-playing)?$/);
  if (voice && data.component_type === 2) return {voiceAction:voice[1],nowPlaying:Boolean(voice[2])};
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
  return ' · ' + timecode(ms / 1000);
}

function timecode(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds) % 60).padStart(2,'0');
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

function trackLabel(track,video,title) {
  const spotify = spotifyReference(track);
  const youtube = youtubeReference(track);
  const id = video ?? (youtube?.kind === 'video' ? youtube.id : undefined);
  const label = title ? escape(title) : id ? 'YouTube track' : spotify ? 'Spotify track'
    : track === 'test' ? 'Test tone' : track ? escape(track) : '';
  if (id) return '[' + label + '](https://www.youtube.com/watch?v=' + id + ')' +
    (spotify?.kind === 'track' ? ' · [Spotify](https://open.spotify.com/track/' + spotify.id + ')' : '');
  if (spotify?.kind === 'track') return '[' + label + '](https://open.spotify.com/track/' + spotify.id + ')';
  return label;
}

function soundtrackTrackLabel({track,video,title,album},emojiIds) {
  const badge = gameTag(soundtrackGameBadge(album),emojiIds);
  return [badge,trackLabel(track,video,title)].filter(Boolean).join(' ');
}

function nextTrackLine(live,emojiIds) {
  const next = live?.upNext?.[0];
  return next ? '**Up next** · ' + soundtrackTrackLabel(next,emojiIds) : '';
}

const radioControls = {
  play:['▶️','Play'],pause:['⏸️','Pause'],resume:['▶️','Resume'],skip:['⏭️','Skip'],stop:['⏹️','Stop'],
  shuffle:['🔀','Shuffle'],queue:['📋','Queue'],repeat:['🔁','Repeat Queue'],status:['🔄','Refresh'],
};

function voiceButtons(live,nowPlaying = false) {
  const state = live?.state;
  const ready = state === 'playing' || state === 'paused';
  const active = ready || state === 'connecting' || state === 'loading';
  const upcoming = live?.upcoming ?? Math.max(0,(live?.trackCount ?? 1)-1);
  const button = (action,style,disabled) => {
    const [emoji,label] = radioControls[action];
    return {
      type:2,custom_id:'rd-radio:voice:'+action+(nowPlaying ? ':now-playing' : ''),label,style,disabled,emoji:{name:emoji},
    };
  };
  const transport = state === 'paused' ? button('resume',2,false)
    : !nowPlaying && !active ? button('play',1,state === 'offline')
    : button('pause',2,state !== 'playing');
  return [
    [transport,button('skip',2,!(ready && live.controls && upcoming > 0)),button('stop',4,!active && state !== 'waiting')],
    [
      button('shuffle',2,!(ready && live.queueShuffle && upcoming > 1)),
      button('queue',1,false),
      button('repeat',live?.repeat ? 1 : 2,!(active && live?.controls)),
      button('status',2,false),
    ],
  ].map(components => ({type:1,components}));
}

const radioText = content => ({type:10,content});
const radioDivider = {type:14,divider:true,spacing:1};

function radioCard(components) {
  // Discord requires old embeds to be cleared when an existing message switches to components.
  return {
    flags:32768,content:null,embeds:[],allowed_mentions:{parse:[]},
    components:[{type:17,accent_color:color,components}],
  };
}

export function radioNowPlayingCard(live,notice,emojiIds) {
  const track = live.title || (live.video ? 'YouTube track' : live.track || 'Radio track');
  const heading = live.state === 'paused' ? 'Paused' : live.state === 'loading' ? 'Loading next track' : 'Now playing';
  const details = [
    '**RotoDex Radio** · '+heading,
    '### '+soundtrackTrackLabel({...live,title:clip(track,256)},emojiIds),
    live.album ? escape(live.album) : '',
    isDiscordId(live.requesterId) ? 'Queued by <@'+live.requesterId+'>' : '',
    isDiscordId(live.channelId) ? 'Voice channel <#'+live.channelId+'>' : '',
  ].filter(Boolean).join('\n');
  const upcoming = live.upcoming ?? Math.max(0,(live.trackCount ?? 1)-1);
  const summary = '**Upcoming** '+upcoming+' · **Repeat Queue** '+(live.repeat ? 'On' : 'Off');
  const thumbnail = live.video ? 'https://i.ytimg.com/vi/'+live.video+'/hqdefault.jpg' : soundtrackGameCover(live.album,live.track);
  const detailsText = radioText(details);
  const trackSection = thumbnail ? {
    type:9,components:[detailsText],accessory:{type:11,media:{url:thumbnail},description:clip(track,256)+' artwork'},
  } : detailsText;
  return radioCard([
    trackSection,
    radioDivider,
    radioText([nextTrackLine(live,emojiIds),summary,notice].filter(Boolean).join('\n')),
    ...voiceButtons(live,true),
  ]);
}

function voiceCard(live,notice,emojiIds) {
  const state = live?.state;
  const active = ['playing','paused','connecting','loading'].includes(state);
  const spotifyInput = spotifyReference(live?.selection);
  const spotifyFailed = spotifyInput && ['youtube-no-match','youtube-unavailable','youtube-sign-in','youtube-lookup-unavailable','lavalink-unavailable'].includes(state);
  const label = soundtrackTrackLabel(live ?? {},emojiIds);
  const summary = [
    '**Voice playback** · ' + (voiceStatus[state] ?? 'Unavailable'),
    isDiscordId(live?.channelId) ? '**Voice channel** · <#'+live.channelId+'>' : '',
    label && active ? '**Track** · ' + label : '',
    ['playing','paused'].includes(state) && Number.isSafeInteger(live.audioProcessedMs)
      ? '**Audio processed** · ' + (live.audioProcessedMs / 1000).toFixed(1) + ' s at last check' : '',
    nextTrackLine(live,emojiIds),
    spotifyFailed ? '**Requested** · Spotify ' + spotifyInput.kind : '',
    spotifyFailed ? '**Audio source** · YouTube' : '',
    notice,
  ].filter(Boolean).join('\n');
  return radioCard([radioText('## RotoDex Radio\n'+summary),radioDivider,...voiceButtons(live)]);
}

function queueCard(live) {
  if (!live.upNext && !live.pending) {
    const message = live.state === 'offline' ? voiceNotice(live.state)
      : ['playing','paused','connecting','loading'].includes(live.state) ? voiceNotice('queue-update-required')
      : 'The queue is empty. Use `/play` with a music link or `/radio play` for game soundtracks.';
    return response('RotoDex Radio · Queue',message);
  }
  const lines = [];
  const current = trackLabel(live.track,live.video,live.title);
  if (current && ['playing','paused'].includes(live.state)) lines.push('**'+(live.state === 'paused' ? 'Paused' : 'Now playing')+'** · '+current);
  const upcoming = live.upcoming ?? 0;
  if (upcoming) {
    lines.push('', '**Upcoming · '+upcoming+'**');
    for (const [i,item] of (live.upNext ?? []).entries()) lines.push((i+1)+'. '+trackLabel(item.track,undefined,item.title));
    if (upcoming > (live.upNext?.length ?? 0)) lines.push('…and '+(upcoming-(live.upNext?.length ?? 0))+' more');
  } else lines.push('No tracks are waiting in the queue.');
  if (live.pending) lines.push('', 'Loading '+live.pending+' queued '+(live.pending === 1 ? 'request' : 'requests')+'…');
  if (live.queueNotice?.error) lines.push('', voiceStatus[live.queueNotice.error]);
  if (live.queueNotice?.limited) {
    const added = live.queueNotice.added;
    lines.push('', added ? 'Queue limit reached. Added '+added+' '+(added === 1 ? 'track' : 'tracks')+' from the request.'
      : voiceNotice('queue-full'));
  }
  return response('RotoDex Radio · Queue',lines.join('\n').trim());
}

function voiceNotice(state) {
  const messages = {
    connecting:'Joining your voice channel.',
    'not-in-voice':'Join a voice channel in this server before starting playback.',
    'gateway-offline':'RotoDex is waiting for Discord voice information. Try again in a moment.',
    stopped:'Stopped playback and left the channel.',
    busy:'The player is already in use in another voice channel.',
    offline:'The voice player is offline.',
    idle:'There’s no active radio playback in this server.',
    skipping:'Skipping to the next track.',
    shuffling:'Shuffling the upcoming tracks. Open `/queue` to see the new order.',
    unavailable:'These controls need the current voice player.',
    'no-next-track':'There are no upcoming tracks.',
    'too-few-to-shuffle':'Add at least two upcoming tracks to shuffle the queue.',
    'music-update-required':'Update the voice player to queue music from other artists.',
    'shuffle-update-required':'Update the voice player to shuffle the queue.',
    'queue-update-required':'Update the Droplet’s voice player to use the live queue.',
    'queue-adding':'Adding to the queue. Check `/queue` for the imported tracks.',
    'queue-loading':'Several playlists or tracks are loading. Check `/queue` in a moment.',
    'queue-full':'The queue is full. Try again after some tracks have played.',
    'update-required':'Update the Droplet’s voice player to stream music.',
    'soundtrack-update-required':'Update the Droplet’s voice player to play game soundtracks.',
    'voice-channel-forbidden':'RotoDex needs permission to connect to your voice channel.',
    'voice-request-rejected':'The voice bridge could not start this request. Try again in a moment.',
  };
  return messages[state] ?? '';
}

async function voiceResult(interaction,env,userId,command) {
  const title = 'RotoDex Radio — Voice';
  const guildId = interaction.guild_id;
  if (!isDiscordId(guildId)) return response(title,'Run this command in the Discord server with the voice channel.');
  if (command.name === 'queue') return queueCard(await radioVoiceAction(env,'status',guildId));
  if (command.name === 'stop') {
    const result = await radioVoiceAction(env,'stop',guildId);
    return response(title,voiceNotice(result.state));
  }
  const option = name => command.options?.find(option => option.name === name)?.value;
  const selection = option('track');
  const soundtrack = interaction.data.name === 'radio' ? {game:option('game'),track:selection} : undefined;
  const track = soundtrack ? undefined : spotifySelection(selection) ?? youtubeSelection(selection) ?? selection;
  const repeat = option('repeat') === true;
  if (soundtrack ? !soundtrackSelection(soundtrack) : !voiceTrack(track)) {
    return response(title,soundtrack ? 'Choose a game or track from the soundtrack suggestions.' : 'Paste a YouTube or Spotify track or playlist link.');
  }
  let tracks;
  const spotify = spotifyReference(track);
  if (spotify) {
    const voice = await radioVoiceAction(env,'requester-voice',guildId,{requesterId:userId});
    if (voice.state !== 'ready') return response(title,voiceNotice(voice.state));
    const queue = await radioRequest(env,'playback',{selection:track});
    if (queue.error) {
      const restricted = spotify.kind === 'playlist' && ['forbidden','not_found'].includes(queue.error);
      return response(title,restricted ? 'Spotify didn’t give the app access to that playlist. A YouTube playlist or an individual Spotify track will work where a matching recording is available.' : reason(queue));
    }
    if (!queue.tracks?.length) return response(title,'Spotify returned no playable music tracks for this link.');
    tracks = queue.tracks;
  }
  const result = await radioVoiceAction(env,'play',guildId,{track,repeat,tracks,
    textChannelId:interaction.channel_id ?? interaction.channel?.id,requesterId:userId,soundtrack,
  });
  if (result.state === 'connecting') {
    const details = soundtrack ? 'Preparing game soundtrack playback in <#'+result.channelId+'>.'
      : spotify ? 'Spotify link accepted. Looking for matching YouTube audio for <#'+result.channelId+'>.'
      : 'Preparing playback in <#'+result.channelId+'>.';
    return response(title,details+' Open `/radio status` to see the current track.');
  }
  return response(title,voiceNotice(result.state));
}

function readVoiceCard(interaction,env) {
  return Promise.all([
    radioVoiceAction(env,'status',interaction.guild_id,{includeNextTrack:true}),
    readEditionEmojiIds(env,interaction.application_id),
  ]);
}

async function voiceButtonResult(interaction,env,userId,{voiceAction:action,nowPlaying}) {
  const guildId = interaction.guild_id;
  if (!isDiscordId(guildId)) return response('RotoDex Radio','Open the radio controls in a Discord server.');
  if (action === 'queue') return queueCard(await radioVoiceAction(env,'status',guildId));
  const isNowPlaying = nowPlaying || interaction.message?.embeds?.some(embed => embed.footer?.text === 'RotoDex • Radio' &&
    (['Now playing','Paused'].includes(embed.author?.name) || embed.title === 'RotoDex Radio · Now playing'));
  let notice;
  if (action !== 'status') {
    const result = await radioVoiceAction(env,action,guildId,{
      textChannelId:interaction.channel_id ?? interaction.channel?.id,requesterId:userId,soundtrack:action === 'play' ? {} : undefined,
    });
    notice = voiceNotice(result.state);
  }
  const [live,emojiIds] = await readVoiceCard(interaction,env);
  return isNowPlaying && ['playing','paused','loading'].includes(live.state) ? radioNowPlayingCard(live,notice,emojiIds)
    : voiceCard(live,notice,emojiIds);
}

export async function radioResult(interaction, env, userId, origin, control) {
  if (control?.voiceAction) return voiceButtonResult(interaction,env,userId,control);
  const command = selected(interaction);
  const action = control ? 'artist' : command?.name;
  if (!actions.includes(action) || control?.invalid) return response('RotoDex Radio','Choose a radio command or open a fresh artist card.');
  if (['play','queue','stop'].includes(action)) return voiceResult(interaction,env,userId,command);
  if (action === 'status') {
    if (!isDiscordId(interaction.guild_id)) return response('RotoDex Radio','Run this command in the Discord server with the voice channel.');
    const [live,emojiIds] = await readVoiceCard(interaction,env);
    return voiceCard(live,undefined,emojiIds);
  }
  const data = await radioRequest(env,action,control);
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
  return artistCard(data,origin);
}

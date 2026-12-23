import {linkedPlaylist,radioQueuePreview,soundtrackCoverMaxBytes,soundtrackSelection,soundtrackText,spotifyReference,validVideoId,voiceTrack,youtubeReference} from '../voice-player/selection.mjs';

const voicePath = '/api/radio/voice';
const controlPath = '/radio-voice/control';
const encode = new TextEncoder();
const maxSkew = 30_000;
const leaveDelay = 5 * 60_000;
// Installed players can still include JPEG data in playback events.
const maxPlaybackMessage = Math.ceil(soundtrackCoverMaxBytes / 3) * 4 + 2048;
const detailedAudioErrors = new Set(['youtube-sign-in','youtube-lookup-unavailable','lavalink-unavailable']);
const soundtrackErrors = ['library-empty','soundtrack-game-missing','soundtrack-game-ambiguous','soundtrack-track-ambiguous'];
const queueErrors = new Set(['track-missing','playlist-missing','play-failed','youtube-no-match','youtube-unavailable',...soundtrackErrors,...detailedAudioErrors]);
const requestId = value => typeof value === 'string' && /^[0-9a-f-]{36}$/.test(value);
const discordId = value => typeof value === 'string' && /^[1-9]\d{16,19}$/.test(value);
export {voiceTrack};

function bytes(hex) {
  return Uint8Array.from(hex.match(/../g),part => parseInt(part,16));
}

export function voiceSignatureMessage(timestamp,nonce) {
  return 'rotodex-radio-voice-v1\n' + timestamp + '\n' + nonce;
}

export const voiceBridgePath = voicePath;

async function authenticate(request,key,now) {
  if (!/^[0-9a-f]{64}$/.test(key ?? '')) return null;
  const stamp = request.headers.get('X-Radio-Timestamp');
  const nonce = request.headers.get('X-Radio-Nonce');
  const sig = request.headers.get('X-Radio-Signature');
  if (!/^\d{13}$/.test(stamp ?? '') || Math.abs(now - Number(stamp)) > maxSkew ||
      !requestId(nonce) || !/^[0-9a-f]{128}$/.test(sig ?? '')) return null;
  try {
    const publicKey = await crypto.subtle.importKey('raw',bytes(key),'Ed25519',false,['verify']);
    return await crypto.subtle.verify('Ed25519',publicKey,bytes(sig),
      encode.encode(voiceSignatureMessage(stamp,nonce))) ? nonce : null;
  } catch {
    return null;
  }
}

function presence(env) {
  return env.PRESENCE?.get(env.PRESENCE.idFromName('rotodex-gateway'));
}

export function connectRadioVoice(request,env) {
  if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
    return new Response(null,{status:426});
  }
  return presence(env)?.fetch(request) ?? new Response(null,{status:503});
}

async function voiceRequest(env,input,fallback) {
  try {
    const response = await presence(env)?.fetch('https://presence.internal' + controlPath,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(input),
    });
    return response?.ok ? await response.json() : fallback;
  } catch {
    return fallback;
  }
}

async function discordRequesterVoice(env,guildId,requesterId) {
  if (!discordId(guildId) || !discordId(requesterId)) return {state:'voice-request-rejected'};
  if (!env.DISCORD_BOT_TOKEN) return {state:'gateway-offline'};
  try {
    const response = await fetch('https://discord.com/api/v10/guilds/'+guildId+'/voice-states/'+requesterId,{
      headers:{Authorization:'Bot '+env.DISCORD_BOT_TOKEN},
      redirect:'error',
      signal:AbortSignal.timeout(5000),
    });
    if (response.status === 403) return {state:'voice-channel-forbidden'};
    const voice = await response.json();
    if (response.status === 404 && voice?.code === 10065) return {state:'not-in-voice'};
    if (response.ok && voice?.user_id === requesterId && (voice.guild_id === undefined || voice.guild_id === guildId)) {
      if (discordId(voice.channel_id)) return {state:'ready',channelId:voice.channel_id};
      if (voice.channel_id === null) return {state:'not-in-voice'};
    }
  } catch {
    // The Worker can retry a voice lookup on the next playback request.
  }
  return {state:'gateway-offline'};
}

export async function radioVoiceAction(env,action,guildId,{track,repeat,tracks,textChannelId,requesterId,soundtrack,includeNextTrack} = {}) {
  const soundtrackPlay = action === 'play' && soundtrack !== undefined;
  const input = {action:soundtrackPlay ? 'soundtrack-play' : action,
    guildId,track,repeat,tracks,textChannelId,requesterId,soundtrack,includeNextTrack};
  const offline = {state:'offline'};
  const result = await voiceRequest(env,input,offline);
  if (result.state !== 'invalid' || !['play','requester-voice'].includes(action)) return result;

  // A running bridge can still be on the previous deployment and expect a channel ID.
  const voice = await discordRequesterVoice(env,guildId,requesterId);
  if (voice.state !== 'ready' || action === 'requester-voice') return voice;
  const retry = await voiceRequest(env,{...input,channelId:voice.channelId},offline);
  if (retry.state === 'invalid') return {state:'voice-request-rejected'};
  return retry.state === 'connecting' ? {channelId:voice.channelId,...retry} : retry;
}

export async function radioDashboardRequest(env,requesterId,request) {
  const result = await voiceRequest(env,{action:'dashboard',requesterId,request},{state:'offline'});
  return result.state === 'invalid' ? {state:'dashboard-update-required'} : result;
}

export function radioSoundtrackChoices(env,guildId,field,query,game) {
  return voiceRequest(env,{action:'soundtrack-choices',guildId,field,query,game},[]);
}

function trackTitle(value) {
  return typeof value === 'string' ? value.replace(/[\x00-\x1f]/g,' ').slice(0,140) : undefined;
}

function trackDuration(value) {
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

function elapsedSeconds(session) {
  return ((session.elapsedMs ?? 0) + (session.clockStartedAt === undefined ? 0 : Math.max(0,Date.now()-session.clockStartedAt))) / 1000;
}

export class RadioVoiceBridge {
  constructor(publicKey,sendGateway,announce,gatewayReady = () => true) {
    this.publicKey = publicKey;
    this.sendGateway = sendGateway;
    this.gatewayReady = gatewayReady;
    this.announce = announce;
    this.socket = null;
    this.playerVersion = 0;
    this.queues = false;
    this.timing = false;
    this.queueShuffle = false;
    this.anyArtist = false;
    this.audioProgress = false;
    this.soundtracks = false;
    this.choiceRequests = new Map();
    this.dashboardRequests = new Map();
    this.dashboard = false;
    this.dashboardQueueControls = false;
    this.dashboardPlayNext = false;
    this.multiGuild = false;
    this.sessions = new Map();
    this.recentSessions = new Map();
    this.nonces = new Map();
    this.guildVoices = new Map();
    this.voiceNames = new Map();
  }

  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === controlPath && request.method === 'POST') {
      const input = await request.json().catch(() => null);
      if (input?.action === 'dashboard') return Response.json(await this.#dashboard(input.requesterId,input.request));
      if (input?.action === 'status' && input.includeNextTrack === true) return Response.json(await this.statusWithNextTrack(input.guildId));
      return Response.json(input?.action === 'soundtrack-choices' ? await this.soundtrackChoices(input) : this.control(input));
    }
    if (path !== voicePath || request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response(null,{status:404});
    }
    const now = Date.now();
    const nonce = await authenticate(request,this.publicKey,now);
    if (!nonce) return new Response(null,{status:401});
    for (const [used,expires] of this.nonces) if (expires <= now) this.nonces.delete(used);
    if (this.nonces.has(nonce)) return new Response(null,{status:401});
    this.nonces.set(nonce,now + 2 * maxSkew);
    if (this.socket) this.disconnect(this.socket);
    const [client,server] = Object.values(new WebSocketPair());
    this.socket = server;
    this.playerVersion = 1;
    this.queues = false;
    this.timing = false;
    this.queueShuffle = false;
    this.anyArtist = false;
    this.audioProgress = false;
    this.soundtracks = false;
    this.dashboard = false;
    this.dashboardQueueControls = false;
    this.dashboardPlayNext = false;
    this.multiGuild = false;
    this.audioBackend = undefined;
    for (const [guildId,last] of this.recentSessions) {
      if (last.state === 'offline') this.recentSessions.delete(guildId);
    }
    server.accept();
    server.addEventListener('message',event => {
      if (this.socket === server) this.message(event.data);
    });
    server.addEventListener('close',() => this.disconnect(server));
    server.addEventListener('error',() => this.disconnect(server));
    return new Response(null,{status:101,webSocket:client});
  }

  send(data) {
    try {
      this.socket?.send(JSON.stringify(data));
      return Boolean(this.socket);
    } catch {
      this.disconnect(this.socket);
      return false;
    }
  }

  soundtrackChoices({guildId,field,game,query}) {
    if (!this.soundtracks || !discordId(guildId) || !['game','track'].includes(field) ||
      !soundtrackText(query) || (game !== undefined && !soundtrackText(game)) || this.choiceRequests.size >= 32) return [];
    const id = crypto.randomUUID();
    return new Promise(resolve => {
      const finish = choices => {
        clearTimeout(timer);
        this.choiceRequests.delete(id);
        resolve(choices);
      };
      const timer = setTimeout(() => finish([]),1000);
      this.choiceRequests.set(id,finish);
      if (!this.send({type:'soundtrack-choices',id,field,game,query})) finish([]);
    });
  }

  updateGateway(guildId,channelId) {
    return this.sendGateway({op:4,d:{guild_id:guildId,channel_id:channelId,self_mute:false,self_deaf:true}});
  }

  #requesterVoice(guildId,requesterId) {
    const voices = this.guildVoices.get(guildId);
    if (!this.gatewayReady() || !voices) return {state:'gateway-offline'};
    const channelId = voices.get(requesterId);
    return discordId(channelId) ? {state:'ready',channelId} : {state:'not-in-voice'};
  }

  #dashboardVoice(requesterId) {
    if (!this.gatewayReady()) return;
    const current = [...this.sessions.values()].find(session => this.guildVoices.get(session.guildId)?.get(requesterId) === session.channelId);
    const guildId = current?.guildId ?? [...this.guildVoices].find(([,voices]) => voices.has(requesterId))?.[0];
    const channelId = this.guildVoices.get(guildId)?.get(requesterId);
    if (!discordId(guildId) || !discordId(channelId)) return;
    const names = this.voiceNames.get(guildId);
    const guildIcon = /^(?:a_)?[a-f0-9]{32}$/i.test(names?.icon ?? '')
      ? 'https://cdn.discordapp.com/icons/'+guildId+'/'+names.icon+'.png?size=64' : undefined;
    return {guildId,channelId,guildName:names?.guild,channelName:names?.channels.get(channelId),guildIcon};
  }

  #dashboardPlayer(action,request) {
    if (!this.socket || !this.dashboard) return Promise.resolve({state:'dashboard-update-required'});
    if (this.dashboardRequests.size >= 32) return Promise.resolve({state:'busy'});
    const id = crypto.randomUUID();
    return new Promise(resolve => {
      const finish = data => {
        clearTimeout(timer);
        this.dashboardRequests.delete(id);
        resolve(data);
      };
      const timer = setTimeout(() => finish({state:'player-timeout'}),2500);
      this.dashboardRequests.set(id,finish);
      if (!this.send({type:'dashboard',action,id,...request})) finish({state:'offline'});
    });
  }

  async #dashboard(requesterId,input) {
    if (!discordId(requesterId) || !input || typeof input !== 'object') return {state:'invalid'};
    const voice = this.#dashboardVoice(requesterId);
    if (!voice) return {state:this.gatewayReady() ? 'not-in-voice' : 'gateway-offline'};
    const {guildId,channelId} = voice;
    const session = this.sessions.get(guildId);
    const shared = session?.channelId === channelId;
    const busy = session ? !shared : !this.multiGuild && this.sessions.size > 0;
    const {action,offset,game,query,releases} = input;

    if (action === 'library' || action === 'snapshot') {
      if (!Number.isSafeInteger(offset) || offset < 0) return {state:'invalid'};
      if (action === 'library' && (!soundtrackText(query) || game !== undefined && !/^game-[a-f0-9]{32}$/.test(game))) {
        return {state:'invalid'};
      }
      const base = {state:'ready',voice,busy,dashboardPlayer:this.dashboard,
        dashboardQueueControls:this.dashboardQueueControls,dashboardPlayNext:this.dashboardPlayNext};
      if (action === 'library') {
        const library = await this.#dashboardPlayer('library',{offset,game,query,releases});
        return {...base,library};
      }
      if (!shared) {
        const last = this.recentSessions.get(guildId);
        const recent = last?.channelId === channelId && Date.now() < last.expires;
        return {...base,playback:{state:this.socket ? (recent ? last.state : 'idle') : 'offline'}};
      }

      const live = this.control({action:'status',guildId});
      const snapshot = this.dashboard ? await this.#dashboardPlayer('snapshot',{sessionId:session.id,offset}) : {};
      // A response may arrive after the viewer leaves or after another session starts.
      if (this.#dashboardVoice(requesterId)?.channelId !== channelId || this.sessions.get(guildId) !== session) {
        return {state:'voice-changed'};
      }
      return {...base,playback:{...live,...snapshot.playback},
        queue:snapshot.queue ?? {offset:0,total:live.upcoming ?? 0,items:live.upNext ?? [],preview:true}};
    }

    if (input.guildId !== guildId || input.channelId !== channelId) return {state:'voice-changed'};
    if (busy) return {state:'busy'};
    if (action === 'authorize') return {state:'ready'};
    const playNext = action === 'play-next';
    const queueTrack = action === 'queue-track' || playNext;
    if (action === 'play' || queueTrack) {
      // The website shows its own updates. Only Discord starts supply an announcement channel.
      const command = queueTrack ? 'soundtrack-enqueue'
        : input.soundtrack !== undefined ? 'soundtrack-replace' : 'play';
      return this.control({action:command,guildId,requesterId,
        track:input.track,tracks:input.tracks,soundtrack:input.soundtrack,playNext});
    }
    if (!shared) return {state:'idle'};
    if (action === 'previous') {
      if (!requestId(input.entryId)) return {state:'invalid'};
      return this.#dashboardPlayer(action,{sessionId:session.id,entryId:input.entryId});
    }
    if (action === 'seek' || action === 'move') {
      const {entryId,position,direction} = input;
      if (!requestId(entryId) || (action === 'seek'
        ? !Number.isFinite(position) || position < 0
        : direction !== 'up' && direction !== 'down')) return {state:'invalid'};
      return this.#dashboardPlayer(action,{sessionId:session.id,entryId,position,direction});
    }
    if (!['pause','resume','skip','stop','shuffle','repeat','clear-queue'].includes(action)) return {state:'invalid'};
    return this.control({action,guildId});
  }

  async statusWithNextTrack(guildId) {
    const request = {action:'status',guildId};
    const live = this.control(request);
    const session = this.sessions.get(guildId);
    if (!this.dashboard || !live.upNext?.[0]?.track.startsWith('ost-')) return live;

    // Installed voice players include the soundtrack album in dashboard snapshots.
    const {queue} = await this.#dashboardPlayer('snapshot',{sessionId:session.id,offset:0});
    const status = this.control(request);
    const next = status.upNext?.[0];
    const queued = queue?.items?.[0];
    const album = trackTitle(queued?.album);
    if (this.sessions.get(guildId) !== session || !album || !next || next.track !== queued?.track) return status;
    return {...status,upNext:[{...next,album},...status.upNext.slice(1)]};
  }

  control(input) {
    if (!discordId(input?.guildId)) return {state:'invalid'};
    const session = this.sessions.get(input.guildId);
    if (input.action === 'requester-voice') return this.#requesterVoice(input.guildId,input.requesterId);
    if (input.action === 'status') {
      const controls = this.playerVersion >= 2;
      if (session) {
        const {state,channelId,selection,track,video,title,album,repeat,trackCount,upNext,upcoming,pending,queueNotice,requesterId,duration,audioProcessedMs} = session;
        return {state,channelId,selection,track,video,title,album,repeat,trackCount,controls,upNext,upcoming,pending,queueNotice,
          requesterId,duration,audioProcessedMs,queueShuffle:this.queueShuffle,elapsed:elapsedSeconds(session)};
      }
      const last = this.recentSessions.get(input.guildId);
      if (last && Date.now() < last.expires) {
        const {state,selection} = last;
        return {state,selection,controls};
      }
      return {state:this.socket ? 'idle' : 'offline',controls};
    }
    if (input.action === 'stop') {
      if (!session) return {state:'idle'};
      this.finish(session,'idle',true);
      return {state:'stopped'};
    }
    if (input.action === 'clear-queue') {
      if (!this.socket || !this.dashboardQueueControls) return {state:'dashboard-update-required'};
      if (session?.upcoming === undefined ||
        !(session.upcoming > 0 || session.pending > 0)) return {state:'idle'};
      const generation = (session.queueGeneration ?? 0) + 1;
      if (!this.send({type:'clear-queue',id:session.id,generation})) return {state:'offline'};
      Object.assign(session,{queueGeneration:generation,upcoming:0,upNext:[],pending:0,queueNotice:undefined});
      this.trackInactivity(session);
      this.updateNowPlaying(session,true);
      return {state:'queue-cleared'};
    }
    if (input.action === 'pause' || input.action === 'resume') {
      const expected = input.action === 'pause' ? 'playing' : 'paused';
      if (session?.state !== expected) return {state:'idle'};
      if (!this.send({type:input.action,id:session.id})) return {state:'offline'};
      session.elapsedMs = elapsedSeconds(session) * 1000;
      session.clockStartedAt = input.action === 'resume' ? Date.now() : undefined;
      session.state = input.action === 'pause' ? 'paused' : 'playing';
      this.trackInactivity(session);
      this.updateNowPlaying(session,true);
      return {state:session.state};
    }
    if (['skip','repeat','shuffle'].includes(input.action)) {
      if (!this.socket || this.playerVersion < 2) return {state:'unavailable'};
      if (!session || session.state === 'waiting' ||
        (['connecting','loading'].includes(session.state) && input.action !== 'repeat')) return {state:'idle'};
      const upcoming = session.upcoming ?? session.trackCount-1;
      if (input.action === 'shuffle') {
        if (!this.queueShuffle) return {state:'shuffle-update-required'};
        if (upcoming < 2) return {state:'too-few-to-shuffle'};
        return {state:this.send({type:'shuffle',id:session.id}) ? 'shuffling' : 'offline'};
      }
      if (input.action === 'skip' && upcoming < 1) return {state:'no-next-track'};
      const enabled = input.action === 'repeat' ? !session.repeat : undefined;
      if (!this.send({type:input.action,id:session.id,enabled})) return {state:'offline'};
      if (enabled !== undefined) {
        session.repeat = enabled;
        this.updateNowPlaying(session,true);
      }
      return {state:input.action === 'skip' ? 'skipping' : session.state};
    }
    const soundtrack = input.soundtrack;
    if (!['play','soundtrack-play','soundtrack-replace','soundtrack-enqueue'].includes(input.action) || !discordId(input.requesterId)) {
      return {state:'invalid'};
    }
    const enqueueSoundtrack = input.action === 'soundtrack-enqueue';
    const playNext = enqueueSoundtrack && input.playNext === true;
    if (enqueueSoundtrack && soundtrack?.track === undefined) return {state:'invalid'};
    const validSelection = soundtrack === undefined
      ? input.action === 'play' && voiceTrack(input.track)
      : soundtrackSelection(soundtrack) && input.track === undefined && input.tracks === undefined;
    if (!validSelection) {
      return {state:'invalid'};
    }
    const {guildId,requesterId} = input;
    const voice = this.#requesterVoice(guildId,requesterId);
    if (voice.state !== 'ready') return voice;
    const {channelId} = voice;
    if (!this.socket) return {state:'offline'};
    if (soundtrack && !this.soundtracks) return {state:'soundtrack-update-required'};
    const singleTrack = (input.action === 'soundtrack-replace' || enqueueSoundtrack) && soundtrack?.track !== undefined;
    if (singleTrack && !this.dashboardQueueControls) return {state:'dashboard-update-required'};
    if (playNext && !this.dashboardPlayNext) return {state:'dashboard-update-required'};
    const online = !soundtrack && (spotifyReference(input.track) || youtubeReference(input.track));
    if (online && this.playerVersion < 4) {
      return {state:'update-required'};
    }
    if (!this.anyArtist && Array.isArray(input.tracks) && input.tracks.some(track => track?.stationArtist === false)) {
      return {state:'music-update-required'};
    }
    const active = session;
    if (!active && !this.multiGuild && this.sessions.size) return {state:'busy'};
    const shared = active?.channelId === channelId;
    const replacing = shared && input.action === 'soundtrack-replace';
    if (shared && !replacing) {
      if (!this.queues && active.state !== 'waiting') return {state:'queue-update-required'};
      if (this.queues) {
        if (active.pending >= 5) return {state:'queue-loading'};
        active.pending = (active.pending ?? 0) + 1;
        active.queueNotice = undefined;
        this.trackInactivity(active);
        if (!this.send({type:'enqueue',id:active.id,track:input.track,tracks:input.tracks,requesterId,soundtrack,
          singleTrack:singleTrack || undefined,playNext:playNext || undefined})) return {state:'offline'};
        return {state:'queue-adding'};
      }
    }
    // A fresh playback ID cancels the old queue, including requests still loading.
    if (active && !replacing && active.state !== 'waiting') return {state:'busy'};
    if (replacing) this.finish(active,'idle',false,{stayInChannel:true});
    else if (active && !shared) this.finish(active,'idle',true);
    if (!this.socket) return {state:'offline'};
    const playback = this.sessions.get(guildId) ?? {id:crypto.randomUUID(),guildId,channelId};
    this.sessions.set(guildId,playback);
    if (discordId(input.textChannelId)) playback.textChannelId ??= input.textChannelId;
    const {id} = playback;
    const track = input.track;
    const repeat = replacing ? active.repeat : input.repeat === true;
    this.recentSessions.delete(guildId);
    Object.assign(playback,{selection:track,track:linkedPlaylist(track) ? undefined : track,video:undefined,title:undefined,album:undefined,
      requesterId,duration:undefined,elapsedMs:0,clockStartedAt:undefined,playbackRun:undefined,audioProcessedMs:undefined,
      repeat,trackCount:1,state:'connecting'});
    this.trackInactivity(playback);
    clearTimeout(playback.joinTimer);
    playback.joinTimer = setTimeout(() => this.finish(playback,online ? 'youtube-unavailable' : 'join-failed',true),online ? 80000 : 25000);
    if (!this.send({type:'play',id,guildId,channelId,track,repeat,tracks:input.tracks,requesterId,soundtrack,
      singleTrack:singleTrack || undefined})) return {state:'offline'};
    return replacing ? {state:'connecting',channelId,replacing:true} : {state:'connecting',channelId};
  }

  message(raw) {
    if (typeof raw !== 'string' || raw.length > maxPlaybackMessage) return;
    let data;
    try { data = JSON.parse(raw); } catch { return; }
    if (data?.type === 'dashboard') {
      const finish = raw.length <= 32_768 && this.dashboardRequests.get(data.id);
      if (finish && data.result && typeof data.result === 'object') finish(data.result);
      return;
    }
    if (data?.type === 'soundtrack-choices') {
      if (raw.length > 8192) return;
      const finish = this.choiceRequests.get(data.id);
      if (finish && Array.isArray(data.choices)) {
        finish(data.choices.slice(0,25).filter(choice =>
          soundtrackText(choice?.name) && choice.name.length > 0 && typeof choice.value === 'string' &&
          /^(game|ost)-[0-9a-f]{32}$/.test(choice.value)));
      }
      return;
    }
    if (data?.type !== 'playing' && raw.length > (data?.type === 'queue' ? 4096 : 512)) return;
    if (data?.type === 'hello' && [2,3,4].includes(data.version)) {
      this.playerVersion = data.version;
      this.queues = data.version === 4 && data.queues === true;
      this.timing = this.queues && data.timing === true;
      this.queueShuffle = this.queues && data.queueShuffle === true;
      this.anyArtist = this.queues && data.anyArtist === true;
      this.audioProgress = this.queues && data.audioProgress === true;
      this.soundtracks = this.queues && data.soundtracks === true;
      this.dashboard = this.queues && data.dashboard === true;
      this.dashboardQueueControls = this.dashboard && data.dashboardQueueControls === true;
      this.dashboardPlayNext = this.dashboardQueueControls && data.dashboardPlayNext === true;
      this.multiGuild = this.queues && data.multiGuild === true;
      this.audioBackend = ['lavalink','yt-dlp'].includes(data.audioBackend) ? data.audioBackend : undefined;
      return;
    }
    const session = [...this.sessions.values()].find(session => session.id === data?.id);
    if (!session) return;
    if (data.type === 'join') {
      if (!this.updateGateway(session.guildId,session.channelId)) this.finish(session,'gateway-offline',true);
    } else if (data.type === 'loading' && session.joined) {
      session.state = 'loading';
      this.trackInactivity(session);
    } else if (data.type === 'queue' && this.queues) {
      if ((data.generation ?? 0) !== (session.queueGeneration ?? 0)) return;
      if (!Number.isSafeInteger(data.count) || data.count < 0 || !Array.isArray(data.items)) return;
      const previous = session.upNext?.[0]?.track;
      session.upcoming = data.count;
      session.upNext = data.items.slice(0,radioQueuePreview).filter(item => voiceTrack(item?.track) && !linkedPlaylist(item.track))
        .map(({track,title}) => ({track,title:trackTitle(title)}));
      let refresh = previous !== session.upNext[0]?.track;
      if (data.result && (Number.isSafeInteger(data.result.added) || queueErrors.has(data.result.error))) {
        if (!data.result.initial) session.pending = Math.max(0,(session.pending ?? 0)-1);
        session.queueNotice = queueErrors.has(data.result.error) ? {error:data.result.error}
          : {added:Math.max(0,data.result.added),limited:data.result.limited === true};
        refresh ||= data.result.added > 0;
      }
      if (refresh) this.updateNowPlaying(session,true);
    } else if (data.type === 'playing') {
      clearTimeout(session.joinTimer);
      session.state = data.paused === true ? 'paused' : 'playing';
      this.trackInactivity(session);
      if (voiceTrack(data.track)) session.track = data.track;
      session.video = validVideoId(data.video) ? data.video : undefined;
      session.title = trackTitle(data.title);
      session.album = trackTitle(data.album);
      if (Number.isSafeInteger(data.trackCount) && data.trackCount > 0) session.trackCount = data.trackCount;
      const entry = requestId(data.entry) ? data.entry : session.video ?? session.track;
      session.currentEntry = entry;
      const run = requestId(data.run) ? data.run : entry;
      const newRun = run !== session.playbackRun || session.clockStartedAt === undefined;
      if (newRun) {
        session.elapsedMs = (trackDuration(data.position) ?? 0)*1000;
        session.clockStartedAt = data.paused === true ? undefined : Date.now();
        session.playbackRun = run;
        session.audioProcessedMs = undefined;
        session.duration = trackDuration(data.duration);
        if (requestId(data.entry)) session.requesterId = discordId(data.requesterId) ? data.requesterId : undefined;
      }
      if (entry && entry !== session.announced && session.textChannelId && session.track !== 'test') {
        session.announced = entry;
        this.updateNowPlaying(session,false);
      } else if (newRun && session.announced === entry) this.updateNowPlaying(session,true);
    } else if (data.type === 'timing' && requestId(data.entry) && data.entry === session.currentEntry) {
      session.duration = trackDuration(data.duration) ?? session.duration;
      session.title = trackTitle(data.title) ?? session.title;
      this.updateNowPlaying(session,true);
    } else if (data.type === 'audio-progress' && this.audioProgress && requestId(data.run) && data.run === session.playbackRun &&
      Number.isSafeInteger(data.processedMs) && data.processedMs >= 0) {
      session.audioProcessedMs = data.processedMs;
    } else if (data.type === 'waiting' && session.joined) {
      clearTimeout(session.joinTimer);
      session.state = 'waiting';
      this.trackInactivity(session);
    } else if (['idle','join-failed','track-missing','playlist-missing','play-failed',...soundtrackErrors,
      'youtube-no-match','youtube-unavailable'].includes(data.type)) {
      this.finish(session,data.type === 'youtube-unavailable' && detailedAudioErrors.has(data.detail) ? data.detail : data.type);
    }
  }

  updateNowPlaying(session,refresh) {
    if (!this.announce || !session.announced || !['playing','paused'].includes(session.state) || session.track === 'test') return;
    const entry = session.announced;
    const {guildId,channelId,textChannelId,track,video,title,album,upcoming,upNext,repeat,trackCount,state,requesterId} = session;
    this.announce({guildId,channelId,textChannelId,track,video,title,album,upcoming:upcoming ?? trackCount-1,repeat,queueShuffle:this.queueShuffle,
      upNext,entry,state,requesterId,refresh},
      () => this.sessions.get(guildId) === session && session.announced === entry);
  }

  trackInactivity(session) {
    clearTimeout(session.idleTimer);
    if (this.playerVersion >= 3 && session.joined && ['waiting','paused'].includes(session.state)) {
      session.idleTimer = setTimeout(() => this.finish(session,'left-idle',true),leaveDelay);
    }
  }

  trackListeners(session,userId) {
    if (this.playerVersion < 3 || !session?.joined) return;
    const voices = this.guildVoices.get(session.guildId);
    const alone = voices && ![...voices].some(([id,channel]) => id !== userId && channel === session.channelId);
    if (alone) {
      session.aloneTimer ??= setTimeout(() => this.finish(session,'left-alone',true),leaveDelay);
    } else {
      clearTimeout(session.aloneTimer);
      session.aloneTimer = undefined;
    }
  }

  gatewayEvent(event,userId) {
    const {t,d} = event;
    if (t === 'READY') {
      this.guildVoices.clear();
      this.voiceNames.clear();
      for (const session of this.sessions.values()) this.trackListeners(session,userId);
      return;
    }
    if (t === 'GUILD_CREATE' || t === 'GUILD_DELETE') {
      const session = this.sessions.get(d?.id);
      this.guildVoices.delete(d?.id);
      this.voiceNames.delete(d?.id);
      if (t === 'GUILD_CREATE' && Array.isArray(d?.voice_states)) {
        this.voiceNames.set(d.id,{guild:d.name,icon:d.icon,channels:new Map((d.channels ?? []).filter(channel => [2,13].includes(channel.type))
          .map(channel => [channel.id,channel.name]))});
        this.guildVoices.set(d.id,new Map(d.voice_states.filter(voice => voice.channel_id && !voice.member?.user?.bot)
          .map(voice => [voice.user_id,voice.channel_id])));
      }
      if (t === 'GUILD_DELETE' && !d?.unavailable) this.finish(session,'idle',true,{stayInChannel:true});
      else this.trackListeners(session,userId);
      return;
    }
    if (t === 'GUILD_UPDATE') {
      const names = this.voiceNames.get(d?.id);
      if (names) {
        names.guild = d.name ?? names.guild;
        if (d.icon !== undefined) names.icon = d.icon;
      }
      return;
    }
    if (t === 'CHANNEL_CREATE' || t === 'CHANNEL_UPDATE' || t === 'CHANNEL_DELETE') {
      const channels = this.voiceNames.get(d?.guild_id)?.channels;
      if (t === 'CHANNEL_DELETE') channels?.delete(d.id);
      else if ([2,13].includes(d?.type)) channels?.set(d.id,d.name);
      return;
    }
    if (t === 'VOICE_STATE_UPDATE') {
      const voices = this.guildVoices.get(d?.guild_id);
      if (d?.channel_id && !d.member?.user?.bot) voices?.set(d.user_id,d.channel_id);
      else voices?.delete(d?.user_id);
    }
    const session = this.sessions.get(d?.guild_id);
    if (!session) return;
    if (t === 'VOICE_STATE_UPDATE' && d.user_id === userId) {
      if (d.channel_id === session.channelId) {
        session.joined = true;
        this.send({type:'voice-state',id:session.id,data:d});
      } else if (session.joined) this.finish(session,'idle',true);
    } else if (t === 'VOICE_SERVER_UPDATE') {
      this.send({type:'voice-server',id:session.id,data:d});
    }
    if (t === 'VOICE_STATE_UPDATE' && this.sessions.get(session.guildId) === session) this.trackListeners(session,userId);
  }

  finish(session,state,notify = false,{stayInChannel = false} = {}) {
    if (!session || this.sessions.get(session.guildId) !== session) return;
    this.sessions.delete(session.guildId);
    const now = Date.now();
    for (const [guildId,last] of this.recentSessions) {
      if (last.expires <= now) this.recentSessions.delete(guildId);
    }
    this.recentSessions.set(session.guildId,{channelId:session.channelId,state,selection:session.selection,expires:now + 120_000});
    clearTimeout(session.joinTimer);
    clearTimeout(session.idleTimer);
    clearTimeout(session.aloneTimer);
    if (notify) this.send({type:'stop',id:session.id});
    if (!stayInChannel) this.updateGateway(session.guildId,null);
    if (session.announced) this.announce?.({guildId:session.guildId,clear:true});
  }

  finishAll(state,notify = false) {
    for (const session of this.sessions.values()) this.finish(session,state,notify);
  }

  disconnect(socket) {
    if (!socket || this.socket !== socket) return;
    this.socket = null;
    this.playerVersion = 0;
    this.queues = false;
    this.timing = false;
    this.queueShuffle = false;
    this.anyArtist = false;
    this.audioProgress = false;
    this.soundtracks = false;
    for (const finish of this.choiceRequests.values()) finish([]);
    this.dashboard = false;
    this.dashboardQueueControls = false;
    this.dashboardPlayNext = false;
    this.multiGuild = false;
    for (const finish of this.dashboardRequests.values()) finish({state:'offline'});
    this.audioBackend = undefined;
    this.finishAll('offline');
    try { socket.close(1000,'Voice player disconnected'); } catch {}
  }
}

export function isRadioVoicePath(path) {
  return path === voicePath || path === controlPath;
}

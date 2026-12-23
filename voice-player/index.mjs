import {execFile,spawn} from 'node:child_process';
import {createPrivateKey,randomUUID,sign} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {realpath} from 'node:fs/promises';
import {Readable,pipeline} from 'node:stream';
import {AudioPlayerStatus,createAudioPlayer,createAudioResource,entersState,joinVoiceChannel,StreamType,VoiceConnectionStatus} from '@discordjs/voice';
import WebSocket from 'ws';
import {RadioPlaylist,playlistTracks,stationLibrary} from './playlist.mjs';
import {dashboardDuration,dashboardLibrary,dashboardPosition,dashboardSnapshot,moveDashboardTrack,previousTrackThreshold} from './dashboard.mjs';
import {linkedPlaylist,radioQueuePreview,youtubeReference} from './selection.mjs';
import {selectSoundtracks,soundtrackChoices,soundtrackLibrary} from './soundtracks.mjs';
import {buildYoutubeQueue,resolveYoutubeAudio} from './youtube.mjs';
import {createLavalinkPlaylists,createLavalinkSearch,createLavalinkStream,createLavalinkTrackInfo,createLavalinkUploads} from './lavalink.mjs';

const endpoint = new URL(process.env.RADIO_WORKER_URL ?? 'wss://rotodex.aokikoto.workers.dev/api/radio/voice');
if (endpoint.protocol !== 'wss:' || endpoint.pathname !== '/api/radio/voice') throw Error('Set RADIO_WORKER_URL to the Worker’s secure radio voice URL.');
const key = createPrivateKey(readFileSync(process.env.RADIO_VOICE_PRIVATE_KEY ?? '/etc/rotodex-voice/voice.pem'));
const mediaDir = await realpath(process.env.RADIO_AUDIO_DIR ?? '/var/lib/rotodex-voice/audio');
const openLavalinkStream = createLavalinkStream(process.env.RADIO_LAVALINK_PASSWORD);
const loadLavalinkUploads = createLavalinkUploads(process.env.RADIO_LAVALINK_PASSWORD);
const loadLavalinkPlaylist = createLavalinkPlaylists(process.env.RADIO_LAVALINK_PASSWORD);
const loadTrackInfo = createLavalinkTrackInfo(process.env.RADIO_LAVALINK_PASSWORD);
const searchLavalink = createLavalinkSearch(process.env.RADIO_LAVALINK_PASSWORD);
const sessions = new Map();
const isCurrent = session => sessions.get(session.id) === session;
let socket;
let retry;
let delay = 2000;
let shuttingDown = false;
let soundtracks;
let soundtrackScanAt = 0;
const detailedAudioErrors = new Set(['youtube-sign-in','youtube-lookup-unavailable','lavalink-unavailable']);
const musicOutput = [
  '-af','alimiter=limit=0.95:level=false:latency=true',
  '-application','audio','-b:a','192k','-vbr','constrained','-cutoff','20000',
  '-frame_duration','20','-page_duration','100000',
];

function audioFailure(error) {
  if (detailedAudioErrors.has(error?.playbackState)) return error.playbackState;
  if (/sign in to confirm|login_required/i.test(error?.stderr ?? '')) return 'youtube-sign-in';
  return 'youtube-unavailable';
}

function send(message) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

function readSoundtracks() {
  if (Date.now() >= soundtrackScanAt || !soundtracks) {
    soundtrackScanAt = Date.now() + 10_000;
    soundtracks = soundtrackLibrary(mediaDir);
  }
  return soundtracks;
}

function sendQueue(session,result) {
  if (!isCurrent(session)) return;
  const upcoming = session.playlist.remaining;
  send({type:'queue',id:session.id,generation:session.queueGeneration,count:upcoming.length,items:upcoming.slice(0,radioQueuePreview).map(({track,online,title}) => ({
    track,title:(title ?? online?.title ?? online?.spotify?.title)?.slice(0,100),
  })),result});
}

function finish(session,result) {
  if (!session || !isCurrent(session)) return;
  sessions.delete(session.id);
  session.abort.abort();
  clearTimeout(session.audioTimer);
  session.source?.kill();
  session.player?.stop(true);
  if (session.connection?.state.status !== VoiceConnectionStatus.Destroyed) session.connection?.destroy();
  if (result) {
    console.log('Radio playback',result);
    const detail = detailedAudioErrors.has(result) ? result : undefined;
    send({type:detail ? 'youtube-unavailable' : result,id:session.id,detail});
  }
}

function finishAll(result) {
  for (const session of sessions.values()) finish(session,result);
}

function audioInput(session,position = 0) {
  if (session.audio?.body) return ['-protocol_whitelist','pipe','-i','pipe:0',...(position ? ['-ss',String(position)] : [])];
  if (session.audio) {
    const agent = session.audio.userAgent ? ['-user_agent',session.audio.userAgent] : [];
    return ['-protocol_whitelist','https,tls,tcp','-rw_timeout','10000000',...agent,'-i',session.audio.url,
      ...(position ? ['-ss',String(position)] : [])];
  }
  if (session.playlist.current.track === 'test') {
    return ['-f','lavfi','-i','sine=frequency=523:sample_rate=48000:duration=4',
      '-af','afade=t=in:d=0.08,afade=t=out:st=3.5:d=0.5,volume=0.65'];
  }
  return ['-protocol_whitelist','file,pipe',...(position ? ['-ss',String(position)] : []),'-i',session.playlist.current.file];
}

function playAudio(session,position = 0,{paused = false} = {}) {
  const previous = session.source;
  const body = session.audio?.body;
  const music = session.audio || session.playlist.current.file;
  const source = spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error',...audioInput(session,position),
    '-vn','-ac','2','-ar','48000','-c:a','libopus',...(music ? musicOutput : []),'-f','ogg','pipe:1'],
  {stdio:[body ? 'pipe' : 'ignore','pipe','ignore']});
  session.source = source;
  session.playbackRun = randomUUID();
  session.offset = position;
  session.pauseOnStart = paused;
  if (session.seek?.state === 'seeking' && session.seek.position === position) session.seek.run = session.playbackRun;
  previous?.kill();
  const failed = () => {
    if (session.source !== source || !isCurrent(session)) return;
    if (session.seek?.state === 'seeking') session.seek.state = 'seek-failed';
    const reason = session.audio ? 'youtube-unavailable' : 'play-failed';
    if (music && ++session.streamFailures < 3) nextTrack(session,reason);
    else finish(session,reason);
  };
  session.sourceFailed = failed;
  source.once('error',failed);
  source.once('exit',code => { if (code !== 0 && code !== null) failed(); });
  if (body) pipeline(Readable.fromWeb(body),source.stdin,error => { if (error) failed(); });
  session.player.play(createAudioResource(source.stdout,{inputType:StreamType.OggOpus,metadata:source}));
}

function clearSource(session) {
  clearTimeout(session.audioTimer);
  const source = session.source;
  session.source = undefined;
  source?.kill();
}

function stopTrack(session) {
  if (session.seek?.state === 'seeking') session.seek.state = 'seek-failed';
  clearSource(session);
  session.player.stop(true);
}

function nextTrack(session,reason) {
  if (!isCurrent(session)) return;
  stopTrack(session);
  if (session.playlist.advance({requeue:!reason})) {
    void startTrack(session);
    return;
  }
  if (reason) return finish(session,reason);
  session.waiting = true;
  sendQueue(session);
  send({type:'waiting',id:session.id});
}

async function startTrack(session,{paused = false} = {}) {
  const deadline = AbortSignal.timeout(65000);
  let failure;
  session.waiting = false;
  session.audio = undefined;
  sendQueue(session);
  try {
    if (session.connection) send({type:'loading',id:session.id});
    let current = session.playlist.current;
    while (current.online && !deadline.aborted) {
      try {
        // Keep the session signal for opened streams, including tracks longer than the lookup budget.
        session.audio = await resolveYoutubeAudio(current.online,session.abort.signal,undefined,openLavalinkStream,loadLavalinkUploads,searchLavalink);
      } catch (error) {
        if (session.abort.signal.aborted) return;
        failure = audioFailure(error);
        if (failure === 'youtube-sign-in' || failure === 'lavalink-unavailable') break;
      }
      if (session.audio || !session.playlist.remaining.length) break;
      current = session.playlist.advance({requeue:false});
    }
    if (session.abort.signal.aborted) return;
    if (current.online && !session.audio) return finish(session,failure ?? (deadline.aborted ? 'youtube-unavailable' : 'youtube-no-match'));
    if (!session.connection) await join(session);
    if (isCurrent(session)) {
      sendQueue(session);
      playAudio(session,0,{paused});
    }
  } catch {
    finish(session,'join-failed');
  }
}

function readFileDuration(session,current) {
  if (!current.file || current.duration || current.checkingDuration) return;
  current.checkingDuration = true;
  execFile('ffprobe',['-v','error','-protocol_whitelist','file','-show_entries','format=duration',
    '-of','default=noprint_wrappers=1:nokey=1',current.file],
  {timeout:4000,maxBuffer:4096,signal:session.abort.signal},(error,output) => {
    const duration = Number(output);
    if (error || !(duration > 0) || !Number.isFinite(duration)) return;
    current.duration = duration;
    if (isCurrent(session) && session.playlist.current === current) {
      send({type:'timing',id:session.id,entry:current.id,duration});
    }
  });
}

function seekTrack(session,{id,entryId,position}) {
  const current = session.playlist?.current;
  const duration = dashboardDuration(current);
  const source = session.source;
  const resource = session.player?.state.resource;
  if (session.seek?.state === 'seeking') return {state:'busy'};
  if (!current || current.id !== entryId || !source || resource?.metadata !== source ||
    !Number.isFinite(position) || position < 0 ||
    (position > 0 && (current.track === 'test' || !(position < duration)))) return {state:'seek-unavailable'};
  const seek = session.seek = {id,state:'seeking',position};
  void (async () => {
    try {
      const online = current.online && {...current.online,id:session.audio?.id ?? current.online.id};
      const audio = online
        ? await resolveYoutubeAudio(online,session.abort.signal,undefined,openLavalinkStream,loadLavalinkUploads,searchLavalink)
        : undefined;
      if (online && !audio) {
        seek.state = 'seek-failed';
        return;
      }
      if (!isCurrent(session) || session.source !== source || session.playlist.current !== current || seek.state !== 'seeking') {
        await audio?.body?.cancel();
        seek.state = 'seek-failed';
        return;
      }
      const paused = ['paused','autopaused'].includes(session.player.state.status);
      session.audio = audio;
      playAudio(session,position,{paused});
    } catch {
      seek.state = 'seek-failed';
    }
  })();
  return {state:'seeking',seekId:id};
}

function previousTrack(session,{id,entryId}) {
  const {resource,status} = session.player?.state ?? {};
  const current = session.playlist?.current;
  if (!current || current.id !== entryId || !session.source || resource?.metadata !== session.source) {
    return {state:'track-changed'};
  }
  if (session.seek?.state === 'seeking') return {state:'busy'};
  if (dashboardPosition(session,resource) >= previousTrackThreshold || !session.playlist.previous()) {
    return seekTrack(session,{id,entryId,position:0});
  }
  stopTrack(session);
  void startTrack(session,{paused:['paused','autopaused'].includes(status)});
  return {state:'rewinding'};
}

async function join(session) {
  session.connection = joinVoiceChannel({
    guildId:session.guildId,channelId:session.channelId,selfDeaf:true,selfMute:false,
    adapterCreator(methods) {
      session.adapter = methods;
      return {
        sendPayload(payload) {
          if (!isCurrent(session) || socket?.readyState !== WebSocket.OPEN) return false;
          if (payload.d?.channel_id === session.channelId) send({type:'join',id:session.id});
          return true;
        },
        destroy() { session.adapter = undefined; },
      };
    },
  });
  session.connection.on('error',() => finish(session,'join-failed'));
  await entersState(session.connection,VoiceConnectionStatus.Ready,AbortSignal.any([session.abort.signal,AbortSignal.timeout(20000)]));
  if (!isCurrent(session)) return;
  session.player = createAudioPlayer();
  session.player.on('error',error => {
    if (error.resource.metadata === session.source) session.sourceFailed?.();
  });
  session.player.on(AudioPlayerStatus.Playing,() => {
    if (!isCurrent(session)) return;
    session.streamFailures = 0;
    const current = session.playlist.current;
    current.id ??= randomUUID();
    const run = session.playbackRun;
    const video = session.audio?.id;
    const duration = dashboardDuration(current);
    const seek = session.seek?.run === run && session.seek.state === 'seeking' ? session.seek : undefined;
    if (seek) seek.state = 'applied';
    const paused = session.pauseOnStart;
    session.pauseOnStart = false;
    send({type:'playing',id:session.id,entry:current.id,run,track:current.track,trackCount:session.playlist.remaining.length+1,
      video,title:(current.title ?? session.audio?.title)?.slice(0,140),album:current.album?.slice(0,140),
      requesterId:current.requesterId,duration,position:session.offset,paused});
    if (paused) session.player.pause();
    readFileDuration(session,current);
    clearTimeout(session.audioTimer);
    if (video) {
      // AudioResource counts the track's Opus packets without the player's filler silence.
      session.audioTimer = setTimeout(() => {
        const {status,resource} = session.player.state;
        if (isCurrent(session) && session.playbackRun === run && status === AudioPlayerStatus.Playing) {
          send({type:'audio-progress',id:session.id,run,processedMs:resource.playbackDuration});
        }
      },5000);
    }
    if ((!duration || !session.audio?.title) && video && loadTrackInfo && !current.checkingInfo) {
      current.checkingInfo = loadTrackInfo(video,session.abort.signal).then(info => {
        if (!info) return;
        current.online.duration ??= info.duration;
        current.online.title ??= info.title;
        if (isCurrent(session) && session.playlist.current === current && session.audio?.id === video) {
          session.audio.title ??= info.title;
          send({type:'timing',id:session.id,entry:current.id,duration:current.online.duration,title:session.audio.title?.slice(0,140)});
        }
      }).catch(() => {});
    }
  });
  session.player.on(AudioPlayerStatus.Idle,() => { if (session.source) nextTrack(session); });
  session.connection.subscribe(session.player);
}

function onlineSelection(message) {
  return !message.soundtrack && (youtubeReference(message.track) || Array.isArray(message.tracks));
}

async function loadSelection(session,message) {
  const requesterId = message.requesterId;
  if (message.soundtrack || (message.track === undefined && !onlineSelection(message))) {
    const {items,empty} = selectSoundtracks(await readSoundtracks(),message.soundtrack ?? {},{singleTrack:message.singleTrack === true});
    return {items:items.map(item => ({...item,requesterId})),empty};
  }
  if (onlineSelection(message)) {
    const tracks = await buildYoutubeQueue(message.track,message.tracks,session.abort.signal,undefined,loadLavalinkUploads,loadLavalinkPlaylist);
    return {items:[...tracks].map(([track,online]) => ({track,online,requesterId})),empty:'youtube-no-match'};
  }
  const library = await stationLibrary(mediaDir);
  const tracks = linkedPlaylist(message.track) ? await playlistTracks(mediaDir,library,message.track)
    : message.track === 'test' || library.has(message.track) ? [message.track] : [];
  return {items:tracks.map(track => ({track,file:library.get(track),requesterId})),empty:linkedPlaylist(message.track) ? 'playlist-missing' : 'track-missing'};
}

function start(message) {
  if (!message.id || !message.guildId || !message.channelId) return;
  const previous = [...sessions.values()].find(session => session.guildId === message.guildId);
  if (previous && previous.id === message.id && !previous.waiting) return;
  if (previous?.id !== message.id) finish(previous);
  const session = sessions.get(message.id) ?? {id:message.id,guildId:message.guildId,channelId:message.channelId,abort:new AbortController()};
  sessions.set(session.id,session);
  session.repeat = message.repeat === true;
  session.playlist = undefined;
  session.streamFailures = 0;
  session.requests = loadSelection(session,message).then(({items,empty}) => {
    if (!isCurrent(session)) return;
    if (!items.length) return finish(session,empty);
    session.playlist = new RadioPlaylist(items,undefined,session.repeat);
    void startTrack(session);
  }).catch(error => finish(session,onlineSelection(message) ? audioFailure(error) : 'join-failed'));
}

function enqueue(session,message) {
  const generation = session.queueGeneration;
  session.requests = session.requests.then(async () => {
    if (!isCurrent(session) || session.queueGeneration !== generation) return;
    const {items,empty} = await loadSelection(session,message);
    if (!isCurrent(session) || session.queueGeneration !== generation) return;
    if (!items.length) return sendQueue(session,{error:empty});
    const added = session.playlist.append(items,{playNext:message.playNext === true});
    sendQueue(session,{added});
    if (added && session.waiting && session.playlist.advance()) void startTrack(session);
  }).catch(error => {
    if (isCurrent(session) && session.queueGeneration === generation) {
      sendQueue(session,{error:onlineSelection(message) ? audioFailure(error) : 'play-failed'});
    }
  });
}

function messageReceived(raw) {
  let message;
  try { message = JSON.parse(raw.toString()); } catch { return; }
  if (message?.type === 'dashboard') {
    const connection = socket;
    const reply = result => {
      if (connection === socket) send({type:'dashboard',id:message.id,result});
    };
    if (message.action === 'library') {
      void readSoundtracks().then(library => reply(dashboardLibrary(library,message)),() => reply({state:'library-empty'}));
      return;
    }
    const playback = sessions.get(message.sessionId);
    if (!playback) return reply({state:'idle'});
    if (message.action === 'snapshot') return reply(dashboardSnapshot(playback,message.offset));
    if (message.action === 'seek') return reply(seekTrack(playback,message));
    if (message.action === 'previous') return reply(previousTrack(playback,message));
    if (message.action === 'move') {
      const moved = moveDashboardTrack(playback.playlist,message.entryId,message.direction);
      if (moved) sendQueue(playback);
      return reply({state:moved ? 'moved' : 'queue-changed'});
    }
    return reply({state:'invalid'});
  }
  if (message?.type === 'soundtrack-choices') {
    const connection = socket;
    const reply = choices => {
      if (socket === connection) send({type:'soundtrack-choices',id:message.id,choices});
    };
    void readSoundtracks().then(library => soundtrackChoices(library,message)).then(reply,() => reply([]));
    return;
  }
  if (message?.type === 'play') return void start(message);
  const playback = sessions.get(message?.id);
  if (!playback) return;
  if (message.type === 'stop') finish(playback);
  else if (message.type === 'enqueue') enqueue(playback,message);
  else if (message.type === 'clear-queue' && playback.playlist) {
    playback.queueGeneration = message.generation;
    playback.playlist.clear();
    playback.requests = Promise.resolve();
    sendQueue(playback);
  }
  else if (message.type === 'pause') playback.player?.pause();
  else if (message.type === 'resume') playback.player?.unpause();
  else if (message.type === 'repeat') {
    playback.repeat = message.enabled === true;
    if (playback.playlist) playback.playlist.repeat = playback.repeat;
  }
  else if (message.type === 'shuffle' && playback.playlist) {
    playback.playlist.shuffleUpcoming();
    sendQueue(playback);
  }
  else if (message.type === 'skip' && playback.source) nextTrack(playback);
  else if (message.type === 'voice-state') playback.adapter?.onVoiceStateUpdate(message.data);
  else if (message.type === 'voice-server') playback.adapter?.onVoiceServerUpdate(message.data);
}

function connect() {
  const timestamp = String(Date.now());
  const nonce = randomUUID();
  const signature = sign(null,Buffer.from('rotodex-radio-voice-v1\n'+timestamp+'\n'+nonce),key).toString('hex');
  const connection = socket = new WebSocket(endpoint,{
    handshakeTimeout:10_000,maxPayload:110_000,
    headers:{'X-Radio-Timestamp':timestamp,'X-Radio-Nonce':nonce,'X-Radio-Signature':signature},
  });
  connection.on('message',raw => { if (socket === connection) messageReceived(raw); });
  connection.on('open',() => {
    console.log('Connected to RotoDex Radio');
    delay = 2000;
    send({type:'hello',version:4,queues:true,timing:true,queueShuffle:true,anyArtist:true,audioProgress:true,soundtracks:true,dashboard:true,dashboardQueueControls:true,dashboardPlayNext:true,
      multiGuild:true,audioBackend:openLavalinkStream ? 'lavalink' : 'yt-dlp'});
  });
  connection.on('error',() => console.warn('Radio bridge connection failed'));
  connection.on('close',() => {
    if (socket !== connection) return;
    socket = undefined;
    finishAll();
    if (!shuttingDown) {
      retry = setTimeout(connect,delay);
      delay = Math.min(delay*2,30_000);
    }
  });
}

for (const signal of ['SIGINT','SIGTERM']) process.once(signal,() => {
  shuttingDown = true;
  clearTimeout(retry);
  finishAll('idle');
  socket?.close();
});
connect();

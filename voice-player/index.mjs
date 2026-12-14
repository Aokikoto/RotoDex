import {spawn} from 'node:child_process';
import {createPrivateKey,randomUUID,sign} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {realpath} from 'node:fs/promises';
import {Readable,pipeline} from 'node:stream';
import {AudioPlayerStatus,createAudioPlayer,createAudioResource,entersState,joinVoiceChannel,StreamType,VoiceConnectionStatus} from '@discordjs/voice';
import WebSocket from 'ws';
import {RadioPlaylist,playlistTracks,stationLibrary} from './playlist.mjs';
import {linkedPlaylist,youtubeReference} from './selection.mjs';
import {buildYoutubeQueue,resolveYoutubeAudio} from './youtube.mjs';
import {createLavalinkStream,createLavalinkUploads} from './lavalink.mjs';

const endpoint = new URL(process.env.RADIO_WORKER_URL ?? 'wss://rotodex.aokikoto.workers.dev/api/radio/voice');
if (endpoint.protocol !== 'wss:' || endpoint.pathname !== '/api/radio/voice') throw Error('Set RADIO_WORKER_URL to the Worker’s secure radio voice URL.');
const key = createPrivateKey(readFileSync(process.env.RADIO_VOICE_PRIVATE_KEY ?? '/etc/rotodex-voice/voice.pem'));
const mediaDir = await realpath(process.env.RADIO_AUDIO_DIR ?? '/var/lib/rotodex-voice/audio');
const openLavalinkStream = createLavalinkStream(process.env.RADIO_LAVALINK_PASSWORD);
const loadLavalinkUploads = createLavalinkUploads(process.env.RADIO_LAVALINK_PASSWORD);
let playback;
let socket;
let retry;
let delay = 2000;
let shuttingDown = false;
const detailedAudioErrors = new Set(['youtube-sign-in','youtube-lookup-unavailable','lavalink-unavailable']);

function audioFailure(error) {
  if (detailedAudioErrors.has(error?.playbackState)) return error.playbackState;
  if (/sign in to confirm|login_required/i.test(error?.stderr ?? '')) return 'youtube-sign-in';
  return 'youtube-unavailable';
}

function send(message) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

function finish(session,result) {
  if (!session || session !== playback) return;
  playback = undefined;
  session.abort.abort();
  session.source?.kill();
  session.player?.stop(true);
  if (session.connection?.state.status !== VoiceConnectionStatus.Destroyed) session.connection?.destroy();
  if (result) {
    console.log('Radio playback',result);
    const detail = detailedAudioErrors.has(result) ? result : undefined;
    send({type:detail ? 'youtube-unavailable' : result,id:session.id,detail});
  }
}

function audioInput(session) {
  if (session.audio?.body) return ['-protocol_whitelist','pipe','-i','pipe:0'];
  if (session.audio) {
    const agent = session.audio.userAgent ? ['-user_agent',session.audio.userAgent] : [];
    return ['-protocol_whitelist','https,tls,tcp','-rw_timeout','10000000',...agent,'-i',session.audio.url];
  }
  if (session.playlist.current === 'test') {
    return ['-f','lavfi','-i','sine=frequency=523:sample_rate=48000:duration=4',
      '-af','afade=t=in:d=0.08,afade=t=out:st=3.5:d=0.5,volume=0.65'];
  }
  return ['-protocol_whitelist','file,pipe','-i',session.library.get(session.playlist.current)];
}

function playAudio(session) {
  const previous = session.source;
  const body = session.audio?.body;
  const source = spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error',...audioInput(session),
    '-vn','-ac','2','-ar','48000','-c:a','libopus','-f','ogg','pipe:1'],{stdio:[body ? 'pipe' : 'ignore','pipe','ignore']});
  session.source = source;
  previous?.kill();
  const failed = () => {
    if (session.source !== source || playback !== session) return;
    if (session.audio && ++session.streamFailures < 3) nextTrack(session,true,'youtube-unavailable');
    else finish(session,session.audio ? 'youtube-unavailable' : 'play-failed');
  };
  session.sourceFailed = failed;
  source.once('error',failed);
  source.once('exit',code => { if (code !== 0 && code !== null) failed(); });
  if (body) pipeline(Readable.fromWeb(body),source.stdin,error => { if (error) failed(); });
  session.player.play(createAudioResource(source.stdout,{inputType:StreamType.OggOpus,metadata:source}));
}

function clearSource(session) {
  const source = session.source;
  session.source = undefined;
  source?.kill();
}

function nextTrack(session,skip,reason) {
  if (playback !== session) return;
  clearSource(session);
  session.player.stop(true);
  if (session.playlist.advance(skip)) {
    void startTrack(session);
    return;
  }
  if (reason) return finish(session,reason);
  send({type:'waiting',id:session.id});
}

async function startTrack(session) {
  const {signal} = session.abort;
  let failure;
  try {
    if (session.youtube) {
      if (session.connection) send({type:'loading',id:session.id});
      session.audio = undefined;
      for (let attempt = 0; attempt < 3; attempt++) {
        const entry = session.youtube.get(session.playlist.current);
        try {
          session.audio = await resolveYoutubeAudio(entry,signal,undefined,openLavalinkStream,loadLavalinkUploads);
        } catch (error) {
          if (signal.aborted) return;
          failure = audioFailure(error);
          if (failure !== 'youtube-unavailable') break;
        }
        if (session.audio || !session.playlist.advance(true)) break;
      }
      if (signal.aborted) return;
      if (!session.audio) return finish(session,failure ?? 'youtube-no-match');
    }
    if (!session.connection) await join(session);
    if (playback === session) playAudio(session);
  } catch {
    finish(session,'join-failed');
  }
}

async function join(session) {
  session.connection = joinVoiceChannel({
    guildId:session.guildId,channelId:session.channelId,selfDeaf:true,selfMute:false,
    adapterCreator(methods) {
      session.adapter = methods;
      return {
        sendPayload(payload) {
          if (playback !== session || socket?.readyState !== WebSocket.OPEN) return false;
          if (payload.d?.channel_id === session.channelId) send({type:'join',id:session.id});
          return true;
        },
        destroy() { session.adapter = undefined; },
      };
    },
  });
  session.connection.on('error',() => finish(session,'join-failed'));
  await entersState(session.connection,VoiceConnectionStatus.Ready,AbortSignal.any([session.abort.signal,AbortSignal.timeout(20000)]));
  if (playback !== session) return;
  session.player = createAudioPlayer();
  session.player.on('error',error => {
    if (error.resource.metadata === session.source) session.sourceFailed?.();
  });
  session.player.on(AudioPlayerStatus.Playing,() => {
    session.streamFailures = 0;
    send({type:'playing',id:session.id,track:session.playlist.current,trackCount:session.playlist.tracks.length,
      video:session.audio?.id,title:session.audio?.title});
  });
  session.player.on(AudioPlayerStatus.Idle,() => { if (session.source) nextTrack(session,false); });
  session.connection.subscribe(session.player);
}

async function start(message) {
  if (playback?.id !== message.id) finish(playback);
  const session = playback ??= {id:message.id,guildId:message.guildId,channelId:message.channelId,abort:new AbortController()};
  session.repeat = message.repeat === true;
  session.playlist = undefined;
  session.audio = undefined;
  session.youtube = undefined;
  session.streamFailures = 0;
  const online = message.track === undefined || youtubeReference(message.track) || Array.isArray(message.tracks);
  try {
    if (online) {
      session.youtube = await buildYoutubeQueue(message.track,message.tracks,session.abort.signal,undefined,loadLavalinkUploads);
      if (playback !== session) return;
      if (!session.youtube.size) return finish(session,'youtube-no-match');
      session.playlist = new RadioPlaylist([...session.youtube.keys()],undefined,session.repeat,message.track === undefined);
      return void startTrack(session);
    }
    session.library = await stationLibrary(mediaDir);
    if (playback !== session) return;
    let tracks;
    let empty;
    if (linkedPlaylist(message.track)) {
      tracks = await playlistTracks(mediaDir,session.library,message.track);
      empty = 'playlist-missing';
    } else if (message.track !== undefined) {
      tracks = message.track === 'test' || session.library.has(message.track) ? [message.track] : [];
      empty = 'track-missing';
    } else {
      tracks = [...session.library.keys()];
      empty = 'library-empty';
    }
    if (playback !== session) return;
    if (!tracks.length) return finish(session,empty);
    session.playlist = new RadioPlaylist(tracks,undefined,session.repeat,message.track === undefined);
    void startTrack(session);
  } catch (error) {
    if (playback === session) finish(session,online ? audioFailure(error) : 'join-failed');
  }
}

function messageReceived(raw) {
  let message;
  try { message = JSON.parse(raw.toString()); } catch { return; }
  if (message?.type === 'play') return void start(message);
  if (!playback || message?.id !== playback.id) return;
  if (message.type === 'stop') finish(playback);
  else if (message.type === 'pause') playback.player?.pause();
  else if (message.type === 'resume') playback.player?.unpause();
  else if (message.type === 'repeat') {
    playback.repeat = message.enabled === true;
    if (playback.playlist) playback.playlist.repeat = playback.repeat;
  }
  else if (message.type === 'shuffle') playback.playlist?.setShuffle(message.enabled === true);
  else if (message.type === 'skip' && playback.source) nextTrack(playback,true);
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
  connection.on('message',messageReceived);
  connection.on('open',() => {
    console.log('Connected to RotoDex Radio');
    delay = 2000;
    send({type:'hello',version:4,audioBackend:openLavalinkStream ? 'lavalink' : 'yt-dlp'});
  });
  connection.on('error',() => console.warn('Radio bridge connection failed'));
  connection.on('close',() => {
    if (socket !== connection) return;
    socket = undefined;
    finish(playback);
    if (!shuttingDown) {
      retry = setTimeout(connect,delay);
      delay = Math.min(delay*2,30_000);
    }
  });
}

for (const signal of ['SIGINT','SIGTERM']) process.once(signal,() => {
  shuttingDown = true;
  clearTimeout(retry);
  finish(playback,'idle');
  socket?.close();
});
connect();

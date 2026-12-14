import {spawn} from 'node:child_process';
import {createPrivateKey,randomUUID,sign} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {realpath} from 'node:fs/promises';
import {AudioPlayerStatus,createAudioPlayer,createAudioResource,entersState,joinVoiceChannel,StreamType,VoiceConnectionStatus} from '@discordjs/voice';
import WebSocket from 'ws';
import {RadioPlaylist,playlistTracks,stationLibrary} from './playlist.mjs';
import {linkedPlaylist} from './selection.mjs';

const endpoint = new URL(process.env.RADIO_WORKER_URL ?? 'wss://rotodex.aokikoto.workers.dev/api/radio/voice');
if (endpoint.protocol !== 'wss:' || endpoint.pathname !== '/api/radio/voice') throw Error('Set RADIO_WORKER_URL to the Worker’s secure radio voice URL.');
const key = createPrivateKey(readFileSync(process.env.RADIO_VOICE_PRIVATE_KEY ?? '/etc/rotodex-voice/voice.pem'));
const mediaDir = await realpath(process.env.RADIO_AUDIO_DIR ?? '/var/lib/rotodex-voice/audio');
let playback;
let socket;
let retry;
let delay = 2000;
let shuttingDown = false;

function send(message) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

function finish(session,result) {
  if (!session || session !== playback) return;
  playback = undefined;
  session.source?.kill();
  session.player?.stop(true);
  if (session.connection?.state.status !== VoiceConnectionStatus.Destroyed) session.connection?.destroy();
  if (result) {
    console.log('Radio playback',result);
    send({type:result,id:session.id});
  }
}

function audioInput(session) {
  if (session.playlist.current === 'test') {
    return ['-f','lavfi','-i','sine=frequency=523:sample_rate=48000:duration=4',
      '-af','afade=t=in:d=0.08,afade=t=out:st=3.5:d=0.5,volume=0.65'];
  }
  return ['-protocol_whitelist','file,pipe','-i',session.library.get(session.playlist.current)];
}

function playAudio(session) {
  const previous = session.source;
  const source = spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error',...audioInput(session),
    '-vn','-ac','2','-ar','48000','-c:a','libopus','-f','ogg','pipe:1'],{stdio:['ignore','pipe','ignore']});
  session.source = source;
  previous?.kill();
  const failed = () => { if (session.source === source) finish(session,'play-failed'); };
  source.once('error',failed);
  source.once('exit',code => { if (code !== 0 && code !== null) failed(); });
  session.player.play(createAudioResource(source.stdout,{inputType:StreamType.OggOpus,metadata:source}));
}

function nextTrack(session,skip) {
  if (playback !== session) return;
  if (session.playlist.advance(skip)) {
    playAudio(session);
    return;
  }
  const source = session.source;
  session.source = undefined;
  source?.kill();
  session.player.stop(true);
  send({type:'waiting',id:session.id});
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
  await entersState(session.connection,VoiceConnectionStatus.Ready,20_000);
  if (playback !== session) return;
  session.player = createAudioPlayer();
  session.player.on('error',error => {
    if (error.resource.metadata === session.source) finish(session,'play-failed');
  });
  session.player.on(AudioPlayerStatus.Playing,() => send({
    type:'playing',id:session.id,track:session.playlist.current,trackCount:session.playlist.tracks.length,
  }));
  session.player.on(AudioPlayerStatus.Idle,() => { if (session.source) nextTrack(session,false); });
  session.connection.subscribe(session.player);
}

async function start(message) {
  if (playback?.id !== message.id) finish(playback);
  const session = playback ??= {id:message.id,guildId:message.guildId,channelId:message.channelId};
  session.repeat = message.repeat === true;
  session.playlist = undefined;
  try {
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
    if (!session.connection) await join(session);
    if (playback !== session) return;
    playAudio(session);
  } catch {
    finish(session,'join-failed');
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
    handshakeTimeout:10_000,maxPayload:8192,
    headers:{'X-Radio-Timestamp':timestamp,'X-Radio-Nonce':nonce,'X-Radio-Signature':signature},
  });
  connection.on('message',messageReceived);
  connection.on('open',() => {
    console.log('Connected to RotoDex Radio');
    delay = 2000;
    send({type:'hello',version:3});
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

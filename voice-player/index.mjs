import {spawn} from 'node:child_process';
import {createPrivateKey,randomUUID,sign} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {realpath,stat} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {AudioPlayerStatus,createAudioPlayer,createAudioResource,entersState,joinVoiceChannel,StreamType,VoiceConnectionStatus} from '@discordjs/voice';
import WebSocket from 'ws';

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

async function audioInput(track) {
  if (track === 'test') {
    return ['-f','lavfi','-i','sine=frequency=523:sample_rate=48000:duration=4',
      '-af','afade=t=in:d=0.08,afade=t=out:st=3.5:d=0.5,volume=0.65'];
  }
  if (typeof track !== 'string' || !/^[a-z0-9][a-z0-9-]{0,47}$/.test(track)) return;
  for (const extension of ['ogg','opus','mp3','wav','flac','m4a']) {
    try {
      const path = await realpath(join(mediaDir,track+'.'+extension));
      if (dirname(path) === mediaDir && (await stat(path)).isFile()) return ['-i',path];
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
}

function playAudio(session,input) {
  const source = spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error',...input,
    '-vn','-ac','2','-ar','48000','-c:a','libopus','-f','ogg','pipe:1'],{stdio:['ignore','pipe','ignore']});
  session.source = source;
  const failed = () => { if (session.source === source) finish(session,'play-failed'); };
  source.once('error',failed);
  source.once('exit',code => { if (code !== 0 && code !== null) failed(); });
  session.player.play(createAudioResource(source.stdout,{inputType:StreamType.OggOpus}));
}

async function start(message) {
  finish(playback);
  const session = playback = {id:message.id,guildId:message.guildId,channelId:message.channelId};
  try {
    const input = await audioInput(message.track);
    if (playback !== session) return;
    if (!input) return finish(session,'track-missing');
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
    session.player.on('error',() => finish(session,'play-failed'));
    session.player.on(AudioPlayerStatus.Playing,() => send({type:'playing',id:session.id}));
    session.player.on(AudioPlayerStatus.Idle,() => {
      if (playback !== session) return;
      if (message.repeat === true) playAudio(session,input);
      else finish(session,'idle');
    });
    session.connection.subscribe(session.player);
    playAudio(session,input);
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

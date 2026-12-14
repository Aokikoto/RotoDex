import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,rm,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {RadioVoiceBridge,voiceBridgePath,voiceSignatureMessage,voiceTrack} from '../src/radio-voice.js';
import {RadioPlaylist,playlistTracks,stationLibrary} from '../voice-player/playlist.mjs';
import {spotifySelection} from '../voice-player/selection.mjs';

const guildId = '111111111111111111';
const channelId = '222222222222222222';
const userId = '333333333333333333';
const elsewhere = '444444444444444444';
const read = () => ({action:'status',guildId});

test('the voice bridge joins only the configured guild channel and relays only relevant Discord voice events',() => {
  const messages = [];
  const gateway = [];
  const bridge = new RadioVoiceBridge('',payload => { gateway.push(payload); return true; });
  bridge.socket = {send:value => messages.push(JSON.parse(value)),close() {}};

  assert.deepEqual(bridge.control({action:'play',guildId,channelId,track:'test'}),{state:'connecting'});
  const play = messages[0];
  bridge.message(JSON.stringify({type:'join',id:'unrelated'}));
  assert.deepEqual(gateway,[]);
  bridge.message(JSON.stringify({type:'join',id:play.id,channelId:elsewhere}));
  assert.deepEqual(gateway,[{op:4,d:{guild_id:guildId,channel_id:channelId,self_mute:false,self_deaf:true}}]);
  for (const data of [{guild_id:elsewhere,user_id:userId,channel_id:channelId},
    {guild_id:guildId,user_id:elsewhere,channel_id:channelId}]) {
    bridge.gatewayEvent({t:'VOICE_STATE_UPDATE',d:data},userId);
  }
  assert.equal(messages.length,1);
  bridge.gatewayEvent({t:'VOICE_STATE_UPDATE',d:{guild_id:guildId,user_id:userId,channel_id:channelId}},userId);
  bridge.gatewayEvent({t:'VOICE_SERVER_UPDATE',d:{guild_id:guildId,token:'fixture'}},userId);
  assert.deepEqual(messages.slice(1).map(item => item.type),['voice-state','voice-server']);
  bridge.message(JSON.stringify({type:'playing',id:play.id}));
  assert.equal(bridge.control(read()).state,'playing');
  assert.deepEqual(bridge.control({action:'stop',guildId:elsewhere}),{state:'idle'});
  assert.deepEqual(bridge.control({action:'stop',guildId}),{state:'stopped'});
  assert.equal(gateway.at(-1).d.channel_id,null);
  assert.equal(messages.at(-1).type,'stop');
});

test('voice errors leave the channel and persist a safe status for the selected server',() => {
  const calls = [];
  const bridge = new RadioVoiceBridge('',payload => { calls.push(payload); return false; });
  bridge.socket = {send(){},close(){}};
  bridge.control({action:'play',guildId,channelId,track:'song-1'});
  bridge.message(JSON.stringify({type:'join',id:bridge.session.id}));
  assert.equal(bridge.control(read()).state,'gateway-offline');
  assert.equal(calls.at(-1).d.channel_id,null);
  for (const track of ['../song','foo.mp3','https://example.org/m','-test','a/b','test\\elsewhere']) {
    assert.equal(voiceTrack(track),false);
  }
});

test('the voice upgrade rejects missing, expired, and wrongly signed requests',async () => {
  const keys = await crypto.subtle.generateKey('Ed25519',true,['sign','verify']);
  const hex = data => Buffer.from(data).toString('hex');
  const publicKey = hex(await crypto.subtle.exportKey('raw',keys.publicKey));
  const bridge = new RadioVoiceBridge(publicKey,() => true);
  const request = headers => new Request('https://example.com' + voiceBridgePath,{headers:{Upgrade:'websocket',...headers}});
  assert.equal((await bridge.fetch(request({}))).status,401);
  const stamp = String(Date.now()-45_000);
  const nonce = crypto.randomUUID();
  const signature = hex(await crypto.subtle.sign('Ed25519',keys.privateKey,new TextEncoder().encode(voiceSignatureMessage(stamp,nonce))));
  assert.equal((await bridge.fetch(request({'X-Radio-Timestamp':stamp,'X-Radio-Nonce':nonce,'X-Radio-Signature':signature}))).status,401);
  assert.equal((await bridge.fetch(request({'X-Radio-Timestamp':String(Date.now()),'X-Radio-Nonce':nonce,'X-Radio-Signature':signature}))).status,401);
});

test('the station catalog lists unique supported local audio files in order',async () => {
  const directory = await mkdtemp(join(tmpdir(),'rotodex-radio-'));
  try {
    for (const name of ['z-song.ogg','a-song.mp3','a-song.wav','test.ogg','bad name.mp3','notes.txt']) {
      await writeFile(join(directory,name),'');
    }
    await mkdir(join(directory,'folder.ogg'));
    await symlink(join(directory,'a-song.mp3'),join(directory,'linked.ogg'));
    assert.deepEqual([...await stationLibrary(directory)],[
      ['a-song',join(directory,'a-song.mp3')],['z-song',join(directory,'z-song.ogg')],
    ]);
  } finally {
    await rm(directory,{recursive:true,force:true});
  }
});

test('an ordered or shuffled queue plays each track once and manual skip bypasses repeat',() => {
  const rotation = new RadioPlaylist(['a','b','c'],'b',true);
  assert.equal(rotation.advance(),'b');
  assert.equal(rotation.advance(true),'a');
  rotation.repeat = false;
  assert.equal(rotation.advance(),'c');
  assert.equal(rotation.advance(),undefined);
  const shuffled = new RadioPlaylist(['a','b','c','d'],undefined,false,true);
  assert.deepEqual(new Set([shuffled.current,shuffled.advance(),shuffled.advance(),shuffled.advance()]),new Set(['a','b','c','d']));
  assert.equal(shuffled.advance(),undefined);
  const single = new RadioPlaylist(['test'],undefined,false);
  assert.equal(single.advance(),undefined);
  single.repeat = true;
  assert.equal(single.advance(),'test');
  assert.equal(single.advance(true),undefined);
});

test('Spotify links resolve to local selections and playlist files cannot introduce other sources',async () => {
  const id = '0123456789abcdefghijKL';
  const playlist = 'spotify-playlist-'+id;
  assert.equal(spotifySelection('https://open.spotify.com/intl-en/track/'+id+'?si=sample'),'spotify-'+id);
  assert.equal(spotifySelection('spotify:playlist:'+id),playlist);
  for (const link of ['https://example.com/track/'+id,'https://open.spotify.com/album/'+id,'https://open.spotify.com/track/'+id+'/other']) {
    assert.equal(spotifySelection(link),undefined);
  }
  const directory = await mkdtemp(join(tmpdir(),'rotodex-radio-'));
  try {
    await writeFile(join(directory,'spotify-'+id+'.ogg'),'');
    await writeFile(join(directory,'known.ogg'),'');
    await writeFile(join(directory,playlist+'.m3u'),'#EXTM3U\nknown\nhttps://example.org/file.ogg\n../private\nspotify-'+id+'\nknown\n');
    const library = await stationLibrary(directory);
    assert.deepEqual(await playlistTracks(directory,library,playlist),['known','spotify-'+id]);
    assert.deepEqual(await playlistTracks(directory,library,'../anything'),[]);
  } finally {
    await rm(directory,{recursive:true,force:true});
  }
});

function connectedStation(t,withListener) {
  t.mock.timers.enable({apis:['setTimeout','Date']});
  const bridge = new RadioVoiceBridge('',() => true);
  const commands = [];
  bridge.socket = {send:data => commands.push(JSON.parse(data)),close() {}};
  bridge.message(JSON.stringify({type:'hello',version:3}));
  const voice = (id,channel) => bridge.gatewayEvent({
    t:'VOICE_STATE_UPDATE',d:{guild_id:guildId,user_id:id,channel_id:channel},
  },userId);
  bridge.gatewayEvent({t:'GUILD_CREATE',d:{id:guildId,voice_states:withListener ? [{user_id:elsewhere,channel_id:channelId}] : []}},userId);
  const play = () => bridge.control({action:'play',guildId,channelId});
  assert.deepEqual(play(),{state:'connecting'});
  const {id} = commands[0];
  const event = type => bridge.message(JSON.stringify({type,id}));
  event('join');
  voice(userId,channelId);
  event('playing');
  return {bridge,commands,play,voice,event};
}

test('queue exhaustion waits for five minutes and playing again reuses the voice session',t => {
  const {bridge,commands,play,event} = connectedStation(t,true);
  event('waiting');
  t.mock.timers.tick(299999);
  assert.equal(bridge.control(read()).state,'waiting');
  assert.deepEqual(play(),{state:'connecting'});
  assert.equal(commands.at(-1).id,commands[0].id);
  event('playing');
  t.mock.timers.tick(300000);
  assert.equal(bridge.control(read()).state,'playing');
  bridge.control({action:'pause',guildId});
  t.mock.timers.tick(299999);
  assert.equal(bridge.control(read()).state,'paused');
  t.mock.timers.tick(1);
  assert.equal(bridge.control(read()).state,'left-idle');
  assert.equal(commands.at(-1).type,'stop');
});

test('five continuous minutes alone ends active playback and a returning listener resets the clock',t => {
  const {bridge,commands,voice} = connectedStation(t,false);
  t.mock.timers.tick(299999);
  voice(elsewhere,channelId);
  t.mock.timers.tick(300000);
  assert.equal(bridge.control(read()).state,'playing');
  voice(elsewhere,null);
  t.mock.timers.tick(299999);
  assert.equal(bridge.control(read()).state,'playing');
  t.mock.timers.tick(1);
  assert.equal(bridge.control(read()).state,'left-alone');
  assert.equal(commands.at(-1).type,'stop');
});

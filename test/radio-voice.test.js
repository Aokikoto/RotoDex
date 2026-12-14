import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,rm,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {RadioVoiceBridge,voiceBridgePath,voiceSignatureMessage,voiceTrack} from '../src/radio-voice.js';
import {RadioPlaylist,stationLibrary} from '../voice-player/playlist.mjs';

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

test('the rotation loops in order and shuffle visits the other tracks without repeating',() => {
  const rotation = new RadioPlaylist(['a','b','c'],'b',true);
  assert.equal(rotation.advance(),'b');
  assert.equal(rotation.advance(true),'c');
  rotation.repeat = false;
  assert.equal(rotation.advance(),'a');
  rotation.setShuffle(true);
  assert.deepEqual(new Set([rotation.advance(),rotation.advance()]),new Set(['b','c']));
  const last = rotation.current;
  assert.notEqual(rotation.advance(),last);
  rotation.setShuffle(false);
  const nextInOrder = {a:'b',b:'c',c:'a'};
  const current = rotation.current;
  assert.equal(rotation.advance(),nextInOrder[current]);
  const single = new RadioPlaylist(['test'],undefined,false);
  assert.equal(single.advance(),undefined);
  single.repeat = true;
  assert.equal(single.advance(),'test');
  assert.equal(single.advance(true),undefined);
});

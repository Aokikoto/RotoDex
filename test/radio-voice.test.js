import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,rm,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {radioDashboardRequest,radioVoiceAction,RadioVoiceBridge,voiceBridgePath,voiceSignatureMessage,voiceTrack} from '../src/radio-voice.js';
import {RadioPlaylist,playlistTracks,stationLibrary} from '../voice-player/playlist.mjs';
import {readSoundtrackCover,selectSoundtracks,soundtrackChoices,soundtrackLibrary} from '../voice-player/soundtracks.mjs';
import {spotifySelection,youtubeSelection} from '../voice-player/selection.mjs';
import {buildYoutubeQueue,matchArtistVideo,resolveYoutubeAudio} from '../voice-player/youtube.mjs';
import {createLavalinkPlaylists,createLavalinkSearch,createLavalinkStream,createLavalinkTrackInfo,createLavalinkUploads} from '../voice-player/lavalink.mjs';

const guildId = '111111111111111111';
const channelId = '222222222222222222';
const userId = '333333333333333333';
const elsewhere = '444444444444444444';
const read = () => ({action:'status',guildId});

const listen = (bridge,guild = guildId) => bridge.gatewayEvent({t:'GUILD_CREATE',d:{id:guild,
  voice_states:[{user_id:elsewhere,channel_id:channelId}]}},userId);

test('the voice bridge joins the requester’s channel and relays only relevant Discord voice events',() => {
  const messages = [];
  const gateway = [];
  const bridge = new RadioVoiceBridge('',payload => { gateway.push(payload); return true; });
  bridge.socket = {send:value => messages.push(JSON.parse(value)),close() {}};
  const request = {action:'play',guildId,requesterId:elsewhere,track:'test'};

  assert.deepEqual(bridge.control(request),{state:'gateway-offline'});
  listen(bridge);
  assert.deepEqual(bridge.control({...request,track:undefined}),{state:'invalid'});
  assert.deepEqual(bridge.control({...request,requesterId:userId,channelId}),{state:'not-in-voice'});
  assert.equal(messages.length,0);
  assert.deepEqual(bridge.control({...request,channelId:elsewhere}),{state:'connecting',channelId});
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
  assert.equal(bridge.control(read()).channelId,channelId);
  assert.deepEqual(bridge.control({action:'stop',guildId:elsewhere}),{state:'idle'});
  assert.deepEqual(bridge.control({action:'stop',guildId}),{state:'stopped'});
  assert.equal(gateway.at(-1).d.channel_id,null);
  assert.equal(messages.at(-1).type,'stop');
});

test('an older bridge receives the requester’s actual voice channel during a rollout',async t => {
  const requests = [];
  const env = {DISCORD_BOT_TOKEN:'fixture',PRESENCE:{
    idFromName:name => name,
    get:() => ({fetch:async (_url,{body}) => {
      const request = JSON.parse(body);
      requests.push(request);
      return Response.json({state:request.channelId ? 'connecting' : 'invalid'});
    }}),
  }};
  let connected = true;
  const lookup = t.mock.method(globalThis,'fetch',async (url,options) => {
    assert.equal(url,'https://discord.com/api/v10/guilds/'+guildId+'/voice-states/'+elsewhere);
    assert.equal(options.headers.Authorization,'Bot fixture');
    assert.equal(options.redirect,'error');
    return connected
      ? Response.json({guild_id:guildId,user_id:elsewhere,channel_id:channelId})
      : Response.json({code:10065},{status:404});
  });

  const options = {requesterId:elsewhere,soundtrack:{game:'game-'+'a'.repeat(32)}};
  assert.deepEqual(await radioVoiceAction(env,'play',guildId,options),{state:'connecting',channelId});
  assert.equal(requests.length,2);
  assert.equal(requests[0].action,'soundtrack-play');
  assert.equal(requests[0].channelId,undefined);
  assert.deepEqual(requests[1],{...requests[0],channelId});
  assert.equal(lookup.mock.callCount(),1);

  assert.deepEqual(await radioVoiceAction(env,'requester-voice',guildId,{requesterId:elsewhere}),{state:'ready',channelId});
  connected = false;
  assert.deepEqual(await radioVoiceAction(env,'play',guildId,options),{state:'not-in-voice'});
  assert.equal(requests.at(-1).channelId,undefined);
  assert.equal(requests.filter(request => request.channelId).length,1);
});

test('voice errors leave the channel and persist a safe status for the selected server',() => {
  const calls = [];
  const bridge = new RadioVoiceBridge('',payload => { calls.push(payload); return false; });
  bridge.socket = {send(){},close(){}};
  listen(bridge);
  bridge.control({action:'play',guildId,requesterId:elsewhere,track:'song-1'});
  bridge.message(JSON.stringify({type:'join',id:bridge.sessions.get(guildId).id}));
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

test('soundtrack selection follows numbered discs and tracks from the selected starting point',async () => {
  const directory = await mkdtemp(join(tmpdir(),'rotodex-soundtracks-'));
  try {
    const emerald = join(directory,'Pokémon Emerald');
    const platinum = join(directory,'Pokémon Platinum');
    await mkdir(join(emerald,'Disc 1'),{recursive:true});
    await mkdir(join(emerald,'Disc 2'));
    await mkdir(platinum);
    await mkdir(join(directory,'Empty album'));
    const orderedFiles = [
      join(emerald,'Disc 1','01. Opening Movie.MP3'),
      join(emerald,'Disc 1','2 - Littleroot Town.mp3'),
      join(emerald,'Disc 1','10 - Petalburg City.mp3'),
      join(emerald,'Disc 2','1 - Battle Frontier.mp3'),
    ];
    for (const file of [...orderedFiles].reverse()) await writeFile(file,'');
    const platinumTitle = join(platinum,'01. Opening Movie.mp3');
    await writeFile(platinumTitle,'');
    const standalone = join(directory,'Another Song.mp3');
    await writeFile(standalone,'');
    await symlink(platinum,join(emerald,'Linked album'));
    const library = await soundtrackLibrary(directory);
    const games = soundtrackChoices(library,{field:'game',query:'pokemon'});
    assert.deepEqual(games.map(game => game.name),['Pokémon Emerald','Pokémon Platinum']);
    const mix = selectSoundtracks(library,{});
    assert.deepEqual(new Set(mix.items.map(item => item.file)),new Set([...orderedFiles,platinumTitle,standalone]));
    const game = games[0].value;
    const found = soundtrackChoices(library,{field:'track',game,query:''});
    assert.deepEqual(found.map(track => track.name),[
      'Opening Movie','Littleroot Town','Petalburg City','Battle Frontier',
    ]);
    const album = selectSoundtracks(library,{game});
    assert.deepEqual(album.items.map(item => item.file),orderedFiles);
    assert.ok(album.items.every(item => item.album === 'Pokémon Emerald'));
    assert.equal(album.items[0].title,'Opening Movie');
    const track = found[1].value;
    const exact = selectSoundtracks(library,{game,track});
    assert.deepEqual(exact.items.map(item => item.file),orderedFiles.slice(1));
    assert.deepEqual(selectSoundtracks(library,{game,track},{singleTrack:true}).items,exact.items.slice(0,1));
    assert.deepEqual(selectSoundtracks(library,{track}),exact);
    assert.equal(selectSoundtracks(library,{game:games[1].value,track:found[0].value}).empty,'track-missing');
    assert.equal(selectSoundtracks(library,{track:'Opening Movie'}).empty,'soundtrack-track-ambiguous');
    assert.equal(selectSoundtracks(library,{game:'Unknown game'}).empty,'soundtrack-game-missing');
  } finally {
    await rm(directory,{recursive:true,force:true});
  }
});

test('soundtrack game labels are independent of folders and Mega Dimension follows Legends Z-A',async () => {
  const directory = await mkdtemp(join(tmpdir(),'rotodex-soundtrack-picker-'));
  try {
    const sinnoh = 'Poke\u0301monPlatinum3DOST(2016)';
    const main = 'Pokémon Legends - Z-A (Switch, Switch 2) (gamerip) (2025)';
    const dlc = 'Pokémon Legends Z-A Mega Dimension DLC (Switch, Switch 2) (gamerip) (2025)';
    const ordered = [
      [main,'01. Lumiose City.mp3'],
      [main,'10. Main Story Finale.mp3'],
      [dlc,'01. Hyperspace Lumiose.mp3'],
      [dlc,'02. Mega Dimension Finale.mp3'],
    ];
    for (const [folder,file] of [[sinnoh,'01. Twinleaf Town.mp3'],...ordered.toReversed()]) {
      await mkdir(join(directory,folder),{recursive:true});
      await writeFile(join(directory,folder,file),'');
    }

    const library = await soundtrackLibrary(directory);
    const games = soundtrackChoices(library,{field:'game',query:''});
    assert.deepEqual(games.map(game => game.name),['Pokémon Diamond, Pearl & Platinum','Pokémon Legends: Z-A']);
    assert.equal(selectSoundtracks(library,{game:sinnoh}).items[0].title,'Twinleaf Town');

    const game = games[1].value;
    assert.deepEqual(soundtrackChoices(library,{field:'game',query:'legends za'}),[games[1]]);
    assert.deepEqual(soundtrackChoices(library,{field:'game',query:'mega dimension'}),[games[1]]);
    const paths = ordered.map(parts => join(directory,...parts));
    assert.deepEqual(selectSoundtracks(library,{game}).items.map(item => item.file),paths);
    const choices = soundtrackChoices(library,{field:'track',game,query:''});
    assert.deepEqual(choices.map(track => track.name),[
      'Lumiose City','Main Story Finale','Hyperspace Lumiose · Mega Dimension','Mega Dimension Finale · Mega Dimension',
    ]);
    const fromDlc = selectSoundtracks(library,{game:dlc,track:choices[2].value});
    assert.deepEqual(fromDlc.items.map(item => item.file),paths.slice(2));
    assert.deepEqual(new Set(selectSoundtracks(library,{}).items.map(item => item.file)),
      new Set([...paths,join(directory,sinnoh,'01. Twinleaf Town.mp3')]));
  } finally {
    await rm(directory,{recursive:true,force:true});
  }
});

test('older voice players can import the cover hook when artwork is rendered by the Worker',async () => {
  assert.equal(await readSoundtrackCover('/unused/coverart.jpg'),undefined);
});

test('long queues accept both Play next and additions at the end',() => {
  const album = Array.from({length:3519},(_,index) => 'track-'+index);
  const playing = new RadioPlaylist(album,undefined,false);
  assert.equal(playing.current,album[0]);
  assert.deepEqual(playing.remaining,album.slice(1));
  assert.equal(playing.append(['later']),1);
  assert.equal(playing.append(['next'],{playNext:true}),1);
  assert.equal(playing.current,album[0]);
  assert.deepEqual(playing.remaining,['next',...album.slice(1),'later']);
  assert.equal(playing.advance(),'next');
  assert.equal(playing.advance(),album[1]);
});

test('a shuffled queue plays each track once with repeat off',() => {
  const shuffled = new RadioPlaylist(['a','b','c','d'],undefined,false,true);
  assert.deepEqual(new Set([shuffled.current,shuffled.advance(),shuffled.advance(),shuffled.advance()]),new Set(['a','b','c','d']));
  assert.equal(shuffled.advance(),undefined);
});

test('queue repeat rotates the active tracks and drops unavailable tracks',() => {
  const rotation = new RadioPlaylist(['a','b','c'],undefined,true);
  assert.deepEqual([rotation.advance(),rotation.advance(),rotation.advance()],['b','c','a']);
  assert.equal(rotation.advance({requeue:false}),'b');
  assert.deepEqual(rotation.remaining,['c']);
  rotation.repeat = false;
  assert.equal(rotation.advance(),'c');
  assert.equal(rotation.advance(),undefined);
});

test('Previous restores playback order through repeats and skips failed tracks',() => {
  const queue = new RadioPlaylist(['first','second','third'],undefined,true);
  assert.equal(queue.previous(),undefined);
  queue.advance();
  queue.advance();
  queue.advance();
  assert.equal(queue.current,'first');
  assert.equal(queue.previous(),'third');
  assert.deepEqual(queue.remaining,['first','second']);
  assert.equal(queue.previous(),'second');
  assert.deepEqual(queue.remaining,['third','first']);
  assert.equal(queue.advance({requeue:false}),'third');
  assert.equal(queue.previous(),'first');
  assert.deepEqual(queue.remaining,['third']);
});

test('queue repeat handles a single track and an empty queue',() => {
  const single = new RadioPlaylist(['test'],undefined,true);
  assert.equal(single.advance(),'test');
  assert.equal(single.advance({requeue:false}),undefined);
  assert.equal(single.advance(),undefined);
  single.append(['later']);
  assert.equal(single.advance(),'later');
  assert.deepEqual(single.remaining,[]);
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
  bridge.message(JSON.stringify({type:'hello',version:4}));
  const voice = (id,channel) => bridge.gatewayEvent({
    t:'VOICE_STATE_UPDATE',d:{guild_id:guildId,user_id:id,channel_id:channel},
  },userId);
  listen(bridge);
  const play = () => bridge.control({action:'play',guildId,requesterId:elsewhere,track:'yt-AbCd1234_-Z'});
  assert.deepEqual(play(),{state:'connecting',channelId});
  const {id} = commands[0];
  const event = type => bridge.message(JSON.stringify({type,id}));
  event('join');
  voice(userId,channelId);
  event('playing');
  if (!withListener) voice(elsewhere,null);
  return {bridge,commands,play,voice,event};
}

test('The station shuffle stays with The Zame and requested YouTube streams verify their media host',async () => {
  const id = 'AbCd1234_-Z';
  const official = 'UCKKKbeAhjKYJfOy5Opg8lcQ';
  const song = {id,title:'Pokémon HGSS - Ecruteak City Remix',channel_id:official,duration:151};
  const other = {id:'VideoFork00',title:'Ecruteak City',channel_id:'different-uploader',duration:151};
  const track = {id:'0123456789abcdefghijKL',title:'Ecruteak City (From Pokémon HeartGold)',seconds:150};
  assert.equal(youtubeSelection('https://youtu.be/'+id+'?si=test'),'yt-'+id);
  assert.equal(youtubeSelection('http://youtu.be/KLDjj4DhRo0'),'yt-KLDjj4DhRo0');
  assert.equal(youtubeSelection('http://youtu.be:1234/KLDjj4DhRo0'),undefined);
  assert.equal(youtubeSelection('http://youtu.be.example/KLDjj4DhRo0'),undefined);
  assert.equal(youtubeSelection('https://music.youtube.com/watch?v='+id),'yt-'+id);
  assert.equal(youtubeSelection('https://www.youtube.com/playlist?list=PLExample12345678'),'yt-list-PLExample12345678');
  assert.equal(youtubeSelection('https://www.youtube.com@elsewhere.example/watch?v='+id),undefined);
  assert.equal(matchArtistVideo(track,[other,song]),song);
  assert.equal(matchArtistVideo(track,[other,{...song,duration:600}]),undefined);
  const calls = [];
  const catalog = async args => {
    calls.push(args.at(-1));
    if (args.includes('--flat-playlist')) return {entries:[other,song]};
    return {...song,url:'https://rr.googlevideo.com/videoplayback?fixture=1'};
  };
  const queue = await buildYoutubeQueue(undefined,undefined,undefined,catalog);
  assert.deepEqual([...queue.keys()],['yt-'+id]);
  const spotify = await buildYoutubeQueue('spotify-'+track.id,[track],undefined,catalog);
  const stream = await resolveYoutubeAudio(spotify.get('spotify-'+track.id),undefined,catalog);
  assert.equal(stream.url,'https://rr.googlevideo.com/videoplayback?fixture=1');
  assert.ok(calls.some(url => url.startsWith('ytsearch15:Ecruteak City The Zame')));
  assert.equal((await resolveYoutubeAudio({id},undefined,async () => ({...other,id,url:stream.url}))).url,stream.url);
  assert.equal(await resolveYoutubeAudio({id},undefined,async () => ({...song,url:'http://127.0.0.1/fixture'})),undefined);
});

test('the Lavalink player opens matched artist audio on loopback with protected credentials',async () => {
  const id = 'AbCd1234_-Z';
  const official = 'UCKKKbeAhjKYJfOy5Opg8lcQ';
  const song = {id,title:'Ecruteak City',channel_id:official,duration:151};
  const track = {id:'0123456789abcdefghijKL',title:'Ecruteak City',seconds:151};
  let calls = 0;
  const open = createLavalinkStream('fixture-password',async (url,options) => {
    calls++;
    assert.equal(url,'http://127.0.0.1:2333/youtube/stream/'+id);
    assert.equal(options.redirect,'error');
    assert.equal(options.headers.Authorization,'fixture-password');
    return new Response('audio data',{headers:{'Content-Type':'audio/webm'}});
  });
  const audio = await resolveYoutubeAudio({spotify:track},undefined,async args => {
    assert.ok(args.includes('--flat-playlist'));
    return {entries:[song]};
  },open);
  assert.equal(audio.id,id);
  assert.equal(audio.title,'Ecruteak City');
  assert.equal(await new Response(audio.body).text(),'audio data');
  assert.equal(calls,1);
  await assert.rejects(open('../not-a-video'),/Invalid YouTube video ID/);
  assert.equal(calls,1);

  const requireSignIn = createLavalinkStream('fixture-password',async () =>
    new Response('not an audio stream',{status:403,headers:{'Content-Type':'application/json'}}));
  await assert.rejects(requireSignIn(id),/HTTP 403/);
  const challenge = createLavalinkStream('fixture-password',async () =>
    new Response(JSON.stringify({message:"Sign in to confirm you're not a bot."}),{status:400}));
  await assert.rejects(challenge(id),/YouTube asked this host to sign in/);
  assert.equal(createLavalinkStream(undefined),undefined);
});

test('Lavalink resolves a Spotify selection from the station upload catalog before using yt-dlp',async () => {
  const artist = 'UCKKKbeAhjKYJfOy5Opg8lcQ';
  const id = 'AbCd1234_-Z';
  const track = {id:'0123456789abcdefghijKL',title:'Ecruteak City',seconds:151};
  const requests = [];
  const uploads = createLavalinkUploads('fixture-password',async (url,{headers,redirect}) => {
    assert.equal(headers.Authorization,'fixture-password');
    assert.equal(redirect,'error');
    assert.equal(url.origin,'http://127.0.0.1:2333');
    assert.equal(url.pathname,'/v4/loadtracks');
    const playlist = url.searchParams.get('identifier');
    requests.push(playlist);
    return Response.json({loadType:'playlist',data:{tracks:playlist.endsWith('UU'+artist.slice(2)) ? [{
      info:{identifier:id,sourceName:'youtube',isStream:false,title:'Ecruteak City',length:151000},
    }] : []}});
  });
  const audio = await resolveYoutubeAudio({spotify:track},undefined,async () => assert.fail('Legacy yt-dlp should not be needed'),
    async video => {
      assert.equal(video,id);
      return new Response('fixture-audio').body;
    },uploads);
  assert.equal(audio.id,id);
  assert.equal(requests.length,2);
  assert.equal(await new Response(audio.body).text(),'fixture-audio');
  const station = await buildYoutubeQueue(undefined,undefined,undefined,
    async () => assert.fail('Legacy yt-dlp should not be needed'),uploads);
  assert.deepEqual([...station], [['yt-'+id,{id,title:'Ecruteak City',duration:151}]]);
  assert.equal(requests.length,2);
});

test('queue exhaustion waits for five minutes and playing again reuses the voice session',t => {
  const {bridge,commands,play,event} = connectedStation(t,true);
  event('waiting');
  t.mock.timers.tick(299999);
  assert.equal(bridge.control(read()).state,'waiting');
  assert.deepEqual(play(),{state:'connecting',channelId});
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

test('explicit video links from YouTube playlists import the list through Lavalink',async () => {
  const first = 'AbCd1234_-Z';
  const next = 'VideoFork00';
  const entries = [first,next,...Array.from({length:225},(_,index) => 'video'+String(index).padStart(6,'0'))];
  const list = 'PLExample12345678';
  const videoUrl = 'https://music.youtube.com/watch?v='+first;
  assert.equal(youtubeSelection(videoUrl+'&list='+list),'yt-list-'+list);
  assert.equal(youtubeSelection(videoUrl+'&list=RDExample12345678'),'yt-'+first);
  const loadPlaylist = createLavalinkPlaylists('local-test',async (url,{headers}) => {
    assert.equal(url.origin,'http://127.0.0.1:2333');
    assert.equal(headers.Authorization,'local-test');
    assert.equal(url.searchParams.get('identifier'),'https://www.youtube.com/playlist?list='+list);
    return Response.json({loadType:'playlist',data:{tracks:entries.map(identifier => ({
      info:{identifier,sourceName:'youtube',title:identifier,length:150000},
    }))}});
  });
  const result = await buildYoutubeQueue('yt-list-'+list,undefined,undefined,
    async () => assert.fail('Lavalink should load the list first'),undefined,loadPlaylist);
  assert.deepEqual([...result.keys()],entries.map(identifier => 'yt-'+identifier));
  assert.equal(result.get('yt-'+next).duration,150);
});

test('appending preserves order and allows the same track to be requested again',() => {
  const queue = new RadioPlaylist(['one','two'],undefined,false);
  assert.equal(queue.append(['three','one']),2);
  assert.equal(queue.current,'one');
  assert.deepEqual([queue.advance(),queue.advance(),queue.advance(),queue.advance()],['two','three','one',undefined]);
  assert.equal(queue.append(['later']),1);
  assert.equal(queue.advance(),'later');
});

test('shuffle immediately changes the upcoming order and future additions go to the end',() => {
  const queue = new RadioPlaylist(['current','first','second'],undefined,true);
  queue.shuffleUpcoming();
  assert.equal(queue.current,'current');
  assert.deepEqual(queue.remaining,['second','first']);
  assert.equal(queue.advance(),'second');
  assert.equal(queue.append(['added later']),1);
  assert.deepEqual([queue.advance(),queue.advance(),queue.advance(),queue.advance()],['first','current','added later','second']);
});

test('the bridge appends requests in the same channel and announces each track once',() => {
  const commands = [];
  const cards = [];
  const bridge = new RadioVoiceBridge('',() => true,event => cards.push(event));
  bridge.socket = {send:raw => commands.push(JSON.parse(raw)),close() {}};
  const message = data => bridge.message(JSON.stringify({...data,id:commands[0]?.id}));
  message({type:'hello',version:4,queues:true});
  listen(bridge);
  listen(bridge,elsewhere);
  assert.deepEqual(bridge.control({action:'play',guildId,requesterId:elsewhere,textChannelId:elsewhere,track:'yt-AbCd1234_-Z'}),{state:'connecting',channelId});
  const track = {type:'playing',track:'yt-AbCd1234_-Z',video:'AbCd1234_-Z',entry:crypto.randomUUID()};
  message(track);
  message(track);
  assert.equal(cards.length,1);
  assert.equal(cards[0].textChannelId,elsewhere);
  assert.deepEqual(bridge.control({action:'play',guildId:elsewhere,requesterId:elsewhere,track:'yt-VideoFork00'}),{state:'busy'});
  assert.deepEqual(bridge.control({action:'play',guildId,requesterId:elsewhere,track:'yt-list-PLExample12345678'}),{state:'queue-adding'});
  assert.equal(commands.at(-1).type,'enqueue');
  assert.equal(bridge.control(read()).pending,1);
  message({type:'queue',count:1,items:[{track:'yt-VideoFork00',title:'Next song'}],result:{added:1}});
  assert.equal(bridge.control(read()).pending,0);
  assert.equal(bridge.control(read()).upNext[0].title,'Next song');
  assert.equal(cards.at(-1).refresh,true);
  message({type:'queue',count:3519,items:[{track:'ost-example',title:'Start of an album'}],result:{added:3519}});
  assert.equal(bridge.control(read()).upcoming,3519);
  assert.equal(bridge.control(read()).queueNotice.added,3519);
  message({...track,entry:crypto.randomUUID()});
  assert.equal(cards.filter(card => !card.refresh).length,2);
  bridge.control({action:'stop',guildId});
  assert.deepEqual(cards.at(-1),{guildId,clear:true});
});

test('two servers can play, control, and end their own radio sessions independently',async t => {
  t.mock.timers.enable({apis:['setTimeout','Date']});
  const secondGuild = '555555555555555555';
  const secondChannel = '666666666666666666';
  const secondListener = '777777777777777777';
  const bot = '888888888888888888';
  const commands = [];
  const gateway = [];
  const bridge = new RadioVoiceBridge('',payload => { gateway.push(payload.d); return true; });
  const message = data => bridge.message(JSON.stringify(data));
  t.after(() => bridge.finishAll('idle',true));
  bridge.socket = {send(raw) {
    const payload = JSON.parse(raw);
    commands.push(payload);
    if (payload.action === 'snapshot') {
      message({type:'dashboard',id:payload.id,result:{queue:{items:[{entryId:payload.sessionId}]}}});
    }
  },close() {}};
  message({type:'hello',version:4,queues:true,dashboard:true,multiGuild:true});
  for (const [guild,channel,listener] of [[guildId,channelId,elsewhere],[secondGuild,secondChannel,secondListener]]) {
    bridge.gatewayEvent({t:'GUILD_CREATE',d:{id:guild,voice_states:[{user_id:listener,channel_id:channel}]}},bot);
  }

  const start = (guild,requesterId,track) => {
    assert.equal(bridge.control({action:'play',guildId:guild,requesterId,track}).state,'connecting');
    return commands.at(-1);
  };
  const finishJoining = (play,title) => {
    message({type:'join',id:play.id});
    bridge.gatewayEvent({t:'VOICE_STATE_UPDATE',d:{user_id:bot,guild_id:play.guildId,channel_id:play.channelId,
      member:{user:{bot:true}}}},bot);
    assert.equal(commands.at(-1).id,play.id);
    message({type:'playing',id:play.id,track:play.track,title,trackCount:2});
  };
  const first = start(guildId,elsewhere,'yt-AbCd1234_-Z');
  const second = start(secondGuild,secondListener,'yt-VideoFork00');
  assert.notEqual(first.id,second.id);
  finishJoining(second,'Second server');
  finishJoining(first,'First server');
  assert.deepEqual(gateway.map(({guild_id,channel_id}) => [guild_id,channel_id]),[[secondGuild,secondChannel],[guildId,channelId]]);

  const env = {PRESENCE:{idFromName:name => name,get:() => ({fetch:(url,options) => bridge.fetch(new Request(url,options))})}};
  const firstDashboard = await radioDashboardRequest(env,elsewhere,{action:'snapshot',offset:0});
  const secondDashboard = await radioDashboardRequest(env,secondListener,{action:'snapshot',offset:0});
  assert.equal(firstDashboard.busy,false);
  assert.equal(firstDashboard.playback.title,'First server');
  assert.equal(firstDashboard.queue.items[0].entryId,first.id);
  assert.equal(secondDashboard.busy,false);
  assert.equal(secondDashboard.playback.title,'Second server');
  assert.equal(secondDashboard.queue.items[0].entryId,second.id);
  assert.deepEqual(await radioDashboardRequest(env,secondListener,{action:'stop',guildId,channelId}),{state:'voice-changed'});

  assert.deepEqual(bridge.control({action:'pause',guildId}),{state:'paused'});
  assert.deepEqual(commands.at(-1),{type:'pause',id:first.id});
  assert.deepEqual(bridge.control({action:'skip',guildId:secondGuild}),{state:'skipping'});
  assert.equal(commands.at(-1).id,second.id);

  t.mock.timers.tick(5*60_000);
  assert.equal(bridge.control(read()).state,'left-idle');
  assert.deepEqual(commands.at(-1),{type:'stop',id:first.id});
  assert.equal(bridge.control({action:'status',guildId:secondGuild}).state,'playing');

  const replacement = start(guildId,elsewhere,'yt-AbCd1234_-Z');
  message({type:'idle',id:first.id});
  assert.equal(bridge.sessions.get(guildId).id,replacement.id);
  assert.equal(bridge.control(read()).state,'connecting');
  bridge.disconnect(bridge.socket);
  assert.equal(bridge.sessions.size,0);
  assert.equal(bridge.control({action:'status',guildId:secondGuild}).state,'offline');
});

test('Now Playing refreshes on controls while playback time stays available to status',t => {
  t.mock.timers.enable({apis:['setTimeout','Date']});
  const cards = [];
  const bridge = new RadioVoiceBridge('',() => true,event => cards.push(event));
  bridge.socket = {send(){},close(){}};
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,timing:true,audioProgress:true}));
  listen(bridge);
  bridge.control({action:'play',guildId,textChannelId:elsewhere,track:'yt-AbCd1234_-Z',requesterId:elsewhere});
  const entry = crypto.randomUUID();
  const playing = {type:'playing',id:bridge.sessions.get(guildId).id,entry,run:crypto.randomUUID(),track:'yt-AbCd1234_-Z',
    video:'AbCd1234_-Z',requesterId:userId,duration:180};
  bridge.message(JSON.stringify(playing));
  bridge.message(JSON.stringify({type:'audio-progress',id:playing.id,run:crypto.randomUUID(),processedMs:5000}));
  assert.equal(bridge.control(read()).audioProcessedMs,undefined);
  bridge.message(JSON.stringify({type:'audio-progress',id:playing.id,run:playing.run,processedMs:4800}));
  assert.equal(bridge.control(read()).audioProcessedMs,4800);
  assert.equal(bridge.control(read()).elapsed,0);
  t.mock.timers.tick(15000);
  assert.equal(bridge.control(read()).elapsed,15);
  assert.equal(cards.length,1);
  bridge.control({action:'pause',guildId});
  t.mock.timers.tick(30000);
  assert.equal(bridge.control(read()).elapsed,15);
  assert.equal(cards.at(-1).state,'paused');
  bridge.control({action:'resume',guildId});
  bridge.message(JSON.stringify(playing));
  t.mock.timers.tick(15000);
  assert.equal(bridge.control(read()).elapsed,30);
  assert.equal(cards.at(-1).state,'playing');
  assert.equal(cards.length,3);
  assert.equal(cards.filter(card => !card.refresh).length,1);
  bridge.control({action:'stop',guildId});
});

test('the signed-in player accepts explicit YouTube tracks from any artist',async () => {
  const id = 'VideoFork00';
  const audio = await resolveYoutubeAudio({id},undefined,async () => assert.fail('No uploader lookup required'),async video => {
    assert.equal(video,id);
    return new Response('audio data').body;
  });
  assert.equal(audio.id,id);
  assert.equal(await new Response(audio.body).text(),'audio data');
  const catalog = async args => {
    assert.ok(args.at(-1).endsWith('list=PLExample12345678'));
    return {entries:[{id,title:'Another Artist',channel_id:'different-uploader'},
      {id:'AbCd1234_-Z',title:'The Zame',channel_id:'UCKKKbeAhjKYJfOy5Opg8lcQ'}]};
  };
  assert.equal((await buildYoutubeQueue('yt-list-PLExample12345678',undefined,undefined,catalog)).size,2);
});

test('Spotify links from another artist use an artist and title match from Lavalink',async () => {
  const wrong = 'AbCd1234_-Z';
  const right = 'VideoFork00';
  const spotify = {title:'An Ordinary Track',id:'0123456789abcdefghijKL',seconds:150,artists:['Different Artist'],stationArtist:false};
  const lookup = async (url,{headers}) => {
    assert.equal(url.origin,'http://127.0.0.1:2333');
    assert.equal(headers.Authorization,'fixture');
    const info = {title:spotify.title,length:150000,sourceName:'youtube'};
    const identifier = url.searchParams.get('identifier');
    if (identifier === 'ytsearch:An Ordinary Track Different Artist') {
      return Response.json({loadType:'search',data:[
        {info:{...info,identifier:wrong,author:'Someone Else'}},
        {info:{...info,identifier:right,author:'Different Artist - Topic'}},
      ]});
    }
    assert.equal(identifier,'https://www.youtube.com/watch?v='+right);
    return Response.json({loadType:'track',data:{info:{...info,identifier:right,author:'Different Artist'}}});
  };
  const audio = await resolveYoutubeAudio({spotify},undefined,async () => assert.fail('Lavalink has a matching track'),
    async id => {assert.equal(id,right);return new Response('audio').body;},
    async () => assert.fail('Artist matching must not use The Zame catalog'),createLavalinkSearch('fixture',lookup));
  assert.equal(audio.id,right);
  assert.deepEqual(await createLavalinkTrackInfo('fixture',lookup)(right),
    {id:right,title:spotify.title,author:'Different Artist',duration:150});
});

test('older voice players cannot try to match another artist against The Zame',() => {
  const bridge = new RadioVoiceBridge('',() => true);
  bridge.socket = {send(){},close(){}};
  const track = '0123456789abcdefghijKL';
  listen(bridge);
  const request = {action:'play',guildId,requesterId:elsewhere,track:'spotify-'+track,tracks:[{id:track,stationArtist:false}]};
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true}));
  assert.deepEqual(bridge.control(request),{state:'music-update-required'});
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,anyArtist:true}));
  assert.deepEqual(bridge.control(request),{state:'connecting',channelId});
  bridge.control({action:'stop',guildId});
});

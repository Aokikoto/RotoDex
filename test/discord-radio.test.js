import test from 'node:test';
import assert from 'node:assert/strict';
import {commands,handleDiscord} from '../src/discord.js';
import {RotoDexRadio} from '../src/radio.js';
import {RadioVoiceBridge} from '../src/radio-voice.js';
import {createRadioAnnouncer} from '../src/radio-announcement.js';
import {gameCover,soundtrackGameCover} from '../src/game-covers.js';

const origin = 'https://example.com';
const denied = '111111111111111111';
const member = '222222222222222222';
const guest = '333333333333333333';
const guild = '444444444444444444';
const channel = '555555555555555555';
const app = '666666666666666666';
const artist = 'A'.repeat(22);
const otherArtist = 'B'.repeat(22);
const album = 'C'.repeat(22);
const track = 'D'.repeat(22);

function station(catalog,env = {}) {
  const values = new Map();
  let last = Promise.resolve();
  const storage = {
    get:async key => structuredClone(values.get(key)),
    put:async (key,value) => values.set(key,structuredClone(value)),
    delete:async key => values.delete(key),
    transaction:callback => {
      const work = last.then(() => callback(storage));
      last = work.catch(() => {});
      return work;
    },
  };
  const instance = new RotoDexRadio({storage},env,catalog);
  return {
    storage,instance,
    binding:{
      idFromName:name => name,
      get:() => ({fetch:(url,options) => instance.fetch(new Request(url,options))}),
    },
  };
}

const keys = await crypto.subtle.generateKey('Ed25519',true,['sign','verify']);
const hex = value => Buffer.from(value).toString('hex');
const publicKey = hex(await crypto.subtle.exportKey('raw',keys.publicKey));

async function interaction(env, input) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = JSON.stringify({application_id:app,token:'test-token',...input});
  const signature = await crypto.subtle.sign('Ed25519',keys.privateKey,new TextEncoder().encode(timestamp + body));
  const waits = [];
  const result = await handleDiscord(new Request(origin + '/discord/interactions',{
    method:'POST',body,headers:{'X-Signature-Timestamp':timestamp,'X-Signature-Ed25519':hex(signature)},
  }),{DISCORD_PUBLIC_KEY:publicKey,...env},{waitUntil:task => waits.push(task)},{});
  const data = await result.json();
  await Promise.all(waits);
  return {data,deferred:waits.length};
}

const subcommand = (name,options = []) => ({name:'radio',options:[{type:1,name,options}]});
const option = (name,value) => ({name,value});
const privateUser = id => ({user:{id},context:2});
const guildUser = (id,permissions = '0') => ({member:{user:{id},permissions},context:0,guild_id:guild});

test('radio registers the catalog and voice subcommands for both installs and all three contexts',() => {
  const spec = commands.find(command => command.name === 'radio');
  assert.deepEqual(spec.integration_types,[0,1]);
  assert.deepEqual(spec.contexts,[0,1,2]);
  assert.deepEqual(spec.options.map(sub => sub.name),['status','queue','artist','configure','test','play','stop']);
  assert.ok(spec.options.every(sub => sub.type === 1 && !sub.autocomplete));
  const play = commands.find(command => command.name === 'play');
  assert.equal(play.options.find(option => option.name === 'track').required,true);
  const soundtrack = spec.options.find(sub => sub.name === 'play').options;
  assert.deepEqual(soundtrack.map(option => [option.name,Boolean(option.required),option.autocomplete]),[
    ['game',false,true],['track',false,true],
  ]);
  assert.ok(commands.some(command => command.name === 'queue'));
});

test('the ID exception applies to every signed interaction before any work starts',async t => {
  const fetch = t.mock.method(globalThis,'fetch',async () => assert.fail('Unexpected outbound request'));
  const env = {
    DALE_USER_ID:denied,
    RADIO:{idFromName:() => assert.fail('Unexpected radio access')},
    ASSETS:{fetch:() => assert.fail('Unexpected autocomplete or asset access')},
  };
  const expected = {type:4,data:{
    content:'You are not authorized to use RotoDex.',flags:64,allowed_mentions:{parse:[]},
  }};
  for (const [type,data] of [
    [2,{name:'pokemon',options:[option('name','rotom')]}],
    [2,subcommand('configure',[option('artist',artist)])],
    [2,subcommand('play')],
    [3,{custom_id:'any-button',component_type:2}],
    [3,{custom_id:'rd-radio:releases:0',component_type:3,values:[album]}],
    [5,{custom_id:'any-modal',components:[]}],
  ]) {
    for (const actor of [guildUser(denied,'8'),privateUser(denied)]) {
      const result = await interaction(env,{...actor,type,data});
      assert.deepEqual(result,{data:expected,deferred:0});
    }
  }
  const autocomplete = await interaction(env,{...guildUser(denied,'8'),type:4,data:{
    name:'trainer',options:[{name:'name',value:'brock',focused:true}],
  }});
  assert.deepEqual(autocomplete,{data:{type:8,data:{choices:[]}},deferred:0});
  assert.equal(fetch.mock.callCount(),0);
  assert.deepEqual((await interaction(env,{type:1})).data,{type:1});
});

test('ordinary users can configure and browse radio in guilds and private channels',async t => {
  const network = {
    configured:true,
    checkAuthentication:async () => {},
    findDefaultArtist:async () => artist,
    artist:async id => ({id,name:id === artist ? 'The Zame' : 'Other Artist',url:'https://open.spotify.com/artist/' + id}),
    releases:async () => ({
      items:[{id:album,name:'Radio Album',url:'https://open.spotify.com/album/' + album,date:'2025',image:'https://i.scdn.co/image/cover'}],
      previous:null,next:10,
    }),
    tracks:async () => ({
      items:[{id:track,name:'Opening Theme',url:'https://open.spotify.com/track/' + track,durationMs:185000}],
      previous:null,next:8,
    }),
  };
  const {binding,storage} = station(network);
  const env = {DALE_USER_ID:denied,RADIO:binding};
  const replies = [];
  t.mock.method(globalThis,'fetch',async (url,options) => {
    assert.match(url,/^https:\/\/discord\.com\/api\/v10\/webhooks\//);
    replies.push(JSON.parse(options.body));
    return new Response(null,{status:204});
  });

  const configured = await interaction(env,{
    ...guildUser(member),type:2,data:{
      ...subcommand('configure',[option('artist','https://open.spotify.com/artist/' + artist),option('voice_channel',channel)]),
      resolved:{channels:{[channel]:{type:2}}},
    },
  });
  assert.deepEqual(configured.data,{type:5,data:{flags:64}});
  assert.match(replies.at(-1).embeds[0].description,new RegExp(channel));
  assert.deepEqual(await storage.get('radio-station:guild:' + guild),{artistId:artist,voiceChannelId:channel});

  await interaction(env,{...guildUser(guest),type:2,data:subcommand('status')});
  assert.match(replies.at(-1).components[0].components[0].content,new RegExp(channel));
  const art = await interaction(env,{...guildUser(guest),type:2,data:subcommand('artist')});
  assert.deepEqual(art.data,{type:5});
  const {embeds,components} = replies.at(-1);
  assert.equal(embeds[0].title,'Radio Album');
  assert.equal(embeds[0].thumbnail.url,'https://i.scdn.co/image/cover');
  assert.equal(embeds[0].author.icon_url,origin + '/radio/spotify-icon-white.png');
  assert.equal(embeds[0].url,'https://open.spotify.com/album/' + album);
  assert.match(embeds[0].description,/Opening Theme.*3:05/);
  assert.match(embeds[0].description,new RegExp('open.spotify.com/track/' + track));
  assert.equal(components.length,2);

  const menu = await interaction(env,{...guildUser(member),type:3,data:{
    custom_id:components[1].components[0].custom_id,component_type:3,values:['offset-8'],
  }});
  assert.deepEqual(menu.data,{type:6});
  assert.equal(replies.at(-1).embeds[0].title,'Radio Album');

  const privateConfig = await interaction(env,{...privateUser(guest),type:2,data:subcommand('configure',[option('artist',otherArtist)])});
  assert.deepEqual(privateConfig.data,{type:5,data:{flags:64}});
  assert.deepEqual(await storage.get('radio-station:user:' + guest),{artistId:otherArtist});
  assert.deepEqual(await storage.get('radio-station:guild:' + guild),{artistId:artist,voiceChannelId:channel});
  const diagnostic = await interaction(env,{...privateUser(member),type:2,data:subcommand('test')});
  assert.deepEqual(diagnostic.data,{type:5,data:{flags:64}});
  assert.match(replies.at(-1).embeds[0].description,/Artist search available[\s\S]*Album tracks available/);

  await interaction(env,{...guildUser(guest),type:2,data:subcommand('configure',[option('clear_voice',true)])});
  assert.deepEqual(await storage.get('radio-station:guild:' + guild),{artistId:artist});
  await interaction(env,{...privateUser(guest),type:2,data:subcommand('configure',[option('artist','default')])});
  assert.equal(await storage.get('radio-station:user:' + guest),undefined);
});

test('radio rejects a stale album selection without requesting unrelated tracks, and merges simultaneous edits',async () => {
  let trackCalls = 0;
  const {instance,storage} = station({
    artist:async () => ({id:artist}),
    releases:async () => ({items:[{id:album}]}),
    tracks:async () => { trackCalls++; },
  });
  const scope = 'guild:' + guild;
  const send = async data => (await instance.fetch(new Request('https://radio.internal/station',{
    method:'POST',body:JSON.stringify({scope,...data}),
  }))).json();
  await Promise.all([
    send({action:'configure',voiceChannelId:channel}),
    send({action:'configure',artistId:artist}),
  ]);
  assert.deepEqual(await storage.get('radio-station:' + scope),{artistId:artist,voiceChannelId:channel});
  assert.deepEqual(await send({action:'artist',albumId:otherArtist}),{error:'stale_release'});
  assert.deepEqual(await send({action:'artist',trackOffset:1}),{error:'invalid'});
  assert.equal(trackCalls,0);
});

test('the private radio test identifies the failing Spotify endpoint without forwarding its response body',async t => {
  const {binding} = station(undefined,{SPOTIFY_CLIENT_ID:'fixture-id',SPOTIFY_CLIENT_SECRET:'fixture-secret'});
  let reply;
  t.mock.method(globalThis,'fetch',async (url,options) => {
    if (url === 'https://accounts.spotify.com/api/token') {
      return Response.json({access_token:'fixture-token',expires_in:3600});
    }
    if (url.startsWith('https://api.spotify.com/v1/search?')) {
      return new Response('private upstream response',{status:503});
    }
    assert.match(url,/^https:\/\/discord\.com\/api\/v10\/webhooks\//);
    reply = JSON.parse(options.body);
    return new Response(null,{status:204});
  });
  const result = await interaction({RADIO:binding},{...guildUser(member),type:2,data:subcommand('test')});
  assert.deepEqual(result.data,{type:5,data:{flags:64}});
  assert.match(reply.embeds[0].description,/Spotify authentication available[\s\S]*Failed check\*\* · Artist search · HTTP 503/);
  assert.doesNotMatch(JSON.stringify(reply),/private upstream response|fixture-(?:id|secret|token)/);
});

test('public radio status cards embed working voice controls and enforce the signed actor check',async t => {
  const track = '0123456789abcdefghijKL';
  const {binding,storage} = station({configured:true,async playback(selection) {
    assert.equal(selection,'spotify-'+track);
    return [{id:track,title:'A track by The Zame',seconds:120}];
  }});
  await storage.put('radio-station:guild:'+guild,{voiceChannelId:channel});
  const events = [];
  const bridge = new RadioVoiceBridge('',() => true);
  bridge.socket = {send:data => events.push(JSON.parse(data)),close() {}};
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,queueShuffle:true}));
  const env = {
    RADIO:binding,DALE_USER_ID:denied,
    PRESENCE:{idFromName:name => name,get:() => ({fetch:(url,options) => bridge.fetch(new Request(url,options))})},
  };
  let reply;
  t.mock.method(globalThis,'fetch',async (url,options) => {
    assert.match(url,/^https:\/\/discord\.com\/api\/v10\/webhooks\//);
    reply = JSON.parse(options.body);
    return new Response(null,{status:204});
  });
  await interaction(env,{...guildUser(guest),type:2,data:subcommand('status')});
  assert.equal(reply.flags,32768);
  assert.equal(reply.components[0].type,17);
  const getButtons = () => reply.components[0].components.slice(1).flatMap(row => row.components);
  const getButton = action => getButtons().find(button => button.custom_id === 'rd-radio:voice:'+action);
  assert.deepEqual(getButtons().map(button => [button.label,button.disabled]),[
    ['Play',false],['Pause',true],['Skip',true],['Stop',true],
    ['Shuffle',true],['Queue',false],['Repeat Queue',true],['Refresh',false],
  ]);
  const press = (id,action) => interaction(env,{...guildUser(id),type:3,data:{component_type:2,custom_id:'rd-radio:voice:'+action}});
  assert.equal((await press(denied,'play')).data.data.flags,64);
  await interaction(env,{...guildUser(guest),type:2,data:subcommand('play')});
  assert.match(reply.embeds[0].description,/Update the Droplet’s voice player/);
  assert.deepEqual(events,[]);
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,queueShuffle:true,soundtracks:true}));
  assert.equal((await press(guest,'play')).data.type,6);
  assert.equal(events[0].type,'play');
  assert.equal(events[0].channelId,channel);
  assert.deepEqual(events[0].soundtrack,{});
  bridge.message(JSON.stringify({type:'playing',id:events[0].id,track:'test',trackCount:1}));
  await press(member,'pause');
  assert.equal(events.at(-1).type,'pause');
  assert.equal(getButton('resume').label,'Resume');
  await press(guest,'resume');
  assert.equal(events.at(-1).type,'resume');
  assert.equal(getButton('pause').label,'Pause');
  assert.equal(getButton('skip').disabled,true);
  assert.equal(getButton('shuffle').disabled,true);
  assert.equal(getButton('repeat').disabled,false);
  await press(guest,'repeat');
  assert.equal(events.at(-1).type,'repeat');
  assert.equal(events.at(-1).enabled,true);
  assert.equal(getButton('repeat').label,'Repeat Queue On');
  bridge.message(JSON.stringify({type:'queue',id:events[0].id,count:1,items:[{track:'only'}]}));
  await press(guest,'status');
  assert.equal(getButton('shuffle').disabled,true);
  assert.equal(getButton('skip').disabled,false);
  assert.deepEqual(bridge.control({action:'shuffle',guildId:guild}),{state:'too-few-to-shuffle'});
  bridge.message(JSON.stringify({type:'queue',id:events[0].id,count:2,items:[{track:'two'},{track:'three'}]}));
  bridge.message(JSON.stringify({type:'playing',id:events[0].id,track:'one',trackCount:3}));
  assert.equal((await press(denied,'shuffle')).data.data.flags,64);
  await press(member,'shuffle');
  assert.equal(events.at(-1).type,'shuffle');
  assert.equal(events.at(-1).enabled,undefined);
  assert.equal(getButton('shuffle').label,'Shuffle');
  assert.equal(getButton('shuffle').disabled,false);
  assert.equal(getButton('skip').disabled,false);
  bridge.message(JSON.stringify({type:'queue',id:events[0].id,count:2,items:[{track:'three'},{track:'two'}]}));
  await press(guest,'queue');
  assert.match(reply.embeds[0].description,/1\. three\n2\. two/);
  await press(guest,'skip');
  assert.equal(events.at(-1).type,'skip');
  bridge.message(JSON.stringify({type:'playing',id:events[0].id,track:'two',trackCount:3}));
  await press(guest,'status');
  assert.match(reply.components[0].components[0].content,/\*\*Track\*\* · two/);
  await press(member,'stop');
  assert.equal(events.at(-1).type,'stop');
  assert.equal(bridge.session,null);
  const game = 'game-'+'a'.repeat(32);
  const song = 'ost-'+'b'.repeat(32);
  bridge.socket.send = raw => {
    const command = JSON.parse(raw);
    events.push(command);
    if (command.type === 'soundtrack-choices') {
      bridge.message(JSON.stringify({type:command.type,id:command.id,choices:[
        {name:'Littleroot Town',value:song},
      ]}));
    }
  };
  const soundtrackChoice = await interaction(env,{...guildUser(guest),type:4,data:subcommand('play',[
    option('game',game),{name:'track',value:'littleroot',focused:true},
  ])});
  assert.deepEqual(soundtrackChoice.data,{type:8,data:{choices:[{name:'Littleroot Town',value:song}]}});
  assert.equal(events.at(-1).game,game);
  await interaction(env,{...guildUser(guest),type:2,data:{name:'play'}});
  assert.match(reply.embeds[0].description,/Paste a YouTube or Spotify/);
  assert.equal(events.at(-1).type,'soundtrack-choices');
  await interaction(env,{...guildUser(guest),type:2,data:subcommand('play')});
  assert.deepEqual(events.at(-1).soundtrack,{});
  await interaction(env,{...guildUser(guest),type:2,data:subcommand('play',[option('game',game)])});
  assert.equal(events.at(-1).type,'enqueue');
  assert.deepEqual(events.at(-1).soundtrack,{game});
  await interaction(env,{...guildUser(guest),type:2,data:subcommand('play',[option('game',game),option('track',song)])});
  assert.deepEqual(events.at(-1).soundtrack,{game,track:song});
  await press(member,'stop');
  const autocomplete = await interaction(env,{...guildUser(guest),type:4,data:{
    name:'play',options:[{type:3,name:'track',focused:true,value:'https://open.spotify.com/track/'+track+'?si=fixture'}],
  }});
  assert.deepEqual(autocomplete.data,{type:8,data:{choices:[{name:'Use this Spotify track',value:'spotify-'+track}]}});
  const direct = await interaction(env,{...guildUser(guest),type:2,data:{
    name:'play',options:[{type:3,name:'track',value:'https://open.spotify.com/track/'+track+'?si=fixture'}],
  }});
  assert.deepEqual(direct.data,{type:5,data:{flags:64}});
  assert.equal(events.at(-1).track,'spotify-'+track);
  assert.deepEqual(events.at(-1).tracks,[{id:track,title:'A track by The Zame',seconds:120}]);
  assert.match(reply.embeds[0].description,/Spotify link accepted/);
  bridge.message(JSON.stringify({
    type:'playing',id:events.at(-1).id,track:'spotify-'+track,video:'AbCd1234_-Z',title:'The Zame — A song',trackCount:1,
  }));
  await press(guest,'status');
  assert.match(reply.components[0].components[0].content,/The Zame — A song.*youtube\.com\/watch\?v=AbCd1234_-Z.*open\.spotify\.com\/track/);
  bridge.message(JSON.stringify({type:'youtube-unavailable',detail:'youtube-sign-in',id:events.at(-1).id}));
  await press(guest,'status');
  const failure = reply.components[0].components[0].content;
  assert.match(failure,/YouTube asked the voice host to sign in/);
  assert.match(failure,/Requested\*\* · Spotify track/);
  assert.match(failure,/Audio source\*\* · YouTube/);
  const shortLink = 'http://youtu.be/KLDjj4DhRo0';
  const shortLinkChoice = await interaction(env,{...guildUser(guest),type:4,data:{
    name:'play',options:[{type:3,name:'track',value:shortLink,focused:true}],
  }});
  assert.deepEqual(shortLinkChoice.data,{type:8,data:{choices:[{name:'Use this YouTube track',value:'yt-KLDjj4DhRo0'}]}});
  await interaction(env,{...guildUser(guest),type:2,data:{
    name:'play',options:[{type:3,name:'track',value:shortLink}],
  }});
  assert.equal(events.at(-1).track,'yt-KLDjj4DhRo0');
  assert.equal(events.at(-1).tracks,undefined);
  for (const data of [{name:'queue'},subcommand('queue'),{custom_id:'rd-radio:voice:queue',component_type:2}]) {
    const opened = await interaction(env,{...guildUser(guest),type:data.component_type ? 3 : 2,data});
    assert.deepEqual(opened.data,{type:5,data:{flags:64}});
    assert.match(reply.embeds[0].title,/Queue/);
  }
  await press(member,'stop');
});

test('a new Now Playing card posts before the bot removes its previous card',async () => {
  const {storage} = station({});
  const calls = [];
  const ids = ['711111111111111111','722222222222222222','733333333333333333'];
  const announce = createRadioAnnouncer(storage,'fixture',undefined,async (url,options) => {
    calls.push({url,...options});
    if (['DELETE','PATCH'].includes(options.method)) return new Response(null,{status:204});
    const id = ids.shift();
    return id === '722222222222222222' ? new Response(null,{status:403}) : Response.json({id});
  });
  const card = {guildId:guild,channelId:channel,textChannelId:app,track:'yt-AbCd1234_-Z',video:'AbCd1234_-Z',upcoming:2};
  await announce({...card,title:'First song'});
  await announce({...card,title:'Could not post'});
  assert.deepEqual(calls.map(call => call.method),['POST','POST']);
  await announce({...card,title:'Next song',entry:'current-entry',requesterId:guest,duration:180,elapsed:5});
  assert.deepEqual(calls.map(call => call.method),['POST','POST','POST','DELETE']);
  assert.match(calls[3].url,new RegExp('/channels/'+app+'/messages/711111111111111111$'));
  const posted = JSON.parse(calls[2].body);
  assert.equal(posted.embeds[0].title,'Next song');
  assert.equal(posted.embeds[0].author.name,'Now playing');
  assert.match(posted.embeds[0].description,/Queued by <@333333333333333333>/);
  assert.match(posted.embeds[0].description,/0:05.*3:00/);
  assert.deepEqual(posted.components[0].components.map(button => button.label),['Pause','Skip','Stop','Shuffle','Queue']);
  assert.ok(posted.components[0].components.every(button => typeof button.emoji?.name === 'string'));
  assert.deepEqual(posted.allowed_mentions,{parse:[]});
  await announce({...card,title:'Next song',entry:'current-entry',duration:180,elapsed:20,refresh:true});
  assert.equal(calls.at(-1).method,'PATCH');
  assert.match(calls.at(-1).url,/733333333333333333$/);
  assert.match(JSON.parse(calls.at(-1).body).embeds[0].description,/0:20.*3:00/);
  await announce({guildId:guild,clear:true});
  assert.match(calls.at(-1).url,/733333333333333333$/);
});

test('Now Playing uses official album art and retains it on refresh with an installed voice player',async () => {
  const {storage} = station({});
  const calls = [];
  const album = 'Pokemon Red, Green, Blue & Yellow';
  const url = 'https://archives.bulbagarden.net/media/upload/8/85/Pok%C3%A9mon_Red_and_Green_Super_Music_Collection.png';
  const announce = createRadioAnnouncer(storage,'fixture',undefined,async (route,options) => {
    calls.push(options);
    return Response.json({id:'733333333333333333'});
  });
  const event = {guildId:guild,channelId:channel,textChannelId:app,track:'ost-'+'a'.repeat(32),
    title:'Opening Movie',album};
  const announcements = [];
  const bridge = new RadioVoiceBridge('',() => true,(...args) => announcements.push(announce(...args)));
  const commands = [];
  bridge.socket = {send:raw => commands.push(JSON.parse(raw)),close() {}};
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,soundtracks:true,soundtrackCovers:true}));
  assert.deepEqual(bridge.control({action:'soundtrack-play',guildId:guild,channelId:channel,textChannelId:app,soundtrack:{}}),{state:'connecting'});
  bridge.message(JSON.stringify({type:'playing',id:commands[0].id,track:event.track,album,title:event.title,
    coverArt:'A'.repeat(16_000),entry:crypto.randomUUID()}));
  await Promise.all(announcements);
  const payload = JSON.parse(calls[0].body);
  assert.equal(payload.embeds[0].thumbnail.url,url);
  assert.equal(payload.embeds[0].title,'Opening Movie');
  assert.match(payload.embeds[0].description,/Pokemon Red, Green, Blue & Yellow/);
  await announce({...event,entry:bridge.session.announced,refresh:true});
  assert.equal(calls.at(-1).method,'PATCH');
  assert.equal(JSON.parse(calls.at(-1).body).embeds[0].thumbnail.url,url);
  bridge.control({action:'stop',guildId:guild});
  await announcements.at(-1);
});

test('soundtrack folders distinguish sequels and match Stadium, Anime Sound, and box-art fallbacks',() => {
  assert.match(soundtrackGameCover('Pokémon Black Version 2 & White Version 2 (NDS)'),/Black_2_.*White_2_Super_Music_Collection/);
  assert.match(soundtrackGameCover('Pokémon Legends Z-A + Mega Dimension'),/Legends_Z-A_.*Mega_Dimension_Super_Music_Collection/);
  assert.match(soundtrackGameCover('Pokémon Stadium (N64)'),/Stadium_EN_boxart\.jpg$/);
  assert.match(soundtrackGameCover('Pokémon Stadium 2 (Nintendo 64)'),/Stadium_2_EN_boxart\.jpg$/);
  assert.match(soundtrackGameCover('Pokemon Anime Sound Collection Vol. 2'),/Pocket_Monsters_Original_Soundtrack_Best_cover\.jpg$/);
  const mastersCover = soundtrackGameCover('Pokémon Masters EX');
  assert.match(mastersCover,/\/Cover11\.png$/);
  assert.equal(soundtrackGameCover('Pokemon Masters EX Jukebox+ Soundtrack'),mastersCover);
  assert.equal(soundtrackGameCover('Pokémon Masters Arena'),undefined);
  const bdspCover = 'https://i1.sndcdn.com/artworks-PgNixONSSXrat9Rk-r4xmAw-t500x500.jpg';
  assert.equal(soundtrackGameCover('Pokémon Brilliant Diamond & Shining Pearl'),bdspCover);
  assert.equal(soundtrackGameCover('Pokémon Shining Pearl'),bdspCover);
  assert.match(soundtrackGameCover('Pokémon Diamond, Pearl & Platinum'),/Diamond_Pok%C3%A9mon_Pearl_Super_Music_Collection/);
  assert.equal(soundtrackGameCover('Pokémon Ultra Moon'),gameCover('ultra-moon'));
  assert.equal(soundtrackGameCover('Some other soundtrack'),undefined);
});

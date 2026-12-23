import test from 'node:test';
import assert from 'node:assert/strict';
import {commands,handleDiscord} from '../src/discord.js';
import {RotoDexRadio} from '../src/radio.js';
import {RadioVoiceBridge} from '../src/radio-voice.js';
import {createRadioAnnouncer} from '../src/radio-announcement.js';
import {radioNowPlayingCard} from '../src/discord-radio.js';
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
  const storage = {
    get:async key => structuredClone(values.get(key)),
    put:async (key,value) => values.set(key,structuredClone(value)),
    delete:async key => values.delete(key),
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
  assert.deepEqual(spec.options.map(sub => sub.name),['dashboard','status','queue','artist','test','play','stop']);
  assert.ok(spec.options.every(sub => sub.type === 1 && !sub.autocomplete));
  const play = commands.find(command => command.name === 'play');
  assert.equal(play.options.find(option => option.name === 'track').required,true);
  const soundtrack = spec.options.find(sub => sub.name === 'play').options;
  assert.deepEqual(soundtrack.map(option => [option.name,Boolean(option.required),option.autocomplete]),[
    ['game',false,true],['track',false,true],
  ]);
  assert.ok(commands.some(command => command.name === 'queue'));
});

test('radio dashboard opens the website with an immediate private link',async () => {
  for (const user of [guildUser(guest),privateUser(guest)]) {
    const result = await interaction({}, {...user,type:2,data:subcommand('dashboard')});
    assert.equal(result.deferred,0);
    assert.equal(result.data.type,4);
    assert.equal(result.data.data.flags,64);
    assert.deepEqual(result.data.data.components,[{type:1,components:[
      {type:2,style:5,label:'Open Dashboard',url:origin+'/radio/#radio'},
    ]}]);
  }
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
    [2,subcommand('artist')],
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

test('ordinary users can browse the default radio artist in guilds and private channels',async t => {
  const network = {
    configured:true,
    checkAuthentication:async () => {},
    findDefaultArtist:async () => artist,
    artist:async id => ({id,name:id === artist ? 'The Zame' : 'Other Artist',url:'https://open.spotify.com/artist/' + id}),
    releases:async id => ({
      items:id === artist ? [{id:album,name:'Radio Album',url:'https://open.spotify.com/album/' + album,date:'2025',image:'https://i.scdn.co/image/cover'}] : [],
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

  await storage.put('radio-station:guild:' + guild,{artistId:otherArtist,voiceChannelId:channel});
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

  const privateCatalog = await interaction(env,{...privateUser(guest),type:2,data:subcommand('artist')});
  assert.deepEqual(privateCatalog.data,{type:5});
  assert.equal(replies.at(-1).embeds[0].title,'Radio Album');
  const diagnostic = await interaction(env,{...privateUser(member),type:2,data:subcommand('test')});
  assert.deepEqual(diagnostic.data,{type:5,data:{flags:64}});
  assert.match(replies.at(-1).embeds[0].description,/Artist search available[\s\S]*Album tracks available/);


});

test('radio rejects a stale album selection without requesting unrelated tracks',async () => {
  let trackCalls = 0;
  const {instance} = station({
    findDefaultArtist:async () => artist,
    artist:async () => ({id:artist}),
    releases:async () => ({items:[{id:album}]}),
    tracks:async () => { trackCalls++; },
  });
  const send = async data => (await instance.fetch(new Request('https://radio.internal/station',{
    method:'POST',body:JSON.stringify(data),
  }))).json();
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
  const otherChannel = '777777777777777777';
  let spotifyCalls = 0;
  let moveDuringLookup = false;
  const {binding,storage} = station({configured:true,async playback(selection) {
    spotifyCalls++;
    if (moveDuringLookup) voice(guest,otherChannel);
    assert.equal(selection,'spotify-'+track);
    return [{id:track,title:'A track by The Zame',seconds:120}];
  }});
  await storage.put('radio-station:guild:'+guild,{voiceChannelId:otherChannel});
  const events = [];
  const bridge = new RadioVoiceBridge('',() => true);
  bridge.gatewayEvent({t:'GUILD_CREATE',d:{id:guild,voice_states:[{user_id:member,channel_id:otherChannel}]}});
  const voice = (user,joined) => bridge.gatewayEvent({t:'VOICE_STATE_UPDATE',d:{guild_id:guild,user_id:user,channel_id:joined}});
  let snapshotItems = [];
  bridge.socket = {send(data) {
    const event = JSON.parse(data);
    events.push(event);
    if (event.action === 'snapshot') bridge.message(JSON.stringify({type:'dashboard',id:event.id,result:{queue:{items:snapshotItems}}}));
  },close() {}};
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,queueShuffle:true}));
  const env = {
    RADIO:binding,DALE_USER_ID:denied,DISCORD_BOT_TOKEN:'fixture',
    EDITION_EMOJIS:{idFromName:name => name,get:() => ({fetch:async () => Response.json({
      applicationId:app,ids:{'pokopia-cover':'12345','masters-ex-cover':'12346'},
    })})},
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
  const getButtons = () => reply.components[0].components.filter(item => item.type === 1).flatMap(row => row.components);
  const getButton = action => getButtons().find(button => button.custom_id === 'rd-radio:voice:'+action);
  assert.deepEqual(getButtons().map(button => [button.emoji?.name,button.label,button.disabled]),[
    ['▶️','Play',false],['⏭️','Skip',true],['⏹️','Stop',true],
    ['🔀','Shuffle',true],['📋','Queue',false],['🔁','Repeat Queue',true],['🔄','Refresh',false],
  ]);
  assert.doesNotMatch(reply.components[0].components[0].content,/Spotify credentials|Catalog artist|777777777777777777|Up next/);
  const press = (id,action) => interaction(env,{...guildUser(id),type:3,data:{component_type:2,custom_id:'rd-radio:voice:'+action}});
  assert.equal((await press(denied,'play')).data.data.flags,64);
  await press(guest,'play');
  assert.match(reply.components[0].components[0].content,/Join a voice channel/);
  await interaction(env,{...guildUser(guest),type:2,data:subcommand('play')});
  assert.match(reply.embeds[0].description,/Join a voice channel/);
  await interaction(env,{...guildUser(guest),type:2,data:{
    name:'play',options:[option('track','https://open.spotify.com/track/'+track)],
  }});
  assert.match(reply.embeds[0].description,/Join a voice channel/);
  assert.equal(spotifyCalls,0);
  assert.deepEqual(events,[]);
  voice(guest,channel);
  await interaction(env,{...guildUser(guest),type:2,data:subcommand('play')});
  assert.match(reply.embeds[0].description,/Update the Droplet’s voice player/);
  assert.deepEqual(events,[]);
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,queueShuffle:true,soundtracks:true,dashboard:true}));
  assert.equal((await press(guest,'play')).data.type,6);
  assert.equal(events[0].type,'play');
  assert.equal(events[0].channelId,channel);
  assert.deepEqual(events[0].soundtrack,{});
  assert.match(reply.components[0].components[0].content,new RegExp('<#'+channel+'>'));
  await interaction(env,{...guildUser(member),type:2,data:subcommand('play')});
  assert.match(reply.embeds[0].description,/already in use in another voice channel/);
  assert.equal(events.length,1);
  bridge.message(JSON.stringify({type:'playing',id:events[0].id,track:'test',trackCount:1}));
  await press(member,'pause');
  assert.equal(events.at(-1).type,'pause');
  assert.equal(getButton('resume').emoji.name,'▶️');
  assert.equal(getButton('resume').label,'Resume');
  await press(guest,'resume');
  assert.equal(events.at(-1).type,'resume');
  assert.equal(getButton('pause').emoji.name,'⏸️');
  assert.equal(getButton('play'),undefined);
  assert.equal(getButton('skip').disabled,true);
  assert.equal(getButton('shuffle').disabled,true);
  assert.equal(getButton('repeat').disabled,false);
  await press(guest,'repeat');
  assert.equal(events.at(-1).type,'repeat');
  assert.equal(events.at(-1).enabled,true);
  assert.equal(getButton('repeat').style,1);
  bridge.message(JSON.stringify({type:'playing',id:events[0].id,track:'ost-'+'a'.repeat(32),
    title:'Current song',album:'Pokémon Pokopia',trackCount:2}));
  const queued = {track:'ost-'+'b'.repeat(32),title:'Next song'};
  snapshotItems = [{...queued,album:'Pokémon Masters EX'}];
  bridge.message(JSON.stringify({type:'queue',id:events[0].id,count:1,items:[queued]}));
  await interaction(env,{...guildUser(guest),type:2,data:subcommand('status')});
  assert.match(reply.components[0].components[0].content,/\*\*Track\*\* · <:rd_pokopia_cover:12345> Current song/);
  assert.match(reply.components[0].components[0].content,/\*\*Up next\*\* · <:rd_masters_ex_cover:12346> Next song/);
  assert.equal(events.at(-1).sessionId,events[0].id);
  assert.doesNotMatch(reply.components[0].components[0].content,/\*\*Upcoming\*\* · 1/);
  assert.equal(getButton('shuffle').disabled,true);
  assert.equal(getButton('skip').disabled,false);
  assert.deepEqual(bridge.control({action:'shuffle',guildId:guild}),{state:'too-few-to-shuffle'});
  bridge.message(JSON.stringify({type:'queue',id:events[0].id,count:2,items:[{track:'two'},{track:'three'}]}));
  bridge.message(JSON.stringify({type:'playing',id:events[0].id,track:'one',trackCount:3}));
  assert.equal((await press(denied,'shuffle')).data.data.flags,64);
  await press(member,'shuffle');
  assert.equal(events.at(-1).type,'shuffle');
  assert.equal(events.at(-1).enabled,undefined);
  assert.equal(getButton('shuffle').emoji.name,'🔀');
  assert.equal(getButton('shuffle').disabled,false);
  assert.equal(getButton('skip').disabled,false);
  bridge.message(JSON.stringify({type:'queue',id:events[0].id,count:2,items:[{track:'three'},{track:'two'}]}));
  await press(guest,'status');
  assert.match(reply.components[0].components[0].content,/\*\*Up next\*\* · three/);
  await press(guest,'queue');
  assert.match(reply.embeds[0].description,/1\. three\n2\. two/);
  await press(guest,'skip');
  assert.equal(events.at(-1).type,'skip');
  bridge.message(JSON.stringify({type:'playing',id:events[0].id,track:'two',trackCount:3}));
  await press(guest,'status');
  assert.match(reply.components[0].components[0].content,/\*\*Track\*\* · two/);
  await press(member,'stop');
  assert.equal(events.at(-1).type,'stop');
  assert.equal(bridge.sessions.size,0);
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
  moveDuringLookup = true;
  const direct = await interaction(env,{...guildUser(guest),type:2,data:{
    name:'play',options:[{type:3,name:'track',value:'https://open.spotify.com/track/'+track+'?si=fixture'}],
  }});
  assert.deepEqual(direct.data,{type:5,data:{flags:64}});
  assert.equal(events.at(-1).track,'spotify-'+track);
  assert.equal(events.at(-1).channelId,otherChannel);
  assert.deepEqual(events.at(-1).tracks,[{id:track,title:'A track by The Zame',seconds:120}]);
  assert.match(reply.embeds[0].description,new RegExp('Spotify link accepted.*<#'+otherChannel+'>'));
  bridge.message(JSON.stringify({
    type:'playing',id:events.at(-1).id,track:'spotify-'+track,video:'AbCd1234_-Z',title:'The Zame — A song',trackCount:1,
  }));
  await press(guest,'status');
  assert.match(reply.components[0].components[0].content,/The Zame — A song.*youtube\.com\/watch\?v=AbCd1234_-Z.*open\.spotify\.com\/track/);
  await press(guest,'pause:now-playing');
  const section = reply.components[0].components[0];
  assert.equal(section.accessory.media.url,'https://i.ytimg.com/vi/AbCd1234_-Z/hqdefault.jpg');
  assert.match(section.components[0].content,/RotoDex Radio.*Paused/);
  assert.equal(getButton('resume:now-playing').label,'Resume');
  await press(guest,'resume:now-playing');
  assert.match(reply.components[0].components[0].components[0].content,/RotoDex Radio.*Now playing/);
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
  assert.equal(posted.flags,32768);
  assert.equal(posted.embeds,undefined);
  assert.equal(posted.components.length,1);
  const [container] = posted.components;
  assert.equal(container.type,17);
  const [section,divider,summary,...rows] = container.components;
  assert.equal(section.type,9);
  assert.equal(section.accessory.type,11);
  assert.match(section.components[0].content,/Now playing[\s\S]*Next song[\s\S]*Queued by <@333333333333333333>/);
  assert.match(section.components[0].content,new RegExp(`Voice channel <#${channel}>`));
  assert.equal(divider.type,14);
  assert.match(summary.content,/Upcoming\*\* 2.*Repeat Queue\*\* Off/);
  assert.doesNotMatch(JSON.stringify(posted),/0:05|3:00|━|┄/);
  assert.deepEqual(rows.map(row => row.components.map(button => [button.emoji?.name,button.label])),[
    [['⏸️','Pause'],['⏭️','Skip'],['⏹️','Stop']],
    [['🔀','Shuffle'],['📋','Queue'],['🔁','Repeat Queue'],['🔄','Refresh']],
  ]);
  assert.deepEqual(posted.allowed_mentions,{parse:[]});
  await announce({...card,title:'Next song',entry:'current-entry',requesterId:guest,duration:180,elapsed:20,refresh:true});
  assert.equal(calls.at(-1).method,'PATCH');
  assert.match(calls.at(-1).url,/733333333333333333$/);
  const patched = JSON.parse(calls.at(-1).body);
  assert.deepEqual(patched.embeds,[]);
  assert.equal(patched.content,null);
  assert.deepEqual(patched.components,posted.components);
  await announce({guildId:guild,clear:true});
  assert.match(calls.at(-1).url,/733333333333333333$/);
});

test('Now Playing uses official album art and retains it on refresh with an installed voice player',async () => {
  const {storage} = station({});
  const calls = [];
  const album = 'Pokemon Red, Green, Blue & Yellow';
  const url = 'https://rotodex.aokikoto.workers.dev/radio/covers/red-green-blue-yellow.webp';
  const announce = createRadioAnnouncer(storage,'fixture',undefined,async (route,options) => {
    calls.push(options);
    return Response.json({id:'733333333333333333'});
  },async () => ({emojiIds:{'bundle-rby':'12347','anime-cover':'12348'},
    upNext:[{track:'ost-'+'b'.repeat(32),title:'Next anime track',album:'Pokémon Anime Sound Collection'}],
  }));
  const event = {guildId:guild,channelId:channel,textChannelId:app,track:'ost-'+'a'.repeat(32),
    title:'Opening Movie',album};
  const announcements = [];
  const bridge = new RadioVoiceBridge('',() => true,(...args) => announcements.push(announce(...args)));
  const commands = [];
  bridge.socket = {send:raw => commands.push(JSON.parse(raw)),close() {}};
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,soundtracks:true,soundtrackCovers:true}));
  bridge.gatewayEvent({t:'GUILD_CREATE',d:{id:guild,voice_states:[{user_id:guest,channel_id:channel}]}});
  assert.deepEqual(bridge.control({action:'soundtrack-play',guildId:guild,requesterId:guest,textChannelId:app,soundtrack:{}}),{state:'connecting',channelId:channel});
  bridge.message(JSON.stringify({type:'playing',id:commands[0].id,track:event.track,album,title:event.title,
    coverArt:'A'.repeat(16_000),entry:crypto.randomUUID()}));
  await Promise.all(announcements);
  const payload = JSON.parse(calls[0].body);
  const section = payload.components[0].components[0];
  assert.equal(section.accessory.media.url,url);
  assert.match(section.components[0].content,/<:rd_bundle_rby:12347> Opening Movie[\s\S]*Pokemon Red, Green, Blue & Yellow/);
  assert.match(payload.components[0].components[2].content,/\*\*Up next\*\* · <:rd_anime_cover:12348> Next anime track/);
  await announce({...event,entry:bridge.sessions.get(guild).announced,refresh:true});
  assert.equal(calls.at(-1).method,'PATCH');
  assert.equal(JSON.parse(calls.at(-1).body).components[0].components[0].accessory.media.url,url);
  bridge.control({action:'stop',guildId:guild});
  await announcements.at(-1);
});

test('soundtrack folders distinguish sequels and match Stadium, Anime Sound, and box-art fallbacks',() => {
  assert.match(soundtrackGameCover('Pokémon Black Version 2 & White Version 2 (NDS)'),/\/black-2-white-2\.webp$/);
  assert.match(soundtrackGameCover('Pokémon Legends Z-A + Mega Dimension'),/\/legends-za\.webp$/);
  assert.match(soundtrackGameCover('Pokémon Stadium (N64)'),/\/stadium\.webp$/);
  assert.match(soundtrackGameCover('Pokémon Stadium 2 (Nintendo 64)'),/\/stadium-2\.webp$/);
  assert.match(soundtrackGameCover('Pokemon Anime Sound Collection Vol. 2'),/\/anime\.webp$/);
  const mastersCover = soundtrackGameCover('Pokémon Masters EX');
  assert.match(mastersCover,/\/masters-ex\.webp$/);
  assert.equal(soundtrackGameCover('Pokemon Masters EX Jukebox+ Soundtrack'),mastersCover);
  assert.equal(soundtrackGameCover('Pokémon Masters Arena'),undefined);
  const bdspCover = 'https://rotodex.aokikoto.workers.dev/radio/covers/brilliant-diamond-shining-pearl.webp';
  assert.equal(soundtrackGameCover('Pokémon Brilliant Diamond & Shining Pearl'),bdspCover);
  assert.equal(soundtrackGameCover('Pokémon Shining Pearl'),bdspCover);
  assert.match(soundtrackGameCover('Pokémon Diamond, Pearl & Platinum'),/\/diamond-pearl-platinum\.webp$/);
  const pokopiaCover = 'https://rotodex.aokikoto.workers.dev/radio/pokopia-cover.jpg';
  assert.equal(soundtrackGameCover('Pokémon Pokopia'),pokopiaCover);
  assert.equal(soundtrackGameCover('Poke\u0301mon Pokopia (Switch 2) (gamerip) (2026)'),pokopiaCover);
  const goldSilverCover = 'https://rotodex.aokikoto.workers.dev/radio/gold-silver-crystal-cover.jpg';
  assert.equal(soundtrackGameCover('Pokémon Gold, Silver & Crystal'),goldSilverCover);
  assert.equal(soundtrackGameCover('Pokémon Crystal'),gameCover('crystal'));
  const ultraCover = 'https://rotodex.aokikoto.workers.dev/radio/ultra-sun-ultra-moon-cover.jpg';
  assert.equal(soundtrackGameCover('Pokémon Ultra Sun & Ultra Moon'),ultraCover);
  assert.equal(soundtrackGameCover('Pokémon Ultra Moon'),ultraCover);
  assert.equal(soundtrackGameCover('Some other soundtrack'),undefined);
});

test('Now Playing shows the artwork belonging to a Masters EX disc or HGSS arrangement',() => {
  const masters = 'Pokémon Masters EX';
  const hgss = 'Pokémon HeartGold & SoulSilver';
  const tracks = [
    [masters,'Pokémon Masters EX Title Screen','ost-a181a392719642ea0f5e1d4a9f522352','masters-ex/disc-01.webp'],
    [masters,'Battle! (Volo)','ost-8789e87942a9652147cc388e759c962a','masters-ex/disc-05.webp'],
    [hgss,'Title Screen','ost-ebfc50712ef755384ac05dfcd32e11a4','hgss-heartgold.webp'],
    [hgss,'Opening Movie','ost-3e4442a38cf004cbcaf0d2de09c0aaf2','hgss-soulsilver.webp'],
  ];
  for (const [album,title,track,cover] of tracks) {
    const {components} = radioNowPlayingCard({album,title,track,state:'playing'});
    assert.equal(components[0].components[0].accessory.media.url,'https://rotodex.aokikoto.workers.dev/radio/covers/'+cover);
  }
  assert.equal(soundtrackGameCover(masters,'ost-'+'0'.repeat(32)),soundtrackGameCover(masters));
});

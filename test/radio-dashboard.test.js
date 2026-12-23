import test from 'node:test';
import assert from 'node:assert/strict';
import {radioDashboard} from '../src/radio-dashboard.js';
import {RadioVoiceBridge} from '../src/radio-voice.js';
import {soundtrackReleaseDates} from '../src/game-covers.js';
import {dashboardLibrary,dashboardSnapshot,moveDashboardTrack} from '../voice-player/dashboard.mjs';

const origin = 'https://radio.example';
const root = '/api/radio/dashboard';
const guildId = '123456789012345678';
const channelId = '234567890123456789';
const otherChannel = '456789012345678901';
const listener = '567890123456789012';
const owner = '678901234567890123';
const entryId = 'b5e2f05d-a07e-4db1-94a1-410b8a1d8021';

test('Discord sign-in binds the dashboard to the verified account and its current voice channel',async t => {
  const sent = [];
  const cards = [];
  const gateway = [];
  const bridge = new RadioVoiceBridge('',event => { gateway.push(event); return true; },event => cards.push(event));
  t.after(() => bridge.finishAll('idle',true));
  bridge.socket = {close(){},send(message) {
    const request = JSON.parse(message);
    sent.push(request);
    if (request.type !== 'dashboard') return;
    const result = request.action === 'snapshot'
      ? {
        playback:{entryId,state:'playing',album:'Pokémon Masters EX',title:'Battle! (Volo)',
          track:'ost-8789e87942a9652147cc388e759c962a',elapsed:12,duration:180},
        queue:{offset:0,total:1,items:[{entryId,album:'Pokémon HeartGold & SoulSilver',title:'Opening Movie',
          track:'ost-3e4442a38cf004cbcaf0d2de09c0aaf2'}]},
      }
      : request.action === 'seek' ? {state:'seeking',seekId:request.id}
      : request.action === 'previous' ? {state:'rewinding'} : {state:'moved'};
    bridge.message(JSON.stringify({type:'dashboard',id:request.id,result}));
  }};
  bridge.message(JSON.stringify({type:'hello',version:4,queues:true,dashboard:true,soundtracks:true,dashboardQueueControls:true,dashboardPlayNext:true}));
  const guildIcon = 'a'.repeat(32);
  bridge.gatewayEvent({t:'GUILD_CREATE',d:{id:guildId,name:'Test guild',icon:guildIcon,channels:[{id:channelId,type:2,name:'Radio'}],
    voice_states:[{user_id:owner,channel_id:channelId},{user_id:listener,channel_id:otherChannel}]}});
  assert.equal(bridge.control({action:'soundtrack-play',guildId,requesterId:owner,soundtrack:{}}).state,'connecting');

  const env = {DISCORD_APPLICATION_ID:guildId,DISCORD_CLIENT_SECRET:'fixture-client-secret\n',
    PRESENCE:{idFromName:name => name,get:() => ({fetch:(url,options) => bridge.fetch(new Request(url,options))})},
  };
  let rejectClient = false;
  const oauth = t.mock.method(globalThis,'fetch',async (url,options) => {
    if (url.endsWith('/oauth2/token')) {
      assert.equal(options.headers['Content-Type'],'application/x-www-form-urlencoded');
      const form = new URLSearchParams(options.body);
      assert.equal(form.get('client_secret'),'fixture-client-secret');
      assert.equal(form.get('redirect_uri'),origin+root+'/callback');
      assert.equal(form.get('code'),'fixture-code');
      if (rejectClient) return Response.json({error:'invalid_client'},{status:400});
      return Response.json({access_token:'fixture-access-token'});
    }
    assert.equal(url,'https://discord.com/api/v10/users/@me');
    assert.equal(options.headers.Authorization,'Bearer fixture-access-token');
    return Response.json({id:listener,username:'test-listener'});
  });
  const open = (suffix,options) => radioDashboard(new Request(origin+root+suffix,options),env);
  assert.equal((await (await open('')).json()).profile,null);
  const credentials = await open('/login');
  const authUrl = new URL(credentials.headers.get('Location'));
  assert.equal(authUrl.origin,'https://discord.com');
  assert.equal(authUrl.searchParams.get('scope'),'identify');
  const nonceCookie = credentials.headers.get('Set-Cookie').split(';')[0];
  const state = authUrl.searchParams.get('state');
  const callback = suffix => open('/callback?code=fixture-code&state='+suffix,{headers:{Cookie:nonceCookie}});
  assert.equal((await callback('wrong')).headers.get('Location'),'/radio/?login=expired');
  assert.equal((await open('/callback?error=access_denied&state='+state,{headers:{Cookie:nonceCookie}})).headers.get('Location'),'/radio/?login=denied');
  assert.equal(oauth.mock.callCount(),0);

  rejectClient = true;
  assert.equal((await callback(state)).headers.get('Location'),'/radio/?login=configuration');
  rejectClient = false;

  const signedIn = await callback(state);
  assert.equal(signedIn.headers.get('Location'),'/radio/');
  const session = signedIn.headers.getSetCookie().find(value => value.startsWith('__Host-rotodex-radio='));
  assert.match(session,/HttpOnly; Secure; SameSite=Lax/);
  assert.doesNotMatch(session,/fixture-access-token|fixture-client-secret/);
  const cookie = session.split(';')[0];
  const read = async () => (await open('',{headers:{Cookie:cookie}})).json();
  const post = async (details,site = origin) => (await open('',{method:'POST',headers:{Cookie:cookie,Origin:site},
    body:JSON.stringify({guildId,channelId,...details})})).json();

  const outside = await read();
  assert.equal(outside.profile.id,listener);
  assert.equal(outside.voice.channelId,otherChannel);
  assert.equal(outside.busy,true);
  assert.equal(outside.playback.title,undefined);
  assert.equal((await post({action:'stop'})).state,'voice-changed');
  assert.equal((await post({action:'play',channelId:otherChannel,soundtrack:{}})).state,'busy');
  assert.equal((await post({action:'stop'},'https://another.example')).state,'forbidden');

  bridge.gatewayEvent({t:'VOICE_STATE_UPDATE',d:{guild_id:guildId,user_id:listener,channel_id:channelId}});
  const current = await read();
  assert.equal(current.voice.channelName,'Radio');
  assert.equal(current.voice.guildName,'Test guild');
  assert.equal(current.voice.guildIcon,'https://cdn.discordapp.com/icons/'+guildId+'/'+guildIcon+'.png?size=64');
  assert.equal(current.playback.elapsed,12);
  assert.match(current.playback.cover,/\/radio\/covers\/masters-ex\/disc-05\.webp$/);
  assert.equal(current.queue.items[0].entryId,entryId);
  assert.match(current.queue.items[0].cover,/\/radio\/covers\/hgss-soulsilver\.webp$/);
  assert.equal((await post({action:'seek',entryId,position:90})).state,'seeking');
  assert.equal(sent.at(-1).position,90);
  assert.equal((await post({action:'previous',entryId})).state,'rewinding');
  assert.equal(sent.at(-1).action,'previous');
  assert.equal(sent.at(-1).entryId,entryId);
  assert.equal((await post({action:'move',entryId,direction:'down'})).state,'moved');
  assert.equal(sent.at(-1).direction,'down');
  await open('?view=library',{headers:{Cookie:cookie}});
  assert.deepEqual(sent.at(-1).releases,soundtrackReleaseDates);

  const count = sent.length;
  bridge.gatewayEvent({t:'VOICE_STATE_UPDATE',d:{guild_id:guildId,user_id:listener,channel_id:null}});
  assert.equal((await post({action:'skip'})).state,'not-in-voice');
  assert.equal(sent.length,count);
  assert.equal((await open('',{headers:{Cookie:cookie.slice(0,-4)+'xxxx'}})).status,200);
  assert.equal((await (await open('',{headers:{Cookie:cookie.slice(0,-4)+'xxxx'}})).json()).profile,null);
  bridge.control({action:'stop',guildId});

  bridge.gatewayEvent({t:'VOICE_STATE_UPDATE',d:{guild_id:guildId,user_id:listener,channel_id:channelId}});
  const music = await post({action:'play',link:'https://youtu.be/AbCd1234_-Z',textChannelId:otherChannel});
  assert.deepEqual(music,{state:'connecting',channelId});
  const started = sent.at(-1);
  assert.equal(started.track,'yt-AbCd1234_-Z');
  assert.equal(started.requesterId,listener);
  bridge.message(JSON.stringify({type:'playing',id:started.id,track:started.track,entry:entryId,title:'Music track'}));
  assert.equal((await post({action:'pause'})).state,'paused');
  assert.equal((await post({action:'resume'})).state,'playing');
  assert.equal((await post({action:'play',link:'https://youtu.be/VideoFork00'})).state,'queue-adding');
  bridge.message(JSON.stringify({type:'playing',id:started.id,track:'yt-VideoFork00',entry:crypto.randomUUID()}));
  const status = () => bridge.control({action:'status',guildId});
  bridge.message(JSON.stringify({type:'queue',id:started.id,count:4,items:[]}));
  assert.equal((await post({action:'clear-queue'})).state,'queue-cleared');
  assert.deepEqual(sent.at(-1),{type:'clear-queue',id:started.id,generation:1});
  bridge.message(JSON.stringify({type:'queue',id:started.id,count:5,items:[]}));
  assert.equal(status().upcoming,0);
  assert.equal(status().state,'playing');
  assert.equal(status().track,'yt-VideoFork00');
  assert.equal((await post({action:'play',link:'https://youtu.be/AbCd1234_-Z'})).state,'queue-adding');
  bridge.message(JSON.stringify({type:'queue',id:started.id,generation:1,count:1,items:[],result:{added:1}}));
  assert.equal(status().pending,0);
  assert.equal(status().upcoming,1);
  assert.equal((await post({action:'repeat'})).state,'playing');

  const gatewayCount = gateway.length;
  const soundtrack = {game:'game-'+'1'.repeat(32),track:'ost-'+'2'.repeat(32)};
  assert.equal((await post({action:'queue-track',soundtrack:{game:soundtrack.game}})).state,'invalid');
  assert.equal((await post({action:'play-next',soundtrack:{game:soundtrack.game}})).state,'invalid');
  bridge.message(JSON.stringify({type:'queue',id:started.id,generation:1,count:3518,items:[]}));
  assert.equal((await post({action:'queue-track',soundtrack})).state,'queue-adding');
  assert.deepEqual(sent.at(-1),{type:'enqueue',id:started.id,requesterId:listener,soundtrack,singleTrack:true});
  assert.equal((await post({action:'play-next',soundtrack})).state,'queue-adding');
  assert.deepEqual(sent.at(-1),{type:'enqueue',id:started.id,requesterId:listener,soundtrack,singleTrack:true,playNext:true});
  assert.equal(status().track,'yt-VideoFork00');
  assert.deepEqual(await post({action:'play',soundtrack}),{state:'connecting',channelId,replacing:true});
  const single = sent.at(-1);
  assert.equal(single.type,'play');
  assert.notEqual(single.id,started.id);
  assert.deepEqual(single.soundtrack,soundtrack);
  assert.equal(single.singleTrack,true);
  assert.equal(single.repeat,true);
  assert.equal(gateway.length,gatewayCount);
  bridge.message(JSON.stringify({type:'queue',id:started.id,generation:1,count:50,items:[]}));
  assert.equal(status().upcoming,undefined);
  assert.deepEqual(cards,[]);

  const radio = await post({action:'play',soundtrack:{}});
  assert.deepEqual(radio,{state:'connecting',channelId,replacing:true});
  assert.deepEqual(sent.at(-1).soundtrack,{});
  assert.equal(sent.at(-1).singleTrack,undefined);
  assert.notEqual(sent.at(-1).id,single.id);
  bridge.message(JSON.stringify({type:'library-empty',id:sent.at(-1).id}));
  assert.equal((await read()).playback.state,'library-empty');
  bridge.gatewayEvent({t:'VOICE_STATE_UPDATE',d:{guild_id:guildId,user_id:listener,channel_id:otherChannel}});
  assert.equal((await read()).playback.state,'idle');
  assert.deepEqual(await post({action:'queue-track',channelId:otherChannel,soundtrack}),{state:'connecting',channelId:otherChannel});
  assert.equal(sent.at(-1).type,'play');
  assert.equal(sent.at(-1).singleTrack,true);
});

test('radio stations sort by the first game release before the library is paginated',() => {
  const names = ['Pokémon Anime Sound Collection','Pokémon Pokopia','Pokémon Scarlet & Violet',
    'Pokémon Legends: Z-A','Pokémon Masters EX','Pokémon Stadium 2','Pokémon Stadium (N64)',
    'Pokémon Diamond, Pearl & Platinum','Pokémon Red, Green, Blue & Yellow'];
  const others = Array.from({length:24},(_,index) => 'Other soundtrack '+String(index).padStart(2,'0'));
  const library = [...others,...names].map((name,index) => ({id:'game-'+index,name,tracks:[]}));
  const releases = soundtrackReleaseDates;
  assert.deepEqual(dashboardLibrary(library,{releases}).items.slice(0,7).map(item => item.name),[
    'Pokémon Red, Green, Blue & Yellow','Pokémon Stadium (N64)','Pokémon Stadium 2',
    'Pokémon Diamond, Pearl & Platinum','Pokémon Scarlet & Violet',
    'Pokémon Legends: Z-A','Pokémon Pokopia',
  ]);
  const search = dashboardLibrary(library,{releases,query:'stadium'});
  assert.deepEqual(search.items.map(item => item.name),['Pokémon Stadium (N64)','Pokémon Stadium 2']);
  const lastPage = dashboardLibrary(library,{releases,offset:24});
  assert.equal(lastPage.items.length,9);
  assert.deepEqual(lastPage.items.slice(-2).map(item => item.name),['Pokémon Masters EX','Pokémon Anime Sound Collection']);
});

test('dashboard pages keep audio paths private and queue reordering targets a stable entry',() => {
  const game = 'game-'+'1'.repeat(32);
  const tracks = Array.from({length:31},(_,index) => ({
    id:'ost-'+String(index).padStart(32,'0'),name:'Track '+index,file:'/private/track-'+index+'.mp3',
  }));
  const library = [{id:game,name:'Pokémon Pokopia',tracks}];
  const page = dashboardLibrary(library,{game,offset:24});
  assert.equal(page.total,31);
  assert.equal(page.items[0].name,'Track 24');
  assert.equal(page.items[0].file,undefined);
  assert.deepEqual(dashboardLibrary(library,{query:'track 30'}).items.map(item => item.name),['Track 30']);

  const first = {track:'first',title:'First',duration:180,file:'/private/first.mp3'};
  const second = {track:'second',title:'Second'};
  const third = {track:'third',title:'Third'};
  const source = {};
  const session = {id:'session-id',offset:25,source,player:{state:{status:'playing',resource:{metadata:source,playbackDuration:2500}}},
    playlist:{current:first,remaining:[second,third]}};
  const snapshot = dashboardSnapshot(session,0);
  assert.equal(snapshot.playback.elapsed,27.5);
  assert.equal(snapshot.playback.seekable,true);
  assert.equal(snapshot.playback.file,undefined);
  assert.equal(moveDashboardTrack(session.playlist,snapshot.queue.items[1].entryId,'up'),true);
  assert.deepEqual(session.playlist.remaining,[third,second]);
  assert.notEqual(dashboardSnapshot(session,0).queue.revision,snapshot.queue.revision);
  assert.equal(moveDashboardTrack(session.playlist,'missing','up'),false);
});

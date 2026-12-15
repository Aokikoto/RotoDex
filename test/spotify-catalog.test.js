import test from 'node:test';
import assert from 'node:assert/strict';
import {SpotifyCatalog,spotifyArtistId} from '../src/spotify-catalog.js';
import {stationSpotifyArtist} from '../voice-player/selection.mjs';

const artist = 'A'.repeat(22);
const other = 'B'.repeat(22);
const third = 'C'.repeat(22);
const album = 'D'.repeat(22);
const track = 'E'.repeat(22);
const credentials = {SPOTIFY_CLIENT_ID:'client-fixture',SPOTIFY_CLIENT_SECRET:'secret-fixture'};
const store = () => {
  const map = new Map();
  return {get:async key => map.get(key),put:async (key,value) => map.set(key,value),map};
};
const token = (access_token,expires_in = 3600) => Response.json({access_token,expires_in});

test('Spotify’s default fetch keeps the Cloudflare global receiver',async t => {
  const fetch = t.mock.method(globalThis,'fetch',async function(url) {
    assert.equal(this,globalThis);
    assert.equal(url,'https://accounts.spotify.com/api/token');
    return token('fixture-access');
  });
  await new SpotifyCatalog(credentials,store()).checkAuthentication();
  assert.equal(fetch.mock.callCount(),1);
});

test('Spotify catalog uses the official credential flow, caches live data, and renews expired tokens',async () => {
  const calls = [];
  const storage = store();
  let time = 0;
  let tokenCalls = 0;
  const catalog = new SpotifyCatalog(credentials,storage,async (url,options) => {
    calls.push({url:new URL(url),options});
    if (url === 'https://accounts.spotify.com/api/token') {
      assert.equal(options.headers.Authorization,'Basic ' + btoa('client-fixture:secret-fixture'));
      assert.equal(options.headers['Content-Type'],'application/x-www-form-urlencoded');
      assert.equal(options.body,'grant_type=client_credentials');
      assert.equal(options.redirect,'manual');
      return token('fixture-access-' + ++tokenCalls,120);
    }
    const {pathname} = new URL(url);
    if (pathname === '/v1/search') {
      assert.equal(new URL(url).searchParams.get('limit'),'10');
      return Response.json({artists:{items:[{id:other,name:'Zame Tribute'},{id:artist,name:'The Zame'}]}});
    }
    if (pathname.includes('/albums/') && pathname.endsWith('/tracks')) {
      return Response.json({items:[{id:track,name:'Track',duration_ms:186000},{id:third,name:'Local',is_local:true}]});
    }
    if (pathname.endsWith('/albums')) {
      return Response.json({items:[{id:album,name:'Release',release_date:'2025',images:[{url:'https://i.scdn.co/image/cover'}]}],
        next:'https://api.spotify.com/v1/example'});
    }
    return Response.json({id:pathname.split('/').at(-1),name:'The Zame'});
  },() => time);

  const status = await Promise.all([catalog.findDefaultArtist(),catalog.artist(artist),catalog.artist(artist)]);
  assert.equal(status[0],artist);
  assert.deepEqual(status[1],status[2]);
  assert.equal(calls.length,3);
  assert.ok(calls.slice(1).every(call => call.options.headers.Authorization === 'Bearer fixture-access-1'));
  const releases = await catalog.releases(artist,0);
  assert.equal(releases.next,10);
  assert.equal(releases.items[0].image,'https://i.scdn.co/image/cover');
  const tracks = await catalog.tracks(album,8);
  assert.deepEqual([tracks.previous,tracks.items.length,tracks.items[0].durationMs,tracks.items[0].url],[
    0,1,186000,'https://open.spotify.com/track/' + track,
  ]);
  time = 61000;
  await catalog.artist(other);
  assert.equal(tokenCalls,2);
  assert.equal(calls.at(-1).options.headers.Authorization,'Bearer fixture-access-2');
  assert.ok(!JSON.stringify([...storage.map]).includes('fixture-access'));
});

test('Spotify refreshes after a rejected token once and distinguishes a forbidden endpoint',async () => {
  let authorizations = 0;
  let attempts = 0;
  const catalog = new SpotifyCatalog(credentials,store(),async (url,options) => {
    if (url.includes('accounts.spotify.com')) return token('token-' + ++authorizations);
    attempts++;
    if (options.headers.Authorization === 'Bearer token-1') return new Response(null,{status:401});
    return new Response('sensitive upstream detail',{status:403});
  });
  await assert.rejects(catalog.artist(artist),{message:'forbidden'});
  assert.deepEqual([attempts,authorizations],[2,2]);
});

test('Spotify rate and quota limits survive a cold start and avoid premature requests',async () => {
  for (const quota of [false,true]) {
    const storage = store();
    let calls = 0;
    let time = 1000;
    const expected = {code:quota ? 'quota' : 'rate',retryAt:31000};
    const catalog = () => new SpotifyCatalog(credentials,storage,async url => {
      calls++;
      if (url.includes('accounts.spotify.com')) return token('fixture-token');
      if (time < expected.retryAt) return Response.json({error:quota ? {reason:'QUOTA_EXCEEDED'} : {}},
        {status:429,headers:{'Retry-After':'30'}});
      return Response.json({id:artist,name:'The Zame'});
    },() => time);
    await assert.rejects(catalog().artist(artist),expected);
    await assert.rejects(catalog().artist(artist),expected);
    assert.equal(calls,2);
    time = 31000;
    assert.equal((await catalog().artist(artist)).id,artist);
    assert.equal(calls,4);
  }
});

test('Spotify never guesses between exact artist matches or accepts arbitrary artist URLs',async () => {
  const catalog = new SpotifyCatalog(credentials,store(),async url => {
    if (url.includes('accounts.spotify.com')) return token('fixture-token');
    return Response.json({artists:{items:[{id:artist,name:'The Zame'},{id:other,name:'the zame'}]}});
  });
  await assert.rejects(catalog.findDefaultArtist(),{code:'ambiguous_artist'});
  assert.equal(spotifyArtistId('https://open.spotify.com/intl-fr/artist/' + artist + '?si=sample'),artist);
  assert.equal(spotifyArtistId('spotify:artist:' + artist),artist);
  for (const value of ['https://spotify.example/artist/' + artist,'https://open.spotify.com/track/' + artist,
    'https://open.spotify.com@elsewhere.example/artist/' + artist,'https://x@open.spotify.com/artist/' + artist]) {
    assert.equal(spotifyArtistId(value),undefined);
  }
});

test('Spotify playback selections preserve artist metadata for tracks and mixed playlists',async () => {
  const requests = [];
  const song = {id:track,name:'Ecruteak City',artists:[{id:stationSpotifyArtist,name:'The Zame'}],duration_ms:151123};
  const unrelated = {id:other,name:'A Different Song',artists:[{id:artist,name:'Other Artist'}],duration_ms:151123};
  const catalog = new SpotifyCatalog(credentials,store(),async url => {
    if (url.includes('accounts.spotify.com')) return token('fixture-token');
    const parsed = new URL(url);
    requests.push(parsed);
    if (parsed.pathname === '/v1/tracks/'+track) return Response.json(song);
    if (parsed.pathname === '/v1/playlists/'+album+'/items' && parsed.searchParams.get('offset') === '0') {
      return Response.json({items:[{item:unrelated},{item:song}],next:'https://api.spotify.com/next'});
    }
    if (parsed.pathname === '/v1/playlists/'+album+'/items') return Response.json({items:[{track:song}]});
    assert.fail('Unexpected Spotify endpoint');
  });
  const expected = [{id:track,title:'Ecruteak City',artists:['The Zame'],stationArtist:true,seconds:151}];
  assert.deepEqual(await catalog.playback('spotify-'+track),expected);
  assert.deepEqual(await catalog.playback('spotify-playlist-'+album),[
    {id:other,title:'A Different Song',artists:['Other Artist'],stationArtist:false,seconds:151},...expected,
  ]);
  assert.equal(requests.length,3);
});

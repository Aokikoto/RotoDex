import {radioRequest,isDiscordId} from './radio.js';
import {radioDashboardRequest} from './radio-voice.js';
import {soundtrackGameCover,soundtrackReleaseDates} from './game-covers.js';
import {soundtrackSelection,spotifySelection,youtubeSelection} from '../voice-player/selection.mjs';

const path = '/api/radio/dashboard';
const discord = 'https://discord.com/api/v10';
const stateCookie = '__Host-rotodex-radio-state';
const sessionCookie = '__Host-rotodex-radio';
const sessionSeconds = 12 * 60 * 60;
const headers = {'Cache-Control':'no-store'};
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function encode(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}

function decode(value) {
  return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c => c.charCodeAt(0));
}

function cookie(request,name) {
  return request.headers.get('Cookie')?.split(/;\s*/).find(part => part.startsWith(name+'='))?.slice(name.length+1);
}

function setCookie(name,value,maxAge) {
  return name+'='+value+'; Path=/; Max-Age='+maxAge+'; HttpOnly; Secure; SameSite=Lax';
}

function json(data,status = 200) {
  return Response.json(data,{status,headers});
}

function redirect(location,...cookies) {
  const response = new Response(null,{status:303,headers:{...headers,Location:location}});
  for (const value of cookies) response.headers.append('Set-Cookie',value);
  return response;
}

const clientId = env => env.DISCORD_CLIENT_ID ?? env.DISCORD_APPLICATION_ID;
const loginEnabled = env => isDiscordId(clientId(env)) && Boolean(env.DISCORD_CLIENT_SECRET);

function sessionKey(secret) {
  return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}

const signatureBody = payload => encoder.encode('rotodex-radio-session-v1\n'+payload);

async function signIn(profile,secret) {
  const payload = encode(encoder.encode(JSON.stringify({...profile,expires:Date.now()+sessionSeconds*1000})));
  const signature = await crypto.subtle.sign('HMAC',await sessionKey(secret),signatureBody(payload));
  return setCookie(sessionCookie,payload+'.'+encode(new Uint8Array(signature)),sessionSeconds);
}

async function viewer(request,env) {
  const value = cookie(request,sessionCookie);
  if (!loginEnabled(env) || typeof value !== 'string' || value.length > 2048) return null;
  const match = value.match(/^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/);
  if (!match) return null;
  try {
    const [,payload,signature] = match;
    if (!await crypto.subtle.verify('HMAC',await sessionKey(env.DISCORD_CLIENT_SECRET),decode(signature),signatureBody(payload))) return null;
    const {id,name,avatar,expires} = JSON.parse(decoder.decode(decode(payload)));
    if (!isDiscordId(id) || id === env.DALE_USER_ID || !(expires > Date.now())) return null;
    return {id,name,avatar};
  } catch {
    return null;
  }
}

function beginLogin(origin,env) {
  if (!loginEnabled(env)) return redirect('/radio/?login=unavailable');
  const state = crypto.randomUUID();
  const target = new URL('https://discord.com/oauth2/authorize');
  target.search = new URLSearchParams({
    client_id:clientId(env),response_type:'code',scope:'identify',redirect_uri:origin+path+'/callback',state,
  });
  return redirect(target.href,setCookie(stateCookie,state,600));
}

async function finishLogin(request,url,env) {
  const clearState = setCookie(stateCookie,'',0);
  let stage = 'callback';
  const failed = (reason,status,detail) => {
    if (stage !== 'callback') console.warn('Radio sign-in failed',stage,status ?? 0,detail ?? reason);
    return redirect('/radio/?login='+reason,clearState);
  };
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (!loginEnabled(env)) return failed('unavailable');
  if (!state || state !== cookie(request,stateCookie)) return failed('expired');
  if (url.searchParams.get('error') === 'access_denied') return failed('denied');
  if (!code) return failed('retry');
  try {
    stage = 'token';
    const authorization = await fetch(discord+'/oauth2/token',{
      method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({
        client_id:clientId(env),client_secret:env.DISCORD_CLIENT_SECRET.trim(),grant_type:'authorization_code',
        code,redirect_uri:url.origin+path+'/callback',
      }).toString(),
      redirect:'error',signal:AbortSignal.timeout(6000),
    });
    if (!authorization.ok) {
      const error = await authorization.json().catch(() => null);
      const knownError = ['invalid_client','unauthorized_client','invalid_grant','invalid_request'].find(value => error?.error === value);
      const reason = authorization.status === 401 || ['invalid_client','unauthorized_client'].includes(knownError)
        ? 'configuration' : 'retry';
      return failed(reason,authorization.status,knownError);
    }
    const {access_token:token} = await authorization.json();
    if (typeof token !== 'string' || !token) return failed('retry',authorization.status,'missing-access-token');
    stage = 'profile';
    const identity = await fetch(discord+'/users/@me',{
      headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(6000),
    });
    if (!identity.ok) return failed('retry',identity.status);
    const user = await identity.json();
    if (!isDiscordId(user.id) || user.id === env.DALE_USER_ID) return failed('unavailable');
    const avatar = /^[a-z0-9_]{32,40}$/i.test(user.avatar ?? '')
      ? 'https://cdn.discordapp.com/avatars/'+user.id+'/'+user.avatar+'.png?size=96' : undefined;
    const name = String(user.global_name || user.username || 'Discord user').slice(0,80);
    stage = 'session';
    return redirect('/radio/',clearState,await signIn({id:user.id,name,avatar},env.DISCORD_CLIENT_SECRET));
  } catch (error) {
    const kind = ['AbortError','TimeoutError','TypeError','SyntaxError','OperationError','DataError'].find(value => error?.name === value);
    return failed('retry',undefined,kind ?? 'Error');
  }
}

function artwork(item) {
  if (!item) return item;
  const cover = item.video ? 'https://i.ytimg.com/vi/'+item.video+'/hqdefault.jpg' : soundtrackGameCover(item.album ?? item.name,item.track ?? item.id);
  return {...item,cover};
}

function playbackArt(result) {
  if (result.playback) result.playback = artwork(result.playback);
  if (result.queue?.items) result.queue = {...result.queue,items:result.queue.items.map(artwork)};
  if (result.library?.items) result.library = {...result.library,items:result.library.items.map(artwork)};
  return result;
}

const actions = new Set(['play','queue-track','play-next','pause','resume','stop','previous','skip','shuffle','repeat','seek','move','clear-queue']);

async function control(request,env,profile) {
  const raw = await request.text();
  if (raw.length > 2048) return json({state:'invalid'},400);
  let input;
  try { input = JSON.parse(raw); } catch { return json({state:'invalid'},400); }
  if (!actions.has(input?.action) || !isDiscordId(input.guildId) || !isDiscordId(input.channelId)) {
    return json({state:'invalid'},400);
  }
  const {action,guildId,channelId} = input;
  const details = {action,guildId,channelId,entryId:input.entryId,position:input.position,direction:input.direction};
  const queueTrack = action === 'queue-track' || action === 'play-next';
  if (action === 'play' || queueTrack) {
    if (input.soundtrack !== undefined || queueTrack) {
      if (!soundtrackSelection(input.soundtrack) || (queueTrack && input.soundtrack.track === undefined)) {
        return json({state:'invalid'},400);
      }
      details.soundtrack = {game:input.soundtrack.game,track:input.soundtrack.track};
    } else {
      const spotify = spotifySelection(input.link);
      const youtube = youtubeSelection(input.link);
      details.track = spotify ?? youtube;
      if (!details.track) return json({state:'invalid-link'},400);
      if (spotify) {
        const voice = await radioDashboardRequest(env,profile.id,{action:'authorize',guildId,channelId});
        if (voice.state !== 'ready') return json(voice);
        const result = await radioRequest(env,'playback',{selection:spotify});
        if (result.error || !result.tracks?.length) return json({state:'spotify-unavailable'});
        details.tracks = result.tracks;
      }
    }
  }
  return json(await radioDashboardRequest(env,profile.id,details));
}

export async function radioDashboard(request,env) {
  const url = new URL(request.url);
  if (request.method === 'GET' && url.pathname === path+'/login') return beginLogin(url.origin,env);
  if (request.method === 'GET' && url.pathname === path+'/callback') return finishLogin(request,url,env);
  if (request.method === 'POST' && request.headers.get('Origin') !== url.origin) return json({state:'forbidden'},403);
  if (request.method === 'POST' && url.pathname === path+'/logout') {
    return new Response(null,{status:204,headers:{...headers,'Set-Cookie':setCookie(sessionCookie,'',0)}});
  }
  if (url.pathname !== path) return json({state:'not-found'},404);
  const profile = await viewer(request,env);
  if (request.method === 'POST') return profile ? control(request,env,profile) : json({state:'sign-in'},401);
  if (request.method !== 'GET') return json({state:'invalid'},405);
  if (!profile) return json({profile:null,loginEnabled:loginEnabled(env),state:'sign-in'});

  const params = url.searchParams;
  const action = params.get('view') === 'library' ? 'library' : 'snapshot';
  const offset = Number(params.get('offset') ?? 0);
  const game = params.get('game') ?? undefined;
  const query = params.get('q') ?? '';
  const releases = action === 'library' && game === undefined ? soundtrackReleaseDates : undefined;
  const result = await radioDashboardRequest(env,profile.id,{action,offset,game,query,releases});
  return json({profile,...playbackArt(result)});
}

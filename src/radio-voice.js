const voicePath = '/api/radio/voice';
const controlPath = '/radio-voice/control';
const encode = new TextEncoder();
const maxSkew = 30_000;
const requestId = value => typeof value === 'string' && /^[0-9a-f-]{36}$/.test(value);
const discordId = value => typeof value === 'string' && /^[1-9]\d{16,19}$/.test(value);
export const voiceTrack = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,47}$/.test(value);

function bytes(hex) {
  return Uint8Array.from(hex.match(/../g),part => parseInt(part,16));
}

export function voiceSignatureMessage(timestamp,nonce) {
  return 'rotodex-radio-voice-v1\n' + timestamp + '\n' + nonce;
}

export const voiceBridgePath = voicePath;

async function authenticate(request,key,now) {
  if (!/^[0-9a-f]{64}$/.test(key ?? '')) return null;
  const stamp = request.headers.get('X-Radio-Timestamp');
  const nonce = request.headers.get('X-Radio-Nonce');
  const sig = request.headers.get('X-Radio-Signature');
  if (!/^\d{13}$/.test(stamp ?? '') || Math.abs(now - Number(stamp)) > maxSkew ||
      !requestId(nonce) || !/^[0-9a-f]{128}$/.test(sig ?? '')) return null;
  try {
    const publicKey = await crypto.subtle.importKey('raw',bytes(key),'Ed25519',false,['verify']);
    return await crypto.subtle.verify('Ed25519',publicKey,bytes(sig),
      encode.encode(voiceSignatureMessage(stamp,nonce))) ? nonce : null;
  } catch {
    return null;
  }
}

function presence(env) {
  return env.PRESENCE?.get(env.PRESENCE.idFromName('rotodex-gateway'));
}

export function connectRadioVoice(request,env) {
  if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
    return new Response(null,{status:426});
  }
  return presence(env)?.fetch(request) ?? new Response(null,{status:503});
}

export async function radioVoiceAction(env,action,guildId,channelId,track,repeat) {
  try {
    const response = await presence(env)?.fetch('https://presence.internal' + controlPath,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,guildId,channelId,track,repeat}),
    });
    return response?.ok ? await response.json() : {state:'offline'};
  } catch {
    return {state:'offline'};
  }
}

export class RadioVoiceBridge {
  constructor(publicKey,sendGateway) {
    this.publicKey = publicKey;
    this.sendGateway = sendGateway;
    this.socket = null;
    this.playerVersion = 0;
    this.session = null;
    this.nonces = new Map();
  }

  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === controlPath && request.method === 'POST') {
      return Response.json(this.control(await request.json().catch(() => null)));
    }
    if (path !== voicePath || request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response(null,{status:404});
    }
    const now = Date.now();
    const nonce = await authenticate(request,this.publicKey,now);
    if (!nonce) return new Response(null,{status:401});
    for (const [used,expires] of this.nonces) if (expires <= now) this.nonces.delete(used);
    if (this.nonces.has(nonce)) return new Response(null,{status:401});
    this.nonces.set(nonce,now + 2 * maxSkew);
    if (this.socket) this.disconnect(this.socket);
    const [client,server] = Object.values(new WebSocketPair());
    this.socket = server;
    this.playerVersion = 1;
    if (this.last?.state === 'offline') this.last = undefined;
    server.accept();
    server.addEventListener('message',event => {
      if (this.socket === server) this.message(event.data);
    });
    server.addEventListener('close',() => this.disconnect(server));
    server.addEventListener('error',() => this.disconnect(server));
    return new Response(null,{status:101,webSocket:client});
  }

  send(data) {
    try {
      this.socket?.send(JSON.stringify(data));
      return Boolean(this.socket);
    } catch {
      this.disconnect(this.socket);
      return false;
    }
  }

  updateGateway(guildId,channelId) {
    return this.sendGateway({op:4,d:{guild_id:guildId,channel_id:channelId,self_mute:false,self_deaf:true}});
  }

  control(input) {
    if (!discordId(input?.guildId)) return {state:'invalid'};
    if (input.action === 'status') {
      const controls = this.playerVersion >= 2;
      if (this.session?.guildId === input.guildId) {
        const {state,track,repeat,shuffle,trackCount} = this.session;
        return {state,track,repeat,shuffle,trackCount,controls};
      }
      if (this.last?.guildId === input.guildId && Date.now() < this.last.expires) {
        return {state:this.last.state,controls};
      }
      return {state:this.socket ? 'idle' : 'offline',controls};
    }
    if (input.action === 'stop') {
      if (!this.session || this.session.guildId !== input.guildId) return {state:'idle'};
      this.finish('idle',true);
      return {state:'stopped'};
    }
    if (input.action === 'pause' || input.action === 'resume') {
      const expected = input.action === 'pause' ? 'playing' : 'paused';
      if (this.session?.guildId !== input.guildId || this.session.state !== expected) return {state:'idle'};
      if (!this.send({type:input.action,id:this.session.id})) return {state:'offline'};
      this.session.state = input.action === 'pause' ? 'paused' : 'playing';
      return {state:this.session.state};
    }
    if (['skip','repeat','shuffle'].includes(input.action)) {
      const session = this.session;
      if (!this.socket || this.playerVersion < 2) return {state:'unavailable'};
      if (session?.guildId !== input.guildId ||
        (session.state === 'connecting' && input.action !== 'repeat')) return {state:'idle'};
      if (input.action !== 'repeat' && session.trackCount < 2) return {state:'no-next-track'};
      const enabled = input.action === 'skip' ? undefined : !session[input.action];
      if (!this.send({type:input.action,id:session.id,enabled})) return {state:'offline'};
      if (enabled !== undefined) session[input.action] = enabled;
      return {state:input.action === 'skip' ? 'skipping' : session.state};
    }
    if (input.action !== 'play' || !discordId(input.channelId) || (input.track !== undefined && !voiceTrack(input.track))) {
      return {state:'invalid'};
    }
    if (!this.socket) return {state:'offline'};
    if (this.session) return {state:'busy'};
    const id = crypto.randomUUID();
    const {guildId,channelId} = input;
    const track = input.track ?? (this.playerVersion < 2 ? 'test' : undefined);
    const repeat = input.repeat === true;
    this.last = undefined;
    this.session = {id,guildId,channelId,track,repeat,shuffle:false,trackCount:1,state:'connecting',
      timer:setTimeout(() => this.finish('join-failed',true),25000)};
    if (!this.send({type:'play',id,guildId,channelId,track,repeat})) return {state:'offline'};
    return {state:'connecting'};
  }

  message(raw) {
    if (typeof raw !== 'string' || raw.length > 512) return;
    let data;
    try { data = JSON.parse(raw); } catch { return; }
    if (data?.type === 'hello' && data.version === 2) {
      this.playerVersion = data.version;
      return;
    }
    const session = this.session;
    if (!session || data?.id !== session.id) return;
    if (data.type === 'join') {
      if (!this.updateGateway(session.guildId,session.channelId)) this.finish('gateway-offline',true);
    } else if (data.type === 'playing') {
      clearTimeout(session.timer);
      session.state = 'playing';
      if (voiceTrack(data.track)) session.track = data.track;
      if (Number.isSafeInteger(data.trackCount) && data.trackCount > 0) session.trackCount = data.trackCount;
    } else if (['idle','join-failed','track-missing','play-failed'].includes(data.type)) {
      this.finish(data.type);
    }
  }

  gatewayEvent(event,userId) {
    const session = this.session;
    if (!session || event.d?.guild_id !== session.guildId) return;
    if (event.t === 'VOICE_STATE_UPDATE' && event.d.user_id === userId) {
      if (event.d.channel_id === session.channelId) {
        session.joined = true;
        this.send({type:'voice-state',id:session.id,data:event.d});
      } else if (session.joined) this.finish('idle',true);
    } else if (event.t === 'VOICE_SERVER_UPDATE') {
      this.send({type:'voice-server',id:session.id,data:event.d});
    }
  }

  finish(state,notify = false) {
    const session = this.session;
    if (!session) return;
    this.session = null;
    this.last = {guildId:session.guildId,state,expires:Date.now() + 120_000};
    clearTimeout(session.timer);
    if (notify) this.send({type:'stop',id:session.id});
    this.updateGateway(session.guildId,null);
  }

  disconnect(socket) {
    if (!socket || this.socket !== socket) return;
    this.socket = null;
    this.playerVersion = 0;
    this.finish('offline');
    try { socket.close(1000,'Voice player disconnected'); } catch {}
  }
}

export function isRadioVoicePath(path) {
  return path === voicePath || path === controlPath;
}

import {isDiscordId} from './radio.js';
import {radioNowPlayingCard} from './discord-radio.js';
import {soundtrackCoverFilename} from '../voice-player/selection.mjs';

const discord = 'https://discord.com/api/v10';

function withCover(card,coverArt) {
  const form = new FormData();
  form.set('payload_json',JSON.stringify({...card,attachments:[{id:0,filename:soundtrackCoverFilename}]}));
  form.set('files[0]',new Blob([coverArt],{type:'image/jpeg'}),soundtrackCoverFilename);
  return form;
}

export function createRadioAnnouncer(storage,token,keepAlive,fetcher = fetch) {
  let pending = Promise.resolve();

  async function request(path,method,body) {
    const headers = {Authorization:'Bot '+token};
    if (typeof body === 'string') headers['Content-Type'] = 'application/json';
    const send = () => fetcher(discord+path,{
      method,headers,
      body,signal:AbortSignal.timeout(6000),
    });
    const response = await send();
    if (response.status !== 429) return response;
    const retry = Number((await response.json().catch(() => ({}))).retry_after);
    if (!(retry >= 0 && retry <= 5)) return response;
    await new Promise(resolve => setTimeout(resolve,Math.ceil(retry*1000)));
    return send();
  }

  async function remove({channelId,id}) {
    if (!isDiscordId(channelId) || !isDiscordId(id)) return true;
    try {
      const response = await request('/channels/'+channelId+'/messages/'+id,'DELETE');
      return response.ok || response.status === 404;
    } catch {
      return false;
    }
  }

  return (event,isCurrent = () => true) => {
    if (!token || !isDiscordId(event.guildId)) return;
    const key = 'radio-now-playing:'+event.guildId;
    pending = pending.then(async () => {
      if (!isCurrent()) return;
      const previous = await storage.get(key) ?? [];
      let current;
      if (!event.clear) {
        if (!isDiscordId(event.textChannelId)) return;
        const card = coverUrl => radioNowPlayingCard({voiceChannelId:event.channelId},
          {...event,state:event.state ?? 'playing',controls:true,coverUrl});
        if (event.refresh) {
          const message = previous[0];
          if (message?.entry === event.entry && isDiscordId(message?.id) && message.channelId === event.textChannelId && isCurrent()) {
            await request('/channels/'+message.channelId+'/messages/'+message.id,'PATCH',JSON.stringify(card(message.coverUrl)));
          }
          return;
        }
        const path = '/channels/'+event.textChannelId+'/messages';
        let response = await request(path,'POST',event.coverArt
          ? withCover(card('attachment://'+soundtrackCoverFilename),event.coverArt) : JSON.stringify(card()));
        if (event.coverArt && [400,403].includes(response.status)) {
          response = await request(path,'POST',JSON.stringify(card()));
        }
        if (!response.ok) return;
        const {id,attachments} = await response.json();
        if (!isDiscordId(id)) return;
        current = {channelId:event.textChannelId,id,entry:event.entry};
        const coverUrl = attachments?.find(file => file.filename === soundtrackCoverFilename)?.url;
        if (coverUrl) current.coverUrl = coverUrl;
        try {
          await storage.put(key,[current,...previous].slice(0,6));
        } catch (error) {
          await remove(current);
          throw error;
        }
      }
      const keep = current ? [current] : [];
      for (const old of previous) if (!await remove(old)) keep.push(old);
      if (keep.length) await storage.put(key,keep.slice(0,6));
      else await storage.delete(key);
    }).catch(() => console.warn('RotoDex Radio could not update its Now Playing card.'));
    keepAlive?.(pending);
    return pending;
  };
}

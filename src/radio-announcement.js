import {isDiscordId} from './radio.js';
import {radioNowPlayingCard} from './discord-radio.js';

const discord = 'https://discord.com/api/v10';

export function createRadioAnnouncer(storage,token,keepAlive,fetcher = fetch,readCardDetails) {
  const pending = new Map();

  async function request(path,method,body) {
    const send = () => fetcher(discord+path,{
      method,headers:{Authorization:'Bot '+token,'Content-Type':'application/json'},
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
    const work = (pending.get(event.guildId) ?? Promise.resolve()).then(async () => {
      if (!isCurrent()) return;
      const previous = await storage.get(key) ?? [];
      let current;
      if (!event.clear) {
        if (!isDiscordId(event.textChannelId)) return;
        const {upNext = event.upNext,emojiIds} = await readCardDetails?.(event.guildId) ?? {};
        if (!isCurrent()) return;
        const card = radioNowPlayingCard({...event,upNext,state:event.state ?? 'playing',controls:true},undefined,emojiIds);
        if (event.refresh) {
          const message = previous[0];
          if (message?.entry === event.entry && isDiscordId(message?.id) && message.channelId === event.textChannelId && isCurrent()) {
            await request('/channels/'+message.channelId+'/messages/'+message.id,'PATCH',JSON.stringify(card));
          }
          return;
        }
        const {flags,components,allowed_mentions} = card;
        const response = await request('/channels/'+event.textChannelId+'/messages','POST',JSON.stringify({flags,components,allowed_mentions}));
        if (!response.ok) return;
        const {id} = await response.json();
        if (!isDiscordId(id)) return;
        current = {channelId:event.textChannelId,id,entry:event.entry};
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
    }).catch(() => console.warn('RotoDex Radio could not update its Now Playing card.')).finally(() => {
      if (pending.get(event.guildId) === work) pending.delete(event.guildId);
    });
    pending.set(event.guildId,work);
    keepAlive?.(work);
    return work;
  };
}

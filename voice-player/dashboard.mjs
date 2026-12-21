import {randomUUID} from 'node:crypto';
import {normalizedGameTitle,withoutGameSeries} from './selection.mjs';

const pageSize = 24;
const closingStations = ['masters ex','anime sound collection'];
const searchable = value => value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
const entryId = item => item.id ??= randomUUID();
export const previousTrackThreshold = 3;

export function dashboardPosition(session,resource) {
  return (session.offset ?? 0) + (resource?.playbackDuration ?? 0)/1000;
}

export function dashboardLibrary(library,{game,query = '',offset = 0,releases = []}) {
  const search = searchable(query);
  const games = library.filter(edition => edition.id && (!game || edition.id === game));
  if (!game && releases.length) {
    const order = new Map(games.map(edition => {
      const title = withoutGameSeries(normalizedGameTitle(edition.name));
      const date = releases.find(([prefix]) => title === prefix || title.startsWith(prefix+' '))?.[1];
      return [edition,{date:date ?? '9999-12-31',closingRank:closingStations.indexOf(title)}];
    }));
    games.sort((a,b) => {
      const first = order.get(a);
      const second = order.get(b);
      return first.closingRank-second.closingRank || first.date.localeCompare(second.date) || a.name.localeCompare(b.name);
    });
  }
  const albums = [];
  const tracks = [];
  for (const edition of games) {
    if (!game && searchable(edition.name).includes(search)) {
      albums.push({kind:'game',id:edition.id,name:edition.name,count:edition.tracks.length});
    }
    if (game || search) {
      for (const track of edition.tracks) {
        if (searchable(track.name).includes(search)) {
          tracks.push({kind:'track',id:track.id,name:track.name,game:edition.id,album:edition.name});
        }
      }
    }
  }
  const items = [...albums,...tracks];
  return {items:items.slice(offset,offset+pageSize),offset,total:items.length};
}

export function dashboardDuration(item) {
  if (!item) return;
  if (item.track === 'test') return 4;
  const duration = item.duration ?? item.online?.duration ?? item.online?.spotify?.seconds;
  return Number.isFinite(duration) && duration > 0 ? duration : undefined;
}

function dashboardTrack(item) {
  return {
    entryId:entryId(item),track:item.track,title:(item.title ?? item.online?.title ?? item.online?.spotify?.title ?? item.track)?.slice(0,140),
    album:item.album?.slice(0,140),video:item.online?.id,requesterId:item.requesterId,
  };
}

export function dashboardSnapshot(session,offset) {
  const playlist = session.playlist;
  const playerState = session.player?.state;
  const resource = session.source && playerState?.resource?.metadata === session.source ? playerState.resource : undefined;
  const queue = playlist?.remaining ?? [];
  const current = playlist?.current;
  const duration = dashboardDuration(current);
  const position = dashboardPosition(session,resource);
  const state = session.waiting ? 'waiting' : !resource ? 'loading'
    : playerState.status === 'playing' ? 'playing'
    : playerState.status === 'paused' || playerState.status === 'autopaused' ? 'paused' : 'loading';
  const playback = {state,elapsed:Math.min(duration ?? Infinity,position),duration,
    previousAvailable:Boolean(current && resource),
    seekable:Boolean(current?.track !== 'test' && duration && ['playing','paused'].includes(state)),seek:session.seek && {id:session.seek.id,state:session.seek.state}};
  if (current) Object.assign(playback,dashboardTrack(current),{video:session.audio?.id ?? current.online?.id});
  const revision = session.id && session.id+':'+(playlist?.revision ?? 0);
  return {playback,queue:{offset,revision,total:queue.length,items:queue.slice(offset,offset+pageSize).map(dashboardTrack)}};
}

export function moveDashboardTrack(playlist,id,direction) {
  const queue = playlist?.remaining ?? [];
  const index = queue.findIndex(track => track.id === id);
  const target = index + (direction === 'up' ? -1 : 1);
  if (index < 0 || target < 0 || target >= queue.length) return false;
  [queue[index],queue[target]] = [queue[target],queue[index]];
  playlist.revision = (playlist.revision ?? 0)+1;
  return true;
}

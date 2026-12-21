const $ = id => document.getElementById(id);
const endpoint = '/api/radio/dashboard';
const hidden = (node,value) => { node.hidden = value; };
const text = (node,value) => { if (node.textContent !== value) node.textContent = value; };
const el = (tag,cls,content) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
};

const labels = {
  connecting:'Finding your voice channel…',playing:'Playing',paused:'Paused',loading:'Loading audio',waiting:'Waiting for tracks',
  offline:'Voice player offline',idle:'Ready','not-in-voice':'Outside voice','gateway-offline':'Discord connection pending',
};
const messages = {
  'sign-in':'Sign in with Discord to control the radio.',
  'not-in-voice':'Join a voice channel before starting playback.',
  'voice-changed':'Your voice channel changed. The dashboard is reconnecting.',
  'gateway-offline':'Discord voice information is temporarily unavailable.',
  'dashboard-update-required':'This feature needs the dashboard update on the voice player.',
  'player-timeout':'The voice player is taking longer to respond.',
  'invalid-link':'Paste a YouTube or Spotify track or playlist link.',
  'spotify-unavailable':'Spotify could not load that track or playlist.',
  'seek-unavailable':'This track cannot seek to that position.',
  'seek-failed':'The player could not complete the seek.',
  'queue-changed':'The queue changed before that track could be moved.',
  'queue-full':'The queue is full.',
  'queue-loading':'The player is still loading several requests.',
  'no-next-track':'There are no upcoming tracks.',
  'too-few-to-shuffle':'Add at least two upcoming tracks to shuffle.',
  'soundtrack-update-required':'The voice player needs its soundtrack update.',
  'music-update-required':'The voice player needs its music update.',
  'update-required':'The voice player needs an update to use music links.',
  offline:'The voice player is offline.',
  busy:'RotoDex is already playing in another voice channel.',
  invalid:'That radio request could not be used.',
  idle:'There is no track playing in your voice channel.',
};
const successful = new Set(['connecting','queue-adding','playing','paused','skipping','shuffling','stopped','moved','seeking']);

const state = {
  view:location.hash === '#soundtracks' ? 'library' : 'player',snapshot:null,library:null,game:null,
  queueOffset:0,libraryOffset:0,sequence:0,librarySequence:0,dragging:null,pending:null,
  sampledAt:performance.now(),inFlight:false,queueKey:'',trackKey:'',
};
const trackParts = [$('player-details'),$('expanded-details')].map(root => {
  root.append($('track-template').content.cloneNode(true));
  const get = query => root.querySelector(query);
  return {root,art:get('.track-art img'),title:get('.track-title'),album:get('.track-album'),
    range:get('.seek'),position:get('.elapsed'),duration:get('.duration'),message:get('.timeline-message')};
});

function cover(container,url) {
  const existing = container.querySelector('img');
  if (existing?.getAttribute('src') === url) return;
  existing?.remove();
  if (!url) return;
  const image = el('img');
  image.alt = '';
  image.loading = 'lazy';
  image.addEventListener('error',() => image.remove(),{once:true});
  image.src = url;
  container.append(image);
}

async function api(params = {},body) {
  const query = new URLSearchParams(params);
  const response = await fetch(endpoint+(query.size ? '?'+query : ''),body === undefined ? undefined : {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  });
  return response.json();
}

let noticeTimer;
function notice(value,error = false) {
  const node = $('notice');
  clearTimeout(noticeTimer);
  text(node,value);
  node.classList.toggle('error',error);
  hidden(node,false);
  noticeTimer = setTimeout(() => hidden(node,true),5200);
}

function displayProfile(profile) {
  hidden($('sidebar-profile'),!profile);
  if (!profile) return;
  text($('profile-name'),profile.name);
  const avatar = $('profile-avatar');
  if (!profile.avatar) text(avatar,profile.name.slice(0,1).toUpperCase());
  else cover(avatar,profile.avatar);
}

function renderGate(snapshot) {
  const ready = snapshot?.state === 'ready';
  hidden($('gate'),ready);
  hidden($('player-view'),!ready || state.view !== 'player');
  hidden($('library-view'),!ready || state.view !== 'library');
  document.body.classList.toggle('library-open',ready && state.view === 'library');
  hidden($('refresh'),!ready);
  text($('page-title'),state.view === 'library' ? 'Soundtracks' : 'Radio');
  const channel = snapshot?.voice;
  hidden($('channel-caption'),!channel);
  if (channel) text($('channel-caption'),[channel.guildName,channel.channelName].filter(Boolean).join(' / ') || 'Your Discord voice channel');
  text($('connection').lastElementChild,snapshot?.preview ? 'Demo session' : ready ? 'In voice' : labels[snapshot?.state] ?? (snapshot?.profile ? 'Voice unavailable' : 'Discord sign-in'));
  $('connection').classList.toggle('online',ready);
  if (ready) return;

  const signedIn = Boolean(snapshot?.profile);
  hidden($('sign-in'),signedIn || !snapshot?.loginEnabled);
  hidden($('open-discord'),!signedIn);
  hidden($('check-voice'),!signedIn);
  const login = new URL(location.href).searchParams.get('login');
  const offline = ['gateway-offline','offline','dashboard-update-required'].includes(snapshot?.state);
  if (signedIn) {
    text($('gate-title'),offline ? 'Finding your voice channel' : 'Join a voice channel');
    text($('gate-description'),offline ? 'RotoDex couldn’t check your voice channel yet. Check again in a moment.'
      : 'Join a voice channel on a server with RotoDex, then come back here to play.');
  } else {
    text($('gate-title'),state.view === 'library' ? 'Your soundtrack library' : 'Your Discord radio');
    text($('gate-description'),login === 'retry' ? 'Discord sign-in didn’t finish. Try signing in again.'
      : snapshot?.loginEnabled ? 'Sign in to play game soundtracks and manage the queue in your voice channel.'
      : 'Discord sign-in isn’t configured on this deployment yet.');
  }
}

const hasTrack = playback => Boolean(playback?.title || playback?.track) && !['idle','waiting','offline'].includes(playback?.state);

function controlState() {
  const playback = state.snapshot?.playback;
  const ready = state.snapshot?.state === 'ready' && !state.snapshot.busy;
  const playing = playback?.state === 'playing';
  const paused = playback?.state === 'paused';
  const transport = ready && (playing || paused);
  for (const button of document.querySelectorAll('[data-action]')) {
    const action = button.dataset.action;
    const active = action === 'toggle' ? transport
      : action === 'skip' ? transport && playback.upcoming > 0
      : action === 'shuffle' ? transport && playback.queueShuffle && playback.upcoming > 1
      : action === 'repeat' ? transport && playback.controls
      : action === 'stop' ? ready && (hasTrack(playback) || playback?.state === 'waiting' || playback?.state === 'loading')
      : ready && playback?.state !== 'offline';
    button.disabled = !active || state.inFlight;
    if (action === 'toggle') {
      const title = paused ? 'Resume' : 'Pause';
      button.firstElementChild.className = 'transport-icon icon-'+(paused ? 'play' : 'pause');
      if (!button.classList.contains('mini-toggle')) text(button.lastElementChild,title);
      button.setAttribute('aria-label',title);
      button.title = title;
    }
    if (action === 'repeat') button.setAttribute('aria-pressed',String(Boolean(playback?.repeat)));
  }
  $('music-link').disabled = !ready || playback?.state === 'offline';
  $('queue-form').querySelector('button').disabled = $('music-link').disabled || state.inFlight;
  $('play-game').disabled = !ready || state.inFlight;
}

function renderPlayer(snapshot) {
  const playback = snapshot?.playback;
  const active = hasTrack(playback);
  hidden($('player-details'),!active);
  hidden($('idle-player'),active);
  hidden($('mini-player'),!active || snapshot?.state !== 'ready');
  if ((!active || snapshot?.state !== 'ready') && $('expanded-player').open) $('expanded-player').close();
  const status = snapshot?.busy ? 'In use in another channel' : labels[playback?.state] ?? 'Ready';
  text($('playing-status'),status);
  $('playing-status').classList.toggle('is-playing',playback?.state === 'playing');
  if (!active) {
    const preparing = ['connecting','loading'].includes(playback?.state);
    text($('idle-player').querySelector('h3'),snapshot?.busy ? 'RotoDex is playing in another channel' :
      preparing ? 'Preparing playback…' : playback?.state === 'offline' ? 'The voice player is offline' : 'Ready to play');
    text($('idle-player').querySelector('p'),snapshot?.busy ? 'Join its voice channel to control the shared queue.' :
      preparing ? 'The track will appear here when it starts.' : playback?.state === 'offline'
        ? 'The radio controls will be available when the player reconnects.' : 'Choose a game soundtrack or add a music link to the queue.');
    hidden($('idle-player').querySelector('button'),preparing || snapshot?.busy || playback?.state === 'offline');
    return;
  }
  const name = playback.title || playback.track;
  const album = playback.album || (playback.video ? 'YouTube' : 'RotoDex Radio');
  const key = JSON.stringify([name,album,playback.cover]);
  if (key !== state.trackKey) {
    state.trackKey = key;
    for (const part of trackParts) {
      text(part.title,name);
      text(part.album,album);
      if (playback.cover && part.art.getAttribute('src') !== playback.cover) {
        part.art.src = playback.cover;
        hidden(part.art,false);
      } else if (!playback.cover) {
        part.art.removeAttribute('src');
        hidden(part.art,true);
      }
    }
    cover($('mini-art'),playback.cover);
    text($('mini-title'),name);
    text($('mini-album'),album);
  }
}

function signatureQueue(queue,canMove) {
  return JSON.stringify([queue.offset,queue.total,queue.items,canMove]);
}

function renderQueue(snapshot) {
  const queue = snapshot?.queue ?? {items:[],total:0,offset:0};
  const canMove = snapshot?.state === 'ready' && snapshot.dashboardPlayer && !snapshot.busy;
  text($('queue-count'),queue.total+' '+(queue.total === 1 ? 'track' : 'tracks'));
  const signature = signatureQueue(queue,canMove);
  if (signature !== state.queueKey) {
    state.queueKey = signature;
    const list = $('queue-list');
    const focused = list.contains(document.activeElement) ? document.activeElement.dataset.entry : undefined;
    const focusedDirection = document.activeElement?.dataset.direction;
    list.replaceChildren(...queue.items.map((item,index) => {
      const row = el('li','queue-row');
      const number = el('span','queue-number',String(queue.offset+index+1).padStart(2,'0'));
      const art = el('span','queue-art','♫');
      cover(art,item.cover);
      const copy = el('span','queue-text');
      const name = item.title || item.track;
      copy.append(el('strong','',name),el('small','',item.album || (item.video ? 'YouTube' : 'Radio')));
      const move = el('span','move-actions');
      if (canMove && item.entryId) {
        for (const [direction,icon,edge] of [['up','↑',queue.offset+index === 0],['down','↓',queue.offset+index+1 >= queue.total]]) {
          const button = el('button','icon-button',icon);
          button.type = 'button';
          button.dataset.entry = item.entryId;
          button.dataset.direction = direction;
          button.disabled = edge;
          button.setAttribute('aria-label','Move '+name+' '+direction);
          button.title = 'Move '+direction;
          move.append(button);
        }
      }
      row.append(number,art,copy,move);
      return row;
    }));
    if (focused) {
      [...list.querySelectorAll('button')].find(button => button.dataset.entry === focused && button.dataset.direction === focusedDirection)?.focus({preventScroll:true});
    }
  }
  $('queue-list').start = queue.offset+1;
  hidden($('queue-empty'),queue.items.length > 0);
  text($('queue-empty'),snapshot?.busy ? 'The queue is available in the bot’s voice channel.' : 'Queued tracks will appear here.');
  pagination('queue',queue);
  if (queue.preview) hidden($('queue-pagination'),true);
}

function pagination(kind,page) {
  const {offset,total,items} = page;
  const back = document.querySelector('[data-page="'+kind+'-back"]');
  const next = document.querySelector('[data-page="'+kind+'-next"]');
  back.disabled = offset <= 0;
  next.disabled = offset+items.length >= total || !items.length;
  hidden($(kind+'-pagination'),back.disabled && next.disabled);
  text($(kind+'-range'),(offset+1)+'–'+(offset+items.length)+' of '+total);
}

function formatTime(seconds) {
  const whole = Math.max(0,Math.floor(seconds || 0));
  return Math.floor(whole/60)+':'+String(whole%60).padStart(2,'0');
}

function renderTime() {
  const playback = state.snapshot?.playback;
  if (!hasTrack(playback)) return;
  const duration = playback.duration;
  const advance = playback.state === 'playing' ? Math.min(4,(performance.now()-state.sampledAt)/1000) : 0;
  const position = state.dragging?.value ?? state.pending?.position ?? (playback.elapsed ?? 0)+advance;
  for (const part of trackParts) {
    part.range.max = duration || 1;
    if (state.dragging?.node !== part.range) part.range.value = Math.min(duration ?? 1,position);
    part.range.style.setProperty('--seek-progress',Math.min(100,position/(duration || 1)*100)+'%');
    part.range.disabled = !playback.seekable || !duration || Boolean(state.pending) ||
      state.snapshot?.state !== 'ready' || state.snapshot.busy;
    text(part.position,formatTime(Math.min(duration ?? Infinity,position)));
    text(part.duration,duration ? formatTime(duration) : '—');
    hidden(part.message,!state.pending);
    if (state.pending) text(part.message,'Seeking…');
  }
}

function render(snapshot) {
  state.snapshot = snapshot;
  state.sampledAt = performance.now();
  const playback = snapshot?.playback;
  if (state.pending && playback?.seek?.id === state.pending.id && playback.seek.state !== 'seeking') {
    if (playback.seek.state === 'seek-failed') notice(messages['seek-failed'],true);
    state.pending = null;
  }
  if (state.pending && (snapshot.state !== 'ready' || playback?.entryId !== state.pending.entryId)) {
    state.pending = null;
  }
  displayProfile(snapshot?.profile);
  renderGate(snapshot);
  renderPlayer(snapshot);
  renderQueue(snapshot);
  controlState();
  renderTime();
}

let pollTimer;
async function refresh() {
  clearTimeout(pollTimer);
  const sequence = ++state.sequence;
  try {
    const snapshot = await api({offset:state.queueOffset});
    if (sequence !== state.sequence) return;
    if (state.queueOffset && snapshot.queue?.total <= state.queueOffset) {
      state.queueOffset = 0;
      return refresh();
    }
    render(snapshot);
    if (snapshot.state === 'ready' && state.view === 'library' && !state.library && !state.libraryLoading) void loadLibrary();
  } catch {
    if (sequence === state.sequence && !state.snapshot) {
      hidden($('gate'),false);
      text($('gate-title'),'Radio is temporarily unavailable');
      text($('gate-description'),'Checking the connection again in a moment.');
    }
  } finally {
    if (sequence === state.sequence && state.snapshot?.state !== 'sign-in') {
      const active = ['playing','connecting','loading'].includes(state.snapshot?.playback?.state) || state.pending;
      const delay = document.hidden ? 12_000 : active ? 2000 : state.snapshot?.state === 'ready' ? 4000 : 7000;
      pollTimer = setTimeout(refresh,delay);
    }
  }
}

async function action(name,options = {}) {
  const voice = state.snapshot?.voice;
  if (!voice || state.snapshot.busy || state.inFlight) return;
  state.inFlight = true;
  controlState();
  try {
    const result = await api({}, {action:name,guildId:voice.guildId,channelId:voice.channelId,...options});
    if (!successful.has(result.state)) {
      notice(messages[result.state] ?? 'RotoDex couldn’t complete that action.',true);
      return false;
    }
    if (result.seekId) state.pending = {id:result.seekId,position:options.position,entryId:options.entryId};
    if (result.state === 'queue-adding') notice('Adding to the queue…');
    if (result.state === 'connecting') notice('Joining your voice channel…');
    return true;
  } catch {
    notice('The radio connection dropped. Try again.',true);
    return false;
  } finally {
    state.inFlight = false;
    controlState();
    renderTime();
    void refresh();
  }
}

function setView(view) {
  state.view = view;
  history.replaceState(null,'',view === 'library' ? '#soundtracks' : location.pathname+location.search);
  for (const button of document.querySelectorAll('[data-view]')) {
    button.classList.toggle('selected',button.dataset.view === view);
    if (button.dataset.view === view) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  renderGate(state.snapshot);
  if (state.snapshot?.state === 'ready' && view === 'library') void loadLibrary();
}

async function loadLibrary() {
  const sequence = ++state.librarySequence;
  state.libraryLoading = true;
  const {game,libraryOffset} = state;
  const query = $('soundtrack-search').value.trim();
  const params = {view:'library',offset:libraryOffset,q:query};
  if (game) params.game = game.id;
  text($('library-heading'),game?.name ?? 'Game soundtracks');
  hidden($('games-back'),!game);
  hidden($('play-game'),!game);
  text($('library-status'),'Loading soundtracks…');
  hidden($('library-status'),false);
  try {
    const result = await api(params);
    if (sequence !== state.librarySequence) return;
    state.library = result.library ?? {};
    const page = state.library;
    const items = page.items ?? [];
    const list = $('library-list');
    list.classList.toggle('track-items',Boolean(game || query));
    list.replaceChildren(...items.map(item => {
      const button = el('button',game || query ? 'library-track' : 'game-card');
      button.type = 'button';
      const art = el('span',game || query ? 'queue-art' : 'game-art','♫');
      art.setAttribute('aria-hidden','true');
      cover(art,item.cover);
      const name = el('strong','game-title',item.name);
      const subtitle = item.kind === 'game' ? item.count+' tracks' : item.album;
      if (game || query) {
        const content = el('span','queue-text');
        content.append(el('strong','',item.name),el('small','',subtitle));
        button.append(art,content,el('span','',item.kind === 'game' ? '›' : '▶'));
      } else button.append(art,name,el('small','game-count',subtitle));
      button.addEventListener('click',() => {
        if (item.kind === 'game') openGame(item);
        else void action('play',{soundtrack:{game:item.game,track:item.id}});
      });
      return button;
    }));
    hidden($('library-status'),items.length > 0);
    if (!items.length) text($('library-status'),messages[page.state ?? result.state] ??
      (query ? 'No soundtracks match that search.' : 'There are no soundtracks here yet.'));
    hidden($('library-pagination'),!items.length);
    if (items.length) pagination('library',page);
    controlState();
  } catch {
    if (sequence === state.librarySequence) text($('library-status'),'Couldn’t load soundtracks. Try again in a moment.');
  } finally {
    if (sequence === state.librarySequence) state.libraryLoading = false;
  }
}

function openGame(game) {
  state.game = game;
  $('soundtrack-search').value = '';
  state.libraryOffset = 0;
  void loadLibrary();
}

document.addEventListener('click',event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const {view,action:command,page,entry,direction} = button.dataset;
  if (view) setView(view);
  if (command === 'toggle') void action(state.snapshot?.playback?.state === 'paused' ? 'resume' : 'pause');
  else if (command === 'mix') void action('play',{soundtrack:{}});
  else if (command) void action(command);
  if (entry) void action('move',{entryId:entry,direction});
  if (page) {
    const [kind,which] = page.split('-');
    if (kind === 'queue') {
      state.queueOffset = Math.max(0,state.queueOffset+(which === 'back' ? -24 : 24));
      void refresh();
    } else {
      state.libraryOffset = Math.max(0,state.libraryOffset+(which === 'back' ? -24 : 24));
      void loadLibrary();
    }
  }
});

for (const part of trackParts) {
  part.art.addEventListener('error',() => hidden(part.art,true));
  part.range.addEventListener('input',() => {
    state.dragging = {node:part.range,value:Number(part.range.value)};
    renderTime();
  });
  part.range.addEventListener('pointercancel',() => { state.dragging = null; renderTime(); });
  part.range.addEventListener('change',() => {
    const position = Number(part.range.value);
    state.dragging = null;
    const playback = state.snapshot?.playback;
    if (playback?.seekable && playback.entryId) {
      void action('seek',{entryId:playback.entryId,position:Math.min(position,Math.max(0,playback.duration-0.05))});
    }
  });
}

$('queue-form').addEventListener('submit',async event => {
  event.preventDefault();
  const input = $('music-link');
  const link = input.value.trim();
  if (link && await action('play',{link})) input.value = '';
});
$('expand-player').addEventListener('click',() => $('expanded-player').showModal());
$('refresh').addEventListener('click',() => void refresh());
$('check-voice').addEventListener('click',() => void refresh());
$('games-back').addEventListener('click',() => openGame(null));
$('play-game').addEventListener('click',() => {
  if (state.game) void action('play',{soundtrack:{game:state.game.id}});
});
$('logout').addEventListener('click',async () => {
  await fetch(endpoint+'/logout',{method:'POST'});
  location.assign('/radio/');
});
document.addEventListener('visibilitychange',() => { if (!document.hidden) void refresh(); });
let searchTimer;
$('soundtrack-search').addEventListener('input',() => {
  clearTimeout(searchTimer);
  state.libraryOffset = 0;
  searchTimer = setTimeout(loadLibrary,220);
});
setInterval(renderTime,200);
if (state.view === 'library') setView('library');
void refresh();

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
const loginMessages = new Map([
  ['expired','Your Discord sign-in session expired. Try again in this browser tab.'],
  ['denied','Discord sign-in was canceled. Select Authorize in Discord to continue.'],
  ['configuration','Discord rejected RotoDex’s sign-in credentials.'],
  ['unavailable','This Discord account can’t use the player.'],
  ['retry','Discord sign-in didn’t finish. Try signing in again.'],
]);
const playbackErrors = {
  'join-failed':'RotoDex couldn’t join your voice channel.',
  'track-missing':'That track is unavailable.',
  'playlist-missing':'That playlist has no playable tracks.',
  'play-failed':'RotoDex couldn’t play that audio.',
  'youtube-no-match':'RotoDex couldn’t find a playable recording on YouTube.',
  'youtube-unavailable':'RotoDex couldn’t open that YouTube stream.',
  'youtube-sign-in':'YouTube asked the voice player to sign in.',
  'youtube-lookup-unavailable':'RotoDex couldn’t search YouTube for the track.',
  'lavalink-unavailable':'RotoDex couldn’t connect to its audio server.',
  'library-empty':'There are no soundtracks on the voice player yet.',
  'soundtrack-game-missing':'That game soundtrack is unavailable.',
  'soundtrack-game-ambiguous':'Choose the game from the soundtrack list.',
  'soundtrack-track-ambiguous':'Choose the track from the soundtrack list.',
};
const messages = {
  'sign-in':'Sign in with Discord to use the player.',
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
  'track-changed':'The track changed before that action could finish.',
  'too-few-to-shuffle':'Add at least two upcoming tracks to shuffle.',
  'soundtrack-update-required':'The voice player needs its soundtrack update.',
  'music-update-required':'The voice player needs its music update.',
  'update-required':'The voice player needs an update to use music links.',
  offline:'The voice player is offline.',
  busy:'RotoDex is already playing in another voice channel.',
  invalid:'That playback request could not be used.',
  idle:'There is no track playing in your voice channel.',
};
const successful = new Set(['connecting','queue-adding','queue-cleared','playing','paused','skipping','rewinding','shuffling','stopped','moved','seeking']);

const state = {
  view:['#radio','#soundtracks'].includes(location.hash) ? 'library' : 'player',snapshot:null,library:null,game:null,
  sequence:0,librarySequence:0,dragging:null,pending:null,
  sampledAt:performance.now(),inFlight:false,queueKey:'',trackKey:'',
};
const expanded = $('expanded-details');
expanded.append($('track-template').content.cloneNode(true));
const expandedArt = expanded.querySelector('.track-art img');
const timelineParts = [$('mini-timeline'),expanded].map(root => {
  const get = query => root.querySelector(query);
  return {range:get('.seek'),position:get('.elapsed'),duration:get('.duration'),message:get('.timeline-message')};
});
const moreObserver = new IntersectionObserver(entries => {
  for (const {isIntersecting,target} of entries) {
    if (isIntersecting && !target.hidden) target.click();
  }
},{rootMargin:'140px 0px'});

function showMore(id,available) {
  const button = $(id);
  moreObserver.unobserve(button);
  hidden(button,!available);
  if (available) moreObserver.observe(button);
}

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
  const radio = state.view === 'library';
  hidden($('gate'),ready);
  hidden($('gate-art'),!radio);
  hidden($('player-view'),!ready || radio);
  hidden($('library-view'),!ready || !radio);
  hidden($('refresh'),!ready);
  hidden($('mix-soundtracks'),!ready || !radio);
  text($('page-title'),radio ? 'Radio' : 'Music');
  const channel = snapshot?.voice;
  const disconnected = snapshot?.state === 'not-in-voice';
  const server = channel?.guildName ?? (channel ? 'Discord' : disconnected ? 'Not in VC' :
    labels[snapshot?.state] ?? (snapshot?.profile ? 'Voice unavailable' : 'Discord sign-in'));
  const voiceChannel = channel ? channel.channelName ?? 'Voice channel' : '';
  const connection = $('connection');
  connection.title = [server,voiceChannel].filter(Boolean).join(' · ');
  connection.classList.toggle('online',Boolean(channel));
  connection.classList.toggle('disconnected',disconnected);
  cover($('connection-icon'),channel?.guildIcon);
  text($('connection-server'),server);
  text($('connection-channel'),voiceChannel);
  hidden($('connection-channel'),!voiceChannel);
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
      : 'You’re signed in. Join a voice channel on a server with RotoDex, then come back here to play.');
  } else {
    text($('gate-title'),radio ? 'Play Pokémon soundtracks' : 'Play music in Discord');
    text($('gate-description'),snapshot?.loginEnabled
      ? loginMessages.get(login) ?? 'Sign in with Discord to start playback and manage the queue in your voice channel.'
      : 'Discord sign-in isn’t configured on this deployment yet.');
  }
}

const preparing = playback => ['connecting','loading'].includes(playback?.state);
const hasTrack = playback => Boolean(playback?.title || playback?.track && !preparing(playback)) &&
  !['idle','waiting','offline'].includes(playback?.state);

function controlState() {
  const playback = state.snapshot?.playback;
  const ready = state.snapshot?.state === 'ready' && !state.snapshot.busy;
  const playing = playback?.state === 'playing';
  const paused = playback?.state === 'paused';
  const transport = ready && (playing || paused);
  const canStart = ready && playback?.state !== 'offline';
  const queued = state.snapshot?.queue?.total ?? 0;
  const canClear = ready && state.snapshot.dashboardQueueControls &&
    (queued > 0 || !preparing(playback) && playback?.pending > 0);
  for (const button of document.querySelectorAll('[data-action]')) {
    const action = button.dataset.action;
    const active = action === 'toggle' ? transport
      : action === 'previous' ? transport && playback.previousAvailable && playback.entryId
      : action === 'skip' ? transport && playback.upcoming > 0
      : action === 'shuffle' ? transport && playback.queueShuffle && playback.upcoming > 1
      : action === 'repeat' ? transport && playback.controls
      : action === 'stop' ? ready && (hasTrack(playback) || playback?.state === 'waiting' || preparing(playback))
      : action === 'clear-queue' ? canClear
      : canStart;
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
  $('music-link').disabled = !canStart;
  $('submit-link').disabled = !canStart || state.inFlight;
  text($('submit-link'),playing || paused || preparing(playback) ? 'Add to queue' : 'Play');
  for (const button of document.querySelectorAll('#play-game, [data-soundtrack-track]')) {
    const canPlayNext = button.dataset.soundtrackTrack !== 'play-next' || state.snapshot?.dashboardPlayNext;
    button.disabled = !canStart || !canPlayNext || state.inFlight;
  }
}

function renderFeedback(snapshot) {
  const feedback = $('playback-feedback');
  const playback = snapshot?.playback;
  const canStop = !hasTrack(playback) && (preparing(playback) || playback?.state === 'waiting');
  const error = playbackErrors[playback?.queueNotice?.error ?? playback?.state];
  const message = error ?? (canStop ? labels[playback.state] : undefined);
  hidden(feedback,snapshot?.state !== 'ready' || snapshot.busy || !message);
  feedback.classList.toggle('error',Boolean(error));
  text($('playback-message'),message ?? '');
  hidden(feedback.querySelector('button'),!canStop);
}

function renderPlayer(snapshot) {
  const playback = snapshot?.playback;
  const active = hasTrack(playback);
  hidden($('now-panel'),active);
  hidden($('mini-player'),!active || snapshot?.state !== 'ready');
  if ((!active || snapshot?.state !== 'ready') && $('expanded-player').open) $('expanded-player').close();
  const status = snapshot?.busy ? 'In use in another channel' : labels[playback?.state] ?? 'Ready';
  text($('playing-status'),status);
  if (!active) {
    const idle = $('idle-player');
    const detail = idle.querySelector('p');
    text(idle.querySelector('h3'),snapshot?.busy ? 'RotoDex is playing in another channel' :
      preparing(playback) ? 'Preparing playback…' : playback?.state === 'offline' ? 'The voice player is offline' : 'Nothing playing');
    text(detail,snapshot?.busy ? 'Join its voice channel to control the shared queue.' : '');
    hidden(detail,!snapshot?.busy);
    return;
  }
  const name = playback.title || playback.track;
  const album = playback.album || (playback.video ? 'YouTube' : 'RotoDex');
  const key = JSON.stringify([name,album,playback.cover]);
  if (key !== state.trackKey) {
    state.trackKey = key;
    text(expanded.querySelector('.track-title'),name);
    text(expanded.querySelector('.track-album'),album);
    if (playback.cover && expandedArt.getAttribute('src') !== playback.cover) {
      expandedArt.src = playback.cover;
      hidden(expandedArt,false);
    } else if (!playback.cover) {
      expandedArt.removeAttribute('src');
      hidden(expandedArt,true);
    }
    cover($('mini-art'),playback.cover);
    text($('mini-title'),name);
    text($('mini-album'),album);
    $('expand-player').setAttribute('aria-label','Open Now Playing for '+name);
  }
}

function queueRows(queue,canMove) {
  return queue.items.map((item,index) => {
    const row = el('li','queue-row');
    const position = queue.offset+index;
    const number = el('span','queue-number',String(position+1).padStart(2,'0'));
    const art = el('span','queue-art','♫');
    cover(art,item.cover);
    const copy = el('span','queue-text');
    const name = item.title || item.track;
    copy.append(el('strong','',name),el('small','',item.album || (item.video ? 'YouTube' : '')));
    const move = el('span','move-actions');
    if (canMove && item.entryId) {
      for (const [direction,icon,edge] of [['up','↑',position === 0],['down','↓',position+1 >= queue.total]]) {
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
  });
}

function renderQueue(snapshot) {
  const queue = snapshot?.queue ?? {items:[],total:0,offset:0};
  const canMove = snapshot?.state === 'ready' && snapshot.dashboardPlayer && !snapshot.busy;
  text($('queue-count'),queue.total+' '+(queue.total === 1 ? 'track' : 'tracks'));
  const signature = JSON.stringify([queue.revision,queue.total,queue.items,queue.preview,canMove]);
  if (signature !== state.queueKey) {
    state.queueKey = signature;
    const list = $('queue-list');
    const focused = list.contains(document.activeElement) ? document.activeElement.dataset.entry : undefined;
    const focusedDirection = document.activeElement?.dataset.direction;
    list.replaceChildren(...queueRows(queue,canMove));
    if (focused) {
      [...list.querySelectorAll('button')].find(button => button.dataset.entry === focused && button.dataset.direction === focusedDirection)?.focus({preventScroll:true});
    }
    showMore('queue-more',!queue.preview && queue.items.length > 0 && queue.items.length < queue.total);
  }
  hidden($('queue-empty'),queue.items.length > 0);
  text($('queue-empty'),snapshot?.busy ? 'The queue is available in the bot’s voice channel.' : 'Queued tracks will appear here.');
}

async function loadMoreQueue() {
  const {snapshot,queueKey} = state;
  const list = $('queue-list');
  const button = $('queue-more');
  const offset = list.children.length;
  const first = snapshot?.queue;
  if (!first || first.preview || offset >= first.total) return;
  button.disabled = true;
  try {
    const result = await api({offset});
    if (state.queueKey !== queueKey) return;
    const page = result.queue;
    if (page?.revision !== first.revision || page?.total !== first.total ||
        result.voice?.channelId !== snapshot.voice?.channelId) {
      await refresh();
      return;
    }
    if (page.offset !== offset || !page.items.length) throw Error('Queue segment unavailable');
    list.append(...queueRows(page,result.dashboardPlayer && !result.busy));
    showMore('queue-more',list.children.length < page.total);
  } catch {
    notice('Couldn’t load more queued tracks. Try again.',true);
  } finally {
    button.disabled = false;
    if (state.queueKey !== queueKey && !button.hidden) showMore('queue-more',true);
  }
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
  for (const part of timelineParts) {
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
  if (state.dragging && (snapshot.state !== 'ready' || playback?.entryId !== state.dragging.entryId)) {
    state.dragging = null;
  }
  displayProfile(snapshot?.profile);
  renderGate(snapshot);
  renderFeedback(snapshot);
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
    const snapshot = await api({offset:0});
    if (sequence !== state.sequence) return;
    render(snapshot);
    if (snapshot.state === 'ready' && state.view === 'library' && !state.library && !state.libraryLoading) void loadLibrary();
  } catch {
    if (sequence === state.sequence && !state.snapshot) {
      hidden($('gate'),false);
      text($('gate-title'),'The player is temporarily unavailable');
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
    if (result.seekId) state.pending = {id:result.seekId,position:options.position ?? 0,entryId:options.entryId};
    if (result.state === 'queue-adding') notice(name === 'play-next' ? 'Adding to the top of the queue…' : 'Adding to the queue…');
    if (result.state === 'queue-cleared') notice('Queue cleared.');
    if (result.state === 'connecting') {
      notice(result.replacing ? 'Switching soundtracks…' : 'Joining your voice channel…');
    }
    return true;
  } catch {
    notice('The player connection dropped. Try again.',true);
    return false;
  } finally {
    state.inFlight = false;
    controlState();
    renderTime();
    void refresh();
  }
}

function setView(view) {
  if (state.view !== view) window.scrollTo(0,0);
  state.view = view;
  history.replaceState(null,'',view === 'library' ? '#radio' : location.pathname+location.search);
  for (const button of document.querySelectorAll('[data-view]')) {
    button.classList.toggle('selected',button.dataset.view === view);
    if (button.dataset.view === view) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  renderGate(state.snapshot);
  if (state.snapshot?.state === 'ready' && view === 'library' && !state.library && !state.libraryLoading) void loadLibrary();
}

function resetLibrary() {
  state.librarySequence++;
  state.libraryLoading = false;
  state.library = null;
  for (const id of ['station-list','track-list']) {
    $(id).replaceChildren();
    hidden($(id),true);
  }
  showMore('library-more',false);
  $('library-more').disabled = false;
}

async function loadLibrary(offset = 0) {
  const sequence = ++state.librarySequence;
  state.libraryLoading = true;
  const {game} = state;
  const more = $('library-more');
  const query = $('soundtrack-search').value.trim();
  const params = {view:'library',offset,q:query};
  if (game) params.game = game.id;
  text($('library-heading'),game?.name ?? 'Radio stations');
  hidden($('games-back'),!game);
  hidden($('play-game'),!game);
  if (offset === 0) {
    text($('library-status'),'Loading soundtracks…');
    hidden($('library-status'),false);
  }
  more.disabled = true;
  try {
    const result = await api(params);
    if (sequence !== state.librarySequence) return;
    const page = result.library ?? {};
    const items = page.items ?? [];
    if (offset && page.offset !== offset) throw Error('Soundtrack segment unavailable');
    state.library = {loaded:offset+items.length};
    const stations = [];
    const tracks = [];
    for (const item of items) {
      const isGame = item.kind === 'game';
      const button = el('button',isGame ? 'game-card' : 'track-play');
      button.type = 'button';
      const art = el('span',isGame ? 'game-art' : 'queue-art','♫');
      art.setAttribute('aria-hidden','true');
      cover(art,item.cover);
      if (isGame) {
        const count = item.count+' '+(item.count === 1 ? 'track' : 'tracks');
        button.append(art,el('strong','game-title',item.name),el('small','game-count',count));
        button.addEventListener('click',() => openGame(item));
        stations.push(button);
      } else {
        button.dataset.soundtrackTrack = '';
        const content = el('span','queue-text');
        content.append(el('strong','',item.name),el('small','',item.album));
        button.setAttribute('aria-label','Play '+item.name);
        const play = el('span','transport-icon icon-play');
        play.setAttribute('aria-hidden','true');
        button.append(art,content,play);
        const soundtrack = {game:item.game,track:item.id};
        button.addEventListener('click',() => void action('play',{soundtrack}));
        const actions = el('div','track-actions');
        for (const [name,label,title] of [
          ['queue-track','+ Queue','Add '+item.name+' to queue'],
          ['play-next','Play next','Play '+item.name+' next'],
        ]) {
          const control = el('button','button outline compact track-add',label);
          control.type = 'button';
          control.dataset.soundtrackTrack = name;
          control.title = name === 'queue-track' ? 'Add to queue' : 'Play next';
          control.setAttribute('aria-label',title);
          control.addEventListener('click',() => void action(name,{soundtrack}));
          actions.append(control);
        }
        const row = el('div','library-track');
        row.append(button,actions);
        tracks.push(row);
      }
    }
    for (const [id,rows] of [['station-list',stations],['track-list',tracks]]) {
      $(id).append(...rows);
      hidden($(id),!$(id).children.length);
    }
    hidden($('library-status'),state.library.loaded > 0);
    if (!state.library.loaded) text($('library-status'),messages[page.state ?? result.state] ??
      (query ? 'No soundtracks match that search.' : 'There are no soundtracks here yet.'));
    showMore('library-more',items.length > 0 && state.library.loaded < page.total);
    controlState();
  } catch {
    if (sequence === state.librarySequence) {
      if (offset) notice('Couldn’t load more soundtrack tracks. Try again.',true);
      else text($('library-status'),'Couldn’t load soundtracks. Try again in a moment.');
    }
  } finally {
    if (sequence === state.librarySequence) {
      state.libraryLoading = false;
      more.disabled = false;
    }
  }
}

function openGame(game) {
  state.game = game;
  $('soundtrack-search').value = '';
  clearTimeout(searchTimer);
  resetLibrary();
  window.scrollTo(0,0);
  void loadLibrary();
}

document.addEventListener('click',event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const {view,action:command,entry,direction} = button.dataset;
  if (view) setView(view);
  if (command === 'toggle') void action(state.snapshot?.playback?.state === 'paused' ? 'resume' : 'pause');
  else if (command === 'mix') void action('play',{soundtrack:{}});
  else if (command === 'previous') void action('previous',{entryId:state.snapshot?.playback?.entryId});
  else if (command) void action(command);
  if (entry) void action('move',{entryId:entry,direction});
});

expandedArt.addEventListener('error',() => hidden(expandedArt,true));
for (const part of timelineParts) {
  part.range.addEventListener('input',() => {
    state.dragging = {node:part.range,value:Number(part.range.value),entryId:state.snapshot?.playback?.entryId};
    renderTime();
  });
  part.range.addEventListener('pointercancel',() => { state.dragging = null; renderTime(); });
  part.range.addEventListener('change',() => {
    const position = Number(part.range.value);
    const entryId = state.dragging?.entryId;
    state.dragging = null;
    const playback = state.snapshot?.playback;
    if (entryId && playback?.seekable && playback.entryId === entryId) {
      void action('seek',{entryId,position:Math.min(position,Math.max(0,playback.duration-0.05))});
    } else renderTime();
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
$('queue-more').addEventListener('click',() => void loadMoreQueue());
$('library-more').addEventListener('click',() => void loadLibrary(state.library.loaded));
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
  resetLibrary();
  searchTimer = setTimeout(() => { if (!state.library && !state.libraryLoading) void loadLibrary(); },220);
});
setInterval(renderTime,200);
if (state.view === 'library') setView('library');
void refresh();

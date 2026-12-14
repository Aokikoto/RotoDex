import {validVideoId} from './selection.mjs';

export function createLavalinkStream(password,fetcher = globalThis.fetch) {
  if (!password) return;

  return async (id,signal) => {
    if (!validVideoId(id)) throw Error('Invalid YouTube video ID');
    const deadline = new AbortController();
    const timer = setTimeout(() => deadline.abort(),18000);
    let response;
    try {
      response = await fetcher('http://127.0.0.1:2333/youtube/stream/'+id,{
        headers:{Authorization:password},
        redirect:'error',
        signal:signal ? AbortSignal.any([signal,deadline.signal]) : deadline.signal,
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        if (/sign in to confirm|login_required/i.test(detail)) throw Error('YouTube asked this host to sign in.');
        throw Error('Lavalink could not open YouTube audio (HTTP '+response.status+')');
      }
    } finally {
      clearTimeout(timer);
    }
    if (!response.body || !/^audio\//i.test(response.headers.get('Content-Type') ?? '')) {
      await response.body?.cancel();
      throw Error('Lavalink could not open YouTube audio (HTTP '+response.status+')');
    }
    return response.body;
  };
}

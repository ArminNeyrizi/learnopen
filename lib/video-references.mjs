// Approved reference lines are revision data, not raw HTML or trusted player URLs.
const YOUTUBE = new Set(['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com','youtube-nocookie.com']);
const MIT = new Set(['ocw.mit.edu','www.ocw.mit.edu','live.ocw.mit.edu','learn.mit.edu']);
const APARAT = new Set(['aparat.com','www.aparat.com']);
export const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;
export function parseReference(line) {
  const parts = String(line || '').trim().split('|');
  const rawUrl = parts.pop()?.trim() || '';
  let u;
  try { u = new URL(rawUrl); } catch { return null; }
  if (!['https:','http:'].includes(u.protocol) || u.username || u.password) return null;
  let language = 'und';
  const marker = /^video:(fa|en|und)$/i.exec(parts[0]?.trim() || '');
  if (marker) { language = marker[1].toLowerCase(); parts.shift(); }
  const title = parts.join('|').trim() || rawUrl;
  let videoId = null, provider = '', url = u.href;
  // Only an exact, credential-free HTTPS provider and a validated id can be embedded.
  if (u.protocol === 'https:' && !u.port && YOUTUBE.has(u.hostname)) {
    const path = u.pathname.split('/').filter(Boolean);
    const id = u.hostname === 'youtu.be' && path.length === 1 ? path[0]
      : u.pathname === '/watch' ? u.searchParams.get('v')
      : ['embed','shorts','live'].includes(path[0]) && path.length === 2 ? path[1] : null;
    if (id && videoIdPattern.test(id)) {
      videoId = id; provider = 'YouTube'; url = 'https://www.youtube.com/watch?v=' + id;
    }
  } else if (marker && u.protocol === 'https:' && !u.port && MIT.has(u.hostname)) {
    if ((u.hostname === 'learn.mit.edu' && /^\/video\/\d+(?:\/|$)/.test(u.pathname)) ||
        (u.hostname !== 'learn.mit.edu' && /\/resources\/lecture-[\w-]+\/?$/.test(u.pathname))) {
      provider = 'MIT OpenCourseWare';
    }
  } else if (marker && u.protocol === 'https:' && !u.port && APARAT.has(u.hostname) && /^\/v\/[A-Za-z0-9]+\/?$/.test(u.pathname)) {
    provider = 'Aparat';
  }
  return { title, url, provider, videoId, language, isVideo: Boolean(provider), markedVideo: Boolean(marker) };
}
export function parseReferences(text) {
  const out = [], seen = new Set();
  for (const line of String(text || '').split('\n')) {
    if (!line.trim()) continue;
    const item = parseReference(line);
    if (!item || seen.has(item.url)) continue;
    seen.add(item.url); out.push(item);
  }
  return out;
}
export function videoLine(video) {
  const language = ['fa','en'].includes(video.language) ? video.language : 'und';
  const title = String(video.title || 'Video').replace(/[\r\n|]+/g,' ').slice(0,220);
  return 'video:' + language + ' | ' + title + ' | ' + video.url;
}
export function youtubeEmbed(id) {
  return typeof id === 'string' && videoIdPattern.test(id)
    ? 'https://www.youtube-nocookie.com/embed/' + id : null;
}

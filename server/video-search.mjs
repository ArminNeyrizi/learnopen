import { normalize } from './catalog.mjs';
import { parseReferences, videoIdPattern } from '../lib/video-references.mjs';
import { limit } from './auth.mjs';
export async function discoverVideos(db, user, query, language = 'fa') {
  await limit(db, 'video-search:' + user.id, 8, 300);
  const search = normalize(query).slice(0,160);
  const rows = await db.prepare(
    "SELECT r.refs FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND r.refs<>'' AND instr(search_text(r.title||' '||r.topic||' '||r.course||' '||r.refs),?)>0 ORDER BY r.reviewed_at DESC LIMIT 50"
  ).all(search);
  const matches = [], seen = new Set();
  const add = item => {
    if (!item.isVideo || seen.has(item.url)) return;
    seen.add(item.url); matches.push(item);
  };
  for (const row of rows) for (const item of parseReferences(row.refs)) add(item);
  let live = false, liveUnavailable = false;
  const key = process.env.UNIPEDIA_STAGE==='1'?'':process.env.YOUTUBE_API_KEY;
  if (key) {
    try {
      // A shared cap protects the project's API quota, in addition to the per-user cap.
      await limit(db, 'video-search:youtube-global', 60, 86400);
      const params = new URLSearchParams({key,part:'snippet',type:'video',q:query,
        maxResults:'8',order:'relevance',videoEmbeddable:'true',videoSyndicated:'true',
        safeSearch:'strict',relevanceLanguage:language === 'en' ? 'en' : 'fa'});
      const response = await fetch('https://www.googleapis.com/youtube/v3/search?' + params, {
        signal: AbortSignal.timeout(6000), redirect:'error', cache:'no-store'
      });
      if (!response.ok) throw Error('Video provider unavailable');
      const body = await response.json();
      for (const result of Array.isArray(body.items) ? body.items : []) {
        const id = result.id?.videoId;
        if (typeof id !== 'string' || !videoIdPattern.test(id)) continue;
        const snippet = result.snippet || {};
        const title = [snippet.channelTitle, snippet.title].filter(s => typeof s === 'string').join(' · ').slice(0,220);
        add({title:title || 'YouTube video',url:'https://www.youtube.com/watch?v='+id,
          provider:'YouTube',videoId:id,language:'und',isVideo:true,markedVideo:true});
      }
      live = true;
    } catch { liveUnavailable = true; }
  }
  return { videos: matches.slice(0,20), live, liveUnavailable, liveConfigured: Boolean(key) };
}

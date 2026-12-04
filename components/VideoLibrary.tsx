import { useState } from 'react';
import { ExternalLink, Film, Play, Search, Plus, X } from 'lucide-react';
import { parseReferences, videoLine, youtubeEmbed } from '../lib/video-references.mjs';
import { useSite, type Revision } from './shared';

type Video = ReturnType<typeof parseReferences>[number];
type Discovery = { videos: Video[]; live: boolean; liveConfigured: boolean; liveUnavailable: boolean };
const searchUrl = (query: string) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query);
const aparatSearch = (query: string) => 'https://www.aparat.com/result/' + encodeURIComponent(query);

export function VideoLibrary({ item }: { item: Revision }) {
  const { t, number } = useSite();
  const videos = parseReferences(item.refs).filter(x => x.isVideo);
  const [active, setActive] = useState<string | null>(null);
  const query = [item.title,item.topic].filter(Boolean).join(' ');
  const language = (code: string) => code === 'fa' ? t('فارسی','Persian')
    : code === 'en' ? t('انگلیسی','English') : t('زبان مشخص نشده','Language not specified');
  if (item.kind !== 'article' && !videos.length) return null;
  return <section className="video-library" aria-label={t('ویدیوهای آموزشی','Learning videos')}>
    <div className="video-heading">
      <h2><Film size={21}/>{t('ویدیوهای آموزشی','Learning videos')}</h2>
      <span className="video-count">{number(videos.length)}</span>
    </div>
    <p className="video-intro">{t('ویدیوهای مرتبط با همین مبحث؛ برای فهم بهتر، در کنار درسنامه و تمرین.','Videos for this topic, alongside the explanation and practice.')}</p>
    {videos.length > 0 ? <div className="video-list">{videos.map(v => {
      const embed = youtubeEmbed(v.videoId);
      const playing = Boolean(embed && active === v.url);
      return <div key={v.url} className="video-item">
        <div className="video-meta">
          <div className="video-symbol" aria-hidden="true"><Film size={21}/></div>
          <div className="video-info">
            <h3 dir="auto">{v.title}</h3>
            <small><bdi>{v.provider}</bdi> · {language(v.language)}</small>
          </div>
          <a className="video-external" href={v.url} target="_blank" rel="noopener noreferrer" aria-label={t('باز کردن منبع ویدیو','Open video source')}><ExternalLink size={17}/></a>
        </div>
        {embed && (playing ? <div className="video-player-wrap">
          <iframe className="video-player" src={embed} title={v.title} loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          <button type="button" className="button white" onClick={()=>setActive(null)}><X size={15}/>{t('بستن پخش‌کننده','Close player')}</button>
        </div> : <button type="button" className="button white video-play" onClick={()=>setActive(v.url)}><Play size={16}/>{t('پخش ویدیو در مقاله','Play in article')}</button>)}
        {!embed && <a className="button white" href={v.url} target="_blank" rel="noopener noreferrer">{t('مشاهده در منبع اصلی','Watch at source')}<ExternalLink size={15}/></a>}
      </div>;
    })}</div> : <p className="video-empty">{t('هنوز ویدیوی تأییدشده‌ای برای این مقاله ثبت نشده است.','No approved video references yet.')}</p>}
    <div className="video-discovery">
      <span>{t('ویدیوهای بیشتر برای این موضوع:','Find more videos for this topic:')}</span>
      <a href={searchUrl(query)} rel="noopener noreferrer" target="_blank"><Search size={15}/>YouTube</a>
      <a href={aparatSearch(query)} rel="noopener noreferrer" target="_blank"><Search size={15}/>{t('آپارات','Aparat')}</a>
    </div>
    <small>{t('پخش‌کنندهٔ خارجی فقط پس از انتخاب پخش بارگیری می‌شود. در صورت محدودیت پخش، پیوند منبع را باز کنید.','The external player loads only after you select Play. If playback is unavailable, open the source link.')}</small>
  </section>;
}
export function VideoFinder({ initial, existing, onChange }: { initial: string; existing: string; onChange: (value: string)=>void }) {
  const { t,en } = useSite();
  const [query,setQuery] = useState(initial);
  const [result,setResult] = useState<Discovery|null>(null);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  async function search() {
    const q=query.trim(); if (!q || busy) return;
    setBusy(true);setMessage('');
    try {
      const response=await fetch('/api/video-search',{
        method:'POST',headers:{'Content-Type':'application/json','x-unipedia-request':'1'},
        body:JSON.stringify({query:q,language:en?'en':'fa'})
      });
      const value=await response.json();
      if(!response.ok) throw Error('search');
      setResult(value);
    } catch {
      setMessage(t('جست‌وجو در دسترس نیست یا سقف درخواست‌ها پر شده است. از پیوندهای جست‌وجوی خارجی استفاده کنید.','Search is unavailable or rate-limited. Use the external search links.'));
    } finally {setBusy(false);}
  }
  function add(v: Video) {
    if (parseReferences(existing).some(x=>x.url===v.url)) return;
    const next=[existing.trim(),videoLine(v)].filter(Boolean).join('\n');
    if(next.length>3200 || next.split('\n').filter(Boolean).length>12) {
      setMessage(t('حداکثر ۱۲ منبع و ۳۲۰۰ نویسه مجاز است.','Up to 12 references and 3200 characters are allowed.'));
      return;
    }
    onChange(next);setMessage(t('ویدیو به منابع این نسخه اضافه شد؛ همراه مقاله برای بازبینی ارسال می‌شود.','Video added to this revision; submit the article for review.'));
  }
  return <details className="video-finder">
    <summary>{t('یافتن و افزودن ویدیوهای مرتبط','Find and add related videos')}</summary>
    <label>{t('موضوع جست‌وجو','Video search topic')}
      <input value={query} onChange={e=>setQuery(e.target.value)} maxLength={160} dir="auto"
        onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();void search();}}}/>
    </label>
    <div className="video-discovery">
      <button className="button primary" type="button" onClick={()=>void search()} disabled={busy || !query.trim()}><Search size={16}/>{busy?t('در حال جست‌وجو','Searching'):t('یافتن ویدیو','Find videos')}</button>
      {query.trim()&&<><a href={searchUrl(query)} target="_blank" rel="noopener noreferrer">YouTube <ExternalLink size={13}/></a><a href={aparatSearch(query)} target="_blank" rel="noopener noreferrer">{t('آپارات','Aparat')} <ExternalLink size={13}/></a></>}
    </div>
    <small>{t('جست‌وجو در کتابخانهٔ تأییدشده انجام می‌شود؛ در صورت فعال بودن سرویس YouTube، عبارت جست‌وجو به آن ارسال می‌شود. نتایج بدون بازبینی منتشر نمی‌شوند.','Search checks the approved library and, if enabled, sends the query to YouTube. Results are not published without review.')}</small>
    {result && <div className="video-list">
      <small>{result.live?t('کتابخانه و جست‌وجوی آنلاین YouTube','Library and live YouTube search'):t('نتایج کتابخانهٔ داخلی','Approved library results')}</small>
      {!result.liveConfigured&&<small>{t('جست‌وجوی آنلاین YouTube هنوز پیکربندی نشده است.','Live YouTube search is not configured.')}</small>}
      {result.liveUnavailable&&<small>{t('جست‌وجوی آنلاین موقتاً در دسترس نیست.','Live search is temporarily unavailable.')}</small>}
      {result.videos.length===0&&<p>{t('نتیجه‌ای یافت نشد؛ عبارت کوتاه‌تر یا جست‌وجوی خارجی را امتحان کنید.','No results. Try a shorter query or external search.')}</p>}
      {result.videos.map(v=><div className="video-item" key={v.url}>
        <a href={v.url} target="_blank" rel="noopener noreferrer" dir="auto">{v.title} <ExternalLink size={13}/></a>
        <button type="button" className="button white" disabled={parseReferences(existing).some(x=>x.url===v.url)} onClick={()=>add(v)}><Plus size={15}/>{parseReferences(existing).some(x=>x.url===v.url)?t('افزوده شده','Added'):t('افزودن به منابع','Add to references')}</button>
      </div>)}
    </div>}
    <p aria-live="polite">{message}</p>
  </details>;
}

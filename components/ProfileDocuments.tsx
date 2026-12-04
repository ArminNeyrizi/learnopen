import {BookOpen,FileText,FolderOpen,Layers3,ChevronLeft,ChevronRight,Clock,LibraryBig} from 'lucide-react';
import {useSite,type Page} from './shared';

export type DocumentSpace={id:number;slug:string;title:string;description:string;license:string;page_count:number};
export type DocumentPage={slug:string;section:string;position:number;version:number;title:string;summary:string;published_at:string};
export type ProfileDocumentData={space:DocumentSpace|null;pages:DocumentPage[];selected:(DocumentPage&{html:string})|null};

export function ProfileDocuments({data}:{data:Page}) {
  const {t,href,number,date,en}=useSite();
  const base='profile/'+data.profile!.id;
  const spaces=data.documentSpaces||[];
  const state=data.profileDocuments;
  const current=state?.selected;
  const space=state?.space;
  if(!state||!space||!current)return <section className="panel profile-empty"><FolderOpen size={30}/><h2>{t('هنوز مستندی منتشر نشده است.','No published documentation yet.')}</h2><p>{t('مستندات رسمی پروژه‌ها و آثار ناشر در این بخش نمایش داده می‌شوند. انتشار خودخدمت هنوز فعال نیست.','Published project documentation will appear here. Self-service publishing is not yet available.')}</p></section>;
  const link=(slug:string)=>href(base,{tab:'documents',space:space.slug,doc:slug});
  const groups=[...new Set(state.pages.map(p=>p.section))];
  const index=state.pages.findIndex(p=>p.slug===current.slug);
  const prev=state.pages[index-1],next=state.pages[index+1];
  const Prev=en?ChevronLeft:ChevronRight,Next=en?ChevronRight:ChevronLeft;
  return <section className="profile-document-space" aria-label={t('فضای مستندات','Documentation space')}>
    <div className="panel document-space-heading">
      <div className="document-space-symbol"><LibraryBig size={25}/></div>
      <div className="document-space-info"><small>{t('مستندات رسمی ناشر','Publisher documentation')}</small><h2 dir="auto">{space.title}</h2><p dir="auto">{space.description}</p></div>
      <span className="document-count"><FileText size={15}/>{number(space.page_count)} {t('صفحه','pages')}</span>
    </div>
    {spaces.length>1&&<nav className="document-space-switch" aria-label={t('مجموعه‌ها','Collections')}>{spaces.map(s=><a key={s.id} aria-current={s.id===space.id?'page':undefined} className={'button '+(s.id===space.id?'primary':'white')} href={href(base,{tab:'documents',space:s.slug})}>{s.title}</a>)}</nav>}
    <div className="profile-docs-layout">
      <aside className="panel profile-docs-nav">
        <h3><Layers3 size={17}/>{t('فهرست مستندات','Contents')}</h3>
        {groups.map(g=><div className="document-nav-group" key={g}><h4 dir="auto">{g}</h4>{state.pages.filter(p=>p.section===g).map(p=><a key={p.slug} href={link(p.slug)} className={p.slug===current.slug?'selected':''} aria-current={p.slug===current.slug?'page':undefined}><FileText size={15}/><span dir="auto">{p.title}</span></a>)}</div>)}
      </aside>
      <div className="profile-docs-reading">
        <article className="panel profile-doc-page" lang="fa" dir="rtl">
          <div className="document-breadcrumb"><BookOpen size={16}/><span>{current.section}</span><span>/</span><span>{current.title}</span></div>
          <h1>{current.title}</h1>
          <p className="document-description">{current.summary}</p>
          <div className="document-version"><span><Clock size={14}/>{date(current.published_at)}</span><span>v{current.version}</span><span>{t('منتشرشده','Published')}</span></div>
          <div className="prose document-prose" dangerouslySetInnerHTML={{__html:current.html}}/>
          <div className="document-license"><small>{space.license?t('مجوز: ','License: ')+space.license:t('دسترسی عمومی؛ مجوز بازاستفاده مشخص نشده است.','Publicly readable; no reuse license has been specified.')}</small></div>
        </article>
        <nav className="document-pager" aria-label={t('صفحات مستندات','Documentation pages')}>
          {prev?<a className="panel" href={link(prev.slug)}><Prev size={19}/><span><small>{t('قبلی','Previous')}</small><strong>{prev.title}</strong></span></a>:<span/>}
          {next?<a className="panel" href={link(next.slug)}><span><small>{t('بعدی','Next')}</small><strong>{next.title}</strong></span><Next size={19}/></a>:<span/>}
        </nav>
      </div>
    </div>
  </section>;
}

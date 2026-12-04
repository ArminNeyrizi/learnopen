import {useState} from 'react';
import {BookOpen,FileText,FolderOpen,Folder,ChevronLeft,ChevronRight,ChevronDown,Clock,Search,Code2,ArrowUpRight,Layers3,Network,ListTree} from 'lucide-react';
import {useSite,type Page,type Query} from './shared';

export type DocumentSpace={id:number;slug:string;title:string;description:string;license:string;page_count:number;project_id:number|null;project_slug:string|null;project_title:string|null;project_description:string|null;project_kind:string|null};
export type DocumentPage={slug:string;section:string;position:number;version:number;title:string;summary:string;published_at:string};
type DocHeading={id:string;title:string;level:number};
export type ProfileDocumentData={space:DocumentSpace|null;pages:DocumentPage[];selected:(DocumentPage&{html:string;headings:DocHeading[]})|null};
type TreeNode={name:string;children:TreeNode[];pages:DocumentPage[]};
const buildTree=(pages:DocumentPage[])=>{
  const root:TreeNode={name:'',children:[],pages:[]};
  for(const page of pages){
    let node=root;
    for(const name of page.section.split('/').map(x=>x.trim()).filter(Boolean)){
      let child=node.children.find(x=>x.name===name);
      if(!child){child={name,children:[],pages:[]};node.children.push(child);}
      node=child;
    }node.pages.push(page);
  }return root;
};
function contains(node:TreeNode,slug:string):boolean{return node.pages.some(p=>p.slug===slug)||node.children.some(n=>contains(n,slug));}
function Tree({node,active,link,filter,depth=0}:{node:TreeNode;active:string;link:(slug:string)=>string;filter:string;depth?:number}){
  return <div className={'doc-tree-level depth-'+depth}>
    {node.children.map(child=><details className="doc-folder" key={child.name} open={Boolean(filter)||contains(child,active)||depth===0}>
      <summary><ChevronDown className="folder-chevron" size={14}/><Folder size={17} className="folder-icon"/><span dir="auto">{child.name}</span></summary>
      <Tree node={child} active={active} link={link} filter={filter} depth={depth+1}/>
    </details>)}
    {node.pages.map(p=><a key={p.slug} href={link(p.slug)} className={'doc-tree-page '+(p.slug===active?'selected':'')} aria-current={p.slug===active?'page':undefined}><FileText size={15}/><span dir="auto">{p.title}</span></a>)}
  </div>;
}
export function ProjectLibrary({data}:{data:Page}){
  const {t,href,number}=useSite();
  const spaces=data.documentSpaces||[];
  const base='profile/'+data.profile!.id;
  const groups=[...new Set(spaces.map(s=>s.project_slug||'space:'+s.slug))].map(key=>{
    const packages=spaces.filter(s=>(s.project_slug||'space:'+s.slug)===key);
    const first=packages[0];
    return {key,packages,title:first.project_title||first.title,description:first.project_description||first.description,slug:first.project_slug,first};
  });
  return <section className="project-library">
    <div className="profile-section-title"><div><h2>{t('پروژه‌ها و مستندات','Projects and documentation')}</h2><small>{t('مجموعه آثار و مستندات منتشرشده این ناشر','Published project documentation by this publisher')}</small></div><span className="document-count"><FolderOpen size={16}/>{number(groups.length)} {t('پروژه / مجموعه','projects / collections')}</span></div>
    {!groups.length?<div className="panel profile-empty"><FolderOpen size={30}/><h3>{t('هنوز پروژه‌ای منتشر نشده است','No published projects yet')}</h3><p>{t('مجموعه‌های مستندات این ناشر در اینجا نمایش داده می‌شوند.','Published documentation collections appear here.')}</p></div>:
    <div className="project-library-grid">{groups.map(g=>{
      const params:Query={tab:'documents',space:g.first.slug,...(g.slug?{project:g.slug}:{})};
      return <article className="panel doc-project-card" key={g.key}>
        <a className="doc-project-art" href={href(base,params)} aria-label={g.title}>
          <div className="doc-project-pattern" aria-hidden="true"/>
          <span className="doc-project-symbol">{g.first.project_kind==='software'?<Code2 size={32}/>:<FolderOpen size={32}/>}</span>
          <span className="doc-project-type" dir="ltr">{g.first.project_kind==='software'?'SOFTWARE':'DOCUMENTATION'}</span>
          <ArrowUpRight size={19} className="doc-project-arrow"/>
        </a>
        <div className="doc-project-body"><h3 dir="auto"><a href={href(base,params)}>{g.title}</a></h3><p dir="auto">{g.description}</p>
          <div className="doc-project-meta"><span><Layers3 size={15}/>{number(g.packages.length)} {t('مجموعه','collections')}</span><span><FileText size={15}/>{number(g.packages.reduce((n,s)=>n+s.page_count,0))} {t('صفحه','pages')}</span></div>
          <div className="doc-package-list">{g.packages.map(s=><a className="doc-package-row" key={s.id} href={href(base,{tab:'documents',...(g.slug?{project:g.slug}:{}),space:s.slug})}><BookOpen size={17}/><span dir="auto">{s.title}</span><small>{number(s.page_count)}</small><ArrowUpRight size={14}/></a>)}</div>
        </div>
      </article>;
    })}</div>}
  </section>;
}
export function ProfileDocuments({data}:{data:Page}){
  const {t,href,number,date,en}=useSite();
  const [filter,setFilter]=useState('');
  const base='profile/'+data.profile!.id;
  const spaces=data.documentSpaces||[],state=data.profileDocuments,current=state?.selected,space=state?.space;
  if(!state||!space||!current)return <ProjectLibrary data={data}/>;
  const packages=spaces.filter(s=>space.project_id!==null?s.project_id===space.project_id:s.id===space.id);
  const params:Query={tab:'documents',...(space.project_slug?{project:space.project_slug}:{}),space:space.slug};
  const link=(slug:string)=>href(base,{...params,doc:slug});
  const sectionParts=current.section.split('/').filter(Boolean);
  const q=filter.trim().toLocaleLowerCase();
  const visible=state.pages.filter(p=>!q||(p.title+' '+p.summary+' '+p.section).toLocaleLowerCase().includes(q));
  const tree=buildTree(visible);
  const index=state.pages.findIndex(p=>p.slug===current.slug);
  const prev=state.pages[index-1],next=state.pages[index+1];
  const Prev=en?ChevronLeft:ChevronRight,Next=en?ChevronRight:ChevronLeft;
  return <section className="profile-document-space project-doc-reader" aria-label={t('فضای مستندات','Documentation space')}>
    <nav className="project-doc-breadcrumb" aria-label={t('مسیر صفحه','Breadcrumb')}>
      <a href={href(base)}>{data.profile!.name}</a><Next size={14}/><a href={href(base,{tab:'documents'})}>{t('پروژه‌ها','Projects')}</a><Next size={14}/><span dir="auto">{space.project_title||space.title}</span>
    </nav>
    <div className="panel project-reader-header">
      <span className="project-reader-icon"><Code2 size={26}/></span>
      <div className="document-space-info"><small dir="auto">{space.project_title||t('مجموعه مستندات','Documentation collection')}</small><h2 dir="auto">{space.title}</h2><p dir="auto">{space.description}</p></div>
      <span className="document-count"><FileText size={15}/>{number(space.page_count)} {t('صفحه','pages')}</span>
      <a href={href(base,{tab:'documents'})} className="button white"><FolderOpen size={16}/>{t('همه پروژه‌ها','All projects')}</a>
    </div>
    <div className="project-reader-grid">
      <aside className="panel project-tree" aria-label={t('درخت مستندات','Documentation tree')}>
        <div className="project-tree-header"><ListTree size={18}/><strong>{t('فهرست مستندات','Documentation tree')}</strong><small>{number(state.pages.length)}</small></div>
        <label className="doc-tree-search"><Search size={16}/><input aria-label={t('جست‌وجوی صفحات مستندات','Find documentation pages')} placeholder={t('پیدا کردن صفحه…','Find a page…')} value={filter} onChange={e=>setFilter(e.target.value)}/></label>
        {packages.length>1&&<div className="doc-package-selector">{packages.map(p=><a key={p.id} href={href(base,{tab:'documents',...(p.project_slug?{project:p.project_slug}:{}),space:p.slug})} aria-current={p.id===space.id?'page':undefined} className={p.id===space.id?'selected':''}><BookOpen size={15}/><span>{p.title}</span></a>)}</div>}
        <div className="doc-tree-root"><BookOpen size={16}/><strong dir="auto">{space.title}</strong></div>
        {visible.length?<Tree node={tree} active={current.slug} link={link} filter={q}/>:<p className="social-muted">{t('صفحه‌ای پیدا نشد.','No pages match.')}</p>}
      </aside>
      <div className="profile-docs-reading">
        <article className="panel profile-doc-page" lang="fa" dir="rtl">
          <div className="document-breadcrumb">{sectionParts.map((part,i)=><span key={i}>{i>0&&<ChevronLeft size={12}/>} {part}</span>)}</div>
          <h1>{current.title}</h1>
          <p className="document-description">{current.summary}</p>
          <div className="document-version"><span><Clock size={14}/>{date(current.published_at)}</span><span className="doc-version-chip">v{current.version}</span><span>{number(index+1)} / {number(state.pages.length)}</span></div>
          {current.headings.length>0&&<details className="doc-page-toc"><summary><ListTree size={16}/>{t('در این صفحه','On this page')}<ChevronDown size={14}/></summary><nav aria-label={t('بخش‌های صفحه','Page sections')}>{current.headings.map(h=><a key={h.id} className={'toc-level-'+h.level} href={'#'+h.id}>{h.title}</a>)}</nav></details>}
          <div className="doc-link-key"><span><Network size={14}/>{t('پیوندهای دانش','Knowledge links')}</span><span className="doc-concept-link">{t('مقاله دانشنامه','Wiki article')}</span><span className="doc-crosslink">{t('مستند یا مسیر مرتبط','Related document or path')}</span><span className="doc-search-link">{t('جست‌وجوی مفهوم','Concept search')}</span></div>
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

import {useState} from 'react';
import {BookOpen, ChevronDown, ExternalLink, LibraryBig, Search} from 'lucide-react';
import {Field, Heading, useSite} from './shared';

type Summary = {slug:string;title:string;field:string;state:string;page_count:number};
type Group = {title:string;pages:[string,string,string,string][]};
type Book = Summary & {outline:Group[];authors:string;reader_slug:string;license_url:string;source_url:string};
export type LibraryData = {
  books?:Summary[];book?:Book;
  published?:{page_slug:string;kind:string;entry_id:number;n:number}[];
  careers?:{entity_slug:string;title:string}[];
};

export function OpenStaxLibrary({data}:{data:LibraryData}) {
  const {t,href,number}=useSite();
  const [search,setSearch]=useState(''),[field,setField]=useState('');
  const book=data.book;
  const state=(v:string)=>({live:t('نسخهٔ جاری','Current'),retired:t('بایگانی','Retired'),deprecated:t('نسخهٔ قدیمی','Older edition'),coming_soon:t('به‌زودی','Forthcoming')}[v]||v);
  if(!book){
    const rows=data.books||[];
    const visible=rows.filter(b=>(!field||b.field===field)&&b.title.toLowerCase().includes(search.trim().toLowerCase()));
    return <section className="os-library">
      <Heading>{t('کتابخانهٔ OpenStax','OpenStax library')}</Heading>
      <div className="os-controls">
        <label><Search size={17}/>{t('عنوان کتاب','Book title')}<input type="search" dir="auto" value={search} onChange={e=>setSearch(e.target.value)}/></label>
        <label>{t('حوزهٔ درسی','Subject')}<select value={field} onChange={e=>setField(e.target.value)}><option value="">{t('همهٔ حوزه‌ها','All subjects')}</option>{[...new Set(rows.map(b=>b.field))].sort().map(f=><option key={f} value={f}><Field id={f}/></option>)}</select></label>
      </div>
      <p className="result-count" aria-live="polite">{number(visible.length)} {t('کتاب','books')}</p>
      <div className="os-grid">{visible.map(b=><a href={href('openstax/'+b.slug)} key={b.slug} className="os-book"><small><BookOpen size={16}/><Field id={b.field}/></small><strong dir="auto">{b.title}</strong><span>{state(b.state)}{b.page_count>0 && ' · '+number(b.page_count)+' '+t('بخش','sections')}</span></a>)}</div>
      {!visible.length&&<p>{t('کتابی با این مشخصات پیدا نشد.','No books match these filters.')}</p>}
    </section>;
  }
  const articles=new Map(data.published?.filter(x=>x.kind==='article').map(x=>[x.page_slug,x.entry_id]));
  const questions=new Map(data.published?.filter(x=>x.kind==='question').map(x=>[x.page_slug,x.n]));
  return <section className="os-library">
    <a className="text-link" href={href('openstax')}><LibraryBig size={17}/>{t('همهٔ کتاب‌ها','All books')}</a>
    <Heading><bdi>{book.title}</bdi></Heading>
    <div className="os-metadata"><Field id={book.field}/> · {state(book.state)} · <a href={book.source_url}>OpenStax <ExternalLink size={13}/></a>{book.license_url&&<a href={book.license_url}>{t('مجوز کتاب','Book license')}</a>}</div>
    {book.authors&&<details><summary>{t('نویسندگان','Authors')}</summary><p dir="auto">{book.authors}</p></details>}
    {!!data.careers?.length&&<nav className="chips" aria-label={t('مسیرهای شغلی مرتبط','Related career paths')}>{data.careers.map(c=><a key={c.entity_slug} href={href('career/'+c.entity_slug)}>{c.title}</a>)}</nav>}
    {book.outline.length>0?<><h2>{t('فهرست کتاب','Contents')}</h2>{book.outline.map((g,index)=><details className="os-chapter" key={index}><summary><span dir="auto">{g.title||t('بخش‌های کتاب','Book sections')}</span><ChevronDown size={16}/></summary><ol>{g.pages.map(([slug,title])=><li key={slug}><a dir="auto" href={articles.has(slug)?href('entry/'+articles.get(slug)):'https://openstax.org/books/'+book.reader_slug+'/pages/'+slug}>{title}{!articles.has(slug)&&<ExternalLink aria-label="OpenStax" size={13}/>}</a>{questions.has(slug)&&<a className="text-link" href={href('questions',{book:book.slug,bookPage:slug})}>{number(questions.get(slug)!)} {t('سؤال','questions')}</a>}</li>)}</ol></details>)}</>:book.reader_slug?<a href={href('openstax/'+book.reader_slug)}>{t('نمایش ویرایش در دسترس','View available edition')}</a>:<p>{t('فهرست این نسخه در آرشیو آنلاین OpenStax در دسترس نیست.','This edition has no table of contents in the OpenStax reader.')}</p>}
  </section>;
}

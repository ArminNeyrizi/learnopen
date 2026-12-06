import {PracticeMetrics} from './Assessments';
import {useEffect,useState,type FormEvent} from 'react';
import {BookOpen,MessageSquareText,PenLine,ThumbsUp,CalendarDays,Users,ArrowUpRight,Share2,Settings2,ImagePlus,Camera,UserRound,Check,LayoutGrid,List,Activity,Trophy,ExternalLink,ArrowLeft,ArrowRight} from 'lucide-react';
import {useSite,Field,ContentCard,Role,iconMap,type Page,type Card} from './shared';
import {Connection} from './Social';
import {ProfileDocuments} from './ProfileDocuments';

const themes=[
  {id:'aurora',fa:'شفق',en:'Aurora',color:'#53cdb5'},
  {id:'ocean',fa:'اقیانوس',en:'Ocean',color:'#65a6ff'},
  {id:'sunset',fa:'غروب',en:'Sunset',color:'#f59f64'},
  {id:'violet',fa:'بنفش',en:'Violet',color:'#b39af8'},
  {id:'forest',fa:'جنگل',en:'Forest',color:'#77bd88'},
  {id:'graphite',fa:'گرافیت',en:'Graphite',color:'#a1a1aa'},
];
type Appearance=NonNullable<Page['profileDetails']>['appearance'];
function initials(name:string){
  const words=name.trim().split(/\s+/).filter(Boolean);
  return words.length>1?Array.from(words[0])[0]+Array.from(words[words.length-1])[0]:Array.from(words[0]||'?').slice(0,2).join('');
}
function Avatar({id,name,accent,hasAvatar,preview,large=false}:{id:number;name:string;accent:string;hasAvatar:boolean;preview?:string;large?:boolean}) {
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[id,preview,hasAvatar]);
  return <span className={'member-avatar accent-'+accent+(large?' large':'')} aria-label={name}>
    {(preview||hasAvatar)&&!failed?<img src={preview||'/api/avatar/'+id} alt="" onError={()=>setFailed(true)}/>:<span dir="auto">{initials(name).toUpperCase()}</span>}
  </span>;
}
function CoverArt({accent}:{accent:string}) {
  return <svg className="profile-cover-art" viewBox="0 0 820 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="currentColor">
      {Array.from({length:12},(_,i)=><ellipse key={'orbit'+i} cx={628-i*7} cy={95+i*2} rx={54+i*12} ry={23+i*5} transform={'rotate(-28 '+(628-i*7)+' '+(95+i*2)+')'} opacity={.1+i*.012}/>)}
      {Array.from({length:8},(_,i)=><path key={'line'+i} d={'M0 '+(30+i*18)+' C160 '+(-25+i*18)+' 290 '+(165-i*6)+' 440 '+(70+i*11)+' S690 '+(30+i*13)+' 840 '+(130-i*8)} opacity=".12"/>)}
      <circle cx="615" cy="86" r="46" opacity=".22"/><circle cx="615" cy="86" r="4" fill="currentColor"/><circle cx="254" cy="72" r="3" fill="currentColor"/><circle cx="458" cy="134" r="3" fill="currentColor"/>
    </g>
    <g fontSize="11" fill="currentColor" opacity=".68" fontFamily="monospace"><text x="30" y="24">LEARNOPEN / Learning for everyone</text><text x="30" y="159">KNOWLEDGE • COMMUNITY • GROWTH</text></g>
  </svg>;
}
function ProfileEditor({profile,appearance,onCancel}:{profile:NonNullable<Page['profile']>;appearance:Appearance;onCancel:()=>void}) {
  const {t}=useSite();
  const [name,setName]=useState(profile.name),[bio,setBio]=useState(profile.bio),[headline,setHeadline]=useState(appearance.headline),[accent,setAccent]=useState(appearance.accent),[share,setShare]=useState(Boolean(appearance.show_connections));
  const [file,setFile]=useState<File|null>(null),[preview,setPreview]=useState(''),[remove,setRemove]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{if(!file){setPreview('');return;}const url=URL.createObjectURL(file);setPreview(url);return ()=>URL.revokeObjectURL(url);},[file]);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();if(busy)return;setBusy(true);setError('');
    const body=new FormData();
    for(const [k,v] of Object.entries({name,bio,headline,accent,showConnections:share?'1':'0',removeAvatar:remove?'1':'0'}))body.set(k,v);
    if(file)body.set('attachment',file);
    try{
      const response=await fetch('/api/profile',{method:'POST',headers:{'x-unipedia-request':'1'},body});
      const data=await response.json();if(!response.ok)throw Error(data.error||'server');
      location.reload();
    }catch(e){const code=e instanceof Error?e.message:'server';setError(code==='too_large'?t('حجم تصویر حداکثر ۲ مگابایت است.','Maximum image size is 2 MB.'):['file_type','file_invalid'].includes(code)?t('تصویر معتبر PNG، JPEG یا WebP انتخاب کنید.','Choose a valid PNG, JPEG or WebP image.'):t('ذخیره پروفایل ناموفق بود. دوباره تلاش کنید.','Could not save your profile. Please retry.'));}finally{setBusy(false);}
  }
  return <form className="panel profile-editor" onSubmit={submit}>
    <div className="profile-section-title"><h2><Settings2 size={20}/> {t('شخصی‌سازی پروفایل','Customize profile')}</h2><button type="button" className="button white" onClick={onCancel}>{t('انصراف','Cancel')}</button></div>
    <div className={'profile-mini-preview accent-'+accent}><CoverArt accent={accent}/><Avatar large id={profile.id} name={name} accent={accent} preview={preview} hasAvatar={!remove&&Boolean(appearance.has_avatar)}/></div>
    <div className="avatar-edit-row"><label className="button white avatar-upload"><Camera size={17}/>{t('انتخاب عکس پروفایل','Choose profile photo')}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>2*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type)){setError(t('تصویر PNG، JPEG یا WebP تا ۲ مگابایت.','PNG, JPEG or WebP up to 2 MB.'));return;}setFile(f);setRemove(false);setError('');}}/></label>
      {(file||appearance.has_avatar)&&<button type="button" className="button white" onClick={()=>{setFile(null);setRemove(true);}}>{t('حذف عکس','Remove photo')}</button>}
      <small>{t('عکس عمومی است؛ PNG، JPEG یا WebP تا ۲ مگابایت.','Your photo is public; PNG, JPEG or WebP up to 2 MB.')}</small></div>
    <div className="profile-edit-grid"><label>{t('نام نمایشی','Display name')}<input value={name} onChange={e=>setName(e.target.value)} required maxLength={60} dir="auto"/></label>
      <label>{t('عنوان کوتاه / زمینه فعالیت','Headline / focus')}<input value={headline} onChange={e=>setHeadline(e.target.value)} maxLength={100} dir="auto" placeholder={t('مثلاً دانشجوی مهندسی برق','e.g. Electrical engineering student')}/></label></div>
    <label>{t('درباره من','About me')}<textarea value={bio} onChange={e=>setBio(e.target.value)} maxLength={600} dir="auto" rows={4}/></label>
    <fieldset className="cover-options"><legend>{t('رنگ کاور و آواتار','Cover and avatar color')}</legend>{themes.map(p=><button type="button" aria-pressed={accent===p.id} key={p.id} className={'cover-choice accent-'+p.id+(accent===p.id?' selected':'')} onClick={()=>setAccent(p.id)}><i style={{background:p.color}}/>{t(p.fa,p.en)}{accent===p.id&&<Check size={15}/>}</button>)}</fieldset>
    <label className="checkbox"><input type="checkbox" checked={share} onChange={e=>setShare(e.target.checked)}/>{t('تعداد دوستانم در پروفایل عمومی نمایش داده شود (نه نام آن‌ها)','Show my friend count publicly (not their names)')}</label>
    {error&&<p role="alert" className="social-error">{error}</p>}
    <div className="social-actions"><button className="button primary" disabled={busy}>{busy?t('در حال ذخیره','Saving'):t('ذخیره تغییرات','Save changes')}</button><button type="button" className="button white" onClick={onCancel}>{t('انصراف','Cancel')}</button></div>
  </form>;
}
export function ProfileView({data}:{data:Page}) {
  const {t,href,number,date,user,en}=useSite();const profile=data.profile!,details=data.profileDetails!,social=data.profileSocial!;
  const appearance=details.appearance,counts=details.counts,own=user?.id===profile.id;
  const tab=data.profileTab||'overview',items=(data.items||[]) as Card[],page=data.page||1,total=data.total||0;
  const [editing,setEditing]=useState(false),[copy,setCopy]=useState(''),[layout,setLayout]=useState<'list'|'grid'>('list');
  async function share(){try{const url=location.origin+href('profile/'+profile.id);if(navigator.share){await navigator.share({title:profile.name+' | learnopen',url});}else if(navigator.clipboard){await navigator.clipboard.writeText(url);setCopy(t('پیوند کپی شد','Link copied'));}else setCopy(url);}catch{setCopy(t('پیوند را از نوار نشانی کپی کنید.','Copy the link from your address bar.'));}}
  const docCount=(data.documentSpaces||[]).reduce((n,s)=>n+s.page_count,0);
  const projectCount=new Set((data.documentSpaces||[]).map(s=>s.project_slug||'space:'+s.slug)).size;
  const stats=[{n:projectCount,l:t('پروژه','Projects'),tab:'documents'},{n:counts.articles,l:t('مقاله','Articles'),tab:'articles'},{n:counts.questions,l:t('سؤال','Questions'),tab:'questions'},{n:counts.edits,l:t('ویرایش','Edits'),tab:'edits'},{n:counts.likes,l:t('پسند دریافتی','Likes received'),tab:null}];
  const tabs=[['overview',t('فعالیت‌ها','Overview')],['articles',t('مقاله‌ها','Articles')],['questions',t('سؤال‌ها','Questions')],['edits',t('ویرایش‌ها','Edits')],['documents',t('پروژه‌ها و مستندات','Projects & docs')],['about',t('درباره','About')]];
  const base='profile/'+profile.id;
  const joined=profile.created_at?date(profile.created_at):'';
  const showStats=stats.filter(s=>s.tab!==null||counts.likes>0);
  if(tab==='documents'&&data.profileDocuments?.selected)return <div className="member-profile doc-reader-profile"><ProfileDocuments data={data}/></div>;
  return <div className="member-profile">
    <section className={'member-hero panel accent-'+appearance.accent}>
      <div className="member-cover"><CoverArt accent={appearance.accent}/><span className="member-cover-label" dir="ltr">LEARNOPEN / COMMUNITY</span></div>
      <div className="member-identity">
        <div className="member-avatar-row"><Avatar large id={profile.id} name={profile.name} accent={appearance.accent} hasAvatar={Boolean(appearance.has_avatar)}/>
          <div className="member-header-actions">{own?<button type="button" className="button primary" onClick={()=>setEditing(v=>!v)}><Settings2 size={16}/>{t('ویرایش پروفایل','Edit profile')}</button>:social.isMember&&<Connection id={profile.id} initial={social.state}/>}
            <button type="button" className="button white" aria-label={t('اشتراک‌گذاری پروفایل','Share profile')} onClick={()=>void share()}><Share2 size={16}/></button>
          </div>
        </div>
        <div className="member-name"><h1 dir="auto">{profile.name}</h1><span className="member-role">{social.isMember?<Role role={profile.role}/>:docCount?t('ناشر مستندات پروژه','Project documentation publisher'):t('مؤلف محتوای اولیه','Seed content author')}</span></div>
        {appearance.headline&&<p className="member-headline" dir="auto">{appearance.headline}</p>}
        {profile.bio&&<p className="member-bio" dir="auto">{profile.bio}</p>}
        {!profile.bio&&own&&<button type="button" className="bio-prompt" onClick={()=>setEditing(true)}><PenLine size={14}/>{t('معرفی کوتاهی از خودت اضافه کن','Add a short bio')}</button>}
        <div className="member-meta">{joined&&<span><CalendarDays size={15}/>{t('عضو از','Joined')} {joined}</span>}{details.friendsCount!==null&&<span><Users size={16}/>{number(details.friendsCount)} {t('دوست','friends')}</span>}{social.isMember&&<span><span className="member-dot"/>{t('عضو لرن‌اوپن','learnopen member')}</span>}</div>
        {copy&&<small role="status" className="profile-share-status">{copy}</small>}
        <div className="member-stats">{showStats.map(s=>s.tab?<a key={s.l} href={href(base,{tab:s.tab})}><strong>{number(s.n)}</strong><small>{s.l}</small></a>:<div key={s.l}><strong>{number(s.n)}</strong><small>{s.l}</small></div>)}</div>
      </div>
      <nav className="profile-tabs" aria-label={t('بخش‌های پروفایل','Profile sections')}>{tabs.map(([key,label])=><a key={key} aria-current={tab===key?'page':undefined} className={tab===key?'selected':''} href={href(base,{tab:key})}>{label}{key==='articles'&&<small>{number(counts.articles)}</small>}{key==='questions'&&<small>{number(counts.questions)}</small>}{key==='documents'&&<small>{number(projectCount)}</small>}</a>)}</nav>
    </section>
    {editing&&own&&<ProfileEditor profile={profile} appearance={appearance} onCancel={()=>setEditing(false)}/>}
    {tab==='documents'?<ProfileDocuments data={data}/>:<div className="member-profile-grid">
      <section className="member-feed" aria-label={t('آثار منتشرشده','Published contributions')}>
        {tab==='about'?<section className="panel profile-about"><h2>{t('درباره','About')}</h2>{appearance.headline&&<strong dir="auto">{appearance.headline}</strong>}<p dir="auto">{profile.bio||t('هنوز معرفی ثبت نشده است.','No bio has been added yet.')}</p><small>{joined}</small></section>:<>
        <div className="profile-section-title"><div><h2>{tab==='overview'?t('آخرین مشارکت‌ها','Recent contributions'):tabs.find(x=>x[0]===tab)?.[1]}</h2><small>{number(total)} {t('اثر منتشرشده','published items')}</small></div><div className="profile-layout-switch"><button type="button" aria-label={t('نمای فهرست','List view')} aria-pressed={layout==='list'} onClick={()=>setLayout('list')}><List size={17}/></button><button type="button" aria-label={t('نمای شبکه‌ای','Grid view')} aria-pressed={layout==='grid'} onClick={()=>setLayout('grid')}><LayoutGrid size={17}/></button></div></div>
        {!items.length?<div className="panel profile-empty"><BookOpen size={29}/><h3>{t('هنوز اثری منتشر نشده','No published contributions yet')}</h3><p>{t('مقاله‌ها، سؤال‌ها و ویرایش‌های تأییدشده اینجا نمایش داده می‌شوند.','Approved articles, questions and edits appear here.')}</p>{own&&<a className="button primary" href={href('new',{kind:'question'})}><PenLine size={16}/>{t('طرح اولین سؤال','Create your first question')}</a>}</div>:<div className={layout==='grid'?'profile-card-grid':'profile-feed-list'}>{items.map(item=>{
          const Icon=iconMap[item.field]||BookOpen;
          if(layout==='grid'&&item.kind==='article')return <ContentCard key={item.id} card={item}/>;
          return <article className="panel profile-feed-item" key={item.id}>
            <div className="profile-feed-meta"><Avatar id={profile.id} name={profile.name} accent={appearance.accent} hasAvatar={Boolean(appearance.has_avatar)}/><div><strong dir="auto">{profile.name}</strong><small>{item.creator_id===profile.id?(item.kind==='article'?t('مقاله منتشر کرده','Published an article'):t('سؤال طراحی کرده','Authored a question')):t('ویرایش تأییدشده','Approved edit')} · {date(item.reviewed_at||item.created_at)}</small></div><a className="profile-feed-open" href={href('entry/'+item.id)} aria-label={t('باز کردن مطلب','Open contribution')}><ArrowUpRight size={18}/></a></div>
            <a className="profile-feed-content" href={href('entry/'+item.id)}><span className={'field-icon '+item.field}><Icon size={21}/></span><div><div className="profile-feed-kicker"><Field id={item.field}/> · <bdi>{item.course}</bdi></div><h3 dir="auto">{item.title}</h3><p dir="auto">{item.summary}</p></div></a>
            <div className="profile-feed-footer"><span>{item.kind==='article'?<BookOpen size={14}/>:<MessageSquareText size={14}/>} {item.kind==='article'?t('مقاله','Article'):t('سؤال','Question')}</span>{item.demo===1&&<span>{t('محتوای نمونه','Sample content')}</span>}<a href={href('entry/'+item.id)}>{t('مطالعه','Read')} <ArrowUpRight size={13}/></a></div>
          </article>;
        })}</div>}
        {total>12&&<nav className="profile-pagination">{page>1&&<a className="button white" href={href(base,{tab,page:String(page-1)})}>{t('قبلی','Previous')}</a>}<span>{number(page)} / {number(Math.ceil(total/12))}</span>{page*12<total&&<a className="button white" href={href(base,{tab,page:String(page+1)})}>{t('بعدی','Next')}</a>}</nav>}
        </>}
      </section>
      <aside className="member-side">
        <section className="panel member-about"><h2><UserRound size={18}/>{t('درباره','About')}</h2><p dir="auto">{profile.bio||t('هنوز معرفی اضافه نشده است.','No bio yet.')}</p>{appearance.headline&&<small dir="auto">{appearance.headline}</small>}{own&&<button type="button" className="button white" onClick={()=>setEditing(true)}>{t('ویرایش معرفی','Edit intro')}</button>}</section>
        <section className="panel member-fields"><h2><BookOpen size={18}/>{t('حوزه‌های مشارکت','Contribution topics')}</h2>{details.fields.length?details.fields.map(f=>{const Icon=iconMap[f.field]||BookOpen;return <a key={f.field} href={href('search',{field:f.field})}><span className={'field-icon '+f.field}><Icon size={16}/></span><span><Field id={f.field}/></span><strong>{number(f.n)}</strong></a>}):<p className="social-muted">{t('با انتشار محتوا تکمیل می‌شود.','Appears after contributing.')}</p>}</section>
        {own&&data.questionStats&&<section className="panel workspace-stack"><h2>{t('حل مسئله و تمرین من','My practice activity')}</h2><PracticeMetrics stats={data.questionStats}/><small>{t('این آمار خصوصی است. سؤال درست حل‌شده یعنی حداقل یک پاسخ درست ثبت شده است.','Private statistics. Solved means at least one recorded correct answer.')}</small><a className="button white" href={href('assessments')}>{t('آزمون‌ها و کارنامه‌ها','Tests and reports')}</a></section>}
        {social.score&&<section className="panel member-xp"><h2><Trophy size={18}/>{t('امتیازهای فعالیت','Activity XP')}</h2><div><span>Learning XP</span><strong>{number(social.score.learningXP)}</strong></div><div><span>Contribution XP</span><strong>{number(social.score.contributionXP)}</strong></div><small>{t('امتیازها معیار رسمی تسلط نیستند.','Points are not a formal mastery measure.')}</small></section>}
        {own&&<section className="panel member-friends"><h2><Users size={18}/>{t('دوستان من','My friends')} <small>{number(details.friendsCount||0)}</small></h2>{details.friends.length?<div className="friend-avatar-grid">{details.friends.map(f=><a href={href('profile/'+f.id)} key={f.id}><Avatar id={f.id} name={f.name} accent={f.accent} hasAvatar={Boolean(f.has_avatar)}/><small dir="auto">{f.name}</small></a>)}</div>:<p className="social-muted">{t('هنوز دوستی ثبت نشده است.','No friends yet.')}</p>}<a className="button white" href={href('community')}>{t('مدیریت دوستان','Manage friends')}</a></section>}
        {own&&<a className="panel member-dashboard-link" href={href('dashboard')}><Activity size={21}/><span><strong>{t('داشبورد یادگیری','Learning dashboard')}</strong><small>{t('پیشرفت و پیشنهادهای شخصی','Progress and recommendations')}</small></span><ArrowUpRight size={17}/></a>}
        {own&&<a className="button white" href={href('me')}>{t('مدیریت مشارکت‌ها و حساب','Manage contributions and account')}</a>}
      </aside>
    </div>}
  </div>;
}

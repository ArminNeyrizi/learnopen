import {PracticeMetrics} from './Assessments';
import {QuestionOptions} from './QuestionContent';
import { useState,useEffect } from 'react';
import { ThumbsUp, ThumbsDown, Flag, CheckCircle2, BookOpen, Trophy, Users, GraduationCap, BriefcaseBusiness, Target, ArrowUpRight, UserPlus, UserCheck, Shield, Sparkles, ChartNoAxesCombined, CircleHelp,Search,MoreHorizontal,Clock,UserRoundPlus,UserRoundCheck,UserRoundSearch,ArrowLeft,Inbox,Check,X } from 'lucide-react';
import { learningPaths } from '../server/learning-paths.mjs';
import { useSite, Heading, Empty, type Page, type Revision } from './shared';
import type { Board, EntryActivity, RankedMember, ProfileSocial, NetworkMember } from './social-types';

function useAction() {
  const {t}=useSite();
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  async function send(action:string,body:Record<string,unknown>,done:(r:any)=>void) {
    if(busy)return;
    setBusy(true);setError('');
    try{
      const response=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json','x-unipedia-request':'1'},body:JSON.stringify(body)});
      const result=await response.json();
      if(!response.ok)throw Error(result.error||'server');
      done(result);
    }catch(e){
      const code=e instanceof Error?e.message:'server';
      setError(code==='conflict'?t('وضعیت یا نسخه تغییر کرده است. صفحه را تازه‌سازی کنید.','The version or status changed. Refresh the page.'):
        code==='rate_limit'?t('تعداد درخواست‌ها زیاد است. بعداً دوباره تلاش کنید.','Too many requests. Try again later.'):
        code==='signin'?t('ابتدا وارد حساب شوید.','Sign in first.'):
        code==='forbidden'||code==='self_review'?t('این اقدام مجاز نیست.','This action is not permitted.'):t('ثبت درخواست ناموفق بود. دوباره تلاش کنید.','Could not save your request. Try again.'));
    }finally{setBusy(false);}
  }
  return {busy,error,send};
}
const reasons=[['scientific','خطای علمی','Scientific error'],['copyright','نقض حقوق مؤلف','Copyright'],['inappropriate','محتوای نامناسب','Inappropriate content'],['spam','هرزنامه','Spam'],['duplicate','مطلب تکراری','Duplicate'],['other','سایر','Other']];

export function FeedbackPanel({item,activity}:{item:Revision;activity:EntryActivity}) {
  const {t,number,user,href}=useSite();
  const [feedback,setFeedback]=useState(activity.feedback),[read,setRead]=useState(activity.read);
  const [report,setReport]=useState(false),[reason,setReason]=useState('scientific'),[note,setNote]=useState('');
  const action=useAction();
  const own=user?.id===item.creator_id||user?.id===item.author_id;
  const vote=(value:number)=>action.send('reaction/'+item.entry_id,{revisionId:item.id,value:feedback.mine===value?0:value},setFeedback);
  return <section className="panel feedback-panel">
    <div><h2>{t('آیا این مطلب مفید بود؟','Was this content helpful?')}</h2><small>{t('بازخورد شما به بهبود این نسخه کمک می‌کند.','Your feedback helps improve this revision.')}</small></div>
    <div className="social-actions">
      <button type="button" className={'button white reaction '+(feedback.mine===1?'positive':'')} aria-pressed={feedback.mine===1} disabled={!user||own||action.busy} onClick={()=>vote(1)}><ThumbsUp size={17}/>{t('مفید','Like')} · {number(feedback.likes)}</button>
      <button type="button" className={'button white reaction '+(feedback.mine===-1?'negative':'')} aria-pressed={feedback.mine===-1} disabled={!user||own||action.busy} onClick={()=>vote(-1)}><ThumbsDown size={17}/>{t('نامفید','Dislike')} · {number(feedback.dislikes)}</button>
      <button type="button" className="button white" disabled={!user||feedback.reported||action.busy} onClick={()=>setReport(!report)}><Flag size={16}/>{feedback.reported?t('گزارش ثبت شد','Reported'):t('گزارش','Report')}</button>
      {item.kind==='article'&&<button type="button" className={'button white '+(read?'positive':'')} aria-pressed={read} disabled={!user||action.busy} onClick={()=>action.send('read/'+item.entry_id,{completed:!read},r=>setRead(r.read))}><CheckCircle2 size={17}/>{read?t('مطالعه شده','Read'):t('مطالعه کردم','Mark as read')}</button>}
    </div>
    {!user&&<small><a href={href('signin')}>{t('برای ثبت بازخورد وارد حساب شوید.','Sign in to record feedback.')}</a></small>}
    {user&&own&&<small>{t('برای محتوای خودتان امکان رأی دادن وجود ندارد.','You cannot vote on your own content.')}</small>}
    {report&&!feedback.reported&&<form className="social-form" onSubmit={e=>{e.preventDefault();void action.send('report-content/'+item.entry_id,{revisionId:item.id,reason,note},()=>{setFeedback(f=>({...f,reported:true}));setReport(false);});}}>
      <label>{t('دلیل گزارش','Reason')}<select value={reason} onChange={e=>setReason(e.target.value)}>{reasons.map(([id,fa,en])=><option key={id} value={id}>{t(fa,en)}</option>)}</select></label>
      <label>{t('توضیح برای تیم بازبینی (اختیاری)','Note for reviewers (optional)')}<textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={500} rows={3}/></label>
      <small>{t('گزارش عمومی نیست. اطلاعات خصوصی دیگران را وارد نکنید.','Reports are not public. Do not include private information.')}</small>
      <button className="button primary" disabled={action.busy}>{t('ارسال گزارش','Submit report')}</button>
    </form>}
    <a className="text-link" href={href('new',{kind:'question',field:item.field,course:item.course,topic:item.topic})}>{t('طرح سؤال برای همین مبحث','Contribute a question for this topic')}</a>
    {action.error&&<p role="alert" className="social-error">{action.error}</p>}
  </section>;
}
export function ScoredPractice({item,activity}:{item:Revision;activity?:EntryActivity}) {
  const {t,user,number,href}=useSite();const [pick,setPick]=useState(0),[result,setResult]=useState<{correct:boolean;first:boolean;points:number}|null>(null);
  const action=useAction();
  let quiz;try{quiz=JSON.parse(item.quiz||'');}catch{return null;}
  if(!Array.isArray(quiz?.choices)||quiz.choices.length<2||quiz.choices.length>4)return null;
  return <section className="practice-card question-practice" aria-label={t('تمرین تعاملی','Interactive practice')}>
    <QuestionOptions choices={quiz.choices} rendered={item.choicesHtml} language={item.language} selected={pick} correct={result?quiz.correct:undefined} disabled={action.busy} onSelect={n=>{setPick(n);setResult(null);}} title={t('تمرین تعاملی · یک گزینه را انتخاب کنید','Interactive practice · select one answer')}/>
    <button type="button" className="button primary" disabled={!pick||action.busy} onClick={()=>{if(user&&activity)void action.send('attempt/'+item.entry_id,{revisionId:item.id,choice:pick},setResult);else setResult({correct:pick===quiz.correct,first:false,points:0});}}>{t('بررسی پاسخ','Check answer')}</button>
    <p aria-live="polite">{result?(result.correct?t('پاسخ درست است.','Correct.'):t('پاسخ درست نیست. راه‌حل را بررسی کنید.','Incorrect. Check the worked solution.')):''}{result?.points? ' · +'+number(result.points)+' XP':''}</p>
    {activity?.attempt&&<small>{t('تلاش اول قبلاً ثبت شده است. تکرار برای تمرین آزاد است اما امتیاز ندارد.','Your first attempt is recorded. Repeat practice is free but earns no extra XP.')}</small>}
    {user&&activity&&<a className="text-link" href={href('review-questions')}>{t('دفترچه اشتباهات و مرور','Error notebook and review')}</a>}
    <small>{t('امتیاز تمرین فقط برای اولین پاسخ ثبت‌شده به سؤال است؛ معیار رسمی تسلط نیست.','Practice XP is awarded only for the first recorded response; it is not a formal mastery measure.')}</small>
    {action.error&&<p role="alert" className="social-error">{action.error}</p>}
  </section>;
}
export function Connection({id,initial,onChange}:{id:number;initial:string;onChange?:(state:string)=>void}) {
  const {t,user,href}=useSite();const [state,setState]=useState(initial);const action=useAction();
  useEffect(()=>setState(initial),[id,initial]);
  if(!user)return <a className="button primary" href={href('signin',{next:'profile/'+id})}>{t('ورود برای ارتباط','Sign in to connect')}</a>;
  if(user.id===id)return null;
  const change=(name:string)=>void action.send('friend/'+id,{action:name},r=>{setState(r.state);onChange?.(r.state);});
  const confirmChange=(name:string,message:string)=>{if(window.confirm(message))change(name);};
  return <div className="connection-actions connection-polished">
    <div className="connection-button-row">
      {state==='none'&&<button type="button" className="button primary" disabled={action.busy} onClick={()=>change('request')}><UserPlus size={16}/>{action.busy?t('در حال ارسال','Sending'):t('ارتباط','Connect')}</button>}
      {state==='incoming'&&<><button type="button" className="button primary" disabled={action.busy} onClick={()=>change('accept')}><Check size={16}/>{t('پذیرش','Accept')}</button><button type="button" className="button white" disabled={action.busy} onClick={()=>change('decline')}>{t('رد','Decline')}</button></>}
      {state==='outgoing'&&<span className="connection-status pending"><Clock size={15}/>{t('درخواست ارسال شد','Request sent')}</span>}
      {state==='accepted'&&<span className="connection-status connected"><UserCheck size={16}/>{t('در ارتباط','Connected')}</span>}
      {state==='blocked'&&<button type="button" className="button white" disabled={action.busy} onClick={()=>change('unblock')}><Shield size={15}/>{t('رفع مسدودی','Unblock')}</button>}
      {state==='unavailable'&&<span className="connection-status">{t('ارتباط در دسترس نیست','Connection unavailable')}</span>}
      {state!=='blocked'&&state!=='unavailable'&&<details className="connection-menu"><summary aria-label={t('گزینه‌های ارتباط','Connection options')} title={t('گزینه‌های ارتباط','Connection options')}><MoreHorizontal size={19}/></summary><div className="connection-menu-pop">
        {state==='outgoing'&&<button type="button" disabled={action.busy} onClick={()=>change('decline')}>{t('لغو درخواست','Cancel request')}</button>}
        {state==='accepted'&&<button type="button" disabled={action.busy} onClick={()=>confirmChange('remove',t('این ارتباط حذف شود؟','Remove this connection?'))}>{t('حذف ارتباط','Remove connection')}</button>}
        <button type="button" disabled={action.busy} onClick={()=>confirmChange('block',t('با مسدود کردن، ارتباط و درخواست‌ها حذف می‌شوند. ادامه می‌دهید؟','Blocking removes this connection and stops future requests. Continue?'))}><Shield size={15}/>{t('مسدود کردن','Block')}</button>
      </div></details>}
    </div>
    <div aria-live="polite">{action.error&&<small role="alert" className="social-error">{action.error}</small>}</div>
  </div>;
}
export function ProfileExtras({id,social}:{id:number;social:ProfileSocial}) {
  const {t,number,user,href}=useSite();
  if(!social.isMember)return null;
  return <section className="panel profile-social">
    {social.score&&<div className="social-actions"><span className="xp-chip"><BookOpen size={16}/>{number(social.score.learningXP)} Learning XP</span><span className="xp-chip"><Trophy size={16}/>{number(social.score.contributionXP)} Contribution XP</span></div>}
    {user?.id===id?<a className="button primary" href={href('dashboard')}>{t('داشبورد من','My dashboard')}</a>:<Connection id={id} initial={social.state}/>}
  </section>;
}
function Leaderboard({board,compact=false}:{board:Board;compact?:boolean}) {
  const {t,number,href}=useSite();
  const [tab,setTab]=useState<'learning'|'contribution'>('contribution');
  const members:RankedMember[]=board[tab];
  return <section className="panel leaderboard">
    <div className="section-head"><h2><Trophy size={21}/>{t('جدول رتبه‌بندی','Leaderboard')}</h2></div>
    <div className="social-tabs"><button type="button" className={'button '+(tab==='contribution'?'primary':'white')} onClick={()=>setTab('contribution')}>{t('مشارکت','Contribution')}</button><button type="button" className={'button '+(tab==='learning'?'primary':'white')} onClick={()=>setTab('learning')}>{t('تمرین','Practice')}</button></div>
    {!members.length?<p className="social-muted">{t('هنوز کاربر دارای امتیاز و رضایت انتشار رتبه وجود ندارد.','No opted-in members with points yet.')}</p>:<div className="rank-list">{members.slice(0,compact?5:50).map(m=><a key={m.id} href={href('profile/'+m.id)}><span className={'rank-number rank-'+m.rank}>{number(m.rank)}</span><strong dir="auto">{m.name}</strong><span>{number(m.points)} XP</span></a>)}</div>}
    <small>{t('رتبه فقط برای اعضای داوطلب و امتیازهای واقعی است؛ حساب‌های نمونه حذف می‌شوند.','Ranks include opted-in members with actual points; sample accounts are excluded.')}</small>
  </section>;
}
function PreferencesForm({initial}:{initial:{goal:string;personalize:number;share_rank:number}}) {
  const {t}=useSite();const action=useAction();
  const [goal,setGoal]=useState(initial.goal),[personalize,setPersonalize]=useState(Boolean(initial.personalize)),[shareRank,setShareRank]=useState(Boolean(initial.share_rank));
  return <form className="panel social-form" onSubmit={e=>{e.preventDefault();void action.send('preferences',{goal,personalize,shareRank},()=>location.reload());}}>
    <h2><Target size={20}/> {t('هدف یادگیری و حریم خصوصی','Learning goal and privacy')}</h2>
    <label>{t('مسیر هدف','Target path')}<select value={goal} onChange={e=>setGoal(e.target.value)}><option value="">{t('هنوز انتخاب نشده','Not selected')}</option>{learningPaths.map(p=><option key={p.slug} value={p.slug}>{t(p.title,p.en)}</option>)}</select></label>
    <label className="checkbox"><input type="checkbox" checked={personalize} onChange={e=>setPersonalize(e.target.checked)}/>{t('استفاده از فعالیت‌های ثبت‌شده من برای پیشنهادهای شخصی و جمعی','Use my recorded activities for personal and collaborative recommendations')}</label>
    <label className="checkbox"><input type="checkbox" checked={shareRank} onChange={e=>setShareRank(e.target.checked)}/>{t('نمایش نام و امتیاز من در رتبه‌بندی عمومی','Show my name and points on public leaderboards')}</label>
    <small>{t('هر دو گزینه به‌طور پیش‌فرض غیرفعال‌اند. هدف یادگیری، نمودارها و جزئیات تمرین خصوصی باقی می‌مانند.','Both options are off by default. Your learning goal, activity charts and practice details remain private.')}</small>
    <button className="button primary" disabled={action.busy}>{t('ذخیره تنظیمات','Save preferences')}</button>
    {action.error&&<p role="alert" className="social-error">{action.error}</p>}
  </form>;
}
export function DashboardView({data}:{data:Page}) {
  const {t,href,number,user,en}=useSite();const d=data.dashboard!;
  const max=Math.max(1,...d.series.flatMap(s=>[s.reads,s.attempts]));
  const accuracy=d.score.attempts?Math.round(d.score.correct/d.score.attempts*100):null;
  const metrics=[{label:t('امتیاز تمرین','Learning XP'),value:d.score.learningXP,icon:BookOpen,c:'blue'},{label:t('امتیاز مشارکت','Contribution XP'),value:d.score.contributionXP,icon:Trophy,c:'gold'},{label:t('سؤال منتشرشده','Published questions'),value:d.score.questions,icon:CircleHelp,c:'green'},{label:t('دوستان','Friends'),value:d.friends,icon:Users,c:'purple'}];
  return <div className="social-page">
    <Heading description={t('پیشرفت، مشارکت‌ها و پیشنهادهای یادگیری شما.','Your progress, contributions and learning suggestions.')}>{t('داشبورد یادگیری','Learning dashboard')}</Heading>
    <section className="panel dashboard-welcome"><div><small>{t('نمای کلی شخصی','Personal overview')}</small><h2 dir="auto">{user?.name}</h2><a href={href('profile/'+user?.id)}>{t('مشاهده پروفایل','View profile')} <ArrowUpRight size={14}/></a></div><div className="social-actions"><a className="button primary" href={href('new',{kind:'question'})}>{t('طرح سؤال','Create question')}</a><a className="button white" href={href('paths',{tab:'plan'})}>{t('برنامه یادگیری من','My learning plan')}</a><a className="button white" href={href('classrooms')}>{t('کلاس‌ها','Classrooms')}</a><a className="button white" href={href('adaptive')}>{t('یادگیری تطبیقی','Adaptive learning')}</a></div></section>
    {data.questionStats&&<section className="workspace-stack"><div className="section-head"><h2>{t('پیشرفت حل مسئله','Problem-solving progress')}</h2><a href={href('assessments')}>{t('آزمون‌های من','My tests')}<ArrowUpRight size={14}/></a></div><PracticeMetrics stats={data.questionStats}/></section>}
    <div className="dashboard-metrics">{metrics.map(m=><div className="panel metric-card" key={m.label}><div className={'metric-icon '+m.c}><m.icon size={20}/></div><small>{m.label}</small><strong>{number(m.value)}</strong></div>)}</div>
    <div className="dashboard-grid"><section className="panel activity-chart"><h2><ChartNoAxesCombined size={21}/> {t('فعالیت هفت روز اخیر','Last 7 days')}</h2>
      <div className="activity-legend"><span><i className="read-dot"/>{t('مطالعه ثبت‌شده','Read marks')}</span><span><i className="attempt-dot"/>{t('تمرین ثبت‌شده','Practice attempts')}</span></div>
      <div className="activity-bars">{d.series.map(day=><div key={day.day} className="activity-day" title={day.day+' — '+day.reads+' reads, '+day.attempts+' attempts'}><div className="bar-pair"><div className="read-bar" style={{height:(day.reads/max*100)+'%'}}/><div className="attempt-bar" style={{height:(day.attempts/max*100)+'%'}}/></div><small>{day.day.slice(5)}</small><span className="sr">{day.reads}, {day.attempts}</span></div>)}</div>
      <small>{t('روزها بر اساس UTC هستند. فقط فعالیت‌های ثبت‌شده نمایش داده می‌شوند.','Days use UTC. Only explicitly recorded activities are shown.')}</small>
    </section><section className="panel study-stats"><h2>{t('خلاصه عملکرد','Practice summary')}</h2><dl><div><dt>{t('مقالات مطالعه‌شده','Articles marked read')}</dt><dd>{number(d.score.reads)}</dd></div><div><dt>{t('تلاش اول ثبت‌شده','Recorded first attempts')}</dt><dd>{number(d.score.attempts)}</dd></div><div><dt>{t('پاسخ صحیح در تلاش اول','Correct first attempts')}</dt><dd>{number(d.score.correct)}</dd></div><div><dt>{t('درصد پاسخ صحیح','First-attempt accuracy')}</dt><dd>{accuracy===null?'—':number(accuracy)+'%'}</dd></div><div><dt>{t('مقاله / ویرایش منتشرشده','Published articles / edits')}</dt><dd>{number(d.score.articles)} / {number(d.score.edits)}</dd></div></dl></section></div>
    <section className="panel"><div className="section-head"><h2><Sparkles size={20}/>{t('پیشنهاد برای ادامه یادگیری','Recommended next')}</h2></div>
      {!d.recommendations.length?<p className="social-muted">{t('یک مسیر هدف انتخاب کنید. با افزایش مشارکت داوطلبانه، پیشنهادهای جمعی نیز ظاهر می‌شوند.','Select a target path. Collaborative recommendations appear as opt-in activity grows.')}</p>:d.recommendations.map(x=><a key={x.id} className="list-link" href={href('entry/'+x.id)}><div><strong dir="auto">{x.title}</strong><small>{x.source==='collaborative'?t('بر اساس الگوی مشترک یادگیری کاربران داوطلب','Based on shared learning patterns of opted-in members'):t('بر اساس مسیر هدف انتخابی شما','From your selected learning path')}</small></div><ArrowUpRight size={16}/></a>)}
      <small>{t('پیشنهاد جمعی تنها با هم‌پوشانی کافی کاربران فعال می‌شود؛ جایگزین پیش‌نیاز علمی نیست.','Collaborative suggestions require sufficient overlap and do not replace scientific prerequisites.')}</small>
    </section>
    <section className="panel"><h2>{t('جایگاه شما','Your rankings')}</h2><div className="social-actions"><span className="xp-chip">{t('مشارکت','Contribution')}: {d.myContribution===null?'—':number(d.myContribution)}</span><span className="xp-chip">{t('تمرین','Practice')}: {d.myLearning===null?'—':number(d.myLearning)}</span><a href={href('leaderboard')}>{t('جدول رتبه‌بندی','Leaderboard')}</a></div><small>{t('رتبه در میان کاربران داوطلب؛ این عدد سنجه تسلط یا توانایی نیست.','Rank among opted-in members, not a measure of mastery or ability.')}</small></section>
    <PreferencesForm initial={d.preferences}/>
  </div>;
}
function ConnectionAvatar({member}:{member:NetworkMember}){
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[member.id,member.has_avatar]);
  return <span className={'connection-avatar accent-'+(member.accent||'aurora')}>
    {member.has_avatar&&!failed?<img src={'/api/avatar/'+member.id} alt="" onError={()=>setFailed(true)}/>:<span dir="auto">{Array.from(member.name||'?').slice(0,2).join('').toUpperCase()}</span>}
  </span>;
}
export function CommunityView({data}:{data:Page}) {
  const {t,href,user,query,number}=useSite();const c=data.community!;
  const [tab,setTab]=useState(query.tab==='friends'?'friends':query.tab==='requests'?'requests':query.tab==='activity'?'activity':query.tab==='blocked'?'blocked':'discover');
  const [search,setSearch]=useState(query.q||'');
  const state=(f:typeof c.friends[number])=>f.status==='accepted'?'accepted':f.sender_id===user?.id?'outgoing':'incoming';
  const [members,setMembers]=useState<(NetworkMember&{state:string})[]>(()=>{
    const rows=[...c.friends.map(m=>({...m,state:state(m)})),...c.blocked.map(m=>({...m,state:'blocked'})),...(c.found||[]).map(m=>({...m,state:m.state||'none'})),...(c.discover||[]).map(m=>({...m,state:m.state||'none'}))];
    return [...new Map(rows.map(m=>[m.id,m])).values()];
  });
  const update=(id:number,next:string)=>setMembers(rows=>rows.map(m=>m.id===id?{...m,state:next}:m));
  const groups={friends:members.filter(m=>m.state==='accepted'),incoming:members.filter(m=>m.state==='incoming'),outgoing:members.filter(m=>m.state==='outgoing'),blocked:members.filter(m=>m.state==='blocked')};
  const sourceIds=new Set([...(c.found||[]),...(c.discover||[])].map(m=>m.id));
  const discovered=members.filter(m=>sourceIds.has(m.id)&&m.state!=='blocked'&&m.state!=='unavailable'&&(query.q||m.state!=='accepted'));
  const [share,setShare]=useState(false);
  const tabs=[{key:'discover',label:t('کشف افراد','Discover'),icon:UserRoundSearch,n:null},{key:'friends',label:t('ارتباطات من','My connections'),icon:Users,n:groups.friends.length},{key:'requests',label:t('درخواست‌ها','Requests'),icon:Inbox,n:groups.incoming.length},{key:'activity',label:t('فعالیت دوستان','Activity'),icon:BookOpen,n:null},{key:'blocked',label:t('مدیریت حریم خصوصی','Privacy'),icon:Shield,n:null}];
  function card(m:NetworkMember&{state:string}){
    return <article className="panel connection-card" key={m.id}>
      <a className="connection-person" href={href('profile/'+m.id)}><ConnectionAvatar member={m}/><div><h3 dir="auto">{m.name}</h3><p dir="auto">{m.headline||t('عضو یونی‌پدیا','Unipedia member')}</p></div><ArrowUpRight size={17}/></a>
      <Connection id={m.id} initial={m.state} onChange={next=>update(m.id,next)}/>
    </article>;
  }
  function empty(icon:React.ReactNode,title:string,desc:string,action?:React.ReactNode){return <div className="panel connection-empty">{icon}<h3>{title}</h3><p>{desc}</p>{action}</div>;}
  const goDiscover=<button type="button" className="button primary" onClick={()=>setTab('discover')}><UserPlus size={16}/>{t('پیدا کردن افراد','Discover people')}</button>;
  return <div className="social-page connection-workspace">
    <Heading description={t('هم‌کلاسی‌ها، استادان و همکاران علمی خود را پیدا کنید.','Find classmates, teachers and academic collaborators.')}>{t('شبکه من','My network')}</Heading>
    <section className="panel network-overview"><div className="network-overview-symbol"><Users size={30}/></div><div className="network-overview-main"><h2>{t('با هم بهتر یاد بگیریم','Learn better together')}</h2><p>{t('ارتباط در یونی‌پدیا با پذیرش دوطرفه شکل می‌گیرد.','Connections require mutual acceptance.')}</p></div><button type="button" className="button white" onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+href('profile/'+user?.id));setShare(true);}catch{setShare(false);}}}>{share?t('لینک کپی شد','Link copied'):t('اشتراک پروفایل','Share profile')}<ArrowUpRight size={15}/></button></section>
    <div className="connection-metrics"><button type="button" onClick={()=>setTab('friends')}><Users size={19}/><strong>{number(groups.friends.length)}</strong><small>{t('ارتباط','Connections')}</small></button><button type="button" onClick={()=>setTab('requests')}><Inbox size={19}/><strong>{number(groups.incoming.length)}</strong><small>{t('درخواست دریافتی','Received requests')}</small></button><button type="button" onClick={()=>setTab('requests')}><Clock size={19}/><strong>{number(groups.outgoing.length)}</strong><small>{t('درخواست ارسالی','Sent requests')}</small></button></div>
    <nav className="workspace-tabs connection-tabs" aria-label={t('بخش‌های شبکه','Network sections')}>{tabs.map(p=><button type="button" key={p.key} className={tab===p.key?'selected':''} aria-current={tab===p.key?'page':undefined} onClick={()=>setTab(p.key)}><p.icon size={16}/>{p.label}{p.n!==null&&p.n>0&&<small>{number(p.n)}</small>}</button>)}</nav>
    {tab==='discover'&&<section className="workspace-stack">
      <form className="connection-search" action={href('community')} method="GET"><input type="hidden" name="tab" value="discover"/><Search size={20}/><input name="q" value={search} onChange={e=>setSearch(e.target.value)} maxLength={60} placeholder={t('جست‌وجوی نام یا عنوان پروفایل…','Search name or profile headline…')} aria-label={t('جست‌وجوی افراد','Search people')}/>{query.q&&<a href={href('community')} title={t('پاک کردن جست‌وجو','Clear search')}><X size={17}/></a>}<button className="button primary">{t('جست‌وجو','Search')}</button></form>
      <div className="section-head"><h2>{query.q?t('نتایج جست‌وجو','Search results'):t('افرادی برای آشنایی','People to discover')}</h2><small>{query.q?t('بر اساس نام و پروفایل عمومی','By name and public profile'):t('اعضای جدید و قابل دسترس','Available members')}</small></div>
      {discovered.length?<div className="connection-grid">{discovered.map(card)}</div>:empty(<UserRoundSearch size={34}/>,query.q?t('عضوی با این عبارت پیدا نشد','No matching members'):t('هنوز فرد دیگری برای آشنایی وجود ندارد','No more people to discover'),query.q?t('نام یا عبارت کوتاه‌تری جست‌وجو کنید.','Try another name or a shorter query.'):t('لینک پروفایل خود را برای هم‌کلاسی‌ها بفرستید یا به یک کلاس یا انجمن بپیوندید.','Share your profile with classmates, or join a classroom or community.'),query.q?<a className="button white" href={href('community')}>{t('نمایش همه','Show everyone')}</a>:<a className="button white" href={href('forums')}>{t('انجمن‌های علمی','Communities')}</a>)}
      <div className="workspace-actions">{c.page>1&&<a className="button white" href={href('community',{q:query.q||'',page:String(c.page-1)})}>{t('قبلی','Previous')}</a>}{c.more&&<a className="button white" href={href('community',{q:query.q||'',page:String(c.page+1)})}>{t('افراد بیشتر','More people')}</a>}</div>
    </section>}
    {tab==='friends'&&<section className="workspace-stack"><div className="section-head"><h2>{t('ارتباطات پذیرفته‌شده','Accepted connections')}</h2></div>{groups.friends.length?<div className="connection-grid">{groups.friends.map(card)}</div>:empty(<Users size={34}/>,t('شبکه شما هنوز خالی است','Your network is empty'),t('از بخش کشف افراد، برای اعضای دیگر درخواست ارتباط ارسال کنید.','Connect with members from Discover.'),goDiscover)}</section>}
    {tab==='requests'&&<section className="workspace-stack"><div className="section-head"><h2>{t('درخواست‌های دریافتی','Received requests')}</h2><small>{number(groups.incoming.length)}</small></div>{groups.incoming.length?<div className="connection-grid">{groups.incoming.map(card)}</div>:empty(<Inbox size={30}/>,t('درخواست جدیدی ندارید','No incoming requests'),t('درخواست‌ها اینجا ظاهر می‌شوند و با پذیرش شما ارتباط ایجاد خواهد شد.','Requests appear here. Accepting one creates a connection.'))}<div className="section-head"><h2>{t('درخواست‌های ارسالی','Sent requests')}</h2><small>{number(groups.outgoing.length)}</small></div>{groups.outgoing.length?<div className="connection-grid">{groups.outgoing.map(card)}</div>:empty(<Clock size={30}/>,t('درخواستی در انتظار نیست','No pending requests'),t('وضعیت درخواست‌های ارسالی را در اینجا دنبال کنید.','Track your sent requests here.'),goDiscover)}</section>}
    {tab==='activity'&&<section className="panel workspace-stack"><h2>{t('مشارکت‌های عمومی ارتباطات شما','Public contributions from your connections')}</h2>{c.activity.filter(a=>groups.friends.some(m=>m.id===a.member_id)).length?c.activity.filter(a=>groups.friends.some(m=>m.id===a.member_id)).map(a=><div className="workspace-record" key={a.id}><a href={href('entry/'+a.id)} dir="auto"><strong>{a.title}</strong></a><small><a href={href('profile/'+a.member_id)}>{a.name}</a> · {a.course}</small></div>):<p className="social-muted">{t('هنوز مشارکت عمومی جدیدی ثبت نشده است.','No public contributions yet.')}</p>}<small>{t('فعالیت‌های خصوصی و نمرات نمایش داده نمی‌شوند.','Private activities and grades are never displayed here.')}</small></section>}
    {tab==='blocked'&&<section className="workspace-stack"><h2>{t('اعضای مسدودشده','Blocked members')}</h2>{groups.blocked.length?<div className="connection-grid">{groups.blocked.map(card)}</div>:empty(<Shield size={34}/>,t('فهرست مسدودی خالی است','No blocked members'),t('می‌توانید از منوی هر پروفایل، ارتباط با آن عضو را محدود کنید.','Use a member’s profile menu to restrict connections.'))}<p className="social-muted">{t('مسدود کردن، ارتباط و درخواست دوستی را متوقف می‌کند؛ محتوای عمومی دانشنامه همچنان عمومی است.','Blocking stops connections and requests; public encyclopedia content remains public.')}</p></section>}
  </div>;
}
export function PathsView({data}:{data:Page}) {
  const {t,href,number}=useSite();const p=data.learningPath;const [pathFilter,setPathFilter]=useState('');
  if(p)return <div className="social-page"><a className="text-link" href={href('paths')}>{t('همه مسیرها','All paths')}</a><section className="panel course-hero"><div className="course-eyebrow">{p.kind==='academic'?<GraduationCap size={19}/>:<BriefcaseBusiness size={19}/>} {p.kind==='academic'?t('مسیر آکادمیک','Academic path'):t('مسیر شغلی','Career path')}</div><h1>{t(p.title,p.en)}</h1><p>{t(p.description,p.enDescription)}</p><a className="button primary" href={href('dashboard')}>{t('انتخاب هدف در داشبورد','Set goal in dashboard')}</a><small>{t('نقشه پیشنهادی اولیه است؛ اعتبارنامه دانشگاهی یا تضمین شغلی نیست.','This is a starter roadmap, not a degree or job guarantee.')}</small></section>
    {data.pathSections?.map(s=><section className="panel course-chapter" key={s.title}><h2>{t(s.title,s.en)}</h2>{s.topics.map(topic=><div className="path-topic" key={topic.title}>{topic.entry?<a href={href('entry/'+topic.entry.id)}><BookOpen size={17}/><bdi>{topic.title}</bdi><ArrowUpRight size={14}/></a>:<><span dir="auto">{topic.title}</span><small>{t('در برنامه توسعه','Planned')}</small></>}</div>)}</section>)}
    {p.slug==='electrical-engineering'&&<a className="button white" href={href('course/circuits-1')}>{t('درس کامل مدار الکتریکی ۱','Electric Circuits I course')}</a>}
  </div>;
  return <div className="social-page"><Heading description={t('یک دانشنامه، مسیرهای متفاوت تحصیل و اشتغال.','One encyclopedia, different academic and professional routes.')}>{t('مسیرهای یادگیری','Learning paths')}</Heading><div className="workspace-actions"><a className="button primary" href={href('skills')}>{t('کتابخانه مهارت‌ها','Skill library')}</a><a className="button white" href={href('projects',{examples:'1'})}>{t('پروژه‌های تمرینی','Practice projects')}</a></div><div className="connection-search"><Search size={19}/><input value={pathFilter} onChange={e=>setPathFilter(e.target.value)} placeholder={t('جست‌وجوی مسیر شغلی یا دانشگاهی…','Find a career or academic path…')} aria-label={t('جست‌وجوی مسیر','Search paths')}/></div>{['academic','career'].map(kind=><section key={kind}><h2 className="path-heading">{kind==='academic'?t('مسیرهای دانشگاهی','Academic paths'):t('مسیرهای شغلی','Career paths')}</h2><div className="path-grid">{data.paths?.filter(p=>p.kind===kind&&(p.title+' '+p.en+' '+p.description).toLowerCase().includes(pathFilter.toLowerCase().trim())).map(p=><a className="panel path-card" key={p.slug} href={href('path/'+p.slug)}><span className={'metric-icon '+(kind==='academic'?'blue':'green')}>{kind==='academic'?<GraduationCap size={23}/>:<BriefcaseBusiness size={23}/>}</span><h3>{t(p.title,p.en)}</h3><p>{t(p.description,p.enDescription)}</p><small>{number(p.sections.reduce((n,s)=>n+s.topics.length,0))} {t('مبحث مسیر','path topics')} · {t('مشاهده مسیر','Open path')} <ArrowUpRight size={14}/></small></a>)}</div></section>)}</div>;
}
function ReportRow({item}:{item:any}) {
  const {t,href}=useSite();const action=useAction();const [note,setNote]=useState(''),[decision,setDecision]=useState('resolved'),[done,setDone]=useState(false);
  return <div className="panel social-form"><a href={href('revision/'+item.revision_id)} dir="auto">{item.title}</a><strong>{reasons.find(x=>x[0]===item.reason)?t(reasons.find(x=>x[0]===item.reason)![1],reasons.find(x=>x[0]===item.reason)![2]):item.reason}</strong>{item.note&&<p dir="auto">{item.note}</p>}
    {done?<p>{t('رسیدگی ثبت شد.','Resolution recorded.')}</p>:item.can_review?<form className="social-form" onSubmit={e=>{e.preventDefault();void action.send('report-review/'+item.id,{decision,note},()=>setDone(true));}}><label>{t('نتیجه رسیدگی','Resolution')}<select value={decision} onChange={e=>setDecision(e.target.value)}><option value="resolved">{t('رسیدگی شد','Resolved')}</option><option value="dismissed">{t('رد گزارش','Dismissed')}</option></select></label><label>{t('یادداشت رسیدگی (الزامی)','Resolution note (required)')}<textarea value={note} onChange={e=>setNote(e.target.value)} required maxLength={500}/></label><button className="button primary" disabled={action.busy}>{t('ثبت نتیجه','Save resolution')}</button></form>:<small>{t('رسیدگی نیازمند بازبین مستقل است.','An independent reviewer must resolve this report.')}</small>}
    {action.error&&<p role="alert" className="social-error">{action.error}</p>}</div>;
}
export function ReportsView({data}:{data:Page}) {const {t}=useSite();return <div className="social-page"><Heading description={t('گزارش‌های نسخه‌های منتشرشده؛ بستن گزارش به‌خودی‌خود محتوا را حذف یا اصلاح نمی‌کند.','Reports on published revisions. Closing a report does not automatically edit or remove content.')}>{t('صف گزارش‌ها','Report queue')}</Heading>{data.items?.length?data.items.map(item=><ReportRow key={item.id} item={item}/>):<Empty/>}</div>;}
export function LeaderboardView({data}:{data:Page}) {const {t,href}=useSite();return <div className="social-page"><Heading description={t('رقابت آموزشی داوطلبانه، با امتیازهای جداگانه تمرین و مشارکت.','Voluntary competition with separate practice and contribution points.')}>{t('رتبه‌بندی یادگیری و مشارکت','Learning and contribution rankings')}</Heading><Leaderboard board={data.leaderboard!}/><section className="panel"><h2>{t('امتیازها چگونه محاسبه می‌شوند؟','How points are calculated')}</h2><div className="point-rules"><span>{t('پاسخ صحیح اول','First correct attempt')} <strong>5 XP</strong></span><span>{t('سؤال تأییدشده','Approved question')} <strong>20 XP</strong></span><span>{t('مقاله تأییدشده','Approved article')} <strong>30 XP</strong></span><span>{t('ویرایش تأییدشده (هر مطلب یک بار)','Approved edit (once per entry)')} <strong>5 XP</strong></span></div><small>{t('لایک، گزارش، تکرار تمرین و محتوای نمونه امتیاز مشارکت ایجاد نمی‌کنند. این امتیازها برای انگیزه‌اند و آزمون رسمی نیستند.','Likes, reports, repeated practice and demo content do not grant contribution XP. Points are motivational, not formal assessments.')}</small><a className="text-link" href={href('dashboard')}>{t('تنظیم نمایش رتبه در داشبورد','Leaderboard privacy in dashboard')}</a></section></div>;}

import {useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,ClipboardCheck,GraduationCap,ListChecks,Route,Target} from 'lucide-react';
import {useSite,Heading,type Page,type Query} from './shared';
import type {QuestionNavigationData,StudyStatus} from './assessment-types';
import {circuitCourse} from '../server/courses.mjs';

const preset={field:circuitCourse.field,course:circuitCourse.course,midterm:'1'};
function StatusReason({state}:{state:StudyStatus}){
 const {t}=useSite();
 return <>{state==='retry'?t('نیازمند حل دوباره','Needs another attempt'):state==='due'?t('موعد مرور رسیده','Review due'):state==='fresh'?t('تمرین جدید','New practice'):state==='written'?t('مسئله تشریحی','Written problem'):t('مرور تمرین حل‌شده','Review solved question')}</>;
}

export function StudyView({data}:{data:Page}){
 const {t,href,number,user,en}=useSite(),d=data.study!;
 const [selection,setSelection]=useState(()=>JSON.stringify([d.filters.field||'',d.filters.course||'']));
 const [field,course]=JSON.parse(selection) as [string,string];
 const priority:Query=d.reviewFirst?{priority:'review'}:{};
 const allTopics={...d.filters};delete allTopics.topic;
 const open=(id:number,scope:Query=d.filters)=>href('entry/'+id,{...scope,...priority,practice:'study'});
 const goal=d.filters.midterm==='1'?t('میان‌ترم مدار الکتریکی ۱','Electric Circuits I midterm'):d.filters.course;
 const done=d.correct+d.due;
 const constrained=Object.keys(d.filters).filter(k=>!['field','course','midterm','topic'].includes(k));
 const setup=<>
  <a className={'study-preset'+(d.filters.midterm==='1'?' active':'')} href={href('study',preset)}><GraduationCap size={24}/><div><strong>{t('میان‌ترم مدار ۱','Circuits I midterm')}</strong><small>{t('فصل‌های ۱ تا ۳ · مبانی تا روش‌های تحلیل','Chapters 1–3 · Foundations to analysis methods')}</small></div><Route size={19}/></a>
  <form action={href('study')} method="GET" className="study-picker">
   <label>{t('انتخاب درس','Choose a course')}<select value={selection} onChange={e=>setSelection(e.target.value)}><option value={JSON.stringify(['',''])}>{t('درس را انتخاب کن','Select a course')}</option>{d.courses.map(c=><option value={JSON.stringify([c.field,c.course])} key={c.field+'|'+c.course}>{c.course} ({number(c.n)})</option>)}</select></label>
   <input type="hidden" name="field" value={field}/><input type="hidden" name="course" value={course}/>
   {!d.selected&&Object.entries(d.filters).filter(([k])=>!['field','course','topic','midterm'].includes(k)).map(([k,v])=><input key={k} type="hidden" name={k} value={v}/>)}
   <button className="button white" disabled={!course} type="submit">{t('نمایش برنامه مطالعه','Show study plan')}</button>
  </form>
  <small className="career-note">{t('محدوده میان‌ترم پیشنهادی بر اساس سرفصل پایلوت است؛ با سرفصل اعلام‌شده استاد تطبیق بده. پیش‌بینی سؤال امتحانی نیست.','The midterm scope follows the pilot syllabus; check it against your instructor’s scope. It is not an exam prediction.')}</small>
 </>;
 return <div className="workspace-stack study-workspace">
  <Heading description={t('هدف را مشخص کن؛ به‌جای جست‌وجوی پراکنده، مسئله‌ها را به ترتیب حل کن.','Choose a goal, then solve problems in a clear sequence instead of searching at random.')}>{t('آمادگی امتحان','Exam preparation')}</Heading>
  {!d.selected?<section className="panel study-setup"><div><small className="study-eyebrow"><Target size={16}/> {t('مرحله ۱ · هدف مطالعه','Step 1 · Study goal')}</small><h2>{t('برای چه درسی آماده می‌شوی؟','Which course are you preparing for?')}</h2></div>{setup}<a className="text-link" href={href('questions')}>{t('یا بانک کامل سؤال را باز کن','Or open the full question bank')}</a></section>:<>
   <section className="panel study-next">
    <div className="study-goal-head"><div><small className="study-eyebrow"><Target size={16}/> {t('هدف مطالعه','Study goal')}</small><h2 dir="auto">{goal}</h2><p className="social-muted"><bdi>{d.filters.topic||t('همه مباحث این محدوده','All topics in this scope')}</bdi> · {number(d.total)} {t('مسئله منتشرشده','published problems')}</p></div><a className="text-link" href="#study-change">{t('تغییر درس','Change course')}</a></div>
    {d.filters.topic&&<a className="text-link" href={href('study',{...allTopics,...priority})}>{t('بازگشت به همه مباحث امتحان','All exam topics')}</a>}
    {!!constrained.length&&<p className="career-note">{t('فیلترهای اضافی بانک سؤال حفظ شده‌اند.','Additional question bank filters are preserved.')} <a href={href('questions',d.filters)}>{t('مشاهده فیلترها','View filters')}</a></p>}
    {user&&<nav className="study-mode" aria-label={t('ترتیب پیشنهاد','Suggestion order')}><a aria-current={!d.reviewFirst?'page':undefined} className={!d.reviewFirst?'active':''} href={href('study',d.filters)}>{t('مطالعه از ابتدا','Syllabus order')}</a><a aria-current={d.reviewFirst?'page':undefined} className={d.reviewFirst?'active':''} href={href('study',{...d.filters,priority:'review'})}>{t('اولویت با مرور و غلط‌ها','Review and mistakes first')}</a></nav>}
    {d.recommended?<div className="study-recommendation"><div><small>{t('قدم بعدی','Next step')} · <StatusReason state={d.recommended.state}/></small><h3 dir="auto">{d.recommended.title}</h3><span dir="auto">{d.recommended.topic}</span></div><a className="button primary" href={open(d.recommended.id)}>{t('شروع حل مسئله','Start solving')}{en?<ArrowRight size={18}/>:<ArrowLeft size={18}/>}</a></div>:<div className="study-empty"><h3>{t('در این محدوده هنوز سؤال منتشرشده‌ای نیست','No published questions in this scope')}</h3><p>{t('درس یا فیلتر دیگری انتخاب کن.','Choose a different course or filter.')}</p><a href={href('questions')} className="button white">{t('بانک سؤال','Question bank')}</a></div>}
    {d.total>0&&<div className="study-actions"><a className="button white" href={open(d.topics[0].startId)}>{t('شروع از ابتدای سرفصل','Start from the beginning')}</a><a className="button white" href={href('questions',d.filters)}>{t('فهرست کامل سؤال‌ها','All matching questions')}</a></div>}
    <small>{user?(d.reviewFirst?t('پیشنهاد از پاسخ‌های ثبت‌شده خودت و موعد مرور می‌آید؛ پس از حل می‌توانی به برنامه برگردی و پیشنهاد تازه بگیری.','Suggestions use your own recorded answers and review dates; return to the plan after solving for a fresh suggestion.'):t('ترتیب سرفصل‌ها ثابت است؛ در هر مبحث از آسان به دشوار پیش برو.','The syllabus sequence is stable; progress from easier to harder within each topic.')):t('بدون ورود می‌توانی تمرین کنی. پیشرفت شخصی ذخیره نمی‌شود.','Practise without signing in. Personal progress is not saved.')}</small>
   </section>
   {d.total>0&&<section className="panel study-progress">
    <div className="section-head"><h2>{t('پوشش تمرین','Practice coverage')}</h2>{user&&<small>{number(done)} / {number(d.interactive)} {t('پاسخ درست اخیر','latest correct answers')}</small>}</div>
    {user&&d.interactive>0&&<progress className="study-progress-bar" max={d.interactive} value={done} aria-label={t('تعداد تست با آخرین پاسخ درست','Questions with latest correct response')}/>}
    <div className="study-stats"><div><strong>{number(d.interactive)}</strong><small>{t('تست قابل بررسی','Scored practice')}</small></div><div><strong>{number(d.written)}</strong><small>{t('مسئله تشریحی','Written problems')}</small></div>{user&&<><div><strong>{number(d.retry)}</strong><small>{t('نیازمند اصلاح','Needs correction')}</small></div><div><strong>{number(d.due)}</strong><small>{t('موعد مرور','Review due')}</small></div><div><strong>{number(d.fresh)}</strong><small>{t('تمرین جدید','New practice')}</small></div></>}</div>
    <small>{t('پوشش پاسخ‌های ثبت‌شده است، نه درصد تسلط. سؤال‌های تشریحی نمره‌دهی خودکار ندارند.','Recorded answer coverage, not a mastery score. Written problems are not automatically graded.')}</small>
   </section>}
   {!!d.topics.length&&<section className="panel study-topics"><div className="section-head"><h2>{t('مسیر مباحث','Topic sequence')}</h2><small>{number(d.topics.length)} {t('مبحث دارای سؤال','topics with questions')}</small></div>
    <p className="career-note">{t('در مدار ۱ ترتیب فصل‌ها حفظ می‌شود. در درس‌های دیگر ترتیب نام مبحث است، نه پیش‌نیاز تأییدشده.','Circuits I follows the chapter sequence. Other courses use topic names, not a verified prerequisite order.')}</p>
    {d.topics.map((v,i)=><div key={v.field+'|'+v.course+'|'+v.topic}>{v.chapter&&(i===0||d.topics[i-1].chapter!==v.chapter)&&<h3 className="study-chapter">{en?v.chapterEn:v.chapter}</h3>}<article className="study-topic"><span className="study-topic-index">{number(i+1)}</span><div className="study-topic-copy"><strong dir="auto">{v.topic}</strong><small>{number(v.total)} {t('سؤال','questions')}{user&&v.retry>0?' · '+number(v.retry)+' '+t('نیازمند اصلاح','to correct'):''}{user&&v.due>0?' · '+number(v.due)+' '+t('موعد مرور','due'):''}</small>{user&&v.total>v.written&&<progress className="study-progress-bar" max={v.total-v.written} value={v.correct+v.due} aria-label={t('پوشش پاسخ درست مبحث','Topic correct answer coverage')}/>}</div><a className="button white" href={open(v.firstId,{...d.filters,field:v.field,course:v.course,topic:v.topic})}>{t('تمرین مبحث','Practise topic')}</a></article></div>)}
   </section>}
   <section className="panel study-finish"><ClipboardCheck size={24}/><div><h2>{t('خودت را بسنج','Check your learning')}</h2><p>{t('پس از تمرین، یک آزمون زمان‌دار بساز و کارنامه و اشتباهاتت را مرور کن.','After practice, build a timed test and review your report and mistakes.')}</p></div><div className="study-actions">{d.interactive>0&&<a className="button primary" href={href('assessments',d.filters)}>{t('آزمون از همین محدوده','Test this scope')}</a>}<a className="button white" href={href('review-questions')}>{t('دفترچه اشتباهات','Error notebook')}</a></div></section>
   <section id="study-change" className="panel study-setup"><h2>{t('تغییر هدف مطالعه','Change study goal')}</h2>{setup}</section>
  </>}
 </div>;
}

export function QuestionNavigation({nav,bottom=false}:{nav:QuestionNavigationData;bottom?:boolean}){
 const {t,href,en,number}=useSite();
 const scope:Query={...nav.filters,practice:nav.mode,...(nav.reviewFirst?{priority:'review'}:{})};
 const back=nav.mode==='bank'?href('questions',{...nav.filters,page:String(Math.ceil(nav.position/18))}):href('study',{...nav.filters,...(nav.reviewFirst?{priority:'review'}:{})});
 const link=(v:{id:number;title:string}|null,next:boolean)=>{
   const Icon=next?(en?ArrowRight:ArrowLeft):(en?ArrowLeft:ArrowRight);
   const name=next?t('سؤال بعدی','Next question'):t('سؤال قبلی','Previous question');
   return v?<a className={'button '+(next?'primary':'white')+' study-nav-button'} href={href('entry/'+v.id,scope)} title={v.title} rel={next?'next':'prev'}>{!next&&<Icon size={17}/>}<span>{name}</span>{next&&<Icon size={17}/>}</a>:<span className="button white study-nav-button study-nav-disabled" aria-disabled="true">{!next&&<Icon size={17}/>}<span>{name}</span>{next&&<Icon size={17}/>}</span>;
 };
 const title=nav.filters.midterm==='1'?t('میان‌ترم مدار ۱','Circuits I midterm'):nav.filters.topic||nav.filters.course||t('نتایج بانک سؤال','Question bank results');
 return <nav className={'question-sequence no-print'+(bottom?' question-sequence-bottom':'')} aria-label={bottom?t('ادامه تمرین','Continue practice'):t('ناوبری سؤال‌ها','Question navigation')} dir={en?'ltr':'rtl'}>
  {!bottom&&<><div className="study-sequence-meta"><a className="text-link" href={back}>{nav.mode==='bank'?t('بازگشت به فهرست','Back to results'):t('برنامه مطالعه','Study plan')}</a><span dir="auto">{title}</span><strong>{number(nav.position)} / {number(nav.total)}</strong></div><progress className="study-progress-bar" value={nav.position} max={nav.total} aria-label={t('جایگاه در مسیر سؤال‌ها','Position in question sequence')}/>{nav.contextLost&&<small>{t('فیلتر قبلی دیگر شامل این سؤال نیست؛ مسیر درس نمایش داده شده است.','The previous filter no longer contains this question; showing its course sequence.')}</small>}</>}
  <div className="study-sequence-buttons">{link(nav.previous,false)}{bottom&&nav.next===null?<a className="button primary" href={back}>{t('بازگشت به برنامه','Back to plan')}</a>:link(nav.next,true)}</div>
  {bottom&&nav.reviewFirst&&<a className="text-link" href={back}>{t('پیشنهاد بعدی بر اساس وضعیت تمرین','Next recommendation based on practice')}</a>}
  {bottom&&nav.reference&&<a className="text-link study-reference" href={href('entry/'+nav.reference.id)}><BookOpen size={16}/>{t('اگر گیر کردی، درسنامه همین مبحث:','Stuck? Read this topic:')} <bdi>{nav.reference.title}</bdi></a>}
  {bottom&&<small>{t('ابتدا خودت حل کن، پاسخ تشریحی را بررسی کن، سپس به سؤال بعد برو.','Try it yourself, check the worked solution, then move to the next question.')}</small>}
 </nav>;
}

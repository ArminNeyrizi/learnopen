import { ReaderTools } from './ReaderTools';
import dynamic from 'next/dynamic';
const AuthoredMap=dynamic(()=>import('./MindMapStudio'),{ssr:false,loading:()=>null});
import {LessonMap} from './LessonMap';
import {SourceInfo} from './Assessments';
import {QuestionPassage} from './QuestionContent';
import {QuestionNavigation} from './Study';
import {
  BookOpen,
  CalendarDays,
  History,
  Paperclip,
  SquarePen,
  UserRound,
  ExternalLink,
} from 'lucide-react';
import { isReviewer } from '../server/catalog.mjs';
import {
  useSite,
  Heading,
  Field,
  Chevron,
  Empty,
  Status,
  Role,
  Pagination,
  type Page,
  type Revision,
  type Card,
} from './shared';
import { ReviewForm, ProfileForm, Signout, RoleForm } from './Forms';
import { VideoLibrary } from './VideoLibrary';
import { FeedbackPanel,ScoredPractice,ProfileExtras } from './Social';
import { parseReferences } from '../lib/video-references.mjs';
import { CircuitEquivalentsLab } from './CircuitEquivalentsLab';
import { circuitCourse } from '../server/courses.mjs';

function Sources({ item }: { item: Revision }) {
  const { t } = useSite();
  const refs=parseReferences(item.refs).filter(x=>!x.isVideo);
  if (!refs.length) return null;
  return <section className="references"><h2>{t('منابع و مطالعهٔ بیشتر','References and further reading')}</h2><ul>
    {refs.map(ref=><li key={ref.url}><a href={ref.url} rel="noopener noreferrer" target="_blank"><bdi>{ref.title}</bdi> <ExternalLink size={13}/></a></li>)}
  </ul></section>;
}
export function Reading({ data }: { data: Page }) {
  const { t, href, date, user, number } = useSite();
  const r = data.item!;
  const revision = data.view === 'revision',
    history = data.view === 'history';
  const sequence=data.view==='entry'&&r.kind==='question'?data.questionNavigation:null;
  const lesson = data.view === 'entry' && r.kind === 'article';
  const actions = r.current_id && (
        <nav className="tabs">
          <a className={!history && !revision ? 'selected' : ''} href={href('entry/' + r.entry_id,sequence?{...sequence.filters,practice:sequence.mode,...(sequence.reviewFirst?{priority:'review'}:{})}:{})}>
            <BookOpen size={16} />
            {t('مطالعه', 'Read')}
          </a>
          <a className={history ? 'selected' : ''} href={href('history/' + r.entry_id)}>
            <History size={16} />
            {t('تاریخچه', 'History')}
          </a>
          <a href={href('edit/' + r.current_id)}>
            <SquarePen size={16} />
            {t('پیشنهاد ویرایش', 'Suggest an edit')}
          </a>
        </nav>
      );
  const pathMap = data.lessonMap&&<LessonMap map={data.lessonMap} title={r.title} topic={r.topic}/>;
  return (
    <>
      <div className="crumb">
        <a href={href('subjects')}>
          <Field id={r.field} />
        </a>
        <Chevron size={13} />
        <a href={r.field===circuitCourse.field&&r.course===circuitCourse.course?href('course/'+circuitCourse.slug):href('search', { field: r.field, course: r.course })}>
          <bdi>{r.course}</bdi>
        </a>
        <Chevron size={13} />
        <bdi>{r.topic}</bdi>
      </div>
      {sequence&&<QuestionNavigation nav={sequence}/>}
      <div className="reading-header">
        <div className="chips">
          <span>
            {r.kind === 'article' ? t('مقاله', 'Article') : t('سؤال با پاسخ', 'Solved question')}
          </span>
          {r.demo === 1 && <span>{t('محتوای نمونه', 'Demo content')}</span>}
          {revision && <Status value={r.status} />}
        </div>
        <h1 dir="auto">{r.title}</h1>
        <p dir="auto">{r.summary}</p>
        {!!data.ontologyTags?.length&&<div className="workspace-skill-tags reading-ontology-tags">{data.ontologyTags.map(x=><a key={x.slug} href={href('tag/'+x.slug)} title={t('طبقه‌بندی دانش','Knowledge classification')}>{t(x.title,x.en)}</a>)}</div>}
        <div className="byline">
          <a href={href('profile/' + (r.creator_id||r.author_id))}>
            <UserRound size={15} />
            {r.kind==='question'?t('طراح سؤال:','Question author:'):t('نویسنده:','Author:')} {r.creator_name||r.author}
          </a>
          {r.base_id&&r.creator_id&&r.creator_id!==r.author_id&&<a href={href('profile/'+r.author_id)}>{t('ویرایش نسخه:','Revision editor:')} {r.author}</a>}
          <span>
            <CalendarDays size={15} />
            {date(r.reviewed_at || r.created_at)}
          </span>
        </div>
      </div>
      {lesson ? <ReaderTools key={r.id} data={data}/> : <>{actions}{pathMap}</>}
      {history ? (
        <section className="panel">
          <h2>{t('نسخه‌های منتشرشده', 'Published revisions')}</h2>
          {data.history!.map((row) => (
            <a className="list-link" key={row.id} href={href('revision/' + row.id)}>
              <div>
                <strong>
                  {t('نسخه', 'Revision')} {number(row.id)} · <bdi>{row.title}</bdi>
                </strong>
                <small>
                  {row.author} · {date(row.reviewed_at)}
                </small>
              </div>
              <Chevron />
            </a>
          ))}
        </section>
      ) : (
        <>
          {revision && (
            <div className="panel revision-info">
              <strong>
                {t('نسخه', 'Revision')} {number(r.id)} · <Status value={r.status} />
              </strong>
              {r.reviewer && (
                <p>
                  {t('بازبین', 'Reviewer')} · {r.reviewer}
                </p>
              )}
              {r.feedback && <blockquote dir="auto">{r.feedback}</blockquote>}
              {r.author_id === user?.id && r.status === 'changes' && (
                <a className="button primary" href={href('edit/' + r.id)}>
                  {t('اصلاح و ارسال دوباره', 'Revise and resubmit')}
                </a>
              )}
            </div>
          )}
          <article
            className="panel reading-body"
            id={lesson || data.lessonMap?"lesson-content":undefined}
            lang={r.language}
            dir={r.language === 'en' ? 'ltr' : 'rtl'}
          >
            {r.kind==='question'&&<QuestionPassage html={r.passageHtml} language={r.language}/>}
            {r.kind==='article'&&r.articleBlocks?r.articleBlocks.map((block,i)=>block.kind==='mind-map'?<section key={r.id+':'+i} className="authored-map-preview" aria-label={t('مایندمپ درسنامه','Lesson mind map')}><noscript><ul className="authored-map-outline" aria-label={t('گره‌های نقشه','Map nodes')}>{block.spec.nodes.map(n=><li key={n.id} dir="auto">{n.label}</li>)}</ul></noscript><AuthoredMap en={r.language==='en'} value={block.spec} onChange={()=>{}} readOnly/></section>:block.kind==='interactive'?<CircuitEquivalentsLab key={r.id+':'+i} initial={block.spec.state} language={r.language==='en'?'en':'fa'}/>:<div className="prose" key={r.id+':'+i} dangerouslySetInnerHTML={{__html:block.html}}/>):<div className={'prose'+(r.kind==='question'?' question-rich':'')} dangerouslySetInnerHTML={{ __html: r.html || '' }} />}
              {r.quiz&&<ScoredPractice key={r.id} item={r} activity={data.entryActivity}/>}
            {r.kind === 'question' && (
              <details className="solution">
                <summary>{t('مشاهدهٔ پاسخ تشریحی', 'Show worked solution')}</summary>
                {r.solution?.trim()?<div className="prose question-rich" dangerouslySetInnerHTML={{ __html: r.solutionHtml || '' }} />:<p>{t('پاسخی برای این نسخه ثبت نشده است.','No answer is recorded for this revision.')}</p>}
              </details>
            )}
            {sequence&&<QuestionNavigation nav={sequence} bottom/>}
            {r.filename && (
              <a className="button white" href={'/api/file/' + r.id} download>
                <Paperclip size={17} />
                {t('دریافت پیوست', 'Download attachment')} · {r.filename}
              </a>
            )}
            {data.questionSource&&<SourceInfo source={data.questionSource}/>}
            <VideoLibrary key={r.id} item={r}/>
            <Sources item={r} />
          </article>
          {lesson && <>{pathMap}{actions}</>}
          {data.entryActivity&&<FeedbackPanel key={r.id} item={r} activity={data.entryActivity}/>}
          {data.entryActivity&&<section className="panel workspace-actions"><a className="button white" href={href('issues',{entry:String(r.entry_id)})}>{t('ایرادها و درخواست‌های اصلاح','Issues and correction requests')}</a>{r.kind==='question'&&<button type="button" className="button white no-print" onClick={()=>window.print()}>{t('چاپ سؤال و پاسخ','Print question & answer')}</button>}</section>}
          {data.entryActivity&&<section className="panel workspace-stack"><h2>{t('گفت‌وگو درباره این مطلب','Discuss this entry')}</h2><p className="social-muted">{t('پرسش‌ها و بحث‌های عمومی مرتبط با این مفهوم را در انجمن علمی دنبال کنید.','Explore public questions and discussions connected to this concept.')}</p><a className="button white" href={href('forums',{entry:String(r.entry_id)})}>{t('انجمن مرتبط','Related discussions')}</a></section>}
          {revision && data.base && (
            <details className="panel">
              <summary>{t('مقایسه با نسخهٔ پایه', 'Compare with base revision')}</summary>
              <div className="comparison">
                {[data.base, r].map((v, i) => (
                  <div key={v.id}>
                    <h3>{i ? t('نسخهٔ پیشنهادی', 'Proposal') : t('نسخهٔ پایه', 'Base version')}</h3>
                    <strong dir="auto">{v.title}</strong>
                    <p dir="auto">{v.summary}</p>
                    <small>
                      <Field id={v.field} /> · {v.course} · {v.topic} · {v.language} ·{' '}
                      {v.difficulty}
                    </small>
                    <pre dir="auto">{v.body}</pre>
                    <pre dir="auto">{v.solution}</pre>
                    <pre dir="auto">{v.refs}</pre>
                    {v.filename && <a href={'/api/file/' + v.id}>{v.filename}</a>}
                  </div>
                ))}
              </div>
            </details>
          )}
          {!!data.events?.length && (
            <details className="panel">
              <summary>{t('روند بازبینی', 'Review activity')}</summary>
              <ol>
                {data.events.map((event, i) => (
                  <li key={i}>
                    <strong>
                      {event.action === 'submitted' ? (
                        t('ارسال اولیه', 'Submitted')
                      ) : event.action === 'resubmitted' ? (
                        t('ارسال دوباره', 'Resubmitted')
                      ) : (
                        <Status value={event.action} />
                      )}
                    </strong>{' '}
                    · {event.name} · {date(event.created_at)}
                    {event.note && <p dir="auto">{event.note}</p>}
                  </li>
                ))}
              </ol>
            </details>
          )}
          {revision &&
            r.status === 'pending' &&
            isReviewer(user?.role) &&
            r.author_id !== user?.id && <ReviewForm id={r.id} />}
          {!!data.related?.length && (
            <section className="panel">
              <h2>{t('مطالب مرتبط', 'Related reading')}</h2>
              {data.related.map((c) => (
                <a className="list-link" key={c.id} href={href('entry/' + c.id)}>
                  <bdi>{c.title}</bdi>
                  <Chevron />
                </a>
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}
export function ActivityView({ data }: { data: Page }) {
  const { t, href, user, date, query } = useSite();
  const view = data.view;
  if (view === 'admin')
    return (
      <>
        <Heading>{t('مدیریت کاربران', 'Manage users')}</Heading>
        <div className="panel">
          {data.items?.map((u) => (
            <RoleForm key={u.id} account={u} />
          ))}
        </div>
      </>
    );
  const publicProfile = view === 'profile',
    account = publicProfile ? data.profile : user,
    queue = view === 'review';
  return (
    <>
      {queue ? (
        <Heading>{t('صف بازبینی', 'Review queue')}</Heading>
      ) : (
        <div className="profile-head panel">
          <span className="profile-icon">
            <UserRound size={30} />
          </span>
          <div>
            <Heading>{account!.name}</Heading>
            <Role role={account!.role} />
            {account!.bio && <p dir="auto">{account!.bio}</p>}
          </div>
          {!publicProfile && <Signout />}
        </div>
      )}
      {publicProfile&&data.profileSocial&&<ProfileExtras id={account!.id} social={data.profileSocial}/>}
      {!queue && !publicProfile && (
        <>
          <ProfileForm />
          <a className="text-link" href={href('profile/' + user!.id)}>
            {t('مشاهدهٔ پروفایل عمومی', 'View public profile')}
          </a>
        </>
      )}
      {queue ? (
        <nav className="tabs">
          {['pending', 'changes', 'rejected', 'approved'].map((s) => (
            <a
              key={s}
              className={s === data.status ? 'selected' : ''}
              href={href('review', { status: s })}
            >
              <Status value={s} />
            </a>
          ))}
        </nav>
      ) : (
        <h2>
          {publicProfile
            ? t('مشارکت‌های منتشرشده', 'Published contributions')
            : t('مشارکت‌های من', 'My contributions')}
        </h2>
      )}
      {data.items?.length ? (
        <div className="panel list-panel">
          {data.items.map((row: Revision) => (
            <a
              key={row.id}
              className="list-link"
              href={href((publicProfile ? 'entry/' : 'revision/') + row.id)}
            >
              <div>
                <strong dir="auto">{row.title}</strong>
                <small>
                  <bdi>{row.course}</bdi> · {date(row.created_at)}
                  {queue ? ' · ' + row.author : ''}
                </small>
              </div>
              {!publicProfile && <Status value={row.status} />}
              <Chevron />
            </a>
          ))}
        </div>
      ) : (
        <Empty />
      )}
      {queue && <Pagination view="review" total={data.total!} page={data.page!} />}
    </>
  );
}
export function Guide() {
  const { t, href } = useSite();
  return (
    <>
      <Heading>{t('راهنمای مشارکت', 'Contributor guide')}</Heading>
      <article className="panel prose">
        <h2>{t('از کجا شروع کنم؟', 'Getting started')}</h2>
        <p>
          {t(
            'پس از ثبت‌نام، با نقش دانشجو می‌توانید سؤال همراه با راه‌حل بفرستید یا ویرایشی برای یک مقاله پیشنهاد دهید. برای نوشتن مقالهٔ تازه، مدیر باید نقش مشارکت‌کننده را به حساب شما بدهد.',
            'Register as a student to submit solved questions or suggest edits to published entries. An administrator can grant the contributor role to authors of new articles.',
          )}
        </p>
        <h2>{t('ارسال و بازبینی', 'Submission and review')}</h2>
        <p>
          {t(
            'درس و مبحث را مشخص کنید، راه‌حل را مرحله‌به‌مرحله بنویسید و منبع بدهید. یک بازبین دیگر مطلب را تأیید می‌کند، با ذکر دلیل رد می‌کند یا برای اصلاح بازمی‌گرداند. نتیجه و نظر بازبین در «مشارکت‌های من» در دسترس است.',
            'Choose a course and topic, explain your reasoning, and cite sources. A separate reviewer may approve, reject with feedback or request changes. Open My contributions to see the outcome and revise returned work.',
          )}
        </p>
        <h2>{t('نسخه‌ها و پیوست‌ها', 'Versions and attachments')}</h2>
        <p>
          {t(
            'هر مطلب منتشرشده تاریخچه دارد. برای پیشنهاد تغییر، نسخهٔ فعلی را باز کنید. پیوست‌ها را همراه با متن برای بازبینی بفرستید.',
            'Each published entry has a revision history. Start an edit from its current version. Submit attachments together with the text for review.',
          )}
        </p>
        <h2>{t('دربارهٔ منابع متن‌باز', 'Open-source credits')}</h2>
        <ul>
          {[
            ['Markdown-it', 'markdown-it-LICENSE.txt'],
            ['KaTeX', 'katex-LICENSE.txt'],
            ['Lucide', 'lucide-react-LICENSE.txt'],
            ['Vazirmatn', 'fontsource-variablevazirmatn-LICENSE.txt'],
          ].map(([n, file]) => (
            <li key={n}>
              <a href={'/licenses/' + file}>{n}</a>
            </li>
          ))}
        </ul>
        <a className="button primary" href={href('new')}>
          {t('ارسال مطلب', 'Submit content')}
        </a>
      </article>
    </>
  );
}

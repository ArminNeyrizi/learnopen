import {MindMapEditor,draftMapKey} from './AuthoringMindMap';
import dynamic from 'next/dynamic';
const VisualLessonEditor=dynamic(()=>import('./VisualLessonEditor'),{ssr:false,loading:()=>null});
import {emptyMindMap,insertMindMap,mapBlocks,parseMindMap} from '../lib/authored-mind-map.mjs';
import type {MindMapSpec} from './MindMapStudio';
import {QuestionSpecEditor} from './QuestionContent';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Send, LogIn, LockKeyhole } from 'lucide-react';
import { fields, roles, canWriteArticle } from '../server/catalog.mjs';
import { useSite, Heading, Role, Field, type Page, type User } from './shared';
import { VideoFinder } from './VideoLibrary';

const errors: Record<string, [string, string]> = {
  invalid_fields: ['فیلدهای فرم را بررسی کنید.', 'Check the required fields and their lengths.'],
  invalid_refs: [
    'هر منبع باید یک نشانی معتبر HTTP یا HTTPS داشته باشد.',
    'Use one valid HTTP or HTTPS reference per line.',
  ],
  invalid_email: ['نشانی ایمیل معتبر وارد کنید.', 'Enter a valid email address.'],
  password: ['گذرواژه باید بین ۱۰ تا ۱۲۸ نویسه باشد.', 'Use a password of 10–128 characters.'],
  email_used: ['این ایمیل قبلاً ثبت شده است.', 'This email is already registered.'],
  credentials: ['ایمیل یا گذرواژه درست نیست.', 'Incorrect email or password.'],
  signin: ['برای ادامه دوباره وارد شوید.', 'Sign in to continue.'],
  forbidden: ['نقش شما اجازهٔ این کار را ندارد.', 'Your role does not allow this action.'],
  self_review: [
    'یک بازبین دیگر باید این مطلب را بررسی کند.',
    'Another reviewer must review your contribution.',
  ],
  conflict: [
    'نسخه یا وضعیت تغییر کرده است. آخرین نسخه را باز کنید و دوباره بررسی کنید.',
    'The version or review status has changed. Open the latest version and reconcile the changes.',
  ],
  file_invalid: [
    'فایل خواندنی نیست یا محتوای پشتیبانی‌نشده دارد.',
    'The file is malformed or contains unsupported content.',
  ],
  file_type: [
    'یک فایل PDF ساده، PNG یا JPEG با پسوند درست انتخاب کنید.',
    'Choose a plain PDF, PNG or JPEG with a matching extension.',
  ],
  too_large: ['حجم فایل باید حداکثر ۵ مگابایت باشد.', 'The file must be at most 5 MiB.'],
  article_role: [
    'برای ارسال مقالهٔ جدید نقش مشارکت‌کننده لازم است.',
    'Creating articles requires the contributor role.',
  ],
  last_admin: ['حداقل یک مدیر باید باقی بماند.', 'At least one administrator is required.'],
  rate_limit: [
    'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.',
    'Too many requests. Try again later.',
  ],
  origin: [
    'فرم را از همین نشانی لرن‌اوپن باز کنید.',
    'Open this form on the same learnopen origin.',
  ],
  server: [
    'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.',
    'The request could not be completed. Try again.',
  ],
};
function useSend() {
  const { en } = useSite();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function send(
    action: string,
    body: FormData | Record<string, unknown>,
    done: (r: any) => void,
  ) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const multipart = body instanceof FormData;
      const headers: Record<string, string> = { 'x-unipedia-request': '1' };
      if (!multipart) headers['Content-Type'] = 'application/json';
      const response = await fetch('/api/' + action, {
        method: 'POST',
        headers,
        body: multipart ? body : JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'server');
      done(data);
    } catch (e) {
      const code = e instanceof Error ? e.message : 'server';
      setError((errors[code] || errors.server)[en ? 1 : 0]);
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, send };
}
function Message({ msg }: { msg: string }) {
  return msg ? (
    <p role="alert" className="alert">
      {msg}
    </p>
  ) : null;
}
const formData = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return new FormData(e.currentTarget);
};
export function Gate({ next }: { next?: string }) {
  const { t, href } = useSite();
  return (
    <div className="panel gate">
      <LockKeyhole size={32} />
      <Heading
        description={t(
          'برای ارسال مطلب و پیگیری نتیجهٔ بازبینی وارد حساب خود شوید.',
          'Sign in to contribute and track reviews.',
        )}
      >
        {t('ورود به لرن‌اوپن', 'Sign in to learnopen')}
      </Heading>
      <a className="button primary" href={href('signin', { next: next || 'me' })}>
        {t('ورود به حساب', 'Sign in')}
      </a>{' '}
      <a className="button white" href={href('signup', { next: next || 'me' })}>
        {t('ساخت حساب', 'Create account')}
      </a>
    </div>
  );
}
export function Auth({ signup }: { signup: boolean }) {
  const { t, href, query, user } = useSite();
  const req = useSend();
  const target = /^(new|me|review|admin|community|classrooms|adaptive|forums|opportunities|projects|opportunity\/\d+|assessments|test\/\d+|review-questions|question-import|issues|issue\/\d+|paths|path\/[a-z0-9-]+|skill\/[a-z0-9-]+|dashboard|profile\/\d+|classroom\/\d+|discussion\/\d+|edit\/\d+)$/.test(query.next || '') ? query.next : 'me';
  if (user)
    return (
      <div className="panel">
        <p>{t('شما وارد حساب خود شده‌اید.', 'You are signed in.')}</p>
        <a href={href('me')}>{t('حساب من', 'My account')}</a>
      </div>
    );
  return (
    <div className="auth panel">
      <div className="form-icon">
        <LogIn />
      </div>
      <Heading
        description={
          signup
            ? t(
                'حساب دانشجویی بسازید تا سؤال بفرستید و ویرایش پیشنهاد دهید.',
                'Create a student account to submit questions and suggest edits.',
              )
            : t('برای ادامهٔ مشارکت وارد حساب خود شوید.', 'Sign in to continue contributing.')
        }
      >
        {signup
          ? t('ساخت حساب کاربری', 'Create an account')
          : t('ورود به لرن‌اوپن', 'Sign in to learnopen')}
      </Heading>
      <form
        onSubmit={(e) => {
          const values = Object.fromEntries(formData(e));
          req.send(signup ? 'signup' : 'signin', values, () => location.assign(href(target)));
        }}
      >
        {signup && (
          <label>
            {t('نام نمایشی', 'Display name')}
            <input name="name" autoComplete="nickname" required maxLength={60} />
          </label>
        )}
        <label>
          {t('ایمیل', 'Email')}
          <input
            type="email"
            name="email"
            dir="ltr"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
        <label>
          {t('گذرواژه', 'Password')}
          <input
            type="password"
            dir="ltr"
            name="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            required
            minLength={signup ? 10 : 1}
            maxLength={128}
          />
        </label>
        {signup && <small>{t('حداقل ۱۰ نویسه', 'At least 10 characters')}</small>}
        <Message msg={req.error} />
        <button disabled={req.busy} className="button primary">
          {signup ? t('ثبت‌نام', 'Create account') : t('ورود', 'Sign in')}
        </button>
      </form>
      <a href={href(signup ? 'signin' : 'signup', { next: target })}>
        {signup
          ? t('حساب دارید؟ وارد شوید', 'Already registered? Sign in')
          : t('حساب ندارید؟ ثبت‌نام کنید', 'New here? Create an account')}
      </a>
    </div>
  );
}
export function Signout() {
  const { t, href } = useSite();
  const req = useSend();
  return (
    <>
      <button
        className="button white"
        disabled={req.busy}
        onClick={() => req.send('signout', {}, () => location.assign(href()))}
      >
        {t('خروج از حساب', 'Sign out')}
      </button>
      <Message msg={req.error} />
    </>
  );
}
export function ProfileForm() {
  const { t, user } = useSite();
  const req = useSend();
  return (
    <details className="panel">
      <summary>{t('ویرایش پروفایل', 'Edit profile')}</summary>
      <form
        onSubmit={(e) =>
          req.send('profile', Object.fromEntries(formData(e)), () => location.reload())
        }
      >
        <label>
          {t('نام نمایشی', 'Display name')}
          <input required maxLength={60} name="name" defaultValue={user!.name} />
        </label>
        <label>
          {t('دربارهٔ من', 'Bio')}
          <textarea name="bio" maxLength={600} defaultValue={user!.bio} />
        </label>
        <Message msg={req.error} />
        <button className="button primary" disabled={req.busy}>
          {t('ذخیرهٔ پروفایل', 'Save profile')}
        </button>
      </form>
    </details>
  );
}
export function Editor({ data }: { data: Page }) {
  const { t, href, user,query,en } = useSite();
  const r = data.item;
  const bodyLimit = r && r.body.length>24000 ? r.body.length+4000 : 24000;
  let quiz=null;try{quiz=r?.quiz?JSON.parse(r.quiz):null;}catch{}
  const [language,setLanguage]=useState(r?.language||(en?'en':'fa'));
  const [refs,setRefs]=useState(r?.refs || '');
  const [body,setBody]=useState(r?.body||'');
  const [map,setMap]=useState<{index:number|null;spec:MindMapSpec}|null>(null);
  const [localError,setLocalError]=useState(''),[notice,setNotice]=useState('');
  const compose=useRef<HTMLFormElement>(null);
  const transferLoaded=useRef(false);
  const draftFields=['title','summary','field','course','topic'] as const;
  const draftKey='unipedia:article-draft:v1:'+(user?.id??'none')+':'+(r?.id??'new');

  const req = useSend();
  const [kind, setKind] = useState(
    r?.kind || (query.kind==='question'?'question':canWriteArticle(user?.role) ? 'article' : 'question'),
  );
  const retry = r?.status === 'changes',
    stale = retry && r?.base_id !== r?.current_id;
  const attachment = r?.filename;
  useEffect(()=>{
    if(transferLoaded.current||!user||kind!=='article'||query.mindmap!=='import'||r)return;
    transferLoaded.current=true;
    try{const raw=sessionStorage.getItem(draftMapKey(user.id));if(raw){setMap({index:null,spec:parseMindMap(raw)});sessionStorage.removeItem(draftMapKey(user.id));}}catch{}
  },[user,kind,query.mindmap,r]);
  function authorMap(index:number|null){
    setLocalError('');
    try{
       const spec=index===null?emptyMindMap(language==='en'?'Central idea':'ایدهٔ مرکزی'):parseMindMap(mapBlocks(body)[index].content);
       setMap({index,spec});
    }catch{setLocalError(t('این مایندمپ قابل خواندن نیست.','This map could not be opened.'));}
  }
  function applyMap(){
    if(!map)return;
    try { setBody(insertMindMap(body,map.spec,map.index));setMap(null);setLocalError(''); }
    catch {setLocalError(t('درج نشد. عنوان گره‌ها، طول متن و تعداد دیاگرام‌ها را بررسی کن.','Could not insert. Check node labels, article size, and diagram count.'));}
  }
  function saveDraft(){
    if(!compose.current||map)return;
    try{
      const data=new FormData(compose.current);
      sessionStorage.setItem(draftKey,JSON.stringify({body,language,refs,fields:Object.fromEntries(draftFields.map(key=>[key,data.get(key)]))}));
      setNotice(t('پیش‌نویس در همین تب ذخیره شد. پیوست‌ها ذخیره نمی‌شوند.','Saved in this tab. Attachments are not saved.'));
    }catch{setNotice(t('ذخیره در مرورگر ممکن نشد.','Could not save in this browser.'));}
  }
  function restoreDraft(){
    if(!compose.current||map)return;
    try{
      const raw=sessionStorage.getItem(draftKey);
      if(!raw){setNotice(t('پیش‌نویسی در همین تب پیدا نشد.','No draft in this tab.'));return;}
      const draft=JSON.parse(raw);
      if(typeof draft.body!=='string'||draft.body.length>bodyLimit||typeof draft.refs!=='string')throw Error('draft');
      for(const name of draftFields){
        const el=compose.current.elements.namedItem(name);
        if((el instanceof HTMLInputElement||el instanceof HTMLSelectElement)&&typeof draft.fields?.[name]==='string')el.value=draft.fields[name];
      }
      setBody(draft.body);setRefs(draft.refs);setLanguage(draft.language==='en'?'en':'fa');
      setNotice(t('پیش‌نویس بازیابی شد.','Draft restored.'));
    }catch{setNotice(t('پیش‌نویس قابل بازیابی نیست.','Could not restore the draft.'));}
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    const values = formData(e);
    if(map||!body.trim()){setLocalError(map?t('اول تکلیف مایندمپ در حال ویرایش را مشخص کن.','Apply or cancel the open map first.'):t('متن مطلب را بنویس.','Enter the content body.'));return;}
    setLocalError('');
    values.set('kind', kind);values.set('body',body);
    if (r) {
      values.set('entryId', String(r.entry_id));
      if (r.current_id) values.set('baseId', String(r.current_id));
      if (retry) values.set('retryId', String(r.id));
    }
    const file = values.get('attachment');
    if (file instanceof File && !file.name) values.delete('attachment');
    req.send('submit', values, (result) => {try{sessionStorage.removeItem(draftKey);}catch{}location.assign(href('revision/' + result.id));});
  }
  return (
    <>
      <Heading
        description={t(
          'مطالب پس از بررسی یک بازبین مستقل منتشر می‌شوند.',
          'A separate reviewer checks each submission before publication.',
        )}
      >
        {r
          ? retry
            ? t('اصلاح و ارسال دوباره', 'Revise and resubmit')
            : t('پیشنهاد ویرایش', 'Suggest an edit')
          : t('ارسال مطلب', 'Submit content')}
      </Heading>
      {r?.feedback && <blockquote>{r.feedback}</blockquote>}
      {stale && (
        <div className="alert">
          <p>
            {t(
              'در این فاصله نسخهٔ منتشرشده تغییر کرده است. تغییرات خود را با متن تازه تطبیق دهید.',
              'The published version has changed. Reconcile your proposal with the current text.',
            )}
          </p>
          <a target="_blank" rel="noreferrer" href={href('entry/' + r!.entry_id)}>
            {t('خواندن نسخهٔ فعلی', 'Read current version')}
          </a>
        </div>
      )}
      <div className="workspace-actions"><a className="button white" href={href('diagram',{type:'circuit'})} target="_blank" rel="noopener noreferrer">{t('طراحی مدار و کپی شکل','Draw circuit & copy diagram')}</a>{!r&&<a className="button white" href={href('question-import')}>{t('ورود گروهی سؤال CSV/Excel','Batch question import CSV/Excel')}</a>}</div>
      <form ref={compose} className="panel editor" onSubmit={submit}>
        <div className="form-grid">
          <label>
            {t('نوع مطلب', 'Content type')}
            <select value={kind} disabled={!!r} onChange={(e) => {setKind(e.target.value);setMap(null);}}>
              <option value="question">{t('سؤال با پاسخ', 'Solved question')}</option>
              {(r?.kind === 'article' || canWriteArticle(user?.role)) && (
                <option value="article">{t('مقاله', 'Article')}</option>
              )}
            </select>
          </label>
          <label>
            {t('زبان محتوا', 'Content language')}
            <select name="language" value={language} onChange={e=>setLanguage(e.target.value)}>
              <option value="fa">فارسی</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
        {!r && !canWriteArticle(user?.role) && (
          <small>
            {t(
              'دانشجویان می‌توانند سؤال بفرستند و برای مقاله‌های موجود ویرایش پیشنهاد دهند.',
              'Students can submit questions and suggest edits to existing articles.',
            )}
          </small>
        )}
        <label>
          {t('عنوان', 'Title')}
          <input name="title" required maxLength={160} dir="auto" defaultValue={r?.title} />
        </label>
        <label>
          {t('خلاصه', 'Summary')}
          <input name="summary" required maxLength={360} dir="auto" defaultValue={r?.summary} />
        </label>
        <div className="form-grid">
          <label>
            {t('رشته', 'Field')}
            <select name="field" defaultValue={r?.field || (Object.hasOwn(fields,query.field||'')?query.field:'math')}>
              {Object.keys(fields).map((f) => (
                <option value={f} key={f}>
                  <Field id={f} />
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('درس', 'Course')}
            <input name="course" required dir="auto" maxLength={100} defaultValue={r?.course||query.course?.slice(0,100)||''} />
          </label>
          <label>
            {t('مبحث', 'Topic')}
            <input name="topic" required dir="auto" maxLength={100} defaultValue={r?.topic||query.topic?.slice(0,100)||''} />
          </label>
          {kind === 'question' && (
            <label>
              {t('سطح مسئله', 'Difficulty')}
              <select name="difficulty" defaultValue={r?.difficulty || 'medium'}>
                {r?.difficulty==='unrated'&&<option value="unrated">{t('سطح تعیین نشده','Unrated')}</option>}
                <option value="easy">{t('آسان', 'Easy')}</option>
                <option value="medium">{t('متوسط', 'Intermediate')}</option>
                <option value="hard">{t('دشوار', 'Advanced')}</option>
              </select>
            </label>
          )}
        </div>
        <section className="workspace-stack" aria-label={kind==='article'?t('متن مقاله','Article body'):t('صورت سؤال','Question prompt')}>
          <h2>{kind==='article'?t('متن مقاله','Article body'):t('صورت سؤال','Question prompt')}</h2>
          <VisualLessonEditor value={body} onChange={setBody} en={language==='en'} maxLength={bodyLimit} allowMindMap={kind==='article'} onAddMindMap={()=>authorMap(null)} onEditMindMap={authorMap}/>
          {map&&kind==='article'&&<section className="panel workspace-stack" aria-label={t('ویرایش نقشه در مقاله','Edit an article map')}>
            <h3>{map.index===null?t('ساخت مایندمپ','Make a mind map'):t('ویرایش مایندمپ','Edit the mind map')}</h3>
            <MindMapEditor en={language==='en'} value={map.spec} onChange={spec=>setMap(m=>m?{...m,spec}:m)}/>
            <div className="workspace-actions"><button type="button" className="button primary" onClick={applyMap}>{t('اعمال در متن','Apply to article')}</button><button type="button" className="button white" onClick={()=>{setMap(null);setLocalError('');}}>{t('انصراف از نقشه','Cancel map editing')}</button></div>
          </section>}
          {kind==='article'&&<div className="workspace-actions"><button type="button" className="button white" disabled={!!map} onClick={saveDraft}>{t('ذخیرهٔ پیش‌نویس در همین تب','Save draft in this tab')}</button><button type="button" className="button white" disabled={!!map} onClick={restoreDraft}>{t('بازیابی پیش‌نویس','Restore draft')}</button></div>}
          {notice&&<p role="status">{notice}</p>}
        </section>
        {kind==='question'&&<small>{t('برای سؤال، تصویر پیوست را با ![توضیح شکل](attachment) در حالت Markdown درج کن.','For questions, use ![Image description](attachment) in Markdown mode to embed an attachment.')}</small>}
        {kind === 'question' && (
          <label>
            {t('پاسخ تشریحی', 'Worked solution')}
            <textarea
              required
              name="solution"
              rows={5}
              maxLength={r && r.solution.length>12000 ? r.solution.length+2000 : 12000}
              dir="auto"
              defaultValue={r?.solution}
            />
          </label>
        )}
        {kind==='question'&&<QuestionSpecEditor initial={quiz} language={language}/>}
        <label>
          {t('منابع', 'References')}
          <textarea
            name="refs"
            rows={3}
            dir="auto"
            value={refs}
            onChange={e=>setRefs(e.target.value)}
            maxLength={3200}
            placeholder={t(
              'در هر سطر یک منبع، به صورت عنوان | https://…',
              'One source per line, as title | https://…',
            )}
          />
        </label>
        {kind==='article'&&<VideoFinder initial={r?.title || ''} existing={refs} onChange={setRefs}/>}
        <small>{t('برای افزودن ویدیو می‌توانید از جست‌وجو استفاده کنید یا یک سطر به صورت video:fa | عنوان | URL بنویسید. برای انگلیسی video:en و برای زبان نامشخص video:und.','Use the video finder or add a line as video:en | title | URL. Use video:fa for Persian or video:und for unspecified language.')}</small>
        <label>
          {t('فایل پیوست', 'Attachment')}
          <input type="file" name="attachment" accept="image/png,image/jpeg,application/pdf" />
        </label>
        <small>
          {t(
            'PDF ساده تا ۶۰ صفحه، PNG یا JPEG، حداکثر ۵ مگابایت.',
            'Plain PDF up to 60 pages, PNG or JPEG, up to 5 MiB.',
          )}
        </small>
        {attachment && (
          <label className="checkbox">
            <input type="checkbox" name="removeFile" value="1" />
            {t('حذف پیوست فعلی', 'Remove current attachment')} ({attachment})
          </label>
        )}
        {stale && (
          <label className="checkbox">
            <input type="checkbox" required />
            {t('نسخهٔ فعلی را بررسی کردم.', 'I checked the current version.')}
          </label>
        )}
        {localError&&<p role="alert" className="social-error">{localError}</p>}
        <Message msg={req.error} />
        <button className="button primary" disabled={req.busy}>
          <Send size={16} />
          {t('ارسال برای بازبینی', 'Submit for review')}
        </button>
      </form>
    </>
  );
}
export function ReviewForm({ id }: { id: number }) {
  const { t } = useSite();
  const req = useSend();
  const [decision, setDecision] = useState('approved');
  return (
    <form
      className="panel"
      onSubmit={(e) =>
        req.send('review/' + id, Object.fromEntries(formData(e)), () => location.reload())
      }
    >
      <h2>{t('تصمیم بازبین', 'Review decision')}</h2>
      <label>
        {t('نتیجه', 'Decision')}
        <select name="decision" value={decision} onChange={(e) => setDecision(e.target.value)}>
          <option value="approved">{t('تأیید و انتشار', 'Approve and publish')}</option>
          <option value="changes">{t('درخواست اصلاح', 'Request changes')}</option>
          <option value="rejected">{t('رد کردن', 'Reject')}</option>
        </select>
      </label>
      <label>
        {t('یادداشت بازبینی', 'Review feedback')}
        <textarea name="feedback" rows={3} required={decision !== 'approved'} maxLength={1600} />
      </label>
      <Message msg={req.error} />
      <button className="button primary" disabled={req.busy}>
        <Check size={17} />
        {t('ثبت تصمیم', 'Record decision')}
      </button>
    </form>
  );
}
export function RoleForm({ account }: { account: User }) {
  const { t } = useSite();
  const req = useSend();
  return (
    <form
      className="role-form"
      onSubmit={(e) =>
        req.send('role/' + account.id, Object.fromEntries(formData(e)), () => location.reload())
      }
    >
      <div>
        <strong>{account.name}</strong>
        <small dir="ltr">{account.email}</small>
      </div>
      <label>
        <span className="sr">
          {t('نقش', 'Role')} {account.name}
        </span>
        <select name="role" defaultValue={account.role}>
          {roles.map((r) => (
            <option key={r} value={r}>
              <Role role={r} />
            </option>
          ))}
        </select>
      </label>
      <button className="button white" disabled={req.busy}>
        {t('ذخیره', 'Save')}
      </button>
      <Message msg={req.error} />
    </form>
  );
}

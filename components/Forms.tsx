import { useState, type FormEvent } from 'react';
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
    'فرم را از همین نشانی یونی‌پدیا باز کنید.',
    'Open this form on the same Unipedia origin.',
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
        {t('ورود به یونی‌پدیا', 'Sign in to Unipedia')}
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
          : t('ورود به یونی‌پدیا', 'Sign in to Unipedia')}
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
  const { t, href, user,query } = useSite();
  const r = data.item;
  const quiz=r?.quiz?JSON.parse(r.quiz):null;
  const [refs,setRefs]=useState(r?.refs || '');
  const req = useSend();
  const [kind, setKind] = useState(
    r?.kind || (query.kind==='question'?'question':canWriteArticle(user?.role) ? 'article' : 'question'),
  );
  const retry = r?.status === 'changes',
    stale = retry && r?.base_id !== r?.current_id;
  const attachment = r?.filename;
  const en = useSite().en;
  function submit(e: FormEvent<HTMLFormElement>) {
    const values = formData(e);
    values.set('kind', kind);
    if (r) {
      values.set('entryId', String(r.entry_id));
      if (r.current_id) values.set('baseId', String(r.current_id));
      if (retry) values.set('retryId', String(r.id));
    }
    const file = values.get('attachment');
    if (file instanceof File && !file.name) values.delete('attachment');
    req.send('submit', values, (result) => location.assign(href('revision/' + result.id)));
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
      <div className="workspace-actions"><a className="button white" href={href('diagram')} target="_blank" rel="noopener noreferrer">{t('طراحی مدار و کپی شکل','Draw circuit & copy diagram')}</a>{!r&&<a className="button white" href={href('question-import')}>{t('ورود گروهی سؤال CSV/Excel','Batch question import CSV/Excel')}</a>}</div>
      <form className="panel editor" onSubmit={submit}>
        <div className="form-grid">
          <label>
            {t('نوع مطلب', 'Content type')}
            <select value={kind} disabled={!!r} onChange={(e) => setKind(e.target.value)}>
              <option value="question">{t('سؤال با پاسخ', 'Solved question')}</option>
              {(r?.kind === 'article' || canWriteArticle(user?.role)) && (
                <option value="article">{t('مقاله', 'Article')}</option>
              )}
            </select>
          </label>
          <label>
            {t('زبان محتوا', 'Content language')}
            <select name="language" defaultValue={r?.language || (en ? 'en' : 'fa')}>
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
                <option value="easy">{t('آسان', 'Easy')}</option>
                <option value="medium">{t('متوسط', 'Intermediate')}</option>
                <option value="hard">{t('دشوار', 'Advanced')}</option>
              </select>
            </label>
          )}
        </div>
        <label>
          {kind === 'article' ? t('متن مقاله', 'Article body') : t('صورت سؤال', 'Question prompt')}
          <textarea
            required
            name="body"
            rows={9}
            dir="auto"
            defaultValue={r?.body}
            maxLength={24000}
          />
        </label>
        <small>
          {t(
            'برای پیوند به یک مفهوم بنویسید [[عنوان مقاله]]. برای فرمول از $ یا $$ استفاده کنید.',
            'Use Markdown and LaTeX formulas enclosed in $ or $$.',
          )}
        </small>
        {kind === 'question' && (
          <label>
            {t('پاسخ تشریحی', 'Worked solution')}
            <textarea
              required
              name="solution"
              rows={5}
              maxLength={12000}
              dir="auto"
              defaultValue={r?.solution}
            />
          </label>
        )}
        {kind==='question'&&<details open={!!quiz}><summary>{t('تبدیل به تست چهارگزینه‌ای','Multiple-choice practice')}</summary><label>{t('چهار گزینه، هر گزینه در یک سطر','Four options, one per line')}<textarea name="choices" rows={4} maxLength={1600} defaultValue={quiz?.choices.join('\n')}/></label><label>{t('شمارهٔ گزینهٔ صحیح','Correct option number')}<input type="number" min={1} max={4} name="correct" defaultValue={quiz?.correct||1}/></label></details>}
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

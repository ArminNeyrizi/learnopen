import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import {
  LibraryBig,
  House,
  BookOpen,
  MessageSquareText,
  Shapes,
  SquarePen,
  ClipboardCheck,
  FolderOpen,
  ShieldCheck,
  CircleHelp,
  Languages,
  LogIn,
  Search,
  Menu,
  X,
  UserRound,
  Sun,
  Moon,
  Route,
  Trophy,
  Users,
  ChartNoAxesCombined,
  Flag,
  GraduationCap,
  BriefcaseBusiness,
  Sparkles,
} from 'lucide-react';
import { useSite } from './shared';

export function Brand() {
  const { href, t } = useSite();
  return (
    <a className="brand" href={href()}>
      <span className="brand-mark">
        <LibraryBig size={28} strokeWidth={1.8} />
      </span>
      <span className="brand-text">
        <b>{t('لرن‌اوپن', 'learnopen')}</b>
        <small dir="ltr" lang="en">Learning for everyone</small>
      </span>
    </a>
  );
}
export default function Shell({ view, children }: { view: string; children: React.ReactNode }) {
  const { en, t, href, path, query, user } = useSite();
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isLight = mounted && resolvedTheme === 'light';
  const themeLabel = isLight ? t('پوستهٔ تاریک', 'Dark theme') : t('پوستهٔ روشن', 'Light theme');
  const search = useRef<HTMLInputElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const side = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open || !side.current) return;
    const links = Array.from(side.current.querySelectorAll<HTMLElement>('a,button'));
    links[0]?.focus();
    const saved = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const first = links[0],
        last = links[links.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', trap);
    return () => {
      document.body.style.overflow = saved;
      document.removeEventListener('keydown', trap);
    };
  }, [open]);
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        search.current?.focus();
      }
      if (event.key === 'Escape') {
        setOpen(false);
        if (open) toggle.current?.focus();
      }
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [open]);
  const other =
    '/' +
    (en ? 'fa' : 'en') +
    (path.length ? '/' + path.join('/') : '') +
    (Object.keys(query).length ? '?' + new URLSearchParams(query) : '');
  const nav = (slug: string, label: string, Icon: typeof House, active = false) => (
    <a
      key={slug}
      className={'side-link ' + (active ? 'active' : '')}
      aria-current={active ? 'page' : undefined}
      href={href(slug)}
    >
      <Icon size={19} />
      {label}
    </a>
  );
  return (
    <div className="app-shell">
      <a className="skip" href="#main">
        {t('رفتن به محتوا', 'Skip to content')}
      </a>
      {open && (
        <button
          className="shade"
          tabIndex={-1}
          aria-label={t('بستن فهرست', 'Close menu')}
          onClick={() => setOpen(false)}
        />
      )}
      <aside ref={side} id="sidebar" className={'sidebar ' + (open ? 'shown' : '')}>
        <div className="brand-row">
          <Brand />
          <button
            className="mobile-only icon-button"
            aria-label={t('بستن', 'Close')}
            onClick={() => {
              setOpen(false);
              toggle.current?.focus();
            }}
          >
            <X />
          </button>
        </div>
        <nav aria-label={t('منوی اصلی', 'Main menu')}>
          <p className="nav-heading">{t('دانشنامه', 'Encyclopedia')}</p>
          {nav('', t('صفحهٔ اصلی', 'Home'), House, view === 'home')}
          {nav('articles', t('مقاله‌ها', 'Articles'), BookOpen, view === 'articles')}
          {nav(
            'questions',
            t('بانک سؤال', 'Question bank'),
            MessageSquareText,
            view === 'questions',
          )}
          {nav('openstax',t('کتابخانهٔ OpenStax','OpenStax library'),LibraryBig,view==='openstax')}
          {nav('study',t('آمادگی امتحان','Exam preparation'),GraduationCap,view==='study')}
          {nav('assessments',t('آزمون‌ها','Assessments'),ClipboardCheck,view==='assessments'||view==='test')}
          {nav('review-questions',t('مرور و غلط‌ها','Review mistakes'),Route,view==='review-questions')}
          {nav(
            'subjects',
            t('رشته‌ها و درس‌ها', 'Fields and courses'),
            Shapes,
            view === 'subjects'||view==='tag',
          )}
          {nav('paths',t('مسیرهای یادگیری','Learning paths'),Route,view==='paths'||view==='path'||view==='career'||view==='skill'||view==='competency'||view==='skills')}
          <p className="nav-heading next">{t('یادگیری و جامعه','Learn and connect')}</p>
          {nav('dashboard',t('داشبورد من','My dashboard'),ChartNoAxesCombined,view==='dashboard')}
          {user&&nav('profile/'+user.id,t('پروفایل من','My profile'),UserRound,view==='profile'&&path[1]===String(user.id))}
          {nav('classrooms',t('کلاس‌های من','Classrooms'),GraduationCap,view==='classrooms'||view==='classroom')}
          {nav('adaptive',t('یادگیری تطبیقی','Adaptive learning'),Sparkles,view==='adaptive')}
          {nav('forums',t('انجمن‌های علمی','Communities'),MessageSquareText,view==='forums'||view==='discussion')}
          {nav('community',t('دوستان و ارتباطات','Friends and connections'),Users,view==='community')}
          {nav('opportunities',t('فرصت‌ها','Opportunities'),BriefcaseBusiness,view==='opportunities'||view==='opportunity')}
          {nav('projects',t('بازار پروژه‌ها','Projects'),FolderOpen,view==='projects')}
          {nav('leaderboard',t('رتبه‌بندی','Leaderboard'),Trophy,view==='leaderboard')}
          <p className="nav-heading next">{t('مشارکت', 'Contribute')}</p>
          {nav('new', t('ارسال مطلب', 'Submit content'), SquarePen, view === 'new')}
          {nav('issues',t('ایرادها و پیشنهادها','Issues'),Flag,view==='issues'||view==='issue')}
          {nav('question-import',t('ورود گروهی سؤال','Batch import'),LibraryBig,view==='question-import')}
          {nav('diagram',t('طراحی مدار','Circuit studio'),Shapes,view==='diagram')}
          {nav('me', t('مشارکت‌های من', 'My contributions'), FolderOpen, view === 'me')}
          {user &&
            ['reviewer', 'admin'].includes(user.role) &&
            nav('review', t('صف بازبینی', 'Review queue'), ClipboardCheck, view === 'review')}
          {user&&['reviewer','admin'].includes(user.role)&&nav('reports',t('صف گزارش‌ها','Report queue'),Flag,view==='reports')}
          {user&&['reviewer','admin'].includes(user.role)&&nav('network-reports',t('گزارش‌های جامعه','Community reports'),Flag,view==='network-reports')}
          {user?.role === 'admin' &&
            nav('admin', t('مدیریت کاربران', 'Manage users'), ShieldCheck, view === 'admin')}
        </nav>
        <div className="side-bottom">
          {nav('guide', t('راهنمای مشارکت', 'Contributor guide'), CircleHelp, view === 'guide')}
          <span className="side-word" lang="en" dir="ltr">
            learnopen<span> / </span> {t('فارسی', 'English')}
          </span>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button
            ref={toggle}
            className="mobile-only icon-button"
            aria-expanded={open}
            aria-controls="sidebar"
            aria-label={t('منوی اصلی', 'Main menu')}
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <form className="top-search" action={href('search')} role="search">
            <button aria-label={t('جست‌وجو', 'Search')}>
              <Search size={18} />
            </button>
            <input
              ref={search}
              name="q"
              maxLength={200}
              aria-label={t('جست‌وجو در دانشنامه', 'Search encyclopedia')}
              defaultValue={query.q || ''}
              placeholder={t('جست‌وجو در لرن‌اوپن…', 'Search learnopen…')}
            />
            <kbd dir="ltr">Ctrl K</kbd>
          </form>
          <div className="head-tools">
            <button type="button" className="theme-toggle" aria-label={themeLabel} title={themeLabel} onClick={() => setTheme(isLight ? 'dark' : 'light')}>
              {isLight ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <a href={other} className="lang">
              <Languages size={17} />
              <span>{en ? 'فارسی' : 'EN'}</span>
            </a>
            <span className="vertical-rule" />
            <a className="account-link" href={href(user ? 'dashboard' : 'signin')}>
              {user ? <UserRound size={17} /> : <LogIn size={17} />}
              <span>{user ? user.name : t('ورود / ثبت‌نام', 'Sign in / Join')}</span>
            </a>
          </div>
        </header>
        <main id="main" className="main-inner">
          {children}
        </main>
        <footer>
          <a href={href('profile/1',{tab:'documents',project:'learnopen-software',space:'product'})}>{t('مستندات رسمی محصول','Product documentation')}</a>
          <span><bdi lang="en">learnopen · Learning for everyone</bdi></span>
          <a href={href('guide')}>
            {t('راهنمای مشارکت و مجوزها', 'Contributor guide and credits')}
          </a>
        </footer>
      </div>
    </div>
  );
}

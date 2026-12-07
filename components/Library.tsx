import { useState } from 'react';
import {
  BookOpen,
  LibraryBig,
  MessagesSquare,
  Shapes,
  Compass,
  SquarePen,
  MessageSquareText,
  SlidersHorizontal,
  GraduationCap,
} from 'lucide-react';
import { fields } from '../server/catalog.mjs';
import { circuitCourse } from '../server/courses.mjs';
import {
  useSite,
  Field,
  Chevron,
  ContentCard,
  Empty,
  Heading,
  iconMap,
  Pagination,
  type Card,
  type Page,
} from './shared';

function SectionHead({
  label,
  link,
  linkText,
  Icon,
}: {
  label: string;
  link: string;
  linkText: string;
  Icon: typeof BookOpen;
}) {
  const { href } = useSite();
  return (
    <div className="section-head">
      <h2>
        <Icon size={21} />
        {label}
      </h2>
      <a href={href(link)}>
        {linkText}
        <Chevron size={15} />
      </a>
    </div>
  );
}
export function Questions({ items }: { items: Card[] }) {
  const { href, t } = useSite();
  return (
    <div className="question-list">
      {items.map((row) => {
        const Icon = iconMap[row.field] || BookOpen;
        return (
          <a key={row.id} href={href('entry/' + row.id)}>
            <span className={'field-icon ' + row.field}>
              <Icon size={21} />
            </span>
            <div>
              <h3 dir="auto">{row.title}</h3>
              <small>
                <bdi>{row.course}</bdi> · <bdi>{row.topic}</bdi> · {t('طراح:','Author:')} <bdi>{row.creator_name||row.author}</bdi>
                {row.demo ? ' · ' + t('نمونه', 'Demo') : ''}
              </small>
            </div>
            <span className={'level ' + row.difficulty}>
              {
                (
                  {
                    easy: t('آسان', 'Easy'),
                    medium: t('متوسط', 'Intermediate'),
                    hard: t('دشوار', 'Advanced'),
                    unrated: t('سطح تعیین نشده', 'Unrated'),
                  } as Record<string, string>
                )[row.difficulty]
              }
            </span>
            <Chevron />
          </a>
        );
      })}
    </div>
  );
}
export function Home({ data }: { data: Page }) {
  const { t, href, number } = useSite();
  const counts = data.counts || [];
  return (
    <>
      <div className="crumb">
        <LibraryBig size={15} aria-hidden />
        {t('دانشنامه', 'Encyclopedia')}
        <Chevron size={13} />
        <strong>{t('صفحهٔ اصلی', 'Home')}</strong>
      </div>
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-label">
            <span />
            {t('دانش باز', 'Open knowledge')}
          </div>
          <h1>{t('یادگیری برای همه', 'Learning for everyone')}</h1>
          <p>
            {t(
              'مفاهیم را بفهمید، با حل مسئله تمرین کنید و دانش خود را در عمل به کار بگیرید.',
              'Understand concepts, practise with problems and put your knowledge into practice.',
            )}
          </p>
          <div className="hero-actions">
            <a className="button primary" href={href('articles')}>
              <Compass size={17} />
              {t('کاوش در مقاله‌ها', 'Explore articles')}
            </a>
            <a className="button white" href={href('new')}>
              <SquarePen size={16} />
              {t('ارسال مطلب', 'Contribute')}
            </a>
          </div>
        </div>
        <div className="hero-figure">
          <img
            src="/art/torus-wireframe.svg"
            alt={t('سطح سه‌بعدی چنبره با شبکهٔ مختصات', 'A torus plotted on coordinate axes')}
          />
          <span dir="ltr">
            Torus <i /> <bdi>{t('سطح چنبره', 'Parametric surface')}</bdi>
          </span>
        </div>
      </section>
      <a className="course-feature panel" href={href('course/'+circuitCourse.slug)}>
        <span className="field-icon electrical"><GraduationCap size={23}/></span>
        <span><strong>{t('مسیر یادگیری: مدار الکتریکی ۱','Learning path: Electric Circuits I')}</strong><small>{t('سرفصل منظم، درسنامه، ویدیو و تمرین با پاسخ','Structured chapters, articles, videos and worked exercises')}</small></span>
        <Chevron size={20}/>
      </a>
      <div className="quick-stats">
        {(
          [
            [
              BookOpen,
              counts.find((x) => x.kind === 'article')?.n || 0,
              t('مقالهٔ آموزشی', 'Study articles'),
            ],
            [
              MessageSquareText,
              counts.find((x) => x.kind === 'question')?.n || 0,
              t('سؤال با پاسخ', 'Solved questions'),
            ],
            [GraduationCap, data.courses || 0, t('درس دانشگاهی', 'Courses')],
            [Shapes, Object.keys(fields).length, t('رشتهٔ تحصیلی', 'Fields of study')],
          ] as const
        ).map(([Icon, n, label]) => (
          <div key={label}>
            <Icon size={21} />
            <span>
              <b>{number(n)}</b> {label}
            </span>
          </div>
        ))}
      </div>
      <section className="home-section">
        <SectionHead
          Icon={BookOpen}
          label={t('مقاله‌های برگزیده', 'Featured articles')}
          link="articles"
          linkText={t('همهٔ مقاله‌ها', 'All articles')}
        />
        <div className="cards">
          {data.featured?.map((c) => (
            <ContentCard key={c.id} card={c} />
          ))}
        </div>
        {!data.featured?.length && <Empty />}
      </section>
      <section className="home-section">
        <SectionHead
          Icon={MessagesSquare}
          label={t('تازه‌های بانک سؤال', 'Latest practice questions')}
          link="questions"
          linkText={t('همهٔ سؤال‌ها', 'All questions')}
        />
        <Questions items={data.questions || []} />
        {!data.questions?.length && <Empty />}
      </section>
    </>
  );
}
export function Listing({ data }: { data: Page }) {
  const { t, href, query, number } = useSite();
  const taxonomy = data.taxonomy || [];
  const [field, setField] = useState(query.field || ''),
    [course, setCourse] = useState(query.course || '');
  const courses = [
    ...new Set(taxonomy.filter((x) => !field || x.field === field).map((x) => x.course)),
  ];
  const topics = [
    ...new Set(
      taxonomy
        .filter((x) => (!field || x.field === field) && (!course || x.course === course))
        .map((x) => x.topic),
    ),
  ];
  const q = data.view === 'questions',
    mixed = data.view === 'search';
  return (
    <>
      <Heading
        description={
          q
            ? t(
                'سؤال‌ها را بر اساس درس و مبحث پیدا کنید و پاسخ تشریحی را بخوانید.',
                'Find a problem by course or topic and study its worked solution.',
              )
            : t(
                'در مجموعهٔ درس‌ها و مبحث‌های دانشنامه جست‌وجو کنید.',
                'Search the encyclopedia by field, course and topic.',
              )
        }
      >
        {mixed
          ? t('نتایج جست‌وجو', 'Search results')
          : q
            ? t('بانک سؤال', 'Question bank')
            : t('مقاله‌های دانشنامه', 'Encyclopedia articles')}
      </Heading>
      {q&&<a className="button primary" href={href('new',{kind:'question',field:query.field||'',course:query.course||'',topic:query.topic||''})}><SquarePen size={17}/>{t('طرح سؤال جدید','Create a question')}</a>}
      <form className="panel filters" action={href(data.view)}>{query.disciplines&&<input type="hidden" name="disciplines" value={query.disciplines}/>} {query.lessons&&<input type="hidden" name="lessons" value={query.lessons}/>}
        <label className="wide">
          {t('عبارت جست‌وجو', 'Search term')}
          <input name="q" defaultValue={query.q || ''} maxLength={200} />
        </label>
        <label>
          {t('رشته', 'Field')}
          <select
            name="field"
            value={field}
            onChange={(e) => {
              setField(e.target.value);
              setCourse('');
            }}
          >
            <option value="">{t('همهٔ رشته‌ها', 'All fields')}</option>
            {Object.keys(fields).map((f) => (
              <option key={f} value={f}>
                <Field id={f} />
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('درس', 'Course')}
          <select name="course" value={course} onChange={(e) => setCourse(e.target.value)}>
            <option value="">{t('همهٔ درس‌ها', 'All courses')}</option>
            {courses.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          {t('مبحث', 'Topic')}
          <select
            key={field + course}
            name="topic"
            defaultValue={topics.includes(query.topic) ? query.topic : ''}
          >
            <option value="">{t('همهٔ مبحث‌ها', 'All topics')}</option>
            {topics.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          {t('زبان محتوا', 'Content language')}
          <select name="language" defaultValue={query.language || ''}>
            <option value="">{t('همهٔ زبان‌ها', 'All languages')}</option>
            <option value="fa">فارسی</option>
            <option value="en">English</option>
          </select>
        </label>
        <div className="form-actions">
          <button className="button primary">
            <SlidersHorizontal size={16} />
            {t('اعمال فیلتر', 'Apply filters')}
          </button>
          <a href={href(data.view)}>{t('پاک کردن', 'Clear')}</a>
        </div>
      </form>
      {(query.disciplines||query.lessons)&&<div className="panel workspace-actions"><span>{t("فیلترهای طبقه‌بندی فعال‌اند؛ نتیجه‌ها بدون تکرار مقاله نمایش داده می‌شوند.","Classification filters are active; entries are not duplicated.")}</span><a className="button white" href={href("subjects")}>{t("تغییر طبقه‌بندی","Change classification")}</a><a className="text-link" href={href(data.view)}>{t("پاک کردن","Clear")}</a></div>}
      <p className="result-count">
        {number(data.total || 0)} {t('نتیجه', 'results')}
      </p>
      {!data.items?.length ? (
        <Empty />
      ) : q ? (
        <Questions items={data.items} />
      ) : (
        <div className="cards">
          {data.items.map((c) => (
            <ContentCard key={c.id} card={c} />
          ))}
        </div>
      )}
      <Pagination view={data.view} page={data.page!} total={data.total!} />
    </>
  );
}
export function Subjects({ data }: { data: Page }) {
  const { href, t, number } = useSite();
  return (
    <>
      <Heading
        description={t(
          'یک درس یا مبحث را انتخاب کنید تا مقاله‌ها و سؤال‌های مرتبط را ببینید.',
          'Choose a course or topic to find its articles and practice questions.',
        )}
      >
        {t('رشته‌ها و درس‌ها', 'Fields and courses')}
      </Heading>
      <div className="subject-grid">
        {Object.keys(fields).map((f) => {
          const rows = data.taxonomy!.filter((x) => x.field === f),
            Icon = iconMap[f] || BookOpen;
          return (
            <section className="panel subject" key={f}>
              <h2>
                <span className={'field-icon ' + f}>
                  <Icon />
                </span>
                <Field id={f} />
              </h2>
              {[...new Set(rows.map((x) => x.course))].map((c) => (
                <div key={c}>
                  <a className="course-link" href={f===circuitCourse.field&&c===circuitCourse.course?href('course/'+circuitCourse.slug):href('search', { field: f, course: c })}>
                    <bdi>{c}</bdi>
                    <Chevron />
                  </a>
                  <div className="chips">
                    {rows
                      .filter((x) => x.course === c)
                      .map((x) => (
                        <a
                          href={href('search', { field: f, course: c, topic: x.topic })}
                          key={x.topic}
                        >
                          <bdi>{x.topic}</bdi> · {number(x.n)}
                        </a>
                      ))}
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}

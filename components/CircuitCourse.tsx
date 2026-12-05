import { ArrowDownRight, BookOpen, Film, GraduationCap, ListChecks } from 'lucide-react';
import { CircuitEquivalentsLab } from './CircuitEquivalentsLab';
import { circuitCourse } from '../server/courses.mjs';
import { useSite, type Page, type Card } from './shared';

export function CircuitCourse({ data }: { data: Page }) {
  const { t, href, number } = useSite();
  const items = (data.items || []) as Card[];
  const articles = items.filter(x=>x.kind==='article');
  const questions = items.filter(x=>x.kind==='question');
  return <div className="course-page">
    <section className="panel course-hero">
      <div className="course-eyebrow"><GraduationCap size={19}/>{t('مهندسی برق · درس دانشگاهی','Electrical engineering · University course')}</div>
      <h1>{t('مدار الکتریکی ۱','Electric Circuits I')}</h1>
      <p>{t('از قوانین بنیادی تا تحلیل مدارهای مقاومتی، پاسخ گذرا و حالت ماندگار سینوسی. هر مبحث یک مقالهٔ مرجع، تمرین و منابع ویدیویی مرتبط دارد.','From circuit fundamentals to resistive networks, transients and sinusoidal steady state. Read shared concepts, practise and watch related lessons.')}</p>
      <div className="course-metrics"><span><BookOpen size={17}/>{number(articles.length)} {t('مقاله','articles')}</span><span><ListChecks size={17}/>{number(questions.length)} {t('تمرین','exercises')}</span><span><Film size={17}/>{t('آموزش ویدیویی','Video learning')}</span></div>
      <small>{t('ترتیب زیر یک مسیر پیشنهادی مقدماتی است؛ سرفصل‌ها را می‌توانید مستقل مطالعه کنید. محتوای پایلوت نمونه و قابل اصلاح است.','This is a suggested introductory path; topics can be read independently. Pilot content is editable and marked as demo.')}</small>
    </section>
    <section className="panel workspace-stack circuit-midterm"><h2>{t('آمادگی سریع میان‌ترم','Midterm sprint')}</h2><p>{t('ابتدا قرارداد توان و KCL/KVL، سپس ساده‌سازی و مدار غیرخطی، گره/ابره‌گره، مش/ابرمش، منابع وابسته و تونن را مرور کن. تمرین‌های جدید تألیفی و نمونه هستند، نه سؤال رسمی دانشگاه.','Review signs, KCL/KVL, resistive and nonlinear circuits, nodal/mesh analysis, dependent sources and equivalents. New practice is original, not an official exam.')}</p><div className="workspace-actions"><a className="button primary" href={href('study',{field:circuitCourse.field,course:circuitCourse.course,midterm:'1'})}>{t('شروع مسیر میان‌ترم','Start midterm study path')}</a><a className="button white" href={href('assessments',{field:circuitCourse.field,course:circuitCourse.course,midterm:'1'})}>{t('آزمون زمان‌دار میان‌ترم','Timed midterm test')}</a><a className="button white" href="#chapter-03">{t('روش‌های تحلیل و قضایا','Analysis and theorems')}</a><a className="button white" href="#chapter-01">{t('مبانی و مدار غیرخطی','Foundations and nonlinear circuits')}</a></div></section>
    {circuitCourse.chapters.map(chapter=><section className="panel course-chapter" key={chapter.id} id={"chapter-"+chapter.id}>
      <div className="course-chapter-title"><span>{chapter.id}</span><h2>{t(chapter.title,chapter.en)}</h2></div>
      {chapter.topics.map(topic=>{
        const pages=articles.filter(x=>x.topic===topic);
        const exercises=questions.filter(x=>x.topic===topic);
        return <div className="course-topic" key={topic}>
          <div className="course-topic-heading"><h3 dir="auto">{topic}</h3>{!pages.length&&<small>{t('در حال تکمیل','In preparation')}</small>}</div>
          {topic==='معادل تونن و نورتن'&&<CircuitEquivalentsLab/>}
          {pages.map(article=><a className="course-lesson-link" key={article.id} href={href('entry/'+article.id)}><BookOpen size={17}/><bdi>{article.title}</bdi><ArrowDownRight size={14}/></a>)}
          {!!exercises.length&&<details className="course-exercises"><summary>{number(exercises.length)} {t('تمرین با پاسخ تشریحی','worked exercise(s)')}</summary>
            {exercises.map(question=><a className="course-lesson-link" key={question.id} href={href('entry/'+question.id,{practice:'study',field:circuitCourse.field,course:circuitCourse.course,topic})}><ListChecks size={16}/><bdi>{question.title}</bdi><ArrowDownRight size={14}/></a>)}
          </details>}
        </div>;
      })}
    </section>)}
    <a className="button white" href={href('search',{field:circuitCourse.field,course:circuitCourse.course})}>{t('همهٔ مطالب و سؤالات این درس','All course articles and questions')}</a>
  </div>;
}

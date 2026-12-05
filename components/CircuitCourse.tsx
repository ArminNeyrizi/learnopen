import {BranchMap} from './LessonMap';
import {studyMap} from '../server/study-map.mjs';
import { ArrowDownRight, BookOpen, Film, GraduationCap, ListChecks } from 'lucide-react';
import { circuitCourse } from '../server/courses.mjs';
import { useSite, type Page, type Card } from './shared';

export function CircuitCourse({ data }: { data: Page }) {
  const { t, href, number, query, en } = useSite();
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
    <div id="course-map"><BranchMap title={t('مایندمپ مدار الکتریکی ۱','Circuits I mind map')} root={t('مدار الکتریکی ۱','Electric Circuits I')} initial={query.chapter} initialTopic={query.topic} list={query.view==='list'} branches={studyMap(circuitCourse.chapters, items).map(chapter=>({
      id:chapter.id,title:t(chapter.title,chapter.en),children:chapter.nodes.map((n,i)=>({id:String(i),title:n.topic,kind:'topic',topic:n.topic,lesson:n.lessons.length?href('entry/'+(n.lessons.find(x=>x.language===(en?'en':'fa'))??n.lessons[0]).id):undefined,exercise:n.exercises.length?href('entry/'+(n.exercises.find(x=>x.language===(en?'en':'fa'))??n.exercises[0]).id,{practice:'study',field:circuitCourse.field,course:circuitCourse.course,topic:n.topic}):undefined})),body:(selected,list)=>chapter.nodes.map(({topic,lessons,exercises})=><details className="learning-map-topic" key={topic+':'+(selected===topic)} open={selected===topic||list}>
        <summary><bdi>{topic}</bdi>{!lessons.length&&!exercises.length&&<small>{t('محتوای برنامه‌ریزی‌شده','Planned content')}</small>}</summary>
        {lessons.map(article=><a className="course-lesson-link" key={article.id} href={href('entry/'+article.id)}><BookOpen size={17}/><bdi>{article.title}</bdi><ArrowDownRight size={14}/></a>)}
        {exercises.map(question=><a className="course-lesson-link" key={question.id} href={href('entry/'+question.id,{practice:'study',field:circuitCourse.field,course:circuitCourse.course,topic})}><ListChecks size={16}/><bdi>{question.title}</bdi></a>)}
      </details>)
    }))}/></div>
    <section className="panel workspace-stack circuit-midterm"><h2>{t('آمادگی سریع میان‌ترم','Midterm sprint')}</h2><p>{t('ابتدا قرارداد توان و KCL/KVL، سپس ساده‌سازی و مدار غیرخطی، گره/ابره‌گره، مش/ابرمش، منابع وابسته و تونن را مرور کن. تمرین‌های جدید تألیفی و نمونه هستند، نه سؤال رسمی دانشگاه.','Review signs, KCL/KVL, resistive and nonlinear circuits, nodal/mesh analysis, dependent sources and equivalents. New practice is original, not an official exam.')}</p><div className="workspace-actions"><a className="button primary" href={href('study',{field:circuitCourse.field,course:circuitCourse.course,midterm:'1'})}>{t('شروع مسیر میان‌ترم','Start midterm study path')}</a><a className="button white" href={href('assessments',{field:circuitCourse.field,course:circuitCourse.course,midterm:'1'})}>{t('آزمون زمان‌دار میان‌ترم','Timed midterm test')}</a><a className="button white" href={href('course/'+circuitCourse.slug,{chapter:'03'})+'#course-map'}>{t('روش‌های تحلیل و قضایا','Analysis and theorems')}</a><a className="button white" href={href('course/'+circuitCourse.slug,{chapter:'01'})+'#course-map'}>{t('مبانی و مدار غیرخطی','Foundations and nonlinear circuits')}</a></div></section>
    <a className="button white" href={href('search',{field:circuitCourse.field,course:circuitCourse.course})}>{t('همهٔ مطالب و سؤالات این درس','All course articles and questions')}</a>
  </div>;
}

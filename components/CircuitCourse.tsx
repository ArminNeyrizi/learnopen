import {BranchMap} from './LessonMap';
import {studyMap} from '../server/study-map.mjs';
import { ArrowDownRight, BookOpen, Film, GraduationCap, ListChecks } from 'lucide-react';
import { useSite, type Page, type Card } from './shared';

export function CourseView({ data }: { data: Page }) {
  const { t, href, number, query, en } = useSite();
  const course=data.syllabus!;
  const items = (data.items || []) as Card[];
  const articles = items.filter(x=>x.kind==='article');
  const questions = items.filter(x=>x.kind==='question');
  return <div className="course-page">
    <section className="panel course-hero">
      <div className="course-eyebrow"><GraduationCap size={19}/>{t(...course.label)}</div>
      <h1>{t(...course.title)}</h1>
      <p>{t(...course.description)}</p>
      <div className="course-metrics"><span><BookOpen size={17}/>{number(articles.length)} {t('مقاله','articles')}</span><span><ListChecks size={17}/>{number(questions.length)} {t('تمرین','exercises')}</span><span><Film size={17}/>{t('آموزش ویدیویی','Video learning')}</span></div>
      <small>{t(...course.notice)}</small>
    </section>
    <div id="course-map"><BranchMap title={t(...course.mapTitle)} root={t(...course.title)} initial={query.chapter} initialTopic={query.topic} list={query.view==='list'} branches={studyMap(course.chapters, items).map(chapter=>({
      id:chapter.id,title:t(chapter.title,chapter.en),children:chapter.nodes.map((n,i)=>({id:String(i),title:n.topic,kind:'topic',topic:n.topic,lesson:n.lessons.length?href('entry/'+(n.lessons.find(x=>x.language===(en?'en':'fa'))??n.lessons[0]).id):undefined,exercise:n.exercises.length?href('entry/'+(n.exercises.find(x=>x.language===(en?'en':'fa'))??n.exercises[0]).id,{practice:'study',field:course.field,course:course.course,topic:n.topic}):undefined})),body:(selected,list)=>chapter.nodes.map(({topic,lessons,exercises})=><details className="learning-map-topic" key={topic+':'+(selected===topic)} open={selected===topic||list}>
        <summary><bdi>{topic}</bdi>{!lessons.length&&!exercises.length&&<small>{t('محتوای برنامه‌ریزی‌شده','Planned content')}</small>}</summary>
        {lessons.map(article=><a className="course-lesson-link" key={article.id} href={href('entry/'+article.id)}><BookOpen size={17}/><bdi>{article.title}</bdi><ArrowDownRight size={14}/></a>)}
        {exercises.map(question=><a className="course-lesson-link" key={question.id} href={href('entry/'+question.id,{practice:'study',field:course.field,course:course.course,topic})}><ListChecks size={16}/><bdi>{question.title}</bdi></a>)}
      </details>)
    }))}/></div>
    {!!course.review && <section className="panel workspace-stack circuit-midterm"><h2>{t('آمادگی سریع میان‌ترم','Midterm sprint')}</h2><p>{t(...course.review)}</p><div className="workspace-actions"><a className="button primary" href={href('study',{field:course.field,course:course.course,midterm:'1'})}>{t('شروع مسیر میان‌ترم','Start midterm study path')}</a><a className="button white" href={href('assessments',{field:course.field,course:course.course,midterm:'1'})}>{t('آزمون زمان‌دار میان‌ترم','Timed midterm test')}</a>{course.shortcuts.map(link=><a key={link.chapter} className="button white" href={href('course/'+course.slug,{chapter:link.chapter})+'#course-map'}>{t(...link.title)}</a>)}</div></section>}
    <a className="button white" href={href('search',{field:course.field,course:course.course})}>{t('همهٔ مطالب و سؤالات این درس','All course articles and questions')}</a>
  </div>;
}

import {IssuesView,IssueView} from '../components/Issues';
import {DiagramStudio,QuestionImport} from '../components/AuthoringTools';
import {QuestionBank,AssessmentView,TestView,ReviewQuestionsView} from '../components/Assessments';
import {StudyView} from '../components/Study';
import {OpenStaxLibrary} from '../components/OpenStaxLibrary';
import Head from 'next/head';
import type { GetServerSideProps } from 'next';
import { requestDatabase,isStaging } from '../server/runtime.mjs';
import { viewer } from '../server/auth.mjs';
import { loadPage } from '../server/queries.mjs';
import { renderMarkdown, renderQuestionMarkdown, renderArticleBlocks } from '../server/render.mjs';
import { quizOf } from '../server/practice-review.mjs';
import { Problem } from '../server/errors.mjs';
import { Site, Heading, type Page, type Query, type User } from '../components/shared';
import Shell from '../components/Shell';
import { Home, Listing } from '../components/Library';
import {KnowledgeExplorer,TagView} from '../components/KnowledgeExplorer';
import {LearningExplorer,AcademicPathView} from '../components/LearningExplorer';
import { Gate, Auth, Editor } from '../components/Forms';
import { Reading, ActivityView, Guide } from '../components/Reading';
import { CourseView } from '../components/CircuitCourse';
import { DashboardView,CommunityView,PathsView,ReportsView,LeaderboardView } from '../components/Social';
import { ProfileView } from '../components/Profile';
import { ClassroomView,ClassroomsView,AdaptiveView } from '../components/Classroom';
import { ForumsView,DiscussionView,NetworkReportsView } from '../components/Network';
import {MarketplaceView,OpportunityView} from '../components/Marketplace';
import {CareerView,SkillsView,SkillView,CompetencyView} from '../components/Career';

type Props = { data: Page; en: boolean; user: User | null; path: string[]; query: Query; demoMode?: boolean };
export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const segments = Array.isArray(ctx.params?.route) ? ctx.params.route : [];
  const en = segments[0] === 'en';
  const path = ['fa', 'en'].includes(segments[0]) ? segments.slice(1) : segments;
  const query = Object.fromEntries(
    Object.entries(ctx.query).filter(([k, v]) => k !== 'route' && typeof v === 'string'),
  ) as Query;
  const demoMode = isStaging() || (process.env.UNIPEDIA_DEMO_MODE==='1' && !process.env.UNIPEDIA_DATABASE_URL && !process.env.VERCEL);
  if(demoMode)ctx.res.setHeader('X-Robots-Tag','noindex, nofollow');
  const db = await requestDatabase();
  const user = (await viewer(db, ctx.req)) as User | null;
  ctx.res.setHeader('Cache-Control', 'private, no-store');
  ctx.res.setHeader('Vary', 'Cookie');
  try {
    const data = (await loadPage(
      db,
      path,
      { ...query, ui: en ? 'en' : 'fa' },
      user,
    )) as unknown as Page;
    if (data.item && ['entry', 'revision'].includes(data.view)) {
      const locale = en ? 'en' : 'fa';
      const terms = Array.from(
        new Set(
          Array.from(
            (data.item.body + ' ' + data.item.solution).matchAll(/\[\[([^\[\]\n]{1,120})\]\]/g),
            (m) => m[1].trim(),
          ),
        ),
      ).slice(0, 100);
      const concepts = new Map<string, string>();
      if (terms.length) {
        const rows = await db
          .prepare(
            "SELECT e.id,r.title FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='article' AND r.title IN (" +
              terms.map(() => '?').join(',') +
              ') ORDER BY e.id DESC',
          )
          .all(...terms);
        for (const row of rows) concepts.set(String(row.title), '/' + locale + '/entry/' + row.id);
      }
      const item=data.item;
      const render=(value:string)=>item.kind==='question'
        ?renderQuestionMarkdown(value,{locale,concepts,revisionId:item.id,hasImage:/^image\.(png|jpe?g)$/i.test(item.filename||'')})
        :renderMarkdown(value,{locale,concepts});
      if(item.kind==='article')item.articleBlocks=renderArticleBlocks(item.body,{locale,concepts});
      else item.html=render(item.body);
      item.solutionHtml=render(item.solution);
      if(item.kind==='question'){
        const quiz=quizOf(item.quiz);
        if(quiz){item.choicesHtml=quiz.choices.map(render);if(quiz.passage)item.passageHtml=render(quiz.passage);}
      }
    }
    return { props: { data, en, user, path, query, demoMode } };
  } catch (error) {
    if (!(error instanceof Problem)) throw error;
    ctx.res.statusCode = error.status;
    return {
      props: {
        data: { view: error.status === 404 ? 'missing' : 'forbidden' },
        demoMode,
        en,
        user,
        path,
        query,
      },
    };
  }
};
export default function learnopen(props: Props) {
  const { data, en } = props;
  const v = data.view;
  const titles: Record<string, [string, string]> = {
    home: ['دانشنامهٔ دانشگاهی', 'Academic encyclopedia'],
    articles: ['مقاله‌ها', 'Articles'],
    openstax: ['کتابخانهٔ OpenStax','OpenStax library'],
    questions: ['بانک سؤال', 'Question bank'],
    study: ['آمادگی امتحان','Exam preparation'],
    assessments:['آزمون‌های من','My assessments'],test:['آزمون','Test'],'review-questions':['دفترچه اشتباهات','Error notebook'],issues:['ایرادها','Issues'],issue:['ایراد','Issue'],diagram:['طراحی مدار','Circuit diagram studio'],'question-import':['ورود گروهی سؤال','Batch import'],
    subjects: ['رشته‌ها و درس‌ها', 'Fields and courses'],
    course: data.syllabus?.title || ['درس','Course'],
    paths:['مسیرهای یادگیری','Learning paths'],path:['مسیر یادگیری','Learning path'],dashboard:['داشبورد یادگیری','Learning dashboard'],community:['جامعه و دوستان','Community and friends'],leaderboard:['رتبه‌بندی','Leaderboard'],reports:['صف گزارش‌ها','Report queue'],
    classrooms:['کلاس‌های من','My classrooms'],classroom:['کلاس','Classroom'],adaptive:['یادگیری تطبیقی','Adaptive learning'],forums:['انجمن‌های علمی','Communities'],discussion:['گفت‌وگو','Discussion'],opportunities:['فرصت‌ها','Opportunities'],'network-reports':['گزارش‌های جامعه','Community reports'],
    projects:['پروژه‌ها','Projects'],opportunity:['فرصت','Opportunity'],career:['مسیر شغلی','Career path'],skills:['مهارت‌ها','Skills'],skill:['مهارت','Skill'],competency:['شایستگی','Competency'],
    search: ['نتایج جست‌وجو', 'Search results'],
    new: ['ارسال مطلب', 'Submit content'],
    review: ['صف بازبینی', 'Review queue'],
    admin: ['مدیریت کاربران', 'Manage users'],
    signin: ['ورود', 'Sign in'],
    signup: ['ساخت حساب', 'Create account'],
    me: ['مشارکت‌های من', 'My contributions'],
    guide: ['راهنمای مشارکت', 'Contributor guide'],
    forbidden: ['دسترسی محدود', 'Access restricted'],
    missing: ['صفحه پیدا نشد', 'Page not found'],
    gate: ['ورود به حساب', 'Sign in'],
  };
  // SEO attribution follows published content; independent contributors retain their own names.
  const doc = v === 'profile' ? data.profileDocuments?.selected : null;
  const isOfficialDoc = data.profileDocuments?.space?.id === 1;
  const isAISDoc = data.profileDocuments?.space?.id === 2;
  const seoCurator = !props.demoMode && doc && isAISDoc && doc.html.includes('Curated by: Armin') ? 'Armin' : undefined;
  const isPublishedEntry = v === 'entry' && data.item && !data.item.demo;
  const seoAuthor = !props.demoMode
    ? (doc ? (isOfficialDoc && doc.html.includes('Author: Armin') ? 'Armin' : data.profile?.name)
      : isPublishedEntry ? data.item?.author : v === 'home' ? 'Armin' : undefined)
    : undefined;
  const seoDescription = doc?.summary || (isPublishedEntry ? data.item?.summary : undefined);
  const title = doc?.title || (data.ontology?.selected?(en?data.ontology.selected.en:data.ontology.selected.title):undefined) || data.careerData?.skill?.title || data.careerData?.competency?.title || data.careerData?.career?.title || data.issues?.issue?.title || data.testData?.title || data.network?.opportunity?.title || data.classroom?.title || data.network?.post?.title || data.item?.title || data.profile?.name || (titles[v] || titles.home)[en ? 1 : 0];
  let content;
  if (v === 'home') content = <Home data={data} />;
  else if (v==='openstax') content=<OpenStaxLibrary key={data.library?.book?.slug||'catalog'} data={data.library!}/>;
  else if (v==='questions')content=<QuestionBank data={data}/>;
  else if (v==='study')content=<StudyView data={data}/>;
  else if(v==='assessments')content=<AssessmentView data={data}/>;
  else if(v==='test')content=<TestView data={data}/>;
  else if(v==='review-questions')content=<ReviewQuestionsView data={data}/>;
  else if(v==='issues')content=<IssuesView data={data}/>;
  else if(v==='issue')content=<IssueView data={data}/>;
  else if(v==='diagram')content=<DiagramStudio/>;
  else if(v==='question-import')content=<QuestionImport/>;
  else if (['articles', 'search'].includes(v)) content = <Listing data={data} />;
  else if (v === 'subjects') content = <KnowledgeExplorer data={data} />;
  else if (v === 'tag') content = <TagView data={data} />;
  else if (v === 'course') content = <CourseView data={data} />;
  else if(v==='paths')content=<LearningExplorer data={data}/>;
  else if(v==='path')content=<AcademicPathView data={data}/>;
  else if(v==='dashboard')content=<DashboardView data={data}/>;
  else if(v==='classrooms')content=<ClassroomsView data={data}/>;
  else if(v==='classroom')content=<ClassroomView data={data}/>;
  else if(v==='adaptive')content=<AdaptiveView data={data}/>;
  else if(v==='forums')content=<ForumsView data={data}/>;
  else if(v==='discussion')content=<DiscussionView data={data}/>;
  else if(v==='opportunities'||v==='projects')content=<MarketplaceView data={data}/>;
  else if(v==='opportunity')content=<OpportunityView data={data}/>;
  else if(v==='career')content=<CareerView data={data}/>;
  else if(v==='skills')content=<SkillsView data={data}/>;
  else if(v==='skill')content=<SkillView data={data}/>;
  else if(v==='competency')content=<CompetencyView data={data}/>;
  else if(v==='network-reports')content=<NetworkReportsView data={data}/>;
  else if(v==='community')content=<CommunityView data={data}/>;
  else if(v==='leaderboard')content=<LeaderboardView data={data}/>;
  else if(v==='reports')content=<ReportsView data={data}/>;
  else if (['entry', 'history', 'revision'].includes(v)) content = <Reading data={data} />;
  else if (['new', 'edit'].includes(v)) content = <Editor data={data} />;
  else if (v === 'profile') content = <ProfileView data={data}/>;
  else if (['me', 'admin', 'review'].includes(v)) content = <ActivityView data={data} />;
  else if (v === 'signin' || v === 'signup') content = <Auth signup={v === 'signup'} />;
  else if (v === 'gate') content = <Gate next={data.next} />;
  else if (v === 'guide') content = <Guide data={data} />;
  else
    content = (
      <div className="panel">
        <Heading>
          {v === 'missing'
            ? en
              ? 'Page not found'
              : 'صفحه پیدا نشد'
            : en
              ? 'Access restricted'
              : 'دسترسی محدود است'}
        </Heading>
        <a href={en ? '/en' : '/fa'}>{en ? 'Back to encyclopedia' : 'بازگشت به دانشنامه'}</a>
      </div>
    );
  return (
    <Site.Provider value={props}>
      <Head>
        <title>
          {title} | {en ? 'learnopen' : 'لرن‌اوپن'}
        </title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content={seoDescription || (
            en
              ? 'A collaborative encyclopedia for university study.'
              : 'دانشنامهٔ مشارکتی دانشگاهی، مقاله‌های درسی و بانک سؤال با پاسخ تشریحی.'
          )}
        />
        {seoAuthor && <meta name="author" content={seoAuthor} />}
        {seoCurator && <meta name="editor" content={seoCurator} />}
        {seoCurator && doc && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({'@context':'https://schema.org','@type':'TechArticle',headline:doc.title,description:doc.summary,editor:{'@type':'Person',name:seoCurator},publisher:{'@type':'Organization',name:'AIS'}}).replace(/</g,'\\u003c')}} />}
        {!props.demoMode && (v === 'home' || (doc && isOfficialDoc)) && <meta name="creator" content="Armin" />}
        {!props.demoMode && doc && isOfficialDoc && seoAuthor === 'Armin' && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: doc.title,
          description: doc.summary,
          author: {'@type': 'Person', name: 'Armin'},
          publisher: {'@type': 'Organization', name: 'learnopen'},
        }).replace(/</g, '\\u003c')}} />}
        <link rel="icon" href="/icon.svg" />
      </Head>
      <Shell view={v}>{props.demoMode&&<div role="note" style={{padding:'10px 14px',marginBottom:16,border:'1px solid var(--line-strong)',borderRadius:8,background:'var(--warning-bg)',color:'var(--warning-ink)',fontSize:13}}><strong>{en?'DEMO / STAGING — Synthetic data':'محیط آزمایشی — داده مصنوعی'}</strong> · {en?'No real accounts, classes or job listings.':'حساب‌ها، کلاس‌ها و فرصت‌ها واقعی نیستند؛ اطلاعات واقعی یا محرمانه وارد نکنید.'}</div>}{content}</Shell>
    </Site.Provider>
  );
}

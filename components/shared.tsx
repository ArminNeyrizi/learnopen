import type {PracticeStats,QuestionSource,ReviewQuestions,AssessmentData,TestData,IssueData,StudyData,QuestionNavigationData} from './assessment-types';
import type {OntologyData,EntryTag,LearningPlan} from './ontology-types';
import type {CareerData} from './career-types';
import { createContext, useContext } from 'react';
import type { DocumentSpace, ProfileDocumentData } from './ProfileDocuments';
import type { ClassSummary,ClassData,AdaptiveData,NetworkData } from './classroom-types';
import type { EntryActivity, Dashboard, Board, Community, ProfileSocial, LearningPath, PathSection } from './social-types';
import {
  Activity,
  Atom,
  Zap,
  Braces,
  ChartNoAxesCombined,
  Sigma,
  BookOpen,
  Layers3,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { fields, art } from '../server/catalog.mjs';

export type User = { id: number; name: string; role: string; bio: string; email?: string };
export type Card = {
  id: number;
  revisionId: number;
  kind: string;
  demo: number;
  title: string;
  summary: string;
  field: string;
  course: string;
  topic: string;
  language: string;
  difficulty: string;
  has_quiz?:number;
  track?:string;
  exam_year?:number|null;
  source_kind?:string|null;
  source_label?:string|null;
  author_id: number;
  author: string;
  creator_id?: number;
  creator_name?: string;
  reviewed_at: string;
  created_at: string;
};
export type Revision = Card & {
  quiz?:string;
  choicesHtml?:string[];
  passageHtml?:string;
  entry_id: number;
  current_id: number | null;
  base_id: number | null;
  body: string;
  solution: string;
  refs: string;
  status: string;
  feedback: string;
  reviewer: string | null;
  filename: string | null;
  html?: string;
  articleBlocks?: ({kind:'mind-map';spec:import('../lib/authored-mind-map.mjs').AuthoredMindMap}|{kind:'html';html:string}|{kind:'interactive';spec:{type:'circuit-equivalents';version:number;state:{voltage:number;r1:number;r2:number;load:number}}})[];
  solutionHtml?: string;
};
export type Taxon = { field: string; course: string; topic: string; n: number };
export type Query = Record<string, string>;
type Pair=[string,string];
type Syllabus={
  slug:string; field:string; course:string; title:Pair; label:Pair; description:Pair;
  notice:Pair; mapTitle:Pair; review:Pair; preset:Pair; scope:Pair;
  chapters:{id:string;title:string;en:string;topics:string[]}[];
  shortcuts:{chapter:string;title:Pair}[];
};
export type Page = {
  syllabus?:Syllabus;
  courseLinks?:Syllabus[];
  courseSlug?:string;
  labCopy?:Pair[];
  pathOptions?:{slug:string;title:string;en:string}[];
  guideCopy?:{title:Pair;sections:{heading:Pair;text:Pair}[]};
  homeCopy?:{label:Pair;title:Pair;intro:Pair;alt:Pair;caption:Pair;figure:string;image:string;featureTitle:Pair;featureText:Pair};
  library?:import('./OpenStaxLibrary').LibraryData;
  view: string;
  item?: Revision;
  current?: Revision | null;
  base?: Revision | null;
  events?: { action: string; note: string; created_at: string; name: string }[];
  featured?: Card[];
  questions?: Card[];
  items?: any[];
  profile?: User & {created_at?:string};
  profileDetails?: {appearance:{headline:string;accent:string;has_avatar:number;show_connections:number};counts:{articles:number;questions:number;edits:number;likes:number};fields:{field:string;n:number}[];friendsCount:number|null;friends:{id:number;name:string;has_avatar:number;accent:string}[]};
  profileTab?: string;
  documentSpaces?: DocumentSpace[];
  profileDocuments?: ProfileDocumentData;
  related?: Card[];
  lessonMap?: {slug:string;chapter:{id:string;title:string;en:string};previous:Card|null;next:Card|null;exercise:Card|null}|null;
  history?: { id: number; title: string; author: string; reviewed_at: string }[];
  taxonomy?: Taxon[];
  counts?: { kind: string; n: number }[];
  courses?: number;
  total?: number;
  page?: number;
  status?: string;
  next?: string;
  entryActivity?: EntryActivity;
  profileSocial?: ProfileSocial;
  dashboard?: Dashboard;
  classes?:ClassSummary[];
  classroom?:ClassData;
  adaptive?:AdaptiveData;
  network?:NetworkData;
  careerData?:CareerData;
  ontology?:OntologyData;
  ontologyTags?:EntryTag[];
  learningPlan?:LearningPlan;
  skillChecked?:boolean;
  questionStats?:PracticeStats|null;
  study?:StudyData;
  questionNavigation?:QuestionNavigationData|null;
  questionSource?:QuestionSource|null;
  reviewQuestions?:ReviewQuestions;
  assessment?:AssessmentData;
  testData?:TestData;
  issues?:IssueData;
  leaderboard?: Board;
  community?: Community;
  paths?: LearningPath[];
  learningPath?: LearningPath;
  pathSections?: PathSection[];
};
export const Site = createContext({
  en: false,
  user: null as User | null,
  query: {} as Query,
  path: [] as string[],
});
export function useSite() {
  const state = useContext(Site);
  const t = (fa: string, en: string) => (state.en ? en : fa);
  const href = (page = '', params: Query = {}) => {
    const args = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    return (
      '/' +
      (state.en ? 'en' : 'fa') +
      (page ? '/' + page : '') +
      (args.size ? '?' + args.toString() : '')
    );
  };
  return {
    ...state,
    t,
    href,
    number: (n: number) => new Intl.NumberFormat(state.en ? 'en' : 'fa').format(n),
    date: (s: string) =>
      s
        ? new Intl.DateTimeFormat(state.en ? 'en-GB' : 'fa-IR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          }).format(new Date(s.replace(' ', 'T') + 'Z'))
        : '',
  };
}
export function Chevron({ size = 16 }: { size?: number }) {
  const { en } = useSite();
  const Icon = en ? ChevronRight : ChevronLeft;
  return <Icon size={size} aria-hidden />;
}
export const iconMap: Record<string, typeof Activity> = {
  math: Sigma,
  physics: Atom,
  computing: Braces,
  statistics: ChartNoAxesCombined,
  electrical: Zap,
};
export function Field({ id }: { id: string }) {
  const { en } = useSite();
  return <>{(fields as Record<string, string[]>)[id]?.[en ? 1 : 0] || id}</>;
}
export function Role({ role }: { role: string }) {
  const { t } = useSite();
  return (
    <>
      {
        (
          {
            student: t('دانشجو', 'Student'),
            contributor: t('مشارکت‌کننده', 'Contributor'),
            reviewer: t('بازبین', 'Reviewer'),
            admin: t('مدیر', 'Administrator'),
          } as Record<string, string>
        )[role]
      }
    </>
  );
}
export function Status({ value }: { value: string }) {
  const { t } = useSite();
  return (
    <span className={'status ' + value}>
      {
        (
          {
            approved: t('منتشرشده', 'Published'),
            pending: t('در انتظار بازبینی', 'Pending review'),
            rejected: t('ردشده', 'Rejected'),
            changes: t('نیاز به اصلاح', 'Changes requested'),
          } as Record<string, string>
        )[value]
      }
    </span>
  );
}
export function Heading({
  children,
  description,
}: {
  children: React.ReactNode;
  description?: string;
}) {
  return (
    <div className="page-heading">
      <h1>{children}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}
export function Empty() {
  const { t } = useSite();
  return (
    <div className="empty">
      <Layers3 size={28} />
      <p>{t('موردی برای نمایش وجود ندارد.', 'No items to display.')}</p>
    </div>
  );
}
export function ContentCard({ card }: { card: Card }) {
  const { t, href } = useSite();
  const Icon = iconMap[card.field] || BookOpen;
  return (
    <a className="article-card" href={href('entry/' + card.id)}>
      <div className={'cover ' + card.field}>
        {Object.hasOwn(art,card.field) && <img
          src={'/art/' + (art as Record<string, string>)[card.field] + (card.field === 'electrical' ? '.svg' : '.png')}
          alt=""
          loading="lazy"
        />}
        <span className="cover-label">
          <Icon size={14} />
          <Field id={card.field} />
        </span>
      </div>
      <div className="card-copy" dir="auto">
        <h3>{card.title}</h3>
        <p>{card.summary}</p>
      </div>
      <div className="card-meta">
        <span>
          <BookOpen size={14} />
          <bdi>{card.course}</bdi>
        </span>
        <span className="card-author"><bdi>{card.creator_name||card.author}</bdi></span>
        {card.demo === 1 && <small>{t('نمونه', 'Demo')}</small>}
      </div>
    </a>
  );
}
export function Pagination({ page, total, view }: { page: number; total: number; view: string }) {
  const { t, href, query, number } = useSite();
  if (total <= 18 && page === 1) return null;
  return (
    <nav className="pager">
      {page > 1 && (
        <a href={href(view, { ...query, page: String(page - 1) })}>
          {t('صفحهٔ قبل', 'Previous page')}
        </a>
      )}
      <span>
        {number(page)} / {number(Math.max(1, Math.ceil(total / 18)))}
      </span>
      {page * 18 < total && (
        <a href={href(view, { ...query, page: String(page + 1) })}>{t('صفحهٔ بعد', 'Next page')}</a>
      )}
    </nav>
  );
}

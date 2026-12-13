import {assessmentPage} from './assessment.mjs';
import {openstaxLibrary} from './openstax.mjs';
import {issuePage} from './issues.mjs';
import {practiceStats} from './practice-review.mjs';
import {sourceFor} from './question-import.mjs';
import {ontologyDirectory,entryTags} from './ontology.mjs';
import {catalogScope} from './catalog-scope.mjs';
import {studyPage,questionNavigation} from './question-study.mjs';
import {learningPlans,skillCheck} from './learning-plans.mjs';
import { isReviewer } from './catalog.mjs';
import { requireThat } from './errors.mjs';
import {pathChoices} from './learning-paths.mjs';
import { lessonStep } from './study-map.mjs';
import { entryActivity, profileSocial, loadSocialPage } from './social.mjs';
import { profileDetails } from './profile.mjs';
import { publishedSpaces, profileDocuments } from './documents.mjs';
import { classViews,classList,classPage,adaptivePage } from './classroom.mjs';
import { networkViews,networkPage,classDiscussion } from './network.mjs';
import {careerPage} from './career-market.mjs';

const listColumns =
  'e.id,e.kind,e.demo,r.id AS revisionId,r.title,r.summary,r.field,r.course,r.topic,r.language,r.difficulty,CASE WHEN length(r.quiz)>0 THEN 1 ELSE 0 END AS has_quiz,r.author_id,u.name AS author,e.creator_id,cu.name AS creator_name,r.reviewed_at,r.created_at';
const listing =
  ' FROM entries e JOIN revisions r ON r.id=e.current_id JOIN users u ON u.id=r.author_id JOIN users cu ON cu.id=e.creator_id ';
const details =
  'SELECT r.*,e.kind,e.demo,e.current_id,e.creator_id,cu.name AS creator_name,u.name AS author,v.name AS reviewer,f.filename FROM revisions r JOIN entries e ON r.entry_id=e.id JOIN users u ON u.id=r.author_id JOIN users cu ON cu.id=e.creator_id LEFT JOIN users v ON v.id=r.reviewer_id LEFT JOIN files f ON f.id=r.file_id ';
export async function authorizedRevision(db, id, user) {
  const row = await db.prepare(details + 'WHERE r.id=?').get(id);
  requireThat(
    row && (row.status === 'approved' || row.author_id === user?.id || isReviewer(user?.role)),
    'missing',
    404,
  );
  return row;
}
export async function catalog(db, query = {}, kind = null) {
  const {where,args,questionJoin}=catalogScope(query,kind,db.catalog);
  const page = Math.min(100000, Math.max(1, parseInt(query.page, 10) || 1));
  const n = (await db.prepare('SELECT count(*) AS n' + listing + questionJoin + where).get(...args)).n;
  const items = await db
    .prepare(
      'SELECT ' +
        listColumns + (kind==='question'?",COALESCE(qs.track,'general') AS track,qs.exam_year,qs.source_kind,qs.source_label":"") +
        listing + questionJoin +
        where +
        ' ORDER BY r.reviewed_at DESC,r.id DESC LIMIT 18 OFFSET ?',
    )
    .all(...args, (page - 1) * 18);
  return { items, page, total: n };
}
async function taxonomy(db) {
  return await db
    .prepare(
      'SELECT r.field,r.course,r.topic,count(*) AS n' +
        listing +
        ' GROUP BY r.field,r.course,r.topic ORDER BY r.field,r.course,r.topic',
    )
    .all();
}
async function publicHistory(db, entryId) {
  return await db
    .prepare(
      "SELECT r.id,r.title,r.reviewed_at,r.author_id,u.name AS author FROM revisions r JOIN users u ON u.id=r.author_id WHERE r.entry_id=? AND r.status='approved' ORDER BY r.reviewed_at DESC,r.id DESC",
    )
    .all(entryId);
}
export async function loadPage(db,path,query,user){
  const page=await resolvePage(db,path,query,user);
  const cat=db.catalog;
  if(!cat)return page;
  if(page.view==='home')return {...page,homeCopy:cat.pages.home,syllabus:cat.featured};
  if(page.view==='guide')return {...page,guideCopy:cat.pages.guide};
  if(['questions','assessments','study'].includes(page.view))return {...page,syllabus:cat.featured};
  if(page.view==='tag')return {...page,courseLinks:cat.courses.filter(c=>c.slug===path[1])};
  if(page.view==='path')return {...page,courseLinks:cat.courses.filter(c=>c.path===path[1])};
  if(page.view==='dashboard')return {...page,pathOptions:pathChoices(cat)};
  if(page.item){
    const course=cat.getCourse(page.item.field,page.item.course);
    if(course)page.courseSlug=course.slug;
    if(page.item.kind==='article' && page.item.body?.includes('interactive'))page.labCopy=cat.pages['circuit-equivalents'].copy;
  }
  return page;
}
async function resolvePage(db, path, query, user) {
  const [view = 'home', idText] = path;
  const id = Number(idText) || 0;
  if(view==='openstax')return {view,library:await openstaxLibrary(db,idText)};
  const protectedViews = ['new', 'edit', 'review', 'me', 'admin', 'dashboard', 'community', 'reports','test','review-questions','question-import'];
  if ((protectedViews.includes(view)||classViews.includes(view)||view==='network-reports') && !user) return { view: 'gate', next: path.join('/') };
  if(view==='study')return {view,study:await studyPage(db,query,user)};
  if(['assessments','test','review-questions'].includes(view))return assessmentPage(db,view,path,query,user);
  if(['issues','issue'].includes(view))return issuePage(db,view,path,query,user);
  if(['diagram','question-import'].includes(view))return {view};
  if(view==='classrooms')return {view,classes:await classList(db,user)};
  if(view==='classroom'){
    const page=await classPage(db,id,user,query);
    if(page.classroom.tab==='discussion')page.network=await classDiscussion(db,id,user,query);
    return page;
  }
  if(view==='adaptive')return adaptivePage(db,user);
  if(view==='path'&&db.catalog.getCareer(idText)){
    const page=await careerPage(db,'career',idText,query);
    page.learningPlan=await learningPlans(db,user,idText);
    if(db.catalog.getLearningPath(idText)?.sections?.length)page.pathSections=(await loadSocialPage(db,'path',path,query,user)).pathSections;
    return page;
  }
  if(['skills','skill','competency','career'].includes(view)){
    const page=await careerPage(db,view,idText,query);
    if(view==='skill')page.skillChecked=await skillCheck(db,user,idText);
    if(view==='career')page.learningPlan=await learningPlans(db,user,idText);
    return page;
  }
  if(networkViews.includes(view))return networkPage(db,view,path,query,user);
  if(view==='paths'||view==='path'){
    const page=await loadSocialPage(db,view,path,query,user);
    page.learningPlan=await learningPlans(db,user,view==='path'?idText:'');return page;
  }
  if (['dashboard','community','leaderboard','reports'].includes(view)) {
    const page=await loadSocialPage(db,view,path,query,user);if(view==='dashboard')page.questionStats=await practiceStats(db,user.id);return page;
  }
  if (view === 'home') {
    const featured = await db
      .prepare(
        'SELECT ' +
          listColumns +
          listing +
          " WHERE e.kind='article' ORDER BY CASE WHEN r.language=? THEN 0 ELSE 1 END,e.id LIMIT 3",
      )
      .all(query.ui || 'fa');
    const questions = await db
      .prepare(
        'SELECT ' +
          listColumns +
          listing +
          " WHERE e.kind='question' ORDER BY r.reviewed_at DESC,r.id DESC LIMIT 3",
      )
      .all();
    const counts = await db
      .prepare('SELECT e.kind,count(*) AS n' + listing + ' GROUP BY e.kind')
      .all();
    return {
      view,
      featured,
      questions,
      counts,
      courses: (await db.prepare('SELECT COUNT(DISTINCT r.course) AS n' + listing).get()).n,
    };
  }
  if (['articles', 'questions', 'search'].includes(view))
    return {
      view,
      ...(await catalog(
        db,
        query,
        view === 'search' ? null : view === 'articles' ? 'article' : 'question',
      )),
      taxonomy: await taxonomy(db),
      ...(view==='questions'?{questionStats:user?await practiceStats(db,user.id):null}:{}),
    };
  if(view==='subjects'||view==='tag'){
    if(view==='tag')requireThat(typeof idText==='string'&&idText.length>0,'missing',404);
    return {view,ontology:await ontologyDirectory(db,view==='tag'?idText:''),taxonomy:await taxonomy(db)};
  }
  const courseItems = course => db.prepare('SELECT ' + listColumns + listing +
    " WHERE r.field=? AND r.course=? AND r.status='approved' ORDER BY e.id"
  ).all(course.field,course.course);
  const lessonFor = async item => {
    const course=db.catalog?.getCourse(item.field,item.course);
    return course && item.status==='approved' && item.kind==='article'
      ? {...lessonStep(course.chapters,await courseItems(course),item),slug:course.slug} : null;
  };
  if (view === 'course') {
    const course=db.catalog.resolveCourse(idText);
    requireThat(course,'missing',404);
    return {view,syllabus:course,items:await courseItems(course)};
  }
  if (view === 'entry' || view === 'history') {
    const entry = await db
      .prepare('SELECT current_id FROM entries WHERE id=? AND current_id IS NOT NULL')
      .get(id);
    requireThat(entry, 'missing', 404);
    const item = await authorizedRevision(db, entry.current_id, user);
    const related = await db
      .prepare(
        'SELECT ' +
          listColumns +
          listing +
          ' WHERE r.field=? AND e.id<>? ORDER BY (r.course=?) DESC,e.id LIMIT 3',
      )
      .all(item.field, id, item.course);
    const lessonMap = view==='entry'?await lessonFor(item):null;
    return { view, item, lessonMap, history: await publicHistory(db, id), related, ...(view==='entry'?{entryActivity:await entryActivity(db,item,user),ontologyTags:await entryTags(db,id),...(item.kind==='question'?{questionSource:await sourceFor(db,item.id),questionNavigation:await questionNavigation(db,item,query)}:{})}:{}) };
  }
  if (view === 'revision' || view === 'edit') {
    const item = await authorizedRevision(db, id, user);
    if (view === 'edit') {
      const current = item.current_id ? await authorizedRevision(db, item.current_id, user) : null;
      requireThat(
        item.id === item.current_id || (item.status === 'changes' && item.author_id === user.id),
        'forbidden',
        403,
      );
      return { view, item, current };
    }
    const base = item.base_id ? await authorizedRevision(db, item.base_id, user) : null;
    const events =
      item.author_id === user?.id || isReviewer(user?.role)
        ? await db
            .prepare(
              'SELECT ev.action,ev.note,ev.created_at,u.name FROM review_events ev JOIN users u ON u.id=ev.actor_id WHERE ev.revision_id=? ORDER BY ev.id',
            )
            .all(id)
        : [];
    return { view, item, base, events,lessonMap:await lessonFor(item),...(item.kind==='question'?{questionSource:await sourceFor(db,item.id)}:{}) };
  }
  if (view === 'review') {
    requireThat(isReviewer(user.role), 'forbidden', 403);
    const status = ['pending', 'changes', 'rejected', 'approved'].includes(query.status)
      ? query.status
      : 'pending';
    const page = Math.max(1, Math.min(100000, parseInt(query.page, 10) || 1));
    const total = (
      await db.prepare('SELECT count(*) AS n FROM revisions WHERE status=?').get(status)
    ).n;
    const items = await db
      .prepare(details + 'WHERE r.status=? ORDER BY r.id DESC LIMIT 18 OFFSET ?')
      .all(status, (page - 1) * 18);
    return { view, items, status, page, total };
  }
  if (view === 'me')
    return {
      view,
      items: await db.prepare(details + 'WHERE r.author_id=? ORDER BY r.id DESC').all(user.id),
    };
  if (view === 'profile') {
    const profile=await db.prepare('SELECT id,name,bio,role,created_at FROM users WHERE id=?').get(id);
    requireThat(profile,'missing',404);
    const tab=['overview','articles','questions','edits','about','documents'].includes(query.tab)?query.tab:'overview';
    const documentSpaces=await publishedSpaces(db,id);
    const profileDocs=tab==='documents'?await profileDocuments(db,id,query,documentSpaces):undefined;
    const contentTab=tab!=='about'&&tab!=='documents';
    const page=Math.max(1,Math.min(100000,parseInt(query.page,10)||1));
    const edited="EXISTS(SELECT 1 FROM revisions a WHERE a.entry_id=e.id AND a.author_id=? AND a.base_id IS NOT NULL AND a.status='approved') AND e.creator_id<>?";
    const filter=tab==='articles'?"e.creator_id=? AND e.kind='article'":tab==='questions'?"e.creator_id=? AND e.kind='question'":tab==='edits'?edited:"(e.creator_id=? OR ("+edited+"))";
    const args=tab==='articles'||tab==='questions'?[id]:tab==='edits'?[id,id]:[id,id,id];
    const where=" WHERE r.status='approved' AND "+filter;
    const total=!contentTab?0:Number((await db.prepare('SELECT count(*) AS n'+listing+where).get(...args)).n);
    const items=!contentTab?[]:await db.prepare('SELECT '+listColumns+listing+where+' ORDER BY r.reviewed_at DESC,r.id DESC LIMIT 12 OFFSET ?').all(...args,(page-1)*12);
    return {view,profile,items,...(user?.id===id?{questionStats:await practiceStats(db,id)}:{}),profileSocial:await profileSocial(db,id,user),profileDetails:await profileDetails(db,id,user),profileTab:tab,page,total,documentSpaces,...(profileDocs?{profileDocuments:profileDocs}:{})};
  }
  if (view === 'admin') {
    requireThat(user.role === 'admin', 'forbidden', 403);
    const items = await db
      .prepare('SELECT id,name,email,role FROM users WHERE email IS NOT NULL ORDER BY id')
      .all();
    return { view, items };
  }
  if (['new', 'signin', 'signup', 'guide'].includes(view)) return { view };
  requireThat(false, 'missing', 404);
}

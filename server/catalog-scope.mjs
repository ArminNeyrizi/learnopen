import {normalize} from './catalog.mjs';
import {restrictToBook} from './openstax.mjs';
import {ontologyFilter,tagPredicate} from './ontology.mjs';
import {courseFor,examTopics} from './courses.mjs';

// One filter implementation for the bank, study plan and sequence.
export function catalogScope(query = {}, kind = null, catalog = undefined) {
  const tests = ["r.status='approved'"],
    args = [];
  for(const [key,kind] of [['disciplines','discipline'],['lessons','course']]){
    const slugs=ontologyFilter(query[key]);if(slugs.length){tests.push(tagPredicate(slugs,kind));args.push(...slugs);}
  }
  const eq = (column, value) => {
    if (value) {
      tests.push(column + '=?');
      args.push(value);
    }
  };
  eq('e.kind', kind);
  eq('r.field', query.field);
  eq('r.course', query.course);
  eq('r.topic', query.topic);
  restrictToBook(query,tests,args);
  eq('r.language', query.language);
  if(['easy','medium','hard'].includes(query.difficulty))eq('r.difficulty',query.difficulty);
  if(kind==='question'&&query.format==='quiz')tests.push("r.quiz<>''");
  if(kind==='question'&&query.format==='written')tests.push("r.quiz=''");
  const questionJoin=kind==='question'?' LEFT JOIN question_sources qs ON qs.revision_id=r.id ':'';
  if(kind==='question'&&['general','university','konkur','masters'].includes(query.track))eq("COALESCE(qs.track,'general')",query.track);
  if(kind==='question'&&/^1[34]\d{2}$/.test(query.year||''))eq('qs.exam_year',Number(query.year));
  if(kind==='question'&&['original','official','licensed','other'].includes(query.source))eq("COALESCE(qs.source_kind,'other')",query.source);
  if(kind==='question'&&query.midterm==='1'){
    const course=courseFor(catalog,query);
    const topics=course?examTopics(course):[];
    if(!topics.length)return {where:'WHERE 1=0',args:[],questionJoin};
    tests.push('r.field=?','r.course=?','r.topic IN ('+topics.map(()=>'?').join(',')+')');args.push(course.field,course.course,...topics);
  }
  const search = normalize(query.q).slice(0, 200);
  if (search) {
    tests.push(
      "instr(search_text(r.title||' '||r.summary||' '||r.body||' '||r.course||' '||r.topic||' '||r.solution),?)>0",
    );
    args.push(search);
  }
  const where = tests.length ? 'WHERE ' + tests.join(' AND ') : '';
  return {where,args,questionJoin};
}

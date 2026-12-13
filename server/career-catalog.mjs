// Build an index from a single, consistent set of published revisions.
export function buildCatalog(rows) {
  const records = kind => rows.filter(r=>r.kind===kind).map(row=>{
    const value=typeof row.payload==='string'?JSON.parse(row.payload):row.payload;
    if ((value.slug??value.id)!==row.slug) throw Error('Catalog key mismatch');
    return value;
  });
  const skills=records('skill'), careers=records('career'), learningPaths=records('path');
  const courses=records('course');
  const pages=Object.fromEntries(records('page').map(p=>[p.slug,p]));
  const getLearningPath=slug=>learningPaths.find(p=>p.slug===slug);
  const getCourse=(field,course)=>courses.find(c=>c.field===field&&c.course===course);
  const resolveCourse=slug=>courses.find(c=>c.slug===slug);
  const featured=resolveCourse(pages.home?.featured);
  const safe=url=>typeof url==='string' && /^https:\/\//i.test(url);
  const referenceLinks=Object.fromEntries(careers.map(c=>[c.slug,(c.references||[]).filter(x=>safe(x.url))]));
  const skillReferences=Object.fromEntries(skills.map(s=>[s.id,safe(s.reference)?s.reference:'']));
  const getSkill=id=>skills.find(s=>s.id===id);
  const getCareer=id=>careers.find(c=>c.slug===id);
  const competencies=careers.flatMap(c=>c.competencies.map(x=>({...x,careerSlug:c.slug})));
  const getCompetency=id=>competencies.find(x=>x.id===id);
  function careerSkills(c){
   const found=new Map();
   function add(id){const s=getSkill(id);if(!s||found.has(id))return;found.set(id,s);for(const p of s.prerequisites)add(p);}
   for(const id of [...c.sections.flatMap(s=>s.skillIds),...c.competencies.flatMap(x=>x.skillIds)])add(id);
   return [...found.values()];
  }
  const skillCareers=id=>careers.filter(c=>careerSkills(c).some(s=>s.id===id));
  return {skills,careers,learningPaths,getLearningPath,getCareer,getSkill,getCompetency,
    competencies,careerSkills,skillCareers,referenceLinks,skillReferences,
    courses,pages,getCourse,resolveCourse,featured};
}

export async function publishedCatalog(db) {
  const rows=await db.prepare(`SELECT kind,slug,payload FROM (
    SELECT kind,slug,payload,position,row_number() OVER (
      PARTITION BY kind,slug ORDER BY version DESC
    ) AS rn FROM catalog_revisions
    WHERE published_at IS NOT NULL AND published_at<=now()
  ) AS ranked_records WHERE rn=1 ORDER BY kind,position,slug`).all();
  const catalog=buildCatalog(rows);
  if(!catalog.pages.home || !catalog.featured || !catalog.pages.guide || !catalog.pages['circuit-equivalents'])
    throw Error('Missing published catalog records');
  return catalog;
}

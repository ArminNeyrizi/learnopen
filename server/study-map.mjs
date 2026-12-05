/**
 * A view of existing curriculum and published records, not a prerequisite model.
 * @template {{topic:string,kind:string}} T
 * @param {{id:string,title:string,en:string,topics:string[]}[]} chapters
 * @param {T[]} items
 */
export function studyMap(chapters, items) {
  const known = new Set(chapters.flatMap(x => x.topics));
  const other = [...new Set(items.map(x => x.topic).filter(x => x && !known.has(x)))];
  return [...chapters, ...(other.length ? [{id:'other',title:'سایر مباحث',en:'Other topics',topics:other}] : [])].map(chapter => ({
    ...chapter,
    nodes: chapter.topics.map(topic => ({
      topic,
      lessons: items.filter(x => x.topic === topic && x.kind === 'article'),
      exercises: items.filter(x => x.topic === topic && x.kind === 'question'),
    })),
  }));
}

export function lessonStep(chapters, items, item) {
  const nodes=studyMap(chapters, items).flatMap(chapter => chapter.nodes.map(node=>({...node,chapter})));
  const index=nodes.findIndex(n=>n.topic===item.topic);
  if(index<0)return null;
  const node=nodes[index];
  const choose=rows=>rows.find(x=>x.language===item.language)??rows[0]??null;
  const before=nodes.slice(0,index).reverse().find(x=>x.lessons.length);
  const after=nodes.slice(index+1).find(x=>x.lessons.length);
  return {chapter:{id:node.chapter.id,title:node.chapter.title,en:node.chapter.en}, previous:choose(before?.lessons??[]), next:choose(after?.lessons??[]), exercise:choose(node.exercises)};
}

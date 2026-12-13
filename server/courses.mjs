export function examTopics(course) {
  return course.chapters.filter(c=>course.midtermChapters.includes(c.id)).flatMap(c=>c.topics);
}
export function courseFor(catalog,filters) {
  if(!filters.course)return catalog.featured;
  return catalog.courses.find(c=>c.course===filters.course&&(!filters.field||c.field===filters.field));
}

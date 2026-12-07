import {requireThat} from './errors.mjs';

export function restrictToBook(query, filters, args) {
  if (!query.book) return;
  const page = query.bookPage ? ' AND i.page_slug=?' : '';
  filters.push('EXISTS (SELECT 1 FROM openstax_items i WHERE i.entry_id=e.id AND i.book_slug=?'+page+')');
  args.push(query.book);
  if(query.bookPage)args.push(query.bookPage);
}

export async function openstaxLibrary(db, slug) {
  if (!slug) {
    const books = await db.prepare(
      'SELECT slug,title,field,state,page_count FROM openstax_books ORDER BY title,slug',
    ).all();
    return {books};
  }
  const book = await db.prepare('SELECT * FROM openstax_books WHERE slug=?').get(slug);
  requireThat(book, 'missing', 404);
  const published = await db.prepare(
    "SELECT i.page_slug,e.kind,min(e.id) AS entry_id,count(*) AS n FROM openstax_items i JOIN entries e ON e.id=i.entry_id JOIN revisions r ON r.id=e.current_id WHERE i.book_slug=? AND r.status='approved' GROUP BY i.page_slug,e.kind",
  ).all(slug);
  const careers = await db.prepare(
    "SELECT c.entity_slug,c.title FROM ontology_career_links l JOIN career_entities c ON c.entity_type=l.entity_type AND c.entity_slug=l.career_slug WHERE l.tag_slug=? ORDER BY c.title",
  ).all('os-'+slug);
  return {book:{...book,outline:JSON.parse(book.outline)},published,careers};
}

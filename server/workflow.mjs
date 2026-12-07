import {quizOf} from './practice-review.mjs';
import {validateCircuitBlocks} from '../lib/circuit-diagram.mjs';
import {validateInteractiveBlocks} from './render.mjs';
import { fields, roles, isReviewer, canWriteArticle } from './catalog.mjs';
import { transaction } from './runtime.mjs';
import { requireThat, textValue } from './errors.mjs';
import { parseReference } from '../lib/video-references.mjs';

function optionalId(value) {
  if (value == null || value === '') return null;
  const id = Number(value);
  requireThat(Number.isSafeInteger(id) && id > 0, 'invalid_fields');
  return id;
}
export function references(value) {
  const refs = textValue(value, 3200, false);
  const lines = refs
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  requireThat(lines.length <= 12, 'invalid_refs');
  for (const line of lines) {
    const url = line.split('|').at(-1).trim();
    let valid = false;
    try {
      const parsed = new URL(url);
      valid = ['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password;
    } catch {}
    requireThat(valid, 'invalid_refs');
    if (/^video:(fa|en|und)\s*\|/i.test(line)) requireThat(parseReference(line)?.isVideo, 'invalid_refs');
  }
  return lines.join('\n');
}
export async function propose(db, user, data, file) {
  const entryId = optionalId(data.entryId),
    base = optionalId(data.baseId),
    retryId = optionalId(data.retryId);
  const kind = data.kind;
  requireThat(['article', 'question'].includes(kind), 'invalid_fields');
  requireThat(
    Object.hasOwn(fields, data.field) && ['fa', 'en'].includes(data.language),
    'invalid_fields',
  );
  let bodyLimit=24000, solutionLimit=12000;
  if(entryId && (base || retryId) && (data.body?.length>bodyLimit || data.solution?.length>solutionLimit)) {
    const source=await db.prepare(
      'SELECT r.body,r.solution FROM revisions r JOIN openstax_items i ON i.entry_id=r.entry_id WHERE r.entry_id=? AND r.id=?',
    ).get(entryId,retryId||base);
    if(source) {
      bodyLimit=Math.max(bodyLimit,source.body.length+4000);
      solutionLimit=Math.max(solutionLimit,source.solution.length+2000);
    }
  }
  const title = textValue(data.title, 160),
    summary = textValue(data.summary, 360),
    body = textValue(data.body, bodyLimit);
  const solution = textValue(data.solution, solutionLimit, kind === 'question'),
    refs = references(data.refs);
  try{validateCircuitBlocks(body);validateCircuitBlocks(solution);validateInteractiveBlocks(body,kind==='article');validateInteractiveBlocks(solution);}catch{requireThat(false,'invalid_fields');}
  const course = textValue(data.course, 100),
    topic = textValue(data.topic, 100);
  const difficulty = data.difficulty || 'medium';
  // Keep the legacy newline-based API working; the editor sends a typed JSON spec.
  let quiz='';
  if(data.questionSpec!==undefined){
    const raw=textValue(data.questionSpec,24000,false);
    if(raw){
      requireThat(kind==='question','invalid_fields');
      const spec=quizOf(raw);requireThat(spec,'invalid_fields');
      try{for(const choice of spec.choices){validateCircuitBlocks(choice);validateInteractiveBlocks(choice);}if(spec.passage){validateCircuitBlocks(spec.passage);validateInteractiveBlocks(spec.passage);}}catch{requireThat(false,'invalid_fields');}
      quiz=JSON.stringify(spec);
    }
  }else{
    const choices=textValue(data.choices,1600,false).split('\n').map(s=>s.trim()).filter(Boolean);
    const correct=Number(data.correct||1);
    if(choices.length){
      requireThat(kind==='question','invalid_fields');
      const spec=quizOf(JSON.stringify({choices,correct}));requireThat(spec,'invalid_fields');
      quiz=JSON.stringify(spec);
    }
  }
  requireThat(['easy', 'medium', 'hard', 'unrated'].includes(difficulty), 'invalid_fields');
  return await transaction(db, async () => {
    let entry = entryId ? await db.prepare('SELECT * FROM entries WHERE id=?').get(entryId) : null;
    const retry = retryId
      ? await db.prepare('SELECT * FROM revisions WHERE id=?').get(retryId)
      : null;
    if (retryId)
      requireThat(
        retry &&
          retry.status === 'changes' &&
          retry.author_id === user.id &&
          retry.entry_id === entryId,
        'forbidden',
        403,
      );
    if (entryId) {
      requireThat(entry && entry.kind === kind && (entry.current_id || retry), 'missing', 404);
      requireThat(entry.current_id === base, 'conflict', 409);
    } else {
      requireThat(!base && !retryId, 'invalid_fields');
    }
    requireThat(
      kind === 'question' || entry?.current_id || canWriteArticle(user.role),
      'article_role',
      403,
    );
    if (!entry) {
      const row = await db
        .prepare('INSERT INTO entries(kind,creator_id) VALUES(?,?) RETURNING *')
        .get(kind, user.id);
      entry = row;
    }
    const previous =
      retry ||
      (base ? await db.prepare('SELECT file_id FROM revisions WHERE id=?').get(base) : null);
    let fileId = data.removeFile === '1' ? null : (previous?.file_id ?? null);
    if (file?.objectKey)
      fileId = (
        await db
          .prepare('INSERT INTO files(filename,mime,object_key) VALUES(?,?,?)')
          .run(file.filename, file.mime, file.objectKey)
      ).lastInsertRowid;
    else if (file)
      fileId = (
        await db
          .prepare('INSERT INTO files(filename,mime,bytes) VALUES(?,?,?)')
          .run(file.filename, file.mime, file.bytes)
      ).lastInsertRowid;
    const args = [
      base,
      title,
      summary,
      body,
      solution,
      data.field,
      course,
      topic,
      data.language,
      refs,
      fileId,
      difficulty,
    ];
    if (retry) {
      await db
        .prepare(
          "UPDATE revisions SET base_id=?,title=?,summary=?,body=?,solution=?,field=?,course=?,topic=?,language=?,refs=?,file_id=?,difficulty=?,status='pending',feedback='',reviewer_id=NULL,reviewed_at=NULL,created_at=CURRENT_TIMESTAMP WHERE id=?",
        )
        .run(...args, retry.id);
      await db
        .prepare("INSERT INTO review_events(revision_id,actor_id,action) VALUES(?,?,'resubmitted')")
        .run(retry.id, user.id);
      if (previous.file_id && previous.file_id !== fileId)
        await db
          .prepare(
            'DELETE FROM files WHERE id=? AND NOT EXISTS(SELECT 1 FROM revisions WHERE file_id=?)',
          )
          .run(previous.file_id, previous.file_id);
      await db.prepare('UPDATE revisions SET quiz=? WHERE id=?').run(quiz,retry.id);
      // Imported source claims are revision-specific. A resubmission must be reclassified if its statement/choices change.
      if(kind==='question'&&(retry.body!==body||retry.quiz!==quiz||retry.refs!==refs||retry.title!==title||retry.course!==course||retry.field!==data.field||retry.topic!==topic))await db.prepare('DELETE FROM question_sources WHERE revision_id=?').run(retry.id);
      return { id: retry.id, entryId: entry.id };
    }
    const row = await db
      .prepare(
        'INSERT INTO revisions(entry_id,author_id,base_id,title,summary,body,solution,field,course,topic,language,refs,file_id,difficulty) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      )
      .run(entry.id, user.id, ...args);
    await db
      .prepare("INSERT INTO review_events(revision_id,actor_id,action) VALUES(?,?,'submitted')")
      .run(row.lastInsertRowid, user.id);
    await db.prepare('UPDATE revisions SET quiz=? WHERE id=?').run(quiz,row.lastInsertRowid);
    return { id: Number(row.lastInsertRowid), entryId: entry.id };
  });
}
export async function review(db, user, id, decision, feedback) {
  requireThat(isReviewer(user.role), 'forbidden', 403);
  requireThat(['approved', 'rejected', 'changes'].includes(decision), 'invalid_fields');
  const note = textValue(feedback, 1600, decision !== 'approved');
  return await transaction(db, async () => {
    const row = await db
      .prepare(
        'SELECT r.*, e.current_id FROM revisions r JOIN entries e ON e.id=r.entry_id WHERE r.id=?',
      )
      .get(id);
    requireThat(row, 'missing', 404);
    requireThat(row.author_id !== user.id, 'self_review', 403);
    requireThat(row.status === 'pending', 'conflict', 409);
    if (decision === 'approved') {
      requireThat(row.base_id === row.current_id, 'conflict', 409);
      await db.prepare('UPDATE entries SET current_id=? WHERE id=?').run(id, row.entry_id);
    }
    await db
      .prepare(
        'UPDATE revisions SET status=?,feedback=?,reviewer_id=?,reviewed_at=CURRENT_TIMESTAMP WHERE id=?',
      )
      .run(decision, note, user.id, id);
    await db
      .prepare('INSERT INTO review_events(revision_id,actor_id,action,note) VALUES(?,?,?,?)')
      .run(id, user.id, decision, note);
    return { id, entryId: row.entry_id };
  });
}
export async function changeRole(db, id, role) {
  requireThat(roles.includes(role), 'invalid_fields');
  const user = await db
    .prepare('SELECT id,role FROM users WHERE id=? AND email IS NOT NULL')
    .get(id);
  requireThat(user, 'missing', 404);
  if (user.role === 'admin' && role !== 'admin') {
    requireThat(
      (await db.prepare("SELECT count(*) AS n FROM users WHERE role='admin'").get()).n > 1,
      'last_admin',
      409,
    );
  }
  await db.prepare('UPDATE users SET role=? WHERE id=?').run(role, id);
}

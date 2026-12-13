import {assessmentActions,assessmentWrite} from '../../server/assessment.mjs';
import {issueActions,issueWrite} from '../../server/issues.mjs';
import {importQuestions} from '../../server/question-import.mjs';
import {planActions,planWrite} from '../../server/learning-plans.mjs';
import type { NextApiRequest, NextApiResponse } from 'next';
import { requestDatabase, transaction,isStaging } from '../../server/runtime.mjs';
import { viewer, authenticate, signout, limit } from '../../server/auth.mjs';
import { Problem, requireThat, textValue } from '../../server/errors.mjs';
import { parseBody, validatedFile } from '../../server/uploads.mjs';
import { review, propose, changeRole } from '../../server/workflow.mjs';
import { authorizedRevision } from '../../server/queries.mjs';
import { uploadObject, downloadObject, removeObject } from '../../server/storage.mjs';
import { discoverVideos } from '../../server/video-search.mjs';
import { socialActions,socialWrite } from '../../server/social.mjs';
import { profileAvatar,cleanAvatar,saveProfile } from '../../server/profile.mjs';
import {classActions,classWrite,classFile,classAccess} from '../../server/classroom.mjs';
import {networkActions,networkWrite} from '../../server/network.mjs';

export const config = { api: { bodyParser: false, responseLimit: false } };
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if(isStaging())res.setHeader('X-Robots-Tag','noindex, nofollow');
  try {
    const db = await requestDatabase();
    const [action, idText] = Array.isArray(req.query.action) ? req.query.action : [];
    const id = Number(idText) || 0;
    let user = await viewer(db, req);
    if (req.method === 'GET') {
      if (action === 'session') return res.json({ user });
      if(action==='class-file'){
        const f=await classFile(db,user,id);
        res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");
        res.setHeader('X-Content-Type-Options','nosniff');
        res.setHeader('Content-Type',f.mime);
        res.setHeader('Content-Disposition','attachment; filename="'+f.filename+'"');
        return res.send(f.bytes);
      }
      if(action==='avatar'){
        const bytes=await profileAvatar(db,id);
        res.setHeader('Content-Type','image/webp');
        res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");
        res.setHeader('Content-Disposition','inline; filename="avatar.webp"');
        return res.send(bytes);
      }
      if (action === 'file' || action === 'question-image') {
        const rev = await authorizedRevision(db, id, user);
        const file =
          rev.file_id && (await db.prepare('SELECT * FROM files WHERE id=?').get(rev.file_id));
        requireThat(file, 'missing', 404);
        if(action==='question-image')requireThat(rev.kind==='question'&&['image/png','image/jpeg'].includes(file.mime),'missing',404);
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
        res.setHeader('Content-Type', file.mime);
        res.setHeader('Content-Disposition', (action==='question-image'?'inline':'attachment')+'; filename="' + file.filename + '"');
        return res.send(
          file.object_key ? await downloadObject(file.object_key) : Buffer.from(file.bytes),
        );
      }
      throw new Problem('missing', 404);
    }
    requireThat(req.method === 'POST', 'method', 405);
    // Browser clients must explicitly opt in with a custom header. Cross-origin
    // browsers cannot supply it without a successful CORS preflight.
    const expected =
      process.env.UNIPEDIA_ORIGIN ||
      (process.env.VERCEL ? 'https://' : 'http://') + req.headers.host;
    requireThat(
      req.headers['x-unipedia-request'] === '1' &&
        (!req.headers.origin || req.headers.origin === expected),
      'origin',
      403,
    );
    if (action === 'signout') {
      await signout(db, req, res);
      return res.json({ ok: true });
    }
    if (action !== 'submit' && action !== 'profile' && action !== 'class-submit') {
      requireThat(req.headers['content-type']?.split(';')[0] === 'application/json', 'media', 415);
    }
    if (action === 'signup' || action === 'signin') {
      const { data } = await parseBody(req);
      return res
        .status(action === 'signup' ? 201 : 200)
        .json(await authenticate(db, req, res, data, action === 'signup'));
    }
    requireThat(user, 'signin', 401);
    await limit(db, 'write:' + user.id, 75, 300);
    const { data, file } = await parseBody(req);
    const attachment = action === 'submit' ? await validatedFile(file) : null;
    if(action==='profile'&&file)await limit(db,'profile-avatar:'+user.id,8,3600);
    const avatar=action==='profile'&&file?await cleanAvatar(file):null;
    // Re-read the current session and role after awaiting the upload and its validation.
    user = await viewer(db, req);
    requireThat(user, 'signin', 401);
    if(classActions.includes(action)){
      if(action==='class-join')await limit(db,'class-join:'+user.id,15,3600);
      if(action==='class-create')await limit(db,'class-create:'+user.id,8,3600);
      let classAttachment=null;
      if(action==='class-submit'&&file){
        const c=await classAccess(db,id,user,false,true);
        requireThat(c.role==='student','forbidden',403);
        requireThat(file.bytes.length<=2*1024*1024,'too_large',413);
        await limit(db,'class-upload:'+user.id,12,3600);
        classAttachment=await validatedFile(file);
      }
      user=await viewer(db,req);requireThat(user,'signin',401);
      return res.json(await classWrite(db,user,action,id,data,classAttachment));
    }
    if(networkActions.includes(action)){
      if(action==='network-post'||action==='opportunity-create')await limit(db,'network-publish:'+user.id,10,3600);
      if(action==='project-propose')await limit(db,'project-propose:'+user.id,15,3600);
      if(action==='network-report')await limit(db,'network-report:'+user.id,12,3600);
      return res.json(await networkWrite(db,user,action,id,data));
    }
    if(assessmentActions.includes(action)){
      if(action==='test-start')await limit(db,'test-start:'+user.id,8,3600);
      return res.json(await assessmentWrite(db,user,action,id,data));
    }
    if(issueActions.includes(action)){
      if(action==='issue-create')await limit(db,'issue-create:'+user.id,8,3600);
      if(action==='issue-comment')await limit(db,'issue-comment:'+user.id,30,3600);
      return res.json(await issueWrite(db,user,action,id,data));
    }
    if(action==='question-import'){
      await limit(db,'question-import:'+user.id,4,3600);
      return res.json(await importQuestions(db,user,data));
    }
    if(planActions.includes(action)){
      await limit(db,'learning-plan:'+user.id,120,3600);
      return res.json(await planWrite(db,user,action,data));
    }
    if (socialActions.includes(action)) {
      if(action==='friend'&&data.action==='request')await limit(db,'friend-request:'+user.id,12,3600);
      if(action==='report-content')await limit(db,'content-report:'+user.id,10,3600);
      return res.json(await socialWrite(db,user,action,id,data));
    }
    if (action === 'video-search') {
      const query=textValue(data.query,160);
      requireThat(query.trim().length>=2,'invalid_fields');
      return res.json(await discoverVideos(db,user,query,data.language==='en'?'en':'fa'));
    }
    if (action === 'submit') {
      const objectKey =
        attachment && process.env.UNIPEDIA_DATABASE_URL && !isStaging() ? await uploadObject(attachment) : null;
      try {
        return res
          .status(201)
          .json(
            await propose(db, user, data, objectKey ? { ...attachment, objectKey } : attachment),
          );
      } catch (error) {
        if (objectKey) await removeObject(objectKey);
        throw error;
      }
    }
    if (action === 'review')
      return res.json(await review(db, user, id, data.decision, data.feedback));
    if (action === 'role') {
      requireThat(user.role === 'admin', 'forbidden', 403);
      await transaction(db, async () => await changeRole(db, id, data.role));
      return res.json({ ok: true });
    }
    if (action === 'profile') return res.json(await saveProfile(db,user,data,avatar));
    throw new Problem('missing', 404);
  } catch (error) {
    const known = error instanceof Problem;
    if (!known)
      console.error('learnopen request failed', error instanceof Error ? error.name : 'unknown');
    return res.status(known ? error.status : 500).json({ error: known ? error.code : 'server' });
  }
}

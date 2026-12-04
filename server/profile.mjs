import sharp from 'sharp';
import { requireThat, textValue, Problem } from './errors.mjs';
import { transaction } from './runtime.mjs';
const accents=['aurora','ocean','sunset','violet','forest','graphite'];
const defaultAppearance={headline:'',accent:'aurora',has_avatar:0,show_connections:0};
const validId=id=>Number.isSafeInteger(id)&&id>0;

export async function publicAppearance(db,id) {
  return (await db.prepare("SELECT headline,accent,CASE WHEN length(avatar_data)>0 THEN 1 ELSE 0 END AS has_avatar,show_connections FROM profile_appearance WHERE user_id=?").get(id))||{...defaultAppearance};
}
export async function profileAvatar(db,id) {
  requireThat(validId(id),'missing',404);
  const row=await db.prepare("SELECT avatar_data FROM profile_appearance WHERE user_id=? AND length(avatar_data)>0").get(id);
  requireThat(row,'missing',404);
  return Buffer.from(row.avatar_data,'base64');
}
export async function cleanAvatar(file) {
  requireThat(file&&['image/png','image/jpeg','image/webp'].includes(file.mimeType),'file_type');
  requireThat(file.bytes.length>0&&file.bytes.length<=2*1024*1024,'too_large',413);
  try{
    const img=sharp(file.bytes,{limitInputPixels:16000000,failOn:'warning'});
    const meta=await img.metadata();
    const format={'image/png':'png','image/jpeg':'jpeg','image/webp':'webp'}[file.mimeType];
    requireThat(meta.format===format&&(meta.pages||1)===1,'file_invalid');
    const result=await img.rotate().resize(256,256,{fit:'cover',position:'centre'}).webp({quality:82}).toBuffer();
    requireThat(result.length<=128*1024,'too_large',413);
    return result.toString('base64');
  }catch(error){if(error instanceof Problem)throw error;throw new Problem('file_invalid');}
}
export async function saveProfile(db,user,data,avatar) {
  const name=textValue(data.name,60),bio=textValue(data.bio,600,false);
  const custom=Object.hasOwn(data,'accent')||Object.hasOwn(data,'headline')||avatar!==null||data.removeAvatar==='1';
  const remove=data.removeAvatar==='1'||data.removeAvatar===true;
  requireThat(!(remove&&avatar),'invalid_fields');
  let headline,accent,share;
  if(custom){
    headline=textValue(data.headline,100,false);
    accent=textValue(data.accent,16);
    requireThat(accents.includes(accent),'invalid_fields');
    share=data.showConnections==='1'||data.showConnections===true?1:0;
  }
  await transaction(db,async()=>{
    await db.prepare('UPDATE users SET name=?,bio=? WHERE id=?').run(name,bio,user.id);
    if(custom){
      // Do not fetch or expose the stored image in normal profile updates.
      await db.prepare("INSERT INTO profile_appearance(user_id,headline,accent,show_connections) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET headline=excluded.headline,accent=excluded.accent,show_connections=excluded.show_connections").run(user.id,headline,accent,share);
      if(avatar!==null||remove)await db.prepare('UPDATE profile_appearance SET avatar_data=? WHERE user_id=?').run(remove?'':avatar,user.id);
    }
  });
  return {ok:true};
}
export async function profileDetails(db,id,user) {
  const appearance=await publicAppearance(db,id);
  const owner=user?.id===id;
  const counts=await db.prepare([
    "SELECT CAST((SELECT COUNT(*) FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.creator_id=? AND e.kind='article' AND r.status='approved') AS INTEGER) AS articles,",
    "CAST((SELECT COUNT(*) FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.creator_id=? AND e.kind='question' AND r.status='approved') AS INTEGER) AS questions,",
    "CAST((SELECT COUNT(DISTINCT r.entry_id) FROM revisions r JOIN entries e ON e.id=r.entry_id WHERE r.author_id=? AND r.base_id IS NOT NULL AND r.status='approved' AND e.creator_id<>? AND e.current_id IS NOT NULL) AS INTEGER) AS edits,",
    "CAST((SELECT COUNT(*) FROM content_reactions c JOIN entries e ON e.current_id=c.revision_id WHERE e.creator_id=? AND c.value=1) AS INTEGER) AS likes"
  ].join(' ')).get(id,id,id,id,id);
  const fields=await db.prepare("SELECT r.field,COUNT(*) AS n FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.creator_id=? AND r.status='approved' GROUP BY r.field ORDER BY n DESC,r.field LIMIT 5").all(id);
  const canShow=owner||Boolean(appearance.show_connections);
  const friendsCount=canShow?(await db.prepare("SELECT COUNT(*) AS n FROM friendships WHERE status='accepted' AND (user_low=? OR user_high=?)").get(id,id)).n:null;
  // Never publish the social graph: only the account owner receives friend identities.
  const friends=owner?await db.prepare("SELECT u.id,u.name,CASE WHEN length(COALESCE(a.avatar_data,''))>0 THEN 1 ELSE 0 END AS has_avatar,COALESCE(a.accent,'aurora') AS accent FROM friendships f JOIN users u ON u.id=CASE WHEN f.user_low=? THEN f.user_high ELSE f.user_low END LEFT JOIN profile_appearance a ON a.user_id=u.id WHERE f.status='accepted' AND (f.user_low=? OR f.user_high=?) ORDER BY u.name,u.id LIMIT 6").all(id,id,id):[];
  return {appearance,counts:{articles:Number(counts.articles),questions:Number(counts.questions),edits:Number(counts.edits),likes:Number(counts.likes)},fields:fields.map(r=>({field:r.field,n:Number(r.n)})),friendsCount:friendsCount===null?null:Number(friendsCount),friends};
}

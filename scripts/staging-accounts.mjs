// Run locally with a dedicated staging connection supplied by the maintainer.
// No production fallback, no deployment-time credential generation, no real account updates.
import { randomBytes,scryptSync } from 'node:crypto';
import postgres from 'postgres';

if(process.env.VERCEL||process.env.CI)throw Error('Run interactively on a trusted local machine.');
if(!process.stdout.isTTY)throw Error('Use an interactive terminal; do not capture generated demo passwords in logs.');
const url=process.env.UNIPEDIA_STAGING_DATABASE_URL;
if(!url)throw Error('Set UNIPEDIA_STAGING_DATABASE_URL locally using the dedicated staging role.');
const parsed=new URL(url);
if(!['postgresql:','postgres:'].includes(parsed.protocol)||!/^unipedia_staging_web(?:\.[a-z0-9]+)?$/.test(decodeURIComponent(parsed.username)))throw Error('Dedicated staging database role required.');
const sql=postgres(url,{ssl:'require',prepare:false,max:1,connect_timeout:8});
const aliases=['reviewer','outsider',...['circuits','computing','statistics'].flatMap(k=>[k+'.teacher',k+'.ta',...Array.from({length:6},(_,i)=>k+'.student'+(i+1))])];
const emails=aliases.map(x=>x+'@unipedia.invalid');
let credentials=[];
try{
 await sql.begin(async tx=>{
  const [identity]=await tx.unsafe("SELECT current_user AS role,has_schema_privilege(current_user,'unipedia','USAGE') AS production_access");
  if(identity?.role!=='unipedia_staging_web'||identity.production_access!==false)throw Error('Staging isolation check failed.');
  await tx.unsafe("SET LOCAL search_path=unipedia_staging,pg_catalog");
  await tx.unsafe("SELECT pg_advisory_xact_lock(129144611,3)");
  const rows=await tx.unsafe("SELECT id,email FROM unipedia_staging.users WHERE email=ANY($1::text[]) AND name LIKE '[آزمایشی] %' AND password IS NULL ORDER BY email",[emails]);
  for(const row of rows){
   const password=randomBytes(18).toString('base64url');
   const salt=randomBytes(16).toString('hex');
   const digest=scryptSync(password,salt,64).toString('hex');
   const changed=await tx.unsafe("UPDATE unipedia_staging.users SET password=$1 WHERE id=$2 AND email=$3 AND password IS NULL RETURNING id",[salt+':'+digest,row.id,row.email]);
   if(changed.length!==1)throw Error('Demo account changed concurrently.');
   credentials.push({email:row.email,password});
  }
 });
 console.log('Initialized '+credentials.length+' synthetic accounts only. Save these demo-only passwords privately; they cannot be recovered.');
 if(credentials.length)console.table(credentials);
 else console.log('No uninitialized accounts. Existing passwords are unchanged.');
}finally{
 credentials=[];
 await sql.end({timeout:5});
}

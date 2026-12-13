// Fresh, disposable local workspace. No remote services, no destructive reset.
import {mkdirSync,mkdtempSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {database} from '../server/db.mjs';
import {seedDemo} from '../server/demo-seed.mjs';

if(process.env.VERCEL||process.env.NODE_ENV==='production')throw Error('Demo workspace must run locally in development');
const args=process.argv.slice(2);
if(args.some(a=>a!=='--seed-only'))throw Error('Usage: npm run demo [-- --seed-only]');
const root=resolve('.data');mkdirSync(root,{recursive:true});
const directory=mkdtempSync(join(root,'demo-'));
const filename=join(directory,'unipedia-demo.sqlite');
const port=3187;
const origin='http://127.0.0.1:'+port;
// Explicitly override .env.local in the child. No real DB or storage is used.
Object.assign(process.env,{UNIPEDIA_DB:filename,UNIPEDIA_DATABASE_URL:'',LEARNOPEN_NEON_URL:'',UNIPEDIA_SEED:'1',UNIPEDIA_ORIGIN:origin,UNIPEDIA_DEMO_MODE:'1',UNIPEDIA_SUPABASE_URL:'',UNIPEDIA_SUPABASE_KEY:'',UNIPEDIA_STORAGE_EMAIL:'',UNIPEDIA_STORAGE_PASSWORD:'',YOUTUBE_API_KEY:''});
const password=randomBytes(18).toString('base64url');
const db=database();
const {fixtureCatalog,fixtureRows}=await import('../tests/catalog-fixture.mjs');
db.catalog=fixtureCatalog;
process.env.LEARNOPEN_TEST_CATALOG=JSON.stringify(fixtureRows);
let result;
try{result=await seedDemo(db,{password});}finally{db.close();}
console.log('\nLEARNOPEN — LOCAL SYNTHETIC DEMO / NOT PRODUCTION');
console.log('Database:',filename);
console.table(result.counts);
console.log('All demo accounts share this random, local-only password:',password);
console.table(result.accounts.map(a=>({name:a.name,email:a.email,role:a.role})));
console.table(result.cohorts.map(c=>({class:c.key,url:origin+'/fa/classroom/'+c.classId,invitation:c.inviteCode})));
console.log('Start page: '+origin+'/fa/classrooms');
console.log('Use separate browser profiles for teacher and student. Do not reuse the demo password elsewhere.');
if(!args.includes('--seed-only')){
 const child=spawn(process.execPath,[resolve('node_modules/next/dist/bin/next'),'dev','--webpack','-H','127.0.0.1','-p',String(port)],{stdio:'inherit',env:process.env});
 child.on('error',e=>{console.error(e.message);process.exitCode=1;});
 child.on('exit',code=>{process.exitCode=code??0;});
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
}

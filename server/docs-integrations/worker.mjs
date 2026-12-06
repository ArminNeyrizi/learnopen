import postgres from 'postgres';
import {synchronize} from './sync.mjs';

export const workerRole='learnopen_docs_worker';
const timestamp=()=>new Date().toISOString().replace('T',' ').slice(0,19);

export function createWorker(connection){
  if(typeof connection!=='string'||!connection)throw new Error('Missing documentation worker connection');
  const pool=postgres(connection,{ssl:'require',prepare:false,max:1,idle_timeout:5,connect_timeout:6});
  const transaction=async fn=>pool.begin(async sql=>{
    await sql.unsafe('SET LOCAL search_path=unipedia,pg_catalog');
    await sql.unsafe("SET LOCAL statement_timeout='5s'");
    const [identity]=await sql.unsafe('SELECT current_user AS role');
    if(identity?.role!==workerRole)throw new Error('Documentation worker identity mismatch');
    await sql.unsafe('SELECT pg_advisory_xact_lock(129144611,9)');
    const db={prepare(source){
      let i=0;
      const query=source.replaceAll('?',()=>'$'+(++i));
      return {
        all:(...args)=>sql.unsafe(query,args),
        get:async(...args)=>(await sql.unsafe(query,args))[0],
        run:async(...args)=>({changes:(await sql.unsafe(query,args)).count})
      };
    }};
    return fn(db);
  });
  async function runNext(){
    const config=await transaction(db=>db.prepare('SELECT space_id,provider,index_url,docs_prefix,proof_token,enabled,generation FROM documentation_integrations WHERE enabled=1 ORDER BY last_attempt_at ASC NULLS FIRST,space_id LIMIT 1').get());
    if(!config)return {status:'idle'};
    try{
      const result=await synchronize(config,{transaction});
      return {status:'synced',spaceId:config.space_id,...result};
    }catch(error){
      // Persist only a fixed diagnostic; upstream response text and credentials
      // must never appear in logs or in an HTTP response.
      await transaction(db=>db.prepare('UPDATE documentation_integrations SET last_attempt_at=?,last_result=? WHERE space_id=? AND generation=? AND enabled=1').run(timestamp(),JSON.stringify({error:'sync_failed'}),config.space_id,config.generation));
      throw new Error('Documentation synchronization failed');
    }
  }
  return {runNext,close:()=>pool.end({timeout:2})};
}

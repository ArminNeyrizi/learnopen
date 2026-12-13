import {publishedCatalog,buildCatalog} from './career-catalog.mjs';
import postgres from 'postgres';
import { AsyncLocalStorage } from 'node:async_hooks';
import { database as sqlite } from './db.mjs';

const scope = new AsyncLocalStorage();
let cloud;
export const isStaging = () => process.env.UNIPEDIA_STAGE === '1';
export function database() {
  const staging=isStaging();
  if(process.env.VERCEL_GIT_COMMIT_REF==='staging'&&!staging)throw Error('Staging deployment must have isolated configuration');
  if(staging&&(!process.env.UNIPEDIA_DATABASE_URL||process.env.VERCEL_ENV==='production'))throw Error('Invalid staging configuration');
  if (!process.env.UNIPEDIA_DATABASE_URL) {
    if (process.env.VERCEL) throw Error('Missing learnopen database connection');
    return sqlite();
  }
  if (cloud) return cloud;
  const pool = postgres(process.env.UNIPEDIA_DATABASE_URL, {
    ssl: 'require',
    prepare: false,
    max: 2,
    idle_timeout: 15,
    connect_timeout: 8,
  });
  async function within(fn) {
    if (scope.getStore()) return fn(scope.getStore());
    return pool.begin(async (sql) => {
      if(staging){
        const [identity]=await sql.unsafe('SELECT current_user AS role');
        if(identity?.role!=='unipedia_staging_web')throw Error('Staging database role mismatch');
      }
      await sql.unsafe(staging?'SET LOCAL search_path=unipedia_staging,pg_catalog':'SET LOCAL search_path=unipedia,pg_catalog');
      return scope.run(sql, () => fn(sql));
    });
  }
  cloud = {
    within,
    prepare(source) {
      let index = 0;
      const query = source
        .replaceAll('?', () => '$' + ++index)
        .replaceAll('instr(', 'strpos(')
        .replace(/count\(\*\)/gi, 'count(*)::int')
        .replaceAll('count=count+1', 'count=rate_limits.count+1')
        .replaceAll('AS revisionId', 'AS "revisionId"')
        .replaceAll(
          'CURRENT_TIMESTAMP',
          "to_char(now() at time zone 'UTC','YYYY-MM-DD HH24:MI:SS')",
        );
      const execute = (args, returnId = false) =>
        within((sql) => sql.unsafe(query + (returnId ? ' RETURNING id' : ''), args));
      return {
        get: async (...a) => (await execute(a))[0],
        all: (...a) => execute(a),
        run: async (...a) => {
          const needsId = /^INSERT INTO (users|revisions|files)\(/i.test(query);
          const rows = await execute(a, needsId);
          return { changes: rows.count, lastInsertRowid: rows[0]?.id };
        },
      };
    },
  };
  return cloud;
}
export async function transaction(db, fn) {
  if (db.within)
    return db.within(async (sql) => {
      await sql.unsafe(isStaging()?'SELECT pg_advisory_xact_lock(129144611,3)':'SELECT pg_advisory_xact_lock(129144611,1)');
      return fn();
    });
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = await fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

let catalogPool;
export async function requestDatabase() {
  const url=process.env.LEARNOPEN_NEON_URL;
  const db=database();
  if (!url) {
    if (!db.within) {
      if (!process.env.VERCEL && process.env.UNIPEDIA_DB && process.env.LEARNOPEN_TEST_CATALOG)
        db.catalog=buildCatalog(JSON.parse(process.env.LEARNOPEN_TEST_CATALOG));
      if (!db.catalog) throw Error('Use Neon or initialize an isolated demo catalog');
      return db;
    }
    if(!new URL(process.env.UNIPEDIA_DATABASE_URL).hostname.endsWith('.neon.tech'))
      throw Error('Configure the Neon catalog before deployment');
    return {...db,catalog:await publishedCatalog(db)};
  }
  if(!new URL(url).hostname.endsWith('.neon.tech'))throw Error('Invalid Neon endpoint');
  catalogPool??=postgres(url,{ssl:'require',prepare:false,max:2,idle_timeout:15,connect_timeout:10});
  const catalog=await catalogPool.begin(async sql=>{
    await sql.unsafe('SET LOCAL search_path=unipedia,pg_catalog');
    return publishedCatalog({prepare:statement=>({all:()=>sql.unsafe(statement)})});
  });
  return {...db,catalog};
}

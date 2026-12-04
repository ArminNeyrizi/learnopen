import postgres from 'postgres';
import { AsyncLocalStorage } from 'node:async_hooks';
import { database as sqlite } from './db.mjs';

const scope = new AsyncLocalStorage();
let cloud;
export function database() {
  if (!process.env.UNIPEDIA_DATABASE_URL) {
    if (process.env.VERCEL) throw Error('Missing Unipedia database connection');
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
      await sql.unsafe('SET LOCAL search_path=unipedia,pg_catalog');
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
      await sql.unsafe('SELECT pg_advisory_xact_lock(129144611,1)');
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

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { seed } from './seed.mjs';
import { normalize } from './catalog.mjs';

export function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
export function database() {
  const filename = path.resolve(process.env.UNIPEDIA_DB || '.data/unipedia.sqlite');
  if (globalThis.__unipediaStore?.filename === filename) return globalThis.__unipediaStore.db;
  mkdirSync(path.dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  try {
    db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
    db.function('search_text', { deterministic: true }, normalize);
    db.exec(
      'CREATE TABLE IF NOT EXISTS migrations(name TEXT PRIMARY KEY, applied_at TEXT DEFAULT CURRENT_TIMESTAMP)',
    );
    const folder = path.resolve('migrations');
    for (const file of readdirSync(folder)
      .filter((n) => n.endsWith('.sql'))
      .sort()) {
      transaction(db, () => {
        if (db.prepare('SELECT name FROM migrations WHERE name=?').get(file)) return;
        db.exec(readFileSync(path.join(folder, file), 'utf8'));
        if (file === '001_initial.sql' && process.env.UNIPEDIA_SEED !== '0') seed(db);
        db.prepare('INSERT INTO migrations(name) VALUES(?)').run(file);
      });
    }
  } catch (error) {
    db.close();
    throw error;
  }
  globalThis.__unipediaStore = { filename, db };
  return db;
}

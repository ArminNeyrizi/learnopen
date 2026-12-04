import './local-env.mjs';
import { database } from '../server/db.mjs';
const db = database();
console.table(db.prepare('SELECT name, applied_at FROM migrations ORDER BY name').all());

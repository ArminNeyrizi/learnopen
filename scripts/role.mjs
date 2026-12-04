import './local-env.mjs';
import { database, transaction } from '../server/runtime.mjs';
import { changeRole } from '../server/workflow.mjs';
const [email, role] = process.argv.slice(2);
const db = database();
const user = await db.prepare('SELECT id FROM users WHERE email=?').get(email || '');
if (!user) throw Error('Register this account first, then run npm run db:role -- email role');
await transaction(db, async () => await changeRole(db, user.id, role));
console.log('Updated role to', role);

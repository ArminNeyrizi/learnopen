import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { requireThat, textValue } from './errors.mjs';
import { transaction,isStaging } from './runtime.mjs';

const derive = promisify(scrypt);
const hash = (value) => createHash('sha256').update(value).digest('hex');
const publicFields = 'u.id,u.name,u.role,u.bio';
const cookieName = isStaging()?'unipedia_staging_session':'unipedia_session';
const lifetime = 60 * 60 * 24 * 14;
export async function limit(db, key, max, seconds) {
  const now = Date.now();
  await db.prepare('DELETE FROM rate_limits WHERE expires <= ?').run(now);
  const hits = await db
    .prepare(
      'INSERT INTO rate_limits(bucket,count,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count',
    )
    .get(hash(key), now + seconds * 1000);
  requireThat(hits.count <= max, 'rate_limit', 429);
}
function getToken(req) {
  const value = (req.headers.cookie || '')
    .split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(cookieName + '='))
    ?.slice(cookieName.length + 1);
  return value && /^[a-f0-9]{64}$/.test(value) ? value : null;
}
export async function viewer(db, req) {
  const token = getToken(req);
  return token
    ? (await db
        .prepare(
          'SELECT ' +
            publicFields +
            ' FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token=? AND s.expires>?',
        )
        .get(hash(token), Date.now())) || null
    : null;
}
function cookie(token, age) {
  const secure =
    process.env.VERCEL || process.env.UNIPEDIA_ORIGIN?.startsWith('https://') ? '; Secure' : '';
  return cookieName + '=' + token + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' + age + secure;
}
export async function signout(db, req, res) {
  const token = getToken(req);
  if (token) await db.prepare('DELETE FROM sessions WHERE token=?').run(hash(token));
  res.setHeader('Set-Cookie', cookie('', 0));
}
export async function authenticate(db, req, res, data, signup) {
  const email = textValue(data.email, 254).toLowerCase();
  requireThat(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'invalid_email');
  const password = data.password;
  requireThat(
    typeof password === 'string' && password.length >= 1 && password.length <= 128,
    'password',
  );
  const address = req.socket.remoteAddress || 'local';
  await limit(db, 'auth-ip:' + address, 65, 900);
  await limit(db, (signup ? 'signup:' : 'login:') + email, 12, 900);
  let id;
  if (signup) {
    requireThat(!isStaging()||email.endsWith('@unipedia.invalid'),'invalid_email');
    requireThat(password.length >= 10, 'password');
    const name = textValue(data.name, 60);
    const salt = randomBytes(16).toString('hex');
    const key = await derive(password, salt, 64);
    const info = await db
      .prepare('INSERT INTO users(name,email,password) VALUES(?,?,?) ON CONFLICT(email) DO NOTHING')
      .run(name, email, salt + ':' + key.toString('hex'));
    requireThat(info.changes === 1, 'email_used', 409);
    id = info.lastInsertRowid;
  } else {
    const row = await db.prepare('SELECT id,password FROM users WHERE email=?').get(email);
    const [salt, digest] = row?.password?.split(':') || [
      'unipedia-missing-user-salt',
      '0'.repeat(128),
    ];
    const candidate = await derive(password, salt, 64);
    requireThat(timingSafeEqual(candidate, Buffer.from(digest, 'hex')) && row, 'credentials', 401);
    id = row.id;
  }
  const token = randomBytes(32).toString('hex');
  await transaction(db, async () => {
    const old = getToken(req);
    if (old) await db.prepare('DELETE FROM sessions WHERE token=?').run(hash(old));
    await db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());
    await db
      .prepare('INSERT INTO sessions(token,user_id,expires) VALUES(?,?,?)')
      .run(hash(token), id, Date.now() + lifetime * 1000);
  });
  res.setHeader('Set-Cookie', cookie(token, lifetime));
  return { id: Number(id) };
}

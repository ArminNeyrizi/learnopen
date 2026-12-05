import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { PDFDocument } from 'pdf-lib';
import { testServer, question, upload } from './harness.mjs';

let app, student, reviewer, admin, contributor;
const password = 'an actual test password';
before(async () => {
  app = await testServer();
  const accounts = [];
  for (const name of ['student', 'reviewer', 'admin', 'contributor']) {
    const user = await app.post(
      'signup',
      { name, email: name + '@example.test', password, role: 'admin' },
      '',
      201,
    );
    if (name !== 'student') app.role(name + '@example.test', name);
    accounts.push(user);
  }
  [student, reviewer, admin, contributor] = accounts;
});
after(async () => {
  if (app) await app.stop();
});

test('real registration, password verification, opaque session, sign-out and private profile', async () => {
  const { post, page, origin } = app;
  assert.match(student.fullCookie, /HttpOnly/);
  assert.match(student.fullCookie, /SameSite=Lax/);
  const db = new DatabaseSync(app.env.UNIPEDIA_DB);
  const saved = db.prepare('SELECT password,role FROM users WHERE id=?').get(student.id);
  assert.equal(saved.role, 'student');
  assert.notEqual(saved.password, password);
  assert.notEqual(
    db.prepare('SELECT token FROM sessions WHERE user_id=?').get(student.id).token,
    student.cookie.split('=')[1],
  );
  db.close();
  await post('signup', { name: 'Duplicate', email: 'STUDENT@example.test', password }, '', 409);
  await post('signin', { email: 'student@example.test', password: 'incorrect login' }, '', 401);
  const login = await post('signin', { email: 'student@example.test', password });
  assert.equal((await page('/en/me', login.cookie)).user.id, student.id);
  await post('profile', { name: 'Study Partner', bio: 'Learning mechanics' }, login.cookie);
  const profile = await page('/en/profile/' + student.id);
  assert.equal(profile.data.profile.bio, 'Learning mechanics');
  assert.ok(!profile.html.includes('student@example.test'));
  await post('signout', {}, login.cookie);
  assert.equal(
    (await (await fetch(origin + '/api/session', { headers: { cookie: login.cookie } })).json())
      .user,
    null,
  );
});

test('server role enforcement, origin protection and admin role changes', async () => {
  const { post, page, origin } = app;
  await page('/en/review', student.cookie, 403);
  await page('/en/admin', reviewer.cookie, 403);
  await post('role/' + student.id, { role: 'admin' }, student.cookie, 403);
  await post('role/' + admin.id, { role: 'student' }, admin.cookie, 409);
  await post('submit', question({ kind: 'article' }), student.cookie, 403);
  await post('submit', question(), '', 401);
  await post('submit', question(), student.cookie, 403, { origin: 'https://elsewhere.invalid' });
  const plain = await fetch(origin + '/api/signout', {
    method: 'POST',
    headers: { cookie: student.cookie },
  });
  assert.equal(plain.status, 403);
  const trainee = await post(
    'signup',
    { name: 'Trainee', email: 'trainee@example.test', password },
    '',
    201,
  );
  await post('role/' + trainee.id, { role: 'contributor' }, admin.cookie);
  const article = await post('submit', question({ kind: 'article' }), trainee.cookie, 201);
  await post('review/' + article.id, { decision: 'approved', feedback: '' }, reviewer.cookie);
  assert.equal((await page('/en/entry/' + article.entryId)).data.item.kind, 'article');
});

test('private image submission, request changes, resubmission, publish, public download and search', async () => {
  const { post, page, origin } = app;
  const png = await readFile('public/art/statistics.png');
  const draft = await post(
    'submit',
    upload(question(), png, 'plot.png', 'image/png'),
    student.cookie,
    201,
  );
  await page('/en/revision/' + draft.id, '', 404);
  await page('/en/revision/' + draft.id, contributor.cookie, 404);
  await page('/en/entry/' + draft.entryId, '', 404);
  assert.equal((await fetch(origin + '/api/file/' + draft.id)).status, 404);
  assert.equal(
    (await fetch(origin + '/api/file/' + draft.id, { headers: { cookie: reviewer.cookie } }))
      .status,
    200,
  );
  await post('review/' + draft.id, { decision: 'approved', feedback: '' }, student.cookie, 403);
  await post('review/' + draft.id, { decision: 'changes', feedback: '' }, reviewer.cookie, 400);
  await post(
    'review/' + draft.id,
    { decision: 'changes', feedback: 'State the time unit.' },
    reviewer.cookie,
  );
  const returned = await page('/en/revision/' + draft.id, student.cookie);
  assert.equal(returned.data.item.feedback, 'State the time unit.');
  await post(
    'submit',
    question({
      entryId: draft.entryId,
      retryId: draft.id,
      title: 'A revised velocity question',
      solution: 'Use seconds.',
    }),
    student.cookie,
    201,
  );
  await post('review/' + draft.id, { decision: 'approved', feedback: 'Checked.' }, reviewer.cookie);
  const published = await page('/en/entry/' + draft.entryId);
  const trail = await page('/en/revision/' + draft.id, student.cookie);
  assert.deepEqual(
    trail.data.events.map((e) => e.action),
    ['submitted', 'changes', 'resubmitted', 'approved'],
  );
  assert.deepEqual((await page('/en/revision/' + draft.id)).data.events, []);
  assert.equal(published.data.item.solution, 'Use seconds.');
  assert.equal(published.data.item.filename, 'image.png');
  const download = await fetch(origin + '/api/file/' + draft.id);
  assert.equal(download.status, 200);
  assert.match(download.headers.get('content-disposition'), /attachment/);
  assert.equal(
    (
      await page(
        '/en/search?q=revised%20velocity&field=physics&course=Mechanics&topic=Motion&language=en',
      )
    ).data.total,
    1,
  );
});

test('parallel approvals publish one successor, preserve history and permit explicit rebasing after feedback', async () => {
  const { post, page } = app;
  const original = (await page('/fa/entry/1')).data.item;
  const edit = question({
    ...original,
    entryId: original.entry_id,
    baseId: original.id,
    title: 'Proposed A',
  });
  const a = await post('submit', edit, student.cookie, 201),
    b = await post('submit', { ...edit, title: 'Proposed B' }, contributor.cookie, 201);
  const decisions = await Promise.all(
    [a, b].map((x) =>
      fetch(app.origin + '/api/review/' + x.id, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-unipedia-request': '1',
          cookie: reviewer.cookie,
        },
        body: JSON.stringify({ decision: 'approved' }),
      }),
    ),
  );
  assert.deepEqual(decisions.map((x) => x.status).sort(), [200, 409]);
  const stale = decisions[0].status === 409 ? a : b,
    owner = stale === a ? student : contributor;
  const head = (await page('/fa/entry/1')).data.item;
  assert.equal((await page('/fa/history/1')).data.history.length, 2);
  assert.equal((await page('/fa/revision/' + original.id)).data.item.title, original.title);
  await post(
    'review/' + stale.id,
    { decision: 'changes', feedback: 'Reconcile the current version.' },
    reviewer.cookie,
  );
  await post('submit', { ...edit, retryId: stale.id }, owner.cookie, 409);
  await post('submit', { ...edit, retryId: stale.id, baseId: head.id }, owner.cookie, 201);
  await post(
    'review/' + stale.id,
    { decision: 'rejected', feedback: 'Duplicate change.' },
    reviewer.cookie,
  );
  await page('/fa/revision/' + stale.id, '', 404);
  const own = await post('submit', question({ title: 'Self-review check' }), reviewer.cookie, 201);
  await post('review/' + own.id, { decision: 'approved' }, reviewer.cookie, 403);
  await post('review/' + own.id, { decision: 'approved' }, admin.cookie);
});

test('PDF validation and safe download, malformed and oversized files, image decoding', async () => {
  const { post, origin } = app;
  const pdf = await PDFDocument.create();
  pdf.addPage();
  const bytes = await pdf.save();
  const good = await post(
    'submit',
    upload(question(), bytes, 'notes.pdf', 'application/pdf'),
    student.cookie,
    201,
  );
  await post('review/' + good.id, { decision: 'approved' }, reviewer.cookie);
  const res = await fetch(origin + '/api/file/' + good.id);
  assert.equal(res.headers.get('content-type'), 'application/pdf');
  assert.equal((await PDFDocument.load(await res.arrayBuffer())).getPageCount(), 1);
  await post('submit', upload(question(), bytes, 'pic.png', 'image/png'), student.cookie, 400);
  await post('submit', upload(question(), bytes, 'notes.pdf', 'image/png'), student.cookie, 400);
  await post(
    'submit',
    upload(question(), Buffer.from('%PDF-nothing\n%%EOF'), 'fake.pdf', 'application/pdf'),
    student.cookie,
    400,
  );
  await post(
    'submit',
    upload(question(), Buffer.alloc(5 * 1024 * 1024 + 1), 'large.png', 'image/png'),
    student.cookie,
    413,
  );
  pdf.addJavaScript('sample', '');
  await post(
    'submit',
    upload(question(), await pdf.save(), 'interactive.pdf', 'application/pdf'),
    student.cookie,
    400,
  );
});

test('Persian normalization, rendered math, RTL/English pages, filters and stable migration', async () => {
  const { page } = app;
  const before = new DatabaseSync(app.env.UNIPEDIA_DB);
  const entries = before.prepare('SELECT COUNT(*) AS n FROM entries').get().n;
  const applied = before.prepare('SELECT name, applied_at FROM migrations ORDER BY name').all();
  assert.ok(applied.length > 0);
  before.close();
  execFileSync(process.execPath, ['scripts/migrate.mjs'], { env: app.env, windowsHide: true });
  const after = new DatabaseSync(app.env.UNIPEDIA_DB);
  assert.equal(after.prepare('SELECT COUNT(*) AS n FROM entries').get().n, entries);
  assert.deepEqual(after.prepare('SELECT name, applied_at FROM migrations ORDER BY name').all(), applied);
  after.close();
  assert.ok((await page('/fa/search?q=' + encodeURIComponent('نيوتن'))).data.total >= 1);
  const fa = await page('/fa/entry/2');
  assert.match(fa.html, /<html[^>]+dir="rtl"/);
  assert.match(fa.html, /<math/);
  const en = await page('/en/subjects');
  assert.match(en.html, /<html[^>]+dir="ltr"/);
  assert.ok((await page('/en/articles?language=en')).data.items.every((x) => x.language === 'en'));
  assert.ok((await page('/fa/questions')).data.items.every((x) => x.kind === 'question'));
  await page('/fa/revision/999999', '', 404);
});


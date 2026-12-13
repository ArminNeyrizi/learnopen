import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, mkdir } from 'node:fs/promises';
import { once } from 'node:events';
import net from 'node:net';
import path from 'node:path';
import assert from 'node:assert/strict';

export async function testServer() {
  const parent = path.resolve('.test-output');
  await mkdir(parent, { recursive: true });
  const dir = await mkdtemp(path.join(parent, 'run-'));
  const env = {
    ...process.env,
    UNIPEDIA_DB: path.join(dir, 'test.sqlite'),
    UNIPEDIA_SEED: '1',
    UNIPEDIA_DATABASE_URL: '',
    LEARNOPEN_NEON_URL: '',
    LEARNOPEN_TEST_CATALOG: JSON.stringify((await import('./catalog-fixture.mjs')).fixtureRows),
    NEXT_TELEMETRY_DISABLED: '1',
  };
  const socket = net.createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  const origin = 'http://127.0.0.1:' + port;
  env.UNIPEDIA_ORIGIN = origin;
  const proc = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
    { env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true },
  );
  let logs = '';
  proc.stdout.on('data', (d) => (logs += d));
  proc.stderr.on('data', (d) => (logs += d));
  async function stop() {
    if (proc.exitCode === null && proc.signalCode === null) {
      const exited = once(proc, 'exit');
      proc.kill();
      await exited;
    }
  }
  for (let n = 0; n < 100; n++) {
    if (proc.exitCode !== null) throw Error(logs);
    try {
      const response = await fetch(origin + '/api/session');
      if (response.ok) break;
    } catch {}
    if (n === 99) {
      await stop();
      throw Error('Server did not start. ' + logs);
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  async function post(action, body, cookie = '', status = 200, extra = {}) {
    const multi = body instanceof FormData;
    const res = await fetch(origin + '/api/' + action, {
      method: 'POST',
      headers: {
        ...(!multi ? { 'Content-Type': 'application/json' } : {}),
        'x-unipedia-request': '1',
        origin,
        cookie,
        ...extra,
      },
      body: multi ? body : JSON.stringify(body),
    });
    const json = await res.json();
    assert.equal(res.status, status, action + ' ' + JSON.stringify(json));
    return {
      ...json,
      cookie: res.headers.get('set-cookie')?.split(';')[0],
      fullCookie: res.headers.get('set-cookie'),
    };
  }
  async function page(url, cookie = '', status = 200) {
    const response = await fetch(origin + url, { headers: { cookie } });
    const html = await response.text();
    assert.equal(response.status, status, url + ' ' + html.slice(0, 200));
    return {
      html,
      ...JSON.parse(html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]+?)<\/script>/)[1]).props
        .pageProps,
    };
  }
  const role = (email, role) =>
    execFileSync(process.execPath, ['scripts/role.mjs', email, role], {
      env,
      stdio: 'pipe',
      windowsHide: true,
    });
  return { origin, dir, env, stop, post, page, role };
}
export function question(extra = {}) {
  return {
    kind: 'question',
    title: 'Practice velocity',
    summary: 'Find the rate',
    field: 'physics',
    course: 'Mechanics',
    topic: 'Motion',
    language: 'en',
    body: 'Compute $v$ for a uniform motion.',
    solution: 'Divide distance by time.',
    refs: 'OpenStax | https://openstax.org',
    difficulty: 'easy',
    ...extra,
  };
}
export function upload(data, bytes, filename, mime) {
  const form = new FormData();
  for (const [k, v] of Object.entries(data)) form.append(k, String(v));
  form.append('attachment', new Blob([bytes], { type: mime }), filename);
  return form;
}

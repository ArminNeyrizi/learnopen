import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const port = 3197;
const configured = process.env.DOCS_BASE_URL;
const base = (configured || 'http://127.0.0.1:' + port).replace(/\/$/, '');
const child = configured ? null : spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], { stdio: 'inherit' });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(base + '/docs', { redirect: 'manual', signal: AbortSignal.timeout(3000) });
      if (r.ok) { ready = true; break; }
    } catch {}
    if (child?.exitCode != null) break;
    await delay(500);
  }
  assert(ready, 'Documentation server did not become ready');
  const pages = [
    ['/docs', 'Learn Everything'],
    ['/docs/architecture', 'معماری سامانه'],
    ['/docs/development', 'توسعه و آزمون'],
    ['/docs/roadmap', 'نقشهٔ توسعه'],
    ['/docs/product/mission', 'مأموریت'],
    ['/docs/product/strategy', 'استراتژی محصول'],
    ['/docs/product/decisions', 'PD-001'],
    ['/docs/knowledge/unified-knowledge', 'Canonical Knowledge Base'],
    ['/docs/knowledge/learning-paths', 'مدار الکتریکی'],
    ['/docs/community/contributing', 'مشارکت'],
    ['/docs/community/governance', 'بازبینی'],
    ['/docs/community/feedback', 'Featurebase'],
    ['/docs/engineering/data-and-auth', 'SQLite'],
    ['/docs/engineering/api', '/api/session'],
    ['/docs/engineering/deployment', 'Preview'],
    ['/docs/resources/references', 'Wikiversity'],
    ['/docs/resources/changelog', 'Preview'],
  ];
  for (const [path, expected] of pages) {
    const response = await fetch(base + path, { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert(html.includes(expected), 'Missing content: ' + path + ' / ' + expected);
    assert(/dir="rtl"/.test(html), 'Missing RTL: ' + path);
    console.log('OK ' + path);
  }
  const missing = await fetch(base + '/docs/nonexistent-test-page', { redirect: 'manual' });
  assert.equal(missing.status, 404, 'Unknown docs route must be 404');
  const search = await fetch(base + '/api/search?query=' + encodeURIComponent('Unipedia'), { redirect: 'manual' });
  assert.equal(search.status, 200, 'Search HTTP status');
  assert.match(search.headers.get('content-type') || '', /json/);
  const hits = await search.json();
  assert(Array.isArray(hits) && hits.length > 0, 'Search returned no results');
  console.log('OK documentation search');
} finally {
  if (child && child.exitCode == null) {
    child.kill();
    await once(child, 'exit');
  }
}

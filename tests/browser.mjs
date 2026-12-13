import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import { testServer } from './harness.mjs';

const executablePath = [
  process.env.BROWSER_PATH,
  process.env.ProgramFiles &&
    path.join(process.env.ProgramFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  process.env['ProgramFiles(x86)'] &&
    path.join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => p && existsSync(p));
if (!executablePath) throw Error('Set BROWSER_PATH to an installed Chromium browser.');
const app = await testServer();
let browser;
try {
  browser = await chromium.launch({ executablePath, headless: true });
  const student = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const reviewer = await browser.newContext();
  const page = await student.newPage(),
    review = await reviewer.newPage();
  const errors = [];
  for (const tab of [page, review]) tab.on('pageerror', (err) => errors.push(err.message));
  await page.goto(app.origin + '/fa');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(app.dir, 'home-desktop.png'), fullPage: true });
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  await page.getByRole('link', { name: 'کاوش در مقاله‌ها' }).click();
  await page.locator('select[name="field"]').selectOption('physics');
  await page.getByRole('button', { name: 'اعمال فیلتر' }).click();
  await page.locator('.article-card').first().click();
  assert.ok((await page.locator('.katex').count()) > 0);
  const tools = page.getByRole('group', { name: 'ابزار مطالعه' });
  await tools.getByRole('button', { name: 'تمرکز', exact: true }).click();
  assert.equal(await page.locator('.sidebar').isVisible(), false);
  assert.equal(await page.locator('.topbar').isVisible(), false);
  await page.keyboard.press('Escape');
  await page.locator('.topbar').waitFor();
  assert.equal(await tools.locator('button').getAttribute('aria-pressed'), 'false');
  await page.setViewportSize({width: 360, height: 780});
  assert.ok(await tools.evaluate(el => el.scrollWidth <= el.clientWidth));
  await page.setViewportSize({width: 1440, height: 1000});
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await page.getByRole('group', { name: 'Reading tools' }).waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  const password = randomBytes(15).toString('hex');
  async function signup(tab, role) {
    await tab.goto(app.origin + '/en/signup');
    await tab.getByLabel('Display name').fill(role);
    await tab.getByLabel('Email', { exact: true }).fill(role + '@example.test');
    await tab.getByLabel('Password', { exact: true }).fill(password);
    await tab.getByRole('button', { name: 'Create account' }).click();
    await tab.waitForURL('**/en/me');
  }
  await signup(page, 'student');
  await signup(review, 'reviewer');
  app.role('reviewer@example.test', 'reviewer');
  await page.getByRole('link', { name: 'Submit content', exact: true }).click();
  for (const [name, value] of Object.entries({
    title: 'Browser motion problem',
    summary: 'A worked practice problem.',
    course: 'Mechanics',
    topic: 'Motion',
    solution: 'Speed is $20/4=5$ metres per second.',
  })) {
    await page.locator('[name="' + name + '"]').fill(value);
  }
  await page.getByRole('button',{name:'Markdown',exact:true}).click();
  await page.getByRole('textbox',{name:'Markdown source'}).fill('A body travels 20 m in 4 s. Find its speed.');
  await page.locator('input[type="file"]').setInputFiles('public/art/statistics.png');
  await page.getByRole('button', { name: 'Submit for review' }).click();
  await page.waitForURL('**/en/revision/*');
  const revision = page.url();
  await review.goto(app.origin + '/en/review');
  await review.getByRole('link', { name: /Browser motion problem/ }).click();
  await review.getByRole('combobox', { name: /Decision/ }).selectOption('changes');
  await review.getByLabel('Review feedback').fill('Specify constant speed.');
  await Promise.all([
    review.waitForNavigation(),
    review.getByRole('button', { name: 'Record decision' }).click(),
  ]);
  await page.reload();
  await page.getByRole('link', { name: 'Revise and resubmit' }).click();
  await page.getByRole('button',{name:'Markdown',exact:true}).click();
  await page
    .getByRole('textbox',{name:'Markdown source'})
    .fill('A body travels 20 m in 4 s at constant speed. Find its speed.');
  await page.getByRole('button', { name: 'Submit for review' }).click();
  await page.waitForURL(revision);
  await review.reload();
  await Promise.all([
    review.waitForNavigation(),
    review.getByRole('button', { name: 'Record decision' }).click(),
  ]);
  await review.getByRole('link', { name: 'Read', exact: true }).click();
  const published = review.url();
  await page.goto(app.origin + '/en/me');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.waitForURL('**/en');
  await page.goto(published);
  await page.locator('.solution summary').click();
  assert.match(await page.locator('.solution').innerText(), /metres per second/);
  const downloaded = page.waitForEvent('download');
  await page.getByRole('link', { name: /Download attachment/ }).click();
  assert.equal((await downloaded).suggestedFilename(), 'image.png');
  await page.getByRole('link', { name: 'History', exact: true }).click();
  await page.getByRole('link', { name: /Revision.*Browser motion problem/ }).waitFor();
  await page.goto(app.origin + '/en/signin');
  await page.getByLabel('Email', { exact: true }).fill('student@example.test');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/en/me');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(app.origin + '/fa');
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  const image = await page.locator('.hero-figure img').boundingBox();
  const hero = await page.locator('.hero').boundingBox();
  const caption = await page.locator('.hero-figure > span').boundingBox();
  assert.ok(Math.abs(image.x + image.width / 2 - hero.x - hero.width / 2) < 1);
  assert.ok(caption.y >= image.y + image.height - 1);
  await page.screenshot({ path: path.join(app.dir, 'home-mobile.png'), fullPage: true });
  await page.getByRole('button', { name: 'منوی اصلی' }).click();
  await page.getByRole('link', { name: 'بانک سؤال', exact: true }).click();
  await page.getByRole('heading', { name: 'بانک سؤال' }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    'PASS desktop and mobile, signup/login/logout, content search, LaTeX, upload, request changes, resubmit, approve, public download and history.',
  );
  console.log('Screenshots:', app.dir);
} catch (error) {
  for (const context of browser?.contexts() || []) {
    for (const page of context.pages())
      console.error(
        page.url(),
        (
          await page
            .locator('main')
            .ariaSnapshot()
            .catch(() => '')
        ).slice(-1800),
      );
  }
  throw error;
} finally {
  await browser?.close();
  await app.stop();
}

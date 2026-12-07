import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { config } from '../src/config.js';

const base = process.env.BIRTHDAY_TEST_URL || 'http://127.0.0.1:3001/birthday-wish/';
const expectedAssets = await readdir(new URL('../dist/assets/', import.meta.url));
const builtHtml = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const entry = builtHtml.match(/src="([^"]+\.js)"/)[1];
await mkdir('test-results', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
const errors = [], failedResources = [];
try {
  for (const [name, settings] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
  ]) {
    const context = await browser.newContext(settings);
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) failedResources.push(`${response.status()} ${response.url()}`); });
    const response = await page.goto(base, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    assert.ok((await response.text()).includes(entry), 'the served HTML must reference this exact production build');
    await page.waitForSelector('[data-ready="true"]');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('#recipient').textContent(), config.recipient);
    assert.equal(await page.locator('#fallback-cake').isVisible(), false, 'the 3D canvas must initialize');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), true);
    await page.locator('#cake').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'burning');
    await page.waitForTimeout(100);
    await page.screenshot({ path: `test-results/production-${name}-fire.png` });
    await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'revealed', null, { timeout: 45000 });
    await page.screenshot({ path: `test-results/production-${name}-revealed.png` });
    const box = await page.locator('#envelope').boundingBox();
    if (name === 'mobile') await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    else await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForFunction(() => !document.querySelector('#unseal').disabled);
    await page.click('#unseal');
    await page.locator('#letter').waitFor({ state: 'visible', timeout: 20000 });
    await page.click('#show-letter-text');
    assert.equal(await page.locator('#letter-title').textContent(), config.letterTitle);
    assert.equal(await page.locator('#sender').textContent(), config.sender);
    assert.equal(await page.locator('#wishes').textContent(), config.wishes.join(''));
    assert.equal(await page.locator('#letter .letter-char:not(.is-visible)').count(), 0);
    await page.screenshot({ path: `test-results/production-${name}-letter.png` });
    if (config.music.enabled) {
      await page.waitForFunction(() => document.querySelector('#music').getAttribute('aria-pressed') === 'true');
      assert.equal(await page.locator('#audio-notice').isVisible(), false);
    }
    await page.click('#close-letter');
    await page.click('#replay');
    await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'ready');
    if (name === 'desktop') {
      for (const asset of expectedAssets) {
        const resource = await context.request.get(new URL(`assets/${asset}`, base).href);
        assert.equal(resource.status(), 200, asset);
      }
      if (config.music.src) {
        const resource = await context.request.get(new URL(config.music.src.replace(/^\//, ''), base).href, { headers: { Range: 'bytes=0-1023' } });
        assert.ok([200, 206].includes(resource.status()), 'music must load under the project path');
      }
    }
    await context.close();
    console.log(`PASS production ${name}: exact build, 3D fire, letter, replay, content, music and project asset paths`);
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(failedResources, []);
  console.log('Production verification passed with no JavaScript/shader errors or failed resources.');
} finally {
  await browser.close();
}

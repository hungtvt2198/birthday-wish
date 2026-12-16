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
    const letters = [{ sender: config.sender, wishes: config.wishes }, ...(config.additionalLetters ?? [])];
    assert.equal(await page.locator('#letter .letter-paper').count(), letters.length);
    for (let i = 0; i < letters.length; i++) {
      const card = page.locator('#letter .letter-paper').nth(i);
      assert.equal(await card.locator('.letter-signature').textContent(), letters[i].sender ?? '');
      assert.equal(await card.locator('.wishes').textContent(), letters[i].wishes.join(''));
    }
    assert.deepEqual(await page.locator('#letter').evaluate(node => {
      const style = getComputedStyle(node);
      return { background: style.backgroundColor, border: style.borderWidth, shadow: style.boxShadow };
    }), { background: 'rgba(0, 0, 0, 0)', border: '0px', shadow: 'none' });
    assert.equal(await page.locator('#letter .letter-char:not(.is-visible)').count(), 0);
    await page.waitForFunction(() => [...document.querySelectorAll('#letter .letter-paper')].every(card => card.getAnimations().every(animation => animation.playState === 'finished')));
    await page.screenshot({ path: `test-results/production-${name}-letter.png` });
    if (name === 'mobile') {
      const touch = await context.newCDPSession(page);
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 320, y: 400 }] });
      for (let x = 300; x >= 50; x -= 25) {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 400 }] });
        await page.waitForTimeout(16);
      }
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForFunction(() => document.querySelector('.letters-spread').scrollLeft > 100);
      await touch.detach();
      await page.locator('#letter .letter-paper').last().focus();
      await page.waitForFunction(() => {
        const box = document.querySelector('#letter .letter-paper:last-child').getBoundingClientRect();
        return box.left >= -1 && box.right <= innerWidth + 1;
      });
      await page.screenshot({ path: 'test-results/production-mobile-last-letter.png' });
    }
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
    console.log(`PASS production ${name}: exact build, 3D fire, four separate letters, content, replay, music and project paths${name === 'mobile' ? ', touch swipe and last card access' : ''}`);
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(failedResources, []);
  console.log('Production verification passed with no JavaScript/shader errors or failed resources.');
} finally {
  await browser.close();
}

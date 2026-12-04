import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const base = process.env.BIRTHDAY_TEST_URL || 'http://127.0.0.1:3000';
let checks = 0;
const errors = [];
async function check(name, fn) { await fn(); checks++; console.log(`PASS ${name}`); }
async function ready(browser, { disabled = false, synthesized = false, mobile = false } = {}) {
  const context = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : {});
  await context.addInitScript(() => {
    // Observe native audio playback; no play() promises or browser permissions are mocked.
    window.__birthdayMedia = [];
    window.__birthdayPlayAttempts = 0;
    window.__birthdayPlayFailures = [];
    window.__birthdayContexts = [];
    const NativeAudio = window.Audio;
    window.Audio = function (...args) {
      const audio = new NativeAudio(...args);
      window.__birthdayMedia.push(audio);
      const play = audio.play.bind(audio);
      audio.play = (...args) => {
        window.__birthdayFirstActivation ??= navigator.userActivation.hasBeenActive;
        window.__birthdayPlayAttempts++;
        const pending = play(...args);
        pending.catch(error => window.__birthdayPlayFailures.push(error.name));
        return pending;
      };
      return audio;
    };
    window.Audio.prototype = NativeAudio.prototype;
    const NativeContext = window.AudioContext;
    window.AudioContext = function (...args) {
      const context = new NativeContext(...args);
      window.__birthdayContexts.push(context);
      return context;
    };
    window.AudioContext.prototype = NativeContext.prototype;
    // Use the app's fallback cake so these audio-only checks do not compile 3D shaders.
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...args);
    };
  });
  if (disabled || synthesized) await context.route('**/src/config.js*', async route => {
    const response = await route.fetch();
    let body = await response.text();
    if (disabled) body = body.replace(/enabled:\s*true/, 'enabled: false');
    if (synthesized) body = body.replace(/src:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/, 'src: ""');
    await route.fulfill({ response, body });
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  if (!mobile) await page.waitForSelector('[data-ready="true"]');
  return { page, context };
}
async function playing(page) {
  await page.waitForFunction(() => document.querySelector('#music').getAttribute('aria-pressed') === 'true');
  await page.waitForFunction(() => window.__birthdayMedia.some(audio => !audio.paused && audio.currentTime > 0 && !audio.muted));
}
async function blocked(page) {
  await page.waitForFunction(() => window.__birthdayPlayAttempts === 1);
  await page.waitForTimeout(150);
  assert.equal(await page.locator('#music').getAttribute('aria-pressed'), 'false');
  assert.equal(await page.locator('#audio-notice').isVisible(), false);
  assert.equal(await page.evaluate(() => window.__birthdayPlayFailures.includes('NotAllowedError')), true);
}

const allowed = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const { page, context } = await ready(allowed);
  await check('native music starts on page load without any user input when permitted', async () => {
    await playing(page);
    assert.equal(await page.evaluate(() => window.__birthdayFirstActivation), false);
    assert.equal(await page.evaluate(() => window.__birthdayMedia.length), 1);
    assert.equal(await page.evaluate(() => window.__birthdayMedia[0].volume), .5);
    assert.equal(await page.evaluate(() => window.__birthdayMedia[0].loop), true);
  });
  await check('turning music off keeps it off during later interactions', async () => {
    await page.click('#music');
    assert.equal(await page.locator('#music').getAttribute('aria-pressed'), 'false');
    const attempts = await page.evaluate(() => window.__birthdayPlayAttempts);
    await page.click('#intro');
    await page.keyboard.press('a');
    await page.waitForTimeout(150);
    assert.equal(await page.locator('#music').getAttribute('aria-pressed'), 'false');
    assert.equal(await page.evaluate(() => window.__birthdayPlayAttempts), attempts);
    assert.equal(await page.evaluate(() => window.__birthdayMedia[0].paused), true);
  });
  await context.close();
  const disabled = await ready(allowed, { disabled: true });
  await check('music.enabled false skips autoplay and gestures, while the music button still works', async () => {
    assert.equal(await disabled.page.evaluate(() => window.__birthdayMedia.length), 0);
    await disabled.page.click('#intro');
    assert.equal(await disabled.page.evaluate(() => window.__birthdayMedia.length), 0);
    await disabled.page.click('#music');
    await playing(disabled.page);
  });
  await disabled.context.close();
} finally { await allowed.close(); }

const restricted = await chromium.launch({ channel: 'chrome', headless: true, args: [
  '--autoplay-policy=document-user-activation-required',
  '--disable-features=PreloadMediaEngagementData,MediaEngagementBypassAutoplayPolicies',
] });
try {
  const pointer = await ready(restricted);
  await check('blocked autoplay retries on a click anywhere, without the music button', async () => {
    await blocked(pointer.page);
    await pointer.page.click('#intro');
    await playing(pointer.page);
    assert.equal(await pointer.page.locator('.gift-page').getAttribute('data-stage'), 'ready');
    assert.equal(await pointer.page.evaluate(() => window.__birthdayMedia.length), 1);
  });
  await pointer.context.close();
  const keyboard = await ready(restricted);
  await check('blocked autoplay retries on the first keyboard interaction', async () => {
    await blocked(keyboard.page);
    await keyboard.page.keyboard.press('a');
    await playing(keyboard.page);
  });
  await keyboard.context.close();
  const touch = await ready(restricted, { mobile: true });
  // Inspect with userGesture:false: ordinary automation evaluation can itself grant activation.
  const session = await touch.context.newCDPSession(touch.page);
  const read = async expression => (await session.send('Runtime.evaluate', { expression, returnByValue: true, userGesture: false })).result.value;
  const waitRead = async expression => {
    for (let i = 0; i < 100; i++) {
      if (await read(expression)) return;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    assert.fail(`Timed out: ${expression}`);
  };
  await check('blocked autoplay starts on the first mobile tap without prior activation', async () => {
    await waitRead('document.querySelector(".gift-page")?.dataset.ready === "true"');
    await waitRead('window.__birthdayPlayFailures.includes("NotAllowedError")');
    assert.equal(await read('navigator.userActivation.hasBeenActive'), false);
    const point = await read('(() => { const r = document.querySelector("#intro").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()');
    await touch.page.touchscreen.tap(point.x, point.y);
    await waitRead('window.__birthdayMedia.some(a => !a.paused && a.currentTime > 0)');
    assert.equal(await read('document.querySelector("#music").getAttribute("aria-pressed")'), 'true');
  });
  await touch.context.close();
  const button = await ready(restricted);
  await check('the first music-button click starts once instead of immediately toggling off', async () => {
    await blocked(button.page);
    await button.page.click('#music');
    await playing(button.page);
    assert.equal(await button.page.evaluate(() => window.__birthdayPlayAttempts), 2);
  });
  await button.context.close();
  const synthesized = await ready(restricted, { synthesized: true });
  await check('a gesture resumes synthesized audio even while the autoplay resume is pending', async () => {
    assert.equal(await synthesized.page.evaluate(() => window.__birthdayContexts[0].state), 'suspended');
    await synthesized.page.click('#intro');
    await synthesized.page.waitForFunction(() => document.querySelector('#music').getAttribute('aria-pressed') === 'true');
    assert.equal(await synthesized.page.evaluate(() => window.__birthdayContexts[0].state), 'running');
    assert.equal(await synthesized.page.evaluate(() => window.__birthdayContexts.length), 1);
  });
  await synthesized.context.close();
  const synthButton = await ready(restricted, { synthesized: true });
  await check('the first music-button click also starts pending synthesized autoplay', async () => {
    assert.equal(await synthButton.page.evaluate(() => window.__birthdayContexts[0].state), 'suspended');
    await synthButton.page.click('#music');
    await synthButton.page.waitForFunction(() => document.querySelector('#music').getAttribute('aria-pressed') === 'true');
    assert.equal(await synthButton.page.evaluate(() => window.__birthdayContexts[0].state), 'running');
    await synthButton.page.click('#music');
    assert.equal(await synthButton.page.locator('#music').getAttribute('aria-pressed'), 'false');
  });
  await synthButton.context.close();
} finally { await restricted.close(); }
assert.deepEqual(errors, [], 'Unexpected page errors');
console.log(`${checks} autoplay checks passed with native Chrome audio.`);

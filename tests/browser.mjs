import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { config } from '../src/config.js';
import { getBurnDuration } from '../src/burn.js';

await mkdir('test-results', { recursive: true });
const base = process.env.BIRTHDAY_TEST_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let checks = 0;
async function check(name, fn) { await fn(); checks++; console.log(`PASS ${name}`); }
async function ready(context) {
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  await page.waitForSelector('[data-ready="true"]');
  return page;
}
async function stage(page, value) {
  await page.waitForFunction(value => document.querySelector('.gift-page').dataset.stage === value, value, { timeout: 45000 });
  if (value === 'letter') await page.locator('#letter').waitFor({ state: 'visible' });
}
async function ignite(page) { await page.locator('#cake').focus(); await page.keyboard.press('Enter'); }
async function clickEnvelope(page) {
  const box = await page.locator('#envelope').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
async function center(page) {
  await clickEnvelope(page);
  await stage(page, 'envelope');
  await page.waitForFunction(() => !document.querySelector('#unseal').disabled);
}
async function openLetter(page) { await center(page); await page.click('#unseal'); await stage(page, 'letter'); }
async function fits(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), true);
  const box = await page.locator('#cake').boundingBox();
  const viewport = page.viewportSize();
  assert.ok(box.height > 100 && box.width > 100);
  assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height);
  const footer = await page.locator('.page-footer').boundingBox();
  assert.ok(footer.y + footer.height <= viewport.height);
  const halo = await page.locator('.cake-halo').boundingBox();
  const cakeStage = await page.locator('.cake-stage').boundingBox();
  assert.ok(halo.y >= cakeStage.y, 'the decorative halo must not cover the greeting');
  if (await page.locator('#envelope').isVisible()) {
    const dock = await page.locator('#envelope-dock').boundingBox();
    assert.ok(dock.y + dock.height <= footer.y, 'envelope must stay above the footer');
  }
}
async function findBirthday(page) {
  const [year, month, day] = config.birthday.split('-').map(Number);
  const expected = config.dateHint.replaceAll('{day}', String(day)).replaceAll('{month}', String(month));
  const found = await page.evaluate(expected => {
    const canvas = document.querySelector('#cake'), hint = document.querySelector('#cake-hint');
    const rect = canvas.getBoundingClientRect();
    for (let y = .12; y < .85; y += .018) for (let x = .15; x < .85; x += .018) {
      const point = { x: rect.x + rect.width * x, y: rect.y + rect.height * y };
      canvas.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, isPrimary: true, clientX: point.x, clientY: point.y }));
      if (hint.textContent === expected) return point;
    }
    return null;
  }, expected);
  assert.ok(found, `birthday ${year}-${month}-${day} must be clickable in the initial camera view`);
  return found;
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ready(desktop);
  await check('initial cake uses WebGL and removed controls are absent', async () => {
    assert.equal(await page.locator('#fallback-cake').isVisible(), false);
    assert.equal(await page.locator('#ignite, #skip-fire, #action-note, #focus-calendar').count(), 0);
    assert.equal(await page.locator('#envelope').isVisible(), false);
    assert.equal(await page.locator('#letter').isVisible(), false);
  });
  await check('cake messages wrap and fit using actual canvas font measurements', async () => {
    const samples = [config.cakeMessage, 'Happy Birthday, Phương Anh!',
      'Chúc mừng sinh nhật Phương Anh, chúc bạn luôn vui vẻ, hạnh phúc và gặp nhiều may mắn!',
      'Một\nHai\nBa\nBốn'];
    const results = await page.evaluate(async messages => {
      const { layoutCakeText } = await import('/src/cake-text.js');
      const context = document.createElement('canvas').getContext('2d');
      context.textAlign = 'center';
      const measure = (text, size) => {
        context.font = `italic ${size}px Georgia`;
        const metrics = context.measureText(text);
        return Math.max(metrics.width, 2 * metrics.actualBoundingBoxLeft, 2 * metrics.actualBoundingBoxRight);
      };
      return messages.map(text => {
        const layout = layoutCakeText(text, measure);
        return { ...layout, widths: layout.lines.map(line => measure(line, layout.fontSize)) };
      });
    }, samples);
    for (let i = 0; i < results.length; i++) {
      assert.ok(results[i].widths.every(width => width <= 720));
      assert.ok(results[i].lines.length * results[i].lineHeight <= 360);
      assert.equal(results[i].lines.join(' ').replace(/\s+/g, ' '), samples[i].replace(/\s+/g, ' '));
    }
    assert.equal(results[1].lines.length, 2);
    assert.ok(results[1].fontSize >= 90);
    assert.equal(results[3].lines.length, 4);
  });
  await check('requested decorative motion visibly moves in both system motion modes', async () => {
    for (const preference of ['no-preference', 'reduce']) {
      await page.emulateMedia({ reducedMotion: preference });
      for (const selector of ['.date-tag', '.doodle-spark', '.cake-annotation', '.cake-annotation svg']) {
      const motion = await page.locator(selector).evaluate(node => {
        const style = getComputedStyle(node);
        return { name: style.animationName, duration: parseFloat(style.animationDuration), transform: style.transform };
      });
      assert.notEqual(motion.name, 'none');
      assert.ok(motion.duration > 0);
      assert.notEqual(motion.transform, 'none', 'motion must preserve the original illustration rotation');
      const frames = await page.locator(selector).evaluate(node => {
        const animation = node.getAnimations()[0];
        const snapshot = () => {
          const style = getComputedStyle(node);
          return [style.rotate, style.translate, style.scale, style.opacity];
        };
        animation.pause(); animation.currentTime = 0;
        const from = snapshot();
        animation.currentTime = animation.effect.getTiming().duration / 2;
        const to = snapshot();
        animation.play();
        return { from, to };
      });
      assert.notDeepEqual(frames.from, frames.to, `${selector} must actually move in ${preference}`);
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });
  for (const [width, height] of [[1440,900], [1366,768], [1280,720], [390,844], [375,667], [740,390], [844,390], [896,414]]) {
    await check(`viewport ${width}x${height} fits the cake and footer without page scrolling`, async () => {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      await fits(page);
      await page.screenshot({ path: `test-results/viewport-${width}x${height}.png` });
    });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);
  await check('the text identified in the reference images comes from config', async () => {
    assert.equal(await page.locator('#cake-annotation').textContent(), config.cakeAnnotation);
    assert.equal(await page.locator('#cake-description').textContent(), config.cakeDescription);
    assert.equal(await page.locator('#cake-hint').textContent(), config.readyHint);
  });
  await check('all five motion durations match the current saved config', async () => {
    for (const [key, selector, fallback] of [
      ['dateTag', '.date-tag', 6], ['envelope', '#envelope', 6], ['star', '.doodle-spark', 5.5],
      ['annotation', '.cake-annotation', 7], ['arrow', '.cake-annotation svg', 6],
    ]) {
      const seconds = config.motionDurations?.[key];
      const expected = Number.isFinite(seconds) && seconds > 0 ? seconds : fallback;
      const actual = await page.locator(selector).evaluate(node => parseFloat(getComputedStyle(node).animationDuration));
      assert.equal(actual, expected, `${key} must use the value saved in src/config.js`);
    }
  });
  let birthday;
  await check('the birthday is selectable without a zoom button and hover adds no duplicate ring', async () => {
    birthday = await findBirthday(page);
    // Freeze decorative overlays so this comparison isolates the birthday marker.
    await page.locator('.gift-page').evaluate(async node => {
      const animations = node.getAnimations({ subtree: true });
      for (const animation of animations) animation.pause();
      await Promise.all(animations.map(animation => animation.ready));
    });
    await page.mouse.move(20, 20);
    const before = await page.locator('#cake').screenshot({ path: 'test-results/birthday-hover-before.png' });
    await page.mouse.move(birthday.x, birthday.y);
    const after = await page.locator('#cake').screenshot({ path: 'test-results/birthday-hover-after.png' });
    const maxDifference = await page.evaluate(async ({ before, after }) => {
      const pixels = async encoded => {
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${encoded}`)).blob());
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const context = canvas.getContext('2d');
        context.drawImage(bitmap, 0, 0);
        return context.getImageData(0, 0, bitmap.width, bitmap.height).data;
      };
      const a = await pixels(before), b = await pixels(after);
      let maximum = 0;
      for (let i = 0; i < a.length; i++) maximum = Math.max(maximum, Math.abs(a[i] - b[i]));
      return maximum;
    }, { before: before.toString('base64'), after: after.toString('base64') });
    // GPU rounding can change one channel by 1; an extra colored ring changes it much more.
    assert.ok(maxDifference <= 1, 'hover must not add a second birthday ring');
    await page.screenshot({ path: 'test-results/calendar-birthday-hover.png' });
    await page.locator('.gift-page').evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.play()));
  });
  await check('clicking the selected date ignites there and replay cancels completion', async () => {
    await page.mouse.click(birthday.x, birthday.y);
    await stage(page, 'burning');
    assert.match(await page.locator('#status').innerText(), /Lửa bắt đầu tại ngày/);
    await page.waitForTimeout(80);
    await page.screenshot({ path: 'test-results/fire-immediate-spread.png' });
    await page.click('#replay');
    await stage(page, 'ready');
    await page.waitForTimeout(getBurnDuration(config.fire.duration) * 1000 + 100);
    await stage(page, 'ready');
  });
  await check('dragging changes the 3D view without igniting', async () => {
    const box = await page.locator('#cake').boundingBox();
    const before = await page.locator('#cake').screenshot();
    await page.mouse.move(box.x + box.width * .5, box.y + box.height * .4);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * .65, box.y + box.height * .6, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(100);
    assert.equal(before.equals(await page.locator('#cake').screenshot()), false);
    await stage(page, 'ready');
    await page.screenshot({ path: 'test-results/cake-blue-bows-tilted.png' });
  });
  await check('keyboard ignition preserves the configured duration and reveals configurable text', async () => {
    await ignite(page);
    await stage(page, 'burning');
    await page.waitForTimeout(Math.min(200, config.fire.duration * 100));
    await stage(page, 'burning');
    assert.equal(await page.locator('#envelope').isVisible(), false);
    await stage(page, 'revealed');
    assert.equal(await page.locator('#cake-hint').textContent(), config.revealedHint);
    await fits(page);
    await page.screenshot({ path: 'test-results/desktop-revealed.png' });
  });
  await check('the envelope floats gently and pauses for an intentional click', async () => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await page.locator('#envelope').evaluate(node => getComputedStyle(node).animationName), 'envelope-drift');
    // Move the real pointer: locator.hover waits for stability before approaching an animated target.
    const box = await page.locator('#envelope').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    assert.equal(await page.locator('#envelope').evaluate(node => getComputedStyle(node).animationPlayState), 'paused');
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await stage(page, 'envelope');
    await page.waitForFunction(() => !document.querySelector('#unseal').disabled);
    await page.click('#close-envelope');
    await stage(page, 'revealed');
    await page.mouse.move(20, 20);
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });
  for (const [width, height] of [[320,568], [360,640], [844,390], [896,414]]) {
    await check(`revealed envelope fits above the footer at ${width}x${height}`, async () => {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      await fits(page);
      await page.screenshot({ path: `test-results/revealed-${width}x${height}.png` });
    });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(150);
  await check('first click centers a sealed envelope and waits for the second click', async () => {
    await center(page);
    await page.waitForTimeout(150);
    await stage(page, 'envelope');
    assert.equal(await page.locator('#letter').isVisible(), false);
    assert.equal(await page.locator('.centered-envelope .envelope-paper').isVisible(), false);
    const box = await page.locator('.centered-envelope').boundingBox();
    assert.ok(box.width > 450 && Math.abs(box.x + box.width / 2 - 720) < 5);
    await page.screenshot({ path: 'test-results/envelope-centered.png' });
  });
  await check('the flap finishes opening before the paper appears or moves', async () => {
    await page.click('#unseal');
    await stage(page, 'opening');
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.centered-envelope .envelope-paper').isVisible(), false);
    assert.equal(await page.locator('.centered-envelope .envelope-paper').evaluate(node => node.getAnimations().length), 0);
    await page.waitForFunction(() => document.querySelector('#envelope-preview').dataset.step === 'extracting');
    assert.equal(await page.locator('.centered-envelope .envelope-flap').evaluate(node => node.getAnimations().every(animation => animation.playState === 'finished')), true);
    await page.waitForTimeout(500);
    assert.equal(await page.locator('#letter').isVisible(), false);
    await page.screenshot({ path: 'test-results/envelope-opening.png' });
    await stage(page, 'letter');
  });
  await check('text appears in a left-to-right sequence and can be shown immediately', async () => {
    await page.waitForTimeout(1150);
    const counts = await page.locator('#letter').evaluate(node => {
      const chars = [...node.querySelectorAll('.letter-char')];
      const visible = chars.filter(char => char.classList.contains('is-visible')).length;
      const prefix = [...node.querySelectorAll('.letter-paper')].every(card => {
        const group = [...card.querySelectorAll('.letter-char')];
        const count = group.filter(char => char.classList.contains('is-visible')).length;
        return group.every((char, i) => char.classList.contains('is-visible') === (i < count));
      });
      return { total: chars.length, visible, prefix };
    });
    assert.ok(counts.visible > 0 && counts.visible < counts.total && counts.prefix);
    await page.screenshot({ path: 'test-results/letter-typing.png' });
    await page.click('#show-letter-text');
    assert.equal(await page.locator('#letter .letter-char:not(.is-visible)').count(), 0);
    assert.equal(await page.locator('#sender').innerText(), config.sender);
    await page.screenshot({ path: 'test-results/desktop-letter.png' });
    await page.keyboard.press('Escape');
    await stage(page, 'revealed');
  });
  await check('Escape cancels arrival and flap opening without a delayed paper or dialog', async () => {
    await clickEnvelope(page);
    await page.keyboard.press('Escape');
    await stage(page, 'revealed');
    await center(page);
    await page.click('#unseal');
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await stage(page, 'revealed');
    await page.waitForTimeout(2700);
    assert.equal(await page.locator('#letter').isVisible(), false);
    await openLetter(page);
    await page.click('#close-letter');
    await stage(page, 'revealed');
  });
  await check('music switches off and on after interaction', async () => {
    if (await page.locator('#music').getAttribute('aria-pressed') === 'true') await page.click('#music');
    await page.click('#music');
    await page.waitForFunction(() => document.querySelector('#music').getAttribute('aria-pressed') === 'true');
    await page.click('#music');
    assert.equal(await page.locator('#music').getAttribute('aria-pressed'), 'false');
  });
  await check('WebGL context loss during envelope preview keeps the revealed message', async () => {
    await center(page);
    await page.locator('#cake').dispatchEvent('webglcontextlost');
    assert.equal(await page.locator('#fallback-message').isHidden(), false);
    assert.equal(await page.locator('#fallback-calendar').isHidden(), true);
    await page.click('#unseal');
    await stage(page, 'letter');
  });
  await desktop.close();

  const mobile = await browser.newContext({ viewport: { width:390, height:844 }, isMobile:true, hasTouch:true, deviceScaleFactor:2, reducedMotion:'reduce' });
  const phone = await ready(mobile);
  await check('mobile touch completes the cake and letter flow without page scrollbars', async () => {
    const point = await findBirthday(phone);
    await phone.touchscreen.tap(point.x, point.y);
    await stage(phone, 'burning');
    await stage(phone, 'revealed');
    await fits(phone);
    assert.equal(await phone.locator('#confetti i').count(), 0);
    await phone.screenshot({ path: 'test-results/mobile-revealed.png' });
    await openLetter(phone);
    await phone.click('#show-letter-text');
    await phone.screenshot({ path: 'test-results/mobile-letter.png' });
    assert.equal(await phone.locator('#letter').evaluate(node => getComputedStyle(node).scrollbarWidth), 'none');
    await phone.locator('#letter .letter-paper').first().evaluate(node => { node.scrollTop = node.scrollHeight; });
    const lastContent = config.sender ? '#sender' : config.closing ? '#letter-closing' : '#letter .letter-paper:first-child .letter-bottom';
    assert.equal(await phone.locator(lastContent).isVisible(), true);
  });
  await mobile.close();

  const fallbackContext = await browser.newContext({ reducedMotion:'reduce' });
  await fallbackContext.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type,...args) { return type.startsWith('webgl') ? null : original.call(this,type,...args); };
  });
  const fallback = await ready(fallbackContext);
  await check('without WebGL the fallback cake itself opens the gift', async () => {
    await fallback.locator('#fallback-cake').focus();
    await fallback.keyboard.press('Enter');
    await stage(fallback, 'revealed');
    await openLetter(fallback);
  });
  await fallbackContext.close();

  const missingContext = await browser.newContext({ reducedMotion:'reduce' });
  await missingContext.route('**/src/config.js*', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/src:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/, 'src: "/music/not-found.mp3"');
    await route.fulfill({ response, body });
  });
  const missing = await ready(missingContext);
  await check('missing music displays a notice while the gift still works', async () => {
    await ignite(missing);
    await missing.locator('#audio-notice').waitFor({ state:'visible' });
    await stage(missing, 'revealed');
    await openLetter(missing);
  });
  await missingContext.close();

  const motionOffContext = await browser.newContext({ reducedMotion: 'no-preference' });
  await motionOffContext.route('**/src/config.js*', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/decorativeMotion:\s*true/, 'decorativeMotion: false');
    await route.fulfill({ response, body });
  });
  const motionOff = await ready(motionOffContext);
  await check('decorativeMotion false in config disables the requested decorations', async () => {
    assert.equal(await motionOff.locator('.gift-page').getAttribute('data-decorative-motion'), 'false');
    for (const selector of ['.date-tag', '.doodle-spark', '.cake-annotation', '.cake-annotation svg']) {
      assert.equal(await motionOff.locator(selector).evaluate(node => getComputedStyle(node).animationName), 'none');
    }
  });
  await motionOffContext.close();
  for (const [name, durations, expected] of [
    ['custom positive motion durations', { dateTag: .75, envelope: 1.25, star: 2.5, annotation: 3, arrow: 4 }, [.75, 1.25, 2.5, 3, 4]],
    ['invalid or missing durations use the original defaults', { dateTag: 0, envelope: -2, star: 'fast', annotation: null }, [6, 6, 5.5, 7, 6]],
  ]) {
    const durationContext = await browser.newContext({ reducedMotion: 'reduce' });
    await durationContext.route('**/src/config.js*', async route => {
      const response = await route.fetch();
      const body = (await response.text()).replace('export const config =', 'const baseConfig =') +
        `\nexport const config = { ...baseConfig, motionDurations: ${JSON.stringify(durations)} };\n`;
      await route.fulfill({ response, body });
    });
    const durationPage = await ready(durationContext);
    await check(name, async () => {
      const selectors = ['.date-tag', '#envelope', '.doodle-spark', '.cake-annotation', '.cake-annotation svg'];
      for (let i = 0; i < selectors.length; i++) {
        const duration = await durationPage.locator(selectors[i]).evaluate(node => parseFloat(getComputedStyle(node).animationDuration));
        assert.equal(duration, expected[i], selectors[i]);
      }
    });
    await durationContext.close();
  }
  assert.deepEqual(errors, [], 'Unexpected browser errors');
  console.log(`${checks} browser checks passed; no uncaught page errors.`);
} finally { await browser.close(); }

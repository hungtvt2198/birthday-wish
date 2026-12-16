import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { config } from '../src/config.js';

const additions = [
  { sender: 'Mie', text: 'Happy Birthday bà hoàng màu hồng! Chúc bà ngày càng xinh iu, ví tiền căng phồng, cuộc sống màu hồng, công việc thong dong, sớm có người thương để mùa đông không còn lạnh lẽo. 🎂' },
  { sender: 'Maria Hoàn Trâm', text: 'Chúc tuổi mới của em có những ngày thật vui, những người bạn thật tốt và đủ tự tin để thử những điều mình thích. Mong em sớm có người yêu thương Happy Birthday! ✨' },
  { sender: 'Uyên Chun', text: 'Năm sau lấy chồng.' },
];
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
const errors = [];
await mkdir('test-results', { recursive: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true, isMobile: true });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.BIRTHDAY_TEST_URL || 'http://127.0.0.1:3000');
  await page.waitForSelector('[data-ready="true"]');
  assert.equal(await page.locator('#envelope-dock .envelope').count(), 1, 'one shared envelope opens all four cards');
  assert.equal(await page.locator('#letter .letter-paper').count(), 4);
  assert.equal(await page.locator('#envelope-dock').isVisible(), false);
  await page.locator('#cake').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'revealed');
  const cards = [{ sender: config.sender, text: config.wishes.join('') }, ...additions];
  async function openAll() {
    const button = page.locator('#envelope');
    const box = await button.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForFunction(() => !document.querySelector('#unseal').disabled);
    assert.equal(await page.locator('#letter').isVisible(), false);
    await page.click('#unseal');
    await page.locator('#letter').waitFor({ state: 'visible' });
  }
  await openAll();
  await page.waitForFunction(() => [...document.querySelectorAll('#letter .letter-paper')].every(card => card.querySelectorAll('.letter-char.is-visible').length > 0));
  for (let i = 0; i < cards.length; i++) {
    const card = page.locator('#letter .letter-paper').nth(i);
    assert.equal(await card.locator('.letter-signature').textContent(), cards[i].sender);
    assert.equal(await card.locator('.wishes').textContent(), cards[i].text);
    assert.ok(await card.locator('.letter-char.is-visible').count() > 0, 'each card types concurrently');
  }
  await page.click('#show-letter-text');
  assert.equal(await page.locator('#letter .letter-char:not(.is-visible)').count(), 0);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(200);
    const boxes = await page.locator('#letter .letter-paper').evaluateAll(nodes => nodes.map(node => {
      const box = node.getBoundingClientRect();
      return { x: box.x, y: box.y, right: box.right, bottom: box.bottom, width: box.width };
    }));
    assert.equal(boxes.length, 4);
    for (const box of boxes) assert.ok(box.y >= 0 && box.bottom <= viewport.height && box.width >= 120, 'each separate card fits vertically');
    assert.ok(boxes.every((box, i) => i === 0 || box.x > boxes[i - 1].right + 4), 'cards are separate papers in one row, not a 2x2 grid');
    const outer = await page.locator('#letter').evaluate(node => ({ background: getComputedStyle(node).backgroundColor, border: getComputedStyle(node).borderWidth, shadow: getComputedStyle(node).boxShadow }));
    assert.deepEqual(outer, { background: 'rgba(0, 0, 0, 0)', border: '0px', shadow: 'none' }, 'there is no shared square panel around the four papers');
    if (viewport.width >= 1000) for (const box of boxes) assert.ok(box.x >= 0 && box.right <= viewport.width, 'wide screens show all four papers side by side');
    for (let i = 0; i < cards.length; i++) {
      await page.locator('#letter .letter-paper').nth(i).evaluate(node => node.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }));
      await page.waitForFunction(index => {
        const box = document.querySelectorAll('#letter .letter-paper')[index].getBoundingClientRect();
        return box.x >= -1 && box.right <= innerWidth + 1;
      }, i);
    }
    await page.locator('#letter .letter-paper').first().evaluate(node => node.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), true);
    await page.screenshot({ path: `test-results/letters-${viewport.width}x${viewport.height}.png` });
  }
  await page.setViewportSize({ width: 320, height: 568 });
  const touch = await page.context().newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 270, y: 300 }] });
  for (let x = 250; x >= 50; x -= 20) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 300 }] });
    await page.waitForTimeout(16);
  }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForFunction(() => document.querySelector('.letters-spread').scrollLeft > 100, null, { timeout: 5000 });
  await touch.detach();
  const scroll = await page.locator('#letter .letter-paper').first().evaluate(node => { node.scrollTop = node.scrollHeight; return node.scrollTop; });
  assert.ok(scroll > 0, 'a long card can scroll independently');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'revealed');
  assert.equal(await page.locator('#envelope').evaluate(node => node === document.activeElement), true);
  await openAll();
  assert.equal(await page.locator('.letters-spread').evaluate(node => node.scrollLeft), 0, 'reopening returns to the first paper');
  assert.ok(await page.locator('#letter .letter-paper').evaluateAll(nodes => nodes.every(node => node.scrollTop === 0)), 'reopening starts all cards at the top');
  await page.click('#show-letter-text');
  assert.equal(await page.locator('#letter .letter-char:not(.is-visible)').count(), 0);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'revealed');
  await page.locator('#envelope').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'revealed');
  await page.click('#replay');
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'ready');
  assert.equal(await page.locator('#envelope-dock').isVisible(), false);
  assert.deepEqual(errors, []);
  console.log('PASS four separate papers: one opening, exact content, parallel typing, no outer frame, horizontal browsing, independent scrolling, reopen and cancel');
} finally {
  await browser.close();
}

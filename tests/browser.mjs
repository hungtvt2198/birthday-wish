import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { config } from '../src/config.js';

await mkdir("test-results", { recursive: true });
const base = process.env.BIRTHDAY_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
let checks = 0;
const errors = [];
async function ready(context) {
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(base);
  await page.waitForSelector('[data-ready="true"]');
  return page;
}
async function stage(page, expected) {
  await page.waitForFunction(
    (s) => document.querySelector(".gift-page").dataset.stage === s,
    expected,
    { timeout: 45000 },
  );
}
async function check(name, fn) {
  await fn();
  checks++;
  console.log(`PASS ${name}`);
}
try {
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 960 },
  });
  const page = await ready(desktop);
  await check("initial cake is real WebGL and envelope is hidden", async () => {
    assert.equal(await page.locator("#cake").isVisible(), true);
    assert.equal(await page.locator("#fallback-cake").isVisible(), false);
    assert.equal(await page.locator("#envelope").isVisible(), false);
    assert.equal(await page.locator("#letter").isVisible(), false);
    await page.screenshot({
      path: "test-results/desktop-initial.png",
      fullPage: true,
    });
  });
  await check("dragging the cake does not ignite it", async () => {
    const rect = await page.locator("#cake").boundingBox();
    await page.mouse.move(
      rect.x + rect.width * 0.4,
      rect.y + rect.height * 0.45,
    );
    await page.mouse.down();
    await page.mouse.move(
      rect.x + rect.width * 0.7,
      rect.y + rect.height * 0.45,
      { steps: 12 },
    );
    await page.mouse.up();
    await stage(page, "ready");
  });
  await check('dragging vertically changes the 3D viewing angle without igniting', async () => {
    await page.waitForTimeout(400);
    const before = await page.locator('#cake').screenshot();
    const rect = await page.locator('#cake').boundingBox();
    await page.mouse.move(rect.x + rect.width * 0.55, rect.y + rect.height * 0.45);
    await page.mouse.down();
    await page.mouse.move(rect.x + rect.width * 0.55, rect.y + rect.height * 0.65, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(450);
    const after = await page.locator('#cake').screenshot();
    assert.equal(before.equals(after), false);
    await stage(page, 'ready');
    await page.screenshot({ path: 'test-results/cake-tilted.png', fullPage: true });
  });
  await check("replay during burning cancels its completion", async () => {
    await page.click("#ignite");
    await stage(page, "burning");
    assert.equal(await page.locator("#envelope").isVisible(), false);
    await page.click("#replay");
    await stage(page, "ready");
    await page.waitForTimeout(5500);
    await stage(page, "ready");
    assert.equal(await page.locator("#envelope").isVisible(), false);
  });
  await check("burning reveals the envelope only when complete", async () => {
    await page.click("#ignite");
    await stage(page, "burning");
    await page.waitForTimeout(1700);
    await page.screenshot({
      path: "test-results/desktop-burning.png",
      fullPage: true,
    });
    await page.waitForTimeout(5500);
    assert.equal(await page.locator('.gift-page').getAttribute('data-stage'), 'burning', 'flames must remain visible past seven seconds');
    assert.equal(await page.locator('#envelope').isVisible(), false);
    await page.screenshot({ path: 'test-results/desktop-fire-slow.png', fullPage: true });
    await stage(page, "revealed");
    assert.equal(await page.locator("#envelope").isVisible(), true);
    assert.equal(await page.locator("#letter").isVisible(), false);
    await page.screenshot({
      path: "test-results/desktop-revealed.png",
      fullPage: true,
    });
  });
  await check(
    "keyboard opens, closes and rereads the personal letter",
    async () => {
      await page.locator("#envelope").focus();
      await page.keyboard.press("Enter");
      await stage(page, "letter");
      assert.equal(await page.locator("#letter").isVisible(), true);
      assert.equal(
        await page.locator("#sender").innerText(),
        config.sender,
      );
      await page.screenshot({
        path: "test-results/desktop-letter.png",
        fullPage: true,
      });
      await page.keyboard.press("Escape");
      await stage(page, "revealed");
      await page.click("#envelope");
      await stage(page, "letter");
      await page.click("#close-letter");
      await page.click("#replay");
      await stage(page, "ready");
    },
  );
  await check("music can be switched off and on", async () => {
    if ((await page.locator("#music").getAttribute("aria-pressed")) === "true")
      await page.click("#music");
    assert.equal(
      await page.locator("#music").getAttribute("aria-pressed"),
      "false",
    );
    await page.click("#music");
    await page.waitForFunction(
      () =>
        document.querySelector("#music").getAttribute("aria-pressed") ===
        "true",
    );
    await page.click("#music");
    assert.equal(
      await page.locator("#music").getAttribute("aria-pressed"),
      "false",
    );
  });
  await check(
    "returning from a cached navigation preserves a burn in progress",
    async () => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.click("#ignite");
      await stage(page, "burning");
      await page.evaluate(() =>
        dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })),
      );
      await page.evaluate(() =>
        dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
      );
      await stage(page, "revealed");
      await page.click("#replay");
      await page.click("#ignite");
      await stage(page, "revealed");
    },
  );
  await desktop.close();

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  const phone = await ready(mobile);
  await check("mobile portrait fits with no horizontal overflow", async () => {
    assert.equal(
      await phone.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    await phone.screenshot({
      path: "test-results/mobile-initial.png",
      fullPage: true,
    });
  });
  await check("mobile reduced motion keeps the complete flow", async () => {
    await phone.locator("#ignite").tap();
    await phone.waitForTimeout(1700);
    assert.equal(await phone.locator('.gift-page').getAttribute('data-stage'), 'burning', 'explicit ignition must show flames even when the system requests reduced motion');
    await phone.screenshot({ path: 'test-results/reduced-motion-explicit-fire.png', fullPage: true });
    await phone.locator('#skip-fire').tap();
    await stage(phone, "revealed");
    assert.equal(await phone.locator("#confetti i").count(), 0);
    await phone.locator("#envelope").tap();
    await stage(phone, "letter");
    assert.equal(await phone.locator("#letter").isVisible(), true);
    await phone.screenshot({
      path: "test-results/mobile-letter.png",
      fullPage: true,
    });
  });
  await check('reduced-motion visitors can open the gift without the fire animation', async () => {
    await phone.locator('#close-letter').tap();
    await phone.locator('#replay').tap();
    await phone.locator('#skip-fire').tap();
    await stage(phone, 'revealed');
    await phone.locator('#envelope').tap();
    await stage(phone, 'letter');
  });
  await mobile.close();

  const fallbackContext = await browser.newContext({ reducedMotion: "reduce" });
  await fallbackContext.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith("webgl")
        ? null
        : getContext.call(this, type, ...args);
    };
  });
  const fallback = await ready(fallbackContext);
  await check(
    "WebGL unavailable still allows cake, envelope and letter",
    async () => {
      assert.equal(await fallback.locator("#fallback-cake").isVisible(), true);
      assert.equal(await fallback.locator('#ignite span').innerText(), 'Mở quà');
      await fallback.click("#ignite");
      await stage(fallback, "revealed");
      assert.equal(
        await fallback.locator("#fallback-message").isVisible(),
        true,
      );
      await fallback.click("#envelope");
      await stage(fallback, "letter");
    },
  );
  await fallbackContext.close();

  const missingContext = await browser.newContext({ reducedMotion: "reduce" });
  // Intercept only config, to exercise the actual MP3 playback failure path.
  await missingContext.route("**/src/config.js*", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /src:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/,
      'src: "/music/not-found.mp3"',
    );
    await route.fulfill({ response, body });
  });
  const missing = await ready(missingContext);
  await check(
    "missing MP3 shows a notice and does not block the gift",
    async () => {
      await missing.click("#ignite");
      await missing.locator("#audio-notice").waitFor({ state: "visible" });
      await stage(missing, "revealed");
      await missing.click("#envelope");
      await stage(missing, "letter");
      assert.equal(
        await missing.locator("#music").getAttribute("aria-pressed"),
        "false",
      );
    },
  );
  await missingContext.close();
  assert.deepEqual(errors, [], "Unexpected browser errors");
  console.log(`${checks} browser checks passed; no uncaught page errors.`);
} finally {
  await browser.close();
}

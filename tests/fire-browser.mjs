import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.BIRTHDAY_TEST_URL || 'http://127.0.0.1:3000';
await mkdir('test-results', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 720 } });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/__fire-test', route => route.fulfill({ contentType: 'text/html', body: '<style>body{margin:0;background:#181010}canvas{display:block}</style><canvas></canvas>' }));
  await page.goto(`${base}/__fire-test`);
  const metrics = await page.evaluate(async () => {
    const THREE = await import('/node_modules/three/build/three.module.js');
    const { createFire } = await import('/src/fire.js');
    const { getBurnFrame } = await import('/src/burn.js');
    const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas'), antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(960, 720);
    renderer.setClearColor(0x181010);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 4 / 3, 0.1, 30);
    camera.position.set(0, 4.2, 6);
    camera.lookAt(0, 2, 0);
    const fire = createFire();
    fire.setOrigin({ x: 0.65, y: 0.35 });
    scene.add(fire.mesh);
    const target = new THREE.WebGLRenderTarget(240, 180);
    function sample(time, rotation = 0) {
      fire.mesh.rotation.y = rotation;
      fire.update(time, getBurnFrame(3, 10, { x: 0.65, y: 0.35 }), camera.position);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      const pixels = new Uint8Array(240 * 180 * 4);
      renderer.readRenderTargetPixels(target, 0, 0, 240, 180, pixels);
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return pixels;
    }
    // Warm up: particles and shader compilation must both be exercised.
    for (let i = 0; i <= 120; i++) fire.update(i / 60, getBurnFrame(3, 10, { x: 0.65, y: 0.35 }), camera.position);
    const a = sample(2), b = sample(2 + 1 / 60);
    let signal = 0, delta = 0, lit = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i] > 90 && a[i] > a[i + 2] * 1.5) lit++;
      for (let c = 0; c < 3; c++) {
        signal += Math.abs(a[i + c] - (c === 0 ? 24 : 16));
        delta += Math.abs(a[i + c] - b[i + c]);
      }
    }
    const rotated = sample(2 + 2 / 60, Math.PI * 0.65);
    let rotatedLit = 0, rotationChange = 0;
    for (let i = 0; i < rotated.length; i += 4) {
      if (rotated[i] > 90 && rotated[i] > rotated[i + 2] * 1.5) rotatedLit++;
      rotationChange += Math.abs(rotated[i] - b[i]);
    }
    const result = { litPixels: lit, adjacentFrameChange: delta / signal, rotatedLitPixels: rotatedLit, rotationChange: rotationChange / signal };
    window.fireTest = { fire, sample };
    return result;
  });
  assert.ok(metrics.litPixels > 150, 'the real WebGL shader must produce visible fire');
  assert.ok(metrics.adjacentFrameChange > 0.001 && metrics.adjacentFrameChange < 0.18, 'fire should move continuously without frame-wide flicker');
  assert.ok(metrics.rotatedLitPixels > 150 && metrics.rotationChange > 0.05, 'off-center fire must remain visible and change perspective after rotation');
  await page.screenshot({ path: 'test-results/fire-volume-rotated.png' });
  await page.evaluate(() => window.fireTest.sample(2 + 3 / 60));
  await page.screenshot({ path: 'test-results/fire-volume-front.png' });
  console.log('PASS WebGL fire is visible, animated smoothly and renders after rotation', metrics);

  // Test a long burn in memory, preserving the user's actual config file.
  await page.route('**/src/config.js*', async route => {
    const response = await route.fetch();
    const source = await response.text();
    await route.fulfill({ response, body: `${source}\nconfig.fire.duration = 10;` });
  });
  await page.goto(base);
  await page.waitForSelector('[data-ready="true"]');
  await page.locator('#cake').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'burning');
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/fire-on-cake-start.png' });
  await page.waitForTimeout(2100);
  await page.screenshot({ path: 'test-results/fire-on-cake-middle.png' });
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'revealed', null, { timeout: 40000 });
  await page.click('#replay');
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'ready');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#cake').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'burning');
  await page.waitForTimeout(400); // Exclude shader compilation from frame cadence.
  metrics.mobileViewportFrames = await page.evaluate(() => new Promise(resolve => {
    const intervals = [];
    let previous;
    function frame(now) {
      if (previous !== undefined) intervals.push(now - previous);
      previous = now;
      if (intervals.length < 30) requestAnimationFrame(frame);
      else {
        intervals.sort((a, b) => a - b);
        resolve({ medianMs: intervals[15], p90Ms: intervals[27] });
      }
    }
    requestAnimationFrame(frame);
  }));
  await page.screenshot({ path: 'test-results/fire-on-cake-mobile.png' });
  await page.waitForFunction(() => document.querySelector('.gift-page').dataset.stage === 'revealed', null, { timeout: 40000 });
  assert.deepEqual(errors, [], 'no JavaScript or shader compilation errors');
  await writeFile('test-results/fire-metrics.json', JSON.stringify(metrics, null, 2));
  console.log('PASS real cake burns on desktop/mobile viewport and replay restores the calendar without WebGL errors', metrics.mobileViewportFrames);
} finally {
  await browser.close();
}

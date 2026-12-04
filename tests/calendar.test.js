import test from 'node:test';
import assert from 'node:assert/strict';
import { getCalendarLayout, getCalendarDayAtUv } from '../src/calendar.js';
import { getBurnFrame, normalizeBurnOrigin } from '../src/burn.js';
import { createFire } from '../src/fire.js';

test('date drawing and picking share the same UVs, including leap days', () => {
  const layout = getCalendarLayout('2026-12-04');
  assert.equal(layout.cells.length, 31);
  const birthday = layout.cells.find(cell => cell.day === 4);
  assert.equal(birthday.column, 4);
  assert.equal(birthday.uv.y, 1 - birthday.y / 1024);
  for (const cell of layout.cells) assert.equal(getCalendarDayAtUv(layout, cell.uv), cell.day);
  assert.equal(getCalendarDayAtUv(layout, { x: 0.5, y: 0.97 }), null);
  assert.equal(getCalendarLayout('2028-02-29').cells.length, 29);
});

test('fire receives the clicked UV and an edge-origin burn covers all the paper', () => {
  const source = { x: 0.96, y: 0.4 };
  const origin = normalizeBurnOrigin(source);
  source.x = 0;
  assert.equal(origin.x, 0.96);
  const frame = getBurnFrame(2, 2, origin);
  const farthestEdge = 0.5 + Math.hypot(origin.x - 0.5, origin.y - 0.5);
  assert.ok(frame.radius > farthestEdge);
  const fire = createFire();
  fire.setOrigin(origin);
  assert.equal(fire.mesh.material.uniforms.uOrigin.value.x, 0.96);
  assert.equal(fire.mesh.material.uniforms.uOrigin.value.y, 0.4);
  fire.mesh.geometry.dispose(); fire.mesh.material.dispose();
});

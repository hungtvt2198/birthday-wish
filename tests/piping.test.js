import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { creamGeometry, setPipingTransform } from '../src/cake.js';

test('piped borders keep the same outward orientation around the full cake', () => {
  const dummy = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
  for (const [start, count] of [[0, 29], [29, 29], [58, 34]]) {
    setPipingTransform(dummy, start);
    const first = new THREE.Vector3(.08, .15, .04).applyMatrix4(dummy.matrix);
    for (let i = 1; i < count; i++) {
      setPipingTransform(dummy, start + i);
      const actual = new THREE.Vector3(.08, .15, .04).applyMatrix4(dummy.matrix);
      const expected = first.clone().applyAxisAngle(up, i / count * Math.PI * 2);
      assert.ok(actual.distanceTo(expected) < 1e-6, `border ${start}, piece ${i} must face outward consistently`);
    }
  }
});

test('the bottom cream stays above the board instead of being sliced by it', () => {
  const geometry = creamGeometry(), dummy = new THREE.Object3D();
  const position = geometry.getAttribute('position'), point = new THREE.Vector3();
  try {
    for (let i = 58; i < 92; i++) {
      setPipingTransform(dummy, i);
      for (let j = 0; j < position.count; j++) {
        point.fromBufferAttribute(position, j).applyMatrix4(dummy.matrix);
        assert.ok(point.y >= .02, `cream vertex ${j} in piece ${i} intersects the board`);
      }
    }
  } finally { geometry.dispose(); }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { getBurnDuration, getBurnFrame } from '../src/burn.js';
import { createFire } from '../src/fire.js';

test('the default burn lasts 14 seconds, with a visible ignition and a slow reveal', () => {
  assert.equal(getBurnDuration(), 14);
  assert.equal(getBurnDuration(20), 20);
  assert.equal(getBurnDuration(NaN), 14);
  assert.equal(getBurnDuration(14, true), 14, 'a deliberately requested fire must not be silently shortened by the system motion preference');
  const start = getBurnFrame(0, 14);
  const middle = getBurnFrame(7, 14);
  assert.ok(start.radius < 0);
  assert.ok(middle.radius > 0.2 && middle.radius < 0.6);
  assert.ok(middle.strength > 0.8);
  assert.equal(getBurnFrame(13.9, 14).finished, false);
  assert.equal(getBurnFrame(14, 14).finished, true);
  assert.equal(getBurnFrame(14, 14).strength, 0);
});

test('fire is a three-dimensional volume with a camera-correct ray, rather than repeated sprites', () => {
  const fire = createFire();
  const scene = new THREE.Scene();
  scene.add(fire.mesh);
  fire.mesh.position.set(0, 2.36, 0);
  scene.updateMatrixWorld(true);
  fire.update(2, getBurnFrame(2, 14), new THREE.Vector3(0, 5, 8));
  assert.equal(fire.mesh.isMesh, true);
  assert.equal(fire.mesh.geometry.type, 'BoxGeometry');
  assert.ok(fire.mesh.material.uniforms.uCamera.value.distanceTo(new THREE.Vector3(0, 2.64, 8)) < 1e-6);
  assert.equal(fire.mesh.visible, true);
  fire.reset();
  assert.equal(fire.mesh.visible, false);
  fire.mesh.geometry.dispose();
  fire.mesh.material.dispose();
});

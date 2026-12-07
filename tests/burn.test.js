import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { getBurnDuration, getBurnFrame } from '../src/burn.js';
import { createFire } from '../src/fire.js';

test('custom positive durations are honored without silent minimum or maximum limits', () => {
  assert.equal(getBurnDuration(2), 2);
  assert.equal(getBurnDuration(0.5), 0.5);
  assert.equal(getBurnDuration(60), 60);
  assert.equal(getBurnDuration(0), 10);
  assert.equal(getBurnDuration(-2), 10);
  assert.equal(getBurnDuration(Infinity), 10);
});

test('ignition flares and the burn spreads immediately without a hold', () => {
  for (const duration of [1.5, 10, 60]) {
    const start = getBurnFrame(0, duration);
    const first = getBurnFrame(0.05, duration);
    const next = getBurnFrame(0.1, duration);
    assert.ok(first.radius > start.radius);
    assert.ok(next.radius > first.radius);
    assert.ok(first.strength > 0.8);
    assert.ok(first.ignition > next.ignition);
    assert.equal(getBurnFrame(0.35, duration).ignition, 0);
  }
});

test('the default burn lasts 10 seconds, with a visible ignition and a slow reveal', () => {
  assert.equal(getBurnDuration(), 10);
  assert.equal(getBurnDuration(20), 20);
  assert.equal(getBurnDuration(NaN), 10);
  assert.equal(getBurnDuration(10, true), 10, 'a deliberately requested fire must not be silently shortened by the system motion preference');
  const start = getBurnFrame(0, 10);
  const middle = getBurnFrame(5, 10);
  assert.ok(start.radius < 0);
  assert.ok(middle.radius > 0.2 && middle.radius < 0.6);
  assert.ok(middle.strength > 0.8);
  assert.equal(getBurnFrame(9.9, 10).finished, false);
  assert.equal(getBurnFrame(10, 10).finished, true);
  assert.equal(getBurnFrame(10, 10).strength, 0);
});

test('fire is a three-dimensional volume with a camera-correct ray, rather than repeated sprites', () => {
  const fire = createFire();
  const scene = new THREE.Scene();
  scene.add(fire.mesh);
  fire.mesh.position.set(0, 2.36, 0);
  scene.updateMatrixWorld(true);
  fire.update(2, getBurnFrame(2, 10), new THREE.Vector3(0, 5, 8));
  assert.equal(fire.mesh.isMesh, true);
  assert.equal(fire.mesh.geometry.type, 'BoxGeometry');
  assert.ok(fire.mesh.material.uniforms.uCamera.value.distanceTo(new THREE.Vector3(0, 2.64, 8)) < 1e-6);
  assert.equal(fire.mesh.visible, true);
  fire.reset();
  assert.equal(fire.mesh.visible, false);
  fire.mesh.geometry.dispose();
  fire.mesh.material.dispose();
});

test('embers rise, shrink and fade, and replay clears the previous emission', () => {
  const fire = createFire();
  const camera = new THREE.Vector3(0, 5, 8);
  fire.setOrigin({ x: 0.6, y: 0.4 });
  for (let i = 0; i <= 12; i++) fire.update(i / 60, getBurnFrame(i / 60, 10), camera);
  const embers = fire.mesh.children.find(child => child.isPoints);
  assert.ok(embers, 'the volume should include rising embers');
  const { position, aLife } = embers.geometry.attributes;
  const index = Array.from(aLife.array).findIndex(value => value > 0.1);
  assert.ok(index >= 0, 'ignition must emit visible particles');
  const y = position.getY(index), life = aLife.getX(index);
  fire.update(0.25, getBurnFrame(0.25, 10), camera);
  assert.ok(position.getY(index) > y, 'hot particles rise');
  assert.ok(aLife.getX(index) < life, 'remaining life controls shrinking and fading');
  fire.reset();
  assert.ok(aLife.array.every(value => value === 0));
  fire.mesh.traverse(object => { object.geometry?.dispose(); object.material?.dispose(); });
});

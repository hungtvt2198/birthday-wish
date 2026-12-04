import test from "node:test";
import assert from "node:assert/strict";
import { createProgression } from "../src/progression.js";

test("the envelope opens only after the cake finishes burning", () => {
  const updates = [];
  const flow = createProgression((stage) => updates.push(stage));
  assert.equal(flow.stage, "ready");
  assert.equal(flow.send("open"), false);
  assert.equal(flow.send("finish"), false);
  assert.equal(flow.send("ignite"), true);
  assert.equal(flow.stage, "burning");
  assert.equal(flow.send("ignite"), false);
  assert.equal(flow.send("open"), false);
  assert.equal(flow.send("finish"), true);
  assert.equal(flow.stage, "revealed");
  assert.equal(flow.send("open"), true);
  assert.equal(flow.stage, "envelope");
  assert.equal(flow.send('unfold'), false);
  assert.equal(flow.send('unseal'), true);
  assert.equal(flow.stage, 'opening');
  assert.equal(flow.send('unseal'), false);
  assert.equal(flow.send('unfold'), true);
  assert.equal(flow.stage, 'letter');
  assert.equal(flow.send("open"), false);
  assert.equal(flow.send("close"), true);
  assert.equal(flow.stage, "revealed");
  assert.deepEqual(updates, ["burning", "revealed", "envelope", "opening", "letter", "revealed"]);
});

test("replay during a burn blocks a stale completion and hides the letter", () => {
  const flow = createProgression();
  flow.send("ignite");
  flow.send("reset");
  assert.equal(flow.stage, "ready");
  assert.equal(flow.send("finish"), false);
  assert.equal(flow.send("open"), false);
  flow.send("ignite");
  flow.send("finish");
  flow.send("open");
  flow.send("reset");
  assert.equal(flow.stage, "ready");
  assert.equal(flow.send("open"), false);
});

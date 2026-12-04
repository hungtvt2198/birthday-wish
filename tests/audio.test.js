import test from "node:test";
import assert from "node:assert/strict";
import { createMusic } from "../src/audio.js";

test("a previously failed MP3 is reloaded when the user retries", async () => {
  let reloads = 0;
  class FakeAudio {
    error = null;
    addEventListener() {}
    pause() {}
    load() {
      reloads++;
      this.error = null;
    }
    play() {
      if (!reloads) {
        this.error = { code: 4 };
        return Promise.reject(new Error("missing file"));
      }
      return Promise.resolve();
    }
  }
  globalThis.Audio = FakeAudio;
  const music = createMusic({
    src: "/music/test.mp3",
    volume: 0.2,
    loop: true,
  });
  try {
    assert.equal(await music.start(), false);
    assert.equal(await music.start(), true);
    assert.equal(reloads, 1);
  } finally {
    music.stop();
    delete globalThis.Audio;
  }
});

test("turning off synthesized music cancels every scheduled note before restart", async () => {
  const voices = [];
  class AudioContext {
    state = "running";
    currentTime = 0;
    destination = {};
    resume() {
      this.state = "running";
      return Promise.resolve();
    }
    suspend() {
      this.state = "suspended";
      return Promise.resolve();
    }
    createGain() {
      return {
        gain: {
          value: 0,
          setValueAtTime() {},
          linearRampToValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {
          return this;
        },
        disconnect() {},
      };
    }
    createOscillator() {
      const voice = {
        frequency: { value: 0 },
        canceled: false,
        connect(node) {
          return node;
        },
        disconnect() {},
        start() {},
        stop(time) {
          if (time === undefined) this.canceled = true;
        },
      };
      voices.push(voice);
      return voice;
    }
  }
  globalThis.window = { AudioContext };
  const music = createMusic({ src: "", volume: 0.2, loop: true });
  try {
    await music.start();
    assert.equal(voices.length, 16);
    music.stop();
    assert.equal(music.playing, false);
    assert.equal(
      voices.filter((v) => !v.canceled).length,
      0,
      "old scheduled notes must not survive stop",
    );
    await music.start();
    assert.equal(voices.length, 32);
    assert.equal(
      voices.filter((v) => !v.canceled).length,
      16,
      "only the new melody remains",
    );
  } finally {
    music.stop();
    delete globalThis.window;
  }
});

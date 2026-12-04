import test from "node:test";
import assert from "node:assert/strict";
import { createMusic } from "../src/audio.js";

test('a blocked autoplay is silent and can be retried by the first gesture', async () => {
  let attempts = 0;
  const changes = [];
  globalThis.Audio = class {
    addEventListener() {}
    pause() {}
    play() {
      if (++attempts === 1) return Promise.reject(Object.assign(new Error('gesture required'), { name: 'NotAllowedError' }));
      return Promise.resolve();
    }
  };
  const music = createMusic({ src: '/music/test.m4a', volume: .5, loop: true }, (...args) => changes.push(args));
  try {
    assert.equal(await music.start({ autoplay: true }), false);
    assert.equal(changes.at(-1)[1], undefined, 'autoplay policy should not be presented as a broken music file');
    assert.equal(await music.start(), true);
    assert.equal(music.playing, true);
  } finally { music.stop(); delete globalThis.Audio; }
});

test('a gesture can retry while autoplay is pending without a stale failure stopping playback', async () => {
  let attempts = 0, rejectAutoplay;
  globalThis.Audio = class {
    addEventListener() {}
    pause() {}
    play() {
      if (++attempts === 1) return new Promise((resolve, reject) => { rejectAutoplay = reject; });
      return Promise.resolve();
    }
  };
  const music = createMusic({ src: '/music/test.m4a', volume: .5, loop: true });
  const autoplay = music.start({ autoplay: true });
  try {
    assert.equal(await music.start(), true);
    rejectAutoplay(Object.assign(new Error('blocked'), { name: 'NotAllowedError' }));
    assert.equal(await autoplay, false);
    assert.equal(music.playing, true);
  } finally {
    rejectAutoplay(new Error('cleanup'));
    music.stop();
    delete globalThis.Audio;
  }
});

test('the music button starts pending autoplay when the displayed playing state is off', async () => {
  let attempts = 0, finishAutoplay;
  globalThis.Audio = class {
    addEventListener() {}
    pause() {}
    play() {
      if (++attempts === 1) return new Promise(resolve => { finishAutoplay = resolve; });
      return Promise.resolve();
    }
  };
  const music = createMusic({ src: '/music/test.m4a', volume: .5, loop: true });
  const autoplay = music.start({ autoplay: true });
  try {
    assert.equal(music.playing, false);
    assert.equal(await music.toggle(), true);
    finishAutoplay();
    await autoplay;
    assert.equal(music.playing, true);
  } finally { finishAutoplay(); music.stop(); delete globalThis.Audio; }
});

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

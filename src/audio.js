// Một giai điệu nhỏ tự tổng hợp, không tải nhạc từ dịch vụ ngoài.
export function createMusic(options, onChange = () => {}) {
  let context,
    master,
    timer,
    audio,
    playing = false,
    desired = false,
    generation = 0;
  const voices = new Set();
  const volume = Math.max(0, Math.min(1, Number(options.volume) || 0));
  const melody = [
    72, 76, 79, 76, 74, 77, 81, 79, 76, 79, 84, 83, 81, 79, 76, 74,
  ];
  function notify() {
    onChange(playing);
  }
  function schedule() {
    const now = context.currentTime;
    melody.forEach((note, i) => {
      const voice = context.createOscillator();
      const gain = context.createGain();
      voice.type = "sine";
      voice.frequency.value = 440 * 2 ** ((note - 69) / 12);
      const start = now + i * 0.48;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.24, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 1.4);
      voice.connect(gain).connect(master);
      voices.add(voice);
      voice.start(start);
      voice.stop(start + 1.5);
      voice.onended = () => {
        voices.delete(voice);
        voice.disconnect();
        gain.disconnect();
      };
    });
    timer = setTimeout(
      () => {
        if (options.loop && playing) schedule();
        else stop();
      },
      melody.length * 480 + (options.loop ? 0 : 1100),
    );
  }
  async function start({ autoplay = false } = {}) {
    if (playing || (desired && autoplay)) return playing;
    desired = true;
    const attempt = ++generation;
    try {
      if (options.src) {
        if (!audio) {
          audio = new Audio(options.src);
          audio.preload = 'auto';
          audio.loop = options.loop;
          audio.volume = volume;
          audio.addEventListener("ended", stop);
          audio.addEventListener("error", () => {
            stop();
            onChange(
              false,
              "Không phát được nhạc. Bạn vẫn có thể tiếp tục mở quà.",
            );
          });
        }
        if (audio.error) audio.load();
        await audio.play();
      } else {
        if (!context) {
          context = new (window.AudioContext || window.webkitAudioContext)();
          master = context.createGain();
          master.gain.value = volume;
          master.connect(context.destination);
        }
        await context.resume();
      }
      if (!desired || generation !== attempt) {
        return false;
      }
      playing = true;
      if (!options.src) {
        master.gain.value = volume;
        schedule();
      }
      notify();
      return true;
    } catch (error) {
      if (generation === attempt) {
        desired = false;
        playing = false;
        if (autoplay && error.name === 'NotAllowedError') notify();
        else onChange(false, "Không phát được nhạc. Chạm nút nhạc để thử lại nhé.");
      }
      return false;
    }
  }
  function stop() {
    desired = false;
    generation++;
    playing = false;
    clearTimeout(timer);
    audio?.pause();
    if (master) master.gain.value = 0;
    voices.forEach((voice) => voice.stop());
    voices.clear();
    notify();
  }
  return {
    start,
    stop,
    toggle: () => (playing ? stop() : start()),
    get playing() {
      return playing;
    },
  };
}

import "./style.css";
import './viewport.css';
import { config } from "./config.js";
import { createProgression } from "./progression.js";
import { createMusic } from "./audio.js";
import { createLetterInteraction } from './letter.js';

const icons = {
  heart:
    '<path d="M12 20S3 14.4 3 8.7a4.6 4.6 0 0 1 9-1.3 4.6 4.6 0 0 1 9 1.3C21 14.4 12 20 12 20Z"/>',
  music:
    '<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
  flame:
    '<path d="M12 2c1 6 7 7 7 13a7 7 0 1 1-14 0c0-3 1-5 3-7 0 4 2 4 3 5 2-3 1-6 1-11Z"/>',
  replay: '<path d="M3 10a9 9 0 1 1 2 9M3 4v6h6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sparkle:
    '<path d="M12 2c0 7-3 10-10 10 7 0 10 3 10 10 0-7 3-10 10-10-7 0-10-3-10-10ZM21 2v4M19 4h4"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

document.querySelector("#app").innerHTML = `
  <div class="gift-page" data-stage="ready">
    <header class="page-header">
      <a class="wordmark" href="./" aria-label="Món quà sinh nhật">${icon("heart")}<span>một ngày thật xinh.</span></a>
      <div class="header-actions">
        <button class="replay-button quiet-button" id="replay" aria-label="Chơi lại" hidden>${icon("replay")}<span>Chơi lại</span></button>
        <button class="music-button" id="music" aria-label="Bật nhạc nền" aria-pressed="false">${icon("music")}<span>Bật nhạc</span></button>
      </div>
    </header>

    <main class="experience" id="main">
      <section class="greeting" aria-labelledby="headline">
        <p class="intro"><span class="tiny-star" aria-hidden="true">✧</span><span id="intro"></span></p>
        <h1 id="headline"></h1>
        <p class="invitation" id="invitation"></p>
        <div class="recipient-note"><span class="note-rule" aria-hidden="true"></span><span>Dành tặng <strong id="recipient"></strong></span></div>
        <div class="gift-actions">
          <div class="envelope-dock" id="envelope-dock" hidden>
            <button class="envelope" id="envelope" aria-label="Phóng lớn phong bì để mở thư">
              <span class="envelope-paper" aria-hidden="true"><span>Một lời nhắn cho bạn</span><i></i><i></i></span>
              <span class="envelope-body" aria-hidden="true"></span>
              <span class="envelope-flap" aria-hidden="true"></span>
              <span class="wax-seal" aria-hidden="true">${icon("heart")}</span>
            </button>
            <p class="envelope-caption">Những lời nhắn dành cho bạn <span>Chạm để mở các thiệp cùng lúc</span></p>
          </div>
        </div>
        <div class="handwritten small-note" aria-hidden="true">thêm một tuổi, thêm yêu đời</div>
      </section>

      <section class="cake-stage" aria-label="Chiếc bánh sinh nhật tương tác">
        <div class="date-tag"><span class="date-tag-day" id="date-day"></span><span class="date-tag-month" id="date-month"></span><span class="date-tag-tail" aria-hidden="true"></span></div>
        <div class="cake-halo" aria-hidden="true"></div>
        <svg class="doodle doodle-spark" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5c0 32-13 45-45 45 32 0 45 13 45 45 0-32 13-45 45-45C63 50 50 37 50 5Z"/><path d="m82 8 1 12M77 14h12"/></svg>
        <svg class="doodle doodle-heart" viewBox="0 0 100 90" aria-hidden="true"><path d="M50 74C-5 44 14 0 41 21c5 4 7 8 9 12 6-31 47-30 41 0-3 15-24 29-41 41Z"/></svg>
        <canvas id="cake" tabindex="0" role="img" aria-label="Bánh kem 3D. Kéo hai chiều hoặc dùng các phím mũi tên để xoay và nghiêng bánh. Chạm mặt bánh hoặc nhấn Enter để thắp điều bất ngờ." aria-describedby="cake-hint"></canvas>
        <button class="fallback-cake" id="fallback-cake" hidden aria-label="Chạm bánh sinh nhật để mở quà">
          <div class="fallback-top"><span id="fallback-calendar">Happy<br>Birthday</span><span id="fallback-message" hidden></span></div><div class="fallback-body"></div><div class="fallback-board"></div>
        </button>
        <div class="cake-annotation handwritten" aria-hidden="true"><span id="cake-annotation"></span><svg viewBox="0 0 100 60"><path d="M5 5C55 0 90 15 80 50m-9-10 9 10 8-13"/></svg></div>
        <p class="cake-hint" id="cake-hint"></p>
        <p class="cake-description" id="cake-description"></p>
      </section>
    </main>

    <footer class="page-footer"><span>Chúc bạn một ngày đáng nhớ.</span><span class="footer-heart">${icon("heart")}<span>Gói ghém bằng yêu thương</span></span></footer>
    <p class="sr-only" id="status" role="status" aria-live="polite"></p>
    <p class="audio-notice" id="audio-notice" role="status" hidden></p>
    <div class="confetti" id="confetti" aria-hidden="true"></div>
    <dialog class="envelope-preview-dialog" id="envelope-preview" aria-labelledby="preview-instruction">
      <button class="close-button" id="close-envelope" aria-label="Đóng phong bì">${icon('close')}</button>
      <div class="envelope centered-envelope">
        <span class="envelope-paper" aria-hidden="true"><span>Một lời nhắn cho bạn</span><i></i><i></i><i></i></span>
        <span class="envelope-body" aria-hidden="true"></span>
        <span class="envelope-flap" aria-hidden="true"></span>
        <button class="wax-seal" id="unseal" aria-label="Bấm dấu niêm phong đỏ để mở thư" disabled>${icon('heart')}</button>
      </div>
      <p class="preview-instruction" id="preview-instruction">Chạm vào dấu tròn đỏ để mở thư</p>
    </dialog>
    <dialog class="letter-dialog" id="letter" aria-labelledby="letters-heading">
      <div class="letters-toolbar">
        <p id="letters-heading">Những lời chúc dành cho bạn</p>
        <button class="close-button" id="close-letter" aria-label="Đóng lời chúc">${icon("close")}</button>
        <button class="show-letter-text" id="show-letter-text">Hiện toàn bộ</button>
      </div>
      <p class="letters-swipe-hint">Vuốt ngang để đọc đủ 4 thiệp</p>
      <div class="letters-spread" aria-label="Các thiệp chúc mừng">
      <article class="letter-paper">
        <div class="letter-ornament" aria-hidden="true">${icon("heart")}</div>
        <p class="letter-to">Gửi <span id="letter-recipient"></span>,</p>
        <h2 id="letter-title"></h2>
        <div class="wishes" id="wishes"></div>
        <p class="letter-closing" id="letter-closing"></p>
        <p class="letter-signature" id="sender"></p>
        <div class="letter-bottom" aria-hidden="true">✧ &nbsp; happy birthday &nbsp; ✧</div>
      </article>
      </div>
    </dialog>
  </div>
`;

const $ = (selector) => document.querySelector(selector);
const page = $(".gift-page"),
  envelope = $("#envelope"),
  dialog = $("#letter");
const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
let reducedMotion = motionQuery.matches;
page.dataset.decorativeMotion = String(config.decorativeMotion !== false);
for (const [name, fallback] of Object.entries({ dateTag: 6, envelope: 6, star: 5.5, annotation: 7, arrow: 6 })) {
  const seconds = config.motionDurations?.[name];
  const duration = Number.isFinite(seconds) && seconds > 0 ? seconds : fallback;
  page.style.setProperty(`--motion-${name}-duration`, `${duration}s`);
}
const setText = (selector, value) => {
  $(selector).textContent = value;
};
setText("#intro", config.intro);
setText("#headline", config.headline);
setText("#invitation", config.invitation);
setText("#recipient", config.recipient);
setText("#letter-recipient", config.recipient);
setText("#fallback-message", config.cakeMessage);
setText('#cake-annotation', config.cakeAnnotation);
setText('#cake-description', config.cakeDescription);
setText('#cake-hint', config.readyHint);
const letters = [
  { title: config.letterTitle, wishes: config.wishes, closing: config.closing, sender: config.sender },
  ...(config.additionalLetters ?? []),
];
const firstPaper = $('.letter-paper');
letters.forEach((letter, index) => {
  const card = index === 0 ? firstPaper : firstPaper.cloneNode(true);
  card.tabIndex = 0;
  if (index > 0) for (const element of card.querySelectorAll('[id]')) element.id += `-${index}`;
  card.setAttribute('aria-labelledby', card.querySelector('h2').id);
  card.querySelector('h2').textContent = letter.title ?? config.letterTitle;
  card.querySelector('.letter-closing').textContent = letter.closing ?? '';
  card.querySelector('.letter-closing').hidden = !letter.closing;
  card.querySelector('.letter-signature').textContent = letter.sender ?? '';
  card.querySelector('.wishes').replaceChildren(...letter.wishes.map(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    return paragraph;
  }));
  if (index > 0) $('.letters-spread').append(card);
});
const [year, month, day] = config.birthday.split("-").map(Number);
setText("#date-day", String(day).padStart(2, "0"));
setText("#date-month", `tháng ${String(month).padStart(2, "0")}`);
document.title = `Chúc mừng sinh nhật ${config.recipient}`;

const musicOptions = { ...config.music };
if (musicOptions.src?.startsWith('/') && !musicOptions.src.startsWith('//')) {
  musicOptions.src = `${import.meta.env.BASE_URL}${musicOptions.src.slice(1)}`;
}
const music = createMusic(musicOptions, (playing, error) => {
  $("#music").setAttribute("aria-pressed", String(playing));
  $("#music").setAttribute(
    "aria-label",
    playing ? "Tắt nhạc nền" : "Bật nhạc nền",
  );
  $("#music span").textContent = playing ? "Tắt nhạc" : "Bật nhạc";
  $("#audio-notice").hidden = !error;
  if (error) setText("#audio-notice", error);
});
let interacted = false;
function startMusicOnce() {
  // Touch grants activation on pointerup, so do not consume the retry on touch-down.
  if (interacted || navigator.userActivation?.isActive === false) return;
  interacted = true;
  if (config.music.enabled) music.start();
}
$("#music").addEventListener("click", () => {
  interacted = true;
  music.toggle();
});
// Try immediately; a real gesture retries if the browser blocks audible autoplay.
if (config.music.enabled) music.start({ autoplay: true });
function onFirstMusicGesture(event) {
  if (!event.isTrusted || event.target?.closest?.('#music')) return;
  if (event.type === 'keydown' && (
    event.ctrlKey || event.altKey || event.metaKey ||
    ['Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(event.key)
  )) return;
  startMusicOnce();
}
document.addEventListener('pointerdown', onFirstMusicGesture, { capture: true, passive: true });
document.addEventListener('pointerup', onFirstMusicGesture, { capture: true, passive: true });
document.addEventListener('keydown', onFirstMusicGesture, { capture: true });

let cake,
  fallbackTimer,
  confettiTimer,
  letterInteraction,
  hasCelebrated = false,
  isFallback = false;
function celebrate() {
  if (reducedMotion) return;
  $("#confetti").replaceChildren();
  for (let i = 0; i < 60; i++) {
    const bit = document.createElement("i");
    bit.style.setProperty("--left", `${Math.random() * 100}%`);
    bit.style.setProperty("--delay", `${Math.random() * 0.6}s`);
    bit.style.setProperty("--drift", `${(Math.random() - 0.5) * 220}px`);
    bit.style.setProperty("--turn", `${(Math.random() - 0.5) * 1000}deg`);
    bit.style.background = ["#a7616d", "#dcb57a", "#e5bdac", "#f5e1d1"][i % 4];
    $("#confetti").append(bit);
  }
  clearTimeout(confettiTimer);
  confettiTimer = setTimeout(() => $("#confetti").replaceChildren(), 5500);
}
const flow = createProgression((stage) => {
  page.dataset.stage = stage;
  $("#replay").hidden = stage === "ready";
  const hasGift = ['revealed', 'envelope', 'opening', 'letter'].includes(stage);
  $("#envelope-dock").hidden = !hasGift;
  if (stage === "burning") {
    setText("#cake-hint", config.burningHint);
    setText("#status", "Lớp lịch trên mặt bánh đang cháy dần.");
  } else if (stage === "revealed") {
    setText(
      "#cake-hint",
      config.revealedHint,
    );
    setText(
      "#status",
      "Bánh đã lộ thông điệp. Bạn có thể mở phong bì để đọc lời chúc.",
    );
    if (isFallback) {
      $("#fallback-calendar").hidden = true;
      $("#fallback-message").hidden = false;
    }
    if (!hasCelebrated) { celebrate(); hasCelebrated = true; }
  } else if (stage === "ready") {
    letterInteraction?.reset();
    hasCelebrated = false;
    clearTimeout(fallbackTimer);
    clearTimeout(confettiTimer);
    $("#confetti").replaceChildren();
    cake?.reset();
    setText(
      "#cake-hint",
      isFallback
        ? config.fallbackHint
        : config.readyHint,
    );
    setText("#status", "Bánh sinh nhật đã sẵn sàng cho một điều ước mới.");
    $("#fallback-calendar").hidden = false;
    $("#fallback-message").hidden = true;
  }
});

function skipFire() {
  startMusicOnce();
  if (flow.stage === 'ready') flow.send('ignite');
  if (flow.stage !== 'burning') return;
  clearTimeout(fallbackTimer);
  if (cake && !isFallback) cake.reveal();
  else flow.send('finish');
}

function ignite(origin, day) {
  startMusicOnce();
  if (!flow.send("ignite")) return;
  if (isFallback)
    fallbackTimer = setTimeout(
      () => flow.send("finish"),
      reducedMotion ? 300 : 1400,
    );
  else cake?.ignite(origin);
  if (day) setText('#status', `Lửa bắt đầu tại ngày ${day} trên mặt bánh.`);
}
$('#fallback-cake').addEventListener('click', () => ignite());
$("#replay").addEventListener("click", () => {
  flow.send("reset");
  $(isFallback ? '#fallback-cake' : '#cake').focus({ preventScroll: true });
});

letterInteraction = createLetterInteraction({ envelope, preview: $('#envelope-preview'), dialog, flow, page });

function showFallback() {
  isFallback = true;
  $("#cake").hidden = true;
  $("#fallback-cake").hidden = false;
  setText("#cake-hint", config.fallbackHint);
  if (flow.stage === "burning") {
    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(() => flow.send("finish"), 400);
  } else if (['revealed', 'envelope', 'opening', 'letter'].includes(flow.stage)) {
    $("#fallback-calendar").hidden = true;
    $("#fallback-message").hidden = false;
  }
}

try {
  const { createCake } = await import("./cake.js");
  cake = createCake($("#cake"), {
    reducedMotion,
    onIgnite: ignite,
    onInteraction: startMusicOnce,
    onDateHover: day => {
      if (flow.stage !== 'ready') return;
      setText('#cake-hint', day ? config.dateHint.replaceAll('{day}', String(day)).replaceAll('{month}', String(month)) : config.readyHint);
    },
    onBurnComplete: () => flow.send("finish"),
    onUnavailable: showFallback,
  });
} catch (error) {
  console.info(
    "Chuyển sang bánh minh họa vì không khởi tạo được WebGL.",
    error.message,
  );
  showFallback();
}
page.dataset.ready = "true";
motionQuery.addEventListener("change", (event) => {
  reducedMotion = event.matches;
  cake?.setReducedMotion(reducedMotion);
  if (reducedMotion) $("#confetti").replaceChildren();
  if (reducedMotion && flow.stage === 'burning') skipFire();
  if (reducedMotion) letterInteraction.finishMotion();
});
window.addEventListener("pagehide", (event) => {
  music.stop();
  // A cached page will return with its existing scene and progression intact.
  if (event.persisted) return;
  clearTimeout(fallbackTimer);
  clearTimeout(confettiTimer);
  letterInteraction.dispose();
  cake?.dispose();
});

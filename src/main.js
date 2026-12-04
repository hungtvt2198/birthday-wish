import "./style.css";
import { config } from "./config.js";
import { createProgression } from "./progression.js";
import { createMusic } from "./audio.js";
import { getBurnDuration } from './burn.js';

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
          <div id="ready-action">
            <button class="primary-button" id="ignite" disabled>${icon("flame")}<span>Đang chuẩn bị bánh…</span></button>
            <button class="skip-fire-button" id="skip-fire" hidden>Mở quà không hiệu ứng</button>
            <p class="action-note" id="action-note">Có một bí mật nhỏ trên chiếc bánh này.</p>
          </div>
          <div class="envelope-dock" id="envelope-dock" hidden>
            <button class="envelope" id="envelope" aria-label="Mở phong bì để đọc lời chúc">
              <span class="envelope-paper" aria-hidden="true"><span>Một lời nhắn cho bạn</span><i></i><i></i></span>
              <span class="envelope-body" aria-hidden="true"></span>
              <span class="envelope-flap" aria-hidden="true"></span>
              <span class="wax-seal" aria-hidden="true">${icon("heart")}</span>
            </button>
            <p class="envelope-caption">Và còn một lời nhắn… <span>Chạm để mở thiệp</span></p>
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
        <div class="fallback-cake" id="fallback-cake" hidden role="img" aria-label="Bánh sinh nhật phủ kem trắng">
          <div class="fallback-top"><span id="fallback-calendar">Happy<br>Birthday</span><span id="fallback-message" hidden></span></div><div class="fallback-body"></div><div class="fallback-board"></div>
        </div>
        <div class="cake-annotation handwritten" aria-hidden="true">được làm bằng<br>thật nhiều thương yêu<svg viewBox="0 0 100 60"><path d="M5 5C55 0 90 15 80 50m-9-10 9 10 8-13"/></svg></div>
        <p class="cake-hint" id="cake-hint">Kéo để xoay, nghiêng bánh · Chạm để khám phá</p>
        <p class="cake-description">Một chiếc bánh. Một điều bất ngờ. Chỉ dành cho bạn.</p>
      </section>
    </main>

    <footer class="page-footer"><span>Chúc bạn một ngày đáng nhớ.</span><span class="footer-heart">${icon("heart")}<span>Gói ghém bằng yêu thương</span></span></footer>
    <p class="sr-only" id="status" role="status" aria-live="polite"></p>
    <p class="audio-notice" id="audio-notice" role="status" hidden></p>
    <div class="confetti" id="confetti" aria-hidden="true"></div>
    <dialog class="letter-dialog" id="letter" aria-labelledby="letter-title">
      <button class="close-button" id="close-letter" aria-label="Đóng lời chúc">${icon("close")}</button>
      <article class="letter-paper">
        <div class="letter-ornament" aria-hidden="true">${icon("heart")}</div>
        <p class="letter-to">Gửi <span id="letter-recipient"></span>,</p>
        <h2 id="letter-title"></h2>
        <div class="wishes" id="wishes"></div>
        <p class="letter-closing" id="letter-closing"></p>
        <p class="letter-signature" id="sender"></p>
        <div class="letter-bottom" aria-hidden="true">✧ &nbsp; happy birthday &nbsp; ✧</div>
      </article>
    </dialog>
  </div>
`;

const $ = (selector) => document.querySelector(selector);
const page = $(".gift-page"),
  igniteButton = $("#ignite"),
  envelope = $("#envelope"),
  dialog = $("#letter");
const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
let reducedMotion = motionQuery.matches;
const igniteLabel = `Thắp lửa (${getBurnDuration(config.fire?.duration)} giây)`;
const setText = (selector, value) => {
  $(selector).textContent = value;
};
setText("#intro", config.intro);
setText("#headline", config.headline);
setText("#invitation", config.invitation);
setText("#recipient", config.recipient);
setText("#letter-recipient", config.recipient);
setText("#letter-title", config.letterTitle);
setText("#letter-closing", config.closing);
setText("#sender", config.sender);
setText("#fallback-message", config.cakeMessage);
config.wishes.forEach((text) => {
  const p = document.createElement("p");
  p.textContent = text;
  $("#wishes").append(p);
});
const [year, month, day] = config.birthday.split("-").map(Number);
setText("#date-day", String(day).padStart(2, "0"));
setText("#date-month", `tháng ${String(month).padStart(2, "0")}`);
document.title = `Chúc mừng sinh nhật ${config.recipient}`;

const music = createMusic(config.music, (playing, error) => {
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
  if (interacted) return;
  interacted = true;
  if (config.music.enabled) music.start();
}
$("#music").addEventListener("click", () => {
  interacted = true;
  music.toggle();
});

let cake,
  fallbackTimer,
  confettiTimer,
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
  $("#envelope-dock").hidden = !["revealed", "letter"].includes(stage);
  $("#ready-action").hidden = ["revealed", "letter"].includes(stage);
  igniteButton.disabled = stage !== "ready";
  updateMotionChoice();
  if (stage === "burning") {
    setText("#ignite span", "Điều bất ngờ đang đến…");
    setText("#action-note", "Chờ một chút, lớp lịch đang cháy dần nhé.");
    setText("#cake-hint", "Một điều ước đang được thắp lên…");
    setText("#status", "Lớp lịch trên mặt bánh đang cháy dần.");
  } else if (stage === "revealed") {
    setText(
      "#cake-hint",
      "Bí mật đã được bật mí. Còn một lá thư đang chờ bạn.",
    );
    setText(
      "#status",
      "Bánh đã lộ thông điệp. Bạn có thể mở phong bì để đọc lời chúc.",
    );
    if (isFallback) {
      $("#fallback-calendar").hidden = true;
      $("#fallback-message").hidden = false;
    }
    celebrate();
  } else if (stage === "ready") {
    clearTimeout(fallbackTimer);
    clearTimeout(confettiTimer);
    $("#confetti").replaceChildren();
    cake?.reset();
    if (dialog.open) dialog.close();
    envelope.classList.remove("opening");
    setText("#ignite span", isFallback ? 'Mở quà' : igniteLabel);
    setText(
      "#cake-hint",
      isFallback
        ? "Chạm nút để khám phá bí mật trên bánh."
        : "Kéo để xoay, nghiêng bánh · Chạm để khám phá",
    );
    setText("#status", "Bánh sinh nhật đã sẵn sàng cho một điều ước mới.");
    $("#fallback-calendar").hidden = false;
    $("#fallback-message").hidden = true;
  }
});

function updateMotionChoice() {
  const stage = page.dataset.stage;
  $('#skip-fire').hidden = !(stage === 'burning' || (stage === 'ready' && reducedMotion && !isFallback));
  setText('#skip-fire', stage === 'burning' ? 'Bỏ qua hiệu ứng' : 'Mở quà không hiệu ứng');
  if (stage === 'ready') {
    setText('#action-note', reducedMotion && !isFallback
      ? 'Bạn có thể xem lửa cháy chậm, hoặc mở quà không hiệu ứng.'
      : 'Có một bí mật nhỏ trên chiếc bánh này.');
  }
}

function skipFire() {
  startMusicOnce();
  if (flow.stage === 'ready') flow.send('ignite');
  if (flow.stage !== 'burning') return;
  clearTimeout(fallbackTimer);
  if (cake && !isFallback) cake.reveal();
  else flow.send('finish');
}
$('#skip-fire').addEventListener('click', skipFire);

function ignite() {
  startMusicOnce();
  if (!flow.send("ignite")) return;
  if (isFallback)
    fallbackTimer = setTimeout(
      () => flow.send("finish"),
      reducedMotion ? 300 : 1400,
    );
  else cake?.ignite();
}
igniteButton.addEventListener("click", ignite);
$("#replay").addEventListener("click", () => {
  flow.send("reset");
  igniteButton.focus();
});

envelope.addEventListener("click", () => {
  if (!flow.send("open")) return;
  envelope.classList.add("opening");
  // Keep the letter in the same scene; native dialog provides keyboard focus containment.
  dialog.showModal();
  page.classList.add("letter-open");
});
function closeLetter() {
  if (dialog.open) dialog.close();
}
$("#close-letter").addEventListener("click", closeLetter);
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) closeLetter();
});
dialog.addEventListener("close", () => {
  page.classList.remove("letter-open");
  envelope.classList.remove("opening");
  if (flow.stage === "letter") {
    flow.send("close");
    envelope.focus();
  }
});

function showFallback() {
  isFallback = true;
  if (flow.stage === 'ready') setText('#ignite span', 'Mở quà');
  updateMotionChoice();
  $("#cake").hidden = true;
  $("#fallback-cake").hidden = false;
  setText("#cake-hint", "Chạm nút để khám phá bí mật trên bánh.");
  if (flow.stage === "burning") {
    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(() => flow.send("finish"), 400);
  } else if (["revealed", "letter"].includes(flow.stage)) {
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
igniteButton.disabled = false;
setText("#ignite span", isFallback ? 'Mở quà' : igniteLabel);
page.dataset.ready = "true";
updateMotionChoice();
motionQuery.addEventListener("change", (event) => {
  reducedMotion = event.matches;
  cake?.setReducedMotion(reducedMotion);
  if (reducedMotion) $("#confetti").replaceChildren();
  if (reducedMotion && flow.stage === 'burning') skipFire();
  updateMotionChoice();
});
window.addEventListener("pagehide", (event) => {
  music.stop();
  // A cached page will return with its existing scene and progression intact.
  if (event.persisted) return;
  clearTimeout(fallbackTimer);
  clearTimeout(confettiTimer);
  cake?.dispose();
});

/* ============================================================
   Happy Birthday • interaksi
   Atur nama & isi di sini lalu simpan.
   ============================================================ */
const CONFIG = {
  nameTarget: "Doraa", // nama yang berulang tahun
  nameFrom: "~Diraa~",     // dari kamu
};

/* terapkan config ke teks */
const targetEl = document.getElementById("nameTarget");
const fromEl = document.getElementById("nameFrom");
if (targetEl) targetEl.textContent = CONFIG.nameTarget;
if (fromEl) fromEl.textContent = CONFIG.nameFrom;

/* ---------- Buka "open me" ---------- */
const cover = document.getElementById("cover");
const story = document.getElementById("story");
const openBtn = document.getElementById("openBtn");
const coverHint = document.querySelector(".cover-hint");
const bgm = document.getElementById("bgm");
const musicToggle = document.getElementById("musicToggle");

if (document.body) {
  document.body.style.overflow = "hidden";
}

function openCover() {
  if (cover && cover.classList.contains("hide")) return;
  if (cover) cover.classList.add("hide");
  if (story) story.classList.add("show");
  if (document.body) document.body.style.overflow = "auto";
  heartBurst(40);
  tryPlayMusic();
  // start floating particles after cover opens
  setTimeout(initParticles, 600);

  // FAIL-SAFE: Force reveal all scenes and text after 1 second
  // This guarantees that all images and letter paragraphs show up even if the scroll observer fails.
  setTimeout(() => {
    document.querySelectorAll(".scene").forEach(s => s.classList.add("in"));
    const title = document.querySelector(".letter-title");
    if (title) title.classList.add("reveal");
  }, 1000);
}

if (openBtn) openBtn.addEventListener("click", openCover);
if (coverHint) coverHint.addEventListener("click", openCover);
if (cover) cover.addEventListener("click", openCover);

/* ---------- Musik latar ---------- */
let musicWanted = false;

function tryPlayMusic() {
  musicWanted = true;
  bgm.volume = 0.45;
  bgm.play()
    .then(() => musicToggle.classList.add("playing"))
    .catch(() => { /* file belum ada / diblok browser */ });
}

musicToggle.addEventListener("click", () => {
  if (!bgm.paused) {
    bgm.pause();
    musicToggle.classList.remove("playing");
  } else {
    bgm.play()
      .then(() => musicToggle.classList.add("playing"))
      .catch(() => { });
  }
});

/* ---------- Reveal tiap scene saat di-scroll ---------- */
const scenes = document.querySelectorAll(".scene");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("in");
    });
  },
  { threshold: 0.3 }
);
scenes.forEach((s) => revealObserver.observe(s));

/* ---------- Dot nav aktif ---------- */
const dots = document.querySelectorAll(".dots .dot");
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const id = e.target.id;
        dots.forEach((d) =>
          d.classList.toggle("active", d.getAttribute("href") === "#" + id)
        );
        // confetti hati kecil saat sampai surat
        if (id === "scene-letter") heartBurst(30);
      }
    });
  },
  { threshold: 0.55 }
);
scenes.forEach((s) => navObserver.observe(s));

/* ---------- Scroll progress bar ---------- */
const progressBar = document.getElementById("scrollProgress");
window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (progressBar) progressBar.style.width = progress + "%";
});

/* ---------- Hujan hati (canvas) ---------- */
let canvas, ctx, hearts = [], rafId;

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement("canvas");
  canvas.id = "fxCanvas";
  document.body.appendChild(canvas);
  ctx = canvas.getContext("2d");
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
}
function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

const HEART_COLORS = ["#ffffff", "#d0d0d0", "#e0e0e0", "#b0b0b0", "#f5f5f5"];

function heartBurst(count) {
  ensureCanvas();
  for (let i = 0; i < count; i++) {
    hearts.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.3,
      size: 8 + Math.random() * 12,
      color: HEART_COLORS[(Math.random() * HEART_COLORS.length) | 0],
      vx: -1 + Math.random() * 2,
      vy: 1.5 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      vr: -0.05 + Math.random() * 0.1,
      alpha: 1,
    });
  }
  if (!rafId) animateHearts();
}

/* click anywhere = mini heart burst */
document.addEventListener("click", (e) => {
  if (cover.classList.contains("hide")) {
    ensureCanvas();
    for (let i = 0; i < 8; i++) {
      hearts.push({
        x: e.clientX,
        y: e.clientY,
        size: 6 + Math.random() * 10,
        color: HEART_COLORS[(Math.random() * HEART_COLORS.length) | 0],
        vx: -3 + Math.random() * 6,
        vy: -4 - Math.random() * 3,
        rot: Math.random() * Math.PI,
        vr: -0.1 + Math.random() * 0.2,
        alpha: 1,
      });
    }
    if (!rafId) animateHearts();
  }
});

function drawHeart(x, y, size, rot, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size / 16;
  ctx.moveTo(0, 4 * s);
  ctx.bezierCurveTo(0, 1 * s, -4 * s, -3 * s, -8 * s, 1 * s);
  ctx.bezierCurveTo(-12 * s, 5 * s, -4 * s, 11 * s, 0, 14 * s);
  ctx.bezierCurveTo(4 * s, 11 * s, 12 * s, 5 * s, 8 * s, 1 * s);
  ctx.bezierCurveTo(4 * s, -3 * s, 0, 1 * s, 0, 4 * s);
  ctx.fill();
  ctx.restore();
}

function animateHearts() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hearts.forEach((h) => {
    h.x += h.vx;
    h.y += h.vy;
    h.vy += 0.08; // gravity
    h.rot += h.vr;
    if (h.y > canvas.height * 0.7) h.alpha -= 0.02;
    drawHeart(h.x, h.y, h.size, h.rot, h.color, Math.max(0, h.alpha));
  });
  hearts = hearts.filter((h) => h.alpha > 0 && h.y < canvas.height + 40);
  if (hearts.length) {
    rafId = requestAnimationFrame(animateHearts);
  } else {
    cancelAnimationFrame(rafId);
    rafId = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

/* ========== CURSOR SPARKLE TRAIL ========== */
const sparkleContainer = document.createElement("div");
sparkleContainer.id = "sparkle-container";
document.body.appendChild(sparkleContainer);

let lastSparkle = 0;
document.addEventListener("mousemove", (e) => {
  const now = Date.now();
  if (now - lastSparkle < 50) return; // throttle
  lastSparkle = now;
  createSparkle(e.clientX, e.clientY);
});

document.addEventListener("touchmove", (e) => {
  const now = Date.now();
  if (now - lastSparkle < 50) return;
  lastSparkle = now;
  const touch = e.touches[0];
  createSparkle(touch.clientX, touch.clientY);
}, { passive: true });

function createSparkle(x, y) {
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  sparkle.textContent = ["✦", "✧", "·", "♡", "★"][(Math.random() * 5) | 0];
  sparkle.style.left = x + "px";
  sparkle.style.top = y + "px";
  sparkle.style.fontSize = (8 + Math.random() * 12) + "px";
  sparkle.style.setProperty("--dx", (-20 + Math.random() * 40) + "px");
  sparkle.style.setProperty("--dy", (-30 - Math.random() * 20) + "px");
  sparkleContainer.appendChild(sparkle);
  setTimeout(() => sparkle.remove(), 800);
}

/* ========== FLOATING PARTICLES ========== */
function initParticles() {
  const container = document.createElement("div");
  container.id = "particles";
  document.body.appendChild(container);

  for (let i = 0; i < 30; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.style.left = Math.random() * 100 + "%";
    p.style.animationDelay = Math.random() * 15 + "s";
    p.style.animationDuration = (10 + Math.random() * 20) + "s";
    p.style.fontSize = (4 + Math.random() * 8) + "px";
    p.style.opacity = 0.1 + Math.random() * 0.3;
    container.appendChild(p);
  }
}

/* ========== POLAROID 3D TILT ON HOVER ========== */
document.querySelectorAll(".pola").forEach((pola) => {
  pola.addEventListener("mousemove", (e) => {
    const rect = pola.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -12;
    const rotateY = ((x - centerX) / centerX) * 12;
    pola.style.transform = `perspective(500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.08)`;
    pola.style.zIndex = "10";
    pola.style.boxShadow = `${rotateY * -2}px ${rotateX * 2}px 30px rgba(0,0,0,0.5)`;
  });

  pola.addEventListener("mouseleave", () => {
    pola.style.transform = "";
    pola.style.zIndex = "";
    pola.style.boxShadow = "";
  });

  // mobile tap to enlarge
  pola.addEventListener("click", (e) => {
    e.stopPropagation();
    pola.classList.toggle("pola-zoom");
  });
});

/* ========== LETTER CARD 3D TILT ========== */
const letterCard = document.querySelector(".letter-card");
if (letterCard) {
  letterCard.addEventListener("mousemove", (e) => {
    const rect = letterCard.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotX = ((y - centerY) / centerY) * -6;
    const rotY = ((x - centerX) / centerX) * 6;
    letterCard.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    // dynamic highlight
    letterCard.style.background = `
      radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.08), transparent 60%),
      linear-gradient(160deg, #1a1a1a, #111111)
    `;
  });

  letterCard.addEventListener("mouseleave", () => {
    letterCard.style.transform = "";
    letterCard.style.background = "";
  });
}



/* ========== PARALLAX LYRIC ON SCROLL ========== */
const lyric = document.querySelector(".lyric");
if (lyric) {
  window.addEventListener("scroll", () => {
    const rect = lyric.getBoundingClientRect();
    const viewH = window.innerHeight;
    if (rect.top < viewH && rect.bottom > 0) {
      const progress = (viewH - rect.top) / (viewH + rect.height);
      const shift = (progress - 0.5) * 60;
      lyric.style.transform = `translateY(${shift}px)`;
    }
  });
}

/* ========== FILM STRIP HOVER EFFECTS ========== */
document.querySelectorAll(".film").forEach((film) => {
  film.addEventListener("mouseenter", () => {
    film.style.filter = "grayscale(0) contrast(1.1)";
    film.style.transform = "scale(1.4) rotate(-3deg)";
    film.style.zIndex = "5";
    film.style.boxShadow = "0 8px 24px rgba(0,0,0,0.6)";
  });
  film.addEventListener("mouseleave", () => {
    film.style.filter = "";
    film.style.transform = "";
    film.style.zIndex = "";
    film.style.boxShadow = "";
  });
});

/* ========== COVER PHOTO PULSE ON HOVER ========== */
const coverPhoto = document.querySelector(".cover-photo .face");
if (coverPhoto) {
  coverPhoto.addEventListener("mouseenter", () => {
    coverPhoto.style.transform = "scale(1.1)";
    coverPhoto.style.boxShadow = "0 0 40px rgba(255,255,255,0.3), 0 16px 40px -12px rgba(0,0,0,0.7)";
  });
  coverPhoto.addEventListener("mouseleave", () => {
    coverPhoto.style.transform = "";
    coverPhoto.style.boxShadow = "";
  });
}

/* ========== STAGGER REVEAL FOR LETTER LINES ========== */
const letterTitle = document.querySelector(".letter-title");
if (letterTitle) {
  const titleObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        letterTitle.classList.add("reveal");
      }
    });
  }, { threshold: 0.5 });
  titleObserver.observe(letterTitle);
}
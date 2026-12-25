/* ===== TYPEWRITER ===== */
const words = [
  "Pelajar SMK Muhammadiyah Kudus.",
  "Full-Stack Developer & UI Engineer.",
  "Semua project dibangun dengan AI."
];
const el = document.getElementById("typewriter");
let wordIndex = 0, charIndex = 0, deleting = false;

function typeLoop() {
  if (!el) return;
  const current = words[wordIndex];
  if (!deleting) {
    el.textContent = current.substring(0, charIndex + 1);
    charIndex++;
    if (charIndex === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1600);
      return;
    }
  } else {
    el.textContent = current.substring(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
    }
  }
  setTimeout(typeLoop, deleting ? 35 : 75);
}
typeLoop();

/* ===== FILTER PROJECT ===== */
const filterBtns = document.querySelectorAll(".filter-btn");
const cards = document.querySelectorAll(".project-card");
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    cards.forEach(card => {
      card.style.display = (filter === "all" || card.dataset.category === filter) ? "flex" : "none";
    });
  });
});

/* ===== NAV SCROLL ===== */
const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".nav-links a");
window.addEventListener("scroll", () => {
  let current = "";
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 200) current = sec.getAttribute("id");
  });
  navLinks.forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === "#" + current);
  });
});

/* ===== SUARA SLASH PEDANG ===== */
function playSwordSlash() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const now = ctx.currentTime;

  const bufferSize = ctx.sampleRate * 0.45;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(4200, now);
  bandpass.frequency.exponentialRampToValueAtTime(850, now + 0.38);
  bandpass.Q.value = 1.8;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.65, now + 0.04);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

  noise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.45);

  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(2600, now + 0.02);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.35);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.0001, now + 0.02);
  oscGain.gain.exponentialRampToValueAtTime(0.35, now + 0.06);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now + 0.02);
  osc.stop(now + 0.42);
}

/* ===== INTRO: LOGO -> SENYUM -> MATA (PARTIKEL BINER) ===== */
const introScreen = document.getElementById("introScreen");
const introCanvas = document.getElementById("introCanvas");
const viewBtn = document.getElementById("viewBtn");
const ictx = introCanvas.getContext("2d");

let mouseX = innerWidth / 2, mouseY = innerHeight / 2;
window.addEventListener("pointermove", e => { mouseX = e.clientX; mouseY = e.clientY; });

// Durasi tiap adegan (ms), silakan diubah
const T_SMILE = 2400, T_EYE = 4600, T_WELCOME = 9000, T_END = 10600;
const COLORS = ["#4a0b10", "#8f141c", "#e01f2a", "#ff6b6b", "#f4dede"];

let W, H, S, step, sprites, shapes, parts = [], introStart = 0, raf = 0, lookX = 0, lookY = 0;
let lastT = 0, saccadeAt = 0, sx = 0, sy = 0;
const lidAt = (x, y) => 0.6 * Math.pow(Math.max(0, 1 - x * x), y < 0 ? 0.8 : 0.95);

/* Tiap fungsi bentuk: kembalikan indeks warna, atau -1 jika kosong */
function logoShape(x, y) {
  const hex = Math.max(Math.abs(x) * 0.866 + Math.abs(y) * 0.5, Math.abs(y));
  if (hex > 0.42) return -1;
  if (hex > 0.34) return 4;
  if (hex > 0.30) return -1;
  const leg = Math.abs(Math.abs(x) - (y + 0.22) * 0.42) < 0.05 && y > -0.22 && y < 0.2;
  const bar = Math.abs(y - 0.06) < 0.03 && Math.abs(x) < 0.11;
  return leg || bar ? 3 : 1;
}

function smileShape(x, y) {
  const u = x / 0.65;
  if (Math.abs(u) > 1) return -1;
  const c = 1 - u * u, top = -0.1 + 0.13 * c, bot = -0.1 + 0.36 * c;
  if (y < top || y > bot) return -1;
  if (y - top < 0.028 || bot - y < 0.035) return 2;
  const gigi = Math.abs(((x + 2) % 0.09) - 0.045) > 0.009;
  const tengah = Math.abs(y - (top + bot) / 2) > 0.01;
  return gigi && tengah ? 4 : 0;
}

function eyeShape(x, y) {
  const c = Math.max(0, 1 - x * x);
  const lid = 0.6 * Math.pow(c, y < 0 ? 0.8 : 0.95);
  const d = Math.hypot(x, y);
  if (Math.abs(x) >= 1 || Math.abs(y) > lid) {
    const halo = Math.hypot(x / 1.18, y / 0.76);
    return halo < 1 && Math.random() < 0.35 ? 0 : -1;
  }
  if (lid - Math.abs(y) < 0.03) return 3;
  if (d < 0.14) return -1;                                  // ruang pupil
  if (d < 0.43) {
    if (d > 0.385) return -1;                               // cincin gelap
    if (d > 0.35) return 2;
    return Math.sin(Math.atan2(y, x) * 22) > 0.35 ? 3 : 1;  // serat iris
  }
  if (d < 0.47) return 3;
  return Math.random() < 0.2 ? 4 : (d < 0.75 ? 1 : 0);
}

function sample(fn) {
  const pts = [], nx = Math.ceil(1.2 * S / step), ny = Math.ceil(0.8 * S / step);
  for (let j = -ny; j <= ny; j++)
    for (let i = -nx; i <= nx; i++) {
      const x = i * step / S, y = j * step / S, k = fn(x, y);
      if (k >= 0) pts.push({ x, y, k, iris: fn === eyeShape && Math.hypot(x, y) < 0.47,
        lid: fn === eyeShape && Math.abs(Math.abs(y) - lidAt(x, y)) < 0.035 });
    }
  return pts.sort(() => Math.random() - 0.5);
}

function makeSprite(ch, color) {
  const c = document.createElement("canvas"), n = Math.ceil(step * 2.4);
  c.width = c.height = n;
  const g = c.getContext("2d");
  g.font = `bold ${step * 1.25}px 'Share Tech Mono', monospace`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = g.shadowColor = color;
  g.shadowBlur = step * 0.6;
  g.fillText(ch, n / 2, n / 2);
  return c;
}

function resizeIntro() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  introCanvas.width = W * dpr; introCanvas.height = H * dpr;
  ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
  S = Math.min(W * (W < 600 ? 0.46 : 0.4), H * 0.6, 500);
  step = Math.max(4.5, S / 48);
  sprites = COLORS.map(c => [makeSprite("0", c), makeSprite("1", c)]);
  shapes = [sample(logoShape), sample(smileShape), sample(eyeShape)];
  const n = Math.max(...shapes.map(s => s.length));
  parts = Array.from({ length: n }, () => ({
    x: (Math.random() - 0.5) * 3, y: (Math.random() - 0.5) * 2,
    bit: Math.random() < 0.5 ? 0 : 1
  }));
}

/* Pupil: heksagon merah bergaris putih */
function drawPupil(x, y, r, open) {
  ictx.save();
  ictx.translate(x, y);
  ictx.scale(1, open);
  ictx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 3 * i - Math.PI / 2;
    ictx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ictx.closePath();
  ictx.fillStyle = "#c4121d"; ictx.strokeStyle = "#fff";
  ictx.lineWidth = r * 0.14;
  ictx.shadowColor = "#ff2a2a"; ictx.shadowBlur = r;
  ictx.fill(); ictx.stroke();
  ictx.fillStyle = "#fff";
  ictx.font = `800 ${r}px Inter, sans-serif`;
  ictx.textAlign = "center"; ictx.textBaseline = "middle";
  ictx.fillText("A", 0, r * 0.05);
  ictx.restore();
}

function animateIntro(now) {
  const t = now - introStart;
  if (t > T_END) return endIntro();

  const cx = W / 2, cy = H / 2;
  ictx.globalAlpha = 1;
  ictx.fillStyle = "#030304";
  ictx.fillRect(0, 0, W, H);
  const glow = ictx.createRadialGradient(cx, cy, 0, cx, cy, S);
  glow.addColorStop(0, "rgba(150,0,12,.35)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ictx.fillStyle = glow;
  ictx.fillRect(0, 0, W, H);

  if (t > T_WELCOME) {
    const text = "WELCOME TO MY PORTFOLIO";
    ictx.font = `bold ${Math.min(32, W / 17)}px 'Share Tech Mono', monospace`;
    ictx.textAlign = "center"; ictx.textBaseline = "middle";
    ictx.fillStyle = "#fff";
    ictx.fillText(text.slice(0, Math.floor((t - T_WELCOME) / 45)), cx, cy);
  } else {
    const scene = t < T_SMILE ? 0 : t < T_EYE ? 1 : 2;
    const target = shapes[scene];

    const dt = Math.min(50, now - (lastT || now));
    lastT = now;
    const ease = ms => 1 - Math.exp(-dt / ms); // mulus di semua refresh rate

    // Kedipan halus: menutup cepat, membuka pelan
    let open = 1;
    for (const b of [6300, 8200]) {
      const d = t - b;
      if (d > -110 && d < 220) {
        const v = d < 0 ? -d / 110 : d / 220;
        open = Math.max(0.04, v * v * (3 - 2 * v));
      }
    }

    // Lirikan kecil acak + mengikuti kursor
    if (t > saccadeAt) {
      sx = (Math.random() - 0.5) * 0.09;
      sy = (Math.random() - 0.5) * 0.04;
      saccadeAt = t + 500 + Math.random() * 900;
    }
    lookX += ((mouseX - cx) / W * 0.3 + sx - lookX) * ease(90);
    lookY += ((mouseY - cy) / H * 0.16 + sy - lookY) * ease(90);

    const spin = t / 2600, cos = Math.cos(spin), sin = Math.sin(spin);

    parts.forEach((p, i) => {
      const q = target[i];
      if (!q) return; // partikel sisa disembunyikan
      let tx = q.x, ty = q.y, k = q.k;
      if (q.iris) { // kode iris berputar pelan
        tx = q.x * cos - q.y * sin + lookX;
        ty = q.x * sin + q.y * cos + lookY;
      } else if (scene === 2) { // gelombang kode mengalir
        tx += Math.sin(t / 600 + q.y * 9) * 0.006;
        if (Math.sin(q.x * 11 - t / 260 + q.y * 7) > 0.82) k = Math.min(4, k + 2);
      }
      p.x += (tx - p.x) * ease(120);
      p.y += (ty - p.y) * ease(120);
      if (Math.random() < 0.015) p.bit ^= 1;

      let y = p.y;
      if (scene === 2) {
        if (q.lid) y *= open; // kelopak turun
        else if (Math.abs(q.x) < 1 && Math.abs(q.y) <= lidAt(q.x, q.y) &&
                 Math.abs(y) > lidAt(p.x, y) * open) return; // tertutup kelopak
      }
      const sp = sprites[k][p.bit];
      ictx.drawImage(sp, cx + p.x * S - sp.width / 2, cy + y * S - sp.height / 2);
    });

    if (scene === 2) {
      ictx.save();
      ictx.globalAlpha = Math.min(1, (t - T_EYE) / 600);
      ictx.beginPath(); // pupil ikut tertutup kelopak
      ictx.ellipse(cx, cy, S, S * 0.6 * open, 0, 0, Math.PI * 2);
      ictx.clip();
      drawPupil(cx + lookX * S, cy + lookY * S, S * (0.108 + Math.sin(t / 450) * 0.006), 1);
      ictx.restore();
    }
  }
  raf = requestAnimationFrame(animateIntro);
}

/* Transisi: blok kode menutup layar, lalu berhamburan membuka halaman */
let scattering = false;
function endIntro() {
  if (scattering) return;
  scattering = true;
  cancelAnimationFrame(raf);
  window.removeEventListener("resize", resizeIntro);

  const COVER = 450, FLY = 1100;
  const size = Math.max(28, Math.round(Math.max(W, H) / 32));
  const blocks = [];
  for (let y = 0; y < H; y += size)
    for (let x = 0; x < W; x += size) {
      const dx = x + size / 2 - W / 2, dy = y + size / 2 - H / 2;
      const d = Math.hypot(dx, dy) || 1, force = 120 + Math.random() * 380;
      blocks.push({
        x, y,
        vx: dx / d * force + (Math.random() - 0.5) * 260,
        vy: dy / d * force + (Math.random() - 0.5) * 260,
        rot: (Math.random() - 0.5) * 5,
        show: Math.random() * COVER * 0.8,
        delay: Math.random() * 350,
        color: COLORS[Math.floor(Math.random() * 3)],
        code: Math.random() < 0.5 ? "10" : "01"
      });
    }

  // simpan gambar terakhir sebagai latar fase menutup
  const snap = document.createElement("canvas");
  snap.width = introCanvas.width;
  snap.height = introCanvas.height;
  snap.getContext("2d").drawImage(introCanvas, 0, 0);
  const start = performance.now();

  function frame(now) {
    const t = now - start;
    ictx.clearRect(0, 0, W, H);
    if (t < COVER) ictx.drawImage(snap, 0, 0, W, H);
    else introScreen.style.background = "transparent"; // halaman mulai terlihat

    ictx.font = `bold ${size * 0.45}px 'Share Tech Mono', monospace`;
    ictx.textAlign = "center";
    ictx.textBaseline = "middle";
    for (const b of blocks) {
      if (t < b.show) continue;
      const p = Math.min(1, Math.max(0, (t - COVER - b.delay) / (FLY - 350)));
      if (p === 1) continue;
      const e = p * p; // makin lama makin cepat
      ictx.save();
      ictx.globalAlpha = 1 - e;
      ictx.translate(b.x + size / 2 + b.vx * e, b.y + size / 2 + b.vy * e);
      ictx.rotate(b.rot * e);
      const n = size * (1 - p * 0.5);
      ictx.fillStyle = b.color;
      ictx.fillRect(-n / 2, -n / 2, n + 1, n + 1);
      ictx.fillStyle = "#ffd6d6";
      ictx.fillText(Math.random() < 0.04 ? "11" : b.code, 0, 0);
      ictx.restore();
    }

    if (t < COVER + FLY) requestAnimationFrame(frame);
    else introScreen.classList.add("hidden");
  }
  requestAnimationFrame(frame);
}

if (viewBtn) {
  viewBtn.addEventListener("click", e => {
    e.stopPropagation();
    viewBtn.style.display = "none";
    const title = document.querySelector(".intro-title");
    if (title) title.style.display = "none";
    playSwordSlash();
    resizeIntro();
    window.addEventListener("resize", resizeIntro);
    introStart = performance.now();
    lastT = saccadeAt = 0;
    raf = requestAnimationFrame(animateIntro);
    // klik layar untuk melewati intro
    introScreen.addEventListener("click", endIntro, { once: true });
  });
}

/* ===== MATA KODE MINI (TRANSPARAN) ===== */
function codeEye(canvas, w, h) {
  const dpr = Math.min(devicePixelRatio || 1, 3);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  const g = canvas.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = w / 2, cy = h / 2, ew = w * 0.47, eh = h * 0.42;
  let x = 0, y = 0, vx = 0, vy = 0, last = 0, seen = false;

  function code(px, py, t, color, seed = px * 0.37 + py * 0.71) {
    // angka 0 dan 1 berganti dengan memudar, tidak loncat
    const mix = 0.5 + 0.5 * Math.sin(t / 420 + seed);
    g.fillStyle = color;
    g.globalAlpha = mix;
    g.fillText("1", px, py);
    g.globalAlpha = 1 - mix;
    g.fillText("0", px, py);
    g.globalAlpha = 1;
  }

  function draw(t) {
    if (canvas.isConnected) seen = true;
    else if (seen) return; // berhenti saat indikator dihapus
    const dt = Math.min(0.033, (t - last) / 1000);
    last = t;

    // pegas lembut: mata mengejar kursor tanpa gerakan patah
    const r = canvas.getBoundingClientRect();
    const dx = mouseX - r.left - w / 2, dy = mouseY - r.top - h / 2;
    const d = Math.max(160, Math.hypot(dx, dy));
    const tx = dx / d * w * 0.1 + Math.sin(t / 1300) * w * 0.012;
    const ty = dy / d * h * 0.1 + Math.sin(t / 1700) * h * 0.012;
    vx += ((tx - x) * 90 - vx * 16) * dt;
    vy += ((ty - y) * 90 - vy * 16) * dt;
    x += vx * dt;
    y += vy * dt;

    const c = t % 4200;
    const open = c < 360 ? 1 - 0.92 * Math.pow(Math.sin(c / 360 * Math.PI), 2) : 1;
    const top = eh * 1.05 * open, bottom = eh * 0.85 * open;
    const almond = () => {
      g.beginPath();
      g.moveTo(cx - ew, cy);
      g.quadraticCurveTo(cx, cy - top * 2, cx + ew, cy);
      g.quadraticCurveTo(cx, cy + bottom * 2, cx - ew, cy);
    };

    g.clearRect(0, 0, w, h);
    g.font = `bold ${h * 0.17}px 'Share Tech Mono', monospace`;
    g.textAlign = "center";
    g.textBaseline = "middle";

    g.save();
    almond();
    g.clip();
    for (let py = h * 0.08; py < h; py += h * 0.14)
      for (let px = w * 0.04; px < w; px += w * 0.085)
        code(px, py, t, "rgba(190,35,45,.6)");

    const ix = cx + x, iy = cy + y, ir = h * 0.34;
    g.fillStyle = "#12020a";
    g.beginPath();
    g.arc(ix, iy, ir * 1.12, 0, Math.PI * 2);
    g.fill();
    [[ir, 18, 1, "#ff2a2a"], [ir * 0.68, 12, -1, "#ff7373"]].forEach(([r, n, dir, col]) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + dir * t / 1400;
        code(ix + Math.cos(a) * r, iy + Math.sin(a) * r, t, col, i);
      }
    });
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(ix, iy, ir * 0.3, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // garis kelopak dari kode
    for (let i = 0; i <= 16; i++) {
      const u = i / 8 - 1, s = 1 - u * u;
      code(cx + u * ew, cy - s * top, t, "#ff5a5a");
      code(cx + u * ew, cy + s * bottom, t, "#e0303a");
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

const logoEye = document.getElementById("logoEye");
if (logoEye) codeEye(logoEye, 68, 46);

/* ===== CHATBOX AI ===== */
const chatToggle = document.getElementById("chatToggle");
const chatBox = document.getElementById("chatBox");
const chatClose = document.getElementById("chatClose");
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const chatSend = document.getElementById("chatSend");

if (chatToggle) {
  chatToggle.addEventListener("click", () => {
    chatBox.classList.toggle("open");
    if (chatBox.classList.contains("open")) chatInput.focus();
  });
  chatClose.addEventListener("click", () => chatBox.classList.remove("open"));
}

function addMessage(text, sender) {
  const div = document.createElement("div");
  div.className = "chat-msg " + sender;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

const chatEye = document.getElementById("chatEye");
if (chatEye) codeEye(chatEye, 44, 32);

function createTypingIndicator() {
  const wrap = document.createElement("div");
  wrap.className = "chat-typing";

  const cv = document.createElement("canvas");
  cv.width = 36;
  cv.height = 26;
  wrap.appendChild(cv);

  const label = document.createElement("span");
  label.className = "dots";
  label.textContent = "Mengetik";
  wrap.appendChild(label);

  codeEye(cv, 36, 26);

  return wrap;
}

async function sendChat() {
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage(text, "user");
  chatInput.value = "";

  const typing = createTypingIndicator();
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });

    const data = await res.json();
    typing.remove();

    if (data.reply) {
      addMessage(data.reply, "bot");
    } else {
      addMessage("Maaf, AI sedang tidak bisa menjawab.", "bot");
    }
  } catch (err) {
    typing.remove();
    addMessage("Koneksi ke AI gagal. Coba lagi nanti.", "bot");
  }
}

if (chatSend) {
  chatSend.addEventListener("click", sendChat);
  chatInput.addEventListener("keydown", e => {
    if (e.key === "Enter") sendChat();
  });
}

/* ===== KILAUAN CAHAYA MENGIKUTI MOUSE ===== */
const shineStyle = document.createElement("style");
shineStyle.textContent = `
:where(.shiny){position:relative}
.shine{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .45s ease;
  background:radial-gradient(180px circle at var(--mx) var(--my),rgba(255,255,255,.16),rgba(255,42,42,.14) 35%,transparent 70%)}
.shiny:hover>.shine{opacity:1}
.skill-card,.project-card,.contact-card,.btn{transition:transform .5s cubic-bezier(.2,.8,.2,1),box-shadow .5s ease,border-color .5s ease}
`;
document.head.appendChild(shineStyle);

document.querySelectorAll(".btn,.filter-btn,.nav-links a,.skill-card,.project-card,.contact-card,.fact-card,.about-story,.terminal-card,#chatToggle")
  .forEach(el => {
    const light = document.createElement("span");
    light.className = "shine";
    el.classList.add("shiny");
    el.appendChild(light);

    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    function glide() { // cahaya meluncur halus menuju kursor
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      light.style.setProperty("--mx", x + "px");
      light.style.setProperty("--my", y + "px");
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(glide) : 0;
    }
    function aim(e) {
      const r = el.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(glide);
    }
    el.addEventListener("pointerenter", e => {
      aim(e);
      x = tx;
      y = ty;
    });
    el.addEventListener("pointermove", aim);
  });

/* ===== TAMPILAN HP ===== */
const hpStyle = document.createElement("style");
hpStyle.textContent = `
.menu-btn{display:none;background:none;border:1px solid var(--border);border-radius:10px;color:#fff;width:44px;height:44px;font-size:20px;cursor:pointer}
#introScreen{touch-action:none}
@media(max-width:900px){
  .menu-btn{display:block}
  nav .nav-links{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;gap:0;padding:8px 6% 16px;background:#07070a;border-bottom:1px solid var(--border)}
  nav.open .nav-links{display:flex}
  .nav-links a{display:block;padding:12px 0;font-size:15px}
  nav>.btn{margin-left:auto;margin-right:12px}
}
@media(max-width:600px){
  section{padding:64px 5%}
  .hero{padding:96px 5% 48px}
  .projects-grid{grid-template-columns:1fr}
  .terminal-body{font-size:11px;padding:14px;overflow-x:auto}
  #chatToggle{right:16px;bottom:16px}
  #chatBox{right:16px;bottom:84px;height:70dvh}
  #chatInput{font-size:16px}
}
@media(hover:none){.shiny:hover>.shine{opacity:0}.shiny:active>.shine{opacity:1}}
`;
document.head.appendChild(hpStyle);

const nav = document.querySelector("nav");
const menuBtn = document.createElement("button");
menuBtn.className = "menu-btn";
menuBtn.textContent = "☰";
menuBtn.setAttribute("aria-label", "Buka menu");
nav.appendChild(menuBtn);
menuBtn.addEventListener("click", () => {
  menuBtn.textContent = nav.classList.toggle("open") ? "✕" : "☰";
});
navLinks.forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open");
  menuBtn.textContent = "☰";
}));
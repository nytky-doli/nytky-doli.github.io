// ===================== МІНІ-ІГРИ: заробити діаманти =====================
// 1) Вікторина «Нитка знань»: 5 питань на день, 1 💎 за правильну відповідь
// 2) «Стрибок до зірок»: стрибай угору по хмаринках, 5 💎 за кожен пройдений рівень (вперше)
(() => {
const $ = id => document.getElementById(id);
const LS_QUIZ = "nytky_quiz_v1", LS_JUMP = "nytky_jump_v1";
const addGems = n => window.NytkyGems && window.NytkyGems.add(n);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const dayNum = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// ---------- оболонка ----------
const root = document.createElement("section");
root.id = "scr-games"; root.className = "mg-overlay"; root.hidden = true;
root.innerHTML = `
  <div class="mg-top"><button class="round" id="mg-close" title="Назад">✕</button><div class="logo">✦ <b>Міні-ігри</b></div><div class="pill gem">💎 <b>∞</b></div></div>
  <div class="mg-body" id="mg-body"></div>`;
$("phone").appendChild(root);
const body = () => $("mg-body");
$("mg-close").onclick = () => { stopJump(); root.hidden = true; };

// кнопка в головному меню
const btn = document.createElement("button");
btn.className = "round mg-open"; btn.id = "btn-games"; btn.title = "Міні-ігри"; btn.textContent = "🎮";
const hubTop = document.querySelector("#scr-hub .hub-top");
hubTop.insertBefore(btn, hubTop.querySelector(".pill.gem"));
btn.onclick = () => { root.hidden = false; menu(); };

function menu() {
  stopJump();
  const q = get(LS_QUIZ, {}), left = q.day === today() ? 5 - q.n : 5;
  const j = get(LS_JUMP, { level: 1 });
  body().innerHTML = `
    <div class="mg-card" id="mg-quiz">
      <div class="mg-ico">❓</div>
      <div><b>Нитка знань</b><span>Вікторина: література, культура, тварини, фізика. 5 питань на день — 💎 1 за кожну правильну відповідь.</span>
      <em>${left > 0 ? `Сьогодні лишилось питань: ${left}` : "На сьогодні все! Нові питання — завтра"}</em></div>
    </div>
    <div class="mg-card" id="mg-jump">
      <div class="mg-ico">⭐</div>
      <div><b>Стрибок до зірок</b><span>Стрибай по хмаринках до зірки. Пройдений рівень — 💎 5.</span><em>Рівень ${j.level}</em></div>
    </div>`;
  $("mg-quiz").onclick = quiz;
  $("mg-jump").onclick = () => jump(get(LS_JUMP, { level: 1 }).level);
}

// ---------- вікторина ----------
function quiz() {
  let q = get(LS_QUIZ, {});
  if (q.day !== today()) q = { day: today(), n: 0, ok: 0 };
  put(LS_QUIZ, q);
  const bank = window.QUIZ || [];
  // на кожен день — свої 5 питань (не повторюються, поки не пройдено весь список)
  const order = shuffle(bank.map((_, i) => i), rnd(12345));
  const start = (dayNum() * 5) % bank.length;
  const idx = k => order[(start + k) % bank.length];
  const LADDER = ["💎 1", "💎 2", "💎 3", "💎 4", "💎 5"];
  const ask = () => {
    if (q.n >= 5) {
      body().innerHTML = `<div class="mg-done"><div class="mg-big">🏆</div><b>Сьогодні: ${q.ok} з 5</b><span>Ти заробила 💎 ${q.ok}. Нові питання чекатимуть завтра!</span><button class="mg-btn" id="mg-back">До міні-ігор</button></div>`;
      $("mg-back").onclick = menu; return;
    }
    const [theme, text, answers, right] = bank[idx(q.n)];
    const r = rnd(dayNum() * 7 + q.n + 1);
    const opts = shuffle(answers.map((a, i) => ({ a, ok: i === right })), r);
    body().innerHTML = `
      <div class="mg-ladder">${LADDER.map((l, i) => `<i class="${i < q.n ? "past" : i === q.n ? "now" : ""}">${i + 1}</i>`).join("")}</div>
      <div class="mg-theme">${theme}</div>
      <div class="mg-q">${text}</div>
      <div class="mg-answers">${opts.map((o, i) => `<button class="mg-ans" data-i="${i}"><b>${"ABCD"[i]}</b>${o.a}</button>`).join("")}</div>`;
    body().querySelectorAll(".mg-ans").forEach(b => b.onclick = () => {
      body().querySelectorAll(".mg-ans").forEach(x => x.disabled = true);
      const o = opts[+b.dataset.i];
      b.classList.add("pick");
      setTimeout(() => {
        body().querySelectorAll(".mg-ans").forEach((x, i) => opts[i].ok && x.classList.add("right"));
        if (o.ok) { q.ok++; addGems(1); toast("Правильно! +💎 1"); } else { b.classList.add("wrong"); toast("Ой, ні. Правильна відповідь підсвічена"); }
        q.n++; put(LS_QUIZ, q);
        setTimeout(ask, 1700);
      }, 700);
    });
  };
  ask();
}

// ---------- стрибки ----------
let raf = 0, keys = {}, cleanup = null;
function stopJump() { cancelAnimationFrame(raf); raf = 0; if (cleanup) cleanup(); cleanup = null; }
function jump(level) {
  stopJump();
  body().innerHTML = `<div class="mg-jumpwrap"><canvas id="mg-canvas" width="360" height="560"></canvas>
    <div class="mg-hud"><span id="mg-lvl">Рівень ${level}</span><span id="mg-prog">0%</span></div>
    <div class="mg-hint">Торкайся лівої чи правої половини екрана (або стрілки ←/→)</div></div>`;
  const cv = $("mg-canvas"), ctx = cv.getContext("2d"), W = 360, H = 560;
  const GOAL = 2200 + level * 600;                  // висота до зірки
  const gap = Math.min(95, 62 + level * 4);          // відстань між хмаринками росте з рівнем
  const moving = Math.min(0.55, 0.08 * (level - 1)); // частка рухомих хмаринок
  const r = rnd(level * 999 + 7);
  const plats = [];
  for (let y = H - 30, i = 0; y > -GOAL - 200; y -= gap * (0.7 + r() * 0.5), i++)
    plats.push({ x: i === 0 ? W / 2 - 35 : r() * (W - 70), y, w: 70, vx: r() < moving ? (r() < 0.5 ? -1 : 1) * (0.6 + level * 0.12) : 0, broken: i > 6 && r() < Math.min(0.15, level * 0.02) });
  const p = { x: W / 2, y: H - 60, vy: -11, vx: 0 };
  let cam = 0, best = 0, over = false, won = false;
  const sparks = Array.from({ length: 40 }, () => ({ x: r() * W, y: r() * H, s: r() * 1.6 + 0.4 }));
  const kd = e => { keys[e.key] = true; }, ku = e => { keys[e.key] = false; };
  const td = e => { const t = e.touches ? e.touches[0] : e; const rc = cv.getBoundingClientRect(); keys.touch = (t.clientX - rc.left) < rc.width / 2 ? -1 : 1; };
  const tu = () => { keys.touch = 0; };
  addEventListener("keydown", kd); addEventListener("keyup", ku);
  cv.addEventListener("pointerdown", td); addEventListener("pointerup", tu); cv.addEventListener("pointerleave", tu);
  cleanup = () => { removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("pointerup", tu); keys = {}; };

  function drawAurora(x, y) {
    // маленька чарівниця: світле волосся, червона сукня, сяйво
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "rgba(255,200,120,.25)"; ctx.beginPath(); ctx.arc(0, -4, 22, 0, 7); ctx.fill();
    ctx.fillStyle = "#b3122e"; ctx.beginPath(); ctx.moveTo(-11, 14); ctx.lineTo(11, 14); ctx.lineTo(6, -4); ctx.lineTo(-6, -4); ctx.fill();
    ctx.fillStyle = "#f1d3c0"; ctx.beginPath(); ctx.arc(0, -11, 7, 0, 7); ctx.fill();
    ctx.fillStyle = "#efe6d8"; ctx.beginPath(); ctx.arc(0, -13, 8, Math.PI, 0); ctx.fill(); ctx.fillRect(-8, -13, 3, 14); ctx.fillRect(5, -13, 3, 14);
    ctx.restore();
  }
  function frame() {
    const dir = (keys.ArrowLeft ? -1 : 0) + (keys.ArrowRight ? 1 : 0) + (keys.touch || 0);
    p.vx += dir * 0.6; p.vx *= 0.88; p.x += p.vx;
    if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
    p.vy += 0.38; p.y += p.vy;
    plats.forEach(pl => { if (pl.vx) { pl.x += pl.vx; if (pl.x < 0 || pl.x > W - pl.w) pl.vx *= -1; } });
    if (p.vy > 0) for (const pl of plats) {
      if (pl.gone) continue;
      if (p.x > pl.x - 6 && p.x < pl.x + pl.w + 6 && p.y + 14 > pl.y && p.y + 14 < pl.y + 14) {
        if (pl.broken) { pl.gone = true; continue; }
        p.vy = -11.2; break;
      }
    }
    if (p.y - cam < H * 0.4) cam = p.y - H * 0.4;
    best = Math.max(best, H - 60 - p.y);
    const prog = Math.min(100, Math.floor(best / GOAL * 100));
    $("mg-prog").textContent = prog + "%";
    if (p.y - cam > H + 40) over = true;
    if (best >= GOAL) won = true;
    // малювання
    const g = ctx.createLinearGradient(0, 0, 0, H);
    const k = Math.min(1, best / GOAL);
    g.addColorStop(0, `rgb(${30 - 20 * k},${18 - 10 * k},${60 - 20 * k})`); g.addColorStop(1, `rgb(${120 - 80 * k},${60 - 30 * k},${130 - 50 * k})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.7)"; sparks.forEach(s => { ctx.fillRect(s.x, ((s.y - cam * 0.2) % H + H) % H, s.s, s.s); });
    // зірка-ціль
    const gy = H - 60 - GOAL - cam;
    if (gy > -40) { ctx.font = "34px serif"; ctx.textAlign = "center"; ctx.fillText("⭐", W / 2, gy); }
    plats.forEach(pl => {
      const y = pl.y - cam; if (y < -20 || y > H + 20 || pl.gone) return;
      ctx.fillStyle = pl.broken ? "rgba(200,170,220,.55)" : pl.vx ? "#ffd27a" : "#fff";
      ctx.beginPath(); ctx.ellipse(pl.x + pl.w / 2, y + 6, pl.w / 2, 8, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(pl.x + pl.w * 0.35, y + 1, 9, 0, 7); ctx.arc(pl.x + pl.w * 0.62, y, 11, 0, 7); ctx.fill();
    });
    drawAurora(p.x, p.y - cam);
    if (over || won) return finish(won);
    raf = requestAnimationFrame(frame);
  }
  function finish(win) {
    stopJump();
    const st = get(LS_JUMP, { level: 1 });
    let msg;
    if (win) {
      if (level >= st.level) { st.level = level + 1; put(LS_JUMP, st); addGems(5); msg = `Рівень ${level} пройдено! +💎 5`; }
      else msg = `Рівень ${level} пройдено ще раз!`;
    } else msg = "Ой! Аврора впала. Спробуй ще раз";
    body().insertAdjacentHTML("beforeend", `<div class="mg-result"><b>${msg}</b>
      <button class="mg-btn" id="mg-again">${win ? "Наступний рівень" : "Ще раз"}</button><button class="mg-btn ghost" id="mg-menu">До міні-ігор</button></div>`);
    $("mg-again").onclick = () => jump(win ? get(LS_JUMP, { level: 1 }).level : level);
    $("mg-menu").onclick = menu;
  }
  raf = requestAnimationFrame(frame);
}

function toast(m) {
  let t = $("mg-toast"); if (!t) { t = document.createElement("div"); t.id = "mg-toast"; t.className = "mg-toast"; root.appendChild(t); }
  t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 1800);
}
})();

// ============================================================
//  EcoWarrior — Mini Game UAS
//  SDG 3 · SDG 11 · SDG 13 · SDG 15
// ============================================================

const SCREENS = {
  menu: "screen-menu",
  howto: "screen-howto",
  play: "screen-play",
  battle: "screen-battle",
  result: "screen-result",
};

function showScreen(id) {
  Object.values(SCREENS).forEach((s) => {
    document.getElementById(s).classList.toggle("active", s === id);
  });
}

document.getElementById("btn-play").onclick = () => startGame();
document.getElementById("btn-howto").onclick = () => showScreen(SCREENS.howto);
document.getElementById("btn-back").onclick = () => showScreen(SCREENS.menu);
document.getElementById("btn-replay").onclick = () => startGame();
document.getElementById("btn-to-menu").onclick = () => showScreen(SCREENS.menu);

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const W = 600,
  H = 320;
canvas.width = W;
canvas.height = H;

let player, trashes, score, gameRunning, animId, playerHP;
const keys = {};

const GROUND_Y = H - 44;

const PLATFORMS = [
  [100, 230, 110],
  [260, 185, 90],
  [400, 225, 110],
  [470, 155, 80],
  [50, 155, 80],
  [190, 120, 80],
  [330, 130, 80],
];

const TRASH_DEFS = [
  { emoji: "🗑️", x: 70, y: GROUND_Y - 28 },
  { emoji: "🍶", x: 140, y: 200 },
  { emoji: "📦", x: 280, y: 155 },
  { emoji: "🧴", x: 420, y: GROUND_Y - 28 },
  { emoji: "🛢️", x: 480, y: 122 },
  { emoji: "🥤", x: 205, y: 88 },
];

function startGame() {
  playerHP = 100;
  score = 0;

  player = {
    x: 40,
    y: GROUND_Y - 44,
    w: 28,
    h: 44,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: 1,
    frame: 0,
    frameTimer: 0,
  };

  trashes = TRASH_DEFS.map((t) => ({ ...t, collected: false }));

  updateHUD();
  showScreen(SCREENS.play);

  if (animId) cancelAnimationFrame(animId);
  gameRunning = true;
  loop();
}

function updateHUD() {
  document.getElementById("hud-hp").textContent = Math.max(0, playerHP);
  document.getElementById("hud-trash").textContent = trashes.filter(
    (t) => t.collected,
  ).length;
  document.getElementById("hud-total").textContent = trashes.length;
  document.getElementById("hud-score").textContent = score;
}

function loop() {
  if (!gameRunning) return;
  update();
  draw();
  animId = requestAnimationFrame(loop);
}

function update() {
  if (keys["ArrowLeft"] || keys["left"]) {
    player.vx = -3.5;
    player.facing = -1;
  } else if (keys["ArrowRight"] || keys["right"]) {
    player.vx = 3.5;
    player.facing = 1;
  } else player.vx *= 0.75;

  player.vy += 0.55;

  player.x += player.vx;
  player.y += player.vy;

  player.x = Math.max(0, Math.min(W - player.w, player.x));

  player.onGround = false;
  if (player.y + player.h >= GROUND_Y) {
    player.y = GROUND_Y - player.h;
    player.vy = 0;
    player.onGround = true;
  }

  for (const p of PLATFORMS) {
    const [px, py, pw] = p;
    const inX = player.x + player.w > px && player.x < px + pw;
    const prevY = player.y - player.vy + player.h;
    const currY = player.y + player.h;
    if (player.vy > 0 && inX && prevY <= py && currY >= py) {
      player.y = py - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  }

  if (Math.abs(player.vx) > 0.5) {
    player.frameTimer++;
    if (player.frameTimer > 8) {
      player.frame = (player.frame + 1) % 2;
      player.frameTimer = 0;
    }
  } else {
    player.frame = 0;
  }

  for (const t of trashes) {
    if (t.collected) continue;
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    if (Math.abs(cx - t.x) < 32 && Math.abs(cy - t.y) < 32) {
      t.collected = true;
      score += 10;
      updateHUD();
      spawnParticle(t.x, t.y);
    }
  }

  if (trashes.every((t) => t.collected)) {
    gameRunning = false;
    cancelAnimationFrame(animId);
    setTimeout(() => startBattle(), 500);
  }

  particles = particles.filter((p) => p.life > 0);
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.life--;
  });
}

let particles = [];
function spawnParticle(x, y) {
  for (let i = 0; i < 8; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: -Math.random() * 4 - 1,
      life: 30,
      color: ["#69f0ae", "#a5d6a7", "#fff176", "#ffe082"][
        Math.floor(Math.random() * 4)
      ],
      r: 3 + Math.random() * 3,
    });
  }
}

function draw() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#0a1a0a");
  sky.addColorStop(1, "#0d2a0d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "rgba(169,255,177,0.15)";
  for (let i = 0; i < 40; i++) {
    const sx = (i * 173) % W;
    const sy = (i * 97 + 17) % (GROUND_Y - 20);
    ctx.fillRect(sx, sy, 1.5, 1.5);
  }

  ctx.fillStyle = "#1b4a1b";
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = "#2e7d32";
  ctx.fillRect(0, GROUND_Y, W, 4);

  ctx.fillStyle = "#256025";
  for (let gx = 12; gx < W; gx += 30) {
    ctx.fillRect(gx, GROUND_Y - 3, 14, 3);
  }

  for (const [px, py, pw] of PLATFORMS) {
    ctx.fillStyle = "#2e7d32";
    ctx.beginPath();
    ctx.roundRect(px, py, pw, 14, 4);
    ctx.fill();
    ctx.fillStyle = "#4caf50";
    ctx.fillRect(px + 2, py, pw - 4, 4);
  }

  ctx.font = "22px serif";
  ctx.textAlign = "center";
  for (const t of trashes) {
    if (!t.collected) {
      ctx.globalAlpha = 0.9;
      ctx.fillText(t.emoji, t.x, t.y + 6);
    }
  }
  ctx.globalAlpha = 1;

  for (const p of particles) {
    ctx.globalAlpha = p.life / 30;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawPlayer();

  const collected = trashes.filter((t) => t.collected).length;
  const barW = W - 32;
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.roundRect(16, 8, barW, 8, 4);
  ctx.fill();
  ctx.fillStyle = "#69f0ae";
  ctx.beginPath();
  ctx.roundRect(16, 8, barW * (collected / trashes.length), 8, 4);
  ctx.fill();
}

function drawPlayer() {
  const { x, y, w, h, facing, frame } = player;

  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(facing, 1);
  ctx.translate(-(w / 2), -(h / 2));

  ctx.fillStyle = "#388e3c";
  ctx.beginPath();
  ctx.roundRect(4, 16, 20, 24, 4);
  ctx.fill();

  ctx.fillStyle = "#ffcc80";
  ctx.beginPath();
  ctx.arc(14, 12, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1b5e20";
  ctx.fillRect(5, 2, 18, 5);
  ctx.fillRect(7, -3, 14, 6);

  ctx.fillStyle = "#333";
  ctx.beginPath();
  ctx.arc(10, 12, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(18, 12, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2e5d2e";
  if (frame === 0) {
    ctx.fillRect(5, 38, 8, 6);
    ctx.fillRect(15, 38, 8, 6);
  } else {
    ctx.fillRect(3, 38, 8, 6);
    ctx.fillRect(17, 36, 8, 6);
  }

  ctx.fillStyle = "#ffcc80";
  ctx.fillRect(24, 18, 5, 14);
  ctx.fillStyle = "#f9a825";
  ctx.beginPath();
  ctx.arc(29, 32, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

document.addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if ((e.key === "ArrowUp" || e.key === " ") && player && player.onGround) {
    player.vy = -11;
    e.preventDefault();
  }
});
document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

const mLeft = document.getElementById("m-left");
const mRight = document.getElementById("m-right");
const mJump = document.getElementById("m-jump");

function bindBtn(el, key, jumpAction = false) {
  const down = () => {
    if (jumpAction) {
      if (player && player.onGround) player.vy = -11;
    } else keys[key] = true;
  };
  const up = () => {
    keys[key] = false;
  };
  el.addEventListener("touchstart", down, { passive: true });
  el.addEventListener("touchend", up);
  el.addEventListener("mousedown", down);
  el.addEventListener("mouseup", up);
  el.addEventListener("mouseleave", up);
}

bindBtn(mLeft, "left");
bindBtn(mRight, "right");
bindBtn(mJump, "jump", true);

let pHP, eHP, defending, battleOver;
const MAX_PHP = 100;
const MAX_EHP = 120;

function startBattle() {
  pHP = playerHP;
  eHP = MAX_EHP;
  defending = false;
  battleOver = false;

  updateBattleBars();
  setLog(
    "Pilih aksimu, EcoWarrior! 🌿\nSampah sudah terkumpul — sekarang lawan monster polusi!",
  );
  setBattleBtns(true);
  showScreen(SCREENS.battle);
}

function updateBattleBars() {
  const pPct = Math.max(0, (pHP / MAX_PHP) * 100);
  const ePct = Math.max(0, (eHP / MAX_EHP) * 100);
  document.getElementById("p-bar").style.width = pPct + "%";
  document.getElementById("e-bar").style.width = ePct + "%";
  document.getElementById("p-hp-txt").textContent = Math.max(
    0,
    Math.round(pHP),
  );
  document.getElementById("e-hp-txt").textContent = Math.max(
    0,
    Math.round(eHP),
  );
}

function setLog(msg) {
  document.getElementById("log-text").textContent = msg;
}

function setBattleBtns(on) {
  ["bt-atk", "bt-def", "bt-eco"].forEach((id) => {
    document.getElementById(id).disabled = !on;
  });
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function doBattleTurn(action) {
  if (battleOver) return;
  setBattleBtns(false);
  defending = false;

  let log = "";

  if (action === "atk") {
    const dmg = rand(15, 25);
    eHP -= dmg;
    log = `⚔️ Kamu menyerang! Damage: ${dmg}`;
  } else if (action === "def") {
    const heal = 15;
    pHP = Math.min(MAX_PHP, pHP + heal);
    defending = true;
    log = `🛡️ Kamu bertahan! +${heal} HP\n(Serangan musuh berkurang 50%!)`;
  } else if (action === "eco") {
    const dmg = rand(28, 38);
    eHP -= dmg;
    log = `🌿 Eco Attack! Damage: ${dmg}\n(SDG 13 — Kekuatan Alam!)`;
  }

  updateBattleBars();

  if (eHP <= 0) {
    log += "\n\n🏆 Monster Polusi dikalahkan!\nBumi berhasil diselamatkan!";
    setLog(log);
    battleOver = true;
    setTimeout(() => endGame(true), 1500);
    return;
  }

  // Enemy counter-attack
  const baseDmg = rand(10, 18);
  const actualDmg = defending ? Math.floor(baseDmg * 0.5) : baseDmg;
  pHP -= actualDmg;
  log += `\n\n💨 Polusi Boss menyerang balik!\n-${actualDmg} HP ${defending ? "(Dikurangi oleh Pertahanan!)" : ""}`;

  setLog(log);
  updateBattleBars();

  if (pHP <= 0) {
    battleOver = true;
    setTimeout(() => endGame(false), 1200);
    return;
  }

  setTimeout(() => setBattleBtns(true), 700);
}

document.getElementById("bt-atk").onclick = () => doBattleTurn("atk");
document.getElementById("bt-def").onclick = () => doBattleTurn("def");
document.getElementById("bt-eco").onclick = () => doBattleTurn("eco");

function endGame(won) {
  const totalTrash = trashes ? trashes.filter((t) => t.collected).length : 6;
  const bonus = won ? 50 : 0;
  const finalScore = score + bonus;

  document.getElementById("result-icon").textContent = won ? "🏆" : "💀";

  const titleEl = document.getElementById("result-title");
  if (won) {
    titleEl.textContent = "KAMU MENANG!";
    titleEl.style.color = "var(--green-neon)";
  } else {
    titleEl.textContent = "GAME OVER...";
    titleEl.style.color = "#ef9a9a";
  }

  document.getElementById("result-score").textContent = finalScore + " poin";
  document.getElementById("res-trash").textContent =
    totalTrash + "/" + TRASH_DEFS.length;
  document.getElementById("res-hp").textContent = Math.max(0, Math.round(pHP));
  document.getElementById("res-gscore").textContent =
    score + (won ? " + 50 bonus" : "");

  showScreen(SCREENS.result);
}

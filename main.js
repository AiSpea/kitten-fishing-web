const pond = document.getElementById("pond");
const line = document.getElementById("line");
const hook = document.getElementById("hook");
const startBtn = document.getElementById("start-btn");
const scoreEl = document.getElementById("score");
const missEl = document.getElementById("miss");
const timerEl = document.getElementById("timer");
const hintEl = document.getElementById("hint");
const deployEnvEl = document.getElementById("deploy-env");

const emojiPool = ["🐟", "🐠", "🐡"];
const gameDuration = 60;
const maxFishCount = 12;

const state = {
  running: false,
  score: 0,
  miss: 0,
  timeLeft: gameDuration,
  fish: [],
  spawnTimer: null,
  countdownTimer: null,
  frameId: null,
  lastFrame: 0,
  castTimeout: null,
};

function detectEnv() {
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    return "Local";
  }

  if (!host.endsWith(".pages.dev")) {
    return "Custom Domain";
  }

  const labels = host.split(".");
  return labels.length > 3 ? "Preview (dev)" : "Production";
}

function updateHud() {
  scoreEl.textContent = String(state.score);
  missEl.textContent = String(state.miss);
  timerEl.textContent = String(state.timeLeft);
}

function setHint(text) {
  hintEl.textContent = text;
}

function clearFish() {
  state.fish.forEach((fish) => fish.el.remove());
  state.fish = [];
}

function createRipple(x, y) {
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  pond.appendChild(ripple);
  setTimeout(() => ripple.remove(), 470);
}

function removeFishByIndex(index) {
  const [fish] = state.fish.splice(index, 1);
  if (fish) {
    fish.el.remove();
  }
}

function spawnFish() {
  if (!state.running || state.fish.length >= maxFishCount) {
    return;
  }

  const size = 26 + Math.random() * 14;
  const direction = Math.random() > 0.5 ? 1 : -1;
  const x = direction === 1 ? -50 : pond.clientWidth + 40;
  const y = 26 + Math.random() * Math.max(pond.clientHeight - 82, 120);
  const speed = 34 + Math.random() * 52;

  const fishEl = document.createElement("span");
  fishEl.className = "fish";
  fishEl.textContent = emojiPool[Math.floor(Math.random() * emojiPool.length)];
  fishEl.style.fontSize = `${size}px`;
  pond.appendChild(fishEl);

  state.fish.push({
    el: fishEl,
    x,
    y,
    size,
    speed,
    direction,
    wobble: Math.random() * Math.PI * 2,
  });
}

function animateFish(ts) {
  if (!state.running) {
    return;
  }

  if (state.lastFrame === 0) {
    state.lastFrame = ts;
  }

  const delta = Math.min((ts - state.lastFrame) / 1000, 0.04);
  state.lastFrame = ts;

  for (let i = state.fish.length - 1; i >= 0; i -= 1) {
    const fish = state.fish[i];
    fish.x += fish.speed * fish.direction * delta;
    fish.y += Math.sin(ts / 420 + fish.wobble) * 0.16;

    const outLeft = fish.direction === -1 && fish.x < -64;
    const outRight = fish.direction === 1 && fish.x > pond.clientWidth + 64;
    if (outLeft || outRight) {
      removeFishByIndex(i);
      continue;
    }

    fish.el.style.transform = `translate(${fish.x}px, ${fish.y}px) scaleX(${fish.direction})`;
  }

  state.frameId = requestAnimationFrame(animateFish);
}

function castHook(x, y) {
  pond.classList.add("casting");
  line.style.left = `${x}px`;
  line.style.height = `${y}px`;
  hook.style.left = `${x}px`;
  hook.style.top = `${y}px`;

  if (state.castTimeout) {
    clearTimeout(state.castTimeout);
  }

  state.castTimeout = setTimeout(() => {
    pond.classList.remove("casting");
  }, 280);
}

function catchFishAt(x, y) {
  let targetIndex = -1;
  let minDistance = Infinity;

  state.fish.forEach((fish, index) => {
    const dx = fish.x + fish.size / 2 - x;
    const dy = fish.y + fish.size / 2 - y;
    const distance = Math.hypot(dx, dy);

    if (distance <= 42 && distance < minDistance) {
      minDistance = distance;
      targetIndex = index;
    }
  });

  if (targetIndex >= 0) {
    removeFishByIndex(targetIndex);
    state.score += 1;
    setHint("钓到啦！继续点击池塘抛竿。");
  } else {
    state.miss += 1;
    setHint("这次没钓到，再试一次。");
  }

  updateHud();
}

function endGame() {
  state.running = false;

  if (state.spawnTimer) {
    clearInterval(state.spawnTimer);
    state.spawnTimer = null;
  }
  if (state.countdownTimer) {
    clearInterval(state.countdownTimer);
    state.countdownTimer = null;
  }
  if (state.frameId) {
    cancelAnimationFrame(state.frameId);
    state.frameId = null;
  }

  setHint(`时间到！你钓到了 ${state.score} 条鱼，空竿 ${state.miss} 次。`);
}

function startGame() {
  state.running = true;
  state.score = 0;
  state.miss = 0;
  state.timeLeft = gameDuration;
  state.lastFrame = 0;

  clearFish();
  updateHud();
  setHint("游戏开始，点击池塘抛竿吧！");

  startBtn.textContent = "重新开始";

  spawnFish();
  spawnFish();

  state.spawnTimer = setInterval(spawnFish, 900);
  state.countdownTimer = setInterval(() => {
    state.timeLeft -= 1;
    updateHud();

    if (state.timeLeft <= 0) {
      endGame();
    }
  }, 1000);

  state.frameId = requestAnimationFrame(animateFish);
}

startBtn.addEventListener("click", () => {
  if (state.running) {
    endGame();
  }
  startGame();
});

pond.addEventListener("click", (event) => {
  if (!state.running) {
    setHint("先点击“开始游戏”。");
    return;
  }

  const rect = pond.getBoundingClientRect();
  const x = Math.max(16, Math.min(rect.width - 16, event.clientX - rect.left));
  const y = Math.max(12, Math.min(rect.height - 12, event.clientY - rect.top));

  castHook(x, y);
  createRipple(x, y);
  catchFishAt(x, y);
});

deployEnvEl.textContent = detectEnv();
updateHud();

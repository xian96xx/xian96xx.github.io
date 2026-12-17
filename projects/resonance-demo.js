(() => {
  const SHOTS = [
    {
      src: "../assets/resonance-shot-1.jpg",
      badge: "标题主界面",
      title: "三个夜晚，一座在追「琥珀色假你」的城",
      desc: "“每盏灯只记得你一个习惯；合在一起，它推出了你。” 主角站在阴影中，探照灯照向城推测出的琥珀色「假你」剪影。",
    },
    {
      src: "../assets/resonance-shot-2.jpg",
      badge: "第一夜 · 它在看",
      title: "它只信眼睛——被看见的位置会被记下来",
      desc: "高处探照灯锁定当前坐标并标出「它以为你在这」，远处街门根据距目标的距离决定先开或闭合。",
    },
    {
      src: "../assets/resonance-shot-3.jpg",
      badge: "城的笔记 × 假你反制",
      title: "左上角实时写下「城的笔记」，玩家反手造假习惯穿门",
      desc: "笔记记下「他一定又躲回雨棚」，灯与门把注意力锁在左侧雨棚的琥珀「假你」上，玩家趁机从右侧高台穿门。",
    },
    {
      src: "../assets/resonance-shot-4.jpg",
      badge: "捕获回退机制",
      title: "被抓回本间起点，但笔记会累积你的行动偏好",
      desc: "笔记按条记录「在哪抓到/听见了你」（门口、水渠边），每一次失败都在强化城市下一轮的预测偏移。",
    },
    {
      src: "../assets/resonance-shot-5.jpg",
      badge: "第三夜 · 静默",
      title: "“我找不到你了。”",
      desc: "多轮诱导与反直觉行动让城市推断失效后，路灯逐一熄灭，进入静默与多路线结局演出。",
    },
  ];

  // ---------------- Screenshot Gallery & Lightbox ----------------
  const mainImg = document.getElementById("galleryMainImg");
  const mainBadge = document.getElementById("galleryBadge");
  const mainTitle = document.getElementById("galleryTitle");
  const mainDesc = document.getElementById("galleryDesc");
  const thumbs = Array.from(document.querySelectorAll(".gallery-thumb"));
  const galleryZoomBtn = document.getElementById("galleryZoomBtn");
  const galleryStage = document.getElementById("galleryStage");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");

  let activeShotIdx = 0;
  function selectShot(idx) {
    activeShotIdx = (idx + SHOTS.length) % SHOTS.length;
    const item = SHOTS[activeShotIdx];
    if (mainImg) {
      mainImg.src = item.src;
      mainImg.alt = item.title;
    }
    if (mainBadge) mainBadge.textContent = item.badge;
    if (mainTitle) mainTitle.textContent = item.title;
    if (mainDesc) mainDesc.textContent = item.desc;
    thumbs.forEach((btn, i) => {
      const on = i === activeShotIdx;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  thumbs.forEach((btn, i) => {
    btn.addEventListener("click", () => selectShot(i));
  });

  function openGalleryLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = SHOTS[activeShotIdx].src;
    lightboxImg.alt = SHOTS[activeShotIdx].title;
    lightbox.hidden = false;
  }
  if (galleryStage) galleryStage.addEventListener("click", openGalleryLightbox);
  if (galleryZoomBtn) galleryZoomBtn.addEventListener("click", openGalleryLightbox);

  // ---------------- Interactive "City Learns Your Habits" Sandbox ----------------
  const canvas = document.getElementById("resonanceCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const statusText = document.getElementById("sbStatus");
  const noteLinesEl = document.getElementById("sbNotes");
  const probUpperEl = document.getElementById("probUpper");
  const probStreetEl = document.getElementById("probStreet");
  const probGateEl = document.getElementById("probGate");
  const barUpperEl = document.getElementById("barUpper");
  const barStreetEl = document.getElementById("barStreet");
  const barGateEl = document.getElementById("barGate");
  const stepCountEl = document.getElementById("sbSteps");
  const catchCountEl = document.getElementById("sbCatches");

  // 2D Side-scrolling night street schematic (cols 0..8, rows 0..4, simplified crisp tactical tiles)
  // Upper lane (y=1): High catwalk -> ends at open rooftop exit (x=8, y=1) guarded by high beam if city predicts upper
  // Lower lane (y=3): Street ground -> Rain shelter (x=2, y=3) & Street Gate (x=6, y=3) -> Street Exit (x=8, y=3)
  // Ladder/connector at x=1 and x=5 between y=1 and y=3
  const COLS = 9;
  const ROWS = 5;
  const SHELTER_POS = { x: 2, y: 3 };
  const GATE_POS = { x: 6, y: 3 };
  const EXIT_UPPER = { x: 8, y: 1 };
  const EXIT_LOWER = { x: 8, y: 3 };

  let player = { x: 0, y: 3 };
  let ghost = { x: 2, y: 3 };
  let weights = { shelter: 3, street: 2, upper: 1 }; // City memory across attempts
  let notes = ["夜色开始：城市正在观察你的移动偏好。"];
  let gateClosed = false;
  let watchedZone = "shelter"; // "shelter" | "upper" | "gate"
  let steps = 0;
  let catches = 0;
  let cleared = false;
  let decoyRing = null; // {x, y, ttl}
  let botTimer = null;
  let rainPhase = 0;

  function isWalkable(x, y) {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    if (y === 3) return true; // Lower street always walkable (unless gate blocks x=6)
    if (y === 1 && x >= 1) return true; // Upper catwalk x=1..8
    if (y === 2 && (x === 1 || x === 5)) return true; // Ladders
    return false;
  }

  function cityPredicts() {
    const entries = Object.entries(weights);
    entries.sort((a, b) => b[1] - a[1]);
    const top = entries[0][0];
    watchedZone = top;
    if (top === "shelter") {
      ghost = { x: SHELTER_POS.x, y: SHELTER_POS.y };
      gateClosed = false; // City stares at rain shelter; street gate stays open!
    } else if (top === "street") {
      ghost = { x: 5, y: 3 };
      gateClosed = true; // City predicts rush to gate -> slams gate shut!
    } else {
      ghost = { x: 4, y: 1 };
      gateClosed = false;
    }
  }

  function addNote(txt) {
    notes = [txt, ...notes.filter((n) => n !== txt)].slice(0, 3);
  }

  function updateUI(msg) {
    if (msg && statusText) statusText.textContent = msg;
    const sum = weights.shelter + weights.upper + weights.street;
    const pSh = Math.round((weights.shelter / sum) * 100);
    const pUp = Math.round((weights.upper / sum) * 100);
    const pSt = Math.max(0, 100 - pSh - pUp);

    if (probUpperEl) probUpperEl.textContent = `${pUp}%`;
    if (probStreetEl) probStreetEl.textContent = `${pSh}%`;
    if (probGateEl) probGateEl.textContent = `${pSt}%`;
    if (barUpperEl) barUpperEl.style.width = `${pUp}%`;
    if (barStreetEl) barStreetEl.style.width = `${pSh}%`;
    if (barGateEl) barGateEl.style.width = `${pSt}%`;
    if (stepCountEl) stepCountEl.textContent = String(steps);
    if (catchCountEl) catchCountEl.textContent = String(catches);

    if (noteLinesEl) {
      noteLinesEl.innerHTML = notes.map((n, i) => `<li class="${i === 0 ? "note-fresh" : ""}">${n}</li>`).join("");
    }
  }

  function isCaughtAt(x, y) {
    if (watchedZone === "shelter" && (x === 2 || x === 3) && y === 3) return "雨棚探照灯看穿了你！城记下了：他喜欢躲回雨棚。";
    if (watchedZone === "street" && x >= 5 && y === 3) return "被街门守卫当场拦下！城记下了：他会直接往右闯街门。";
    if (watchedZone === "upper" && x >= 3 && x <= 6 && y === 1) return "高空灯柱扫到了天桥！城记下了：他偏爱走上层高台。";
    return null;
  }

  function stepPlayer(dx, dy) {
    if (cleared) return;
    const nx = player.x + dx;
    const ny = player.y + dy;
    if (!isWalkable(nx, ny)) return;
    if (nx === GATE_POS.x && ny === GATE_POS.y && gateClosed) {
      weights.street += 2;
      cityPredicts();
      addNote("街门已锁闭：城在门口守着你的直线冲刺习惯。");
      updateUI("街门紧闭！试着在左侧雨棚制造动静把灯和守卫引走，或走上方天桥。");
      draw();
      return;
    }

    player = { x: nx, y: ny };
    steps += 1;

    // Record player habit
    if (nx === SHELTER_POS.x && ny === SHELTER_POS.y) weights.shelter += 2;
    else if (ny === 1) weights.upper += 1.5;
    else if (dx > 0 && ny === 3 && nx >= 4) weights.street += 2;

    const caughtReason = isCaughtAt(nx, ny);
    if (caughtReason) {
      catches += 1;
      player = { x: 0, y: 3 };
      if (caughtReason.includes("街门")) { weights.street += 3; addNote("抓到你在门口 → 街门封锁加强"); }
      else if (caughtReason.includes("雨棚")) { weights.shelter += 3; addNote("他一定又躲回雨棚（推）"); }
      else { weights.upper += 3; addNote("高台频繁露面 → 顶灯锁定天桥"); }
      cityPredicts();
      updateUI(caughtReason + " 已退回本间起点。");
      draw();
      return;
    }

    cityPredicts();

    if ((nx === EXIT_UPPER.x && ny === EXIT_UPPER.y) || (nx === EXIT_LOWER.x && ny === EXIT_LOWER.y)) {
      cleared = true;
      stopBot();
      addNote("我找不到你了。（城判断失误）");
      updateUI(`成功穿过共鸣域！耗时 ${steps} 步（诱导城市误判「假你」并反制过门）。`);
    } else {
      updateUI(gateClosed
        ? "街门关闭中：城市认定你会硬闯下路。"
        : "街门暂开！城市注意力被拉往「假你」方向，抓住窗口通过。");
    }
    draw();
  }

  function triggerDecoy() {
    if (cleared) return;
    // Plant a false sound habit in rain shelter so the City swings spotlight + ghost to shelter and opens the Street Gate!
    weights.shelter += 5;
    decoyRing = { x: SHELTER_POS.x, y: SHELTER_POS.y, ttl: 18 };
    cityPredicts();
    addNote("声响事件[雨棚] → 按笔记猜：他一定又躲回雨棚！");
    updateUI("成功在雨棚制造声响！城市把琥珀「假你」留在左侧雨棚并打开了右侧街门。");
    draw();
  }

  function resetSandbox(fullMsg = "夜幕重新降临：城市已重置观察笔记。试试直接右冲 vs 制造声响诱导！") {
    stopBot();
    player = { x: 0, y: 3 };
    weights = { shelter: 2, street: 3, upper: 1 };
    notes = ["夜色开始：直闯下路容易被「守住街门」预判拦截。"];
    steps = 0;
    catches = 0;
    cleared = false;
    decoyRing = null;
    cityPredicts();
    updateUI(fullMsg);
    draw();
  }

  function stopBot() {
    if (botTimer) {
      clearInterval(botTimer);
      botTimer = null;
    }
  }

  function runNaiveBot() {
    resetSandbox("无头 Bot A 启动：持续向右硬闯（验证机械操作必被城市预测拦截）…");
    let ticks = 0;
    botTimer = setInterval(() => {
      ticks += 1;
      if (ticks > 12 || catches >= 2) {
        stopBot();
        updateUI("Bot 回归结论：持续向右硬闯均被预测拦截，退回起点——简单重复操作无法通过。");
        return;
      }
      stepPlayer(1, 0);
    }, 380);
  }

  function runCounterBot() {
    resetSandbox("诱导反制演示启动：先在雨棚造假习惯把灯引走，再从街门通关…");
    const script = [
      () => stepPlayer(1, 0),
      () => triggerDecoy(),
      () => stepPlayer(1, 0),
      () => stepPlayer(1, 0),
      () => stepPlayer(1, 0),
      () => stepPlayer(1, 0),
      () => stepPlayer(1, 0),
      () => stepPlayer(1, 0),
      () => stepPlayer(1, 0),
    ];
    let i = 0;
    botTimer = setInterval(() => {
      if (i >= script.length || cleared) {
        stopBot();
        return;
      }
      script[i++]();
    }, 360);
  }

  function draw() {
    const W = canvas.width;
    const H = canvas.height;
    const cellW = W / COLS;
    const cellH = H / ROWS;

    // Night sky background
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#081224");
    grad.addColorStop(1, "#0f1e36");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle rain lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 36; i++) {
      const rx = ((i * 73 + rainPhase * 11) % W);
      const ry = ((i * 47 + rainPhase * 23) % H);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 14);
      ctx.stroke();
    }

    // Subtle skyline silhouette
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    [0.45, 0.35, 0.55, 0.4, 0.6, 0.38, 0.52].forEach((hRatio, idx) => {
      const bw = W / 7;
      ctx.fillRect(idx * bw + 4, H * hRatio, bw - 8, H * (1 - hRatio));
    });

    // Grid walkable platforms
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!isWalkable(x, y)) continue;
        const px = x * cellW;
        const py = y * cellH;
        if (y === 2) {
          // Ladder
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(px + cellW * 0.38, py + 4);
          ctx.lineTo(px + cellW * 0.38, py + cellH - 4);
          ctx.moveTo(px + cellW * 0.62, py + 4);
          ctx.lineTo(px + cellW * 0.62, py + cellH - 4);
          ctx.stroke();
        } else {
          ctx.fillStyle = y === 1 ? "rgba(51, 65, 85, 0.65)" : "rgba(30, 41, 59, 0.9)";
          ctx.fillRect(px + 2, py + cellH - 14, cellW - 4, 12);
          ctx.fillStyle = "#475569";
          ctx.fillRect(px + 2, py + cellH - 14, cellW - 4, 3);
        }
      }
    }

    // Rain shelter visual at (2, 3)
    const shX = SHELTER_POS.x * cellW;
    const shY = SHELTER_POS.y * cellH;
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.fillRect(shX + 4, shY + 12, cellW - 8, cellH - 26);
    ctx.fillStyle = "#065f46";
    ctx.fillRect(shX + 2, shY + 8, cellW - 4, 8);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("雨棚", shX + cellW / 2, shY + cellH - 20);

    // Street Gate at (6, 3)
    const gx = GATE_POS.x * cellW;
    const gy = GATE_POS.y * cellH;
    ctx.fillStyle = gateClosed ? "rgba(220, 38, 38, 0.78)" : "rgba(16, 185, 129, 0.25)";
    ctx.fillRect(gx + cellW * 0.35, gy + 8, cellW * 0.3, cellH - 22);
    ctx.strokeStyle = gateClosed ? "#fca5a5" : "#34d399";
    ctx.lineWidth = 2;
    ctx.strokeRect(gx + cellW * 0.35, gy + 8, cellW * 0.3, cellH - 22);
    ctx.fillStyle = gateClosed ? "#fecaca" : "#a7f3d0";
    ctx.fillText(gateClosed ? "门已锁" : "门开着", gx + cellW / 2, gy + 2);

    // Exit beacons
    [EXIT_UPPER, EXIT_LOWER].forEach((ex) => {
      const exX = ex.x * cellW + cellW / 2;
      const exY = ex.y * cellH + cellH / 2 - 4;
      ctx.fillStyle = "rgba(16, 185, 129, 0.22)";
      ctx.beginPath();
      ctx.arc(exX, exY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#34d399";
      ctx.fillText("出口", exX, exY + 4);
    });

    // Spotlight beam toward predicted zone
    const lampX = W * 0.48;
    const lampY = 18;
    const targetX = ghost.x * cellW + cellW / 2;
    const targetY = ghost.y * cellH + cellH * 0.65;
    const beamGrad = ctx.createLinearGradient(lampX, lampY, targetX, targetY);
    beamGrad.addColorStop(0, "rgba(251, 191, 36, 0.42)");
    beamGrad.addColorStop(1, "rgba(251, 191, 36, 0.08)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(lampX, lampY);
    ctx.lineTo(targetX - 52, targetY + 12);
    ctx.lineTo(targetX + 52, targetY + 12);
    ctx.closePath();
    ctx.fill();

    // Lamp head
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(lampX, lampY, 7, 0, Math.PI * 2);
    ctx.fill();

    // Decoy ripple ring
    if (decoyRing && decoyRing.ttl > 0) {
      const dx = decoyRing.x * cellW + cellW / 2;
      const dy = decoyRing.y * cellH + cellH / 2;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, 26 - decoyRing.ttl * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Amber Ghost ("假你" silhouette)
    const ghX = ghost.x * cellW + cellW / 2;
    const ghY = ghost.y * cellH + cellH / 2 - 4;
    ctx.save();
    ctx.fillStyle = "rgba(251, 191, 36, 0.55)";
    ctx.strokeStyle = "#fbbf24";
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ghX, ghY - 9, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(ghX - 7, ghY, 14, 18);
    ctx.setLineDash([]);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("假你(预测)", ghX, ghY - 22);
    ctx.restore();

    // Player (cyan scarf protagonist)
    const plX = player.x * cellW + cellW / 2;
    const plY = player.y * cellH + cellH / 2 - 4;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(plX, plY - 8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f59e0b"; // scarf
    ctx.fillRect(plX - 9, plY - 2, 18, 5);
    ctx.fillStyle = "#0ea5e9";
    ctx.fillRect(plX - 6, plY + 3, 12, 16);
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("玩家", plX, plY - 21);
  }

  // Controls
  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const tx = Math.floor(((e.clientX - rect.left) / rect.width) * COLS);
    const ty = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS);
    const dx = Math.sign(tx - player.x);
    const dy = Math.sign(ty - player.y);
    if (Math.abs(tx - player.x) >= Math.abs(ty - player.y) && dx !== 0) stepPlayer(dx, 0);
    else if (dy !== 0) stepPlayer(0, dy);
  });

  document.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) { e.preventDefault(); stepPlayer(-1, 0); }
    else if (["ArrowRight", "d", "D"].includes(e.key)) { e.preventDefault(); stepPlayer(1, 0); }
    else if (["ArrowUp", "w", "W"].includes(e.key)) { e.preventDefault(); stepPlayer(0, -1); }
    else if (["ArrowDown", "s", "S"].includes(e.key)) { e.preventDefault(); stepPlayer(0, 1); }
  });

  const btnDecoy = document.getElementById("btnDecoy");
  const btnReset = document.getElementById("btnReset");
  const btnBotFail = document.getElementById("btnBotFail");
  const btnBotWin = document.getElementById("btnBotWin");
  const btnUp = document.getElementById("btnMoveUp");
  const btnDown = document.getElementById("btnMoveDown");
  const btnLeft = document.getElementById("btnMoveLeft");
  const btnRight = document.getElementById("btnMoveRight");

  if (btnDecoy) btnDecoy.addEventListener("click", triggerDecoy);
  if (btnReset) btnReset.addEventListener("click", () => resetSandbox());
  if (btnBotFail) btnBotFail.addEventListener("click", runNaiveBot);
  if (btnBotWin) btnBotWin.addEventListener("click", runCounterBot);
  if (btnUp) btnUp.addEventListener("click", () => stepPlayer(0, -1));
  if (btnDown) btnDown.addEventListener("click", () => stepPlayer(0, 1));
  if (btnLeft) btnLeft.addEventListener("click", () => stepPlayer(-1, 0));
  if (btnRight) btnRight.addEventListener("click", () => stepPlayer(1, 0));

  setInterval(() => {
    rainPhase = (rainPhase + 1) % 1000;
    if (decoyRing && decoyRing.ttl > 0) decoyRing.ttl -= 1;
    draw();
  }, 90);

  selectShot(0);
  cityPredicts();
  updateUI("准备就绪：尝试直接向右穿过街门，或点「制造雨棚声响」诱导城市把灯与守卫挪走。");
  draw();
})();

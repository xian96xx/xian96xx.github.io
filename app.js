(() => {
  // 如需在主页公开展示你的个人联系邮箱，填入下方的字符串并推送即可（留空则仅展示 GitHub 与简历正文指引）：
  const PUBLIC_EMAIL = "";

  const ASSET_PREFIX = document.body.dataset.assetPrefix || "";

  const CASES = [
    {
      slug: "loose",
      defect: "loose_box",
      title: "过宽框（Loose Box）",
      image_id: "train_00872",
      iou_before: 0.407,
      iou_after: 0.961,
      delta_iou: 0.554,
      before_img: `${ASSET_PREFIX}assets/aqe-loose-before.jpg`,
      after_img: `${ASSET_PREFIX}assets/aqe-loose-after.jpg`,
    },
    {
      slug: "clipped",
      defect: "clipped_edge",
      title: "截断漏包（Clipped Edge）",
      image_id: "train_00839",
      iou_before: 0.582,
      iou_after: 0.989,
      delta_iou: 0.407,
      before_img: `${ASSET_PREFIX}assets/aqe-clipped-before.jpg`,
      after_img: `${ASSET_PREFIX}assets/aqe-clipped-after.jpg`,
    },
    {
      slug: "drift",
      defect: "offset_drift",
      title: "漂移偏位（Offset Drift）",
      image_id: "train_00426",
      iou_before: 0.429,
      iou_after: 0.943,
      delta_iou: 0.514,
      before_img: `${ASSET_PREFIX}assets/aqe-drift-before.jpg`,
      after_img: `${ASSET_PREFIX}assets/aqe-drift-after.jpg`,
    },
  ];

  // Theme toggle (shared across index & project detail pages)
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }

  // Optional public contact email slot on homepage
  const emailSlot = document.getElementById("emailSlot");
  if (emailSlot) {
    if (PUBLIC_EMAIL) {
      const mailLink = document.createElement("a");
      mailLink.className = "btn btn-outline";
      mailLink.href = `mailto:${PUBLIC_EMAIL}`;
      mailLink.textContent = PUBLIC_EMAIL;

      const copyBtn = document.createElement("button");
      copyBtn.className = "btn btn-outline btn-sm";
      copyBtn.type = "button";
      copyBtn.textContent = "复制邮箱";
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(PUBLIC_EMAIL);
          copyBtn.textContent = "已复制 ✓";
          setTimeout(() => { copyBtn.textContent = "复制邮箱"; }, 1800);
        } catch {
          copyBtn.textContent = PUBLIC_EMAIL;
        }
      });

      emailSlot.appendChild(mailLink);
      emailSlot.appendChild(copyBtn);
    } else {
      const hint = document.createElement("span");
      hint.textContent = "联系邮箱见简历正文或 GitHub 主页";
      emailSlot.appendChild(hint);
    }
  }

  // Before/After interactive slider (only present on detail page)
  const stage = document.getElementById("compareStage");
  if (stage) {
    const imgBefore = document.getElementById("imgBefore");
    const imgAfter = document.getElementById("imgAfter");
    const caseTitle = document.getElementById("caseTitle");
    const caseImageId = document.getElementById("caseImageId");
    const caseBefore = document.getElementById("caseBefore");
    const caseAfter = document.getElementById("caseAfter");
    const caseDelta = document.getElementById("caseDelta");
    const barBefore = document.getElementById("barBefore");
    const barAfter = document.getElementById("barAfter");
    const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));

    let pos = 50;
    const setPos = (pct) => {
      pos = Math.max(4, Math.min(96, pct));
      stage.style.setProperty("--pos", `${pos.toFixed(2)}%`);
    };

    const updateFromClientX = (clientX) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0) return;
      setPos(((clientX - rect.left) / rect.width) * 100);
    };

    let dragging = false;
    stage.addEventListener("pointerdown", (e) => {
      dragging = true;
      stage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    stage.addEventListener("pointermove", (e) => {
      if (dragging) updateFromClientX(e.clientX);
    });
    const endDrag = () => { dragging = false; };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); setPos(pos - 5); }
      if (e.key === "ArrowRight") { e.preventDefault(); setPos(pos + 5); }
    });

    const selectCase = (slug) => {
      const item = CASES.find((c) => c.slug === slug) || CASES[0];
      tabBtns.forEach((btn) => {
        const active = btn.dataset.slug === item.slug;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      if (imgBefore) imgBefore.src = item.before_img;
      if (imgAfter) imgAfter.src = item.after_img;
      if (caseTitle) caseTitle.textContent = item.title;
      if (caseImageId) caseImageId.textContent = item.image_id;
      if (caseBefore) caseBefore.textContent = item.iou_before.toFixed(3);
      if (caseAfter) caseAfter.textContent = item.iou_after.toFixed(3);
      if (caseDelta) caseDelta.textContent = `+${item.delta_iou.toFixed(3)}`;
      if (barBefore) barBefore.style.width = `${(item.iou_before * 100).toFixed(1)}%`;
      if (barAfter) barAfter.style.width = `${(item.iou_after * 100).toFixed(1)}%`;
    };

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectCase(btn.dataset.slug);
        setPos(50);
      });
    });
  }

  // Lightbox for overview chart
  const lightbox = document.getElementById("lightbox");
  const lightboxClose = document.getElementById("lightboxClose");
  const overviewChart = document.getElementById("overviewChart");
  const zoomBtn = document.getElementById("zoomBtn");

  if (lightbox) {
    const openLightbox = () => { lightbox.hidden = false; };
    const closeLightbox = () => { lightbox.hidden = true; };
    if (overviewChart) overviewChart.addEventListener("click", openLightbox);
    if (zoomBtn) zoomBtn.addEventListener("click", openLightbox);
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }
})();

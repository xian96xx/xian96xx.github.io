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

  selectShot(0);
})();

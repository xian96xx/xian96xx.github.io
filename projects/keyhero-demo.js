(() => {
  const SHOTS = [
    {
      src: "../assets/keyhero-banner.jpg",
      badge: "封面主视觉",
      title: "趴在任务栏上的五人像素小队",
      desc: "战士、法师、牧师、弓手与叼木剑的狗子排成一列，在星空与樱瓣下陪你度过工位时光，忙时静默陪伴、闲时一键远征。",
    },
    {
      src: "../assets/keyhero-shot-1.jpg",
      badge: "潜伏 / 远征切换",
      title: "上面写日报，底下在干架",
      desc: "工作时开启「潜伏模式」不占桌面背景、安安静静陪你敲键盘；休息时一键切回「远征模式」，与怪群即时自动战斗。",
    },
    {
      src: "../assets/keyhero-shot-2.jpg",
      badge: "三阶段整活演出",
      title: "狮吼变「喵？」，五个全是戏精",
      desc: "五位活宝角色各自拥有三阶段反差演出：战士狮吼变喵叫让怪群满头问号，法师魔法翻车、牧师香炉打喷嚏，越打越不正经。",
    },
    {
      src: "../assets/keyhero-shot-3.jpg",
      badge: "桌面物理互动",
      title: "摸头哄完，顺手丢进怪堆",
      desc: "随时用鼠标摸头安抚小队冒出爱心，也可以把角色直接拎起来扔进怪堆，或连点打断 Boss 蓄力看它当场出丑。",
    },
    {
      src: "../assets/keyhero-shot-4.jpg",
      badge: "多地貌轻陪伴",
      title: "古林樱花雨，看海钓鱼收信陪你到下班",
      desc: "展开草原、古林、海边与雪山风景，搭配母鸡杂货车、钓鱼做饭、成长日记与明信片收集，挂一整天都有新花样。",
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

  const VIDEOS = {
    trailer: {
      src: "../assets/keyhero-trailer.mp4",
      poster: "../assets/keyhero-banner.jpg",
      heading: "官方宣传片（TapTap 上线版本）",
      sub: "展示“潜伏/远征双模式、敲键攒劲放招、五人活宝三阶段整活与多地貌陪伴”的完整宣传效果",
      res: "1080p · 60 fps",
      dur: "00:38 官方宣传片",
    },
    gameplay: {
      src: "../assets/keyhero-gameplay.mp4",
      poster: "../assets/keyhero-shot-1.jpg",
      heading: "实机画面演示",
      sub: "原汁原味的 Windows 任务栏桌面实机录屏，直观呈现小队战斗节奏与角色动态",
      res: "720p · 24 fps",
      dur: "00:15 实机画面",
    },
  };

  const videoEl = document.getElementById("khVideo");
  const videoSource = document.getElementById("khVideoSource");
  const videoHeading = document.getElementById("khVideoHeading");
  const videoSub = document.getElementById("khVideoSub");
  const badgeRes = document.getElementById("khBadgeRes");
  const badgeDur = document.getElementById("khBadgeDur");
  const videoTabs = Array.from(document.querySelectorAll("[data-video-key]"));

  function selectVideo(key) {
    const item = VIDEOS[key] || VIDEOS.trailer;
    videoTabs.forEach((btn) => {
      const on = btn.dataset.videoKey === key;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (videoHeading) videoHeading.textContent = item.heading;
    if (videoSub) videoSub.textContent = item.sub;
    if (badgeRes) badgeRes.textContent = item.res;
    if (badgeDur) badgeDur.textContent = item.dur;
    if (videoEl && videoSource) {
      videoEl.pause();
      videoEl.poster = item.poster;
      videoSource.src = item.src;
      videoEl.load();
    }
  }

  videoTabs.forEach((btn) => {
    btn.addEventListener("click", () => selectVideo(btn.dataset.videoKey));
  });

  selectShot(0);
})();

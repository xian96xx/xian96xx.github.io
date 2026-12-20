# xian96xx.github.io

可附在简历上的个人主页与 AI 产品作品集（托管于 GitHub Pages，访问地址 `https://xian96xx.github.io`）。

## 页面结构

- [`index.html`](index.html)：个人主页（AI 产品方向简介、个人名片卡、能力与方法论、作品集目录 3 个已上线代表作、联系区）。
- [`projects/aqe.html`](projects/aqe.html)：`01 · Annotation Quality Evaluation` 独立案例详情页（关键指标、交互式 Before/After 修框对比滑块、实测总图灯箱、AI 产品决策复盘）。
- [`projects/resonance.html`](projects/resonance.html) & [`projects/resonance-demo.js`](projects/resonance-demo.js)：`02 · 《共鸣域》（Resonance）` 独立案例页（1080p 实机演示视频、5 张 TapTap 实机画面画廊与灯箱、AI 产品策划与无头 Bot 回归复盘）。
- [`projects/keyhero.html`](projects/keyhero.html) & [`projects/keyhero-demo.js`](projects/keyhero-demo.js)：`03 · 《敲键勇者团》` 独立案例页（Windows 桌面伴生像素风放置游戏，内嵌 1080p 官方宣传片与 720p 实机画面双视频切换、TapTap 公开主视觉与 4 张实机截图画廊、灯箱与产品设计复盘；源码仓库保持私有）。
- [`styles.css`](styles.css) & [`app.js`](app.js)：零构建依赖静态资源，支持浅色/深色主题与键盘无障碍操作。
- [`assets/`](assets/)：公开数据集 DUT Anti-UAV 衍生对比图、AQE 核心实测总图，《共鸣域》TapTap 公开实机视频（MP4）与截图，以及《敲键勇者团》宣传片/实机视频（MP4）、图标、主视觉与实机截图。

## 常见维护

1. **公开邮箱**：在 [`app.js`](app.js) 顶部将 `PUBLIC_EMAIL = ""` 改为你的公开邮箱字符串，提交推送后首页联系区会自动显示可点击邮件链接与一键复制按钮。
2. **继续添加作品**：在 `projects/` 下新增对应详情页，并在 [`index.html`](index.html) 的 `#projects .directory-grid` 中添加新项目卡片后推送 `main` 即可。

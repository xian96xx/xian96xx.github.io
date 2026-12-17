# xian96xx.github.io

个人作品集静态主页（托管于 GitHub Pages，访问地址 `https://xian96xx.github.io`）。

## 当前结构

- `index.html` / `styles.css` / `app.js`：纯静态响应式单页（支持浅色/深色主题、Before/After 交互对比滑块、实测大图灯箱预览），**0 构建依赖**，push 到 `main` 即自动更新。
- `assets/`：作品 `01`（`annotation-quality-evaluation`）的公开示例对比图与核心实测图。
- `scripts/export_aqe_samples.py`：从 `v12` 公开数据集运行结果导出 Before/After 样本图的可复现脚本。

## 后续添加作品 02 / 03

1. 把新项目的截图/动图放进 `assets/`；
2. 在 `index.html` 的 `#projects` 目录网格中替换对应 `.dir-placeholder` 卡片（如需增加详细展区或交互，可仿照 `#featured` 添加模块）；
3. 提交并推送到 `main`。

# Moses Design Studio 品牌说明

更新日期：2026-12-15。

## 定位

个人学习用的网页交互与动效组件库。

## 署名

| 场景 | 写法 |
| --- | --- |
| 英文界面、metadata authors | Moses Design Studio · Pengcheng Lu |
| 中文界面 | Moses Design Studio · 路鹏程 |
| 不区分语言的位置 | Moses Design Studio · Pengcheng Lu（路鹏程） |

## 标志

- **图形**：路鹏程本人提供的像素标志（原图 `design/brand/moses-design-studio/logo-source.png`，来自 EXODUS 项目）：右侧上扬的弧形实体，向左上逐渐碎成像素点阵，中部挖出锁孔。由 `trace-logo.cjs` 在透明度阈值 200 下描摹成单色 evenodd 路径（`mark-trace.svg`），居中放进 512×512 的框。单色，不用渐变和发光。
- **图标**：favicon 和应用图标是深色底块（#0a0a0a）上放浅色标志（#f2f2f2）。
- **字标**：图形加「Moses Design Studio」，字体为 Geist Medium，已转成路径，不依赖字体加载。「Moses」用主色，「Design Studio」降低不透明度。
- **母版**：`design/brand/moses-design-studio/master.json`（图形路径）与 `wordmark.svg`、`wordmark-white.svg`。
- **生成**：`node scripts/build-brand-assets.mjs` 由母版生成 `public/` 下的 `msd-logo.svg`、`msd-mark.svg`、`logo.svg`、`logo-icon.svg`、`favicon.svg`、`favicon.ico`、`apple-touch-icon.png`、`icon-192.png`、`icon-512.png`、`msd-og.png`。
- **字体许可**：Geist 采用 SIL Open Font License 1.1。

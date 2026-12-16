# Moses Design Studio

个人学习用的网页交互与动效组件库。

本站仅供个人学习、交互实验与设计参考。各组件的设计来源、代码来源和原作者链接保留在对应详情页里；完整许可见 [LICENSE.md](LICENSE.md) 与 [COPYRIGHT.md](COPYRIGHT.md)。

维护：Moses Design Studio · Pengcheng Lu（路鹏程）

## 本地运行

需要 Node.js 22 及以上版本（推荐 Node.js 24）：

~~~sh
npm ci
npm run build
npm start
~~~

启动后访问 [http://127.0.0.1:3000/](http://127.0.0.1:3000/)。只改代码预览时可以用 `npm run dev`。

## 目录

- `src/app`：页面路由（首页、组件列表、组件详情、文档、隐私、来源说明）
- `src/data`：组件数据与分类
- `src/lib`：组件实现、i18n 文案（`src/lib/i18n`）和工具函数
- `scripts`：构建期生成脚本与测试；`npm start` 使用 `scripts/serve-local.mjs` 提供构建后的静态站点
- `design/brand/moses-design-studio`：品牌标志母版，`node scripts/build-brand-assets.mjs` 由它生成 favicon、图标和分享图

## 来源与版权

- 组件有的参考自公开设计后重新实现，有的来自开源组件库；网站早期基础代码包含改编自 [Canvas UI](https://github.com/DavidHDev/canvas-ui) 的部分，许可见 [LICENSE.md](LICENSE.md)。
- 代码开源不代表其中的参考设计、照片、专辑封面或品牌素材也带有使用授权，复用前请先核对详情页的说明。
- 联系：lopoch123456@gmail.com

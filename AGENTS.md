# AGENTS.md

环境配置、内容接入和发布流程见 [README](./README.md)。文章与项目字段见 [写作说明](./src/content/README.md)。

## 修改边界

- 在源码分支修改文件。不要手改发布分支（`gh-pages`、`vercel`）或生成目录（`dist/`、`.astro/`）。
- `src/content/blog` 只接入用于发布的文章子目录。禁止提交文章、插图或软链接。保留 `.gitignore` 中无尾斜杠的规则，避免漏掉软链接。
- 不要提交运维文档或临时文件。
- 首页、列表、文章路由、统计和 RSS 只读取 `isPublished: true` 的文章。项目按 `!draft` 筛选。修改字段时同步 [集合定义](./src/content.config.ts)、写作说明和相关模板。
- 保留 `unified` 的 Obsidian 图片转换和 `compressHTML: true` 的行内空白行为。改渲染管线时检查文章插图及全文 RSS 中的绝对链接。

## 页面与交互

- 复用 `Layout.astro` 的布局和插槽。通用样式只在 `src/styles/` 定义，页面 scoped CSS 只放局部样式。选中 Markdown 生成的元素要用 `:global()`。
- 单栏布局要重置显式 `grid-column`。宽度 ≤ 1320px 先隐藏右栏进入两栏，≤ 1040px 再隐藏左栏进入 700px 居中单栏；对应栏位的目录、分类和筛选需在隐藏断点提供正文内入口。桌面和移动控件共用状态，改类名时同步脚本选择器。
- 调整配色时同步 `--color-bg-rgb`、`--color-primary`、`--color-primary-rgb`、`--color-primary-contrast` 和 `color-scheme`，兼顾系统和手动暗色；半透明色用对应 `-rgb` 变量。全站统一 `JetBrains Mono` + `LXGW WenKai` 字体，卡片复用已有悬停样式。
- 导航、标题和控件用英文，正文、文章标题、标签值和无障碍文案用中文。普通图标用 Lucide，品牌优先用 Simple Icons，内联 SVG。
- 启用了 Astro ClientRouter。页面初始化放在 `astro:page-load`，检查目标元素并允许重复执行；文档级监听只注册一次，回调内重新查询 DOM；在 `astro:before-swap` 释放页面级观察器与 DOM 缓存，在 `astro:after-swap` 恢复主题、清理滚动锁。
- 单页资源预算约 60 KB（不含字体）。保留 Giscus 进入视口后加载、GoatCounter 在 `load` 后加载的行为。

## 交付检查

运行 `npm run format`、`npx prettier --check .` 和 `npm run build`，检查差异，避免带入无关改动。仓库没有独立的类型检查、lint 或测试脚本。

**改动 UI 必须逐张查看构建产物截图，确认后再交付。**

1. 运行 `npm run preview`，使用终端输出的本地地址预览构建产物。
2. 使用 Playwright 和 Chromium 截取受影响页面及首页、博客列表、文章页。临时脚本和截图放在仓库外。
3. 用 1440px 检查三栏布局，390px 检查手机布局，涉及断点时补查 1280px（两栏）和 900px（单栏）。逐张查看截图，发现问题后修改、重建并复查。

# [rito-492.github.io](https://rito-492.github.io/)

[博客](https://rito-492.github.io/blog/) · [Horizon](https://rito-492.github.io/Horizon/) · [项目](https://rito-492.github.io/projects/) · [关于](https://rito-492.github.io/about/)

本站使用 Astro 构建，文章和项目用 Markdown 编写。也可通过 [rito-492.top](https://rito-492.top/) 访问。

提供 [文章全文 RSS](https://rito-492.github.io/rss.xml) 订阅。

## 本地运行

使用 Node.js 22.23.4 或更高版本，在仓库根目录执行：

```bash
npm ci
npm run dev
```

打开 [localhost:4321](http://localhost:4321)。首次运行无需准备文章，缺少内容时列表为空。

## 配置站点

| 配置项                                     | 位置                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------- |
| 站点名称、作者、头像、社交链接、评论和统计 | [站点配置](./src/config.ts)                                                           |
| 部署域名和构建目标                         | [Astro 配置](./astro.config.mjs)                                                      |
| 导航、配色和字体                           | [导航菜单](./src/components/Header.astro) · [样式变量](./src/styles/variables.css)    |
| 文章和项目字段、正文排版与插图             | [写作说明](./src/content/README.md) · [项目模板](./src/content/projects/_template.md) |

## 接入可选内容

### 博客文章

将 Markdown 文章和插图放入 `src/content/blog/`，或在该路径创建指向外部文章目录的符号链接。只链接用于发布的子目录，构建器会递归读取其中的所有 Markdown 文件。

只有标记为 `isPublished: true` 的文章会出现在站点和 RSS 中。Git 会忽略文章目录及其符号链接，部署时需单独提供文章和插图。

## 构建与发布

部署前，在 [Astro 配置](./astro.config.mjs) 中将目标站点地址改为实际域名，确保文章链接、RSS 和站点地图指向正确的地址。

| 构建目标             | 命令                               |
| -------------------- | ---------------------------------- |
| GitHub Pages（默认） | `npm run build`                    |
| Vercel               | `BLOG_TARGET=vercel npm run build` |

两种构建都会写入 `dist/`。运行 `npm run preview` 检查最近一次构建，然后将 `dist/` 中的静态文件发布到对应平台。部署到多个目标时，每次构建后分别保存或发布产物。

## 预览与检查

运行 `npm run format`、`npx prettier --check .` 和 `npm run build`，再用 `npm run preview` 输出的本地地址检查构建结果。修改源码后需重新构建才能在预览中看到更新。

页面布局由 [布局样式](./src/styles/layouts.css) 控制。检查首页、博客列表和文章页时，可按下表切换视口宽度。

| 视口宽度                    | 布局                         | 建议检查宽度 |
| --------------------------- | ---------------------------- | ------------ |
| 大于 1320px                 | 左栏、正文、右栏             | 1440px       |
| 大于 1040px 且不超过 1320px | 左栏和正文                   | 1280px       |
| 不超过 1040px               | 居中单栏，正文最大宽度 700px | 900px、390px |

侧栏隐藏后，检查对应的目录、分类和筛选入口是否仍可用。修改[文章页](./src/pages/blog/%5Bid%5D.astro)时，可用[正文排版示例](./src/content/README.md#正文排版)检查明暗主题、代码复制和窄屏滚动。

## 许可

本仓库的自有代码采用 [MIT + NO CLAUDE License（MITNC-1.0）](./LICENSE)。除特别注明外，本站原创文字与设计采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-Hans)。第三方代码和资源遵循各自的许可。

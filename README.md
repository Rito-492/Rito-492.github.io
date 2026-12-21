# Rito-492.github.io

[Rito 的个人站点](https://rito-492.top/)，用 Astro 构建，包含个人博客、项目展示和 [Horizon 每日简报](https://rito-492.top/horizon/)。博客和简报独立订阅，分别提供 [文章全文 RSS](https://rito-492.top/rss.xml) 和 [最近 30 期简报 RSS](https://rito-492.top/horizon/rss.xml)。

## 本地运行

需要 Node.js >= 22.23.4，推荐 24。克隆仓库后在根目录运行以下命令。

```bash
npm ci
npm run dev
```

打开 [localhost:4321](http://localhost:4321)。本地可以直接预览站点，缺少文章或简报时，对应列表为空，控制台可能提示集合为空。

## 常用入口

| 想做什么                           | 从哪里开始                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------------- |
| 修改个人信息、社交链接、评论或统计 | [站点配置](./src/config.ts)                                                                 |
| 调整导航、配色或字体               | [导航菜单](./src/components/Header.astro) · [样式变量](./src/styles/variables.css)          |
| 添加项目或撰写文章                 | [内容与插图说明](./src/content/README.md) · [项目模板](./src/content/projects/_template.md) |
| 查看历史简报                       | [Horizon 归档](https://rito-492.top/horizon/archive/)                                       |

## 接入可选内容

### 博客文章

文章在私有 Obsidian 仓库 `garden` 中维护。有仓库权限时，可在本地通过软链接预览。首次在站点根目录执行以下命令。

```bash
git clone --sparse git@github.com:Rito-492/garden.git ~/workspace/40_garden
git -C ~/workspace/40_garden sparse-checkout set 20_blog
ln -s ~/workspace/40_garden/20_blog src/content/blog
```

之后用 `git -C ~/workspace/40_garden pull --ff-only` 同步文章。文章和插图提交到 `garden`，项目作品随本站源码提交。

### Horizon 简报

首次检出公开归档。后续更新时，将前两行替换为 `git -C _horizon pull --ff-only`。

```bash
git clone --depth 1 --branch digest-history --sparse https://github.com/Rito-492/Horizon.git _horizon
git -C _horizon sparse-checkout set digests
mkdir -p src/content/horizon
cp -R _horizon/digests/. src/content/horizon/
```

复制后重启开发服务器或重新构建。CI 构建需要完整、有效的简报归档。

## 构建与发布

两种构建都会写入 `dist/`，可用 `npm run preview` 预览最近一次构建。

| 站点                                        | 构建命令                           | 发布分支   |
| ------------------------------------------- | ---------------------------------- | ---------- |
| [GitHub Pages](https://rito-492.github.io/) | `npm run build`                    | `gh-pages` |
| [Vercel](https://rito-492.top/)             | `BLOG_TARGET=vercel npm run build` | `vercel`   |

VPS 每 10 分钟检查本站 `main` 和 `garden` 的 `20_blog/`。Horizon 早晚报归档后单独同步。有变化时，VPS 依次构建两份站点，用最新快照覆盖对应的发布分支。

## 许可

本仓库的自有代码采用 [MIT + NO CLAUDE License（MITNC-1.0）](./LICENSE)。除特别注明外，本站原创文字与设计采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-Hans)。第三方代码和资源遵循各自的许可。

# 内容集合说明

## 目录结构

```
src/content/
├── blog/       # 本地目录或指向发布子目录的软链接（不提交）
│   ├── assets/ # 文章插图（按文章子目录组织）
│   └── *.md    # 文章，可按子目录组织
└── projects/   # 项目作品（真实目录，随网站代码维护）
    ├── _template.md
    └── 你的项目.md
```

本地预览见 [接入可选内容](../../README.md#接入可选内容)，上线流程见 [构建与发布](../../README.md#构建与发布)。

---

## 博客文章 (`blog/`)

### Frontmatter 字段

| 字段          | 必填 | 类型             | 说明                                             |
| ------------- | ---- | ---------------- | ------------------------------------------------ |
| `title`       | ✅   | string           | 文章标题                                         |
| `description` | ✅   | string           | 简短描述（列表页卡片、文章页 SEO 与 RSS）        |
| `abstract`    | ❌   | string           | 文章摘要（标题下方）                             |
| `pubDate`     | ✅   | string \| number | 发布时间：`"2026_04_27_12_00"` 或 `202604271200` |
| `modDate`     | ❌   | string \| number | 最后编辑时间（同上格式）                         |
| `isPublished` | ❌   | boolean          | **true 才发布**（false/缺省 = 草稿，不构建页面） |
| `series`      | ❌   | string           | 系列名称                                         |
| `tags`        | ✅   | array            | 字符串数组，可为空数组 `[]`                      |

字段以[集合定义](../content.config.ts)为准。`abstract`、`series` 和 `modDate` 留空时按未填写处理。草稿也会参与字段校验，只有 `isPublished: true` 的文章会生成页面并进入首页、列表、统计和全文 RSS。

### 示例

```markdown
---
title: '我的文章'
description: '文章描述'
abstract: '文章摘要'
pubDate: '2026_04_27_12_00'
modDate: '2026_04_28_09_30'
isPublished: true
series: '学习笔记'
tags: ['React', '前端']
---

## 正文开始
```

### 正文排版

文章标题取自 `title`。正文从二级标题开始，目录收录二级和三级标题。下面的示例可直接粘贴到文章正文中。

````markdown
## 本地预览

先运行 `npm run build`，再启动预览服务。

```bash
npm run preview
```

> 预览服务读取最近一次构建的结果。
>
> 修改文章后，请重新构建。

### 检查布局

| 页面 | 检查项 | 视口宽度 |
| :--- | :----: | -------: |
| 首页 | 三栏 | 1440px |
| 文章 | 单栏 | 390px |
````

- **代码**用单个反引号标记行内代码。多行代码用围栏包裹，在开头注明语言以启用对应的语法高亮。文章页顶栏显示语言和 `Copy` 按钮，长行可在代码块内横向滚动。
- **引用**用 `>` 开头，多段引用之间保留一行单独的 `>`。页面自动添加装饰引号和左侧竖线。
- **表格**用 `:---`、`:---:`、`---:` 指定左对齐、居中、右对齐。表头的 `#` 由样式生成。宽表可在表格内横向滚动。
- **分隔线**在两个段落之间单独写一行 `---`，上下各留一行空白，文章页会显示居中短虚线。

复制按钮和装饰样式仅在文章页生效。全文 RSS 的显示效果取决于阅读器。

### 图片

图片放在文章库的 `20_blog/assets/` 内（站点侧对应 `blog/assets/`），推荐按文章建子目录，例如 `20_blog/assets/<文章名>/图一.jpg`。

以文章位于 `20_blog/` 根目录为例，构建时支持以下写法。文章位于子目录时，标准 Markdown 图片路径需相对于文章文件填写。

- `![[图一.jpg]]` —— Obsidian 默认嵌入（按文件名查找，忽略大小写）
- `![说明](20_blog/assets/<文章名>/图一.jpg)` —— Obsidian vault 绝对路径写法
- `![说明](assets/<文章名>/图一.jpg)` —— 标准 markdown 相对路径

使用文件名嵌入时请避免重名。`![[图一.jpg|图片说明]]` 可设置替代文本，纯数字宽度参数会被忽略。

---

## 项目作品 (`projects/`)

### Frontmatter 字段

| 字段          | 必填 | 类型    | 说明                |
| ------------- | ---- | ------- | ------------------- |
| `title`       | ✅   | string  | 项目名称            |
| `description` | ✅   | string  | 简短描述            |
| `tech`        | ✅   | array   | 技术栈数组          |
| `link`        | ❌   | URL     | 在线演示链接        |
| `github`      | ❌   | URL     | GitHub 仓库         |
| `draft`       | ❌   | boolean | 草稿（true 不显示） |

> ⚠️ 注意：项目集合用 `draft`（true = 隐藏），博客集合用 `isPublished`（true = 发布），语义相反，勿混用。

### 示例

```markdown
---
title: 'ProbMotion'
description: '基于 KAN 的概率人体运动预测模型'
tech: ['Python', 'PyTorch', 'Deep Learning']
github: 'https://github.com/Rito-492/ProbMotion'
draft: false
---

## 项目介绍

详细内容...
```

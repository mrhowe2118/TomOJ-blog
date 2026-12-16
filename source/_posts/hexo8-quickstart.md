---
title: Hexo 8 入门：从零到一篇上线文章
date: 2026-12-10 23:00:00
categories: [技术]
tags: [Hexo, Stellar, GitHub-Pages, 建站]
permalink: posts/hexo8-quickstart/
---

如果你只有一个 GitHub 账号、一台装了 Node 的电脑，想在一个晚上把博客跑起来，这篇按顺序做就行。每一步都写了**验收动作**——看到什么算过，错了大概率是什么原因。

<!-- more -->

## 0. 开始前确认三样东西

| 需要 | 检查命令 | 期望 |
| --- | --- | --- |
| Node.js | `node -v` | Hexo 8 需 **≥ 20.19**；配 Stellar 2 主题必须 **≥ 22**（推荐直接装 22 LTS） |
| npm | `npm -v` | 有版本号即可 |
| Git | `git --version` | 有版本号即可 |

外加一个 GitHub 账号。没有 Node 的话去 <https://nodejs.org/> 装 LTS 版，装完**重开一个终端**再验。

## 1. 初始化：一条命令生成整个骨架

```bash
npx hexo-cli init my-blog
cd my-blog
npm install
```

`npx` 会自动下载 Hexo 的命令行工具，`init` 会创建目录并装好基础依赖。看到 `INFO  Start processing` 之类输出就是在装了，装完终端回到提示符。

注意：`hexo-cli init` 生成的 `package.json` 里是 `"hexo": "^7.0.0"`。如果你打算用后面的 Stellar 2 主题，装完先补一刀：`npm install hexo@^8 --save`。

{% note 验收 node -v 不过就别往下走 这一步最常见的卡点是 Node 没装好或没重开终端。`npx: command not found` 基本都是这个原因，不是网络问题。 color:orange %}

### 生成出来的东西是什么

```text
my-blog/
├── _config.yml          站点配置（标题、网址、主题，最主要改这个）
├── package.json         依赖清单
├── scaffolds/           新建文件的模板
│   ├── post.md            文章模板
│   ├── page.md            独立页面模板
│   └── draft.md           草稿模板
├── source/              你写的东西都放这
│   └── _posts/           文章
├── themes/              主题
│   └── landscape/        默认主题
└── .github/             自动依赖更新配置（可以先不管）
```

记住一条：**`source/` 里的内容才会变成网页**，`themes/` 是皮肤，`_config.yml` 是总开关。

## 2. 起本地服务，先看到页面

```bash
npx hexo server
```

终端会打印 `Hexo is running at http://localhost:4000/`。浏览器打开它，你会看到默认主题的文章列表，里面有一篇 `Hello World`。

**验收**：首页能打开，点进文章能看到正文。完不成这一步，后面都不用做。

停止服务按 `Ctrl + C`。改了内容刷新浏览器即可，不用重启。

## 3. 写第一篇：一条命令 + 一份 front-matter

```bash
npx hexo new post my-first-post
```

生成 `source/_posts/my-first-post.md`，打开它：

```yaml
---
title: my-first-post
date: 2026-12-10 22:00:00
tags:
---
```

两条横线之间的部分叫 **front-matter**，是这篇文章的元数据。改成这样：

```yaml
---
title: 我的第一篇文章
date: 2026-12-10 22:00:00
categories: [随笔]
tags: [开始]
---

这是正文。**加粗**、`行内代码`、[链接](https://hexo.io/zh-cn/) 都是标准 Markdown。

<!-- more -->

## 一个小标题

`<!-- more -->` 上面的内容会作为首页卡片摘要，下面的只在文章页显示。
```

保存，刷新 <http://localhost:4000/>。

**验收**：首页出现「我的第一篇文章」这张卡片，点进去能看到完整正文。

{% note 文件名会影响网址 文件叫 `my-first-post.md`，网址就是 `/2026/12/10/my-first-post/`。用中文当文件名，网址会变成一长串 `%E6%88%91…` 编码，能打开但很难看。所以文件名用英文或拼音，中文标题写在 title 里。 color:blue %}

## 4. 改站点信息

打开 `_config.yml`，前十几行是站点的基本信息：

```yaml
title: 我的博客
subtitle: 记录学习
description: 一个用来写笔记的地方
keywords:
author: 你的名字
language: zh-CN
timezone: Asia/Shanghai
```

`language: zh-CN` 很重要——它决定右上角日期、分页这些内置文案用中文。

再往下找到 `url`：

```yaml
url: https://example.com
```

本地随便填，第 8 步再改真地址。

**验收**：刷新首页，浏览器标签页标题变了，侧栏作者名变了。

## 5. 分类、标签、归档

Hexo 默认装了四个生成器，你**不需要建任何页面文件**，它们会自动生成：

| 页面 | 地址 | 来源 |
| --- | --- | --- |
| 分类 | `/categories/` | front-matter 里的 `categories` |
| 标签 | `/tags/` | front-matter 里的 `tags` |
| 归档 | `/archives/` | 按年月自动聚合 |
| 首页分页 | `/page/2/` | 文章多了自动分页 |

想让它们出现在导航里，就改主题的菜单配置。以默认的 landscape 为例，`themes/landscape/_config.yml` 里有一段 `menu:`，把需要的项取消注释即可。

**验收**：写两篇不同 `categories` 的文章，访问 `/categories/` 能看到两个分类名。

## 6. 图片和代码

图片放 `source/images/`，正文这样引用：

```markdown
![图示](/images/dp-state.png)
```

以 `/images/` 开头即可，不要写 `http://localhost:4000/images/...`。

代码块用三个反引号，**语言标记一定要写**，否则没有高亮：

````markdown
```cpp
int main() {
    return 0;
}
```
````

表格、引用、列表都是标准 Markdown，不用记额外语法：

```markdown
| 状态 | 含义 |
| --- | --- |
| f[i] | 前 i 个的最优值 |
```

## 7. 换一个主题

默认主题够用，但一般都会换。换主题只有两步：装包、改一行。

```bash
npm install hexo-theme-<主题名> --save
```

```yaml
# _config.yml
theme: <主题名>
```

换完执行 `npx hexo clean && npx hexo server`——**改主题必须 clean**，否则旧的 CSS 会残留。

主题的配置分两种：老式主题让你直接改 `themes/<主题>/_config.yml`（升级会被覆盖），新式主题在站点根目录放一个 `_config.<主题名>.yml` 做覆盖。装完先看主题自己的 README。

{% note 换&nbsp;Stellar&nbsp;2&nbsp;前先确认&nbsp;Node 第 0 步说的是 Hexo 8 的底线（Node ≥ 20.19），但 Stellar 2 主题的 `engines` 要求 `node >= 22`——Node 20 装它直接报 `EBADENGINE`。先 `node -v` 看一眼，不到 22 就先升级，再去装主题。 color:orange %}

## 8. 发布到 GitHub Pages

这是唯一需要动 GitHub 设置的一步，分三个动作。

### 8.1 建仓库

两种选法，只影响网址：

| 类型 | 仓库名 | 最终网址 |
| --- | --- | --- |
| 用户站点 | `<用户名>.github.io` | `https://<用户名>.github.io` |
| 项目站点 | 任意，如 `my-blog` | `https://<用户名>.github.io/my-blog/` |

新手建议选**用户站点**，配置里少一个 `root` 的坑。

### 8.2 改配置里的网址

```yaml
# 用户站点
url: https://<用户名>.github.io
root: /

# 项目站点
url: https://<用户名>.github.io/my-blog
root: /my-blog/
```

`root` 写错的表现：线上页面样式全丢、图片 404。项目站点这两行必须配对。

### 8.3 推代码 + 开 Actions

```bash
git init -b main
git add -A
git commit -m "init blog"
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

先在仓库里放一个忽略文件，别把构建产物传上去：

```text
# .gitignore
node_modules/
public/
db.json
```

然后在 `.github/workflows/pages.yml` 加一个工作流：

```yaml
name: Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: false
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./public
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

再回 GitHub 仓库：**Settings → Pages → Source 选 GitHub Actions**（不是 Deploy from a branch）。

推送后去 Actions 标签页看，两个 job 都绿了，访问你的网址即可。

{% note 第一次一定会遇到的失败 build 绿、deploy 红，原因 99% 是 Pages 的 Source 没设成 GitHub Actions。这一步不会被工作流自动完成，必须手动点一次。 color:red %}

## 9. 常见报错对照

| 报错 / 现象 | 原因 | 处理 |
| --- | --- | --- |
| `npx: command not found` | Node 没装或终端没重开 | 装 Node 后重开终端 |
| 页面样式全丢、图片 404 | `url` / `root` 配错 | 见 8.2 |
| `npm ci` 失败 | 没提交 `package-lock.json` | 本地 `npm install` 后提交 |
| 文章不显示 | 文件名以 `_` 开头或放进了 `_drafts` | 检查是否在 `source/_posts/` |

一个通用习惯：**改完配置先 `npx hexo clean`，再 `npx hexo server`**。百分之八十的"改了没生效"都是缓存，换主题后样式错乱也属这一条。

`EBADENGINE`、公式显示成 `$...$`、Wiki 404、评论框报错这类换主题之后才会遇到的坑，统一列在[《Hexo 8 + Stellar 2 + GitHub Pages 建站实录》](/posts/hexo-stellar-build/)的排查清单里。

## 10. 接下来去哪

到这一步你已经有了一个能写、能发、能自动部署的博客。剩下的是往里填内容，以及处理更细的需求：

- **想用知识库结构组织内容**（分类索引、题解挂到知识点下）：需要 Wiki 类主题，见 [Hexo 8 + Stellar 2 + GitHub Pages 建站实录](/posts/hexo-stellar-build/)
- **要在文章里写数学公式**：Hexo 默认不渲染 `$...$`，需要换 Markdown 渲染器，同上那篇第五节
- **要评论**：Giscus 最省事，免费且不需要后端
- **想看看按知识体系组织的内容长什么样**：本站的[算法知识库](/wiki/oi-algorithms/)按算法域分页，每个知识点都挂回对应题解

{% note 一句话建议 先写十篇再优化站点。博客卡住人的从来不是主题不好看，是打开编辑器之后不知道写什么。 color:green %}

> 版本核实：2026-12-10 · Hexo 8.1.2 / Stellar 2.0.0 / Node 22

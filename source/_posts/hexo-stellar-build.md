---
title: Hexo 8 + Stellar 2 + GitHub Pages 建站实录：v1 教程全部失效之后
date: 2026-12-10 22:40:00
categories: [技术]
tags: [Hexo, Stellar, GitHub Pages, 博客搭建]
permalink: posts/hexo-stellar-build/
---

搭「Tom 信奥」这个站时，我把能搜到的中文教程基本都试了一遍，结论是：**九成以上是 Stellar v1 时代的写法，照抄会直接构建失败**。这篇按实际执行顺序记录一遍，包括六个真实报错和它们的根因，供后面的人少走弯路。

<!-- more -->

## 一、先看版本，这一条能省掉一半麻烦

| 组件 | 本文版本 | 硬性约束 |
| --- | --- | --- |
| Node.js | 22.23.4 | **≥ 22**，Stellar 2.0.0 的 `engines` 只写了 `node: ">=22"` |
| Hexo | 8.1.2 | v2 按 Hexo 8 的接口开发 |
| hexo-theme-stellar | 2.0.0 | npm 上 `latest` 就是这个版本 |
| hexo-renderer-markdown-it | 7.1.1 | 服务端渲染公式必需，见第五节 |
| katex | 0.16.47 | 必须与样式表版本一致 |

Node 用 20 的话，装主题时会直接报 `EBADENGINE`。先把 Node 升到 22 再动别的。

## 二、初始化：`hexo-cli init` 装的是 Hexo 7

这一点很少有人提。跑完官方那两条：

```bash
npx hexo-cli init my-blog
cd my-blog
npm install
```

生成的 `package.json` 里写的是 `"hexo": "^7.0.0"`，跟 Stellar 2 要求的 Hexo 8 差一个大版本。要手动补一刀：

```bash
npm install hexo@^8 hexo-theme-stellar --save
```

顺手确认渲染器齐全。Hexo 建站脚手架自带的这几个已经够用：

```text
hexo-renderer-ejs  hexo-renderer-stylus  hexo-renderer-marked  hexo-server
```

{% note 两件事一起做 装主题时不要用 git clone 到 themes/ 目录。npm 安装的好处是升级就是 `npm update`，坏处是主题配置会随包更新被覆盖——所以才有下一节的"单源配置"。 color:blue %}

## 三、项目站点还是用户站点，只影响两个字段

| 类型 | 仓库名 | `url` | `root` |
| --- | --- | --- | --- |
| 用户站点 | `<用户名>.github.io` | `https://<用户名>.github.io` | `/` |
| 项目站点 | 任意，例如 `TomOJ-blog` | `https://<用户名>.github.io/<仓库名>` | `/<仓库名>/` |

```yaml
# _config.yml
url: https://mrhowe2118.github.io/TomOJ-blog
root: /TomOJ-blog/
theme: stellar
language: zh-CN
```

`root` 写错的表现是：本地预览 CSS 全丢、线上图片 404。项目站点**必须**带仓库名，这是第一个高频事故点。

## 四、Stellar v2 是"单源配置"，只写要覆盖的字段

v1 的玩法是改 `themes/stellar/_config.yml`。v2 改了：主题默认值在包里，站点级覆盖写在根目录的 `_config.stellar.yml`，**没写的字段自动继承，写了就固定住**。

```yaml
# _config.stellar.yml —— 只写你真正要改的
leftbar:
  brand:
    name: Tom 信奥
    tagline: 长沙 · 算法与教学
  menu:
    - id: home
      title: 首页
      icon: default:monitor
      url: /
    - id: post
      title: 技术文章
      icon: default:documents
      url: /archives/
    - id: wiki
      title: 知识库
      icon: default:notebook
      url: /wiki/
    - id: about
      title: 关于我
      icon: default:profile
      url: /about/
```

三条规则，违反了都会出问题：

1. **对象深合并，数组合并会整体替换**。写了 `leftbar.menu` 就是定义完整菜单，没列出的项消失。
2. **菜单 `id` 要和各页面的 `active_menu` 对得上**，否则高亮不上。
3. 改完先跑自检，别急着构建。

```bash
npx hexo stellar doctor
```

这个命令是 v2 里最有用的东西，它会校验字段名、类型和取值。我第一次跑就拿到 7 条警告，全是同一类问题：

```text
WARN  profiles.home.active_menu 的值不在 id present in topbar.menu or leftbar.menu 中
```

原因是 `profiles` 的默认 `active_menu` 指向菜单 id `post`，而我当时的菜单 id 叫 `blog`。把 id 改成 `post`，再把各页面类型显式指一遍就好：

```yaml
profiles:
  home:       { active_menu: home }
  blog_index: { active_menu: post }
  post:       { active_menu: post }
  page:       { active_menu: about }
  error:      { active_menu: null }
```

## 五、公式：这是 v2 最容易掉进去的坑

先说结论：**`provider: katex` 在 v2 里是"服务端模式"，主题只给你一份 CSS，不带任何转换器**。我第一次配好之后，页面上原样显示 `$O(n^2)$`。

翻主题源码才看明白，两条路都不通：

| provider | 主题做了什么 | 为什么没用 |
| --- | --- | --- |
| `katex` | 只注入 `katex.min.css`，注册项标为 `activation: { type: "server" }` | 没有 JS 去转换 `$...$` |
| `mathjax` | 自带客户端扩展，但激活条件是 `.has-jax` 或 `<script type="math/tex">` | 纯文本 `$...$` 两者都不产生，扩展根本不加载 |

也就是说，**必须由构建期的 Markdown 渲染器先把公式转成标记**，主题只负责样式或后续处理。官方文档那句"公式要经过两步"就是这个意思，我第一次读时理解成了客户端渲染。

解法是换渲染器：

```bash
npm install hexo-renderer-markdown-it @renbaoshuo/markdown-it-katex katex --save
npm uninstall hexo-renderer-marked
```

```yaml
# _config.yml
markdown:
  render:
    html: true        # 必须开：Stellar 的 {% note %} 等标签输出的是原始 HTML
    breaks: false
    linkify: true
  plugins:
    - '@renbaoshuo/markdown-it-katex'
```

四个要点：

- **必须卸掉 `hexo-renderer-marked`**，两个渲染器会抢同一个扩展名
- `html: true` 不能省，否则标签渲染出的 HTML 会被转义成文本
- 主题里 `provider` 保持 `katex`，CSS 版本要与 `package.json` 的 `katex` **完全一致**（我这里是 0.16.47），否则括号尺寸和间距会微妙地不对
- 公式从此在构建期变成 `<span class="katex">`，页面不加载任何数学 JS，只多一份 23 KB 的 CSS

验证不该靠肉眼，数一下就行：

```bash
grep -o 'class="katex"' public/posts/<文章>/index.html | wc -l
grep -o 'katex-error' public/posts/<文章>/index.html | wc -l   # 必须为 0
```

## 六、Wiki：`tree` 的键就是文件名

v2 的 Wiki 是这套主题的招牌功能，配置长这样：

```yaml
# source/_data/wiki/oi-algorithms.yml
name: 信奥算法索引
route:
  path: /wiki/oi-algorithms/
navigation:
  tree:
    基础算法:
      - basic
    动态规划:
      - dp
```

页面放 `source/wiki/oi-algorithms/`，`basic.md` 对应键 `basic`。**键名和文件名不一致就是 404**，这是 Wiki 最常见的错误。

上架列表有个反直觉的点。官方文档站现在写的是分组形式：

```yaml
# 文档站的写法，在 2.0.0 上会崩
shelf:
  项目文档: [handbook]
```

照抄会得到这个报错，而且看不出所以然：

```text
TypeError: wiki.shelf.includes is not a function
```

因为 2.0.0 里 `source/_data/wiki.yml` 期望的是**纯数组**：

```yaml
- oi-algorithms
```

文档站跑的是更新的主题版本，语法比 npm 上的发行版新。这类"文档比发行版新"的坑，判断方法只有一个：报错时去 `node_modules` 里翻对应那段源码，别在网上找答案。

{% note 一条实用的排错原则 主题报的错，去 node_modules 里搜关键字，通常三十秒定位到判断逻辑。搜 `shelf.includes` 就能看到 `scripts/events/lib/doc_tree.js:65`，一眼明白它要的是数组。 color:orange %}

## 七、评论：`R_` 和 `DIC_` 别搞混

Giscus 是目前最省事的方案——免费、无后端、数据存在仓库的 Discussions 里。三步前置：

1. 仓库 Settings → Features 勾选 **Discussions**，并点 **Set up discussions** 建默认分类
2. 安装 <https://github.com/apps/giscus> 并授权该仓库
3. 到 <https://giscus.app/zh-CN> 填仓库名，复制生成的脚本

配置只取其中几项：

```yaml
comments:
  provider: giscus
  giscus:
    data-repo: owner/repo
    data-repo-id: R_kgDOxxxxxx        # 仓库 ID
    data-category: General
    data-category-id: DIC_kwDOxxxxxx4xxx   # 分类 ID
    data-mapping: pathname
```

两个 ID 长得很像但完全不同：`R_` 开头是仓库，`DIC_` 开头是分类。`data-category` 与 `data-category-id` **必须成对修改**，只换 ID 不改名字会报 `Discussion category is not valid`。

## 八、部署：build 成功但 deploy 失败，只差一个开关

工作流按 Hexo 官方那套写就行，关键四点：Node 22、`npm ci`、上传 `./public`、`pages` + `id-token` 权限。

```yaml
name: Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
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

第一次跑，build 六个步骤全绿，deploy 一步失败。原因是**仓库还没启用 Pages**。去 Settings → Pages，把 Source 设成 **GitHub Actions**（不是 Deploy from a branch），重跑即可。

## 九、项目站点专属问题：正文里的链接不会被自动加前缀

这是最隐蔽的一个。主题生成的导航、CSS、JS 都经过 `url_for`，会自动带 `/TomOJ-blog/`；但你在 Markdown 正文里手写的 `[知识点](/wiki/dp/)` **不会**，线上会指向域名根目录，也就是 404。

两种解法。省事的是一直写完整路径（换域名就全废），干净的是加一个过滤器：

```js
// scripts/root-links.js
'use strict';

hexo.extend.filter.register('after_post_render', function (data) {
  const root = hexo.config.root || '/';
  if (root === '/') return data;            // 用户站点不用处理

  const prefix = root.endsWith('/') ? root : root + '/';
  // 只处理单个 / 开头的 href/src，跳过 //example.com 这类协议相对地址
  const pattern = /(\s(?:href|src)=")(\/(?!\/))/g;
  const rewrite = html => html.replace(pattern, (m, head, slash) => head + prefix);

  if (typeof data.content === 'string') data.content = rewrite(data.content);
  if (typeof data.excerpt === 'string') data.excerpt = rewrite(data.excerpt);
  return data;
});
```

放好之后重新构建，正文里的 `/wiki/...` 会自动变成 `/TomOJ-blog/wiki/...`，Markdown 保持干净。

## 十、v1 → v2 字段对照

搜到的老教程最容易误导的就是这张表：

| 想做的事 | v1 写法 | v2 写法 |
| --- | --- | --- |
| 导航菜单 | `menu:` | `leftbar.menu:` / `topbar.menu:` |
| 技术排版 | front-matter `type: tech` | `article.style: tech` |
| 文章列表页 | 建 `source/blog/index.md` | 首页就是列表，全量索引用 `/archives/` |
| Wiki 目录 | `tree:` | `navigation.tree:` |
| Wiki 上架 | `_data/wiki.yml` 写 `wiki: [id]` | 同文件写成 id 数组 |
| 本地搜索 | 装 `hexo-generator-searchdb` | 内置，`search.provider: local` |

最后一行要特别说明：v2 自己会在构建时写出 `public/search.json`，装第三方搜索插件纯属多余。

## 十一、排查清单

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `EBADENGINE` | Node < 22 | 升级 Node |
| 公式显示 `$...$` | 渲染器不支持数学 / `html` 没开 | 见第五节 |
| `wiki.shelf.includes is not a function` | 上架文件写成对象 | 改成数组 |
| 侧栏高亮错乱 + doctor 警告 | 菜单 id 与 `active_menu` 不匹配 | 对齐 id |
| 本地正常、线上 404 | `root` 没带仓库名 / 正文链接没前缀 | 见第三、九节 |
| build 绿 deploy 红 | Pages Source 不是 GitHub Actions | 改设置后重跑 |
| 评论框报错 | 分类名与分类 ID 不匹配 | 成对修改 |

## 十二、最后

整套东西的价值不在"能跑"，在于**它经得起改**：配置集中在一个覆盖文件里，升级主题不会丢；公式在构建期完成，不依赖读者网络；部署是一条 push。剩下要做的只是往里填内容。

完整配置和目录结构在仓库里：<https://github.com/mrhowe2118/TomOJ-blog>

{% note 环境是会更新的 本文所有结论对应 Hexo 8.1.2 + Stellar 2.0.0。主题升级后，先去 `node_modules/hexo-theme-stellar/_config.yml` 比对字段，再跑 `npx hexo stellar doctor`，比对着本文改要快。 color:blue %}

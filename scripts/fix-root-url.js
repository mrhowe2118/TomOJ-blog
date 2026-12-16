/* global hexo */

/**
 * 修正 Stellar 2.0.0 在项目站点下的“双 root 前缀”链接
 * ---------------------------------------------------------------------------
 * 主题的面包屑「主页」链接用的是 pretty_url(config.root)：
 *   pretty_url(path) → url_for(path) → config.root + path
 * 当 root 不是 '/' 时（GitHub Pages 项目站点），config.root 被拼了两次：
 *   /TomOJ-blog/  →  /TomOJ-blog/TomOJ-blog/
 * 本站 14 个页面（4 篇文章 + 9 个 wiki 页 + about）的面包屑都会受影响。
 *
 * 主题模板在 node_modules 里，升级会覆盖，不能直接改；这里在 HTML 渲染后
 * 把「连续两次 root」折叠回一次。用户站点（root 为 '/'）时不做任何事。
 */
'use strict';

hexo.extend.filter.register('after_render:html', function (str) {
  const root = hexo.config.root || '/';
  if (root === '/' || typeof str !== 'string' || !str) return str;

  const prefix = root.endsWith('/') ? root : root + '/';
  const doubled = prefix.slice(0, -1) + prefix;   // /TomOJ-blog/TomOJ-blog/

  return str.split(doubled).join(prefix);
});

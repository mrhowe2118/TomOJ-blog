/* global hexo */

/**
 * 项目站点的根路径修正
 * ---------------------------------------------------------------------------
 * 站点部署在 https://<user>.github.io/<repo>/ 时，root 为 /<repo>/。
 * 主题生成的导航、静态资源已经过 url_for 处理，但 Markdown 正文里手写的
 * 根相对链接（如 [x](/wiki/a/)）不会自动加前缀，线上会 404。
 * 本过滤器在渲染后把这些链接补上 root 前缀，保持 Markdown 里的写法干净。
 *
 * 用户站点（root 为 /）时该过滤器不做任何事。
 */
'use strict';

hexo.extend.filter.register('after_post_render', function (data) {
  const root = hexo.config.root || '/';
  if (root === '/') return data;

  const prefix = root.endsWith('/') ? root : root + '/';
  // 只处理以单个 / 开头的 href/src，跳过 //example.com 这类协议相对地址
  const pattern = /(\s(?:href|src)=")(\/(?!\/))/g;

  const rewrite = html => html.replace(pattern, (m, head, slash) => head + prefix);

  if (typeof data.content === 'string') data.content = rewrite(data.content);
  if (typeof data.excerpt === 'string') data.excerpt = rewrite(data.excerpt);
  return data;
});

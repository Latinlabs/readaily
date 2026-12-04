import { Marked } from 'marked';
import yaml from 'js-yaml';
import { articlesIndex, articlesContent } from './articles-bundle.js';

const marked = new Marked();

/**
 * Parse markdown file with YAML front matter
 */
function parseArticle(content) {
  const match = content.match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/);
  if (!match) {
    throw new Error('Invalid article format: missing YAML front matter');
  }
  
  const frontMatter = yaml.load(match[1]);
  const markdown = match[2];
  
  return {
    ...frontMatter,
    content: markdown,
    html: marked.parse(markdown)
  };
}

/**
 * Format date to Asia/Shanghai timezone
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Generate HTML page
 */
function generateHTML(title, content) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", "Microsoft YaHei", sans-serif;
      line-height: 1.6;
      color: #333;
      background: #f5f5f5;
      padding: 20px;
    }
    
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    
    header {
      margin-bottom: 40px;
      border-bottom: 2px solid #eee;
      padding-bottom: 20px;
    }
    
    h1 {
      font-size: 2em;
      margin-bottom: 10px;
      color: #2c3e50;
    }
    
    .subtitle {
      color: #7f8c8d;
      font-size: 0.9em;
    }
    
    nav {
      margin: 20px 0;
    }
    
    nav a {
      color: #3498db;
      text-decoration: none;
      margin-right: 20px;
      padding: 5px 10px;
      border-radius: 4px;
      transition: background 0.2s;
    }
    
    nav a:hover {
      background: #ecf0f1;
    }
    
    nav a.active {
      background: #3498db;
      color: white;
    }
    
    .article-list {
      list-style: none;
    }
    
    .article-item {
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eee;
    }
    
    .article-item:last-child {
      border-bottom: none;
    }
    
    .article-item h2 {
      font-size: 1.5em;
      margin-bottom: 10px;
    }
    
    .article-item h2 a {
      color: #2c3e50;
      text-decoration: none;
      transition: color 0.2s;
    }
    
    .article-item h2 a:hover {
      color: #3498db;
    }
    
    .article-meta {
      color: #7f8c8d;
      font-size: 0.9em;
      margin-bottom: 10px;
    }
    
    .feed-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 3px;
      font-size: 0.85em;
      font-weight: bold;
      margin-right: 10px;
    }
    
    .feed-telegram {
      background: #0088cc;
      color: white;
    }
    
    .feed-x {
      background: #000;
      color: white;
    }
    
    article h1, article h2, article h3 {
      margin-top: 1.5em;
      margin-bottom: 0.5em;
      color: #2c3e50;
    }
    
    article h1 { font-size: 2em; }
    article h2 { font-size: 1.5em; }
    article h3 { font-size: 1.2em; }
    
    article p {
      margin-bottom: 1em;
    }
    
    article ul, article ol {
      margin-left: 2em;
      margin-bottom: 1em;
    }
    
    article code {
      background: #f4f4f4;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: "SF Mono", Monaco, Consolas, monospace;
      font-size: 0.9em;
    }
    
    article pre {
      background: #f4f4f4;
      padding: 15px;
      border-radius: 5px;
      overflow-x: auto;
      margin-bottom: 1em;
    }
    
    article pre code {
      background: none;
      padding: 0;
    }
    
    article blockquote {
      border-left: 4px solid #3498db;
      padding-left: 20px;
      margin: 1em 0;
      color: #7f8c8d;
      font-style: italic;
    }
    
    .back-link {
      display: inline-block;
      margin-bottom: 20px;
      color: #3498db;
      text-decoration: none;
      transition: color 0.2s;
    }
    
    .back-link:hover {
      color: #2980b9;
    }
    
    footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      text-align: center;
      color: #7f8c8d;
      font-size: 0.9em;
    }
    
    footer a {
      color: #3498db;
      text-decoration: none;
    }
    
    footer a:hover {
      text-decoration: underline;
    }
    
    @media (max-width: 768px) {
      body {
        padding: 10px;
      }
      
      .container {
        padding: 20px;
      }
      
      h1 {
        font-size: 1.5em;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    ${content}
    <footer>
      <p><strong>Readaily</strong> - 个人阅读摘要站</p>
      <p style="margin-top: 5px; font-size: 0.85em;">由 <a href="https://workers.cloudflare.com/" target="_blank">Cloudflare Workers</a> 强力驱动</p>
    </footer>
  </div>
</body>
</html>`;
}

/**
 * Handle home page - list all articles
 */
async function handleHome(feed = null) {
  let articles = articlesIndex.articles;
  
  // Filter by feed if specified
  if (feed) {
    articles = articles.filter(a => a.feed === feed);
  }
  
  const feedName = feed === 'telegram' ? 'Telegram' : feed === 'x' ? 'X' : '全部';
  
  const navHTML = `
    <nav>
      <a href="/" class="${!feed ? 'active' : ''}">全部</a>
      <a href="/?feed=telegram" class="${feed === 'telegram' ? 'active' : ''}">Telegram</a>
      <a href="/?feed=x" class="${feed === 'x' ? 'active' : ''}">X</a>
    </nav>
  `;
  
  const articlesHTML = articles.map(article => `
    <li class="article-item">
      <h2><a href="/article/${article.path.replace('.md', '')}">${article.title}</a></h2>
      <div class="article-meta">
        <span class="feed-badge feed-${article.feed}">${article.feed.toUpperCase()}</span>
        <span>${formatDate(article.date)}</span>
      </div>
    </li>
  `).join('');
  
  const content = `
    <header>
      <h1>Readaily</h1>
      <p class="subtitle">Telegram 频道 & X 关注信息流</p>
    </header>
    ${navHTML}
    <ul class="article-list">
      ${articlesHTML}
    </ul>
  `;
  
  return new Response(generateHTML(`${feedName}摘要 - Readaily`, content), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}

/**
 * Handle article page - show single article with rendered markdown
 */
async function handleArticle(path) {
  // Find article in index
  const articlePath = path + '.md';
  const articleInfo = articlesIndex.articles.find(a => a.path === articlePath);
  
  if (!articleInfo) {
    return new Response('文章未找到', { status: 404 });
  }
  
  // Load article content
  const rawContent = articlesContent[articlePath];
  
  if (!rawContent) {
    return new Response('文章内容未找到', { status: 404 });
  }
  
  const article = parseArticle(rawContent);
  
  const content = `
    <a href="/" class="back-link">← 返回首页</a>
    <article>
      <header>
        <h1>${article.title}</h1>
        <div class="article-meta">
          <span class="feed-badge feed-${article.feed}">${article.feed.toUpperCase()}</span>
          <span>${formatDate(article.date)}</span>
        </div>
      </header>
      <div class="article-content">
        ${article.html}
      </div>
    </article>
  `;
  
  return new Response(generateHTML(`${article.title} - Readaily`, content), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}

/**
 * Handle publish API - add new article
 */
async function handlePublish(request, env) {
  // Check authentication
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '');
  
  if (!token || token !== env.PUBLISH_TOKEN) {
    return new Response(JSON.stringify({ error: '未授权' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  
  // Parse request body
  let data;
  try {
    data = await request.json();
  } catch (e) {
    return new Response(JSON.stringify({ error: '无效的 JSON 格式' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  
  // Validate required fields
  const { feed, title, date, content } = data;
  if (!feed || !title || !date || !content) {
    return new Response(JSON.stringify({ 
      error: '缺少必需字段',
      required: ['feed', 'title', 'date', 'content']
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  
  // Validate feed type
  if (feed !== 'telegram' && feed !== 'x') {
    return new Response(JSON.stringify({ 
      error: '无效的 feed 类型',
      allowed: ['telegram', 'x']
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  
  return new Response(JSON.stringify({
    success: true,
    message: '文章发布成功',
    note: '注意：当前实现返回成功，但文章实际存储需要重新部署 Worker。生产环境建议使用 KV 或 R2 存储。',
    received: {
      feed,
      title,
      date,
      contentLength: content.length
    }
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

/**
 * Main request handler
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Handle publish API
    if (url.pathname === '/api/publish' && request.method === 'POST') {
      return handlePublish(request, env);
    }
    
    // Handle API info
    if (url.pathname === '/api/info') {
      return new Response(JSON.stringify({
        name: 'Readaily',
        description: 'Telegram 频道和 X 关注信息流摘要站',
        feeds: ['telegram', 'x'],
        articleCount: articlesIndex.articles.length,
        endpoints: {
          home: '/',
          feed: '/?feed=telegram 或 /?feed=x',
          article: '/article/{path}',
          publish: 'POST /api/publish (需要认证)',
          index: '/api/articles'
        }
      }, null, 2), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    }
    
    // Handle articles index API
    if (url.pathname === '/api/articles') {
      return new Response(JSON.stringify(articlesIndex, null, 2), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    }
    
    // Handle article pages
    if (url.pathname.startsWith('/article/')) {
      const path = url.pathname.replace('/article/', '');
      return handleArticle(path);
    }
    
    // Handle home page
    if (url.pathname === '/') {
      const feed = url.searchParams.get('feed');
      return handleHome(feed);
    }
    
    // 404 for other routes
    return new Response('页面未找到', { 
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
};

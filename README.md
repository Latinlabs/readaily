# Readaily

**Readaily** - 个人阅读摘要网站

基于 Cloudflare Workers 构建的简洁个人阅读网站，用于发布和浏览 Telegram 频道摘要和 X 关注信息流摘要。

## 功能特性

- 📱 **双源信息流**：支持 Telegram 和 X 两个信息源
- 🎨 **简洁设计**：清爽的阅读界面，无需注册登录
- 🌏 **本地化时间**：所有时间显示均为 Asia/Shanghai 时区
- 📝 **Markdown 渲染**：完整支持 Markdown 格式的摘要内容
- 🔐 **认证发布**：通过 API 安全发布新摘要
- ⚡ **边缘部署**：部署在 Cloudflare Workers 免费额度内

## 技术栈

- **运行时**：Cloudflare Workers
- **前端**：HTML + CSS + JavaScript (无框架)
- **Markdown 解析**：marked
- **YAML 解析**：js-yaml
- **部署工具**：Wrangler

## 项目结构

```
readaily/
├── src/
│   ├── index.js              # Worker 主入口
│   └── articles-bundle.js    # 文章打包文件（自动生成）
├── articles/
│   ├── index.json            # 文章索引
│   ├── telegram/             # Telegram 摘要
│   │   └── *.md
│   └── x/                    # X 摘要
│       └── *.md
├── scripts/
│   └── build-articles.js     # 文章打包脚本
├── public/                   # 静态资源目录（可选）
├── wrangler.toml             # Wrangler 配置
├── package.json
└── README.md
```

## 文章格式

每篇摘要文章使用 YAML Front Matter + Markdown 格式：

```markdown
---
title: "文章标题"
date: "2026-12-04T11:26:00+08:00"
feed: "telegram"
---

# 文章正文

这里是 Markdown 格式的正文内容...

## 小节标题

- 列表项 1
- 列表项 2

\`\`\`javascript
// 代码示例
const example = "hello";
\`\`\`
```

### 必需字段

- `title`: 文章标题
- `date`: 发布时间（ISO 8601 格式，建议使用 +08:00 时区）
- `feed`: 信息源类型，可选 `telegram` 或 `x`

## 本地开发

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
# 或
wrangler dev
```

开发服务器会在本地启动，默认地址：`http://localhost:8787`

### 访问页面

- 首页（全部摘要）：`http://localhost:8787/`
- Telegram 摘要：`http://localhost:8787/?feed=telegram`
- X 摘要：`http://localhost:8787/?feed=x`
- 单篇文章：`http://localhost:8787/article/x/2026-12-04-1212`
- API 信息：`http://localhost:8787/api/info`
- 文章索引：`http://localhost:8787/api/articles`

## 部署

### 配置密钥

首先设置发布 API 的认证令牌：

```bash
wrangler secret put PUBLISH_TOKEN
# 然后输入你的密钥，例如：your-secure-random-token-here
```

**重要**：不要将 `PUBLISH_TOKEN` 提交到版本控制系统中！

### 部署到 Cloudflare Workers

```bash
npm run deploy
# 或
wrangler deploy
```

部署成功后，Worker 会运行在：`https://readaily.{your-subdomain}.workers.dev`

### 自定义域名（可选）

在 Cloudflare Dashboard 中可以为 Worker 绑定自定义域名：

1. 进入 Workers & Pages
2. 选择 `readaily` worker
3. 点击 "Triggers" 标签
4. 添加 Custom Domain

## 发布新文章

### API 端点

```
POST /api/publish
```

### 请求头

```
Authorization: Bearer YOUR_PUBLISH_TOKEN
Content-Type: application/json
```

### 请求体

```json
{
  "feed": "telegram",
  "title": "文章标题",
  "date": "2026-12-04T15:30:00+08:00",
  "content": "---\ntitle: \"文章标题\"\ndate: \"2026-12-04T15:30:00+08:00\"\nfeed: \"telegram\"\n---\n\n# 文章正文\n\n这里是正文内容..."
}
```

### 字段说明

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `feed` | string | 是 | 信息源类型：`telegram` 或 `x` |
| `title` | string | 是 | 文章标题 |
| `date` | string | 是 | ISO 8601 格式的时间戳 |
| `content` | string | 是 | 完整的文章内容（包含 YAML Front Matter） |

### 使用 curl 发布示例

```bash
# 设置你的 token
export PUBLISH_TOKEN="your-secure-random-token-here"

# 准备文章内容
cat > article.json <<'EOF'
{
  "feed": "x",
  "title": "X 关注信息流摘要 2026-12-04",
  "date": "2026-12-04T15:30:00+08:00",
  "content": "---\ntitle: \"X 关注信息流摘要 2026-12-04\"\ndate: \"2026-12-04T15:30:00+08:00\"\nfeed: \"x\"\n---\n\n# X 关注信息流摘要\n\n今日关注信息流的精选内容...\n\n## 技术话题\n\n- 话题 1\n- 话题 2\n"
}
EOF

# 发送请求
curl -X POST https://readaily.{your-subdomain}.workers.dev/api/publish \
  -H "Authorization: Bearer $PUBLISH_TOKEN" \
  -H "Content-Type: application/json" \
  -d @article.json
```

### 使用 JavaScript 发布示例

```javascript
const PUBLISH_TOKEN = 'your-secure-random-token-here';
const API_URL = 'https://readaily.{your-subdomain}.workers.dev/api/publish';

async function publishArticle(article) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${PUBLISH_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(article)
  });
  
  return await response.json();
}

// 使用示例
const article = {
  feed: 'telegram',
  title: 'Telegram 频道摘要 2026-12-04',
  date: '2026-12-04T16:00:00+08:00',
  content: `---
title: "Telegram 频道摘要 2026-12-04"
date: "2026-12-04T16:00:00+08:00"
feed: "telegram"
---

# Telegram 频道摘要

今日 Telegram 频道的精选内容...

## 重点话题

讨论的主要话题包括...
`
};

publishArticle(article)
  .then(result => console.log('发布成功:', result))
  .catch(error => console.error('发布失败:', error));
```

## JSON Schema

### 文章索引格式 (index.json)

```json
{
  "articles": [
    {
      "path": "x/2026-12-04-1212.md",
      "title": "文章标题",
      "date": "2026-12-04T12:12:00+08:00",
      "feed": "x"
    }
  ]
}
```

### 发布 API 请求格式

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["feed", "title", "date", "content"],
  "properties": {
    "feed": {
      "type": "string",
      "enum": ["telegram", "x"],
      "description": "信息源类型"
    },
    "title": {
      "type": "string",
      "minLength": 1,
      "description": "文章标题"
    },
    "date": {
      "type": "string",
      "format": "date-time",
      "description": "ISO 8601 格式的发布时间"
    },
    "content": {
      "type": "string",
      "minLength": 1,
      "description": "完整的文章内容（YAML Front Matter + Markdown）"
    }
  }
}
```

### 发布 API 响应格式

成功响应（200）：

```json
{
  "success": true,
  "message": "文章发布成功",
  "note": "注意：当前实现返回成功，但文章实际存储需要重新部署 Worker。生产环境建议使用 KV 或 R2 存储。",
  "received": {
    "feed": "telegram",
    "title": "文章标题",
    "date": "2026-12-04T16:00:00+08:00",
    "contentLength": 256
  }
}
```

错误响应（401）：

```json
{
  "error": "未授权"
}
```

错误响应（400）：

```json
{
  "error": "缺少必需字段",
  "required": ["feed", "title", "date", "content"]
}
```

## 重要说明

### 当前实现的限制

当前版本将文章内容编译到 Worker 代码中，这意味着：

✅ **优点**：
- 无需额外的存储服务
- 部署简单，完全符合免费额度
- 访问速度快，无额外请求

⚠️ **限制**：
- 新文章需要重新部署 Worker
- `/api/publish` 端点当前仅验证格式，不会实际存储

### 生产环境建议

如需动态发布文章而无需重新部署，建议集成以下存储方案之一：

1. **Cloudflare KV**：适合小型文章库（< 10GB）
2. **Cloudflare R2**：适合大型文章库和媒体文件
3. **D1 Database**：适合需要复杂查询的场景

相关修改需要更新 `wrangler.toml` 中的绑定配置和 `src/index.js` 中的存储逻辑。

## 添加新文章（手动方式）

1. 在 `articles/telegram/` 或 `articles/x/` 目录创建新的 `.md` 文件
2. 文件名格式：`YYYY-MM-DD-HHMM.md`（如 `2026-12-04-1530.md`）
3. 按照文章格式编写内容
4. 更新 `articles/index.json`，添加新文章条目（按时间倒序）
5. 运行构建脚本：`npm run build`
6. 重新部署：`npm run deploy`

## 自定义样式

样式代码内嵌在 `src/index.js` 的 `generateHTML` 函数中。如需自定义：

1. 修改 `<style>` 标签内的 CSS
2. 保存并重新部署

或者，可以将 CSS 提取到 `public/` 目录中的独立文件。

## 维护建议

- **定期备份**：定期导出 `articles/` 目录
- **版本控制**：使用 Git 管理所有文章和配置
- **密钥轮换**：定期更新 `PUBLISH_TOKEN`
- **监控使用**：在 Cloudflare Dashboard 查看请求量和性能

## 免费额度

Cloudflare Workers 免费计划包含：

- 每天 100,000 次请求
- 每次请求最多 10ms CPU 时间
- 无限带宽

对于个人阅读站点，这完全够用。

## 故障排查

### Worker 无法启动

1. 检查 `wrangler.toml` 配置
2. 确认 `src/index.js` 语法正确
3. 查看部署日志：`wrangler tail`

### 文章未显示

1. 确认 `articles/index.json` 包含该文章
2. 检查文章文件路径是否正确
3. 验证 YAML Front Matter 格式
4. 运行 `npm run build` 重新生成文章打包文件

### 发布 API 返回 401

1. 确认已设置 `PUBLISH_TOKEN`：`wrangler secret list`
2. 检查请求头中的 token 是否正确
3. token 不要包含额外的空格或换行

### 时间显示不正确

确认文章的 `date` 字段使用 ISO 8601 格式，并包含时区信息（如 `+08:00`）。

## 技术细节

### 文章打包机制

为了在 Workers 环境中高效运行，本项目使用构建时打包策略：

1. `scripts/build-articles.js` 读取所有文章文件
2. 生成 `src/articles-bundle.js` 包含所有文章内容
3. Worker 在运行时直接使用预打包的数据

这种方式避免了运行时文件系统操作，确保了 Workers 的快速响应。

## License

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！

## 相关资源

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Wrangler CLI 文档](https://developers.cloudflare.com/workers/wrangler/)
- [Marked 文档](https://marked.js.org/)
- [js-yaml 文档](https://github.com/nodeca/js-yaml)

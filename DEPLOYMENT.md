# Readaily 部署指南

本文档提供 Readaily 部署到 Cloudflare Workers 的完整步骤。

## 前置要求

1. 拥有 Cloudflare 账户（免费账户即可）
2. 已安装 Node.js (v16 或更高版本)
3. 已安装 npm 或 yarn

## 快速部署

### 1. 安装依赖

```bash
npm install
```

### 2. 登录 Cloudflare

```bash
npx wrangler login
```

这将打开浏览器，要求你授权 Wrangler 访问你的 Cloudflare 账户。

### 3. 设置发布密钥

设置 `PUBLISH_TOKEN` 环境变量（用于保护发布 API）：

```bash
npx wrangler secret put PUBLISH_TOKEN
```

输入一个强随机字符串作为密钥，例如：

```bash
openssl rand -base64 32
# 或
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 4. 部署到 Workers

```bash
npm run deploy
```

部署成功后，你将看到类似以下输出：

```
✨ Successfully published your Worker to:
   https://readaily.{your-subdomain}.workers.dev
```

## 部署到自定义域名

如果你想使用自定义域名（如 `readaily.example.com`），需要：

1. 在 Cloudflare 中管理该域名
2. 进入 Cloudflare Dashboard
3. 导航到 Workers & Pages > readaily
4. 点击 "Triggers" 标签
5. 在 "Custom Domains" 部分点击 "Add Custom Domain"
6. 输入域名并保存

Cloudflare 会自动配置 DNS 记录。

## 更新文章

### 方式一：手动添加并重新部署

1. 在 `articles/telegram/` 或 `articles/x/` 创建新的 `.md` 文件
2. 更新 `articles/index.json`
3. 运行 `npm run deploy`

### 方式二：通过 API 发布（需要扩展实现）

当前 API 端点已实现验证逻辑，但需要集成 KV 或 R2 存储才能实现真正的动态发布。

如需实现动态发布，参考 `README.md` 中的"生产环境建议"部分。

## 配置说明

### wrangler.toml

主要配置项：

- `name`: Worker 名称（`readaily`）
- `main`: 入口文件（`src/index.js`）
- `compatibility_date`: 兼容性日期

### package.json

关键脚本：

- `npm run build`: 构建文章打包文件
- `npm run dev`: 本地开发服务器
- `npm run deploy`: 部署到 Cloudflare Workers

## 本地测试

在部署前，建议在本地测试：

```bash
npm run dev
```

然后访问 `http://localhost:8787` 查看网站。

测试发布 API：

```bash
curl -X POST http://localhost:8787/api/publish \
  -H "Authorization: Bearer your-token-here" \
  -H "Content-Type: application/json" \
  -d '{
    "feed": "telegram",
    "title": "测试文章",
    "date": "2026-12-04T16:00:00+08:00",
    "content": "---\ntitle: \"测试文章\"\ndate: \"2026-12-04T16:00:00+08:00\"\nfeed: \"telegram\"\n---\n\n# 测试内容"
  }'
```

## 监控和维护

### 查看实时日志

```bash
npx wrangler tail
```

这将显示 Worker 的实时请求日志。

### 查看部署列表

```bash
npx wrangler deployments list
```

### 回滚到之前的部署

```bash
npx wrangler rollback [deployment-id]
```

## 成本估算

Cloudflare Workers 免费计划包括：

- **每天 100,000 次请求**
- **每次请求 10ms CPU 时间**
- **无限带宽**

对于个人阅读站点，免费额度完全足够。如果超出限制：

- Workers Paid 计划：$5/月
- 包含 10,000,000 次请求
- 超出部分 $0.50/百万次请求

## 安全建议

1. **保护 PUBLISH_TOKEN**
   - 使用强随机密钥
   - 定期轮换
   - 不要提交到版本控制

2. **使用 HTTPS**
   - Workers 默认使用 HTTPS
   - 自定义域名自动获得 SSL 证书

3. **限制 API 访问**
   - 考虑添加 IP 白名单
   - 实现速率限制
   - 记录发布活动

## 故障排查

### 部署失败

1. 确认已登录：`npx wrangler whoami`
2. 检查 wrangler.toml 配置
3. 查看错误信息并修复

### Worker 无法访问

1. 检查部署状态：`npx wrangler deployments list`
2. 查看日志：`npx wrangler tail`
3. 在 Cloudflare Dashboard 检查 Worker 状态

### 文章不显示

1. 确认已运行 `npm run build`
2. 检查 `src/articles-bundle.js` 是否包含文章
3. 重新部署

## 进阶配置

### 添加 KV 存储（动态文章）

1. 创建 KV 命名空间：

```bash
npx wrangler kv:namespace create ARTICLES
```

2. 在 `wrangler.toml` 添加绑定：

```toml
[[kv_namespaces]]
binding = "ARTICLES"
id = "your-namespace-id"
```

3. 修改 `src/index.js` 使用 KV 存储和读取文章

### 添加分析

集成 Cloudflare Web Analytics：

1. 在 Cloudflare Dashboard 创建 Web Analytics 站点
2. 将跟踪代码添加到 `generateHTML` 函数的 `<head>` 部分

### 添加 RSS 订阅

在 `src/index.js` 添加新路由：

```javascript
if (url.pathname === '/rss.xml') {
  return generateRSS();
}
```

## 更多资源

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Wrangler 文档](https://developers.cloudflare.com/workers/wrangler/)
- [Workers KV 文档](https://developers.cloudflare.com/kv/)
- [Workers R2 文档](https://developers.cloudflare.com/r2/)

## 支持

遇到问题？

1. 查看本文档的故障排查部分
2. 查看 [Cloudflare Community](https://community.cloudflare.com/)
3. 提交 Issue 到项目仓库

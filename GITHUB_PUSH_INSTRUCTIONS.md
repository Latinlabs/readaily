# 推送 Readaily 到 GitHub 的说明

## 当前状态

✅ **项目已完成并提交到本地 Git 仓库**

由于本 Cloud Agent 环境没有 GitHub 认证凭据，无法直接推送到 `https://github.com/Latinlabs/readaily`。

## 仓库信息

- **目标 GitHub 仓库**：`https://github.com/Latinlabs/readaily`
- **默认分支**：`main`
- **当前状态**：空仓库（已创建但无提交）

## 推送方法

### 方法 1：通过 Cursor 或本地克隆推送

如果你可以在本地访问这个工作区：

```bash
# 1. 进入项目目录
cd /agent/repos/tmp-c7ac81af3a3bab94

# 2. 添加 GitHub remote（如果还没有）
git remote add github https://github.com/Latinlabs/readaily.git

# 3. 推送到 GitHub
git push -u github main
```

### 方法 2：使用 GitHub CLI

```bash
# 1. 确保已登录 GitHub CLI
gh auth status

# 2. 进入项目目录
cd /agent/repos/tmp-c7ac81af3a3bab94

# 3. 添加 remote 并推送
git remote add github https://github.com/Latinlabs/readaily.git
git push -u github main
```

### 方法 3：从其他位置克隆并推送

```bash
# 1. 克隆当前仓库（需要访问权限）
git clone <当前仓库 URL> readaily-local

# 2. 进入目录
cd readaily-local

# 3. 更改 remote 到 GitHub
git remote set-url origin https://github.com/Latinlabs/readaily.git

# 4. 推送
git push -u origin main
```

### 方法 4：手动下载并推送

如果以上方法都不可行：

```bash
# 1. 克隆 GitHub 仓库
git clone https://github.com/Latinlabs/readaily.git
cd readaily

# 2. 复制文件（从备份或导出）
# 复制所有项目文件到此目录

# 3. 添加并提交
git add -A
git commit -m "Initial commit: Readaily personal reading digest site"

# 4. 推送
git push -u origin main
```

## 推送后需要做的事情

### 1. 验证推送成功

访问 `https://github.com/Latinlabs/readaily` 确认文件已上传。

### 2. 设置仓库说明

在 GitHub 仓库设置中添加：

- **Description**: Readaily - 个人阅读摘要网站：Telegram 频道和 X 关注信息流
- **Website**: 部署后的 Workers URL
- **Topics**: `cloudflare-workers`, `reading`, `digest`, `telegram`, `x`, `markdown`

### 3. 部署到 Cloudflare Workers

按照 `DEPLOYMENT.md` 的说明部署：

```bash
# 安装依赖
npm install

# 登录 Cloudflare
npx wrangler login

# 设置发布密钥
npx wrangler secret put PUBLISH_TOKEN

# 部署
npm run deploy
```

### 4. 更新 README

部署成功后，可以在 README 中添加：

- 实际的 Workers URL
- 徽章（如果需要）
- 在线演示链接

## 文件清单

推送后 GitHub 仓库应包含：

```
readaily/
├── .gitignore                    # Git 忽略配置
├── README.md                     # 主文档
├── DEPLOYMENT.md                 # 部署指南
├── PROJECT_SUMMARY.md            # 项目总结
├── GITHUB_PUSH_INSTRUCTIONS.md   # 本文件
├── package.json                  # NPM 配置
├── wrangler.toml                 # Wrangler 配置
├── test-publish.sh               # API 测试脚本
├── articles/                     # 文章目录
│   ├── index.json               # 文章索引
│   ├── telegram/                # Telegram 摘要
│   │   └── 2026-12-04-1126.md
│   └── x/                       # X 摘要
│       ├── 2026-12-03-1214.md
│       ├── 2026-12-03-1610.md
│       ├── 2026-12-03-2017.md
│       ├── 2026-12-04-0015.md
│       ├── 2026-12-04-0812.md
│       └── 2026-12-04-1212.md
├── scripts/                     # 构建脚本
│   └── build-articles.js        # 文章打包脚本
└── src/                         # 源代码
    ├── index.js                 # Worker 主入口
    └── articles-bundle.js       # 自动生成的文章包

总计：18 个文件
项目大小：~800KB（不含 node_modules）
```

## 注意事项

1. **不要推送 node_modules**
   - 已在 `.gitignore` 中排除
   - 只推送源代码和配置

2. **不要推送密钥**
   - `.env` 和 `.dev.vars` 已在 `.gitignore` 中
   - `PUBLISH_TOKEN` 应该通过 `wrangler secret` 设置

3. **articles-bundle.js 已包含**
   - 这个文件是自动生成的
   - 但已提交到仓库，方便部署
   - 添加新文章后需要重新运行 `npm run build`

## 验证推送

推送成功后，可以执行以下验证：

```bash
# 克隆并测试
git clone https://github.com/Latinlabs/readaily.git test-readaily
cd test-readaily

# 安装依赖
npm install

# 本地运行
npm run dev

# 访问 http://localhost:8787 验证
```

## 获取帮助

如果遇到问题：

1. 检查 Git 认证：`git config --list | grep user`
2. 检查 GitHub 访问：`ssh -T git@github.com` 或 `gh auth status`
3. 查看 Git 日志：`git log --oneline`
4. 查看远程仓库：`git remote -v`

## 联系信息

- **GitHub Issues**: 在仓库中创建 Issue
- **Cloudflare Community**: https://community.cloudflare.com/
- **项目文档**: 查看 README.md 和 DEPLOYMENT.md

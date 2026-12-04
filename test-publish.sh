#!/bin/bash

# Readaily 发布 API 测试脚本
# 使用方法：./test-publish.sh

set -e

# 配置
API_URL="${API_URL:-http://localhost:8787/api/publish}"
PUBLISH_TOKEN="${PUBLISH_TOKEN:-test-token-replace-in-production}"

echo "==================================="
echo "Readaily 发布 API 测试"
echo "==================================="
echo "API URL: $API_URL"
echo ""

# 测试 1: 无认证
echo "测试 1: 无认证请求（应该返回 401）"
curl -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "feed": "telegram",
    "title": "测试文章",
    "date": "2026-12-04T16:00:00+08:00",
    "content": "test"
  }' \
  -w "\nHTTP Status: %{http_code}\n" \
  -s
echo ""

# 测试 2: 错误的 JSON
echo "测试 2: 无效的 JSON（应该返回 400）"
curl -X POST "$API_URL" \
  -H "Authorization: Bearer $PUBLISH_TOKEN" \
  -H "Content-Type: application/json" \
  -d 'invalid json' \
  -w "\nHTTP Status: %{http_code}\n" \
  -s
echo ""

# 测试 3: 缺少字段
echo "测试 3: 缺少必需字段（应该返回 400）"
curl -X POST "$API_URL" \
  -H "Authorization: Bearer $PUBLISH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "feed": "telegram",
    "title": "测试文章"
  }' \
  -w "\nHTTP Status: %{http_code}\n" \
  -s
echo ""

# 测试 4: 无效的 feed 类型
echo "测试 4: 无效的 feed 类型（应该返回 400）"
curl -X POST "$API_URL" \
  -H "Authorization: Bearer $PUBLISH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "feed": "invalid",
    "title": "测试文章",
    "date": "2026-12-04T16:00:00+08:00",
    "content": "test"
  }' \
  -w "\nHTTP Status: %{http_code}\n" \
  -s
echo ""

# 测试 5: 正确的请求
echo "测试 5: 正确的请求（应该返回 200）"
curl -X POST "$API_URL" \
  -H "Authorization: Bearer $PUBLISH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "feed": "telegram",
    "title": "Telegram 频道摘要 2026-12-04",
    "date": "2026-12-04T16:00:00+08:00",
    "content": "---\ntitle: \"Telegram 频道摘要 2026-12-04\"\ndate: \"2026-12-04T16:00:00+08:00\"\nfeed: \"telegram\"\n---\n\n# Telegram 频道摘要\n\n今日精选内容...\n\n## 技术话题\n\n- 话题 1\n- 话题 2\n"
  }' \
  -w "\nHTTP Status: %{http_code}\n" \
  -s
echo ""

echo "==================================="
echo "测试完成"
echo "==================================="

# 使用说明

## 数据表

| 表 | 用途 |
| --- | --- |
| `note` | Markdown 笔记与预渲染 HTML |
| `category_progress` | 10 个主线分类的学习状态（CS 慢线走打卡） |
| `task_progress` | 20 周任务的完成状态 |
| `checkin` | 慢线每日打卡 |

四张表都是 `sharePolicy: owner`，只有应用创建人可读写。其他人打开应用看不到笔记和进度，适合个人使用。

## 内容同步

Markdown 源在 `content/notes/<分类>/`。

```bash
npm install
npm run sync -- --dry-run
npm run sync
```

同步脚本会：

1. 扫描 10 个主线分类与 1 个慢线目录；
2. 解析 frontmatter，渲染 HTML 与目录；
3. 调用 `aida-space data` 新增、更新或删除 `note` 行。

限制：

- 应用必须先发布，`note` 表才会创建；
- 本机需已登录 `aida-space`（`aida-space whoami` 可用）；
- 新增笔记不需要重新发布，同步后刷新页面即可。

## 本地预览

```bash
node scripts/build-mock.mjs --demo
node scripts/preview.mjs
```

打开 `http://localhost:4173/`。预览用 `ui/mock/space-client.js` 模拟 SDK，数据来自 `ui/mock/data.json`，不会写入云端。

`--demo` 会附带少量任务与打卡进度；不带参数则为空进度。

## 页面

`index.html` 总览、`news.html` AI 动态、`practice-lab.html` 练习场、`category.html?slug=` 分类、`note.html?id=` 笔记、`search.html?q=` 搜索、`progress.html` 计划、`glossary.html` 术语、`skills.html` Skills 集、`mcp.html` MCP 集、`stats.html` 统计。

菜单点击由 `ui/lib/shared.js` 拦截，做无刷新切换；直链与刷新仍按整页加载。

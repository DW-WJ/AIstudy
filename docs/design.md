# AGI 前哨 · 爱达 Space 版设计

- 日期：2026-11-30
- 状态：待审阅
- 类型：新建爱达 Space 应用（重路径）
- 应用：`agent-academy` · AGI 前哨
- 前置：本地版 `ai-learning/` 保留不动，本方案是独立的新应用

---

## 1. 背景与意图

本地版已按原规格完成（Express + SQLite + Vue），但 `localhost` 只存在于云端沙箱，用户无法直接访问。

用户选择把学习站改成**爱达 Space 应用**，以获得在线访问链接；并确认：

| 决定 | 结论 |
| --- | --- |
| 内容进入方式 | A：Markdown 文件为源，`npm run sync` 写入平台数据表 |
| 进度存储 | A：分类状态、周任务、打卡存平台数据表 |

## 2. 这次改动的本质

Space 只托管静态页面与平台数据，不能运行自定义 Node 服务。因此必须放弃：

- Express API；
- SQLite 文件；
- 服务端文件系统扫描 Markdown；
- Vite 构建产物以外的运行时依赖。

保留：

- 10 个主线分类 + CS 慢线 / 4 阶段 / 20 周计划；
- Markdown 笔记、阅读、目录、代码高亮；
- 全局搜索；
- 分类状态、周任务、打卡与统计；
- 术语速查。

用户需要接受：**这是重写承载层，不是部署原项目**。

## 3. 方案取舍

### 3.1 前端形态：Vue 全局构建 + 多页（选定）

| 方案 | 优点 | 代价 |
| --- | --- | --- |
| **Vue 3 全局构建 + 多 HTML 页** | 无构建步骤，平台能直接托管；`aida-space dev` 与 lint 友好；保留 Vue 响应式 | 视图用模板字符串，不用 SFC |
| Vite + Vue SFC 构建进 `ui/` | 开发体验最好 | 多页产物、SDK 外置、styles.css 引用都要额外处理；发布链路更脆 |
| 纯原生 JS | 最轻 | 交互与状态管理代码量大，维护差 |

采用第一种：`ui/vendor/vue.global.prod.js` + `ui/lib/views/*.js`，每个 HTML 页挂载一个视图。

### 3.2 Markdown 渲染：同步时预渲染（选定）

同步脚本用 markdown-it + highlight.js 生成 HTML 与目录，存入 `note` 表；网页直接插入 HTML。

- 优点：浏览器不打包 Markdown 库；渲染结果一致；目录可直接用。
- 代价：改笔记后必须重新同步（本来就需要）。

搜索仍使用原始 Markdown 正文，在浏览器内匹配。

### 3.3 进度：平台数据表（选定）

三张表：`category_progress`、`task_progress`、`checkin`。页面通过 `space.data` 读写，换设备不丢。

### 3.4 权限：仅创建人（首版）

四张表都使用 `sharePolicy: "owner"`，只有应用创建人可读写。原因：

- 这是个人学习应用，首版没有多人需求；
- 按人隔离需要关系表与角色配置，复杂度不成比例；
- 后续要多人使用时，再改 `app_members` + 行级授权（属于新需求）。

**限制要明确告知：其他人打开应用看不到笔记和进度。**

## 4. 应用与工作区

| 项 | 值 |
| --- | --- |
| appId | `agent-academy` |
| 名称 | AGI 前哨 |
| 工作区 | `测试空间/agent-academy/` |
| 访问方式 | `internal`（企业单点） |
| 技术 | 静态 HTML/CSS/JS + Vue 3 全局构建 + Space SDK |
| 数据 | 4 张平台表，owner 可见 |

目录：

```text
agent-academy/
  aida-space.yaml
  schema/app.json
  content/notes/<分类>/*.md      内容源（从本地版复制）
  scripts/sync-content.mjs       同步脚本
  package.json                   sync / preview 脚本
  ui/
    index.html  category.html  note.html  search.html
    news.html  progress.html  glossary.html  skills.html  mcp.html  stats.html
    styles.css  app.css
    vendor/vue.global.prod.js
    lib/config.js                 分类、阶段、20 周、笔记顺序
    lib/glossary-data.js          术语分组、详细说明与示例
    lib/space.js                  SDK 初始化（含 mock 开关）
    lib/data.js                   表读写封装
    lib/markdown-util.js          摘要、纯文本、搜索片段
    lib/chrome.js                 侧栏导航、进度条、格式化
    lib/views/*.js                7 个页面视图
    mock/data.json                仅本地预览用
  skill/SKILL.md, skill/_meta.json
  docs/                           本设计与验收
```

## 5. 数据模型

### note

| 列 | 类型 | 说明 |
| --- | --- | --- |
| id | string PK | `分类--文件名`，如 `rag--what-is-rag` |
| path | string | 原始相对路径 |
| category | string | 分类 slug |
| title | string | 标题 |
| summary | text | 摘要 |
| content | text | 原始 Markdown，用于搜索 |
| html | text | 预渲染 HTML |
| toc | text | 目录 JSON |
| tags | string | 逗号分隔 |
| word_count | int | 字数 |
| updated_at | string | ISO 时间 |
| synced_at | string | 同步时间 |

### category_progress

`id`（分类 slug，PK）、`category`、`status`（enum：not_started / in_progress / graduated）、`updated_at`。

### task_progress

`id`（如 `w01-t1`，PK）、`week`（int）、`done`（boolean）、`updated_at`。

### checkin

`id`（`YYYY-MM-DD`，PK）、`date`（date）、`created_at`（string）。

> 表在首次发布时创建；发布完成后才能写入数据。因此顺序是：发布空应用 → 运行同步 → 页面出现笔记。

## 6. 页面与交互

| 页面 | 内容 |
| --- | --- |
| `index.html` | 总览：阶段位置、本周任务、分类卡、双线、连续打卡 |
| `category.html?slug=` | 分类笔记列表、状态切换、空状态引导 |
| `note.html?id=` | 标题、摘要、正文、目录、返回分类 |
| `search.html?q=` | 标题 + 正文搜索、关键词高亮、空结果 |
| `progress.html` | 分类状态、20 周 × 3 任务勾选、总进度 |
| `glossary.html` | 78 条术语，按 10 个主题分组，支持实时过滤 |
| `skills.html` | 20 个 SkillHub 精选技能（含前端/后端/运维），安装提示词一键复制 |
| `mcp.html` | 18 个常用免费 MCP Server（含邮箱/ima/腾讯文档），配置 JSON 一键复制 |
| `news.html` | AI 新闻、GitHub 热门项目、SuperCLUE 模型排名快照 |
| `practice-lab.html` | 练习场独立模块：12 道选择题 + 3 道算法题，独立顶栏与进度栏、Web Worker 代码执行 |
| `stats.html` | 累计笔记、打卡、连续天数、12 周热力图、分类计数 |

统一左侧栏：总览 / AI 动态 / 练习场 / 学习计划 / 术语速查 / Skills 集 / MCP 集 / 打卡统计 / 10 个主线分类 + 慢线；当前页高亮。

写操作：

- 改分类状态 → upsert `category_progress`；
- 勾任务 → upsert `task_progress`；
- 打卡 → 有则删、无则建 `checkin`；
- 写成功后重新拉取对应表并刷新视图。

## 7. 内容同步

`npm run sync`：

1. 扫描 `content/notes/<已知分类>/**/*.md`；
2. gray-matter 解析 frontmatter；标题取 `title` → 首个 H1 → 文件名；
3. markdown-it 渲染 HTML（`html: false`），highlight.js 高亮代码；
4. 生成目录 JSON、摘要、字数、标签；
5. `aida-space data list` 拉取现有 `note` 行；
6. 新文件 `data create`，已有 `data update`，消失的文件 `data delete`；
7. 输出新增 / 更新 / 删除数量。

要求：

- 先发布应用（表已创建）再同步；
- CLI 需已登录（`aida-space whoami` 可用）；
- 同步在当前工作区执行，或用户本机装 CLI 后执行。

## 8. 技能

- 名称：AGI 前哨助手
- 作用：回答「我该学什么、进度如何、某概念在哪篇笔记」；
- 只读，通过 `aida-space data list` 查询 note / progress 表；
- 首版 `personal` 可见范围，避免全公司审核阻塞发布。

## 9. 错误与边界

| 场景 | 处理 |
| --- | --- |
| 数据面 degraded | 顶部提示「离线/只读」，页面不白屏，不用假数据 |
| 表为空 | 各页显示空状态；首页提示先运行 `npm run sync` |
| 笔记不存在 | 显示「笔记不存在或已移除」，给返回分类入口 |
| 搜索无结果 | 空状态 + 关键词建议 |
| 数据表未创建（未发布） | 页面显示明确错误；同步脚本提示先发布 |
| SDK 版本 | 固定在页面里，发布时校验；不拼接版本 |
| 多端并发写 | 后写覆盖；个人使用可接受 |

## 10. 测试与验收

1. `aida-space lint` 通过；
2. 同步脚本在测试数据上 dry-run 正确，发布后实际同步 3 篇；
3. `aida-space data list --table note` 返回 3 条，字段完整；
4. 本地 mock 预览逐页截图：首页、分类、笔记、搜索、计划、术语、统计、移动端；
5. 发布后逐页点击：分类状态、任务勾选、打卡、刷新保持；
6. 搜索「RAG」「embedding」命中；
7. 发布链接可打开（创建人账号）。

## 11. 实施步骤

1. 建工作区与应用 `agent-academy`；
2. 写 schema，`aida-space lint`；
3. 复制内容与设计资源，写同步脚本；
4. 写 7 个页面与共享库，本地 mock 预览；
5. 技能发布（personal）→ 绑定；
6. 提交草稿 → 向用户展示发布 diff 与 summary → 用户确认后发布；
7. 发布后运行同步，验证数据与页面。

## 12. 风险

| 风险 | 应对 |
| --- | --- |
| Space 静态页无法运行 Vue 全局构建 | 保留降级：改用原生 JS 重写视图；先做一页验证 |
| SDK 在非平台环境不可用 | 提供 `?mock=1` 本地预览，不影响线上 |
| 首次发布即生产 | 发布前单独展示 diff 与 summary，取得明确同意 |
| 技能市场鉴权失败 | 用 personal 范围；失败则停在草稿并说明 |
| 表 owner 限制导致他人看不到 | 首版明确告知；多人需求另做授权改造 |
| 同步脚本依赖 CLI 登录态 | 预检 `whoami`，失败给出明确提示 |
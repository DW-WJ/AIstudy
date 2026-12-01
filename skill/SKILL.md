---
name: AGI 前哨助手
description: 查询 AGI 前哨的笔记、分类进度、20 周任务与打卡记录，回答「学什么、学到哪、某概念在哪篇笔记」。只读，不改数据。
---

# AGI 前哨助手

本技能服务于「AGI 前哨」应用。用户问学习内容、进度、笔记位置或打卡情况时，按下面口径查询并回答。

## 数据模型

- `note`：学习笔记。字段：`id`、`path`、`category`、`title`、`summary`、`content`、`html`、`toc`、`tags`、`word_count`、`updated_at`、`synced_at`。
- `category_progress`：分类状态。字段：`id`、`category`、`status`（not_started / in_progress / graduated）、`updated_at`。
- `task_progress`：周任务进度。字段：`id`（如 w01-t1）、`week`、`done`、`updated_at`。
- `checkin`：慢线打卡。字段：`id`（YYYY-MM-DD）、`date`、`created_at`。

## 分类

`llm` LLM 基础、`prompt` 提示词工程、`rag` RAG、`agent` Agent 开发、`skills` Skills、`frontend` 前端、`backend` 后端、`ops` 运维、`fullstack` 全栈。

## 常用查询

```bash
aida-space data list --app agent-academy --table note --size 100
aida-space data list --app agent-academy --table note --where category=rag --size 100
aida-space data list --app agent-academy --table note --where title~=RAG --size 20
aida-space data list --app agent-academy --table category_progress --size 20
aida-space data list --app agent-academy --table task_progress --size 100
aida-space data list --app agent-academy --table checkin --size 400
```

笔记正文较大，列表接口会返回 `content` 与 `html`。回答「概念在哪」时优先用标题、摘要和分类定位，不要整段复述 HTML。

## 进度口径

- 当前周：第一个存在未完成任务的周；全部完成则为第 20 周。
- 阶段：A 地基 1–4 周、B 深化 5–12 周、C 工程 13–16 周、D 合并 17–20 周。
- 连续打卡：从今天（或昨天）向前连续有 `checkin` 记录的天数。
- 分类状态缺省为「未开始」。

## 回答要求

- 先给结论，再列依据：哪一周、哪个分类、哪篇笔记。
- 不臆造：查不到就说没有记录，不要编造笔记或进度。
- 只读：不新增、不修改、不删除；需要改状态或打卡时，引导用户到应用页面操作。
- 涉及笔记内容时给出标题与分类，不输出大段 HTML。
---
title: "BE-02 · SQL 与表设计（路径第 2 步前半）"
summary: "表设计像设计 Excel 工作簿：一张 sheet = 一张表，列名 = 字段（要有类型：文本/数字/日期）， 行 = 一条记录；外键 = 跨 sheet 的 VLOOKUP——「订单表里的 userid 指向用户表的 id」， 保证你不会写出指向不存在用户的订单。ER 图就是给这几张 sheet 画的关系草图。"
date: "2026-11-30T18:09:16"
tags: ["后端"]
---

# BE-02 · SQL 与表设计（路径第 2 步前半）

> 前置知识：速查表口径——**SQL** 是「关系型数据库的查询语言」。你把数据存在过 localStorage / JSON 文件里，
> 本课升级到数据库：数据要**长期存、多人共用、能被查询**，就得先有一张「表结构设计图」。

## 心智模型（一句话比喻）

**表设计像设计 Excel 工作簿**：一张 sheet = 一张表，列名 = 字段（要有类型：文本/数字/日期），
行 = 一条记录；**外键 = 跨 sheet 的 VLOOKUP**——「订单表里的 user_id 指向用户表的 id」，
保证你不会写出指向不存在用户的订单。ER 图就是给这几张 sheet 画的关系草图。

## 机制讲解（从零讲清）

### 第 0 层：SQL 是什么、本课用什么练

SQL（Structured Query Language）分四块，够用即可：

1. **建表改表**（DDL）：`CREATE TABLE` / `ALTER TABLE`
2. **增删改**（DML）：`INSERT` / `UPDATE` / `DELETE`
3. **查**（DQL）：`SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT`
4. **关联查询**：`JOIN`——多表拼成一个结果集

练习环境用 **SQLite**（单文件数据库，装都不用装，Mac 自带 `sqlite3` 命令）；
交互式课程走 [SQLBolt](https://sqlbolt.com/) + [SQLZoo](https://sqlzoo.net/)（2-3 小时过完，均已实测），
表设计参考 [SQLite 文档](https://www.sqlite.org/docs.html)。

### 第 1 层：字段设计三问

每个字段过三问，答不上来就别建：

1. **存什么类型？** TEXT / INTEGER / REAL（金额在真库用 DECIMAL，SQLite 练习可先 INTEGER 单位「分」）
2. **可空吗（NULL）？** 必填项 `NOT NULL`——允许 NULL 的字段查询时处处要判空
3. **要唯一吗？** 用户名 `UNIQUE`——靠数据库兜底，别只靠应用层校验

必备字段（每张表都带）：`id`（主键，自增整数）、`created_at`、`updated_at`。

### 第 2 层：主键与外键

- **主键（PRIMARY KEY）**：一行的身份证号，非空且唯一，通常就是 `id`。
- **外键（FOREIGN KEY）**：子表里指向父表主键的列，如 `answers.user_id → users.id`。
  建了外键约束，数据库会**拒绝**插入指向不存在用户的回答（写入时报错），脏数据进不来。
- 一对多 = 子表加外键；**多对多 = 中间表**（如 问题↔标签：`question_tags(question_id, tag_id)`）。

### 第 3 层：ER 图怎么画

ER 图（Entity-Relationship diagram，实体关系图）三要素：**矩形=实体（表）、菱形=关系、连线标 1:N / M:N**。
实际画的时候简化成「表框 + 关系线」即可——每个表框列字段，线两端标 1 和 N。

### 第 4 层：实战——「问答小应用」表设计实例

先想业务：用户能提问、能回答、问题能打多个标签、能给回答点赞。

```
users（用户）
├── id            INTEGER PK
├── username      TEXT NOT NULL UNIQUE
├── email         TEXT NOT NULL UNIQUE
└── created_at    TEXT NOT NULL

questions（问题）
├── id            INTEGER PK
├── user_id       INTEGER NOT NULL FK → users.id     -- 谁提的
├── title         TEXT NOT NULL
├── body          TEXT NOT NULL
└── created_at    TEXT NOT NULL

answers（回答）
├── id            INTEGER PK
├── question_id   INTEGER NOT NULL FK → questions.id -- 回答哪个问题
├── user_id       INTEGER NOT NULL FK → users.id
├── body          TEXT NOT NULL
└── created_at    TEXT NOT NULL

tags（标签）           question_tags（中间表：问题↔标签 多对多）
├── id  INTEGER PK      ├── question_id  INTEGER FK → questions.id
└── name TEXT UNIQUE    └── tag_id       INTEGER FK → tags.id
                        （联合主键 (question_id, tag_id)，防重复打标）
```

建表语句节选（完整版见上面的字段清单）：

```sql
CREATE TABLE answers (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL REFERENCES questions(id),
  user_id     INTEGER NOT NULL REFERENCES users(id),
  body        TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
```

**为什么这么设计（白板要能说出口）**：回答必须属于某问题 → `question_id` NOT NULL + 外键；
标签复用不重复存 → 标签独立成表 + 中间表表达多对多；用户名全局唯一 → 数据库 `UNIQUE` 兜底。

## ASCII 图（ER 关系）

```
 ┌────────┐ 1      N ┌────────────┐ N      1 ┌────────┐
 │ users  │─────────<│ questions  │>─────────│  tags  │
 └────────┘          └────────────┘          └────────┘
    │ 1                   │ 1                    ▲ N
    │                     │ N                ┌────┴─────────┐
    │ N                   │ N                │ question_tags│
    ▼                     ▼                  │ (中间表)      │
 ┌─────────┐        ┌──────────┐             └────┬─────────┘
 │ answers │        │ (questions)               │ 1
 └─────────┘        └──────────┘                 │ N
   │ 1                                          │
   │ N                                     (questions)
   ▼
 (users)  —— answers 也带 user_id 指回 users（谁答的）

 读法：一个用户 1:N 个问题；一个问题 1:N 个回答；
      问题与标签 M:N，靠 question_tags 中间表落地成两个 1:N。
```

## 例题

**例 1：写入 → 关联查询（JOIN 的输入输出）**

- 输入（两条 INSERT 后）：
  `SELECT q.title, u.username FROM questions q JOIN users u ON q.user_id = u.id ORDER BY q.id DESC LIMIT 1;`
- 输出：
  | title | username |
  |---|---|
  | 什么是 embedding？ | duanmk |
- 要点：`ON q.user_id = u.id` 就是外键关系在 SQL 里的兑现；不 JOIN 只能拿到 `user_id=1`，还得再查一次。

**例 2：多对多查询——「打了 AI 标签的问题」**

- 输入：
  `SELECT q.title FROM questions q JOIN question_tags qt ON q.id = qt.question_id JOIN tags t ON qt.tag_id = t.id WHERE t.name = 'AI';`
- 输出：所有带 `AI` 标签的问题标题列表。
- 要点：多对多永远是「主表 → 中间表 → 目标表」两跳 JOIN。

**例 3：外键兜底——脏数据写不进去**

- 输入：`INSERT INTO answers (question_id, user_id, body) VALUES (9999, 1, '占位');`（问题 9999 不存在）
- 输出：SQLite 报 `FOREIGN KEY constraint failed`，**插入被数据库拒绝**。
- 对照：没有外键约束时，这条回答会成为「孤儿数据」，页面 JOIN 时凭空消失又查不出原因。

## 常见坑

1. **一个大宽表存所有东西**：把回答、标签、点赞全塞进 questions 一张表——更新异常、空间浪费，
   改个用户名要全表 UPDATE。**一个事实只存一处**（用户信息只在 users）。
2. **字符串当关联键**：用用户名而不是 `user_id` 关联——改个名全库关联断裂；关联永远用 id。
3. **中间表不设联合主键**：`(question_id, tag_id)` 不去重，同一标签能重复打 N 次。
4. **忽略 NOT NULL**：允许一堆 NULL，查询时 `WHERE col IS NOT NULL` 写到吐；能必填就 NOT NULL。
5. **跳过练习直接让 AI 建表**：SQLBolt/SQLZoo 2-3 小时的手感是第 2 步验收的地基，没手感设计不出好表。

## 自检 3 问

1. 「问题和标签」是什么关系？用什么落地？画在 ER 图上长什么样？
2. 外键约束拦住的典型脏数据是什么？没有它会发生什么？
3. 白板题：为什么 `answers` 表里既有 `question_id` 又有 `user_id`？各表达什么关系？

<details>
<summary>点击查看答案</summary>

1. 多对多（M:N）：一个问题多个标签，一个标签多个问题。落地用中间表 `question_tags(question_id, tag_id)`，
   联合主键去重。ER 图上：questions 1—N 中间表 N—1 tags。
2. 指向不存在父行的子数据，如 `answers.question_id=9999` 而问题 9999 不存在。
   没有外键它就是孤儿数据：页面 JOIN 不出来、统计对不上、且没人报错。
3. `question_id` 表达「回答 ↔ 问题」的 N:1（回答属于哪个问题）；`user_id` 表达「回答 ↔ 用户」的 N:1
   （谁写的回答）。一个表可以挂多个外键，每条线一个关系。

</details>

## 对应路线

- **ROADMAP 后端路径第 2 步「数据库」前半**：SQL 过一遍（[SQLBolt](https://sqlbolt.com/) +
  [SQLZoo](https://sqlzoo.net/) 交互式练习，均已实测）→ 表设计。
- 本课验收的前半：**白板画 ER 图**——上面那张问答应用 ER 图要能 10 分钟内重画出来并说清每个外键的理由。
- 资料：[SQLite 文档](https://www.sqlite.org/docs.html)（练表设计先用它，轻量，已实测）。
- 衔接：索引与慢查询（第 2 步后半）见 [03-索引与慢查询.md](03-索引与慢查询.md)；
  毕业检验（第 6 步）要求「独立设计一个小应用的表结构 + API 契约」，本课的问答表就是样板。

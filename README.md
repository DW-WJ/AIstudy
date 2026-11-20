# AIstudy · 学习空间总览

段铭锟的个人学习空间。**技术按分类划分学习，最终合并统一为综合能力。**

## 分类地图（9 类，都要学）

| 分类 | 定位 | 计划 | 阶段 | 状态 |
|---|---|---|---|---|
| LLM 基础 | 所有 AI 分类的公共前置 | [plans/llm-basics.md](plans/llm-basics.md) | A | 已毕业 |
| 提示词工程 | 与模型对话的方法论 | [plans/prompt-engineering.md](plans/prompt-engineering.md) | A | 进行中 · 课 1-5 完成 |
| RAG | 检索增强，让模型用上私有知识 | [plans/rag.md](plans/rag.md) | B | 未开始 |
| Agent 开发 | 规划-执行-反思的自主应用 | [plans/agent-dev.md](plans/agent-dev.md) | B | 未开始 |
| Skills | Agent 能力的封装与触发 | [plans/skills.md](plans/skills.md) | B | 未开始 |
| 前端 | 已有底子 → 进阶 + AI 应用 UI 差异化 | [plans/frontend.md](plans/frontend.md) | 贯穿 | 未开始 |
| 后端 | API / 数据 / 鉴权的服务端能力 | [plans/backend.md](plans/backend.md) | C | 未开始 |
| 运维 | Linux / Docker / CI/CD / 部署 | [plans/devops.md](plans/devops.md) | C（轻量早鸟穿插） | 未开始 |
| 全栈 | 前端+后端+运维+AI 的合并载体 | [plans/fullstack.md](plans/fullstack.md) | D | 未开始 |

### 贯穿两线（非技术分类）

- **CS 硬基础**（慢线，每天 30 分钟）：[plans/cs-foundation.md](plans/cs-foundation.md)
- **职场提升**（产出线，每周至少 1 条产出）：[plans/career.md](plans/career.md)

## 学习顺序（阶段）

| 阶段 | 周期 | 内容 |
|---|---|---|
| A · AI 地基 | 第 1-4 周 | LLM 基础 → 提示词工程 |
| B · AI 深化 | 第 5-12 周 | RAG → Agent 开发 → Skills |
| C · 工程补齐 | 第 13-16 周 | 后端 → 运维深入（Docker 基础第 2 周起轻量穿插） |
| D · 合并统一 | 第 17-20 周 | 全栈 capstone → 统一能力档案 |
| 贯穿 | 全程 | 前端进阶、CS 慢线、产出线 |

阶段不倒置：没有 LLM 基础不动 Agent，前后端未齐不开 capstone。

## 合并统一机制

每个分类计划末尾都有「合并去向」，回答一个问题：**这个分类学完后，什么成果汇入统一层？**

1. **分类毕业** = 计划内产出齐 + 检验通过 → 把上表状态改为「已毕业」
2. **毕业产出汇总到 `outputs/synthesis/`**：
   - `skills-matrix.md` — 统一能力矩阵（每分类：掌握度 + 代表产出链接）
   - 综合 capstone — `projects/fullstack/capstone/`，把各分类串成一个完整应用
   - 统一叙事 — 简历 / 毕设里跨分类的整体表述
3. 全栈分类本身就是前端 + 后端的合并载体；AI 四类（LLM 基础 / 提示词 / RAG / Agent+Skills）在 capstone 里合体

## 目录说明

```
AIstudy/
├── README.md          ← 本文件：分类地图、阶段、合并机制
├── ROADMAP.md         ← 20 周路线 + 每类资料清单 + 当前位置（先看这个）
├── package.json       ← 唯一启动入口：npm run <名字>
├── plans/             ← 每分类一个计划文件（低频修改）
├── weeks/             ← 每周任务文件 week-NN.md（每周新建）
├── notes/<分类>/      ← 学习笔记按分类归档
├── projects/<分类>/   ← demo 按分类归档
└── outputs/
    ├── synthesis/     ← 统一层：能力矩阵、统一叙事
    ├── resume/        ← 简历条目
    └── thesis/        ← 毕设选题与文献素材
```

## 启动约定

根目录 `package.json` 是唯一启动入口。**每新增一个可运行项，同步在 `scripts` 加一条**（TS 版用原名，Python 版加 `:py` 后缀）：

```bash
npm run                # 列出所有可用命令
npm run lc1            # 跑 TS 版
npm run lc1:py         # 跑 Python 版
npm run hello-llm -- 你的问题   # 带参数
```

分层约定：需要密钥的 Node 项目（如 hello-llm）自带 `.env`，根脚本用 `--env-file-if-exists` 按路径加载——**密钥只放各项目 `.env`，package.json 不含密钥**；练习题无密钥，直接进根 `scripts`。失败时 npm 透传非零退出码，「FAIL 就是没做完」机器也能判断。

## 语言策略（2026-11-05 定）

目标岗位：**AI 应用开发**。语言按「目标相关性 × 边际成本 × 市场回报」筛选，不按收藏清单学。

| 语言 | 判定 | 用在哪 |
|---|---|---|
| TypeScript/JS | **主语言，持续深挖** | 前端、Node 后端、AI demo 脚本、全栈 capstone |
| Python | **副语言，阶段 B 起** | RAG / Agent / embedding 生态，1-2 周到生产力 |
| Java | 不学 | 仅国内后端岗需要，目标是 AI 应用开发 |
| Go / Rust | 不学 | 与当前 9 个分类无交集，机会成本过高 |

规则：
- 新语言必须先过三关：直接服务阶段目标？现有语言覆盖不了？边际成本 < 预期回报？
- 概念（并发、类型系统、内存）比语法可迁移，学语言顺带学概念，不为语法学语法

## 硬规则

- 阶段顺序不倒置，分类可并行轻量推进但不可跳阶段
- 慢线（CS）不断更：允许学得少，不允许停
- **主线为主，慢线日结日清**：会话开头先查慢线作业（以 `npm run` / recall 结果为准，机器可判），未完成先催、完成再推主线；连续 2 天未动慢线，当次会话先停主线补慢线
- 没有输出不算学过：每分类必须留下 notes 或 projects
- 平庸选题零容忍：毕设素材一律避开「XX 系统设计与实现」式题目

## 当前状态

- 2026-11-20：阶段 A 第 3 周，路线与资料总览见 [ROADMAP.md](ROADMAP.md)
- 2026-11-05：结构重构为分类制，进入第 1 周（LLM 基础起步，见 [weeks/week-01.md](weeks/week-01.md)）

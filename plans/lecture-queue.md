# 课程讲义队列（定时批量生成用）

每次运行产出第一个 `[ ]`：按主题写讲义到指定路径 → 勾选并标日期 → 报告剩余数。
**风格硬要求**：心智模型（一句话比喻）→ 机制逐行 → ASCII 图 → 例题 ≥2（带输入输出）→ 常见坑 → 自检 3 问（附答案）。
面向零基础；只引用 [ROADMAP.md](../ROADMAP.md) 已核实的链接，不编造；全部中文。

## 队列（阶段 B 三类，13 课）

- [x] RAG-01 embedding 与向量检索 → `notes/rag/01-embedding与向量检索.md`（2026-11-28 产出，138 行）
- [x] RAG-02 向量库与 Chroma 上手 → `notes/rag/02-向量库与chroma.md`（131 行）
- [x] RAG-03 分块策略与实验设计 → `notes/rag/03-分块策略.md`（126 行）
- [x] RAG-04 检索质量与混合检索 → `notes/rag/04-检索质量与混合检索.md`（131 行）
- [x] RAG-05 引用溯源与降级 → `notes/rag/05-引用溯源与降级.md`（128 行）
- [x] Agent-01 function calling 协议 → `notes/agent-dev/01-function-calling.md`（2026-11-28 产出，169 行）
- [x] Agent-02 编排模式：workflow vs agent → `notes/agent-dev/02-编排模式.md`（135 行）
- [x] Agent-03 规划-执行-反思与失败自恢复 → `notes/agent-dev/03-规划执行反思.md`（136 行）
- [x] Agent-04 human-in-the-loop 与安全边界 → `notes/agent-dev/04-人机协同与安全.md`（143 行）
- [x] Agent-05 多 Agent 编排与会话记忆 → `notes/agent-dev/05-多agent与记忆.md`（133 行）
- [x] Skills-01 SKILL.md 规范与触发词设计 → `notes/skills/01-skillmd规范与触发词.md`（2026-11-28 产出，205 行）
- [x] Skills-02 渐进式披露与脚本能力 → `notes/skills/02-渐进披露与脚本.md`（157 行）
- [x] Skills-03 测试、发布与质量 → `notes/skills/03-测试发布与质量.md`（151 行）

## 进度

- 2026-11-28 全天三路并行产出：**第一批 13/13 清空**（RAG 654 行 + Agent 716 行 + Skills 513 行 = 1883 行）

## 追加批次（2026-11-28 第二批，16 课）

后端 6 课：
- [x] BE-01 API 设计与统一响应 → `notes/backend/01-api设计与统一响应.md`（2026-11-28 产出，168 行）
- [x] BE-02 SQL 与表设计 → `notes/backend/02-sql与表设计.md`（176 行）
- [x] BE-03 索引与慢查询 → `notes/backend/03-索引与慢查询.md`（147 行）
- [x] BE-04 鉴权：Session / JWT / OAuth → `notes/backend/04-鉴权三件套.md`（163 行）
- [x] BE-05 服务端框架 Express → `notes/backend/05-express服务端框架.md`（171 行）
- [x] BE-06 缓存 Redis 与消息队列入门 → `notes/backend/06-缓存与消息队列.md`（168 行）

运维 5 课：
- [x] OPS-01 Linux 基础：shell / 权限 / 进程 → `notes/devops/01-linux基础.md`（2026-11-28 产出，129 行）
- [x] OPS-02 Docker 三件套 → `notes/devops/02-docker三件套.md`（159 行）
- [x] OPS-03 CI/CD：GitHub Actions → `notes/devops/03-cicd与github-actions.md`（155 行）
- [x] OPS-04 云部署全流程 → `notes/devops/04-云部署全流程.md`（136 行）
- [x] OPS-05 可观测：日志 / 监控 / 健康检查 → `notes/devops/05-可观测入门.md`（134 行）

前端 AI UI 专项 5 课：
- [x] UI-01 流式渲染 → `notes/frontend/ai-ui/01-流式渲染.md`（2026-11-28 产出，148 行）
- [x] UI-02 中断与重试 → `notes/frontend/ai-ui/02-中断与重试.md`（148 行）
- [x] UI-03 引用溯源展示 → `notes/frontend/ai-ui/03-引用溯源展示.md`（147 行）
- [x] UI-04 错误态与空态设计 → `notes/frontend/ai-ui/04-错误态与空态.md`（138 行）
- [x] UI-05 对话管理 → `notes/frontend/ai-ui/05-对话管理.md`（148 行）

## 总进度

- 2026-11-28：**第二批 16/16 清空**（后端 993 行 + 运维 713 行 + 前端 AI UI 729 行 = 2435 行）
- 累计：**29 课 / 4318 行**，队列全清

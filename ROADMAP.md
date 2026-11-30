# ROADMAP · 20 周学习路线与资料总览

一页看全：**什么阶段学什么、每步怎么走、每块用什么资料、现在学到哪**。
每类的完整计划（产出 / 检验 / 合并去向）在 [plans/](plans/)，每周任务在 [weeks/](weeks/)，本文件是「路线 + 路径 + 资料」的总览。
路线正文里出现的英文词，先到下面速查表对一遍；查不到的直接问教练。

## 术语速查（零基础先读这个）

### A. AI 编程工具——「模型是发动机，工具是车」

ChatGPT、DeepSeek 这类是**模型**（发动机）；Cursor、Qoder、WorkBuddy 这类是**工具**（车），车里装着发动机替你干活。

| 工具 | 人话解释 |
|---|---|
| **Cursor** | AI 代码编辑器（VS Code 改造版），在写代码的窗口里直接让 AI 改代码 |
| **Qoder** | 你正在用的这个桌面 AI 编程助手：能读写整个项目目录、跑命令、联网查资料，像一个住在电脑里的结对程序员 |
| **WorkBuddy** | 你本机的 AI 助手平台，偏日常助理向：装技能、跑自动化任务、带人格设定 |
| **DeepSeek（你写的 dsh）** | 国产大模型厂商及它的模型。注意它和上面三个不是一类——它是发动机，不是车 |

### B. 平台概念——你每天在点的东西

| 概念 | 人话解释 |
|---|---|
| **对话** | 你和 AI 的一轮连续交流。AI 记得住这个对话里说过的话，**新开对话 = 失忆重来** |
| **工作区（workspace）** | AI 被授权读写的一块项目目录。AI 只在工作区里干活，不乱碰外面的文件——本 AIstudy 文件夹就是一个工作区 |
| **插件（plugin）** | 给工具加功能的扩展包，装一个往往带来一组能力 |
| **Skill（技能）** | 一份叫 `SKILL.md` 的**说明书文件**：教 AI「遇到某类任务按这个流程干」。平时只占一行描述，触发词命中才整份加载——省上下文。比如「写毕业论文」触发论文自查技能 |
| **MCP** | AI 连接外部服务的**通用插座标准**（类比 USB 插头）：一个服务实现一次，所有支持 MCP 的工具都能插上用 |
| **Agent（智能体）** | 能自己转圈的 AI：**规划 → 调工具 → 看结果 → 再行动**，循环直到任务完成，中途不用你每步指挥 |
| **Skill vs MCP** | 一句话分清：MCP 是**插头**（连外部服务的），Skill 是**操作手册**（教 AI 干活流程的） |

### C. 路线正文里的技术词（按第一次出现的顺序）

| 术语 | 人话解释 |
|---|---|
| **LLM** | 大语言模型，ChatGPT / DeepSeek 背后的那个「模型」 |
| **token** | 模型的计量单位（约 1 个汉字 ≈ 1-2 个 token），按 token 计费——你的 hello-llm 跑一次 78 tokens 就是这么算的 |
| **prompt / 提示词** | 你发给模型的指令文本。提示词工程 = 把指令写得又准又稳 |
| **流式 / SSE** | 模型一边生成一边吐字，网页逐字显示，不用等整段生成完 |
| **API** | 程序调用程序的正式接口。「调 API」= 让你的代码去请求别人的服务器 |
| **function calling / 工具调用** | 模型回复「我要查天气」→ 程序真去查 → 把结果塞回给模型。Agent 的发动机 |
| **embedding（向量化）** | 把一段文字变成一串数字坐标，语义相近的坐标离得近 |
| **向量库** | 存这些坐标、并能快速找「离它最近的几个」的数据库（RAG 的仓库） |
| **RAG** | 先翻资料再回答的开卷考试：检索 → 塞进上下文 → 模型照着答，还能标引用 |
| **SQL / 索引** | 关系型数据库的查询语言；索引是给查询修的高速路 |
| **RESTful API** | 后端接口的通用设计风格（用 URL + 动词表达操作） |
| **JWT / Session / OAuth** | 鉴权三件套：登录之后，服务器怎么认出「这次请求还是你」 |
| **Docker** | 把应用和它需要的环境打包成一个集装箱，搬到哪台机器都能原样跑起来 |
| **CI/CD** | 你一提交代码，机器自动测试、自动部署的流水线 |
| **capstone** | 毕业大作业——本空间阶段 D 的全栈完整应用 |
| **few-shot** | 在指令里给几个例子让模型照葫芦画瓢 |
| **frontmatter** | markdown 文件开头 `---` 包起来的一段元数据（Skill 的名字、触发词就写在那） |
| **提示注入** | 坏人把指令藏在网页/文档里，骗 AI 读到后照办——RAG/Agent 防御的重点 |
| **human-in-the-loop** | 关键一步（花钱、删东西、发消息）先停下来问人，人点头才继续 |

## 资料使用规则

- **三层结构**：官方文档（当字典查，不通读）→ 动手材料（跟着跑一遍）→ 本空间 `notes/`（用自己的话写才算学会）
- **路径即验收**：每个分类的路径每步都带「验收」——做不出验收动作就别走下一步
- **新资料先过三关**：直接服务阶段目标？现有资料覆盖不了？边际成本 < 预期回报？过不了不进清单
- 标注「浏览器」的链接有反爬，复制到浏览器打开；标「已实测」的是写这份文档时验证过可访问的

## 时间轴

| 阶段 | 周期 | 主线顺序 | 阶段出口 |
|---|---|---|---|
| A · AI 地基 | 第 1-4 周 | LLM 基础 → 提示词工程 | 两类毕业 |
| B · AI 深化 | 第 5-12 周 | RAG → Agent 开发 → Skills | 三类毕业 + 毕设选题候选 |
| C · 工程补齐 | 第 13-16 周 | 后端 → 运维深入 | API 上线 + 部署跑通 |
| D · 合并统一 | 第 17-20 周 | 全栈 capstone | 能力矩阵 + 可部署完整应用 |
| 贯穿 | 全程 | 前端进阶 · CS 慢线（每天 30min）· 产出线（每周 ≥1 条） | 不断更即达标 |

---

## 阶段 A · AI 地基（第 1-4 周）

### LLM 基础 ✅ 已毕业（第 1-2 周，路径留作回顾）

**路径（5 步，已全部走完）**
1. **协议**：Chat Completions 请求/响应结构、messages 三种角色 → ✅ 能脱稿复述
2. **成本**：token 与计费，估算一次调用多少钱 → ✅ 口试通过
3. **参数**：temperature / top_p / max_tokens 的实际影响 → ✅
4. **流式**：SSE 原理 + `hello-llm` 实测（1.4s / 78 tokens）→ ✅
5. **边界**：什么靠 prompt 解决、什么必须换方案 → ✅ 毕业 + 2026-11-17 收尾抽查（首块 role / 末块 finish_reason）通过

**资料**
- [OpenAI Platform 文档](https://platform.openai.com/docs) —— 协议的事实标准参考（浏览器）
- [Anthropic Platform 文档](https://platform.claude.com/docs) —— 同一套协议的第二参考，交叉对照（已实测）
- [MDN · EventSource](https://developer.mozilla.org/en-US/docs/Web/API/EventSource) —— SSE 的浏览器端标准，以后做流式 UI 回来查（已实测）
- 本空间：[notes/llm-basics/notes.md](notes/llm-basics/notes.md) + `projects/llm-basics/hello-llm/`

### 提示词工程 ✅ 已毕业（2026-11-30 收口；路径留作回顾）

**路径（8 步，走到第 6 步）**
1. **指令分层与格式纪律** → ✅ 课 1，笔记 [01](notes/prompt-engineering/01-指令分层与格式纪律.md)
2. **结构化输出与保证阶梯** → ✅ 课 2，笔记 [02](notes/prompt-engineering/02-结构化输出与保证阶梯.md)
3. **few-shot 示例设计** → ✅ 课 3（并入 02/03 笔记）
4. **上下文工程**：窗口管理、信息排布、防注入 → ✅ 课 4，笔记 [03](notes/prompt-engineering/03-上下文工程.md)
5. **评测意识**：定指标 → 基准集 → 单变量 → 记录 → ✅ 课 5，笔记 [04](notes/prompt-engineering/04-评测意识.md)（v1→v2 格式违规率 100%→0%）
6. **实验三连（本周）**：`npm run prompt-lab` / `fewshot` / `context-lab` 各跑一轮，数据追加进 04 笔记 → 验收：三个脚本输出可复现、结论能说清
7. **毕业检验**：拿一个真实杂乱文本任务，优化前后输出对比有记录、能说清为什么变好 → 验收：数字进笔记
8. 检验通过 → README 状态表改**已毕业**；patterns 清单汇入阶段 B 的 Skills / Agent

**资料**
- [Anthropic 提示工程文档](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview) —— **主教材**，按主题查（已实测）
- [OpenAI Prompt Engineering 指南](https://platform.openai.com/docs) —— 同一方法论的另一种表述，对照读（浏览器）
- [DeepLearning.AI · ChatGPT Prompt Engineering for Developers](https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/) —— 免费短课，没系统上过课就先用它建立框架（已实测）
- [OWASP · LLM Top 10](https://owasp.org/www-project-top-10-for-large-language-model-applications/) —— 提示注入等风险的权威清单，防注入一节的出处（已实测）
- 本空间：[notes/prompt-engineering/](notes/prompt-engineering/) 四课笔记 + `projects/prompt-engineering/prompt-lab/`（v1→v2 评测数据）

---

## 阶段 B · AI 深化（第 5-12 周）

### RAG 未开始（第 5-7 周）

**路径（6 步）**
1. **概念 · embedding**：动手把本空间 10 段笔记向量化，画一张「最近邻」小图 → 验收：白板解释「坐标近 = 语义近」、余弦相似度在量什么
2. **向量库**：Chroma 走通存 → 嵌入 → top-k 查询三件套 → 验收：能说清 collection / embedding / query 各是什么
3. **分块实验**：同一份文档切 200 / 500 / 1000 三档，同一组问题各查一遍 → 验收：能答「chunk 大小对结果的影响」并附实验记录（**这一步就是毕业检验的一半**）
4. **检索质量**：关键词 + 向量混合检索，建 10 条 golden set 量召回 → 验收：数字进 `notes/rag/`
5. **溯源与降级**：答案带引用；无关问题诚实说不知道 → 验收：喂无关问题不瞎编
6. **毕业产出**：`rag-mini`——基于毕设文献的问答 demo（带引用展示）→ README 改已毕业；API 化留给阶段 C

**资料**
- [Chroma 仓库](https://github.com/chroma-core/chroma) —— **动手主力**，先轻量后规模（文档站要登录，读仓库 README）
- [RAG 原论文](https://arxiv.org/abs/2005.11401) —— 读摘要 + intro 即可，20 分钟搞清这个领域的起点（已实测）
- [Pinecone Learn](https://www.pinecone.io/learn/) —— 向量检索概念的免费系统课，第 1 步的理论配菜（已实测）
- [Hugging Face Learn](https://huggingface.co/learn) —— embedding 动手课程
- 本空间：`notes/rag/`（分块与检索实验记录归档处）

### Agent 开发 未开始（第 8-10 周）

**路径（7 步）**
1. **工具调用协议**：读 Anthropic tool-use 文档，手写一个「查天气」最小例子 → 验收：能画出「模型说要调 → 程序执行 → 结果回填」的完整时序（你已有的 finish_reason: tool_calls 知识就是这一步的入口）
2. **编排模式**：精读 Building effective agents → 验收：给一个需求能判断「该用 workflow 还是 agent」并说出理由
3. **规划-执行-反思**：ReAct 循环 + 失败自恢复——给 agent-demo 注入一个必失败步骤 → 验收：agent 自己绕过，不靠人兜底（**毕业检验核心**）
4. **人机协同**：危险操作前暂停等确认 → 验收：花钱 / 删东西类操作必经人工点头
5. **多 Agent 与记忆**：串行/并行编排、会话状态管理 → 验收：两个 agent 分工完成一个任务
6. **安全边界**：用 OWASP 清单做提示注入攻防 → 验收：注入诱饵测试通过
7. **毕业产出**：`agent-demo`（2-3 个工具 + 失败自恢复 + 危险操作确认）→ README 改已毕业；选题候选随手记 `outputs/thesis/ideas.md`

**资料**
- [Building effective agents（Anthropic）](https://www.anthropic.com/engineering/building-effective-agents) —— **第 2 步主读**：workflow 五模式 + 何时才需要 agent，本阶段第一篇必读（已实测）
- [Anthropic tool-use 文档](https://platform.claude.com/docs/en/build-with-claude/tool-use/overview) —— 第 1 步实操手册（已实测）
- [Model Context Protocol](https://modelcontextprotocol.io/) —— 工具接入的行业标准，第 1 步走通后扩展
- [ReAct 论文](https://arxiv.org/abs/2210.03629) —— 规划-执行-反思的源头，读摘要即可（已实测）
- [OWASP · LLM Top 10](https://owasp.org/www-project-top-10-for-large-language-model-applications/) —— 第 6 步的攻击清单
- 本空间：`notes/agent-dev/`（「何时用工作流、何时用自主 Agent」的判断笔记）

### Skills 未开始（第 10-12 周）

**路径（7 步）**
1. **读规范**：`anthropics/skills` 仓库里的 spec（规范）+ template（模板）→ 验收：能默写 SKILL.md frontmatter 必填两字段（name / description）
2. **抄作业**：精读 3 个官方示例 skill → 验收：说出触发词设计的取舍（宽触发 vs 误触发）
3. **写第一个**：结合真实场景（论文自查 / 跨境电商工具）→ 验收：真实表述下稳定触发、不误触发
4. **渐进式披露**：主文件精简，细节放 reference 按需加载 → 验收：主 SKILL.md 保持一页内，细节外链
5. **边界与脚本**：危险操作怎么约束 + skill 内可执行脚本 → 验收：危险操作被约束挡住
6. **测试与发布**：一组测试 prompt 测触发率、版本管理 → 验收：换会话仍能正确执行
7. **毕业产出**：自写 2-3 个实用 skill → README 改已毕业；多个 skill 组合就是 capstone 的能力货架

**资料**
- [anthropics/skills 仓库](https://github.com/anthropics/skills) —— **官方示例 + spec 规范 + template 模板**三合一，第 1-2 步全靠它（已实测）
- [agentskills.io](https://agentskills.io/) —— Agent Skills 开放标准，第 1 步读规范原文
- [创建自定义 Skills 指南](https://support.claude.com/en/articles/12512198-creating-custom-skills) —— 官方上手文档，第 3 步照着写
- 本空间：`notes/skills/`（触发词设计与常见失败模式）

---

## 阶段 C · 工程补齐（第 13-16 周）

### 后端 未开始（第 13-15 周）

**路径（6 步）**
1. **API 设计**：RESTful、统一响应结构、错误码——先纸面设计 rag-mini / hello-llm 的 API 契约 → 验收：契约能被前端直接照着写，不用来回问
2. **数据库**：SQL 过一遍（SQLBolt + SQLZoo）→ 表设计、索引、慢查询 → 动手：hello-api 的表结构 → 验收：白板画 ER 图、说得出「为什么给这列建索引」
3. **鉴权闭环**：Session / JWT / OAuth 流程与取舍 → 动手：登录-鉴权-登出完整闭环 → 验收：白板讲清三者什么时候选哪个
4. **服务端框架**：Express 起步（进阶看 NestJS），Node + TS 全栈一鱼三吃 → 动手：hello-api 骨架 → 验收：CRUD + 鉴权全部跑通
5. **进阶入门**：Redis 缓存、消息队列的适用场景 → 验收：能说出「什么问题才需要上缓存 / 队列」，不为了用而用
6. **毕业产出**：独立设计一个小应用的表结构 + API 契约；把 rag-mini 包成 API → README 改已毕业

**资料**
- [Express 官方文档](https://expressjs.com/) —— 第 4 步主力框架（已实测）
- [Node.js API 文档](https://nodejs.org/docs/latest/api/) —— 内置能力字典，查 fs / http / stream 用（已实测）
- [NestJS](https://nestjs.com/) —— 进阶选读：企业级 Node 框架，学 Express 后再看（已实测）
- [SQLBolt](https://sqlbolt.com/) + [SQLZoo](https://sqlzoo.net/) —— 第 2 步交互式 SQL 练习，2-3 小时过完（均已实测）
- [SQLite 文档](https://www.sqlite.org/docs.html) —— 练表设计先用它，轻量（已实测）
- [JWT 入门](https://jwt.io/introduction) + [OAuth 2.0](https://oauth.net/2/) —— 第 3 步鉴权两件套（已实测）
- [MDN · HTTP 状态码](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status) —— 错误码字典（已实测）
- [Redis 开发文档](https://redis.io/docs/latest/develop/) —— 第 5 步缓存实践（已实测）

### 运维 未开始（第 15-16 周；Docker 早鸟已决定暂缓至本阶段前启动）

**路径（5 步）**
1. **Linux 基础**：shell、文件权限、进程管理 → 验收：在终端独立完成「起进程、看日志、改权限」三件事
2. **Docker 三件套**：跟着 Docker Learn 跑完 containers 路径 → 镜像 / 容器 / compose → 动手：把一个 demo 容器化 → 验收：**别人机器上一条命令跑起来**
3. **CI/CD**：GitHub Actions 写一条流水线 → 动手：测试绿灯自动部署一次 → 验收：CI 绿灯全自动，人工零介入
4. **云部署**：一台云主机从零到上线全流程 → 验收：公网 URL 能打开你的应用
5. **可观测**：日志、监控、健康检查入门 → 验收：应用挂了知道去哪看错、怎么发现

**毕业产出**：`projects/devops/` 一个上线的容器化 demo + `notes/devops/` 部署 runbook——**别人照 runbook 能把你的项目跑起来**。

**资料**
- [Docker Learn 学习路径](https://docs.docker.com/learn/paths/) —— **第 2 步主力**，浏览器内动手练，从「Get started with Docker containers」进（已实测）
- [GitHub Actions 文档](https://docs.github.com/en/actions) —— 第 3 步流水线手册（已实测）
- [12-Factor App](https://12factor.net/) —— 部署配置的十七条军规，阶段 C/D 反复回来对（已实测）
- 本空间：`notes/devops/` runbook（照着跑能复现才算会）

---

## 阶段 D · 合并统一（第 17-20 周）

### 全栈 capstone 未开始

**前置**：前端、后端、运维、RAG / Agent 各达「产出齐」状态才开——先对着 README 状态表盘一遍。

**路径（5 步）**
1. **前置盘点**：五类产出逐个核对 → 验收：README 状态表没有「进行中」的欠账
2. **端到端闭环**：鉴权 + 前后端联调 + 环境配置管理 → 验收：从克隆仓库到跑通全链路 ≤ 30 分钟
3. **架构取舍**：逻辑放前端还是后端、AI 调用放哪层 → 验收：白板画完整架构，每个取舍都能说出为什么
4. **Capstone 四件套**：流式对话前端 + API/数据/鉴权后端 + RAG 或 Agent 能力 + Docker/CI 部署上线 → 验收：可演示、可部署
5. **收口**：借 capstone 盘点各分类掌握度，写 `outputs/synthesis/skills-matrix.md` 能力矩阵 → 直接支撑简历与毕设

**资料**：不再引新书——**用前面各阶段的资料回查**；白板表达不够时补：
- [System Design Primer](https://github.com/donnemartin/system-design-primer) —— 系统设计速查，GitHub 星标最高的免费教材
- [12-Factor App](https://12factor.net/) —— 环境配置管理对照清单（已实测）

---

## 贯穿两线

### 前端 贯穿（已有底子 → 进阶 + AI 应用 UI 差异化）

**路径（5 步，由 demo 驱动，不按周）**
1. **框架深打**：Vue 3 组合式 API 或 React 选一深入，另一个保持会用 → 验收：深的那门能讲清响应式原理
2. **构建工程化**：Vite、代码分割、依赖治理 → 验收：首屏加载有数字、包体积有意识
3. **性能**：渲染优化、Core Web Vitals → 验收：demo 跑出达标的 Core Web Vitals
4. **设计系统**：组件库思维、令牌化 → 验收：demo 用统一 token 而不是散落的硬编码
5. **AI 应用 UI 专项（差异化核心）**：流式渲染 → 中断/重试 → 引用溯源展示 → 错误态与空态 → 对话管理——**每个 AI demo 都练这一套** → 验收：界面达到可演示水准、能讲清交互设计取舍

**资料**
- [Vue 官方文档](https://vuejs.org/) 或 [React 官方文档](https://react.dev/) —— 深入其一（均已实测）
- [Vite 文档](https://vitejs.dev/) —— 构建工程化（已实测）
- [web.dev](https://web.dev/) —— Core Web Vitals 与性能优化
- [Vercel AI SDK 文档](https://ai-sdk.dev/docs) —— TS 栈做流式聊天 UI 的现成轮子，第 5 步直接用（已实测）

### CS 慢线 贯穿（每天 30 分钟，允许学得少，不允许停）

**节奏**：每类 = 看 1 题套路（笔记）→ 独立做 2 题（双语言 + recall 默写）→ 周末白板复述，说不出的回炉。

**路径（10 个模块）**
1. **数组/链表** ✅ —— 六套路（哈希 / 双指针 / 滑窗 / 反转 / 快慢 / dummy），LC1 / 217 / 141 / 21 / 167 / 209；当前在收口判定
2. **哈希表** ← 下一个开题（套路 1 题 + 独立 2 题）
3. **栈/队列** → 4. **二叉树** → 5. **图（BFS/DFS）** → 6. **排序与搜索** → 7. **动态规划入门**
8. **计算机网络**：分层模型 → TCP 握手/挥手 → HTTP/HTTPS → DNS → 输入 URL 到页面呈现全流程 → 验收：画一次 HTTPS 请求完整链路图
9. **操作系统**：进程/线程与调度 → 内存管理 → 文件系统 → IO 多路复用 → 验收：白板答「进程崩溃为什么不带走别人」
10. **系统设计入门**：负载均衡 → 缓存 → 消息队列 → 分库分表 → CAP → 经典题 → 验收：每两周 1 道白板题，限时 30 分钟

**资料**
- [LeetCode 中文站](https://leetcode.cn/) —— 刷题主战场（已实测）
- [labuladong 的算法笔记](https://labuladong.online/) —— 中文算法讲解，套路先行的路子和本空间一致（已实测）
- [OSTEP（操作系统导论）](https://ostep.org/) —— 模块 9 免费英文经典，配合中译本读（已实测）
- [System Design Primer](https://github.com/donnemartin/system-design-primer) —— 模块 10 的题库与框架
- [MDN · HTTP 状态码](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status) —— 模块 8 查册子（已实测）
- 书（不挂链接，纸质/电子版自选）：《图解 HTTP》——模块 8 入门；《计算机网络：自顶向下方法》——模块 8 深入
- 本空间：[notes/cs-foundation/](notes/cs-foundation/) 套路笔记 + 各题 `recall.ts` 默写区（独立性验证）

### 产出线 贯穿（每周至少 1 条产出，零产出连续两周 = 计划失败）

规则与产出物去向见 [plans/career.md](plans/career.md)。核心：**没输出不算学过**。
产出三选一：一篇笔记（`notes/`）/ 一个能跑的 demo（`projects/`）/ 一条简历级表述（`outputs/resume/`）。

---

## 当前位置

- 2026-11-30（周一）：**阶段 A 正式收口 🎉**——LLM 基础 ✅、提示词工程 ✅ 双毕业（exam 4/4 + 口头归因）
- 慢线：数组/链表收口 ✅、哈希表开题收官（LC242/202/349 双语言全过）；29 课先修讲义已备齐（[plans/lecture-queue.md](plans/lecture-queue.md)）
- **下一站：阶段 B · RAG 第 1 课**（`notes/rag/01-embedding与向量检索.md`），按 ROADMAP 路径 6 步走
- 毕设素材：`outputs/thesis/`（agent-dev 与 skills 是选题富矿，避开「XX 系统设计与实现」平庸题）

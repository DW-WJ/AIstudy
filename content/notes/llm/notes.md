---
title: "LLM 工程速查：协议、计费与流式"
summary: "一次调用 = POST {BASEURL}/chat/completions"
date: "2026-11-30T18:09:16"
tags: ["LLM 基础"]
---

# LLM 工程速查：协议、计费与流式

## 1. Chat Completions 协议

一次调用 = `POST {BASE_URL}/chat/completions`

最小请求体：

```json
{
  "model": "deepseek-chat",
  "messages": [
    { "role": "system", "content": "规则/人设" },
    { "role": "user", "content": "你的问题" }
  ],
  "temperature": 0.7,
  "stream": false
}
```

三种角色：
- **system**：背景规则，不参与轮次但一直占上下文
- **user**：人类输入
- **assistant**：模型上一轮输出（多轮对话要把历史拼回 messages）

非流式响应：

```json
{
  "choices": [{ "message": { "role": "assistant", "content": "..." },
                "finish_reason": "stop" }],
  "usage": { "prompt_tokens": 12, "completion_tokens": 30, "total_tokens": 42 }
}
```

`finish_reason` 常见值：`stop`（说完）/ `length`（撞 max_tokens 截断）/ `tool_calls`（要调工具）。

## 2. Token 与计费

- token ≈ 模型的字：中文 1 字 ≈ 1~2 token；英文 4 字符 ≈ 1 token
- 计费 = 输入单价 × prompt_tokens + 输出单价 × completion_tokens
- 输出单价通常是输入的 2~4 倍（生成比阅读贵）
- 单价按「每百万 token」报价，以官网价格页为准，不背数字
- 上下文窗口（如 128k）= 输入 + 输出总预算，超了直接报错

速算：输入 1k + 输出 1k，输出价是输入 3 倍 → 本次费用 ≈ 4 × 输入单价/千token。

## 3. 采样参数

| 参数 | 作用 | 怎么设 |
|---|---|---|
| temperature | 随机度，0=确定性，越大越发散 | 代码/结构化 0~0.2；创意文本 0.7~1 |
| top_p | 核采样，只从累计概率 p 内选词 | 和 temperature 二选一调，别同时动 |
| max_tokens | 输出长度上限（不是上下文窗口） | 防跑飞，按需求设 |

## 4. 流式（SSE）

`stream: true` 后响应变 `text/event-stream`，逐块推送：

```
data: {"choices":[{"delta":{"content":"你"}}]}
data: {"choices":[{"delta":{"content":"好"}}]}
data: [DONE]
```

- 流式里是 `delta`（增量）不是 `message`，拼起来才是完整回复
- 加 `stream_options: {"include_usage": true}` 才能在最后一块拿到 usage
- 为什么流式：首字延迟从「等全文」降到「等首字」

## 5. 一次流式请求的完整生命周期（检验题答案）

1. 客户端组 messages + 参数，POST 到 `/chat/completions`
2. 服务端校验 key、预估计费，模型逐 token 生成
3. 响应以 SSE 形式逐块推送 delta
4. 客户端边收边渲染，收到 `[DONE]` 结束
5. usage 统计输入/输出 tokens，按单价分别结算

## 6. 成本估算练习

拿 `hello-llm` 的 usage 输出，对照官网单价算一次调用多少钱；再估「一天 50 次、每次输入 1k 输出 500」的月成本。

## 7. 本机接入配置（MiMo · 2026-11-05 实测通过）

MiMo（小米）有两种 key，**不可混用**（混用直接 401）：

| 类型 | key 格式 | Base URL |
|---|---|---|
| 按量付费 | `sk-xxxxx` | `https://api.xiaomimimo.com/v1` |
| **Token Plan 订阅（本机在用）** | `tp-xxxxx` | `https://token-plan-cn.xiaomimimo.com/v1` |

运行命令（key 已存 `hello-llm/.env`，该文件已加入 .gitignore）：

```bash
cd projects/llm-basics/hello-llm
npm start -- "你的问题"
```

`.env` 内容：`LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL` 三个变量，由 Node 原生 `--env-file-if-exists` 加载，零依赖。

实测记录：模型 `mimo-v2.6-pro`，首字几乎即时，单次调用（输入 32 / 输出 47 tokens）1.4s，支持 `stream_options.include_usage`。

**协议课的现实教训**：OpenAI 兼容 ≠ 任何端点随便接——协议相同，网关和计费体系不同，key 类型和 base_url 必须配对。排查 401 先查「key 类型 ↔ 端点」再怀疑 key 本身。

Token Plan 是固定订阅费 + 套餐限量，不按 token 单价结算，所以练习 6 的按量单价估算只适用于 `sk-` 按量 key。

## 8. 成本核算练习答案（2026-11-05 实测，10 次同 prompt）

- **输入恒定 32**（system+user 模板决定，可精确预算）；**输出 53~81**（生成有随机性，波动 ±30%）
- 均值 91 tokens/次；外推公式：**日均次数 × 均值 × 30 = 月消耗**
- 例：一天 50 次 ≈ 4.6k/天 ≈ 136k/月——TokenPlan 下就是套餐额度的消耗速率
- 三条经验：① 输入按模板算死账，输出按均值+富余估 ② 单次成本可忽略，看日/月汇总 ③ 同一 prompt 输出长度会漂，别拿单次当基准

## 9. 模型能力边界（RAG/Agent 选型判断表）

| 问题类型 | 靠什么解决 | 例子 |
|---|---|---|
| 生成、改写、格式化、头脑风暴 | **prompt 直接搞定** | 改邮件语气、文案润色 |
| 私有/时效知识（模型不知道） | **检索 RAG** | 毕设文献问答、公司文档 |
| 要「动手」（查库、下单、调接口） | **工具调用 / Agent** | 查天气、操作数据库 |
| 确定性计算与硬规则 | **代码做，模型只调度** | 金额计算、日期推算 |
| 超长文档全局理解 | 分块 + 摘要编排（map-reduce） | 百页 PDF |
| 高要求且需可验证 | 多次采样 + 自洽投票 + 评测 | 关键信息抽取 |

口诀：**生成靠模型、事实靠检索、动作靠工具、确定性靠代码**——四句背下来，阶段 B 选 RAG 还是 Agent 不纠结。

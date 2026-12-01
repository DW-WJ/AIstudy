---
title: "Agent-01 · 工具调用完整时序（路径第 1 步）"
summary: "function calling / 工具调用——按速查表口径：模型回复「我要查天气」→ 程序真去查 → 把结果塞回给模型。它是 Agent 的发动机。 一句话比喻：模型是只会说不会动的大脑。它不查天气、不连网、不算账——它只写一张「取货单」（我要调 getweather，参数是北京）， 你写的程序拿着单子真去取货，再…"
date: "2026-11-30T18:09:16"
tags: ["Agent 开发"]
---

# Agent-01 · 工具调用完整时序（路径第 1 步）

> 前置知识：你已在 LLM 基础里掌握 Chat Completions 协议、`finish_reason` 三值（stop / length / **tool_calls**）、
> 流式响应的完整生命周期。本课把「`finish_reason=tool_calls` 是 Agent 循环的入口」这句话拆开，看清楚里面到底发生了什么。

## 心智模型（一句话比喻）

**function calling / 工具调用**——按速查表口径：模型回复「我要查天气」→ 程序真去查 → 把结果塞回给模型。它是 Agent 的发动机。
一句话比喻：**模型是只会说不会动的大脑**。它不查天气、不连网、不算账——它只写一张「取货单」（我要调 `get_weather`，参数是北京），
你写的程序拿着单子真去取货，再把货递回给模型，模型看完货才开口给最终答案。

## 机制讲解（从零讲清，逐层递进）

### 第 0 层：先纠正一个直觉

- 模型**不能**执行任何代码，它只产出文本（JSON 里的工具调用也是一段结构化文本）。
- 「执行」永远发生在**你的程序**里：你的代码里得真有一个 `getWeather(city)` 函数。
- 所以工具调用 = 一次「模型点菜 → 你做菜 → 模型点评上菜」的往返。

### 第 1 层：把工具说明书（tools）随请求发给模型

请求体里多一个 `tools` 字段，本质是 JSON Schema——告诉模型「有哪些工具、各要什么参数」。模型不加载你的代码，只读这份说明书。

```json
{
  "model": "your-model",
  "messages": [
    { "role": "system", "content": "你是一个助手" },
    { "role": "user", "content": "北京今天天气怎么样？" }
  ],
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "查询指定城市的当前天气",
        "parameters": {
          "type": "object",
          "properties": {
            "city": { "type": "string", "description": "城市名，如：北京" }
          },
          "required": ["city"]
        }
      }
    }
  ]
}
```

### 第 2 层：模型不回答，先递「取货单」（finish_reason=tool_calls）

模型判断需要工具，就返回 `tool_calls` 而不是正文（`content` 为 null）。这就是你在 LLM 基础见过的那个 finish_reason：

```json
{
  "choices": [{
    "message": {
      "role": "assistant",
      "content": null,
      "tool_calls": [
        {
          "id": "call_abc123",
          "type": "function",
          "function": { "name": "get_weather", "arguments": "{\"city\":\"北京\"}" }
        }
      ]
    },
    "finish_reason": "tool_calls"
  }]
}
```

注意：`arguments` 是**字符串**不是对象，程序要 `JSON.parse` 后才拿到 `{city:"北京"}`。

### 第 3 层：程序执行，结果以 role=tool 回填

你的代码：解析 arguments → 调真正的 `getWeather("北京")` → 拿到结果，**追加**一条 `role: "tool"` 消息进 messages（`tool_call_id` 必须和第 2 步的 id 配对）：

```json
{
  "role": "tool",
  "tool_call_id": "call_abc123",
  "name": "get_weather",
  "content": "{\"city\":\"北京\",\"temp_c\":5,\"condition\":\"晴\"}"
}
```

### 第 4 层：再次请求，模型看着结果说人话

把上一步结果拼回 messages 再发一次，这次没有可调的工具/不需要调，模型直接生成自然语言，`finish_reason: "stop"`——**一次完整工具调用 = 两次 API 请求**。

### 第 5 层：接回流式生命周期

流式（`stream: true`）下 `tool_calls` 也是**增量推送**的：`delta.tool_calls` 逐块到达（先 id，再 name，再 arguments 按字符拼），程序边收边拼，`[DONE]` 后再 JSON.parse 执行。生命周期没变，只是「生成整段内容」换成了「生成一张取货单」。

## ASCII 图

```
 用户          你的程序              模型 API            真实世界(天气接口)
   |              |                     |                      |
   | 北京天气?     |                     |                      |
   |------------->| ①请求 messages+tools|                      |
   |              |-------------------->|                      |
   |              | ②finish_reason=     |                      |
   |              |   tool_calls        |                      |
   |              |  (拿货单: get_weather, city=北京)            |
   |              |<--------------------|                      |
   |              | ③JSON.parse → 真执行 getWeather("北京")      |
   |              |--------------------------------------------->|
   |              | ④结果 {"temp_c":5,"condition":"晴"}          |
   |              |<---------------------------------------------|
   |              | ⑤追加 role=tool 消息, 再次请求                |
   |              |-------------------->|                      |
   |              | ⑥finish_reason=stop: "北京今天晴，5℃"        |
   |              |<--------------------|                      |
   | 收到最终答案  |                     |                      |
   |<-------------|                     |                      |
   ============ 一轮结束；若模型还想调工具，②③④⑤ 会再转一圈 ============
```

## 例题

**例 1（主例）：查天气最小例子的四段式**

- 输入：`"北京今天天气怎么样？"` + tools=[get_weather]
- 调用序列：
  1. 请求 1 → 返回 `finish_reason: "tool_calls"`，`function.name = "get_weather"`，`arguments = {"city":"北京"}`
  2. 程序执行 `getWeather("北京")` → `{"temp_c":5,"condition":"晴"}`
  3. 请求 2（messages 里多了一条 role=tool）→ 返回 `finish_reason: "stop"`，content = `"北京今天晴，气温 5℃。"`
- 输出：用户看到的最终答案。全程模型一行代码都没执行。

**例 2：工具报错也要回填，不能跳过**

- 输入：`"上海天气？"`，但天气接口这轮 500 挂了
- 调用序列：
  1. 请求 1 → `tool_calls: get_weather(city="上海")`
  2. 程序 catch 到异常，**仍回填一条 role=tool**：`content = "{\"error\":\"weather api 503\"}"`（报错信息也算结果）
  3. 请求 2 → 模型看到 error，`finish_reason: "stop"`，content = `"天气服务暂时不可用，稍后再试。"`
- 输出：体面的降级回答。**错误不回填 = 模型瞎编一个上海天气**（详见 03 课失败自恢复）。

## 常见坑

1. **忘了回填就追问**：模型看不到工具结果，直接再发 user 消息问「然后呢」，它只能瞎编。tool 结果必须进 messages。
2. **tool_call_id 配对错**：回填的 id 和请求里的对不上，API 直接报错或模型张冠李戴。
3. **把执行交给模型**：在 prompt 里写「你自己去查」——模型没有手，执行必须在你的程序里（这正是它和普通聊天的区别）。
4. **Schema 写得含糊**：description 没写单位/格式，模型参数瞎填（city 填成 "beijing, china" 还是 "北京" 全凭猜）。
5. **流式下提前 parse**：arguments 是拼增量拼出来的，`[DONE]` 前 parse 必然炸。

## 自检 3 问

1. 一次完整的工具调用需要几次 API 请求？`finish_reason` 分别是什么？
2. 「模型执行了工具」这句话错在哪？执行到底发生在哪？
3. 工具执行报错了，正确做法是什么？为什么？

<details>
<summary>点击查看答案</summary>

1. 至少 2 次：第 1 次 `finish_reason=tool_calls`（拿到取货单），程序执行后把结果以 role=tool 回填，第 2 次 `finish_reason=stop`（拿到最终答案）；若模型连续要调多个工具，中间还会多几轮 tool_calls。
2. 错在模型没有任何执行能力。模型只产出「我要调什么、参数是什么」的结构化文本；真正跑代码、连网络的是你写的程序。分工是：模型决策，程序执行。
3. 把错误信息照样以 role=tool 回填（如 `{"error":"..."}`）。因为模型只有看到真实结果（含失败）才能决定下一步——不回填它就与现实脱节，只能编造。

</details>

## 对应路线

- **ROADMAP 路径第 1 步「工具调用协议」**：读 Anthropic tool-use 文档，手写「查天气」最小例子。
- 本课验收：能画出「模型说要调 → 程序执行 → 结果回填」的完整时序（就是上面 ASCII 图）。
- 资料：[Anthropic tool-use 文档](https://platform.claude.com/docs/en/build-with-claude/tool-use/overview)（第 1 步实操手册）；工具接入的行业标准 [Model Context Protocol](https://modelcontextprotocol.io/) 留到走通本课后扩展。
- 毕业检验（第 7 步）：`agent-demo` 带 2-3 个工具——本课的时序是它的骨架。

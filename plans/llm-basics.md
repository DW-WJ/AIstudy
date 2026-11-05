# 分类计划 · LLM 基础

所有 AI 分类的公共前置。不懂协议和成本，提示词 / RAG / Agent 全是空中楼阁。

## 学什么（第 1-2 周 · 阶段 A）

1. Chat Completions 协议：请求/响应结构、messages 三种角色
2. token 与计费：上下文窗口、输入/输出单价、成本估算
3. 采样参数：temperature、top_p、max_tokens 的实际影响
4. 流式输出：SSE 原理与前端渲染
5. 模型能力边界：什么靠 prompt 解决、什么必须换方案

## 产出

- `projects/llm-basics/hello-llm/`：支持流式输出的最小调用脚本（Node，贴前端栈）
- `notes/llm-basics/`：协议、参数、成本速查表

## 检验

不看文档回答：一次流式请求的完整生命周期是什么、这次调用花多少钱。

## 合并去向

- 流式 UI 细节归 `frontend`（AI 应用 UI 专项）
- 成本与参数知识被提示词 / RAG / Agent / Skills 全部复用

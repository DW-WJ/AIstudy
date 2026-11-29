# agent-demo · 带工具的自恢复 Agent（模板）

阶段 B · Agent 开发的毕业产出（[plans/agent-dev.md](../../../plans/agent-dev.md)）。
**核心循环留 TODO，用 mock 模型测，不烧 API。**

## 题面

实现一个最小 Agent 循环：模型返回 `tool_calls` → 程序执行工具 → 结果回填 → 再请求，
直到 `finish_reason=stop`。两个硬要求：

1. **失败自恢复**：工具抛错时，把错误信息作为结果回给模型，让它换路子——最多重试 3 次，不许崩、不靠人兜底
2. **human-in-the-loop**：工具带 `dangerous: true` 标记时，执行前必须调用 `ask()` 获得人工确认，拒绝则把「用户拒绝了」回给模型

## 验收

- [ ] `npm run agent-demo` 全 PASS（三个 mock 场景：正常调用 / 失败自恢复 / 危险操作拦截）
- [ ] 真实 API 冒烟：接上 `.env` 的模型跑通一次「查天气」（手动）
- [ ] 能白板画出完整时序（对应 `notes/agent-dev/01-function-calling.md`）

## 场景提示（notes/agent-dev/ 讲义会讲到）

- finish_reason=`tool_calls` → 继续循环；`stop` → 结束，这就是课 5 抽查过的那个知识点
- 错误回填的字段约定：`role: "tool"` 的消息

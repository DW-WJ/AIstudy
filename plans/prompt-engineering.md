# 分类计划 · 提示词工程

与模型对话的方法论。产出的模式清单会被 Skills 和 Agent 直接消费。

## 学什么（第 3-4 周 · 阶段 A）

1. 指令结构：角色、任务、约束、输出格式的分层组织
2. few-shot：示例选择与数量权衡
3. 结构化输出：JSON schema 约束与解析容错
4. 上下文工程：窗口管理、信息排布、防注入
5. 评测意识：改 prompt 前后必须能量化对比

## 产出

- `notes/prompt-engineering/`：常用模式清单（每模式：场景 + 模板 + 坑）
- `projects/prompt-engineering/prompt-lab/`：同一任务的优化前后对比小工具

## 检验

拿一个真实杂乱文本任务，优化前后输出质量对比有记录、能说清为什么变好。

## 合并去向

- patterns 清单 → `skills`（SKILL.md 指令正文）与 `agent`（系统提示）
- 评测方法 → `outputs/synthesis/` 的统一评测口径

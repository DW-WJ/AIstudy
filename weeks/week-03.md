# 第 3 周（2026-11-17 ~ 2026-11-23）

主题：**阶段 A 收口周**——提示词工程毕业（实验三连 + 真实任务检验）；慢线数组/链表白板收口，哈希表开题。

## 分类 · 提示词工程（[plans/prompt-engineering.md](../plans/prompt-engineering.md)，课 1-5 已完成）→ 本周毕业

- [x] 前置：恢复 `projects/llm-basics/hello-llm/.env`（密钥只落本地，不入库）—— 2026-11-20 换新 key，401 消失
- [x] 实验记录：`npm run prompt-lab` / `npm run fewshot` / `npm run context-lab` 至少各跑一轮，结论追加进 [notes/prompt-engineering/04-评测意识.md](../notes/prompt-engineering/04-评测意识.md) —— 2026-11-20 三连全过，结论表已追加（示例 > 规则 3/3 坐实）
- [ ] 检验（毕业判定）：拿一个**真实杂乱文本任务**，优化前后输出对比有记录、能说清为什么变好
- [ ] 检验通过 → README 状态表「提示词工程」改**已毕业**

## 分类 · LLM 基础（[plans/llm-basics.md](../plans/llm-basics.md)，已毕业）

- [x] 收尾抽查：流式响应**首块 role / 末块 finish_reason** 两个知识点（week-02 遗留）—— 2026-11-17 通过；补上 `finish_reason: tool_calls` 与「中间 chunk 为 null」两点

## 慢线 · CS 硬基础（[plans/cs-foundation.md](../plans/cs-foundation.md)）

> **日结机制（2026-11-20 起）**：主线为主，慢线每天留作业晚上写；次日会话开头查作业（机器可判的跑 `npm run`，口述的当场验收），欠账先催，连欠 2 天停主线补慢线——规则见 README 硬规则。
> **11-20 作业（已完成 ✅）**：① LC21 dummy 口述（过，补「消灭头节点特例」理解）② 滑窗模板默写 + 套路笔记通读（过）
> **今晚作业（11-20 晚）**：哈希独立题——~~LC202 双语言~~ ✅ 已过（5/5 ×2，死代码已清）；剩 **LC349** `npm run lc349` / `lc349:py` 填 TODO 至全 PASS（参考实现在 `notes/cs-foundation/哈希表套路.md` 文末，尝试完才许看）

- [x] 修 `lc209-recall` 死循环：内层 `while (sum >= target)` 没动 `left`、没减 `sum`——修完 `npm run lc209-recall` 全 PASS 才算默写有效（`lc167-recall` 已 3/3 PASS）—— 2026-11-20 已修复，3/3 PASS
- [ ] **收口判定**：数组/链表类不看代码白板复述四套路（哈希 / 双指针 / 滑窗 / 反转）+ LC167/209/141/21 思路，说不出的回炉—— 仅剩 2 问：反转 `return prev` 原因、滑窗 sum 太小动哪
- [ ] **哈希表开题**：套路笔记 + 打样题 LC242 已出（2026-11-20，双语言全 PASS）；LC202 ✅ 双语言过，**剩 LC349 待做**

## 运维 · 早鸟穿插

- 无动作——已决定暂缓至阶段 C 前启动（week-02 记录）

## 职场提升

- [x] 周产出三选一：本周默认 = 实验三连数据进 04 笔记（即达标）—— 2026-11-20 达成

## 周日复盘（2026-11-22，填这里）

- 提示词工程进度：
- 慢线进度：
- 本周产出：
- 下周调整：

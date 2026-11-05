# 分类计划 · Skills 开发

把能力封装成可复用、可触发的技能包——Agent 的「能力货架」。

## 学什么（第 10-12 周 · 阶段 B）

1. SKILL.md 模式：frontmatter、触发词设计、指令正文结构
2. 渐进式披露：主文件精简 + reference 按需加载
3. 工具与权限边界：危险操作怎么约束
4. 脚本化能力：skill 内可执行脚本与依赖管理
5. 组合编排：skill 之间的调用与分工
6. 质量与发布：测试 prompt、版本管理

## 产出

- `projects/skills/`：自写 2-3 个实用 skill（结合真实场景，如论文自查、跨境电商工具）
- `notes/skills/`：触发词设计与常见失败模式

## 检验

skill 在真实表述下稳定触发、不误触发；换会话仍能正确执行。

## 合并去向

- skill 是 `agent-dev` 能力的封装层；多个 skill 组合即 capstone 的 AI 能力货架

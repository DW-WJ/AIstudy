# 第 1 周练习 · 数组与链表

套路笔记：`notes/cs-foundation/week01-数组链表.md`

## 运行方式（零依赖）

在 `AIstudy/` 根目录一条命令（见根 package.json）：

```bash
npm run lc1            # 示范题 TS（应全 PASS）
npm run lc1:py         # 示范题 Python
npm run lc206          # 反转链表 TS（参考答案，应全 PASS）
npm run lc206:py       # 反转链表 Python
```

也可进题目录直接跑：`node solution.ts` / `python3 solution.py`。

## 题目清单

| 题 | 套路 | 状态 | 语言 |
|---|---|---|---|
| LC1 两数之和 | 哈希换时间 | ✅ 示范 | TS + Python |
| LC206 反转链表 | 反转三指针 | ✅ 参考答案 | TS + Python |
| LC217 存在重复元素 | 哈希换时间 | ✅ 独立完成（双语言） | TS + Python |
| LC21 合并两个有序链表 | dummy 头 | ✅ 参考答案（骨架为用户所写，挂肉部分补齐） | TS + Python |
| LC141 环形链表 | 快慢指针 | ✅ 独立完成（默写 4/4 PASS） | TS（默写）+ Python（对照） |
| LC167 两数之和 II（有序） | 左右夹逼 | ✅ 参考答案（用户尝试后补全，不计独立） | TS（参考）+ Python（待对照） |
| LC209 长度最小子数组和 | 滑动窗口 | ✅ 参考答案（用户骨架补全，不计独立） | TS（参考）+ Python（待对照） |

## 作业规则

- 至少一门语言**独立写出**（不看笔记原文默写三指针才算过关）
- 另一门对照抄写，确认思路一致即可
- 写完跑上面命令，全 PASS 后把代码贴出来 review

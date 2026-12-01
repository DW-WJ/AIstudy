---
title: "第 1 周 · 数组与链表套路"
summary: "题目：数组 nums 和目标 target，找出和为 target 的两个数的下标。"
tags: ["CS 基础"]
---

## 数组：三大套路

**1. 哈希表换时间** — 遍历时查「配对面」，O(n) 一次过。看到「找两个数满足条件」先想它。

**2. 双指针** — 有序数组用左右夹逼；原地操作用快慢（去重、移动零）。核心是把 O(n²) 暴力降到 O(n)。

**3. 滑动窗口** — 「子数组/子串满足某条件」：右指针扩张纳入元素，条件破坏时左指针收缩。模板是 for 右 + while 左。

## 链表：三大套路

**1. 虚拟头节点 dummy** — 删除/插入可能动到头节点时，挂一个 dummy 统一边界，省掉所有 if (head == null) 分叉。

**2. 快慢指针** — 找中点（fast 走两步 slow 走一步）、判环（Floyd 算法）。

**3. 反转三指针** — 链表题的原子操作，必须形成肌肉记忆：

```
prev = null, curr = head
while curr:
    next = curr.next   // 先保住后继，否则断链丢节点
    curr.next = prev   // 掉头
    prev = curr        // 双双前进
    curr = next
return prev
```

## 示范题 · LeetCode 1 两数之和（哈希套路）

题目：数组 nums 和目标 target，找出和为 target 的两个数的下标。

暴力是双重循环 O(n²)。套路解：遍历时用 Map 存「值 → 下标」，每步查 `target - nums[i]` 是否已出现过——出现即答案，否则把自己存进去。一次遍历 O(n)。

```js
function twoSum(nums, target) {
  const seen = new Map();          // 值 → 下标
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);          // 查完再存：防止同一元素用两次
  }
}
```

关键细节：**先查再存**。否则 `[3, 3]` target=6 会拿同一个下标当两个元素。

## 独立题 · LeetCode 206 反转链表（反转套路）

题目：反转整条链表，返回新头。

提示：就是上面「反转三指针」原文。做完把下面填上（周日复述用）：

- 我的解法时间复杂度：
- 断链风险我怎么处理的：
- 一开始卡在哪：

// LeetCode 217. 存在重复元素 — 作业：用「哈希换时间」实现（TS）
//
// 【题目】给定整数数组 nums：任一值在数组中出现 ≥2 次 → 返回 true；所有值都不同 → 返回 false。
// 【示例】[1,2,3,1] → true（1 出现了两次）
//         [1,2,3,4] → false（互不相同）
//         [42]      → false（只出现一次，不算重复）
// 【约束】数组长度 1 ~ 10^5 —— 规模大，双重循环 O(n²) 会超时，需要 O(n) 解法
//
// 运行：npm run lc217 —— 现在应 FAIL，填完 TODO 变全 PASS

function containsDuplicate(nums: number[]): boolean {
  // TODO: 遍历 + Set/Map 查重（套路见 notes/cs-foundation/week01-数组链表.md 套路1）
  const set = new Set<number>();
  for (const num of nums) {
    if (set.has(num)) {
      return true;
    }
    set.add(num);
  }
  return false; // 循环走完都没命中 = 所有值互不相同
}

// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('[1,2,3,1] 有重复', containsDuplicate([1, 2, 3, 1]), true);
check('[1,2,3,4] 无重复', containsDuplicate([1, 2, 3, 4]), false);
check('[1,1,1,3,3,4,3,2,4,2] 大量重复', containsDuplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]), true);
check('单元素不算重复', containsDuplicate([42]), false);

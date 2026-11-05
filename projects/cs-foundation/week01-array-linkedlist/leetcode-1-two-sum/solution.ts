// LeetCode 1. 两数之和 — 哈希套路示范（TS）
// 运行：node solution.ts

function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>(); // 值 → 下标
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need)!, i]; // 先查：找到配对面
    seen.set(nums[i], i); // 再存：防止同一元素用两次
  }
  throw new Error('无解');
}

// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('[2,7,11,15] t=9', twoSum([2, 7, 11, 15], 9), [0, 1]);
check('[3,2,4] t=6', twoSum([3, 2, 4], 6), [1, 2]);
check('[3,3] t=6（同值防重）', twoSum([3, 3], 6), [0, 1]);

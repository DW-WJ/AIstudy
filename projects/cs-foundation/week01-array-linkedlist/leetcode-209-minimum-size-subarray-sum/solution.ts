// LeetCode 209. 长度最小子数组和 — 独立题：用「滑动窗口」实现（TS）
//
// 【题目】给定**正整数**数组 numbers 和 target，找出数组中「和 ≥ target」的
//         **最短连续子数组**的长度；不存在和 ≥ target 的子数组则返回 0。
// 【示例】target=7, [2,3,1,2,4,3] → 2（[4,3] 最短）
//         target=4, [1,4,4]      → 1（[4] 单元素就够）
//         target=11, [1×8]        → 0（全加起来才 8，不够）
// 【约束】数组全为**正数**（这条是滑窗合法的前提）、长度 1 ~ 10^5
// 【套路】滑动窗口：right 右扩纳入元素；和达标时尝试 left 收缩刷最短
//         正数保证「left 只会前进」——窗口不回退，整体 O(n)
//
// 运行：npm run lc209 —— 现在应 FAIL，填完 TODO 变全 PASS

function minSubArrayLen(target: number, numbers: number[]): number {
  // TODO: 窗口三件套——① right 扩张加数 ② while 和达标：记最短 + left 收缩 ③ 初始化最短为 Infinity（保证被更新）
  // 坑位提醒：while 里是「和 ≥ target」才收缩，收缩后窗口可能已不达标，别多减
  return 0; // 占位：永远返回 0，非零用例会 FAIL
}

// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('t=7 [2,3,1,2,4,3] → 2', minSubArrayLen(7, [2, 3, 1, 2, 4, 3]), 2);
check('t=4 [1,4,4] → 1', minSubArrayLen(4, [1, 4, 4]), 1);
check('t=11 [1×8] → 0', minSubArrayLen(11, [1, 1, 1, 1, 1, 1, 1, 1]), 0);

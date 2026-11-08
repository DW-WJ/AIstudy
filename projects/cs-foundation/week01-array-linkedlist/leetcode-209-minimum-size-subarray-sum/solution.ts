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
  // 参考答案（基于你的骨架补全）：
  //   保留：left = 0、sum = 0 的窗口起点
  //   修正：right 从 0 起（原写 1 会漏掉第 0 个数）；
  //         删掉 `let Infinity = 0`——遮蔽全局 Infinity 且初值 0 导致最短永远刷不出来
  let left = 0;
  let right = 0; // 窗口从空开始
  let sum = 0;
  let min = Infinity; // 初值无穷大，保证第一个达标窗口能刷新它

  while (right < numbers.length) {
    sum += numbers[right]; // ① 右扩：纳入 numbers[right]
    while (sum >= target) {
      // ② 达标：先记最短，再收缩（循环条件天然防止多减）
      min = Math.min(min, right - left + 1); // 窗口长度 = right - left + 1
      sum -= numbers[left]; // 收缩：左端踢出，和同步减掉
      left++;
    }
    right++;
  }

  return min === Infinity ? 0 : min; // ③ 从没达标过 → 0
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

// LC209 脱稿默写区 —— 周日独立性验证用（教练批注版不算独立，这里重写才算）
// 规则：不看 solution.ts，凭记忆补全 minSubArrayLen，跑 npm run lc209-recall 全 PASS 即过
// 脚手架（测试）是给的，考点整个函数体

function minSubArrayLen(target: number, numbers: number[]): number {
  // TODO: 凭记忆写。提示三个词：双指针窗口 → 达标记最短再收缩 → 没达标过给 0
  let left = 0;
  let right = 0;
  let sum = 0;
  let min = Infinity;
  while (right < numbers.length) {
    sum += numbers[right];
    while (sum >= target) {
      min = Math.min(min, right - left + 1);
      sum -= numbers[left];
      left++;
    }
    right++;
  }
  return min === Infinity ? 0 : min;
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

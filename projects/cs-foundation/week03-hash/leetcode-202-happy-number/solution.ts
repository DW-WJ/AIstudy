// LeetCode 202. 快乐数 — 独立题 2：用「哈希查历史」实现（TS）
//
// 【题目】对正整数 n：每次把它换成「每位数字的平方和」，重复这个过程。
//         最终能变成 1 → 快乐数返回 true；永远变不成 1（陷入循环）→ 返回 false。
// 【示例】n=19 → true：19→82→68→100→1 ✓
//         n=2  → false：2→4→16→37→58→89→145→42→20→4（绕回 4，死循环）
//         n=7  → true：7→49→97→130→10→1 ✓
// 【约束】1 ≤ n < 2^31
// 【套路】变体①的序列版：值域有限 → 序列走下去**必然重复**，
//         Set 记「见过的数」，见到了 = 有环 = false；先到 1 = true。
//         进阶（学有余力）：不用 Set，改用 LC141 的快慢指针判环。
//
// 运行：npm run lc202 —— 现在应 FAIL，填完 TODO 变全 PASS

function isHappy(n: number): boolean {
  // TODO 两步（自己写，别先看参考实现）：
  //   ① 循环条件：还不是 1、并且这个数没出现过——想想用什么记「见过」
  //   ② 循环体：先把当前数记进历史，再算下一项
  //      （提示：把「各位数字平方和」写成小函数/小表达式，n = 它）
  //   循环退出后：回到 1 是真，撞见重复是假
  const seen = new Set<number>();
  while (n !== 1 && !seen.has(n)) {
    seen.add(n);
    n = sumOfSquares(n);
  }
  return n === 1;
  
}

function sumOfSquares(n: number): number {
  return n.toString().split('').reduce((sum, digit) => sum + parseInt(digit) ** 2, 0);
}
// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('19 → true', isHappy(19), true);
check('2 → false（死循环）', isHappy(2), false);
check('7 → true', isHappy(7), true);
check('1 → true（原地不动也算）', isHappy(1), true);
check('100 → true（一步到 1）', isHappy(100), true);

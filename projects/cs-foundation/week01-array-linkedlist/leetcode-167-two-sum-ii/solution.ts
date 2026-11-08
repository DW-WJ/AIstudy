// LeetCode 167. 两数之和 II（有序数组）— 独立题：用「左右夹逼」实现（TS）
//
// 【题目】给定**升序**数组 numbers 和目标 target，找出和为 target 的两个数，
//         返回它们的下标 [i, j]（**从 1 开始**，不是 0！）。
// 【示例】[2,7,11,15] target=9  → [1,2]（2+7=9，注意是 1-based）
//         [1,2,3,4]  target=5  → [1,4]
//         [5,25,75]  target=100 → [2,3]
// 【约束】恰好一个解；不能用同一个元素两次；**额外空间 O(1)**（禁用 Map）
//         —— 升序 + O(1) 空间 = 强制双指针，对照 LC1（无序用哈希）
// 【套路】左右夹逼：left 指头、right 指尾，和太大 → right 左收，和太小 → left 右进
//
// 运行：npm run lc167 —— 现在应 FAIL，填完 TODO 变全 PASS

function twoSum(numbers: number[], target: number): number[] {
  // 参考答案（基于你的尝试补全）：
  //   保留：console.log 调试、命中即返回的风格
  //   替换：for 固定 i + 找 need（LC1 查表结构）→ 单循环左右夹逼（升序的正确打开）
  //   你双指针同动治了死循环，但同动会跳过解——必须「按 sum 的判决只动一个」
  let left = 0; // 左指针从头出发
  let right = numbers.length - 1; // 右指针从尾出发

  while (left < right) {
    const sum = numbers[left] + numbers[right];
    // console.log(left, right, sum); // 调试：每轮打印的值都在变
    if (sum === target) {
      return [left + 1, right + 1]; // 1-based 下标（题面的坑）
    } else if (sum > target) {
      right--; // 和太大 → 右端太大，右端左收（被放弃的组合有铁证：right 配谁都超）
    } else {
      left++; // 和太小 → 左端太小，左端右进
    }
  }
  return []; // 题目保证恰好一解，走到这里理论不会发生
}

// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('[2,7,11,15] t=9', twoSum([2, 7, 11, 15], 9), [1, 2]);
check('[1,2,3,4] t=5', twoSum([1, 2, 3, 4], 5), [1, 4]);
check('[5,25,75] t=100', twoSum([5, 25, 75], 100), [2, 3]);

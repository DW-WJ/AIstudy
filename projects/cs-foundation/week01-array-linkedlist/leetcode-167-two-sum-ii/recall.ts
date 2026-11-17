// LC167 脱稿默写区 —— 周日独立性验证用（教练批注版不算独立，这里重写才算）
// 规则：不看 solution.ts，凭记忆补全 twoSum，跑 npm run lc167-recall 全 PASS 即过
// 脚手架（测试）是给的，考点整个函数体

function twoSum(numbers: number[], target: number): number[] {
  // TODO: 凭记忆写。提示三个词：两头起步 → 比 sum → 动一头（返回别忘 1-based）
  let left = 0;
  let right = numbers.length - 1;
  while (left < right) {
    const sum = numbers[left] + numbers[right];
    if (sum === target) {
      return [left + 1, right + 1];
    }
    else if (sum > target) {
      right--;
    }
    else {
      left++;
    }
  }
  return [];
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

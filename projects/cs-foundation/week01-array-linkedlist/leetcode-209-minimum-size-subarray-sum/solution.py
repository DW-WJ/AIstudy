# LeetCode 209. 长度最小子数组和 — 独立题：用「滑动窗口」实现（Python）
#
# 【题目】给定**正整数**数组 numbers 和 target，找出数组中「和 >= target」的
#         **最短连续子数组**的长度；不存在则返回 0。
# 【示例】target=7, [2,3,1,2,4,3] -> 2（[4,3] 最短）
#         target=4, [1,4,4]      -> 1（[4] 单元素就够）
#         target=11, [1×8]        -> 0（全加起来才 8，不够）
# 【约束】数组全为**正数**（滑窗合法的前提）、长度 1 ~ 10^5
# 【套路】滑动窗口：right 右扩纳入元素；和达标时尝试 left 收缩刷最短
#         正数保证「left 只会前进」——窗口不回退，整体 O(n)
#
# 运行：npm run lc209:py —— 现在应 FAIL，填完 TODO 变全 PASS


import math


def min_sub_array_len(target, numbers):
    # 纠错三处：① min 变量撞内置 min() → 改名 shortest
    #           ② 收缩踢的是左端 → numbers[left] 不是 numbers[right]
    #           ③ === 和 ? : 是 TS 语法 → == 和 if/else
    left = 0
    right = 0
    sum = 0
    shortest = math.inf
    while right < len(numbers):
        sum += numbers[right]
        while sum >= target:
            shortest = min(shortest, right - left + 1)
            sum -= numbers[left]
            left += 1
        right += 1
    return 0 if shortest == math.inf else shortest


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok


ok = True
ok &= check("t=7 [2,3,1,2,4,3] -> 2", min_sub_array_len(7, [2, 3, 1, 2, 4, 3]), 2)
ok &= check("t=4 [1,4,4] -> 1", min_sub_array_len(4, [1, 4, 4]), 1)
ok &= check("t=11 [1x8] -> 0", min_sub_array_len(11, [1, 1, 1, 1, 1, 1, 1, 1]), 0)
raise SystemExit(0 if ok else 1)

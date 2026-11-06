# LeetCode 167. 两数之和 II（有序数组）— 独立题：用「左右夹逼」实现（Python）
#
# 【题目】给定**升序**数组 numbers 和目标 target，找出和为 target 的两个数，
#         返回它们的下标 [i, j]（**从 1 开始**，不是 0！）。
# 【示例】[2,7,11,15] target=9  -> [1,2]（2+7=9，注意是 1-based）
#         [1,2,3,4]  target=5  -> [1,4]
#         [5,25,75]  target=100 -> [2,3]
# 【约束】恰好一个解；不能用同一个元素两次；**额外空间 O(1)**（禁用 dict）
#         —— 升序 + O(1) 空间 = 强制双指针，对照 LC1（无序用哈希）
# 【套路】左右夹逼：left 指头、right 指尾，和太大 -> right 左收，和太小 -> left 右进
#
# 运行：npm run lc167:py —— 现在应 FAIL，填完 TODO 变全 PASS

def two_sum(numbers, target):
    # TODO: 左右夹逼——while left < right 里比较和与 target 决定动哪边
    # 坑位提醒：返回值是 1-based 下标
    return []  # 占位：永远返回空，非空用例会 FAIL


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

ok = True
ok &= check("[2,7,11,15] t=9", two_sum([2, 7, 11, 15], 9), [1, 2])
ok &= check("[1,2,3,4] t=5", two_sum([1, 2, 3, 4], 5), [1, 4])
ok &= check("[5,25,75] t=100", two_sum([5, 25, 75], 100), [2, 3])
raise SystemExit(0 if ok else 1)

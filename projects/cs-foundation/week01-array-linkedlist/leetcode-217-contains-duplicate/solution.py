# LeetCode 217. 存在重复元素 — 作业：用「哈希换时间」实现（Python）
#
# 【题目】给定整数数组 nums：任一值在数组中出现 >= 2 次 -> 返回 True；所有值都不同 -> 返回 False。
# 【示例】[1,2,3,1]  -> True （1 出现了两次）
#         [1,2,3,4]  -> False（互不相同）
#         [42]       -> False（只出现一次，不算重复）
# 【约束】数组长度 1 ~ 10^5 —— 规模大，双重循环 O(n^2) 会超时，需要 O(n) 解法
#
# 运行：npm run lc217:py —— 现在应 FAIL，填完 TODO 变全 PASS

def contains_duplicate(nums):
    # TODO: 遍历 + set 查重（套路见 notes/cs-foundation/week01-数组链表.md 套路1）
    s = set()
    for num in nums:
        if num in s:
            return True
        s.add(num)
    return False  # 循环走完都没命中 = 所有值互不相同


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

ok = True
ok &= check("[1,2,3,1] 有重复", contains_duplicate([1, 2, 3, 1]), True)
ok &= check("[1,2,3,4] 无重复", contains_duplicate([1, 2, 3, 4]), False)
ok &= check("[1,1,1,3,3,4,3,2,4,2] 大量重复", contains_duplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]), True)
ok &= check("单元素不算重复", contains_duplicate([42]), False)
raise SystemExit(0 if ok else 1)

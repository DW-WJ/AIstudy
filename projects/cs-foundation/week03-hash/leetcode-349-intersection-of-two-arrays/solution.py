# LeetCode 349. 两个数组的交集 — 独立题 1：用「哈希换时间」实现（Python）
#
# 【题目】给定两个数组 nums1、nums2，返回它们的交集（每个元素只出现一次）。
#         返回顺序任意，判分按集合比较。
# 【示例】[1,2,2,1], [2,2]        -> [2]
#         [4,9,5],   [9,4,9,8,4]  -> [4,9]（顺序任意）
#         [1,2,3],    [4,5,6]     -> []（无交集）
# 【约束】数组长度 1 ~ 1000，元素为任意整数；结果**不要求重复元素**
# 【套路】变体①存在性：一个数组进 set 查历史；结果收集进第二个 set 去重
#         （套路见 notes/cs-foundation/哈希表套路.md，参考实现在文末）
#
# 运行：npm run lc349:py —— 现在应 FAIL，填完 TODO 变全 PASS

def intersection(nums1, nums2):
    # TODO 三步（自己写，别先看参考实现）：
    #   ① 把 nums1 存进 set（历史）
    #   ② 遍历 nums2，查得到 -> 收进结果
    #   ③ 结果要求去重——想想用什么存最终答案
    setData = set(nums1)
    result = set()
    for num in nums2:
        if num in setData:
            result.add(num)
    return list(result)

# ---- 测试 ----
def check(name, got, want):
    ok = sorted(got) == sorted(want)
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

try:
    ok = True
    ok &= check("[1,2,2,1]∩[2,2] -> [2]", intersection([1, 2, 2, 1], [2, 2]), [2])
    ok &= check("[4,9,5]∩[9,4,9,8,4] -> [4,9]", intersection([4, 9, 5], [9, 4, 9, 8, 4]), [4, 9])
    ok &= check("[1,2,3]∩[4,5,6] -> []", intersection([1, 2, 3], [4, 5, 6]), [])
    ok &= check("[1,1,1]∩[1,1] -> [1]（重复只出一次）", intersection([1, 1, 1], [1, 1]), [1])
    raise SystemExit(0 if ok else 1)
except NotImplementedError as e:
    print(f"FAIL {e}")
    raise SystemExit(1)

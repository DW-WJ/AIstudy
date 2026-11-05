# LeetCode 1. 两数之和 — 哈希套路示范（Python）
# 运行：python3 solution.py

def two_sum(nums, target):
    seen = {}  # 值 → 下标
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:            # 先查：找到配对面
            return [seen[need], i]
        seen[x] = i                 # 再存：防止同一元素用两次
    raise ValueError("无解")


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

ok = True
ok &= check("[2,7,11,15] t=9", two_sum([2, 7, 11, 15], 9), [0, 1])
ok &= check("[3,2,4] t=6", two_sum([3, 2, 4], 6), [1, 2])
ok &= check("[3,3] t=6 (同值防重)", two_sum([3, 3], 6), [0, 1])
raise SystemExit(0 if ok else 1)

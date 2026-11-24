# LeetCode 202. 快乐数 — 独立题 2：用「哈希查历史」实现（Python）
#
# 【题目】对正整数 n：每次把它换成「每位数字的平方和」，重复这个过程。
#         最终能变成 1 -> 快乐数返回 True；永远变不成 1（陷入循环）-> 返回 False。
# 【示例】n=19 -> True：19->82->68->100->1
#         n=2  -> False：2->4->16->37->58->89->145->42->20->4（绕回 4，死循环）
#         n=7  -> True：7->49->97->130->10->1
# 【约束】1 <= n < 2^31
# 【套路】变体①的序列版：值域有限 -> 序列走下去**必然重复**，
#         set 记「见过的数」，见到了 = 有环 = False；先到 1 = True。
#         进阶（学有余力）：不用 set，改用 LC141 的快慢指针判环。
#
# 运行：npm run lc202:py —— 现在应 FAIL，填完 TODO 变全 PASS

def sum_of_squares(n):
    return sum(int(d) ** 2 for d in str(n))
def is_happy(n):
    # TODO 两步（自己写，别先看参考实现）：
    #   ① 循环条件：还不是 1、并且这个数没出现过——想想用什么记「见过」
    #   ② 循环体：先把当前数记进历史，再算下一项
    #      （提示：各位数字平方和 = sum(int(d) ** 2 for d in str(n))）
    #   循环退出后：回到 1 是真，撞见重复是假
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum_of_squares(n)
    return n == 1


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

try:
    ok = True
    ok &= check("19 -> True", is_happy(19), True)
    ok &= check("2 -> False（死循环）", is_happy(2), False)
    ok &= check("7 -> True", is_happy(7), True)
    ok &= check("1 -> True（原地不动也算）", is_happy(1), True)
    ok &= check("100 -> True（一步到 1）", is_happy(100), True)
    raise SystemExit(0 if ok else 1)
except NotImplementedError as e:
    print(f"FAIL {e}")
    raise SystemExit(1)

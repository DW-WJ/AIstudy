# LeetCode 242. 有效的字母异位词 — 打样：用「频率计数」实现（Python）
#
# 【题目】给定两个字符串 s 和 t：t 是否是 s 的字母异位词
#         （字母种类与出现次数完全相同，顺序随意）-> 是返回 True，否返回 False。
# 【示例】s="anagram", t="nagaram" -> True （a×3 n g r m 完全一致）
#         s="rat",     t="car"     -> False（t 里有 a，s 里没有 c）
#         s="a",       t="ab"      -> False（长度先不等，直接 False）
# 【约束】s、t 只含小写字母，长度 0 ~ 5×10^4
# 【套路】变体②频率计数：先建 s 的频率表，再拿 t 逐字母「扣」，扣不动即 False
#         （套路详解与 ASCII 走读见 notes/cs-foundation/哈希表套路.md）
#
# 运行：npm run lc242:py —— 打样题，应全 PASS

def is_anagram(s, t):
    if len(s) != len(t):
        return False  # 异位词必然等长，一行省掉特判

    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1  # ① 建频率表

    for ch in t:
        if not count.get(ch):
            return False  # ② 没有这个字母，或已被扣光（0/缺失都是假值）
        count[ch] -= 1  # 扣 1

    return True  # 全部扣得动 -> 频率完全一致


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

ok = True
ok &= check("anagram/nagaram -> True", is_anagram("anagram", "nagaram"), True)
ok &= check("rat/car -> False", is_anagram("rat", "car"), False)
ok &= check("a/ab -> False（长度不同）", is_anagram("a", "ab"), False)
ok &= check("a/a -> True（单字母）", is_anagram("a", "a"), True)
ok &= check("listen/silent -> True", is_anagram("listen", "silent"), True)
raise SystemExit(0 if ok else 1)

// LeetCode 242. 有效的字母异位词 — 打样：用「频率计数」实现（TS）
//
// 【题目】给定两个字符串 s 和 t：t 是否是 s 的字母异位词
//         （字母种类与出现次数完全相同，顺序随意）→ 是返回 true，否返回 false。
// 【示例】s="anagram", t="nagaram" → true（a×3 n g r m 完全一致）
//         s="rat",     t="car"     → false（t 里有 a，s 里没有 c）
//         s="a",       t="ab"      → false（长度先不等，直接 false）
// 【约束】s、t 只含小写字母，长度 0 ~ 5×10^4
// 【套路】变体②频率计数：先建 s 的频率表，再拿 t 逐字母「扣」，扣不动即 false
//         （套路详解与 ASCII 走读见 notes/cs-foundation/哈希表套路.md）
//
// 运行：npm run lc242 —— 打样题，应全 PASS

function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false; // 异位词必然等长，一行省掉特判

  const count = new Map<string, number>();
  for (const ch of s) count.set(ch, (count.get(ch) ?? 0) + 1); // ① 建频率表

  for (const ch of t) {
    const c = count.get(ch);
    if (!c) return false; // ② 没有这个字母，或已被扣光（0 也是假值）
    count.set(ch, c - 1); // 扣 1
  }
  return true; // 全部扣得动 → 频率完全一致
}

// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('anagram/nagaram → true', isAnagram('anagram', 'nagaram'), true);
check('rat/car → false', isAnagram('rat', 'car'), false);
check('a/ab → false（长度不同）', isAnagram('a', 'ab'), false);
check('a/a → true（单字母）', isAnagram('a', 'a'), true);
check('listen/silent → true', isAnagram('listen', 'silent'), true);

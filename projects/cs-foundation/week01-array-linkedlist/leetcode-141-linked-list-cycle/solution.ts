// LeetCode 141. 环形链表 — 独立题：用「快慢指针」实现（TS）
//
// 【题目】给定链表头 head，判断链表中是否有环：若从某节点出发沿 next 走能再次回到自己 → 有环。
// 【示例】[3,2,0,-4] 环在下标 1（尾节点指回第二个）→ true
//         [1] 无环                                          → false
//         [1,2] 环在下标 0（尾节点指回头部）                  → true
//         [] 空链表                                         → false
// 【约束】节点数 0 ~ 10^4；**必须 O(1) 空间**——不许用 Set/数组记录访问过的节点
// 【套路】快慢指针（见笔记套路2）：slow 走一步、fast 走两步
//         你要自己推明白两件事：① 有环时为什么它俩必然相遇 ② 无环时循环为什么会停
//
// 运行：npm run lc141 —— 现在应 FAIL，填完 TODO 变全 PASS

class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

// 测试脚手架：按数组建链表，pos >= 0 时把尾巴指回下标 pos 造环（-1 = 无环）
function arrToCycle(arr: number[], pos: number): ListNode | null {
  if (arr.length === 0) return null;
  const nodes = arr.map((v) => new ListNode(v));
  for (let i = 0; i < nodes.length - 1; i++) {
    nodes[i].next = nodes[i + 1];
  }
  if (pos >= 0) {
    nodes[nodes.length - 1].next = nodes[pos]; // 尾巴接回环口
  }
  return nodes[0];
}

function hasCycle(head: ListNode | null): boolean {
  let slow = head; // 慢指针：一次一步
  let fast = head; // 快指针：一次两步

  // fast 和 fast.next 都在场才敢走两步（否则 fast.next.next 会撞 null）
  while (fast !== null && fast.next !== null) {
    slow = slow!.next; // 慢的走一步（! ：slow 永远在 fast 后面，fast 没死它就不会死）
    fast = fast.next.next; // 快的走两步
    if (slow === fast) {
      return true; // === 比的是「同一个节点对象」——相遇 = 有环
    }
  }
  return false; // fast 落空 = 冲出终点 = 无环
}

// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('[3,2,0,-4] pos=1 有环', hasCycle(arrToCycle([3, 2, 0, -4], 1)), true);
check('[1] pos=-1 无环', hasCycle(arrToCycle([1], -1)), false);
check('[1,2] pos=0 头就是环口', hasCycle(arrToCycle([1, 2], 0)), true);
check('[] 空链表', hasCycle(arrToCycle([], -1)), false);

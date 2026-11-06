// LC141 默写区 —— 独立第 2 题验收用
// 规则：不看 solution.ts，凭记忆把 hasCycle 补完整，跑 npm run lc141-recall 全 PASS 即过关
// 脚手架（类/建环器/测试）是给的，考点只有 hasCycle 一个函数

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
    nodes[nodes.length - 1].next = nodes[pos];
  }
  return nodes[0];
}

function hasCycle(head: ListNode | null): boolean {
  // TODO: 凭记忆写。提示只有三个词：初始化 → 循环 → 判断（别偷看 solution.ts）
  let slow = head;
  let fast = head;
  while (fast!==null&&fast.next!==null){
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast){
      return true;
    }
  }
  return false;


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

// LeetCode 206. 反转链表 — 作业：把 reverseList 补完（TS）
// 运行：node solution.ts —— 现在应 FAIL，填完 TODO 变全 PASS

class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function arrToList(arr: number[]): ListNode | null {
  const dummy = new ListNode();
  let cur = dummy;
  for (const v of arr) {
    cur.next = new ListNode(v);
    cur = cur.next;
  }
  return dummy.next;
}

function listToArr(head: ListNode | null): number[] {
  const out: number[] = [];
  while (head) {
    out.push(head.val);
    head = head.next;
  }
  return out;
}

function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  while (curr) {
    const next = curr.next; // 1. 先存后继：掉头会覆盖 next 指针，不存就断链丢节点
    curr.next = prev; // 2. 掉头：当前节点指向已反转部分
    prev = curr; // 3. prev 前进到当前节点
    curr = next; // 4. curr 前进到原后继
  }
  return prev; // 循环结束 curr 为 null，新头在 prev
}

// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('[1,2,3,4,5]', listToArr(reverseList(arrToList([1, 2, 3, 4, 5]))), [5, 4, 3, 2, 1]);
check('[] 空链表', listToArr(reverseList(arrToList([]))), []);
check('[1] 单节点', listToArr(reverseList(arrToList([1]))), [1]);

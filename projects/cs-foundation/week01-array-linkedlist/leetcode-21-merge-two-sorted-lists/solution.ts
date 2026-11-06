// LeetCode 21. 合并两个有序链表 — 作业：用 dummy 头实现（TS）
//
// 【题目】给定两条**各自升序**的链表 l1、l2，把所有节点拼接成一条新的升序链表，返回头节点。
// 【示例】l1=[1,2,4]，l2=[1,3,4] → [1,1,2,3,4,4]（交替比较谁小取谁）
//         l1=[]，l2=[]           → []（两条都空，结果空）
//         l1=[]，l2=[0]          → [0]（一条空，直接返回另一条）
// 【约束】每条链长度 0 ~ 50，节点值 0 ~ 50；**空链表是合法输入**（别忘了这条）
//
// 运行：npm run lc21 —— 现在应 FAIL，填完 TODO 变全 PASS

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

function mergeTwoLists(l1: ListNode | null, l2: ListNode | null): ListNode | null {
  // 参考答案：基于你的骨架补全（dummy/指针/循环条件是你搭的，挂肉部分我补）
  const dummy=new ListNode()
  let cur = dummy
  //先设置两个指针
  let p1=l1
  let p2=l2
  while (p1?.val!=null&&p2?.val!=null){
    if (p1.val <= p2.val) {
      cur.next = p1; // 谁小挂谁（相等时挂 l1，保序稳定）
      p1 = p1.next; // 胜者前进
    } else {
      cur.next = p2;
      p2 = p2.next;
    }
    cur = cur.next; // 挂钩走人：cur 挪到刚挂上的节点，永远站在尾部
  }

  // 收尾：循环退出时必有一条是 null，?? 自动取出活着的那条整段接上
  // 双空 → null??null=null；空+单 → 另一条整个挂上，不用分支
  cur.next = p1 ?? p2;

  return dummy.next; // 假头不进结果
}

// ---- 测试 ----
function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

check('[1,2,4]+[1,3,4]', listToArr(mergeTwoLists(arrToList([1, 2, 4]), arrToList([1, 3, 4]))), [1, 1, 2, 3, 4, 4]);
check('[]+[] 空双空', listToArr(mergeTwoLists(arrToList([]), arrToList([]))), []);
check('[]+[0] 空+单', listToArr(mergeTwoLists(arrToList([]), arrToList([0]))), [0]);
check('[2]+[1] 顺序无关', listToArr(mergeTwoLists(arrToList([2]), arrToList([1]))), [1, 2]);

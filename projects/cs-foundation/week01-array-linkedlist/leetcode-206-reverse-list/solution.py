# LeetCode 206. 反转链表 — 作业：把 reverse_list 补完（Python）
# 运行：python3 solution.py —— 现在应 FAIL，填完 TODO 变全 PASS

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def arr_to_list(arr):
    dummy = ListNode()
    cur = dummy
    for v in arr:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next


def list_to_arr(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out


def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next   # 1. 先存后继：掉头会覆盖 next 指针，不存就断链丢节点
        curr.next = prev  # 2. 掉头：当前节点指向已反转部分
        prev = curr       # 3. prev 前进到当前节点
        curr = nxt        # 4. curr 前进到原后继
    return prev           # 循环结束 curr 为 None，新头在 prev


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

ok = True
ok &= check("[1,2,3,4,5]", list_to_arr(reverse_list(arr_to_list([1, 2, 3, 4, 5]))), [5, 4, 3, 2, 1])
ok &= check("[] 空链表", list_to_arr(reverse_list(arr_to_list([]))), [])
ok &= check("[1] 单节点", list_to_arr(reverse_list(arr_to_list([1]))), [1])
raise SystemExit(0 if ok else 1)

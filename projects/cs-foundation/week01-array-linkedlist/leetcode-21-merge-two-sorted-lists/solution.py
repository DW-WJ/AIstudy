# LeetCode 21. 合并两个有序链表 — 作业：用 dummy 头实现（Python）
#
# 【题目】给定两条**各自升序**的链表 l1、l2，把所有节点拼接成一条新的升序链表，返回头节点。
# 【示例】l1=[1,2,4]，l2=[1,3,4] -> [1,1,2,3,4,4]（交替比较谁小取谁）
#         l1=[]，l2=[]           -> []（两条都空，结果空）
#         l1=[]，l2=[0]          -> [0]（一条空，直接返回另一条）
# 【约束】每条链长度 0 ~ 50，节点值 0 ~ 50；**空链表是合法输入**（别忘了这条）
#
# 运行：npm run lc21:py —— 现在应 FAIL，填完 TODO 变全 PASS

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


def merge_two_lists(l1, l2):
    # 阶段① 准备：dummy 起手（同 arr_to_list），cur 站结果尾部
    dummy = ListNode()
    cur = dummy
    p1, p2 = l1, l2  # 两位选手各站各的头

    # 阶段② 主循环：两条链都还有货才比（Python 里 None 是假值，直接用真值判断）
    while p1 and p2:
        if p1.val <= p2.val:
            cur.next = p1  # 谁小挂谁（相等时挂 l1，保序稳定）
            p1 = p1.next   # 胜者前进
        else:
            cur.next = p2
            p2 = p2.next
        cur = cur.next     # 挂钩走人

    # 阶段③ 收尾：必有一条是 None，or 取出活着的那条整段接上
    cur.next = p1 or p2

    return dummy.next  # 阶段④：假头不进结果


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

ok = True
ok &= check("[1,2,4]+[1,3,4]", list_to_arr(merge_two_lists(arr_to_list([1, 2, 4]), arr_to_list([1, 3, 4]))), [1, 1, 2, 3, 4, 4])
ok &= check("[]+[] 空双空", list_to_arr(merge_two_lists(arr_to_list([]), arr_to_list([]))), [])
ok &= check("[]+[0] 空+单", list_to_arr(merge_two_lists(arr_to_list([]), arr_to_list([0]))), [0])
ok &= check("[2]+[1] 顺序无关", list_to_arr(merge_two_lists(arr_to_list([2]), arr_to_list([1]))), [1, 2])
raise SystemExit(0 if ok else 1)

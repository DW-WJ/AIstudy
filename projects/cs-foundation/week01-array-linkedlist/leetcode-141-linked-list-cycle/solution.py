# LeetCode 141. 环形链表 — 独立题：用「快慢指针」实现（Python）
#
# 【题目】给定链表头 head，判断链表中是否有环：若从某节点出发沿 next 走能再次回到自己 -> 有环。
# 【示例】[3,2,0,-4] 环在下标 1（尾节点指回第二个）-> True
#         [1] 无环                                          -> False
#         [1,2] 环在下标 0（尾节点指回头部）                  -> True
#         [] 空链表                                         -> False
# 【约束】节点数 0 ~ 10^4；**必须 O(1) 空间**——不许用 set/列表记录访问过的节点
# 【套路】快慢指针（见笔记套路2）：slow 走一步、fast 走两步
#         你要自己推明白两件事：① 有环时为什么它俩必然相遇 ② 无环时循环为什么会停
#
# 运行：npm run lc141:py —— 现在应 FAIL，填完 TODO 变全 PASS

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def arr_to_cycle(arr, pos):
    """测试脚手架：按数组建链表，pos >= 0 时把尾巴指回下标 pos 造环（-1 = 无环）"""
    if not arr:
        return None
    nodes = [ListNode(v) for v in arr]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if pos >= 0:
        nodes[-1].next = nodes[pos]  # 尾巴接回环口
    return nodes[0]


def has_cycle(head):
    # TODO: 快慢指针——两个指针从哪出发？各自每轮走几步？相遇说明什么、fast 落空说明什么？
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False  # 占位：无环用例会碰巧 PASS，有环用例会 FAIL


# ---- 测试 ----
def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

ok = True
ok &= check("[3,2,0,-4] pos=1 有环", has_cycle(arr_to_cycle([3, 2, 0, -4], 1)), True)
ok &= check("[1] pos=-1 无环", has_cycle(arr_to_cycle([1], -1)), False)
ok &= check("[1,2] pos=0 头就是环口", has_cycle(arr_to_cycle([1, 2], 0)), True)
ok &= check("[] 空链表", has_cycle(arr_to_cycle([], -1)), False)
raise SystemExit(0 if ok else 1)

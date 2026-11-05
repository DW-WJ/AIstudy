# Map 方法实验室 · Python dict 对照版
# 运行：npm run map-lab:py
# 对照笔记：notes/cs-foundation/map-方法速查.md

def check(name, got, want):
    ok = got == want
    print(f"{'PASS' if ok else 'FAIL'} {name} -> {got}")
    return ok

ok = True

# ---- CRUD ----
d = {}
d["a"] = 1  # set = 下标赋值
d["b"] = 2
ok &= check("取值", d["a"], 1)
ok &= check("get 未命中给默认值", d.get("z", "默认"), "默认")
ok &= check("in 判存在", "b" in d, True)
ok &= check("len", len(d), 2)
ok &= check("pop 删并返回", d.pop("a"), 1)
ok &= check("pop 后 len", len(d), 1)

# ---- 计数器（默认值写在 get 里）----
count = {}
for w in ["a", "b", "a", "c", "a"]:
    count[w] = count.get(w, 0) + 1
ok &= check("计数 a", count["a"], 3)
ok &= check("计数 b", count["b"], 1)

# ---- 分组 ----
grouped = {}
for n in [101, 102, 201]:
    grouped.setdefault(str(n)[0], []).append(n)
ok &= check("setdefault 分组", grouped["1"], [101, 102])

# ---- 遍历 ----
m2 = {"x": 1, "y": 2}
ok &= check("items", sorted(m2.items()), [("x", 1), ("y", 2)])
ok &= check("keys", sorted(m2.keys()), ["x", "y"])
ok &= check("values", sorted(m2.values()), [1, 2])

# ---- 对比 JS：python 用对象当 key 需要可哈希类型 ----
# d[{id: 1}] 会 TypeError: unhashable type: 'dict'
# 字典本身不能当 key，但 tuple 可以：{(1, 2): "坐标"} -> 对应 JS 对象 key 的场景

raise SystemExit(0 if ok else 1)

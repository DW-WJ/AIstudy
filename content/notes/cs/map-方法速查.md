---
title: "Map 方法速查（JS/TS）+ Python dict 对照"
summary: "对比普通对象 {}，Map 的三个优势： 1. key 可以是任意类型——对象、函数都能当 key（Two Sum 用数字，但这是底气） 2. 保插入顺序，遍历可预测 3. API 干净——size 是方法属性，增删查各有专法，不用 hasOwnProperty 那套"
tags: ["CS 基础"]
---

## 什么时候用 Map

对比普通对象 `{}`，Map 的三个优势：
1. **key 可以是任意类型**——对象、函数都能当 key（Two Sum 用数字，但这是底气）
2. **保插入顺序**，遍历可预测
3. **API 干净**——`size` 是方法属性，增删查各有专法，不用 `hasOwnProperty` 那套

## CRUD 方法（背这六个就够日常用）

```ts
const m = new Map<number, string>();
m.set(1, 'a');        // 增/改：返回 map 本身，可链式
m.get(1);             // 查：命中返回值，没命中返回 undefined（不是 null！）
m.has(1);             // 判存在：boolean
m.delete(1);          // 删：返回是否真的删掉了
m.size;               // 个数：属性不是方法，没有括号
new Map([[1, 'a']]);  // 从键值对数组初始化
```

## 遍历四件套

```ts
for (const [k, v] of m) {}      // 默认遍历 entries（所以能解构 [k,v]）
for (const k of m.keys()) {}
for (const v of m.values()) {}
m.forEach((v, k) => {})         // 注意参数顺序：值在前，键在后！

[...m]                          // 展开成 [[k,v], ...] 数组
Object.fromEntries(m)           // 转成普通对象 {k: v}
```

## 三个惯用法

**1. 计数器**（词频、统计的万能起手）

```ts
count.set(x, (count.get(x) ?? 0) + 1);
```

`??`：只有 `null/undefined` 才取右边，`0` 不触发——所以首次计数从 0 起步不炸。**不能用 `||`**，`||` 连 0 都会短路，计数永远从 1 开始。

**2. 查配对面**（Two Sum 的核心）

```ts
if (seen.has(need)) return [seen.get(need)!, i]; // 先查
seen.set(nums[i], i);                             // 再存
```

**3. 分组/建索引**

```ts
if (!m.has(key)) m.set(key, []);
m.get(key)!.push(value);   // 数组不存在先建空的，再往里塞
```

## Python dict 对照（同一张表两套肌肉）

| JS Map | Python dict | 说明 |
|---|---|---|
| `m.get(k)` | `d.get(k, 默认值)` | py 版可以指定默认值，更省事 |
| `m.set(k, v)` | `d[k] = v` | py 用下标赋值 |
| `m.has(k)` | `k in d` | py 有 `in` 运算符 |
| `m.delete(k)` | `d.pop(k)` / `del d[k]` | |
| `m.size` | `len(d)` | |
| `m.entries()` | `d.items()` | |
| `count.set(x, (count.get(x) ?? 0) + 1)` | `d[x] = d.get(x, 0) + 1` | py 默认值写在 get 里 |
| 手写计数 | `from collections import Counter` | `Counter(words).most_common(3)` 直接出 Top3 |

## 易错点清单

- `m.get()` 没命中是 `undefined`，判空用 `??` / `has()`，别用 `!m.get(k)`（值恰好是 0/false 会误判）
- `size` / `len` 不带括号（JS）——`m.size()` 是 TypeError
- `forEach` 参数是 `(值, 键)`，和直觉相反
- 对象当 key 用的是**引用**：同一个对象字面量写两遍是两个 key

// Map 方法实验室 — 速查笔记 notes/cs-foundation/map-方法速查.md 的配套
// 运行：npm run map-lab

function check(name: string, got: unknown, want: unknown): void {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

// ---- CRUD ----
const m = new Map<number, string>();
m.set(1, 'a').set(2, 'b'); // set 返回 map 本身，可链式
check('get 命中', m.get(1), 'a');
check('get 未命中是 undefined', m.get(9), undefined);
check('has', m.has(2), true);
check('size（属性）', m.size, 2);
check('delete 返回是否删成', m.delete(1), true);
check('delete 后 size', m.size, 1);
check('从数组初始化', [...new Map([['x', 1], ['y', 2]])], [['x', 1], ['y', 2]]);

// ---- 惯用法 1：计数器（?? 保证首次从 0 起步）----
const count = new Map<string, number>();
for (const w of ['a', 'b', 'a', 'c', 'a']) {
  count.set(w, (count.get(w) ?? 0) + 1);
}
check('计数 a', count.get('a'), 3);
check('计数 b', count.get('b'), 1);

// ---- 惯用法 3：分组 ----
const grouped = new Map<string, number[]>();
for (const n of [101, 102, 201]) {
  const key = String(n)[0];
  if (!grouped.has(key)) grouped.set(key, []);
  grouped.get(key)!.push(n);
}
check('按首位分组', grouped.get('1'), [101, 102]);

// ---- 遍历四件套 ----
const m2 = new Map([['x', 1], ['y', 2]]);
check('for...of 默认 entries', [...m2], [['x', 1], ['y', 2]]);
check('keys', [...m2.keys()], ['x', 'y']);
check('values', [...m2.values()], [1, 2]);
const seen: string[] = [];
m2.forEach((v, k) => seen.push(`${k}=${v}`)); // 参数顺序：值在前键在后
check('forEach 顺序', seen, ['x=1', 'y=2']);
check('转对象', Object.fromEntries(m2), { x: 1, y: 2 });

// ---- Map 特有：对象当 key（按引用）----
const objKey = new Map<object, number>();
const obj = { id: 1 };
objKey.set(obj, 42);
check('对象 key 命中', objKey.get(obj), 42);
check('不同对象字面量不命中', objKey.get({ id: 1 }), undefined);

---
title: "BE-05 · Express 服务端框架（路径第 4 步）"
summary: "Express 像一条装配流水线：请求从传送带（中间件链）进来，每站工人（middleware）可以看一眼、干点活、 决定往下传还是就地拦截（res.send 收尾）；路由（route）是流水线上按地址分拣的岔口； 最后没被拦下的进错误处理站（4 参数的 error handler）统一打包出厂。你写的每个接口就是给流…"
date: "2026-11-30T18:09:16"
tags: ["后端"]
---

# BE-05 · Express 服务端框架（路径第 4 步）

> 前置知识：你写过前端，`fetch` 是客户端那一半；本课写服务端这一半——**Express**（Node.js 生态最主流的
> 轻量 Web 框架）。语言按 README 语言策略：**TS 主语言，Node 后端直接用，Java 不学**——
> 「一鱼三吃」里的一吃就是：前端、AI 脚本、后端全在一门语言里。

## 心智模型（一句话比喻）

**Express 像一条装配流水线**：请求从传送带（中间件链）进来，每站工人（middleware）可以看一眼、干点活、
决定往下传还是就地拦截（`res.send` 收尾）；**路由（route）是流水线上按地址分拣的岔口**；
最后没被拦下的进**错误处理站**（4 参数的 error handler）统一打包出厂。你写的每个接口就是给流水线加一个岔口。

## 机制讲解（从零讲清）

### 第 0 层：最小骨架（可直接抄）

```ts
import express from 'express';
const app = express();

app.use(express.json());              // 解析请求体（没有它 req.body 是 undefined）
app.get('/api/health', (_req, res) => {
  res.json({ code: 0, message: 'ok', data: { status: 'up' }, requestId: 'req_1' });
});

app.listen(3000, () => console.log('listening on http://localhost:3000'));
```

跑起来的三件套：`npm i express` → `npx tsx src/index.ts`（或 node 编译后运行）→ 浏览器/curl 打 3000 端口。

### 第 1 层：路由——URL + 动词的落地处

01 课的 RESTful 契约在这里兑现：

```ts
app.get('/api/questions', listQuestions);      // GET  列表
app.get('/api/questions/:id', getQuestion);    // GET  单个，:id 是路径参数 → req.params.id
app.post('/api/questions', createQuestion);    // POST 新建，body → req.body
app.patch('/api/questions/:id', updateQuestion);
app.delete('/api/questions/:id', deleteQuestion);
```

`app.use('/api/questions', questionRouter)` 把同前缀的路由拆进独立文件（Router），项目大了必须拆。

### 第 2 层：中间件——一切皆中间件

中间件（middleware）= `(req, res, next) => void` 形式的函数，**按注册顺序执行**，是 Express 的全部世界观：

- **内置**：`express.json()`（解析 body）、`cors()`（跨域头，前端联调必配）
- **业务前站**：鉴权中间件——`req.user = verifyToken(req)` 后 `next()`，验不过直接 `res.status(401).json(...)` 收尾
- **路由本身**：`app.get(path, handler)` 里 handler 也是中间件
- **后站**：日志、耗时统计——想「先执行再收尾」就写两个，一个在 `next()` 前干、一个在后干

顺序即语义：`express.json()` 必须注册在路由前（先解析才能读 body）；鉴权中间件放在需要保护的路由组前面。

### 第 3 层：错误处理——一个统一出口

Express 靠**函数参数个数**识别错误中间件：`app.use((err, req, res, next) => ...)`（4 个参数）。
约定：任何中间件里 `next(err)` 或 handler 里 `throw`/`Promise.reject` → 跳过所有正常站，直达错误站。

铁律（新手最常破）：**async handler 里 await 挂了必须手动接住**——Express 4 不会自动捕获 rejected Promise：

```ts
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

app.post('/api/questions', wrap(async (req, res) => {
  const q = await createQuestion(req.body);      // 这里 throw 会掉进错误中间件
  res.status(201).json({ code: 0, message: 'ok', data: q, requestId: req.id });
}));

// 全站唯一错误出口（放在所有路由之后）
app.use((err, req, res, next) => {
  console.error(req.id, err);                    // 细节进日志，用 requestId 关联
  res.status(err.status ?? 500).json({
    code: err.code ?? 50000,
    message: err.status ? err.message : '服务器开小差了',   // 500 不泄漏内部细节（01 课坑 4）
    data: null, requestId: req.id,
  });
});
```

### 第 4 层：呼应毕业产出——「把 rag-mini 包成 API」

rag-mini 现在是个本地 demo（检索 → 塞上下文 → 模型回答）。包成 API = 给它焊上流水线：

1. `POST /api/ask`，body `{question}` → 调你已有的 RAG 逻辑 → 返回 `{code:0, data:{answer, citations}}`
2. 加 `express.json()` + 跨域 + 统一响应（01 课形状）+ 一个错误出口（本课第 3 层）
3. 再挂 JWT 中间件（04 课）就是「带鉴权的 API」——**这就是 `hello-api` 与 rag-mini API 化的合流**。

进阶方向：企业级规范（依赖注入、模块化、装饰器）看 [NestJS](https://nestjs.com/)（已实测），学完 Express 再看。

## ASCII 图（中间件链数据流）

```
 请求                                 Express app
  |                                     |
  | GET /api/questions/42  (带 Bearer)  |
  |------------------------------------>|  express.json()      解析 body → next()
  |                                     |  cors()              放行跨域 → next()
  |                                     |  authMiddleware      验签 ✗→401 收尾
  |                                     |        ✓ req.user=id → next()
  |                                     |  路由分拣: GET /api/questions/:id
  |                                     |    handler: 查库 → res.json({code:0,...})
  |<------------------------------------|    （res.send 即终止，不再往后走）
  |
  | POST /api/questions  body 缺 title   |
  |------------------------------------>|  ...走到 handler → throw 业务错误
  |                                     |  → next(err) 跳过所有正常站
  |                                     |  → 4参数错误中间件：日志 + {code:10001}
  |<------------------------------------|    HTTP 400 统一形状
```

## 例题

**例 1（请求→响应）：最小服务起步**

- 输入：`curl http://localhost:3000/api/health`
- 输出：`{"code":0,"message":"ok","data":{"status":"up"},"requestId":"req_1"}`，HTTP 200。
- 验收意义：骨架跑通 = 端口、路由、统一响应三件事同时活了。

**例 2（请求→响应）：带鉴权的创建接口**

- 输入：`POST /api/questions`，头 `Authorization: Bearer ***，body `{"title":"什么是索引？","body":"..."}`
- 处理链：auth 中间件验签通过（挂 `req.user`）→ handler 校验 title 非空 → INSERT →
- 输出：HTTP 201，`{"code":0,"message":"ok","data":{"id":43,"title":"什么是索引？"},"requestId":"req_b7"}`
- 若 token 过期：auth 中间件**就地**返回 HTTP 401 + `{"code":20001,...}`，handler 根本不会执行。

**例 3（错误路径）：async 里没包 wrap 的下场**

- 输入：handler 里 `await db.query('SELECT ...')` 抛错，且没用 `wrap()` 接住。
- 输出：Express 4 下**不进错误中间件**——请求挂起直到超时，前端 Network 一片 pending，
  日志里毫无痕迹。加 `wrap()` 后同输入：HTTP 500 + `{"code":50000,"message":"服务器开小差了"}`，
  控制台有 `requestId + err` 完整堆栈。
- 结论：错误出口没接住 = 排障时「连错都看不见」，这比报错本身更可怕。

## 常见坑

1. **async handler 不包 `wrap`**：rejected Promise 无人接，请求悬挂、错误中间件形同虚设（见例 3）。
2. **`express.json()` 忘注册或注册在路由后**：`req.body` 永远 undefined，POST 全军覆没；顺序即语义。
3. **每个路由各写一套错误响应**：不收敛到统一错误中间件，形状早晚跑偏（01 课坑 2 重演）；
   业务错误用「带 status/code 的 err + `next(err)`」统一出口。
4. **错误中间件没放最后 / 放了超过 4 个参数**：Express 认不出它是错误处理器，err 直接被吞。
5. **跨域只在前端改**：CORS 是**服务端响应头**的事——不配 `cors()` 中间件，浏览器预检不过，前端怎么改都白搭。

## 自检 3 问

1. 中间件的执行顺序由什么决定？`express.json()` 为什么必须注册在路由前？
2. Express 怎么识别「错误中间件」？async handler 的错误为什么常常进不了它？
3. 把 rag-mini 包成 API，最少要焊上哪四样东西？

<details>
<summary>点击查看答案</summary>

1. 按 `app.use/动词方法` 的**注册顺序**依次执行，每个调 `next()` 才放行到下一个。
   `express.json()` 在路由前才能先把请求体解析进 `req.body`，否则 handler 读到 undefined。
2. 靠**4 个参数** `(err, req, res, next)` 识别。Express 4 不会自动捕获 async 函数里 rejected 的
   Promise——错误没变成 `next(err)` 调用，就永远到不了错误中间件，必须手动 `try/catch` 或 `wrap` 接住。
3. ① `POST /api/ask` 路由接住问题、调用 rag-mini 逻辑；② 统一响应形状（01 课 JSON）；
   ③ 统一错误出口（4 参数中间件）；④ 跨域 +（可选）JWT 鉴权中间件。

</details>

## 对应路线

- **ROADMAP 后端路径第 4 步「服务端框架」**：Express 起步（进阶看 [NestJS](https://nestjs.com/)），
  Node + TS 全栈一鱼三吃 → 动手：hello-api 骨架。
- 本课验收：**CRUD + 鉴权全部跑通**——路由表（第 1 层）+ auth 中间件（第 2 层）+ 统一错误出口（第 3 层）
  合起来就是验收清单。
- 资料：[Express 官方文档](https://expressjs.com/)（第 4 步主力框架，已实测）、
  [Node.js API 文档](https://nodejs.org/docs/latest/api/)（fs / http / stream 内置字典，已实测）。
- 毕业检验（第 6 步）：**把 rag-mini 包成 API**——按第 4 层三步走，包完回头对一遍 01 课的契约表。

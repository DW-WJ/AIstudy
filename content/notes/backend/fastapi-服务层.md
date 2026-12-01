---
title: "FastAPI 服务层（把 RAG/Agent 包成 API）"
summary: "Node 仍是主后端；Python 只负责能力层：Pydantic 入参、异步调用、SSE 流式、健康检查与密钥边界。"
date: 2026-12-01
tags: ["Python", "FastAPI", "后端"]
---

## 心智模型

**一个系统，两个后端，各管一段。**

- Node / Next 管业务：登录、权限、会话、业务表、页面接口。
- Python 管能力：模型调用、检索、重排、评测、数据处理。
- 两边只通过 HTTP 说话，**不互相 import，不共享进程**。

这样做的好处是边界清楚：换模型、换向量库只动 Python；改业务规则只动 Node。代价是多一跳网络，所以要把超时、重试、错误码约定好。

**先有脚本，再有服务。** 如果你已经有一个能跑的 `rag_demo.py`，FastAPI 只是给它套一层「收参数 → 调函数 → 返回/流式输出」，不要借机重写业务。

## 最小服务

```text
rag-service/
  app/
    main.py
    rag.py          # 你原来跑通的检索与生成
  requirements.txt
```

```text
fastapi
uvicorn[standard]
pydantic
httpx
```

```python
# app/main.py
import asyncio
import json
import os
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

MODEL_API_KEY = os.environ["MODEL_API_KEY"]  # 没配就启动失败，别给默认值

app = FastAPI(title="rag-service")


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    top_k: int = Field(default=4, ge=1, le=10)


class Citation(BaseModel):
    title: str
    path: str
    score: float


async def retrieve(question: str, top_k: int) -> list[Citation]:
    # 换成你的 Chroma / 向量库查询
    return [Citation(title="示例笔记", path="notes/rag/01.md", score=0.82)][:top_k]


async def generate(question: str, citations: list[Citation]) -> AsyncIterator[str]:
    # 换成真实 SDK 的流式调用；这里用占位文本演示协议
    for char in f"根据 {len(citations)} 条资料回答：{question}":
        await asyncio.sleep(0.01)
        yield char


async def stream_answer(question: str, top_k: int) -> AsyncIterator[str]:
    citations = await retrieve(question, top_k)
    payload = {"citations": [item.model_dump() for item in citations]}
    yield f"data: {json.dumps(payload, ensure_ascii=False)}\n\n"

    async for token in generate(question, citations):
        yield f"data: {json.dumps({'delta': token}, ensure_ascii=False)}\n\n"

    yield "data: [DONE]\n\n"


@app.get("/healthz")
async def healthz() -> dict[str, bool]:
    return {"ok": True}


@app.post("/rag/answer")
async def answer(req: AskRequest) -> StreamingResponse:
    return StreamingResponse(
        stream_answer(req.question, req.top_k),
        media_type="text/event-stream",
        headers={
            "cache-control": "no-cache, no-transform",
            "x-accel-buffering": "no",
        },
    )
```

启动：

```bash
uvicorn app.main:app --reload --port 8000
```

打开 `http://127.0.0.1:8000/docs`，FastAPI 会按 Pydantic 模型生成可调试的接口文档——这也是它比手写 Flask 路由省事的地方。

## 三个关键点

### 1. Pydantic 就是接口契约

`AskRequest` 同时干三件事：解析 JSON、校验范围、生成文档。`top_k` 超过 10 会直接返回 422，不用在函数里写 if。

### 2. 异步链路不要被同步 SDK 卡住

`async def` 里调同步的模型 SDK，会把事件循环堵死，流式立刻变成「攒一波再吐」。两种解法：

- 用 SDK 的异步客户端（`AsyncOpenAI` 之类）；
- 只有同步客户端时，用 `await asyncio.to_thread(...)` 包一层。

### 3. SSE 的格式必须严格

每条消息以 `data: ` 开头、以**两个换行**结束；结束发 `data: [DONE]`。少一个换行，前端就会一直等。中间层要关缓冲（`x-accel-buffering: no`，Nginx 关 `proxy_buffering`），否则「流式」只是名义上的。

## 和 Node / Next 对接

```ts
const response = await fetch('http://127.0.0.1:8000/rag/answer', {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    authorization: `Bearer ${process.env.RAG_SERVICE_TOKEN}`
  },
  body: JSON.stringify({ question, top_k: 4 })
})

if (!response.ok) {
  const detail = await response.text()
  throw new Error(`rag service ${response.status}: ${detail}`)
}
```

约定三件事：

1. **鉴权**：Python 服务不直接暴露公网；Node 调它时带内部 token。
2. **超时**：连接超时 3 秒、整体超时按场景设；流式请求不要用一刀切的 30 秒。
3. **错误格式**：非 2xx 返回 `{"error": {"code": "...", "message": "..."}}`，Node 原样转成自己的错误码。

跨域只在浏览器直连时才需要；首选让 Next 的 `route.ts` 同源转发，少一层 CORS 配置。

## 部署 checklist

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
```

- 密钥只从环境变量读，仓库里放 `.env.example`；
- 健康检查接 `/healthz`，进程挂了能被拉起；
- 日志记录请求 id、耗时、token 用量，不记录完整用户输入；
- 流式连接会长期占用 worker，`workers` 不是越大越好，按并发压测再定；
- 先在本地把 Node → Python → 模型 全链路跑通，再谈容器化。

## 验收

- `GET /healthz` 返回 200。
- `POST /rag/answer` 用 `curl -N` 能看到逐条 `data:`，首条在 2 秒内出现。
- 传空问题或 `top_k=99` 返回 422，而不是 500。
- Node 侧断开连接后，Python 的生成能停止（检查日志没有继续跑）。
- 全仓库搜索不到硬编码的 API Key。
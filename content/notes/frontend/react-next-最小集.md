---
title: "React + Next.js 最小集（从 Vue 迁过来）"
summary: "不重学前端，只做概念映射：React 的 state/effect、Next 的 App Router，以及一个能中断的流式对话页。"
date: 2026-12-01
tags: ["React", "Next.js", "前端"]
---

## 心智模型

**React 只做一件事：UI = f(state)。** 状态变了，组件重新执行，界面跟着变；数据往下传，事件往上传。你写 Vue 时熟悉的「响应式」，在 React 里换成了「显式 setState + 重新渲染」。

**Next.js = React + 文件路由 + 服务端能力。** `app/` 目录下的文件就是路由；组件默认在服务端渲染，需要交互时才加 `'use client'` 拉到浏览器。

所以别把它当新语言学。你已经会组件、props、列表渲染、条件渲染，缺的只是写法映射和两个新边界：**server/client 边界**、**流式响应**。

## Vue → React 对照

| Vue 3 | React | 说明 |
| --- | --- | --- |
| `ref()` / `reactive()` | `useState()` | React 不追踪对象内部变化，更新要换新对象 |
| `computed()` | 直接算 / `useMemo()` | 大多数计算直接写在渲染里就够 |
| `watch()` / `watchEffect()` | `useEffect()` | 依赖数组决定何时重跑 |
| `v-if` | `cond && <Comp />` | 三元或与运算 |
| `v-for` | `list.map(item => ...)` | 每项要给稳定 `key` |
| `props` + `emit` | `props` + 回调函数 | 父传子用 props，子调父传函数 |
| `<slot />` | `children` | 组合方式不同，目的相同 |
| `onMounted` | `useEffect(fn, [])` | 空依赖只跑一次 |

两个最容易踩的差异：

1. **状态不可变**：`items.push(x)` 不会触发更新，要 `setItems([...items, x])`。
2. **闭包旧值**：`useEffect` 里读到的是当次渲染的 state；依赖没写全就会拿到旧值。

## Hooks 最小集

```tsx
'use client'

import { useEffect, useRef, useState } from 'react'

export function Counter() {
  const [count, setCount] = useState(0)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    timer.current = window.setInterval(() => {
      setCount((value) => value + 1)
    }, 1000)
    return () => {
      if (timer.current) window.clearInterval(timer.current)
    }
  }, [])

  return <button onClick={() => setCount(0)}>重置 {count}</button>
}
```

- `useState`：唯一会触发重渲染的状态来源。
- `useRef`：跨渲染保存可变值，改了**不会**重渲染，适合存 timer、AbortController。
- `useEffect`：同步外部系统（订阅、请求、DOM）。依赖数组写全，清理函数必须写。

## Next App Router 三件事

```text
app/
  layout.tsx        # 全局壳，包住所有页面
  page.tsx          # 路由 /
  chat/page.tsx     # 路由 /chat
  api/chat/route.ts # 后端接口 POST /api/chat
```

1. **组件默认是 Server Component**：能直接读文件、查库、拿密钥，但**不能用** `useState` / `useEffect` / `onClick`。
2. **需要交互就加 `'use client'`**：这一行把该文件及其子组件拉到浏览器。
3. **接口写在 `route.ts`**：导出 `GET` / `POST` 函数，返回 `Response`。

```tsx
// app/api/chat/route.ts
export async function POST(request: Request) {
  const { question } = await request.json()
  const upstream = await fetch('http://127.0.0.1:8000/rag/answer', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question })
  })

  if (!upstream.ok || !upstream.body) {
    return Response.json({ error: 'upstream_failed' }, { status: 502 })
  }

  return new Response(upstream.body, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform'
    }
  })
}
```

这一层只做转发和鉴权，不塞业务逻辑；模型调用留在 Python 服务里。

## 流式对话页

```tsx
'use client'

import { useRef, useState } from 'react'

export function Chat() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  async function send() {
    if (!question.trim() || busy) return
    setBusy(true)
    setAnswer('')
    abortRef.current = new AbortController()

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question }),
        signal: abortRef.current.signal
      })
      if (!response.ok || !response.body) throw new Error('请求失败')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split('\n\n')
        buffer = events.pop() ?? ''
        for (const event of events) {
          const line = event.split('\n').find((item) => item.startsWith('data: '))
          if (!line) continue
          const payload = line.slice(6)
          if (payload === '[DONE]') continue
          const { delta } = JSON.parse(payload)
          setAnswer((text) => text + delta)
        }
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setAnswer('出错了，请稍后重试。')
      }
    } finally {
      setBusy(false)
      abortRef.current = null
    }
  }

  return (
    <div>
      <textarea value={question} onChange={(event) => setQuestion(event.target.value)} />
      <button onClick={send} disabled={busy}>发送</button>
      <button onClick={() => abortRef.current?.abort()} disabled={!busy}>停止</button>
      <pre>{answer}</pre>
    </div>
  )
}
```

如果直接用 Vercel AI SDK，`useChat` 会把读取流、拼接消息、停止生成都封装好。但先手写一遍，才知道它替你做了什么。

## 五个常见坑

1. **Hydration mismatch**：渲染里用了 `Date.now()`、`Math.random()` 或 `localStorage`，服务端和浏览器结果不一致。把这类逻辑放进 `useEffect`。
2. **Server Component 用了 Hook**：报错就去文件顶部加 `'use client'`，但加之前先想清楚这一块是否真的需要交互。
3. **流被缓冲**：中间层（Nginx、某些运行时）会攒满再发；响应头加 `no-transform`，Nginx 关 `proxy_buffering`。
4. **停止按钮无效**：fetch 要带 `signal`，且组件卸载时 `abort()`。
5. **跨域**：Next 直连 FastAPI 会触发 CORS；优先让 Next 的 `route.ts` 同源转发。

## 验收

- 用 `npx create-next-app@latest` 起一个项目，`app/chat/page.tsx` 能发消息并逐字显示。
- 点「停止」能中断，网络面板里请求状态是 canceled。
- 刷新页面不报 hydration 错误。
- 能对着代码说清：哪部分是 Server Component，哪部分是 Client Component，流从哪个进程流到哪个进程。
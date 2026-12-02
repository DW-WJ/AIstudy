export function runCode({ code, functionName, tests, typescript = false, timeout = 2500 }) {
  return new Promise((resolve) => {
    let worker
    try {
      worker = new Worker(new URL('./runner-worker.js', import.meta.url))
    } catch (error) {
      resolve({ error: `当前环境不支持 Web Worker：${error.message || error}`, logs: [] })
      return
    }

    let settled = false
    const finish = (payload) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      worker.terminate()
      resolve(payload)
    }

    const timer = window.setTimeout(() => {
      finish({ error: `运行超过 ${timeout}ms，检查是否有死循环或过大的输入。`, logs: [] })
    }, timeout)

    worker.onmessage = (event) => finish(event.data)
    worker.onerror = (event) => finish({ error: event.message || 'Worker 运行错误', logs: [] })
    worker.postMessage({ code, functionName, tests, typescript })
  })
}
export function runPython({
  code,
  functionName,
  tests,
  onStatus,
  loadTimeout = 30000,
  runTimeout = 6000
}) {
  return new Promise((resolve) => {
    let worker
    try {
      worker = new Worker(new URL('./python-runner-worker.js', import.meta.url))
    } catch (error) {
      resolve({ error: `当前环境不支持 Web Worker：${error.message || error}`, logs: [] })
      return
    }

    let settled = false
    let timer = window.setTimeout(() => {
      finish({ error: 'Python 运行时加载超时，请检查网络后重试。', logs: [] })
    }, loadTimeout)

    const finish = (payload) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      worker.terminate()
      resolve(payload)
    }

    worker.onmessage = (event) => {
      const data = event.data || {}
      if (data.status === 'loading') {
        if (onStatus) onStatus('正在加载 Python 运行时…')
        return
      }
      if (data.status === 'running') {
        if (onStatus) onStatus('运行中…')
        window.clearTimeout(timer)
        timer = window.setTimeout(() => {
          finish({ error: `Python 运行超过 ${runTimeout}ms，检查是否有死循环。`, logs: [] })
        }, runTimeout)
        return
      }
      finish(data)
    }
    worker.onerror = (event) => finish({ error: event.message || 'Python Worker 运行错误', logs: [] })
    worker.postMessage({ code, functionName, tests })
  })
}

const PYODIDE_VERSION = '0.27.7'
const PYODIDE_BASE = `https://unpkg.com/pyodide@${PYODIDE_VERSION}/`

let runtimePromise = null

function formatError(error) {
  if (!error) return '未知错误'
  if (error.message) return String(error.message)
  return String(error)
}

function getRuntime() {
  if (!runtimePromise) {
    runtimePromise = (async () => {
      importScripts(`${PYODIDE_BASE}pyodide.js`)
      return loadPyodide({ indexURL: PYODIDE_BASE })
    })()
  }
  return runtimePromise
}

self.onmessage = async function (event) {
  const { code, functionName, tests } = event.data || {}
  const logs = []

  try {
    self.postMessage({ status: 'loading' })
    const py = await getRuntime()
    self.postMessage({ status: 'running' })

    py.setStdout({ batched: (line) => logs.push(line) })
    py.setStderr({ batched: (line) => logs.push(line) })

    self.fetch = undefined
    self.XMLHttpRequest = undefined
    self.WebSocket = undefined

    try {
      await py.runPythonAsync(code)
    } catch (error) {
      self.postMessage({
        error: `Python 代码执行出错：${formatError(error)}`,
        logs
      })
      return
    }

    const hasFunction = py.runPython(
      `'${functionName}' in globals() and callable(${functionName})`
    )
    if (!hasFunction) {
      self.postMessage({
        error: `没有找到函数 ${functionName}，请检查函数名是否写对。`,
        logs
      })
      return
    }

    const results = []
    for (let index = 0; index < (tests || []).length; index += 1) {
      const test = tests[index]
      const started = performance.now()
      try {
        py.globals.set('__args__', py.toPy(test.args))
        py.globals.set('__expected__', py.toPy(test.expected))
        py.runPython(`__result__ = ${functionName}(*__args__)`)
        const ok = py.runPython('bool(__result__ == __expected__)')
        const value = py.runPython(
          "import json; json.dumps(__result__, ensure_ascii=False, default=str)"
        )
        results.push({
          index: index + 1,
          ok: Boolean(ok),
          value: String(value),
          expected: JSON.stringify(test.expected),
          args: (test.args || []).map((item) => JSON.stringify(item)),
          elapsed: Math.round((performance.now() - started) * 100) / 100
        })
      } catch (error) {
        results.push({
          index: index + 1,
          ok: false,
          value: `抛错：${formatError(error)}`,
          expected: JSON.stringify(test.expected),
          args: (test.args || []).map((item) => JSON.stringify(item)),
          elapsed: Math.round((performance.now() - started) * 100) / 100
        })
      }
    }

    self.postMessage({ results, logs })
  } catch (error) {
    self.postMessage({
      error: `Python 运行时加载失败：${formatError(error)}\n首次使用需要联网加载 Pyodide（约 10 MB），请检查网络后重试。`,
      logs
    })
  }
}

function splitParams(params) {
  const parts = []
  let current = ''
  let depth = 0
  for (const char of params) {
    if (char === '<' || char === '(' || char === '[' || char === '{') depth += 1
    if (char === '>' || char === ')' || char === ']' || char === '}') depth -= 1
    if (char === ',' && depth === 0) {
      parts.push(current)
      current = ''
      continue
    }
    current += char
  }
  if (current.trim()) parts.push(current)
  return parts
}

function stripParam(param) {
  const text = param.trim()
  if (!text) return ''
  const rest = text.startsWith('...') ? '...' : ''
  const body = text.slice(rest.length).trim()
  const match = body.match(/^([A-Za-z_$][\w$]*)\s*\??\s*:\s*([\s\S]+)$/)
  if (!match) return text
  const typeAndDefault = match[2]
  const equalIndex = typeAndDefault.indexOf('=')
  const fallback = equalIndex >= 0 ? ` ${typeAndDefault.slice(equalIndex).trim()}` : ''
  return `${rest}${match[1]}${fallback}`
}

function stripParams(params) {
  return splitParams(params).map(stripParam).join(', ')
}

function stripTypes(code) {
  let source = String(code)
  source = source.replace(/\binterface\s+[A-Za-z_$][\w$]*\s*\{[^{}]*\}/g, '')
  source = source.replace(/\btype\s+[A-Za-z_$][\w$]*\s*=\s*[^;\n]+;?/g, '')
  source = source.replace(
    /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*(?::\s*[^{]+)?\{/g,
    (_match, name, params) => `function ${name}(${stripParams(params)}) {`
  )
  source = source.replace(
    /\(([^()]*)\)\s*:\s*[^=;{]+=>/g,
    (_match, params) => `(${stripParams(params)}) =>`
  )
  source = source.replace(
    /\b(const|let|var)\s+([A-Za-z_$][\w$]*)\s*:\s*[^=;\n]+(?==)/g,
    '$1 $2 '
  )
  source = source.replace(/\bnew\s+([A-Za-z_$][\w$]*)\s*<[^<>]*>/g, 'new $1')
  source = source.replace(/\s+as\s+(?:const\s+)?[A-Za-z_$][\w$]*(?:\s*<[^<>]*>)?(?:\[\])?/g, '')
  return source
}

function formatValue(value) {
  if (typeof value === 'string') return JSON.stringify(value)
  if (typeof value === 'undefined') return 'undefined'
  if (typeof value === 'function') return '[function]'
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function formatError(error) {
  if (!error) return '未知错误'
  if (error.stack) return String(error.stack)
  return String(error.message || error)
}

function sameValue(left, right) {
  if (Object.is(left, right)) return true
  if (typeof left !== typeof right) return false
  try {
    return JSON.stringify(left) === JSON.stringify(right)
  } catch {
    return false
  }
}

self.onmessage = function (event) {
  const { code, functionName, tests, typescript } = event.data || {}
  const logs = []
  const capture = (...args) => logs.push(args.map(formatValue).join(' '))
  const fakeConsole = {
    log: capture,
    info: capture,
    warn: capture,
    error: capture,
    debug: capture
  }

  self.fetch = undefined
  self.XMLHttpRequest = undefined
  self.WebSocket = undefined
  self.importScripts = undefined

  let fn
  try {
    const factory = new Function(
      'console',
      `"use strict";\n${typescript ? stripTypes(code) : code}\nreturn typeof ${functionName} === 'function' ? ${functionName} : null;`
    )
    fn = factory(fakeConsole)
  } catch (error) {
    self.postMessage({ error: `${formatError(error)}\n\n提示：Demo 会先去掉常见 TypeScript 类型标注；如果仍报错，请把代码改成纯 JavaScript。`, logs })
    return
  }

  if (!fn) {
    self.postMessage({ error: `没有找到函数 ${functionName}，请检查函数名是否写对。`, logs })
    return
  }

  const results = (tests || []).map((test, index) => {
    const started = performance.now()
    try {
      const value = fn(...test.args)
      return {
        index: index + 1,
        ok: sameValue(value, test.expected),
        value: formatValue(value),
        expected: formatValue(test.expected),
        args: (test.args || []).map(formatValue),
        elapsed: Math.round((performance.now() - started) * 100) / 100
      }
    } catch (error) {
      return {
        index: index + 1,
        ok: false,
        value: `抛错：${formatError(error)}`,
        expected: formatValue(test.expected),
        args: (test.args || []).map(formatValue),
        elapsed: Math.round((performance.now() - started) * 100) / 100
      }
    }
  })

  self.postMessage({ results, logs })
}
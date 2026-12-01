const TABLES = ['note', 'category_progress', 'task_progress', 'checkin']
let cache = null

async function load() {
  if (cache) return cache
  const response = await fetch('/mock/data.json', { cache: 'no-store' })
  const data = await response.json()
  cache = {}
  for (const table of TABLES) cache[table] = data[table] || []
  return cache
}

function clone(row) {
  return JSON.parse(JSON.stringify(row))
}

export function createSpaceClient() {
  const data = {
    async list(table, query) {
      const store = await load()
      const rows = store[table] || []
      const pageSize = Number((query && query.pageSize) || 20)
      const pageNum = Number((query && query.pageNum) || 1)
      const start = (pageNum - 1) * pageSize
      return { results: rows.slice(start, start + pageSize).map(clone), total: rows.length }
    },
    async get(table, id) {
      const store = await load()
      const row = (store[table] || []).find((item) => String(item.id) === String(id))
      if (!row) throw new Error('记录不存在')
      return clone(row)
    },
    async create(table, body) {
      const store = await load()
      const rows = store[table] || (store[table] = [])
      if (body.id && rows.some((item) => String(item.id) === String(body.id))) {
        throw new Error('记录已存在')
      }
      const record = { ...body, id: body.id || String(Date.now()) }
      rows.push(record)
      return clone(record)
    },
    async update(table, id, body) {
      const store = await load()
      const row = (store[table] || []).find((item) => String(item.id) === String(id))
      if (!row) throw new Error('记录不存在')
      Object.assign(row, body)
      return clone(row)
    },
    async remove(table, id) {
      const store = await load()
      const rows = store[table] || []
      const index = rows.findIndex((item) => String(item.id) === String(id))
      if (index < 0) throw new Error('记录不存在')
      rows.splice(index, 1)
    }
  }

  return {
    mode: 'online',
    on() {},
    me() {
      return { account: 'local', displayName: '本地预览' }
    },
    data
  }
}
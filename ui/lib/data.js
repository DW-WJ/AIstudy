import { space } from './space.js'

const PAGE_SIZE = 100

function rows(result) {
  if (Array.isArray(result)) return result
  if (result && Array.isArray(result.results)) return result.results
  if (result && Array.isArray(result.records)) return result.records
  return []
}

async function fetchAll(table) {
  const all = []
  for (let pageNum = 1; pageNum <= 20; pageNum += 1) {
    const result = await space.data.list(table, { pageNum, pageSize: PAGE_SIZE })
    const batch = rows(result)
    all.push(...batch)
    const total = Number(result && result.total)
    if (!batch.length) break
    if (Number.isFinite(total) && all.length >= total) break
    if (batch.length < PAGE_SIZE) break
  }
  return all
}

export async function loadNotes() {
  return fetchAll('note')
}

export async function loadNote(id) {
  try {
    return await space.data.get('note', id)
  } catch {
    return null
  }
}

export async function loadProgress() {
  const [categories, tasks, checkins] = await Promise.all([
    fetchAll('category_progress'),
    fetchAll('task_progress'),
    fetchAll('checkin')
  ])
  return { categories, tasks, checkins }
}

export async function setCategoryStatus(category, status) {
  const updated_at = new Date().toISOString()
  const rows = await fetchAll('category_progress')
  const current = rows.find((item) => item.category === category)
  if (current) {
    await space.data.update('category_progress', String(current.id), {
      category,
      status,
      updated_at
    })
  } else {
    await space.data.create('category_progress', { category, status, updated_at })
  }
}

export async function setTaskDone(key, week, done) {
  const updated_at = new Date().toISOString()
  const rows = await fetchAll('task_progress')
  const current = rows.find((item) => (item.key || item.id) === key)
  if (current) {
    await space.data.update('task_progress', String(current.id), {
      key,
      week,
      done,
      updated_at
    })
  } else {
    await space.data.create('task_progress', { key, week, done, updated_at })
  }
}

export async function toggleCheckin(date) {
  const rows = await fetchAll('checkin')
  const current = rows.find((item) => item.date === date)
  if (current) {
    await space.data.remove('checkin', String(current.id))
    return false
  }
  await space.data.create('checkin', {
    date,
    created_at: new Date().toISOString()
  })
  return true
}
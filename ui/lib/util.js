const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
})

export function todayKey(date = new Date()) {
  return dateFormatter.format(date)
}

export function shiftDate(dateKey, days) {
  const [year, month, day] = dateKey.split('-').map(Number)
  const value = new Date(Date.UTC(year, month - 1, day))
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

export function calcStreak(dates, today) {
  const set = new Set(dates)
  let pointer = set.has(today) ? today : shiftDate(today, -1)
  let streak = 0
  while (set.has(pointer)) {
    streak += 1
    pointer = shiftDate(pointer, -1)
  }
  return streak
}

export function heatmapDates(dates, days = 84) {
  const set = new Set(dates)
  const today = todayKey()
  const cells = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = shiftDate(today, -offset)
    cells.push({ date, checked: set.has(date) })
  }
  return cells
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date)
}

export function formatNumber(value) {
  return new Intl.NumberFormat('zh-CN').format(value)
}

export function percent(done, total) {
  if (!total) return 0
  return Math.round((done / total) * 100)
}

export function parseTags(value) {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string')
  if (typeof value === 'string') {
    return value
      .split(/[,，]/)
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

export function parseToc(value) {
  if (Array.isArray(value)) return value
  if (typeof value !== 'string' || !value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function stripMarkdown(source) {
  if (!source) return ''
  return source
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+.*$/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/[*_~]{1,3}/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function makeSnippet(source, query, radius = 70) {
  const text = stripMarkdown(source)
  const index = text.toLowerCase().indexOf(query.toLowerCase())
  if (index < 0) {
    return text.length > radius * 2 ? `${text.slice(0, radius * 2)}…` : text
  }
  const start = Math.max(0, index - radius)
  const end = Math.min(text.length, index + query.length + radius)
  const prefix = start > 0 ? '…' : ''
  const suffix = end < text.length ? '…' : ''
  return `${prefix}${text.slice(start, end)}${suffix}`
}

export function highlightParts(text, query) {
  const needle = String(query || '').toLowerCase()
  if (!needle) return [{ text, hit: false }]
  const lower = String(text).toLowerCase()
  const parts = []
  let index = 0
  while (index < text.length) {
    const found = lower.indexOf(needle, index)
    if (found < 0) {
      parts.push({ text: text.slice(index), hit: false })
      break
    }
    if (found > index) parts.push({ text: text.slice(index, found), hit: false })
    parts.push({ text: text.slice(found, found + needle.length), hit: true })
    index = found + needle.length
  }
  return parts
}

export function noteHref(id) {
  return `./note.html?id=${encodeURIComponent(id)}`
}

export function categoryHref(slug) {
  return `./category.html?slug=${encodeURIComponent(slug)}`
}

export function queryParam(name) {
  return new URLSearchParams(window.location.search).get(name) || ''
}
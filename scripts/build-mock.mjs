import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { collectNotes } from './content.mjs'

const demo = process.argv.includes('--demo')
const root = process.cwd()
const contentDir = resolve(root, 'content/notes')
const outFile = resolve(root, 'ui/mock/data.json')

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
})
const today = formatter.format(new Date())

const notes = await collectNotes(contentDir)

const categoryProgress = demo
  ? [{ id: 'mock-rag', category: 'rag', status: 'in_progress', updated_at: new Date().toISOString() }]
  : []

const taskProgress = demo
  ? [
      { id: 'mock-w01-t1', key: 'w01-t1', week: 1, done: true, updated_at: new Date().toISOString() },
      { id: 'mock-w01-t2', key: 'w01-t2', week: 1, done: true, updated_at: new Date().toISOString() }
    ]
  : []

const checkin = demo
  ? [{ id: 'mock-' + today, date: today, created_at: new Date().toISOString() }]
  : []

await mkdir(resolve(root, 'ui/mock'), { recursive: true })
await writeFile(
  outFile,
  JSON.stringify({ note: notes, category_progress: categoryProgress, task_progress: taskProgress, checkin }, null, 2),
  'utf8'
)

console.log(`mock 数据：${notes.length} 篇笔记${demo ? '（演示进度）' : ''} → ui/mock/data.json`)
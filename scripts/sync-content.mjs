import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { collectNotes } from './content.mjs'

const dryRun = process.argv.includes('--dry-run')
const root = process.cwd()
const yaml = readFileSync(resolve(root, 'aida-space.yaml'), 'utf8')
const appId = (/^appId:\s*(\S+)/m.exec(yaml) || [])[1] || 'agent-academy'
const contentDir = resolve(root, 'content/notes')
const syncedAt = new Date().toISOString()

function run(args) {
  try {
    return execFileSync('aida-space', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })
  } catch (error) {
    const detail = (error.stderr || error.stdout || error.message || '').trim()
    throw new Error(detail || 'aida-space 命令执行失败')
  }
}

function listExisting() {
  const rows = []
  let page = 1
  while (true) {
    const output = run([
      'data',
      'list',
      '--app',
      appId,
      '--table',
      'note',
      '--page',
      String(page),
      '--size',
      '100'
    ])
    const parsed = JSON.parse(output)
    rows.push(...(parsed.records || []))
    if (page >= (parsed.pages || 1)) break
    page += 1
  }
  return rows
}

function fieldsOf(note) {
  return {
    path: note.path,
    category: note.category,
    title: note.title,
    summary: note.summary,
    content: note.content,
    html: note.html,
    toc: note.toc,
    tags: note.tags,
    word_count: note.word_count,
    updated_at: note.updated_at,
    synced_at: syncedAt
  }
}

async function main() {
  console.log(`同步 ${appId} · ${contentDir}`)
  run(['whoami'])

  let existing
  try {
    existing = listExisting()
  } catch (error) {
    console.error('读取 note 表失败。请确认应用已发布、数据表已创建。')
    console.error(String(error.message || error))
    process.exit(1)
  }

  const notes = await collectNotes(contentDir)
  const existingMap = new Map(existing.map((row) => [String(row.path), row]))
  const nextPaths = new Set(notes.map((note) => note.path))

  let created = 0
  let updated = 0
  let removed = 0

  for (const note of notes) {
    const body = fieldsOf(note)
    const current = existingMap.get(note.path)
    if (current) {
      if (!dryRun) {
        run([
          'data',
          'update',
          '--app',
          appId,
          '--table',
          'note',
          '--id',
          String(current.id),
          '--json',
          JSON.stringify(body)
        ])
      }
      updated += 1
    } else {
      if (!dryRun) {
        run([
          'data',
          'create',
          '--app',
          appId,
          '--table',
          'note',
          '--json',
          JSON.stringify(body)
        ])
      }
      created += 1
    }
  }

  for (const row of existing) {
    if (!nextPaths.has(String(row.path))) {
      if (!dryRun) {
        run(['data', 'delete', '--app', appId, '--table', 'note', '--id', String(row.id)])
      }
      removed += 1
    }
  }

  const prefix = dryRun ? '[预演] ' : ''
  console.log(`${prefix}新增 ${created} 篇，更新 ${updated} 篇，删除 ${removed} 篇`)
  if (dryRun) console.log('未写入云端；去掉 --dry-run 后执行。')
}

main().catch((error) => {
  console.error(String(error.message || error))
  process.exit(1)
})
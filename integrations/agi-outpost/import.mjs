#!/usr/bin/env node
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const MAP = {
  'llm-basics': ['llm', 'LLM 基础'],
  'prompt-engineering': ['prompt', '提示词工程'],
  rag: ['rag', 'RAG'],
  'agent-dev': ['agent', 'Agent 开发'],
  skills: ['skills', 'Skills'],
  frontend: ['frontend', '前端'],
  backend: ['backend', '后端'],
  devops: ['ops', '运维'],
  fullstack: ['fullstack', '全栈'],
  'cs-foundation': ['cs', 'CS 基础']
}

function argValue(name, fallback) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

const repoRoot = resolve(argValue('--repo', resolve(HERE, '../..')))
const outRoot = resolve(argValue('--out', resolve(process.cwd(), 'out')))
const includeCs = process.argv.includes('--include-cs')
const dryRun = process.argv.includes('--dry-run')

async function walk(dir) {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const files = []
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(full)))
    else if (/\.md$/i.test(entry.name)) files.push(full)
  }
  return files
}

function splitFrontmatter(text) {
  const lines = text.split('\n')
  if (!lines.length || lines[0].trim() !== '---') return { data: {}, body: text.trim() }
  const data = {}
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].trim() === '---') {
      return { data, body: lines.slice(index + 1).join('\n').trim() }
    }
    const match = /^([A-Za-z_]+):\s*(.*)$/.exec(lines[index])
    if (match) {
      data[match[1]] = match[2].trim().replace(/^["']|["']$/g, '')
    }
  }
  return { data: {}, body: text.trim() }
}

function firstHeading(body) {
  const match = /^#\s+(.+)$/m.exec(body)
  return match ? { title: match[1].trim(), rest: body.slice(match.index + match[0].length) } : null
}

function summaryOf(body) {
  const blocks = body
    .split(/\n\s*\n/)
    .map((item) => item.trim())
    .filter(Boolean)
  for (const block of blocks) {
    if (/^(#|\||```|>|!\[|-{3,})/.test(block)) continue
    if (/^[-*+]\s/.test(block)) continue
    const text = block
      .replace(/[*_`[\]]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (text.length < 24) continue
    if (/^\d+[.、)]/.test(text)) continue
    return text.length > 160 ? `${text.slice(0, 160)}…` : text
  }
  return ''
}

function parseTags(raw, label) {
  if (!raw) return [label]
  const inner = raw.replace(/^\[|\]$/g, '')
  const tags = inner
    .split(',')
    .map((item) => item.trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean)
  return tags.length ? tags : [label]
}

function yamlString(value) {
  return JSON.stringify(String(value))
}

const counts = {}
let total = 0

for (const [source, [target, label]] of Object.entries(MAP)) {
  if (source === 'cs-foundation' && !includeCs) continue
  const categoryDir = join(repoRoot, 'notes', source)
  for (const file of await walk(categoryDir)) {
    const text = await readFile(file, 'utf8')
    const { data, body } = splitFrontmatter(text)
    const heading = firstHeading(body)
    const title = data.title || (heading ? heading.title : basename(file, '.md'))
    const content = heading ? heading.rest.trim() : body
    const summary = data.summary || summaryOf(content)
    const tags = parseTags(data.tags, label)
    const relativePath = relative(categoryDir, file)
    const lines = [
      '---',
      `title: ${yamlString(title)}`,
      `summary: ${yamlString(summary)}`
    ]
    if (data.date) lines.push(`date: ${yamlString(data.date)}`)
    lines.push(`tags: ${JSON.stringify(tags)}`, '---', '')
    const frontmatter = lines.join('\n')
    const output = join(outRoot, target, relativePath)
    if (!dryRun) {
      await mkdir(dirname(output), { recursive: true })
      await writeFile(output, `${frontmatter}\n${content}\n`, 'utf8')
    }
    total += 1
    counts[target] = (counts[target] || 0) + 1
  }
}

console.log(`repo: ${repoRoot}`)
console.log(`out:  ${outRoot}`)
console.log(`notes: ${total}`, counts)
if (dryRun) console.log('dry-run: no files written')
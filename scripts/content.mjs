import { readdir, readFile, stat } from 'node:fs/promises'
import { basename, join, relative, sep } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import { CATEGORIES } from '../ui/lib/config.js'

const CATEGORY_SLUGS = new Set(CATEGORIES.map((item) => item.slug))

function slugify(text) {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'section'
}

function plainInline(text) {
  return text.replace(/[*_`~]/g, '').trim()
}

const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: false,
  highlight(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      const result = hljs.highlight(code, { language: lang, ignoreIllegals: true })
      return `<pre class="hljs"><code class="language-${lang}">${result.value}</code></pre>`
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(code)}</code></pre>`
  }
})

md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  const text = tokens[idx + 1]?.content ?? ''
  const base = slugify(plainInline(text))
  const counts = (env.slugCounts ??= {})
  const seen = counts[base] ?? 0
  counts[base] = seen + 1
  token.attrSet('id', seen === 0 ? base : `${base}-${seen + 1}`)
  return self.renderToken(tokens, idx, options)
}

md.renderer.rules.link_open = (tokens, idx, options, _env, self) => {
  const href = String(tokens[idx].attrGet('href') ?? '')
  if (/^https?:\/\//.test(href)) {
    tokens[idx].attrSet('target', '_blank')
    tokens[idx].attrSet('rel', 'noopener noreferrer')
  }
  return self.renderToken(tokens, idx, options)
}

function sanitizeHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/ on\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/ on\w+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '')
}

export function renderMarkdown(source) {
  const env = {}
  const tokens = md.parse(source, env)
  const toc = []
  const counts = {}
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]
    if (token.type === 'heading_open' && (token.tag === 'h2' || token.tag === 'h3')) {
      const text = plainInline(tokens[index + 1]?.content ?? '')
      const base = slugify(text)
      const seen = counts[base] ?? 0
      counts[base] = seen + 1
      toc.push({
        id: seen === 0 ? base : `${base}-${seen + 1}`,
        text,
        level: Number(token.tag.slice(1))
      })
    }
  }
  return { html: sanitizeHtml(md.render(source, env)), toc }
}

export function stripMarkdown(source) {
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

export function countWords(source) {
  const text = stripMarkdown(source)
  const cjk = text.match(/[㐀-䶿一-鿿豈-﫿]/g)?.length ?? 0
  const latin = text.match(/[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)*/g)?.length ?? 0
  return cjk + latin
}

export function makeExcerpt(source, length = 110) {
  const text = stripMarkdown(source)
  return text.length > length ? `${text.slice(0, length)}…` : text
}

export function parseTags(value) {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === 'string')
  }
  if (typeof value === 'string') {
    return value
      .split(/[,，]/)
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

async function collectMarkdown(dir) {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const files = []
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdown(full)))
    } else if (/\.(md|markdown)$/i.test(entry.name)) {
      files.push(full)
    }
  }
  return files
}

export async function collectNotes(contentDir) {
  const notes = []
  for (const category of CATEGORY_SLUGS) {
    const categoryDir = join(contentDir, category)
    const files = await collectMarkdown(categoryDir)
    for (const file of files) {
      const raw = await readFile(file, 'utf8')
      const parsed = matter(raw)
      const info = await stat(file)
      const relativePath = relative(contentDir, file).split(sep).join('/')

      let content = parsed.content.trim()
      const heading = content.match(/^#\s+(.+)\n+/)
      const fallbackTitle = basename(file).replace(/\.(md|markdown)$/i, '')
      const title = String(parsed.data.title ?? heading?.[1] ?? fallbackTitle).trim()
      if (heading && heading[1].trim() === title) {
        content = content.slice(heading[0].length).trim()
      }

      const summary = String(
        parsed.data.summary ?? parsed.data.description ?? makeExcerpt(content)
      ).trim()

      const rawDate = parsed.data.date ?? parsed.data.updated
      const parsedDate = rawDate ? new Date(rawDate) : info.mtime
      const updatedAt = Number.isNaN(parsedDate.getTime())
        ? info.mtime.toISOString()
        : parsedDate.toISOString()

      const rendered = renderMarkdown(content)
      const id = relativePath.replace(/\.(md|markdown)$/i, '').replace(/\//g, '--')

      notes.push({
        id,
        path: relativePath,
        category,
        title,
        summary,
        content,
        html: rendered.html,
        toc: JSON.stringify(rendered.toc),
        tags: parseTags(parsed.data.tags).join(','),
        word_count: countWords(content),
        updated_at: updatedAt
      })
    }
  }
  return notes
}
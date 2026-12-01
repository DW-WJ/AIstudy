import { setupChrome } from '../chrome.js'
import {
  NOTE_ORDER,
  STATUS_LABELS,
  STATUS_OPTIONS,
  STATUS_TONES,
  categoryBySlug
} from '../config.js'
import { loadNotes, loadProgress, setCategoryStatus } from '../data.js'
import { formatDate, noteHref, parseTags, queryParam } from '../util.js'

const slug = queryParam('slug') || 'llm'
setupChrome('category', slug)

const app = Vue.createApp({
  data() {
    return {
      slug,
      loading: true,
      error: '',
      actionError: '',
      notes: [],
      progress: [],
      statusOptions: STATUS_OPTIONS,
      saving: false
    }
  },
  computed: {
    category() {
      return categoryBySlug(this.slug) || null
    },
    status() {
      const row = this.progress.find((item) => item.category === this.slug)
      return row ? row.status : 'not_started'
    },
    categoryNotes() {
      const order = NOTE_ORDER[this.slug] || []
      const rank = (note) => {
        const index = order.indexOf(note.path)
        return index === -1 ? Number.MAX_SAFE_INTEGER : index
      }
      return this.notes
        .filter((note) => note.category === this.slug)
        .sort((left, right) => {
          const diff = rank(left) - rank(right)
          if (diff !== 0) return diff
          return String(left.path).localeCompare(String(right.path), 'zh-CN', { numeric: true })
        })
        .map((note, index) => ({ ...note, seq: String(index + 1).padStart(2, '0') }))
    }
  },
  methods: {
    statusLabel(value) {
      return STATUS_LABELS[value]
    },
    statusTone(value) {
      return STATUS_TONES[value]
    },
    formatDate,
    noteHref,
    tags(note) {
      return parseTags(note.tags)
    },
    async load() {
      try {
        const [notes, progress] = await Promise.all([loadNotes(), loadProgress()])
        this.notes = notes
        this.progress = progress.categories
        this.error = ''
        document.title = `${this.category ? this.category.name : '分类'} · AGI 前哨`
      } catch (error) {
        this.error = error && error.message ? error.message : '分类加载失败'
      } finally {
        this.loading = false
      }
    },
    async setStatus(status) {
      if (!this.category || this.status === status || this.saving) return
      this.saving = true
      this.actionError = ''
      try {
        await setCategoryStatus(this.slug, status)
        const row = this.progress.find((item) => item.category === this.slug)
        if (row) row.status = status
        else this.progress.push({ id: this.slug, category: this.slug, status })
      } catch (error) {
        this.actionError = error && error.message ? error.message : '状态更新失败'
      } finally {
        this.saving = false
      }
    }
  },
  async mounted() {
    await this.load()
  },
  template: `
  <div v-if="loading" class="loading-block">
    <span class="skeleton line short"></span>
    <span class="skeleton title"></span>
    <span class="skeleton line"></span>
  </div>

  <div v-else-if="error" class="error-box">{{ error }}</div>

  <div v-else-if="!category" class="empty" data-testid="category-empty">
    <div class="empty-title">分类不存在</div>
    <p>请从首页重新选择一个学习方向。</p>
  </div>

  <div v-else class="category-page" data-testid="category-ready">
    <nav class="breadcrumbs">
      <a href="./index.html">总览</a>
      <span class="sep">/</span>
      <span>{{ category.name }}</span>
    </nav>

    <header class="category-head" :style="{ '--cat': category.color }">
      <div class="category-title-row">
        <span class="cat-icon large">{{ category.short }}</span>
        <div class="category-title-text">
          <h1>{{ category.name }}</h1>
          <p>{{ category.description }}</p>
        </div>
        <span class="pill" :class="'pill-' + statusTone(status)">{{ statusLabel(status) }}</span>
      </div>
      <div class="category-toolbar">
        <div class="status-switch">
          <button
            v-for="option in statusOptions"
            :key="option"
            type="button"
            :class="{ active: option === status }"
            :disabled="saving"
            @click="setStatus(option)"
          >{{ statusLabel(option) }}</button>
        </div>
        <span class="category-count">按学习顺序 · {{ categoryNotes.length }} 篇</span>
      </div>
    </header>

    <div v-if="actionError" class="error-box">{{ actionError }}</div>

    <div v-if="categoryNotes.length" class="note-list" data-testid="category-list">
      <a v-for="note in categoryNotes" :key="note.id" class="note-item" :href="noteHref(note.id)">
        <span class="note-index">{{ note.seq }}</span>
        <div class="note-item-main">
          <h2>{{ note.title }}</h2>
          <p>{{ note.summary }}</p>
          <div class="note-meta">
            <span>{{ formatDate(note.updated_at) }}</span>
            <span>{{ note.word_count }} 字</span>
            <span v-for="tag in tags(note)" :key="tag" class="tag">{{ tag }}</span>
          </div>
        </div>
        <span class="note-arrow" aria-hidden="true">→</span>
      </a>
    </div>

    <div v-else class="empty" data-testid="category-empty">
      <div class="empty-title">这个分类还没有笔记</div>
      <p>把 Markdown 文件放进下面的目录，运行 npm run sync 后即可出现在这里。</p>
      <code class="empty-code">content/notes/{{ category.slug }}/</code>
    </div>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
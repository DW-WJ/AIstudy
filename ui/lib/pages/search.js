import { setupChrome } from '../chrome.js'
import { categoryBySlug } from '../config.js'
import { loadNotes } from '../data.js'
import { formatDate, highlightParts, makeSnippet, noteHref, queryParam } from '../util.js'

const initial = queryParam('q')
setupChrome('search')

const app = Vue.createApp({
  data() {
    return {
      loading: true,
      error: '',
      notes: [],
      query: initial,
      input: initial,
      suggestions: ['RAG', 'Agent', '提示词', '工具调用', '评估']
    }
  },
  computed: {
    results() {
      const query = this.query.trim().toLowerCase()
      if (!query) return []
      return this.notes
        .filter(
          (note) =>
            String(note.title).toLowerCase().includes(query) ||
            String(note.content).toLowerCase().includes(query)
        )
        .sort((left, right) => {
          const leftTitle = String(left.title).toLowerCase().includes(query) ? 0 : 1
          const rightTitle = String(right.title).toLowerCase().includes(query) ? 0 : 1
          return leftTitle - rightTitle
        })
        .slice(0, 50)
        .map((note) => ({
          id: note.id,
          title: note.title,
          category: note.category,
          categoryName: (categoryBySlug(note.category) || {}).name || note.category,
          snippet: makeSnippet(note.content, this.query),
          updated_at: note.updated_at
        }))
    }
  },
  methods: {
    formatDate,
    noteHref,
    parts(text) {
      return highlightParts(text, this.query)
    },
    submit() {
      const query = this.input.trim()
      this.query = query
      const url = new URL(window.location.href)
      if (query) url.searchParams.set('q', query)
      else url.searchParams.delete('q')
      window.history.replaceState(null, '', url)
    },
    pick(text) {
      this.input = text
      this.submit()
    },
    async load() {
      try {
        this.notes = await loadNotes()
        this.error = ''
      } catch (error) {
        this.error = error && error.message ? error.message : '搜索数据加载失败'
      } finally {
        this.loading = false
      }
    }
  },
  async mounted() {
    await this.load()
  },
  template: `
  <div class="search-page" data-testid="search-ready">
    <header class="search-head">
      <span class="eyebrow">全局搜索</span>
      <h1>在全部笔记里找答案</h1>
      <p>同时匹配标题与正文，标题命中优先。</p>
      <form class="search-form large" @submit.prevent="submit">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input v-model="input" class="search-input" type="search" placeholder="输入关键词，如 RAG、工具调用、embedding" />
        <button class="search-btn" type="submit">搜索</button>
      </form>
      <div class="suggestion-row">
        <span class="suggestion-label">试试</span>
        <button v-for="item in suggestions" :key="item" class="chip" type="button" @click="pick(item)">{{ item }}</button>
      </div>
    </header>

    <div v-if="error" class="error-box">{{ error }}</div>
    <div v-if="loading" class="result-list">
      <div v-for="index in 3" :key="index" class="result-skeleton">
        <span class="skeleton line short"></span>
        <span class="skeleton line"></span>
      </div>
    </div>

    <template v-else-if="query">
      <div class="result-head">
        <h2>“{{ query }}” 的搜索结果</h2>
        <span class="result-count">{{ results.length }} 条</span>
      </div>

      <div v-if="results.length" class="result-list" data-testid="search-results">
        <a v-for="item in results" :key="item.id" class="result-item" :href="noteHref(item.id)">
          <div class="result-top">
            <span class="tag">{{ item.categoryName }}</span>
            <span class="result-date">{{ formatDate(item.updated_at) }}</span>
          </div>
          <h3>
            <template v-for="(part, index) in parts(item.title)" :key="index">
              <mark v-if="part.hit">{{ part.text }}</mark>
              <span v-else>{{ part.text }}</span>
            </template>
          </h3>
          <p class="result-snippet">
            <template v-for="(part, index) in parts(item.snippet)" :key="index">
              <mark v-if="part.hit">{{ part.text }}</mark>
              <span v-else>{{ part.text }}</span>
            </template>
          </p>
        </a>
      </div>

      <div v-else class="empty" data-testid="search-empty">
        <div class="empty-title">没有找到匹配的笔记</div>
        <p>换个关键词，或先把相关 Markdown 放进 content/notes 再运行 npm run sync。</p>
      </div>
    </template>

    <div v-else class="empty" data-testid="search-empty">
      <div class="empty-title">输入关键词开始搜索</div>
      <p>搜索范围是已同步的笔记标题与正文，支持中文与英文。</p>
    </div>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
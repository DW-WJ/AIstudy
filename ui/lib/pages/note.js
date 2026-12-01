import { setupChrome } from '../chrome.js'
import { categoryBySlug } from '../config.js'
import { loadNote } from '../data.js'
import { categoryHref, formatDate, formatNumber, parseTags, parseToc, queryParam } from '../util.js'

const id = queryParam('id')
setupChrome('note')

const app = Vue.createApp({
  data() {
    return {
      loading: true,
      note: null,
      error: '',
      activeId: '',
      observer: null
    }
  },
  computed: {
    toc() {
      return this.note ? parseToc(this.note.toc) : []
    },
    tags() {
      return this.note ? parseTags(this.note.tags) : []
    },
    categoryName() {
      if (!this.note) return ''
      const category = categoryBySlug(this.note.category)
      return category ? category.name : this.note.category
    }
  },
  methods: {
    formatDate,
    formatNumber,
    categoryHref,
    async load() {
      this.loading = true
      this.error = ''
      if (!id) {
        this.error = '缺少笔记编号'
        this.loading = false
        return
      }
      try {
        this.note = await loadNote(id)
        if (this.note) {
          document.title = `${this.note.title} · AGI 前哨`
          await this.$nextTick()
          this.setupObserver()
        }
      } catch (error) {
        this.error = error && error.message ? error.message : '笔记加载失败'
      } finally {
        this.loading = false
      }
    },
    setupObserver() {
      if (this.observer) this.observer.disconnect()
      const article = document.querySelector('.prose')
      if (!article || !('IntersectionObserver' in window)) return
      this.observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((left, right) => left.boundingClientRect.top - right.boundingClientRect.top)
          if (visible[0]) this.activeId = visible[0].target.id
        },
        { rootMargin: '-96px 0px -62% 0px', threshold: 0 }
      )
      article.querySelectorAll('h2[id], h3[id]').forEach((heading) => this.observer.observe(heading))
    }
  },
  async mounted() {
    await this.load()
  },
  beforeUnmount() {
    if (this.observer) this.observer.disconnect()
  },
  template: `
  <div v-if="loading" class="loading-block">
    <span class="skeleton line short"></span>
    <span class="skeleton title"></span>
    <span class="skeleton line"></span>
  </div>

  <div v-else-if="error" class="error-box">{{ error }}</div>

  <div v-else-if="!note" class="empty" data-testid="note-missing">
    <div class="empty-title">笔记不存在或已移除</div>
    <p>它可能已经从 content/notes 删除，重新同步后再试。</p>
    <a class="btn ghost" href="./index.html">返回总览</a>
  </div>

  <div v-else class="note-page" data-testid="note-ready">
    <nav class="breadcrumbs">
      <a href="./index.html">总览</a>
      <span class="sep">/</span>
      <a :href="categoryHref(note.category)">{{ categoryName }}</a>
      <span class="sep">/</span>
      <span class="current">{{ note.title }}</span>
    </nav>

    <header class="note-head">
      <div class="note-tags">
        <span class="tag tag-strong">{{ categoryName }}</span>
        <span v-for="tag in tags" :key="tag" class="tag">{{ tag }}</span>
      </div>
      <h1>{{ note.title }}</h1>
      <p v-if="note.summary" class="note-summary">{{ note.summary }}</p>
      <div class="note-meta">
        <span>{{ formatDate(note.updated_at) }}</span>
        <span>{{ formatNumber(note.word_count) }} 字</span>
        <span class="mono">{{ note.path }}</span>
      </div>
    </header>

    <div class="note-layout" :class="{ 'with-toc': toc.length > 0 }">
      <article class="prose" data-testid="note-body" v-html="note.html"></article>
      <aside v-if="toc.length" class="toc">
        <div class="toc-label">本文目录</div>
        <a
          v-for="item in toc"
          :key="item.id"
          class="toc-link"
          :class="['level-' + item.level, { active: activeId === item.id }]"
          :href="'#' + item.id"
        >{{ item.text }}</a>
      </aside>
    </div>

    <footer class="note-foot">
      <a class="btn ghost" :href="categoryHref(note.category)">← 返回 {{ categoryName }}</a>
      <a class="text-link" href="./search.html">继续搜索 →</a>
    </footer>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
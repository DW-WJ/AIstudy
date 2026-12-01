import { setupChrome } from '../chrome.js'
import { GLOSSARY, GLOSSARY_GROUPS } from '../config.js'

setupChrome('glossary')

const app = Vue.createApp({
  data() {
    return {
      query: '',
      activeGroup: 'all',
      terms: GLOSSARY,
      groups: GLOSSARY_GROUPS
    }
  },
  computed: {
    matched() {
      const needle = this.query.trim().toLowerCase()
      if (!needle) return this.terms
      return this.terms.filter((item) =>
        `${item.term} ${item.en} ${item.definition} ${item.detail} ${item.example}`
          .toLowerCase()
          .includes(needle)
      )
    },
    counts() {
      const map = {}
      for (const item of this.matched) map[item.group] = (map[item.group] || 0) + 1
      return map
    },
    visibleGroups() {
      return this.groups
        .map((group) => ({
          ...group,
          terms: this.matched.filter((item) => item.group === group.key)
        }))
        .filter((group) => group.terms.length > 0)
        .filter((group) => this.activeGroup === 'all' || group.key === this.activeGroup)
    },
    filteredCount() {
      return this.matched.length
    }
  },
  watch: {
    query() {
      this.activeGroup = 'all'
    }
  },
  methods: {
    countOf(key) {
      return this.counts[key] || 0
    },
    pickGroup(key) {
      this.activeGroup = key
    }
  },
  template: `
  <div class="glossary-page" data-testid="glossary-ready">
    <header class="page-head">
      <span class="eyebrow">速查 · {{ terms.length }} 条</span>
      <h1>术语速查</h1>
      <p class="page-desc">按主题分组。每条先给一句话定义，再补机制和一个具体例子。</p>
    </header>

    <form class="glossary-search" @submit.prevent>
      <span class="search-icon" aria-hidden="true">⌕</span>
      <input v-model="query" class="search-input" type="search" placeholder="搜索术语、英文名、解释或例子…" />
      <span class="glossary-count">{{ filteredCount }} 条</span>
    </form>

    <div class="glossary-filters" role="tablist" aria-label="术语分类">
      <button
        type="button"
        class="filter-chip"
        :class="{ active: activeGroup === 'all' }"
        @click="pickGroup('all')"
      >全部 <span class="filter-count">{{ filteredCount }}</span></button>
      <button
        v-for="group in groups"
        :key="group.key"
        type="button"
        class="filter-chip"
        :class="{ active: activeGroup === group.key }"
        @click="pickGroup(group.key)"
      >
        <span class="filter-dot" :style="{ background: group.color }"></span>
        {{ group.name }}
        <span class="filter-count">{{ countOf(group.key) }}</span>
      </button>
    </div>

    <div v-if="visibleGroups.length" class="glossary-groups" data-testid="glossary-grid">
      <section v-for="group in visibleGroups" :key="group.key" class="glossary-group">
        <header class="group-head">
          <span class="group-dot" :style="{ background: group.color }"></span>
          <h2>{{ group.name }}</h2>
          <span class="group-desc">{{ group.description }}</span>
          <span class="group-count">{{ group.terms.length }} 条</span>
        </header>
        <div class="glossary-grid">
          <article v-for="item in group.terms" :key="item.en" class="term-card">
            <div class="term-top">
              <h3>{{ item.term }}</h3>
              <span class="term-en">{{ item.en }}</span>
            </div>
            <p class="term-def">{{ item.definition }}</p>
            <p class="term-detail">{{ item.detail }}</p>
            <div class="term-example">
              <span class="example-label">例</span>
              <p>{{ item.example }}</p>
            </div>
          </article>
        </div>
      </section>
    </div>

    <div v-else class="empty" data-testid="glossary-empty">
      <div class="empty-title">没有匹配的术语</div>
      <p>换个说法试试，比如「向量」「上下文」或 embedding。</p>
    </div>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
import { setupChrome } from '../chrome.js'
import { CATEGORIES, STATUS_LABELS, STATUS_TONES } from '../config.js'
import { loadNotes, loadProgress, toggleCheckin } from '../data.js'
import {
  calcStreak,
  formatNumber,
  heatmapDates,
  todayKey
} from '../util.js'

setupChrome('stats')

const app = Vue.createApp({
  data() {
    return {
      loading: true,
      error: '',
      actionError: '',
      notes: [],
      checkins: [],
      categoryProgress: [],
      checking: false
    }
  },
  computed: {
    statusMap() {
      const map = {}
      for (const row of this.categoryProgress) map[row.category] = row.status
      return map
    },
    noteCounts() {
      const map = {}
      for (const note of this.notes) map[note.category] = (map[note.category] || 0) + 1
      return map
    },
    categoryRows() {
      return CATEGORIES.map((item) => ({
        ...item,
        status: this.statusMap[item.slug] || 'not_started',
        noteCount: this.noteCounts[item.slug] || 0
      }))
    },
    maxNotes() {
      return Math.max(3, ...this.categoryRows.map((item) => item.noteCount))
    },
    todayChecked() {
      return this.checkins.some((row) => row.date === todayKey())
    },
    streak() {
      return calcStreak(this.checkins.map((row) => row.date), todayKey())
    },
    totals() {
      return {
        notes: this.notes.length,
        words: this.notes.reduce((sum, note) => sum + (Number(note.word_count) || 0), 0),
        checkins: this.checkins.length
      }
    },
    heatCells() {
      const cells = heatmapDates(this.checkins.map((row) => row.date))
      if (!cells.length) return []
      const first = new Date(`${cells[0].date}T00:00:00Z`)
      const offset = (first.getUTCDay() + 6) % 7
      return [...Array(offset).fill(null), ...cells]
    }
  },
  methods: {
    formatNumber,
    statusLabel(value) {
      return STATUS_LABELS[value]
    },
    statusTone(value) {
      return STATUS_TONES[value]
    },
    async load() {
      try {
        const [notes, progress] = await Promise.all([loadNotes(), loadProgress()])
        this.notes = notes
        this.checkins = progress.checkins
        this.categoryProgress = progress.categories
        this.error = ''
      } catch (error) {
        this.error = error && error.message ? error.message : '统计加载失败'
      } finally {
        this.loading = false
      }
    },
    async toggle() {
      if (this.checking) return
      this.checking = true
      this.actionError = ''
      try {
        await toggleCheckin(todayKey())
        await this.load()
      } catch (error) {
        this.actionError = error && error.message ? error.message : '打卡失败'
      } finally {
        this.checking = false
      }
    }
  },
  async mounted() {
    await this.load()
  },
  template: `
  <div class="stats-page">
    <header class="page-head">
      <span class="eyebrow">慢线 · 打卡与产出</span>
      <h1>打卡统计</h1>
      <p class="page-desc">每天 30 分钟 CS 基础，连续比强度更重要。</p>
    </header>

    <div v-if="error" class="error-box">{{ error }}</div>
    <div v-if="actionError" class="error-box">{{ actionError }}</div>

    <div v-if="loading" class="loading-block">
      <span class="skeleton title"></span>
      <span class="skeleton line"></span>
    </div>

    <div v-else data-testid="stats-ready">
      <section class="stat-grid">
        <div class="stat">
          <span class="stat-label">累计笔记</span>
          <strong class="stat-value">{{ formatNumber(totals.notes) }}</strong>
          <span class="stat-hint">{{ formatNumber(totals.words) }} 字</span>
        </div>
        <div class="stat">
          <span class="stat-label">累计打卡</span>
          <strong class="stat-value">{{ totals.checkins }}<i>天</i></strong>
          <span class="stat-hint">慢线记录</span>
        </div>
        <div class="stat">
          <span class="stat-label">当前连续</span>
          <strong class="stat-value">{{ streak }}<i>天</i></strong>
          <span class="stat-hint">{{ todayChecked ? '今天已打卡' : '今天还没打卡' }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">今日</span>
          <strong class="stat-value" :class="{ 'stat-check': todayChecked }">{{ todayChecked ? '✓' : '—' }}</strong>
          <span class="stat-hint">{{ todayChecked ? '今天已打卡' : '今天还没打卡' }}</span>
          <button class="btn sm" :class="todayChecked ? 'ghost' : ''" :disabled="checking" @click="toggle">
            {{ todayChecked ? '取消今日打卡' : '立即打卡' }}
          </button>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>最近 12 周</h2>
          <span class="section-sub">每格代表一天</span>
        </div>
        <div class="heatmap-wrap" data-testid="stats-heatmap">
          <div class="heatmap-days">
            <span v-for="label in ['一','二','三','四','五','六','日']" :key="label">{{ label }}</span>
          </div>
          <div class="heatmap">
            <span
              v-for="(cell, index) in heatCells"
              :key="index"
              class="heat-cell"
              :class="{ on: cell && cell.checked, blank: !cell }"
              :title="cell ? cell.date + (cell.checked ? ' 已打卡' : ' 未打卡') : ''"
            ></span>
          </div>
          <div class="heatmap-side">
            <strong>{{ totals.checkins }} 天</strong>
            <span>最近 12 周累计</span>
            <div class="heat-legend">
              <span>少</span>
              <i class="heat-cell"></i>
              <i class="heat-cell on"></i>
              <span>多</span>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>各分类笔记数</h2>
          <span class="section-sub">共 {{ totals.notes }} 篇</span>
        </div>
        <div class="stats-cats">
          <div v-for="item in categoryRows" :key="item.slug" class="stats-cat">
            <span class="cat-dot" :style="{ background: item.color }"></span>
            <span class="stats-cat-name">{{ item.name }}</span>
            <div class="bar"><i :style="{ width: (item.noteCount / maxNotes) * 100 + '%' }"></i></div>
            <span class="stats-cat-num">{{ item.noteCount }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
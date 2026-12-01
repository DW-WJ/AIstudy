import { setupChrome } from '../chrome.js'
import {
  KIND_LABELS,
  MAIN_CATEGORIES,
  STAGES,
  STATUS_LABELS,
  STATUS_OPTIONS,
  STATUS_TONES,
  WEEKS
} from '../config.js'
import { loadNotes, loadProgress, setCategoryStatus, setTaskDone } from '../data.js'
import { percent } from '../util.js'

setupChrome('progress')

const app = Vue.createApp({
  data() {
    return {
      loading: true,
      error: '',
      actionError: '',
      notes: [],
      categoryProgress: [],
      taskProgress: [],
      statusOptions: STATUS_OPTIONS,
      stages: STAGES,
      busyTask: '',
      savingStatus: ''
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
    categoryCards() {
      return MAIN_CATEGORIES.map((item) => ({
        ...item,
        status: this.statusMap[item.slug] || 'not_started',
        noteCount: this.noteCounts[item.slug] || 0
      }))
    },
    doneSet() {
      return new Set(this.taskProgress.filter((row) => row.done).map((row) => row.key || row.id))
    },
    weeks() {
      return WEEKS.map((week) => ({
        ...week,
        tasks: week.tasks.map((task) => ({ ...task, done: this.doneSet.has(task.id) })),
        doneCount: week.tasks.filter((task) => this.doneSet.has(task.id)).length,
        current: week.week === this.currentWeek
      }))
    },
    groups() {
      return STAGES.map((stage) => {
        const weeks = this.weeks.filter(
          (week) => week.week >= stage.startWeek && week.week <= stage.endWeek
        )
        return {
          ...stage,
          weeks,
          weeksDone: weeks.filter((week) => week.tasks.length > 0 && week.doneCount === week.tasks.length)
            .length
        }
      })
    },
    currentWeek() {
      for (let week = 1; week <= WEEKS.length; week += 1) {
        const source = WEEKS[week - 1]
        const done = source.tasks.filter((task) => this.doneSet.has(task.id)).length
        if (done < source.tasks.length) return week
      }
      return WEEKS.length
    },
    totalTasks() {
      return WEEKS.reduce((sum, week) => sum + week.tasks.length, 0)
    },
    doneTasks() {
      return WEEKS.reduce(
        (sum, week) => sum + week.tasks.filter((task) => this.doneSet.has(task.id)).length,
        0
      )
    },
    overallPercent() {
      return percent(this.doneTasks, this.totalTasks)
    }
  },
  methods: {
    statusLabel(value) {
      return STATUS_LABELS[value]
    },
    statusTone(value) {
      return STATUS_TONES[value]
    },
    kindLabel(kind) {
      return KIND_LABELS[kind]
    },
    percent,
    pad(value) {
      return String(value).padStart(2, '0')
    },
    async load() {
      try {
        const [notes, progress] = await Promise.all([loadNotes(), loadProgress()])
        this.notes = notes
        this.categoryProgress = progress.categories
        this.taskProgress = progress.tasks
        this.error = ''
      } catch (error) {
        this.error = error && error.message ? error.message : '学习计划加载失败'
      } finally {
        this.loading = false
      }
    },
    async toggleTask(task) {
      if (this.busyTask) return
      this.busyTask = task.id
      this.actionError = ''
      try {
        await setTaskDone(task.id, task.week, !task.done)
        await this.load()
      } catch (error) {
        this.actionError = error && error.message ? error.message : '任务更新失败'
      } finally {
        this.busyTask = ''
      }
    },
    async setStatus(slug, status) {
      const current = this.statusMap[slug] || 'not_started'
      if (current === status || this.savingStatus) return
      this.savingStatus = slug
      this.actionError = ''
      try {
        await setCategoryStatus(slug, status)
        const row = this.categoryProgress.find((item) => item.category === slug)
        if (row) row.status = status
        else this.categoryProgress.push({ id: slug, category: slug, status })
      } catch (error) {
        this.actionError = error && error.message ? error.message : '状态更新失败'
      } finally {
        this.savingStatus = ''
      }
    }
  },
  async mounted() {
    await this.load()
  },
  template: `
  <div>
    <header class="page-head">
      <span class="eyebrow">20 周 · 4 阶段</span>
      <h1>学习计划</h1>
      <p class="page-desc">按周推进，勾选即保存。分类状态与任务进度都会写入平台数据表。</p>
    </header>

    <div v-if="error" class="error-box">{{ error }}</div>
    <div v-if="actionError" class="error-box">{{ actionError }}</div>

    <div v-if="loading" class="loading-block">
      <span class="skeleton line short"></span>
      <span class="skeleton title"></span>
      <span class="skeleton line"></span>
    </div>

    <div v-else data-testid="progress-ready">
      <section class="summary-card">
        <div class="summary-main">
          <span class="summary-label">总进度</span>
          <strong class="summary-value">{{ overallPercent }}<i>%</i></strong>
          <span class="summary-hint">{{ doneTasks }} / {{ totalTasks }} 个任务完成</span>
        </div>
        <div class="summary-track">
          <div class="bar tall"><i :style="{ width: overallPercent + '%' }"></i></div>
          <div class="summary-stages">
            <span v-for="stage in stages" :key="stage.key">{{ stage.key }} {{ stage.name }} · 第 {{ stage.startWeek }}–{{ stage.endWeek }} 周</span>
          </div>
        </div>
        <div class="summary-current">
          <span class="summary-label">当前</span>
          <strong>第 {{ currentWeek }} 周</strong>
          <a class="text-link" href="./index.html">回总览 →</a>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>分类状态</h2>
          <span class="section-sub">切换后立即保存</span>
        </div>
        <div class="status-list">
          <div v-for="item in categoryCards" :key="item.slug" class="status-row">
            <span class="cat-dot" :style="{ background: item.color }"></span>
            <div class="status-name">
              <strong>{{ item.name }}</strong>
              <span>{{ item.noteCount }} 篇笔记</span>
            </div>
            <div class="status-switch">
              <button
                v-for="option in statusOptions"
                :key="option"
                type="button"
                :class="{ active: option === item.status }"
                :disabled="savingStatus === item.slug"
                @click="setStatus(item.slug, option)"
              >{{ statusLabel(option) }}</button>
            </div>
          </div>
        </div>
      </section>

      <section class="plan" data-testid="progress-weeks">
        <div v-for="group in groups" :key="group.key" class="stage-group">
          <header class="stage-group-head">
            <span class="stage-key">{{ group.key }}</span>
            <div>
              <h2>{{ group.name }}阶段</h2>
              <p>{{ group.description }} · 第 {{ group.startWeek }}–{{ group.endWeek }} 周</p>
            </div>
            <span class="stage-group-meta">{{ group.weeksDone }}/{{ group.endWeek - group.startWeek + 1 }} 周完成</span>
          </header>

          <div class="week-list">
            <article v-for="week in group.weeks" :key="week.week" class="week-card" :class="{ current: week.current }">
              <header class="week-head">
                <span class="week-no">W{{ pad(week.week) }}</span>
                <div class="week-title">
                  <h3>{{ week.title }}</h3>
                  <span v-if="week.current" class="week-badge">本周</span>
                </div>
                <span class="week-count">{{ week.doneCount }}/{{ week.tasks.length }}</span>
              </header>
              <ul class="week-tasks">
                <li v-for="task in week.tasks" :key="task.id">
                  <label class="task-line">
                    <input type="checkbox" :checked="task.done" :disabled="busyTask === task.id" @change="toggleTask(task)" />
                    <span class="task-title" :class="{ done: task.done }">{{ task.title }}</span>
                    <span class="kind" :class="'kind-' + task.kind">{{ kindLabel(task.kind) }}</span>
                  </label>
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>
    </div>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
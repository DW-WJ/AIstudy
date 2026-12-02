import { setupChrome } from '../chrome.js'
import {
  CATEGORIES,
  KIND_LABELS,
  MAIN_CATEGORIES,
  SLOW_CATEGORY,
  STACK_TRACKS,
  STAGES,
  STATUS_LABELS,
  STATUS_TONES,
  WEEKS
} from '../config.js'
import { loadNotes, loadProgress, setTaskDone, toggleCheckin } from '../data.js'
import {
  calcStreak,
  categoryHref,
  formatDate,
  formatNumber,
  noteHref,
  percent,
  todayKey
} from '../util.js'

setupChrome('home')

const app = Vue.createApp({
  data() {
    return {
      loading: true,
      error: '',
      actionError: '',
      notes: [],
      categoryProgress: [],
      taskProgress: [],
      checkins: [],
      stackTracks: STACK_TRACKS,
      busyTask: '',
      busyCheckin: false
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
    slowCard() {
      return {
        ...SLOW_CATEGORY,
        status: this.statusMap[SLOW_CATEGORY.slug] || 'not_started',
        noteCount: this.noteCounts[SLOW_CATEGORY.slug] || 0
      }
    },
    mainCount() {
      return MAIN_CATEGORIES.length
    },
    recentNotes() {
      return [...this.notes]
        .sort((left, right) =>
          String(right.updated_at || '').localeCompare(String(left.updated_at || ''))
        )
        .slice(0, 4)
    },
    featuredCompare() {
      return this.notes.find((note) => String(note.path || '').includes('openclaw')) || null
    },
    doneSet() {
      return new Set(this.taskProgress.filter((row) => row.done).map((row) => row.key || row.id))
    },
    weekStats() {
      const stats = {}
      for (const week of WEEKS) {
        stats[week.week] = {
          total: week.tasks.length,
          done: week.tasks.filter((task) => this.doneSet.has(task.id)).length
        }
      }
      return stats
    },
    currentWeek() {
      for (let week = 1; week <= WEEKS.length; week += 1) {
        const stat = this.weekStats[week]
        if (!stat || stat.done < stat.total) return week
      }
      return WEEKS.length
    },
    currentStage() {
      return STAGES.find(
        (stage) => this.currentWeek >= stage.startWeek && this.currentWeek <= stage.endWeek
      ) || STAGES[0]
    },
    currentPlan() {
      const week = WEEKS[this.currentWeek - 1]
      if (!week) return null
      return {
        ...week,
        doneCount: week.tasks.filter((task) => this.doneSet.has(task.id)).length
      }
    },
    stages() {
      return STAGES.map((stage) => {
        let tasksTotal = 0
        let tasksDone = 0
        let weeksDone = 0
        for (let week = stage.startWeek; week <= stage.endWeek; week += 1) {
          const stat = this.weekStats[week]
          if (!stat) continue
          tasksTotal += stat.total
          tasksDone += stat.done
          if (stat.total > 0 && stat.done === stat.total) weeksDone += 1
        }
        return {
          ...stage,
          tasksTotal,
          tasksDone,
          weeksDone,
          current: this.currentWeek >= stage.startWeek && this.currentWeek <= stage.endWeek
        }
      })
    },
    weeksDone() {
      return Object.values(this.weekStats).filter((stat) => stat.total > 0 && stat.done === stat.total)
        .length
    },
    streak() {
      return calcStreak(this.checkins.map((row) => row.date), todayKey())
    },
    todayChecked() {
      return this.checkins.some((row) => row.date === todayKey())
    },
    outputStats() {
      const tasks = WEEKS.flatMap((week) => week.tasks).filter((task) => task.kind === 'output')
      const done = tasks.filter((task) => this.doneSet.has(task.id)).length
      return { total: tasks.length, done }
    },
    totals() {
      return {
        notes: this.notes.length,
        words: this.notes.reduce((sum, note) => sum + (Number(note.word_count) || 0), 0),
        graduated: this.categoryCards.filter((item) => item.status === 'graduated').length,
        inProgress: this.categoryCards.filter((item) => item.status === 'in_progress').length
      }
    },
    nextLink() {
      const target =
        this.categoryCards.find((item) => item.status === 'in_progress') ||
        this.categoryCards.find((item) => item.status === 'not_started') ||
        this.categoryCards[0]
      return target ? categoryHref(target.slug) : './progress.html'
    },
    weekPercent() {
      if (!this.currentPlan) return 0
      return percent(this.currentPlan.doneCount, this.currentPlan.tasks.length)
    },
    outputPercent() {
      return percent(this.outputStats.done, this.outputStats.total)
    }
  },
  methods: {
    statusLabel(status) {
      return STATUS_LABELS[status]
    },
    statusTone(status) {
      return STATUS_TONES[status]
    },
    kindLabel(kind) {
      return KIND_LABELS[kind]
    },
    categoryHref,
    noteHref,
    formatDate,
    percent,
    formatNumber,
    categoryName(slug) {
      const item = CATEGORIES.find((entry) => entry.slug === slug)
      return item ? item.name : slug
    },
    taskDone(id) {
      return this.doneSet.has(id)
    },
    async load() {
      try {
        const [notes, progress] = await Promise.all([loadNotes(), loadProgress()])
        this.notes = notes
        this.categoryProgress = progress.categories
        this.taskProgress = progress.tasks
        this.checkins = progress.checkins
        this.error = ''
      } catch (error) {
        this.error = error && error.message ? error.message : '数据加载失败'
      } finally {
        this.loading = false
      }
    },
    async toggleTask(task) {
      if (this.busyTask) return
      this.busyTask = task.id
      this.actionError = ''
      try {
        await setTaskDone(task.id, task.week, !this.taskDone(task.id))
        await this.load()
      } catch (error) {
        this.actionError = error && error.message ? error.message : '任务更新失败'
      } finally {
        this.busyTask = ''
      }
    },
    async checkIn() {
      if (this.busyCheckin) return
      this.busyCheckin = true
      this.actionError = ''
      try {
        await toggleCheckin(todayKey())
        await this.load()
      } catch (error) {
        this.actionError = error && error.message ? error.message : '打卡失败'
      } finally {
        this.busyCheckin = false
      }
    }
  },
  async mounted() {
    await this.load()
  },
  template: `
  <div v-if="loading" class="loading-block">
    <span class="skeleton title"></span>
    <span class="skeleton line"></span>
    <span class="skeleton line short"></span>
  </div>

  <div v-else-if="error" class="error-box" data-testid="overview-error">{{ error }}</div>

  <div v-else class="home" data-testid="overview-ready">
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow">
          <span class="eyebrow-dot"></span>
          第 {{ currentWeek }} 周 · {{ currentStage.name }}阶段
        </div>
        <h1 class="hero-title">
          把 AI 开发，<br />
          学成一套<span class="mark">能用的能力</span>。
        </h1>
        <p class="hero-lead">
          {{ mainCount }} 个方向，20 周计划，CS 基础与职场产出双线并行。笔记来自
          <code>content/notes</code> 的 Markdown 文件，同步后进入笔记库。
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" :href="nextLink">继续学习</a>
          <a class="btn btn-ghost" href="./practice-lab.html">每日一练</a>
          <a class="btn btn-ghost" href="./progress.html">查看 20 周计划</a>
        </div>
        <div class="hero-meta">
          <span>{{ totals.notes }} 篇笔记</span>
          <span class="dot-sep">·</span>
          <span>{{ weeksDone }}/20 周完成</span>
          <span class="dot-sep">·</span>
          <span>{{ todayChecked ? '今天已打卡' : '今天待打卡' }}</span>
        </div>
      </div>

      <aside class="hero-panel">
        <div class="panel-head">
          <span class="panel-kicker">本周任务</span>
          <span class="panel-week">W{{ String(currentWeek).padStart(2, '0') }}</span>
        </div>
        <h2 class="panel-title">{{ currentPlan ? currentPlan.title : '本周计划' }}</h2>
        <div class="bar"><i :style="{ width: weekPercent + '%' }"></i></div>
        <ul v-if="currentPlan" class="panel-tasks">
          <li v-for="task in currentPlan.tasks" :key="task.id">
            <label class="task-line">
              <input type="checkbox" :checked="taskDone(task.id)" :disabled="busyTask === task.id" @change="toggleTask(task)" />
              <span class="task-title" :class="{ done: taskDone(task.id) }">{{ task.title }}</span>
              <span class="kind" :class="'kind-' + task.kind">{{ kindLabel(task.kind) }}</span>
            </label>
          </li>
        </ul>
        <a class="panel-link" href="./progress.html">全部 20 周 →</a>
      </aside>
    </section>

    <div v-if="actionError" class="error-box">{{ actionError }}</div>

    <div v-if="notes.length === 0" class="notice" data-testid="overview-empty">
      <strong>笔记表还是空的。</strong>
      把 Markdown 放进 <code>content/notes/&lt;分类&gt;/</code>，运行 <code>npm run sync</code>，这里就会出现笔记。
    </div>

    <section class="stat-grid">
      <div class="stat">
        <span class="stat-label">已毕业分类</span>
        <strong class="stat-value">{{ totals.graduated }}<i>/{{ mainCount }}</i></strong>
        <span class="stat-hint">{{ totals.inProgress }} 个进行中</span>
      </div>
      <div class="stat">
        <span class="stat-label">笔记</span>
        <strong class="stat-value">{{ formatNumber(totals.notes) }}</strong>
        <span class="stat-hint">{{ formatNumber(totals.words) }} 字</span>
      </div>
      <div class="stat">
        <span class="stat-label">慢线连续</span>
        <strong class="stat-value">{{ streak }}<i>天</i></strong>
        <span class="stat-hint">{{ todayChecked ? '今天已打卡' : '今天还没打卡' }}</span>
      </div>
      <div class="stat">
        <span class="stat-label">已完成周</span>
        <strong class="stat-value">{{ weeksDone }}<i>/20</i></strong>
        <span class="stat-hint">第 {{ currentWeek }} 周进行中</span>
      </div>
    </section>

    <a v-if="featuredCompare" class="feature-card" :href="noteHref(featuredCompare.id)">
      <div class="feature-copy">
        <span class="card-label">本周深读</span>
        <h2>OpenClaw、Hermes 与 Harness：三种 Agent 形态怎么选</h2>
        <p>本地网关、云端常驻、可改造框架，和普通智能体的 6 个本质差异。</p>
      </div>
      <div class="feature-side">
        <span class="feature-kicker">Agent 06</span>
        <span class="feature-arrow">去读 →</span>
      </div>
    </a>

    <section class="section">
      <div class="section-head">
        <h2>四阶段路线</h2>
        <a class="section-link" href="./progress.html">查看任务 →</a>
      </div>
      <div class="stage-track">
        <article
          v-for="stage in stages"
          :key="stage.key"
          class="stage-card"
          :class="{ current: stage.current, done: stage.tasksTotal > 0 && stage.tasksDone === stage.tasksTotal }"
        >
          <div class="stage-top">
            <span class="stage-key">{{ stage.key }}</span>
            <span class="stage-weeks">第 {{ stage.startWeek }}–{{ stage.endWeek }} 周</span>
          </div>
          <h3>{{ stage.name }}</h3>
          <p>{{ stage.description }}</p>
          <div class="bar"><i :style="{ width: percent(stage.tasksDone, stage.tasksTotal) + '%' }"></i></div>
          <div class="stage-meta">
            <span>{{ stage.weeksDone }}/{{ stage.endWeek - stage.startWeek + 1 }} 周</span>
            <span>{{ stage.tasksDone }}/{{ stage.tasksTotal }} 任务</span>
          </div>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>技术栈地图</h2>
        <span class="section-sub">主栈先行，第二栈服务 capstone</span>
      </div>
      <div class="stack-grid">
        <article v-for="track in stackTracks" :key="track.key" class="stack-card" :class="'stack-' + track.key">
          <div class="stack-head">
            <span class="stack-name">{{ track.name }}</span>
            <span class="stack-note">{{ track.note }}</span>
          </div>
          <div class="stack-tags">
            <span v-for="item in track.items" :key="item" class="stack-tag">{{ item }}</span>
          </div>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>{{ mainCount }} 个学习方向</h2>
        <span class="section-sub">状态可在分类页切换</span>
      </div>
      <div class="cat-grid" data-testid="overview-categories">
        <a
          v-for="item in categoryCards"
          :key="item.slug"
          class="cat-card"
          :style="{ '--cat': item.color }"
          :href="categoryHref(item.slug)"
        >
          <div class="cat-head">
            <span class="cat-icon">{{ item.short }}</span>
            <span class="pill" :class="'pill-' + statusTone(item.status)">{{ statusLabel(item.status) }}</span>
          </div>
          <h3 class="cat-name">{{ item.name }}</h3>
          <p class="cat-desc">{{ item.description }}</p>
          <div class="cat-foot">
            <span>{{ item.noteCount }} 篇笔记</span>
            <span class="arrow">→</span>
          </div>
        </a>
      </div>
    </section>

    <section v-if="recentNotes.length" class="section">
      <div class="section-head">
        <h2>最近更新</h2>
        <a class="section-link" href="./search.html">全部笔记 →</a>
      </div>
      <div class="note-list">
        <a v-for="note in recentNotes" :key="note.id" class="note-item" :href="noteHref(note.id)">
          <div class="note-item-main">
            <h2>{{ note.title }}</h2>
            <p>{{ note.summary }}</p>
            <div class="note-meta">
              <span>{{ categoryName(note.category) }}</span>
              <span>{{ formatDate(note.updated_at) }}</span>
              <span>{{ note.word_count }} 字</span>
            </div>
          </div>
          <span class="note-arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>两条贯穿线</h2>
        <span class="section-sub">长期习惯，不占主线</span>
      </div>
      <div class="track-grid">
        <article class="track-card slow">
          <div class="track-head">
            <span class="track-tag">慢线</span>
            <span>CS 基础</span>
          </div>
          <h3>每天 30 分钟</h3>
          <p>算法、数据结构与语言基础，按自己的节奏补。{{ slowCard.noteCount }} 篇笔记，当前连续 {{ streak }} 天。</p>
          <div class="track-actions">
            <button class="btn btn-sm" :class="todayChecked ? 'btn-ghost' : 'btn-primary'" :disabled="busyCheckin" @click="checkIn">
              {{ todayChecked ? '今天已打卡' : '今日打卡' }}
            </button>
            <a class="text-link" :href="categoryHref(slowCard.slug)">看 CS 笔记 →</a>
            <a class="text-link" href="./stats.html">热力图 →</a>
          </div>
        </article>
        <article class="track-card output">
          <div class="track-head">
            <span class="track-tag">产出线</span>
            <span>每周输出</span>
          </div>
          <h3>学完就写下来</h3>
          <p>每周至少一次公开输出：笔记、复盘或 demo。已完成 {{ outputStats.done }}/{{ outputStats.total }} 个产出任务。</p>
          <div class="bar"><i :style="{ width: outputPercent + '%' }"></i></div>
          <a class="text-link" href="./progress.html">去看产出任务 →</a>
        </article>
      </div>
    </section>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
import { CODE_CHALLENGES, QUIZ_QUESTIONS } from '../practice-data.js'
import { runCode, runPython } from '../runner.js'

const practiceStylesheet = new URL('../../practice.css?v=14', import.meta.url).href
const existingPracticeStyle = document.querySelector('link[data-practice-style]')
if (existingPracticeStyle) {
  if (existingPracticeStyle.href !== practiceStylesheet) existingPracticeStyle.href = practiceStylesheet
} else {
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = practiceStylesheet
  link.dataset.practiceStyle = '14'
  document.head.appendChild(link)
}

const STORAGE_KEY = 'agi-outpost-practice-v1'

function readProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function todayKey() {
  return new Date().toLocaleDateString('sv-SE')
}

function buildCodeStore(drafts = {}) {
  const store = {}
  for (const challenge of CODE_CHALLENGES) {
    store[challenge.id] = {
      js: challenge.starter,
      ts: challenge.starterTs || challenge.starter,
      py: challenge.starterPy || challenge.starter,
      ...(drafts[challenge.id] || {})
    }
  }
  return store
}

const app = Vue.createApp({
  data() {
    const saved = readProgress()
    const savedLanguage = ['js', 'ts', 'py'].includes(saved.language) ? saved.language : 'js'
    const savedChallengeIndex = Math.max(
      0,
      CODE_CHALLENGES.findIndex((item) => item.id === saved.challengeId)
    )
    const savedChallenge = CODE_CHALLENGES[savedChallengeIndex]
    const codeStore = buildCodeStore(saved.drafts)
    return {
      tab: 'quiz',
      language: savedLanguage,
      languages: [
        { key: 'js', label: 'JS' },
        { key: 'ts', label: 'TS' },
        { key: 'py', label: 'PY' }
      ],
      codeStore,
      submissions: Array.isArray(saved.submissions) ? saved.submissions : [],
      historyNotice: '',
      runtimeMessage: '',
      questions: QUIZ_QUESTIONS,
      challenges: CODE_CHALLENGES,
      quizIndex: 0,
      selected: null,
      submitted: false,
      finished: false,
      roundResults: [],
      attempts: Array.isArray(saved.attempts) ? saved.attempts : [],
      codeSolved: Array.isArray(saved.codeSolved) ? saved.codeSolved : [],
      challengeIndex: savedChallengeIndex,
      code: codeStore[savedChallenge.id][savedLanguage] || savedChallenge.starter,
      running: false,
      results: [],
      logs: [],
      error: '',
      elapsed: 0
    }
  },
  computed: {
    currentQuestion() {
      return this.questions[this.quizIndex]
    },
    answeredCount() {
      return new Set(this.attempts.map((item) => item.id)).size
    },
    correctCount() {
      return this.attempts.filter((item) => item.correct).length
    },
    accuracy() {
      if (!this.attempts.length) return 0
      return Math.round((this.correctCount / this.attempts.length) * 100)
    },
    todayCount() {
      const today = todayKey()
      return this.attempts.filter((item) => item.day === today).length
    },
    streak() {
      let count = 0
      for (let index = this.attempts.length - 1; index >= 0; index -= 1) {
        if (!this.attempts[index].correct) break
        count += 1
      }
      return count
    },
    roundCorrect() {
      return this.roundResults.filter((item) => item.correct).length
    },
    wrongQuestions() {
      const wrongIds = new Set(this.roundResults.filter((item) => !item.correct).map((item) => item.id))
      return this.questions.filter((item) => wrongIds.has(item.id))
    },
    activeChallenge() {
      return this.challenges[this.challengeIndex]
    },
    editorFile() {
      if (this.language === 'py') return 'solution.py'
      if (this.language === 'ts') return 'solution.ts'
      return 'solution.js'
    },
    languageLabel() {
      if (this.language === 'py') return 'Python · Pyodide'
      if (this.language === 'ts') return 'TypeScript'
      return 'JavaScript'
    },
    passedCount() {
      return this.results.filter((item) => item.ok).length
    },
    allPassed() {
      return this.results.length > 0 && this.passedCount === this.results.length
    },
    solvedCount() {
      return this.codeSolved.length
    },
    lineNumbers() {
      return this.code.split('\n').map((_, index) => index + 1).join('\n')
    },
    scorePercent() {
      if (!this.questions.length) return 0
      return Math.round((this.roundCorrect / this.questions.length) * 100)
    },
    recentSubmissions() {
      return this.submissions.slice(0, 6)
    }
  },
  watch: {
    code(value) {
      if (!this.activeChallenge) return
      this.codeStore[this.activeChallenge.id][this.language] = value
      this.schedulePersist()
    }
  },
  mounted() {
    document.body.classList.add('practice-mode')
    window.addEventListener('keydown', this.handleKey)
    window.addEventListener('beforeunload', this.persist)
  },
  beforeUnmount() {
    document.body.classList.remove('practice-mode')
    window.removeEventListener('keydown', this.handleKey)
    window.removeEventListener('beforeunload', this.persist)
    this.persist()
  },
  methods: {
    schedulePersist() {
      if (this._persistTimer) window.clearTimeout(this._persistTimer)
      this._persistTimer = window.setTimeout(() => {
        this._persistTimer = null
        this.persist()
      }, 400)
    },
    formatTime(value) {
      return new Date(value).toLocaleString('zh-CN', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    languageShort(language) {
      if (language === 'py') return 'PY'
      if (language === 'ts') return 'TS'
      return 'JS'
    },
    recordSubmission(status, passed, total, errorText = '') {
      const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        challengeId: this.activeChallenge.id,
        title: this.activeChallenge.title,
        language: this.language,
        status,
        passed,
        total,
        elapsed: this.elapsed,
        code: this.code,
        error: String(errorText || '').slice(0, 300),
        at: Date.now()
      }
      this.submissions.unshift(item)
      this.submissions = this.submissions.slice(0, 80)
      this.persist()
    },
    loadSubmission(item) {
      if (this.running) return
      const index = this.challenges.findIndex((challenge) => challenge.id === item.challengeId)
      this.codeStore[this.activeChallenge.id][this.language] = this.code
      if (index >= 0) this.challengeIndex = index
      this.language = ['js', 'ts', 'py'].includes(item.language) ? item.language : 'js'
      this.codeStore[this.activeChallenge.id][this.language] = item.code
      this.code = item.code
      this.results = []
      this.logs = []
      this.error = ''
      this.elapsed = 0
      this.historyNotice = `已载入 ${this.formatTime(item.at)} 的记录`
      window.setTimeout(() => {
        if (this.historyNotice) this.historyNotice = ''
      }, 2600)
      this.$nextTick(this.syncScroll)
    },
    starterFor(challenge, language) {
      if (language === 'py') return challenge.starterPy || challenge.starter
      if (language === 'ts') return challenge.starterTs || challenge.starter
      return challenge.starter
    },
    switchLanguage(language) {
      if (this.running || language === this.language) return
      this.codeStore[this.activeChallenge.id][this.language] = this.code
      this.language = language
      this.code = this.codeStore[this.activeChallenge.id][language] ||
        this.starterFor(this.activeChallenge, language)
      this.schedulePersist()
      this.results = []
      this.logs = []
      this.error = ''
      this.elapsed = 0
      this.$nextTick(this.syncScroll)
    },
    selectOption(index) {
      if (!this.submitted) this.selected = index
    },
    submitAnswer() {
      if (this.selected === null || this.submitted) return
      const correct = this.selected === this.currentQuestion.answer
      const record = {
        id: this.currentQuestion.id,
        correct,
        day: todayKey(),
        at: Date.now()
      }
      this.roundResults.push(record)
      this.attempts.push(record)
      if (this.attempts.length > 500) this.attempts = this.attempts.slice(-500)
      this.submitted = true
      this.persist()
    },
    nextQuestion() {
      if (this.quizIndex >= this.questions.length - 1) {
        this.finished = true
        return
      }
      this.quizIndex += 1
      this.selected = null
      this.submitted = false
    },
    restartQuiz() {
      this.quizIndex = 0
      this.selected = null
      this.submitted = false
      this.finished = false
      this.roundResults = []
    },
    switchTab(tab) {
      this.tab = tab
    },
    selectChallenge(index) {
      if (this.running || index === this.challengeIndex) return
      this.codeStore[this.activeChallenge.id][this.language] = this.code
      this.challengeIndex = index
      this.code = this.codeStore[this.activeChallenge.id][this.language] ||
        this.starterFor(this.activeChallenge, this.language)
      this.schedulePersist()
      this.results = []
      this.logs = []
      this.error = ''
      this.elapsed = 0
      this.$nextTick(this.syncScroll)
    },
    resetCode() {
      this.codeStore[this.activeChallenge.id][this.language] = this.starterFor(
        this.activeChallenge,
        this.language
      )
      this.code = this.codeStore[this.activeChallenge.id][this.language]
      this.schedulePersist()
      this.results = []
      this.logs = []
      this.error = ''
      this.elapsed = 0
      this.$nextTick(this.syncScroll)
    },
    insertTab(event) {
      const editor = event.target
      const start = editor.selectionStart
      const end = editor.selectionEnd
      this.code = `${this.code.slice(0, start)}  ${this.code.slice(end)}`
      this.$nextTick(() => {
        editor.selectionStart = start + 2
        editor.selectionEnd = start + 2
      })
    },
    syncScroll() {
      const editor = this.$refs.editor
      const gutter = this.$refs.gutter
      if (editor && gutter) gutter.scrollTop = editor.scrollTop
    },
    async run() {
      if (this.running) return
      this.running = true
      this.runtimeMessage = ''
      this.results = []
      this.logs = []
      this.error = ''
      this.elapsed = 0
      this.codeStore[this.activeChallenge.id][this.language] = this.code
      const started = performance.now()
      try {
        const tests = JSON.parse(JSON.stringify(this.activeChallenge.tests))
        const payload = this.language === 'py'
          ? await runPython({
            code: this.code,
            functionName: this.activeChallenge.pythonName || this.activeChallenge.functionName,
            tests,
            onStatus: (message) => { this.runtimeMessage = message }
          })
          : await runCode({
            code: this.code,
            functionName: this.activeChallenge.functionName,
            tests,
            typescript: this.language === 'ts'
          })
        this.elapsed = Math.round(performance.now() - started)
        const totalTests = this.activeChallenge.tests.length
        if (payload.error) {
          this.error = payload.error
          this.logs = payload.logs || []
          this.recordSubmission('error', 0, totalTests, payload.error)
          return
        }
        this.results = payload.results || []
        this.logs = payload.logs || []
        const passed = this.results.filter((item) => item.ok).length
        const allOk = this.results.length > 0 && passed === this.results.length
        this.recordSubmission(allOk ? 'pass' : 'fail', passed, this.results.length)
        if (allOk && !this.codeSolved.includes(this.activeChallenge.id)) {
          this.codeSolved.push(this.activeChallenge.id)
          this.persist()
        }
      } catch (error) {
        this.error = `运行器异常：${error.message || error}`
        this.recordSubmission('error', 0, this.activeChallenge.tests.length, this.error)
      } finally {
        this.running = false
        this.runtimeMessage = ''
        this.$nextTick(this.syncScroll)
      }
    },
    persist() {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            attempts: this.attempts,
            codeSolved: this.codeSolved,
            drafts: this.codeStore,
            submissions: this.submissions,
            language: this.language,
            challengeId: this.activeChallenge.id
          })
        )
      } catch {
        // localStorage 不可用时，本页仍可练习，只是刷新后不保留记录。
      }
    },
    reviewLink(question) {
      return `./search.html?q=${encodeURIComponent(question.noteTitle)}`
    },
    optionClass(index) {
      return {
        selected: this.selected === index,
        correct: this.submitted && index === this.currentQuestion.answer,
        wrong: this.submitted && this.selected === index && index !== this.currentQuestion.answer
      }
    },
    formatInput(values) {
      return values.map((item) => String(item)).join(', ')
    },
    questionState(index) {
      const question = this.questions[index]
      const result = this.roundResults.find((item) => item.id === question.id)
      if (result) return result.correct ? 'done-ok' : 'done-bad'
      if (index === this.quizIndex && !this.finished) return 'current'
      return ''
    },
    handleKey(event) {
      const tag = String(event.target && event.target.tagName || '').toLowerCase()
      if (tag === 'textarea' || tag === 'input' || tag === 'select') {
        if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && this.tab === 'code') {
          event.preventDefault()
          this.run()
        }
        return
      }
      if (this.tab === 'quiz' && !this.finished) {
        if (['1', '2', '3', '4'].includes(event.key)) {
          const index = Number(event.key) - 1
          if (index < this.currentQuestion.options.length) this.selectOption(index)
          return
        }
        if (event.key === 'Enter') {
          event.preventDefault()
          if (this.submitted) this.nextQuestion()
          else this.submitAnswer()
        }
        return
      }
      if (this.tab === 'code' && (event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault()
        this.run()
      }
    }
  },
  template: `
  <div class="practice-shell" data-testid="practice-ready">
    <header class="practice-topbar">
      <a class="practice-back" href="./index.html">← 返回前哨</a>
      <div class="practice-brand">
        <span class="practice-mark">练</span>
        <div>
          <strong>练习场</strong>
          <small>主动回忆 · 代码验证</small>
        </div>
      </div>
      <div class="practice-metrics">
        <span><b>{{ todayCount }}</b> 今日</span>
        <span><b>{{ accuracy }}%</b> 正确率</span>
        <span><b>{{ streak }}</b> 连对</span>
      </div>
    </header>

    <main class="practice-main">
      <aside class="practice-rail">
        <div class="rail-modes">
          <button type="button" class="rail-mode" :class="{ active: tab === 'quiz' }" @click="switchTab('quiz')">
            <span class="rail-mode-icon">?</span>
            <span><b>选择题</b><small>{{ answeredCount }}/{{ questions.length }} 已答</small></span>
          </button>
          <button type="button" class="rail-mode" :class="{ active: tab === 'code' }" @click="switchTab('code')">
            <span class="rail-mode-icon">&lt;/&gt;</span>
            <span><b>算法题</b><small>{{ solvedCount }}/{{ challenges.length }} 已通过</small></span>
          </button>
        </div>

        <div v-if="tab === 'quiz'" class="rail-block">
          <div class="rail-label">本轮进度</div>
          <div class="quiz-dots">
            <span
              v-for="(item, index) in questions"
              :key="item.id"
              class="quiz-dot"
              :class="questionState(index)"
            >{{ index + 1 }}</span>
          </div>
          <p class="rail-tip">快捷键：1–4 选择，Enter 提交 / 下一题。</p>
        </div>

        <div v-else class="rail-block">
          <div class="rail-label">题目</div>
          <button
            v-for="(item, index) in challenges"
            :key="item.id"
            type="button"
            class="rail-challenge"
            :class="{ active: challengeIndex === index }"
            @click="selectChallenge(index)"
          >
            <span class="challenge-state">{{ codeSolved.includes(item.id) ? '✓' : '○' }}</span>
            <span class="challenge-name">{{ item.title }}</span>
            <span class="challenge-level">{{ item.difficulty }}</span>
          </button>
          <p class="rail-tip">快捷键：Ctrl / ⌘ + Enter 运行当前代码。</p>
        </div>

        <div v-if="tab === 'code'" class="rail-block history-block">
          <div class="rail-label">提交记录 <span>{{ submissions.length }}</span></div>
          <div v-if="!submissions.length" class="history-empty">运行一次后自动记录，刷新不丢。</div>
          <button
            v-for="item in recentSubmissions"
            :key="item.id"
            type="button"
            class="history-item"
            :class="item.status"
            @click="loadSubmission(item)"
          >
            <span class="history-score">{{ item.passed }}/{{ item.total }}</span>
            <span class="history-main">
              <b>{{ item.title }}</b>
              <small>{{ languageShort(item.language) }} · {{ formatTime(item.at) }}</small>
            </span>
          </button>
          <p v-if="submissions.length" class="rail-tip">共 {{ submissions.length }} 次提交 · 点击可回填代码</p>
        </div>

        <a class="rail-link" href="./progress.html">查看 20 周计划 →</a>
      </aside>

      <section v-if="tab === 'quiz'" class="practice-stage" data-testid="quiz-card">
        <template v-if="!finished">
          <div class="stage-head">
            <span class="stage-kicker">第 {{ quizIndex + 1 }} / {{ questions.length }} 题</span>
            <span class="tag">{{ currentQuestion.category }}</span>
          </div>
          <div class="stage-progress"><i :style="{ width: ((quizIndex + 1) / questions.length) * 100 + '%' }"></i></div>

          <article class="quiz-panel">
            <h1 class="quiz-question">{{ currentQuestion.question }}</h1>
            <div class="quiz-options">
              <button
                v-for="(option, index) in currentQuestion.options"
                :key="option"
                type="button"
                class="quiz-option"
                :class="optionClass(index)"
                :disabled="submitted"
                @click="selectOption(index)"
              >
                <span class="option-key">{{ String.fromCharCode(65 + index) }}</span>
                <span>{{ option }}</span>
                <span v-if="submitted && index === currentQuestion.answer" class="option-mark">✓</span>
                <span v-else-if="submitted && selected === index" class="option-mark">✕</span>
              </button>
            </div>

            <div v-if="submitted" class="quiz-explain" :class="selected === currentQuestion.answer ? 'ok' : 'bad'">
              <div class="explain-head">
                <b>{{ selected === currentQuestion.answer ? '答对了' : '答错了' }}</b>
                <a :href="reviewLink(currentQuestion)" class="text-link">复习《{{ currentQuestion.noteTitle }}》→</a>
              </div>
              <p>{{ currentQuestion.explanation }}</p>
            </div>

            <footer class="stage-actions">
              <span class="action-hint">{{ submitted ? 'Enter 进入下一题' : selected === null ? '先选一个答案' : 'Enter 提交' }}</span>
              <button v-if="!submitted" type="button" class="btn btn-primary" :disabled="selected === null" @click="submitAnswer">
                提交答案
              </button>
              <button v-else type="button" class="btn btn-primary" @click="nextQuestion">
                {{ quizIndex === questions.length - 1 ? '看本轮结果' : '下一题' }}
              </button>
            </footer>
          </article>
        </template>

        <article v-else class="quiz-result-panel">
          <div class="score-ring" :style="{ '--pct': scorePercent + '%' }">
            <div><strong>{{ roundCorrect }}</strong><span>/{{ questions.length }}</span></div>
          </div>
          <h1>{{ roundCorrect === questions.length ? '这一轮全对' : '本轮完成' }}</h1>
          <p>{{ roundCorrect === questions.length ? '可以换算法题，或者再来一轮巩固。' : '错题已记录，去对应笔记补一下再回来。' }}</p>

          <div v-if="wrongQuestions.length" class="wrong-list">
            <h3>需要复习</h3>
            <a v-for="item in wrongQuestions" :key="item.id" :href="reviewLink(item)" class="wrong-item">
              <span>{{ item.question }}</span>
              <span class="text-link">去复习 →</span>
            </a>
          </div>

          <div class="result-actions">
            <button type="button" class="btn btn-primary" @click="restartQuiz">再来一轮</button>
            <button type="button" class="btn btn-ghost" @click="switchTab('code')">去算法题</button>
          </div>
        </article>
      </section>

      <section v-else class="code-stage" data-testid="code-editor">
        <article class="code-problem-panel">
          <div class="stage-head">
            <span class="stage-kicker">算法 {{ challengeIndex + 1 }} / {{ challenges.length }}</span>
            <span class="tag">{{ activeChallenge.difficulty }}</span>
          </div>
          <h1>{{ activeChallenge.title }}</h1>
          <p class="code-desc">{{ activeChallenge.description }}</p>

          <div class="code-section">
            <h3>示例</h3>
            <pre v-for="example in activeChallenge.examples" :key="example" class="algo-example"><code>{{ example }}</code></pre>
          </div>

          <details class="algo-hint">
            <summary>看提示</summary>
            <p>{{ activeChallenge.hint }}</p>
          </details>
        </article>

        <section class="code-work-panel">
          <div class="editor-toolbar">
            <div class="language-switch">
              <button
                v-for="item in languages"
                :key="item.key"
                type="button"
                class="language-btn"
                :class="{ active: language === item.key }"
                :disabled="running"
                @click="switchLanguage(item.key)"
              >{{ item.label }}</button>
            </div>
            <span class="history-notice" v-if="historyNotice">{{ historyNotice }}</span>
            <span class="runtime-label">{{ languageLabel }}</span>
          </div>

          <div class="editor-head">
            <span class="editor-dots"><i></i><i></i><i></i></span>
            <span class="editor-file">{{ editorFile }}</span>
            <span class="editor-state" :class="{ passing: allPassed }">{{ running ? (runtimeMessage || '运行中…') : allPassed ? '全部通过' : '待运行' }}</span>
          </div>

          <div class="editor-body">
            <pre ref="gutter" class="line-numbers">{{ lineNumbers }}</pre>
            <textarea
              ref="editor"
              v-model="code"
              class="code-editor"
              spellcheck="false"
              autocapitalize="off"
              autocomplete="off"
              wrap="off"
              @scroll="syncScroll"
              @keydown.tab.prevent="insertTab"
            ></textarea>
          </div>

          <div class="editor-actions">
            <button type="button" class="btn btn-primary run-btn" :disabled="running" @click="run">
              {{ running ? '运行中…' : '运行测试' }}
            </button>
            <button type="button" class="btn btn-ghost" :disabled="running" @click="resetCode">重置代码</button>
            <span class="editor-hint">{{ language === 'py' ? 'Python 首次运行需加载运行时' : 'Ctrl / ⌘ + Enter 运行' }}</span>
            <span v-if="elapsed" class="code-time">{{ elapsed }}ms</span>
          </div>

          <div v-if="error" class="error-box code-error">{{ error }}</div>

          <div v-if="results.length" class="test-results">
            <div class="test-summary">
              <b>{{ passedCount }}/{{ results.length }} 通过</b>
              <span v-if="allPassed" class="pass-text">全部用例通过</span>
            </div>
            <div v-for="item in results" :key="item.index" class="test-row" :class="item.ok ? 'pass' : 'fail'">
              <span class="test-index">{{ item.ok ? '✓' : '✕' }}</span>
              <div class="test-detail">
                <div class="test-line"><b>用例 {{ item.index }}</b><span>{{ item.elapsed }}ms</span></div>
                <code>输入：{{ formatInput(item.args) }}</code>
                <code>期望：{{ item.expected }} · 实际：{{ item.value }}</code>
              </div>
            </div>
          </div>

          <div v-else-if="!running && !error" class="test-empty">
            <span>▶</span>
            <p>运行测试后，这里会逐条显示输入、期望与实际输出。</p>
          </div>

          <div v-if="logs.length" class="console-box">
            <div class="console-head">console</div>
            <pre>{{ logs.join('\\n') }}</pre>
          </div>
        </section>
      </section>
    </main>

    <footer class="practice-foot">
      <span>代码在独立 Worker 中执行，禁用网络、DOM 与外部脚本，单次超过 2.5 秒自动终止。</span>
      <span>支持 JavaScript / TypeScript / Python（Pyodide）· 记录只保存在本机浏览器</span>
    </footer>
  </div>
  `
})

window.__vueApp = app
window.__practice = app.mount('#app')
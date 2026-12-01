import { setupChrome } from '../chrome.js'
import {
  AI_NEWS,
  GITHUB_PROJECTS,
  MODEL_BENCHMARK,
  NEWS_UPDATED_AT
} from '../news-data.js'

setupChrome('news')

const app = Vue.createApp({
  data() {
    return {
      news: AI_NEWS,
      projects: GITHUB_PROJECTS,
      benchmark: MODEL_BENCHMARK,
      updatedAt: NEWS_UPDATED_AT
    }
  },
  methods: {
    stars(value) {
      if (value >= 10000) return `${(value / 10000).toFixed(1)} 万`
      return new Intl.NumberFormat('zh-CN').format(value)
    },
    typeTone(type) {
      if (type === '开源') return 'open'
      if (type === '闭源') return 'closed'
      return 'soon'
    }
  },
  template: `
  <div class="news-page" data-testid="news-ready">
    <header class="page-head">
      <span class="eyebrow">每日快照 · {{ updatedAt }}</span>
      <h1>AI 动态</h1>
      <p class="page-desc">今日 AI 新闻、GitHub 热门项目与中文模型榜单。数据为抓取时的快照，点标题看原文。</p>
    </header>

    <section class="section">
      <div class="section-head">
        <h2>今日 AI 新闻</h2>
        <span class="section-sub">{{ news.length }} 条 · {{ updatedAt }}</span>
      </div>
      <div class="news-list">
        <a v-for="(item, index) in news" :key="item.url" class="news-item" :href="item.url" target="_blank" rel="noopener noreferrer">
          <span class="news-no">{{ String(index + 1).padStart(2, '0') }}</span>
          <div class="news-body">
            <h3>{{ item.title }}</h3>
            <p>{{ item.summary }}</p>
            <div class="news-meta"><span>{{ item.source }}</span><span>{{ item.date }}</span></div>
          </div>
          <span class="news-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>GitHub 热门 AI 项目</h2>
        <span class="section-sub">按 stars 排序 · {{ updatedAt }}</span>
      </div>
      <div class="repo-grid">
        <a v-for="(item, index) in projects" :key="item.repo" class="repo-card" :href="item.url" target="_blank" rel="noopener noreferrer">
          <div class="repo-head">
            <span class="repo-rank">{{ String(index + 1).padStart(2, '0') }}</span>
            <div class="repo-title">
              <h3>{{ item.name }}</h3>
              <span>{{ item.repo }}</span>
            </div>
            <span class="repo-stars">{{ stars(item.stars) }} stars</span>
          </div>
          <p>{{ item.summary }}</p>
          <div class="repo-foot">
            <span class="tag">{{ item.tag }}</span>
            <span class="repo-link">GitHub →</span>
          </div>
        </a>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>模型排名</h2>
        <span class="section-sub">{{ benchmark.name }} · {{ benchmark.period }}</span>
      </div>
      <div class="model-note">
        <span>数据源：<a :href="benchmark.url" target="_blank" rel="noopener noreferrer">SuperCLUE</a></span>
        <span>{{ benchmark.note }}</span>
      </div>
      <div class="rank-scroll">
        <table class="rank-table">
          <thead>
            <tr>
              <th>排名</th>
              <th>模型</th>
              <th>机构</th>
              <th>类型</th>
              <th>总分</th>
              <th>编程</th>
              <th>数理</th>
              <th>幻觉控制</th>
              <th>指令遵循</th>
              <th>长上下文</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in benchmark.domestic" :key="row.model">
              <td class="rank-cell">{{ row.rank }}</td>
              <td class="model-cell">{{ row.model }}</td>
              <td>{{ row.org }}</td>
              <td><span class="type-tag" :class="typeTone(row.type)">{{ row.type }}</span></td>
              <td class="score-cell">{{ row.total.toFixed(2) }}</td>
              <td>{{ row.coding.toFixed(2) }}</td>
              <td>{{ row.math.toFixed(2) }}</td>
              <td>{{ row.hallucination.toFixed(2) }}</td>
              <td>{{ row.instruction.toFixed(2) }}</td>
              <td>{{ row.longContext.toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="overseas-row">
        <span class="overseas-label">海外参照（不参与国内排名）</span>
        <span v-for="row in benchmark.overseas" :key="row.model" class="overseas-item">
          <b>{{ row.model }}</b> {{ row.total.toFixed(2) }} · {{ row.org }}
        </span>
      </div>
    </section>

    <p class="news-foot">
      新闻抓取自 360 资讯：百度网页搜索对自动化访问会触发安全验证，本次改用同一批中文媒体的公开结果。
      GitHub stars 取自仓库页面快照；模型分数取自 SuperCLUE 2026 年 11 月通用榜。数据时间：{{ updatedAt }}。
    </p>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
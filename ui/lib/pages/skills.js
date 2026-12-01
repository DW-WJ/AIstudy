import { setupChrome } from '../chrome.js'
import { AUTHOR } from '../config.js'
import {
  SKILLHUB_BOOTSTRAP_PROMPT,
  SKILLHUB_GROUPS,
  SKILLHUB_SKILLS,
  installPrompt,
  skillUrl
} from '../skillhub-data.js'

setupChrome('skills')

const app = Vue.createApp({
  data() {
    return {
      activeGroup: 'all',
      author: AUTHOR,
      groups: SKILLHUB_GROUPS,
      skills: SKILLHUB_SKILLS,
      bootstrapPrompt: SKILLHUB_BOOTSTRAP_PROMPT,
      copied: ''
    }
  },
  computed: {
    visibleSkills() {
      if (this.activeGroup === 'all') return this.skills
      return this.skills.filter((skill) => skill.group === this.activeGroup)
    }
  },
  methods: {
    promptOf(skill) {
      return installPrompt(skill.slug)
    },
    urlOf(skill) {
      return skillUrl(skill.slug)
    },
    groupOf(key) {
      return this.groups.find((group) => group.key === key) || this.groups[0]
    },
    countOf(key) {
      return this.skills.filter((skill) => skill.group === key).length
    },
    async copy(key, text) {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        area.remove()
      }
      this.copied = key
      window.setTimeout(() => {
        if (this.copied === key) this.copied = ''
      }, 1600)
    }
  },
  template: `
  <div class="skills-page">
    <header class="page-head">
      <span class="eyebrow"><span class="eyebrow-author-name">{{ author.name }}</span> 精选 · SkillHub {{ skills.length }} 个</span>
      <h1>Skills 集</h1>
      <p class="page-desc">把 SkillHub 的安装提示词搬过来，复制后直接发给 AI 助手。先装商店，再按需装技能。</p>
    </header>

    <section class="skill-bootstrap" data-testid="skills-bootstrap">
      <div class="bootstrap-copy">
        <span class="card-label">第一步</span>
        <h2>安装 SkillHub 商店</h2>
        <p>下面的技能都依赖商店。装好后，再复制具体技能的提示词。</p>
      </div>
      <div class="prompt-box">
        <code>{{ bootstrapPrompt }}</code>
        <button class="copy-btn" type="button" @click="copy('bootstrap', bootstrapPrompt)">
          {{ copied === 'bootstrap' ? '已复制' : '复制提示词' }}
        </button>
      </div>
    </section>

    <div class="skill-filters">
      <button
        type="button"
        class="filter-chip"
        :class="{ active: activeGroup === 'all' }"
        @click="activeGroup = 'all'"
      >全部 <span class="filter-count">{{ skills.length }}</span></button>
      <button
        v-for="group in groups"
        :key="group.key"
        type="button"
        class="filter-chip"
        :class="{ active: activeGroup === group.key }"
        @click="activeGroup = group.key"
      >
        <span class="filter-dot" :style="{ background: group.color }"></span>
        {{ group.name }}
        <span class="filter-count">{{ countOf(group.key) }}</span>
      </button>
    </div>

    <div class="skill-grid" data-testid="skills-ready">
      <article v-for="skill in visibleSkills" :key="skill.slug" class="skill-card">
        <div class="skill-head">
          <span class="skill-icon" :style="{ '--skill': groupOf(skill.group).color }">{{ skill.badge }}</span>
          <div class="skill-title">
            <h2>{{ skill.name }}</h2>
            <span class="skill-slug"><b v-if="skill.author">{{ skill.author }} · </b>@{{ skill.slug }}</span>
          </div>
          <span class="skill-group">{{ groupOf(skill.group).name }}</span>
        </div>
        <p class="skill-summary">{{ skill.summary }}</p>
        <div class="skill-tags">
          <span v-for="tag in skill.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
        <div class="skill-prompt">
          <code>{{ promptOf(skill) }}</code>
          <button class="copy-btn" type="button" @click="copy(skill.slug, promptOf(skill))">
            {{ copied === skill.slug ? '已复制' : '复制' }}
          </button>
        </div>
        <a class="skill-link" :href="urlOf(skill)" target="_blank" rel="noopener noreferrer">SkillHub 详情 →</a>
      </article>
    </div>

    <p class="skill-note">提示词来自 SkillHub 公开页面，安装结果以 SkillHub 与 AI 助手的实际执行为准。核对日期：2026-12-01。本页由 <a :href="author.url" target="_blank" rel="noopener noreferrer">{{ author.name }}</a> 整理维护。</p>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
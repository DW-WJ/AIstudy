import { setupChrome } from '../chrome.js'
import { MCP_GROUPS, MCP_SERVERS, mcpConfig } from '../mcp-data.js'

setupChrome('mcp')

const app = Vue.createApp({
  data() {
    return {
      activeGroup: 'all',
      groups: MCP_GROUPS,
      servers: MCP_SERVERS,
      copied: ''
    }
  },
  computed: {
    visibleServers() {
      if (this.activeGroup === 'all') return this.servers
      return this.servers.filter((server) => server.group === this.activeGroup)
    }
  },
  methods: {
    configOf(server) {
      return mcpConfig(server)
    },
    groupOf(key) {
      return this.groups.find((group) => group.key === key) || this.groups[0]
    },
    countOf(key) {
      return this.servers.filter((server) => server.group === key).length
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
  <div class="mcp-page">
    <header class="page-head">
      <span class="eyebrow">MCP · {{ servers.length }} 个</span>
      <h1>MCP 集</h1>
      <p class="page-desc">常用、可自由使用的 MCP Server。复制 JSON 到客户端配置，按需替换路径与 Key。</p>
    </header>

    <section class="mcp-steps">
      <div class="mcp-step">
        <span class="step-no">1</span>
        <div><b>准备运行时</b><p>配置里用 npx 的需要 Node.js，用 uvx 的需要 Python 与 uv。</p></div>
      </div>
      <div class="mcp-step">
        <span class="step-no">2</span>
        <div><b>复制配置</b><p>把 JSON 放进客户端的 mcpServers 配置，替换路径和 Key。</p></div>
      </div>
      <div class="mcp-step">
        <span class="step-no">3</span>
        <div><b>重载客户端</b><p>重启或刷新客户端；远程服务按提示完成 OAuth 或填 Key。</p></div>
      </div>
    </section>

    <div class="skill-filters">
      <button
        type="button"
        class="filter-chip"
        :class="{ active: activeGroup === 'all' }"
        @click="activeGroup = 'all'"
      >全部 <span class="filter-count">{{ servers.length }}</span></button>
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

    <div class="skill-grid" data-testid="mcp-ready">
      <article v-for="server in visibleServers" :key="server.key" class="skill-card">
        <div class="skill-head">
          <span class="skill-icon" :style="{ '--skill': groupOf(server.group).color }">{{ server.badge }}</span>
          <div class="skill-title">
            <h2>{{ server.name }}</h2>
            <span class="skill-slug">{{ groupOf(server.group).name }} · {{ server.mode }}</span>
          </div>
          <span class="skill-group">{{ server.free }}</span>
        </div>
        <p class="skill-summary">{{ server.summary }}</p>
        <div class="mcp-config">
          <pre><code>{{ configOf(server) }}</code></pre>
          <button class="copy-btn" type="button" @click="copy(server.key, configOf(server))">
            {{ copied === server.key ? '已复制' : '复制配置' }}
          </button>
        </div>
        <a class="skill-link" :href="server.link" target="_blank" rel="noopener noreferrer">项目主页 →</a>
      </article>
    </div>

    <p class="skill-note">免费额度、鉴权方式与包名以官方仓库为准；本地服务默认只在你自己的机器上运行。核对日期：2026-12-01。</p>
  </div>
  `
})

window.__vueApp = app
app.mount('#app')
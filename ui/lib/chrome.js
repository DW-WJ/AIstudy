import { AUTHOR, CATEGORIES } from './config.js'
import { space } from './space.js'

const banner = document.createElement('div')
banner.className = 'degraded-banner'
banner.hidden = true
document.body.prepend(banner)

space.on('degraded', (info) => {
  banner.textContent = `离线模式 · ${(info && info.reason) || '数据暂不可用'}`
  banner.hidden = false
})

space.on('ready', () => {
  banner.hidden = true
})

const PAGE_LINKS = [
  { key: 'home', href: './index.html', label: '总览' },
  { key: 'news', href: './news.html', label: 'AI 动态' },
  { key: 'practice', href: './practice-lab.html', label: '练习场' },
  { key: 'progress', href: './progress.html', label: '学习计划' },
  { key: 'glossary', href: './glossary.html', label: '术语速查' },
  { key: 'skills', href: './skills.html', label: 'Skills 集' },
  { key: 'mcp', href: './mcp.html', label: 'MCP 集' },
  { key: 'stats', href: './stats.html', label: '打卡统计' }
]

export function setupChrome(active, slug = '') {
  const nav = document.querySelector('[data-nav]')
  if (!nav) return

  const links = PAGE_LINKS.map(
    (item) =>
      `<a class="nav-link${item.key === active ? ' active' : ''}" href="${item.href}">${item.label}</a>`
  ).join('')

  const catLink = (item) =>
    `<a class="nav-cat${active === 'category' && item.slug === slug ? ' active' : ''}" href="./category.html?slug=${item.slug}"><span class="cat-dot" style="background:${item.color}"></span><span class="nav-cat-name">${item.name}</span></a>`

  const categories = CATEGORIES.filter((item) => item.line !== 'slow').map(catLink).join('')
  const slowCategories = CATEGORIES.filter((item) => item.line === 'slow').map(catLink).join('')

  nav.innerHTML = `
    <a class="brand" href="./index.html">
      <span class="brand-mark">AGI</span>
      <span class="brand-text"><strong>AGI 前哨</strong><small>20 周 AI 工程训练</small></span>
    </a>
    <div class="nav-links">${links}</div>
    <div class="nav-section">
      <div class="nav-label">学习分类</div>
      ${categories}
      ${slowCategories ? `<div class="nav-label nav-label-sub">慢线</div>${slowCategories}` : ''}
    </div>
    <div class="nav-foot">
      <a href="./progress.html">20 周学习计划 →</a>
      <a class="nav-author" href="${AUTHOR.url}" target="_blank" rel="noopener noreferrer">
        <span class="nav-author-mark">d</span>
        <span>由 <b>${AUTHOR.name}</b> 维护</span>
      </a>
    </div>
  `

  const toggle = document.querySelector('[data-menu-toggle]')
  let backdrop = document.querySelector('.nav-backdrop')
  if (!backdrop) {
    backdrop = document.createElement('button')
    backdrop.className = 'nav-backdrop'
    backdrop.type = 'button'
    backdrop.setAttribute('aria-label', '关闭菜单')
    document.body.appendChild(backdrop)
  }
  const close = () => {
    nav.classList.remove('open')
    backdrop.classList.remove('show')
  }
  backdrop.onclick = close

  if (toggle) {
    toggle.onclick = () => {
      const open = nav.classList.toggle('open')
      backdrop.classList.toggle('show', open)
    }
  }
  nav.onclick = (event) => {
    if (event.target.closest('a')) close()
  }

  document.querySelectorAll('[data-search-form]').forEach((form) => {
    form.onsubmit = (event) => {
      event.preventDefault()
      const input = form.querySelector('input[name="q"]')
      const value = input ? input.value.trim() : ''
      window.location.href = value
        ? `./search.html?q=${encodeURIComponent(value)}`
        : './search.html'
    }
  })
}
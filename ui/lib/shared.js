const VIEWS = {
  index: () => import(`./pages/home.js?t=${Date.now()}`),
  news: () => import(`./pages/news.js?t=${Date.now()}`),
  practice: () => import(`./pages/practice.js?t=${Date.now()}`),
  'practice-lab': () => import(`./pages/practice.js?t=${Date.now()}`),
  category: () => import(`./pages/category.js?t=${Date.now()}`),
  note: () => import(`./pages/note.js?t=${Date.now()}`),
  search: () => import(`./pages/search.js?t=${Date.now()}`),
  progress: () => import(`./pages/progress.js?t=${Date.now()}`),
  glossary: () => import(`./pages/glossary.js?t=${Date.now()}`),
  skills: () => import(`./pages/skills.js?t=${Date.now()}`),
  mcp: () => import(`./pages/mcp.js?t=${Date.now()}`),
  stats: () => import(`./pages/stats.js?t=${Date.now()}`)
}

function pageFromPath(pathname) {
  const file = pathname.split('/').pop() || 'index.html'
  if (!file || file === '/') return 'index'
  return file.replace(/\.html$/, '') || 'index'
}

async function load(page) {
  const name = VIEWS[page] ? page : 'index'
  await VIEWS[name]()
}

async function navigate(target, push) {
  if (window.__vueApp) {
    window.__vueApp.unmount()
    window.__vueApp = null
  }
  const root = document.querySelector('#app')
  if (root) root.innerHTML = '<div class="loading">加载中…</div>'
  if (push) window.history.pushState({}, '', `${target.pathname}${target.search}`)
  await load(pageFromPath(target.pathname))
  window.scrollTo(0, 0)
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return
  }
  const link = event.target.closest('a[href]')
  if (!link) return
  const href = link.getAttribute('href')
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return
  if (!/\.html(\?|$)/.test(href)) return
  event.preventDefault()
  void navigate(new URL(link.href), true)
})

window.addEventListener('popstate', () => {
  void navigate(new URL(window.location.href), false)
})

void load(pageFromPath(window.location.pathname))
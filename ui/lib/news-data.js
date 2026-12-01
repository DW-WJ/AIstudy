export const NEWS_UPDATED_AT = '2026-12-01'

export const AI_NEWS = [
  {
    title: '英国首相宣布设立人工智能内阁委员会',
    source: '凤凰网 / 新华社',
    date: '2026-12-01',
    summary: '英国首相伯纳姆宣布设立专门负责人工智能事务的内阁委员会，由他担任主席，统筹 AI 发展机遇与风险。',
    url: 'https://news.ifeng.com/c/8yUwDLe65EL'
  },
  {
    title: '《中小学生人工智能素养框架（2026年版）》印发',
    source: '光明网',
    date: '2026-12-01',
    summary: '框架要求把人工智能素养纳入教育质量评估体系和学生综合素质评价，按学段设计培育路径。',
    url: 'https://edu.gmw.cn/2026-12/01/content_39132510.htm'
  },
  {
    title: '海南自贸港人工智能产业生态联合创新中心揭牌',
    source: '中国新闻网',
    date: '2026-12-01',
    summary: '创新中心占地 4000 平方米，已建成成果展示中心和人工智能培训中心，面向产业生态开放。',
    url: 'https://www.chinanews.com/cj/2026/12-01/10740502.shtml'
  },
  {
    title: '粤港澳大湾区国际人工智能与机器人高峰会 2026 在香港举行',
    source: '人民网',
    date: '2026-12-01',
    summary: '香港特区政府表示已把人工智能列为重点发展方向，峰会聚焦 AI 与机器人产业协同。',
    url: 'https://hm.people.com.cn/n1/2026/1201/c42272-40843705.html'
  },
  {
    title: '港股大模型概念股走强，中国大模型周调用量是海外模型 9 倍',
    source: '东方财富网',
    date: '2026-12-01',
    summary: '报道援引机构观点称，编程与办公智能体正在提升模型调用强度，长程任务交付成为商业化重点。',
    url: 'https://finance.eastmoney.com/a/202612013943910495.html'
  }
]

export const GITHUB_PROJECTS = [
  {
    repo: 'openclaw/openclaw',
    name: 'OpenClaw',
    stars: 395484,
    tag: '个人 Agent',
    summary: '跨平台的个人 AI 助手，强调真正执行任务，而不是只给建议。',
    url: 'https://github.com/openclaw/openclaw'
  },
  {
    repo: 'obra/superpowers',
    name: 'Superpowers',
    stars: 331035,
    tag: '技能框架',
    summary: 'Agent 技能框架与软件开发方法论，把可复用流程封装成技能。',
    url: 'https://github.com/obra/superpowers'
  },
  {
    repo: 'NousResearch/hermes-agent',
    name: 'Hermes Agent',
    stars: 267361,
    tag: 'Agent',
    summary: '可持续成长的 Agent 项目，关注记忆、工具使用与长期任务。',
    url: 'https://github.com/NousResearch/hermes-agent'
  },
  {
    repo: 'firecrawl/firecrawl',
    name: 'Firecrawl',
    stars: 213925,
    tag: '网页数据',
    summary: '把网页抓取、清洗成 Agent 可用知识的基础设施，适合做 RAG 数据源。',
    url: 'https://github.com/firecrawl/firecrawl'
  },
  {
    repo: 'n8n-io/n8n',
    name: 'n8n',
    stars: 212655,
    tag: '工作流',
    summary: '带原生 AI 能力的 workflow 自动化平台，可视化编排 400+ 集成。',
    url: 'https://github.com/n8n-io/n8n'
  },
  {
    repo: 'langgenius/dify',
    name: 'Dify',
    stars: 162197,
    tag: 'RAG / 工作流',
    summary: '把 Agentic workflow、RAG 管线、模型与工具放在一个工作台里。',
    url: 'https://github.com/langgenius/dify'
  },
  {
    repo: 'open-webui/open-webui',
    name: 'Open WebUI',
    stars: 159924,
    tag: '自托管界面',
    summary: '可自托管的 AI 对话界面，支持 Ollama、OpenAI API 等多种后端。',
    url: 'https://github.com/open-webui/open-webui'
  },
  {
    repo: 'github/spec-kit',
    name: 'Spec Kit',
    stars: 153186,
    tag: '规格驱动',
    summary: 'GitHub 的规格驱动开发工具包，把需求、计划和任务拆成可执行步骤。',
    url: 'https://github.com/github/spec-kit'
  },
  {
    repo: 'langchain-ai/langchain',
    name: 'LangChain',
    stars: 150215,
    tag: 'Agent 框架',
    summary: '老牌 Agent 工程平台，覆盖模型接入、工具、检索与编排。',
    url: 'https://github.com/langchain-ai/langchain'
  },
  {
    repo: 'Comfy-Org/ComfyUI',
    name: 'ComfyUI',
    stars: 149404,
    tag: '图像生成',
    summary: '节点式扩散模型 GUI、API 与后端，本地图像生成的常用工作台。',
    url: 'https://github.com/Comfy-Org/ComfyUI'
  }
]

export const MODEL_BENCHMARK = {
  name: 'SuperCLUE 通用榜',
  period: '2026 年 11 月',
  url: 'https://www.superclueai.com/',
  note: '榜单按总分排序；海外模型不参与国内模型排名，单列为参照。',
  domestic: [
    { rank: 1, model: 'Qwen4-Max', org: '阿里巴巴', type: '闭源', total: 61.61, coding: 57.69, math: 73.68, hallucination: 73.61, instruction: 31.03, longContext: 77.8 },
    { rank: 2, model: 'Kimi-K3.1-Pro', org: '月之暗面', type: '开源', total: 61.46, coding: 57.69, math: 63.16, hallucination: 67.78, instruction: 44.83, longContext: 87.25 },
    { rank: 3, model: 'Hy4', org: '腾讯', type: '即将开源', total: 61.01, coding: 57.69, math: 68.42, hallucination: 52.22, instruction: 50, longContext: 88.86 },
    { rank: 4, model: 'DeepSeek-V4.1-Flash-1017', org: '深度求索', type: '开源', total: 58.95, coding: 65.38, math: 71.05, hallucination: 43.89, instruction: 43.1, longContext: 66.25 },
    { rank: 5, model: 'GLM-5.3', org: '智谱AI', type: '开源', total: 50.66, coding: 53.85, math: 65.79, hallucination: 43.61, instruction: 17.24, longContext: 77.6 },
    { rank: 6, model: 'GLM-5.3-Flash', org: '智谱AI', type: '开源', total: 47.18, coding: 50, math: 57.89, hallucination: 48.89, instruction: 20.69, longContext: 57.61 },
    { rank: 7, model: 'Qwen3.8-Max-0902', org: '阿里巴巴', type: '闭源', total: 43.22, coding: 42.31, math: 68.42, hallucination: 33.05, instruction: 20.69, longContext: 44.38 },
    { rank: 8, model: 'Doubao-Seed-2.1-Pro-260915', org: '字节跳动', type: '闭源', total: 42.06, coding: 38.46, math: 60.53, hallucination: 42.09, instruction: 25.86, longContext: 37.68 }
  ],
  overseas: [
    { model: 'Gemini-4-Argon', org: 'Google', total: 73.62 },
    { model: 'GPT-6.1-Sol', org: 'OpenAI', total: 71.76 },
    { model: 'Grok-4.7', org: 'xAI', total: 49.66 }
  ]
}
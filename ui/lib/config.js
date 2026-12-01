export const AUTHOR = {
  name: 'duanmk',
  handle: 'user_30eff25b',
  url: 'https://www.skillhub.cn/user/user_30eff25b'
}

export const CATEGORIES = [
  { slug: 'llm', name: 'LLM 基础', short: 'LLM', description: '模型、token、上下文窗口与推理机制，建立第一层直觉。', color: '#3b5bdb' },
  { slug: 'prompt', name: '提示词工程', short: 'Prompt', description: '角色、任务、约束、示例四要素，把需求说清楚。', color: '#0e7490' },
  { slug: 'rag', name: 'RAG', short: 'RAG', description: '切分、嵌入、检索、重排与评估，让回答有据可依。', color: '#0f766e' },
  { slug: 'agent', name: 'Agent 开发', short: 'Agent', description: '规划、工具调用、记忆与循环控制，做出会行动的模型。', color: '#6d28d9' },
  { slug: 'skills', name: 'Skills', short: 'Skill', description: '把能力、流程与知识封装成可复用的技能包。', color: '#a21caf' },
  { slug: 'frontend', name: '前端', short: 'FE', description: 'Vue 3、路由、状态与交互，把能力做成界面。', color: '#c2410c' },
  { slug: 'backend', name: '后端', short: 'BE', description: 'Node、Express、数据建模与接口设计。', color: '#a16207' },
  { slug: 'ops', name: '运维', short: 'Ops', description: '日志、监控、备份与部署，让系统稳定运行。', color: '#475569' },
  { slug: 'testing', name: '测试', short: 'QA', description: '单元、集成、端到端与 LLM 应用评测，让改动可验证、上线可回滚。', color: '#c41d7f' },
  { slug: 'fullstack', name: '全栈', short: 'FS', description: '前后端打通，从需求到交付完成一个完整项目。', color: '#be123c' },
  { slug: 'cs', name: 'CS 基础', short: 'CS', description: '算法、数据结构与语言基础，每天 30 分钟慢线推进。', color: '#0f766e', line: 'slow' }
]

export const MAIN_CATEGORIES = CATEGORIES.filter((item) => item.line !== 'slow')

export const SLOW_CATEGORY = CATEGORIES.find((item) => item.line === 'slow')

export const STAGES = [
  { key: 'A', name: '地基', startWeek: 1, endWeek: 4, description: 'LLM 基础与提示词工程，跑通最小闭环。' },
  { key: 'B', name: '深化', startWeek: 5, endWeek: 12, description: 'RAG、Agent 开发与 Skills，做出能用的系统。' },
  { key: 'C', name: '工程', startWeek: 13, endWeek: 16, description: '后端接口、Python 服务层、Next 前端与测试部署，上线。' },
  { key: 'D', name: '合并', startWeek: 17, endWeek: 20, description: '全栈 capstone，从需求到可演示作品。' }
]

const WEEK_SEEDS = [
  { week: 1, title: '模型与协议', tasks: ['读《LLM 基础》协议与成本两节', '用 hello-llm 跑通一次流式调用', '记录首末块与 token 耗时数据'] },
  { week: 2, title: '参数与边界', tasks: ['对比 temperature 与 top_p 的输出差异', '整理「什么靠提示词、什么换方案」', '写一篇模型调用复盘'] },
  { week: 3, title: '提示词基本功', tasks: ['读提示词课 1-2：指令分层与结构化输出', '用四要素改写一条真实需求', '沉淀一个可复用提示词模板'] },
  { week: 4, title: '提示词毕业', tasks: ['做 few-shot 与上下文工程实验', '用 20 条用例做 v1→v2 评测', '写提示词阶段总结'] },
  { week: 5, title: 'RAG 与 embedding', tasks: ['读 RAG 课 1：embedding 与相似度', '把 10 段笔记向量化并算最近邻', '画一张检索流程图'] },
  { week: 6, title: '向量库与分块', tasks: ['读 RAG 课 2-3：Chroma 与分块', '同一文档切 200/500/1000 三档对比', '记录分块实验结论'] },
  { week: 7, title: '检索质量与毕业', tasks: ['读 RAG 课 4-5：混合检索与溯源', '建 10 条 golden set 量召回', '完成 rag-mini 问答 demo'] },
  { week: 8, title: 'Agent 工具调用', tasks: ['读 Agent 课 1：function calling 协议', '手写「查天气」最小工具调用', '画出模型-程序-结果回填时序'] },
  { week: 9, title: '编排与 ReAct', tasks: ['读 Agent 课 2-3：workflow 与 agent', '手写 80 行 ReAct 循环', '记录一次失败自恢复'] },
  { week: 10, title: '协同与安全', tasks: ['读 Agent 课 4-5：人机协同与多 Agent', '加危险操作确认与注入防御', '写 Agent 安全边界清单'] },
  { week: 11, title: 'Skills 封装', tasks: ['读 Skills 课 1-2：技能结构与 MCP 边界', '把一个能力封装成 Skill', '写 Skill 使用说明'] },
  { week: 12, title: 'Skills 毕业与复盘', tasks: ['跑通 Skill 触发与复用', '整理 B 阶段能力矩阵', '写 B 阶段总结与毕设候选'] },
  { week: 13, title: '后端接口与鉴权', tasks: ['读后端课 1-4：API 设计与鉴权', '实现统一响应、错误处理与 JWT 校验', '输出接口清单与鉴权说明'] },
  { week: 14, title: '数据与 Python 服务层', tasks: ['读后端课 5-6：SQL、索引、缓存', '建表并跑通 CRUD 与慢查询', '用 FastAPI 把 RAG 或 Agent 包成一个服务'] },
  { week: 15, title: 'React 与 Next.js', tasks: ['读前端第二栈笔记：React/Next 最小集', '用 App Router 搭一个流式对话页', '移植中断重试与引用展示'] },
  { week: 16, title: '测试、部署与可观测', tasks: ['读测试课 1-3：金字塔、LLM 应用测试与 E2E', '给 API 与关键页面补 smoke / E2E 测试', '配环境变量、日志与 CI 门禁，部署并跑通完整链路'] },
  { week: 17, title: 'Capstone 立项', tasks: ['拆解一个全栈项目需求', '定数据模型与接口清单', '产出项目一页纸'] },
  { week: 18, title: 'Capstone 后端', tasks: ['完成核心 API 与参数校验', '接上数据库与鉴权', '写接口自测记录'] },
  { week: 19, title: 'Capstone 前端', tasks: ['完成 3 个核心页面', '打通前后端联调', '录一次完整演示'] },
  { week: 20, title: '毕业复盘', tasks: ['部署并跑通完整链路', '整理 20 周能力矩阵', '写毕业总结与下一步'] }
]

const KINDS = ['study', 'build', 'output']

export const WEEKS = WEEK_SEEDS.map((seed) => ({
  week: seed.week,
  title: seed.title,
  tasks: seed.tasks.map((title, index) => ({
    id: `w${String(seed.week).padStart(2, '0')}-t${index + 1}`,
    week: seed.week,
    title,
    kind: KINDS[index],
    done: false
  }))
}))

export const STATUS_OPTIONS = ['not_started', 'in_progress', 'graduated']

export const STATUS_LABELS = {
  not_started: '未开始',
  in_progress: '进行中',
  graduated: '已毕业'
}

export const STATUS_TONES = {
  not_started: 'muted',
  in_progress: 'progress',
  graduated: 'done'
}

export const KIND_LABELS = {
  study: '学习',
  build: '动手',
  output: '产出'
}

export { GLOSSARY, GLOSSARY_GROUPS } from './glossary-data.js'

export const NOTE_ORDER = {
  llm: [
    'llm/ai-map.md',
    'llm/ai-tools-map.md',
    'llm/how-models-learn.md',
    'llm/next-token.md',
    'llm/context-attention.md',
    'llm/hallucination.md',
    'llm/eval-basics.md',
    'llm/agi.md',
    'llm/notes.md'
  ],
  cs: [
    'cs/指针与引用基础.md',
    'cs/week01-数组链表.md',
    'cs/哈希表套路.md',
    'cs/map-方法速查.md'
  ],
  testing: [
    'testing/01-测试金字塔.md',
    'testing/02-ai辅助测试.md',
    'testing/03-llm应用测试.md',
    'testing/04-playwright端到端.md',
    'testing/05-测试数据与质量门禁.md'
  ]
}

export const STACK_TRACKS = [
  {
    key: 'main',
    name: '主栈',
    note: '先把这条走通，再谈第二栈',
    items: ['TypeScript', 'Vue 3', 'Node + Express', 'SQLite']
  },
  {
    key: 'second',
    name: '第二栈',
    note: 'C 阶段集中补，直接服务 capstone',
    items: ['React + Next.js', 'Python + FastAPI']
  },
  {
    key: 'cross',
    name: '贯穿',
    note: '每个阶段都练，不单独占周',
    items: ['Git / PR', '测试', '安全与密钥', '部署与可观测']
  }
]

export function categoryBySlug(slug) {
  return CATEGORIES.find((item) => item.slug === slug)
}

export function stageOfWeek(week) {
  return STAGES.find((stage) => week >= stage.startWeek && week <= stage.endWeek) ?? STAGES[0]
}

export function allTasks() {
  return WEEKS.flatMap((week) => week.tasks)
}
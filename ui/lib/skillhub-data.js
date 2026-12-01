export const SKILLHUB_INSTALL_URL = 'https://skillhub.cn/install/skillhub.md'

export const SKILLHUB_BOOTSTRAP_PROMPT = `根据 ${SKILLHUB_INSTALL_URL} 安装 SkillHub 商店。`

export const SKILLHUB_GROUPS = [
  { key: 'study', name: '学习规划', color: '#1677ff' },
  { key: 'notes', name: '理解与笔记', color: '#13c2c2' },
  { key: 'context', name: '上下文与记忆', color: '#08979c' },
  { key: 'token', name: '省 Token', color: '#fa8c16' },
  { key: 'coding', name: '编程', color: '#722ed1' },
  { key: 'frontend', name: '前端', color: '#0958d9' },
  { key: 'backend', name: '后端', color: '#531dab' },
  { key: 'ops', name: '运维', color: '#d46b08' },
  { key: 'tools', name: '效率工具', color: '#d4380d' }
]

export const SKILLHUB_SKILLS = [
  {
    slug: 'user_375678f5/study-planner-pro',
    name: '学习规划师',
    group: 'study',
    badge: '规',
    summary: '按目标、时间和基础生成学习计划，支持备考路径、日历同步、打卡追踪和阶段测验。',
    tags: ['学习计划', '备考', '打卡']
  },
  {
    slug: 'user_fcba917f/learning-buddy',
    name: '学习搭子',
    group: 'study',
    badge: '伴',
    summary: '围绕一个学习目标陪跑：拆计划、随时答疑、按遗忘曲线安排复习，并输出周总结。',
    tags: ['答疑', '复习', '周总结']
  },
  {
    slug: 'user_863b76c8/learning-feynman',
    name: '费曼·学习表达',
    group: 'study',
    badge: '费',
    summary: '用费曼学习法把复杂概念讲简单，内置心智模型和决策启发式，适合检验自己是否真的懂了。',
    tags: ['费曼法', '理解', '表达']
  },
  {
    slug: 'user_a10ab3ad/excerpo',
    name: '学习笔记',
    group: 'notes',
    badge: '记',
    summary: '把学习资料、网页或长文本转成结构化笔记，保留关键信息并标注置信度。',
    tags: ['结构化', '笔记', '整理']
  },
  {
    slug: 'kunlungrowth/study-note-extract',
    name: '学习笔记提炼',
    group: 'notes',
    badge: '提',
    summary: '上传讲义、教材或笔记照片，提炼知识结构、重点、易混点和记忆口诀，可导出知识卡片。',
    tags: ['提炼', '考点', '卡片']
  },
  {
    slug: 'user_738c00b9/study-podcast-host',
    name: '学习播客·论文考点讲解',
    group: 'notes',
    badge: '播',
    summary: '把论文、书或考点写成双人播客稿，附章节标记和复习要点，适合通勤时听。',
    tags: ['播客', '论文', '复习']
  },
  {
    slug: 'indiv-aakook/memory-manager-v2',
    name: '记忆管家',
    group: 'context',
    badge: '忆',
    summary: '把记忆目录管得更小更准：压缩记忆、按描述筛选注入、去重、快照回滚，并提供 token 节省看板。',
    tags: ['记忆', '压缩', 'Token']
  },
  {
    slug: 'zcwl/elite-longterm-memory',
    name: '长期记忆系统',
    group: 'context',
    badge: '久',
    summary: '六层记忆架构：会话热内存、向量库、Git 笔记、策展归档、云端备份与自动事实提取。',
    tags: ['长期记忆', '向量', '备份']
  },
  {
    slug: 'user_5accef42/tokenoptimizer',
    name: 'Token Optimizer',
    group: 'token',
    badge: 'T',
    summary: '自动压缩对话里的冗余内容，在不明显影响质量的前提下减少 token 用量，触发后持续生效。',
    tags: ['Token', '压缩', '上下文']
  },
  {
    slug: 'user_ae5129cb/shengtoken-zhushou',
    name: '省Token助手',
    group: 'token',
    badge: '省',
    summary: '提供任务模板、提问优化、上下文管理和批量创作指导，面向 WorkBuddy / QClaw 的省 token 工具。',
    tags: ['Token', '提示词', '模板']
  },
  {
    slug: 'ake/dev-god',
    name: '编程大神.Skill',
    group: 'coding',
    badge: '码',
    summary: '面向真实项目的全栈编程 Agent：接手陌生代码库、拆需求、修 Bug、重构、联调并验证交付。',
    tags: ['全栈', '调试', '重构']
  },
  {
    slug: 'user_27ccabd4/frontend-spec',
    name: '前端开发规范',
    group: 'frontend',
    badge: '范',
    summary: '企业级前端规范：命名、目录、CSS/JS/TS、Vue/React、Git、构建、性能与安全，适合在团队里统一代码风格和评审标准。',
    tags: ['前端', '规范', 'Vue/React']
  },
  {
    slug: 'user_30eff25b/frontend-pipeline',
    name: '前端开发流水线',
    author: 'duanmk',
    group: 'frontend',
    badge: '前',
    summary: '框架无关的前端开发流程：先侦察现有代码，按 quick/standard/full 选择深度，再走 7 阶段实现、审查与交付，并把项目记忆留在 .frontend-pipeline/memory/。',
    tags: ['前端', '工作流', '项目记忆']
  },
  {
    slug: 'kunlungrowth/backend-development',
    name: '后端开发',
    group: 'backend',
    badge: '后',
    summary: '用现代技术栈设计 API、鉴权、数据库与可扩展的后端系统，覆盖方案设计、调试排错和架构权衡。',
    tags: ['后端', 'API', '架构']
  },
  {
    slug: 'user_a4c2f3d2/design-db',
    name: '数据库设计规范',
    group: 'backend',
    badge: '库',
    summary: '关系型数据库建模规范：命名、数据类型、索引、约束、关系映射、软删除和迁移管理，适合建表前评审。',
    tags: ['数据库', '索引', '迁移']
  },
  {
    slug: 'user_fccf428b/devops-automation',
    name: '运维流程自动化',
    group: 'ops',
    badge: '运',
    summary: '自动化 DevOps 工作流，涵盖 CI/CD 流水线、监控告警、事故管理和基础设施运维，把重复操作固化成可复用流程。',
    tags: ['运维', 'CI/CD', '监控']
  },
  {
    slug: 'zcwl/docker-essentials-1-0-0',
    name: 'Docker 容器管理',
    group: 'ops',
    badge: '容',
    summary: 'Docker 容器与镜像管理必备命令：构建、运行、排查、清理和编排入口，适合日常运维与本地环境排障。',
    tags: ['Docker', '容器', '运维']
  },
  {
    slug: 'zcwl/multi-search-engine',
    name: '多引擎搜索',
    group: 'tools',
    badge: '搜',
    summary: '聚合多个搜索引擎做跨引擎检索、自动去重和多源交叉验证，适合查资料和做调研。',
    tags: ['搜索', '调研', '验证']
  },
  {
    slug: 'indiv-mind/training-workshop',
    name: '培训工坊',
    group: 'tools',
    badge: '培',
    summary: '生成培训课件、文档、脑图、课程大纲和考核题，支持导出 Word、Excel、PPT、PDF。',
    tags: ['培训', 'PPT', '课程']
  },
  {
    slug: 'user_30eff25b/juejin-daily',
    name: '掘金每日签到抽奖',
    author: 'duanmk',
    group: 'tools',
    badge: '签',
    summary: '复用已登录的掘金页面上下文，自动完成每日签到和免费抽奖，适合配置成每日自动任务。',
    tags: ['签到', '自动化', '掘金']
  }
]

export function installPrompt(slug) {
  return `请根据 ${SKILLHUB_INSTALL_URL}，安装 @${slug}。`
}

export function skillUrl(slug) {
  return `https://www.skillhub.cn/skills/${slug}`
}
export const MCP_GROUPS = [
  { key: 'local', name: '本地基础', color: '#1677ff' },
  { key: 'web', name: '浏览器与抓取', color: '#13c2c2' },
  { key: 'docs', name: '文档与知识', color: '#52c41a' },
  { key: 'office', name: '办公协作', color: '#eb2f96' },
  { key: 'cloud', name: '代码与云端', color: '#722ed1' }
]

export const MCP_SERVERS = [
  {
    key: 'filesystem',
    name: 'Filesystem',
    group: 'local',
    badge: '文',
    mode: '本地',
    free: '完全免费',
    summary: '读写指定目录下的文件，适合整理资料、批量改名和本地检索。目录边界由启动参数限定。',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-filesystem', '/path/to/workspace']
    },
    link: 'https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem'
  },
  {
    key: 'git',
    name: 'Git',
    group: 'local',
    badge: 'G',
    mode: '本地',
    free: '完全免费',
    summary: '查看仓库状态、diff、提交历史和分支，适合让模型先读懂改动再动手。',
    config: {
      command: 'uvx',
      args: ['mcp-server-git', '--repository', '/path/to/repo']
    },
    link: 'https://github.com/modelcontextprotocol/servers/tree/main/src/git'
  },
  {
    key: 'memory',
    name: 'Memory',
    group: 'local',
    badge: '记',
    mode: '本地',
    free: '完全免费',
    summary: '用知识图谱保存实体与关系，给模型一份跨会话的长期记忆。',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-memory']
    },
    link: 'https://github.com/modelcontextprotocol/servers/tree/main/src/memory'
  },
  {
    key: 'sequential-thinking',
    name: 'Sequential Thinking',
    group: 'local',
    badge: '思',
    mode: '本地',
    free: '完全免费',
    summary: '把复杂问题拆成可修订的思考步骤，适合规划、排查和多步推理。',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-sequential-thinking']
    },
    link: 'https://github.com/modelcontextprotocol/servers/tree/main/src/sequentialthinking'
  },
  {
    key: 'time',
    name: 'Time',
    group: 'local',
    badge: '时',
    mode: '本地',
    free: '完全免费',
    summary: '提供当前时间和时区转换，避免模型凭记忆猜日期。',
    config: {
      command: 'uvx',
      args: ['mcp-server-time']
    },
    link: 'https://github.com/modelcontextprotocol/servers/tree/main/src/time'
  },
  {
    key: 'playwright',
    name: 'Playwright',
    group: 'web',
    badge: '览',
    mode: '本地',
    free: '完全免费',
    summary: '浏览器自动化：打开页面、点击、填表、截图、读取页面内容，适合端到端测试和网页操作。',
    config: {
      command: 'npx',
      args: ['@playwright/mcp@latest']
    },
    link: 'https://github.com/microsoft/playwright-mcp'
  },
  {
    key: 'chrome-devtools',
    name: 'Chrome DevTools',
    group: 'web',
    badge: '调',
    mode: '本地',
    free: '完全免费',
    summary: '通过 Chrome 调试协议查看网络请求、控制台、性能轨迹，适合排查前端问题。',
    config: {
      command: 'npx',
      args: ['-y', 'chrome-devtools-mcp@latest']
    },
    link: 'https://github.com/ChromeDevTools/chrome-devtools-mcp'
  },
  {
    key: 'fetch',
    name: 'Fetch',
    group: 'web',
    badge: '取',
    mode: '本地',
    free: '完全免费',
    summary: '抓取网页并转成 Markdown，适合把文章、文档和页面内容交给模型阅读。',
    config: {
      command: 'uvx',
      args: ['mcp-server-fetch']
    },
    link: 'https://github.com/modelcontextprotocol/servers/tree/main/src/fetch'
  },
  {
    key: 'duckduckgo',
    name: 'DuckDuckGo Search',
    group: 'web',
    badge: '搜',
    mode: '本地',
    free: '完全免费',
    summary: '不需要 API Key 的网页搜索，适合快速查资料和做初步调研。',
    config: {
      command: 'uvx',
      args: ['duckduckgo-mcp-server']
    },
    link: 'https://github.com/nickclyde/duckduckgo-mcp-server'
  },
  {
    key: 'markitdown',
    name: 'MarkItDown',
    group: 'docs',
    badge: '转',
    mode: '本地',
    free: '完全免费',
    summary: '把 PDF、Word、PPT、Excel、图片等转成 Markdown，方便后续检索和喂给模型。先执行 pip install markitdown-mcp。',
    config: {
      command: 'markitdown-mcp'
    },
    link: 'https://github.com/microsoft/markitdown/tree/main/packages/markitdown-mcp'
  },
  {
    key: 'context7',
    name: 'Context7',
    group: 'docs',
    badge: '档',
    mode: '远程',
    free: '免费额度',
    summary: '按库名和版本查最新文档，减少模型用过时 API。免费 Key 可提高速率上限。',
    config: {
      type: 'http',
      url: 'https://mcp.context7.com/mcp',
      headers: {
        Authorization: 'Bearer YOUR_CONTEXT7_KEY'
      }
    },
    link: 'https://github.com/upstash/context7'
  },
  {
    key: 'gitmcp',
    name: 'GitMCP',
    group: 'docs',
    badge: '仓',
    mode: '远程',
    free: '公开仓库免费',
    summary: '把公开 GitHub 仓库变成 MCP 文档源，模型可以直接读 README、llms.txt 和代码结构。',
    config: {
      type: 'http',
      url: 'https://gitmcp.io/OWNER/REPO'
    },
    link: 'https://gitmcp.io/'
  },
  {
    key: 'deepwiki',
    name: 'DeepWiki',
    group: 'docs',
    badge: '维',
    mode: '远程',
    free: '公开仓库免费',
    summary: '给公开仓库生成架构说明和问答索引，适合快速理解陌生项目。',
    config: {
      type: 'http',
      url: 'https://mcp.deepwiki.com/mcp'
    },
    link: 'https://deepwiki.com/'
  },
  {
    key: 'email',
    name: '邮箱 IMAP / SMTP',
    group: 'office',
    badge: '邮',
    mode: '本地',
    free: '完全免费',
    summary: '通过 IMAP/SMTP 连接 QQ、163、Gmail、Outlook 等邮箱，支持搜索、读取、发送、回复、附件和收件箱整理。需要在邮箱里开启 IMAP 并生成授权码，把账号写进独立的环境变量文件。',
    config: {
      command: 'npx',
      args: ['-y', 'email-smtp-imap-mcp'],
      env: {
        EMAIL_ENV_FILE: '/path/to/email.env'
      }
    },
    link: 'https://github.com/samihalawa/email-smtp-imap-mcp'
  },
  {
    key: 'ima',
    name: '腾讯 ima',
    group: 'office',
    badge: 'IMA',
    mode: '本地',
    free: '需 ima 账号',
    summary: '连接 ima 笔记与知识库，支持检索、写入笔记、上传资料和整理知识。需要先在 ima 开放平台申请 OpenAPI Client ID 与 API Key。',
    config: {
      command: 'npx',
      args: ['-y', 'ima-mcp'],
      env: {
        IMA_OPENAPI_CLIENTID: 'YOUR_CLIENT_ID',
        IMA_OPENAPI_APIKEY: 'YOUR_API_KEY'
      }
    },
    link: 'https://www.npmjs.com/package/ima-mcp'
  },
  {
    key: 'tencent-docs',
    name: '腾讯文档',
    group: 'office',
    badge: 'TD',
    mode: '远程',
    free: '需腾讯文档账号',
    summary: '读取、搜索、创建和修改腾讯文档、表格与智能表，适合把团队文档和知识库接进 Agent。Token 从腾讯文档开放平台获取，使用 Bearer 鉴权。',
    config: {
      type: 'http',
      url: 'https://docs.qq.com/openapi/mcp',
      headers: {
        Authorization: 'Bearer YOUR_TENCENT_DOCS_TOKEN'
      }
    },
    link: 'https://docs.qq.com/openapi/mcp'
  },
  {
    key: 'github',
    name: 'GitHub',
    group: 'cloud',
    badge: 'GH',
    mode: '远程',
    free: '需 GitHub 账号',
    summary: '读写仓库、Issue、PR 和代码搜索。远程服务用 PAT 或 OAuth，仓库本身免费。',
    config: {
      type: 'http',
      url: 'https://api.githubcopilot.com/mcp/',
      headers: {
        Authorization: 'Bearer YOUR_GITHUB_PAT'
      }
    },
    link: 'https://github.com/github/github-mcp-server'
  },
  {
    key: 'supabase',
    name: 'Supabase',
    group: 'cloud',
    badge: 'DB',
    mode: '远程',
    free: '免费额度',
    summary: '查询表结构、执行 SQL、管理项目和边缘函数。需要 Supabase 账号，免费项目有额度限制。',
    config: {
      type: 'http',
      url: 'https://mcp.supabase.com/mcp'
    },
    link: 'https://github.com/supabase-community/supabase-mcp'
  }
]

export function mcpConfig(server) {
  return JSON.stringify({ mcpServers: { [server.key]: server.config } }, null, 2)
}
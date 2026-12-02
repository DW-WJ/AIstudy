export const QUIZ_QUESTIONS = [
  {
    id: 'testing-pyramid-1',
    category: '测试',
    difficulty: '基础',
    question: '测试金字塔最底层、数量最多的是哪一类测试？',
    options: ['端到端测试', '单元测试', '集成测试', '人工验收'],
    answer: 1,
    explanation: '单元测试最快、最便宜、最稳定，应该占数量的大头；E2E 只覆盖少数关键路径。',
    note: 'testing/01-测试金字塔.md',
    noteTitle: '测试金字塔'
  },
  {
    id: 'testing-e2e-1',
    category: '测试',
    difficulty: '基础',
    question: '端到端测试最适合覆盖下面哪一类场景？',
    options: ['每个表单字段的校验', '所有筛选条件组合', '登录、提问、发布等关键用户路径', '纯静态页面的文案'],
    answer: 2,
    explanation: 'E2E 慢且脆，只应该覆盖「断了用户就用不了」的关键路径；字段校验交给单元测试。',
    note: 'testing/04-playwright端到端.md',
    noteTitle: 'Playwright 端到端'
  },
  {
    id: 'testing-mutation-1',
    category: '测试',
    difficulty: '进阶',
    question: '变异测试（Mutation Testing）主要用来发现什么问题？',
    options: ['代码风格不一致', '测试永远为真、没有真正断言', '数据库索引缺失', '接口响应太慢'],
    answer: 1,
    explanation: '故意把代码改坏，如果测试仍然全绿，说明这条测试没有真正验证行为，是「假测试」。',
    note: 'testing/02-ai辅助测试.md',
    noteTitle: '用 AI 写测试'
  },
  {
    id: 'testing-llm-1',
    category: '测试',
    difficulty: '进阶',
    question: 'LLM 应用里，下面哪部分最适合用普通单元测试而不是评测集？',
    options: ['回答是否忠实于资料', '工具调用 JSON 能否通过 schema 校验', '回答语气是否自然', '拒答是否合理'],
    answer: 1,
    explanation: 'JSON 解析、schema 校验、权限判断是确定性逻辑，应该写普通断言；语义质量才需要评测集。',
    note: 'testing/03-llm应用测试.md',
    noteTitle: 'LLM 应用怎么测'
  },
  {
    id: 'testing-agent-1',
    category: '测试',
    difficulty: '进阶',
    question: '测 Agent 时，为什么不能只看最终答案？',
    options: ['因为最终答案一定错', '因为过程可能调用了危险工具或参数错误，只是碰巧答对', '因为 Agent 没有日志', '因为最终答案太长'],
    answer: 1,
    explanation: 'Agent 测试要断言工具轨迹：调了什么、参数对不对、步数和成本是否可控。答案对不代表过程安全。',
    note: 'testing/03-llm应用测试.md',
    noteTitle: 'LLM 应用怎么测'
  },
  {
    id: 'testing-coverage-1',
    category: '测试',
    difficulty: '基础',
    question: '关于测试覆盖率，下面哪种说法更准确？',
    options: ['覆盖率越高，质量一定越好', '覆盖率是发现盲区的工具，不是质量证明', '行覆盖率比分支覆盖率更重要', '核心模块不需要单独设阈值'],
    answer: 1,
    explanation: '高覆盖率也可能全是无效断言；优先看核心模块和分支覆盖，覆盖率只用来发现没测到的代码。',
    note: 'testing/05-测试数据与质量门禁.md',
    noteTitle: '测试数据与质量门禁'
  },
  {
    id: 'llm-temperature-1',
    category: 'LLM 基础',
    difficulty: '基础',
    question: '要做结构化输出、代码生成这类任务，temperature 通常应该怎么设？',
    options: ['越高越好', '0~0.2，尽量稳定', '固定 1.0', '和 top_p 同时调到最大'],
    answer: 1,
    explanation: '结构化任务需要稳定、可复现的输出，温度应偏低；创意写作才需要更高温度。',
    note: 'llm/notes.md',
    noteTitle: 'LLM 工程速查'
  },
  {
    id: 'llm-context-1',
    category: 'LLM 基础',
    difficulty: '基础',
    question: '上下文窗口（context window）通常指什么？',
    options: ['模型训练数据的总量', '输入 token 与输出 token 的总预算', '模型参数量', '一次请求的费用'],
    answer: 1,
    explanation: '上下文窗口是输入加输出的总预算，超过就会报错；它不是训练数据量，也不是参数量。',
    note: 'llm/context-attention.md',
    noteTitle: '上下文窗口与注意力'
  },
  {
    id: 'llm-hallucination-1',
    category: 'LLM 基础',
    difficulty: '进阶',
    question: '要降低「资料里没有、模型却编」的风险，最有效的工程手段是？',
    options: ['把 temperature 调到 0', '检索增强并强制引用来源', '换一个更大的模型', '让回答更长'],
    answer: 1,
    explanation: '温度调低只能减少随机性，不能补知识；检索增强 + 引用 + 资料不足时拒答，才能约束知识边界。',
    note: 'llm/hallucination.md',
    noteTitle: '幻觉与知识边界'
  },
  {
    id: 'llm-eval-1',
    category: 'LLM 基础',
    difficulty: '进阶',
    question: '自建评测集（golden set）最重要的使用原则是？',
    options: ['每次换一批新题，保持新鲜', '固定样本、每次改动全量重跑', '只测简单问题', '只看准确率，不看成本'],
    answer: 1,
    explanation: '样本固定，数字才有可比性；每次改提示词、模型或检索参数都全量重跑，才能判断是变好还是变差。',
    note: 'llm/eval-basics.md',
    noteTitle: '怎么判断模型行不行'
  },
  {
    id: 'agent-tool-1',
    category: 'Agent 开发',
    difficulty: '基础',
    question: 'function calling 里，真正执行工具的是谁？',
    options: ['模型自己', '你写的程序', '浏览器自动执行', '工具的提供方自动执行'],
    answer: 1,
    explanation: '模型只输出「要调哪个工具、参数是什么」，真正执行发生在你的程序里，再把结果回填给模型。',
    note: 'agent/01-function-calling.md',
    noteTitle: '工具调用完整时序'
  },
  {
    id: 'agent-harness-1',
    category: 'Agent 开发',
    difficulty: '进阶',
    question: 'Agent Harness 指的是什么？',
    options: ['模型参数本身', '模型之外负责运行 Agent 的工程层', '某个特定品牌的聊天软件', '训练模型的数据集'],
    answer: 1,
    explanation: 'Harness 包括提示词与上下文、工具与权限、循环与调度、记忆、沙箱、日志与回放；模型是发动机，harness 是底盘。',
    note: 'agent/06-openclaw-hermes-harness.md',
    noteTitle: 'OpenClaw、Hermes 与 Harness'
  }
]

export const CODE_CHALLENGES = [
  {
    id: 'two-sum',
    title: '两数之和',
    difficulty: '简单',
    functionName: 'twoSum',
    pythonName: 'two_sum',
    description: '给定一个整数数组 nums 和一个目标值 target，返回两个数的下标，使它们相加等于 target。假设每个输入只有一个答案，同一个元素不能重复使用。',
    examples: [
      'twoSum([2, 7, 11, 15], 9) → [0, 1]',
      'twoSum([3, 2, 4], 6) → [1, 2]',
      'twoSum([3, 3], 6) → [0, 1]'
    ],
    hint: '用哈希表记录「值 → 下标」，遍历时查 target - 当前值 是否出现过，时间复杂度 O(n)。',
    starter: `function twoSum(nums, target) {
  // 在这里写下你的实现
  // 返回两个下标组成的数组
}`,
    starterTs: `function twoSum(nums: number[], target: number): number[] {
  // 在这里写下你的实现
  // 返回两个下标组成的数组
}`,
    starterPy: `def two_sum(nums, target):
    # 在这里写下你的实现
    # 返回两个下标组成的列表
    pass`,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] }
    ]
  },
  {
    id: 'valid-parentheses',
    title: '有效的括号',
    difficulty: '简单',
    functionName: 'isValid',
    pythonName: 'is_valid',
    description: '给定一个只包含 (、)、{、}、[、] 的字符串 s，判断括号是否有效。左括号必须用相同类型的右括号闭合，且顺序正确。',
    examples: [
      'isValid("()") → true',
      'isValid("()[]{}") → true',
      'isValid("(]") → false',
      'isValid("([)]") → false'
    ],
    hint: '用栈：遇到左括号入栈，遇到右括号检查栈顶是否匹配；最后栈必须为空。',
    starter: `function isValid(s) {
  // 在这里写下你的实现
  // 返回 true 或 false
}`,
    starterTs: `function isValid(s: string): boolean {
  // 在这里写下你的实现
  // 返回 true 或 false
}`,
    starterPy: `def is_valid(s):
    # 在这里写下你的实现
    # 返回 True 或 False
    pass`,
    tests: [
      { args: ['()'], expected: true },
      { args: ['()[]{}'], expected: true },
      { args: ['(]'], expected: false },
      { args: ['([)]'], expected: false },
      { args: ['{[]}'], expected: true },
      { args: ['('], expected: false }
    ]
  },
  {
    id: 'binary-search',
    title: '二分查找',
    difficulty: '简单',
    functionName: 'search',
    pythonName: 'search',
    description: '给定一个升序排列的整数数组 nums 和一个目标值 target，返回 target 的下标；如果不存在，返回 -1。要求时间复杂度 O(log n)。',
    examples: [
      'search([-1, 0, 3, 5, 9, 12], 9) → 4',
      'search([-1, 0, 3, 5, 9, 12], 2) → -1',
      'search([1], 1) → 0'
    ],
    hint: '维护 left / right 两个指针，每次取中点 mid，根据 nums[mid] 与 target 的大小关系缩小一半区间。',
    starter: `function search(nums, target) {
  // 在这里写下你的实现
  // 返回下标，找不到返回 -1
}`,
    starterTs: `function search(nums: number[], target: number): number {
  // 在这里写下你的实现
  // 返回下标，找不到返回 -1
}`,
    starterPy: `def search(nums, target):
    # 在这里写下你的实现
    # 返回下标，找不到返回 -1
    pass`,
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[1], 1], expected: 0 },
      { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10], expected: 9 }
    ]
  }
]
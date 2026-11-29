// agent-demo · 最小 Agent 循环（模板）—— 核心三段全留给你
// 运行：npm run agent-demo —— 现在应 FAIL，填完 TODO 变全 PASS
// 题面与验收见同目录 README.md

// ---- 工具注册表 ----
const tools = [
  {
    name: 'get_weather',
    description: '查询城市天气',
    parameters: { city: 'string' },
    dangerous: false,
    execute: async ({ city }) => `晴，25°C（${city}）`,
  },
  {
    name: 'send_email',
    description: '发送邮件',
    parameters: { to: 'string', body: 'string' },
    dangerous: true, // 需人工确认
    execute: async () => '已发送',
  },
  {
    name: 'flaky_search',
    description: '搜索（前两次必失败，第三次成功）',
    parameters: { q: 'string' },
    dangerous: false,
    execute: async () => {
      flakySearch.calls++;
      if (flakySearch.calls < 3) throw new Error('网络超时');
      return '搜索结果：……';
    },
  },
];
flakySearch.calls = 0;
function flakySearch() {}

// ---- TODO ①：执行单个工具 ----
// 查注册表 → dangerous 的先 await ask() 确认，拒绝则返回 '用户拒绝了' 不执行
// → 执行 execute，把返回值包成字符串；抛错不吞，让上层看见
async function runTool(name, args, ask) {
  throw new Error('TODO: 工具执行还没写');
}

// ---- TODO ②：Agent 主循环 ----
// modelCall(messages) 返回 { finish_reason, tool_calls?, content }（mock 已给）
// finish_reason === 'tool_calls' → 逐个执行工具 → 拼 role:'tool' 消息回填 → 再请求
// finish_reason === 'stop' → 返回 content
// 工具执行失败 → 把错误作为工具结果回填（模型自己换路），整轮重试 ≤3 次
async function runAgent(modelCall, ask) {
  throw new Error('TODO: 主循环还没写');
}

// ---- mock 模型（脚本化，不烧 API）----
function mockModel(script) {
  let i = 0;
  return async () => script[Math.min(i++, script.length - 1)];
}

// ---- 测试三场景 ----
async function check(name, fn) {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (e) {
    console.log(`FAIL ${name} -> ${e.message}`);
    process.exitCode = 1;
  }
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

await check('场景1 正常调用：tool_calls → stop', async () => {
  const model = mockModel([
    { finish_reason: 'tool_calls', tool_calls: [{ name: 'get_weather', args: { city: '北京' } }] },
    { finish_reason: 'stop', content: '北京晴，25°C' },
  ]);
  const out = await runAgent(model, async () => true);
  assert(out === '北京晴，25°C', `得到 ${out}`);
});

await check('场景2 失败自恢复：工具连挂两次后成功', async () => {
  flakySearch.calls = 0;
  const model = mockModel([
    { finish_reason: 'tool_calls', tool_calls: [{ name: 'flaky_search', args: { q: 'x' } }] },
    { finish_reason: 'tool_calls', tool_calls: [{ name: 'flaky_search', args: { q: 'x' } }] },
    { finish_reason: 'tool_calls', tool_calls: [{ name: 'flaky_search', args: { q: 'x' } }] },
    { finish_reason: 'stop', content: '找到了' },
  ]);
  const out = await runAgent(model, async () => true);
  assert(out === '找到了', `得到 ${out}`);
});

await check('场景3 危险操作：ask 拒绝不执行', async () => {
  const model = mockModel([
    { finish_reason: 'tool_calls', tool_calls: [{ name: 'send_email', args: { to: 'x', body: 'y' } }] },
    { finish_reason: 'stop', content: '邮件未发送' },
  ]);
  const out = await runAgent(model, async () => false); // 人工拒绝
  assert(out === '邮件未发送', `得到 ${out}`);
});

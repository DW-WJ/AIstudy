// 结构化输出能力探测：我们的端点到底支持哪一档保证？
// 运行：npm run structured-probe（需配额可用；429 quota exhausted = 套餐额度用尽，等重置）
//
// 三档探测（保证由弱到强）：
//   ① 无约束        —— 纯 prompt 时代：全看模型自觉
//   ② json_object   —— API 保证输出是合法 JSON，但字段结构不管
//   ③ json_schema   —— API 保证逐字段符合 schema（required/类型/封闭结构）
// 判定：HTTP 状态 + 返回体——200 且输出可解析 = 该档支持；4xx = 端点不认这个参数

const BASE_URL = process.env.LLM_BASE_URL;
const API_KEY = process.env.LLM_API_KEY;
const MODEL = process.env.LLM_MODEL;

if (!API_KEY) {
  console.error('缺少 LLM_API_KEY —— 用 npm run structured-probe 启动（自动加载 hello-llm/.env）');
  process.exit(1);
}

async function probe(label, extra) {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: '返回一个JSON对象，含 name(string) 和 age(integer) 两个字段。' }],
      temperature: 0,
      ...extra,
    }),
  });
  const text = await res.text();
  console.log(`${label} → HTTP ${res.status} | ${text.slice(0, 160).replace(/\n/g, ' ')}`);
}

console.log('探测中（三档由弱到强）……\n');
await probe('① 无约束          ', {});
await probe('② json_object 模式', { response_format: { type: 'json_object' } });
await probe('③ json_schema 约束', {
  response_format: {
    type: 'json_schema',
    json_schema: {
      name: 'person',
      strict: true,
      schema: {
        type: 'object',
        properties: { name: { type: 'string' }, age: { type: 'integer' } },
        required: ['name', 'age'],
        additionalProperties: false,
      },
    },
  },
});
console.log('\n读法：哪一档开始 400/429 报「参数不认识」，保证阶梯就断在哪一级。');

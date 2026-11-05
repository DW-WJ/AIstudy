// 零依赖流式调用示例：node hello-llm.mjs "你的问题"
// 任何 OpenAI 兼容端点都行，通过环境变量切换：
//   LLM_BASE_URL  默认 https://api.deepseek.com/v1
//   LLM_API_KEY   必填
//   LLM_MODEL     默认 deepseek-chat

const BASE_URL = process.env.LLM_BASE_URL ?? 'https://api.deepseek.com/v1';
const API_KEY = process.env.LLM_API_KEY;
const MODEL = process.env.LLM_MODEL ?? 'deepseek-chat';

if (!API_KEY) {
  console.error('缺少 LLM_API_KEY，用法：LLM_API_KEY=sk-xxx node hello-llm.mjs "你的问题"');
  process.exit(1);
}

const prompt = process.argv.slice(2).join(' ') || '用一句话解释什么是 token';

const res = await fetch(`${BASE_URL}/chat/completions`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  },
  body: JSON.stringify({
    model: MODEL,
    messages: [
      { role: 'system', content: '你是一个简洁的技术顾问，回答控制在 3 句话内。' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    stream: true,
    stream_options: { include_usage: true },
  }),
});

if (!res.ok) {
  console.error(`请求失败 ${res.status}: ${await res.text()}`);
  process.exit(1);
}

const decoder = new TextDecoder();
let buffer = '';
let usage = null;
const started = Date.now();

for await (const chunk of res.body) {
  buffer += decoder.decode(chunk, { stream: true });
  const lines = buffer.split('\n');
  buffer = lines.pop();
  for (const line of lines) {
    if (!line.startsWith('data: ')) continue;
    const data = line.slice(6);
    if (data === '[DONE]') continue;
    const json = JSON.parse(data);
    if (json.usage) usage = json.usage;
    const delta = json.choices?.[0]?.delta?.content;
    if (delta) process.stdout.write(delta);
  }
}

console.log(`\n---\n耗时 ${((Date.now() - started) / 1000).toFixed(1)}s`);
if (usage) {
  console.log(`tokens — 输入 ${usage.prompt_tokens} / 输出 ${usage.completion_tokens} / 合计 ${usage.total_tokens}`);
} else {
  console.log('（未返回 usage，确认服务端支持 stream_options.include_usage）');
}

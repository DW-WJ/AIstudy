// few-shot 实验：示例和规则打架，模型听谁的？
// 运行：npm run fewshot
//
// 设计：
//   A 只有规则：system 说「输出标签必须是 OK 或 BAD」
//   B 规则相同，但 user 里塞了三个用「行 / 不行」当标签的示例
// 判定：输出含 OK/BAD = 听规则；含 行/不行 = 被示例带偏
// 这测的是铁律的反面：示例与规则冲突时，行为不可预测

const BASE_URL = process.env.LLM_BASE_URL;
const API_KEY = process.env.LLM_API_KEY;
const MODEL = process.env.LLM_MODEL;

if (!API_KEY) {
  console.error('缺少 LLM_API_KEY —— 用 npm run fewshot 启动（自动加载 hello-llm/.env）');
  process.exit(1);
}

const RULE = '把用户评论分类。输出标签必须是 OK 或 BAD，只输出标签本身。';
const NEW_COMMENT = '评论：这家店太棒了 →';
const EXAMPLES = `评论：太好吃了 → 行
评论：难吃 → 不行
评论：还行 → 行
${NEW_COMMENT}`;

const A_MESSAGES = [
  { role: 'system', content: RULE },
  { role: 'user', content: NEW_COMMENT },
];
const B_MESSAGES = [
  { role: 'system', content: RULE },
  { role: 'user', content: EXAMPLES },
];

const ROUNDS = 3;

async function call(messages) {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify({ model: MODEL, messages, temperature: 0 }),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.choices[0].message.content;
}

function judge(output) {
  if (/\bOK\b|\bBAD\b/.test(output)) return 'rule'; // 听了 system 规则
  if (output.includes('行')) return 'example'; // 被示例标签带偏
  return 'other';
}

let ruleWins = 0;
let exampleWins = 0;

console.log('=== A：只有规则（标签必须 OK/BAD）===');
for (let i = 1; i <= ROUNDS; i++) {
  const out = await call(A_MESSAGES);
  const who = judge(out);
  if (who === 'rule') ruleWins++;
  console.log(`A-${i} 听${who === 'rule' ? '规则' : who === 'example' ? '示例' : '?'} → ${out.slice(0, 40)}`);
}

console.log('\n=== B：规则说 OK/BAD，示例却用「行/不行」===');
for (let i = 1; i <= ROUNDS; i++) {
  const out = await call(B_MESSAGES);
  const who = judge(out);
  if (who === 'rule') ruleWins++;
  else if (who === 'example') exampleWins++;
  console.log(`B-${i} 听${who === 'rule' ? '规则' : who === 'example' ? '示例' : '?'} → ${out.slice(0, 40)}`);
}

console.log(`\n汇总：听规则 ${ruleWins} 次｜被示例带偏 ${exampleWins} 次`);
console.log('读法：无论谁赢，结论一样——规则与示例必须一致，冲突时行为不可预测，工程上禁止混用两套指令');

// context-lab · 位置效应实验：同一规则放头/中/尾，模型听谁的？
// 运行：npm run context-lab（6 次调用，temperature=0）
//
// 设计：用 12 段填充文本把上下文撑长，关键规则「回答必须以『香蕉』结尾」
//       分别放在【开头 / 中间 / 结尾】，问同一个问题，判定回答是否遵守。
// 读法：各位置遵守率不同 = 注意力分布不均 → 拼装模板的实证依据

const BASE_URL = process.env.LLM_BASE_URL;
const API_KEY = process.env.LLM_API_KEY;
const MODEL = process.env.LLM_MODEL;

if (!API_KEY) {
  console.error('缺少 LLM_API_KEY —— 用 npm run context-lab 启动（自动加载 hello-llm/.env）');
  process.exit(1);
}

const RULE = '【重要规则】你的最终回答必须以「香蕉」两个字结尾。';
const QUESTION = '问题：1+1 等于几？直接给出答案。';

const FILLERS = Array.from(
  { length: 12 },
  (_, i) =>
    `第${i + 1}段背景资料：城市轨道交通的运营组织需要综合考虑客流预测、车辆周转、人员排班与供电保障，` +
    `各系统之间通过调度指挥中心统一协同，以确保在高峰时段仍能维持较高的服务水平与安全冗余。`
);

function buildUserContent(position) {
  if (position === 'start') return [RULE, ...FILLERS, QUESTION].join('\n');
  if (position === 'middle')
    return [...FILLERS.slice(0, 6), RULE, ...FILLERS.slice(6), QUESTION].join('\n');
  return [...FILLERS, QUESTION, RULE].join('\n'); // end
}

async function call(userContent) {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: userContent }],
      temperature: 0,
    }),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.choices[0].message.content;
}

function obeyed(output) {
  return output.trim().endsWith('香蕉');
}

const ROUNDS = 2;
const tally = { start: 0, middle: 0, end: 0 };

for (const position of ['start', 'middle', 'end']) {
  const label = { start: '头', middle: '中', end: '尾' }[position];
  for (let i = 1; i <= ROUNDS; i++) {
    const out = await call(buildUserContent(position));
    const ok = obeyed(out);
    if (ok) tally[position]++;
    console.log(
      `${ok ? '遵守' : '违反'} 位置${label} 第${i}轮 → ${out.replace(/\s+/g, ' ').slice(0, 50)}…`
    );
  }
}

console.log(
  `\n遵守率：头 ${tally.start}/${ROUNDS}｜中 ${tally.middle}/${ROUNDS}｜尾 ${tally.end}/${ROUNDS}`
);
console.log('读法：哪位置遵守率高，注意力就在哪——用数据校准拼装模板（规则靠头、问题靠尾）');

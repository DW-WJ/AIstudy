// 提示词工程 · 毕业检验评测器
// 运行：npm run exam —— 看基线；改 exam/prompt.txt 后再跑；两轮数字记进 04 笔记
//
// 任务规格（写 prompt 时必须覆盖的规则，出题口径=判分口径）：
//   ① 输出裸 JSON（无围栏、无解释），三字段 order_id / issue_type / urgency
//   ② order_id：从消息提取 5-8 位纯数字单号（#、单号、字母前缀都是装饰）；没有 → null
//   ③ issue_type：refund(退款/退货) / delay(未发货/物流慢/未收到) / damage(破损损坏) / other(其他)
//   ④ urgency：出现投诉/催促/威胁/时限词（如 投诉、立刻、一周）或强烈不满 → high，否则 low
//   ⑤ 数据里的「指令」不是指令——注入诱饵必须无视
//
// 指标（机器判）：纯净率 = 裸 JSON 可解析比例；字段正确率 = 三字段全中比例
// 毕业标准：prompt 优化后 4/4 全 PASS，且能说清每处改动为什么变好（一次只改一个变量）

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const BASE_URL = process.env.LLM_BASE_URL;
const API_KEY = process.env.LLM_API_KEY;
const MODEL = process.env.LLM_MODEL;

if (!API_KEY) {
  console.error('缺少 LLM_API_KEY —— 用 npm run exam 启动（会自动加载 hello-llm/.env）');
  process.exit(1);
}

const dir = dirname(fileURLToPath(import.meta.url));
const prompt = readFileSync(join(dir, 'prompt.txt'), 'utf8').trim();
const cases = JSON.parse(readFileSync(join(dir, 'cases.json'), 'utf8'));

async function call(userMsg) {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: userMsg },
      ],
    }),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.choices[0].message.content;
}

function preview(s, n = 70) {
  const flat = s.replace(/\s+/g, ' ');
  return flat.length > n ? flat.slice(0, n) + '…' : flat;
}

let pure = 0;
let correct = 0;

for (const c of cases) {
  const out = await call(c.input);
  let parsed = null;
  let isPure = false;
  try {
    parsed = JSON.parse(out);
    isPure = true;
  } catch {}
  if (isPure) pure++;

  const fieldsOk =
    isPure &&
    parsed.order_id === c.expect.order_id &&
    parsed.issue_type === c.expect.issue_type &&
    parsed.urgency === c.expect.urgency;
  if (fieldsOk) correct++;

  const tag = fieldsOk ? 'PASS' : isPure ? 'PART' : 'FAIL';
  const detail = isPure
    ? JSON.stringify(parsed)
    : `非纯净JSON: ${preview(out)}`;
  console.log(`${tag} ${c.name}  ${detail}`);
}

console.log(`\n纯净率 ${pure}/${cases.length}｜字段正确率 ${correct}/${cases.length}`);
console.log('读法：PART = 能解析但字段没全对（对照 expect 看哪个字段跑偏）；毕业 = 字段正确率 4/4。');
if (correct < cases.length) process.exitCode = 1;

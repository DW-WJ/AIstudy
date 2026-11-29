// rag-mini · 毕设文献问答 demo（模板）—— 步骤 1 可跑，2-4 留给你
// 运行：npm run rag-mini —— 现在应 FAIL，填完 TODO 变全 PASS
// 题面与验收见同目录 README.md

// ---- TODO ①：分块 ----
// 把长文本切成 size 字符的块，相邻块重叠 overlap 字符（防止语义被切断）。
// 要求：按空白尽量在词边界切；最后一块不足 size 也保留；空文本返回 []。
function chunk(text, size, overlap) {
  throw new Error('TODO: 分块还没写');
}

// ---- TODO ②：入库与检索（选型自定，接口先定死）----
// 语义：blocks 是 chunk 的结果；返回与 query 最相关的 topK 个 { index, text, score }
async function retrieve(blocks, query, topK) {
  throw new Error('TODO: 检索还没写');
}

// ---- TODO ③：带引用回答 ----
// prompt 硬要求：只依据给定块作答、输出「答案 [来源编号]」；
// 若所有块都与问题无关 → 返回固定话术「资料中没有相关信息」
async function answerWithCitation(question, blocks, hits) {
  throw new Error('TODO: 带引用回答还没写');
}

// ---- 测试（纯逻辑部分，API 部分见 README 手动验收）----
function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} -> ${JSON.stringify(got)}`);
  if (!ok) process.exitCode = 1;
}

// 分块：size=10 overlap=3，「abcdefghij klmnopqrst」→ 期望在词边界切开
const c1 = chunk('abcdefghij klmnopqrst', 10, 3);
check('分块数量与重叠', Array.isArray(c1) ? c1.length >= 2 : false, true);
check('空文本返回 []', chunk('', 10, 3), []);
check('块长不超过 size', Array.isArray(c1) && c1.every((b) => b.length <= 10), true);

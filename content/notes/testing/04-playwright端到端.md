---
title: "测试-04 · Playwright 端到端：只测关键路径"
summary: "E2E 的价值是确认「真实用户链路没断」，不是覆盖每个按钮。用语义定位、测试夹具、网络替身和 CI 重试，把偶发失败压下去。"
date: "2026-12-01"
tags: ["测试", "Playwright", "E2E"]
---

# 测试-04 · Playwright 端到端：只测关键路径

> 前置：测试-01、测试-03。这一课用 Playwright 把「用户真的能走通」变成可重复的自动化检查。

## 心智模型

**E2E 是烟雾报警器，不是监控摄像头。**

它不需要拍下每个房间，只要在真正冒烟时响。一个应用有 50 个页面，E2E 覆盖 5~10 条关键路径就够了；每条都应该是「断了用户就用不了」的路径。

E2E 的三个敌人：

1. **慢**：每条都开浏览器、连后端，跑一轮几分钟。
2. **脆**：选择器一变、动画一慢、网络一抖，就红。
3. **难定位**：失败在第十步，不知道是前端、接口还是数据问题。

所以设计原则是：**少、稳、可诊断**。

## 先选关键路径

按「用户价值 × 失败影响」挑：

- 新用户首次核心动作（提问、搜索、下单、提交）；
- 登录 / 登出 / 登录态过期；
- 关键写操作（保存、发布、删除）与确认/取消；
- 支付或计费相关路径；
- 数据导出 / 引用打开；
- 错误态：接口失败、无结果、超时。

不要做：

- 每个表单字段的校验（单元测试）；
- 每个筛选组合（集成测试）；
- 纯静态页面（视觉回归或人工）。

## 安装与目录

```bash
npm init playwright@latest
npx playwright install chromium
```

推荐结构：

```
tests/
  e2e/
    auth.spec.ts
    chat.spec.ts
    fixtures.ts
  data/
    users.json
playwright.config.ts
```

`playwright.config.ts` 关键项：

```ts
export default defineConfig({
  testDir: './tests/e2e',
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI
  }
})
```

`trace` 是排障核心：失败后打开 `npx playwright show-trace`，能看到每步 DOM、网络和控制台。

## 定位器：用用户看得见的东西

优先级从高到低：

1. `getByRole('button', { name: '发送' })`
2. `getByLabel('邮箱')`
3. `getByText('引用来源')`
4. `data-testid`（仅当语义定位不稳定）
5. CSS/XPath（最后选择）

```ts
await page.getByRole('textbox', { name: '输入问题' }).fill('什么是 RAG？')
await page.getByRole('button', { name: '发送' }).click()
await expect(page.getByTestId('answer')).toContainText('检索', { timeout: 15_000 })
```

不要用：

```ts
await page.locator('.btn-primary:nth-child(3)').click() // 样式一改就碎
```

## 测试夹具：登录一次，复用状态

每个用例都走登录会慢且脆。用 storageState 复用登录态：

```ts
// auth.setup.ts
import { test as setup } from '@playwright/test'

setup('登录', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('邮箱').fill(process.env.E2E_EMAIL!)
  await page.getByLabel('密码').fill(process.env.E2E_PASSWORD!)
  await page.getByRole('button', { name: '登录' }).click()
  await expect(page.getByTestId('home-ready')).toBeVisible()
  await page.context().storageState({ path: 'tests/.auth/user.json' })
})
```

```ts
// playwright.config.ts
projects: [
  { name: 'setup', testMatch: /auth\.setup\.ts/ },
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'], storageState: 'tests/.auth/user.json' },
    dependencies: ['setup']
  }
]
```

注意：`.auth/` 要进 `.gitignore`，不要提交登录态。

## 网络：该真实就真实，该替身就替身

E2E 不是所有请求都要打真实后端。三种策略：

| 策略 | 适合 | 代价 |
| --- | --- | --- |
| 全真实 | 核心链路、联调验收 | 慢、依赖环境 |
| 关键接口真实，边缘接口 mock | 大多数 E2E | 需要维护 mock |
| 全 mock | 前端交互、错误态 | 测不到真实集成 |

Playwright 的 `route` 可以模拟慢响应和错误：

```ts
await page.route('**/api/chat', async (route) => {
  await new Promise((r) => setTimeout(r, 800))
  await route.fulfill({ status: 500, body: JSON.stringify({ error: 'boom' }) })
})
```

LLM 流式接口建议 mock 成固定 chunk 序列，专门测「首包、增量、结束、中断」四种状态；真实模型放独立评测，不放进每次 E2E。

## 等待：不要 `waitForTimeout`

```ts
// 坏
await page.waitForTimeout(3000)

// 好：等可观察状态
await expect(page.getByTestId('answer')).toContainText('完成')
await expect(page.getByRole('button', { name: '发送' })).toBeEnabled()
```

固定等待是 flaky 的头号来源。等元素、等文本、等网络响应、等按钮可用。

## 处理 flaky：先隔离，再修根因

1. 看 trace，确认是选择器、时序、数据还是环境；
2. 单条重跑 10 次，统计失败率；
3. 临时 `test.fixme()` 隔离，别让它一直红；
4. 修复后回归 20 次；
5. 仍不稳定就降级为集成测试，或改成更稳定的断言。

不要用「加重试」掩盖根因；重试只用于吸收环境抖动。

## CI 里怎么跑

```yaml
- run: npx playwright install --with-deps chromium
- run: npx playwright test --reporter=html
- uses: actions/upload-artifact@v4
  if: failure()
  with:
    name: playwright-report
    path: playwright-report/
```

CI 建议：

- 只跑 chromium 作为门禁，跨浏览器放 nightly；
- 失败上传 trace / 截图 / 视频；
- 与单元测试分开 job，失败不阻塞快速反馈；
- 主分支必须绿，PR 可先跑 smoke 子集。

## AI 应用的 E2E 重点

- **流式结束**：不能永远停在「生成中」；
- **中断/重试**：用户点停止后，状态可恢复；
- **引用**：能点开，来源与答案对应；
- **工具确认**：危险操作必须弹确认，取消不落库；
- **空/错态**：检索无结果、模型超时、限流都有可读提示；
- **登录态过期**：自动跳登录，不丢草稿。

## 自测

- 为什么 E2E 只测关键路径？
- 语义定位器比 CSS 选择器好在哪里？
- `storageState` 解决什么问题？有什么安全注意点？
- 为什么不能用 `waitForTimeout`？
- 遇到 flaky 测试，正确的处理顺序是什么？

## 验收

能为一个应用列出 5 条关键 E2E 路径；能写出带 storageState、trace、webServer 的 Playwright 配置；能用 route 模拟慢响应和错误态；能解释一次 flaky 的根因并给出修复方案。
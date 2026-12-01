---
title: "OPS-03 · CI/CD 与 GitHub Actions：绿灯自动部署"
summary: "CI/CD 是你一提交代码，机器自动测试、自动部署的流水线（术语速查原话）——把它想成工厂装配线：git push 是投料，测试是质检闸门，绿灯才放行到「部署」工位；红灯就地拦下，废品永远到不了用户面前。你的职责从「记得跑测试」变成「维护这条线本身」。"
date: "2026-11-30T18:09:16"
tags: ["运维"]
---

# OPS-03 · CI/CD 与 GitHub Actions：绿灯自动部署

## 心智模型（一句话比喻）

CI/CD 是你一提交代码，机器自动测试、自动部署的流水线（术语速查原话）——把它想成**工厂装配线：`git push` 是投料，测试是质检闸门，绿灯才放行到「部署」工位；红灯就地拦下，废品永远到不了用户面前**。你的职责从「记得跑测试」变成「维护这条线本身」。

## 机制讲解（从零讲清）

### 1. 流水线心智模型

- **CI（持续集成）**：每次提交自动构建 + 跑测试，几分钟内告诉你「这次改动有没有把东西搞坏」。价值在**快**——挂了立刻知道是谁哪次提交干的。
- **CD（持续部署/交付）**：测试绿了之后自动把产物送到服务器。价值在**敢发版**——因为前面有闸门。
- 对毕业检验的映射：**「CI 绿灯自动部署一次成功、人工零介入」= 测试 job 全绿 + 部署 job 因绿灯自动执行**。缺一个都不算。

GitHub Actions 的术语三层，一次说清：

| 层 | 是什么 | 对应文件 |
|---|---|---|
| **workflow** | 整条流水线，由事件触发（push、PR、定时） | `.github/workflows/ci.yml` |
| **job** | 一段独立运行的任务，跑在自己的机器（runner）上；job 之间**默认并行** | YAML 里的 `jobs:` |
| **step** | job 里的一步：跑条 shell 命令，或用别人封装好的动作 `uses:` | `steps:` 列表 |

### 2. workflow YAML 最小骨架

```yaml
name: ci
on:
  push:
    branches: [main]          # 触发条件：推到 main 就跑
jobs:
  test:                       # ① 质检闸门
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4        # 把你的代码搬进 runner
      - uses: actions/setup-node@v4      # 装 Node 运行时
        with: { node-version: 20 }
      - run: npm ci                      # 按 lock 文件装依赖
      - run: npm test                    # 测试挂 = 整个 job 红
  deploy:                     # ② 部署工位
    needs: test               # 关键：test 绿了才允许跑
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: 部署到云主机
        run: |
          ssh -o StrictHostKeyChecking=no deploy@${{ secrets.SERVER_IP }} \
            'cd /srv/demo && ./deploy.sh'
```

三个骨架级要点：**`needs: test` 是闸门的实体**（不写它，deploy 和 test 并行，测试挂了部署照样跑）；**密钥一律 `${{ secrets.X }}`**（在仓库 Settings→Secrets 里配，YAML 里只有引用没有值）；**`actions/checkout` 是第一步**（不搬代码，runner 里是空目录）。

### 3. 绿灯自动部署的一次完整生命周期

推代码 → Actions 触发 workflow → test job 跑测试 → 绿：进入 deploy job（红：到此为止，deploy 显示 skipped）→ runner 通过 SSH/密钥连上云主机执行部署脚本 → 服务器换上新版本 → 公网 URL 可访问。人工只出现在写代码那一步，之后**零介入**。

## ASCII 图（至少一张：架构/流程/目录结构）

图 1：一次 push 的流水线全景

```
开发者本机                 GitHub（云端 runner）              云主机
──────────                ──────────────────────           ─────────────────
git commit                触发 on: push main
git push ────► pull 代码 ──► job: test
                             ├ checkout + setup-node
                             ├ npm ci
                             └ npm test ──┐
                                          │ 绿 ✅          SSH + deploy.sh
                             job: deploy ◄─ needs: test ────► /srv/demo 换新版
                             （红 ❌ 则 skipped）              │
                                                              ▼
                                          浏览器 ◄── http://公网IP:3000  ✅
```

图 2：仓库里的流水线文件位置

```
你的仓库/
├── .github/
│   └── workflows/
│       └── ci.yml        ← 一条流水线一个 yml，push 即触发
├── package.json
├── package-lock.json     ← npm ci 的前提
└── test/
    └── hello.test.js     ← 绿灯的判断依据在这里
```

## 例题（≥2 个，带命令→输出）

### 例题 1：绿灯一次——本地测试 → push → 云端全绿

```bash
$ npm test
 PASS  test/hello.test.js
 Tests:  3 passed, 3 total
$ git push origin main
$ gh run list --limit 1
TITLE  BRANCH  STATUS     CONCLUSION  EVENT
ci     main    completed  success    push
```

### 例题 2：红灯拦截——改坏测试，部署被闸门拦下

```bash
$ git commit -m "改坏一个断言" && git push
$ gh run view 1234 --log-failed
✓ Set up job
✓ actions/checkout@v4
✗ Run npm test
  Error: expected 200, received 500
$ gh run list --limit 1
TITLE  BRANCH  STATUS     CONCLUSION  EVENT
ci     main    completed  failure     push
# 页面上 deploy job 显示 skipped——因为 needs: test 没绿，
# 坏代码一步都没碰到服务器。这就是闸门存在的意义。
```

### 例题 3：把密钥放进 Secrets（而不是写进 YAML）

```bash
$ gh secret set SERVER_IP        # 交互输入 47.96.12.34
✓ Added secret SERVER_IP
# YAML 里只写引用，任何日志里都看不到值：
#   ${{ secrets.SERVER_IP }}
```

## 常见坑（≥3 条）

1. **deploy job 不写 `needs: test`**：jobs 默认并行——测试红了部署照跑，「绿灯才部署」形同虚设。这一行是整条流水线的灵魂。
2. **密钥泄漏进日志**：`echo ${{ secrets.X }}`、`set -x` 调试、把 secret 拼进 URL——Actions 日志是公开可查的（公开仓库），secret 打出去就收不回。原则：**secret 只引用、永不回显**。
3. **忘 `actions/checkout`**：runner 是全新空机器，没有你的代码，`npm ci` 报 `ENOENT`。
4. **`npm ci` 却没提交 `package-lock.json`**：`npm ci` 严格按 lock 装，没 lock 直接失败。lock 文件是「别人机器上装出同一套依赖」的保证，必须进仓库。
5. **触发分支写错**：`on.push.branches` 不写就只认默认分支；你本地在 `feat` 分支推了半天没反应，以为流水线坏了。
6. **YAML 缩进用 Tab**：YAML 只认空格，Tab 会报 `Invalid workflow file`——报错行号经常指错地方，先检查缩进。

## 自检 3 问（文末 <details> 折叠附答案）

1. CI/CD 用「流水线」怎么讲清楚？测试 job 和部署 job 之间靠哪个关键字串成闸门？
2. 为什么密钥要放 Secrets 而不是直接写在 YAML 里？怎么引用？
3. push 之后流水线红了，你的第一反应看什么？怎么确认「坏代码没上服务器」？

## 对应路线

- **ROADMAP 运维路径第 3 步**（阶段 C · 第 15-16 周）：CI/CD——用 [GitHub Actions 文档](https://docs.github.com/en/actions) 写一条流水线，动手做「测试绿灯自动部署一次」。
- 本课验收：**CI 绿灯全自动，人工零介入**。
- 通向毕业检验：毕业检验原文「**CI 绿灯自动部署一次成功**」就是这一步的验收。runbook 里从此多了一行：改代码 → push → 等绿灯 → 线上生效——这一行写进 runbook，交给别人也算数。

<details>
<summary>自检 3 问答案</summary>

1. CI/CD = 提交代码后机器自动测试、自动部署的流水线：push 是投料，测试是质检闸门，绿灯放行到部署工位。闸门靠 `needs: test`——deploy 声明依赖 test，test 不绿 deploy 直接 skipped。
2. YAML 会进 git 历史、可能出现在日志和 diff 里，写进去等于公开；Secrets 存在仓库设置里，YAML 只写 `${{ secrets.NAME }}` 引用，运行时才注入且日志自动打码。
3. 先看红在哪个 job、哪一步（`gh run view <id> --log-failed`）；确认 deploy job 是 failed 还是 skipped——只要 deploy 没跑成功，坏代码就没上服务器，服务器还是上一个绿灯版本。

</details>

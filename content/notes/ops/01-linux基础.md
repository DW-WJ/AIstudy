---
title: "OPS-01 · Linux 基础：起进程、看日志、改权限"
summary: "Linux 服务器像一台无人值守的机器：shell 是你伸进去操作的那只手，权限是门禁卡（谁能碰哪个零件），进程是机器的运转状态——运维九成的日常，就是「起进程、看日志、改权限」这三个动作在重复。"
date: "2026-11-30T18:09:16"
tags: ["运维"]
---

# OPS-01 · Linux 基础：起进程、看日志、改权限

## 心智模型（一句话比喻）

Linux 服务器像一台无人值守的机器：**shell 是你伸进去操作的那只手，权限是门禁卡（谁能碰哪个零件），进程是机器的运转状态**——运维九成的日常，就是「起进程、看日志、改权限」这三个动作在重复。

## 机制讲解（从零讲清）

### 1. shell：你和内核之间的翻译官

你在终端敲的每一行，都是给 shell 的一条指令；shell 翻译成系统调用去指挥内核。前端出身直觉迁移：**shell 脚本 ≈ 终端版的 npm scripts**，把一串命令固化成可复用的 `deploy.sh`，这就是 runbook 的雏形。

常用命令按用途分四组，先记高频的：

| 用途 | 命令 | 一句话 |
|---|---|---|
| 导航 | `pwd` / `cd` / `ls -la` | 我在哪 / 去哪 / 这有什么（含隐藏文件） |
| 查看 | `cat` / `tail -f` / `grep -n` | 整个看 / 追着看 / 按关键词捞 |
| 搬运 | `cp` / `mv` / `mkdir -p` | 复制 / 改名挪走 / 建目录 |
| 检索 | `find . -name "*.log"` / `du -sh *` | 找文件 / 目录各占多大 |

### 2. 文件权限：九个位，三组人

每个文件的权限 = **属主（u）、属组（g）、其他人（o）** 各三位，每位是 `r`（读 4）`w`（写 2）`x`（执行 1）。`ls -l` 第一列 `-rwxr-xr-x` 就是：属主可读可写可执行，组和其他人只读可执行。数字法就是把三位加起来：`chmod 755` = `rwxr-xr-x`。

关键直觉：**x 对目录的含义是「能进入」，对文件是「能运行」**；`chmod +x deploy.sh` 就是把脚本从「文本」变成「可执行」。

### 3. 进程管理：起、盯、停

- **进程 = 跑起来的程序**，每个有唯一 PID。`ps aux | grep node` 找它，`top` 盯它。
- **前台 vs 后台**：直接敲命令占住终端（前台）；末尾加 `&` 丢后台。但 SSH 一断，普通后台进程会跟着死——**`nohup ... > app.log 2>&1 &` 才能断线不死**（hup = hangup，挂断）。
- **停**：先 `kill PID`（SIGTERM，让进程自己清理），不听再 `kill -9 PID`（强杀）。先礼后兵，`-9` 是最后手段。
- **日志三来源**：① 应用自己写的文件（`> app.log`）；② stdout/stderr（`2>&1` 就是把错误也并进同一个文件）；③ 系统服务日志 `journalctl -u 服务名`。看日志的核心动作只有一个：`tail -f`，追着看新写入的行。

三件事对应命令速记：**起 = nohup/&，看 = tail -f / grep，改 = chmod/chown**。

## ASCII 图（至少一张：架构/流程/目录结构）

图 1：权限九位怎么读

```
ls -l 输出：
-rwxr-xr--  1 app  app  128 Nov 20 10:00 deploy.sh
│└─┬─┘  └─┬─┘  └─┬─┘
│ 属主 u     属组 g    其他人 o
│ rwx=7     r-x=5     r--=4
└ 文件类型：- 普通文件，d 目录，l 链接

结果：chmod 754 deploy.sh  ↔  这三位就是 7 5 4
```

图 2：「起进程 → 看日志」数据流

```
你（ssh 终端）
   │  nohup node server.js > app.log 2>&1 &
   ▼
node 进程 (PID 12345) ──stdout/stderr──► app.log
   ▲                                       ▲
   │ kill 12345（停）                tail -f app.log（盯）
   │                                       │
   └──────── kill -9 是最后手段 ────────────┘（断开终端进程不受影响）
```

## 例题（≥2 个，带命令→输出）

### 例题 1：起进程——后台拉起 Node demo 并确认

```bash
$ cd /srv/demo && nohup node server.js > app.log 2>&1 &
[1] 12345
$ ps aux | grep "node server.js" | grep -v grep
app  12345  2.1  5.8  734208  118936  ?  Ssl  10:21  0:03  node server.js
$ ssh 的窗口关掉，再登进来：
$ ps aux | grep 12345 | grep -v grep
app  12345  2.1  5.8  734208  118936  ?  Ssl  10:21  0:05  node server.js   ← 还活着
```

### 例题 2：看日志——追新行 + 按级别捞历史

```bash
$ tail -f app.log
10:21:04 INFO  server listening on :3000
10:22:17 ERROR db connect failed: ECONNREFUSED 127.0.0.1:5432
^C                                     ← Ctrl+C 退出追踪，不影响进程
$ grep ERROR app.log | tail -5         ← 只捞错误行，倒着看最近 5 条
10:22:17 ERROR db connect failed: ECONNREFUSED 127.0.0.1:5432
```

### 例题 3：改权限——让部署脚本能被执行

```bash
$ ls -l deploy.sh
-rw-r--r--  1 duanmk  staff  128  Nov 20 10:00  deploy.sh
$ chmod +x deploy.sh                    ← 等价 chmod 755 deploy.sh
$ ls -l deploy.sh
-rwxr-xr-x  1 duanmk  staff  128  Nov 20 10:00  deploy.sh
$ ./deploy.sh
deployed                                ← 之前会报 Permission denied
```

## 常见坑（≥3 条）

1. **SSH 一断进程就死**：`node server.js &` 不加 nohup/重定向，断线连日志一起丢。正确姿势：`nohup ... > app.log 2>&1 &`，正式环境直接上 systemd。
2. **`2>&1` 写错顺序**：`> file 2>&1` 是「错误并进文件」；写成 `2>&1 > file` 错误照样打屏幕。顺序错了排查时永远「看不到报错」。
3. **权限按「谁来跑」算，不按「谁来创建」算**：自己 `chmod 700` 能跑，换成运行服务的用户就 Permission denied。改权限前先问：**这个进程以谁的身份跑？**
4. **`kill -9` 当常规操作**：它不给进程清理机会（临时文件、连接不关）。先 `kill`，等 3-5 秒没反应再 `-9`。
5. **`rm -rf` 在错误目录里执行**：删东西前 `pwd && ls` 确认位置，路径写绝对路径不写相对路径。

## 自检 3 问（文末 <details> 折叠附答案）

1. 「起进程、看日志、改权限」各对应哪条命令？怎么让进程在 SSH 断开后仍然活着？
2. `-rw-r-----` 用数字法是多少？谁能读这个文件？
3. 进程 `ps` 里明明在跑，但端口打不开——你的前两步排查动作是什么？

## 对应路线

- **ROADMAP 运维路径第 1 步**（阶段 C · 第 15-16 周）：Linux 基础——shell、文件权限、进程管理。
- 本课验收：在终端独立完成「起进程、看日志、改权限」三件事。
- 通向毕业检验：**别人照 runbook 能跑起来**——runbook 里每一条手工命令（起服务、看输出、给脚本加执行权限）都是这课的词汇；这课不过关，后面 Docker、CI 的每一步都踩在沙子上。

<details>
<summary>自检 3 问答案</summary>

1. 起 = `nohup 命令 > app.log 2>&1 &`（或 systemd）；看 = `tail -f app.log`（历史用 `grep`）；改 = `chmod`（数字法如 `chmod 755`）。断线不死的关键是 `nohup` + 输出重定向到文件。
2. 数字法 `640`。属主可读可写，属组可读，其他人什么都不能——只有属主和属组成员能读。
3. ① `ss -tlnp | grep 3000`（或 `lsof -i:3000`）确认端口是否真的在监听、监听在哪个地址（绑了 127.0.0.1 外面就访问不到）；② `tail -50 app.log` 看有没有启动报错。端口没监听看日志，有监听查防火墙——这个顺序后面第 4、5 课还会用。

</details>

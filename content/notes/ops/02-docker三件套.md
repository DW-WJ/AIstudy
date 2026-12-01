---
title: "OPS-02 · Docker 三件套：镜像、容器、compose"
summary: "Docker 是把应用和它需要的环境打包成一个集装箱，搬到哪台机器都能原样跑起来（术语速查原话）——镜像是封好的箱子图纸，容器是吊装出来真在跑的那个箱子，compose 是一张多箱配载单：一次写清「哪几个箱子、怎么摆、谁先起」。"
date: "2026-11-30T18:09:16"
tags: ["运维"]
---

# OPS-02 · Docker 三件套：镜像、容器、compose

## 心智模型（一句话比喻）

Docker 是把应用和它需要的环境打包成一个集装箱，搬到哪台机器都能原样跑起来（术语速查原话）——**镜像是封好的箱子图纸，容器是吊装出来真在跑的那个箱子，compose 是一张多箱配载单**：一次写清「哪几个箱子、怎么摆、谁先起」。

## 机制讲解（从零讲清）

### 1. 三件套各是什么

| 概念 | 一句话 | 类比 | 关键性质 |
|---|---|---|---|
| **镜像 image** | 环境 + 代码的只读快照 | 封好的箱子 / 模板 | 只读、可层层叠加、可打标签版本 |
| **容器 container** | 用镜像跑起来的实例 | 吊装出来正在运输的箱子 | 可写层、跑一个进程、随时可删可重建 |
| **compose** | 一份 YAML 描述多容器怎么一起跑 | 多箱配载单 | 一条 `docker compose up` 拉起全套 |

三个连起来：`Dockerfile`（装配说明书）→ `docker build` → **镜像** → `docker run` → **容器**；多个容器的说明书是 `compose.yml`，一条命令整组起停。核心心法：**容器是易耗品，坏了删掉重建，不修容器**——所有状态要么在镜像里，要么在挂载卷/外部数据库里。

### 2. Dockerfile 最小例子

```dockerfile
FROM node:20-alpine          # 基础箱：带 node 的最小 Linux
WORKDIR /app                 # 进箱后的工作目录
COPY package*.json ./        # 先拷依赖清单（为了缓存）
RUN npm ci --omit=dev        # 装依赖（这层没变就不重跑，构建提速的关键）
COPY . .                     # 再拷代码
EXPOSE 3000                  # 声明端口（只是说明书，不真开端口）
CMD ["node", "server.js"]    # 容器启动时跑什么
```

顺序有讲究：**依赖清单先拷、代码后拷**——代码天天改，依赖不常变，这样 `RUN npm ci` 那层一直命中缓存。

### 3. 把一个 Node demo 容器化的完整流程

1. 项目根目录写 `Dockerfile`（上面那份）；
2. 写 `.dockerignore`：`node_modules`、`.git`、`*.log` 不进箱；
3. `docker build -t demo:1.0 .` 构建镜像；
4. `docker run -d -p 3000:3000 --name demo demo:1.0` 跑起来（`-p 宿主端口:容器端口`）；
5. `curl http://localhost:3000` 验证；
6. 多服务（如 demo + 数据库）写 `compose.yml`，交付变成：**克隆仓库 → `docker compose up -d` → 完成**——这就是「别人机器上一条命令跑起来」的验收形态。

## ASCII 图（至少一张：架构/流程/目录结构）

图 1：三件套关系 + 分层

```
Dockerfile（说明书）                compose.yml（配载单）
        │ docker build                    │ docker compose up -d
        ▼                                 ▼
┌─────────────────── 镜像（只读）──────────────────┐
│ 层4: COPY server.js      ◄── 代码变了只重建这层   │
│ 层3: COPY package.json                           │
│ 层2: RUN npm ci         ◄── 依赖不变就用缓存     │
│ 层1: FROM node:20-alpine                         │
└──────────────────┬───────────────────────────────┘
                   │ docker run（每个容器独立可写层）
        ┌──────────┴──────────┐
        ▼                     ▼
  容器 A: web (:3000)    容器 B: db (:5432)   ← compose 里服务名即主机名
  0.0.0.0:3000->3000     内网互通，web 连 "db" 不连 localhost
```

图 2：容器化交付的目录结构

```
projects/devops/demo/
├── Dockerfile          ← 装配说明书
├── compose.yml          ← 多容器配载单
├── .dockerignore        ← 不进箱的名单
├── package.json
├── package-lock.json    ← npm ci 的前提，必须提交
└── server.js
```

## 例题（≥2 个，带命令→输出）

### 例题 1：构建镜像——从 Dockerfile 到镜像列表

```bash
$ docker build -t demo:1.0 .
[+] Building 12.4s (10/10) FINISHED
 => [internal] load build context
 => [3/7] RUN npm ci --omit=dev                         ← 命中缓存会显示 CACHED
 => [7/7] COPY . .
 => exporting to image
$ docker images demo
REPOSITORY   TAG    IMAGE ID     CREATED         SIZE
demo         1.0    3f9a7c2e1b   12 seconds ago  186MB
```

### 例题 2：跑容器——端口映射 + 验证

```bash
$ docker run -d --name demo -p 3000:3000 demo:1.0
a1b2c3d4e5f6
$ curl http://localhost:3000/api/hello
{"msg":"hello from container"}
$ docker ps
CONTAINER ID   IMAGE      STATUS                    PORTS
a1b2c3d4e5f6   demo:1.0   Up 4 seconds (healthy)    0.0.0.0:3000->3000/tcp
```

### 例题 3：compose 一条命令起全套

```bash
$ docker compose up -d
[+] Running 3/3
 ✔ Network demo_default   Created
 ✔ Container demo-db-1    Started
 ✔ Container demo-web-1   Started
$ docker compose ps
NAME           STATUS
demo-db-1      running (healthy)
demo-web-1     running
```

`compose.yml` 最小形态（web 连 db 用**服务名**当主机名）：

```yaml
services:
  web:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://user:pass@db:5432/demo
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: pass
```

## 常见坑（≥3 条）

1. **`-p` 左右写反**：`-p 宿主端口:容器端口`。写成 `3000:3000` 反了还能碰巧对上，换成 `8080:3000` 写反就彻底懵——记法：**左边是外面的世界，右边是箱子里面**。
2. **`EXPOSE` 当成开端口**：它只是给人看的说明书，真正发布端口靠 `-p` / compose 的 `ports`。
3. **忘了 `.dockerignore`**：把宿主的 `node_modules` 拷进镜像——构建慢一个量级，还把 Mac arm64 的原生模块带进 amd64 服务器，运行时直接 `MODULE_NOT_FOUND`。原则：**依赖永远在容器内 `npm ci`，不从宿主带**。
4. **在容器里改代码以为生效**：镜像只读，`docker exec` 进去改的东西一删容器就没。改代码 = 改源文件 → 重新 `docker build`。
5. **compose 里连数据库写 `localhost`**：容器里的 localhost 是它自己。web 容器要连 db 容器，必须写服务名 `db`（compose 自动配的 DNS）。

## 自检 3 问（文末 <details> 折叠附答案）

1. 镜像、容器、compose 三者关系用「集装箱」类比怎么说？哪个是只读的？
2. 交付一个 demo 时，别人机器上「一条命令」是哪条？这条命令依赖你交付哪两个文件？
3. `docker run -p 8080:3000` 之后，访问本机哪个端口能打到容器的 3000？

## 对应路线

- **ROADMAP 运维路径第 2 步**（阶段 C · 第 15-16 周）：Docker 三件套——跟着 [Docker Learn 学习路径](https://docs.docker.com/learn/paths/) 的 containers 路径跑（从 "Get started with Docker containers" 进），动手把一个 demo 容器化。
- 本课验收：**别人机器上一条命令跑起来**。
- 通向毕业检验：毕业产出 = `projects/devops/` 一个上线的容器化 demo + `notes/devops/` 部署 runbook——**别人照 runbook 能把你的项目跑起来**。这条验收的物理形态就是「克隆 → `docker compose up -d` → 打开 URL」三步，runbook 写的就是这三步的展开。

<details>
<summary>自检 3 问答案</summary>

1. Dockerfile 构建出**镜像**（封好的箱子，只读），`docker run` 从镜像跑出**容器**（正在跑的箱子，有可写层）；**compose** 是配载单，一次描述并拉起多个容器。只读的是镜像。
2. `docker compose up -d`。依赖交付的 `compose.yml`（多容器怎么摆）和 `Dockerfile`（web 这个箱子怎么造），以及锁版本的 `package-lock.json`。
3. 本机 `8080`。`-p` 左边是宿主端口，右边是容器端口；容器里的 3000 对外以 8080 发放。

</details>

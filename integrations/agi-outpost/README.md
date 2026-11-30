# AGI 前哨导入

把 `notes/` 规范化为 AGI 前哨（`agent-academy`）可同步的 Markdown。脚本只读本仓库，不修改源文件。

## 分类映射

| 本仓库 | AGI 前哨 |
| --- | --- |
| `notes/llm-basics` | `llm` |
| `notes/prompt-engineering` | `prompt` |
| `notes/rag` | `rag` |
| `notes/agent-dev` | `agent` |
| `notes/skills` | `skills` |
| `notes/frontend` | `frontend` |
| `notes/backend` | `backend` |
| `notes/devops` | `ops` |
| `notes/fullstack` | `fullstack` |
| `notes/cs-foundation` | `cs`（需 `--include-cs`） |

## 用法

```bash
node integrations/agi-outpost/import.mjs \
  --out /path/to/agent-academy/content/notes

node integrations/agi-outpost/import.mjs \
  --out /path/to/agent-academy/content/notes \
  --include-cs

node integrations/agi-outpost/import.mjs --dry-run
```

参数：

- `--repo <dir>`：仓库根目录，默认脚本上两级。
- `--out <dir>`：输出目录，默认 `./out`。
- `--include-cs`：把 `cs-foundation` 输出到 `cs/`。
- `--dry-run`：只打印数量，不写文件。

## 输出约定

- 每个文件补 frontmatter：`title`、`summary`、`date`、`tags`；
- 原正文保留，应用同步时会去掉与标题重复的 H1；
- `plans/`、`weeks/`、`projects/` 不进入笔记输出；
- 导入后到应用工作区执行 `npm run sync`，写入 `note` 表。

## 边界

- 不删除目标目录里的旧文件；应用侧按 `path` 对比后自行删除已移除的笔记；
- 不调用平台接口，不依赖网络；
- 不覆盖 `notes/` 源文件。
---
id: codex-cli-exec-reasoning-options
title: "Codex CLI 预发行怎么设置推理强度：用 exec 帮助核对 --effort 在本地与 Cloud 的参数边界"
seo_title: "Codex CLI 预发行怎么设置推理强度：用 exec 帮助核对 --effort 在本地与 Cloud 的参数边界"
description: "在含新参数的 Codex CLI 预发行中，分清 --effort、--verbosity 和 --reasoning-summary 会改变什么，并用版本、命令帮助以及本地与 Cloud 的检查步骤判断当前构建是否支持。"
lede: "先查看当前二进制的帮助。预发行中 --effort 可用于本地和 Cloud exec；回答详略与推理摘要参数只在本地使用。"
url: /guides/codex-cli-exec-reasoning-options
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 参考
source_tag: 官方功能
entry_tags: ["CLI", "Cloud"]
difficulty: 进阶
order: 50
author: CodexGuide
contributors: ["CodexGuide"]
date_published: 2026-12-17
date_modified: 2026-12-17
verified_on: 2026-12-17
tested_cli_version: 0.180.0-alpha.2
official_ref: https://github.com/openai/codex/pull/68370
keywords: ["Codex CLI --effort", "codex exec --verbosity", "codex exec --reasoning-summary", "Codex Cloud 推理强度", "Codex CLI 预发行"]
related: ["model-reasoning-effort", "codex-cli-commands-cheatsheet", "codex-exec-json-events-0-178"]
howto: true
---

# Codex CLI 预发行怎么设置推理强度：用 exec 帮助核对 --effort 在本地与 Cloud 的参数边界

如果 CI 脚本和本机装的 Codex CLI 不是同一个版本，先看脚本实际调用的二进制。OpenAI 在预发行 `0.180.0-alpha.2` 加入了 `--effort`：可以在本地 `exec` 指定推理强度，也可以在新建 Cloud 线程时指定。稳定版 `0.178.0` 不识别这个参数。

> 核对范围：2026-12-17 在 macOS（Apple 芯片）、独立且未登录的 Codex 配置中，对照官方 `0.180.0-alpha.2` 二进制和 `0.178.0` 的帮助及参数拒绝行为。未提交真实 Cloud 任务，也没有测量输出质量或用量。预发行的三个参数分别以 OpenAI [#68370](https://github.com/openai/codex/pull/68370)、[#68374](https://github.com/openai/codex/pull/68374) 和 [#68378](https://github.com/openai/codex/pull/68378) 的实现与测试为依据。

## 先检查实际执行的二进制

在将要运行脚本的终端或 CI 环境执行：

```bash
command -v codex
codex --version
codex exec --help
codex review --help
```

在 `exec --help` 里寻找 `--effort <LEVEL>`。预发行同时在 `exec resume --help`、`exec fork --help` 和 `review --help` 中列出这个参数。帮助里同时出现 `--cloud` 和某个选项，并不说明两者能组合；例如 `--verbosity` 会先通过参数名称检查，再因 Cloud 模式而被拒绝。

## 本地和 Cloud 怎么传 `--effort`

| 执行路径 | 检查点 |
| --- | --- |
| 本地 `exec`、`review` | 把参数直接传给子命令。模型支持哪些推理强度还要看所选模型；这不是指定模型的开关。 |
| 远程 app server：`exec --remote` | [上游测试](https://github.com/openai/codex/pull/68370)表明，显式 `--effort` 优先于旧的 `-c model_reasoning_effort=…`。核对本地 CLI 和远程服务端的版本，不只看客户端打印出的帮助。 |
| Cloud：`exec --cloud` | 接受 `low`、`medium`、`high`。上游测试检查首轮请求携带该值，并随线程保存；换到旧 Cloud 线程时，不要假定所有参数都沿用新建线程的规则。独立的 `codex review` 不是这里的 Cloud 入口。 |

已经登录、并在练习仓库或授权的 Cloud 环境中时，可以把同一句只读提示分别交给两个入口：

```bash
codex exec --effort high '只读检查项目的测试入口，不修改文件。'
codex exec --cloud --env "$ENV_ID" --effort high '只读检查项目的测试入口，不修改文件。'
```

`ENV_ID` 要换成你实际有权限使用的已保存环境。第二条会创建真实 Cloud 任务。如果只想验证参数分界，可在空配置里运行 `codex exec --cloud --effort invalid`。预发行报告 `Unsupported --effort level for --cloud. Try low, medium, or high.`；稳定版 `0.178.0` 报告 `unexpected argument '--effort'`。这个对照只检查本地的参数校验，不证明 Cloud 登录、模型或仓库可用。

## 回答详略和推理摘要有独立的本地选项

- `--verbosity low|medium|high` 调整支持该参数的模型的**回答详略**，不会替代 `--effort`。例：`codex exec --verbosity low '列出测试入口，不修改文件。'`。
- `--reasoning-summary auto|concise|detailed|none` 调整**推理摘要**设置。旧线程恢复时默认沿用保存的摘要设置；需要覆盖时，可用 `codex exec resume --reasoning-summary concise "$THREAD_ID" '继续做只读检查。'`。它不是原始内部推理的访问入口。

在预发行实测中，两项与 `exec --cloud` 或 `exec --remote` 组合都会在本地拒绝。另用占位线程 ID 验证了 `codex exec fork --verbosity high` 缺少提示词时会被拒绝；该检查未恢复任何真实线程。

## 稳定版脚本怎么验收

CI 若钉在稳定版 `0.178.0`，不要直接把预发行参数写进生产任务。保留稳定版已有的本地配置；对于 Cloud 脚本，不要假设旧 `-c model_reasoning_effort=…` 会替代新参数，Cloud 拒绝该覆盖正是 [#68370](https://github.com/openai/codex/pull/68370) 要解决的问题。每次更换脚本依赖的版本，先检查 `--version`、各子命令帮助和错误分支，再在已授权的测试环境跑最小任务。

## 参考资料

- OpenAI [稳定版 0.178.0](https://github.com/openai/codex/releases/tag/rust-v0.178.0)和[预发行 0.180.0-alpha.2](https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.2)。预发行页面只有版本名；参数细节来自上述实现与测试。
- [Codex CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)、[Codex 模型与推理强度](../10-配置模型与权限安全/01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)、[JSONL 事件验收](./49-Codex-CLI-0.178-exec-JSONL工具事件警告与失败怎么区分.md)。

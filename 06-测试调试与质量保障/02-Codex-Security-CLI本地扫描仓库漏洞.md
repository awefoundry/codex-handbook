---
id: codex-security-cli
title: "Codex Security CLI 上手：在本地扫描仓库漏洞，核对默认模型与推理强度，再接进 CI"
seo_title: "Codex Security CLI 上手：核对默认模型后再接进 CI"
description: "Codex Security CLI 0.12.0 曾把新扫描默认改成 gpt-6.1-sol 和 high，0.12.1 又改回 gpt-5.6-sol 和 xhigh。本文按 Release 和官方文档说明怎么核对并固定这两项，并保留 0.6.0 的安装与 dry-run 记录。"
lede: "想固定扫描用的模型和推理强度，就在命令或 Action 里写上 --model 和 --effort。不要依赖会随小版本变化的默认值。"
url: /guides/codex-security-cli
status: published
section: guides
category: D-project-dev
topic: 开发、测试与代码协作
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 2
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-25
date_modified: 2026-12-04
verified_on: 2026-12-04
models: [gpt-5.6-sol, gpt-6.1-sol]
official_ref: https://learn.chatgpt.com/docs/security/cli
keywords: [Codex Security CLI, codex-security 0.12, Codex Security 默认模型, cs exploitability, Codex Security GitHub Actions]
related: [codex-security-plugin, codex-security-gitlab-ci, codex-daybreak-blue, codex-gpt-5-6-sol-terra-retirement, codex-github-issue-to-pr, config-toml-guide]
howto: true
faq:
  - q: 0.12.1 的新扫描默认模型和推理强度是什么？
    a: npm-v0.12.1 的 Release 写新扫描再次默认 gpt-5.6-sol 和 xhigh。2026-12-04 的 CLI reference 同样写默认模型 gpt-5.6-sol、默认推理强度 xhigh。同一天未登录的 info --json 和一次 dry-run 也打印这两个值。0.12.0 曾经默认 gpt-6.1-sol 和 high。
  - q: 怎么把默认值固定成 0.12.0 的设置？
    a: 0.12.1 的 Release 写：传 --model gpt-6.1-sol --effort high，或设置等价的 SDK / Action 输入。2026-12-04 的 GitHub Actions 文档把对应输入写成 model 和 effort。
  - q: 退出码 0 是不是表示仓库没有漏洞？
    a: 不是。CLI reference 写退出码 0 不表示每个文件都被审过，覆盖缺口不改变退出码。要看 scan-manifest.json 里的 scan.review，以及 scans show。0.6.0 记录里的 coverage.json 不是 0.12.1 文档列出的结果文件。
  - q: cs exploitability 为什么直接运行会说未知命令？
    a: 0.12.1 包内文档写，要先设置 CODEX_SECURITY_ENABLE_DEPENDENCY_EXPLOITABILITY=1，实验命令才会出现。未设置时，2026-12-04 的 codex-security exploitability --help 返回 Unknown command。设置之后 --help 能列出 check 和 run。本文没有跑过一次调查。
---

# Codex Security CLI 上手：在本地扫描仓库漏洞，核对默认模型与推理强度，再接进 CI

> 本文在线版：[codexguide.io/guides/codex-security-cli](https://codexguide.io/guides/codex-security-cli)

> 核对依据：2026-12-04 打开的 [Codex Security](https://learn.chatgpt.com/docs/security)、[CLI quickstart](https://learn.chatgpt.com/docs/security/cli)、[CLI reference](https://learn.chatgpt.com/docs/security/cli/reference)、[GitHub Actions](https://learn.chatgpt.com/docs/security/cli/ci/github)、[CLI FAQ](https://learn.chatgpt.com/docs/security/cli/faq)。Release 通过 GitHub API 阅读：[npm-v0.12.0](https://github.com/openai/codex-security/releases/tag/npm-v0.12.0)（2026-12-03T00:52:55Z）、[npm-v0.12.1](https://github.com/openai/codex-security/releases/tag/npm-v0.12.1)（2026-12-03T06:46:54Z）、[action-v0.12.1](https://github.com/openai/codex-security/releases/tag/action-v0.12.1)（2026-12-03T06:51:19Z）。同一天 `npm view @openai/codex-security version` 为 `0.12.1`（该版本 `time` 为 `2026-12-03T06:46:03.660Z`）。Linux、Node.js v22.23.5、Python 3.12.3、独立 `HOME` 与 `CODEX_HOME`、未登录，用 `npm install --ignore-scripts` 把 `@openai/codex-security@0.12.1` 装进临时目录。跑了 `--version`、`info --json`、`--help`、`scan --help`、`scans show --help`，以及一个只有一次提交的演示仓库上的 `--dry-run`。没有登录，没有发起扫描，没有漏洞结果，没有新增图片。0.6.0 的输出仍标明是 2026-10-25 的记录。

## 先说结论：这次更新改了什么、谁要重新核对 CI

2026-12-03 连续发布了两版，默认值改了两次：

| 版本 | 发布时间（GitHub API） | 新扫描的默认值 |
|---|---|---|
| npm-v0.12.0 | 2026-12-03T00:52:55Z | `gpt-6.1-sol`，推理强度 `high` |
| npm-v0.12.1 | 2026-12-03T06:46:54Z | 改回 `gpt-5.6-sol`，推理强度 `xhigh` |

0.12.1 的 Release 写：想保留 0.12.0 的设置，就传 `--model gpt-6.1-sol --effort high`，或设置等价的 SDK / Action 输入。没有写上这两项的 CI，会跟着你装到的小版本走。

还要重新看的人：

- 工作流没有写 `model` 和 `effort`，并在 12 月 3 日升过 0.12.0 或 0.12.1。
- 用 0.12.0 的文件 profile 发起过扫描、之后还要恢复。0.12.1 写：profile 省略的设置不再恢复成原来的默认值，恢复时要核对模型和强度。
- 在读 `scan.sealedAt` 或 `coverage.json` 的脚本。0.12.0 起完成时间改为 `scan.completedAt`；0.8.0 的 Release 已经写新扫描不再写 `coverage.json`。

Codex 产品选择器里的 GPT-5.6 Sol 下线是另一件事，见 [Codex 下线 GPT-5.6 Sol 和 Terra](../10-配置模型与权限安全/34-Codex下线GPT-5.6-Sol和Terra-12月23日旧线程自动切换与提前迁移.md)。本文不推断扫描默认值为什么在同一周仍然是 `gpt-5.6-sol`。

本地交互式看结果用插件，见 [Codex Security 插件](../09-MCP与外部工具/20-Codex-Security插件-Security工作台扫描本地仓库与修复验证.md)。GitLab 流水线见 [接入 GitLab CI](./04-Codex-Security接入GitLab-CI-先跑只扫描流水线再配扫描档位门禁与修复合并请求.md)。

## 先选对入口

2026-12-04 的总览页把入口写成四行。原先文章里的 “Codex Security Cloud” 对不上这一页，下表按当天原文：

| 用法 | 什么时候用 |
|---|---|
| Daybreak Defense Factory | 扫描 GitHub 仓库、看其他工具的发现，并和团队一起看建议的修复 |
| Codex Security 插件 | 在 Codex 里扫描本地仓库，交互式处理发现 |
| Codex Security CLI | 在终端里重复扫描，或加进 CI |
| Codex Security SDK | 在自己的应用或工具里发起扫描、处理结果 |

总览写：用 OpenAI 的推理做扫描时，Daybreak Defense Factory 的 Overview 用来看建议修复和跨仓库的发现。CLI quickstart 写，对话里的扫描用插件，终端里的标准扫描用 CLI。

## 安装前检查环境

CLI quickstart 的前提：

- Node.js 24 或 26，或者从 22.13.0 起的 Node.js 22
- Python 3.10 或更高；用 Python 3.10 时还要安装 `tomli`
- 一部分网络安全请求和受保护的发现需要 [Trusted Access for Cyber](https://chatgpt.com/cyber)

官方安装是：

```bash
npm install -g @openai/codex-security
codex-security --version
```

包提供 `codex-security` 和别名 `cs`。不想全局安装时用 `npx @openai/codex-security --version`。

2026-12-04 没有用全局安装。在独立 `HOME` 里执行 `npm install --ignore-scripts @openai/codex-security@0.12.1` 后，本地二进制 `--version` 和 `cs --version` 都打印：

```text
0.12.1
```

2026-10-25、0.6.0 当时的记录：那台机器上的 Node.js 20 不满足要求，换成 Node.js 24.22.1 后装上，`--version` 打印 `0.6.0`。那段输出不要当成 0.12.1。

`info --json` 看 SDK、捆绑插件和当前解析出的模型。2026-12-04 未登录时的字段包括：

```text
sdkVersion: 0.12.1
bundledPluginVersion: 0.1.95
cliVersion: 0.12.1
codexVersion: 0.172.0
model: gpt-5.6-sol
reasoningEffort: xhigh
```

`bundledPluginVersion` 这一行和 2026-10-25、0.6.0 当时记录里的 `0.1.95` 相同。本文只记录两次输出都是这个字符串，不说明插件正文没有变过。

0.12.1 的 `--help` 把 `cs` 标成别名。列出的扫描和结果命令包括 `scan`、`policy`、`validate`、`patch`、`verify-fix`、`scans`、`findings`、`classify-severity`、`dedupe`、`suggest-owners`、`import`、`publish`、`export`、`bulk-scan`、`scan-components`、`install-hook`。`exploitability` 默认不在这份列表里，见后面的实验功能一节。

## 默认模型与推理强度怎么核对和固定

三处在 2026-12-04 说的是同一组 0.12.1 默认值：

- CLI reference 的 `--model`：OpenAI 默认 `gpt-5.6-sol`。`--effort` 默认 `xhigh`，可用值取决于模型和提供商。
- `scan --help`：`--model` 写着 OpenAI default `gpt-5.6-sol`，`--effort` 写着 default `xhigh`。
- 上面的 `info --json`，以及演示仓库的 dry-run。

0.12.0 的 Release 写过相反的默认值，并说要留在旧设置就传 `--model gpt-5.6-sol --effort xhigh`。0.12.1 把这句话倒了过来。升级笔记还写：恢复一个在 0.12.0 上用文件 profile 发起的扫描时，要核对模型和强度，因为 profile 没写的项不再被填回当时的默认值。

想固定，就在每次扫描上写明，不要只靠默认值：

```bash
npx @openai/codex-security scan . --model gpt-6.1-sol --effort medium
```

这行是 CLI reference 的示例，用来说明参数位置，不是本文跑过的扫描。参考页还写，模型和强度会原样传给 Codex，不支持的组合会返回错误，不会自动换一个模型。

要用 Codex 的文件 profile 时，参考页写把设置放在 `$CODEX_HOME/review.config.toml`，再用 `--codex "profile='review'"` 选中。显式的扫描参数覆盖 profile，profile 覆盖扫描器默认值。加上 `--dry-run --verbose` 可以在开扫之前看解析出来的模型和强度。本文的 dry-run 没有加 `--verbose`。

Daybreak Blue 的写法在 quickstart 里：账号已经有权限时，给扫描命令加上 `--model gpt-5.6-sol --cyber-access-program daybreak_blue`。参考页写这个参数的取值是 `standard`、`daybreak_blue` 或 `daybreak_red`。设置模型和计划并不等于已经获准使用，申请和排障见 [Daybreak Blue](../10-配置模型与权限安全/10-Codex-Daybreak-Blue申请开启与排障.md)。

## 登录

quickstart 的本机登录：

```bash
npx @openai/codex-security login
```

没有浏览器时，工作区允许的话加 `--device-auth`。设备码被关掉时，quickstart 指向仓库里的 SSH 转发说明。CI 不走这套登录，而是把密钥放进环境变量。参考页写可以设置 `OPENAI_API_KEY` 或 `CODEX_API_KEY`。

`--auth` 的三个值仍是 `auto`（默认）、`chatgpt` 和 `api-key`。FAQ 写：环境里有 API key 时，自动模式会优先用这把 key，即使 ChatGPT 登录已经成功。想让已保存的登录成为自动选择，按 FAQ 先去掉环境里的 key。

2026-10-25、0.6.0 当时的记录：没有登录也没有 API key 时，扫描在准备阶段停下，退出码 2，提示 `No credentials were found`，并建议 `codex-security login`。2026-12-04 没有复现这条报错。

## 选择扫描范围

`scan --help` 写仓库参数默认是当前目录。范围最多选一种：`--path`、`--diff` 或 `--working-tree`。

| 参数 | 2026-12-04 帮助文本里的含义 |
|---|---|
| 不加范围参数 | 扫描仓库 |
| `--path` | 只扫给定路径，可重复 |
| `--diff REF` | 扫描从这个 ref 到 `--head` 的已提交改动；`--head` 必须等于当前检出的提交，默认 `HEAD` |
| `--working-tree` | 对照 `--base`（默认 `HEAD`）看已暂存和未暂存的改动 |
| `--mode deep` | 深度扫描。quickstart 的下一张表把它指向参考页的深度扫描一节 |

参考页的示例：

```bash
npx @openai/codex-security scan . --diff origin/main
```

深度扫描的 `--workers`、`--subagents`、`--stop-after-no-new`、`--max-discovery-runs` 仍在 `scan --help` 里，帮助文本写的默认值依次是 4、3、4、40。先用标准模式跑通。

## 先跑 dry-run

quickstart 写：dry-run 确认本地输入，不开始扫描、不加载凭据、不检查插件的 Python。参考页还写它会检查知识库文件。

2026-12-04 的命令是一个只有 `app.py` 和一次提交的临时仓库，输出目录在仓库外。退出码 0。标准输出：

```text
dryRun: true
repository: /tmp/codex-sec-demo
target:
  kind: repository
  paths: []
mode: standard
outputDir: /tmp/codex-sec-out
authentication:
  method: stored_credentials
  verified: false
model: gpt-5.6-sol
reasoningEffort: xhigh
```

标准错误是 `Validating scan inputs` 和 `Preflight complete`。这次没有写出扫描结果目录，也没有发现列表。`verified: false` 与“dry-run 不验证凭据”一致。

2026-10-25、0.6.0 当时的记录用的是 `/tmp/demo/shop-api`，dry-run 同样打印 `model: gpt-5.6-sol` 和 `reasoningEffort: xhigh`。当时还记录了两类退出码 2：输出目录放在仓库里面，以及 `--diff HEAD~1` 在只有一个提交时找不到 ref。2026-12-04 没有重跑这两条失败命令。参考页仍然写输出目录必须在被扫描目录和它所在的 Git 工作区之外，并给出 `--archive-existing` 用来保留旧结果。

## 结果放在哪里、怎么读

不传 `--output-dir` 时，quickstart 写 CLI 使用它的持久状态目录。2026-12-04 的 dry-run 把 `stateDirectory` 打在了这次 `CODEX_HOME` 下面的 `state/plugins/codex-security`。结果里可以有源码片段和漏洞细节，目录权限要单独管。

2026-12-04 的 CLI reference 列出的完成扫描目录是：

```text
<scan-directory>/
├── scan-manifest.json
├── findings.json
├── report.md
├── threatmodel.md          # 有保存时才有
├── artifacts/
└── exports/
    └── results.sarif       # 生成了才有
```

这里没有 `coverage.json`。0.8.0 的 Release 写过：新扫描不再写 `coverage.json`，读取方改看 `scan-manifest.json` 里的 `scan.review`。0.12.0 又写：完成时间字段是 `scan.completedAt`，不要再要求 `scan.sealedAt`；新的读取方可以读旧扫描。2026-10-25 文章里的 `coverage.json` 表只属于当时的文档和 0.6.0 记录。

参考页写：读 `scan.status` 看有没有完成，读 `scan.scope` 看配置的范围，读 `scan.review.excludedPaths` 看审查期间记下的排除项。一次完成的扫描仍然可能留下范围内但未审的文件。退出码 0 不表示每个文件都审过，覆盖缺口也不改变退出码。

`findings.json` 在参考页的表里包括编号、严重级别、置信度、位置、证据、验证、数据流、可达性和修复建议。`report.md` 是给人读的报告。quickstart 写标准扫描、深度扫描和 diff 扫描会在有威胁模型时把它和结果一起保存，并用下面的命令导出，不需要登录或再调一次模型：

```bash
npx @openai/codex-security export "$SCAN_DIR" \
  --artifact threat-model --output "$SCAN_DIR/exports/threatmodel.md"
```

没有保存过威胁模型时，`export` 会返回错误。本文没有扫描，没有这份文件。

## 托管 diff 扫描

0.12.0 的 Release 写：对一次干净的 head 检出运行 `cs scan --diff REF --host`。托管方可以用 `baseRevision` 指定基线提交，用 `scope.excludePaths` 排除文件或目录。发送这些新字段之前，先升级托管端的 CLI。细节放在该版本指向的 hosted scan protocol。0.12.1 补了一句：托管扫描会先挂到执行线程上，再保存草稿发现。

2026-12-04 的 `scan --help` 能看到 `--host`：通过 JSON-RPC 的标准输入输出跑扫描，可以单独用，也可以配 `--diff REF`，diff 的 head 由宿主提供。帮助文本里的 `--exclude-path` 是另一项，写的是排除仓库内的字面路径，可以重复。本文不把这个本地参数写成托管协议里的 `scope.excludePaths`。

CLI reference 的扫描参数表里没有 `--host`。以帮助文本和 0.12.0 Release 为准，本文没有运行 `--host`。

0.12.0 还写：diff 扫描有时会在 Git 列出变更文件之前停住，这一版做了修复。本文没有一份会触发那个问题的仓库，没有复测修复。

## `cs scans show` 覆盖范围

quickstart 的查看命令是：

```bash
npx @openai/codex-security scans list "$REPOSITORY"
npx @openai/codex-security scans show SCAN_ID
```

参考页写 `scans show` 显示一次已保存扫描的结果和配置，`--show-linked-findings` 会带上早前扫描的关联发现。未完成的工作还可以看 `scans logs`。被打断的深度扫描在符合条件时可以用 `scans resume` 继续。

0.12.0 的 Release 另写了一句覆盖范围：`cs scans show` 会把范围内的文件和已经完成的审查任务分开，并列出延后的路径以及记录下来的原因。2026-12-04 的 `scans show --help` 只写 “Show the results and saved configuration for a scan”，没有把这句覆盖范围展开。没有已保存的扫描，所以没有对照真实输出。

2026-10-25、0.6.0 当时的记录：还没有任何扫描时，`codex-security scans list` 打印 `scans: []`。

## 实验功能：依赖可利用性调查

这是实验功能。0.12.0 的 Release 写：`cs exploitability check` 把检出的代码和可选的调用栈合成每个漏洞一条独立复核过的结果，报告里列出支撑调用和未决问题。托管 agent 可以用 `cs exploitability run skill` 的说明提交自己的评估，报告把复核状态记为 `not_reviewed`。

0.12.1 把它标成破坏性变更：

- 新的调查从原始 v2 栈捕获开始，命令是 `cs exploitability run init --analyzer-input stacks=PATH`。
- 独立的 `--dependency-trace` 模式、保存的栈数据包和旧的 SDK 端点类型已移除。
- 用 `run record-observations` 追加捕获，用 `run draft` 在定稿前查看调查。
- 读报告的一方使用 `analyses[].coverage.observations`，并把每个 `assessmentId` 对到发现或处置的 `conclusionClaim.id`。

0.12.1 安装包里的 `docs/dependency-exploitability.md` 写，要先在 shell 里打开实验命令：

```bash
export CODEX_SECURITY_ENABLE_DEPENDENCY_EXPLOITABILITY=1
```

2026-12-04 的核对：不设置这个变量时，`codex-security exploitability --help` 返回 `Unknown command exploitability`。设置之后，`--help` 列出 `exploitability`，子命令帮助里有 `check` 和 `run`；`run --help` 列出 `init`、`record-observations`、`draft` 等子命令。没有对任何 CVE 或仓库执行 `check`。

0.11.0 的 Release 开头写过两种可选调查：依赖公告是否适用于你的代码，以及请 AWS Continuum 在已部署环境里评估代码发现。0.12 改的是后一条依赖调查的做法，本文不把 0.11 的命令原样留作当前步骤。

## 退出码和费用

参考页的退出码：

| 退出码 | 含义 |
|---|---|
| `0` | 扫描或批量任务完成并通过严重级别策略，或其他命令成功 |
| `1` | 达到设定的严重级别，或 `verify-fix` 报告仍未修好且没有不确定结果 |
| `2` | 输入、执行、结果完整性、必需输出或导出失败 |
| `130` | Ctrl-C |
| `143` | SIGTERM |

默认只出报告。CI 里要按严重级别失败时，参考页的示例是 `--fail-on-severity high`。`--max-cost USD` 是估算阈值，不是硬上限，已经发出的请求可能略超。

## 接进 GitHub Actions

2026-12-04 打开的 GitHub Actions 页，示例仍然钉在 **action-v0.9.1**，不是 action-v0.12.1。每周扫描默认分支的扫描步骤按该页原文：

```yaml
- name: Scan the repository
  id: security
  uses: openai/codex-security@a98b35d7eef9f85c298c86229445bb64ac427aaf # action-v0.9.1
  with:
    scope: repository
    model: gpt-5.6-sol
    # For approved Daybreak Blue access, uncomment the next input.
    # cyber-access-program: daybreak_blue
    effort: high
    fail-on-severity: none
    upload-artifacts: "true"
  env:
    OPENAI_API_KEY: ${{ secrets.CODEX_SECURITY_API_KEY }}
```

同一页把检出钉在 `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1`，注释是 v7.0.1，并要求 `persist-credentials: false`。密钥名是仓库 Actions secret `CODEX_SECURITY_API_KEY`，映射到步骤里的 `OPENAI_API_KEY`。完整工作流以该页为准。

这页示例里的 `effort: high` 和 0.12.1 CLI 的默认 `xhigh` 不是同一个值。示例是显式传入，不会偷偷变成 CLI 默认。

action-v0.12.1 的 Release 只有安装行，没有重写输入名：

```yaml
uses: openai/codex-security@2e6d19b5bebe2a1181e33976a07bbd8ceedba197 # action-v0.12.1
```

它安装 `@openai/codex-security@0.12.1`。若改用这一行，又想要 0.12.0 的 `gpt-6.1-sol` 和 `high`，按 npm-v0.12.1 的说法设置等价 Action 输入。同一天的文档页把这两个输入叫做 `model` 和 `effort`。本文没有改写文档页没出现的输入名，也没有在 GitHub 上跑这个 Action。

文档页还写了这些边界，和 0.6.0 文章里的注意点一致，但提交哈希改成上面的值：

- 从 `fail-on-severity: none` 开始，先出报告，再考虑 `high`。
- PR 工作流在文档页里是指向 `a98b35d7eef9f85c298c86229445bb64ac427aaf` 那一次提交的示例文件，不是把整份 YAML 嵌在文档正文里。
- 跳过的 job 不代表做过审查。GitHub 会把按条件跳过的必需检查当成成功。文档页的 “Require a successful, completed scan” 用单独的 `security-gate` job 要求 `scan-status` 为 `completed`。
- 只在信任的仓库和 PR 上跑。扫描使用 runner 的本地权限，不会停下来等审批。
- 自托管 runner 和容器里，文档页要求可用的沙箱、Linux x64、Node.js 24，以及 Python 3.11 或更高。这和 CLI quickstart 允许 Node.js 22.13 起不是同一句话。

## 扫描以本机权限运行

2026-12-04 的 reference 和 2026-10-25 文章里的说法不一致，以 reference 为准：

CLI 和 SDK 扫描使用本机操作系统权限。扫描 profile 允许读本地文件系统，并写到工作区根。执行审批会被自动复核，并可能为某一次操作授予额外权限。要拒绝这些请求，参考页写使用 `--codex 'approval_policy="never"'`，或在 SDK 里设置 `codexOverrides.approval_policy: "never"`。宿主和网络限制仍然生效。

旧文写“审批策略固定为 never，`--codex` 不能改它”。那不是这一版 reference 的原文。

扫描进程仍会继承环境变量，包括与扫描无关的令牌。quickstart 和 reference 都建议开扫前去掉无关凭据。

0.12.0 的升级说明还有一条：CLI 和 SDK 改为依赖状态目录和输出目录本身的权限。读权限能看到保存的令牌和发现，写权限能改暂存的插件代码和报告。升级前确认只有受信任的账号能访问这些目录。

## 0.6.0 当时新增过什么

下面只属于 [0.6.0 发布说明](https://github.com/openai/codex-security/releases) 的记录，不是 0.12.1 的功能列表：

- 可以导入 Wiz、Snyk Open Source、Semgrep Code、Endor Labs 的报告
- `classify-severity` 可以用 `--runs` 指定 1 到 10 次独立评估，默认 3 次
- `scan --owner-suggestions` 在支持的 Git 扫描之后另写一份负责人建议，不自动分配
- `patch --host` 和 `verify-fix --host` 提供托管修复

0.12.1 的 `--help` 仍然有 `classify-severity`、`suggest-owners`、`patch` 和 `verify-fix`。本文没有跑这些命令，不把 0.6.0 的参数说明写成已经再次核对。

0.12.0 另外写了可以用 `cs publish findings` 导入 Tenzai Test 导出，并在本地工作台保留它的身份和运行证据。本文没有样例文件，没有执行导入。同一版还移除了内置的 `cheaperinference` 预设；要换提供商就另选模型和配置。

## 推荐的上手顺序

1. 确认 Node.js 和 Python 版本，安装后跑 `codex-security --version` 和 `info --json`，看 `model` 和 `reasoningEffort`。
2. 需要固定时加上 `--model` 和 `--effort`，先 `--dry-run`。
3. 本机登录或在 CI 里配置 `CODEX_SECURITY_API_KEY`。不要在没有账号的环境里期待扫描结果。
4. 先扫一个目录或一段 diff，同时看 `report.md` 和 `scan-manifest.json` 的 `scan.review`。
5. CI 先用文档页里的 `fail-on-severity: none`。若把 Action 指到 action-v0.12.1，把 `model` 和 `effort` 写成你要锁定的值。

## 参考资料

- [Codex Security 总览](https://learn.chatgpt.com/docs/security)
- [Codex Security CLI](https://learn.chatgpt.com/docs/security/cli)
- [CLI reference](https://learn.chatgpt.com/docs/security/cli/reference)
- [Run Codex Security in GitHub Actions](https://learn.chatgpt.com/docs/security/cli/ci/github)
- [CLI FAQ](https://learn.chatgpt.com/docs/security/cli/faq)
- [npm-v0.12.0](https://github.com/openai/codex-security/releases/tag/npm-v0.12.0)
- [npm-v0.12.1](https://github.com/openai/codex-security/releases/tag/npm-v0.12.1)
- [action-v0.12.1](https://github.com/openai/codex-security/releases/tag/action-v0.12.1)

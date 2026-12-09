---
id: codex-sdk-typescript-python
title: Codex SDK 入门：用 TypeScript 或 Python 在自己的程序里启动、继续和恢复 Codex 线程
seo_title: Codex SDK 入门：TypeScript 与 Python 启动、继续和恢复线程
description: Codex SDK 让你在脚本、内部工具或 CI 里启动线程、多轮继续和按 ID 恢复。本文按 2026-12-09 的官方文档和 0.174.0，讲 TypeScript 与 Python 的安装和用法，并补上 ExternalMessage、不加载历史的恢复和单轮 service tier。
lede: 命令行里的 codex exec 够用时就用它；要在程序里多轮对话、拿结构化结果、按线程 ID 接着干，再上 SDK。
url: /guides/codex-sdk-typescript-python
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 17
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-27
date_modified: 2026-12-09
verified_on: 2026-12-09
tested_cli_version: 0.164.0
official_ref: https://learn.chatgpt.com/docs/codex-sdk
keywords: [Codex SDK, "@openai/codex-sdk", openai-codex Python, Codex 编程调用, Codex 线程恢复, Codex TypeScript, ExternalMessage]
related: [codex-cli-commands-cheatsheet, codex-automation-ci-scheduled-tasks, permissions-sandbox-approvals]
howto: true
faq:
  - q: Codex SDK 有哪些语言？
    a: 官方提供 TypeScript（npm 包 @openai/codex-sdk，需要 Node.js 18+，只在服务端用）和 Python（PyPI 包 openai-codex，需要 Python 3.10+）。2026-12-09 查询时，两边的最新稳定版都是 0.174.0。本文没有用这个版本跑通对话。
  - q: SDK 和 codex exec 有什么区别？
    a: 2026-12-09 读到的 @openai/codex-sdk@0.174.0 发行文件仍会启动 codex exec --experimental-json，再把 JSONL 事件转成对象。它管理线程 ID、多轮继续、流式事件和结构化输出。只跑一次命令拿结果，codex exec 就够了。本文没有执行这条命令。
  - q: 怎么恢复之前的线程？
    a: 线程保存在 ~/.codex/sessions。TypeScript 用 codex.resumeThread(threadId)，Python 用 codex.thread_resume(thread_id)，然后继续 run。Python 还可以传 include_turns=False，让响应不加载旧轮次，模型仍保留线程上下文。这个参数来自 2026-12-09 的文档和 0.174.0 的包签名，本文没有调用它。
  - q: SDK 用什么登录？
    a: TypeScript SDK 调用本机的 codex CLI，可以沿用本机的登录状态，也可以在 new Codex({ apiKey }) 里传 API Key（SDK 会以 CODEX_API_KEY 传给 CLI）。Python SDK 有 login_api_key、login_chatgpt 和 login_chatgpt_device_code 三个方法。
  - q: 还能用 codex mcp-server 吗？
    a: 不能。官方文档写明 codex mcp-server 命令和独立的 codex-mcp-server 程序已经移除，已有集成请改用 Codex app server。
---

# Codex SDK 入门：用 TypeScript 或 Python 在自己的程序里启动、继续和恢复 Codex 线程

> 本文在线版：[codexguide.io/guides/codex-sdk-typescript-python](https://codexguide.io/guides/codex-sdk-typescript-python)

> 核对依据：2026-12-09 打开的 [Codex SDK](https://learn.chatgpt.com/docs/codex-sdk)。同一天 npm 上 `@openai/codex-sdk` 的 `dist-tags.latest` 是 `0.174.0`，该版本 `time` 为 `2026-12-04T02:11:32.703Z`；包的 `time.modified` 为 `2026-12-09T01:16:59.435Z`，`latest` 没有换成更新的版本号。`package.json` 里依赖 `@openai/codex` `0.174.0`，`engines.node` 为 `>=18`。发行文件 `dist/index.js` 仍包含 `exec` 和 `--experimental-json`，并在传入 `apiKey` 时设置 `CODEX_API_KEY`。PyPI 上 `openai-codex` 的 `0.174.0` 上传时间为 `2026-12-04T02:17:04.270536Z`，`requires_python` 为 `>=3.10`，依赖 `openai-codex-cli-bin==0.174.0`。同一天阅读了这个 wheel 里的公开签名，没有 `pip install`，也没有调用 `thread.run()`。文中的事件流和 `account()` 输出仍是 2026-10-27、未登录环境下的记录，对应的包版本是当时的 npm 0.164.0 和 PyPI 0.163.0。`tested_cli_version` 因此仍写 0.164.0。没有新增图片。

你可能已经在用 `codex exec` 跑脚本了。它适合「给一段提示，拿一次结果」。如果你想在自己的程序里做这些事：

- 同一个任务分几轮做：先规划，确认后再实现；
- 拿到 JSON 结构的结果，直接给下一步程序用；
- 程序重启后，按线程 ID 接着之前的任务继续；
- 边跑边看 Codex 执行了什么命令、改了哪些文件；

就该用 Codex SDK 了。

## SDK、codex exec、App Server 分别什么时候用

| 方式 | 适合 | 说明 |
|---|---|---|
| `codex exec` | 脚本、CI 里跑一次任务 | 命令行，输出文本或 JSONL |
| Codex SDK | 在自己的程序里控制 Codex：多轮、恢复、结构化输出 | TypeScript 和 Python 两个包 |
| Codex app server | 自己做一个完整的 Codex 客户端（登录、历史、审批界面、流式事件） | JSON-RPC 协议 |

官方文档的说法是：自动化编码任务（包括 CI 里的任务）用 SDK；要做自定义客户端、自己处理认证、会话历史和审批，用 app server。

另外，`codex mcp-server` 命令和独立的 `codex-mcp-server` 程序**已经移除**，以前用它做集成的，官方建议改用 app server。

## TypeScript：安装和基本用法

### 安装

```bash
npm install @openai/codex-sdk
```

要求 Node.js 18 或更高，只在服务端使用。2026-12-09 查询时 npm `latest` 是 0.174.0（注册表 `time` 为 `2026-12-04T02:11:32.703Z`），依赖同版本的 `@openai/codex`。本文没有安装这个版本，也没有用它跑通一轮对话。下面代码块里的调用形状与当天的官方文档和 `dist/index.d.ts` 一致。2026-10-27 在 0.164.0 上跑出的事件流保留在后文，并标明日期。

TypeScript SDK 的工作方式是：启动本机的 `codex` CLI，通过标准输入输出交换 JSONL 事件。所以 CLI 能用什么配置、什么登录，SDK 就能用什么。

### 启动线程，多轮继续

```ts
import { Codex } from "@openai/codex-sdk";

const codex = new Codex();
const thread = codex.startThread();

const plan = await thread.run("先不要改代码。分析 CI 失败的原因，给出修复计划。");
console.log(plan.finalResponse);

// 同一个线程继续，Codex 记得上一轮的内容
const result = await thread.run("按计划实现修复，然后运行测试。");
console.log(result.finalResponse);
```

`run()` 返回的对象里有三样东西：

- `finalResponse`：最后的回答文本；
- `items`：这一轮里发生的所有条目（消息、推理、执行的命令、改动的文件、MCP 调用、网页搜索、待办清单、错误）；
- `usage`：token 用量。

### 按 ID 恢复线程

线程保存在 `~/.codex/sessions`。程序重启后，用保存下来的线程 ID 恢复：

```ts
const thread = codex.resumeThread(savedThreadId);
await thread.run("从上次停下的地方继续。");
```

线程 ID 在 `thread.id` 里。0.174.0 的类型注释写明，它在第一轮开始之后才有值。2026-10-27 的未登录输出里，失败那一轮也已经带上了 ID。要在 `run()` 或 `runStreamed()` 开始之后再保存。

### 线程选项：工作目录、沙箱、模型

```ts
const thread = codex.startThread({
  workingDirectory: "/path/to/project",
  skipGitRepoCheck: false,
  sandboxMode: "workspace-write",
  approvalPolicy: "never",
  model: "gpt-6.1-sol",
  modelReasoningEffort: "medium",
  networkAccessEnabled: false,
  webSearchMode: "disabled",
});
```

几个要点：

- **工作目录必须是 Git 仓库**，否则会报错。这是为了让改动可以回退。确实不是仓库时，传 `skipGitRepoCheck: true`。
- `sandboxMode` 可选 `read-only`、`workspace-write`、`danger-full-access`。
- `approvalPolicy` 可选 `never`、`on-request`、`on-failure`、`untrusted`。程序里没人点审批，通常配合沙箱用 `never`，靠沙箱限制范围。
- `model` 写你账号能用的模型。模型名见 [Codex 模型怎么选](../10-配置模型与权限安全/01-Codex模型怎么选-推理强度Low-Medium-High有什么区别.md)。
- `webSearchMode` 在 `@openai/codex-sdk@0.174.0` 的类型定义里是 `disabled`、`cached`、`indexed`、`live`。本文没有在会话里切换过。

权限和沙箱的含义，参考 [Codex 权限、沙箱与审批](../02-核心概念与任务方法/06-权限沙箱与审批-什么时候放行什么时候收紧.md)。

## 流式事件和结构化输出

### runStreamed：边跑边看

`run()` 要等整轮结束才返回。想实时看到进度，用 `runStreamed()`：

```ts
const { events } = await thread.runStreamed("诊断测试失败的原因并给出修复建议");

for await (const event of events) {
  switch (event.type) {
    case "item.completed":
      console.log("item", event.item.type);
      break;
    case "turn.completed":
      console.log("usage", event.usage);
      break;
    case "turn.failed":
      console.error("failed", event.error.message);
      break;
  }
}
```

事件类型有：`thread.started`、`turn.started`、`turn.completed`、`turn.failed`、`item.started`、`item.updated`、`item.completed` 和 `error`。

### 2026-10-27 的记录：未登录时事件流长这样

下面这段是 2026-10-27 在测试机上用当时的 `@openai/codex-sdk` 0.164.0 跑 `runStreamed` 的输出（只读沙箱，测试机没有登录）。2026-12-09 没有用 0.174.0 重跑。输出里的线程 ID 是那次运行生成的，`cf-ray` 和 `request id` 已省略：

```text
EVENT {"type":"thread.started","thread_id":"01a17aee-a80b-7b50-bce7-a3305d43bc64"}
EVENT {"type":"turn.started"}
EVENT {"type":"error","message":"Reconnecting... 2/5 (unexpected status 401 Unauthorized: Missing bearer or basic authentication in header, url: wss://api.openai.com/v1/responses, ...)"}
...
EVENT {"type":"item.completed","item":{"id":"item_0","type":"error","message":"Falling back from WebSockets to HTTPS transport. unexpected status 401 Unauthorized: ..."}}
EVENT {"type":"error","message":"Reconnecting... 1/5 (unexpected status 401 Unauthorized: ..., url: https://api.openai.com/v1/responses, ...)"}
...
EVENT {"type":"turn.failed","error":{"message":"unexpected status 401 Unauthorized: Missing bearer or basic authentication in header, ..."}}
ERROR Error: Codex Exec exited with code 1: ...
thread.id = 01a17aee-a80b-7b50-bce7-a3305d43bc64
```

从这段输出能看出几件事：

1. 第一个事件就是 `thread.started`，带着线程 ID。即使这一轮失败了，`thread.id` 也已经有值。
2. 连接失败时，CLI 先用 WebSocket 重试 5 次，再退回 HTTPS 重试 5 次，期间发出的是 `error` 事件，不是异常。
3. 最后是 `turn.failed`，然后 SDK 抛出异常 `Codex Exec exited with code 1`。所以 `for await` 外面要包 `try/catch`。

看到 `401 Unauthorized`，就是没登录或者 API Key 不对。先在同一台机器上运行 `codex login`，或者给 SDK 传 `apiKey`。

### 结构化输出

给 `run()` 传一个 JSON Schema，Codex 的最终回答会按这个结构返回：

```ts
const schema = {
  type: "object",
  properties: {
    summary: { type: "string" },
    status: { type: "string", enum: ["ok", "action_required"] },
  },
  required: ["summary", "status"],
  additionalProperties: false,
} as const;

const turn = await thread.run("总结仓库当前状态", { outputSchema: schema });
const data = JSON.parse(turn.finalResponse);
```

已经在用 Zod 的项目，可以用 `zod-to-json-schema` 转换，`target` 设为 `"openAi"`。

### 带图片

```ts
const turn = await thread.run([
  { type: "text", text: "描述这两张截图的区别" },
  { type: "local_image", path: "./before.png" },
  { type: "local_image", path: "./after.png" },
]);
```

文字条目会拼成提示词，图片通过 CLI 的 `--image` 传进去。

## TypeScript：登录、环境变量和配置覆盖

### 登录方式

- **沿用本机登录**：SDK 启动的是本机的 `codex` CLI，读同一个 `~/.codex`。在这台机器上 `codex login` 过就能用。
- **传 API Key**：`new Codex({ apiKey: process.env.OPENAI_API_KEY })`。SDK 会把它作为环境变量 `CODEX_API_KEY` 传给 CLI。

### env：不继承环境变量

默认情况下，CLI 继承 Node.js 进程的环境变量。传了 `env` 以后，CLI **只**拿到你给的这些（SDK 自己需要的变量，比如 `CODEX_API_KEY`，会另外加上）：

```ts
const codex = new Codex({
  env: {
    PATH: process.env.PATH!,
    HOME: process.env.HOME!,
  },
});
```

这适合不想把服务进程里的密钥都暴露给 Codex 的场景。忘了带 `PATH` 或 `HOME`，CLI 可能找不到命令或配置。

### 配置覆盖

```ts
const codex = new Codex({
  config: {
    sandbox_workspace_write: { network_access: true },
  },
});
```

`config` 会被展开成多个 `--config key=value` 参数传给 CLI，**不会**改动你的配置文件。不能用点路径表示的键，用 `configOverrides` 直接传 TOML 字符串。

优先级从低到高：`config` < `configOverrides` < `baseUrl` 和线程选项。

`codexPathOverride` 可以指定用哪个 `codex` 可执行文件。

## Python：openai-codex

### 安装

```bash
pip install openai-codex
```

要求 Python 3.10 或更高。2026-12-09 查询时 PyPI 最新稳定版是 0.174.0（上传时间 `2026-12-04T02:17:04.270536Z`）。发布版依赖锁定版本的运行时，0.174.0 的依赖是 `openai-codex-cli-bin==0.174.0`，不需要另外装 CLI。官方文档写：只有故意要改用本机某个 Codex 可执行文件时，才传 `CodexConfig(codex_bin=...)`。想用更新的预发布版，按文档执行 `pip install --pre openai-codex`。本文没有安装 0.174.0。

和 TypeScript 不同，Python SDK 是通过 JSON-RPC 控制本机的 Codex **app server**。

### 基本用法

```python
from openai_codex import Codex, Sandbox

with Codex() as codex:
    thread = codex.thread_start(
        model="gpt-6.1-sol",
        sandbox=Sandbox.workspace_write,
    )
    result = thread.run("先不要改代码。分析 CI 失败的原因，给出修复计划。")
    print(result.final_response)

    result = thread.run("按计划实现修复。")
    print(result.final_response)
```

官方示例用的是 GPT-6.1 Sol，账号里没有这个模型时，去掉 `model` 参数，用你配置里的默认模型。

`run()` 返回的 `TurnResult` 有 `id`、`status`、`error`、`started_at`、`completed_at`、`duration_ms`、`final_response`、`items`、`usage` 这些字段。

已经是异步程序的，用 `AsyncCodex`：

```python
import asyncio
from openai_codex import AsyncCodex

async def main() -> None:
    async with AsyncCodex() as codex:
        thread = await codex.thread_start(model="gpt-6.1-sol")
        result = await thread.run("Implement the plan")
        print(result.final_response)

asyncio.run(main())
```

### 从其他系统传入内容

工具、应用或另一个代理提供内容时，官方文档要求把 `ExternalMessage` 作为 `thread.run()` 或 `thread.turn()` 的**整个输入**。例如：

```python
from openai_codex import ExternalMessage

turn_input = ExternalMessage(tool_name="issue_tracker", content=issue_body)
result = thread.run(turn_input)
```

文档的说法是：这标识出提供问题描述的工具；Codex 把这段描述当作工具输出，优先级低于用户指令和开发者指令。这条消息可以开始一轮，也可以加入一轮正在进行的普通轮次。

0.174.0 wheel 里的类文档写的是：由另一个代理、工具或应用提供的不受信任内容，权限在工具这一层，低于用户和开发者指令。`Thread.run()` 的文档写明它接受和 `turn()` 相同的输入，包括这种外部内容。官方 SDK 页把这一节放在 Python 库下。2026-12-09 读到的 `@openai/codex-sdk@0.174.0` 类型定义里没有 `ExternalMessage`。本文没有构造这条输入，也没有发送。

自带 Codex 可执行文件时，文档写明 `ExternalMessage` 需要 Codex CLI 0.151.0 或更高。使用发布版自带的锁定运行时时，0.174.0 已经高于这个版本号。本文没有替换 `codex_bin`。

### 沙箱预设

| 预设 | 作用 |
|---|---|
| `Sandbox.read_only` | 只读，不能写文件 |
| `Sandbox.workspace_write` | 能读，能在工作区和配置的可写目录里写 |
| `Sandbox.full_access` | 不限制文件系统访问 |

不传 `sandbox` 时，用 app server 配置里的默认值。在 `run()` 里传的 `sandbox` 会对这一轮**和之后的轮次**生效：

```python
with Codex() as codex:
    thread = codex.thread_start(sandbox=Sandbox.workspace_write)
    thread.run("Make the requested change.")
    review = thread.run("Review the diff only.", sandbox=Sandbox.read_only)
```

### 审批模式

0.174.0 的 `Codex.thread_start` 里，`approval_mode` 默认仍是 `ApprovalMode.auto_review`，另一个选项是 `ApprovalMode.deny_all`。`thread_resume` 的同一参数默认是 `None`，恢复时不覆盖原来的审批设置。本文没有调用这两个方法。

### 恢复、分叉和列出线程

```python
with Codex() as codex:
    thread = codex.thread_resume(saved_thread_id)
    thread.run("从上次停下的地方继续。")
```

另外还有 `thread_fork`（从已有线程分出一个新线程）、`thread_list`（按目录、关键词等列出线程）和 `thread_archive`。

### 不加载历史地恢复线程

给 `codex.thread_resume()` 或 `codex.thread_fork()` 传 `include_turns=False`，响应里不加载旧轮次。官方文档写：模型仍然有这个线程的上下文。之后要取回历史时，调用 `thread.read(include_turns=True)`。

0.174.0 的 `thread_resume` 文档写得更具体：`include_turns` 控制的是运行时响应里的历史，不是模型上下文；省略它则保留运行时默认。实现上，传入的布尔值会变成相反的 `exclude_turns`。不传则两边都是 `None`。本文只阅读了这段签名，没有恢复过线程。

Codex CLI 0.166.0 起，用线程保存的模型 provider 恢复。要换 provider 时，调用 `codex.thread_fork(thread_id)`，在新 provider 上从同一段历史继续。

自带 Codex 可执行文件时，在恢复或分叉上显式传 `include_turns` 需要 Codex CLI 0.151.0 或更高。

```python
thread = codex.thread_resume(saved_thread_id, include_turns=False)
result = thread.run("从上次停下的地方继续。")

history = thread.read(include_turns=True)
```

上面的调用形状来自 2026-12-09 的官方文档和包签名。本文没有执行。

### 单轮 service tier

`run()` 或 `turn()` 传 `turn_service_tier`，只影响这一轮新轮次。文档的例子是 `turn_service_tier="default"`，表示这一轮用标准速度。传 `service_tier` 则影响这一轮和之后的轮次。加入一轮已经在进行的轮次时，它的 tier 不变。

自带 Codex 可执行文件时，`turn_service_tier` 需要 Codex CLI 0.151.0 或更高。

```python
result = thread.run(
    "这一轮用标准速度继续。",
    turn_service_tier="default",
)
```

`thread_start` 和 `thread_resume` 另有 `service_tier` 参数，类型是 `str | None`。文档没有列出全部可选值，本文也不补。没有登录，没有发过带这个参数的请求。

### 登录

`Codex` 对象上有三个登录方法：

- `login_api_key(api_key)`：用 API Key；
- `login_chatgpt()`：用 ChatGPT 账号登录；
- `login_chatgpt_device_code()`：设备码登录，适合没有浏览器的服务器。

`account()` 可以查看当前登录状态。2026-12-09 读到的 0.174.0 签名是 `account(self, *, refresh_token: bool = False)`，三个登录方法仍在。官方 SDK 页正文没有再写这一节。本文没有调用它们。

下面是 2026-10-27、当时的包版本、测试机未登录时的输出，2026-12-09 没有重跑：

```python
from openai_codex import Codex

with Codex() as codex:
    print(codex.account())
```

```text
account=None requires_openai_auth=True
```

同一台测试机上，2026-10-27 未登录调用 `codex.models()` 返回的模型 ID 是：`gpt-6.1-sol`、`gpt-6-astra`、`gpt-6-sol`、`gpt-6-luna`、`gpt-5.6-sol`、`gpt-5.6-terra`、`gpt-5.6-luna`、`gpt-5.5`。这是当时那次未登录运行时的列表，不是 2026-12-09 的模型目录，也不代表账号能用哪些模型。0.174.0 的 `models()` 仍在，签名多了 `include_hidden: bool = False`。本文没有再调用。当前选择器里哪些模型还在，见 [Codex 下线 GPT-5.6 Sol 和 Terra](../10-配置模型与权限安全/34-Codex下线GPT-5.6-Sol和Terra-12月23日旧线程自动切换与提前迁移.md)。

## 排错清单

| 现象 | 原因和处理 |
|---|---|
| `401 Unauthorized`，然后 `turn.failed` | 没登录或 API Key 不对。先在同一台机器 `codex login`，或传 `apiKey` / 调 `login_api_key` |
| 提示不是 Git 仓库 | 工作目录要是 Git 仓库；确实不是时传 `skipGitRepoCheck: true` |
| 传了 `env` 后找不到命令或配置 | `env` 不继承进程环境变量，把 `PATH`、`HOME` 带上 |
| 模型不可用 | 模型名写成账号能用的，或者去掉 `model` 用默认值 |
| 旧代码调用 `codex mcp-server` 失败 | 这个命令已移除，改用 app server |

## 相关阅读

- [Codex CLI 命令速查：codex 子命令与启动参数一览](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)
- [Codex 自动化与 CI](../11-自动化与高级工作流/07-Codex自动化与定时任务-从手动流程到稳定执行.md)
- [Codex CLI /presets 预设与内联 /model、/permissions](./15-Codex-CLI-presets预设与内联model-permissions命令.md)
- [Codex 权限、沙箱与审批：什么时候放行，什么时候收紧](../02-核心概念与任务方法/06-权限沙箱与审批-什么时候放行什么时候收紧.md)

## 参考资料

- [Codex SDK - OpenAI](https://learn.chatgpt.com/docs/codex-sdk)
- [TypeScript SDK - openai/codex](https://github.com/openai/codex/tree/main/sdk/typescript)
- [Python SDK - openai/codex](https://github.com/openai/codex/tree/main/sdk/python)
- [openai-codex - PyPI](https://pypi.org/project/openai-codex/)
- [Codex app server - OpenAI](https://learn.chatgpt.com/docs/app-server)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。

---
id: hooks-guide
title: "Codex Hooks 入门（2026-12 更新）：补上后台 async hook、PreModelRequest／PostModelRequest 和过大输出的处理，再写 PreToolUse 与 Stop"
seo_title: Codex Hooks 入门：hooks.json、/hooks 信任、PreToolUse 与 Stop
description: "Codex Hooks 在工具调用、模型请求和回合结束时跑你的脚本。本文说明 hooks.json 放在哪、为什么要先在 /hooks 里信任，并按 2026-12-01 的官方页补上后台 async hook、PreModelRequest 与过大输出的处理。"
lede: "Hooks 是生命周期上的护栏。先放对文件、在 /hooks 里信任，再决定用同步 hook 拦操作，还是用后台 hook 只做记录。"
url: /guides/codex-hooks-guide
status: published
section: guides
category: H-automation
topic: 自动化与多任务协作
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 11
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-01
verified_on: 2026-12-01
official_ref: https://learn.chatgpt.com/docs/hooks
keywords: [Codex Hooks, hooks.json, PreToolUse, Stop hook, async hook, PreModelRequest, /hooks]
related: [plugin-development-marketplace, create-codex-skill, codex-rules-prefix-rule, config-toml-guide]
howto: true
faq:
  - q: 写了 hooks.json 为什么完全不跑？
    a: 先看三件事：1）非托管 hook 是否已在 /hooks 里按当前内容哈希信任；2）项目级 .codex/ 是否仅在项目受信任时加载；3）config.toml 里是否写了 [features] hooks = false。改过 hook 定义后哈希会变，要重新信任。
  - q: timeout 不写是多少秒？
    a: 多数 hook 省略 timeout 时默认 600 秒。SessionEnd 与 Interrupt 默认 1 秒，且最多只能配到 3 秒。
  - q: 插件装上后 hooks 会自动生效吗？
    a: 不会。插件自带 hooks 与用户／项目 hooks 一样，要走审核与信任；安装或启用插件不会自动信任当前 hook 定义。插件脚本变了也要重新审核。
  - q: "async: true 能拦住一条正在执行的命令吗？"
    a: "不能。官方写后台 hook 不能阻止、批准或改写触发它的操作。要拦命令，用同步的 PreToolUse。SessionEnd 即使写了 async，也始终同步运行。"
---

# Codex Hooks 入门（2026-12 更新）：补上后台 async hook、PreModelRequest／PostModelRequest 和过大输出的处理，再写 PreToolUse 与 Stop

> 本文在线版：[codexguide.io/guides/codex-hooks-guide](https://codexguide.io/guides/codex-hooks-guide)

> 核对依据：2026-12-01 打开的 [Hooks](https://learn.chatgpt.com/docs/hooks)。同一天 [developers.openai.com/codex/hooks](https://developers.openai.com/codex/hooks) 返回 308，跳到这一页。文中「我的用法」是操作建议。社区 issue 于 2026-12-01 用 GitHub API 核对仍为 open，只作对照，不把评论里的绕过写成现行步骤。没有在临时 `CODEX_HOME` 里配置并触发 hook，下面的 JSON 来自官方页。命令白名单见 [Rules](./13-Codex-Rules命令规则-用prefix_rule控制沙箱外命令.md)。`config.toml` 的层叠见 [config.toml 深入配置](../10-配置模型与权限安全/04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)。插件怎么打包，见 [插件开发入门](../08-插件工作流/06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md)。

你已经会让 Codex 改文件、跑命令。接下来常会想：危险命令在执行前拦一下，或这一回合停下来时自动再跑测试。官方给的扩展点是 **Hooks**：在智能体循环的固定时机，跑你指定的命令脚本，或调用已连接的 MCP 工具。

这篇保留原来的两个例子：`PreToolUse` 拦截，以及 `Stop` 在回合结束时续跑检查。2026-12-01 按官方页补上后台 `async` hook、每次模型请求前后的 `PreModelRequest`／`PostModelRequest`，以及过大输出怎么被存盘并换成摘要。Hook 拦不住的命令，还可以用 [prefix_rule](./13-Codex-Rules命令规则-用prefix_rule控制沙箱外命令.md) 写进规则；两套机制的配置文件不同。

## Hooks 能做什么（以及不能代替什么）

官方列出的典型用途包括：

1. 把对话送到自定义日志／分析
2. 扫描团队提示词，挡住误贴的 API Key
3. 汇总对话，辅助持久记忆
4. 在回合停止时跑自定义校验，落实团队标准
5. 在特定目录下定制提示上下文

运行规则（官方原文要点）：

- **多个来源里匹配到的 hooks 都会跑**；高层配置**不会**覆盖／替换低层已加载的 hooks。
- 同一事件上多个匹配的 **command** hook **并发启动**，一个 hook 拦不住另一个开始跑。
- **非托管** hooks 必须先审核并信任，才会执行。

**不能代替什么（务必读）：**

官方在工具覆盖一节写明：把 tool hooks 当作**有用的护栏（guardrail）**，**不是完整的强制执行边界（not a complete enforcement boundary）**。部分专用工具路径可以退出默认 hook 通路；托管工具如 `WebSearch` **不走**本地 function-tool 的 hook 路径。`PostToolUse` 也**不能撤销**已经发生的副作用。

换句话说：Hooks 适合「多一道检查、多一句上下文、拦常见危险命令」；不要当成合规审计或主机级安全产品。

## 事件一览：何时触发、谁认 matcher

| 时机 | 事件 |
| --- | --- |
| 回合进行中 | `PreToolUse`、`PermissionRequest`、`PostToolUse`、`PreCompact`、`PostCompact`、`UserPromptSubmit`、`SubagentStop`、`Stop` |
| 每一次模型请求尝试 | `PreModelRequest`、`PostModelRequest` |
| 你打断正在进行的回合 | `Interrupt`（不对 subagent 跑） |
| 会话或 subagent 开始 | `SessionStart`、`SubagentStart` |
| 主线程结束 | `SessionEnd`（不对 subagent 跑） |

`matcher` 是正则。写成 `"*"`、`""`，或**省略** `matcher`，表示该事件每次都匹配。

| 事件 | matcher 过滤什么 | 备注 |
|---|---|---|
| `PreToolUse`／`PostToolUse`／`PermissionRequest` | 工具名 | 含 `Bash`、`apply_patch`（也可用 `Edit`／`Write`）、MCP 名如 `mcp__filesystem__read_file` |
| `SessionStart` | 启动来源 | `startup`、`resume`、`clear`、`compact`、`fork` |
| `SessionEnd` | 结束原因 | 目前实际只有 `other` |
| `PreCompact`／`PostCompact` | 压缩触发 | `manual`、`auto` |
| `SubagentStart`／`SubagentStop` | subagent 类型 | 取决于实际启动或停止的子代理 |
| `PreModelRequest`／`PostModelRequest` | **不支持** | 两次事件都在每一次模型请求尝试时运行 |
| `UserPromptSubmit`／`Stop`／`Interrupt` | **不支持** | 配了 matcher 也会被忽略 |

`PreToolUse`／`PostToolUse` 覆盖：Shell（匹配名 `Bash`）、unified exec（`exec_command`，匹配仍为 `Bash`）、`apply_patch`、MCP、其他本地 function tools（如 `update_plan`；`spawn_agent` 也可匹配 `Agent`）。**不含** `WebSearch` 一类托管工具。

## 放在哪：用户级、项目级、内联 TOML

Codex 在**当前生效的配置层旁边**找 hooks，形式可以是：

- `hooks.json`
- `config.toml` 里的内联 `[hooks]`／`[[hooks.…]]`

官方查找位置里，日常会碰到的是这些：

| 位置 | 作用域 |
|---|---|
| `/etc/codex/hooks.json`（Windows 为 `%ProgramData%\OpenAI\Codex\hooks.json`） | 系统级 |
| `~/.codex/hooks.json`（未设置 `CODEX_HOME` 时；设置了则为 `$CODEX_HOME/hooks.json`） | 用户级，本机通用 |
| `~/.codex/config.toml` | 用户级内联 |
| `<repo>/.codex/hooks.json` | 项目级 |
| `<repo>/.codex/config.toml` | 项目级内联 |

要点：

1. **多来源同时存在时全部加载匹配项**；不是「只留优先级最高的一份」。
2. **同一层**若既有 `hooks.json` 又有内联 `[hooks]`，Codex 会合并并在启动时警告。**每层只保留一种写法更干净。**
3. **项目级 hooks 只在项目 `.codex/` 层受信任时加载**。未信任项目里，仍会加载用户／系统层 hooks。
4. 已启用插件也可以自带 hooks（见后文）；信任流程与其他非托管 hooks 相同。

配置分三层：事件名 → matcher 组 → 一个或多个 handler。handler 支持 `type: "command"` 与 `type: "mcp_tool"`；`prompt`／`agent` 会被解析但**跳过不跑**。命令的工作目录是会话的 `cwd`。仓库内脚本**优先用 git 根解析绝对路径**（官方示例用 `$(git rev-parse --show-toplevel)`），不要写死相对路径 `.codex/hooks/...`——你可能从子目录启动 Codex。

最小用户级骨架：

```json
{
  "description": "Optional lifecycle hooks for this workspace.",
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "python3 ~/.codex/hooks/pre_tool_use_policy.py",
            "statusMessage": "Checking Bash command",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

等价内联 TOML 片段形状（字段名可用 `command_windows`／`commandWindows`）：

```toml
[[hooks.PreToolUse]]
matcher = "^Bash$"

[[hooks.PreToolUse.hooks]]
type = "command"
command = 'python3 ~/.codex/hooks/pre_tool_use_policy.py'
timeout = 30
statusMessage = "Checking Bash command"
```

## 第一次运行前：用 `/hooks` 审核与信任

非托管 hook **不会**因为文件存在就自动跑。官方流程：

1. Codex 列出已配置 hooks，再决定哪些能跑。
2. 你必须**审核并信任当前这条 hook 定义**。
3. 信任按 hook **当前内容的哈希**记录；**新建或改过**的 hook 会标成待审，**跳过直到再次信任**。

在 CLI 里用 **`/hooks`**：查看来源、审阅新增／变更、信任，或禁用个别非托管 hook。启动时若有待审，会提示你打开 `/hooks`。

系统／MDM／云／`requirements.toml` 等来源的 **managed** hooks 按策略视为已信任，且不能在用户 hook 浏览器里关掉。

一次性自动化、且你已在 Codex 外审核过来源时，可用：

```bash
codex … --dangerously-bypass-hook-trust
```

这会在**本次调用**跳过「必须已持久化信任」的要求。日常交互仍应走 `/hooks` 信任，而不是默认绕过。

**我的用法：** 项目 hooks 提交进仓库没问题，但每位同事 clone 后仍要自己在 `/hooks` 里审一遍；改脚本或改 `command` 字符串后哈希会变，记得再信任一次。

## 例子一：PreToolUse 拦截危险 Bash

目标：在 Shell 真正执行前读 stdin 里的 JSON，若命令像破坏性操作就拒绝。

`hooks.json`（项目级示例，路径经 git 根解析）：

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "/usr/bin/python3 \"$(git rev-parse --show-toplevel)/.codex/hooks/pre_tool_use_policy.py\"",
            "statusMessage": "Checking Bash command",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

`.codex/hooks/pre_tool_use_policy.py`（形状按官方字段；按团队规则改黑名单）：

```python
#!/usr/bin/env python3
import json
import re
import sys

event = json.load(sys.stdin)
cmd = ""
tool_input = event.get("tool_input") or {}
if isinstance(tool_input, dict):
    cmd = str(tool_input.get("command") or "")

# 示例：拦常见破坏性模式（请按仓库收紧／放宽）
blocked = re.compile(
    r"(?:rm\s+-rf\s+/|git\s+push\s+--force|mkfs\.|dd\s+if=)",
    re.I,
)

if blocked.search(cmd):
    # 推荐写法
    out = {
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": "Destructive command blocked by hook.",
        }
    }
    print(json.dumps(out))
    sys.exit(0)

    # 等价旧写法：{"decision": "block", "reason": "..."}
    # 或：exit 2，并把原因写到 stderr

sys.exit(0)  # 无输出 = 成功并继续
```

输入侧你会常用到：`session_id`、`cwd`、`hook_event_name`、`model`、以及 `tool_name`／`tool_input`（Bash／`apply_patch` 的命令在 `tool_input.command`）。

拦截方式官方认可三种：

1. `permissionDecision: "deny"`（上例）
2. 旧形状 `decision: "block"` + `reason`
3. **退出码 `2`**，原因写在 **stderr**

还可以在不拦截时返回 `additionalContext`，或 `permissionDecision: "allow"` + `updatedInput` 改写命令（Bash／`apply_patch` 的 `updatedInput` 必须含字符串字段 `command`）。`permissionDecision: "ask"`、`continue: false` 等在 `PreToolUse` 上**尚未支持**；返回它们会令该次 hook 记为失败，**工具调用仍会继续**——不要用「失败」当拦截。

若要拦文件编辑，matcher 可用 `apply_patch`、`Edit` 或 `Write`（输入里的 `tool_name` 仍是 `"apply_patch"`）。

## 例子二：Stop 在回合结束时再检查一轮

`Stop` 在主回合将停时触发；**matcher 无效**。退出 `0` 时 stdout **必须是 JSON**（纯文本对该事件无效）。

官方语义要点：`decision: "block"` **不是**拒绝这一回合，而是让 Codex **继续**，并用你的 `reason` 自动生成一条相当于新用户提示的续跑提示。任意匹配的 `Stop` 若返回 `continue: false`，优先于其他 hook 的「继续」决定。

`hooks.json`：

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "/usr/bin/python3 \"$(git rev-parse --show-toplevel)/.codex/hooks/stop_continue.py\"",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

`stop_continue.py`（示意：测失败则续跑；测通过则静默结束）：

```python
#!/usr/bin/env python3
import json
import subprocess
import sys

event = json.load(sys.stdin)
# 已由 Stop 续跑过时，stop_hook_active 为 true——避免死循环
if event.get("stop_hook_active"):
    sys.exit(0)

proc = subprocess.run(
    ["npm", "test", "--silent"],
    cwd=event.get("cwd") or ".",
    capture_output=True,
    text=True,
)
if proc.returncode == 0:
    sys.exit(0)

print(
    json.dumps(
        {
            "decision": "block",
            "reason": "Tests failed. Fix failing tests, then stop again.",
        }
    )
)
sys.exit(0)
# 也可用 exit 2 + stderr 写续跑原因
```

**PostToolUse 补充：** 匹配 `Edit|Write`（或 `apply_patch`）可在改文件后给模型追加 `additionalContext`。`decision: "block"` **不会撤销**已发生的编辑；它会用 hook 反馈替换工具结果并让模型从该反馈继续。同样可用退出码 `2`。

## MCP tool hooks、插件 hooks，以及第三方安装例

### MCP tool hooks

`type: "mcp_tool"` 在生命周期事件里调用**已经连上**的 MCP 服务器工具（不会替你启动／重连服务器）。与 command hook 共用信任与输出约定。错误、缺服务器、工具不可用**不会**因此拦截操作；只有工具返回明确的拦截决策才会拦。`SessionEnd` **不支持** MCP tool hooks。`timeout` 省略时同样默认 **600** 秒。

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "mcp_tool",
            "server": "scanner",
            "tool": "scan_patch",
            "input": { "patch": "${tool_input.command}" },
            "timeout": 30,
            "statusMessage": "Scanning edited files"
          }
        ]
      }
    ]
  }
}
```

`${field.nested}` 从事件里展开参数；单独占满一个值时保留 JSON 类型。

### 插件自带 hooks

默认找插件根下的 `hooks/hooks.json`；也可在 `.codex-plugin/plugin.json` 用 `hooks` 覆盖（`./` 相对路径、路径数组、或内联对象／数组）。路径必须落在插件根内。插件命令会拿到 `PLUGIN_ROOT`／`PLUGIN_DATA`（以及兼容用的 `CLAUDE_PLUGIN_ROOT`／`CLAUDE_PLUGIN_DATA`）。

**安装或启用插件不会自动信任 hooks。** 未审过的插件 hooks 会被跳过。插件更新如果改了自带脚本，即使 hook 定义没变，也要重新审核。桌面端可以在输入框旁的 **Review hooks**，或 **Settings > Hooks** 里审。打包时 `hooks` 字段怎么写，见 [插件开发入门](../08-插件工作流/06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md)。

2026-12-01 的 Hooks 页已经有 Plugin-bundled hooks 这一节。同一天 GitHub API 显示 [openai/codex#16430](https://github.com/openai/codex/issues/16430) 仍为 open，标题是插件文档暗示插件本地 hooks，而运行时只执行全局 `hooks.json`。本文不把「issue 仍 open」写成「插件 hooks 一定不跑」，也不把文档章节写成「issue 已经修好」。装完之后仍以 `/hooks` 里这条定义有没有被信任为准。

### 第三方工具怎么装 hooks（Sphinx，仅作安装例）

社区工具有时会往你的 Codex 配置里写入 lifecycle hooks（例如 HN 上讨论过的 Sphinx：在 push 前用测验检查你是否理解 AI 写的代码）。无论来源如何，装完后仍应打开 **`/hooks`**，逐条看清 `command`／`mcp_tool`，再决定是否信任。**本文不推荐具体产品**；只强调：第三方写入的 hooks 与手写 hooks 走同一套信任门闩。

## 后台 hook：`async` 为 true 时不能拦住那一步

默认情况下，Codex 等一条 command hook 结束，才继续触发它的那一步。把 `async` 设为 `true`，这条 command hook 就在后台跑，Codex 同时继续。

`hooks.json` 里的官方形状：

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "python3 ~/.codex/hooks/post_tool_use.py",
            "async": true,
            "timeout": 120
          }
        ]
      }
    ]
  }
}
```

`config.toml` 里对应写成 `async = true`：

```toml
[[hooks.PostToolUse]]
matcher = "Bash"

[[hooks.PostToolUse.hooks]]
type = "command"
command = "python3 ~/.codex/hooks/post_tool_use.py"
async = true
timeout = 120
```

后台 hook 使用和同步 command hook 相同的输入、matcher、信任审核、超时和过大输出处理。`timeout` 仍按秒计，多数默认 600。`Interrupt` 即使在后台跑，默认也是 1 秒，上限 3 秒。

跑完之后，Codex 在对话的下一个安全点交付它支持的信息性输出：

- 回合还在进行时，Codex 等当前这次模型请求和工具调用结束，再把输出交给该回合的下一次模型请求。
- 没有进行中的回合时，Codex 等到下一个用户回合。后台 hook 结束本身不会新开一个回合。

输出 JSON 与同步 hook 的事件形状相同。`additionalContext` 进入模型上下文，`systemMessage` 作为警告显示。

后台 hook 不能阻止、批准、改写或以其他方式控制触发它的那一次操作。工具策略、权限决定、拒绝提示词、让回合继续，用同步 hook。

限制：

- 同一会话最多同时跑 8 个后台 hook。再多的要等有一个结束。
- 每一次匹配独立运行，结束顺序可以和开始顺序不同。
- 会话结束时，Codex 取消还没跑完的后台 hook，并丢掉还没交付的输出。
- `SessionEnd` 始终同步运行。官方在 SessionEnd 一节再写一次：即使 `async` 为 `true`，`SessionEnd` 也同步执行。它们是建议性的，输出不会驾驶 Codex，也不会让线程保持打开。

`[features] hooks = false` 怎么关、和 `requirements.toml` 怎么叠，见 [config.toml 深入配置](../10-配置模型与权限安全/04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)。本文没有在临时目录里把 `async: true` 跑起来。

## 模型请求前后，以及过大的 hook 输出

### PreModelRequest 与 PostModelRequest

这两个事件用来记录模型请求，包括同一回合里的重试。`PreModelRequest` 在每一次尝试之前运行。`PostModelRequest` 报告这次尝试的结果。两者都收到模型和 `turn_id`，在有的时候再加上 `agent_id` 和 `agent_type`。

输出只做诊断。它不能改变模型的上下文，也不能拦住一次请求。matcher 对这两个事件无效。

`PostModelRequest` 多三个字段：

| 字段 | 含义 |
| --- | --- |
| `status` | `completed`、`failed` 或 `cancelled` |
| `error` | 有错误信息时是该信息，否则 `null` |
| `token_usage` | 这次尝试有 token 计数时是该计数，否则 `null` |

官方这一节没有给出 `token_usage` 里面的子字段。本文不补字段名。

### 过大输出

默认情况下，Codex 把每条模型可见的 hook 输出消息限制在大约 2500 个 token。超出时，Codex 把全文存到 `<temp_dir>/hook_outputs/<session_id>/<uuid>.txt`，再给模型一段带头尾的预览和这个文件路径。官方把这叫做 spilling：超长输出放在磁盘上，模型看见的是更短的预览。文件写不进去时，模型仍然收到截断后的预览。

多个 hook 和插件的上下文会叠在一起，可能拖累模型。调高 `additionalContextLimit` 会加大这个风险。官方写：除非 hook 自己严格执行输出上限，否则不要把这个限制设为 `0`，否则单条 hook 可能占满整个上下文窗口。

对会返回 `additionalContext` 的 command hook，在 handler 上设置 `additionalContextLimit`，单位是大约的 token 阈值：

```json
{
  "type": "command",
  "command": "python3 ~/.codex/hooks/session_start.py",
  "additionalContextLimit": 5000
}
```

省略它就用默认的 2500。正整数换成别的阈值。`0` 表示把该 handler 的完整 additional context 直接交给模型。每个匹配的 handler 单独计算。事件如果不能产生 additional context，Codex 忽略这项并报告一条配置警告。

这项只作用于 `additionalContext`。工具反馈和续跑提示仍用默认上限。超长输出可能被写到磁盘，所以 hook 输出里不要放密钥或其他敏感数据。

## 超时、关闭，以及已知坑

### 超时默认值

| 情况 | 默认／上限 |
|---|---|
| 多数 hook 省略 `timeout` | **600 秒** |
| `SessionEnd`、`Interrupt` | 默认 **1** 秒，最多 **3** 秒 |
| `async: true` 的 command hook | 仍按秒计时；多数默认 600；`Interrupt` 仍 1～3 秒 |
| 背景 hook 并发 | 每会话最多 **8** 个并发；`SessionEnd` **始终同步** |

需要拦工具／改权限／挡提示／决定是否续跑时，用**同步** hook；`async: true` 只能做事后信息，**不能**控制触发它的那次操作。

### 整机关闭

Hooks 默认开启。在 `config.toml`：

```toml
[features]
hooks = false
```

特性键用 **`hooks`**；`codex_hooks` 仍是已弃用别名。管理员可在 `requirements.toml` 同样关掉，或配合 `allow_managed_hooks_only = true` 等企业策略（细节见官方 Managed hooks 节）。

### 社区已知坑（只列症状与链接，不编修复）

2026-12-01 用 GitHub API 查询，下面三条仍为 `open`。表里是 issue 标题，不是本文复现的结果：

| Issue | 2026-12-01 的标题 |
| --- | --- |
| [openai/codex#21639](https://github.com/openai/codex/issues/21639) | Hooks no longer run after Codex Desktop update |
| [openai/codex#48500](https://github.com/openai/codex/issues/48500) | Managed app-server runs hooks with the first client's TMUX_PANE/TMUX, misattributing hook events to the wrong terminal pane (0.157 regression) |
| [openai/codex#16430](https://github.com/openai/codex/issues/16430) | Plugin docs/examples imply plugin-local hooks, but runtime only executes global hooks.json |

若你遇到「配置对、也信任了、CLI 能触发但桌面端没有」，先对照 `/hooks` 状态与上述讨论，再决定是否升级／回退客户端；**不要把 issue 评论里的临时绕过当成官方方案。**

排障短清单：

1. `/hooks` 是否显示 trusted，且改文件后是否重新信任  
2. 项目是否 trusted（项目级 `.codex/`）  
3. `[features].hooks` 是否被关掉  
4. matcher 是否匹配实际工具名（Desktop 路径上工具名可能与 CLI 的 `Bash` 观感不同——以会话实际工具名为准）  
5. `PreToolUse` 是否误用了尚不支持的字段导致「hook 失败但工具仍继续」

## 边界小结

- Hooks = 生命周期上的 **command／mcp_tool** 扩展点；多来源叠加、同事件 command 并发。  
- 配置：`~/.codex/hooks.json`、仓库 `.codex/hooks.json`、或 `config.toml` 内联；项目层要项目信任。  
- 非托管必须先 **`/hooks` 按内容哈希信任**；改过要重审。  
- 拦截：`PreToolUse` 用 `permissionDecision: "deny"`（或旧 `decision: "block"`／退出码 2）。  
- 回合结束检查：`Stop` 用 `decision: "block"` **续跑**，不是否决整轮。  
- 后台 hook 用 `async: true`。它不能拦住触发它的操作。同一会话最多 8 个并发。`SessionEnd` 始终同步。
- `PreModelRequest`／`PostModelRequest` 包住每一次模型请求尝试，含重试。输出只做诊断。
- 模型可见的 hook 输出默认大约 2500 token。超出则全文落到临时文件，模型看到头尾预览。
- 默认超时多数 **600s**；`SessionEnd`／`Interrupt` 默认 1s（上限 3s）。
- 关闭：`[features] hooks = false`。字段放在哪一层，见 [config.toml 深入配置](../10-配置模型与权限安全/04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)。
- 护栏不能代替沙箱、审批与主机策略。命令名单还可以写在 [Rules](./13-Codex-Rules命令规则-用prefix_rule控制沙箱外命令.md)。

参考：

- [Hooks](https://learn.chatgpt.com/docs/hooks)
- [developers.openai.com/codex/hooks](https://developers.openai.com/codex/hooks)（2026-12-01 返回 308，跳到上一页）
- [Codex 插件开发入门](../08-插件工作流/06-Codex插件开发入门-用plugin-creator打包并通过marketplace分发.md)
- [从零创建 Codex Skill](../07-Skills实战/04-从零创建Codex-Skill.md)

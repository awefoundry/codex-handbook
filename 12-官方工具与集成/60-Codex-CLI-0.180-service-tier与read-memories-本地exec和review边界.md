---
id: codex-cli-service-tier-read-memories
title: "Codex CLI 怎么控制 service tier 和 Memories：--service-tier、--read-memories 与适用边界"
seo_title: "Codex CLI 的 --service-tier 与 --read-memories：适用命令和边界"
description: "Codex CLI 0.180.0 让本地 codex exec 和 codex review 直接用 --service-tier、--read-memories、--no-read-memories 覆盖本次调用的偏好。本文按官方 Release、PR #68914/#68947、0.180.0 帮助和配置文档，说明支持的新 prompt/fork/review、被拒绝的 resume/cloud/remote，以及和 config.toml、managed policy 的优先级。"
lede: "两个开关都只管这一次本地调用：一个选 service tier，一个决定这次读不读已保存的 Memories。"
url: /guides/codex-cli-service-tier-read-memories
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 60
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-24
date_modified: 2026-12-24
verified_on: 2026-12-24
tested_cli_version: 0.180.0
official_ref: https://github.com/openai/codex/releases/tag/rust-v0.180.0
keywords: [Codex CLI 0.180.0, --service-tier, --read-memories, --no-read-memories, service tier, codex exec, codex review, Codex Memories]
related: [codex-cli-exec-reasoning-options, codex-memories, codex-cli-commands-cheatsheet]
howto: true
faq:
  - q: --service-tier 能用在 codex exec resume 上吗？
    a: 不能。0.180.0 的帮助把它描述为给新的本地 prompt、fork 或 review 用的；在 exec 之后、resume 之前带 --service-tier 和参数值 会报 “--service-tier requires a new local prompt, fork, or review”。--cloud 和 --remote 也会被拒绝。
  - q: --service-tier fast 是换模型吗？
    a: 不是。它是给这次请求选 service tier。Configuration Reference 写 service_tier 可填 fast 或当前模型公布的其他 tier，fast 在请求里对应 priority。它不改模型，也不保证某个账号或模型支持你要的 tier。
  - q: --no-read-memories 是把 Memories 关掉吗？
    a: 不是。按 PR #68947，它只改变这次新的本地 prompt 或 review 读不读已保存的记忆，不改变记忆生成。读取本身还要求 memories 功能已启用；若 managed policy 要求读取，--no-read-memories 会被拒绝。
  - q: 这两个开关会写进长期配置吗？
    a: 不会。它们是一次调用的覆盖。要改长期默认，写 config.toml 里的 service_tier 或 [memories] use_memories；不传开关时仍沿用原有配置。
---

# Codex CLI 怎么控制 service tier 和 Memories：--service-tier、--read-memories 与适用边界

> 核对范围：2026-12-24 阅读官方 Changelog 的 2026-12-23 条目、GitHub Release [rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0)、PR [#68914](https://github.com/openai/codex/pull/68914) 与 [#68947](https://github.com/openai/codex/pull/68947)，以及 [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)、[Developer commands](https://learn.chatgpt.com/docs/developer-commands) 和该 tag 的源码。同日在 macOS 上用官方 `rust-v0.180.0` 的 aarch64 二进制、临时 `CODEX_HOME` 运行了 `codex-cli 0.180.0` 的 `exec --help`、`review --help`、`exec fork --help`，并复现了下文的拒绝信息。**没有登录，没有发模型请求，没有打开 TUI，没有新增截图**；命令选项和拒绝行为是实测，`/status` 的界面表现没有实测。

## 适合谁与一句话结论

这篇写给已经用 `codex exec` 跑脚本、CI，或用 `codex review` 做非交互审查，想把 service tier 和记忆读取按次切换的人。只想在交互式 TUI 里点开关，或还没开过 Memories，先把 [Codex Memories 怎么开](../11-自动化与高级工作流/12-Codex-Memories记忆功能-开启方式-存储位置与按对话控制.md)看明白。

- **`--service-tier <TIER>`**：给**新的本地** prompt、fork 或 review 指定本次的 service tier。
- **`--read-memories` / `--no-read-memories`**：只决定本次新的本地 prompt 或 review 是否读取已保存的记忆。它不改变记忆生成。
- **两者都不适用于** `resume`、Cloud（`codex exec --cloud`）和连已有 app server 的 `--remote`。
- service tier 不是模型名；禁读 Memories 也不是关闭 Memories。

## 0.180.0 这次到底新增了什么

[Changelog](https://learn.chatgpt.com/docs/changelog) 的 `2026-12-23` 条目和 [GitHub Release](https://github.com/openai/codex/releases/tag/rust-v0.180.0) 都写了同一句：

> Control service tier, approval reviewer, web search, and memory reads directly from local `codex exec` commands. (#68914, #68935, #68944, #68947)

`rust-v0.180.0` 的发布时间是 **2026-12-23 01:47:07 UTC**（北京时间 09:47），Release 标记 `prerelease: false`。本次拆的两项是：

| 发布说明里的子项 | PR | 对应选项 |
| --- | --- | --- |
| Control service tier | [#68914](https://github.com/openai/codex/pull/68914) | `--service-tier` |
| memory reads | [#68947](https://github.com/openai/codex/pull/68947) | `--read-memories`、`--no-read-memories` |

同一批还加了 `--approvals-reviewer`、`--web-search`，以及 `--effort`、`--verbosity`、`--reasoning-summary`。它们不在本文范围。2026-12-24 用 0.180.0 的 `--help` 读到的三条原文是：

```text
--service-tier <TIER>
    Request a service tier for a new local prompt, fork, or review (e.g. fast or flex)

--read-memories
    Read saved memories for a new local prompt or review when memories are enabled

--no-read-memories
    Skip reading saved memories for a new local prompt or review
```

## `--service-tier` 的命令和边界

最小用法是在新的本地 prompt 前面加：

```bash
codex exec --service-tier flex "检查这个函数的边界条件"
```

给非交互 review 用：

```bash
codex review --service-tier flex --uncommitted
# 或
codex exec review --service-tier flex --uncommitted
```

按 PR #68914 和 0.180.0 源码，支持范围如下：

| 调用方式 | `--service-tier` | 说明 |
| --- | --- | --- |
| 新的本地 prompt（`codex exec "..."`） | 支持 | 设为这次初始请求的 service tier |
| `codex exec fork <SESSION_ID>` | 支持 | 写在 `fork` 之前或之后都可以；两处都写时子命令上的值优先。不带 prompt 时只保存会话设置，不发起 turn |
| `codex exec review` / `codex review` | 支持 | `codex exec review` 两处都写时子命令上的值优先；独立命令写 `codex review --service-tier flex --uncommitted` |
| `codex exec resume` | 拒绝 | 报 `--service-tier requires a new local prompt, fork, or review` |
| `--cloud` 或 `--remote` | 拒绝 | 报 `--service-tier <TIER> requires local exec or review` |

`TIER` 在 0.180.0 里只要求非空字符串，帮助举的例子是 `fast`、`flex`。官方 Configuration Reference 对 `service_tier` 的说明是：**用 `fast` 或当前模型公布的其他 tier；`fast` 在请求里映射为 `priority`**。也就是说：

- 它不会换模型，只影响请求的 service tier；
- 不是所有账号或模型都支持任意 tier，传一个当前模型没公布的字符串并不保证服务端接受；
- PR #68914 的集成测试用的是 `--service-tier flex`，检查它把初始请求里的 `service_tier` 设为 `flex`。这是上游测试的证据，不是本文跑出来的请求。

## `--read-memories` / `--no-read-memories` 的命令和边界

这两个选项只出现在 `codex exec` 和 review 上：

```bash
# 这次读已保存的记忆（memories 功能本身要已启用）
codex exec --read-memories "按上次的约定继续改这个脚本"

# 这次不读记忆，只按当前仓库和本轮提示来做
codex exec --no-read-memories "只根据当前仓库的 AGENTS.md 回答"
codex exec review --no-read-memories --uncommitted
```

PR #68947 的描述写得很明确：

- 用 `--read-memories` 或 `--no-read-memories` 给**新的本地 prompt 或 review**覆盖 profile 的记忆读取偏好；
- **这些开关不改变记忆生成**（memories 仍可能在后台生成）；
- 读取已保存的记忆仍然要求 memories 功能已启用；
- 每次重新加载配置时都会再检查 managed policy；如果 policy 要求读取，`--no-read-memories` 会被拒绝。

和 `--service-tier` 不同，这两个选项**不支持 `fork`**：0.180.0 会报 `--read-memories and --no-read-memories require a fresh local prompt or review`。`resume`、`--cloud`、`--remote` 同样拒绝，后者报 `--read-memories and --no-read-memories require local exec or review`。

| 调用方式 | `--read-memories` / `--no-read-memories` |
| --- | --- |
| 新的本地 prompt | 支持 |
| `codex exec review` / `codex review` | 支持（`codex exec review` 可写在 `review` 前后；独立的 `codex review` 写在 `review` 后） |
| `codex exec fork` | 拒绝 |
| `codex exec resume` | 拒绝 |
| `--cloud` 或 `--remote` | 拒绝 |

## 和 config.toml / managed policy 的优先级

两个选项在 0.180.0 源码里对应的是已有配置键，只是多了一条按次覆盖的入口：

| 选项 | 对应配置键 | 0.180.0 行为 |
| --- | --- | --- |
| `--service-tier <TIER>` | `service_tier` | 覆盖本次的 service tier |
| `--read-memories` / `--no-read-memories` | `memories.use_memories` | 本次设为 `true` / `false` |

Configuration Reference 的字段说明：

- `service_tier`（string）：新 turn 首选的 service tier。`fast` 或当前模型公布的其他 tier；`fast` 映射到请求值 `priority`。
- `memories.use_memories`（boolean）：为 `false` 时，Codex 跳过把已有记忆注入之后的会话；默认 `true`。注意这和 `features.memories` 是不是开启是两件事。

要设为长期默认值时，写到 `~/.codex/config.toml` 或项目范围的 `.codex/config.toml`：

```toml
# 只影响之后新的 turn 的 service tier
service_tier = "flex"

[memories]
use_memories = false
```

优先级和限制有三点：

1. **开关是这一次调用的覆盖**，不写进 `config.toml`，也不改你已有的长期设置；不传开关时按原本的配置、profile 生效。
2. **专用开关替代旧的 `-c` 写法**。0.180.0 源码把这两个键登记为会话选项；用 `-c service_tier=...` 或 `-c memories.use_memories=...` 会打印弃用提醒，建议改用对应开关。
3. **managed policy 仍会检查**。源码在应用 `--no-read-memories` 后重新读有效配置，如果发现 managed configuration 要求读取记忆，就报 `managed configuration requires memory reads and prevents --no-read-memories`，不会让你用开关绕过策略。若更高优先级配置层把 `memories` 换成了非表形式，还会提示把覆盖写成表再配合这两个开关。

在交互式 TUI 里按对话控制记忆，用的是 `/memories`，不是这两个 exec 开关；细节见 [Codex Memories](../11-自动化与高级工作流/12-Codex-Memories记忆功能-开启方式-存储位置与按对话控制.md)。

## 如何用 `/status` 与 `--help` 验收

先确认你跑的是 0.180.0，再看两组选项出现在哪些帮助里：

```bash
codex --version                       # 期望 codex-cli 0.180.0
codex exec --help | grep -E 'service-tier|read-memories'
codex review --help | grep -E 'service-tier|read-memories'
codex exec fork --help | grep -E 'service-tier|read-memories'
codex exec resume --help | grep -E 'service-tier|read-memories'   # 0.180.0 应没有输出
```

再复现几条不需要登录的拒绝分支（2026-12-24 在 macOS 上对官方 0.180.0 二进制实际运行过）：

```bash
codex exec --service-tier flex resume --last
# Error: --service-tier requires a new local prompt, fork, or review
codex exec --cloud --service-tier fast "hi"
# Error: --service-tier <TIER> requires local exec or review
codex exec --read-memories resume some-id
# Error: --read-memories and --no-read-memories require a fresh local prompt or review
codex exec --cloud --no-read-memories "hi"
# Error: --read-memories and --no-read-memories require local exec or review
```

登录后的会话里，官方 [Developer commands](https://learn.chatgpt.com/docs/developer-commands)说 `/status` 显示当前模型、审批策略、可写根目录和 token 用量。本文没有登录，**没有核对 `/status` 是否把 service tier 或 memories 单列出来**，不以它作为唯一验收依据。要确认 service tier 真的作用到请求上，只能在你自己的账号和模型上发一次请求，或用上游测试里的方式核对初始请求字段。

## 常见误区

- **“`--service-tier fast` 等于换一个更快的模型”**：不是。它不选模型，只请求一个 tier；是否可用、支持哪些值由当前模型和账号决定。
- **“`--read-memories` 能强行读记忆”**：不能凭空读。memories 功能没启用，或根本没有已保存记忆时，它不会变出内容；它只是覆盖读取偏好。
- **“`--no-read-memories` 会停止生成记忆”**：不会。PR #68947 明确说这些开关不改变记忆生成。
- **“fork 和 resume 都算新会话，所以都能用”**：不能这么推。`fork` 支持 `--service-tier`，但不支持两个 memory reads 选项；`resume` 两个都不支持。
- **“Cloud 或远程执行也能用”**：0.180.0 的本地 exec/review 校验会直接拒绝；不要把它当所有运行方式通用的覆盖。
- **“帮助里说 `flex` 就是官方套餐名”**：帮助原文只写 “e.g. fast or flex”，`fast` 在配置文档里有明确映射（`priority`）；其他值按模型公布为准。

## 参考资料

- OpenAI Changelog：[2026-12-23，Codex CLI 0.180.0](https://learn.chatgpt.com/docs/changelog)
- GitHub Release：[openai/codex rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0)
- GitHub PR：[#68914 Add `--service-tier` to `codex exec` for new local conversations](https://github.com/openai/codex/pull/68914)、[#68947 Let `codex exec` control memory reads per invocation](https://github.com/openai/codex/pull/68947)
- 0.180.0 源码：[conversation_options.rs](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/exec/src/conversation_options.rs)、[conversation_flag.rs](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/utils/cli/src/conversation_flag.rs)、[config/state.rs](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/config/src/state.rs)
- OpenAI 文档：[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)、[Developer commands](https://learn.chatgpt.com/docs/developer-commands)
- 同库：[Codex CLI 的推理强度与回答详略选项](./50-Codex-CLI设置推理强度回答详略与推理摘要.md)、[Codex Memories 怎么开](../11-自动化与高级工作流/12-Codex-Memories记忆功能-开启方式-存储位置与按对话控制.md)、[Codex CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)

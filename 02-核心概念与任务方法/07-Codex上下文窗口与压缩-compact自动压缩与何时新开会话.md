---
id: codex-context-compaction
title: Codex 上下文窗口与压缩：输入预估、自动压缩范围与回合后阈值
seo_title: Codex 上下文窗口与 /compact 自动压缩：阈值、配置与何时新开会话
description: 长任务做到一半，Codex 的上下文会被塞满。本文按 0.180.0 的 Configuration Reference 和源码，分清上下文窗口、开回合前的 incoming prompt 预估、auto-compaction scope、fallback buffer 与回合结束后的 post-turn 压缩阈值，再讲 /compact、/recap、/status 怎么选和什么时候该新开会话。
lede: 压缩能让对话继续，但它是用摘要换空间。先分清回合前、回合中和回合结束后的自动压缩，再决定手动 /compact 还是新开会话。
url: /guides/codex-context-compaction
status: published
section: guides
category: C-cli-app-usage
topic: 任务方法与项目理解
content_type: 解释
source_tag: 官方功能
entry_tags: [CLI, IDE, App]
difficulty: 进阶
order: 7
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-29
date_modified: 2026-12-24
verified_on: 2026-12-24
tested_cli_version: 0.165.0
models: [gpt-6.1-sol, gpt-6.1-terra, gpt-6-luna]
official_ref: https://learn.chatgpt.com/docs/config-file/config-reference
keywords: [Codex 上下文窗口, Codex compact, Codex 自动压缩, model_auto_compact_token_limit, model_auto_compact_token_limit_scope, model_post_turn_compact_threshold_percent, Codex 上下文不够]
related: [codex-shang-xia-wen-gei-duo-shao, codex-memories, codex-cli-exec-reasoning-options]
faq:
  - q: /compact 和 /recap 有什么区别？
    a: /compact 用一段摘要替换前面的对话，真正腾出上下文空间；/recap 只生成一段对话总结给你看，不压缩上下文。想腾空间用 /compact。
  - q: 0.180.0 的自动压缩什么时候触发？
    a: 开回合前，Codex 会把待处理的 incoming prompt 的 token 估算也算进检查；阈值按 model_auto_compact_token_limit_scope 决定只看完整上下文（total，默认）还是只看压缩窗口前缀之后的增量（body_after_prefix）。total 的阈值受窗口 90% 限制；body_after_prefix 只有显式配置阈值时才跳过这条截断，未配置时沿用模型的阈值计算。两种 scope 都受完整上下文窗口硬上限约束。
  - q: model_post_turn_compact_threshold_percent 是 token 数吗？
    a: 不是，是 0–100 的百分比。官方文档说最终回复之后、活跃上下文达到「可用上下文窗口」的这个百分比时压缩历史；省略或设 0 关闭。0.180.0 源码里它默认就是 0。
  - q: 压缩以后 AGENTS.md 里的规则还在吗？
    a: 压缩针对的是对话历史。如果担心压缩后丢了某些约定，可以用 SessionStart Hook 匹配 source 为 compact 的情况，在压缩后重新注入需要的上下文。
---

# Codex 上下文窗口与压缩：输入预估、自动压缩范围与回合后阈值

> 本文在线版：[codexguide.io/guides/codex-context-compaction](https://codexguide.io/guides/codex-context-compaction)

> 核对范围：2026-12-24 重新核对 OpenAI [Developer commands](https://learn.chatgpt.com/docs/developer-commands)、[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)，以及 [rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0) 的 [Release 说明](https://github.com/openai/codex/releases/tag/rust-v0.180.0)、PR [#68618](https://github.com/openai/codex/pull/68618) 和源码（`core/src/session/context_window.rs`、`core/src/session/turn.rs`、`protocol/src/openai_models.rs`、`models-manager/src/model_info.rs`）。同日在 macOS 上用官方 `rust-v0.180.0` 二进制、临时 `CODEX_HOME` 确认 0.180.0 能加载 `model_auto_compact_token_limit_scope = "body_after_prefix"` 与 `model_post_turn_compact_threshold_percent = 60`，并确认 150 会被拒绝（`must be between 0 and 100`）。**没有登录，没有实跑长对话或自动压缩，没有 `/status` 截图。**下文的模型窗口数值是 2026-10-29 在 `codex-cli 0.165.0` 上的历史记录，`tested_cli_version` 因此仍写 0.165.0。

## 这次更新了哪些事实

旧文基于 0.165.0 的源码，主要按默认 `total` scope 讲「阈值 = 配置值与窗口 90% 取小」。0.180.0 里 `total` 分支仍沿用这条公式；`body_after_prefix` 分支的阈值读取不同，还要看三件新事：

| 项目 | 旧文记录（0.165.0） | 0.180.0 核对结果 |
| --- | --- | --- |
| 阈值公式 | 默认 `total` scope 下为 `min(model_auto_compact_token_limit, 窗口的 90%)` | `total` 仍按 `ModelInfo::auto_compact_token_limit()` 取较小值；`body_after_prefix` 有显式配置时直接取该值，否则也调用同一方法 |
| 开回合前的检查 | 只看已记录的 token 用量 | 会把待处理的 incoming prompt 文本估算进 pre-turn 检查，减少「下一条 prompt 一进来就溢出」（PR #68618） |
| 阈值的统计范围 | 旧文表格已列出 `model_auto_compact_token_limit_scope` | 官方文档明确两种值：`total`（默认，统计完整活跃上下文）与 `body_after_prefix`（只统计压缩窗口前缀之后的增长） |
| 回合结束后的压缩 | 旧文没有 | 新配置 `model_post_turn_compact_threshold_percent`：最终回复后，活跃上下文达到可用窗口的该百分比就压缩；省略或 0 关闭 |
| 窗口硬上限 | 旧文提过 `effective_context_window_percent` | 源码仍用它算 `full_context_window_limit`（默认 95%，具体看模型目录），这是独立于 scope 的最高上限 |
| `/compact`、`/recap`、`/status` | 已有 | 现行 Developer commands 仍是这三个语义；`/status` 显示会话配置和 token 用量 |

这是按官方文档和 0.180.0 源码做的更新，不是界面实测；文末列了仍需你自己跑的验证。

## 上下文窗口和压缩时机

| 概念 | 什么时候发生 | 看什么 | 相关设置或命令 |
| --- | --- | --- | --- |
| 上下文窗口 | 整个会话 | 模型一次能容纳多少 token；活跃上下文占了多少 | `/status` 的剩余容量；`model_context_window`、`effective_context_window_percent` |
| pre-turn 自动压缩 | 一次 turn 开始前 | 已经记录的用量，加上 incoming prompt 的估算，是否达到阈值或硬上限 | `model_auto_compact_token_limit`、`model_auto_compact_token_limit_scope` |
| 回合中自动压缩 | 还需继续请求模型时，例如工具执行后 | 常规阈值是否已达到，或是否有已就绪的后台摘要 | 不依赖 post-turn 百分比 |
| post-turn 压缩 | 最终回复之后 | 活跃上下文是否达到可用窗口的指定百分比 | `model_post_turn_compact_threshold_percent` |
| 手动压缩 | 你输入 `/compact` 时 | 用户主动要求把当前可见对话总结掉 | `/compact` |
| 只看总结 | 你输入 `/recap` 时 | 只生成总结，不压缩 | `/recap` |

用一句话区分：**pre-turn 是「下一条还没发，先看看会不会超」；post-turn 是「这一轮答完了，看看要不要顺手压一下」；`/compact` 是你自己按下按钮。**

## `model_auto_compact_token_limit` 与 scope

Configuration Reference 的两个字段：

| 字段 | 类型 | 官方说明 |
| --- | --- | --- |
| `model_auto_compact_token_limit` | number | 触发自动历史压缩的 token 阈值；不设时用模型默认值 |
| `model_auto_compact_token_limit_scope` | `total` \| `body_after_prefix` | 阈值统计完整活跃上下文（`total`，默认），还是只统计携带的压缩窗口前缀之后的增长（`body_after_prefix`） |

0.180.0 源码里的计算：

1. 用户配置的 `model_auto_compact_token_limit` 先覆盖模型目录里的同名值（`models-manager/src/model_info.rs` 的 `with_config_overrides`）。
2. `context_window.rs` 按 scope 取阈值和统计范围：
   - `total`：拿完整活跃上下文 `active_context_tokens` 去比；
   - `body_after_prefix`：用压缩窗口快照里的预填 token 作 baseline，只拿活跃上下文减去 baseline 后的增量去比。还没有预填记录时，baseline 暂取当前活跃用量。
3. `total` 调用 `ModelInfo::auto_compact_token_limit()`。窗口已知时，取配置值（未配置时取模型目录值）和窗口 90% 中较小的一个；两者都没指定阈值时用窗口的 90%。窗口取 `context_window`，缺失时回退到 `max_context_window`。`body_after_prefix` **只有显式设置了 `model_auto_compact_token_limit` 才直接采用该值**；否则也调用上述方法，仍有 90% 截断。
4. 不管 scope 选哪个，都还有一个独立的硬上限：`context_window * effective_context_window_percent / 100`（0.180.0 源码里该字段默认 95）；完整活跃上下文达到这个上限也会触发压缩。
5. 源码还会把 token budget 的 fallback buffer 加到 scope 阈值上，得到用于预检的 buffered limit（见下）。

**buffer 是什么？** 0.180.0 的 `context_window.rs` 在存在 `token_budget` 配置时，会把 `fallback_buffer_tokens` 加到 `auto_compact_scope_limit` 上，作为预检阈值的一部分；当没有 fallback prompt 时这个 buffer 为 0。它来自 `features.token_budget.*` 这一组能力，公开的 Configuration Reference 里没有相应的普通配置字段，本文不把它当作推荐你手改的选项。普通用户只需要理解：**是否触发看的是缓冲后的阈值 + 完整窗口硬上限。**

例如窗口为 272,000、没有更低的模型阈值且无额外缓冲时，`total` 下把阈值从 244,800 降到 200,000：

```toml
# 比默认的 90% 更早触发自动压缩
model_auto_compact_token_limit = 200000

# 默认 total 看完整活跃上下文；改成下面这行只看压缩窗口前缀之后的增长
# model_auto_compact_token_limit_scope = "body_after_prefix"
```

在默认 `total` scope 下，超过窗口 90% 的配置值会被压回 90%；取消上例最后一行的注释后，`body_after_prefix` 按增量比较显式配置的 200,000，不一定比 `total` 更早压缩，但完整活跃上下文仍受 `effective_context_window_percent` 硬上限约束。配置文件的分层和覆盖关系见 [Codex config.toml 深入配置](../10-配置模型与权限安全/04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)。

**incoming prompt 怎么算进来？** PR #68618 的说明是：从 incoming user text 估算 token，并把它纳入 pre-turn 压缩检查，但**不**把这条 prompt 加进被总结的历史；安装后台摘要后会重新检查剩余空间；如果光是 prompt 自己就达到软上限，不会仅因为这个原因再总结一次。空历史、上次用量记录后刚注入开发者指令或计划时，不会仅因这条输入的估算触发压缩。在同步 submit hook 可能拒绝 prompt，或 token-budget reset 会丢弃历史的场景下，仍使用已记录的用量。

## `model_post_turn_compact_threshold_percent`

Configuration Reference 原文的意思是：**最终回复之后，当活跃上下文达到可用上下文窗口的这个百分比时压缩历史；省略或设 0 关闭回合结束压缩；通常的自动压缩限制仍然适用。**

- 类型：`0–100` 的整数；0 或省略表示关闭。0.180.0 源码里默认就是 0，所以不写这一项时没有 post-turn 压缩。
- 「可用上下文窗口」在 0.180.0 源码里对应 `context_window * effective_context_window_percent / 100`，不是裸的 `context_window`。
- `turn.rs` 里触发 post-turn 压缩的条件除了百分比达标，还要求：自动摘要开启、**没有待处理输入**、这一轮没有被取消。也就是说用户已经排队的下一句会先得到处理。
- 满足上述条件并且百分比设为正数时，常规限值先到也会触发回合后压缩；若有就绪的后台摘要，也可能先采用它。设为 0 仅关闭回合后这条路径，不关闭回合前或回合中的常规检查。
- 2026-12-24 在 0.180.0 上验证的是**配置能被读取**：写 60 不报错，写 150 报 `model_post_turn_compact_threshold_percent must be between 0 and 100`。没有实跑一次 turn 去观察它何时触发。

```toml
# 最终回复后，活跃上下文达到可用窗口的 60% 就压缩一次
model_post_turn_compact_threshold_percent = 60
```

## `/compact`、`/recap`、`/status` 怎么选

现行 [Developer commands](https://learn.chatgpt.com/docs/developer-commands) 的说明：

| 命令 | 官方定位 | 什么时候用 |
| --- | --- | --- |
| `/compact` | Summarize the visible chat to free tokens. | 长任务后想真正腾空间；用摘要替换当前可见对话 |
| `/recap` | Generate a summary of the current conversation. Catch up on the chat without compacting its context. | 只想看总结、接手上下文；它**不释放**上下文，空闲时也能用（即使 `tui.auto_recap = false`） |
| `/status` | Display session configuration and token usage. | 想确认当前模型、审批策略、可写根目录和剩余上下文容量 |

官方文档还说：对话正在跑时，可以输入斜杠命令并按 `Tab` 把它排到下一轮——排队的命令在当前 turn 结束后才解析。`/recap` 不会替代 `/compact`。

**什么时候新开会话**：

| 情况 | 建议 |
| --- | --- |
| 同一件事还没做完，只是上下文快满 | 让它自动压缩，或在一个阶段结束时手动 `/compact` |
| 已经压缩过好几次，Codex 开始忘记前面的约定 | 先让它把当前进度和下一步写成交接说明，再 `/new` 新开会话，把交接说明发过去 |
| 换了一件不相关的事 | 直接 `/new` 或 `/clear`，别把上一件事的历史带过去 |
| 想试另一种做法又不想丢当前进度 | `/fork` 分出一条新对话 |
| 只是插问一个小问题 | `/side` 开临时旁支对话，不影响主对话 |
| 任务很大、可以拆 | 用 Subagents 把独立部分交出去，主对话只收结果 |

**用 Hooks 管住压缩**：官方 [Hooks](https://learn.chatgpt.com/docs/hooks) 有 `PreCompact`（按 `manual`/`auto` 匹配）、`PostCompact` 和 `SessionStart`（`source: "compact"`）。常见用法是压缩前把进度写进文件，压缩后用 `SessionStart` 重新注入项目约定和任务目标；配置见 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)。注意 Hooks 的行为本文没有在 0.180.0 上重测。

## 如何验证和记录缺口

想在自己的机器上确认这些行为，建议按这个顺序留证据（本文只做了第 1、2 项的配置加载部分）：

1. 记录版本：`codex --version` 应为 `codex-cli 0.180.0`。
2. 配置是否被接受：在新终端执行 `export CODEX_HOME="$(mktemp -d)"`，把 `model_auto_compact_token_limit_scope = "body_after_prefix"` 和 `model_post_turn_compact_threshold_percent = 60` 分两行写进 `$CODEX_HOME/config.toml`，运行 `codex features list` 触发配置加载；0.180.0 接受 `body_after_prefix` 和 `60`，`150` 会被拒绝。
3. 长对话实测：先恢复有效配置，在测试环境登录后，在可丢弃仓库里发大段输出把上下文推高，前后各用 `/status` 记录剩余容量；先只开 pre-turn 阈值看一次自动压缩，再加上 post-turn 百分比看最终回复后是否多出压缩。
4. 手动对照：同一状态先 `/recap`（上下文不减少），再 `/compact`（上下文减少）。
5. 记录：操作系统、CLI 版本、模型、`model_context_window`、实际 `/status` 的 token 数、两个配置值和触发时机。没有这些记录，不要把源码推断写成界面表现。

**0.165.0 的历史记录（内置模型目录）**：2026-10-29 用 `codex debug models --bundled` 读到的老模型目录是：

| 模型 | `context_window` | `max_context_window` | 按 90% 算出的阈值 |
| --- | --- | --- | --- |
| `gpt-6.1-sol` | 272,000 | 872,000 | 244,800 |
| `gpt-6.1-terra` | 500,000 | 872,000 | 450,000 |
| `gpt-6-luna` | 272,000 | 872,000 | 244,800 |

当时官方 Models 页写 GPT-6.1 Sol 默认 50 万，而 0.165.0 内置目录是 27.2 万；官方说 `codex debug models` 不加 `--bundled` 会从远端刷新。**请以你当前版本 `/status` 显示的为准**，不要拿这张历史表当 0.180.0 的实时窗口。

**缺口**：本文没有登录，没有用 0.180.0 跑长对话，没有观察 pre-turn 是否如 PR 所说的时机触发，也没有看到 `/status` 的实际字段；源码里还有 `async_compaction_threshold_percent` 这类未列入 Configuration Reference 的内部字段，本文不把它们当作用户可配项。

## 常见误区

- **「配置值总会被窗口 90% 截断」**：`total` 会截断；`body_after_prefix` 仅在显式配置阈值时跳过这条截断，未配置时仍按模型方法计算。两种 scope 仍都受 `effective_context_window_percent` 给出的完整窗口硬上限、fallback buffer 和 post-turn 百分比影响。
- **「`scope` 是调模型窗口大小」**：不是。它只决定拿哪部分 token 去和 `model_auto_compact_token_limit` 比；模型窗口由 `model_context_window` 或模型目录决定。
- **「post-turn 阈值是 token 数」**：是 0–100 的百分比；而且默认关闭（0）。
- **「配大一点就能延后压缩」**：`total` scope 下调高配置也不能把基础阈值推到窗口 90% 以上；`body_after_prefix` 下显式配置值不经过这个截断，但完整窗口硬上限仍会触发压缩。
- **「`/recap` 能省上下文」**：不能，它只生成总结；要腾空间用 `/compact`。
- **「压缩后必须手动重灌规则」**：不一定要；需要时用 `SessionStart`（`source: "compact"`）等 Hook 重新注入，但本文未在 0.180.0 上实测 Hook 时机。

## 参考资料

- OpenAI 官方文档：[Developer commands](https://learn.chatgpt.com/docs/developer-commands) · [Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference) · [Hooks](https://learn.chatgpt.com/docs/hooks) · [Models](https://learn.chatgpt.com/docs/models)
- GitHub Release：[openai/codex rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0)（Bug Fixes：automatic context compaction accounts for incoming prompt text before starting a turn，#68618）
- GitHub PR：[#68618 Account for pending user text in pre-turn auto-compaction](https://github.com/openai/codex/pull/68618)
- 0.180.0 源码：[`core/src/session/context_window.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/session/context_window.rs) · [`core/src/session/turn.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/session/turn.rs) · [`protocol/src/openai_models.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/protocol/src/openai_models.rs) · [`models-manager/src/model_info.rs`](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/models-manager/src/model_info.rs)
- 同库：[给 Codex 多大上下文才够用](../03-项目理解与上下文/04-给Codex多大上下文才够用.md)、[Codex Memories 记忆功能](../11-自动化与高级工作流/12-Codex-Memories记忆功能-开启方式-存储位置与按对话控制.md)、[Codex CLI 的推理强度设置](../12-官方工具与集成/50-Codex-CLI设置推理强度回答详略与推理摘要.md)

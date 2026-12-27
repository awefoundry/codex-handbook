---
id: codex-typescript-sdk-final-response
title: "Codex TypeScript SDK 为什么把进度当答案：主干如何选择 finalResponse 并避免流式重复"
seo_title: "Codex TypeScript SDK 的 finalResponse：final_answer 优先与消息去重"
description: "openai/codex 主干 PR #70977 与 #70987 改了 TypeScript SDK 的 finalResponse 选择：最后一个非空 final_answer 优先，其次是无 phase 的回复；全空按同一优先级回退。turn/completed 摘要按已完成消息 ID 去重，commentary 尾随和摘要重放不再覆盖答案。本文对照 0.180.0 与提交 19f38c9 的源码，并给出离线模拟断言；截至 2026-12-27 尚未进发行版。"
lede: "run() 的 finalResponse 不该等于「最后一条消息」。主干现在只把 final_answer 或无 phase 的回复当候选，并用已完成消息 ID 防止摘要把答案再发一遍。"
url: /guides/codex-typescript-sdk-final-response
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [SDK]
difficulty: 进阶
order: 63
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-27
date_modified: 2026-12-27
verified_on: 2026-12-27
official_ref: https://github.com/openai/codex/pull/70977
keywords: [Codex TypeScript SDK, finalResponse, final_answer, runStreamed, 消息去重, commentary]
related: [codex-sdk-typescript-python, codex-cli-working-row-streaming, codex-python-sdk-turn-control]
howto: true
faq:
  - q: 装的 @openai/codex-sdk 0.180.0 已经这样选 finalResponse 了吗？
    a: 没有。0.180.0 的 thread.ts 仍然把每个 agent_message 的文本直接赋给 finalResponse，最后一条 commentary 会覆盖前面的 final_answer。改动来自 2026-12-26 与 12-27 合入主干的 PR #70977、#70987，时间晚于 0.180.0，2026-12-27 核对时 npm 的 latest 仍是 0.180.0。
  - q: 有 phase 的消息都算候选吗？
    a: 只有 phase 为 final_answer 或没有 phase 的 agent message 才是候选。commentary、partial_answer 等其他取值既不当答案，也不参与全空回退；它们仍会进入 items 数组。
  - q: 全空时为什么不直接返回空串？
    a: 候选全都只有空白时，按同一优先级选一条空白文本返回，例如 final_answer 的 " " 优先于无 phase 的空白；没有任何候选才返回空串。空白判定用 /[\S\uFEFF]/u，只有 BOM 的文本不算空白。
  - q: 摘要重放是按文本去重吗？
    a: 不是，按消息 ID。turn/started 时清空已完成消息 ID 集合；同一轮里 turn/completed 摘要带来的 final message 若 ID 已在集合里就不再补发。新的一轮会重新开始，文本相同但 ID 不同的消息也不会被吞。
  - q: runStreamed 会不会重复收到答案？
    a: 去重在事件适配层 AppServerEvents 里完成，run() 和 runStreamed() 都从它拿事件。上游回归测试里，先收到 final_answer 与 commentary，再收到带同一条答案的 turn/completed 摘要，只输出两条 item.completed，不会补发第三条。
---

# Codex TypeScript SDK 为什么把进度当答案：主干如何选择 finalResponse 并避免流式重复

> 版本状态：2026-12-27 核对时，npm 上 `@openai/codex-sdk` 的 latest 是 0.180.0（alpha 渠道另有 0.181.0-alpha.24，本文没有核对它是否包含下面的改动），PyPI 的 `openai-codex` 同为 0.180.0。改动来自 openai/codex 主分支的两个 PR：[#70977](https://github.com/openai/codex/pull/70977)（2026-12-26 23:44 UTC 合并，merge commit `58e58ce`）与 [#70987](https://github.com/openai/codex/pull/70987)（2026-12-27 00:01 UTC 合并，merge commit `6fbe3c6`）。本文按提交 `19f38c931b1c88afc2663f3b091aec2877ae2853` 的 `sdk/typescript/src/thread.ts`、`sdk/typescript/src/appServerEvents.ts` 及同 PR 的回归测试核对，**没有安装或调用真实 SDK**；文中的断言是离线模拟的结果，不能当作实跑记录。**这些改动尚未进入稳定发行版。**

## 最后消息为何不是答案

一轮任务里可能出现多条 `agent_message`：中途进度、阶段小结、最后的正式答复。0.180.0 的 `run()` 对 `item.completed` 里的 `agent_message` 只有一句处理：

```ts
if (event.item.type === "agent_message") {
  finalResponse = event.item.text;
}
```

也就是 `finalResponse` 直接取**最后一条**，不看它到底是什么。只要正式答复之后再跟一条 `commentary` 的进度消息（比如「已保存，正在收尾」），`finalResponse` 就变成这句进度，真正的答案被覆盖。`turn.started` 时也只是把它清空重来。

第二个问题是重放：`turn/completed` 的摘要里可能带着本轮的最后一条 `agentMessage`。如果它已经通过 `item/completed` 流过，SDK 再从摘要补发一次，调用方就会把一个答案处理两遍。

PR #70977 写的动机正是这两件事：commentary 可以跟在 final answer 之后，用最后一条消息当 `finalResponse` 可能返回 commentary；turn 摘要还会让 SDK 把答案发两次。同一个 PR 还改为先把进行中的条目克隆一份再交给消费者，避免调用方改动流式事件里的对象时影响后续事件。

## 稳定标签与主干

先分清两套东西：**消息自带的 `phase`** 是主干预选答案的依据；**0.180.0 的发布代码**里还没有这套判断。

按 19f38c 的源码，`item/completed` 里的 agent message 可以带 `phase`：

- `final_answer`：模型标记的正式答复；
- 不带 `phase`：没有标签的答复；
- `commentary`、`partial_answer` 等：进度或中间文本，不进候选。

只有 `phase === "final_answer"` 或 `phase === undefined` 的消息才参与 `finalResponse` 的挑选。其余的照常出现在 `items` 数组里，但不参与答案选择。所以「最后消息」和「最终答案」在主干里已经是两个不同的概念。

## 候选优先级与全空回退

`run()` 在每轮里维护三个状态：`finalAnswer`、`fallback`、`blank`，都在 `turn.started` 时清空。规则是：

1. **最后一个非空 `final_answer`**：命中 `finalAnswer` 就直接返回；
2. 没有的话，取**最后一个非空、无 `phase` 的 agent message**，即 `fallback`；
3. 上面都没有非空候选时，**按同一优先级取一条空白文本**：`final_answer` 的空白优先于无 `phase` 的空白；
4. 连候选都没有，才返回空串 `""`。

返回值在源码里写成一个表达式：`finalAnswer ?? fallback ?? blank?.text ?? ""`。

空白怎么算：源码用 `!/[\S\uFEFF]/u.test(text)` 判空，文本里没有任何非空白字符才算空白；`\uFEFF`（BOM）在这个字符类里被当作非空白，只有 BOM 的文本不会被当成空白。

几组容易搞混的例子（均取自 PR #70977 的回归测试）：

| 消息顺序（phase → 文本） | `finalResponse` |
| --- | --- |
| final_answer → `message 0`，无 phase → `message 1` | `message 0` |
| final_answer → `message 0`，final_answer → `message 1` | `message 1` |
| 无 phase → `message 0`，无 phase → `message 1`，commentary | `message 1` |
| commentary，partial_answer | `""` |
| final_answer → `" "`，无 phase → `"answer"` | `"answer"` |
| final_answer → `" "`，无 phase → `"\t"` | `" "` |

## 按轮次和已完成消息 ID 防重放

去重不在 `run()` 里，而在事件适配层 `AppServerEvents`：

- 新增 `completedMessageIds = new Set<string>()`；
- `turn/started` 时清空这个集合，所以**按轮次**重置；
- 每条 `agentMessage` 的 `item/completed` 发出时记下它的 `raw.id`；
- 到 `turn/completed` 且 `turn.status === "completed"` 时，取摘要里最后一条 `agentMessage` 作为 `finalMessage`，只有它的 `id` **不在集合里**才补发一条 `item.completed`。

因此：

- 摘要重放同一轮已发过的消息（同一个 ID）→ 不再补发；
- 同一轮里文本相同但 ID 不同 → 两条都保留（不是按文本去重）；
- 下一轮 `turn/started` 清空集合后，同样的 ID 再出现 → 正常发出。

上游回归测试「does not replay an earlier answer from the turn summary after commentary」先发 `final_answer` 的答案、再发 commentary，最后 `turn/completed` 摘要里带上那条答案，结果只发出两条 `item.completed`（答案与 commentary）加一个 `turn.completed`，没有第三条重放。

PR #70987 还补了一个相关细节：缺失的 usage 不再被当成 0。适配层在整轮都没收到 `thread/tokenUsage/updated` 时给 usage 打上内部标记（源码里的 `missingUsage`），`run()` 会跳过这种 `turn.completed` 的累加，返回的 `usage` 保持 `null`，不会把「缺失」记成一份全 0 的用量。

## 回归样例

PR #70977 的测试把 12 组 phase 与文本的组合逐一断言 `finalResponse`；PR #70987 再把空白 assistant 消息、缺失 usage 与跨轮工具状态补进来。

我在离线脚本里按同一逻辑重写了 `run()` 的选择和 `completedMessageIds` 的判定，跑了两组断言，均通过（这是模拟，不是 SDK 实跑）：

```text
selection: 13 cases PASS
0.180.0 last-message rule on same events: Progress PASS (shows the old pitfall)
dedupe: replay same id suppressed, new turn resets, PASS
dedupe is by id, not by text: PASS
all simulation assertions passed
```

第一行对应 PR 测试里的 12 组组合加上「final_answer 后尾随 commentary」；第二行用同一组事件验证 0.180.0 的规则确实会返回 `Progress`。

想在自己的仓库里确认，可以做两件事：

1. 看安装进来的包或源码里有没有 `phase === "final_answer"` 这一判断（`sdk/typescript/src/thread.ts`）；
2. 用两条 `item.completed`（final_answer、commentary）加一条带同 ID 的 `turn/completed` 摘要写测试，断言 `finalResponse` 仍是 final_answer，且事件流里只有一个答案条目。

没有上述判断的版本，要么等包含 #70977 的发行版，要么自己从主分支构建；不要把本页的主干行为当成 0.180.0 已有的能力。

## 相关阅读

- [Codex SDK 入门：用 TypeScript 或 Python 在自己的程序里启动、继续和恢复 Codex 线程](./17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)：`run()`、`runStreamed()` 和线程的基本用法。
- [Codex CLI 的 Working 行：区分流式回复、计划流与中断提示](./55-Codex-CLI-Working行区分流式输出计划流与中断状态.md)：终端里怎样区分流式进度和最终答复。
- [Codex Python SDK 什么时候调用 steer 和 interrupt](./64-Codex-Python-SDK等待turn-started再调用steer与interrupt.md)：同一批主分支改动里的 Python 侧示例。

## 参考资料

- [openai/codex PR #70977：Preserve final answers and streamed item state in the TypeScript SDK](https://github.com/openai/codex/pull/70977)
- [openai/codex PR #70987：Preserve App Server tool state across turns in the TypeScript SDK](https://github.com/openai/codex/pull/70987)
- [提交 19f38c931b1c88afc2663f3b091aec2877ae2853 的 sdk/typescript/src/thread.ts](https://github.com/openai/codex/blob/19f38c931b1c88afc2663f3b091aec2877ae2853/sdk/typescript/src/thread.ts)
- [同提交的 sdk/typescript/src/appServerEvents.ts](https://github.com/openai/codex/blob/19f38c931b1c88afc2663f3b091aec2877ae2853/sdk/typescript/src/appServerEvents.ts)
- [openai/codex Release rust-v0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0)

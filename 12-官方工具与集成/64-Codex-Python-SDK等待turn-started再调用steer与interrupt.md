---
id: codex-python-sdk-turn-control
title: "Codex Python SDK 什么时候调用 steer 和 interrupt：等到 turn/started 再控制当前轮次"
seo_title: "Codex Python SDK 的 steer 与 interrupt：等 turn/started 再控制轮次"
description: "openai/codex 主分支 PR #70998 只改 Python SDK 的同步、异步示例和集成测试：在事件流里等到 turn/started 才调用 steer() 或 interrupt()，从 item/completed 的 agentMessage 取回复，核对 steer 后是 completed、interrupt 后是 interrupted、后续轮次是 completed。没有新增 API，未用 sleep；截至 2026-12-27 尚未发布。"
lede: "turn() 返回 handle 不等于服务端已把这一轮激活。示例改成在事件流里等到 turn/started 再 steer 或 interrupt，最后看 turn/completed 的终态。"
url: /guides/codex-python-sdk-turn-control
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [SDK]
difficulty: 进阶
order: 64
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-27
date_modified: 2026-12-27
verified_on: 2026-12-27
official_ref: https://github.com/openai/codex/pull/70998
keywords: [openai-codex, steer, interrupt, turn/started, turn/completed, Python SDK]
related: [codex-sdk-typescript-python, codex-cli-working-row-streaming, codex-typescript-sdk-final-response]
howto: true
faq:
  - q: thread.turn() 返回之后能马上调用 steer() 或 interrupt() 吗？
    a: 示例不再这样写。turn() 返回的只是这一轮的句柄；合并后的示例先在 turn.stream() 里等到 turn/started 通知，再发 steer 或 interrupt。不要用 sleep 去赌时机，也不能承诺 steer 一定「赶上」已经快结束的轮次。
  - q: steer()、interrupt() 是这次新加的 API 吗？
    a: 不是。PR #70998 只改了 sdk/python/examples/14_turn_controls 下的 sync.py、async.py 和集成测试；TurnHandle、AsyncTurnHandle 上的 steer()、interrupt()、stream()、run() 在 api.py 里本来就有。
  - q: steer 之后那一轮最后是什么状态？interrupt 呢？
    a: 示例和集成测试要求 steer 的一轮以 completed 结束、被 interrupt 的一轮以 interrupted 结束，随后新开的一轮要以 completed 结束。interrupt() 只是发出中断请求，终态看 turn/completed 里的 status。
  - q: 没收到 turn/started 或 turn/completed 会怎样？
    a: 示例在循环结束后检查 steer_result 与状态值，任一为 None 就抛 RuntimeError("expected turn/started and turn/completed")。stream() 自己只在收到对应 turn/completed 后结束，所以循环正常退出却缺状态，就说明事件序列不完整。
  - q: 被打断后还能继续这个 thread 吗？
    a: 集成测试紧接着用同一个 thread 调 thread.turn("Say 'ok' only.").run()，并断言后续轮次为 completed。steer 和 interrupt 控制的是当前轮次；下一轮要拿新的 turn handle 和新的 stream。
---

# Codex Python SDK 什么时候调用 steer 和 interrupt：等到 turn/started 再控制当前轮次

> 版本与范围：本文按 openai/codex PR [#70998](https://github.com/openai/codex/pull/70998)（2026-12-27 00:46 UTC 合并，提交 `19f38c931b1c88afc2663f3b091aec2877ae2853`）核对。改动只在 `sdk/python/examples/14_turn_controls/sync.py`、`async.py` 和 `sdk/python/tests/test_real_app_server_integration.py`；`TurnHandle`、`AsyncTurnHandle` 与它们的 `steer()`、`interrupt()`、`stream()`、`run()` 在 `sdk/python/src/openai_codex/api.py` 里本来就有，**不是新增 API**。本文没有安装 `openai-codex`、没有启动 app-server、也没有发模型请求：流程断言来自离线模拟事件，不是实跑结果。**截至 2026-12-27，这项示例改动没有对应的稳定发行版。**

## 返回不等于激活

`thread.turn(...)` 发出 `turn/start`，拿到响应后马上返回一个 `TurnHandle`（同步）或 `AsyncTurnHandle`（异步），句柄上有 `id`、`steer()`、`interrupt()`、`stream()`、`run()`。这个返回值只说明会话开出了一个轮次句柄，**不等于服务端已经通知「这一轮开始了」**。

PR #70998 之前，示例和集成测试在 `thread.turn(...)` 返回之后就直接调用 `steer(...)` 或 `interrupt()`。合并后的示例改成先消费事件流，在收到 `turn/started` 这个通知之后再调用：

```python
steer_turn = thread.turn("Count from 1 to 40 with commas, then one summary sentence.")
steer_result = None
for event in steer_turn.stream():
    if event.method == "turn/started":
        steer_result = steer_turn.steer("Keep it brief and stop after 10 numbers.")
```

原来集成测试里的 `model="gpt-5.4"` 和 `config={"model_reasoning_effort": "high"}` 也一并去掉，改成直接 `codex.thread_start()`。

**不要用 `sleep` 去等**：睡多久都不能证明服务端已经把这一轮激活，也不能保证 steer 一定「赶上」还在跑的轮次。示例只用事件本身当条件。

## 同步和异步等事件

`TurnHandle.stream()` 与 `AsyncTurnHandle.stream()` 分发的都是同一种通知对象，写法只差 `for` / `async for` 和 `await`：

| 动作 | 同步示例（sync.py） | 异步示例（async.py） |
| --- | --- | --- |
| 取事件流 | `for event in turn.stream():` | `async for event in turn.stream():` |
| 等激活后 steer | `event.method == "turn/started"` 时 `turn.steer(...)` | 同一条件里 `await turn.steer(...)` |
| 等激活后 interrupt | `event.method == "turn/started"` 时 `turn.interrupt()` | 同一条件里 `await turn.interrupt()` |
| 读终态 | `event.method == "turn/completed"` 时读 `event.payload.turn.status.value` | 同左 |

`stream()` 只转发路由到这个 turn id 的通知，收到对应的 `turn/completed` 后结束。两段示例都在循环结束后检查 `steer_result is None or steer_completed_status is None`，缺一个就抛 `RuntimeError("expected turn/started and turn/completed")`——这是给「事件没按预期来」留的显式失败，而不是继续去读一个不存在的结果。

## 从 item/completed 取回复

steer 的示例从 `item/completed` 里取回复，分两步判断：

```python
elif event.method == "item/completed":
    item = getattr(event.payload, "item", None)
    if isinstance(item, ThreadItem) and item.root.type == "agentMessage":
        steer_preview = item.root.text
```

- 先拿 `getattr(event.payload, "item", None)`：不是每一种 `item/completed` 都带 `item`；
- 再确认它是 `ThreadItem` 且 `root.type == "agentMessage"`，才读 `root.text`。

interrupt 那一段收集的是 `item/agentMessage/delta` 的 `payload.delta`，拼成一份预览（`interrupt_preview`），同时仍然等 `turn/completed` 给终态。增量只是预览，不要把它当成最终回复。

## interrupt 后查终态

示例和集成测试对三个终态都有断言：

- steer 的那一轮：`steer.final.status: completed`；
- interrupt 的那一轮：`interrupt.final.status: interrupted`；
- 被打断之后再开的新一轮：`follow_up` 的 `status` 是 `completed`。

集成测试把「收到 turn/started 就打断，再开下一轮」写在同一段代码里：

```python
turn = thread.turn("Count from 1 to 200 with commas.")
status = None
for event in turn.stream():
    if event.method == "turn/started":
        turn.interrupt()
    elif event.method == "turn/completed":
        status = event.payload.turn.status.value
follow_up = thread.turn("Say 'ok' only.").run()
```

断言从原来宽松的「`completed` 或 `failed`」收紧成 `{"interrupted_turn": "interrupted", "follow_up": "completed"}`。`interrupt()` 只是**请求**中断，最后是不是 `interrupted`，以 `turn/completed` 里的状态为准。

## 缺事件与后续轮次

- **没等到 `turn/started`**：`steer_result` 一直是 `None`，示例在循环结束后抛 `RuntimeError`；不调用 steer，也不靠 sleep 补。
- **没收到 `turn/completed`**：状态值为 `None`，同样抛错。`stream()` 只在收到对应 `turn/completed` 时结束，所以循环自然退出却缺状态，就说明事件序列不完整。
- **后续轮次**：`steer`、`interrupt` 控制的都是**当前**这一轮；下一轮要用新的 `thread.turn(...)` 拿到的新句柄和新事件流。上一轮 `interrupted` 不代表下一轮也会被打断，测试要求下一轮自己是 `completed`。

离线模拟：我用假的同步事件流（`turn/started` → delta → `item/completed` → `turn/completed`）与异步事件流分别跑了和示例相同的判断，并模拟了缺 `turn/started`、缺 `turn/completed` 两种异常：

```text
sync steer: status completed preview '1-10' PASS
sync interrupt: status interrupted deltas '1, 2, 3, 4' PASS
sync follow-up: status completed PASS
missing turn/started -> expected turn/started and turn/completed PASS
missing turn/completed -> expected turn/started and turn/completed PASS
control after turn/started only: ['turn/started', 'steer()', 'item/agentMessage/delta'] PASS
async steer: status completed preview '1-10' PASS
all simulation assertions passed
```

再次说明：这些是离线脚本的断言，不是连接真实 app-server 的实测；真实模型 steer 后实际回复什么、哪一刻完成，因任务而异。

## 相关阅读

- [Codex SDK 入门：用 TypeScript 或 Python 在自己的程序里启动、继续和恢复 Codex 线程](./17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)：`run()`、`runStreamed()`（Python 侧为 `stream()`／`run()` 风格）与线程的基本用法。
- [Codex CLI 的 Working 行：区分流式回复、计划流与中断提示](./55-Codex-CLI-Working行区分流式输出计划流与中断状态.md)：终端里怎样区分流式进度和最终答复。
- [Codex TypeScript SDK 为什么把进度当答案](./63-Codex-TypeScript-SDK如何选择finalResponse与避免流式重复.md)：同一批主分支改动里的 TypeScript `finalResponse` 选择与去重。

## 参考资料

- [openai/codex PR #70998](https://github.com/openai/codex/pull/70998)
- [同提交的 sdk/python/examples/14_turn_controls/sync.py](https://github.com/openai/codex/blob/19f38c931b1c88afc2663f3b091aec2877ae2853/sdk/python/examples/14_turn_controls/sync.py)
- [同提交的 sdk/python/examples/14_turn_controls/async.py](https://github.com/openai/codex/blob/19f38c931b1c88afc2663f3b091aec2877ae2853/sdk/python/examples/14_turn_controls/async.py)
- [同提交的 sdk/python/tests/test_real_app_server_integration.py](https://github.com/openai/codex/blob/19f38c931b1c88afc2663f3b091aec2877ae2853/sdk/python/tests/test_real_app_server_integration.py)
- [同提交的 sdk/python/src/openai_codex/api.py](https://github.com/openai/codex/blob/19f38c931b1c88afc2663f3b091aec2877ae2853/sdk/python/src/openai_codex/api.py)

---
id: codex-python-sdk-turn-control
title: "Codex Python SDK 什么时候调用 steer 和 interrupt：等到 turn/started 再控制当前轮次"
seo_title: "Codex Python SDK 的 steer 与 interrupt：等 turn/started 再控制轮次"
description: "openai/codex 主分支 PR #70998 只改 Python SDK 的同步、异步示例和集成测试：在事件流里等到 turn/started 才调用 steer() 或 interrupt()，从 item/completed 的 agentMessage 取预览。示例只检查调用结果与终态值不为 None 并打印终态，failed 也能通过这道守卫；真正断言 steer 后 completed、interrupt 后 interrupted、随后独立一轮 completed 的是集成测试和输出断言。没有新增 API，未用 sleep；截至 2026-12-27 尚未进入稳定发行版。"
lede: "turn() 返回 handle 不等于服务端已把这一轮激活。示例改成在事件流里等到 turn/started 再 steer 或 interrupt，打印 turn/completed 的终态；终态断言放在测试里。"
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
    a: '不是。PR #70998 只改了 sdk/python/examples/14_turn_controls 下的 sync.py、async.py 和集成测试；TurnHandle、AsyncTurnHandle 上的 steer()、interrupt()、stream()、run() 在 api.py 里本来就有。'
  - q: steer 之后那一轮最后是什么状态？interrupt 呢？
    a: 示例只检查 steer_result／interrupt_result 与终态值不是 None，然后把终态打印出来，并不校验终态必须是 completed 或 interrupted；如果 turn/completed 的 status 是 failed，两个值仍不是 None，示例守卫照样放行。做断言的是集成测试和示例输出断言：steer 的一轮 completed、被 interrupt 的一轮 interrupted、被打断后新开的独立一轮 completed。interrupt() 只是发出中断请求，终态看 turn/completed 里的 status。
  - q: 没收到 turn/started 或 turn/completed 会怎样？
    a: 示例在循环结束后只检查 steer_result 与终态值是否为 None，任一为 None 才抛 RuntimeError("expected turn/started and turn/completed")。缺 turn/started 但收到了 turn/completed 时，状态有值而调用结果为 None，会触发这道守卫。对真实的 TurnHandle.stream()，循环只在收到匹配的 turn/completed 后正常退出；缺 turn/completed 时它可能继续等待，或在传输关闭时抛出 TransportClosedError 等传输错误，不保证会走到示例的 RuntimeError。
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
| 创建本轮句柄 | `turn = thread.turn(...)` | `turn = await thread.turn(...)` |
| 取事件流 | `for event in turn.stream():` | `async for event in turn.stream():` |
| 等激活后 steer | `event.method == "turn/started"` 时 `turn.steer(...)` | 同一条件里 `await turn.steer(...)` |
| 等激活后 interrupt | `event.method == "turn/started"` 时 `turn.interrupt()` | 同一条件里 `await turn.interrupt()` |
| 读终态 | `event.method == "turn/completed"` 时读 `event.payload.turn.status.value` | 同左 |

`stream()` 只转发路由到这个 turn id 的通知，收到对应的 `turn/completed` 后结束。两段示例都在循环结束后检查 `steer_result is None or steer_completed_status is None`，缺一个就抛 `RuntimeError("expected turn/started and turn/completed")`。这道守卫只检查「有没有拿到调用结果和终态字符串」，不校验终态值：哪怕 `turn/completed` 的 status 是 `failed`，只要两个值都不是 None，示例也会照常往下走并打印。

## 从 item/completed 取回复

steer 的示例从 `item/completed` 里取回复，分两步判断：

```python
elif event.method == "item/completed":
    item = getattr(event.payload, "item", None)
    if isinstance(item, ThreadItem) and item.root.type == "agentMessage":
        steer_preview = item.root.text
```

- 生成的 Schema 里 `ItemCompletedNotification` 的 `item: ThreadItem` 是必填字段（`generated/v2_all.py`）；示例里的 `getattr(event.payload, "item", None)` 是防御性写法，不是因为有哪一种 `item/completed` 不带 `item`；
- 再用 `isinstance(item, ThreadItem)` 与 `root.type == "agentMessage"` 收窄类型，才读 `root.text`。示例顶部的 `from openai_codex.types import ThreadItem` 就是给这个判断用的。

`steer_preview` 只是循环里最后一条 `agentMessage` 的文本，用于显示预览，不保证是最终回复。interrupt 那一段收集的是 `item/agentMessage/delta` 的 `payload.delta`，拼成一份预览（`interrupt_preview`），同时仍然等 `turn/completed` 给终态。增量同样只是预览，不要把它当成最终回复。

## interrupt 后查终态

三个终态的断言来自集成测试，不是示例里的 None 守卫：

- steer 的那一轮：`test_real_examples_run_and_assert` 检查示例输出的 `steer.final.status: completed`；
- interrupt 的那一轮：同一测试检查示例输出的 `interrupt.final.status: interrupted`；
- 被打断之后再开的新一轮：`test_real_turn_interrupt_smoke` 断言 `interrupted_turn` 为 `interrupted`、`follow_up` 为 `completed`。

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

- **没等到 `turn/started`，但收到了 `turn/completed`**：状态能填上，`steer_result`／`interrupt_result` 仍是 `None`，示例在循环结束后抛 `RuntimeError`；不调用 steer，也不靠 sleep 补。
- **没收到 `turn/completed`**：真实的 `stream()` 只在收到匹配的 `turn/completed` 后正常结束（`api.py` 的 `stream()`），所以它可能一直等待；传输关闭或订阅关闭时会抛出 `TransportClosedError` 一类的传输错误。不能保证会出现示例的 `RuntimeError`——示例的守卫只有在循环退出后才会执行。
- **后续轮次**：`steer`、`interrupt` 控制的都是**当前**这一轮；下一轮要用新的 `thread.turn(...)` 拿到的新句柄和新事件流。上一轮 `interrupted` 不代表下一轮也会被打断，测试要求下一轮自己是 `completed`。

离线模拟：我用假的同步事件流（`turn/started` → delta → `item/completed` → `turn/completed`）与异步事件流分别跑了和示例相同的判断，并覆盖了 `failed` 终态、缺 `turn/started`、缺 `turn/completed`（传输关闭与继续等待两种走向）：

```text
PASS sync steer: completed passes guard, preview from last agentMessage
PASS failed status also passes the None-only example guard
PASS integration-test assertion rejects failed where completed is required
PASS sync interrupt: interrupted status, delta preview
PASS follow-up uses a new stream and is completed
PASS missing turn/started but completion present raises guard
PASS missing completion + closed transport raises transport error
PASS missing completion + open subscription keeps waiting (guard never reached)
PASS steer() only after turn/started
PASS async steer: completed passes guard
PASS async failed also passes the None-only guard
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

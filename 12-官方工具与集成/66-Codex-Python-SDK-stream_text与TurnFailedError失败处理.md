---
id: codex-python-sdk-stream-text-turn-failed-error
title: "Codex Python SDK 流式输出为何有文字仍会失败：在 stream_text() 迭代中捕获 TurnFailedError"
seo_title: "Codex Python SDK 流式失败：stream_text、TurnFailedError 与终态"
description: "区分部分文本、失败和中断，不把半截结果交付。"
lede: "已经收到几段 delta，不代表这一轮成功。失败可能在首片前发生，也可能在部分输出后才到达；try 要包住整个 for 或 async for。"
url: /guides/codex-python-sdk-stream-text-turn-failed-error
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [SDK]
difficulty: 进阶
order: 66
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-28
date_modified: 2026-12-28
verified_on: 2026-12-28
official_ref: https://github.com/openai/codex/pull/71222
keywords: [stream_text, TurnFailedError, Python SDK, 流式失败, turn/completed]
related: [codex-sdk-typescript-python, codex-python-sdk-turn-control, codex-python-sdk-pydantic-output]
howto: true
faq:
  - q: stream_text() 已经输出了文字，为什么还会失败？
    a: "delta 是中间片段，不是成功回执。合并后的主干实现会在收到 failed 的 turn/completed 时抛 TurnFailedError，即使此前的 delta 已经通过迭代器交给了调用方。"
  - q: try/except 应该包哪一段？
    a: "包住整个 for 或 async for，不要只包获取迭代器的那一行，也不要只在每片文本的处理代码里捕异常。失败可能在没有首片时发生，也可能在已经 yield 若干片后发生；生成器只有在继续迭代时才会走到终态检查。"
  - q: 循环没有抛异常，能判定这一轮 completed 了吗？
    a: "不能。stream_text() 在开始迭代时自己发起并消费这一轮，遇到 completed 或 interrupted 都可能正常结束，只把 failed 转成异常。不能事后再对同一轮调 run()，也不能另发一轮追认；要明确终态，须在开始时就改用 thread.run()／handle.run() 读 TurnResult.status，或消费同一个 handle.stream() 里 turn/completed 的 payload.turn.status。"
  - q: TurnFailedError.error 一定存在吗？
    a: "不一定。error 是 TurnError 或 None；服务器省略错误对象时它就是 None。先判断再读 error.codex_error_info，不要写 exc.error.message。"
  - q: 现在安装 PyPI 的 openai-codex 0.180.0 就有这个行为吗？
    a: "没有。2026-12-28 核对时 PyPI latest 仍是 0.180.0；wheel 里的 stream_text() 遇到 failed 终态直接结束，不抛 TurnFailedError，包内也没有这个类。改动来自之后合入主干的 PR #71222，不能把示例直接套到 0.180.0。"
---

# Codex Python SDK 流式输出为何有文字仍会失败：在 stream_text() 迭代中捕获 TurnFailedError

> 版本状态：本文按 openai/codex PR [#71222](https://github.com/openai/codex/pull/71222) 核对。该 PR 于 2026-12-27 16:52 UTC 合入，固定提交为 `2c2394b0b219ba456938f3e8bd0c588f6b16e1f2`。依据同一提交的 `sdk/python/docs/api-reference.md`、同步与异步客户端的 `stream_text()` 实现、`api.py` 的 `TurnHandle`／`AsyncTurnHandle` 和 `tests/test_stream_text.py`。2026-12-28 查询 PyPI 时，`openai-codex` latest 仍是 0.180.0；它的 wheel 没有 `TurnFailedError`，也没有主干新增的失败轮异常分支。下面的 Python 代码是接口用法说明，终态清单来自离线模拟，**没有安装该主干版本、启动 app-server 或请求模型**，没有新增截图。

流式界面很容易让人产生一个错觉：屏幕上已经有文字，任务就至少完成了一半。`stream_text()` 的 `delta` 只说明服务端已经产出了某个 agent message 的片段；一轮任务最后仍可能以失败结束。新实现的职责是让调用方看见这个失败，而不是把部分文本冒充成正常结束。

**一句话**：在迭代循环外捕获 `TurnFailedError`，把它显示为失败；已经收到的文字只是未提交的预览，不能因为回调跑过就写入正式结果。

## delta 不代表成功

`CodexClient.stream_text()` 和 `AsyncCodexClient.stream_text()` 处理的是低层文本增量：开始迭代时，它们会通过 `_start_turn(..., for_handle=False)` 自己发起一轮，并消费该轮通知直到 `turn/completed`。测试里的每条 `item/agentMessage/delta` 在合并后都会被 yield；随后收到 `turn/completed` 时，客户端检查 `status`。如果状态是 `failed`，迭代器抛出 `TurnFailedError`。

失败有两种到达顺序：

1. 首片 delta 之前就收到 failed：循环在第一次取下一项时抛出，已经得到的文本为空；
2. 已经收到一片或几片 delta，随后收到 failed：这些片可能已经进入你的列表或界面，但继续迭代时会抛异常。

所以不能这样判断：

```python
# 错误：只要拿到了文本就当作完成
text = ""
for chunk in client.stream_text(thread_id, prompt):
    text += chunk.delta
```

这段代码无法在异常路径上收尾，也没有区分自然结束的不同原因。至少要区分“迭代器自然结束”和“抛出 `TurnFailedError`”，但自然结束仍不等于任务已完成。

`stream_text()` 自己发起并消费了本轮，所以不能在同一轮结束后再用 `thread.run()` 或 `handle.run()` 补读状态，更不能事后另发一轮来追认上一轮——那会启动新一轮，结果不是原来这一轮。要同时拿到文本和最终状态，必须在任务开始时选另一条入口：`handle = thread.turn(...)`（异步为 `handle = await async_thread.turn(...)`）后只消费同一个 `handle.stream()`，从 `turn/completed` 通知的 `payload.turn.status` 读终态；或者用 `thread.run()`／`handle.run()` 的 `TurnResult.status`（`failed` 仍抛 `TurnFailedError`）。入口选择见后面的“要终态，从一开始就选对入口”。

## 循环外捕获异常

同步和异步写法都要把 `try` 放在循环外。下面两个函数假定调用方已创建并初始化好同步 `CodexClient` 或异步 `AsyncCodexClient` 实例，只展示如何消费迭代器。`Codex`／`AsyncCodex` 是高层封装，并不公开它们内部的低层客户端（只保存在私有 `_client` 字段里），不要通过私有字段去取；这两个低层客户端分别从 `openai_codex.client` 和 `openai_codex.async_client` 导入，创建与初始化方式见本节末尾。`show_preview` 和 `show_preview_async` 是占位函数，换成你自己的界面更新逻辑：

```python
from openai_codex import CodexError, TurnFailedError


def show_preview(text: str) -> None:
    """占位：同步界面更新；换成你的展示逻辑。"""
    print(text)


def read_text(client, thread_id: str, prompt: str):
    parts: list[str] = []
    try:
        for chunk in client.stream_text(thread_id, prompt):
            parts.append(chunk.delta)
            show_preview("".join(parts))  # 只更新界面，不写最终结果
    except TurnFailedError as exc:
        return {
            "state": "failed",
            "partial": "".join(parts),
            "error": exc.error,  # 可能是 None
        }
    except CodexError as exc:
        return {"state": "sdk_error", "partial": "".join(parts), "cause": exc}

    return {"state": "ended_normally", "text": "".join(parts)}
```

异步版本使用同一种边界，只把 `for` 换成 `async for`：

```python
async def show_preview_async(text: str) -> None:
    """占位：异步界面更新；可在这里 await 你自己的 I/O。"""
    print(text)


async def read_text_async(client, thread_id: str, prompt: str):
    parts: list[str] = []
    try:
        async for chunk in client.stream_text(thread_id, prompt):
            parts.append(chunk.delta)
            await show_preview_async("".join(parts))
    except TurnFailedError as exc:
        return {
            "state": "failed",
            "partial": "".join(parts),
            "error": exc.error,
        }
    except CodexError as exc:
        return {"state": "sdk_error", "partial": "".join(parts), "cause": exc}

    return {"state": "ended_normally", "text": "".join(parts)}
```

上面两个函数只负责消费迭代器。调用方要自己创建并初始化低层客户端：

```python
import asyncio

from openai_codex.client import CodexClient
from openai_codex.async_client import AsyncCodexClient


def run_sync() -> None:
    with CodexClient() as client:  # with 只调用 start()，不会自动 initialize
        client.initialize()
        thread_id = client.thread_start().thread.id
        outcome = read_text(client, thread_id, "用一句话说明这次修改。")
        print(outcome)


async def main() -> None:
    async with AsyncCodexClient() as client:  # async with 同样只 start()
        await client.initialize()
        thread_id = (await client.thread_start()).thread.id
        outcome = await read_text_async(client, thread_id, "用一句话说明这次修改。")
        print(outcome)


run_sync()
asyncio.run(main())
```

`Codex` 和 `AsyncCodex` 是高层封装，它们只把低层客户端保存在私有字段里，没有公开的取出方式；要用 `stream_text()` 时，自己从 `openai_codex.client` 导入 `CodexClient`、从 `openai_codex.async_client` 导入 `AsyncCodexClient` 即可。`with`／`async with` 只调用 `start()` 打开连接：要显式调用 `initialize()` 完成初始化，再用 `thread_start()` 返回的 `.thread.id` 作为 `stream_text()` 的 `thread_id`；没初始化就调用 `thread_start()` 等请求，app-server 会以 `Not initialized` 拒绝。异步客户端的 `initialize()` 和 `thread_start()` 都要逐个 `await`，`stream_text()` 仍用 `async for` 消费。

捕获顺序有实际含义：文档说明 `TurnFailedError` 继承自 `CodexError` 和 `RuntimeError` 所在的异常层次，应先用专门的 `except TurnFailedError` 分支处理失败轮，再处理更宽泛的 SDK 异常。不要把捕获放在 `for` 循环内部，也不要把整个应用写成一个宽泛的 `except Exception` 后继续交付文本。传输断开、调用参数错误和服务端报告 turn failed 是不同问题，混合以后既无法重试，也无法告诉用户是否要换参数。

异常处理不会撤回已经 yield 的片段。若你的写入流程不能回滚，最好先在内存或临时缓冲区保存，等正常终态确认后再一次性提交。若必须边流边展示，就把输出明确标成“正在生成／已失败”，并提供整段丢弃入口。

## error 可空与终态分流

`TurnFailedError.error` 的类型是 `TurnError | None`。PR 的测试特意覆盖了 `registered` 和 `async_api` 组合：无论通知是否已登记、同步还是异步，failed 终态都会在迭代时抛出同一类异常，并保留服务器返回的 error 对象。测试里的 error 含 `message` 和 `codexErrorInfo.httpConnectionFailed.httpStatusCode = 503`。但服务器也可以省略整个 error；这时 `exc.error` 是 `None`，异常仍然表示失败。

因此，展示错误时应先分支：

```python
def describe_turn_error(error) -> str:
    """占位：按实际 SDK 版本的 TurnError 字段读取并先脱敏。"""
    return "任务失败（错误详情已隐藏）"


def failure_detail(exc: TurnFailedError) -> str:
    if exc.error is None:
        return "任务失败，服务器没有附带详细错误对象"

    # 只有在 exc.error 存在时才访问它的字段。
    return describe_turn_error(exc.error)
```

`describe_turn_error` 是占位，不演示具体字段读取。保留原始 `error` 对诊断有价值。`codex_error_info` 可以指出连接失败一类原因，HTTP 状态码也藏在相应结构中；不要把整个对象直接拼进公开日志，先用你已知的字段做脱敏。不要因为 `error is None` 就改判成功，也不要把 `str(exc)` 当成稳定的机器接口。

按合并后的行为，可以把常见路径分开：

| `turn/completed` 的结果 | `stream_text()` 的表现 | 单独用它的调用方该做什么 |
| --- | --- | --- |
| `failed` | 在迭代时抛出 `TurnFailedError`，即使此前已有 delta | 标为失败，保留已收到的片段用于排障，不作为最终结果提交 |
| `completed` | 自然结束，没有 `TurnFailedError` | 无法仅凭自然结束确认完成；需要 status 就从开始换入口 |
| `interrupted` | 自然结束，没有 `TurnFailedError` | 无法仅凭自然结束区分中断；需要 status 就从开始换入口 |
| 传输或其他 SDK 错误 | 由相应异常路径报告 | 与 failed turn 分开记录和处理 |

关键限制是“completed”和“interrupted”两行：**自然结束不是“成功”的同义词。** `stream_text()` 只给你文本增量，并把 failed 变成异常；它没有提供一个可靠的布尔返回值来告诉你自然结束时到底是 completed 还是 interrupted。不要从“有文本且没抛异常”推导 completed，也不要等它结束后再发一轮去问“刚才那轮怎么样”。

### 要终态，从一开始就选对入口

能不能读到终态，取决于创建这一轮时选了哪个入口，而不是事后补一次调用：

| 目的 | 开始时选择 | 终态从哪里来 |
| --- | --- | --- |
| 只要最终结果和 status，不需要增量文本 | `thread.run(...)`（异步 `await async_thread.run(...)`）或 `handle.run()` | 返回的 `TurnResult.status`；`failed` 抛 `TurnFailedError` |
| 既要增量文本又要终态 | `handle = thread.turn(...)`（异步 `handle = await async_thread.turn(...)`），只消费同一个 `handle.stream()` | 自己检查 `turn/completed` 通知的 `payload.turn.status`；`TurnHandle.stream()` 本身不抛 `TurnFailedError` |
| 只要文本增量，失败可用异常表达 | `client.stream_text(thread_id, prompt)` | failed 抛 `TurnFailedError`；completed 与 interrupted 都可能自然结束 |

选 `handle.stream()` 时，原样消费这一轮的通知即可（下面是核心分支，实际应用仍要在外层捕获传输或 SDK 异常）：

```python
from openai_codex import Codex

with Codex() as codex:
    thread = codex.thread_start()
    handle = thread.turn("用一句话说明这次修改。")

    parts: list[str] = []
    status = None
    for event in handle.stream():
        payload = event.payload
        if event.method == "item/agentMessage/delta":
            parts.append(payload.delta)
            show_preview("".join(parts))  # 沿用上文“循环外捕获异常”里的占位函数
        elif event.method == "turn/completed":
            status = payload.turn.status  # TurnStatus: completed / interrupted / failed

    # 这里拿到的是这一个 handle 的终态；failed 时也检查 payload.turn.error。
```

一个 handle 只能有一个消费者：不能先 `stream()` 再 `run()`（文档要求每个 handle 只选一种消费方式）。如果只需要终态，`handle.run()` 或 `thread.run()` 更省事；如果还要流式展示，就必须从头消费同一个 `handle.stream()`，并自己把 `completed`、`interrupted`、`failed` 分流。`TurnHandle.stream()` 遇 `turn/completed` 就结束，不会把 failed 轮转成 `TurnFailedError`，所以用这条入口时失败判断要读 `payload.turn.status`（必要时再看 `payload.turn.error`）。

## 旧版对照和验收

0.180.0 与主干的差别在终态收尾。对 0.180.0 wheel 的静态检查显示，`stream_text()` 收到 `turn/completed` 后会结束循环，没有在 failed 时抛异常；它也不导出 `TurnFailedError`。后果是同一个事件序列在旧版中可能表现为：

```text
已经收到 delta：partial、 answer
随后收到 turn/completed：failed
0.180.0 的 stream_text()：正常结束，没有报错
```

这不是“服务端没失败”，只是旧客户端没有把这个失败报告给这个底层方法。不要用旧版里“循环没异常”的观察，反证主干示例应该删掉异常处理；反过来，也不能把主干的 `TurnFailedError` 示例直接写进要求所有人都能运行的 0.180.0 教程。

离线模拟按同步、异步两种控制流重写了合并后的判断。首批 6 项检查通过：

```text
PASS failed_before_first_delta
PASS failed_after_partial_output
PASS completed
PASS interrupted
PASS failed_without_error_object
PASS old_0.180.0_silent_on_failed
6/6 checks passed
```

这 6 项断言了“失败可能没有首片”“部分输出后失败仍抛异常”“error=None”“completed 与 interrupted 都不抛这个异常”，以及旧版对 failed 的静默结束。

同一组离线模拟后来又补了 14 项检查，覆盖入口选择和异常顺序：`stream_text()` 在迭代时自己发起并消费的这一轮，和事后 `run()` 新开的一轮不是同一轮；只消费同一个 `handle.stream()` 时 failed／completed／interrupted 都不抛 `TurnFailedError`，终态要读 `payload.turn.status`；`handle.run()` 对 failed 仍抛 `TurnFailedError`；`TurnFailedError` 先于 `CodexError` 被捕获；异步路径里其他 `CodexError` 进入 `sdk_error` 分支，`error=None` 仍进入失败分支。两批合计 20 项。它们验证的是本文的事件分支、入口选择和示例理解，**不是对真实 app-server、网络 503 或安装包的运行测试**。

在自己的集成里可以这样验收：

1. 把 `try` 包在整个循环外；同步和异步各写一条目标用例。
2. 用测试替身依次投递“首片前 failed”“两片后 failed”“completed”“interrupted”，断言异常、收到的片段和最终展示状态分别正确。
3. 断言 `exc.error is None` 时仍进入失败分支；对象存在时只读取已确认字段，并对日志脱敏。
4. 需要区分完成与中断时，从一开始就选 `thread.run()`／`handle.run()` 读 `TurnResult.status`，或消费同一个 `handle.stream()` 的 `turn/completed`；不要等 `stream_text()` 自然结束后再发一轮。任务被中断时不要发出成功通知，也不要把首片前失败渲染成空答案。
5. 在锁定依赖版本的测试里做 `hasattr` 或导入检查前，先确认你装的是哪个发行版；不要把主干行为的测试标成 0.180.0 已通过。

相关用法见 [Codex SDK 入门](./17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)、[Python SDK 的 steer 与 interrupt](./64-Codex-Python-SDK等待turn-started再调用steer与interrupt.md) 和 [Python SDK 的 Pydantic 输出校验](./61-Codex-Python-SDK-0.180-Pydantic结构化输出-output-type与校验.md)。

## 参考资料

- [openai/codex PR #71222](https://github.com/openai/codex/pull/71222)
- [同一提交的 Python SDK API 参考](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/docs/api-reference.md)
- [同一提交的 TurnHandle 与 AsyncTurnHandle（api.py）](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/src/openai_codex/api.py)
- [同步客户端 client.py](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/src/openai_codex/client.py)
- [异步客户端 async_client.py](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/src/openai_codex/async_client.py)
- [tests/test_stream_text.py](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/tests/test_stream_text.py)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。

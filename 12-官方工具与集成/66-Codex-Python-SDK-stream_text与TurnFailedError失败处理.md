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
    a: "不能。这个底层方法遇到 completed 或 interrupted 都可能正常结束。它只把失败轮转成异常，不会用正常结束替你区分完成与中断；需要明确终态时，要读上层 stream() 或 run() 的终态。"
  - q: TurnFailedError.error 一定存在吗？
    a: "不一定。error 是 TurnError 或 None；服务器省略错误对象时它就是 None。先判断再读 error.codex_error_info，不要写 exc.error.message。"
  - q: 现在安装 PyPI 的 openai-codex 0.180.0 就有这个行为吗？
    a: "没有。2026-12-28 核对时 PyPI latest 仍是 0.180.0；wheel 里的 stream_text() 遇到 failed 终态直接结束，不抛 TurnFailedError，包内也没有这个类。改动来自之后合入主干的 PR #71222，不能把示例直接套到 0.180.0。"
---

# Codex Python SDK 流式输出为何有文字仍会失败：在 stream_text() 迭代中捕获 TurnFailedError

> 版本状态：本文按 openai/codex PR [#71222](https://github.com/openai/codex/pull/71222) 核对。该 PR 于 2026-12-27 16:52 UTC 合入，固定提交为 `2c2394b0b219ba456938f3e8bd0c588f6b16e1f2`。依据同一提交的 `sdk/python/docs/api-reference.md`、同步与异步客户端的 `stream_text()` 实现和 `tests/test_stream_text.py`。2026-12-28 查询 PyPI 时，`openai-codex` latest 仍是 0.180.0；它的 wheel 没有 `TurnFailedError`，也没有主干新增的失败轮异常分支。下面的 Python 代码是接口用法说明，终态清单来自离线模拟，**没有安装该主干版本、启动 app-server 或请求模型**，没有新增截图。

流式界面很容易让人产生一个错觉：屏幕上已经有文字，任务就至少完成了一半。`stream_text()` 的 `delta` 只说明服务端已经产出了某个 agent message 的片段；一轮任务最后仍可能以失败结束。新实现的职责是让调用方看见这个失败，而不是把部分文本冒充成正常结束。

**一句话**：在迭代循环外捕获 `TurnFailedError`，把它显示为失败；已经收到的文字只是未提交的预览，不能因为回调跑过就写入正式结果。

## delta 不代表成功

`CodexClient.stream_text()` 和 `AsyncCodexClient.stream_text()` 处理的是低层文本增量。测试里的每条 `item/agentMessage/delta` 在合并后都会被 yield；随后收到 `turn/completed` 时，客户端检查 `status`。如果状态是 `failed`，迭代器抛出 `TurnFailedError`。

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

## 循环外捕获异常

同步和异步写法都要把 `try` 放在循环外。下面两个函数假定调用方已创建并管理客户端，只展示如何消费迭代器：

```python
from openai_codex import CodexError, TurnFailedError


def read_text(client, thread_id: str, prompt: str):
    parts: list[str] = []
    try:
        for chunk in client.stream_text(thread_id, prompt):
            parts.append(chunk.delta)
            show_preview("".join(parts))  # 只更新界面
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
async def read_text_async(client, thread_id: str, prompt: str):
    parts: list[str] = []
    try:
        async for chunk in client.stream_text(thread_id, prompt):
            parts.append(chunk.delta)
            await show_preview("".join(parts))
    except TurnFailedError as exc:
        return {
            "state": "failed",
            "partial": "".join(parts),
            "error": exc.error,
        }

    return {"state": "ended_normally", "text": "".join(parts)}
```

捕获顺序有实际含义：文档说明 `TurnFailedError` 继承自 `CodexError` 和 `RuntimeError` 所在的异常层次，应先用专门的 `except TurnFailedError` 分支处理失败轮，再处理更宽泛的 SDK 异常。不要把捕获放在 `for` 循环内部，也不要把整个应用写成一个宽泛的 `except Exception` 后继续交付文本。传输断开、调用参数错误和服务端报告 turn failed 是不同问题，混合以后既无法重试，也无法告诉用户是否要换参数。

异常处理不会撤回已经 yield 的片段。若你的写入流程不能回滚，最好先在内存或临时缓冲区保存，等正常终态确认后再一次性提交。若必须边流边展示，就把输出明确标成“正在生成／已失败”，并提供整段丢弃入口。

## error 可空与终态分流

`TurnFailedError.error` 的类型是 `TurnError | None`。PR 的测试特意覆盖了 `registered` 和 `async_api` 组合：无论通知是否已登记、同步还是异步，failed 终态都会在迭代时抛出同一类异常，并保留服务器返回的 error 对象。测试里的 error 含 `message` 和 `codexErrorInfo.httpConnectionFailed.httpStatusCode = 503`。但服务器也可以省略整个 error；这时 `exc.error` 是 `None`，异常仍然表示失败。

因此，展示错误时应先分支：

```python
def failure_detail(exc: TurnFailedError) -> str:
    if exc.error is None:
        return "任务失败，服务器没有附带详细错误对象"

    # 只有在 exc.error 存在时才访问它的字段。
    return describe_turn_error(exc.error)
```

保留原始 `error` 对诊断有价值。`codex_error_info` 可以指出连接失败一类原因，HTTP 状态码也藏在相应结构中；不要把整个对象直接拼进公开日志，先用你已知的字段做脱敏。不要因为 `error is None` 就改判成功，也不要把 `str(exc)` 当成稳定的机器接口。

按合并后的行为，可以把常见路径分开：

| `turn/completed` 的结果 | `stream_text()` 的表现 | 调用方该做什么 |
| --- | --- | --- |
| `failed` | 在迭代时抛出 `TurnFailedError`，即使此前已有 delta | 标为失败，保留已收到的片段用于排障，不作为最终结果提交 |
| `completed` | 正常结束，没有 `TurnFailedError` | 仍需由上层终态确认完成 |
| `interrupted` | 正常结束，没有 `TurnFailedError` | 当作中断，不当成模型失败，也不要当完整结果 |
| 传输或其他 SDK 错误 | 由相应异常路径报告 | 与 failed turn 分开记录和处理 |

关键限制是“completed”和“interrupted”两行：**自然结束不是“成功”的同义词。** `stream_text()` 只给你文本增量，并把 failed 变成异常；它没有提供一个可靠的布尔返回值来告诉你自然结束时到底是 completed 还是 interrupted。若业务要区分这两种情况，必须消费上层 `stream()` 或 `run()` 的终态，或读取独立的 `turn/completed` 结果，再决定是否交付。不要从“有文本且没抛异常”推导 completed。

## 旧版对照和验收

0.180.0 与主干的差别在终态收尾。对 0.180.0 wheel 的静态检查显示，`stream_text()` 收到 `turn/completed` 后会结束循环，没有在 failed 时抛异常；它也不导出 `TurnFailedError`。后果是同一个事件序列在旧版中可能表现为：

```text
已经收到 delta：partial、 answer
随后收到 turn/completed：failed
0.180.0 的 stream_text()：正常结束，没有报错
```

这不是“服务端没失败”，只是旧客户端没有把这个失败报告给这个底层方法。不要用旧版里“循环没异常”的观察，反证主干示例应该删掉异常处理；反过来，也不能把主干的 `TurnFailedError` 示例直接写进要求所有人都能运行的 0.180.0 教程。

离线模拟按同步、异步两种控制流重写了合并后的判断，共 6 项检查通过：

```text
PASS failed_before_first_delta
PASS failed_after_partial_output
PASS completed
PASS interrupted
PASS failed_without_error_object
PASS old_0.180.0_silent_on_failed
6/6 checks passed
```

模拟断言了“失败可能没有首片”“部分输出后失败仍抛异常”“error=None”“completed 与 interrupted 都不抛这个异常”，以及旧版对 failed 的静默结束。它验证的是本文的事件分支和示例理解，**不是对真实 app-server、网络 503 或安装包的运行测试**。

在自己的集成里可以这样验收：

1. 把 `try` 包在整个循环外；同步和异步各写一条目标用例。
2. 用测试替身依次投递“首片前 failed”“两片后 failed”“completed”“interrupted”，断言异常、收到的片段和最终展示状态分别正确。
3. 断言 `exc.error is None` 时仍进入失败分支；对象存在时只读取已确认字段，并对日志脱敏。
4. 对正常结束的路径再检查上层终态；任务被中断时不要发出成功通知，也不要把首片前失败渲染成空答案。
5. 在锁定依赖版本的测试里做 `hasattr` 或导入检查前，先确认你装的是哪个发行版；不要把主干行为的测试标成 0.180.0 已通过。

相关用法见 [Codex SDK 入门](./17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)、[Python SDK 的 steer 与 interrupt](./64-Codex-Python-SDK等待turn-started再调用steer与interrupt.md) 和 [Python SDK 的 Pydantic 输出校验](./61-Codex-Python-SDK-0.180-Pydantic结构化输出-output-type与校验.md)。

## 参考资料

- [openai/codex PR #71222](https://github.com/openai/codex/pull/71222)
- [同一提交的 Python SDK API 参考](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/docs/api-reference.md)
- [同步客户端 client.py](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/src/openai_codex/client.py)
- [异步客户端 async_client.py](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/src/openai_codex/async_client.py)
- [tests/test_stream_text.py](https://github.com/openai/codex/blob/2c2394b0b219ba456938f3e8bd0c588f6b16e1f2/sdk/python/tests/test_stream_text.py)

想继续系统学习 Codex，可以访问 [CodexGuide 教程网站](https://codexguide.io)。

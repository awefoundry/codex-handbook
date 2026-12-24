---
id: codex-python-sdk-pydantic-output
title: "Codex Python SDK 结构化输出：主分支新增的 output_type、Pydantic 本地校验与失败处理"
seo_title: "Codex Python SDK 的 Pydantic 结构化输出：output_type、本地校验与失败处理"
description: "openai/codex 主分支的 Python SDK 新增 output_type：给 Thread.run() 传一个 Pydantic 模型，自动生成 strict schema 并在本地解析校验。本文按已合并的 PR #70259、官方 README、API 参考和示例整理用法、返回值、OutputParseError 与限制；截至 2026-12-24，PyPI 最新的 openai-codex 0.180.0 还没有这个参数。"
lede: "一个 Pydantic 模型同时当请求 schema 和本地校验规则；先确认你的版本里真有 output_type，再照示例写。"
url: /guides/codex-python-sdk-pydantic-output
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [SDK]
difficulty: 进阶
order: 61
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-24
date_modified: 2026-12-24
verified_on: 2026-12-24
official_ref: https://github.com/openai/codex/pull/70259
keywords: [Codex Python SDK, openai-codex, output_type, Pydantic, ParsedTurnResult, OutputParseError, output_schema, structured output]
related: [codex-sdk-typescript-python, codex-cli-behavior-regression-tests, codex-cli-exec-reasoning-options]
howto: true
faq:
  - q: openai-codex 0.180.0 能用 output_type 吗？
    a: 不能。2026-12-24 核对时 PyPI 最新版仍是 0.180.0（2026-12-23 01:59:06 UTC 上传），它的 wheel 里没有 _output.py，api.py 里也没有 output_type。PR #70259 是在同日 07:21:21 UTC 才合并进主分支的。要用得等包含该提交的版本发布，或从主分支源码构建。
  - q: output_type 和 output_schema 能同时传吗？
    a: 不能。同时传会在 turn 开始前抛 ValueError，提示 “output_type and output_schema are mutually exclusive”。只要拿到自定义 JSON Schema 而不需要本地 Pydantic 校验，就继续用 output_schema。
  - q: 输出不是合法 JSON 或字段不对，会重试吗？
    a: 不会。官方 API 参考写“The SDK never starts another turn to repair output”。无效输出会抛 OutputParseError，exc.result 保留原始 TurnResult，exc.validation_error 是底层的校验错误。
  - q: output_type 能配 turn() 用吗？
    a: 官方 API 参考只把它写在 Thread.run() 和 AsyncThread.run() 上。需要流式、steer、interrupt 这类低层控制时仍用 turn()，它接受的是 output_schema。
---

# Codex Python SDK 结构化输出：主分支新增的 output_type、Pydantic 本地校验与失败处理

> 版本状态先说清：截至 **2026-12-24**，PyPI 上 `openai-codex` 最新版是 **0.180.0**（2026-12-23 01:59:06 UTC 上传）。本文下载并解包了这个版本的 wheel，里面没有 `_output.py`，`api.py` 里也没有 `output_type`、`ParsedTurnResult` 或 `OutputParseError`。提供该能力的 PR [#70259](https://github.com/openai/codex/pull/70259) 是在同日 **07:21:21 UTC** 才合并进 openai/codex 主分支的（提交 `ad64a550283c63dba04a073c095ede2c4c5bcea0`）。所以本文整理的是**主分支已合并、尚未进 PyPI 发行版**的写法，不是 0.180.0 已发布的功能。本文没有安装 SDK，没有运行示例，也没有做真实仓库的模型调用；代码块按官方 README、API 参考和同 PR 的示例改写。

## 适合谁与一句话结论

这篇写给已经用 `openai-codex` 的 Python SDK 调 `thread.run()`、想少写 JSON Schema 和手工解析的人。只想用 CLI 的 `codex exec --output-schema`，或还没装过 SDK，先看 [Codex SDK 入门](./17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)。

一句话：**`thread.run(..., output_type=Review)` 用你的 Pydantic 模型生成 strict JSON schema，并在本地把回复校验成 `result.parsed`；成功时仍保留原始文本 `final_response`，失败时抛 `OutputParseError` 并把原始 turn 留在异常里。**

## `output_type` 解决什么问题

PR #70259 的描述说，以前用 `output_schema` 的调用方要自己提供一份 JSON Schema，再自己解析最终回复。现在：

- 一个 Pydantic `BaseModel` 子类同时定义**要请求的 schema** 和**本地校验规则**；
- `Thread.run()` 或 `AsyncThread.run()` 收到 `output_type=Review` 后，向模型请求由 `Review` 推导出的 strict JSON schema；
- SDK 在本地校验回复，返回 `ParsedTurnResult[Review]`：`parsed` 是模型实例，`final_response` 是原始文本；
- 中断的 turn、没有最终回复、输出不合法都会抛 `OutputParseError`，并保留原始 `TurnResult`；
- 同时传 `output_type` 和 `output_schema` 会在 turn 开始前抛 `ValueError`。

## 安装与最小 Pydantic 模型

**现在能装到吗？** 截至 2026-12-24 不能从 PyPI 装到带这个参数的版本。PyPI 的 `openai-codex==0.180.0` 元数据要求 Python `>=3.10`，依赖 `pydantic>=2.12`、`packaging>=26.2` 和 `openai-codex-cli-bin==0.180.0`；变的是 SDK 自己的代码，不是 CLI 二进制。要试用这个能力，需要等包含提交 `ad64a550283c63dba04a073c095ede2c4c5bcea0` 的版本发布，或按仓库主分支的本地开发说明运行。主分支 `sdk/python/pyproject.toml` 的版本写的是 `0.0.0-dev`，本文没有从源码安装。

最小模型只要有固定字段、根是对象：

```python
from pydantic import BaseModel


class Review(BaseModel):
    summary: str
    issues: list[str]
```

PR 里的 API 参考对模型形状的说明：

- 根必须是对象，字段集合固定；每一个字段都会在请求 schema 里标成 `required`；
- schema 里的 `default` 会被移除，对象一律 `additionalProperties: false`，嵌套对象也一样；
- 可能缺失的值用可空类型，例如 `str | None`；
- API 只支持 JSON Schema 的一个子集，任意键的字典（如 `dict[str, str]`）不支持；
- schema 和解析器都用 **Python 字段名**，即使字段有 alias 也一样（源码用 `by_alias=False` 生成 schema 和校验）。

## `thread.run` 返回什么

按官方 README 改写的例子（需在包含该 PR 的 SDK 上运行，沿用已有的 Codex 登录状态）：

```python
from pydantic import BaseModel

from openai_codex import Codex, Sandbox


class Review(BaseModel):
    summary: str
    issues: list[str]


with Codex() as codex:
    thread = codex.thread_start(sandbox=Sandbox.read_only)
    result = thread.run("Review the current diff.", output_type=Review)
    print(result.parsed.issues)
    print(result.final_response)
```

| 结果 | 是什么 |
| --- | --- |
| `result` | `ParsedTurnResult[Review]` |
| `result.parsed` | 通过本地校验的 `Review` 实例 |
| `result.final_response` | 模型回复的原始文本，没有被改写成重新序列化的 JSON |
| 其他字段 | API 参考说它带有 `TurnResult` 的每个字段，包括 `id`、`status` 等 |
| 不传 `output_type` 时 | 仍是原来的 `TurnResult`；在 0.180.0 上强行传入该参数会报 `TypeError` |

`AsyncThread.run(..., output_type=Review)` 有同样的重载，`await` 后得到 `ParsedTurnResult[Review]`。只把它用在这两个 `run()` 上；低层的 `turn()` 签名没有新参数。

## 异常和不兼容输入

把上例 `with Codex() as codex:` 及其下方代码替换成下面的同步写法。官方 API 参考用的是异步线程，只有那种写法才需要 `await`：

```python
from openai_codex import OutputParseError

with Codex() as codex:
    thread = codex.thread_start(sandbox=Sandbox.read_only)
    try:
        result = thread.run("Review the current diff.", output_type=Review)
    except OutputParseError as exc:
        print(exc.result.id, exc.result.status, str(exc))
    else:
        print(result.parsed.summary)
```

| 情况 | 行为 |
| --- | --- |
| 已返回 `TurnResult`，但状态不是 `completed`（例如被打断） | 抛 `OutputParseError`，消息含 turn 状态 |
| turn 完成了但没有最终回复 | 抛 `OutputParseError` |
| 最终回复不是合法 JSON，或字段类型/额外键不符 | 抛 `OutputParseError`；`validation_error` 是底层的校验错误 |
| `output_type` 与 `output_schema` 同时传 | 在 turn 开始前抛 `ValueError` |
| `output_type` 不是 `BaseModel` 子类（或就是 `BaseModel` 本身） | 抛 `TypeError` |
| 模型 schema 根不是对象，或用了下文列出的 SDK 明确拒绝的关键字 | 抛 `ValueError` |
| turn 本身失败、异步被取消 | 按原样抛出，不包装成 `OutputParseError` |
| 模型输出不合格后 | **不会自动再开一轮来修复** |

按 `_output.py`（PR 里的实现），几个细节值得知道：

- **校验顺序**：先用 `json.loads` 检查 JSON 语法并拒绝 `NaN` 这类非标准数字，再用 Pydantic 的严格 JSON 校验（`strict=True`、`extra="forbid"`、`by_alias=False`）。
- **默认值与 extra**：虽然请求 schema 会把字段都标为必填、去掉默认值，但本地校验仍会应用 Pydantic 模型里写的默认值并拒绝额外键；官方文档也写了 “Local validation applies model defaults for omitted fields and rejects extra keys”。
- **不支持的 schema 关键字**：`oneOf`、`allOf`、`prefixItems`、`patternProperties`、`uniqueItems` 会在生成 schema 时直接抛 `ValueError`；对象没有固定字段或允许额外键也会被拒。
- **异常里可能带回复原文**：`validation_error` 可能包含模型回复的文本。别把完整异常直接写进公开日志；只记录 `exc.result.id`、`status` 和脱敏后的错误类型。

## 和旧 `output_schema` 的选择

| 需求 | 用哪个 |
| --- | --- |
| 手里已有 JSON Schema，或要继续用 `turn()` 的流式、steer、interrupt | 继续用 `output_schema` |
| 想用一个 Pydantic 模型同时定义 schema 和本地校验，并接受对方必须支持 strict schema | 用 `output_type`（需包含 PR #70259 的版本） |
| 两者一起传 | 不允许，`ValueError` |

官方 API 参考还说明：`output_schema` 仍可传给 `run()` 或 `turn()`，只是不会做本地解析；不传 `output_type` 时行为不变。另外，CLI 的 `codex exec --output-schema <FILE>` 是另一套入口，不要和这里 Python API 的 `output_type` 混为一谈。

## 如何验证

等包含 PR #70259 的版本发布后，按下面顺序亲自跑一遍（本文没有执行）：

1. 先看版本与导出：`python -c "import openai_codex; print(openai_codex.__version__)"`，并确认 `from openai_codex import ParsedTurnResult, OutputParseError` 能导入。0.180.0 上这一步会导入失败。
2. 在只读的小仓库里运行官方 `sdk/python/examples/17_structured_output/sync.py` 的结构：请求一次 `output_type=Review`，打印 `result.parsed` 与 `result.final_response`，确认 `parsed.summary`、`parsed.issues` 与原文一致。
3. 负例一：同时传 `output_type` 和 `output_schema`，确认在 turn 开始前就抛 `ValueError`（不会发请求）。
4. 负例二：参照[上游测试 `test_bad_reply_preserves_result_without_retry`](https://github.com/openai/codex/blob/ad64a550283c63dba04a073c095ede2c4c5bcea0/sdk/python/tests/test_structured_output.py)，用模拟的 turn 返回缺少必填字段或含额外键的 JSON，确认抛 `OutputParseError`、`exc.result` 仍可读且只调用了一次。不要依赖开启 strict schema 的模型主动输出错误格式。
5. 记录 Python 版本、`openai-codex` 版本、模型名、是否 `Sandbox.read_only`、失败时到底走的是哪条分支。

## 版本与适用范围

- **合并时间**：PR #70259 于 2026-12-23 07:21:21 UTC 合并，提交 `ad64a550283c63dba04a073c095ede2c4c5bcea0` 已在主分支。
- **PyPI 状态**：2026-12-24 查看 PyPI 时 `openai-codex` 最新仍是 0.180.0（2026-12-23 01:59:06 UTC 上传），wheel 解包后确认没有 `output_type`。不要写“`pip install openai-codex==0.180.0` 就能用”。
- **API 范围**：只新增在 `Thread.run()` 与 `AsyncThread.run()`；`turn()` 仍旧只有 `output_schema`。
- **模型要求**：官方文档链接到平台的 strict structured output 支持范围；不是所有模型/提供方都保证支持全部 JSON Schema 子集。
- **运行环境**：沿用 `openai-codex` 的 Python `>=3.10` 要求。是否依赖某个最低 CLI 版本，PR 没有单独声明；以你安装的 SDK 版本依赖的 CLI 为准。

## 参考资料

- GitHub PR：[openai/codex#70259 Support Pydantic structured output in the Python SDK](https://github.com/openai/codex/pull/70259)
- 官方源码：[`sdk/python/src/openai_codex/_output.py`](https://github.com/openai/codex/blob/ad64a550283c63dba04a073c095ede2c4c5bcea0/sdk/python/src/openai_codex/_output.py)、[`api.py`](https://github.com/openai/codex/blob/ad64a550283c63dba04a073c095ede2c4c5bcea0/sdk/python/src/openai_codex/api.py)
- 官方示例：[`sdk/python/examples/17_structured_output/sync.py`](https://github.com/openai/codex/blob/ad64a550283c63dba04a073c095ede2c4c5bcea0/sdk/python/examples/17_structured_output/sync.py)
- 官方文档（随 PR 更新）：[sdk/python/README.md](https://github.com/openai/codex/blob/ad64a550283c63dba04a073c095ede2c4c5bcea0/sdk/python/README.md)、[api-reference.md#structured-output](https://github.com/openai/codex/blob/ad64a550283c63dba04a073c095ede2c4c5bcea0/sdk/python/docs/api-reference.md)
- PyPI：[openai-codex 0.180.0](https://pypi.org/project/openai-codex/0.180.0/) · [openai-codex（版本列表）](https://pypi.org/project/openai-codex/#history)
- 同库：[Codex SDK 入门](./17-Codex-SDK入门-TypeScript与Python启动继续和恢复线程.md)、[用 Codex 给旧 CLI 补行为回归测试](../06-测试调试与质量保障/06-用Codex给旧CLI补行为回归测试-退出码stdout与stderr交付验收.md)、[Codex CLI 的推理强度设置](./50-Codex-CLI设置推理强度回答详略与推理摘要.md)

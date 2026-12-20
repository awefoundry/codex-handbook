---
id: codex-cli-behavior-regression-tests
title: "用 Codex 给旧 CLI 补行为回归测试：固定退出码、stdout 和 stderr"
seo_title: "Codex CLI 行为回归测试：用退出码、stdout 和 stderr 验收重构"
description: "把旧 CLI 的调用方依赖写成最小行为测试：分别冻结退出码、标准输出和标准错误，再在不改测试的前提下重构并对照验收。"
lede: "先把脚本真正依赖的三路结果固定下来，再让 Codex 重构；测试不动，前后输出才有可比性。"
url: /guides/codex-cli-behavior-regression-tests
status: published
section: guides
category: D-project-dev
topic: 开发、测试与代码协作
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 6
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-20
date_modified: 2026-12-20
verified_on: 2026-12-20
official_ref: https://learn.chatgpt.com/guides/best-practices#improve-reliability-with-testing-and-review
keywords: [Codex 回归测试, CLI 行为契约, stdout stderr, 退出码, 重构验收]
related: [codex-fix-reproducible-bug, codex-exec-json-events-0-178]
howto: true
---

# 用 Codex 给旧 CLI 补行为回归测试：固定退出码、stdout 和 stderr

旧 CLI 往往没有单元测试，但调用它的脚本已经把输出当成接口：`0` 表示成功，stdout 是结果，stderr 是诊断。一次看似无害的重构，可能只改了换行、把警告写进 stdout，或把错误吞掉。最小的补救是先固定这些**可观察行为**，再改实现。

> 核对范围：2026 年 12 月 20 日阅读 OpenAI 官方 [Improve reliability with testing and review](https://learn.chatgpt.com/guides/best-practices#improve-reliability-with-testing-and-review)。官方建议按需要写测试、运行相关检查、确认结果并审阅改动；下面的 CLI 是无凭据、临时目录中的最小实测示例，不是某个现成产品的测试结果。

## 先选调用方依赖的行为

不要先问「这个 CLI 的代码怎么测」，先找调用方真正判断的三件事：

| 行为 | 最小断言 | 为什么冻结 |
|---|---|---|
| 成功退出 | 退出码为 `0` | shell、CI 和父进程通常先看它 |
| 正常结果 | stdout 等于约定文本或 JSON | 管道和脚本可能直接消费 stdout |
| 诊断信息 | stderr 含约定错误或警告，stdout 不混入它 | 人看日志和机器读结果需要分开 |

如果 CLI 还有文件修改、信号、交互提示或 JSON schema，也应另列行为；不要用三条断言假装覆盖全部接口。

## 用成功、空结果和错误样例冻结三路结果

找一个没有凭据和个人数据的练习 CLI。下面的 Python 文件只用于本地演示，接受一个参数：`ok` 输出结果并退出 `0`，`empty` 输出空 JSON 并退出 `0`，其他值把错误写入 stderr 并退出 `2`。

```python
# cli.py
import json
import sys

if len(sys.argv) != 2:
    print("usage: cli.py ok|empty", file=sys.stderr)
    raise SystemExit(2)
if sys.argv[1] == "ok":
    print(json.dumps({"status": "ok"}))
    raise SystemExit(0)
if sys.argv[1] == "empty":
    print(json.dumps({"items": []}))
    raise SystemExit(0)
print("error: unknown input", file=sys.stderr)
raise SystemExit(2)
```

在同一目录保存下面的 `test_cli.py`。用标准库启动子进程，把 stdout 和 stderr 分开收集，再用 pytest 发现并运行这三个测试函数：

```python
# test_cli.py
import subprocess
import sys


def run(value):
    return subprocess.run(
        [sys.executable, "cli.py", value],
        text=True,
        capture_output=True,
        check=False,
    )


def test_success():
    result = run("ok")
    assert result.returncode == 0
    assert result.stdout == '{"status": "ok"}\n'
    assert result.stderr == ""


def test_empty_is_success():
    result = run("empty")
    assert result.returncode == 0
    assert result.stdout == '{"items": []}\n'
    assert result.stderr == ""


def test_invalid_input_is_diagnostic_only():
    result = run("bad")
    assert result.returncode == 2
    assert result.stdout == ""
    assert result.stderr == "error: unknown input\n"
```

这段示例是可复核的行为契约，不是测试框架推荐。项目已有 pytest、Node test runner 或 shell harness 时，按项目现有方式写；不要为三条命令引入一套新测试依赖。

## 先在旧实现上跑，再让 Codex 重构

在两个示例文件所在的目录，用已安装 pytest 的 Python 运行下面的命令，并确认确实收集和通过了三条测试。真实项目则使用项目原有的测试命令。

```bash
python3 -m pytest -q test_cli.py
```

让 Codex 修改前，给它四类约束：行为表、测试文件不可改、允许修改的实现文件、必须运行的命令。不要只说「重构但保持兼容」，那无法验收。可以这样写：

```text
请重构 cli.py，但不要修改 test_cli.py。
保持三条行为契约：成功和空结果退出 0，错误退出 2；正常结果只能写 stdout；错误诊断只能写 stderr。
先说明准备改哪些函数，再修改；完成后运行 python3 -m pytest -q test_cli.py，并报告退出码、stdout/stderr 是否仍符合测试。
```

## 保持测试不动再重构

重构过程中重点看三类常见回归：

1. `print()` 调试信息混进 stdout，导致下游 JSON 解析失败。
2. 捕获异常后直接 `return`，进程退出码错误地变成 `0`。
3. 把用户可读诊断输出到 stdout，脚本无法区分结果和错误。

如果 Codex 修改了测试来让结果变绿，先撤销测试改动，回到行为契约重新判断。测试应描述调用方已经依赖的接口，不是配合新实现改变期望。

## 用前后测试结果和 diff 验收

重构前后都用同一条命令跑测试，必要时用下面的重定向分别查看三路输出。`out.txt`、`err.txt` 会被下一次调用覆盖；检查失败分支时请在没有开启 `set -e` 的交互 Shell 中操作。

```bash
python3 -m pytest -q test_cli.py
python3 cli.py ok >out.txt 2>err.txt; rc=$?
printf 'exit=%s\nstdout=%s\nstderr=%s\n' "$rc" "$(cat out.txt)" "$(cat err.txt)"
python3 cli.py bad >out.txt 2>err.txt; rc=$?
printf 'exit=%s\nstdout=%s\nstderr=%s\n' "$rc" "$(cat out.txt)" "$(cat err.txt)"
git diff -- cli.py test_cli.py
```

应当看到测试通过，成功样例的 stdout 有结果且 stderr 为空，错误样例的退出码为 `2`、stdout 为空且 stderr 有诊断。最后审阅 diff：测试文件没有被偷偷改写，输出没有凭据或个人路径，修改只覆盖目标行为。官方建议的测试、运行检查、确认结果和 review 是一个闭环，不是只跑一次命令。

## 常见边界

- **stdout 不能按字节全等吗？** 如果 CLI 的协议允许换行或 JSON 字段顺序变化，可以断言解析后的结构；若调用方要求字节级一致，则去掉 `text=True`，直接比较捕获到的字节，避免文本模式转换换行。
- **stderr 里有第三方库日志怎么办？** 先确认调用方是否依赖纯净 stderr；必要时给日志级别加约束，但不要把真实错误吞掉。
- **错误一定是非零退出吗？** 这是本例契约，不是通用规定。以现有 CLI 的文档和调用方判断为准。
- **能用真实服务测试吗？** 行为回归先用本地、无凭据的固定输入；网络、数据库和第三方服务另做集成测试。

## 参考资料

- [Python：subprocess](https://docs.python.org/3/library/subprocess.html) · [pytest：运行测试](https://docs.pytest.org/en/stable/how-to/usage.html)
- [OpenAI：Improve reliability with testing and review](https://learn.chatgpt.com/guides/best-practices#improve-reliability-with-testing-and-review)
- [Codex 修复可复现 Bug](../04-代码修改与开发实战/04-修复一个可复现Bug-让补丁只解决当前问题.md)
- [Codex CLI 0.178 的 exec --json](../12-官方工具与集成/49-Codex-CLI-0.178-exec-JSONL工具事件警告与失败怎么区分.md)

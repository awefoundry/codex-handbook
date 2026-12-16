---
id: codex-exec-json-events-0-178
title: "Codex CLI 0.178 的 exec --json 怎么接：区分工具事件、warning 和失败，不把中间输出当最终结果"
seo_title: "Codex CLI 0.178 的 exec --json 怎么接：区分工具事件、warning 和失败，不把中间输出当最终结果"
description: "用最小 JSONL 样例核对 0.178 的工具活动、警告和完成事件，在流水线里分清中间输出与最终结果。"
lede: "把 JSONL 留作过程记录，用进程退出状态和单独交付的最终回复验收。工具活动和 warning 事件本身都不代表成功或失败。"
url: /guides/codex-exec-json-events-0-178
status: draft
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: ["CLI"]
difficulty: 进阶
order: 49
author: CodexGuide
contributors: ["CodexGuide"]
date_published: 2026-12-16
date_modified: 2026-12-16
verified_on: 2026-12-16
tested_cli_version: 0.178.0
official_ref: https://github.com/openai/codex/pull/66906
keywords: ["Codex CLI 0.178.0", "codex exec --json", "JSONL", "warning", "CI"]
related: ["codex-cli-0-175-exec-cloud-json-plugin-hooks", "codex-cli-commands-cheatsheet", "codex-goal-mode-long-running-work"]
howto: true
---

# Codex CLI 0.178 的 exec --json 怎么接：区分工具事件、warning 和失败，不把中间输出当最终结果

适合维护 `codex exec --json` 消费脚本的人。0.178.0 的新增事件会进入标准输出；原来用 `item.type == "error"` 判断失败、或拿第一条 `agent_message` 交付的脚本，需要调整判断方式。

> 核对范围：2026-12-16 按正式版源码和上游测试核对事件结构，查看了 macOS 0.178.0 的 `exec --help`，并在本地测试下文的合成 JSONL 和消费逻辑。没有登录、运行真实模型任务、调用工具或执行 CI 流水线。

## 0.178 新增哪些事件

| `item.type` | 可以用来判断什么 |
|---|---|
| `tool_call` | 通用工具尝试，`item.tool` 是名称，不含原始参数或结果。已有专用事件时优先用专用事件；如果只收到 `item.started`，不能推断调用已结束 |
| `function_call_output` | 线程收到了一个命名函数的结果条目，`item.name` 是名称，不代表一次新调用 |
| `hook_prompt` | 出现 Hook 提示，不等于 Hook 操作成功 |
| `sub_agent_activity`、`collab_tool_call` | 子代理活动或协作调用；协作调用有 `interrupted` 状态，不能把它当作整次 `exec` 的退出结果 |
| `error` | 条目级通知；`item.severity == "warning"` 才是新标记的警告 |

通用 `tool_call` 只显示名称。专用事件和其他输出仍可能含命令、结果或敏感数据；不要把 JSONL 当成全量审计，也不要默认公开上传原始日志。

## 合成 JSONL 如何辨认 warning

保存下面的**合成事件节选**为 `example.jsonl`。一行一个 JSON 对象，这不是一次真实 CLI 输出，省略了线程启动等与示例无关的行。

```jsonl
{"type":"item.started","item":{"id":"item_0","type":"tool_call","tool":"example_tool"}}
{"type":"item.completed","item":{"id":"item_1","type":"error","message":"合成警告：一个可选输入不可用","severity":"warning"}}
{"type":"item.completed","item":{"id":"item_2","type":"agent_message","text":"中间说明：正在核对。"}}
{"type":"turn.completed","usage":{"input_tokens":10,"cached_input_tokens":0,"cache_write_input_tokens":0,"output_tokens":3,"reasoning_output_tokens":0}}
```

```bash
jq -c 'select(.type == "item.completed" and .item.type == "error" and .item.severity == "warning") | {id: .item.id, warning: true}' example.jsonl
```

这个查询只会给 `item_1` 打标，不把警告原文带进公开摘要。`item_0` 没有完成事件，`item_2` 只是过程文字。`turn.completed` 完成的是一轮；一次调用可以有后续轮次。

## 如何兼容未知事件与早期版本

按顶层 `.type` 以及条目内 `.item.type` 分派；区分顶层 `error`、`turn.failed` 和条目级 `error`。旧版本的条目级 `error` 也可能是 warning，缺少 `severity` 时标为「未分类通知」，不补猜为 fatal。对未知类型继续读取并记类型，避免为了添加事件字段就中止整个解析；坏 JSON 或截断则作为独立的日志完整性问题处理。存在配对时按 `item.id` 对齐，别用工具名消重。

## 用退出码和最终结果做验收

下面是本地 Bash 脚本的接线方式，用不含敏感信息的练习仓库。文件保留在每次新建的独立目录里，避免本轮失败时误读上次结果。`events.jsonl` 只收 stdout，不把 stderr 混进去。若环境会自动上传工作目录，先确认不会上传原始日志。

```bash
run_dir=$(mktemp -d) || exit 1
if codex exec --sandbox read-only --json -o "$run_dir/final.txt" \
  "只读查看本练习仓库的 README，列出三个要点。" > "$run_dir/events.jsonl"; then
  test -s "$run_dir/final.txt" || exit 1
  cat "$run_dir/final.txt"
else
  rc=$?
  printf 'codex exec failed (exit %s)\n' "$rc" >&2
  exit "$rc"
fi
```

退出码非零要保留失败状态，即使此前有文字或结果文件。退出码为零且结果非空，只说明进程顺利结束且有输出；再按任务验收，例如检查三个要点是否来自 README。启用了 Goal 的调用还可能等待多轮，见 [Goal 长任务教程](../11-自动化与高级工作流/08-Codex使用Goal模式运行长任务.md)。对照 Cloud 参数和版本沿革可读 [`exec --cloud` 与 Hook 专文](44-Codex-CLI-0.175-exec-cloud跑Cloud任务输出JSON与plugin-json声明hooks.md)；其他旗标见 [CLI 命令速查](../16-图解与速查/01-Codex-CLI命令速查-子命令与启动参数.md)。

## 如何为 CI 写最小回归测试

不需要登录或起流水线。用合成 JSONL 测事件分派，并在临时 `PATH` 放一个叫 `codex` 的本地脚本，模拟写结果和返回退出码。至少覆盖：

| 输入 | 期望 |
|---|---|
| 警告、未知类型、两轮 `turn.completed`，模拟进程返回 0 且 `-o` 文件有最终答复 | 只登记警告；不以第一轮或中间文字提前交付 |
| 消费端只收到旧格式的条目级 `error`，不带 `severity` | 记为未分类通知，不通过这条记录翻转进程状态 |
| 打印中间答复且留下结果文件，但进程返回非零 | 向调用方传回原退出码，不交付结果文件 |
| 进程返回 0，但结果文件缺失或为空 | 按调用方的交付约定判失败 |

## 参考资料

- [OpenAI 非交互模式文档](https://developers.openai.com/codex/noninteractive/)
- [0.178.0 正式版事件定义](https://github.com/openai/codex/blob/rust-v0.178.0/codex-rs/exec/src/exec_events.rs) · [事件扩充与上游测试 #66906](https://github.com/openai/codex/pull/66906)
- [0.178.0 发布记录](https://github.com/openai/codex/releases/tag/rust-v0.178.0) · [Goal 后续轮次 #66928](https://github.com/openai/codex/pull/66928)

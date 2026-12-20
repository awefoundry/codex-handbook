---
id: codex-cli-working-row-streaming
title: "Codex CLI 的 Working 行：区分流式回复、计划流与中断提示"
seo_title: "Codex CLI Working 行、计划流和 Esc 中断怎么看"
description: "说明主干的 Codex CLI 在普通回复流式输出时如何保留 Working 行，以及计划流、窄窗口和 Vim 插入模式下的例外。"
lede: "首段回复不是回合结束。主干在普通回复流式输出期间继续显示运行行，但输出拟议计划时仍可能隐藏。"
url: /guides/codex-cli-working-row-streaming
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 参考
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 基础
order: 55
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-20
date_modified: 2026-12-20
verified_on: 2026-12-20
official_ref: https://github.com/openai/codex/pull/69471
keywords: [Codex CLI Working, TUI 流式输出, 计划模式, Esc 中断]
related: [codex-cli-0-179-transcript-select-copy-links, codex-cli-tui-customization]
howto: false
---

# Codex CLI 的 Working 行：区分流式回复、计划流与中断提示

终端里已经开始出字，不代表 Codex 跑完了。OpenAI Codex 主干的 [#69471](https://github.com/openai/codex/pull/69471) 调整了输入框上方的 `Working` 活动行：**普通助手文本开始输出，活动行仍保留到回合结束**。拟议计划流是例外，不要把活动行暂时消失当作任务结束。

## 看见首段回复不等于回合结束

「我先检查配置」可能只是阶段性说明，之后还有工具调用；即使最终回复已经显示，回合也可能还没结束。这个改动是把原来的**运行状态显示**保留下来，避免普通文本刷出来时输入框上下跳，也不要求 Codex 给每条回复加一段进度说明。

这里的活动行不是可用 `/statusline` 选择项目的底部状态栏，也不是 `codex exec` 的退出状态。终端界面三个展示区的设置见 [Codex CLI 终端界面设置速查](../16-图解与速查/03-Codex-CLI终端界面设置速查-主题补全编辑器状态栏与改键.md)。

## 主干普通回复与计划流怎么区分

| 正在发生什么 | 到含 #69471 的版本里观察什么 |
|---|---|
| 阶段性说明（commentary）开始流式输出 | 活动行不因普通文字出现而消失；后面还能继续执行命令。 |
| 最终答复正在逐行输出，或正文已经到齐但回合仍在运行 | 活动行继续显示，待回合结束才收起。上游另有正在运行的 Cloud 回合恢复后重放答复前缀的用例；不要把重放普通历史等同于仍在运行。 |
| 正在流式展示拟议计划（proposed plan） | 计划输出会暂时替代活动行。说的是计划正文正在流式显示，不是只要进入计划模式就永远看不见活动行。 |

上游 `streaming_keeps_the_working_row_and_composer_stable` 比较了流式输出前后输入框的位置；`commentary_keeps_working_through_next_command`、`long_answer_keeps_working_until_turn_completion` 和重放测试分别检查后续命令、完整答复以及运行中的重放。以上是源码里的断言，不是本站终端截图。

## 窄窗口、Vim 与 Esc

- 默认中断键是 `Esc`。宽度紧时，`esc to interrupt` 可缩成 `esc to stop`，活动标题也可能截短。上游快照里这样的短提示仍表示中断当前回合，不是关闭终端。
- 如果启用了 Vim，而且输入框正在插入模式，第一次 `Esc` 先退出插入模式；提示保留 `esc twice`，窄窗口里可显示 `esc twice to stop`。自定义键位或其他交互状态以当前界面提示为准。
- 运行中引导输入的预览（steer preview）只有实际显示中断提示时才接管它，避免和活动行重复。预览被裁掉时，上游测试检查活动行继续显示提示。

想停止当前操作，按界面提示中断；想看改过什么，之后检查工作区差异和外部结果。中断不负责回滚已落盘的改动。Vim 式复制属于另一个功能，见 [Codex CLI 的转录选择模式](./52-Codex-CLI-0.179-转录选择模式Vim复制与链接打开.md)。

## 按已安装版本核对

#69471 于北京时间 2026 年 12 月 20 日 05:08 合并。核对发布记录及提交祖先关系：[`rust-v0.179.0`](https://github.com/openai/codex/releases/tag/rust-v0.179.0) 稳定版和 [`rust-v0.180.0-alpha.8`](https://github.com/openai/codex/releases/tag/rust-v0.180.0-alpha.8) 都不含该提交，`main` 包含。本机 `codex --version` 返回 `codex-cli 0.179.0`；未编译主干、未打开交互 TUI 实测新行为。

等使用了确认包含该改动的版本，再在无真实数据的目录中对照：一轮让它先给简短说明、再读一个样例文件并总结；另一轮让它输出拟议计划；最后在窄窗口和 Vim 插入模式下看中断提示。分别记下**首次出字、结束回合、提示改变**三个时点。短回复可能瞬间结束，看不到活动行不一定是回归。

## 参考资料

- [OpenAI Codex #69471：实现、回归测试与终端快照](https://github.com/openai/codex/pull/69471/files)
- [稳定版与合并提交的比较](https://github.com/openai/codex/compare/9df7cb4824b379204d87786667fd2273c89412aa...rust-v0.179.0) · [预发行标签与合并提交的比较](https://github.com/openai/codex/compare/9df7cb4824b379204d87786667fd2273c89412aa...rust-v0.180.0-alpha.8)

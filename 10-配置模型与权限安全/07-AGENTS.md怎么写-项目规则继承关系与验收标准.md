---
id: agents-md
title: "Codex 的 AGENTS.md 写多长合适？用根目录和子目录对照，查清规则覆盖与截断"
seo_title: "Codex AGENTS.md 怎么写：继承规则、验收与 Memories/Skills 分工"
description: "AGENTS.md 太长时，先分清规则没被加载、被后层覆盖，还是加载了却没有执行。本文按官方发现规则和文档里的字节口径，用 Codex CLI 0.179.0 隔离实验对照根目录、子目录、override 与 project_doc_max_bytes，再用日志、diff 和测试验收。"
lede: "必须每次都遵守的约束留成短规则，长流程移到按需加载的技能。检查长度时不要只数一个文件：Codex 从项目根走到工作目录，同层最多取一个文件，截断还可能吃掉后层内容的末尾。"
url: /advanced/agents-md
status: published
section: advanced
category: F-config-model-security
topic: 配置模型与权限安全
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI, App, IDE]
difficulty: 进阶
order: 9
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-09-22
date_modified: 2026-12-31
verified_on: 2026-12-31
tested_cli_version: 0.179.0
official_ref: https://learn.chatgpt.com/docs/agent-configuration/agents-md
keywords: [Codex AGENTS.md, AGENTS.override.md, project_doc_max_bytes, 32 KiB, AGENTS.md 不生效]
related: [config-toml, codex-code-review-rules]
howto: true
faq:
  - q: "根目录和子目录的 AGENTS.md 都没到 32 KiB，为什么后面的规则还是被截断？"
    a: "在本文隔离实验的 Codex CLI 0.179.0 里，限制作用到合并后的指令预算：根文件先占用预算，子文件只能用剩余部分。因此文件逐个没超，不代表合并后不会超。这个观察不应直接外推到所有版本。"
  - q: "同一目录有 AGENTS.md 和 AGENTS.override.md，会合并吗？"
    a: "不会。官方发现顺序把 AGENTS.override.md 放在前面，同层读到第一个非空文件就停止；实测在子目录同时放两个文件时，只加载 override，没有把同层 AGENTS.md 也拼进去。"
  - q: "模型复述了规则，是不是就能证明 AGENTS.md 已加载并生效？"
    a: "不能。复述可能来自当前提示词、聊天上下文或猜测。加载要看实际送入指令的内容和路径标记；执行要看受控任务的 diff、命令退出码和测试。两者是不同问题。"
  - q: "规则很多时，是不是把 project_doc_max_bytes 调大就行？"
    a: "调大能容纳更多字节，但每次都把这些文字放进上下文仍有成本，也可能稀释最重要的约束。固定红线留在紧邻代码的 AGENTS.md；有固定步骤、脚本和参考资料的长流程做成 Skill，在 AGENTS.md 里只留何时使用的短规则。"
---

# Codex 的 AGENTS.md 写多长合适？用根目录和子目录对照，查清规则覆盖与截断

> 本文在线版：[codexguide.io/advanced/agents-md](https://codexguide.io/advanced/agents-md)
>
> 核对依据：OpenAI Codex 的 [Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) 和 [Advanced Configuration](https://learn.chatgpt.com/docs/config-file/config-advanced)。2026-12-31 用 macOS、codex-cli 0.179.0、隔离的 `HOME` 与 `CODEX_HOME` 和临时 Git 仓库运行 `codex debug prompt-input`。实验只检查最终提示输入里的指令内容，没有调用模型、登录或读取个人项目，也没有新增截图。

`AGENTS.md` 应该多长，不能只回答一个文件多少行。要同时看三件事：内容是不是必须每次都在，实际加载了哪些文件，以及送入提示的文本有没有在末尾被截断。长度合适的目标不是塞到上限，而是让最重要的规则完整、稳定地出现在需要它的工作目录里。

## 哪些规则必须保留、哪些移到技能

把规则按失效后果分层，比按章节数量分层有效：

| 内容 | 优先放在哪里 | 原因 |
| --- | --- | --- |
| 不能越过的项目边界，例如哪些目录禁止手改、未确认不得部署 | 离相关代码最近的 `AGENTS.md` | 每次进入该范围都应看到，应短、可判断 |
| 每个任务都需要的完成条件，例如必须运行哪两条检查 | 根 `AGENTS.md`，目录有差异时在子目录补充 | 直接影响验收，不能等模型决定要不要查技能 |
| 真实存在的构建、测试、迁移命令和失败处理入口 | `AGENTS.md` 留短入口，长说明放仓库文档 | 主规则只保留何时用、去哪找 |
| 有固定步骤、脚本或大量参考资料的流程 | Skill 的 `SKILL.md` 与配套文件 | 按任务用途选择加载，不必每次整包塞进指令预算 |
| 从历史对话提炼、可以过期或遗忘的个人偏好 | Memories | 不是团队每次都必须遵守的红线 |

Skill 可以先用名称和描述帮助 Codex 决定何时读取，长流程不必在每次启动时完整进入上下文。但「可以按需发现」不等于「一定执行」；应在 AGENTS.md 留一句明确的触发条件，并用实际任务验收。安全隔离仍由沙箱、系统权限和审批决定，不能因为写进 AGENTS.md 就当成已经强制执行。

判断长度时先删三类内容：与当前目录无关的历史、可由脚本或测试直接验证的说明、重复放在多个目录的全文。保留命令、路径、边界和完成条件。若根规则已经能约束子目录，就不必为「提醒一次」再复制一份；真正不同的约束才靠近对应代码。

## 启动目录、根至工作目录与每层一个文件

官方发现规则决定了一个文件会不会进入候选链。Codex 在运行时开始建立指令链；TUI 通常对应启动会话时的一次运行。改文件后应开新会话或新运行，不能假设正在执行的提示已被热改写。

从全局到当前目录的顺序是：

1. 在 Codex home（默认 `~/.codex`，可由 `CODEX_HOME` 指定）找全局文件。
2. 从项目根开始，沿父目录到当前工作目录向下走。项目根通常是 Git 根；若找不到项目根，则只检查当前目录。
3. 在每一层依次找 `AGENTS.override.md`、`AGENTS.md`，以及配置的 `project_doc_fallback_filenames`。
4. 每层最多采用第一个非空文件；空文件跳过。
5. 已采用的文件按外层到内层拼接，内层文字排在后，后续内容覆盖前面要求时更直接。

隔离实验确认了工作目录的影响：从仓库根启动时，输入包含全局与根规则；从 `sub/` 启动时还包含根与 `sub/AGENTS.md`；从更深的 `sub/deep/` 启动时，才看见沿路径的更深规则。只在根启动不会预先加载仓库里所有子目录，只有当前目录以上、且确实位于根到 cwd 路径上的文件才有机会进入。

同层覆盖也做了直接对照：在 `sub/` 同时放 `AGENTS.md` 和 `AGENTS.override.md`，最后的指令只有根文件与 `sub/AGENTS.override.md`，没有同层 `AGENTS.md`。所以「子目录没有生效」可能只是文件根本没进入候选链，而不是模型不听话。先核对启动目录、Git 根、全局目录、文件名和同层优先级。

## 两页口径差异与 UTF-8 字节实验

当前两页官方说明用了不同的范围表述：

- **AGENTS.md 指南**：空文件跳过，合并大小达到 `project_doc_max_bytes` 后停止继续添加文件；默认 32 KiB。这更像是对整条指令链的预算。
- **Advanced Configuration**：把同名配置项描述为「从每个 `AGENTS.md` 文件读取多少」。字面上容易让人理解为每个文件各有 32 KiB。

两句话会给出不同预期：一根一子都写 20 KiB，按整链口径会截断，按每文件口径似乎都该保留。不能在文档版本之间替作者猜一个永久结论，应在自己的 Codex 版本用无敏感文本复验。以下是 codex-cli 0.179.0 的观察；每个文件用 `ROOT-START`、`ROOT-END`、`SUB-START`、`SUB-END` 做首尾标记，并从实际提示输入统计 UTF-8 字节。

| 实验输入 | 实际加载观察 |
| --- | --- |
| 根为 20 KiB，子目录为 20 KiB | 不再各自得到 32 KiB；根完整，子文件只有开头，结束标记消失 |
| 根为 6 KiB，子目录为 6 KiB | 两份的首尾标记都完整，合计仍明显低于默认上限 |
| 只有根文件，精确写成 32,769 字节 | 根文件尾部被截断；文件存在不等于全文进入提示 |
| 根为 33 KiB，子目录为 1 KiB | 根已经用尽预算并被截断，子文件没有进入提示 |
| 两文件各 20 KiB，并设置 `project_doc_max_bytes = 40960` | 预算增大后能保留更多，但子文件末尾仍被截断，说明改为本机测试中的剩余预算后依旧不是每文件各得一份 |

默认实验中，20 KiB 加 20 KiB 的指令块实际为 32,771 字节；6 KiB 加 6 KiB 为 12,293 字节。这里的字节包括文件之间的拼接空白，不是两个原始文件的简单相加。限流边界按字节而不是字符计数：中文和一个 ASCII 字符占用的字节不同，所以文件管理器里的字符数、编辑器里的列数都不能替代字节数。

在 macOS 或 Linux 终端可以用下面的方法核对文件本身的成本：

```bash
LC_ALL=C wc -c AGENTS.md sub/AGENTS.md
```

把全局、根和路径上的候选都计入，再留出拼接内容的余量。不要靠反复试一个巨大数字找「不报错」的长度；优先删重复内容或把流程移到 Skill。若确实调大，在项目隔离的实验里验证首尾标记，而不是在真实配置里一次顶到最大。

## 用日志、diff 和测试验收

要验证的是两个层次，不应合成一句「模型说它读到了」：

**第一层：文件有没有进入实际提示。** 在隔离仓库给每段设独特首尾标记，用 `codex debug prompt-input` 读取本次输入，核对路径顺序和截断位置。也可以把 CLI 明文日志定向到独立目录，查看指令发现记录；不要把完整提示或私有项目贴进工单。官方文档的 `codex --ask-for-approval never "Summarize the current instructions."` 可作快速线索，但模型复述不等于输入证据。

**第二层：规则有没有改变动作。** 用一个范围和预期都能检查的任务，把观察写成可判定的 diff、退出码和测试：

```bash
git status --short
git diff --name-only
git diff --check
git diff --unified=0
```

先记启动前后的 SHA、分支和已有改动；让任务只改约定的文件。验收时看 diff 是否只落在允许范围，检查命令是否真的运行并以预期退出码结束，出错说明是否与日志一致。没有测试脚本的老项目就核对实际运行的检查，不要让模型凭空生成一条 `npm test` 结果。涉及禁止访问或禁止写入的规则，再由沙箱和权限控制做硬边界测试。

最后再区分三种失败：**没发现**文件（启动目录不对、override 抢占或文件名不符）；**没加载全**（超过预算、后半截断）；**已加载但没执行**（模型判断、工具调用或验收失败）。对应的修复分别是改发现路径、改长度或移出长流程、改任务拆分或权限/验收，而不是一律把文件写得更长。

## 相关阅读

- [Codex config.toml 深入配置：字段覆盖、启用字段与验证方法](https://codexguide.io/advanced/config-toml)
- [Codex Code Review 自定义规则：把仓库里反复出现的审查意见写进 AGENTS.md，审查时按规则指出问题并引用依据](https://codexguide.io/guides/codex-code-review-rules)
- [权限与安全边界](https://codexguide.io/advanced/permissions-security)

## 参考资料

- OpenAI Codex：[Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- OpenAI Codex：[Advanced Configuration](https://learn.chatgpt.com/docs/config-file/config-advanced)
- OpenAI Codex：[Configuration Reference](https://learn.chatgpt.com/docs/config-file/config-reference)

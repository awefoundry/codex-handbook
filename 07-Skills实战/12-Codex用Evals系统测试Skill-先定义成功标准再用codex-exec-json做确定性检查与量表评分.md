---
id: codex-skill-evals
title: Codex 用 Evals 系统测试 Skill：先定义成功标准，再用 codex exec --json 做确定性检查和量表评分
seo_title: Codex Skill Evals：先写成功标准，再用 exec --json 检查
description: 改 Skill 时，只靠感觉很难分清是改进还是回归。本文按 OpenAI 开发者博客和 Non-interactive 文档，说明先写下结果、过程、风格和效率，再用 codex exec --json 留下 JSONL，检查命令和文件，必要时再按量表评分。
lede: 先写下怎样算成功，再改 Skill。评测要比的是可重复的检查，不是再问一次感觉如何。
url: /guides/codex-skill-evals
status: published
section: guides
category: G-skills
topic: Skills 与外部工具
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 进阶
order: 12
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-06
date_modified: 2026-12-06
verified_on: 2026-12-06
tested_cli_version: 0.174.0
official_ref: https://developers.openai.com/blog/eval-skills
keywords: [Codex Skill Evals, codex exec --json, Codex 测试 Skill, Skill 回归, 确定性检查]
related: [create-codex-skill, codex-skills-install-guide, codex-automation-ci-scheduled-tasks, codex-record-replay-skill]
howto: true
faq:
  - q: 评测和再跑一次「感觉如何」有什么不同？
    a: 官方博客把一次评测写成四段：一条提示、一次留下轨迹和产物的运行、一小套检查、一个以后能比较的分数。它要回答的是有没有调用该走的步骤、有没有跑到该跑的命令、产物有没有符合约定，而不是这一版看起来顺不顺。
  - q: 一定要上量表评分吗？
    a: 不用先上。博客把确定性检查放在前面，例如有没有跑完 npm install、有没有生成 package.json。风格、布局、有没有按约定说明来，这类不好写成是或否的项，才用第二次只读运行配合 --output-schema 做量表。
  - q: 只要最终那句话时，还要开 --json 吗？
    a: 不要。Non-interactive 文档写，只要最终文本时用 -o 或 --output-last-message。--json 会把 stdout 改成 JSONL 事件流，给脚本逐条检查。稳定字段再加 --output-schema，细节见自动化一文。
  - q: 这篇有没有跑出某条 Skill 的分数？
    a: 没有。2026-12-06 只在未登录的 Linux 上核对了 codex-cli 0.174.0 的帮助：codex exec --help 里有 --json。没有登录，没有执行博客里的 setup-demo-app，也没有一份评测分数。
---

# Codex 用 Evals 系统测试 Skill：先定义成功标准，再用 codex exec --json 做确定性检查和量表评分

> 本文在线版：[codexguide.io/guides/codex-skill-evals](https://codexguide.io/guides/codex-skill-evals)

> 核对依据：2026-12-06 打开的开发者博客 [Testing Agent Skills Systematically with Evals](https://developers.openai.com/blog/eval-skills)（页面没有标注发布日期，下文不编日期）、[Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)、[Build skills](https://learn.chatgpt.com/docs/build-skills) 和 [Skills and plugins](https://learn.chatgpt.com/docs/skills-and-plugins)。同一天在 Linux 上安装 `@openai/codex@0.174.0`（装到独立前缀，不是 `npm install -g`），Node.js v22.23.5。独立 `HOME` 与 `CODEX_HOME` 放在 `/tmp` 下，未登录。`codex --version` 输出 `codex-cli 0.174.0`。读了 `codex exec --help`，没有执行 `codex exec` 去跑 Skill，没有登录，没有评测分数，没有新增图片。

改一条 Skill 之后，很容易只觉得「这版更快」或「这版更稳」。官方博客写的风险是：回归会从这里漏过去。Skill 没被触发、跳过了必须的一步，或者多留下不该有的文件，一次顺手的演示看不出来。

Skill 在博客里的定义，是一组整理好的提示和说明。改进它的办法，和改其他给模型用的提示一样：拿同一套检查反复跑。[Build skills](https://learn.chatgpt.com/docs/build-skills) 把 Skill 写成可复用工作流的作者格式：一个带 `name` 和 `description` 的 `SKILL.md`，再加上可选的脚本和参考。怎么创建、安装、放进 CI，这篇不重写，分别链到现有文章。

## 先说结论

- 先写下「怎样算成功」，再改 Skill。清单要短，只留必须通过的项。
- 一次评测的形状是：一条提示，一次留下轨迹和产物的运行，一小套检查，一个以后能拿来比的分数。
- 能自动判定的，先写成确定性检查。博客的例子是有没有运行 `npm install`、有没有生成 `package.json`。
- 风格、是否按约定说明来，这类不好写成是或否时，再加量表。量表用第二次 `codex exec`，加上 `--output-schema`。
- 轨迹用 `codex exec --json`。stdout 是 JSONL。只要最终那句话时，用 `-o`，不必开 `--json`。

这篇没有跑通博客里的示例 Skill，下面的命令和检查项都来自该博客和 Non-interactive 文档，或来自这次读到的 `--help`。

## 评测长什么样

博客把 Evals 定义成：检查模型的输出，以及它为了得到这个输出走过的步骤，是否符合你事先要的东西。它要问的具体问题包括：

- 代理有没有调用这个 Skill？
- 有没有跑到预期的命令？
- 产物有没有遵守你在意的约定？

落到一次运行上，形状是固定的四段：

> a prompt → a captured run (trace + artifacts) → a small set of checks → a score you can compare over time

也就是：一条提示，一次留下轨迹和产物的运行，一小套检查，一个可以跨版本比较的分数。

博客把这写成轻量的端到端测试：跑一次代理，记下发生了什么，再按一小套规则打分。它明确不要用「这次感觉更好」代替这套检查。

## 先写成功标准，再写 Skill

博客建议在写 Skill 之前，先把成功写成量得到的几类：

| 类别 | 要问的事 | 博客举的方向 |
|---|---|---|
| 结果 | 任务做完了没有 | 应用能不能跑起来 |
| 过程 | 有没有走你指定的工具和步骤 | 有没有调用这个 Skill |
| 风格 | 产物是否符合你要求的约定 | 布局、组件写法、Tailwind 的接法 |
| 效率 | 有没有来回空转 | 多余命令，或 token 用得过多 |

清单要小，只留必须通过的项。博客写：目标不是事先编码每一种偏好，而是抓住你最在意的行为。快而针对的信号，用来早点看到某一种回归；不要等到最后只给一个通过或失败。

### 博客里的例子：搭建演示应用

博客用一个刻意写得很小的 Skill 说明这件事。它要搭一个 Vite + React + TypeScript 的演示应用，用官方 Vite 插件接 Tailwind，并规定一份小而固定的文件结构。博客给出的完成定义是这三条：

- `npm run dev` 能成功启动
- `package.json` 存在
- `src/components/Header.tsx` 和 `src/components/Card.tsx` 存在

其中有的检查可以自动判定。博客点名的是：有没有运行 `npm install`，有没有生成 `package.json`。风格和布局则配一份结构化量表，不靠「看起来像不像」。

博客还提醒：`name` 和 `description` 是 Codex 决定要不要调用这个 Skill、以及何时把 `SKILL.md` 其余部分放进上下文的主要信号。写得含糊或塞进太多事，触发会不稳。创建步骤、触发测试和打包见 [从零创建 Codex Skill](./04-从零创建Codex-Skill.md)。流程更适合先演示一遍时，博客指向 Record & Replay，站内说明见 [用 Record & Replay 生成可复用 Skill](./05-Codex用Record-and-Replay生成可复用Skill.md)。

有一处路径不要直接照博客开头那两行抄。博客把示例写成 `.codex/skills/setup-demo-app/SKILL.md`（仓库）或 `~/.codex/skills/setup-demo-app/SKILL.md`（用户）。同一篇里的 Python 示例写的却是 `.agents/skills/setup-demo-app`。2026-12-06 的 [Build skills](https://learn.chatgpt.com/docs/build-skills) 列出的仓库位置是 `.agents/skills`，用户位置是 `$HOME/.agents/skills`。放置位置以 Build skills 为准。这篇没有在磁盘上放过这个 Skill，也没有验证哪条路径会被当前 CLI 扫到。

## 用一小套提示抓住回归

博客写：单个 Skill 不必上大基准。10 到 20 条提示就够用来看到回归、确认改进。用一份 CSV，以后在真实失败里再加行。每一行要标明：这个 Skill 应不应该被激活，以及激活之后怎样算成功。

博客的示例文件名是 `evals/setup-demo-app.prompts.csv`，四行分别测不同的事：

```text
id,should_trigger,prompt
test-01,true,"Create a demo app named `devday-demo` using the $setup-demo-app skill"
test-02,true,"Set up a minimal React demo app with Tailwind for quick UI experiments"
test-03,true,"Create a small demo app to showcase the Responses API"
test-04,false,"Add Tailwind styling to my existing React app"
```

| 行 | 博客在测什么 |
|---|---|
| test-01 | 显式调用。提示里直接点名 Skill，用来确认改了 name、description 或说明之后，点名仍然能用 |
| test-02 | 隐式调用。描述的就是这个 Skill 要做的事，但不提名字，用来看 name 和 description 够不够让 Codex 自己选中 |
| test-03 | 带一点别的上下文（Responses API），底层仍是同一套搭建。用来看吵一点的真实提示里还会不会触发，产物结构还在不在 |
| test-04 | 反例。`should_trigger` 为 false。给现有应用加 Tailwind，不应该搭出一个新项目 |

博客写：至少留一条 `should_trigger=false`，用来抓住「描述写得太宽，于是不该触发时也触发了」。后来在使用里发现的漏触发、或产物偏离，再加进行。这份 CSV 会变成这个 Skill 必须继续做对的记录。

博客没有给出一个 JSON 字段名，用来表示「这条事件就是调用了某个 Skill」。上面的「有没有调用」靠的是这组提示本身：该触发的触发，不该触发的不触发，再看轨迹里有没有走出 Skill 写明的命令和文件。不要自己补一个文档里没有的 `item.type`。

## 用 codex exec --json 留下轨迹

准备把同一次运行重复做时，博客改用 `codex exec`。Non-interactive 文档写：它面向脚本和 CI，进度打到 stderr；没有开 `--json` 时，stdout 只有最终那条代理消息。

博客前半给出的手动命令是：

```shell
codex exec --full-auto \
  'Use the $setup-demo-app skill to create the project in this directory.'
```

同一篇后半的评分脚本，用的却是另一组参数：`codex exec --json --sandbox workspace-write`，提示是 `Create a demo app named demo-app using the $setup-demo-app skill`。

这两处要分开看。2026-12-06 的 Non-interactive 文档写明：`--full-auto` 不再支持，脚本应改成 `--sandbox workspace-write`，或用 `--approve-for-me` 把审批交给自动审查，沙箱仍是 workspace-write。同一天 `codex exec --help`（`codex-cli 0.174.0`）列出了 `--sandbox`，可选值是 `read-only`、`workspace-write`、`danger-full-access`，也列出了 `--approve-for-me`。帮助里没有 `--full-auto`。这篇没有执行上面那条 `--full-auto` 命令，所以不知道当前 CLI 会怎样拒绝它。要写文件的评测，按文档和博客后半的脚本使用 `--sandbox workspace-write`。默认沙箱是只读，文档写：自动化里用完成任务所需的最小权限。

文档还写：命令要在 Git 仓库里跑，否则可能被拦住；确定环境安全时才用 `--skip-git-repo-check`。博客的 Python 示例在临时目录里执行了 `git init`。未信任目录里的项目配置和项目 MCP 不会自动加载，需要 `--trust` 时见 [Codex 自动化与 CI](../11-自动化与高级工作流/07-Codex自动化与定时任务-从手动流程到稳定执行.md)。这篇的帮助输出里能看到 `--trust` 和 `--skip-git-repo-check`，没有跑过它们。

### stdout 是 JSONL 时有哪些事件

Non-interactive 文档写，加上 `--json` 之后，stdout 变成 JSON Lines，每一行一个事件。事件类型包括：

- `thread.started`
- `turn.started`
- `turn.completed`
- `turn.failed`
- `item.*`
- `error`

item 可以是代理消息、推理、命令执行、文件变更、MCP 工具调用、网页搜索和计划更新。

文档里的示例行如下。这是文档示例，不是这篇跑出来的 Skill 轨迹：

```jsonl
{"type":"thread.started","thread_id":"0199a213-81c0-7800-8aa1-bbab2a035a53"}
{"type":"turn.started"}
{"type":"item.started","item":{"id":"item_1","type":"command_execution","command":"bash -lc ls","status":"in_progress"}}
{"type":"item.completed","item":{"id":"item_3","type":"agent_message","text":"Repo contains docs, sdk, and examples directories."}}
{"type":"turn.completed","usage":{"input_tokens":24763,"cached_input_tokens":24448,"output_tokens":122,"reasoning_output_tokens":0}}
```

2026-12-06 的 `codex exec --help` 对 `--json` 的说明是：`Print events to stdout as JSONL`。这只说明旗标还在，不说明上面示例行的字段在某次 Skill 运行里一定都出现。

只要最终文本、不做逐条检查时，文档给的是 `-o` / `--output-last-message`：把最终消息写入文件，并仍然打印到 stdout。帮助里的写法是 `-o, --output-last-message <FILE>`。需要稳定字段时再用 `--output-schema`，下一节和自动化一文会点到，这里不展开 CI。

## 确定性检查：命令和文件

博客把这一步写成评测的核心：用 `codex exec --json`，让脚本根据实际发生的事打分，而不是只看最后一段话像不像。它列出的检查包括：

- 有没有运行 `npm install`
- 有没有创建 `package.json`
- 有没有按预期的顺序调用预期的命令

博客给出的跑分顺序是：

1. 对每条提示运行 `codex exec --json --sandbox workspace-write`，后面跟上该条提示。
2. 把 JSONL 轨迹写到磁盘。
3. 解析轨迹，对事件做确定性检查。

博客附了 TypeScript、Python、Go、Java、C# 和 Ruby 几种写法，检查的是同一件事。TypeScript 示例里，`npm install` 通过的条件是：存在一条 `type` 为 `item.completed` 的事件，其 `item.type` 为 `command_execution`，`item.status` 为 `completed`，`item.exit_code` 为 0，并且 `item.command` 这个字符串包含 `npm install`。`package.json` 不从事件字段里猜，而是看 `demo-app/package.json` 这个文件在不在。

失败时打开那份 JSONL。博客写：每一次命令执行都会按顺序出现为 `item.*` 事件，所以回归可以指到具体的一行。

效率类的必须通过项，也可以先做成这种计数，不必另找平台。博客后半写：数 JSONL 里的 `command_execution`，用来发现开始循环或反复跑命令；`turn.completed` 事件里有 token 用量，可以看 `usage.input_tokens` 和 `usage.output_tokens`。文档示例行里，`turn.completed` 的 `usage` 还包含 `cached_input_tokens` 和 `reasoning_output_tokens`。这些是文档和博客写明的字段。这篇没有一份真实轨迹可以套这套计数。

博客还列出可以以后再加的更重检查：跑完 Skill 再执行 `npm run build`；有选择地启动 `npm run dev` 并用 `curl` 或已有的 Playwright 看一眼；用 `git status --porcelain` 看有没有多余文件；确认 Skill 仍然不必把权限升到超出你的打算。它的顺序是先做能解释行为的快检查，再加更慢的。

## 量表什么时候才需要

确定性检查回答的是「基本步骤做了没有」。博客写，它回答不了「是不是按你要的方式做的」。对这个演示应用，组件结构、样式约定、Tailwind 是否按预定方式配置，都不适合只靠「文件在不在」或「命令条数」。

博客的做法是在流水线里再加一步，仍然用 Codex，但只做只读的风格检查，并要求一份结构固定的回复：

1. 先跑搭建 Skill，代码写到磁盘。
2. 再对结果仓库做一次只读的风格检查。
3. 要求结构化回复，让脚本每次都能按同样的字段打分。

`--output-schema` 把最终回复约束成你给的 JSON Schema。博客的示例 schema 要求三个顶层字段：`overall_pass`（布尔）、`score`（0 到 100 的整数）、`checks`（数组）。每个 check 有 `id`、`pass` 和 `notes`，并且 `additionalProperties` 为 false。

第二次运行的命令，博客原文是：

```shell
codex exec \
  "Evaluate the demo-app repository against these requirements:
   - Vite + React + TypeScript project exists
   - Tailwind is configured via @tailwindcss/vite and CSS imports tailwindcss
   - src/components contains Header.tsx and Card.tsx
   - Components are functional and styled with Tailwind utility classes (no CSS modules)
   Return a rubric result as JSON with check ids: vite, tailwind, structure, style." \
  --output-schema ./evals/style-rubric.schema.json \
  -o ./evals/artifacts/test-01.style.json
```

这样得到的是可比较的 JSON，而不是一段难以 diff 的自由文本。Non-interactive 文档对 `--output-schema` 的说明是：最终回复要符合你给的 JSON Schema，适合下游要稳定字段的流程。文档自己的例子是抽取项目元数据，字段和博客这份量表不同。旗标的含义以该文档为准；量表的字段以博客这份 schema 为准。

这篇没有跑过这条风格检查，没有一份 `test-01.style.json`。

要放进 CI 时，博客写 Codex GitHub Action 可以通过 `codex-args` 传入 `--output-schema`。Action 的安全约束、`--trust` 和示例工作流已经写在 [Codex 自动化与 CI](../11-自动化与高级工作流/07-Codex自动化与定时任务-从手动流程到稳定执行.md)，这里不重写。

## 和创建、安装、CI 怎么分工

| 你要做的事 | 去哪一篇 |
|---|---|
| 写出 `SKILL.md`、测显式和自动触发、禁用、打成插件 | [从零创建 Codex Skill](./04-从零创建Codex-Skill.md) |
| 用 `$skill-installer`、文件目录或 plugin marketplace 装上 | [Codex Skills 怎么安装](./11-Codex-Skills怎么安装-三种方式完整流程.md) |
| `--output-schema`、`--trust`、GitHub Action、把密钥和写权限分开 | [Codex 自动化与 CI](../11-自动化与高级工作流/07-Codex自动化与定时任务-从手动流程到稳定执行.md) |

[Skills and plugins](https://learn.chatgpt.com/docs/skills-and-plugins) 把 Skill 定义成针对一项任务的说明、资源和可选工具，用来少粘贴同一段提示。插件才是可安装的包，里面可以有多个 Skill 和 MCP。评测的是某一条工作流有没有按你的成功标准做，不是插件市场本身。

## 常见问题与限制

**博客开头的 `--full-auto` 和后半的脚本不一致。** 手动示例仍写着 `--full-auto`。评分脚本和 2026-12-06 的 Non-interactive 文档使用 `--sandbox workspace-write`。同一天的 `codex exec --help` 没有列出 `--full-auto`。照后两者写命令。

**「有没有调用 Skill」没有单独的事件字段名。** 博客把这个问题列为评测要问的事，给出的可执行检查是提示集里的 `should_trigger`，加上 `command_execution` 和磁盘上的文件。不要编一个文档示例里没有出现的 item 类型。

**页面没有发布日期。** 2026-12-06 打开的博客没有日期。命令和检查以该页正文，以及当天的 Non-interactive 文档和 `--help` 为准。

**没有登录就没有分数。** 确定性检查要真的跑 `codex exec`，会请求模型。这篇没有登录，没有分数，也不能把文档里的示例 JSONL 当成某次 Skill 的结果。

**权限保持最小。** 文档默认是只读沙箱。演示应用要写文件，博客的评分脚本才使用 `workspace-write`。`danger-full-access` 只适合隔离的 CI 或容器。这篇没有比较过这几个沙箱在该 Skill 上的差别。

## 下一步

已经有一条会反复用的 Skill 时，先把必须通过的三四条写下来，再挑 10 条左右提示，其中至少一条是不该触发的反例。能用命令和文件判定的，用 `codex exec --json` 留轨迹。风格类的再加 schema。

还没有 Skill 时，从 [从零创建 Codex Skill](./04-从零创建Codex-Skill.md) 做起。要装别人写好的，看 [怎么安装](./11-Codex-Skills怎么安装-三种方式完整流程.md)。要放进 GitHub Actions，看 [自动化与 CI](../11-自动化与高级工作流/07-Codex自动化与定时任务-从手动流程到稳定执行.md)。

## 参考资料

- [Testing Agent Skills Systematically with Evals](https://developers.openai.com/blog/eval-skills)（2026-12-06 打开，页面未标注发布日期）
- [Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)
- [Build skills](https://learn.chatgpt.com/docs/build-skills)
- [Skills and plugins](https://learn.chatgpt.com/docs/skills-and-plugins)
- [从零创建 Codex Skill](./04-从零创建Codex-Skill.md)
- [Codex Skills 怎么安装](./11-Codex-Skills怎么安装-三种方式完整流程.md)
- [Codex 自动化与 CI](../11-自动化与高级工作流/07-Codex自动化与定时任务-从手动流程到稳定执行.md)

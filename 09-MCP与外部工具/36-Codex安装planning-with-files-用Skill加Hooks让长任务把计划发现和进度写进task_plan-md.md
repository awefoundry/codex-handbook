---
id: codex-planning-with-files
title: "Codex 安装 planning-with-files：用 Skill 加 Hooks 让长任务把计划、发现和进度写进 task_plan.md"
seo_title: "Codex 安装 planning-with-files：计划写进 task_plan.md"
description: "planning-with-files 是第三方 MIT 项目，用 Skill 和 Hooks 把长任务的计划、发现和进度写进三个 Markdown 文件。本文按仓库文档做了项目安装，并记录 2026-12-03 未登录环境下 codex-cli 0.173.0 的目录和 prompt-input。"
lede: "长任务值得把阶段、发现和进度写在磁盘上。先读它要往仓库里放的 Hook，在 /hooks 里审核再信任。一次只启用项目 Hook 或插件 Hook 其中一条。"
url: /guides/codex-planning-with-files
status: published
section: guides
category: G-extensions
topic: Skills 与外部工具
content_type: 教程
source_tag: 第三方服务
entry_tags: [CLI]
difficulty: 进阶
order: 36
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-03
date_modified: 2026-12-03
verified_on: 2026-12-03
tested_cli_version: 0.173.0
official_ref: https://github.com/OthmanAdi/planning-with-files
keywords: [Codex planning-with-files, Codex 长任务 Skill, task_plan.md, Codex Hooks 规划, Codex .agents/skills]
related: [hooks-guide, codex-goal-mode-long-running-work, codex-plugin-hook-audit, codex-long-task-collaboration-workflow, codex-skills-install-guide, codex-context-mode-plugin, codex-plan-mode]
howto: true
faq:
  - q: "这是 OpenAI 官方 Skill 吗？"
    a: "不是。仓库是 OthmanAdi/planning-with-files，许可证 MIT，默认分支 master。Codex 只是文档列出的一种安装对象。安装它不等于 OpenAI 审核过这些 Hook。"
  - q: "复制进项目之后，任务计划会自动被 Git 忽略吗？"
    a: "不要这么假设。仓库自己的 .gitignore 忽略 task_plan.md、findings.md、progress.md 和 .planning/。2026-12-03 按 docs/codex.md 复制 Skill 和 Hook 时，没有把这份 .gitignore 复制进空仓库。git status 把 .agents/ 和 .codex/ 显示为未跟踪。README 说计划文件默认被忽略，指的是项目文档里的约定，不是这次复制自动写下的规则。"
  - q: "插件市场和项目里的 hooks.json 要一起开吗？"
    a: "docs/codex.md 写不要对同一次安装同时启用插件 Hook 和独立的 .codex/hooks.json，否则匹配的 Hook 可能各跑一遍。2026-12-03 为了核对命令，两件事都做过，正式使用时只留一条。"
  - q: "Hook 会不会把计划文件发到别的服务器？"
    a: "SECURITY.md 写随附的 catchup 路径没有网络请求或上传。它也写明：放进模型上下文的输出，仍可能由宿主代理发给已配置的模型提供方。不要把密钥写进计划文件。本文没有在会话里跑 Hook，没有看到实际上传。"
---

# Codex 安装 planning-with-files：用 Skill 加 Hooks 让长任务把计划、发现和进度写进 task_plan.md

> 本文在线版：[codexguide.io/guides/codex-planning-with-files](https://codexguide.io/guides/codex-planning-with-files)

> 核对依据：第三方仓库 [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files) 的 [docs/codex.md](https://github.com/OthmanAdi/planning-with-files/blob/master/docs/codex.md)、[docs/installation.md](https://github.com/OthmanAdi/planning-with-files/blob/master/docs/installation.md)、[SECURITY.md](https://github.com/OthmanAdi/planning-with-files/blob/master/SECURITY.md)、[.codex-plugin/plugin.json](https://github.com/OthmanAdi/planning-with-files/blob/master/.codex-plugin/plugin.json)、[.claude-plugin/marketplace.json](https://github.com/OthmanAdi/planning-with-files/blob/master/.claude-plugin/marketplace.json) 和 README 里关于三个文件、Plan 模式衔接、gitignore 与完成后怎么处理计划文件的段落。2026-12-03 的 GitHub API：`stargazers_count` 28,340，`forks_count` 2,345，`license.spdx_id` 为 MIT，默认分支 `master`，未归档，`pushed_at` 为 `2026-11-28T20:46:20Z`。最新 Release [v3.29.3](https://github.com/OthmanAdi/planning-with-files/releases/tag/v3.29.3) 的 `published_at` 为 `2026-11-28T20:46:22Z`。同一天浅克隆的 `HEAD` 是 `fcd8e8c6657043b540e92665af2dff56237aa221`，提交说明是 “release: v3.29.3 solo and team Stop gate progress”，作者时间 `2026-11-28T21:16:01+01:00`；`git ls-remote` 的 `HEAD` 与这个 SHA 一致。官方文档对照了 [Skills](https://developers.openai.com/codex/skills)、[Hooks](https://learn.chatgpt.com/docs/hooks) 和 [Plugins](https://learn.chatgpt.com/docs/plugins)。命令在 Linux、Node.js v22.23.5、Python 3.12.3、独立的 `HOME` 与 `CODEX_HOME`、未登录环境里运行。`codex --version` 为 `codex-cli 0.173.0`（先打印拒绝在 `/tmp` 下创建 PATH 别名的警告）。没有打开交互式 Codex，没有登录，没有调用模型，没有新增图片。

已经会用 Codex 做跨很多步的改动、又遇到压缩或新会话之后要重新讲一遍进度时，可以看这个第三方 Skill。Hook 怎么信任，见 [Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)。装完第三方插件和 Hook 之后怎么查记录，见 [插件与 Hook 自查](../10-配置模型与权限安全/22-Codex插件与Hook自查-第三方应用自动安装与信任记录.md)。

## 先说结论

planning-with-files 要解决的是长任务的计划留在磁盘上，而不是只留在这一轮上下文里。仓库把三份 Markdown 当作工作记忆：`task_plan.md` 记阶段和进度，`findings.md` 记研究与发现，`progress.md` 记会话日志和测试结果。Codex 这条安装路径同时放一份 Skill 和一组生命周期 Hook。Hook 按项目文档会在会话的若干时点把选中的计划上下文注回去。

值得用的任务：文档自己写的是需要多步、工具调用较多的研究或实现。Skill 描述里的用法是 “research or work needing 5+ tool calls”。一次就能做完、不希望别的会话碰计划文件的命令，文档提供了 `PLANNING_DISABLED=1`，见下文。

它不是 OpenAI 功能。README 里的基准数字（包括通过率和轮次对比）是项目自述，本文没有复测，不把它当作结论。

## 三个文件各记什么

docs/codex.md 的表和 README 的 3-file pattern 一致：

| 文件 | 项目文档写的用途 | 位置 |
| --- | --- | --- |
| `task_plan.md` | 阶段、进度、决定；README 另写它是 `/clear` 之后的续接点 | 项目根目录；并行任务改到 `.planning/YYYY-MM-DD-slug/` |
| `findings.md` | 研究、发现；README 写研究和决定随手追加 | 同上 |
| `progress.md` | 会话日志、测试结果 | 同上 |

并行任务用独立目录，由 `.planning/.active_plan` 选择（README 写自 v2.36.0 起）。docs/codex.md 还写：一个项目里有多于一个仍在使用的命名计划时，自 v3.17.1 起每个 Codex 会话都要有 `PLAN_ID`。没有这个环境变量时，`UserPromptSubmit` 会说明含糊之处并且不注入计划；`Stop` 允许会话结束，不去评估一个猜出来的计划。本文没有创建这些文件，也没有设置 `PLAN_ID`。

## 安装前先看它会改你仓库哪些位置

docs/codex.md 写 Codex 从仓库的 `.agents/skills/` 发现 Skill，从 `.codex/hooks.json` 或 `~/.codex/hooks.json` 发现独立 Hook。这和 2026-12-03 的官方文档一致：Skills 页写仓库扫描 `.agents/skills`，用户目录是 `$HOME/.agents/skills`；Hooks 页写受信任项目用 `.codex/hooks.json`，用户文件在未设置 `CODEX_HOME` 时是 `~/.codex/hooks.json`。

项目安装会放入：

- `.agents/skills/planning-with-files/`，里面是 `SKILL.md`、模板、脚本和说明。2026-12-03 复制之后，这个目录下有 33 个文件。`SKILL.md` 开头的 `name` 是 `planning-with-files`。
- `.codex/hooks/` 里的脚本。复制之后是 16 个文件，与 docs/codex.md 建议 `git add` 的名字一致：`context_frame.py`、`codex_hook_adapter.py`、`permission_request.py`、`plugin_dispatch.py`、`post_tool_use.py`、`pre_tool_use.py`、`pwf-hook.cmd`、`resolve-plan-dir.sh`、`run_sh.py`、`session-start.sh`、`stop.py`、`stop.sh`、`user-prompt-submit.sh`、`pre-compact.sh`、`pre-tool-use.sh`、`post-tool-use.sh`。
- `.codex/hooks.json`。当时仓库里没有这份文件，所以按文档直接复制。七个事件各一条：`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PermissionRequest`、`PostToolUse`、`PreCompact`、`Stop`。每条都有 POSIX `command`，也都有 `commandWindows`。

文档特别写了不要用 `cp -r .../.codex/hooks .codex/hooks`。目标目录已经存在时，这样会多嵌一层 `hooks/hooks/`，注册的命令找不到脚本。要用 `cp -r .../.codex/hooks/. .codex/hooks/`。同名脚本会被覆盖，例如你自己的 `stop.py`。已有 `hooks.json` 时文档不覆盖，要求你把七条注册合并进去。

2026-12-03 在一个新建的空 Git 仓库里做完上述复制后，`git status --short` 只有：

```text
?? .agents/
?? .codex/
```

没有提交。文档要求提交前先 `git diff` 这两处，并且不要把个人 Hook、密钥放进团队仓库。本文停在查看状态，没有 `git add`，也没有 `git commit`。

## 方式一：项目级安装

docs/codex.md 的推荐步骤是先把仓库克隆到 `/tmp/planning-with-files`，再复制 Skill 和 Hook。2026-12-03 用的是浅克隆，SHA 见文首。复制命令与文档一致，只是实验室路径不在 `/tmp/planning-with-files` 的目标仓库里执行提交和推送：

```bash
mkdir -p .agents/skills
cp -r /tmp/planning-with-files/.agents/skills/planning-with-files .agents/skills/

mkdir -p .codex/hooks
cp -r /tmp/planning-with-files/.codex/hooks/. .codex/hooks/

cp /tmp/planning-with-files/.codex/hooks.json .codex/hooks.json
```

第三行只在目标还没有 `.codex/hooks.json` 时使用。已有文件时，文档打印 “Kept the existing .codex/hooks.json. Merge the planning-with-files entries into it.” 这次目标是空仓库，所以没有走到保留分支。

同一天在这个仓库目录里运行 `codex debug prompt-input`（退出码 0）。输出的技能根里有一条指向该仓库的 `.agents/skills`。可用技能列表里有 `planning-with-files`，文件标注是 `r1/planning-with-files/SKILL.md`。描述文本与 `SKILL.md` 的 `description` 一致，其中包括三个文件名，以及 “no network upload path”。这只说明未登录的 0.173.0 能在提示输入里列出这份 Skill。没有发送提示词，Skill 正文没有被执行。

官方 Skills 文档写：同名 Skill 不会合并，两个都可以出现在选择器里。若个人目录和仓库里各有一份，以你启动 Codex 时的工作目录为准去核对列表，不要假设只会加载一份。

## 方式二：个人安装与插件包

**个人文件复制。** docs/codex.md 的 Method 2 把 Skill 复制到 `~/.agents/skills/planning-with-files/`，把脚本复制到 `~/.codex/hooks/`，并在没有 `~/.codex/hooks.json` 时复制那份 JSON。已有全局文件同样只合并、不覆盖。本文没有执行这组 `cp`。官方 Hooks 文档写，设置了 `CODEX_HOME` 时用户 Hook 文件是 `$CODEX_HOME/hooks.json`，不是写死的 `~/.codex/hooks.json`。个人安装前先确认你的 `CODEX_HOME`。

**插件包。** `.codex-plugin/plugin.json` 的 `name` 是 `planning-with-files`，`version` 是 `3.29.3`，`license` 是 `MIT`，`skills` 指向 `./.agents/skills/`，`hooks` 指向 `./hooks/codex-hooks.json`，`commands` 是空数组。docs/codex.md 写：插件模式和独立的 `.codex/hooks.json` 是两条路，不要为同一次安装同时启用，因为 Codex 会运行每个来源里匹配的 Hook。

仓库另有 `.claude-plugin/marketplace.json`，`plugins[0].name` 是 `planning-with-files`，`version` 是 `3.29.3`，`source` 是 `./`。2026-12-03 在临时 `CODEX_HOME` 里执行：

```bash
codex plugin marketplace add OthmanAdi/planning-with-files
```

标准输出是：

```text
Added marketplace `planning-with-files` from https://github.com/OthmanAdi/planning-with-files.git.
Installed marketplace root: <CODEX_HOME>/.tmp/marketplaces/planning-with-files
```

`codex plugin list` 当时显示 `planning-with-files@planning-with-files` 的状态是 `not installed`。接着执行：

```bash
codex plugin add planning-with-files@planning-with-files
```

输出是 `Added plugin `planning-with-files` from marketplace `planning-with-files`.`，安装根目录是 `<CODEX_HOME>/plugins/cache/planning-with-files/planning-with-files/3.29.3`。再次 `codex plugin list`，状态为 `installed, enabled`，版本 `3.29.3`。缓存里的 `.codex-plugin/plugin.json` 与仓库一致，并且存在 `hooks/codex-hooks.json` 和 `.agents/skills/planning-with-files/SKILL.md`。

然后在一个没有这份项目文件的空目录里再跑 `codex debug prompt-input`。技能根包含插件缓存目录。可用技能里的名字是 `planning-with-files:planning-with-files`，文件标注落在 `r1/planning-with-files/3.29.3/.agents/skills/...`。这次同样没有进入会话。

docs/installation.md 开头的 `/plugin marketplace add` 是给 Claude Code 写的斜杠命令，不是上面这两条 `codex plugin`。本文没有在 Claude Code 里执行它。

插件 Hook 和项目 `.codex/hooks.json` 这次都存在于同一套临时环境里，只为分别核对发现结果。正式使用时按文档只留一条。装完后的信任记录见 [插件与 Hook 自查](../10-配置模型与权限安全/22-Codex插件与Hook自查-第三方应用自动安装与信任记录.md)。Skill 的另外两种官方安装途径见 [Codex Skills 怎么安装](../07-Skills实战/11-Codex-Skills怎么安装-三种方式完整流程.md)。

## 在 /hooks 里审核信任与 Hook 介入的时点

官方 Hooks 文档写：非托管 Hook 在运行前必须审核并信任当前定义；信任按当前哈希记录，改过的 Hook 会重新标成待审核并先跳过。CLI 里用 `/hooks` 查看来源、信任或停用。启动时如果有 Hook 待审核，Codex 会提示去打开 `/hooks`。docs/codex.md 写同样的要求，并写当前 Codex 默认启用 Hook，用户或管理员可以用 `[features] hooks = false` 关掉。

2026-12-03 的 `codex features list` 里，`hooks` 是 `stable`、有效状态 `true`。本文没有打开 TUI，没有在 `/hooks` 里点过信任。因此这些 Hook 在真实会话里有没有跑起来，本文没有验证。

docs/codex.md 对七个事件的说明是：

| Hook | 项目文档写它做什么 |
| --- | --- |
| `SessionStart` | 读取项目计划状态，注入选中的活动计划上下文；不检查 Codex 会话存储 |
| `UserPromptSubmit` | 每条用户消息重新注入计划和最近进度 |
| `PreToolUse` | 在 Bash 和直接编辑路径之前刷新计划上下文 |
| `PermissionRequest` | Codex 即将请求批准时，附上有边界的计划上下文 |
| `PostToolUse` | 在 Bash 或直接编辑之后提醒更新 `progress.md` |
| `PreCompact` | 压缩前提醒把 `progress.md` 和 `task_plan.md` 落盘 |
| `Stop` | 仅当每项可选的 gated 条件都通过时继续一次；否则给出建议状态并允许停止 |

复制下来的 `hooks.json` 里，`PreToolUse` 的 matcher 是 `Bash|apply_patch|Edit|Write`，`PostToolUse` 的 matcher 是 `apply_patch|Edit|Write`。`SessionStart` 的 matcher 是 `startup|resume|clear|compact`。命令本身调用 `python3` 去跑 `.codex/hooks/` 下的脚本，失败时再尝试 `$HOME/.codex/hooks/` 下的同名脚本。文档写 macOS 和 Linux 需要 `PATH` 上有 `python3` 和 `sh`。这台机器的 `python3 --version` 是 `Python 3.12.3`，但没有执行这些 Hook 脚本。

文档还写：本地会话历史不在自动 Hook 路径上。显式运行 `session-catchup.py --metadata` 才会读同一项目的本地会话记录，并且只输出汇总计数；`--replay` 才输出有长度限制的摘录。本文没有运行这个脚本。

一次性命令可以关掉全部这些 Hook。文档原文的形式是：

```bash
PLANNING_DISABLED=1 codex exec -o review.md '$code-review review this branch'
```

变量设上之后，文档写七个 Hook 都会在读取计划之前退出：不注入上下文，不追加消息，不写计划文件。同一目录里的交互会话不受影响。本文没有执行 `codex exec`。

## 跑一个小任务：计划落盘与清空上下文后接着干

这一节只写做过的部分。

做过的是：按项目安装把 Skill 和 Hook 放进一个空 Git 仓库，用 `git status` 看哪些路径会进入工作区，并用 `codex debug prompt-input` 确认 Skill 名字会出现在提示输入里。插件安装路径另见上一节。

没有做过的是：没有打开 Codex 会话，没有让模型写 `task_plan.md`，没有执行 `/clear`，没有压缩上下文，也没有在第二轮里接着做。README 写计划在磁盘上，`UserPromptSubmit` 会在每轮开始时重新注入选中的活动计划，`/clear` 或新会话之后 Skill 会再读项目文件，并且这条自动路径不检查代理的对话记录。这些是项目文档，不是这次会话的观察。

若要自己验证，按文档的顺序是：先在 `/hooks` 里信任，再开一个新会话，让 Codex 把一个多步任务写成三个文件，然后看文件是否出现在你期望的目录。那一步本文没有做，所以这里不写预期输出。

## 和 Plan 模式、Goal 模式怎么配合

README 的 FAQ “How does this work with Claude Code's plan mode?” 写的是 Claude Code 的 plan mode，不是 Codex 的 `/plan`。它的原意是：两边是衔接阶段，不是互相替代。先在 plan mode 里设计和批准做法；planning-with-files 在执行过程中把阶段状态、发现、错误和进度留在磁盘上，并在每一轮重新注入。交接的一步是：接受计划之后，让代理把计划写成 `task_plan.md` 里的阶段，再在普通模式里执行。文件可以越过 `/clear`、压缩和会话结束。

Codex 自己的 Plan 模式是另一份官方能力，见 [Codex Plan 模式](../02-核心概念与任务方法/08-Codex-Plan模式-先出计划再动手.md)。docs/codex.md 没有写 Codex Plan 模式。本文没有在会话里把 Codex 的计划交到 `task_plan.md`，所以不把 Claude Code 那段交接写成已经在 Codex 上验证过的步骤。可以当作使用方式：Plan 模式里把做法定下来，你确认之后，再明确要求把阶段写进 `task_plan.md`，然后才改代码。

Goal 模式是 Codex 里用 `/goal` 跑长任务的官方模式，见 [Codex 使用 Goal 模式](../11-自动化与高级工作流/08-Codex使用Goal模式运行长任务.md)。planning-with-files 的文档没有写 `/goal`。两者可以同时存在于一次长任务里，但本文没有一起开过。长任务里主任务、侧栏和子代理怎么分工，见 [Codex 长任务工作流](../11-自动化与高级工作流/05-Codex长任务工作流.md)。

另一类「把大段工具输出挡在上下文之外」的第三方插件是 [context-mode](./22-Codex安装context-mode插件-把大段工具输出挡在上下文之外.md)。它管的是工具输出体积，不是这三份计划文件。

## 隐私、gitignore 与常见问题

### 安全提醒

这些 Hook 会在会话里注入内容。SECURITY.md 写：自动生命周期 Hook 读取项目计划状态，并可能把选中的计划数据注入模型上下文；从外部复制来的计划内容要当成不可信输入。同一页把「计划文件内容造成的提示注入」列为相关风险，并指向仓库里的分隔和 attestation 机制。

随附的 catchup 路径没有网络请求或上传。SECURITY.md 同时写：放进模型上下文的输出，仍可能由宿主代理发给它配置的模型提供方。

安装前先读 `.codex/hooks.json` 和将要执行的脚本，再在 `/hooks` 里审核、信任。不要把密钥、令牌写进 `task_plan.md`、`findings.md`、`progress.md` 或 `.planning/`。docs/codex.md 也要求团队仓库里不要提交凭据。第三方 Hook 的自查清单见 [插件与 Hook 自查](../10-配置模型与权限安全/22-Codex插件与Hook自查-第三方应用自动安装与信任记录.md)。

本文没有在 `/hooks` 里完成信任，也没有把一份含密钥的计划文件交给模型。

### gitignore 和做完之后

README 和 `docs/workflow.md` 写：这三个文件和 `.planning/` 是工作记忆，不是要跟踪的交付物；默认被 gitignore；不会自动归档。根目录模式下一个任务会覆盖 `task_plan.md`；命名目录会留在 `.planning/` 里。值得留下的内容应写进代码、提交或文档。命名计划可以用 `set-active-plan.sh --archive <slug>` 先预览再移动到 `.planning/.archive/<slug>/`，`--yes` 才执行；`--restore` 同样先预览。

仓库根目录的 `.gitignore` 确实包含 `task_plan.md`、`findings.md`、`progress.md` 和 `.planning/`。Codex 项目安装步骤没有复制这个文件。2026-12-03 的空仓库因此没有这些忽略规则。若你希望计划文件不进提交，要自己把规则写进项目的 `.gitignore`，不要以为复制 Skill 已经做了这件事。本文没有生成这三份计划文件，所以没有看到脚本去改 `.gitignore`。

### 其他边界

- 文档写 Windows 上 Hook 走 `commandWindows`，并依赖 Python 和 Git for Windows。本文的环境是 Linux，没有在 Windows 上安装。
- 从 v3.10.0 或更早升级时，文档写 `.codex/hooks.json` 里有三条命令定义会变，要用 `/hooks` 重新审核 `SessionStart`、`UserPromptSubmit` 和 `PreCompact`。本文装的是 v3.29.3 的当前文件，没有从旧版升级。
- 重复安装（项目 `hooks.json`、全局 `hooks.json`、插件三者里开了两处以上）时，文档写可能看到重复的 Hook 消息。
- README 的速度和对照实验是项目自述。本文没有复测。

## 参考资料

- 仓库：[OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files)
- Codex 安装说明：[docs/codex.md](https://github.com/OthmanAdi/planning-with-files/blob/master/docs/codex.md)
- [SECURITY.md](https://github.com/OthmanAdi/planning-with-files/blob/master/SECURITY.md)
- [Release v3.29.3](https://github.com/OthmanAdi/planning-with-files/releases/tag/v3.29.3)
- 官方：[Skills](https://developers.openai.com/codex/skills)、[Hooks](https://learn.chatgpt.com/docs/hooks)、[Plugins](https://learn.chatgpt.com/docs/plugins)
- 同库：[Codex Hooks 入门](../11-自动化与高级工作流/11-Codex-Hooks入门-hooks.json配置-信任审核与常用场景.md)、[Goal 模式](../11-自动化与高级工作流/08-Codex使用Goal模式运行长任务.md)、[插件与 Hook 自查](../10-配置模型与权限安全/22-Codex插件与Hook自查-第三方应用自动安装与信任记录.md)

第三方仓库与官方文档的核对日期：2026-12-03（Asia/Shanghai）。项目安装、`git status`、`codex plugin marketplace add`、`codex plugin add` 和两次 `codex debug prompt-input` 是同一天在未登录的 `codex-cli 0.173.0` 上做的。没有打开 `/hooks`，没有在会话里验证 Hook。没有新增图片。

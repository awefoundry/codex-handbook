---
id: codex-production-incident-investigation
title: "Codex 排查线上告警：照 OpenAI 生产监控做法给只读权限、带证据提根因假设、提有界修复并人工批准后验证恢复"
seo_title: "Codex 排查线上告警：只读取证、有界修复与恢复验证"
description: "线上告警先不要让 Codex 改生产。本文按 OpenAI 的生产监控文章整理八步：只读取证、带引用提假设、提出带有回滚的有界动作，等人批准后再用同一批信号核对恢复，并把跑顺的 runbook 写成 Skill。"
lede: "取证和推理保持只读，执行要等人批准，恢复要用原来的信号核对。流程用过去的事故练过，再写成 Skill 或插件。"
url: /guides/codex-production-incident-investigation
status: published
section: guides
category: D-project-dev
topic: 开发、测试与代码协作
content_type: 教程
source_tag: 官方功能
entry_tags: [App, CLI]
difficulty: 进阶
order: 5
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-02
date_modified: 2026-12-02
verified_on: 2026-12-02
official_ref: https://developers.openai.com/blog/production-monitoring-with-codex
keywords: [Codex 线上告警, Codex 生产监控, Codex 事故排查, Codex 根因分析, Codex runbook Skill]
related: [codex-sentry-error-triage, codex-performance-factory-regression, codex-subagents-parallel-work, create-codex-skill]
howto: true
faq:
  - q: "告警一响，能不能让 Codex 直接改生产？"
    a: "博客写的不是这样。收集证据和推理是只读的，执行要得到人工批准，或者停下修改。恢复必须用可信信号核对。人是把关的一方。"
  - q: "执行者和审阅者是两个内置模式吗？"
    a: "不是。博客建议可以试一个做根因分析的执行者，再加一个专门质疑假设的审阅者。Subagents 文档写，自定义 agent 改不了父会话的沙箱和审批。提示里写不要改文件，也不会单独造出一个只读沙箱。"
  - q: "文里的 Skill 和 AGENTS.md 是 OpenAI 的 runbook 吗？"
    a: "不是。它们是按博客的八步和官方 Skill 字段写的示例，没有在生产环境验证。博客没有公开他们的指令全文。"
  - q: "Sentry 和 Datadog 插件是这篇博客用的工具吗？"
    a: "博客点名的演示是 Grafana、Kubernetes 和 Codex Security。Sentry 与 Datadog 只是 2026-12-02 在 openai/plugins 的 plugins/ 里真实存在的目录。本文没有安装它们，也没有把它们说成博客的演示环境。"
---

# Codex 排查线上告警：照 OpenAI 生产监控做法给只读权限、带证据提根因假设、提有界修复并人工批准后验证恢复

> 本文在线版：[codexguide.io/guides/codex-production-incident-investigation](https://codexguide.io/guides/codex-production-incident-investigation)

> 核对依据：OpenAI 开发者博客 [Production monitoring with Codex](https://developers.openai.com/blog/production-monitoring-with-codex)（页面日期 2026-11-24；正文以 Codex deployment engineers 的口吻写，Markdown 和日期旁没有个人署名）。演示视频链接是页面上的 [YouTube](https://www.youtube.com/watch?v=RQfg-zo4R-g)，本文没有看视频，不写画面里的操作。同一天阅读了 [Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)、[Build skills](https://learn.chatgpt.com/docs/build-skills)、[Plugins](https://learn.chatgpt.com/docs/plugins) 和 [Sandbox](https://learn.chatgpt.com/docs/sandboxing)。2026-12-02 用 GitHub API 读了 [openai/plugins](https://github.com/openai/plugins) 里 `plugins/sentry` 与 `plugins/datadog` 的清单。没有告警系统，没有生产权限，没有跑过一次事故，没有新增图片。

已经会把线上错误接进 Codex、又想把「告警响了以后谁查、谁批准、怎样算恢复」写成固定顺序时，可以看这篇。把 Sentry Issue 接进来是另一件事，见 [连接 Sentry](../12-官方工具与集成/04-Codex连接Sentry排查线上错误.md)。性能回归的工厂化流程见 [Performance Factory](./03-Codex自动排查性能回归-拆解OpenAI-Performance-Factory.md)。子代理怎么开、沙箱怎么继承，见 [Subagents](../11-自动化与高级工作流/09-Codex使用Subagents并行处理任务.md)。

## 先说结论

博客把一次告警调查收成八步。取证和推理是只读的。要执行动作，先得到人工批准；假设站不住，就停下并修改。恢复必须用可信信号核对，需要时重新调查。事故结束之后把结果记下来。

普通团队可以先做的，是把这八步写成你们自己的指令，用过去的事故当演练，再决定要不要收成 Skill 或插件。博客没有给出可下载的 runbook。下文的 `AGENTS.md` 片段和 `SKILL.md` 是按博客和官方 Skill 文档写的示例，没有在生产环境验证。

## 八步流程

博客用一张图把调查画成八步。图注的顺序是：

1. 触发。
2. 收集证据。
3. 关联上下文。
4. 形成假设。
5. 提出一个有界动作。
6. 获得人工批准，或者停下并修改。
7. 验证恢复；需要时重新调查。
8. 记录结果。

图注同时写了三条边界：收集证据和推理是只读的；执行需要批准；恢复必须用可信信号验证。

博客开头写的人工版本是：值班的人临时去翻日志、指标和代码，拿最近的部署、流量尖峰、依赖失败这几类假设去对。根因常常要跨多个平台比完才能确定。Codex 放进现有监控之后，用团队已经在用的工具做分诊，并把根因找出来。演示点名的是 Grafana、Kubernetes 和 Codex Security。本文没有看视频，这三样只以正文那句为准。

Codex Security CLI 的安装和扫描见 [Codex Security CLI](./02-Codex-Security-CLI本地扫描仓库漏洞.md)。那篇是本地扫描，不是这篇博客的演示复现。

同一张架构图把系统分成三层：

| 层 | 博客图注里的职责 |
| --- | --- |
| 可观测平台 | 发现告警，保存证据 |
| Codex 执行环境 | 把证据、代码和工具接在一起 |
| 模型推理层 | 提供 OpenAI 模型 |

博客把这三层写成接入时的心智模型，不是一份可以照着部署的配置。

## 给对访问权限

博客的第一段要求是：Codex 要能看到做判断所需的上下文，例子是 trace、运行时状态或部署历史；你的指令要写清这些来源是什么、在哪里。

访问按渐进披露来做。这些来源通常是只读的。先给小范围，确实还缺证据时再放宽。为了把范围控细，在各个系统里给 Codex 建服务账号。

「只读」在本站的权限文章里还有一层产品含义。Sandbox 页把 `read-only` 写成可以查看文件，但不能在未经批准时改文件或运行命令。提示里写不要修改，不会单独变成一个沙箱。调查阶段怎么把这两层一起用，见 [只读调查](../03-项目理解与上下文/05-只读调查怎么做-先让Codex把项目摸清楚.md)。博客没有把某一种 Codex 权限模式的名字写成必选项，本文也不编一个新的配置项。

公开插件目录里有两个和告警相邻的目录。它们不是博客点名的演示工具。2026-12-02 读到的内容是：

- `plugins/sentry` 的 `plugin.json` 版本是 0.1.2，作者栏是 OpenAI。`description` 是 “Inspect recent issues and events in Sentry from Codex.” `interface.longDescription` 写用 Sentry skills 查看近期 issue、审阅事件，并用只读工作流总结生产错误。同一文件的 `capabilities` 里有 `Interactive` 和 `Write`。技能目录 `skills/sentry/SKILL.md` 的 `name` 是 `sentry`，`description` 写的是只读查询，并要求 `SENTRY_AUTH_TOKEN`；技能正文写不要让用户把完整 token 贴进对话。`.mcp.json` 的地址是 `https://mcp.sentry.dev/mcp`。本文没有安装，没有解释 `Write` 和只读说明为什么同时出现。
- `plugins/datadog` 的 `plugin.json` 版本是 10.0.0，`author.name` 是 Datadog。说明写只对 US1 客户可用，从 ChatGPT 用自然语言分析、调查并处理 Datadog 遥测。`.mcp.json` 的地址是 `https://mcp.datadoghq.com/v1/mcp`。这是目录里的第三方插件，不是 OpenAI 写的 runbook。本文没有 Datadog 账号，没有安装。

服务账号、token 和只读范围以你自己的系统和这两份清单的原文为准。不要把 token 写进仓库或对话。

## 让它带证据提根因假设（含执行者与审阅者）

有了上下文之后，博客写 Codex 可以把这些来源放在一起，形成根因假设。指令要要求每一个判断都带证据和引用，审阅的人才能看懂为什么这样判断。

博客建议可以试多个 agent：一个执行者负责根因分析（RCA），一个审阅者负责质疑执行者的假设。它把单 agent 和多 agent 的进一步说明指到 Subagents 文档。

Subagents 页写，子代理把探索笔记、测试日志、堆栈和命令输出从主会话里挪走，主会话留下需求、决定和最终输出。每个子代理自己做模型和工具调用，所以比一次单 agent 更费 token。只读、可并行的工作，例如探索、测试、分诊和摘要，适合作为起点。多个 agent 同时改代码更容易冲突。

自定义 agent 是一份独立的 TOML。个人放在 `~/.codex/agents/`，项目放在 `.codex/agents/`。每个文件必须有 `name`、`description`、`developer_instructions`。文件可以改模型和指令，也可以关掉文档列出的部分能力。它继承父会话的权限、provider 和 MCP。沙箱、审批、`model_provider` 和 `mcp_servers` 写在自定义 agent 文件里也不会覆盖父会话。文档写，指令可以要求 agent 不要编辑，但这不会单独造出一个只读沙箱。不写 `model` 或 `model_reasoning_effort` 时，子代理沿用父会话的模型和推理强度。

下面两份文件是示例，没有在生产环境验证。字段没有超出上面这一段。模型沿用父会话，所以示例里不写 `model`。

`.codex/agents/incident-executor.toml`：

```toml
name = "incident_executor"
description = "只读整理一次告警的证据，并给出带引用的根因假设。不执行修复。"
developer_instructions = """
只收集证据并形成假设。
不要修改文件，不要执行会改变生产状态的动作。
每个判断都写证据来自哪里。证据不够就写还缺什么，不要补一个看起来合理的原因。
"""
```

`.codex/agents/incident-reviewer.toml`：

```toml
name = "incident_reviewer"
description = "质疑根因假设：指出哪一条没有引用，或哪一条被现有证据反驳。"
developer_instructions = """
不要修改文件。
对照执行者给出的引用，写出哪些假设站得住，哪些要退回。
不要提出新的修复，除非父会话明确要求。
"""
```

父会话里可以这样分工。这同样是示例提示，不是这次发送过的内容：

```text
这是一次已结束的演练，不是正在发生的事故。
请 incident_executor 只根据我提供的材料列出根因假设，每条带引用。
请 incident_reviewer 只质疑这些假设。
两边都不要改文件。等两边都回来，再按「站得住 / 要退回 / 还缺证据」汇总。
```

CLI 里查看和切换子代理线程用 `/subagents`。具体界面以 [Subagents 一文](../11-自动化与高级工作流/09-Codex使用Subagents并行处理任务.md) 和官方文档为准。博客的第三步演练是：同一起事故先跑一个 agent，再加上审阅者，比较认出根因和缓解事故各用了多久，以及有多少次要被人纠正。

## 提出有界修复与回滚方案

下一步才是有界的解决办法。博客要求它建立在 RCA 和那些引用上。最好同时附上回滚方案。形式可以是一份报告，也可以是一个 PR。

有界在这里的意思，按博客的用词，是一个和证据对得上、范围收住、并且能撤回的动作。博客没有规定行数或文件数。报告或 PR 里至少要能指回前面的引用，并写明怎样撤回。

## 人工批准与恢复验证

博客把人放在回路里：批准的人是把关者，由人授权这个解决办法。变更加上之后，Codex 和人一起，在流程开始时授权过的同一批来源上核对恢复信号。

事故解决之后，Codex 还可以协助写复盘，并把结果记下来。

恢复对不上时，回到八步里的「需要时重新调查」，而不是把同一份假设再讲一遍。核对用的信号要和当初授权的来源是同一批。博客没有列出指标名称，本文也不编。

## 拿历史事故演练，再把 runbook 写成 Skill 或插件

博客建议拿有代表性的场景来走，例如过去的事故。每一次都当演练：找出摩擦，把教训写回下一次的指令。

它给了三步：

1. 认出 Codex 需要的上下文。列出调查这次事故时用过的连接器。用更少的来源再跑一次，记下它在哪里因为证据不够而得不到结论。
2. 修订指令。找出有人不得不纠正 Codex 的那一步。把那一步改成指向正确的来源，或补上缺少的上下文，然后重新演练。
3. 比较 agent 设置。同一起事故先用一个 agent，再加上审阅者。比较认出根因和缓解事故的时间，以及有人不得不纠正的次数。

流程大体稳定之后，博客建议把它收成 Codex skill 或插件，让不同的人都能复用。

Skill 是一份目录加 `SKILL.md`。`SKILL.md` 必须有 `name` 和 `description`。Codex 先看到名字和描述，决定用这份 Skill 时才加载全文。描述要写清什么时候用、什么时候不用。仓库里放在 `.agents/skills`，个人放在 `~/.agents/skills`。显式调用在 CLI 或 IDE 里用 `/skills` 或 `$`。文件格式见 [从零创建 Codex Skill](../07-Skills实战/04-从零创建Codex-Skill.md)。

下面这份 Skill 是示例，没有在生产环境验证。步骤只覆盖博客的八步和三条边界，没有工具名，也没有指标名。

```md
---
name: incident-notes
description: 当用户给出一次已发生的告警或事故材料，并要求整理根因假设时使用。只根据用户提供的证据写出假设、有界动作和回滚。不用于在没有人批准时修改生产或合并代码。
---

# 告警调查记录

没有用户提供的日志、指标、trace 或变更记录时，不要编造数字和原因。

1. 写下触发这一次调查的告警或现象，并标明材料来自用户的哪一段。
2. 只根据给定材料收集证据。每条证据写来源。来源不足就写「证据不足」。
3. 把证据和代码或变更上下文对齐。对不上的地方单独列出，不要合并成一个故事。
4. 形成根因假设。每个判断附证据和引用。反证也写上。
5. 提出一个有界动作，并写回滚方案。动作必须能指回第 4 步的引用。形式是报告，除非用户在这次对话里明确要求 PR，并且人会审查。
6. 停下来等人批准。没有批准，不执行会改变生产状态的动作。
7. 用户给出恢复信号之后，用同一批来源核对。对不上就写「需要重新调查」，不要把原假设改写一遍当作恢复。
8. 记录结果：批准与否、核对了什么、仍缺什么。
```

想让别人安装同一套流程时，Build skills 写的是把 Skill 打包成插件。插件还可以带 MCP。Plugins 文档写，带 Hook 的插件要在运行前审查并信任。云端编排的 ChatGPT Work 不支持插件 Hooks。安装入口见 [插件入口](../08-插件工作流/04-Codex插件入口与工作流.md)。本文没有为这个示例建插件，也没有发布到市场。

## 常见问题

演练和真实告警要分开写。博客的三步用的是过去的事故。正在发生的事故如果还没有人批准，就停在报告，不进入执行。

博客没有写 Codex 应该自动翻开哪些仪表盘。连接器列表来自你们自己的演练，不是来自这篇博客的隐藏清单。

子代理可以同时跑，但审批和沙箱跟父会话走。非交互、或者这一轮弹不出新的批准时，Subagents 页写：需要新批准的动作会失败，错误回到父流程。不要为了让演练跑完，把父会话改成跳过批准。

## 参考资料

- [Production monitoring with Codex](https://developers.openai.com/blog/production-monitoring-with-codex)（页面日期 2026-11-24；视频 [YouTube](https://www.youtube.com/watch?v=RQfg-zo4R-g)，本文没有看）
- [Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)
- [Build skills](https://learn.chatgpt.com/docs/build-skills)
- [Plugins](https://learn.chatgpt.com/docs/plugins)
- [openai/plugins 的 sentry 插件清单](https://github.com/openai/plugins/tree/main/plugins/sentry)
- [openai/plugins 的 datadog 插件清单](https://github.com/openai/plugins/tree/main/plugins/datadog)

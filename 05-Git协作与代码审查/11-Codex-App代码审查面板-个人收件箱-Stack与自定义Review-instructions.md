---
id: codex-code-review-panel
title: "Codex App 代码审查面板：用个人收件箱找待审 PR，用 Stack 看依赖 PR，并自定义 Review instructions"
seo_title: "Codex 代码审查面板：收件箱、Stack 与审查说明"
description: "在 Codex 桌面端的代码审查面板里，可以按指派给我、我的团队或我创建的筛选 GitHub PR，固定待办，并在设置里写跨仓库的 Review instructions。本文按现行 Code review 文档整理这些入口，以及和本地 /review、云端审查的分工。"
lede: "面板负责找到 PR、看 diff、提问和起草评论。Comment、Approve 和 Request changes 仍然要你核对之后自己提交。"
url: /guides/codex-code-review-panel
status: published
section: guides
category: D-project-dev
topic: Git 协作与代码审查
content_type: 教程
source_tag: 官方功能
entry_tags: [App]
difficulty: 进阶
order: 11
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-08
date_modified: 2026-12-08
verified_on: 2026-12-08
official_ref: https://learn.chatgpt.com/docs/code-review
keywords: [Codex Code Review 面板, Assigned to me, Stack, Review instructions, Codex 代码审查]
related: [codex-capture-plugin, codex-local-code-review, codex-code-review-rules, codex-github-issue-pr-workflow, codex-gitlab-merge-request-review]
faq:
  - q: 在审查对话里问问题，会不会自动在 GitHub 上发评论或批准？
    a: "不会。文档写明在对话里审查不会发评论、不会批准、也不会合并。在 Summary 或 Changes 里发出评论会立刻送到代码托管方，不等 Submit review。Submit review 才用来选择 Comment、Approve 或 Request changes。"
  - q: 个人收件箱和 Stack 在网页版上也有吗？
    a: "2026-12-08 的 Code review 文档把个人收件箱、pin、Mark as viewed、Stack、Review with Codex 和 Review instructions 放在 App 表面。打开 PR、提问和 Submit review 标成 App 与 Web 都有。本文没有登录，不能用界面证明网页版是否另有同名按钮。"
  - q: Review instructions 和仓库里的 AGENTS.md 审查规则是同一份吗？
    a: "不是。Review instructions 在 Settings > Code Review，作用于你用 Review with Codex 发起的审查，跨仓库。AGENTS.md 里的 Code Review Rules 是仓库约定，见自定义规则一文。"
  - q: GitLab 合并请求也用这个收件箱吗？
    a: "Code review 文档写 GitHub 审查已一般可用，GitLab 合并请求支持仍是 preview。GitLab 的 @codex review、自动审查和服务账号见 GitLab 专文，本文不重复那些设置。"
---

# Codex App 代码审查面板：用个人收件箱找待审 PR，用 Stack 看依赖 PR，并自定义 Review instructions

> 本文在线版：[codexguide.io/guides/codex-code-review-panel](https://codexguide.io/guides/codex-code-review-panel)

> 核对依据：2026-12-08 打开的 [Code review](https://learn.chatgpt.com/docs/code-review.md)。文中 App 与 App+Web 的划分，按该页 `ContentModeSwitch` 的 `id="app"` 和 `ids="app,web"`。没有登录桌面端或网页，没有打开真实 PR，没有新增图片。Capture 的安装只链到专文，不在这里重写。

这篇给要在 Codex 里审 GitHub pull request 的人。你要学会的是：从侧栏打开 PR、用个人收件箱把待办找出来、在有依赖 PR 时用 Stack 切换、把跨仓库的审查标准写进 Review instructions，以及评论和批准到底在哪一步才会送出去。

**一句话**：面板负责找 PR、看 diff、提问和起草。真正的 Comment、Approve 或 Request changes，要你核对之后用 **Submit review** 提交。

## 文档把哪些步骤标在 App

2026-12-08 的 Code review 页用表面开关分开步骤。下面这些在 **App** 这一面：

- 桌面端包含 Code Review，可以从已安装插件把它固定到侧栏。
- 用 Capture 看界面改动，以及个人收件箱、工具栏 pin、**Mark as viewed**、**Stack**。
- **Review with Codex**，以及旁边的 **Review instructions** 齿轮。齿轮也可以在 **Settings** > **Code Review** 里改。
- 点开一条发现、在 **Threads** 里回到关联对话、在 **Checks** 里点 **Fix**。

这些标成 **App 和 Web 都有**：

- 从侧栏打开 Code Review，连接源账号，选 PR 或粘贴链接，读 **Summary** 和 **Changes**。
- 阅读已经产生的自动云审查，并在 PR 对话里提问。
- 起草评论，以及用 **Submit review** 选择 Comment、Approve 或 Request changes。

本文没有登录，不能补充文档没写的按钮。GitHub 代码审查文档写的是一般可用。GitLab 合并请求支持仍是 preview，专有设置见 [审查 GitLab 合并请求](./09-Codex审查GitLab合并请求-自动审查与AGENTS.md审查规则.md)。

## 打开一个 pull request

1. 从侧栏打开 **Code Review**。桌面端还可以从已安装插件把它固定到侧栏。
2. 提示连接源账号时，用一个能够访问目标仓库的账号。
3. 在侧栏选择一条 pull request，或在搜索框粘贴链接。
4. **Summary** 看描述、动态、评论和检查。**Changes** 看改动文件和 diff 旁边的评论。

这一步在文档里同时写给 App 和 Web。后面的收件箱和 Stack 只出现在 App 那一节。

## 个人收件箱：先找出要处理的 PR

个人收件箱用来找跨仓库的 GitHub pull request。三个筛选项的文档含义是：

| 筛选项 | 文档写的用途 |
|---|---|
| **Assigned to me** | 向你请求的审查 |
| **Assigned to my team** | 向团队请求的审查 |
| **Authored by me** | 回到你自己的改动 |

先看审查状态，再打开 PR，检查反馈和 checks。

稍后再审时，选工具栏里的 pin。这条 PR 会出现在侧栏的 **Pinned** 下面。

## 看过的文件，以及 Stack 里的依赖 PR

在 **Changes** 里，审完一个文件后选 **Mark as viewed**。再选一次，标记清掉。已查看标记只对当前显示的这一版修订有效。换了新提交，不要沿用上一版的「已看过」。

改动拆在一组相互依赖的开放 PR 里时，用 Summary 中的 **Stack** 打开相关 PR，查看它的 diff、评论和 checks。这一节只在 Code Review 发现一组开放 PR 构成 stack 时出现。单个 PR 没有这项是文档写明的情况，不是漏加载。

## 自定义 Review instructions

在 **Review with Codex** 旁边选 **Review instructions** 齿轮。也可以到 **Settings** > **Code Review** 编辑同一份说明。

这里写的是跨仓库都适用的标准和报告格式。文档示例是：

```text
Start with a short summary. Prioritize behavior changes, data loss, and
missing edge-case tests. For each finding, explain the triggering input,
expected behavior, and actual behavior. Use our team's concise review style.
```

可以改成你们的说法，但保持文档要求的结构：先短摘要，再优先行为变化、数据丢失和缺测试，每条发现写清触发输入、预期和实际。

文档还写了这些边界：

- 说明作用于你用 **Review with Codex** 发起的审查，跨仓库。
- 一次审查进行中改的说明，从**下一次**审查开始生效。
- 只和这一条改动有关的问题，写在这条 PR 的对话里，不要塞进全局说明。

可选 **Comic book**、**Visualization** 或 **PDF**。选中后会加上一份建议说明，让 Codex 用那种形式解释改动。文字可以再改，然后选 **Save** 或 **Run review**。

这和仓库里的 `AGENTS.md` 不是同一份。仓库规则写在离代码近的 `AGENTS.md` 里，审查时按规则指出问题并引用依据，见 [Code Review 自定义规则](./10-Codex-Code-Review自定义规则-把仓库约定写进AGENTS.md并在审查时引用.md)。全局 Review instructions 管你自己发起审查时的报告格式；仓库规则管这个仓库不能破的约定。两份可以同时存在。

## 提问、起草，以及什么时候才算提交审查

在 PR 对话里写明预期行为，请 Codex 解释或调查。桌面端可以选 **Review with Codex**，在新对话里开始审查。如果 PR 已经开在一条现有对话旁边，就用那条对话提问。

可以用已安装的 Skill 和已连接的来源，把团队的审查指南或设计文档给它。先让它摘要改动并说明风险，再核对它引用的上下文和代码。文档里的例子是一块 issue 筛选：预期 **All** 仍是默认，没有匹配项时要有空状态。

```text
Walk me through this pull request. Focus on the default filter and what
happens when there are no matching issues. All should remain the default.
```

接着要证据：

```text
Show me the code path and tests for the no-matches case. Explain what is
covered and what still needs verification.
```

对照 diff 和测试，看它说的和预期是否一致。点开一条发现，可以看解释和 **Changes** 里的相关行。和最新 diff、预期行为、测试都对上之后，再决定要不要修。正在跑的审查可以在审查对话里停下。

对话本身**不会**发评论、不会批准、也不会合并。你决定哪些发现要分享。核实之后可以请它起草，并写明保持为草稿：

```text
Using the team review guidelines we discussed, draft a comment describing
the no-matches behavior we verified, what should happen instead, and the test
that would cover it. Keep the comment as a draft.
```

发出去之前核对文件和行号。草稿先留在对话里。在 **Summary** 或 **Changes** 里发布评论，会**立刻**送到代码托管方，不等 **Submit review**。

**Submit review** 用来选择 **Comment**、**Approve** 或 **Request changes**，并把这次审查送到代码托管方。提交前再看一次选中的决定和评论文字。

你是作者时，回到自己的 PR，请 Codex 处理某一条具体反馈。看它改了什么，跑相关测试。批准或合并前，再看最新修订、checks 和还没处理的反馈。

带附图的 PR 描述不能在 Code Review 里编辑，要到 GitHub 上改。给审查者录一段界面演示，用 [Capture](../09-MCP与外部工具/38-Codex安装Capture插件-给PR录应用演示视频或从Code-Review点Record-a-demo.md)，不要在这篇里重做安装。

**Checks** 里的 **Fix** 会把失败的检查附到对话上，并准备一条消息，但不会发送。你改或补充提示词之后再发送。能看到的诊断取决于检查提供方；第三方 CI 可以使用报告给 GitHub 的状态和输出。修完再跑相关测试，然后才推送。

Summary 出现 **Threads** 时，选中一条关联对话可以回到那次聊天。这些是你自己和这条 PR 关联的对话。

## 和本地审查、云端审查怎么分工

| 场景 | 用什么 |
|---|---|
| 本机工作区里还没成为 PR 的 diff | `/review`。App 里可选相对基线分支，或未提交改动。它报告优先发现，不改工作区。见 [本地代码审查](./07-Codex本地代码审查-review命令与codex-review.md) |
| 已经在 GitHub 上的 PR，要在面板里看和提问 | 本文的 Code Review |
| 仓库约定要在审查里被引用 | `AGENTS.md`，见 [自定义规则](./10-Codex-Code-Review自定义规则-把仓库约定写进AGENTS.md并在审查时引用.md) |
| 连接、权限和自动审查都开好之后，Codex 在你打开 PR 之前先评了一轮 | 评论出现在 GitHub 和 Code Review。这不要求你另建云环境。触发方式和仓库设置见 [从 Issue 到 Pull Request](../08-插件工作流/05-GitHub插件实战-从Issue到PullRequest让Codex跑完整流程.md) |
| GitLab 合并请求 | preview。见 [GitLab 专文](./09-Codex审查GitLab合并请求-自动审查与AGENTS.md审查规则.md) |

自动云审查和你在 PR 对话里另开的审查是分开的。云审查的结论也要对照 diff，不能直接当成必须修改。

## 怎么知道这一步做完了

本文没有登录，下面是按文档可以自己核对的结果，不是这次的界面记录：

- 侧栏能按 Assigned to me、Assigned to my team 或 Authored by me 列出 PR；pin 之后出现在 Pinned。
- 有依赖 PR 时，Summary 里能打开 Stack；没有一组开放 PR 时，这一节可以不出现。
- Settings > Code Review 里的说明，在下一次 **Review with Codex** 中生效。
- 只在对话里提问时，GitHub 上没有新评论。只有 Submit review，或你明确在 Summary / Changes 发出评论之后，托管方才收到。

## 常见问题

**收件箱是空的。** 先确认源账号连的是有仓库权限的那个账号，再换一个筛选。Assigned to me 只包括向你请求的审查，不包含所有你能看见的 PR。

**进行中改了 Review instructions，这一轮没有变。** 文档写明进行中的修改从下一次审查起生效。这一轮只谈这一条 PR 的问题，写在当前对话里。

**想把演示视频和审查评论一起发出去。** 视频用 Capture。评论用 Submit review。带图的描述回到 GitHub 编辑。

**本地改动还没有 PR。** 用 `/review`，不要先在收件箱里找。审查面板的对象是 pull request。

## 下一步

录一段给审查者看的界面，看 [Capture](../09-MCP与外部工具/38-Codex安装Capture插件-给PR录应用演示视频或从Code-Review点Record-a-demo.md)。审尚未提交的 diff，看 [本地代码审查](./07-Codex本地代码审查-review命令与codex-review.md)。把反复出现的仓库约定写进 `AGENTS.md`，看 [自定义规则](./10-Codex-Code-Review自定义规则-把仓库约定写进AGENTS.md并在审查时引用.md)。

## 参考资料

- [Code review](https://learn.chatgpt.com/docs/code-review)
- [Use Codex in GitHub](https://learn.chatgpt.com/docs/third-party/github)
- [Review GitLab merge requests with Codex](https://learn.chatgpt.com/docs/third-party/gitlab)
- [Codex 安装 Capture 插件](../09-MCP与外部工具/38-Codex安装Capture插件-给PR录应用演示视频或从Code-Review点Record-a-demo.md)
- [Codex 本地代码审查](./07-Codex本地代码审查-review命令与codex-review.md)

---
id: codex-cli-mention-cloud-tasks
title: "Codex 本地 TUI 如何安全引用 Cloud 任务：检查设备选择记录与同一账号和工作区"
seo_title: "Codex CLI 本地对话引用 Cloud 任务的权限边界"
description: "OpenAI/codex 主干 PR #69936 为本地 TUI 增加 Cloud 任务提及与只读历史读取路径。本文说明设备选择、账号和工作区检查，以及为什么线程链接本身不是授权。"
lede: "能引用 Cloud 线程不等于能任意读取它；本地选择记录、当前账号和工作区都属于授权边界。"
url: /guides/codex-cli-mention-cloud-tasks
status: published
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 参考
source_tag: 官方功能
entry_tags: [CLI, Cloud, 权限]
difficulty: 进阶
order: 58
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-22
date_modified: 2026-12-22
verified_on: 2026-12-22
official_ref: https://github.com/openai/codex/pull/69936
keywords: [Codex CLI, Cloud 任务, "@ 提及", read_thread, 账号与工作区]
related: [codex-cli-cloud-fork, cli-manage-multiple-sessions, codex-cross-session-collaboration]
howto: false
---

# Codex 本地 TUI 如何安全引用 Cloud 任务：检查设备选择记录与同一账号和工作区

OpenAI/codex 的 [PR #69936](https://github.com/openai/codex/pull/69936) 于 2026-12-21 21:37:29 UTC 合入主干。它让本地 TUI 的提及选择器可以列出近期 Cloud 任务，并允许读取被引用任务的历史，而不切换当前活动的 Cloud 会话。这是主干预览，不是对稳定版或所有账号已开放的承诺。

## 提及、切换和分叉不是一回事

“提及”用于在本地对话中引用所选 Cloud 任务的上下文；“切换”会把当前活动会话切换到目标任务；“分叉”则从已有对话创建后续工作分支。PR 讨论的是本地提及和读取历史，不应据此推断切换或分叉行为也改变。三者在本地入口上的差别，见 [Codex CLI 管理多条任务线](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md) 和 [Cloud 会话分叉与恢复](./53-Codex-CLI云端会话分叉-查找会话与恢复新线程.md)。

PR 的选择器把近期 Cloud 任务与本地任务一起展示，先列本地结果，再加载 Cloud 候选；Cloud 标题筛选在本地完成。能看到候选仍不是读取任意线程的通行证。

## 读取历史有哪些检查

这条路径要求用户通过本地选择器选中任务，并在读取前后检查 Cloud 登录状态。改动要求本地登录与 Cloud 登录是同一用户、同一工作区；若账号在读取过程中发生变化，读取会失败。PR 的设计说明明确指出，单独拥有一个 thread link 不应授予访问权限。

PR 描述里还有两条容易被忽略的前置条件：本设备要为**发起读取的这条本地对话**保存过一次选择记录，并且要保留包含匹配 Cloud 提及的那条用户消息。换句话说，选中动作和被提及的对象都要在本地留下可核对的痕迹，不是只凭一个任务 ID 就能读取。

因此，下表应理解为主干实现的安全约束，而不是可绕过的操作步骤：

| 情况 | 处理原则 |
| --- | --- |
| 用户在本地选择器明确选中 Cloud 任务 | 才进入这条引用读取路径 |
| 当前账号与任务所属账号不匹配 | 不应读取；不要借分享链接绕开 |
| 工作区不匹配 | 不应把目标历史带入当前工作区 |
| 读取时 Cloud 登录账号改变 | 校验失败，停止引用 |
| 本设备没有为发起对话保存选择记录，或保留的用户消息里找不到匹配的提及 | 按 PR 描述会被拒绝，不要手工拼参数绕过 |
| 只有一条线程 URL 或 ID | 这本身不构成授权 |

## 一个具体例子：连上 Cloud 的本地聊天，换 provider 或分叉之后

把上面的条件落到一个场景里，边界会更清楚。假设本机 TUI 已连接 Cloud：

1. 在这条**本地**聊天里，使用 OpenAI provider 发起对话。读取路径会检查调用会话的 provider，注释写的是“daemon 的默认登录可能和调用方不同”，所以换成其他 provider 时不走这条读取。
2. 在选择器里选中一个 Cloud 任务。账号、工作区一致，设备为这条本地会话存过一次选择记录，用户消息里也还留着匹配的提及，读取才成立。
3. 从这条聊天**分叉**出新会话，再想读同一个 Cloud 任务：不继承。上游测试里专门有一条“拒绝从分叉聊天读取 Cloud”，授权是记在具体某条调用会话上的。
4. 如果 Cloud 已经断开，读取会返回 “Reconnect to Cloud to read this chat.”，不会退化成读本地缓存。

这段是按源码和上游测试整理的路径说明，不是在真实账号里点出来的操作记录；本文没有登录 Cloud，也没有打开选择器验证界面表现。

## 本地选择器并不等于公开搜索

PR 描述的是本机 TUI 中近期任务候选，不是站点级公开检索。标题筛选在本地执行，Cloud 结果不应被理解为任何人都能搜到的任务。不要复制私人任务 ID、标题或转录到公开 Issue 来“测试权限”。

对于任务列表很大、结果为空或账号切换后的行为，优先以你安装版本的界面和官方说明为准；主干测试不能代替真实账号下的产品开放范围验证。

## 只读引用仍需谨慎

读取历史不会自动切换到目标会话，也不等于获得继续发送消息的权限。PR 将历史读取与活动 Cloud 线程附着区分；引用上下文前仍需检查当前工作区、目标任务和要执行的动作是否一致。

如果当前会话只是要讨论一条公开链接，可以把链接作为普通文字引用，而不是要求 Codex 读取私人线程。对敏感内容，先缩小引用范围，不要把整段历史无必要地复制到新的上下文里。

## 如何确认安装版本是否包含此改动

PR 合入时间是 2026-12-21 21:37:29 UTC。它合入主干的时间晚于 OpenAI/codex `rust-v0.179.0` Release（2026-12-17 22:51:58 UTC），所以不能把该 Release 当作包含 PR #69936 的证据。核对某个构建是否包含该功能，应查看该构建的源码提交或后续 Release，而不是只看版本号较新。

本文只检查公开 PR 描述、源码差异和上游测试；没有登录 Cloud、读取任何私人任务、构建主干或验证实际客户端 UI。

## 参考资料

- [OpenAI/codex PR #69936：Let local TUI chats mention and read connected Cloud tasks](https://github.com/openai/codex/pull/69936)（2026-12-21 合入主干）
- [OpenAI/codex 0.179.0 Release](https://github.com/openai/codex/releases/tag/rust-v0.179.0)（2026-12-17）
- [Codex CLI Cloud 对话分叉与恢复](./53-Codex-CLI云端会话分叉-查找会话与恢复新线程.md)
- [Codex CLI 0.174 用 codex --cloud 开 Cloud 对话](./43-Codex-CLI-0.174-终端用codex-cloud开Cloud对话-并排任务列表与tabbed-status.md)
- [Codex CLI 管理多条任务线](../11-自动化与高级工作流/03-CodexCLI管理多条任务线.md)

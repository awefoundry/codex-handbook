---
id: codex-remote-control-mac
title: Codex 远程工程工作怎么保持安全？主机选择、权限审批与代码复核
seo_title: "Codex 远程连接：用手机控制 Mac 和 Windows 主机"
seo_description: "把一台常开的电脑设为 Codex 主机，就能在手机上发任务、看进度、审查结果，代码和命令仍在主机上运行。说明 iOS、Android 扫码配对、Windows 主机的限制，以及 Mac 和 SSH 的安全边界。"
description: 更新 Codex 跨设备远程连接的官方步骤和安全边界，帮助你确认任务运行主机、在线条件、审批操作与 SSH 项目的适用范围。
lede: 手机和另一台电脑是控制入口；代码、命令和项目环境仍来自已连接的主机。
url: /guides/codex-remote-control-mac
redirect_from:
  - /guides/codex-mobile-remote-collaboration
status: published
section: guides
category: J-official-tools
topic: 官方工具与集成
content_type: 指南
source_tag: 官方功能
entry_tags: [App, ChatGPT Work, Mobile]
difficulty: 基础
order: 1
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-08-17
date_modified: 2026-12-21
verified_on: 2026-12-21
models: [gpt-6.1-sol, gpt-6-luna, gpt-6-astra]
official_ref: https://developers.openai.com/blog/mastering-codex-remote-for-engineering
keywords: [Codex 远程连接, Codex 手机控制电脑, Codex Remote, Codex SSH 远程项目, Codex Handoff]
related: [worktree-parallel-chats, cloud-environments]
faq:
  - q: 手机上的 Codex 是在手机里跑项目吗？
    a: 不是。远程入口用于发起和跟进工作；代码、命令以及主机上的工具仍在已连接主机或 SSH 环境里运行。
---

# Codex 远程工程工作怎么保持安全？主机选择、权限审批与代码复核

> 本文在线版：[codexguide.io/guides/codex-remote-control-mac](https://codexguide.io/guides/codex-remote-control-mac)

> 核对依据：OpenAI Developers《[Mastering remote engineering work from your phone](https://developers.openai.com/blog/mastering-codex-remote-for-engineering)》（页面发布日期 2026-06-23）和《[Remote connections](https://developers.openai.com/codex/remote-connections)》。后者说明手机配对、Mac/Windows 主机、SSH 项目和 Handoff；前者补充远程工程工作流及代码仍在连接主机运行的边界。本文没有登录 App 或连接真实设备；文中的旧截图是既有操作记录，不代表当前版本的界面承诺。

## 适用的主机和工作区

OpenAI Developers 2026-06-23 发布的远程工程工作文章把手机定位为控制入口：代码仍在 Mac、Windows、devbox 或其他已连接主机上运行。开始新聊天前，可以选择连接主机和工作区；需要隔离改动时，可以选择分支或创建独立 worktree。

先确认任务需要的仓库、分支和执行环境都在预期主机上。手机界面用于发起、指导和审阅工作，不代表项目文件已经复制到手机，也不自动意味着任务在云端运行。

## 既有界面截图的适用边界

以下图片是仓库已有的历史界面记录，不是本次对当前客户端的实测。按钮、菜单和可用性可能随产品版本变化；不要把截图当作当前配对流程的逐步说明。

![既有截图：控制端的设备授权引导；历史界面记录](../图片素材/12-官方工具与集成/01-Codex远程控制另一台Mac/01-控制端授权.png)

![既有截图：网页授权提示；历史界面记录](../图片素材/12-官方工具与集成/01-Codex远程控制另一台Mac/02-网页授权.png)

![既有截图：被控端设备发现界面；历史界面记录](../图片素材/12-官方工具与集成/01-Codex远程控制另一台Mac/03-被控端开启发现.png)

![既有截图：控制端设备列表；历史界面记录](../图片素材/12-官方工具与集成/01-Codex远程控制另一台Mac/04-添加远程设备.png)

本文本次没有登录桌面端或移动端，也没有连接真实设备，因此不把截图外推为当前菜单路径、扫码配对步骤或设备在线条件。

## 审批和复核仍由操作者负责

官方远程工程工作流说明，远程界面可以呈现命令、文件改动、网络访问和连接工具相关的审批请求。权限应按操作范围选择：不熟悉或影响不清楚时，可以仅批准一次、拒绝后要求解释，或让 Codex 提出更安全的方案；不要为了减少提示而默认批准所有请求。

任务完成后，检查变更文件和 diff。若下一步已偏离原目标，先重新确认工作区、分支和执行主机，再继续操作。远程入口不会免除原有权限审查或交付验证。

## SSH、设备配对与 Handoff 的核对边界

本次直接读取的 OpenAI Developers 文章支持主机和工作区选择、主机侧运行、分支或 worktree 隔离，以及远程审批和审阅等一般说法。它没有给出 SSH 主机配置、手机扫码配对、设备在线条件或 Handoff 的具体步骤。

`https://developers.openai.com/codex/remote-connections` 当前会重定向到 learn.chatgpt.com，因此本次不将其作为可直接访问、可独立核对的来源，也不复述无法从当前可访问官方一手资料验证的具体操作。需要配置 SSH、重新配对或交接聊天时，请先以当前客户端可访问的官方帮助为准；确认可访问来源后再补充逐步教程。

## 延伸阅读

- OpenAI Developers：[Mastering remote engineering work from your phone](https://developers.openai.com/blog/mastering-codex-remote-for-engineering)（2026-06-23）
- 本次核对说明：`/codex/remote-connections` 会重定向至 learn.chatgpt.com，具体配对、SSH 和 Handoff 步骤因此未作为已验证内容保留。
- 站内：[Codex Worktree 并行任务](../11-自动化与高级工作流/10-Codex用Worktree并行运行多个任务.md) · [Codex Cloud 环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md) · [Codex Doctor](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)

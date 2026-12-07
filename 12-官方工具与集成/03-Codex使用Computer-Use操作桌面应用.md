---
id: codex-computer-use-desktop-apps
title: "Codex 使用 Computer Use 操作桌面应用：按现行文档完成授权，视觉判断任务改用 GPT-6.2 Astra"
seo_title: "Codex Computer Use 教程：让 Codex 操作桌面应用"
seo_description: "Codex 的 Computer Use 能看屏幕、点击窗口、输入文字，在多个桌面应用之间完成一段流程，支持 macOS 和 Windows（Windows 上运行时会占用前台鼠标键盘）。介绍安装授权、适合的任务和结果验收。"
description: "任务只能在桌面图形界面里完成时，可以让 Codex 用 Computer Use 看屏幕、点击和输入。本文按现行文档整理 Settings 里的 Computer use 与 Any App、系统权限，以及 Windows 前台和 macOS 锁屏的差异。依赖视觉判断时选用 GPT-6.2 Astra。"
lede: "先看命令行和现成集成够不够。不够时再打开 Any App。靠截图判断的任务，在模型选择器里选 GPT-6.2 Astra。"
url: /guides/codex-computer-use-desktop-apps
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [App]
difficulty: 进阶
order: 3
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-08-19
date_modified: 2026-12-07
verified_on: 2026-12-07
official_ref: https://learn.chatgpt.com/docs/computer-use
keywords: [Codex Computer Use, Any App, GPT-6.2 Astra, 屏幕录制, 辅助功能, locked use]
related: [codex-browser-login-state, codex-gpt-6-2-astra-sol, codex-mobile-remote-collaboration, codex-sandbox-host-trust]
howto: true
faq:
  - q: 靠截图判断的任务，现在选哪一个模型？
    a: 2026-12-07 的 Computer Use 文档写，这类任务在模型选择器里选 GPT-6.2 Astra。同一套系统权限和应用授权仍然适用。更早的正文写过 GPT-6 Astra，那句已经过时。
  - q: 安装入口是插件页，还是设置里的 Any App？
    a: 现行文档的主路径是在 Work 或 Codex 里打开 Settings > Computer use，在 Control 下找到 Any App。显示 Install 就安装，开关关着就打开。如果应用里出现的是 Computer Use 插件页，再按该页提示设置。文中 2026-10 的截图是当时的插件页和系统权限，不是今天这条主路径的界面。
  - q: Windows 上能一边让它操作，一边自己用同一台电脑吗？
    a: 不能。文档写 Windows 上 Computer Use 跑在活动桌面，不能在你继续使用同一 Windows 会话时在后台操作。它会移动指针并占用前台。要离开电脑，可以保持设备解锁并联网，用手机的 remote control 查看进度，或把 ChatGPT 桌面端放进 Windows 虚拟机。
  - q: 它能操作终端、批准系统权限弹窗，或用管理员身份登录吗？
    a: 不能。文档写它不能自动操作终端应用和 ChatGPT 本身，也不能以管理员身份认证，或批准电脑上的安全和隐私权限提示。
---

# Codex 使用 Computer Use 操作桌面应用：按现行文档完成授权，视觉判断任务改用 GPT-6.2 Astra

> 本文在线版：[codexguide.io/guides/codex-computer-use-desktop-apps](https://codexguide.io/guides/codex-computer-use-desktop-apps)

> 核对依据：2026-12-07 打开的 [Computer Use](https://learn.chatgpt.com/docs/computer-use)。模型名按该页改为 GPT-6.2 Astra，安装主路径按该页改为 Settings > Computer use 里的 Any App。文中四张图是知识库里已有的 2026-10 截图，第一张来自当时的插件页。本文没有桌面端，没有重做授权，没有新增图片。Windows 和 macOS 的差异按今天的文档整理，没有在这两套系统上重新操作。

Computer Use 让 ChatGPT 看见并操作 macOS 或 Windows 上的图形界面。文档写，在受支持的地区，ChatGPT 桌面端的 Computer Use 可用于 macOS 和 Windows 上的 ChatGPT Work 和 Codex。打开 **Settings > Computer use** 可以看它能控制哪些应用。

它会改变项目工作区以外的应用和系统状态。任务要收窄，权限提示要先看再继续。浏览器、扩展和 Computer Use 怎么选，见 [Codex 浏览器操作与登录态](./02-Codex浏览器操作与登录态功能.md)。

## 先说结论

命令行、文件和已经接好的插件或 MCP 够用时，先用那些。Computer Use 留给必须看图形界面才能确认的任务。

依赖截图或视觉判断的难任务，在模型选择器里选 **GPT-6.2 Astra**。文档的例子是：让 ChatGPT 在应用里复现一个 bug，并指出第一个和预期不一致的画面。系统权限和应用授权不因换了模型而改变。GPT-6.2 的套餐、切换和额度见 [Codex 用 GPT-6.2 Astra 和 Sol](../10-配置模型与权限安全/29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)。更早版本的本文写过「有 GPT-6 Astra 就用它」，以今天这一页为准，改成 GPT-6.2 Astra。

## 什么时候用它

文档列出的合适任务：

- 测试 ChatGPT 正在开发的 macOS 应用、Windows 应用、iOS 模拟器流程或其他桌面应用。
- 必须用你自己的浏览器才能做的事。
- 复现只在图形界面里出现的 bug。
- 要点进界面才能改的应用设置。
- 查看某个应用或数据源里的信息，而它没有对应插件。
- 在 macOS 上，你做别的事时，让它在后台跑一个范围明确的任务。
- 跨多个应用的一段流程。

本地正在开发的网页，文档要求先用内置浏览器。目标应用如果有专门的插件或 MCP，数据访问和可重复操作优先走那条集成。Computer Use 用在必须亲眼看界面、亲手点界面的时候。

## 安装与授权

### 1. 打开 Any App

2026-12-07 文档的安装顺序是：

1. 在 ChatGPT 桌面端切到 **Work**，或选择 **Codex**。
2. 打开 **Settings > Computer use**。在 **Control** 下找到 **Any App**。这一行显示 **Install** 就安装并按提示做完；开关是关的就打开。如果应用里出现的是 Computer Use 插件页，按该页上的设置提示操作。
3. 开始一个 Computer Use 任务。ChatGPT 在使用某个应用之前会先问你。你允许以后继续使用的应用，会出现在同一设置里的 **Always-allowed apps**。

看不到 Any App 时，文档写你可能仍有单独的浏览器或单个应用开关。那些开关不会把权限扩大到其他桌面应用。托管工作区里，问管理员这个工作区是否允许 Computer Use。

下面这张图拍摄于 2026-10 的插件页，能看到 Computer Use 卡片和「在对话中试用」。它记录的是当时的插件页，不是今天文档写的 **Settings > Computer use** 里 **Any App** 这一条主路径。如果现在的应用仍打开插件页，以该页上的提示为准，不要按这张旧图找已经不在的按钮。

![2026-10 拍摄的插件页：Computer Use 卡片和「在对话中试用」。今天文档的主路径是 Settings > Computer use 的 Any App](../图片素材/12-官方工具与集成/03-Codex使用Computer-Use操作桌面应用/01-正文配图.jpg)

### 2. 给系统权限

Windows 上，任务运行时让目标应用保持在活动桌面可见。

macOS 上，出现提示时授予：

- **屏幕录制（Screen Recording）**：让 ChatGPT 看见目标应用。
- **辅助功能（Accessibility）**：让 ChatGPT 点击、输入和导航。

之后如果看不见或控制不了某个应用，打开 **系统设置 > 隐私与安全性**，检查 macOS 上 Codex Computer Use 的屏幕录制和辅助功能。Windows 上则确认目标应用在活动桌面会话里可见。

下面两张图拍摄于 2026-10。第一张是「辅助功能」里 Codex Computer Use 的开关，其余应用名大多已涂掉。第二张是允许截屏时，把 Codex Computer Use 拖进列表的提示。权限名称仍与今天的文档一致。本文没有在当前系统设置里重拍，不能用它们证明今天的对话框一字不差。

![2026-10 的 macOS 辅助功能：Codex Computer Use 开关打开，其余应用名大多已涂掉](../图片素材/12-官方工具与集成/03-Codex使用Computer-Use操作桌面应用/02-正文配图.png)

![2026-10 的截屏授权提示：把 Codex Computer Use 拖进列表以允许截屏](../图片素材/12-官方工具与集成/03-Codex使用Computer-Use操作桌面应用/03-正文配图.png)

### 3. 应用授权和另外两套权限

任务中第一次用某个应用时，ChatGPT 会先问。可以选择 **Always allow**，以后不再询问。不想再自动放行，就从 Computer Use 设置的 Always allow 列表里移除。敏感或打扰较大的动作之前，它也可能再问一次。

三套权限仍然分开：

| 权限 | 管什么 | 在哪里设 |
| --- | --- | --- |
| 系统权限 | macOS 上能不能看屏幕、能不能操作 | 系统设置 → 隐私与安全性 |
| 应用授权 | 允许它用哪些应用 | 任务中的询问，以及 Settings → Computer use |
| 文件与命令 | 读文件、改文件、跑 shell | 这次任务的沙箱和审批 |

给了其中一项，不会自动扩大另一项。工作区管理员还可以限制 Computer Use 能访问哪些应用，以及批准能不能被记住。文件和命令的边界见 [Codex 沙箱与主机权限风险](../10-配置模型与权限安全/05-Codex沙箱与主机权限风险.md)。

## Windows 前台，以及 macOS 的 locked use

| | Windows | macOS |
| --- | --- | --- |
| 运行方式 | 在活动桌面前台运行，会移动指针、输入，并占用前台。不能在你继续使用同一 Windows 会话时在后台操作 | 可以在你做别的事时，在后台跑范围明确的任务 |
| 系统权限 | 让目标应用在活动桌面可见 | 屏幕录制和辅助功能 |
| 离开电脑时 | 保持设备解锁并联网。用手机的 remote control 查看进度或发送后续说明。也可以把 ChatGPT 桌面端放进 Windows 虚拟机，让它占用虚拟机而不是你的主桌面 | 可以打开 locked use。Mac 锁屏之后，从已连接的设备发起任务 |
| 免问应用 | 写在 `$CODEX_HOME/config.toml`，也可在 Settings → Computer Use → Always allow 里撤销 | Settings → Computer use 的 Always-allowed apps |

手机上的 remote control 怎么看进度，本文不展开界面。站内入口是 [Codex 移动端远程协作](./07-Codex移动端远程协作.md)。本文没有用手机看过一次 Windows 任务。

### Windows 的应用列表

Windows 上，持久化的应用决定写在 `$CODEX_HOME/config.toml`。文档给出的例子是：

```toml
[computer_use.windows]
always_allowed_app_ids = ["mspaint.exe"]
```

应用标识用 Windows Computer Use 报告的那个：桌面应用一般是可执行文件名，打包应用是 app user model ID。不在列表里的应用会再询问。撤销已保存的决定，到 **Settings > Computer Use > Always allow** 里移除。

这份列表是本机的 Computer Use 决定。它和管理员强制的 `requirements.toml` 是两套文件。管理员可以用 `[features].computer_use = false` 直接禁用 Computer Use。旧的 `$CODEX_HOME/computer-use/config.toml` 里的允许列表会迁进当前设置；其中的 `denied` 列表不属于当前策略。

### macOS 的 locked use

locked use 只在 macOS 上。Windows 上 Computer Use 在前台工作。

它让 ChatGPT 在 Mac 锁屏之后继续用 Computer Use，但必须先由你打开。文档写的用途是：Mac 锁屏后，从已连接的设备让任务去使用桌面应用。

打开时，ChatGPT 会安装一个参与 macOS 解锁流程的 Apple authorization plug-in。文档写它故意做得很窄：不是给 Mac 用的通用远程解锁，也不让其他应用或本机进程解锁电脑。

步骤：

1. 在应用里打开 **Settings > Computer Use**。
2. 启用 locked use。
3. Mac 锁屏之后，从已连接的设备开始一个使用 Computer Use 的任务。

锁屏后的任务如果要访问应用，ChatGPT 会临时解锁 Mac，同时挡住本地使用，并保留锁屏保护。解锁前它会检查这次解锁是不是服务于一次进行中的、受信任的 Computer Use 回合。窗口之外的解锁会被拒绝，需要时改由你手动解锁。

文档列出的保护是：

- 授权窗口很短，只针对当前这一次解锁。
- 自动解锁只在 ChatGPT 进行中的 Computer Use 回合里可用。
- 桌面临时解锁时，ChatGPT 会遮住每一块显示器。
- 检测到本地键盘或指针输入，会重新锁屏，并暂停自动解锁，直到你手动解锁。

本文没有打开过 locked use，也没有看到那个授权插件的安装提示。

## 开始一个任务

在提示里写 `@Computer` 或 `@AppName`，或直接说用 Computer Use，并写上具体的应用、窗口或流程。文档的两个例子是：

```text
Open the app with Computer Use, reproduce the onboarding bug, and fix the
smallest code path that causes it. After each change, run the same UI flow
again.
```

```text
Open @Chrome and verify the checkout page still works after the latest changes.
```

一次给一个明确的应用或流程。

## 停手规则

文档写，Computer Use 进行时，ChatGPT 能看到目标应用的屏幕内容、截取屏幕，并能操作窗口、菜单、键盘输入和剪贴板。打开的应用内容、网页、截图和在目标应用里打开的文件，都可能在任务期间被当作上下文处理。截图也受 ChatGPT 的数据控制约束。

任务保持得很窄，敏感流程要人在场：

- 一次只给一个明确的目标应用或流程。
- 你可以随时停止任务，或把电脑接回来自己用。
- 和任务无关的敏感应用保持关闭。
- 在 Windows 上，它工作时会占用前台输入。要用这台桌面，先换一台设备、改用虚拟机，或先停掉任务。
- 需要密钥的任务，除非你在场并能逐步批准，否则不要交给它。
- 允许它使用某个应用之前，先看权限提示。
- **Always allow** 只给那些你信任它以后会自动使用的应用。
- 账号、安全、隐私、网络、支付或凭据相关的设置，人留在旁边。
- 它开始操作错误的窗口时，取消任务。

如果它使用你的浏览器，它能碰到你已经登录的页面。网页上的点击、表单和登录后的操作，网站会当成你本人做的。网页里可以有恶意或误导内容。你还想自己用这个浏览器时，让它换一个浏览器。

它不能自动操作终端应用或 ChatGPT 本身，因为那样可能绕过 ChatGPT 的安全策略。它也不能以管理员身份认证，或批准电脑上的安全和隐私权限提示。

通过桌面应用做的修改，在存盘并被项目跟踪之前，可能不会出现在审查面板里。文件编辑和 shell 命令在适用时仍走 ChatGPT 的审批和沙箱。

下面这张图拍摄于 2026-10，是当时一次任务记录里的浏览器和 Computer Use 步骤。对话里有具体网站和本地路径，本文不转写。今天没有重跑这条任务。

![2026-10 的任务记录：浏览器与 Computer Use 的步骤逐条出现。本文不转写其中的网站和路径](../图片素材/12-官方工具与集成/03-Codex使用Computer-Use操作桌面应用/04-正文配图.png)

## 怎么验收

- 让它说明做了哪些操作。需要时留下你自己能核对的结果，而不是只看它说「成功」。
- 通过桌面应用改过的内容，先确认已经存盘，并出现在项目跟踪的 diff 里。
- 涉及代码的，回到仓库看 diff、跑你指定的检查。
- 界面上的成功状态，和后台是否真的改完，要分开确认。

## 参考资料

- [Computer Use](https://learn.chatgpt.com/docs/computer-use)（2026-12-07）
- [Codex 用 GPT-6.2 Astra 和 Sol](../10-配置模型与权限安全/29-Codex使用GPT-6.2-Astra与Sol-怎么选-切换方法-Ultrafast与额度.md)
- [Codex 浏览器操作与登录态](./02-Codex浏览器操作与登录态功能.md)
- [Codex 移动端远程协作](./07-Codex移动端远程协作.md)

官方资料核对日期：2026-12-07（Asia/Shanghai）。截图拍摄于 2026-10，保留原文件，没有新截图。

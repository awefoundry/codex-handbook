---
id: codex-skydive-mac-desktop-control
title: "Skydive 怎么用：在 Mac 上用语音或文字控制应用，并在动作进行时接管和纠偏"
seo_title: "Skydive 怎么用：Mac 桌面端语音和文字控制应用"
description: "Skydive 是 ChatGPT macOS 桌面端的逐步开放功能，可以用语音或文字控制 Mac 上的应用，并在动作进行时接管、纠偏和停止。本文按官方文档整理资格、权限、设置和验收边界。"
lede: "Skydive 在执行动作时也接受语音或文字指令。移动鼠标或在其他应用开始输入可以接管，一秒内按两次 Esc 可以停止 Skydive。"
url: /guides/codex-skydive-mac-desktop-control
status: draft
section: guides
category: G-official-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [ChatGPT, App, Computer Use]
difficulty: 基础
order: 47
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-15
date_modified: 2026-12-15
verified_on: 2026-12-15
official_ref: https://learn.chatgpt.com/docs/features/skydive
keywords: [Skydive, ChatGPT 桌面端 Mac, Computer Use, 屏幕录制权限, 语音控制]
related: [codex-computer-use-desktop-apps, codex-voice-chatgpt-voice, codex-remote-control-mac]
howto: true
faq:
  - q: Skydive 是不是 Codex CLI 的功能？
    a: 不是。官方文档把它写成 ChatGPT macOS 桌面端的功能；Codex 在桌面端仍是独立的工作面。本文不把 Skydive 说成 Codex CLI 或 Codex Cloud 能力。
  - q: 没有麦克风权限还能用吗？
    a: 可以先用文字请求；第一次使用语音时才需要授予麦克风权限。屏幕录制和控制 Mac 的系统权限仍是开始操作的前提。
  - q: Skydive 是否对所有 Mac 用户开放？
    a: 不是。官方写明正在逐步开放，符合条件的账号也可能暂时看不到入口；当前页面列出的资格和地区以官方文档为准。
---

# Skydive 怎么用：在 Mac 上用语音或文字控制应用，并在动作进行时接管和纠偏

> 核对依据：OpenAI 文档 [Skydive](https://learn.chatgpt.com/docs/features/skydive)（2026-12-15 核对）。这篇文章没有登录 ChatGPT 桌面端，没有实际打开 Skydive，也没有新增截图；因此不把入口可见或任务成功写成已实测结果。

## 这篇文章适合谁

这篇文章写给使用 Mac、想让 ChatGPT 协助操作桌面应用，又不愿意失去人工控制权的人。它也适合已经知道 Computer Use，但想分清 Skydive 的产品入口、权限和停止方式的读者。

## 一句话结论：先确认资格和 macOS 权限，再用可随时接管的小任务试用

Skydive 是 ChatGPT macOS 桌面端里的新界面。你可以打字或说话，让它在 Mac 应用之间点击、输入和滚动。它工作时仍能接受新的指令。

这不是把电脑交给一个不可打断的脚本。真正的验收标准是：你知道它看到了什么、下一步准备做什么，能在提交、发送或修改前停下来检查。

## Skydive 能做什么，和 Codex Computer Use 有什么不同

官方文档把 Skydive 定义为面向 Mac 的计算机操作界面。它可以显示文字、在屏幕上加标注或直接绘制；语音模式会实时看到屏幕视频并听到麦克风声音，在你说话时开始点击、输入或滚动。

它和本文库里已有的 [Computer Use 教程](./03-Codex使用Computer-Use操作桌面应用.md) 不是同一个入口。Skydive 的官方页面明确指向 ChatGPT macOS 桌面端；不要据此推断 Codex CLI、Cloud 或 Windows 已经提供相同按钮。

## 首次启动：更新桌面端并授予屏幕与控制权限

官方给出的准备步骤是：

1. 更新 Mac 上的 ChatGPT 桌面应用到最新版本。
2. 在 ChatGPT 侧栏底部点头像旁的 **Skydive**。第一次使用时，在 macOS 弹窗中允许 ChatGPT 录制屏幕和控制 Mac。权限名称可能随 macOS 版本不同。
3. 可以直接打字。需要语音时点麦克风，首次使用按提示授权。
4. 如果看不到 Skydive 按钮，先退出并重新打开应用。

功能正在逐步开放。Pro 100、Pro 200 和 Pro 500 可用默认速度，Fastest 仅面向 Pro 500。Pro 首发覆盖 ChatGPT 支持地区，欧洲经济区、英国和瑞士除外。Business Premium 席位在 ChatGPT 支持地区逐步获得默认速度。

## 边做边纠偏：文字、语音、接管、停止

Skydive 的使用方式可以按四步理解：

1. **先给有边界的目标**：例如“打开日历，找到明天下午的会议，但不要保存任何修改”。
2. **观察动作**：看它是否选中了正确的窗口、字段和日期。
3. **及时纠偏**：可以继续说话；也可以重新选中 Skydive 文本框输入跟进指令。
4. 移动鼠标或在其他应用开始输入，可以暂停并接管。你停手后，Skydive 可能继续执行。点击 **Stop** 取消当前动作，点击**波形**停止监听，在一秒内按两次 **Esc** 停止 Skydive。

在做发送消息、改表格或提交表单这类不可逆动作前，先把任务拆成“读取—预览—人工确认—提交”。不要把账号登录、付款、删除和批量发送作为第一次验收任务。

## 设置项、用量和已知限制

设置入口是 **Settings → Integrations → Skydive**。文档介绍了自定义指令和鼠标速度。可以调慢鼠标速度，留出观察和接管的时间。官方界面示意图还展示了 **Keep focus in Skydive** 选项。

后台监听也会计入用量，即使当时没有说话。需要停止监听时选波形按钮。功能需要 macOS 桌面端和逐步开放的账号资格；本文没有把“官方文档写有”扩大成所有套餐、地区都能立即使用。

## 如何设计一个安全的验收任务

先选一个容易撤销、不会发出外部消息的任务，例如在测试表格里调整列宽、在空白文档中输入三行内容，或打开日历查看下周空档。记录三项证据：

- 开始前的窗口和数据状态；
- Skydive 实际点击、输入或滚动到的目标；
- 你接管或停止后，最终状态是否符合预期。

没有资格或没有真实环境时，只能记录“待验证”，不能补一张假截图，也不能把官方插图当成自己的操作证据。

## 参考资料

- [Skydive](https://learn.chatgpt.com/docs/features/skydive)
- [ChatGPT 发布说明](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)
- [Computer Use](https://learn.chatgpt.com/docs/computer-use)
- [ChatGPT 桌面应用](https://learn.chatgpt.com/docs/app)

## 相关阅读

- [Codex 使用 Computer Use 操作桌面应用](./03-Codex使用Computer-Use操作桌面应用.md)
- [Codex 语音怎么用](../12-官方工具与集成/23-Codex语音-ChatGPT-Voice指挥任务与语音听写.md)
- [Codex 远程连接另一台 Mac](../12-官方工具与集成/01-Codex远程控制另一台Mac.md)

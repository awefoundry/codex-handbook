---
id: codex-computer-use-desktop-apps
title: "Codex Computer Use 在当前对话不可用怎么办？核对 Any App、系统授权和前台窗口"
seo_title: "Codex Computer Use 教程：让 Codex 操作桌面应用"
seo_description: "Codex 的 Computer Use 能看屏幕、点击窗口、输入文字，在多个桌面应用之间完成一段流程，支持 macOS 和 Windows（Windows 上运行时会占用前台鼠标键盘）。介绍安装授权、适合的任务和结果验收。"
description: "入口不见了，或某个对话突然不能用 Computer Use，先分清授权、平台会话和管理员策略。本文按 2026-12-30 的官方文档和一条用户报告，核对 Any App 与单应用授权、macOS 辅助功能、Windows 活动桌面、Mac 锁屏，并给出不碰真实业务的最小复测。视觉难任务建议 GPT-6.3 Astra，模型建议不改变任何权限。"
lede: "先确认是当前对话临时不可用，还是 Settings 里没有入口、没有给某个应用授权、系统权限没到位。Windows 前台和 macOS 锁屏是另外两套边界；不要为了一个报错反复改系统设置。"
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
date_modified: 2026-12-30
verified_on: 2026-12-30
official_ref: https://learn.chatgpt.com/docs/computer-use
keywords: [Codex Computer Use, Any App, Computer Use 不可用, GPT-6.3 Astra, 屏幕录制, 辅助功能, locked use]
related: [codex-browser-login-state, codex-gpt-6-3-astra, codex-remote-control-mac, codex-sandbox-host-trust]
howto: true
faq:
  - q: "靠截图判断的难任务，现在建议选哪个模型？"
    a: "2026-12-30 的 Computer Use 文档建议选 GPT-6.3 Astra，例如让它复现应用里的 bug 并指出第一个与预期不一致的画面。换模型不改变系统权限、应用授权或管理员策略。"
  - q: "设置里找不到 Any App，是没有安装 Computer Use 吗？"
    a: "不一定。文档说，没有 Any App 时仍可能看到单独的浏览器或单应用开关；那些开关只控制对应对象，不授予其他桌面应用的访问权。受管工作区要问管理员是否允许 Computer Use。"
  - q: "同一个账号里只有某个对话不能用，能直接判定是系统权限坏了么？"
    a: "不能。2026-12-30 北京时间的一条用户报告说 Computer Use 会间歇性在对话里不可用，但没有一致的复现步骤，也没有官方原因确认。先保留并发起时间、平台、版本和错误原文，再用空白应用在另一个对话做最小复测，不要先改系统权限。"
  - q: "Windows 上能让它在后台操作，我同时用同一台电脑吗？"
    a: "不能。官方文档说 Windows 的 Computer Use 跑在活动桌面，会移动指针、输入并占用前台。你需要离开时可以保持设备解锁联网，用手机的 remote control 查看，或把 ChatGPT 桌面端放进 Windows 虚拟机。"
  - q: "它可以操作终端、批准系统隐私弹窗或以管理员身份登录吗？"
    a: "不能。官方列为限制的三类行为包括自动操作终端应用和 ChatGPT 本身、以管理员身份认证、批准电脑上的安全与隐私权限提示。需要这些动作时由人处理。"
---

# Codex Computer Use 在当前对话不可用怎么办？核对 Any App、系统授权和前台窗口

> 本文在线版：[codexguide.io/guides/codex-computer-use-desktop-apps](https://codexguide.io/guides/codex-computer-use-desktop-apps)

> 核对依据：2026-12-30 打开的 OpenAI [Computer Use](https://learn.chatgpt.com/docs/computer-use) 文档，以及同日查看的一份用户报告 [openai/codex #71639](https://github.com/openai/codex/issues/71639)。报告说 Computer Use 会间歇性在某些对话中不可用，没有一致的复现步骤，并请求显示原因、允许在保留上下文的情况下重试初始化；这是单个用户反馈，截至核对时没有官方原因结论，本文没有复现。
>
> 文中三张图是知识库里已有的 2026-10 截图，记录当时的插件页和 macOS 系统权限。它们不是今天新增的界面证据。另有一张 2026-10 任务记录旧图已从正文撤掉嵌入和链接，底层文件仍留在仓库，没有删除；因此不把它们统称为已脱敏。本次没有在 macOS 或 Windows 上重做授权，也没有跑一次真实 Computer Use 任务。

官方文档写明，在受支持地区，ChatGPT 桌面端的 Computer Use 可在 macOS 和 Windows 上使用。它让 ChatGPT 看见并操作这两个系统上的图形界面。它适合命令行或结构化集成不够用、必须看界面才能确认的任务，比如测试桌面应用、在应用里改设置、复现只在图形界面出现的 bug。它也能看到目标应用里的屏幕、网页、文件和剪贴板内容，所以任务要小、权限要看清楚、结果要单独验收。

命令行、文件和已经接好的插件或 MCP 够用时，先用那些。本地正在开发的网页，文档要求先用内置浏览器；需要操作浏览器里的已登录页面和桌面应用，是不同能力边界，见 [Codex 浏览器操作与登录态](./02-Codex浏览器操作与登录态功能.md)。

## 入口不见和单次不可用

先描述现象，再决定查哪一层：

| 现象 | 更该先核对的方向 |
| --- | --- |
| Settings 里找不到 Computer use，也没有 Any App | 客户端是否支持这个入口、是否有单应用控制、是否在受管工作区 |
| 有 Any App，但打开后一直不能控制某个应用 | 应用授权、系统权限、目标窗口和前台会话 |
| 同一个账号，只有一个对话显示不可用 | 保存错误并做最小新对话对照；不要先重装 |
| 某个平台压根没有这个能力 | 区分 macOS、Windows 和 Linux 的支持范围 |

官方的设置主路径现在写在 **Settings > Computer use** 里。文档的步骤是：在 ChatGPT 桌面端打开聊天，把思考强度选到 **高于 Instant，不包含 Instant**（或从 Codex 开始），再到 **Settings > Computer use**，在 **Control** 下找 **Any App**。显示 **Install** 就按提示安装，开关关着就打开。如果应用里出现的是 **Computer Use 插件页**，按该页的提示继续。

找不到 **Any App** 时，文档说你可能仍有单独的浏览器或单个应用控制。它们不会把权限扩大到其他桌面应用。托管工作区先问管理员这个工作区是否允许 Computer Use，不要用个人账号的截图推断公司环境。

对于「只有某个对话不可用」的报告，日志没有足够证据前不要总结成已知 bug。可以低频做一次这样的核对：保留下原对话的界面文字、发生时间（含时区）、系统版本、客户端版本和当时选中的模型；另开一个对话，只要求它打开一个空白测试应用并停手。新对话若能用，只能说明那一刻有条件变化，不能证明系统权限被修复；若也不能用，再按入口、授权、系统权限和平台边界逐层查。若界面提供重试，它只是再次请求初始化，成功与否要看之后有没有实际控制成功。没有给出重试按钮的版本，不要假定它应该有。

## Any App 与单应用授权

**Any App** 表示允许 Computer Use 控制你批准的桌面应用，不是一次性打开所有应用。任务中第一次用某个应用时，ChatGPT 仍会先问；可以选择 **Always allow**，该应用随后会出现在 **Settings > Computer use** 的 **Always-allowed apps** 里。以后不想免问，就在这个列表里移除。

把三个层面分开：

| 层面 | 控制什么 | 在哪里看 |
| --- | --- | --- |
| 应用授权 | 允许它使用哪些应用、哪些以后免问 | 任务中的确认框；Settings > Computer use 的 Always-allowed apps |
| 系统权限 | macOS 上能否看屏幕、控制输入 | 系统设置 > 隐私与安全性 |
| 文件、命令和沙箱 | 任务能否读写文件、运行 shell | 当前任务的沙箱和审批设置 |

允许使用某个应用，不会自动允许它读任意文件或运行 shell；松开文件权限也不会让系统允许屏幕录制。管理员还可以限制可访问的应用，以及是否允许记住批准。工作区里的 Computer Use 能否用，不受你个人的应用列表单独决定。

下面这张图是 2026-10 的插件页，能看到 Computer Use 卡片和「在对话中试用」。今天文档的主路径已改为 **Settings > Computer use** 的 **Any App**；只有你的应用仍显示插件页时，才按那一页提示设置。

![2026-10 拍摄的插件页：Computer Use 卡片和「在对话中试用」。今天文档的主路径是 Settings > Computer use 的 Any App](../图片素材/12-官方工具与集成/03-Codex使用Computer-Use操作桌面应用/01-正文配图.jpg)

## 系统权限及管理员限制

macOS 上，Computer Use 需要两项系统权限：

- **屏幕录制（Screen Recording）**：让它看见目标应用。
- **辅助功能（Accessibility）**：让它点击、输入和导航。

如果看不到或控制不了应用，官方建议到 **系统设置 > 隐私与安全性** 检查 **Screen Recording** 和 **Accessibility** 里的 **Codex Computer Use**。下面的两张图拍于 2026-10：一张是辅助功能开关，一张是允许截屏的提示。它们能说明权限的大致位置，不能证明今天的对话框逐字相同。

![2026-10 的 macOS 辅助功能：Codex Computer Use 开关打开，其余应用名大多已涂掉](../图片素材/12-官方工具与集成/03-Codex使用Computer-Use操作桌面应用/02-正文配图.png)

![2026-10 的截屏授权提示：把 Codex Computer Use 拖进列表以允许截屏](../图片素材/12-官方工具与集成/03-Codex使用Computer-Use操作桌面应用/03-正文配图.png)

管理员有独立于本机用户批准的边界。在受管工作区，管理员可以限制允许使用 Computer Use 的应用、能否保存批准，也可以直接禁用功能。官方 Windows 文档说明，本机免问列表可写在 `$CODEX_HOME/config.toml` 的 `[computer_use.windows]` 里，例如 `always_allowed_app_ids = ["mspaint.exe"]`；管理员强制的 `requirements.toml` 则是另一层，管理员可在里面用 `[features].computer_use = false` 禁用 Computer Use。这里的应用标识要用 Windows Computer Use 实际报告的标识，桌面应用一般是可执行文件名，打包应用是 app user model ID。

还有三条不能交给它自动做的事：它不能自动操作终端应用或 ChatGPT 本身，不能以管理员身份认证，也不能批准电脑上的安全和隐私权限提示。遇到这些提示，由人来看、由人决定。不要为了让流程继续而让模型代表你批准。

## Windows 活动会话与 Mac 锁屏

两个平台的桌面会话不同：

| | Windows | macOS |
| --- | --- | --- |
| 运行位置 | 只能在实际活动的桌面会话里运行，会移动指针、输入并占用前台 | 可在你做别的事时运行范围明确的后台任务 |
| 系统前提 | 目标应用在活动桌面会话里可见 | 屏幕录制和辅助功能 |
| 你离开时 | 保持设备解锁并联网；可用手机 remote control 查看进度，或把桌面端放进 Windows 虚拟机 | 可选启用 locked use，从已连接设备发起任务 |
| 同一台电脑上的交互 | 不能在你继续用同一 Windows 会话时后台操作；要用就先停任务或换设备 | 可与用户操作冲突的应用或窗口保持分开 |

Windows 上要特别注意：一旦它在移动鼠标和键盘，它就是占着当前前台，不是躲在后台替你跑。不要一边把任务交给它，一边继续在同一个桌面输入。手机上怎么看进度见本栏目 [Codex 移动端远程协作](./07-Codex移动端远程协作.md)；Mac 的远程控制连接见 [Codex 远程控制另一台 Mac](./01-Codex远程控制另一台Mac.md)。

**locked use 只在 macOS 上**。它不是通用的远程解锁：启用时 ChatGPT 会安装一个参与 macOS 解锁流程的 Apple 授权插件，只有已连接的设备触发这次 Computer Use 轮次时才临时解锁，同时遮住所有显示器；检测到本地键盘或指针输入会重新锁屏，并暂停自动解锁，直到你手动解锁。文档的措辞是 unlock manually，不是手动接管一次 Computer Use 任务。本文没有在真实 Mac 上打开这个开关。

## 模型建议与最小复测

进行时，ChatGPT 能查看目标应用的屏幕、截图并操作窗口、菜单、键盘输入和剪贴板。文档建议：一次给一个明确的应用或流程，把密钥、支付和无关敏感窗口隔开；需要敏感动作时你在旁边逐步决定。涉及账号、安全、隐私、网络、支付、凭据、用户协议、登录确认或管理员授权的步骤，留给你本人阅读并决定，不要交给它自动完成。官方明确列出的能力限制是：它不能自动操作终端应用或 ChatGPT 本身、不能以管理员身份认证，也不能批准电脑上的安全与隐私权限提示。

依赖截图或视觉判断的难任务，2026-12-30 文档建议在模型选择器里选 **GPT-6.3 Astra**。例子里让它复现一个 bug，并指出第一个和预期不一致的画面。这是模型建议，不是应用授权，也不改变系统权限。套餐、切换和额度见 [Codex 用 GPT-6.3 Astra 和 Sol](../10-配置模型与权限安全/36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)。

如果你只是要核对 Computer Use 是否恢复，不建议直接跑真实业务。下面是一个**建议的最小复测，不是本文已经完成的实测**：

1. 先关掉无关窗口，只开一个内容无关的空白文本应用和一个测试文件；不要用登录、支付或真实客户数据。
2. 在提示里写 `@应用名` 或直接说用 Computer Use，要求只做一件事，例如「打开这个空白测试文件，输入 TEST-123，停手并告诉我做到哪一步；不要访问其他应用，不要批准系统权限」。你本人在旁边，遇到系统弹窗和首次应用授权时手动确认。
3. 看实际是否打开了目标窗口、输入了什么、有没有停下来。若中途报不可用，保留当时的文字，而不是把「已重试」当成成功。
4. 结束后核对文件内容和实际界面。若它改了项目文件，再回仓库看 diff 或保存结果，不只看对话里的「成功」。

复测后按结果分支处理：目标应用没在活动桌面，先切到正确会话；系统提示没给权限，到系统设置核对；只有部分应用没被允许，查 Always-allowed 和管理员策略；入口仍不出现，先确认客户端、平台和工作区是否支持。若还是同一个错误且无法确认原因，保存截图或报错文字，走官方渠道私下反馈，不在公开报告里放私有路径和屏幕内容。

## 参考资料

- [Computer Use](https://learn.chatgpt.com/docs/computer-use)（2026-12-30 核对）
- [openai/codex #71639](https://github.com/openai/codex/issues/71639)（2026-12-30 北京时间的单个用户报告，未复现）
- [Codex 用 GPT-6.3 Astra 和 Sol](../10-配置模型与权限安全/36-Codex用GPT-6.3-Astra-切换方法-CLI-0.177.3默认模型-3倍用量与音频视频理解.md)
- [Codex 浏览器操作与登录态](./02-Codex浏览器操作与登录态功能.md)
- [Codex 远程控制另一台 Mac](./01-Codex远程控制另一台Mac.md)

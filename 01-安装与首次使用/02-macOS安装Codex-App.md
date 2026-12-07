---
id: macos-install-codex-app
title: "macOS 安装 Codex App：从官网下载整合了 Codex 的 ChatGPT 桌面端，确认 macOS 14 和芯片要求后再登录进入 Codex"
seo_title: macOS 安装 Codex App：官方下载、拖入应用程序与首次登录
description: "在 Mac 上从 chatgpt.com/download 安装整合了 Codex 的 ChatGPT 桌面端。先确认 macOS 14 和 Apple Silicon 或 Intel，再用 ChatGPT 账号登录，进入 Codex 并打开本地文件夹。旧桌面端会改名为 ChatGPT Classic。"
lede: "第一次安装，从 chatgpt.com/download 下载新的 ChatGPT 桌面端。Codex 在这个应用里面，不必再找一份独立的 Codex 安装包。"
url: /guides/macos-install-codex-app
status: published
section: guides
category: B-install-login
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [App]
difficulty: 基础
order: 2
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-07
verified_on: 2026-12-07
official_ref: https://help.openai.com/en/articles/9275200-downloading-the-chatgpt-macos-app
keywords: [macOS 安装 Codex, ChatGPT 桌面端 macOS, ChatGPT Classic, Codex App 安装, 打开本地文件夹]
related: [deng-lu-codex, da-kai-di-yi-ge-ben-di-xiang-mu, codex-install-path-overview, desktop-crashpad-disk-space, codex-computer-use-desktop-apps]
howto: true
faq:
  - q: 现在还有单独的 Codex App 安装包要下载吗？
    a: 帮助中心写，自 7 月 9 日起新的 ChatGPT 桌面端把 Chat、Work 和 Codex 放在一起。已经装了 Codex 应用的，按应用内更新，更新后会变成这个新桌面端。第一次安装从 chatgpt.com/download 下载。
  - q: 下载页有没有要求先买某个套餐？
    a: 2026-12-07 打开的 macOS 下载说明没有把付费套餐写成下载条件。登录之后能用哪些能力，以 Pricing 的功能表和账号里实际出现的入口为准。功能表把桌面端本地对话列在 Plus、Pro、Business、Enterprise／Education 和 API Key，表上没有 Free 和 Go 这两列。
  - q: 登录用 ChatGPT 还是 API Key？
    a: 第一次做本地练习，用 ChatGPT。未登录页选择 Continue to sign in，在浏览器里完成授权。要按量计费时，选择 Sign in another way，输入 API Key 再点 Continue。API Key 可以做本地 Codex，依赖 ChatGPT 工作区或云服务的能力会受限或不可用。
  - q: 同时看到 ChatGPT 和 ChatGPT Classic 是不是装错了？
    a: 帮助中心写，新应用可能和旧桌面端并存。新的叫 ChatGPT，含 Chat、Work 和 Codex。旧的改称 ChatGPT Classic，仍会收到模型更新、缺陷修复、安全补丁，以及它已有的 Enterprise 能力。新的 agent 能力可能只在新应用里。
---

# macOS 安装 Codex App：从官网下载整合了 Codex 的 ChatGPT 桌面端，确认 macOS 14 和芯片要求后再登录进入 Codex

> 本文在线版：[codexguide.io/guides/macos-install-codex-app](https://codexguide.io/guides/macos-install-codex-app)

> 核对依据：2026-12-07 打开的帮助中心 [Downloading the ChatGPT macOS app](https://help.openai.com/en/articles/9275200-downloading-the-chatgpt-macos-app) 和 [Moving to the new ChatGPT desktop app](https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app)。两页都显示 Updated: 5 days ago，页面没有给出日历日期，本文不把「5 days ago」换算成某一天。[ChatGPT desktop app](https://learn.chatgpt.com/docs/app)、[Quickstart](https://learn.chatgpt.com/docs/quickstart)、[Authentication](https://learn.chatgpt.com/docs/auth)、[Projects and chats](https://learn.chatgpt.com/docs/projects)、[Commands](https://learn.chatgpt.com/docs/reference/commands) 和 [Pricing](https://learn.chatgpt.com/docs/pricing) 同一天打开。写作环境没有 Mac，没有下载安装包，没有新增截图。菜单名称只使用这些页面上出现的英文。

你要在 Mac 上用 Codex 改本地代码。当前入口是 **ChatGPT 桌面端里的 Codex**。这篇只走一条线：确认系统要求，从官方页面下载，安装并登录，切到 Codex，打开本地文件夹。四种入口怎么选，见 [Codex App、CLI、IDE 和 Cloud 怎么选](../00-从这里开始/05-App-CLI-IDE和Cloud怎么选.md)。登录细节见 [登录 Codex](./07-登录Codex.md)。

## 先说结论

第一次安装，打开 [chatgpt.com/download](https://chatgpt.com/download/)，下载新的 ChatGPT 桌面端。帮助中心写，自 7 月 9 日起这个应用把 Chat、Work 和 Codex 放在一起，并用于 agent 能力和 Codex。不必再找一份名叫 Codex 的独立安装包。

已经装着旧 Codex 应用的，按应用内更新。更新后它会变成带 Chat、Work 和 Codex 的新桌面端。

## 安装前核对系统要求

帮助中心的系统要求是：

| 项 | 要求 |
| --- | --- |
| 系统 | **macOS 14** |
| 芯片 | **Apple Silicon（M1 或更好）**，或 **Intel** |
| 安装包 | 安装器按本机是 Apple silicon 还是 Intel 选择对应版本 |
| 下载 | [https://chatgpt.com/download/](https://chatgpt.com/download/) |

该页没有写「不为更旧系统提供兼容版」，本文也不补这句。下载前在「关于本机」里看系统和芯片。只从 `chatgpt.com` 下载，不用网盘或来路不明的安装包。

下载说明没有把某个付费套餐写成下载条件。登录之后能做什么，看 [Pricing](https://learn.chatgpt.com/docs/pricing)。2026-12-07 的功能表列是 Plus、Pro、Business、Enterprise／Education 和 API Key，没有 Free 和 Go。表中 “ChatGPT desktop app for local chats” 在这五列都是 available。Free 和 Go 的价格卡片写的是在桌面端使用 GPT-6 Luna、Standard 速度，并注明 subject to rollout；Plus 的卡片则写了 Codex 出现在网页、CLI、IDE 扩展和 iOS。能打开应用，和菜单里有没有某项 Codex 能力，是两件事。

磁盘被桌面端异常占满时，先看 [Codex 桌面端占满磁盘](../15-故障排查与常见问题/02-Codex桌面端占满磁盘-Crashpad崩溃转储排查与清理.md)。这不是下载页上的系统要求。

## 已经装着旧应用时怎么过渡

[Moving to the new ChatGPT desktop app](https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app) 按你现在用的应用分开写。

**已经在用 Codex 应用。** 照常更新。更新后它成为带 Chat、Work 和 Codex 的新 ChatGPT 桌面端。已有的 Codex 对话和项目应保留。对已有 Codex 用户，更新后的应用会打开在 Codex。可以在设置里继续把 Codex 当作打开时的默认视图，并选用 Codex 应用图标。

**已经在用旧的 ChatGPT 桌面端。** 按应用内提示下载新的 ChatGPT 桌面端，再用同一个 ChatGPT 账号登录。新应用可能和当前应用装在一起。两边都在时：

- **ChatGPT**：新应用。Chat 和 Work 在 ChatGPT 下面，另外还有 Codex。
- **ChatGPT Classic**：先前的 ChatGPT 桌面端。可以继续用，发布时不要求迁移。它继续收到模型更新、缺陷修复、安全补丁，以及它已有的 Enterprise 能力。新的 agent 能力可能只在新应用里。

**第一次安装。** 下载对应系统的 ChatGPT 桌面端，打开并登录。该页还写了预装在某些 Lenovo Windows 电脑上的情况，与 Mac 无关。

同一页对桌面导航的说明是：在桌面端从菜单选择 ChatGPT 或 Codex。在 ChatGPT 里，用开关选择 Chat 或 Work。Chat 和 Work 的对话一起出现在 Recents。Codex 仍是单独的视图，历史和 ChatGPT 分开。这次导航更新不改变工作区已有的访问权限、安全设置、治理或计费模型。Codex 不能在网页或手机上被选为一种模式；支持的桌面 Codex 对话可以从 ChatGPT 手机应用的 Remote 标签打开。本文没有手机，没有打开过这个标签。

## 下载、安装、登录，再进入 Codex

官方上手是四步：安装桌面端、登录、选择工作位置、发出第一条消息。下面按 macOS 写成可核对的顺序。

### 1. 只从官方入口下载

1. 浏览器打开 [https://chatgpt.com/download/](https://chatgpt.com/download/)。
2. 先看地址栏是 `chatgpt.com`，再下载 macOS 版本。
3. 帮助中心写，安装器会按 Apple silicon 或 Intel 选择对应版本。

说明页：[Downloading the ChatGPT macOS app](https://help.openai.com/en/articles/9275200-downloading-the-chatgpt-macos-app)。桌面端总览：[ChatGPT desktop app](https://learn.chatgpt.com/docs/app)。

帮助中心和桌面端文档都要求安装 ChatGPT 桌面端，没有逐步写出 Finder 里的点击。本文没有 Mac，没有看到当前安装包是磁盘映像、压缩包还是别的格式，也不把「拖进应用程序」写成官方页面上的按钮文案。若安装包打开后是 macOS 常见的磁盘映像，并且画面上有应用图标和「应用程序」，按画面提示把 **ChatGPT** 放进「应用程序」，再从「应用程序」或 Launchpad 启动。系统若询问是否打开从互联网下载的应用，先确认文件来自上面的下载页，再决定打开。不要为了装上而关闭系统完整性保护，也不要对来路不明的文件去掉隔离属性。

### 2. 用 ChatGPT 登录

[Authentication](https://learn.chatgpt.com/docs/auth) 对桌面端的 ChatGPT 登录写的是：

1. 在未登录页面选择 **Continue to sign in**。
2. 系统浏览器打开登录流程。
3. 在浏览器完成登录后，凭据回到应用。

要用 API Key：在未登录页面选择 **Sign in another way**，输入密钥，再选择 **Continue**。密钥从 OpenAI 平台控制台获取。API Key 按平台价格计费，可以做本地 Codex；依赖 ChatGPT 工作区或云服务的能力会受限或不可用。第一次完成本地练习，用 ChatGPT 登录即可。

登录成功只说明凭据有效。工作区角色、席位和模型开关仍可能挡住部分功能。浏览器里已经成功、应用仍停在登录页时，回到原来的应用窗口；仍不对就完全退出再开。不要把地址栏里的回调参数贴到聊天里。更细的分支见 [登录 Codex](./07-登录Codex.md) 和 [安装登录常见问题](./13-安装登录常见问题.md)。

Authentication 还写，桌面端、CLI 和 IDE 扩展登录后都会缓存凭据。CLI 和扩展共用这一份缓存，从其中一端退出后，下次再开 CLI 或扩展需要重新登录。该页没有写「从桌面端退出会清除 CLI 的登录」。

### 3. 进入 Codex，并打开本地文件夹

[Quickstart](https://learn.chatgpt.com/docs/quickstart) 和桌面端文档的第一条消息是：

1. 做软件开发、需要代码库和开发工具时，从 ChatGPT 下拉菜单选择 **Codex**。
2. 在 Codex 里从 **New chat** 开始。要快速提问时，指向 New chat，再选择它右侧的 **Quick chat** 图标。
3. 做文档、演示、表格、Sites 这类交付物时，选择 ChatGPT，再在新对话页顶部、输入框上方切到 **Work**。普通问答选择 Chat。

[Commands](https://learn.chatgpt.com/docs/reference/commands) 里，按界面上显示的顺序在 Chat、Work、Codex 之间切换是 **⌃+1**、**⌃+2**、**⌃+3**。Codex 和 Work 下打开文件夹是 **⌘+O**。同一张表把 Quick chat 快捷键 **⌘+⌥+N** 标成 ChatGPT only。本文不把这个快捷键写成 Codex 里 Quick chat 图标的按键。

选择工作位置时，可以开始一次对话、创建一个项目，或打开一个文件夹。ChatGPT 可以使用你选定位置里的文件和上下文。Quickstart 写，选定的文件夹可以被读取和修改。

[Projects and chats](https://learn.chatgpt.com/docs/projects) 对本地项目的文件夹写的是：

1. 打开项目菜单，选择 **Edit project**。
2. 选择 **Add folder** 可以挂上多个文件夹。每个挂上的文件夹都可以被读取和修改。
3. 要改默认工作目录，指向一个文件夹，选择 **Make primary**。

新对话从主文件夹开始。Codex 也把这个文件夹当作 Git 操作，以及自动发现 `AGENTS.md`、skills 和 `config.toml` 的默认位置。次要文件夹仍可搜索、读取和编辑，但不会从那里自动发现这些项目文件。无关的仓库分成不同项目。远程项目目前只支持一个文件夹。

装完之后的最小检查，用一条明确不改文件的消息即可，例如：「只列出当前工作区顶层目录名，不要修改任何文件。」能得到回复，并且回复用的是你打开的那个文件夹，这条安装、登录、工作位置的链路就通了。沙箱和审批仍决定命令能读、能写、能联网的范围。安装完成不等于已经打开最大权限。

**Computer Use** 是另一步。2026-12-07 的文档把安装主路径写成：在 Work 或 Codex 里打开 **Settings > Computer use**，在 **Control** 下找到 **Any App**。普通的打开文件夹和改代码不依赖屏幕录制或辅助功能。没有要操作其他图形应用时，不必预先打开这两项系统权限。步骤和限制见 [Codex 使用 Computer Use 操作桌面应用](../12-官方工具与集成/03-Codex使用Computer-Use操作桌面应用.md)。

## 常见问题

| 现象 | 先做什么 |
| --- | --- |
| 找不到名为 Codex 的独立安装包 | 改下 ChatGPT 桌面端，登录后从菜单进入 Codex |
| 安装包和本机芯片对不上 | 回到 chatgpt.com/download，让安装器选择版本，并确认系统是 macOS 14 |
| 浏览器登录成功，桌面端仍像未登录 | 回到原来的应用窗口；完全退出再开。仍失败看登录文 |
| 能聊天，读不到本地目录 | 是否已经打开文件夹，或在本地项目里 Add folder。接着看审批和沙箱 |
| 同时看到 ChatGPT 和 ChatGPT Classic | 帮助中心写这是新旧并存。要用 Codex 和较新的 agent 能力时，打开新的 ChatGPT |
| 磁盘被桌面端撑满 | 先看 Crashpad 一文，不要先删整个数据目录 |

## 完成检查

- [ ] 安装包来自 `chatgpt.com/download`，系统和芯片符合 macOS 14，以及 Apple Silicon（M1 或更好）或 Intel。
- [ ] 已用 ChatGPT 登录，或你明确改用了 API Key。应用离开了登录页。
- [ ] 已从菜单进入 **Codex**，并能开始 **New chat**。
- [ ] 已打开文件夹，或给本地项目 **Add folder**。一条不改文件的消息有回复。
- [ ] 知道下一步是 [打开第一个本地项目](./08-打开第一个本地项目.md)，或在登录失败时看 [安装登录常见问题](./13-安装登录常见问题.md)。

## 参考资料

- [Downloading the ChatGPT macOS app](https://help.openai.com/en/articles/9275200-downloading-the-chatgpt-macos-app)
- [Moving to the new ChatGPT desktop app](https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app)
- [ChatGPT desktop app](https://learn.chatgpt.com/docs/app)
- [Quickstart](https://learn.chatgpt.com/docs/quickstart)
- [Authentication](https://learn.chatgpt.com/docs/auth)
- [Projects and chats](https://learn.chatgpt.com/docs/projects)
- [Commands](https://learn.chatgpt.com/docs/reference/commands)
- [Pricing](https://learn.chatgpt.com/docs/pricing)
- 下载页：[chatgpt.com/download](https://chatgpt.com/download/)

官方资料核对日期：2026-12-07（Asia/Shanghai）。本文没有在 Mac 上执行下载和登录。

---
id: codex-cloud-preview-ssh
title: "Codex Cloud 里预览应用和 SSH 连进云端 VM：HTTP Previews 私有链接、Desktop 查看浏览器，以及 Set up SSH 怎么配"
seo_title: "Codex Cloud 预览与 SSH：HTTP Previews 和 Desktop"
description: "Codex Cloud 里看正在跑的应用，可以走 Desktop 查看器、只属于你的 HTTP Previews 私有链接，或用 Set up SSH 连进这次任务的 VM。本文按官方文档写清端口、收回链接和关掉 SSH 之后的连接，并说明控件随版本、工作区和环境而不同。"
lede: "先让 Codex 在云端把服务跑起来并报出端口。你看见的 Desktop、HTTP Previews 和 SSH，取决于当前应用版本、工作区和这份环境。"
url: /guides/codex-cloud-preview-ssh
status: published
section: guides
category: L-tools-integrations
topic: 官方工具与集成
content_type: 教程
source_tag: 官方功能
entry_tags: [App, Cloud]
difficulty: 进阶
order: 41
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-01
date_modified: 2026-12-01
verified_on: 2026-12-01
official_ref: https://learn.chatgpt.com/docs/environments/cloud-environments
keywords: [Codex Cloud SSH, Codex Cloud 预览, HTTP Previews, Codex Cloud 浏览器, Codex Cloud Desktop]
related: [cloud-environments, codex-browser-login-state, codex-remote-control-mac]
howto: true
faq:
  - q: "Desktop、HTTP Previews 和 SSH 是不是每个云端任务都有？"
    a: "官方写你看到的控件取决于应用版本、工作区和环境。Browser Use、Computer Use 并非每个云端任务都有，Desktop 查看器也会随应用版本和工作区变化。看不到某个入口时，按当前界面里实际出现的控件操作。"
  - q: "HTTP Previews 的链接可以发给同事吗？"
    a: "官方写只有你本人能打开这条私有 HTTPS 链接。要阻止新的请求，把该端口从 HTTP Previews 里删掉。"
  - q: "关掉 SSH 之后，已经连上的终端会立刻断开吗？"
    a: "官方写关闭 SSH access 可能不会断开已经存在的连接。本文没有登录 Codex Cloud，没有实际开关过 SSH。"
  - q: "这和远程控制另一台 Mac 是同一条通道吗？"
    a: "两条通道的对象不同。远程控制连的是一台已经在运行 Codex 的电脑。这里的 SSH 是桌面端为当前云端任务的 VM 在本地 SSH 配置里加一条 profile。"
---

# Codex Cloud 里预览应用和 SSH 连进云端 VM：HTTP Previews 私有链接、Desktop 查看浏览器，以及 Set up SSH 怎么配

> 本文在线版：[codexguide.io/guides/codex-cloud-preview-ssh](https://codexguide.io/guides/codex-cloud-preview-ssh)

> 核对依据：2026-12-01 打开的 [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)（Preview an app or connect over SSH、Current limitations、Connect to services、Agent Security）、[Browser](https://learn.chatgpt.com/docs/browser) 的 Inspect a web app in Codex Cloud，以及 [Codex Cloud](https://learn.chatgpt.com/docs/cloud)。同一天读到的 [OpenAI Developers 帖](https://x.com/OpenAIDevs/status/2127535412822659537)（页面给出的 Published Time 为 `2026-11-30T22:49:04.000Z`，北京时间 12 月 1 日 06:49）只作宣布背景。没有 Codex Cloud 账号，没有打开桌面端，没有新增图片。

环境怎么创建、发布、联网和放密钥，见 [Codex Cloud 云端环境配置](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。本机内置浏览器、浏览器扩展和 Computer Use 怎么选，见 [Codex 浏览器操作与登录态](./02-Codex浏览器操作与登录态功能.md)。连上一台已经装着 Codex 的电脑，见 [Codex 远程连接](./01-Codex远程控制另一台Mac.md)。

## 先说结论

云端任务里看一个正在跑的应用，官方现在写了三条路。你实际看得到哪一条，取决于应用版本、工作区和当前环境。

| 办法 | 你在看什么 | 官方写的入口 |
| --- | --- | --- |
| 云端浏览器或云端电脑 | Codex 在任务自己的电脑上打开页面或操作应用，你可以旁观 | 任务侧栏里如果出现 **Desktop**，打开它 |
| HTTP Previews | 在你自己的浏览器里打开这条任务上的某个端口 | 环境里的 **HTTP Previews**；得到的是一条私有 HTTPS 链接 |
| SSH | 从本机终端或编辑器进这台云端 VM | 桌面端里 **SSH** 旁边的 **Set up SSH** |

三条路都建立在同一件事上：Codex 先在云端把服务跑起来，并告诉你端口。Browser 页的例子是让应用听在 3000，再打开 `http://localhost:3000`。这里的 `localhost` 指的是**这次任务的云端电脑**，不是你笔记本上的 localhost。

2026-12-01 读到的 OpenAI Developers 帖子宣布：Codex 可以在 Codex Cloud 里用浏览器和桌面来做功能或复现 bug，并通过私有预览链接或 SSH 自己试用。帖子还写可以从 Default environment 起步而不选仓库，或用 GitHub / GitLab 仓库创建环境。操作步骤以下面的官方页为准。帖子里没有、官方页也没有写出的资格或客户端限制，本文不补。

## 开始之前

先有一个能跑起来的云端任务。网页或桌面端选择 **Work in** > **Cloud**。选择器里如果出现 **Default environment**，可以不选仓库就开工。要复用仓库、依赖和联网，改用已发布的环境。创建和发布的步骤在 [云端环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md)。

官方把三件事分开写，避免把「文档里有这个名字」当成「你的界面上一定有这个按钮」：

- **控件随应用版本、工作区和环境而不同。** Cloud environments 页的原句是：The controls you see depend on your app version, workspace, and environment.
- **Browser Use 和 Computer Use 并非每个云端任务都有。** Current limitations 同时写：Desktop 查看器的入口也会随应用版本和工作区变化。
- 这两项可用时，官方写你**不必**为了使用它们去安装 Playwright。Playwright 是另一条可重复的无头测试路径，见下一节。

企业工作区还要叠上 Agent Security。那一节放在 SSH 之后，因为联网要求和「谁能看预览」是两套约束。

## 让 Codex 在云端浏览器里打开并测试应用

在带有 Browser Use 的云端任务里，直接要求 Codex 打开一个 URL、操作页面、再核对结果。Computer Use 如果对这次任务可用，可以要求它操作云端电脑上的应用。两样都跑在云端。

Browser 页给出的例子可以照这个形状说，把端口和要核对的行为换成你的应用：

```text
Start the app on port 3000, open http://localhost:3000, turn on email reminders, and reload the page to check that the setting persists.
```

`localhost` 仍然是任务的云端电脑。

侧栏如果出现 **Desktop**，打开它才能看着 Codex 操作。官方写：**Take over** 改由你使用鼠标和键盘，做完选 **Return control**。只想在自己的浏览器里打开应用本身，走下一节的私有 HTTP preview，而不是一直占着 Desktop。

要反复跑的浏览器测试，可以另外要求 Codex 用 **无头 Playwright**。官方写这类测试不打开交互式浏览器窗口，也不使用 Browser Use 或 Computer Use。选了 Playwright，就要在云端环境里装上它、它的浏览器二进制、系统依赖，以及应用自己的依赖。脚本要访问外部服务时，先看环境的联网设置，或改用本地测试数据。交给 Codex 的内容包括：启动命令、监听端口、以及要验证的测试命令或行为。

本机 ChatGPT 桌面应用里的内置浏览器，和这里的云端浏览器不是同一个配置档。本机那一套的登录态、下载位置和 `@Browser`，按 [浏览器操作与登录态](./02-Codex浏览器操作与登录态功能.md) 那篇看。

## 用 HTTP Previews 在自己浏览器里打开

Cloud environments 页把「在自己的浏览器里试用」写成 **HTTP Previews**，并且写明「if available」。界面上没有这项时，不要另找一个同名开关。

官方步骤：

1. 让 Codex 启动服务器，并说明它用的端口。
2. 端口不在列表里时，编辑这次任务的环境。在 **HTTP Previews** 下加入端口，按 Enter，选 **Apply**，再选 **Apply to this chat**。
3. 在任务的 **HTTP Previews** 里打开这个端口。

第 2 步的 **Apply to this chat** 只影响当前任务。环境编辑器里其他项要不要另存成以后的环境，见云端环境一文里的 **Edit**、**Apply to this chat** 和 **Save for future chats**。预览端口这次有没有被写进已发布环境，以你保存时实际选的按钮为准。官方这段步骤写到 **Apply to this chat** 为止。

## 私有链接谁能打开、怎么收回

打开端口之后，官方写你得到的是一条**私有 HTTPS 链接**，并且**只有你本人能访问**。

收回的办法也写在同一句里：把这个端口从 HTTP Previews 去掉，从而阻止对该链接的**新请求**。本文没有这条链接，也没有观察过「去掉端口」之后已经发出的请求会怎样，只记录官方这句话。

预览链接能打开，仍然取决于服务确实听在那个端口，以及环境的联网策略允许这次访问。允许一个公网域名，不等于预览链接可以被别人打开。谁能打开链接，以 HTTP Previews 那句「只有你」为准。

## 用 SSH 连进云端 VM

**SSH access** 处于开启时，官方步骤在桌面端完成：

1. 在 **SSH** 旁边选 **Set up SSH**。
2. 起一个 profile 名。
3. 选 **Create and copy command**。

Codex 会往你的**本地 SSH 配置**里加上这个 profile。然后在终端里运行复制出来的命令，或在编辑器里选中这个 profile。

官方没有在这一节写出 profile 文件的路径、命令的参数，或这条 profile 会保持多久。本文不补这些细节。桌面端没有 **SSH** 或 **Set up SSH** 时，按「控件随版本、工作区和环境而不同」处理，而不是换一套未写入文档的命令。

这条 SSH 进的是**当前云端任务的 VM**。[远程连接](./01-Codex远程控制另一台Mac.md) 写的是用手机或另一台电脑控制一台已经在运行 Codex 的 Mac 或 Windows。两篇的入口、对象和配置位置都不同。

## 关掉 SSH 后现有连接会怎样，以及企业策略

官方对关闭 SSH 的原句是：Turning off SSH access may leave existing connections active。也就是关掉 SSH access 之后，**已经连上的会话可能还在**。要确认某条终端是不是已经断开，看那条会话自己的状态。本文没有开关过 SSH，没有观察过一条活连接。

企业工作区里，环境自己的公网访问设置决定 VM 能到达哪些公网目的地；VPN 另外连接私网。管理员用 [Agent Security](https://learn.chatgpt.com/docs/enterprise/agent-security) 配置工作区对智能体行为、托管执行联网和支持的工具使用的要求。这些要求和环境里保存的域名设置一起生效。细节以 Agent Security 页的 Global policies 和它写明支持的 Codex Cloud 覆盖项为准。

Browser 页另外写：企业工作区里，Codex Cloud 的 Browser Use 和 Computer Use 继承适用的 Global Agent Security 要求。管理员可以在策略的 `requirements.toml` 里，于 **Admin Console** > **Agent Security** > **Codex Cloud** 调整 Codex Cloud 支持的执行要求，同时不改 Global 基线。见该页给出的 [Where Agent Security settings apply](https://learn.chatgpt.com/docs/enterprise/agent-security#where-settings-apply)。

上面两段是两页里已经写明的约束。工作区策略没有写进这两页的条款，本文不转述。

## 常见问题

**服务起来了，侧栏没有 Desktop。** Current limitations 写 Desktop 查看器并非到处都有。可以改用 HTTP Previews（如果该项出现），或要求 Codex 用无头 Playwright 跑你给出的检查。两种替代是否出现，仍看当前任务。

**端口加了，链接打不开。** 先核对 Codex 报出的端口和 HTTP Previews 里的端口是不是同一个，以及进程是不是还听在云端电脑的这个端口上。预览走的是私有 HTTPS 链接；Browser 页例子里的 `http://localhost:端口` 是给云端电脑自己用的地址。

**想让同事一起看这个预览。** 官方写只有你本人能打开。同事要看结果时，走任务里的 diff、测试输出，或他们自己有权使用的环境，而不是转发这条私有链接。

**SSH 配置写进去了，编辑器里仍连不上。** 本文只记录到「Create and copy command 会把 profile 加进本地 SSH 配置」。连不上时的报错、密钥和跳板，官方这一节没有写，本文也不编一套排障命令。

## 参考资料

- [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)：Preview an app or connect over SSH、Current limitations、Agent Security
- [Browser](https://learn.chatgpt.com/docs/browser)：Use the cloud browser or computer、Run Playwright tests
- [Codex Cloud](https://learn.chatgpt.com/docs/cloud)
- [Agent Security](https://learn.chatgpt.com/docs/enterprise/agent-security)
- 宣布背景：[OpenAI Developers，2026-11-30T22:49:04.000Z](https://x.com/OpenAIDevs/status/2127535412822659537)

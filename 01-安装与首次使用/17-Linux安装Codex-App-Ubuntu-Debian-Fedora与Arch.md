---
id: linux-install-codex-app
title: "Linux 怎么安装 Codex 桌面端？选对发行版和架构，区分安装失败、Wayland 显示问题与功能限制"
seo_title: "Linux 安装 Codex App：Ubuntu、Debian、Fedora 与 Arch"
description: "Linux 上的 Codex 来自 ChatGPT 桌面端，目前是公开预览。本文按 2026-12-30 官方文档列出 Ubuntu 24.04/26.04 LTS、Debian 13、Fedora 43/44、全更新 Arch 与 x64/ARM64 的选包方法，按包、启动、登录三级验收，并把 XWayland、实验性原生 Wayland 和 Linux 尚不支持的功能分开排查。"
lede: "Linux 上装的是 ChatGPT 桌面端里的 Codex。先确认发行版、架构和装的是桌面包还是 CLI，再用包信息、启动和登录页分级验收；Wayland 显示问题不是重装软件的理由。"
url: /guides/linux-install-codex-app
status: published
section: guides
category: B-install-login
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [App]
difficulty: 基础
order: 17
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-11-03
date_modified: 2026-12-30
verified_on: 2026-12-30
official_ref: https://learn.chatgpt.com/docs/linux/linux-app
keywords: [Codex Linux, Codex App Linux 安装, ChatGPT 桌面端 Linux, Ubuntu deb, Fedora rpm, Arch, XWayland, Wayland]
related: [codex-install-path-overview, deng-lu-codex, codex-update-uninstall, codex-doctor]
howto: true
faq:
  - q: "Linux 上还有单独的 Codex App 安装包吗？"
    a: "官方 Linux 文档把用户入口放在 ChatGPT 桌面端，安装的软件包名是 chatgpt。装好后从应用菜单打开，或在终端运行 chatgpt，登录后使用其中的 Codex。终端里的 codex 命令是另一条 CLI 安装路径。"
  - q: "Ubuntu 22.04 或其他发行版能装吗？"
    a: "2026-12-30 官方预览列的是 Ubuntu 24.04 LTS 和 26.04 LTS、Debian 13、Fedora 43 和 44，以及保持完整更新的 Arch。文档说其他发行版也许能用，但没有正式支持。本文只在 2026-11-03 的 Ubuntu 24.04.5 上实际装过，其他发行版没有执行。"
  - q: "Wayland 会话里打不开或窗口异常，要先卸载重装吗？"
    a: "先别重装。官方文档说 Wayland 会话里有 XWayland 时会用 XWayland；原生 Wayland 是实验性的，可通过 chatgpt --ozone-platform=wayland 显式选择，浮动窗口、位置、焦点和快捷键仍可能不完整。先记录会话类型、启动方式和包版本，再按启动阶段分流。"
  - q: "Linux 桌面端能用 Computer Use 吗？"
    a: "截至 2026-12-30，官方兼容性说明仍写 Computer Use 可在 macOS 和 Windows 上使用、Linux 预览还没有，未来版本会加上。Linux 主机能不能用手机远程控制，这篇 Linux 文档没有写，本文不补推出结论。"
  - q: "Linux Mint 装完缺少侧栏里的新项目，是不是官方支持问题？"
    a: "2026-12-30 有一份 Linux Mint、App 26.1218.102019 的单个用户报告 #71649，说新建的 ChatGPT 云项目不在侧栏但能在项目选择器里看到。它未被官方确认原因，而且 Mint 不在官方支持表里；既不能据此承诺支持 Mint，也不能把这份报告当成所有 Mint 或所有发行版的共同故障。"
---

# Linux 怎么安装 Codex 桌面端？选对发行版和架构，区分安装失败、Wayland 显示问题与功能限制

> 本文在线版：[codexguide.io/guides/linux-install-codex-app](https://codexguide.io/guides/linux-install-codex-app)

> 核对依据：2026-12-30 阅读 OpenAI [ChatGPT desktop app for Linux](https://learn.chatgpt.com/docs/linux/linux-app)。本次核对更新了支持列表、x64／ARM64 选包、Wayland 说明和 Linux 功能边界；没有在 Linux 上重装或登录。
>
> 历史实测只在 2026-11-03 做过：Ubuntu 24.04.5 LTS、x86_64，安装当时页面给出的 amd64 `.deb` `26.1027.51404`，打开到登录页为止。随后没有进入 Codex 工作区。Debian、Fedora、Arch、ARM64 和 Wayland 都没有实际执行；文中的命令来自官方文档，不能当作这些环境已验收。

Linux 上要用 Codex 改本地项目，图形入口是 ChatGPT 桌面端，不是再找一个名叫 Codex 的独立安装包。官方把这个 Linux 应用标成预览。它和终端里的 Codex CLI 是两条安装与更新路径；先确认自己要哪一个，再去按发行版选包，通常比遇到问题后反复卸载重装省事。

## 和 CLI 怎么选

| 你要的入口 | 命令／来源 | 适合什么 | 更新方式 |
| --- | --- | --- | --- |
| ChatGPT 桌面端里的 Codex | 官方 ChatGPT 桌面应用，Linux 安装包名 `chatgpt` | 图形界面、项目与 Codex 工作区 | 发行版软件源里的 `chatgpt` 包 |
| Codex CLI | 单独安装的 `codex` 命令 | 终端里的仓库任务、脚本和非交互执行 | CLI 自己的安装／更新脚本，或 npm、Homebrew |

只想在终端里改仓库，可以不装桌面端。桌面包的用户命令是 `chatgpt`，启动图形界面；终端里的 `codex` 来自 Codex CLI，两边安装和更新通道不同。如果在安装 Linux 页里看到的说明和终端行为不一致，先核对命令：输入 `chatgpt` 与输入 `codex` 打开的是不同入口。

官方 [Codex CLI 文档](https://learn.chatgpt.com/docs/cli)（2026-12-30 核对）给 macOS 和 Linux 的安装命令是：

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

同一页写的更新命令与安装命令相同；Windows 用 PowerShell 脚本，另有 npm 和 Homebrew 两种方式。本文只核对了官方文档文字：2026-11-03 的 Ubuntu 实测只覆盖桌面包，没有在 Linux 上运行这条 CLI 安装脚本，也没有在 Linux 上安装或登录 CLI，它是否可用要按你机器上的实际结果验收。CLI 的安装路线见 [Codex 安装路线总览](./01-安装路线总览.md)，更新与卸载见 [Codex 更新与卸载](./12-Codex更新与卸载.md)。

## 发行版和架构选包表

2026-12-30 文档列出的 Linux 桌面版支持范围：

| 发行版 | 文档中的版本 | 包格式 | 选择规则 |
| --- | --- | --- | --- |
| Ubuntu | 24.04 LTS、26.04 LTS | `.deb` | x64 用 `chatgpt_amd64.deb`，ARM64 用 `chatgpt_arm64.deb` |
| Debian | 13 | `.deb` | 与 Ubuntu 相同，按架构选对应文件 |
| Fedora | 43、44 | `.rpm` | x64 用 `chatgpt.x86_64.rpm`，ARM64 用 `chatgpt.aarch64.rpm` |
| Arch Linux | 当前、完整更新的滚动版 | 官方安装脚本 | 脚本自行检测架构，再安装 chatgpt 软件包 |

先在终端查看架构：

```bash
uname -m
```

`x86_64` 是 x64，`aarch64` 或 `arm64` 是 ARM64。下载地址在官方 Linux 文档的表格里，URL 中的 `latest` 会随发布更新，以下载页当时给出的链接为准。不要用 arm64 包去排查 amd64 的启动问题，也不要从非官方软件源补依赖。

官方说支持列表之外的 Linux 发行版也许能用，但没有正式支持。2026-12-30 查看的 [issue #71649](https://github.com/openai/codex/issues/71649) 是 Linux Mint、App `26.1218.102019` 的一个用户报告，用户说新建的 ChatGPT 云项目不在侧栏、但项目选择器里能看到。它是单例反馈、原因未确认，而且 Mint 不在官方支持表里；不要据此推断 Mint 已被官方支持，也不要把侧栏问题扩展到所有发行版。

## 包、启动与登录三级验收

把三层分开看，遇到问题时就能知道停在哪一层：

### 1. 包有没有装上

Ubuntu 或 Debian 下载对应架构的 `.deb` 后，进入下载目录安装。x64 命令是：

```bash
cd ~/Downloads
sudo apt install ./chatgpt_amd64.deb
```

ARM64 把文件名换成 `chatgpt_arm64.deb`。前面的 `./` 要保留，让 apt 安装本地文件。Debian 13 也用同一条命令，本文没有在 Debian 上安装。

Fedora 用：

```bash
cd ~/Downloads
sudo dnf install ./chatgpt.x86_64.rpm
```

ARM64 把文件名换成 `chatgpt.aarch64.rpm`。本文没有在 Fedora 上执行。

Arch 按官方文档下载并运行安装脚本：

```bash
curl --proto '=https' --tlsv1.2 -fL -o install-arch.sh \
  https://persistent.oaistatic.com/codex-app-prod/linux/install-arch.sh
sudo bash install-arch.sh
```

文档写明脚本会检测架构、配置带签名的 OpenAI 软件源并安装 ChatGPT；安装过程会做一次完整系统升级，并要求你确认。2026-11-03 我读过该脚本但没有执行；它的正常流程会保留 pacman 的一次确认，实际用 `pacman -Syu --needed` 完成全量升级。不能接受整机升级的机器，不要直接运行它。

**2026-11-03 的历史实测**：本机是 Ubuntu 24.04.5 LTS、x86_64。当时从官方页下载的 `chatgpt_amd64.deb` 是 535,323,606 字节，响应头的 `Last-Modified` 为 2026-10-31 23:45:36 GMT。在 `/tmp` 执行安装后，`dpkg` 显示：

```text
ii  chatgpt  26.1027.51404  amd64  ChatGPT by OpenAI
```

`command -v chatgpt` 返回 `/usr/bin/chatgpt`，`chatgpt --version` 输出 `26.1027.51404`。这只证明那个日期和环境里的包安装成功，不证明今天每个发行版都一样。

### 2. 程序能不能启动

从应用菜单打开 **ChatGPT**，或在终端运行：

```bash
chatgpt
```

本机历史测试启动后出现了登录窗口，但没有输入账号。如果这里就失败，先读启动命令的错误，确认包已安装、架构正确、桌面会话和显示服务可访问，再检查 Wayland 相关分支；不要去卸载其他工作正常的软件。如果 `chatgpt` 命令找不到，先确认自己装的是桌面端包而不是 CLI，或相反。

### 3. 登录后能否进入 Codex

登录方式见 [登录 Codex](./07-登录Codex.md)。登录页只说明应用已启动；登录是否成功还要看账号、网络和可能的验证步骤。本文历史上的验收到登录页为止，没有登录、没有打开本地文件夹，也没有进入 Codex 工作区。

![Ubuntu 24.04 上首次打开 ChatGPT 桌面端，窗口停在 Sign in to ChatGPT](../图片素材/01-安装与首次使用/17-Linux安装Codex-App-Ubuntu-Debian-Fedora与Arch/01-首次打开登录页.webp)

图 1：2026-11-03，Ubuntu 24.04.5 上 chatgpt `26.1027.51404` 的首次窗口。按钮为 Continue to sign in、Sign in another way 和 Sign up；没有登录，所以图里没有账号信息。该图是历史记录，不是 2026-12-30 新截图。

## Wayland 与功能缺失分流

**先区分会话类型，再看现象**：

- 如果你在 Wayland 会话里，官方文档说应用在有 XWayland 时会使用 XWayland。XWayland 是 Wayland 会话中的兼容路径，不是说应用已经获得原生 Wayland 支持。
- 想明确使用实验性的原生 Wayland，先完全退出应用，再从终端启动：

```bash
chatgpt --ozone-platform=wayland
```

- 文档提醒，原生 Wayland 还在改进，浮动窗口、窗口位置、焦点和键盘快捷键等功能可能不完整。遇到窗口异常，先记录你是怎样启动的、会话是 X11 还是 Wayland、包版本和错误原文，再决定是否改用默认启动；不要把它归因成安装包损坏。

相反，以下问题不该先归到 Wayland：

| 看到的现象 | 先核对什么 | 不应直接推断什么 |
| --- | --- | --- |
| 应用菜单没有入口，`chatgpt` 也不存在 | 包是否真的安装成功 | 不是显示服务器故障 |
| 包和版本在，但启动时立即报错 | 错误文字、架构、运行环境 | 不一定是 Wayland，也不要先删配置 |
| 能打开但停在登录页 | 登录步骤、账号和网络 | 不应认定程序没启动 |
| 登录后用到了不支持的功能 | 官方 Linux 文档的功能边界 | 不是重装就能变出来 |

截至 2026-12-30，官方 Linux 文档说 **Computer Use 在 macOS 和 Windows 可用，Linux 预览还没有**，未来版本会加上。本文不把 macOS 或 Windows 的 Computer Use 步骤套到 Linux，也不从「Linux 支持远程控制」这类未写入该页的说法推功能。输入法是否正常，这篇文档也没有说明；如果遇到输入问题，先记下发行版、架构、会话类型和版本，再走对应软件源的反馈路径。

## 按软件源更新

官方说安装会配置带签名的 OpenAI 软件源，后续用发行版自己的包管理器更新。更新桌面端不需要用 npm。

Ubuntu 或 Debian：

```bash
sudo apt update
sudo apt install --only-upgrade chatgpt
```

Fedora：

```bash
sudo dnf upgrade --refresh chatgpt
```

Arch 将桌面端更新放进全量系统升级：

```bash
sudo pacman -Syu
```

这些命令来自 2026-12-30 的 Linux 文档。2026-11-03 本机装完后没有再执行更新；本文没有在 Arch 上运行全量升级。CLI 的 `codex update`、npm 包更新或 Windows Store 的更新方式不等于这里的 `chatgpt` 软件包，具体区别见 [Codex 更新与卸载](./12-Codex更新与卸载.md)。

官方 Linux 页没有单独的卸载章节。软件包名是 `chatgpt`；要移除时用该发行版移除软件包的普通命令，并先确认不会同时删除仍需要的依赖。本文没有在这台机器上卸载。

## 常见问题

**apt 说找不到 chatgpt 软件包。** 第一次安装要执行 `sudo apt install ./chatgpt_amd64.deb`，文件名前有 `./`，否则 apt 会去已经配置的软件源找，而签名源还没有被这个本地包装上。

**架构下错了包。** `uname -m` 为 `x86_64` 就用带 `amd64` 或 `x86_64` 的文件名；为 `aarch64`／`arm64` 就用带 `arm64` 或 `aarch64` 的包。

**Arch 脚本想升级很多包。** 这是官方文档和脚本写明的行为；不接受全量升级时，不要运行 `install-arch.sh`。

**打开后只有登录页。** 这是未登录时的预期窗口；继续看登录文档，不要把它当作安装失败。

## 下一步

登录并打开第一个本地项目，继续阅读 [登录 Codex](./07-登录Codex.md) 与 [Codex 安装路线总览](./01-安装路线总览.md)。安装后需要核对 CLI 安装、登录或网络状态时，再看 [Codex doctor 自检](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)。

## 参考资料

- [ChatGPT desktop app for Linux](https://learn.chatgpt.com/docs/linux/linux-app)（2026-12-30 核对）
- [ChatGPT desktop app](https://learn.chatgpt.com/docs/app)
- [Codex CLI](https://learn.chatgpt.com/docs/cli)
- [openai/codex #71649](https://github.com/openai/codex/issues/71649)（2026-12-30 北京时间的单个用户报告，未复现）

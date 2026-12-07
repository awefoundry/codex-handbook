---
id: macos-install-codex-cli
title: "macOS 安装 Codex CLI：官方脚本、npm 或 Homebrew Cask 三选一，装完用 codex update 升级"
seo_title: macOS 安装 Codex CLI：脚本、npm、brew --cask 与首次登录
description: "在 macOS 上用官方安装脚本、npm 或 Homebrew Cask 安装 Codex CLI，完成登录并跑一条只读任务。装好后优先用 codex update，并按原来的安装渠道核对路径。Homebrew 必须带 --cask。"
lede: "三种安装方式选一种。装好后优先用 codex update 升级，再登录，并在项目目录发一条明确不改文件的只读任务。"
url: /guides/macos-install-codex-cli
status: published
section: guides
category: B-install-login
topic: 认识、安装与环境
content_type: 教程
source_tag: 官方功能
entry_tags: [CLI]
difficulty: 基础
order: 4
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-10-22
date_modified: 2026-12-07
verified_on: 2026-12-07
tested_cli_version: 0.174.0
official_ref: https://learn.chatgpt.com/docs/codex/cli
keywords: [macOS 安装 Codex CLI, Homebrew 安装 Codex, brew install --cask codex, npm @openai/codex, codex update, codex login]
related: [windows-wsl-install-codex-cli, deng-lu-codex, codex-install-login-troubleshooting, codex-update-uninstall, codex-install-path-overview]
howto: true
faq:
  - q: Homebrew 该写 brew install codex 还是带 --cask？
    a: 2026-12-07 的 Codex CLI 文档和 Homebrew Cask API 都是 brew install --cask codex。更新写 brew upgrade --cask codex。不要省略 --cask。
  - q: 必须先买 ChatGPT Plus 才能用 CLI 吗？
    a: 不是只有 Plus。Pricing 的功能表把 Codex CLI 标成 Plus、Pro、Business、Enterprise／Education 和 API Key 可用。Free 和 Go 不在这张表的列里。它们的价格卡片写的是桌面端上的轻量用法，没有像 Plus 那样列出 CLI。
  - q: 官方脚本、npm、Homebrew 可以同时装吗？
    a: 可以并存，但 PATH 里先命中的那一份才会被你敲到。which -a codex 列出多条路径时，更新或报错常常是在跑旧的那一份。三种方式选一种。装好后优先用 codex update，它按安装来源更新。
  - q: 2026-11-14 文里的 0.169.0 还是当前稳定版吗？
    a: 不是。2026-12-07 打开的更新日志里，December 2026 的 CLI 条目是 2026-12-04 的 0.174.0。同一天 npm dist-tags.latest 和 Homebrew Cask 的 version 也都是 0.174.0。旧稿里的 codex update --help 输出来自当时的 0.169.0。
---

# macOS 安装 Codex CLI：官方脚本、npm 或 Homebrew Cask 三选一，装完用 codex update 升级

> 本文在线版：[codexguide.io/guides/macos-install-codex-cli](https://codexguide.io/guides/macos-install-codex-cli)

> 核对依据：2026-12-07 打开的 [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)、[Authentication](https://learn.chatgpt.com/docs/auth)、[Pricing](https://learn.chatgpt.com/docs/pricing) 和 [Developer commands](https://learn.chatgpt.com/docs/developer-commands)。更新日志的 HTML 能打开，`/docs/changelog.md` 返回 404；December 2026 一节里看到的 CLI 条目是 2026-12-04 的 Codex CLI 0.174.0。npm `dist-tags.latest` 为 `0.174.0`，该版本的 `time` 为 `2026-12-04T02:12:08.941Z`。同一天注册表的 `time.modified` 是 `2026-12-07T00:19:01.078Z`，latest 标签没有换成更新的版本号。Homebrew Cask API 的 `version` 为 `0.174.0`。2026-12-07 在 Linux、Node.js v22.23.5、npm 10.9.9、未登录环境里执行了 `npm install -g @openai/codex@0.174.0`（前缀在 `/tmp/codex-aw5-prefix`，`HOME` 与 `CODEX_HOME` 放在独立目录）。`codex --version` 输出 `codex-cli 0.174.0`。阅读了 `codex update --help` 和 `codex login --help`，没有执行 `codex update`，没有登录。写作环境不是 macOS，没有执行 `brew` 或官方安装脚本，没有 Mac 终端截图。2026-11-14 记录的 0.169.0 帮助输出不再当作现行帮助。

本文按今天的 CLI 文档整理 macOS 上的三种安装方式。Homebrew 必须写成 `brew install --cask codex`。用 ChatGPT 登录时，也不必理解成「只能买 Plus」。

安装路线总览见 [Codex 安装教程](./01-安装路线总览.md)。Windows 和 WSL 见 [Windows 和 WSL 安装 Codex CLI](./05-Windows和WSL安装Codex-CLI.md)。

## 你要完成什么

在 macOS 上：

1. 用一种官方支持的方式装好 `codex` 命令。
2. 用 ChatGPT 登录，或按需要改用 API Key。
3. 进入一个本地项目目录，跑通第一条只读任务，并明确要求不改文件。

桌面端和编辑器扩展是另一条入口。本文只覆盖 Codex CLI。

## 开始前准备

| 项目 | 说明 |
| --- | --- |
| 系统 | macOS。Apple Silicon 与 Intel 的安装命令相同。文档没有在这一页写最低系统版本 |
| 终端 | 系统「终端」、iTerm2，或编辑器里的集成终端。`zsh` 或 `bash` 都可以 |
| 账号 | 见下一节的功能表。ChatGPT 登录和 API Key 都可以做本地 CLI |
| 网络 | 要能访问安装脚本、npm 或 Homebrew 所用的地址，以及登录时的 ChatGPT |

三种方式选一种。装完用 `which -a codex` 看实际路径。已经用 Node.js 管理全局工具时，用 npm。不想装 Node 时，用官方 `install.sh`；本机已经在用 Homebrew 时，用 `brew install --cask codex`。这是按渠道分工给出的选法，不是官方规定的唯一顺序。

### 套餐：功能表里的 Codex CLI

2026-12-07 的 [Pricing](https://learn.chatgpt.com/docs/pricing) 功能表列是 Plus、Pro、Business、Enterprise／Education 和 API Key。**Codex CLI** 在这五列都是 available。Free 和 Go 不是这张表的列。

价格卡片上，Free 写的是在桌面端用 GPT-6 Luna、Standard 速度，subject to rollout，副标题是用快速编码任务体验 Codex。Go 写的是轻量编码任务，同样是桌面端上的 GPT-6 Luna。Plus 的卡片写了 Codex 出现在网页、CLI、IDE 扩展和 iOS。

因此：ChatGPT 登录时，功能表把 CLI 放在 Plus、Pro、Business、Enterprise／Education。API Key 一列也 available，按平台用量计费。不要写成「只有 Plus 能用」，也不要把 Free 或 Go 的桌面端卡片当成 CLI 已经包含在内。账号里实际看不看得到入口，以登录后的界面为准。

## 三种安装方式

官方 [Codex CLI](https://learn.chatgpt.com/docs/codex/cli) 列出的安装块是：macOS／Linux 脚本、Windows 脚本、npm、Homebrew。macOS 用前三种里的脚本、npm 和 Homebrew。

| 方式 | 安装 | 文档里的更新命令 |
| --- | --- | --- |
| 官方脚本 | `curl -fsSL https://chatgpt.com/codex/install.sh \| sh` | 再执行同一条命令 |
| npm | `npm install -g @openai/codex` | `npm install -g @openai/codex` |
| Homebrew Cask | `brew install --cask codex` | `brew upgrade --cask codex` |

CLI 页把各渠道的更新写成再执行对应的安装命令。`codex update` 是 CLI 自己的子命令，见下文。它和文档页上的手动更新可以对上，但文档页这一天没有把 `codex update` 印在安装块里。

下面任选一节。做完再验证。

## 方式一：官方安装脚本

与文档一致：

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

这条命令会下载并执行官方安装脚本。对「管道进 shell」不放心时，先打开 [Codex CLI](https://learn.chatgpt.com/docs/codex/cli) 核对原文，也可以先把脚本下载到本地看过再执行。

文档把这一渠道的更新写成再执行同一条命令。安装结束后新开一个终端，再做验证。

2026-12-07 的 CLI 页没有出现 `CODEX_INSTALLER_USE_RELEASES_OPENAI_COM`。旧稿里的这条环境变量不再保留。本文没有在 Mac 或 Linux 上执行安装脚本。

## 方式二：npm 全局安装

先安装 [Node.js LTS](https://nodejs.org/)，新开终端后确认：

```bash
node -v
npm -v
```

然后按文档安装：

```bash
npm install -g @openai/codex
```

文档里的更新命令是再执行这一条。要暂时固定今天核对到的稳定版时：

```bash
npm install -g @openai/codex@0.174.0
```

`codex update` 跟的是最新版，不会停在写进命令里的版本号上。

2026-12-07 在 Linux 上执行了带版本号的这一条。系统全局目录没有当作安装位置，包装进了 `/tmp/codex-aw5-prefix`。装完后的 `codex --version` 是 `codex-cli 0.174.0`。这是 Linux 上的安装记录，不是 macOS 上的 `npm install -g`。

npm 全局目录因系统和权限而不同。出现权限错误时，用 Node 官方安装器、nvm 或 fnm，把全局前缀放在用户目录。不要把 `sudo npm install -g` 当成默认做法。

网络较慢时可以用你信任的镜像，包名仍必须是 `@openai/codex`。

## 方式三：Homebrew（必须带 `--cask`）

先确认本机有 Homebrew：

```bash
brew --version
```

文档中的安装和更新是：

```bash
brew install --cask codex
brew upgrade --cask codex
```

2026-12-07 读取的 Homebrew Cask API（`formulae.brew.sh` 的 cask `codex`）里，`version` 是 `0.174.0`，下载地址指向 GitHub Release `rust-v0.174.0`。本文没有在 Mac 上执行 `brew`。

漏掉 `--cask`、写成 `brew install codex`，和文档不一致。Codex CLI 在 Homebrew 上是 Cask。

## 验证安装

新终端里：

```bash
codex --version
command -v codex
which -a codex
```

能打印版本号，说明当前 PATH 上的命令可用。`which -a codex` 出现多条路径时，记住 `command -v codex` 指向的那一条，以后沿同一渠道更新。

版本以本机 `codex --version` 为准。2026-12-07 的对照是：更新日志的 CLI 条目、npm `latest` 和 Homebrew Cask API 都是 **0.174.0**。不要把旧文里的 `0.169.0` 或更早的 `0.163.0` 当成当前稳定版。Linux 上这次打印到的是 `codex-cli 0.174.0`。没有在 Mac 上打印过版本。

## 登录

进入项目目录后再登录。CLI 页写：第一次运行 `codex` 时，选择 Sign in with ChatGPT，或其他可用的登录方式。也可以直接：

```bash
codex login
```

Authentication 写，无参数的 `codex login` 会打开浏览器走 ChatGPT。完成后：

```bash
codex login status
```

Developer commands 写，有凭据时 `codex login status` 退出码为 `0`。这只说明登录状态存在，不等于已经允许读写任意目录。

2026-12-07 的 `codex login --help` 里能看到子命令 `status`，以及 `--with-api-key`、`--with-access-token`。`--device-auth` 这一行出现在帮助里，说明文字是空的，所以设备码的含义以 Authentication 页为准，不以这行空帮助为准。本文没有执行登录。

### 无浏览器或远程环境

Authentication 把设备码登录标为 beta。交互界面里选择 Sign in with Device Code，或运行：

```bash
codex login --device-auth
```

使用前要在 ChatGPT 安全设置（个人）或工作区权限（管理员）里打开设备码登录。浏览器打不开、或本机回调被网络拦住时，优先用这条。该页还有把 `~/.codex/auth.json` 拷到另一台机器，以及用 SSH 转发 `localhost:1455` 的后备做法。`auth.json` 里是访问令牌，不要提交、不要贴进工单或聊天。细节以 [Authentication](https://learn.chatgpt.com/docs/auth) 为准。

### API Key

没有 ChatGPT 订阅，或要在脚本和 CI 里按量计费时：

```bash
printenv OPENAI_API_KEY | codex login --with-api-key
```

密钥放在环境变量里再从标准输入读入。不要写进命令历史、截图、仓库或聊天。API Key 走平台计费。依赖 ChatGPT 工作区或云服务的能力会受限。Codex cloud 需要 ChatGPT 登录。

### 和「必须 Plus」的关系

功能表已经把 Codex CLI 放在 Plus、Pro、Business、Enterprise／Education 和 API Key 上。Free 和 Go 不在表里。正确的说法是：用 ChatGPT 登录时，选功能表里包含 Codex CLI 的套餐；也可以用 API Key。不要写成只有 Plus，也不要承诺 Free 或 Go 和 Plus 有同一套 CLI 能力。

## 跑通第一个只读任务

登录之后，仍在项目根目录：

```bash
cd ~/path/to/your-project
codex
```

CLI 页的示例是：

```text
Tell me about this project
```

中文读者可以把边界写得更明确。下面这段是本文的说法，不是官方示例的原文：

```text
请阅读这个项目的目录结构和 README，不要修改任何文件，也不要运行会改写仓库的命令。用几段话说明：项目用途、主要技术栈、如何安装依赖、如何运行测试。
```

它应去读文件、归纳结构。如果它提出要改文件或执行写入命令，先拒绝或收紧权限，再把任务说成只读。

完成标准：

- `codex --version` 有输出。
- `codex login status` 显示已认证。
- 只读任务返回了项目说明，工作区文件没有被改动。可以用 `git status` 核对。

本文没有登录，没有跑过这条只读任务。

## 更新：优先 codex update，再按原渠道核对

装好后的升级命令：

```bash
codex update
```

2026-12-07、`codex-cli 0.174.0` 的 `codex update --help` 第一行是 “Update Codex to the latest version”。帮助里的参数是配置覆盖、功能开关和 `--help`，没有指定版本号的参数。Developer commands 写：安装的发行版支持自更新时，用它检查并应用更新；调试构建会提示改去安装发行版。本文读了帮助，没有执行 `codex update`。

它如何识别 npm、Homebrew 和安装脚本，见 [Codex 怎么更新和卸载](./12-Codex更新与卸载.md)。一般不用自己判断渠道。

官方 CLI 页在 2026-12-07 仍把各渠道的 “Update” 写成再执行安装命令。脚本渠道就是再跑 `install.sh`，npm 渠道是再跑 `npm install -g @openai/codex`，Homebrew 是 `brew upgrade --cask codex`。npm 或 Homebrew 装的那一份，不要改去跑 `install.sh`，否则 PATH 里可能多出第二份 `codex`。

| 原安装方式 | 手动更新 |
| --- | --- |
| 官方脚本 | 再执行同一条 `curl … \| sh` |
| npm | `npm install -g @openai/codex`，或 `@openai/codex@0.174.0` 这种固定版本 |
| Homebrew Cask | `brew upgrade --cask codex` |

更新后重新打开终端，再跑 `codex --version` 和 `which -a codex`。卸载和清理 `~/.codex` 见 [Codex 怎么更新和卸载](./12-Codex更新与卸载.md)。

2026-11-14 的旧稿曾引用 `codex-cli 0.169.0` 的 `codex update --help`。那段输出是当时的记录。今天的帮助以 0.174.0 这一次为准，两版的首行说明都是更新到最新版。

## 常见问题

### 找不到 codex 命令

1. 关掉当前终端，新开一个再试。
2. 运行 `which -a codex`。
3. npm 安装时看 `npm prefix -g` 是否在 `PATH` 里。
4. Homebrew 确认装的是 cask：`brew list --cask codex`。最后这条本文没有在 Mac 上执行，它来自 Homebrew 的常规查法，用来和 `brew install --cask` 对应。

### 登录时浏览器没弹出，或回调失败

检查默认浏览器、弹窗拦截、代理和公司证书。公司 TLS 拦截时，Authentication 的设置是：

```bash
export CODEX_CA_CERTIFICATE=/path/to/corporate-root-ca.pem
codex login
```

未设置时，Codex 回退到 `SSL_CERT_FILE`。没有图形界面时，优先 `codex login --device-auth`。

直接运行 `codex login` 时，日志目录下会有 `codex-login.log`。本文没有生成这份日志。

### 装了却还是旧版本

PATH 上往往还有另一份安装。用 `which -a codex` 对照后，只保留一种渠道，或调整 PATH 顺序。旧的 `0.169.0` 若还在另一条路径上，`codex --version` 会告诉你当前命中的是哪一版。

### 网络超时

系统代理不一定自动进入终端。需要时在当前 shell 设置与代理软件一致的 `HTTP_PROXY`／`HTTPS_PROXY`，再测：

```bash
curl -I https://learn.chatgpt.com/docs/codex/cli
codex --version
```

网络不通时，不要反复换安装渠道。

## 和桌面端的关系

CLI 是终端里的 `codex`。ChatGPT 桌面端是图形界面，macOS 上的安装见 [macOS 安装 Codex App](./02-macOS安装Codex-App.md)。Authentication 写，两端以及 IDE 扩展登录后都会缓存凭据；CLI 和扩展共用缓存，从其中一端退出后，下次再开 CLI 或扩展要重新登录。

## 参考资料

- [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)
- [Authentication](https://learn.chatgpt.com/docs/auth)
- [Developer commands](https://learn.chatgpt.com/docs/developer-commands)
- [Pricing](https://learn.chatgpt.com/docs/pricing)
- [Homebrew Cask API：codex](https://formulae.brew.sh/api/cask/codex.json)
- [npm：@openai/codex](https://www.npmjs.com/package/@openai/codex)
- [Codex 怎么更新和卸载](./12-Codex更新与卸载.md)
- [登录 Codex](./07-登录Codex.md)
- [安装登录常见问题](./13-安装登录常见问题.md)

官方资料核对日期：2026-12-07（Asia/Shanghai）。安装命令以当天的 CLI 文档为准。三种 macOS 渠道都没有在 Mac 上执行。`codex --version` 与 `codex update --help` 来自 Linux 上的 Codex CLI 0.174.0。

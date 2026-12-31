---
id: codex-macos-folder-access
title: "Mac 上 Codex 为什么要访问桌面或下载文件夹？核对请求应用、文件夹授权和沙箱，再做只读复测"
seo_title: "Codex Mac 权限：桌面与下载文件夹授权、完全磁盘访问与沙箱"
description: "Codex 在 Mac 上弹出“想访问桌面”“想访问下载文件夹”时，先分清这是 macOS 的文件夹授权，还是 Codex 自己的沙箱模式。本文按 Apple 的 Files & Folders、Media & Apple Music、Full Disk Access 文档和 OpenAI 的 Sandbox 文档，说明怎样看弹窗里的应用与目录、怎样拒绝无关访问、怎样把任务缩到项目目录，并用同一个无敏感文件做只读复测和撤回。"
lede: "弹窗问的不是“Codex 有没有权限思考”，而是 macOS 要不要允许这个应用读某个受保护目录。先看应用和目标目录，再决定拒绝还是放行；Codex 的 Full access 模式不能替代系统授权。"
url: /guides/codex-macos-folder-access
status: published
section: guides
category: F-config-model-security
topic: 配置、模型与权限
content_type: 排障
source_tag: 官方功能
entry_tags: [App, CLI, 安全]
difficulty: 入门
order: 38
author: CodexGuide
contributors: [CodexGuide]
date_published: 2026-12-31
date_modified: 2026-12-31
verified_on: 2026-12-31
tested_cli_version: 0.179.0
official_ref: https://support.apple.com/guide/mac-help/control-access-to-files-and-folders-on-mac-mchld5a35146/mac
keywords: [Codex Mac 权限, 文件与文件夹, 完全磁盘访问, Full access, Seatbelt, macOS TCC]
related: [macos-install-codex-app, codex-sandbox-how-it-works]
howto: true
faq:
  - q: "在 Codex 里把权限模式切到 Full access，还会弹 macOS 的文件夹授权吗？"
    a: "仍可能。Full access 说的是 Codex 自己的沙箱和审批：sandbox_mode = danger-full-access 加 approval_policy = never，它去掉的是 Codex 沙箱对文件系统和网络的限制。Files & Folders、Full Disk Access 是 macOS 的系统隐私授权，由系统设置单独管理，Codex 的开关改不了它们。"
  - q: "点完“不允许”，Codex 还能完成任务吗？"
    a: "如果任务本来就不需要那个目录，应该点击不允许，并把任务范围留在当前项目或工作区里。确实需要文件时，把无敏感样例复制到项目目录，或者由你新建一个专用目录再放行，不要为了省事直接打开“完全磁盘访问”。"
  - q: "系统设置里显示的申请者为什么是终端，而不是 Codex？"
    a: "macOS 会把隐私授权记在发起请求的应用上。从终端启动的 CLI 通常由终端进程向系统发起请求，所以列表里可能看到终端；从桌面端发起时则看桌面端应用。以弹窗和列表里实际显示的应用为准，不要按聊天窗口里的名字猜。"
  - q: "授权以后怎么撤回？撤回后要重新测一次吗？"
    a: "到系统设置 → 隐私与安全性 → 文件与文件夹（或完全磁盘访问）里把对应开关关掉、或把条目移除即可。撤回后建议用同一个无敏感文件再做一次只读复测，确认结果是“读不到”或系统再次询问，而不是只看 Codex 的口头描述。"
---

# Mac 上 Codex 为什么要访问桌面或下载文件夹？核对请求应用、文件夹授权和沙箱，再做只读复测

> 核对依据：2026-12-31 核对 Apple Mac User Guide 的[控制 Mac 上文件和文件夹的访问](https://support.apple.com/guide/mac-help/control-access-to-files-and-folders-on-mac-mchld5a35146/mac)、Apple Platform Security 的[Controlling app access to files in macOS](https://support.apple.com/guide/security/controlling-app-access-to-files-secddd1d86a6/web)、Apple Support 的[If an app asks for Full Disk Access or System & App Protection Override on your Mac](https://support.apple.com/en-us/149699)，以及 OpenAI Codex 的[Sandbox](https://learn.chatgpt.com/docs/sandboxing) 和 [Troubleshooting](https://learn.chatgpt.com/docs/reference/troubleshooting)。Apple 的部分条款从 macOS 27.3 起生效，文内单独标注。
>
> 本机环境是 macOS 15.6、codex-cli 0.179.0，没有安装 Codex 桌面端。在系统临时目录的无敏感样例上运行 `codex sandbox -- /bin/cat <样例>`，退出码为 0，输出与原文件一致，前后 SHA-256 相同；这只证明该只读命令能通过沙箱读这份普通文件。没有触发文件夹授权弹窗，没有修改系统设置，没有做空白账户复测，也没有新增截图。

## 先认应用和目标目录

macOS 问的不是「Codex 能不能工作」，而是「这个应用能不能读这个受保护的位置」。所以第一件事不是点允许，而是把三样东西分开看：

- **谁在请求**：弹窗标题或系统设置列表里写的应用名。它可能是你启动 CLI 的终端，也可能是桌面端应用，或者是从桌面端分出来的子进程。以实际列出的条目为准。
- **要访问哪里**：是整个「桌面」「文稿」「下载」，还是某个具体文件夹。Apple 把 `Desktop`、`Documents`、`Downloads`、iCloud 云盘、网络卷和可移除卷列为需要用户同意的位置。
- **想做什么**：只读文件，还是要写、删除或遍历目录。只读一个文件，和拿到整个目录、整个磁盘的访问权，是两回事。

Apple 的平台安全文档写明：从 macOS 10.15 起，应用在访问 `Documents`、`Downloads`、`Desktop`、iCloud 云盘和网络卷里的文件前，必须先得到用户同意；需要访问整个存储设备的应用，则要由用户把它加到系统设置里。想自己看当前状态，打开 **系统设置 → 隐私与安全性 → 文件与文件夹**，点开某个应用就能看到它在这些位置上的开关。

OpenAI 的 Troubleshooting 也给了同样的解释：任务需要浏览文件系统时，`Music`、`Downloads`、`Desktop` 这类 macOS 目录会要求用户额外批准；如果 Codex 需要读你的主目录，macOS 会弹出是否允许访问这些文件夹的提示。换句话说，弹窗是因为任务碰到了系统保护的位置，不是因为 Codex 坏了。

## 文件与文件夹、媒体、完全磁盘访问与 Codex 模式

系统设置里几个名字很像，管的事情却不同。前三项按 Apple 当前的说明整理；最后一项是 Codex 自己的模式，不是系统设置里的授权：

| 项目 | 依据与说明 | 什么时候该考虑 |
| --- | --- | --- |
| **文件与文件夹**（Files & Folders） | 允许应用访问这台 Mac 上不同位置的文件和文件夹；列表里是提出过请求的应用，可以按位置逐个开关 | 任务真的需要桌面、下载、文稿中的某个目录时，只放行那个位置 |
| **媒体与 Apple Music**（Media & Apple Music） | 允许应用访问 Apple Music、你的音乐和视频活动以及媒体资料库 | 只有任务确实要读取媒体资料库时才考虑；普通改代码任务不需要 |
| **完全磁盘访问**（Full Disk Access） | 允许应用访问电脑上的所有文件，包括其他应用的数据（如 Mail、Messages、Safari、Home）、Time Machine 备份，以及所有用户的某些管理设置 | 绝大多数写作、改代码任务都不需要。官方也建议优先只给具体的受保护文件夹 |
| **Full access**（Codex 权限模式） | OpenAI 的定义是 `sandbox_mode = "danger-full-access"` 加 `approval_policy = "never"`，去掉 Codex 沙箱对文件系统和网络的边界 | 这是 Codex 的权限模式，不是 macOS 的系统授权；它不能替你回答系统弹窗 |

Apple 在 149699 这篇里把风险说得更直接：拿到「完全磁盘访问」的应用可以绕过系统保护，读取、修改、删除和导出这台 Mac 上的所有文件，包括信息、邮件、照片和视频以及其他用户账户的数据；从 macOS 27.3 起，有些应用在请求完全磁盘访问时会提供「只选特定受保护文件夹」的选项，Apple 仍建议先选具体文件夹。所以「给它完全磁盘访问吧」不是省事的默认答案。

Codex 的沙箱是另外一层。OpenAI 的 Sandbox 文档说明：沙箱限制的是 Codex 自己能做什么，审批策略决定它什么时候需要向人请求权限；macOS 上用的是系统自带的 Seatbelt 框架，而且约束的是 Codex 派生出来的命令（`git`、包管理器、测试命令都会继承）。常见模式里，`read-only` 只能查看，`workspace-write` 可以在工作区内改动，`danger-full-access` 才是不加沙箱限制。`sandbox_workspace_write.writable_roots` 可以在不整体关掉沙箱的前提下多给几个可写目录。

两层的关系可以这样记：

- **macOS 系统授权**：这个应用能不能碰这个目录（Files & Folders 等）。在同一申请应用、同一目标且没有其他授权路径时，拒绝了，Codex 权限模式再宽也读不到。
- **Codex 沙箱与审批**：在一个已经能访问的范围里，Codex 能自己做什么、什么时候要问你。它是「更窄」的那层边界。

## 拒绝无关访问、缩小项目范围

遇到弹窗时，按下面的顺序决定，默认先拒绝：

1. **看任务是否真的需要**。如果只是让你改当前仓库，或页面里突然弹出了与任务无关的目录请求，直接点「不允许」，不要去系统设置里补开开关。
2. **让任务留在项目里**。把要处理的文件复制到当前项目或工作区，再在项目目录里启动 Codex。对一次性练习，可在非受保护的系统临时目录放一个无敏感副本；这证明可以缩小工作范围，不证明已经撤销某个常用目录的授权。
3. **只放行最小范围**。确实要读桌面或下载里的某个文件夹时，优先在系统设置的列表里只给那个位置开开关，而不是开「完全磁盘访问」。如果你的 macOS 版本在请求完全磁盘访问时提供了具体文件夹的选项，选那个，不要点「绕过系统保护」。
4. **让沙箱保持项目边界**。官方建议把项目边界当默认，并选择能完成任务的最窄审批范围。确有写入需求时再考虑把某个目录加进 `writable_roots`，不要为了只读任务扩大写范围，更不要整体切成 Full access。

### 普通副本：只证明缩小范围

下面的 `mktemp` 位于 `/tmp`，不含个人资料。它用来让练习离开桌面、下载等受保护位置：

```bash
practice="$(mktemp -d /tmp/codex-folder-demo.XXXXXX)"
isolated_home="$(mktemp -d /tmp/codex-home.XXXXXX)"
printf '只用于只读复测的一行文字\n' > "$practice/note.txt"
mkdir -p "$isolated_home/.codex"
cd "$practice"

version="$(codex --version)"
before="$(shasum -a 256 "$practice/note.txt" | awk '{print $1}')"
out="$(HOME="$isolated_home" CODEX_HOME="$isolated_home/.codex" \
  codex sandbox -- /bin/cat "$practice/note.txt")"
rc=$?
after="$(shasum -a 256 "$practice/note.txt" | awk '{print $1}')"
printf 'version=%s\nexit=%s\nbefore=%s\nafter=%s\noutput=%s\n' \
  "$version" "$rc" "$before" "$after" "$out"
```

在系统临时目录用同一份无敏感文本读前后哈希，可以用来确认命令没有修改文件。本次 2026-12-31 在 macOS 默认 zsh 与 Bash 中都按上述顺序运行，得到相同结果：

```text
version=codex-cli 0.179.0
exit=0
before=0c9e15e29875a8c529de8618cf819f13d10e7b7bd0c77dcd7dd0e4cf598edd87
after=0c9e15e29875a8c529de8618cf819f13d10e7b7bd0c77dcd7dd0e4cf598edd87
output=只用于只读复测的一行文字
```

这个副本不是给「允许／拒绝／撤回系统授权」用的：它本来就不在受保护位置，撤销下载目录权限后仍能读它，不能据此断言撤权失败。

## 同一文件只读复测和撤回

只有比较**同一申请应用、同一受保护位置、同一原样本**，拒绝、允许和撤回才有可比性。本文没有空白 macOS 账户，也没有碰真实桌面或下载目录，所以没有完成这部分对照；下面的步骤要求维护者在空白系统账户和只有无敏感样例的受保护目录里操作，不能拿个人文件夹试。

1. **由可信的一侧备样**。在受保护位置放一个含随机文本的新文件，避免任何与真实桌面文件同名的副本。用不经过被授权应用的可信终端或另一账户记录完整路径、大小、SHA-256 和独特标记；先完成这一步，再让目标 Codex 会话启动。
2. **分别记下拒绝／允许产物**。核对弹窗写的申请应用和系统设置里对应开关，不把 Codex 这个聊天名称当申请者。发出一次只读取该文件的请求；记录实际读取命令或工具调用、退出码和原始输出，不要靠模型说「我已读到」。若请求夹带其他目录、系统没弹窗或读完才触发授权，结果无法归因，标未定并另开干净会话。
3. **允许时也保留同一校验**。只在空白账户给目标应用最小位置授权，再开新会话读取。可信侧重新算哈希和大小，确认文件没被改。若必须重启应用才能看到开关变化，先记下；不能假定授权热更新到已打开会话。
4. **撤回后换新会话再测**。关掉同一个开关或移除条目，确认申请应用和位置没有指错，再开新会话对同一路径发出同一只读调用。仍能读时先查是否命中了 Chat 上下文、另一个副本、另一个终端条目或别的授权；这些都不能算 TCC 撤回失败。

这个过程只比读权限；不要为了测试增加 `writable_roots`、开启 Full access、写真实文件，也不要让哈希命令本身先去触发目标应用的授权。被拒绝后若客户端仍输出旧内容，清空会话上下文并让它执行新的读取命令再判断。

### 取证缺口与维护者截图清单

目前只有上面的普通临时目录只读输出，没有系统授权 UI 的真图。维护者可先补拍已实测的普通样本：`codex --version`、实际命令、退出码、原文输出及前后哈希；只有具备空白系统账户时，再拍弹窗中的申请应用和目标位置、对应系统设置开关，以及拒绝／允许／撤回后同一受保护路径的读取输出及退出码。图片应放进 `图片素材/10-配置模型与权限安全/38-Codex在Mac请求文件夹访问-核对系统授权与沙箱/`，隐藏账户名、个人目录和其他文件；普通副本不能充当撤权证据，拍不到或无法安全隔离就保持文字缺口说明。

## 常见误区

- **把 Full access 当成系统授权**。它只改 Codex 沙箱和审批；macOS 的文件夹授权仍然要你自己在系统里决定。
- **为了消掉弹窗去开「完全磁盘访问」**。风险范围远大于一次任务需要的那个目录；Apple 也建议先选具体文件夹。
- **把整个主目录交给 Codex**。只读一个文件时，把路径写到文件而不是目录；能留在项目里就不要放开桌面和下载。
- **只相信聊天回复**。验收看重新读取的内容、哈希和 `ls -l`，以及撤回后同一个文件是否真的读不到。

## 相关阅读

- [Codex macOS 安装：桌面端下载与首次启动](https://codexguide.io/guides/macos-install-codex-app)
- [Codex 沙箱怎么工作：workspace 权限 profile 与三系统实现](https://codexguide.io/guides/codex-sandbox-how-it-works)
- [Codex config.toml 配置指南：配置层级与生效检查](./04-Codex-config.toml深入配置-字段覆盖关系与排查方法.md)

## 参考资料

- Apple：[Control access to files and folders on Mac](https://support.apple.com/guide/mac-help/control-access-to-files-and-folders-on-mac-mchld5a35146/mac)
- Apple Platform Security：[Controlling app access to files in macOS](https://support.apple.com/guide/security/controlling-app-access-to-files-secddd1d86a6/web)
- Apple Support：[If an app asks for Full Disk Access or System & App Protection Override on your Mac](https://support.apple.com/en-us/149699)
- Apple Mac User Guide：[Change Privacy & Security settings on Mac](https://support.apple.com/guide/mac-help/change-privacy-security-settings-on-mac-mchl211c911f/mac)
- OpenAI Codex：[Sandbox](https://learn.chatgpt.com/docs/sandboxing)
- OpenAI Codex：[Troubleshooting](https://learn.chatgpt.com/docs/reference/troubleshooting)

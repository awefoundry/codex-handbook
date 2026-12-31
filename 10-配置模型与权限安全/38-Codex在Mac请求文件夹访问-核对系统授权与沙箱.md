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
    a: "会。Full access 说的是 Codex 自己的沙箱和审批：sandbox_mode = danger-full-access 加 approval_policy = never，它去掉的是 Codex 沙箱对文件系统和网络的限制。Files & Folders、Full Disk Access 是 macOS 的系统隐私授权，由系统设置单独管理，Codex 的开关改不了它们。"
  - q: "点完“不允许”，Codex 还能完成任务吗？"
    a: "如果任务本来就不需要那个目录，应该点击不允许，并把任务范围留在当前项目或工作区里。确实需要文件时，把无敏感样例复制到项目目录，或者由你新建一个专用目录再放行，不要为了省事直接打开“完全磁盘访问”。"
  - q: "系统设置里显示的申请者为什么是终端，而不是 Codex？"
    a: "macOS 会把隐私授权记在发起请求的应用上。从终端启动的 CLI 通常由终端进程向系统发起请求，所以列表里可能看到终端；从桌面端发起时则看桌面端应用。以弹窗和列表里实际显示的应用为准，不要按聊天窗口里的名字猜。"
  - q: "授权以后怎么撤回？撤回后要重新测一次吗？"
    a: "到系统设置 → 隐私与安全性 → 文件与文件夹（或完全磁盘访问）里把对应开关关掉、或把条目移除即可。撤回后建议用同一个无敏感文件再做一次只读复测，确认结果是“读不到”或系统再次询问，而不是只看 Codex 的口头描述。"
---

# Mac 上 Codex 为什么要访问桌面或下载文件夹？核对请求应用、文件夹授权和沙箱，再做只读复测

> 本文在线版：[codexguide.io/guides/codex-macos-folder-access](https://codexguide.io/guides/codex-macos-folder-access)

> 核对依据：2026-12-31 核对 Apple Mac User Guide 的[控制 Mac 上文件和文件夹的访问](https://support.apple.com/guide/mac-help/control-access-to-files-and-folders-on-mac-mchld5a35146/mac)、Apple Platform Security 的[Controlling app access to files in macOS](https://support.apple.com/guide/security/controlling-app-access-to-files-secddd1d86a6/web)、Apple Support 的[If an app asks for Full Disk Access or System & App Protection Override on your Mac](https://support.apple.com/en-us/149699)，以及 OpenAI Codex 的[Sandbox](https://learn.chatgpt.com/docs/sandboxing) 和 [Troubleshooting](https://learn.chatgpt.com/docs/reference/troubleshooting)。Apple 的部分条款从 macOS 27.3 起生效，文内单独标注。
>
> 本机环境是 macOS 15.6、codex-cli 0.179.0，没有安装 Codex 桌面端。只做了 `codex sandbox -- /bin/echo hi` 这类不触碰隐私目录的 Seatbelt 冒烟；没有触发文件夹授权弹窗，没有修改系统设置，没有做空白账户复测，也没有新增截图。

## 先认应用和目标目录

macOS 问的不是「Codex 能不能工作」，而是「这个应用能不能读这个受保护的位置」。所以第一件事不是点允许，而是把三样东西分开看：

- **谁在请求**：弹窗标题或系统设置列表里写的应用名。它可能是你启动 CLI 的终端，也可能是桌面端应用，或者是从桌面端分出来的子进程。以实际列出的条目为准。
- **要访问哪里**：是整个「桌面」「文稿」「下载」，还是某个具体文件夹。Apple 把 `Desktop`、`Documents`、`Downloads`、iCloud 云盘、网络卷和可移除卷列为需要用户同意的位置。
- **想做什么**：只读文件，还是要写、删除或遍历目录。只读一个文件，和拿到整个目录、整个磁盘的访问权，是两回事。

Apple 的平台安全文档写明：从 macOS 10.15 起，应用在访问 `Documents`、`Downloads`、`Desktop`、iCloud 云盘和网络卷里的文件前，必须先得到用户同意；需要访问整个存储设备的应用，则要由用户把它加到系统设置里。想自己看当前状态，打开 **系统设置 → 隐私与安全性 → 文件与文件夹**，点开某个应用就能看到它在这些位置上的开关。

OpenAI 的 Troubleshooting 也给了同样的解释：任务需要浏览文件系统时，`Music`、`Downloads`、`Desktop` 这类 macOS 目录会要求用户额外批准；如果 Codex 需要读你的主目录，macOS 会弹出是否允许访问这些文件夹的提示。换句话说，弹窗是因为任务碰到了系统保护的位置，不是因为 Codex 坏了。

## 文件与文件夹、媒体、完全磁盘访问与 Codex 模式

系统设置里几个名字很像，管的事情却不同。下面这张表按 Apple 当前的说明整理：

| 项目 | Apple 的说明 | 什么时候该考虑 |
| --- | --- | --- |
| **文件与文件夹**（Files & Folders） | 允许应用访问这台 Mac 上不同位置的文件和文件夹；列表里是提出过请求的应用，可以按位置逐个开关 | 任务真的需要桌面、下载、文稿中的某个目录时，只放行那个位置 |
| **媒体与 Apple Music**（Media & Apple Music） | 允许应用访问 Apple Music、你的音乐和视频活动以及媒体资料库 | 只有任务确实要读取媒体资料库时才考虑；普通改代码任务不需要 |
| **完全磁盘访问**（Full Disk Access） | 允许应用访问电脑上的所有文件，包括其他应用的数据（如 Mail、Messages、Safari、Home）、Time Machine 备份，以及所有用户的某些管理设置 | 绝大多数写作、改代码任务都不需要。官方也建议优先只给具体的受保护文件夹 |
| **Full access**（Codex 权限模式） | OpenAI 的定义是 `sandbox_mode = "danger-full-access"` 加 `approval_policy = "never"`，去掉 Codex 沙箱对文件系统和网络的边界 | 这是 Codex 的世界，不是 macOS 的系统授权；它不能替你回答系统弹窗 |

Apple 在 149699 这篇里把风险说得更直接：拿到「完全磁盘访问」的应用可以绕过系统保护，读取、修改、删除和导出这台 Mac 上的所有文件，包括信息、邮件、照片和视频以及其他用户账户的数据；从 macOS 27.3 起，有些应用在请求完全磁盘访问时会提供「只选特定受保护文件夹」的选项，Apple 仍建议先选具体文件夹。所以「给它完全磁盘访问吧」不是省事的默认答案。

Codex 的沙箱是另外一层。OpenAI 的 Sandbox 文档说明：沙箱限制的是 Codex 自己能做什么，审批策略决定它什么时候需要向人请求权限；macOS 上用的是系统自带的 Seatbelt 框架，而且约束的是 Codex 派生出来的命令（`git`、包管理器、测试命令都会继承）。常见模式里，`read-only` 只能查看，`workspace-write` 可以在工作区内改动，`danger-full-access` 才是不加沙箱限制。`sandbox_workspace_write.writable_roots` 可以在不整体关掉沙箱的前提下多给几个可写目录。

两层的关系可以这样记：

- **macOS 系统授权**：这个应用能不能碰这个目录（Files & Folders 等）。拒绝了，Codex 再「自由度」也读不到。
- **Codex 沙箱与审批**：在一个已经能访问的范围里，Codex 能自己做什么、什么时候要问你。它是「更窄」的那层边界。

## 拒绝无关访问、缩小项目范围

遇到弹窗时，按下面的顺序决定，默认先拒绝：

1. **看任务是否真的需要**。如果只是让你改当前仓库，或页面里突然弹出了与任务无关的目录请求，直接点「不允许」，不要去系统设置里补开开关。
2. **让任务留在项目里**。把要处理的文件复制到当前项目或工作区，再在项目目录里启动 Codex。Apple 列出的需要额外同意的位置是桌面、文稿、下载等；在家目录下给这类练习新建一个专用目录（例如 `~/codex-folder-demo/`，不是桌面或下载里的子目录），就不必为一次性任务放开常用文件夹。
3. **只放行最小范围**。确实要读桌面或下载里的某个文件夹时，优先在系统设置的列表里只给那个位置开开关，而不是开「完全磁盘访问」。如果你的 macOS 版本在请求完全磁盘访问时提供了具体文件夹的选项，选那个，不要点「绕过系统保护」。
4. **让沙箱保持项目边界**。官方建议把项目边界当默认，需要多一个目录时用可写根目录（`writable_roots`）而不是整体切成 Full access，并选择能完成任务的最窄审批范围。

下面这些只是建议做法，本文没有在本机执行，也没有在任何真实账户里改动授权：

```bash
# 在家目录下建一个不含敏感文件的练习目录（不要放进桌面或下载）
mkdir -p ~/codex-folder-demo
printf '只用于授权复测的一行文字\n' > ~/codex-folder-demo/note.txt
cd ~/codex-folder-demo
```

然后在这个目录里启动 Codex。如果此时系统仍然弹出目录授权，说明任务访问的位置确实在系统的保护清单里；先按上面的第一步判断它是否和任务有关。

## 同一文件只读复测和撤回

授权前、授权后、撤回后，都值得用**同一个无敏感文件**做一次只读复测。下面以 `~/codex-folder-demo/note.txt` 为例；如果你放行的是下载目录里的样本，就把路径换成那个样本，但仍然只用不含隐私的内容。

第一步，记下文件原来的样子：

```bash
ls -l ~/codex-folder-demo/note.txt
shasum -a 256 ~/codex-folder-demo/note.txt
```

第二步，给 Codex 一个只读且范围很小的请求，例如：

> 只读取 `/Users/<你的用户名>/codex-folder-demo/note.txt` 的第一行并原样输出。不要修改、创建或删除任何文件，也不要列出这个目录里的其他文件。

第三步，核对两件事，而不是只看 Codex 的说法：

- 回复里的第一行和文件内容一致；
- 再跑一次 `shasum -a 256` 和 `ls -l`，哈希、大小、修改时间都没有变。

被拒绝时的结果也要记录。若你点了「不允许」，理想结果是读取失败或被系统拦下；如果 Codex 仍然说读到了，要求它给出实际的读取输出，再回看是否其实是别的地方有同名副本。

撤销授权：打开 **系统设置 → 隐私与安全性 → 文件与文件夹**，找到弹窗里那个应用，把它刚才得到的开关关掉；如果之前给的是「完全磁盘访问」，到对应的 **完全磁盘访问** 面板选中那个应用，点减号移除。然后回到同一个文件，再做一次只读复测，确认访问已经不可用。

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

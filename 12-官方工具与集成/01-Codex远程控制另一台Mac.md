---
id: codex-remote-control-mac
title: Codex 远程连接怎么保持安全？Mac、Windows、手机配对与 SSH 项目核对
seo_title: "Codex 远程连接：用手机控制 Mac 和 Windows 主机"
seo_description: "把一台常开的电脑设为 Codex 主机，就能在手机上发任务、看进度、审查结果，代码和命令仍在主机上运行。说明 iOS、Android 扫码配对、Windows 主机的限制，以及 Mac 和 SSH 的安全边界。"
description: 用手机跟进 Codex 任务前，确认实际执行主机、账号与项目，区分设备配对和 SSH 访问，并在断连后只读核对任务状态。
lede: 用手机批准命令之前，先确认它会在哪台电脑、哪个目录、以什么身份运行。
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
    a: 不是。远程入口用于发起和跟进工作；代码、命令以及主机上的工具仍在实际执行任务的主机上运行。
---

# Codex 远程连接怎么保持安全？Mac、Windows、手机配对与 SSH 项目核对

> 本文在线版：[codexguide.io/guides/codex-remote-control-mac](https://codexguide.io/guides/codex-remote-control-mac)

手机上弹出“允许修改文件”时，先别急着批准。比如家里的 Mac 和办公室的 Windows 都有同名仓库，手机上看到的项目名并不能告诉你，改动最终会落在哪一份副本上。

## 哪台设备在运行任务

OpenAI 的 [2026-05-14 产品说明](https://openai.com/index/work-with-codex-from-anywhere/)指出，文件、凭据、权限和本地配置留在执行任务的机器上；终端输出、截图、测试结果、差异和审批请求可以回到手机。所以即使手机上没有代码副本，审阅时也要留意屏幕上的敏感信息。

[2026-05-29 的 Windows 发布说明](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)举了一个例子：从 Windows 开始工作，用 iOS、Android 上的 ChatGPT 或 Mac 上的 Codex 跟进，项目文件和 shell 仍在 Windows 上。**换控制设备不等于换了执行机器**。

OpenAI Developers 的 [远程工程指南](https://developers.openai.com/blog/mastering-codex-remote-for-engineering)（2026-06-23）也列出 Mac、Windows 和开发机等主机。新建聊天时先选主机和工作区，再选分支；想让改动不影响当前工作目录，可以新建 worktree。worktree 隔开的是工作副本，不是系统账号或服务凭据。

## 配对前先对照两端，再做一次只读检查

以下配对、在线条件、SSH 和交接流程依据 OpenAI [Remote connections](https://learn.chatgpt.com/docs/remote-connections) 整理。本次未登录或配对真实设备，也未实测界面、断连和交接行为。

1. **先看主机**：只在自己能管理且获准使用的电脑上操作。让 Mac 或 Windows 主机保持唤醒、联网并运行最新版 ChatGPT 桌面应用。手机与电脑用同一账号和工作区登录，确认有 Codex 使用权限。入口可能分批开放，组织管理员也可能需要启用 Remote Control。
2. **从主机发起配对**。在桌面应用的 `Settings → Connections → Control this Mac or PC` 选择 `Set up` 或 `Add`，核对设备后批准远程访问，按提示完成验证。用 iOS 或 Android 手机扫描主机这次生成的二维码，在 ChatGPT 中完成配对。不要转发二维码或验证码。CLI 和 IDE 扩展不能发起手机配对。
3. **核对落点**：选好项目后，可先发下面的请求，和你在目标主机上看到的目录及分支比对。只在自己信任的测试仓库里操作。

> 先不要改文件、安装依赖或联网。只报告当前目录、Git 仓库根目录和当前分支；路径含用户名时请隐藏用户名。若不是 Git 仓库或没有当前分支，直接说明并停下。

如果目录不符，回到主机和工作区选择，不要让它自动切分支来“修好”。如果分支为空，先确认是否处于分离 HEAD 状态。

主机睡眠、断网或退出桌面应用都会中断远程访问。仅凭断连无法判断后台进程是否停止。Mac 笔记本需接电，合盖时还要接外置显示器，主动选择睡眠仍会断连。Windows 上使用 **Computer Use** 时需保持会话解锁，并给任务留出前台桌面。这一要求只针对 Computer Use。

## SSH 项目和手机配对要分开检查

配对要回答的是“哪台设备可以跟进任务”，SSH 要回答的是“远端登录了哪个账号，正在访问哪份文件”。如果你的桌面环境还通过 SSH 访问开发机，先在可信终端里核实目标主机和账号，再核对仓库根目录；不要仅凭手机里显示的电脑名推断远端身份。不要把 SSH 私钥、访问令牌或完整环境变量发到聊天里。

**手机连接桌面主机，桌面应用再通过 SSH 连接开发机。** 先确认桌面主机能通过 SSH 登录，远端用户已安装并认证 Codex，登录 shell 的 `PATH` 能找到 `codex`。在桌面应用 `Settings → Connections` 添加或启用 SSH 主机，选择远端项目目录。该项目的命令和文件读写都在开发机上执行。应用通过 SSH 管理远端 `app-server`，不要将其直接暴露在共享网络或公网上。

## 何时需要 Handoff

只换手机跟进原聊天，无需交接。要把工作移到另一台主机，先连接目标主机，在那里保存同一 Git 仓库的项目。如果项目是子目录，两端需保存相同的子目录。

在桌面应用的聊天底部点当前运行位置，选择目标主机，核对目标和分支后点 `Hand off`。Codex 会在目标主机创建或复用 worktree，转移聊天与 Git 状态。若正在生成回复，交接会先中断这次回复。

## 遇到审批或断连，先看什么

| 现象 | 先核对 | 何时暂停 |
| --- | --- | --- |
| 出现执行命令、联网或连接工具请求 | 检查命令、目录、服务和数据范围；必要时只批准一次 | 看不懂影响时拒绝，请它解释或提出只读方案 |
| 手机看不到主机 | 先从主机侧核对网络、唤醒状态、登录账号和工作区 | 未确认原任务状态前，不重新派发同一条写入任务 |
| 重连后显示已完成 | 对照主机上的工作目录、变更文件、diff 和测试结果 | 找不到预期修改或出现无关改动时先停下，不提交、不合并 |

## 延伸阅读

- 站内：[Codex Worktree 并行任务](../11-自动化与高级工作流/10-Codex用Worktree并行运行多个任务.md) · [Codex Cloud 环境](./12-Codex-Cloud云端环境-创建发布环境-联网与密钥设置.md) · [Codex Doctor](../15-故障排查与常见问题/04-Codex-doctor自检-安装配置登录与网络排查.md)
